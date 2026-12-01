import type { NodeCategory, NodeStatus } from '@/types/game'

export const CATEGORY_META: Record<
  NodeCategory,
  { label: string; shortLabel: string; glyph: string; badgeClass: string }
> = {
  boss: {
    label: 'Chefe',
    shortLabel: 'Chefe',
    glyph: '☠',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-700/60',
  },
  quest: {
    label: 'Questline',
    shortLabel: 'Quest',
    glyph: '❖',
    badgeClass: 'bg-sky-950/60 text-sky-300 border-sky-700/50',
  },
  ring: {
    label: 'Anel',
    shortLabel: 'Anel',
    glyph: '◎',
    badgeClass: 'bg-purple-950/60 text-purple-300 border-purple-700/50',
  },
  gesture: {
    label: 'Gesto',
    shortLabel: 'Gesto',
    glyph: '✦',
    badgeClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50',
  },
  covenant: {
    label: 'Juramento',
    shortLabel: 'Juramento',
    glyph: '⛨',
    badgeClass: 'bg-rose-950/60 text-rose-300 border-rose-700/50',
  },
}

export const STATUS_META: Record<
  NodeStatus,
  { label: string; badgeClass: string }
> = {
  available: {
    label: 'Disponível',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  },
  completed: {
    label: 'Concluído',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  },
  blocked: {
    label: 'Aguardando Requisito',
    badgeClass: 'bg-zinc-800/80 text-zinc-400 border-zinc-700',
  },
  locked: {
    label: 'Bloqueado (Perdido)',
    badgeClass: 'bg-red-950/80 text-red-300 border-red-700/70',
  },
}
