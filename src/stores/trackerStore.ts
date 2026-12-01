import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  checkConsequences,
  evaluateAllNodes,
  filterNodesByCycle,
  getDependentCompletedNodes,
  getProgressStats,
  getRiskTriggerSummaries,
} from '@/core/missablesEngine'
import { DS3_AREAS, DS3_NODES } from '@/data/ds3Seed'
import {
  createSaveProfile,
  deleteSaveProfile,
  ensureInitialProfile,
  exportProfilesBackup,
  getStoredActiveProfileId,
  importProfilesBackup,
  listProfiles,
  setStoredActiveProfileId,
  updateProfileCompletedNodes,
  updateProfileCycle,
} from '@/db/database'
import type {
  ConsequenceReport,
  NGCycle,
  NodeCategory,
  NodeStatus,
  SaveProfile,
} from '@/types/game'

export const useTrackerStore = defineStore('tracker', () => {
  const profiles = ref<SaveProfile[]>([])
  const activeProfileId = ref<number | null>(null)
  const isLoading = ref(true)
  const lastSavedAt = ref<number | null>(null)
  const storageError = ref<string | null>(null)

  // Filtros de interface
  const selectedAreaId = ref<string>('all')
  const selectedCategory = ref<NodeCategory | 'all'>('all')
  const selectedStatus = ref<NodeStatus | 'all'>('all')
  const onlyAtRisk = ref(false)
  const searchQuery = ref('')

  // Sincronização entre Mapa e Checklist
  const selectedNodeId = ref<string | null>(null)
  const focusRequestCounter = ref(0)

  // Modal de alerta de missables
  const pendingConfirmation = ref<ConsequenceReport | null>(null)

  // Feedback breve de ação (toast)
  const toastMessage = ref<string | null>(null)
  let toastTimer: ReturnType<typeof setTimeout> | null = null

  function showToast(msg: string) {
    toastMessage.value = msg
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toastMessage.value = null
    }, 3200)
  }

  const activeProfile = computed<SaveProfile | null>(() => {
    if (profiles.value.length === 0) return null
    return (
      profiles.value.find((p) => p.id === activeProfileId.value) ??
      profiles.value[0] ??
      null
    )
  })

  const currentCycle = computed<NGCycle>(() => activeProfile.value?.ngCycle ?? 'NG')

  const completedNodeIds = computed<string[]>(() => activeProfile.value?.completedNodeIds ?? [])

  const cycleNodes = computed(() => filterNodesByCycle(DS3_NODES, currentCycle.value))

  const evaluatedNodes = computed(() =>
    evaluateAllNodes(DS3_NODES, completedNodeIds.value, currentCycle.value),
  )

  const evaluatedNodeMap = computed(() => {
    const map = new Map<string, (typeof evaluatedNodes.value)[number]>()
    for (const item of evaluatedNodes.value) {
      map.set(item.node.id, item)
    }
    return map
  })

  const areaMap = computed(() => {
    const map = new Map<string, (typeof DS3_AREAS)[number]>()
    for (const area of DS3_AREAS) {
      map.set(area.id, area)
    }
    return map
  })

  const riskTriggers = computed(() =>
    getRiskTriggerSummaries(DS3_NODES, completedNodeIds.value, currentCycle.value),
  )

  const stats = computed(() => getProgressStats(evaluatedNodes.value))

  const filteredNodes = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()

    return evaluatedNodes.value.filter((item) => {
      if (selectedAreaId.value !== 'all' && item.node.areaId !== selectedAreaId.value) {
        return false
      }
      if (selectedCategory.value !== 'all' && item.node.category !== selectedCategory.value) {
        return false
      }
      if (selectedStatus.value !== 'all' && item.status !== selectedStatus.value) {
        return false
      }
      if (onlyAtRisk.value && !item.isAtImmediateRisk) {
        return false
      }
      if (query) {
        const areaName = areaMap.value.get(item.node.areaId)?.name ?? ''
        const haystack =
          `${item.node.title} ${item.node.description} ${item.node.npc ?? ''} ${areaName}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  })

  const selectedEvaluatedNode = computed(() =>
    selectedNodeId.value ? evaluatedNodeMap.value.get(selectedNodeId.value) ?? null : null,
  )

  async function init() {
    isLoading.value = true
    storageError.value = null
    try {
      const loaded = await ensureInitialProfile()
      profiles.value = loaded

      const savedId = getStoredActiveProfileId()
      const target = loaded.find((p) => p.id === savedId) ?? loaded[0]
      if (target?.id != null) {
        activeProfileId.value = target.id
        setStoredActiveProfileId(target.id)
      }
    } catch (err) {
      storageError.value =
        err instanceof Error ? err.message : 'Falha ao inicializar banco local IndexedDB.'
    } finally {
      isLoading.value = false
    }
  }

  async function persistCompletedIds(nextCompletedIds: string[]) {
    const profile = activeProfile.value
    if (!profile?.id) return

    const unique = Array.from(new Set(nextCompletedIds))
    profile.completedNodeIds = unique
    profile.updatedAt = Date.now()
    lastSavedAt.value = profile.updatedAt

    await updateProfileCompletedNodes(profile.id, unique)
  }

  /**
   * Solicita marcar/desmarcar um nó.
   * Antes de marcar como concluído, executa `checkConsequences` para interceptar missables!
   */
  async function requestToggleNode(nodeId: string) {
    const profile = activeProfile.value
    if (!profile) return

    const item = evaluatedNodeMap.value.get(nodeId)
    if (!item) return

    // Se já está concluído -> desmarcar (e remover dependentes que exigiam este nó)
    if (item.status === 'completed') {
      const dependents = getDependentCompletedNodes(
        nodeId,
        profile.completedNodeIds,
        cycleNodes.value,
      )
      const toRemove = new Set([nodeId, ...dependents.map((d) => d.id)])
      const nextIds = profile.completedNodeIds.filter((id) => !toRemove.has(id))
      await persistCompletedIds(nextIds)

      if (dependents.length > 0) {
        showToast(
          `Desmarcado junto com ${dependents.length} etapa(s) dependente(s) para manter consistência.`,
        )
      } else {
        showToast(`"${item.node.title}" marcado como pendente.`)
      }
      return
    }

    // Não permite marcar um nó bloqueado por missable ou com requisitos faltando
    if (item.status === 'locked') {
      showToast('Este item está bloqueado permanentemente neste ciclo NG.')
      return
    }

    if (item.status === 'blocked') {
      const firstReq = item.missingRequirements[0]
      showToast(
        firstReq
          ? `Conclua primeiro: "${firstReq.title}".`
          : 'Existem pré-requisitos pendentes para este item.',
      )
      return
    }

    // Verifica consequências ANTES de concluir
    const report = checkConsequences(nodeId, profile.completedNodeIds, cycleNodes.value)
    if (report.willLock.length > 0) {
      pendingConfirmation.value = report
      return
    }

    await persistCompletedIds([...profile.completedNodeIds, nodeId])
    showToast(`Concluído: ${item.node.title}`)
  }

  async function confirmPendingNode() {
    const report = pendingConfirmation.value
    const profile = activeProfile.value
    if (!report || !profile) return

    const triggerId = report.triggerNode.id
    pendingConfirmation.value = null

    await persistCompletedIds([...profile.completedNodeIds, triggerId])
    showToast(
      `"${report.triggerNode.title}" concluído (${report.willLock.length} missable(s) bloqueado(s) neste ciclo).`,
    )
  }

  function cancelPendingNode() {
    pendingConfirmation.value = null
  }

  function focusNode(nodeId: string, clearAreaFilterIfNeeded = false) {
    const item = evaluatedNodeMap.value.get(nodeId)
    if (!item) return

    if (clearAreaFilterIfNeeded && selectedAreaId.value !== 'all' && selectedAreaId.value !== item.node.areaId) {
      selectedAreaId.value = 'all'
    }

    selectedNodeId.value = nodeId
    focusRequestCounter.value++
  }

  function resetFilters() {
    selectedAreaId.value = 'all'
    selectedCategory.value = 'all'
    selectedStatus.value = 'all'
    onlyAtRisk.value = false
    searchQuery.value = ''
  }

  async function selectProfile(profileId: number) {
    activeProfileId.value = profileId
    setStoredActiveProfileId(profileId)
    selectedNodeId.value = null
    pendingConfirmation.value = null
  }

  async function addProfile(name: string, startingClass: string, ngCycle: NGCycle) {
    const created = await createSaveProfile({ name, startingClass, ngCycle })
    profiles.value = await listProfiles()
    if (created.id != null) {
      await selectProfile(created.id)
    }
    showToast(`Save slot "${created.name}" criado.`)
  }

  async function removeProfile(profileId: number) {
    if (profiles.value.length <= 1) {
      showToast('Mantenha ao menos 1 perfil ativo.')
      return
    }

    await deleteSaveProfile(profileId)
    profiles.value = await listProfiles()
    if (activeProfileId.value === profileId && profiles.value[0]?.id != null) {
      await selectProfile(profiles.value[0].id)
    }
    showToast('Perfil removido do IndexedDB.')
  }

  async function changeNGCycle(ngCycle: NGCycle, resetProgress = false) {
    const profile = activeProfile.value
    if (!profile?.id) return

    profile.ngCycle = ngCycle
    if (resetProgress) {
      profile.completedNodeIds = []
    }
    profile.updatedAt = Date.now()
    lastSavedAt.value = profile.updatedAt

    await updateProfileCycle(profile.id, ngCycle, resetProgress)
    showToast(
      resetProgress
        ? `Novo ciclo ${ngCycle} iniciado (progresso reiniciado).`
        : `Ciclo atualizado para ${ngCycle}.`,
    )
  }

  async function exportBackup(): Promise<string> {
    return exportProfilesBackup()
  }

  async function importBackup(jsonText: string): Promise<number> {
    const count = await importProfilesBackup(jsonText)
    profiles.value = await listProfiles()
    if (profiles.value[0]?.id != null) {
      await selectProfile(profiles.value[0].id)
    }
    showToast(`${count} perfil(is) importado(s) com sucesso.`)
    return count
  }

  return {
    areas: DS3_AREAS,
    profiles,
    activeProfileId,
    activeProfile,
    currentCycle,
    completedNodeIds,
    evaluatedNodes,
    evaluatedNodeMap,
    areaMap,
    filteredNodes,
    riskTriggers,
    stats,
    isLoading,
    lastSavedAt,
    storageError,
    selectedAreaId,
    selectedCategory,
    selectedStatus,
    onlyAtRisk,
    searchQuery,
    selectedNodeId,
    selectedEvaluatedNode,
    focusRequestCounter,
    pendingConfirmation,
    toastMessage,
    init,
    requestToggleNode,
    confirmPendingNode,
    cancelPendingNode,
    focusNode,
    resetFilters,
    selectProfile,
    addProfile,
    removeProfile,
    changeNGCycle,
    exportBackup,
    importBackup,
  }
})
