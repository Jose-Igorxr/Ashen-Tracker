import type { GameArea, GameNode } from '@/types/game'

export const DS3_AREAS: GameArea[] = [
  {
    id: 'cemetery-of-ash',
    name: 'Cemitério das Cinzas',
    order: 1,
    region: 'Lothric Inicial',
    coords: [155, 140],
    description: 'Onde o Inaceso desperta e enfrenta o primeiro teste diante de Iudex Gundyr.',
  },
  {
    id: 'firelink-shrine',
    name: 'Santuário do Elo de Fogo',
    order: 2,
    region: 'Hub Central',
    coords: [390, 175],
    description: 'Refúgio dos Inacesos e ponto central de encontro para quase todas as questlines.',
  },
  {
    id: 'high-wall-of-lothric',
    name: 'Muralha Elevada de Lothric',
    order: 3,
    region: 'Castelo de Lothric',
    coords: [625, 295],
    description: 'Muralhas fortificadas dominadas por cavaleiros, dragões e o cão de guarda Vordt.',
  },
  {
    id: 'undead-settlement',
    name: 'Assentamento dos Mortos-Vivos',
    order: 4,
    region: 'Vale de Lothric',
    coords: [480, 560],
    description: 'Vilarejo corrompido com múltiplas cadeias de NPCs cruciais: Yoel, Siegward e Hodrick.',
  },
  {
    id: 'road-of-sacrifices',
    name: 'Estrada dos Sacrifícios',
    order: 5,
    region: 'Bosque da Crucificação',
    coords: [400, 825],
    description: 'Encruzilhada entre a Catedral das Profundezas e o pântano tóxico de Farron.',
  },
  {
    id: 'cathedral-of-the-deep',
    name: 'Catedral das Profundezas',
    order: 6,
    region: 'Terras Profundas',
    coords: [635, 1020],
    description: 'Sede de Rosaria e palco de um dos maiores conflitos de missables da platina.',
  },
  {
    id: 'farron-keep',
    name: 'Fortaleza de Farron',
    order: 7,
    region: 'Pântano de Farron',
    coords: [185, 995],
    description: 'Pântano envenenado que leva aos Vigilantes do Abismo — marco crítico para quests.',
  },
]

