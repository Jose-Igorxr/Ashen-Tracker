# Ashen Tracker — Dark Souls III Platinum & Missables

Aplicação web **offline-first** para rastrear progresso de platina (100%), chefes, anéis, gestos, juramentos e questlines de **Dark Souls III**, com detecção proativa de **missables** (bloqueios diretos e em cascata).

## Stack
- **Vue 3** (`<script setup>`) + **TypeScript** + **Vite**
- **Tailwind CSS v4** (tema escuro inspirado em Lothric)
- **Pinia** (estado reativo sincronizado entre Mapa e Checklist)
- **Dexie.js** (persistência automática local em IndexedDB com múltiplos Save Slots e ciclos `NG` / `NG+` / `NG++`)
- **Leaflet** (`L.CRS.Simple` com mapa esquemático SVG embutido 100% offline)
- **Vitest** (testes unitários do motor de dependências `missablesEngine.ts`)

## Como rodar

```bash
npm install
npm run dev
```

### Testes & Build

```bash
npm test
npm run build
```
