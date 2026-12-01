<script setup lang="ts">
import { ref } from 'vue'
import {
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-vue-next'
import { STARTING_CLASSES } from '@/data/ds3Seed'
import { useTrackerStore } from '@/stores/trackerStore'
import type { NGCycle } from '@/types/game'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useTrackerStore()

const newName = ref('')
const newClass = ref(STARTING_CLASSES[0])
const newCycle = ref<NGCycle>('NG')
const importError = ref<string | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

async function handleCreate() {
  if (!newName.value.trim()) return
  await store.addProfile(newName.value.trim(), newClass.value, newCycle.value)
  newName.value = ''
  newCycle.value = 'NG'
}

async function handleStartNextCycle(cycle: NGCycle) {
  await store.changeNGCycle(cycle, true)
}

async function handleExport() {
  const json = await store.exportBackup()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `ashen-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function triggerImport() {
  importError.value = null
  fileInputRef.value?.click()
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  try {
    const text = await file.text()
    await store.importBackup(text)
    importError.value = null
  } catch (err) {
    importError.value = err instanceof Error ? err.message : 'Erro ao importar JSON.'
  } finally {
    input.value = ''
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Gerenciar Save Slots"
    >
      <div
        class="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-zinc-700/80 bg-[#141418] shadow-2xl"
      >
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div>
            <h2 class="font-ds text-lg font-bold tracking-wide text-[#f3efe6]">
              Save Slots &amp; Ciclos NG (IndexedDB)
            </h2>
            <p class="text-xs text-zinc-400">
              Gerencie múltiplos personagens offline e exporte backups locais.
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            class="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
            @click="emit('close')"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <!-- Body -->
        <div class="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <!-- Lista de perfis -->
          <section class="space-y-2">
            <h3 class="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Personagens Salvos ({{ store.profiles.length }})
            </h3>
            <div class="space-y-2">
              <div
                v-for="profile in store.profiles"
                :key="profile.id"
                class="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-3 transition"
                :class="
                  profile.id === store.activeProfileId
                    ? 'border-amber-600/70 bg-amber-950/20'
                    : 'border-zinc-800 bg-[#19191f] hover:border-zinc-700'
                "
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-zinc-100">{{ profile.name }}</span>
                    <span
                      class="rounded border border-amber-700/60 bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-300"
                    >
                      {{ profile.ngCycle }}
                    </span>
                    <span
                      v-if="profile.id === store.activeProfileId"
                      class="flex items-center gap-1 text-[11px] font-medium text-emerald-400"
                    >
                      <CheckCircle2 class="h-3.5 w-3.5" />
                      Ativo
                    </span>
                  </div>
                  <p class="mt-0.5 text-xs text-zinc-400">
                    Classe: {{ profile.startingClass }} · {{ profile.completedNodeIds.length }} concluído(s)
                  </p>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    v-if="profile.id !== store.activeProfileId && profile.id != null"
                    type="button"
                    class="rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:border-amber-500/60 hover:text-amber-300"
                    @click="store.selectProfile(profile.id)"
                  >
                    Carregar
                  </button>
                  <button
                    v-if="store.profiles.length > 1 && profile.id != null"
                    type="button"
                    aria-label="Excluir perfil"
                    class="rounded-md border border-red-900/60 bg-red-950/40 p-1.5 text-red-400 transition hover:bg-red-900/50"
                    @click="store.removeProfile(profile.id)"
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- Reiniciar para próximo NG -->
          <section class="rounded-lg border border-zinc-800 bg-[#18181e] p-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-400 uppercase">
                  <RotateCcw class="h-3.5 w-3.5" />
                  Iniciar Novo Ciclo no Perfil Ativo
                </h3>
                <p class="mt-0.5 text-xs text-zinc-400">
                  Zera o checklist do perfil atual e avança o ciclo para desbloquear anéis +1/+2 e restaurar missables.
                </p>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  class="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/60 hover:text-amber-300"
                  @click="handleStartNextCycle('NG')"
                >
                  Reiniciar NG
                </button>
                <button
                  type="button"
                  class="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/60 hover:text-amber-300"
                  @click="handleStartNextCycle('NG+')"
                >
                  Ir para NG+
                </button>
                <button
                  type="button"
                  class="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/60 hover:text-amber-300"
                  @click="handleStartNextCycle('NG++')"
                >
                  Ir para NG++
                </button>
              </div>
            </div>
          </section>

          <!-- Criar novo personagem -->
          <section class="space-y-3 rounded-lg border border-zinc-800 bg-[#18181e] p-4">
            <h3 class="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Criar Novo Personagem
            </h3>
            <form class="grid grid-cols-1 gap-3 sm:grid-cols-12" @submit.prevent="handleCreate">
              <div class="sm:col-span-5">
                <label class="mb-1 block text-[11px] text-zinc-400">Nome do Personagem</label>
                <input
                  v-model="newName"
                  type="text"
                  placeholder="Ex: Artorias, Pyromancer..."
                  class="w-full rounded-lg border border-zinc-700 bg-[#0f0f12] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div class="sm:col-span-4">
                <label class="mb-1 block text-[11px] text-zinc-400">Classe Inicial</label>
                <select
                  v-model="newClass"
                  class="w-full rounded-lg border border-zinc-700 bg-[#0f0f12] px-2.5 py-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                >
                  <option v-for="cls in STARTING_CLASSES" :key="cls" :value="cls">
                    {{ cls }}
                  </option>
                </select>
              </div>
              <div class="sm:col-span-3">
                <label class="mb-1 block text-[11px] text-zinc-400">Ciclo Inicial</label>
                <select
                  v-model="newCycle"
                  class="w-full rounded-lg border border-zinc-700 bg-[#0f0f12] px-2.5 py-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="NG">NG</option>
                  <option value="NG+">NG+</option>
                  <option value="NG++">NG++</option>
                </select>
              </div>
              <div class="sm:col-span-12">
                <button
                  type="submit"
                  :disabled="!newName.trim()"
                  class="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-[#0d0d0f] transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus class="h-4 w-4" />
                  Criar Save Slot
                </button>
              </div>
            </form>
          </section>

          <!-- Backup Offline JSON -->
          <section class="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
            <div class="text-xs text-zinc-400">
              Backup portátil JSON (funciona 100% offline):
              <span v-if="importError" class="ml-1 text-red-400">{{ importError }}</span>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/60 hover:text-amber-300"
                @click="handleExport"
              >
                <Download class="h-3.5 w-3.5" />
                Exportar JSON
              </button>
              <button
                type="button"
                class="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/60 hover:text-amber-300"
                @click="triggerImport"
              >
                <Upload class="h-3.5 w-3.5" />
                Importar JSON
              </button>
              <input
                ref="fileInputRef"
                type="file"
                accept="application/json"
                class="hidden"
                @change="onFileSelected"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>
