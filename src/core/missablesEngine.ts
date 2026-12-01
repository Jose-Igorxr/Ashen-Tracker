import type {
  ConsequenceReport,
  EvaluatedNode,
  GameNode,
  NGCycle,
  NodeStatus,
  ProgressStats,
  RiskTriggerSummary,
} from '@/types/game'

const NG_ORDER: Record<NGCycle, number> = {
  NG: 0,
  'NG+': 1,
  'NG++': 2,
}

/**
 * Verifica se um nó pertence ao ciclo atual (ou a ciclos anteriores, que continuam acessíveis).
 */
export function isCycleEligible(nodeCycle: NGCycle, currentCycle: NGCycle): boolean {
  return NG_ORDER[nodeCycle] <= NG_ORDER[currentCycle]
}

/**
 * Filtra os nós elegíveis para o ciclo NG selecionado.
 */
export function filterNodesByCycle(allNodes: GameNode[], currentCycle: NGCycle): GameNode[] {
  return allNodes.filter((node) => isCycleEligible(node.ngCycle, currentCycle))
}

function buildNodeMap(allNodes: GameNode[]): Map<string, GameNode> {
  const map = new Map<string, GameNode>()
  for (const node of allNodes) {
    map.set(node.id, node)
  }
  return map
}

function normalizeCompletedSet(completedIds: Iterable<string>): Set<string> {
  return completedIds instanceof Set ? completedIds : new Set(completedIds)
}

/**
 * Encontra todos os nós gatilhos já concluídos que bloquearam este nó,
 * tanto diretamente (`lockedBy`) quanto em cascata (um pré-requisito em `requires` está `locked`).
 */
function findCompletedBlockers(
  nodeId: string,
  completedSet: Set<string>,
  nodeMap: Map<string, GameNode>,
  visiting = new Set<string>(),
): GameNode[] {
  const node = nodeMap.get(nodeId)
  if (!node || completedSet.has(nodeId) || visiting.has(nodeId)) {
    return []
  }

  visiting.add(nodeId)
  const blockers = new Map<string, GameNode>()

  // 1. Bloqueios diretos via lockedBy
  for (const lockerId of node.lockedBy) {
    if (completedSet.has(lockerId)) {
      const locker = nodeMap.get(lockerId)
      if (locker) {
        blockers.set(locker.id, locker)
      }
    }
  }

  // 2. Bloqueios em cascata: se um pré-requisito não concluído está locked, este nó também fica inacessível
  for (const reqId of node.requires) {
    if (!completedSet.has(reqId)) {
      const ancestorBlockers = findCompletedBlockers(reqId, completedSet, nodeMap, visiting)
      for (const blocker of ancestorBlockers) {
        blockers.set(blocker.id, blocker)
      }
    }
  }

  visiting.delete(nodeId)
  return Array.from(blockers.values())
}

/**
 * Calcula o status atual de um nó:
 * - `completed`: já concluído pelo jogador
 * - `locked`: perdido permanentemente neste ciclo (algum `lockedBy` já foi concluído, direta ou transitivamente via `requires`)
 * - `blocked`: ainda acessível, mas falta cumprir um ou mais `requires`
 * - `available`: todos os `requires` foram cumpridos e nenhum `lockedBy` foi ativado
 */
export function computeNodeStatus(
  nodeId: string,
  completedIds: Iterable<string>,
  allNodes: GameNode[],
): NodeStatus {
  const completedSet = normalizeCompletedSet(completedIds)
  const nodeMap = buildNodeMap(allNodes)
  return computeNodeStatusWithMap(nodeId, completedSet, nodeMap)
}

function computeNodeStatusWithMap(
  nodeId: string,
  completedSet: Set<string>,
  nodeMap: Map<string, GameNode>,
): NodeStatus {
  const node = nodeMap.get(nodeId)
  if (!node) {
    return 'blocked'
  }

  if (completedSet.has(nodeId)) {
    return 'completed'
  }

  const completedBlockers = findCompletedBlockers(nodeId, completedSet, nodeMap)
  if (completedBlockers.length > 0) {
    return 'locked'
  }

  const hasMissingRequirement = node.requires.some(
    (reqId) => nodeMap.has(reqId) && !completedSet.has(reqId),
  )

  return hasMissingRequirement ? 'blocked' : 'available'
}