export const DS3_NODES: GameNode[] = [
  // =========================================================================
  // 1. CEMITÉRIO DAS CINZAS
  // =========================================================================
  {
    id: 'boss-iudex-gundyr',
    title: 'Derrotar Iudex Gundyr',
    description:
      'Retire a Espada Espiral de seu peito e derrote o juiz dos Inacesos para abrir o caminho ao Santuário do Elo de Fogo.',
    areaId: 'cemetery-of-ash',
    category: 'boss',
    ngCycle: 'NG',
    requires: [],
    lockedBy: [],
    coords: [160, 145],
  },
  {
    id: 'ring-wolf-plus-2',
    title: 'Anel do Lobo +2',
    description:
      'Exclusivo de NG++: localizado atrás da porta de saída da arena de Iudex Gundyr, próximo à parede esquerda.',
    areaId: 'cemetery-of-ash',
    category: 'ring',
    ngCycle: 'NG++',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [105, 195],
  },

  // =========================================================================
  // 2. SANTUÁRIO DO ELO DE FOGO
  // =========================================================================
  {
    id: 'gesture-rest',
    title: 'Gesto: Descansar',
    description:
      'Obtido automaticamente ao cravar a Espada Espiral e descansar pela primeira vez na fogueira do Santuário.',
    areaId: 'firelink-shrine',
    category: 'gesture',
    ngCycle: 'NG',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [395, 175],
  },
  {
    id: 'gesture-collapse',
    title: 'Gesto: Colapso (Hawkwood)',
    description:
      'Converse repetidamente com Hawkwood, o Desertor, sentado nos degraus do Santuário para receber o gesto.',
    areaId: 'firelink-shrine',
    category: 'gesture',
    ngCycle: 'NG',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [340, 130],
    npc: 'Hawkwood',
  },
  {
    id: 'ring-silver-serpent',
    title: 'Anel da Serpente Prateada Cobiçosa',
    description:
      'Acessível pelo telhado do Santuário (pulo na árvore ou Chave da Torre), atrás de uma parede ilusória nas vigas internas.',
    areaId: 'firelink-shrine',
    category: 'ring',
    ngCycle: 'NG',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [450, 130],
  },
  {
    id: 'quest-yuria-appear',
    title: 'Aparição de Yuria de Londor',
    description:
      'Após extrair 5 níveis com Yoel e recarregar o Santuário, Yoel morre e Yuria surge ao lado dele — essencial para o final Usurpação do Fogo, anéis e gestos.',
    areaId: 'firelink-shrine',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['quest-yoel-draw-5'],
    lockedBy: ['boss-abyss-watchers'],
    coords: [445, 225],
    npc: 'Yuria de Londor',
    missableHint:
      'Exige completar os 5 Selos Sombrios com Yoel ANTES de derrotar os Vigilantes do Abismo.',
  },
  {
    id: 'gesture-dignified-bow',
    title: 'Gesto: Reverência Digna (Yuria)',
    description:
      'Converse com Yuria de Londor no Santuário assim que ela aparecer para obter o gesto.',
    areaId: 'firelink-shrine',
    category: 'gesture',
    ngCycle: 'NG',
    requires: ['quest-yuria-appear'],
    lockedBy: [],
    coords: [380, 240],
    npc: 'Yuria de Londor',
    missableHint: 'Perdido permanentemente se Yuria nunca aparecer no Santuário.',
  },

  // =========================================================================
  // 3. MURALHA ELEVADA DE LOTHRIC
  // =========================================================================
  {
    id: 'covenant-way-of-blue',
    title: 'Juramento: Caminho Azul',
    description:
      'Fale com Emma, Alta Sacerdotisa do Castelo de Lothric, na catedral oposta à arena de Vordt.',
    areaId: 'high-wall-of-lothric',
    category: 'covenant',
    ngCycle: 'NG',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [670, 250],
    npc: 'Emma',
  },
  {
    id: 'quest-greirat-recruit',
    title: 'Recrutar Greirat do Assentamento',
    description:
      'Pegue a Chave da Cela abaixo da segunda fogueira da Muralha Elevada, liberte Greirat na prisão e aceite entregar o Anel de Pedra da Lágrima Azul para Loretta.',
    areaId: 'high-wall-of-lothric',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [625, 215],
    npc: 'Greirat',
  },
  {
    id: 'boss-vordt',
    title: 'Derrotar Vordt do Vale Boreal',
    description:
      'Chefe guardião da saída da Muralha Elevada. Com a Bandeira de Lothric de Emma, libera o acesso ao Assentamento dos Mortos-Vivos.',
    areaId: 'high-wall-of-lothric',
    category: 'boss',
    ngCycle: 'NG',
    requires: ['boss-iudex-gundyr'],
    lockedBy: [],
    coords: [600, 345],
  },

  // =========================================================================
  // 4. ASSENTAMENTO DOS MORTOS-VIVOS
  // =========================================================================
  {
    id: 'quest-yoel-recruit',
    title: 'Recrutar Yoel de Londor',
    description:
      'Desça a ponte destruída logo após chegar ao Assentamento dos Mortos-Vivos e aceite o serviço do peregrino Yoel para enviá-lo ao Santuário.',
    areaId: 'undead-settlement',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: ['boss-abyss-watchers'],
    coords: [545, 470],
    npc: 'Yoel de Londor',
    missableHint:
      'Se você derrotar os Vigilantes do Abismo antes de recrutá-lo, Yoel morre na ponte e toda a quest de Londor é perdida.',
  },
  {
    id: 'gesture-beckon',
    title: 'Gesto: Acenar (Yoel)',
    description:
      'Converse com Yoel no Santuário após recrutá-lo para receber o gesto "Acenar".',
    areaId: 'undead-settlement',
    category: 'gesture',
    ngCycle: 'NG',
    requires: ['quest-yoel-recruit'],
    lockedBy: ['boss-abyss-watchers'],
    coords: [525, 445],
    npc: 'Yoel de Londor',
    missableHint: 'Deve ser coletado antes de Yoel morrer (5 níveis ou após Vigilantes do Abismo).',
  },
  {
    id: 'quest-yoel-draw-5',
    title: 'Extrair Força Verdadeira 5x (5 Selos Sombrios)',
    description:
      'Suba de nível gratuitamente 5 vezes com Yoel acumulando Vacuidade (morra entre os níveis até atingir 15+ de Vacuidade).',
    areaId: 'undead-settlement',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['quest-yoel-recruit'],
    lockedBy: ['boss-abyss-watchers'],
    coords: [515, 520],
    npc: 'Yoel de Londor',
    missableHint:
      'CRÍTICO: Derrotar os Vigilantes do Abismo mata Yoel imediatamente e impede Yuria de aparecer!',
  },
  {
    id: 'quest-greirat-loretta',
    title: 'Entregar o Osso de Loretta a Greirat',
    description:
      'Recolha o Osso de Loretta no cadáver suspenso em uma varanda do Assentamento e entregue-o a Greirat no Santuário para liberar o gesto "Encolher-se" e suas expedições.',
    areaId: 'undead-settlement',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['quest-greirat-recruit', 'boss-vordt'],
    lockedBy: [],
    coords: [545, 610],
    npc: 'Greirat',
  },
  {
    id: 'covenant-mound-makers',
    title: 'Juramento: Criadores de Montes (Hodrick)',
    description:
      'Antes de derrotar a Grande Árvore, suba na gaiola nas costas do inimigo não-hostil nos telhados para ser levado ao Poço dos Vazios e falar com Hodrick.',
    areaId: 'undead-settlement',
    category: 'covenant',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: ['boss-curse-rotted-greatwood'],
    coords: [435, 515],
    npc: 'Cavaleiro Sagrado Hodrick',
    missableHint:
      'A queda do chão durante a luta contra a Grande Árvore mata Hodrick e bloqueia este acesso antecipado ao juramento!',
  },
  {
    id: 'quest-siegward-demon',
    title: 'Derrotar o Demônio de Fogo com Siegward',
    description:
      'Resolva o enigma do elevador da torre do gigante, desça na plataforma intermediária e ajude Siegward de Catarina contra o Demônio de Fogo (rende gestos Brinde e Dormir).',
    areaId: 'undead-settlement',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [420, 625],
    npc: 'Siegward de Catarina',
  },
  {
    id: 'ring-life-plus-1',
    title: 'Anel da Vida +1',
    description:
      'Exclusivo de NG+: na plataforma onde Siegward aguarda antes do Demônio de Fogo, caia para a borda inferior à direita da saída do elevador.',
    areaId: 'undead-settlement',
    category: 'ring',
    ngCycle: 'NG+',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [375, 610],
  },
  {
    id: 'boss-curse-rotted-greatwood',
    title: 'Derrotar Grande Árvore Apodrecida pela Maldição',
    description:
      'Chefe opcional do Assentamento. Recompensa com a Fornalha de Transposição (necessária para forjar anéis e magias de almas de chefes).',
    areaId: 'undead-settlement',
    category: 'boss',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [480, 580],
  },

  // =========================================================================
  // 5. ESTRADA DOS SACRIFÍCIOS
  // =========================================================================
  {
    id: 'quest-anri-horace-meet',
    title: 'Conhecer Anri e Horace na Fortaleza do Meio-Caminho',
    description:
      'Converse com Anri de Astora e Horace, o Silencioso, junto à fogueira Fortaleza do Meio-Caminho.',
    areaId: 'road-of-sacrifices',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [435, 760],
    npc: 'Anri & Horace',
  },
  {
    id: 'covenant-blue-sentinels',
    title: 'Juramento: Sentinelas Azuis',
    description:
      'Converse com Horace na Fortaleza do Meio-Caminho para receber o emblema dos Sentinelas Azuis.',
    areaId: 'road-of-sacrifices',
    category: 'covenant',
    ngCycle: 'NG',
    requires: ['quest-anri-horace-meet'],
    lockedBy: [],
    coords: [475, 800],
    npc: 'Horace',
  },
  {
    id: 'quest-sirris-intro',
    title: 'Quest inicial da Sirris dos Reinos Sem Sol',
    description:
      'Após chegar à Estrada dos Sacrifícios, fale com Sirris no Santuário do Elo de Fogo. Essencial para o gesto "Lealdade da Lua Negra", Anel do Gato Prateado e acesso tardio aos Criadores de Montes.',
    areaId: 'road-of-sacrifices',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['quest-anri-horace-meet'],
    lockedBy: ['covenant-rosaria-pale-tongue'],
    coords: [350, 775],
    npc: 'Sirris',
    missableHint:
      'BLOQUEADO se você oferecer uma Língua Pálida para subir de rank ou equipar o juramento Dedos de Rosaria!',
  },
  {
    id: 'quest-orbeck-recruit',
    title: 'Recrutar Orbeck de Vinheim',
    description:
      'Nas ruínas acima do Bosque da Crucificação (com 10+ de Inteligência), prometa trazer pergaminhos de feitiçaria para enviá-lo ao Santuário.',
    areaId: 'road-of-sacrifices',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [345, 855],
    npc: 'Orbeck de Vinheim',
  },
  {
    id: 'quest-orbeck-scroll',
    title: 'Entregar 1º Pergaminho a Orbeck (Sábio ou Dourado)',
    description:
      'Colete o Pergaminho do Sábio ou Pergaminho Dourado no Pântano de Farron e entregue-o a Orbeck antes de derrotar os Vigilantes do Abismo para que ele não abandone o Santuário.',
    areaId: 'road-of-sacrifices',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['quest-orbeck-recruit'],
    lockedBy: ['boss-abyss-watchers'],
    coords: [305, 880],
    npc: 'Orbeck de Vinheim',
    missableHint:
      'Se você derrotar 4 chefes (incluindo os Vigilantes do Abismo) após recrutá-lo sem entregar um pergaminho, Orbeck some permanentemente.',
  },
  {
    id: 'boss-crystal-sage',
    title: 'Derrotar Sábio de Cristal',
    description:
      'Mestre das ilusões nas ruínas do Bosque da Crucificação. Libera a passagem para a Catedral das Profundezas.',
    areaId: 'road-of-sacrifices',
    category: 'boss',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [450, 885],
  },

  // =========================================================================
  // 6. CATEDRAL DAS PROFUNDEZAS
  // =========================================================================
  {
    id: 'covenant-rosaria-discover',
    title: 'Descobrir Câmara de Rosaria (Dedos de Rosaria)',
    description:
      'Atravesse as vigas superiores da Catedral das Profundezas para alcançar a Câmara de Rosaria. Apenas descobrir a câmara e pegar o item NÃO quebra a quest da Sirris.',
    areaId: 'cathedral-of-the-deep',
    category: 'covenant',
    ngCycle: 'NG',
    requires: ['boss-crystal-sage'],
    lockedBy: [],
    coords: [665, 985],
    npc: 'Rosaria',
  },
  {
    id: 'covenant-rosaria-pale-tongue',
    title: 'Oferecer Língua Pálida a Rosaria (Subir Rank)',
    description:
      'Entregue 1 Língua Pálida como oferenda de juramento para Rosaria (habilita o sinal de invocação de Heysel em Farron, mas torna Sirris hostil).',
    areaId: 'cathedral-of-the-deep',
    category: 'covenant',
    ngCycle: 'NG',
    requires: ['covenant-rosaria-discover'],
    lockedBy: [],
    coords: [625, 1065],
    npc: 'Rosaria',
  },
  {
    id: 'quest-siegward-well',
    title: 'Resgatar Siegward do Poço na Catedral',
    description:
      'Após abrir as portas azuis da Catedral e encontrar Patches, devolva a armadura de Catarina a Siegward no poço da Capela da Purificação.',
    areaId: 'cathedral-of-the-deep',
    category: 'quest',
    ngCycle: 'NG',
    requires: ['quest-siegward-demon', 'boss-crystal-sage'],
    lockedBy: [],
    coords: [580, 995],
    npc: 'Siegward & Patches',
  },

  // =========================================================================
  // 7. FORTALEZA DE FARRON
  // =========================================================================
  {
    id: 'quest-sirris-dreamchaser',
    title: 'Cinzas do Caçador de Sonhos & Gesto "Lealdade da Lua Negra"',
    description:
      'Pegue as Cinzas do Caçador de Sonhos atrás de uma parede ilusória perto do Lobo Ancião de Farron, entregue à Serva do Santuário e fale com Sirris para ganhar o gesto.',
    areaId: 'farron-keep',
    category: 'gesture',
    ngCycle: 'NG',
    requires: ['quest-sirris-intro'],
    lockedBy: ['covenant-rosaria-pale-tongue'],
    coords: [250, 935],
    npc: 'Sirris',
    missableHint:
      'Bloqueado se oferecer Língua Pálida a Rosaria antes de concluir a questline de Sirris.',
  },
  {
    id: 'covenant-watchdogs-of-farron',
    title: 'Juramento: Cães de Guarda de Farron',
    description:
      'Suba a escada da torre no pântano de Farron e ore diante do Lobo Ancião de Farron.',
    areaId: 'farron-keep',
    category: 'covenant',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [235, 1045],
    npc: 'Lobo Ancião de Farron',
  },
  {
    id: 'ring-sage',
    title: 'Anel do Sábio',
    description:
      'Localizado nas ruínas semi-submersas do Bosque da Crucificação / entrada de Farron, acelera a conjuração de magias.',
    areaId: 'farron-keep',
    category: 'ring',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [145, 920],
  },
  {
    id: 'gesture-proper-bow',
    title: 'Gesto: Reverência Adequada (Heysel)',
    description:
      'Após oferecer 1 Língua Pálida a Rosaria e derrotar Heysel invasora, invoque Dedo Amarelo Heysel próximo à torre das lesmas em Farron ANTES dos Vigilantes do Abismo.',
    areaId: 'farron-keep',
    category: 'gesture',
    ngCycle: 'NG',
    requires: ['covenant-rosaria-pale-tongue'],
    lockedBy: ['boss-abyss-watchers'],
    coords: [120, 1005],
    npc: 'Dedo Amarelo Heysel',
    missableHint:
      'Dilema clássico da platina: exige Língua Pálida (que quebra Sirris) e desaparece ao derrotar os Vigilantes do Abismo!',
  },
  {
    id: 'boss-abyss-watchers',
    title: 'Derrotar Vigilantes do Abismo',
    description:
      'Primeiro Lorde das Cinzas (Legião dos Mortos-Vivos de Farron). Ponto de não retorno para Yoel de Londor, Yuria, Heysel e o prazo inicial de Orbeck!',
    areaId: 'farron-keep',
    category: 'boss',
    ngCycle: 'NG',
    requires: ['boss-vordt'],
    lockedBy: [],
    coords: [175, 1095],
  },
]

export const STARTING_CLASSES = [
  'Cavaleiro',
  'Mercenário',
  'Guerreiro',
  'Arauto',
  'Ladrão',
  'Assassino',
  'Feiticeiro',
  'Piromante',
  'Clérigo',
  'Despojado',
]
