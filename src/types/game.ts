export type NodeCategory = 'boss' | 'quest' | 'ring' | 'gesture' | 'covenant'

export type NGCycle = 'NG' | 'NG+' | 'NG++'

export type NodeStatus = 'available' | 'completed' | 'locked' | 'blocked'

export interface GameArea {
  id: string
  name: string
  order: number
  region: string
  /** Coordenadas centrais [y, x] no mapa esquemático Leaflet CRS.Simple (800 x 1200) */
  coords: [number, number]
  description: string
}

export interface GameNode {
  id: string
  title: string
  description: string
  areaId: string
  category: NodeCategory
  ngCycle: NGCycle
  /** IDs de nós que precisam ser concluídos antes deste nó ficar disponível */
  requires: string[]
  /** IDs de nós que, se concluídos antes deste nó, bloqueiam este nó permanentemente no ciclo atual */
  lockedBy: string[]
  /** Coordenadas [y, x] no sistema Leaflet CRS.Simple (altura 0..800, largura 0..1200) */
  coords: [number, number]
  /** Personagem / NPC relacionado (opcional) */
  npc?: string
  /** Dica breve sobre como evitar perder este item/quest */
  missableHint?: string
}

export interface ConsequenceReport {
  triggerNode: GameNode
  /** Nós que possuem triggerNode.id diretamente em lockedBy */
  directLocks: GameNode[]
  /** Nós bloqueados em cascata por dependerem (requires) de um nó em directLocks */
  cascadingLocks: GameNode[]
  /** Lista unificada e ordenada de todos os nós que serão perdidos permanentemente */
  willLock: GameNode[]
}

export interface EvaluatedNode {
  node: GameNode
  status: NodeStatus
  /** Requisitos ainda não concluídos (para nós blocked) */
  missingRequirements: GameNode[]
  /** Gatilhos já concluídos que bloquearam este nó (direta ou indiretamente) */
  lockedByCompleted: GameNode[]
  /** Nós que bloqueiam este nó e ainda não foram concluídos */
  pendingBlockers: GameNode[]
  /** Nós atualmente disponíveis (ou alcançáveis como próximo passo) que bloqueiam este nó */
  immediateThreats: GameNode[]
  /** Indica se o nó corre risco imediato de ser perdido no próximo chefe/ação disponível */
  isAtImmediateRisk: boolean
  /** Indica se este nó é um missable (possui lockedBy direto ou herda de um pré-requisito missable) */
  isMissable: boolean
}

export interface RiskTriggerSummary {
  triggerNode: GameNode
  triggerStatus: NodeStatus
  atRiskNodes: GameNode[]
  directCount: number
  cascadingCount: number
}

export interface ProgressStats {
  total: number
  completed: number
  available: number
  blocked: number
  locked: number
  atImmediateRisk: number
  completionPercent: number
}

export interface SaveProfile {
  id?: number
  name: string
  startingClass: string
  ngCycle: NGCycle
  completedNodeIds: string[]
  createdAt: number
  updatedAt: number
}