/**
 * Função pura central do motor de missables.
 *
 * ANTES de o usuário marcar `nodeId` como concluído, calcula quais nós pendentes
 * serão bloqueados permanentemente:
 * - `directLocks`: nós não concluídos e ainda não bloqueados que listam `nodeId` em `lockedBy`
 * - `cascadingLocks`: nós que ainda estavam alcançáveis, mas dependem (via `requires`) de um nó em `directLocks`
 * - `willLock`: união única de `directLocks` e `cascadingLocks`
 */
export function checkConsequences(
  nodeId: string,
  completedIds: Iterable<string>,
  allNodes: GameNode[],
): ConsequenceReport {
  const completedSet = normalizeCompletedSet(completedIds)
  const nodeMap = buildNodeMap(allNodes)
  const triggerNode = nodeMap.get(nodeId)

  if (!triggerNode) {
    throw new Error(`Nó "${nodeId}" não encontrado no grafo de dependências.`)
  }

  // Se o nó já estiver concluído, nenhuma nova perda ocorre
  if (completedSet.has(nodeId)) {
    return {
      triggerNode,
      directLocks: [],
      cascadingLocks: [],
      willLock: [],
    }
  }

  // Status atual de todos os nós antes de concluir `nodeId`
  const beforeStatus = new Map<string, NodeStatus>()
  for (const node of allNodes) {
    beforeStatus.set(node.id, computeNodeStatusWithMap(node.id, completedSet, nodeMap))
  }

  // Simula a conclusão de `nodeId`
  const simulatedCompleted = new Set(completedSet)
  simulatedCompleted.add(nodeId)

  const directLocks: GameNode[] = []
  const cascadingLocks: GameNode[] = []

  for (const node of allNodes) {
    if (node.id === nodeId) continue

    const prevStatus = beforeStatus.get(node.id)
    // Só alertamos sobre nós que ainda NÃO foram concluídos e ainda NÃO estavam locked
    if (prevStatus === 'completed' || prevStatus === 'locked') {
      continue
    }

    const nextStatus = computeNodeStatusWithMap(node.id, simulatedCompleted, nodeMap)
    if (nextStatus === 'locked') {
      if (node.lockedBy.includes(nodeId)) {
        directLocks.push(node)
      } else {
        cascadingLocks.push(node)
      }
    }
  }

  return {
    triggerNode,
    directLocks,
    cascadingLocks,
    willLock: [...directLocks, ...cascadingLocks],
  }
}

/**
 * Retorna todos os nós já concluídos que dependem direta ou indiretamente de `nodeId` via `requires`.
 * Útil ao desmarcar um nó para manter a consistência do progresso.
 */
export function getDependentCompletedNodes(
  nodeId: string,
  completedIds: Iterable<string>,
  allNodes: GameNode[],
): GameNode[] {
  const completedSet = normalizeCompletedSet(completedIds)
  const nodeMap = buildNodeMap(allNodes)
  const dependents = new Set<string>()

  let added = true
  while (added) {
    added = false
    for (const node of allNodes) {
      if (!completedSet.has(node.id) || dependents.has(node.id) || node.id === nodeId) {
        continue
      }
      const dependsOnTarget = node.requires.some(
        (reqId) => reqId === nodeId || dependents.has(reqId),
      )
      if (dependsOnTarget) {
        dependents.add(node.id)
        added = true
      }
    }
  }

  return Array.from(dependents)
    .map((id) => nodeMap.get(id))
    .filter((n): n is GameNode => n !== undefined)
}

/**
 * Coleta todos os gatilhos (`lockedBy`) que podem bloquear um nó direta ou transitivamente
 * por meio de seus pré-requisitos ainda não concluídos.
 */
function collectAllPotentialBlockers(
  nodeId: string,
  completedSet: Set<string>,
  nodeMap: Map<string, GameNode>,
  visiting = new Set<string>(),
): GameNode[] {
  const node = nodeMap.get(nodeId)
  if (!node || visiting.has(nodeId)) return []

  visiting.add(nodeId)
  const blockers = new Map<string, GameNode>()

  for (const lockerId of node.lockedBy) {
    const locker = nodeMap.get(lockerId)
    if (locker) {
      blockers.set(locker.id, locker)
    }
  }

  for (const reqId of node.requires) {
    if (!completedSet.has(reqId)) {
      for (const ancestorBlocker of collectAllPotentialBlockers(reqId, completedSet, nodeMap, visiting)) {
        blockers.set(ancestorBlocker.id, ancestorBlocker)
      }
    }
  }

  visiting.delete(nodeId)
  return Array.from(blockers.values())
}

