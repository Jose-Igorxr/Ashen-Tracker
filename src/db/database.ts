import Dexie, { type EntityTable } from 'dexie'
import type { NGCycle, SaveProfile } from '@/types/game'

export class AshenTrackerDatabase extends Dexie {
  profiles!: EntityTable<SaveProfile, 'id'>

  constructor() {
    super('AshenTrackerDB')

    this.version(1).stores({
      profiles: '++id, name, ngCycle, updatedAt',
    })
  }
}

export const db = new AshenTrackerDatabase()

const ACTIVE_PROFILE_STORAGE_KEY = 'ashen-tracker:active-profile-id'

export async function ensureInitialProfile(): Promise<SaveProfile[]> {
  const existing = await db.profiles.orderBy('updatedAt').reverse().toArray()
  if (existing.length > 0) {
    return existing
  }

  const now = Date.now()
  const defaultProfile: SaveProfile = {
    name: 'Inaceso de Lothric',
    startingClass: 'Cavaleiro',
    ngCycle: 'NG',
    completedNodeIds: [],
    createdAt: now,
    updatedAt: now,
  }

  const id = await db.profiles.add(defaultProfile)
  return [{ ...defaultProfile, id }]
}

export async function listProfiles(): Promise<SaveProfile[]> {
  return db.profiles.orderBy('updatedAt').reverse().toArray()
}

export async function createSaveProfile(input: {
  name: string
  startingClass: string
  ngCycle: NGCycle
}): Promise<SaveProfile> {
  const now = Date.now()
  const profile: SaveProfile = {
    name: input.name.trim() || 'Inaceso sem Nome',
    startingClass: input.startingClass || 'Cavaleiro',
    ngCycle: input.ngCycle,
    completedNodeIds: [],
    createdAt: now,
    updatedAt: now,
  }

  const id = await db.profiles.add(profile)
  return { ...profile, id }
}

export async function updateProfileCompletedNodes(
  profileId: number,
  completedNodeIds: string[],
): Promise<void> {
  const uniqueIds = Array.from(new Set(completedNodeIds))
  await db.profiles.update(profileId, {
    completedNodeIds: uniqueIds,
    updatedAt: Date.now(),
  })
}

export async function updateProfileCycle(
  profileId: number,
  ngCycle: NGCycle,
  resetProgress = false,
): Promise<void> {
  if (resetProgress) {
    await db.profiles.update(profileId, {
      ngCycle,
      completedNodeIds: [],
      updatedAt: Date.now(),
    })
    return
  }

  await db.profiles.update(profileId, {
    ngCycle,
    updatedAt: Date.now(),
  })
}

export async function deleteSaveProfile(profileId: number): Promise<void> {
  await db.profiles.delete(profileId)
}

export function getStoredActiveProfileId(): number | null {
  try {
    const raw = localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function setStoredActiveProfileId(profileId: number): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, String(profileId))
  } catch {
    // Ignora caso storage esteja indisponível
  }
}

export async function exportProfilesBackup(): Promise<string> {
  const profiles = await db.profiles.toArray()
  return JSON.stringify(
    {
      app: 'Ashen Tracker',
      version: 1,
      exportedAt: new Date().toISOString(),
      profiles,
    },
    null,
    2,
  )
}

export async function importProfilesBackup(jsonText: string): Promise<number> {
  const parsed = JSON.parse(jsonText) as { profiles?: SaveProfile[] }
  if (!parsed || !Array.isArray(parsed.profiles)) {
    throw new Error('Arquivo de backup inválido: campo "profiles" ausente.')
  }

  let imported = 0
  for (const item of parsed.profiles) {
    if (!item || typeof item.name !== 'string' || !Array.isArray(item.completedNodeIds)) {
      continue
    }
    const now = Date.now()
    await db.profiles.add({
      name: item.name,
      startingClass: item.startingClass || 'Cavaleiro',
      ngCycle: item.ngCycle === 'NG+' || item.ngCycle === 'NG++' ? item.ngCycle : 'NG',
      completedNodeIds: item.completedNodeIds.filter((id) => typeof id === 'string'),
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : now,
      updatedAt: now,
    })
    imported++
  }

  return imported
}
