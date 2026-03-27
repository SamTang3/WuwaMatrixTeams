import { createInitialAppState, type AppState } from '../state/appState';
import type {
  Preferences,
  RosterState,
  CharacterId,
  StrategyGoal,
} from '../types/domain';

export const STORAGE_KEY = 'wuwa-teams-app-state';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

type PersistedAppState = {
  roster: RosterState;
  preferences: Preferences;
  overrides: Record<CharacterId, { isTemplate: boolean; chain: number; signatureRank: number }>;
};

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) {
    return storage;
  }

  if (typeof window !== 'undefined') {
    return window.localStorage;
  }

  return null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGoal(value: unknown): value is StrategyGoal {
  return value === 'breadth' || value === 'power' || value === 'balanced';
}

function isRosterState(value: unknown): value is RosterState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isStringArray(value.ownedCharacterIds) &&
    isStringArray(value.builtCharacterIds) &&
    isStringArray(value.favoriteCharacterIds)
  );
}

function isPreferences(value: unknown): value is Preferences {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isStringArray(value.preferredCharacterIds) &&
    isStringArray(value.preferredTeamTemplateIds) &&
    isStringArray(value.avoidedBossIds) &&
    isStringArray(value.notes) &&
    isGoal(value.goal) &&
    typeof value.allowMetaSplit === 'boolean'
  );
}

function isPersistedAppState(value: unknown): value is PersistedAppState {
  if (!isRecord(value)) {
    return false;
  }

  if (!isRosterState(value.roster) || !isPreferences(value.preferences)) {
    return false;
  }

  if (!isRecord(value.overrides)) {
    return false;
  }

  return Object.values(value.overrides).every((config) => {
    return (
      isRecord(config) &&
      typeof config.isTemplate === 'boolean' &&
      typeof config.chain === 'number' &&
      Number.isFinite(config.chain) &&
      typeof config.signatureRank === 'number' &&
      Number.isFinite(config.signatureRank)
    );
  });
}

export function loadAppState(storage?: StorageLike): AppState {
  const resolvedStorage = resolveStorage(storage);

  if (!resolvedStorage) {
    return createInitialAppState();
  }

  try {
    const rawState = resolvedStorage.getItem(STORAGE_KEY);

    if (!rawState) {
      return createInitialAppState();
    }

    const parsedState: unknown = JSON.parse(rawState);
    if (!isPersistedAppState(parsedState)) {
      return createInitialAppState();
    }

    return createInitialAppState(parsedState);
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(
  storage: StorageLike | undefined,
  state: AppState
): void {
  const resolvedStorage = resolveStorage(storage);

  if (!resolvedStorage) {
    return;
  }

  try {
    resolvedStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}