/**
 * Avalia todos os nós do ciclo atual com metadados completos para UI, Mapa e Radar de Missables.
 */
export function evaluateAllNodes(
  allNodes: GameNode[],
  completedIds: Iterable<string>,
  currentCycle: NGCycle = 'NG',
): EvaluatedNode[] {
  const cycleNodes = filterNodesByCycle(allNodes, currentCycle)
  const completedSet = normalizeCompletedSet(completedIds)
  const nodeMap = buildNodeMap(cycleNodes)

  const statusMap = new Map<string, NodeStatus>()
  for (const node of cycleNodes) {
    statusMap.set(node.id, computeNodeStatusWithMap(node.id, completedSet, nodeMap))
  }

  return cycleNodes.map((node) => {
    const status = statusMap.get(node.id) ?? 'blocked'

    const missingRequirements = node.requires
      .filter((reqId) => nodeMap.has(reqId) && !completedSet.has(reqId))
      .map((reqId) => nodeMap.get(reqId)!)

    const lockedByCompleted =
      status === 'locked' ? findCompletedBlockers(node.id, completedSet, nodeMap) : []

    const allPotentialBlockers = collectAllPotentialBlockers(node.id, completedSet, nodeMap)
    const pendingBlockers = allPotentialBlockers.filter((b) => !completedSet.has(b.id))

    const immediateThreats =
      status === 'available' || status === 'blocked'
        ? pendingBlockers.filter((b) => statusMap.get(b.id) === 'available')
        : []

    return {
      node,
      status,
      missingRequirements,
      lockedByCompleted,
      pendingBlockers,
      immediateThreats,
      isAtImmediateRisk: immediateThreats.length > 0,
      isMissable: allPotentialBlockers.length > 0,
    }
  })
}

/**
 * Gera o resumo para o Radar de Missables: quais ações/chefes atualmente disponíveis
 * (ou desbloqueados) causariam perdas permanentes se realizados agora.
 */
export function getRiskTriggerSummaries(
  allNodes: GameNode[],
  completedIds: Iterable<string>,
  currentCycle: NGCycle = 'NG',
): RiskTriggerSummary[] {
  const cycleNodes = filterNodesByCycle(allNodes, currentCycle)
  const evaluated = evaluateAllNodes(cycleNodes, completedIds, currentCycle)
  const summaries: RiskTriggerSummary[] = []

  for (const item of evaluated) {
    if (item.status === 'completed' || item.status === 'locked') continue

    const report = checkConsequences(item.node.id, completedIds, cycleNodes)
    if (report.willLock.length > 0) {
      summaries.push({
        triggerNode: item.node,
        triggerStatus: item.status,
        atRiskNodes: report.willLock,
        directCount: report.directLocks.length,
        cascadingCount: report.cascadingLocks.length,
      })
    }
  }

  // Prioriza gatilhos atualmente disponíveis (risco imediato) e com maior número de missables
  return summaries.sort((a, b) => {
    if (a.triggerStatus !== b.triggerStatus) {
      return a.triggerStatus === 'available' ? -1 : 1
    }
    return b.atRiskNodes.length - a.atRiskNodes.length
  })
}

/**
 * Calcula estatísticas agregadas de progresso para a barra superior.
 */
export function getProgressStats(evaluatedNodes: EvaluatedNode[]): ProgressStats {
  const total = evaluatedNodes.length
  let completed = 0
  let available = 0
  let blocked = 0
  let locked = 0
  let atImmediateRisk = 0

  for (const item of evaluatedNodes) {
    if (item.status === 'completed') completed++
    else if (item.status === 'available') available++
    else if (item.status === 'blocked') blocked++
    else if (item.status === 'locked') locked++

    if (item.isAtImmediateRisk) atImmediateRisk++
  }

  const completionPercent = total === 0 ? 0 : Math.round((completed / total) * 100)

  return {
    total,
    completed,
    available,
    blocked,
    locked,
    atImmediateRisk,
    completionPercent,
  }
}
