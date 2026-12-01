/**
 * Mapa esquemático estilizado (1200 x 800) das áreas iniciais conectadas de Lothric
 * para uso offline-first com Leaflet L.CRS.Simple + L.imageOverlay.
 *
 * Sistema de coordenadas:
 * - Leaflet CRS.Simple usa [y, x] com y = 0 na base e y = 800 no topo.
 * - SVG usa ySvg = 800 - yLeaflet.
 */

export const MAP_WIDTH = 1200
export const MAP_HEIGHT = 800

export function createLothricMapSvgDataUrl(): string {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <radialGradient id="bgVignette" cx="50%" cy="50%" r="68%">
      <stop offset="0%" stop-color="#191920" />
      <stop offset="65%" stop-color="#111115" />
      <stop offset="100%" stop-color="#09090b" />
    </radialGradient>

    <radialGradient id="emberGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.22" />
      <stop offset="55%" stop-color="#d97706" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#d97706" stop-opacity="0" />
    </radialGradient>

    <radialGradient id="crimsonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#dc2626" stop-opacity="0.22" />
      <stop offset="60%" stop-color="#991b1b" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#991b1b" stop-opacity="0" />
    </radialGradient>

    <pattern id="cartographyGrid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#262630" stroke-width="0.7" stroke-opacity="0.45" />
      <path d="M 30 0 L 30 60 M 0 30 L 60 30" fill="none" stroke="#1e1e26" stroke-width="0.4" stroke-opacity="0.35" />
    </pattern>

    <filter id="softBlur">
      <feGaussianBlur stdDeviation="2.5" />
    </filter>
  </defs>

  <!-- Fundo escuro carvão + malha cartográfica -->
  <rect width="1200" height="800" fill="url(#bgVignette)" />
  <rect width="1200" height="800" fill="url(#cartographyGrid)" />

  <!-- Moldura ornamental estilo pergaminho sombrio -->
  <rect x="18" y="18" width="1164" height="764" fill="none" stroke="#3f362b" stroke-width="1.5" stroke-opacity="0.7" />
  <rect x="26" y="26" width="1148" height="748" fill="none" stroke="#d97706" stroke-width="0.7" stroke-opacity="0.35" stroke-dasharray="8 4" />

  <!-- Curvas topográficas decorativas -->
  <g fill="none" stroke="#2c2926" stroke-width="1" stroke-opacity="0.55">
    <ellipse cx="175" cy="410" rx="145" ry="110" />
    <ellipse cx="175" cy="410" rx="180" ry="140" stroke-dasharray="5 7" />
    <ellipse cx="560" cy="320" rx="170" ry="125" />
    <ellipse cx="1015" cy="175" rx="135" ry="95" />
    <ellipse cx="995" cy="615" rx="155" ry="110" />
  </g>

  <!-- Halos de brasa / risco nas zonas principais -->
  <circle cx="175" cy="410" r="145" fill="url(#emberGlow)" />
  <circle cx="560" cy="320" r="175" fill="url(#emberGlow)" />
  <circle cx="1020" cy="170" r="140" fill="url(#crimsonGlow)" />
  <circle cx="1010" cy="620" r="165" fill="url(#crimsonGlow)" />

  <!-- ========================================================= -->
  <!-- ROTAS DE CONEXÃO ENTRE ÁREAS (ySvg = 800 - yLeaflet)      -->
  <!-- ========================================================= -->
  <g fill="none" stroke-linecap="round">
    <!-- Cemitério (140, 645) -> Santuário (175, 410) -->
    <path d="M 140 645 C 142 560, 168 500, 175 410" stroke="#d97706" stroke-width="3" stroke-opacity="0.45" />
    <path d="M 140 645 C 142 560, 168 500, 175 410" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="6 6" />

    <!-- Santuário (175, 410) -> Muralha Elevada (295, 175) (Teleporte de Fogueira) -->
    <path d="M 175 410 C 195 290, 225 220, 295 175" stroke="#a16207" stroke-width="2.5" stroke-opacity="0.4" stroke-dasharray="10 6" />

    <!-- Muralha Elevada (345, 200) -> Assentamento (560, 320) -->
    <path d="M 335 190 C 425 225, 465 265, 560 320" stroke="#d97706" stroke-width="3" stroke-opacity="0.5" />
    <path d="M 335 190 C 425 225, 465 265, 560 320" stroke="#fbbf24" stroke-width="1.1" stroke-dasharray="6 6" />

    <!-- Assentamento (560, 320) -> Estrada dos Sacrifícios (825, 400) -->
    <path d="M 560 320 C 660 340, 725 380, 825 400" stroke="#d97706" stroke-width="3" stroke-opacity="0.5" />
    <path d="M 560 320 C 660 340, 725 380, 825 400" stroke="#fbbf24" stroke-width="1.1" stroke-dasharray="6 6" />

    <!-- Estrada (825, 400) -> Catedral das Profundezas (1020, 165) -->
    <path d="M 825 400 C 895 340, 935 235, 1020 165" stroke="#b91c1c" stroke-width="3" stroke-opacity="0.5" />
    <path d="M 825 400 C 895 340, 935 235, 1020 165" stroke="#f87171" stroke-width="1.1" stroke-dasharray="5 6" />

    <!-- Estrada (825, 400) -> Fortaleza de Farron (995, 615) -->
    <path d="M 825 400 C 880 490, 920 555, 995 615" stroke="#b91c1c" stroke-width="3" stroke-opacity="0.55" />
    <path d="M 825 400 C 880 490, 920 555, 995 615" stroke="#f59e0b" stroke-width="1.1" stroke-dasharray="6 6" />
  </g>

  <!-- ========================================================= -->
  <!-- POLÍGONOS / ZONAS ESQUEMÁTICAS DAS 7 ÁREAS                -->
  <!-- ========================================================= -->

  <!-- 1. Cemitério das Cinzas (yLeaflet ~155 => ySvg ~645) -->
  <g transform="translate(145, 645)">
    <polygon points="-95,-58 75,-68 105,5 62,72 -85,62 -108,0" fill="#18181f" fill-opacity="0.82" stroke="#57534e" stroke-width="1.5" />
    <text x="0" y="96" text-anchor="middle" fill="#d6d3d1" font-family="Georgia, serif" font-size="13" letter-spacing="1.6" font-weight="bold">CEMITÉRIO DAS CINZAS</text>
    <text x="0" y="112" text-anchor="middle" fill="#78716c" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">ATO I · DESPERTAR</text>
  </g>

  <!-- 2. Santuário do Elo de Fogo (yLeaflet ~390 => ySvg ~410) -->
  <g transform="translate(175, 410)">
    <polygon points="-102,-78 88,-85 112,0 85,84 -92,78 -114,-5" fill="#1b1815" fill-opacity="0.88" stroke="#d97706" stroke-width="1.8" />
    <circle cx="0" cy="0" r="34" fill="none" stroke="#d97706" stroke-width="0.9" stroke-opacity="0.45" stroke-dasharray="4 4" />
    <text x="0" y="-96" text-anchor="middle" fill="#f59e0b" font-family="Georgia, serif" font-size="13.5" letter-spacing="1.8" font-weight="bold">SANTUÁRIO DO ELO DE FOGO</text>
    <text x="0" y="102" text-anchor="middle" fill="#a8a29e" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">HUB DE QUESTLINES</text>
  </g>

  <!-- 3. Muralha Elevada de Lothric (yLeaflet ~625 => ySvg ~175) -->
  <g transform="translate(285, 175)">
    <polygon points="-115,-72 95,-76 120,20 82,78 -105,68 -124,-10" fill="#181820" fill-opacity="0.85" stroke="#78716c" stroke-width="1.5" />
    <text x="0" y="-88" text-anchor="middle" fill="#e7e5e4" font-family="Georgia, serif" font-size="13" letter-spacing="1.6" font-weight="bold">MURALHA ELEVADA DE LOTHRIC</text>
    <text x="0" y="96" text-anchor="middle" fill="#78716c" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">FORTALEZA REAL</text>
  </g>

  <!-- 4. Assentamento dos Mortos-Vivos (yLeaflet ~480 => ySvg ~320) -->
  <g transform="translate(550, 320)">
    <polygon points="-130,-96 115,-105 142,15 112,115 -115,105 -140,0" fill="#1a181c" fill-opacity="0.86" stroke="#b45309" stroke-width="1.6" />
    <text x="0" y="-118" text-anchor="middle" fill="#f59e0b" font-family="Georgia, serif" font-size="13.5" letter-spacing="1.6" font-weight="bold">ASSENTAMENTO DOS MORTOS-VIVOS</text>
    <text x="0" y="132" text-anchor="middle" fill="#a8a29e" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">ZONA DE ALTA DENSIDADE DE MISSABLES</text>
  </g>

  <!-- 5. Estrada dos Sacrifícios (yLeaflet ~400 => ySvg ~400) -->
  <g transform="translate(825, 400)">
    <polygon points="-108,-98 92,-95 112,10 85,112 -98,108 -116,5" fill="#161a1b" fill-opacity="0.85" stroke="#64748b" stroke-width="1.5" />
    <text x="0" y="-112" text-anchor="middle" fill="#e2e8f0" font-family="Georgia, serif" font-size="13" letter-spacing="1.6" font-weight="bold">ESTRADA DOS SACRIFÍCIOS</text>
    <text x="0" y="128" text-anchor="middle" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">ENCRUZILHADA DE CRUCIFICAÇÃO</text>
  </g>

  <!-- 6. Catedral das Profundezas (yLeaflet ~635 => ySvg ~165) -->
  <g transform="translate(1020, 165)">
    <polygon points="-105,-72 102,-75 118,22 86,88 -98,78 -116,-5" fill="#1d1418" fill-opacity="0.88" stroke="#dc2626" stroke-width="1.6" stroke-opacity="0.8" />
    <text x="0" y="-88" text-anchor="middle" fill="#fca5a5" font-family="Georgia, serif" font-size="13" letter-spacing="1.5" font-weight="bold">CATEDRAL DAS PROFUNDEZAS</text>
    <text x="0" y="106" text-anchor="middle" fill="#ef4444" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">CONFLITO: ROSARIA VS SIRRIS</text>
  </g>

  <!-- 7. Fortaleza de Farron (yLeaflet ~185 => ySvg ~615) -->
  <g transform="translate(1005, 615)">
    <polygon points="-122,-88 118,-92 136,15 110,98 -112,92 -135,5" fill="#17161a" fill-opacity="0.9" stroke="#dc2626" stroke-width="1.8" stroke-opacity="0.85" />
    <text x="0" y="-104" text-anchor="middle" fill="#fca5a5" font-family="Georgia, serif" font-size="13.5" letter-spacing="1.6" font-weight="bold">FORTALEZA DE FARRON</text>
    <text x="0" y="114" text-anchor="middle" fill="#ef4444" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1">PONTO DE NÃO RETORNO · VIGILANTES DO ABISMO</text>
  </g>

  <!-- Cartucho de título no canto inferior central -->
  <g transform="translate(565, 725)">
    <rect x="-185" y="-32" width="370" height="54" rx="4" fill="#0d0d0f" fill-opacity="0.88" stroke="#44403c" stroke-width="1.2" />
    <text x="0" y="-9" text-anchor="middle" fill="#f59e0b" font-family="Georgia, serif" font-size="14" letter-spacing="3" font-weight="bold">CARTOGRAFIA DE LOTHRIC</text>
    <text x="0" y="11" text-anchor="middle" fill="#a8a29e" font-family="system-ui, sans-serif" font-size="10" letter-spacing="1.4">CEMITÉRIO DAS CINZAS → VIGILANTES DO ABISMO</text>
  </g>

  <!-- Rosa dos Ventos discreta no canto superior esquerdo -->
  <g transform="translate(76, 82)" opacity="0.65">
    <circle cx="0" cy="0" r="24" fill="none" stroke="#57534e" stroke-width="1" />
    <path d="M 0 -28 L 5 -5 L 28 0 L 5 5 L 0 28 L -5 5 L -28 0 L -5 -5 Z" fill="#d97706" fill-opacity="0.4" stroke="#f59e0b" stroke-width="0.9" />
    <text x="0" y="-33" text-anchor="middle" fill="#a8a29e" font-family="Georgia, serif" font-size="9">N</text>
  </g>
</svg>
`.trim()

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}
