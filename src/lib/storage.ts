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

type LegacyPersistedAppState = {
  roster: RosterState;
  preferences: Omit<Preferences, 'goal' | 'allowMetaSplit'>;
  overrides: Record<CharacterId, { signatureRank: number }>;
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

function isLegacyPreferences(value: unknown): value is Omit<Preferences, 'goal' | 'allowMetaSplit'> {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isStringArray(value.preferredCharacterIds) &&
    isStringArray(value.preferredTeamTemplateIds) &&
    isStringArray(value.avoidedBossIds) &&
    isStringArray(value.notes)
  );
}

function isPreferences(value: unknown): value is Preferences {
  return (
    isLegacyPreferences(value) &&
    isRecord(value) &&
    isGoal(value.goal) &&
    typeof value.allowMetaSplit === 'boolean'
  );
}

function isCurrentOverrides(
  value: unknown
): value is Record<CharacterId, { isTemplate: boolean; chain: number; signatureRank: number }> {
  if (!isRecord(value)) {
    return false;
  }

  return Object.values(value).every((config) => {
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

function isLegacyOverrides(
  value: unknown
): value is Record<CharacterId, { signatureRank: number }> {
  if (!isRecord(value)) {
    return false;
  }

  return Object.values(value).every((config) => {
    return (
      isRecord(config) &&
      typeof config.signatureRank === 'number' &&
      Number.isFinite(config.signatureRank)
    );
  });
}

function isPersistedAppState(value: unknown): value is PersistedAppState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRosterState(value.roster) &&
    isPreferences(value.preferences) &&
    isCurrentOverrides(value.overrides)
  );
}

function isLegacyPersistedAppState(value: unknown): value is LegacyPersistedAppState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRosterState(value.roster) &&
    isLegacyPreferences(value.preferences) &&
    isLegacyOverrides(value.overrides)
  );
}

function migrateLegacyAppState(state: LegacyPersistedAppState): AppState {
  return createInitialAppState({
    roster: state.roster,
    preferences: {
      ...state.preferences,
    },
    overrides: Object.fromEntries(
      Object.entries(state.overrides).map(([characterId, config]) => [
        characterId,
        {
          isTemplate: false,
          chain: 0,
          signatureRank: config.signatureRank,
        },
      ])
    ),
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
    if (isPersistedAppState(parsedState)) {
      return createInitialAppState(parsedState);
    }

    if (isLegacyPersistedAppState(parsedState)) {
      return migrateLegacyAppState(parsedState);
    }

    return createInitialAppState();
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
