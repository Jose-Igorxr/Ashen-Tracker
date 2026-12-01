<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ListChecks, Map as MapIcon } from 'lucide-vue-next'
import ChecklistPanel from '@/components/ChecklistPanel.vue'
import LothricMap from '@/components/LothricMap.vue'
import MissableAlertModal from '@/components/MissableAlertModal.vue'
import ProfileModal from '@/components/ProfileModal.vue'
import TopBar from '@/components/TopBar.vue'
import { useTrackerStore } from '@/stores/trackerStore'

const store = useTrackerStore()

const showProfileModal = ref(false)
const mobileTab = ref<'map' | 'checklist'>('map')

onMounted(() => {
  store.init()
})
</script>

<template>
  <div class="flex h-screen flex-col overflow-hidden bg-[#0d0d0f] text-[#e5e2dc]">
    <TopBar @open-profiles="showProfileModal = true" />

    <!-- Abas móveis (em desktop ambas ficam visíveis lado a lado) -->
    <div class="flex shrink-0 border-b border-zinc-800 bg-[#121216] lg:hidden">
      <button
        type="button"
        class="flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-semibold transition"
        :class="
          mobileTab === 'map'
            ? 'border-b-2 border-amber-500 text-amber-300'
            : 'text-zinc-400 hover:text-zinc-200'
        "
        @click="mobileTab = 'map'"
      >
        <MapIcon class="h-4 w-4" />
        Mapa de Lothric
      </button>
      <button
        type="button"
        class="flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-semibold transition"
        :class="
          mobileTab === 'checklist'
            ? 'border-b-2 border-amber-500 text-amber-300'
            : 'text-zinc-400 hover:text-zinc-200'
        "
        @click="mobileTab = 'checklist'"
      >
        <ListChecks class="h-4 w-4" />
        Checklist &amp; Radar
        <span
          v-if="store.stats.atImmediateRisk > 0"
          class="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
        >
          {{ store.stats.atImmediateRisk }}
        </span>
      </button>
    </div>

    <!-- Banner de erro IndexedDB se ocorrer -->
    <div
      v-if="store.storageError"
      class="shrink-0 border-b border-red-800 bg-red-950/60 px-4 py-2 text-xs text-red-200"
    >
      Erro ao acessar IndexedDB: {{ store.storageError }}
    </div>

    <!-- Conteúdo Principal Sincronizado -->
    <main class="relative flex min-h-0 flex-1 overflow-hidden">
      <div
        v-if="store.isLoading"
        class="flex flex-1 items-center justify-center text-sm text-zinc-400"
      >
        Carregando crônicas de Lothric do IndexedDB...
      </div>

      <template v-else>
        <!-- Mapa Interativo (esquerda) -->
        <div
          class="min-h-0 flex-1"
          :class="mobileTab === 'map' ? 'block' : 'hidden lg:block'"
        >
          <LothricMap />
        </div>

        <!-- Painel de Checklist & Radar de Missables (direita) -->
        <div
          class="min-h-0 w-full shrink-0 lg:w-[440px] xl:w-[490px]"
          :class="mobileTab === 'checklist' ? 'block' : 'hidden lg:block'"
        >
          <ChecklistPanel />
        </div>
      </template>
    </main>

    <!-- Modais -->
    <MissableAlertModal />
    <ProfileModal :open="showProfileModal" @close="showProfileModal = false" />

    <!-- Toast de feedback -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="store.toastMessage"
        class="pointer-events-none fixed bottom-4 left-1/2 z-[1100] -translate-x-1/2 rounded-lg border border-amber-700/70 bg-[#18161a]/95 px-4 py-2 text-xs font-medium text-amber-200 shadow-2xl backdrop-blur-md"
      >
        {{ store.toastMessage }}
      </div>
    </Transition>
  </div>
</template>
