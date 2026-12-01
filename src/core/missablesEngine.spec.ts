import { describe, expect, it } from 'vitest'
import {
  checkConsequences,
  computeNodeStatus,
  evaluateAllNodes,
  getDependentCompletedNodes,
  getProgressStats,
  getRiskTriggerSummaries,
  isCycleEligible,
} from './missablesEngine'
import { DS3_NODES } from '@/data/ds3Seed'

describe('missablesEngine — Dark Souls III Dependency & Missables Core', () => {
  it('calcula status inicial corretamente (apenas nós sem requires começam available)', () => {
    expect(computeNodeStatus('boss-iudex-gundyr', [], DS3_NODES)).toBe('available')
    expect(computeNodeStatus('boss-vordt', [], DS3_NODES)).toBe('blocked')
    expect(computeNodeStatus('quest-yoel-recruit', [], DS3_NODES)).toBe('blocked')
  })

  it('desbloqueia nós dependentes ao cumprir requires', () => {
    const afterGundyr = ['boss-iudex-gundyr']
    expect(computeNodeStatus('boss-iudex-gundyr', afterGundyr, DS3_NODES)).toBe('completed')
    expect(computeNodeStatus('boss-vordt', afterGundyr, DS3_NODES)).toBe('available')
    expect(computeNodeStatus('quest-greirat-recruit', afterGundyr, DS3_NODES)).toBe('available')

    const afterVordt = ['boss-iudex-gundyr', 'boss-vordt']
    expect(computeNodeStatus('quest-yoel-recruit', afterVordt, DS3_NODES)).toBe('available')
    expect(computeNodeStatus('quest-yoel-draw-5', afterVordt, DS3_NODES)).toBe('blocked')
  })

  it('detecta bloqueios diretos e em cascata ao simular derrotar Vigilantes do Abismo sem completar Yoel', () => {
    const completed = ['boss-iudex-gundyr', 'boss-vordt', 'quest-yoel-recruit']
    const report = checkConsequences('boss-abyss-watchers', completed, DS3_NODES)

    const directIds = report.directLocks.map((n) => n.id)
    const cascadingIds = report.cascadingLocks.map((n) => n.id)
    const willLockIds = report.willLock.map((n) => n.id)

    // Yoel já foi recrutado, logo NÃO deve aparecer como perda
    expect(willLockIds).not.toContain('quest-yoel-recruit')

    // Perdas diretas: Extrair Força 5x, Gesto Acenar, Aparição de Yuria, Pergaminho Orbeck, Reverência Adequada
    expect(directIds).toContain('quest-yoel-draw-5')
    expect(directIds).toContain('gesture-beckon')
    expect(directIds).toContain('quest-yuria-appear')
    expect(directIds).toContain('quest-orbeck-scroll')
    expect(directIds).toContain('gesture-proper-bow')

    // Perda em cascata: Gesto Reverência Digna (não tem Abyss Watchers em lockedBy, mas depende de Yuria!)
    expect(cascadingIds).toContain('gesture-dignified-bow')
  })

  it('marca nós como locked (incluindo cascata) após concluir Vigilantes do Abismo antes de Yoel', () => {
    const completed = ['boss-iudex-gundyr', 'boss-vordt', 'boss-abyss-watchers']

    expect(computeNodeStatus('quest-yoel-recruit', completed, DS3_NODES)).toBe('locked')
    expect(computeNodeStatus('quest-yoel-draw-5', completed, DS3_NODES)).toBe('locked')
    expect(computeNodeStatus('quest-yuria-appear', completed, DS3_NODES)).toBe('locked')
    expect(computeNodeStatus('gesture-dignified-bow', completed, DS3_NODES)).toBe('locked')
  })

  it('NÃO alerta sobre cadeia de Yoel/Yuria se o jogador já concluiu todas as etapas antes dos Vigilantes', () => {
    const completed = [
      'boss-iudex-gundyr',
      'boss-vordt',
      'quest-yoel-recruit',
      'gesture-beckon',
      'quest-yoel-draw-5',
      'quest-yuria-appear',
      'gesture-dignified-bow',
      'quest-orbeck-recruit',
      'quest-orbeck-scroll',
      'boss-crystal-sage',
      'covenant-rosaria-discover',
      'covenant-rosaria-pale-tongue',
      'gesture-proper-bow',
    ]

    const report = checkConsequences('boss-abyss-watchers', completed, DS3_NODES)
    expect(report.willLock).toHaveLength(0)
  })

  it('detecta conflito clássico Sirris vs Rosaria (Língua Pálida)', () => {
    const completed = [
      'boss-iudex-gundyr',
      'boss-vordt',
      'quest-anri-horace-meet',
      'boss-crystal-sage',
      'covenant-rosaria-discover',
    ]

    const report = checkConsequences('covenant-rosaria-pale-tongue', completed, DS3_NODES)
    const willLockIds = report.willLock.map((n) => n.id)

    expect(willLockIds).toContain('quest-sirris-intro')
    expect(willLockIds).toContain('quest-sirris-dreamchaser')

    // Após oferecer Língua Pálida, Sirris fica permanentemente locked
    const afterTongue = [...completed, 'covenant-rosaria-pale-tongue']
    expect(computeNodeStatus('quest-sirris-intro', afterTongue, DS3_NODES)).toBe('locked')
    expect(computeNodeStatus('quest-sirris-dreamchaser', afterTongue, DS3_NODES)).toBe('locked')
  })

  it('detecta perda do juramento Criadores de Montes ao matar a Grande Árvore', () => {
    const completed = ['boss-iudex-gundyr', 'boss-vordt']
    const report = checkConsequences('boss-curse-rotted-greatwood', completed, DS3_NODES)

    expect(report.willLock.map((n) => n.id)).toEqual(['covenant-mound-makers'])
  })

  it('identifica nós em risco imediato no Radar de Missables quando o chefe gatilho está disponível', () => {
    const completed = ['boss-iudex-gundyr', 'boss-vordt']
    const evaluated = evaluateAllNodes(DS3_NODES, completed, 'NG')

    const yoel = evaluated.find((e) => e.node.id === 'quest-yoel-recruit')
    const moundMakers = evaluated.find((e) => e.node.id === 'covenant-mound-makers')
    const vordt = evaluated.find((e) => e.node.id === 'boss-vordt')

    expect(yoel?.isAtImmediateRisk).toBe(true)
    expect(yoel?.immediateThreats.map((t) => t.id)).toContain('boss-abyss-watchers')

    expect(moundMakers?.isAtImmediateRisk).toBe(true)
    expect(moundMakers?.immediateThreats.map((t) => t.id)).toContain('boss-curse-rotted-greatwood')

    expect(vordt?.isAtImmediateRisk).toBe(false)

    const radar = getRiskTriggerSummaries(DS3_NODES, completed, 'NG')
    expect(radar[0]?.triggerNode.id).toBe('boss-abyss-watchers')
    expect(radar.some((r) => r.triggerNode.id === 'boss-curse-rotted-greatwood')).toBe(true)
  })

  it('filtra corretamente os ciclos NG / NG+ / NG++', () => {
    expect(isCycleEligible('NG', 'NG')).toBe(true)
    expect(isCycleEligible('NG+', 'NG')).toBe(false)
    expect(isCycleEligible('NG++', 'NG+')).toBe(false)
    expect(isCycleEligible('NG+', 'NG+')).toBe(true)
    expect(isCycleEligible('NG++', 'NG++')).toBe(true)

    const ngNodes = evaluateAllNodes(DS3_NODES, [], 'NG')
    const ngPlusNodes = evaluateAllNodes(DS3_NODES, [], 'NG+')
    const ngPlus2Nodes = evaluateAllNodes(DS3_NODES, [], 'NG++')

    expect(ngNodes.some((n) => n.node.id === 'ring-life-plus-1')).toBe(false)
    expect(ngPlusNodes.some((n) => n.node.id === 'ring-life-plus-1')).toBe(true)
    expect(ngPlusNodes.some((n) => n.node.id === 'ring-wolf-plus-2')).toBe(false)
    expect(ngPlus2Nodes.some((n) => n.node.id === 'ring-wolf-plus-2')).toBe(true)
  })

  it('identifica dependentes concluídos ao desmarcar um pré-requisito e calcula estatísticas', () => {
    const completed = [
      'boss-iudex-gundyr',
      'boss-vordt',
      'quest-yoel-recruit',
      'quest-yoel-draw-5',
      'quest-yuria-appear',
    ]

    const dependents = getDependentCompletedNodes('quest-yoel-recruit', completed, DS3_NODES)
    expect(dependents.map((d) => d.id)).toEqual(['quest-yoel-draw-5', 'quest-yuria-appear'])

    const stats = getProgressStats(evaluateAllNodes(DS3_NODES, completed, 'NG'))
    expect(stats.completed).toBe(5)
    expect(stats.locked).toBe(0)
    expect(stats.total).toBeGreaterThan(5)
  })
})
