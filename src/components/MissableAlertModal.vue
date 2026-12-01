<script setup lang="ts">
import { AlertOctagon, ArrowRight, Link2Off, ShieldAlert, X } from 'lucide-vue-next'
import { CATEGORY_META } from '@/data/labels'
import { useTrackerStore } from '@/stores/trackerStore'

const store = useTrackerStore()

function inspectAndCancel(nodeId: string) {
  store.cancelPendingNode()
  store.focusNode(nodeId, true)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="store.pendingConfirmation"
      class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="missable-modal-title"
    >
      <div
        class="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-red-700/70 bg-[#141216] shadow-[0_0_55px_rgba(220,38,38,0.28)]"
      >
        <!-- Cabeçalho Carmesim -->
        <div class="border-b border-red-900/60 bg-gradient-to-r from-red-950/90 via-[#1f1114] to-[#161216] px-5 py-4">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-start gap-3">
              <div
                class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-600/60 bg-red-950 text-red-400"
              >
                <AlertOctagon class="h-6 w-6" />
              </div>
              <div>
                <p class="text-[11px] font-bold tracking-[0.2em] text-red-400 uppercase">
                  Alerta de Missable Permanente
                </p>
                <h2
                  id="missable-modal-title"
                  class="font-ds mt-0.5 text-lg font-bold text-[#f3efe6]"
                >
                  Consequências de "{{ store.pendingConfirmation.triggerNode.title }}"
                </h2>
              </div>
            </div>

            <button
              type="button"
              aria-label="Fechar alerta"
              class="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
              @click="store.cancelPendingNode()"
            >
              <X class="h-5 w-5" />
            </button>
          </div>
        </div>

        <!-- Corpo rolável -->
        <div class="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <p class="text-sm leading-relaxed text-zinc-300">
            Se você marcar
            <strong class="text-amber-300">{{ store.pendingConfirmation.triggerNode.title }}</strong>
            agora no ciclo <strong class="text-amber-400">{{ store.currentCycle }}</strong>,
            <strong class="text-red-400">
              {{ store.pendingConfirmation.willLock.length }}
              {{ store.pendingConfirmation.willLock.length === 1 ? 'item/quest será bloqueado' : 'itens/quests serão bloqueados' }}
              permanentemente
            </strong>
            até o próximo ciclo de New Game:
          </p>

          <!-- Bloqueios Diretos -->
          <div v-if="store.pendingConfirmation.directLocks.length > 0" class="space-y-2">
            <div class="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-red-400 uppercase">
              <ShieldAlert class="h-3.5 w-3.5" />
              <span>Bloqueios Diretos ({{ store.pendingConfirmation.directLocks.length }})</span>
            </div>
            <ul class="space-y-2">
              <li
                v-for="node in store.pendingConfirmation.directLocks"
                :key="node.id"
                class="rounded-lg border border-red-900/60 bg-red-950/25 p-3"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span
                        class="rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                        :class="CATEGORY_META[node.category].badgeClass"
                      >
                        {{ CATEGORY_META[node.category].label }}
                      </span>
                      <span class="text-sm font-semibold text-zinc-100">{{ node.title }}</span>
                    </div>
                    <p class="mt-1 text-xs leading-relaxed text-zinc-400">
                      {{ node.missableHint || node.description }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="flex shrink-0 items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900/90 px-2 py-1 text-[11px] font-medium text-amber-300 transition hover:border-amber-500/60 hover:bg-zinc-800"
                    @click="inspectAndCancel(node.id)"
                  >
                    <span>Ver</span>
                    <ArrowRight class="h-3 w-3" />
                  </button>
                </div>
              </li>
            </ul>
          </div>

          <!-- Bloqueios em Cascata -->
          <div v-if="store.pendingConfirmation.cascadingLocks.length > 0" class="space-y-2">
            <div class="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-400 uppercase">
              <Link2Off class="h-3.5 w-3.5" />
              <span>
                Perdidos em Cascata por Dependência ({{ store.pendingConfirmation.cascadingLocks.length }})
              </span>
            </div>
            <ul class="space-y-2">
              <li
                v-for="node in store.pendingConfirmation.cascadingLocks"
                :key="node.id"
                class="rounded-lg border border-amber-900/50 bg-amber-950/20 p-3"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span
                        class="rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                        :class="CATEGORY_META[node.category].badgeClass"
                      >
                        {{ CATEGORY_META[node.category].label }}
                      </span>
                      <span class="text-sm font-semibold text-zinc-100">{{ node.title }}</span>
                    </div>
                    <p class="mt-1 text-xs leading-relaxed text-zinc-400">
                      {{ node.missableHint || node.description }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="flex shrink-0 items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900/90 px-2 py-1 text-[11px] font-medium text-amber-300 transition hover:border-amber-500/60 hover:bg-zinc-800"
                    @click="inspectAndCancel(node.id)"
                  >
                    <span>Ver</span>
                    <ArrowRight class="h-3 w-3" />
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Rodapé com confirmação explícita -->
        <div
          class="flex flex-col-reverse gap-2 border-t border-zinc-800 bg-[#101014] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end"
        >
          <button
            type="button"
            class="rounded-lg border border-amber-600/60 bg-amber-600/15 px-4 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-600/25"
            @click="store.cancelPendingNode()"
          >
            Cancelar (Concluir missables antes)
          </button>
          <button
            type="button"
            class="rounded-lg border border-red-600 bg-red-700/90 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
            @click="store.confirmPendingNode()"
          >
            Prosseguir e perder neste ciclo
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
