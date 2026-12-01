<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  FilterX,
  Flame,
  Lock,
  MapPin,
  Radar,
  Search,
  ShieldAlert,
} from 'lucide-vue-next'
import { CATEGORY_META } from '@/data/labels'
import { useTrackerStore } from '@/stores/trackerStore'
import type { NodeCategory } from '@/types/game'

const store = useTrackerStore()

const radarExpanded = ref(true)
const cardRefs = new Map<string, HTMLElement>()

const categoryTabs: Array<{ value: NodeCategory | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'boss', label: 'Chefes' },
  { value: 'quest', label: 'Quests' },
  { value: 'gesture', label: 'Gestos' },
  { value: 'covenant', label: 'Juramentos' },
  { value: 'ring', label: 'Anéis' },
]

function registerCardRef(id: string, el: unknown) {
  if (el instanceof HTMLElement) {
    cardRefs.set(id, el)
  } else {
    cardRefs.delete(id)
  }
}

watch(
  () => store.selectedNodeId,
  async (id) => {
    if (!id) return
    await nextTick()
    const el = cardRefs.get(id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  },
)
</script>

<template>
  <aside class="flex h-full flex-col overflow-hidden border-l border-zinc-800/90 bg-[#111115]">
    <!-- ================================================================ -->
    <!-- RADAR DE MISSABLES                                               -->
    <!-- ================================================================ -->
    <div class="shrink-0 border-b border-zinc-800/90 bg-[#151216]">
      <button
        type="button"
        class="flex w-full items-center justify-between px-4 py-2.5 text-left transition hover:bg-red-950/20"
        @click="radarExpanded = !radarExpanded"
      >
        <div class="flex items-center gap-2">
          <Radar
            class="h-4 w-4"
            :class="store.riskTriggers.length > 0 ? 'text-red-400' : 'text-emerald-400'"
          />
          <span class="font-ds text-xs font-bold tracking-[0.14em] text-[#f3efe6] uppercase">
            Radar de Missables
          </span>
          <span
            v-if="store.riskTriggers.length > 0"
            class="rounded-full border border-red-700/70 bg-red-950/80 px-2 py-0.5 text-[10px] font-bold text-red-300"
          >
            {{ store.riskTriggers.length }} ponto(s) crítico(s)
          </span>
          <span
            v-else
            class="rounded-full border border-emerald-800/70 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-semibold text-emerald-300"
          >
            Sem riscos pendentes
          </span>
        </div>
        <ChevronUp v-if="radarExpanded" class="h-4 w-4 text-zinc-400" />
        <ChevronDown v-else class="h-4 w-4 text-zinc-400" />
      </button>

      <div
        v-if="radarExpanded && store.riskTriggers.length > 0"
        class="max-h-48 space-y-2 overflow-y-auto px-4 pb-3"
      >
        <div
          v-for="summary in store.riskTriggers"
          :key="summary.triggerNode.id"
          class="rounded-lg border px-3 py-2"
          :class="
            summary.triggerStatus === 'available'
              ? 'border-red-800/70 bg-red-950/25'
              : 'border-zinc-800 bg-[#18161c]'
          "
        >
          <div class="flex items-center justify-between gap-2">
            <button
              type="button"
              class="flex min-w-0 items-center gap-1.5 text-left text-xs font-semibold hover:underline"
              :class="summary.triggerStatus === 'available' ? 'text-red-300' : 'text-amber-300'"
              @click="store.focusNode(summary.triggerNode.id, true)"
            >
              <AlertTriangle
                v-if="summary.triggerStatus === 'available'"
                class="h-3.5 w-3.5 shrink-0 text-red-400"
              />
              <Flame v-else class="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span class="truncate">Antes de: {{ summary.triggerNode.title }}</span>
            </button>
            <span
              class="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase"
              :class="
                summary.triggerStatus === 'available'
                  ? 'bg-red-600/20 text-red-300'
                  : 'bg-zinc-800 text-zinc-400'
              "
            >
              {{ summary.triggerStatus === 'available' ? 'Risco Imediato' : 'Futuro' }}
            </span>
          </div>

          <div class="mt-1.5 flex flex-wrap gap-1">
            <button
              v-for="riskNode in summary.atRiskNodes"
              :key="riskNode.id"
              type="button"
              class="rounded border border-red-900/60 bg-[#120e10] px-1.5 py-0.5 text-[10px] text-zinc-300 transition hover:border-amber-500/60 hover:text-amber-200"
              @click="store.focusNode(riskNode.id, true)"
            >
              {{ riskNode.title }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ================================================================ -->
    <!-- FILTROS DO CHECKLIST                                             -->
    <!-- ================================================================ -->
    <div class="shrink-0 space-y-2.5 border-b border-zinc-800/80 bg-[#131318] px-4 py-3">
      <!-- Busca + Filtro de Área -->
      <div class="flex flex-col gap-2 sm:flex-row">
        <div class="relative flex-1">
          <Search
            class="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
          />
          <input
            v-model="store.searchQuery"
            type="text"
            placeholder="Buscar chefe, NPC, gesto, anel..."
            class="w-full rounded-lg border border-zinc-800 bg-[#0d0d0f] py-1.5 pr-3 pl-8 text-xs text-zinc-200 placeholder-zinc-500 focus:border-amber-600/70 focus:outline-none"
          />
        </div>

        <select
          v-model="store.selectedAreaId"
          aria-label="Filtrar por área"
          class="rounded-lg border border-zinc-800 bg-[#0d0d0f] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-600/70 focus:outline-none sm:max-w-[185px]"
        >
          <option value="all">Todas as Áreas</option>
          <option v-for="area in store.areas" :key="area.id" :value="area.id">
            {{ area.order }}. {{ area.name }}
          </option>
        </select>
      </div>

      <!-- Categorias + Toggle Risco Imediato -->
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1">
          <button
            v-for="tab in categoryTabs"
            :key="tab.value"
            type="button"
            class="rounded-md border px-2 py-1 text-[11px] font-medium transition"
            :class="
              store.selectedCategory === tab.value
                ? 'border-amber-600/80 bg-amber-600/20 text-amber-200'
                : 'border-zinc-800 bg-[#18181f] text-zinc-400 hover:text-zinc-200'
            "
            @click="store.selectedCategory = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <button
          type="button"
          class="flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition"
          :class="
            store.onlyAtRisk
              ? 'border-red-600 bg-red-950/80 text-red-200'
              : 'border-zinc-800 bg-[#18181f] text-zinc-400 hover:border-red-800/70 hover:text-red-300'
          "
          @click="store.onlyAtRisk = !store.onlyAtRisk"
        >
          <AlertTriangle class="h-3 w-3" />
          <span>Em Risco ({{ store.stats.atImmediateRisk }})</span>
        </button>
      </div>
    </div>

    <!-- ================================================================ -->
    <!-- LISTA DE ITENS / EVENTOS                                         -->
    <!-- ================================================================ -->
    <div class="flex-1 space-y-2 overflow-y-auto p-3.5">
      <div
        v-if="store.filteredNodes.length === 0"
        class="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-[#141419] px-4 py-10 text-center"
      >
        <p class="text-sm font-medium text-zinc-300">Nenhum evento corresponde aos filtros.</p>
        <button
          type="button"
          class="mt-3 flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-amber-300 hover:border-amber-600/60"
          @click="store.resetFilters()"
        >
          <FilterX class="h-3.5 w-3.5" />
          Limpar filtros
        </button>
      </div>

      <article
        v-for="item in store.filteredNodes"
        :key="item.node.id"
        :ref="(el) => registerCardRef(item.node.id, el)"
        class="group rounded-xl border p-3 transition"
        :class="[
          store.selectedNodeId === item.node.id
            ? 'border-amber-500/80 bg-[#1b1917] shadow-[0_0_20px_rgba(217,119,6,0.14)]'
            : item.status === 'locked'
              ? 'border-red-950/70 bg-[#160f11]/80 opacity-80'
              : item.isAtImmediateRisk
                ? 'border-red-900/60 bg-[#181316] hover:border-red-700/80'
                : item.status === 'completed'
                  ? 'border-emerald-950/60 bg-[#131816]/80 hover:border-emerald-900'
                  : 'border-zinc-800/80 bg-[#16161b] hover:border-zinc-700',
        ]"
      >
        <div class="flex items-start gap-3">
          <!-- Checkbox / Indicador de Status -->
          <button
            type="button"
            :aria-label="`Alternar conclusão de ${item.node.title}`"
            class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition"
            :class="
              item.status === 'completed'
                ? 'border-emerald-500 bg-emerald-600/25 text-emerald-300 hover:bg-emerald-600/40'
                : item.status === 'locked'
                  ? 'cursor-not-allowed border-red-900 bg-red-950/60 text-red-500'
                  : item.status === 'blocked'
                    ? 'cursor-not-allowed border-zinc-700 bg-zinc-900 text-zinc-500'
                    : item.isAtImmediateRisk
                      ? 'border-red-500/80 bg-red-950/40 text-red-300 hover:bg-red-900/40'
                      : 'border-amber-600/70 bg-amber-950/20 text-amber-400 hover:bg-amber-600/25'
            "
            @click="store.requestToggleNode(item.node.id)"
          >
            <Check v-if="item.status === 'completed'" class="h-4 w-4" />
            <ShieldAlert v-else-if="item.status === 'locked'" class="h-3.5 w-3.5" />
            <Lock v-else-if="item.status === 'blocked'" class="h-3.5 w-3.5" />
            <span v-else class="h-2 w-2 rounded-full bg-current opacity-60" />
          </button>

          <!-- Conteúdo do Item -->
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <button
                type="button"
                class="text-left"
                @click="store.focusNode(item.node.id)"
              >
                <h3
                  class="text-sm leading-snug font-semibold transition group-hover:text-amber-200"
                  :class="
                    item.status === 'completed'
                      ? 'text-zinc-400 line-through decoration-emerald-700'
                      : item.status === 'locked'
                        ? 'text-red-300/80 line-through decoration-red-700'
                        : 'text-[#f3efe6]'
                  "
                >
                  {{ item.node.title }}
                </h3>
              </button>

              <button
                type="button"
                title="Localizar no mapa"
                class="shrink-0 rounded-md p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-amber-400"
                @click="store.focusNode(item.node.id)"
              >
                <MapPin class="h-3.5 w-3.5" />
              </button>
            </div>

            <!-- Badges de categoria, área e NG -->
            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span
                class="rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                :class="CATEGORY_META[item.node.category].badgeClass"
              >
                {{ CATEGORY_META[item.node.category].shortLabel }}
              </span>

              <span class="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-400">
                {{ store.areaMap.get(item.node.areaId)?.name }}
              </span>

              <span
                v-if="item.node.ngCycle !== 'NG'"
                class="rounded border border-purple-700/60 bg-purple-950/60 px-1.5 py-0.5 text-[10px] font-bold text-purple-300"
              >
                {{ item.node.ngCycle }}
              </span>

              <!-- Badge de Risco Imediato -->
              <span
                v-if="item.isAtImmediateRisk"
                class="flex items-center gap-1 rounded border border-red-600/70 bg-red-950/80 px-1.5 py-0.5 text-[10px] font-bold text-red-300"
              >
                <AlertTriangle class="h-2.5 w-2.5" />
                Risco: {{ item.immediateThreats[0]?.title.replace(/^Derrotar\s+/i, '') }}
              </span>

              <!-- Badge de Missable futuro (ainda protegido por requisitos) -->
              <span
                v-else-if="item.isMissable && item.status !== 'completed' && item.status !== 'locked'"
                class="rounded border border-amber-800/60 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-400"
              >
                Missable
              </span>
            </div>

            <p class="mt-1.5 text-xs leading-relaxed text-zinc-400">
              {{ item.node.description }}
            </p>

            <!-- Rodapé contextual de dependência ou bloqueio -->
            <div
              v-if="item.status === 'blocked' && item.missingRequirements.length > 0"
              class="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-zinc-500"
            >
              <Lock class="h-3 w-3 shrink-0" />
              <span>Requer:</span>
              <button
                v-for="req in item.missingRequirements"
                :key="req.id"
                type="button"
                class="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-300 underline decoration-zinc-700 hover:text-amber-300"
                @click="store.focusNode(req.id, true)"
              >
                {{ req.title }}
              </button>
            </div>

            <div
              v-else-if="item.status === 'locked' && item.lockedByCompleted.length > 0"
              class="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-red-400"
            >
              <ShieldAlert class="h-3.5 w-3.5 shrink-0" />
              <span>
                Perdido neste ciclo (bloqueado por
                {{ item.lockedByCompleted.map((b) => b.title).join(', ') }})
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  </aside>
</template>
