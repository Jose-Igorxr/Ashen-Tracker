<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import {
  AlertTriangle,
  Check,
  Compass,
  Lock,
  MapPin,
  Maximize2,
  ShieldAlert,
  X,
} from 'lucide-vue-next'
import { CATEGORY_META, STATUS_META } from '@/data/labels'
import { createLothricMapSvgDataUrl, MAP_HEIGHT, MAP_WIDTH } from '@/data/lothricMapSvg'
import { useTrackerStore } from '@/stores/trackerStore'
import type { EvaluatedNode } from '@/types/game'

const store = useTrackerStore()

const mapContainerRef = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null
let markersLayer: L.LayerGroup | null = null
const markerById = new Map<string, L.Marker>()

const MAP_BOUNDS: L.LatLngBoundsExpression = [
  [0, 0],
  [MAP_HEIGHT, MAP_WIDTH],
]

function getMarkerStatusClass(item: EvaluatedNode): string {
  if (item.status === 'completed') return 'status-completed'
  if (item.status === 'locked') return 'status-locked'
  if (item.isAtImmediateRisk) return 'status-risk'
  if (item.status === 'available') return 'status-available'
  return 'status-blocked'
}

function buildMarkerIcon(item: EvaluatedNode, isSelected: boolean): L.DivIcon {
  const isBoss = item.node.category === 'boss'
  const statusClass = getMarkerStatusClass(item)
  const glyph =
    item.status === 'completed'
      ? '✓'
      : item.status === 'locked'
        ? '✕'
        : CATEGORY_META[item.node.category].glyph

  const size = isBoss ? 34 : 28
  const riskBadge =
    item.isAtImmediateRisk && item.status !== 'completed' && item.status !== 'locked'
      ? '<span style="position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:9999px;background:#dc2626;color:#fff;font-size:8px;display:flex;align-items:center;justify-content:center;border:1px solid #0d0d0f;">!</span>'
      : ''

  return L.divIcon({
    className: 'ashen-marker-wrapper',
    html: `<div class="ashen-marker ${statusClass} ${isBoss ? 'is-boss' : ''} ${isSelected ? 'is-selected' : ''}" title="${item.node.title}">${glyph}${riskBadge}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function renderMarkers() {
  if (!mapInstance || !markersLayer) return

  markersLayer.clearLayers()
  markerById.clear()

  for (const item of store.evaluatedNodes) {
    const isSelected = store.selectedNodeId === item.node.id
    const marker = L.marker(item.node.coords, {
      icon: buildMarkerIcon(item, isSelected),
      zIndexOffset: isSelected
        ? 900
        : item.isAtImmediateRisk
          ? 600
          : item.node.category === 'boss'
            ? 400
            : 100,
    })

    const statusLabel = item.isAtImmediateRisk
      ? '⚠ EM RISCO DE MISSABLE'
      : STATUS_META[item.status].label

    marker.bindTooltip(
      `<div style="font-size:11px;line-height:1.35;">
        <div style="font-weight:700;color:#f3efe6;">${item.node.title}</div>
        <div style="color:${item.isAtImmediateRisk ? '#f87171' : '#a8a29e'};margin-top:2px;">${CATEGORY_META[item.node.category].label} · ${statusLabel}</div>
      </div>`,
      {
        direction: 'top',
        offset: [0, -14],
        opacity: 0.96,
      },
    )

    marker.on('click', () => {
      store.focusNode(item.node.id, true)
    })

    marker.addTo(markersLayer)
    markerById.set(item.node.id, marker)
  }
}

function fitFullMap() {
  if (!mapInstance) return
  mapInstance.fitBounds(MAP_BOUNDS, { padding: [8, 8], animate: true })
}

function panToArea(areaId: string) {
  store.selectedAreaId = areaId
  if (!mapInstance) return
  if (areaId === 'all') {
    fitFullMap()
    return
  }
  const area = store.areaMap.get(areaId)
  if (area) {
    mapInstance.flyTo(area.coords, 0.35, { duration: 0.45 })
  }
}

onMounted(() => {
  if (!mapContainerRef.value) return

  mapInstance = L.map(mapContainerRef.value, {
    crs: L.CRS.Simple,
    minZoom: -1.4,
    maxZoom: 1.8,
    zoomSnap: 0.1,
    zoomDelta: 0.25,
    attributionControl: false,
    maxBounds: [
      [-140, -140],
      [MAP_HEIGHT + 140, MAP_WIDTH + 140],
    ],
    maxBoundsViscosity: 0.7,
  })

  const svgUrl = createLothricMapSvgDataUrl()
  L.imageOverlay(svgUrl, MAP_BOUNDS).addTo(mapInstance)

  markersLayer = L.layerGroup().addTo(mapInstance)
  mapInstance.fitBounds(MAP_BOUNDS, { padding: [18, 18] })

  renderMarkers()

  // Garante redimensionamento correto em mudanças de layout
  setTimeout(() => {
    mapInstance?.invalidateSize()
    fitFullMap()
  }, 150)
})

onBeforeUnmount(() => {
  mapInstance?.remove()
  mapInstance = null
  markersLayer = null
  markerById.clear()
})

watch(
  () => [store.evaluatedNodes, store.selectedNodeId],
  () => {
    renderMarkers()
  },
  { deep: false },
)

watch(
  () => store.focusRequestCounter,
  () => {
    if (!mapInstance || !store.selectedNodeId) return
    const item = store.evaluatedNodeMap.get(store.selectedNodeId)
    if (!item) return
    const targetZoom = Math.max(mapInstance.getZoom(), 0.25)
    mapInstance.flyTo(item.node.coords, targetZoom, { duration: 0.45 })
  },
)
</script>

<template>
  <section class="relative flex h-full min-h-[420px] flex-col overflow-hidden bg-[#09090b]">
    <!-- Barra superior do Mapa (Atalhos de Áreas) -->
    <div
      class="z-10 flex items-center justify-between gap-2 border-b border-zinc-800/80 bg-[#121216]/95 px-3 py-2"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <Compass class="h-4 w-4 shrink-0 text-amber-500" />
        <button
          type="button"
          class="shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium transition"
          :class="
            store.selectedAreaId === 'all'
              ? 'border-amber-600/70 bg-amber-950/50 text-amber-300'
              : 'border-zinc-800 bg-[#18181e] text-zinc-400 hover:text-zinc-200'
          "
          @click="panToArea('all')"
        >
          Toda Lothric
        </button>
        <button
          v-for="area in store.areas"
          :key="area.id"
          type="button"
          class="shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium transition"
          :class="
            store.selectedAreaId === area.id
              ? 'border-amber-600/70 bg-amber-950/50 text-amber-300'
              : 'border-zinc-800 bg-[#18181e] text-zinc-400 hover:text-zinc-200'
          "
          @click="panToArea(area.id)"
        >
          {{ area.name }}
        </button>
      </div>

      <button
        type="button"
        title="Enquadrar mapa inteiro"
        class="flex shrink-0 items-center gap-1 rounded-md border border-zinc-700/80 bg-[#1a1a20] px-2 py-1 text-[11px] text-zinc-300 transition hover:border-amber-600/60 hover:text-amber-300"
        @click="fitFullMap"
      >
        <Maximize2 class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Enquadrar</span>
      </button>
    </div>

    <!-- Container Leaflet -->
    <div ref="mapContainerRef" class="relative z-0 flex-1" />

    <!-- Legenda discreta (canto superior direito) -->
    <div
      class="pointer-events-auto absolute top-14 right-3 z-[400] hidden flex-col gap-1.5 rounded-lg border border-zinc-800/90 bg-[#121216]/90 px-3 py-2 text-[11px] text-zinc-300 shadow-lg backdrop-blur-sm sm:flex"
    >
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full border border-amber-400 bg-amber-900" />
        <span>Disponível</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full border border-red-400 bg-red-800 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
        <span class="text-red-300">Risco de Missable</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full border border-emerald-400 bg-emerald-900" />
        <span>Concluído</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full border border-zinc-500 bg-zinc-800" />
        <span class="text-zinc-400">Requisito Pendente</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full border border-red-800 bg-red-950" />
        <span class="text-red-400/80">Bloqueado (Perdido)</span>
      </div>
    </div>

    <!-- Card Flutuante do Nó Selecionado -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="store.selectedEvaluatedNode"
        class="absolute right-3 bottom-3 left-3 z-[450] max-w-md rounded-xl border bg-[#141419]/95 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.85)] backdrop-blur-md"
        :class="
          store.selectedEvaluatedNode.isAtImmediateRisk
            ? 'border-red-600/70'
            : 'border-zinc-700/80'
        "
      >
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                class="rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                :class="CATEGORY_META[store.selectedEvaluatedNode.node.category].badgeClass"
              >
                {{ CATEGORY_META[store.selectedEvaluatedNode.node.category].label }}
              </span>
              <span
                class="rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                :class="STATUS_META[store.selectedEvaluatedNode.status].badgeClass"
              >
                {{ STATUS_META[store.selectedEvaluatedNode.status].label }}
              </span>
              <span
                v-if="store.selectedEvaluatedNode.node.ngCycle !== 'NG'"
                class="rounded border border-purple-700/60 bg-purple-950/60 px-1.5 py-0.5 text-[10px] font-bold text-purple-300"
              >
                {{ store.selectedEvaluatedNode.node.ngCycle }}
              </span>
            </div>

            <h3 class="font-ds mt-1.5 text-base font-bold text-[#f3efe6]">
              {{ store.selectedEvaluatedNode.node.title }}
            </h3>
            <p class="mt-0.5 flex items-center gap-1 text-[11px] text-amber-400/90">
              <MapPin class="h-3 w-3" />
              <span>{{ store.areaMap.get(store.selectedEvaluatedNode.node.areaId)?.name }}</span>
              <span v-if="store.selectedEvaluatedNode.node.npc" class="text-zinc-500">
                · NPC: {{ store.selectedEvaluatedNode.node.npc }}
              </span>
            </p>
          </div>

          <button
            type="button"
            aria-label="Fechar detalhes do marcador"
            class="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
            @click="store.selectedNodeId = null"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <p class="mt-2 text-xs leading-relaxed text-zinc-300">
          {{ store.selectedEvaluatedNode.node.description }}
        </p>

        <!-- Alerta de Missable Imediato -->
        <div
          v-if="store.selectedEvaluatedNode.isAtImmediateRisk"
          class="mt-2.5 flex items-start gap-2 rounded-lg border border-red-800/70 bg-red-950/40 px-2.5 py-2 text-[11px] text-red-200"
        >
          <AlertTriangle class="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
          <div>
            <strong class="text-red-300">Em risco agora:</strong>
            bloqueado por
            <span class="font-semibold text-amber-300">
              {{ store.selectedEvaluatedNode.immediateThreats.map((t) => t.title).join(', ') }}
            </span>.
          </div>
        </div>

        <!-- Requisitos pendentes -->
        <div
          v-else-if="store.selectedEvaluatedNode.status === 'blocked'"
          class="mt-2.5 flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-2 text-[11px] text-zinc-400"
        >
          <Lock class="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
          <div>
            Requer:
            <span class="text-zinc-200">
              {{ store.selectedEvaluatedNode.missingRequirements.map((r) => r.title).join(', ') }}
            </span>
          </div>
        </div>

        <!-- Perdido permanentemente -->
        <div
          v-else-if="store.selectedEvaluatedNode.status === 'locked'"
          class="mt-2.5 flex items-start gap-2 rounded-lg border border-red-900/70 bg-red-950/30 px-2.5 py-2 text-[11px] text-red-300"
        >
          <ShieldAlert class="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
          <div>
            Perdido neste ciclo devido a:
            <span class="font-semibold">
              {{ store.selectedEvaluatedNode.lockedByCompleted.map((b) => b.title).join(', ') }}
            </span>
          </div>
        </div>

        <!-- Botão de ação direta -->
        <div class="mt-3 flex items-center justify-end gap-2">
          <button
            v-if="store.selectedEvaluatedNode.status === 'available'"
            type="button"
            class="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-[#0d0d0f] transition hover:bg-amber-500"
            @click="store.requestToggleNode(store.selectedEvaluatedNode.node.id)"
          >
            <Check class="h-3.5 w-3.5" />
            Marcar como Concluído
          </button>

          <button
            v-else-if="store.selectedEvaluatedNode.status === 'completed'"
            type="button"
            class="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-amber-600/60 hover:text-amber-300"
            @click="store.requestToggleNode(store.selectedEvaluatedNode.node.id)"
          >
            Desmarcar
          </button>
        </div>
      </div>
    </Transition>
  </section>
</template>
