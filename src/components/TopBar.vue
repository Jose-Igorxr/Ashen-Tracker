<script setup lang="ts">
import {
  AlertTriangle,
  Database,
  Flame,
  FolderCog,
  ShieldAlert,
  User,
} from 'lucide-vue-next'
import { useTrackerStore } from '@/stores/trackerStore'
import type { NGCycle } from '@/types/game'

const emit = defineEmits<{
  openProfiles: []
}>()

const store = useTrackerStore()
const cycles: NGCycle[] = ['NG', 'NG+', 'NG++']

function onProfileChange(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  if (Number.isFinite(value)) {
    store.selectProfile(value)
  }
}

function onSelectCycle(cycle: NGCycle) {
  if (cycle === store.currentCycle) return
  store.changeNGCycle(cycle, false)
}
</script>

<template>
  <header
    class="shrink-0 border-b border-zinc-800/90 bg-[#121216]/95 px-4 py-3 backdrop-blur-md"
  >
    <div class="mx-auto flex flex-wrap items-center justify-between gap-3">
      <!-- Marca -->
      <div class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-600/50 bg-gradient-to-br from-amber-950/90 to-[#16161a] shadow-[0_0_20px_rgba(217,119,6,0.2)]"
        >
          <Flame class="h-5 w-5 text-amber-400" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="font-ds text-lg font-bold tracking-[0.14em] text-[#f3efe6] uppercase">
              Ashen Tracker
            </h1>
            <span
              class="hidden rounded border border-amber-700/50 bg-amber-950/50 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-400 uppercase sm:inline-block"
            >
              DS III · Ato I
            </span>
          </div>
          <p class="text-[11px] text-zinc-400">
            Rastreador Offline-First de Platina &amp; Missables
          </p>
        </div>
      </div>

      <!-- Barra de Progresso Geral -->
      <div class="order-3 w-full lg:order-2 lg:max-w-md lg:flex-1">
        <div class="mb-1 flex items-center justify-between text-xs">
          <div class="flex items-center gap-2 text-zinc-300">
            <span class="font-medium">Progresso ({{ store.currentCycle }})</span>
            <span class="font-mono text-amber-400">
              {{ store.stats.completed }}/{{ store.stats.total }} ({{ store.stats.completionPercent }}%)
            </span>
          </div>
          <div class="flex items-center gap-3 text-[11px]">
            <span
              v-if="store.stats.atImmediateRisk > 0"
              class="flex items-center gap-1 font-medium text-red-400"
              title="Itens que podem ser perdidos se você concluir um chefe/ação disponível"
            >
              <AlertTriangle class="h-3.5 w-3.5" />
              {{ store.stats.atImmediateRisk }} em risco
            </span>
            <span
              v-if="store.stats.locked > 0"
              class="flex items-center gap-1 text-red-500/90"
              title="Itens perdidos permanentemente neste ciclo NG"
            >
              <ShieldAlert class="h-3.5 w-3.5" />
              {{ store.stats.locked }} perdido(s)
            </span>
          </div>
        </div>
        <div class="h-2 w-full overflow-hidden rounded-full bg-zinc-900 ring-1 ring-zinc-800">
          <div
            class="h-full rounded-full bg-gradient-to-r from-amber-700 via-amber-500 to-amber-300 transition-all duration-300"
            :style="{ width: `${store.stats.completionPercent}%` }"
          />
        </div>
      </div>

      <!-- Controles de Perfil & Ciclo NG -->
      <div class="order-2 flex flex-wrap items-center gap-2 lg:order-3">
        <!-- Seletor de Save Slot -->
        <div class="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#16161a] px-2.5 py-1.5">
          <User class="h-3.5 w-3.5 text-amber-500" />
          <select
            aria-label="Selecionar perfil de personagem"
            class="max-w-[150px] cursor-pointer bg-transparent text-xs font-medium text-zinc-200 focus:outline-none"
            :value="store.activeProfileId ?? ''"
            @change="onProfileChange"
          >
            <option
              v-for="profile in store.profiles"
              :key="profile.id"
              :value="profile.id"
              class="bg-[#16161a] text-zinc-100"
            >
              {{ profile.name }} ({{ profile.ngCycle }})
            </option>
          </select>
        </div>

        <!-- Seletor rápido de ciclo NG -->
        <div
          class="flex items-center rounded-lg border border-zinc-800 bg-[#16161a] p-0.5"
          role="group"
          aria-label="Selecionar ciclo New Game"
        >
          <button
            v-for="cycle in cycles"
            :key="cycle"
            type="button"
            class="rounded-md px-2 py-1 text-[11px] font-semibold transition-colors"
            :class="
              store.currentCycle === cycle
                ? 'bg-amber-600/90 text-[#0d0d0f] shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            "
            @click="onSelectCycle(cycle)"
          >
            {{ cycle }}
          </button>
        </div>

        <!-- Botão Gerenciar Saves -->
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-[#1c1c22] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-amber-600/60 hover:text-amber-300"
          @click="emit('openProfiles')"
        >
          <FolderCog class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">Save Slots</span>
        </button>

        <!-- Indicador Offline IndexedDB -->
        <div
          class="hidden items-center gap-1 rounded-lg border border-emerald-900/60 bg-emerald-950/30 px-2 py-1.5 text-[11px] text-emerald-400 xl:flex"
          title="Persistência automática local via IndexedDB (Dexie.js)"
        >
          <Database class="h-3.5 w-3.5" />
          <span>Offline Local</span>
        </div>
      </div>
    </div>
  </header>
</template>
