import type { Preferences, RosterState, CharacterId } from '../types/domain';
import {
  starterPreferences,
  starterRosterState,
} from './defaults';

export interface CharacterConfig {
  isTemplate: boolean;
  chain: number;
  signatureRank: number;
}

export type CharacterOverrides = Record<CharacterId, CharacterConfig>;

export interface AppState {
  roster: RosterState;
  preferences: Preferences;
  overrides: CharacterOverrides;
}

export const defaultPreferences: Preferences = {
  preferredCharacterIds: [...starterPreferences.preferredCharacterIds],
  preferredTeamTemplateIds: [...starterPreferences.preferredTeamTemplateIds],
  avoidedBossIds: [...starterPreferences.avoidedBossIds],
  notes: [...starterPreferences.notes],
  goal: starterPreferences.goal,
  allowMetaSplit: starterPreferences.allowMetaSplit,
};

const defaultRoster: RosterState = {
  ownedCharacterIds: [...starterRosterState.ownedCharacterIds],
  builtCharacterIds: [...starterRosterState.builtCharacterIds],
  favoriteCharacterIds: [...starterRosterState.favoriteCharacterIds],
};

function cloneRoster(roster: Partial<RosterState> | undefined): RosterState {
  return {
    ownedCharacterIds: [...(roster?.ownedCharacterIds ?? defaultRoster.ownedCharacterIds)],
    builtCharacterIds: [...(roster?.builtCharacterIds ?? defaultRoster.builtCharacterIds)],
    favoriteCharacterIds: [...(roster?.favoriteCharacterIds ?? defaultRoster.favoriteCharacterIds)],
  };
}

function clonePreferences(
  preferences: Partial<Preferences> | undefined
): Preferences {
  return {
    preferredCharacterIds: [
      ...(preferences?.preferredCharacterIds ?? defaultPreferences.preferredCharacterIds),
    ],
    preferredTeamTemplateIds: [
      ...(preferences?.preferredTeamTemplateIds ?? defaultPreferences.preferredTeamTemplateIds),
    ],
    avoidedBossIds: [
      ...(preferences?.avoidedBossIds ?? defaultPreferences.avoidedBossIds),
    ],
    notes: [...(preferences?.notes ?? defaultPreferences.notes)],
    goal: preferences?.goal ?? defaultPreferences.goal,
    allowMetaSplit: preferences?.allowMetaSplit ?? defaultPreferences.allowMetaSplit,
  };
}

function cloneOverrides(
  overrides: CharacterOverrides | undefined
): CharacterOverrides {
  const entries = Object.entries(overrides ?? {});
  return Object.fromEntries(
    entries.map(([characterId, config]) => [
      characterId,
      {
        isTemplate: config.isTemplate,
        chain: config.chain,
        signatureRank: config.signatureRank,
      },
    ])
  ) as CharacterOverrides;
}

export function createInitialAppState(
  state: Partial<AppState> = {}
): AppState {
  return {
    roster: cloneRoster(state.roster),
    preferences: clonePreferences(state.preferences),
    overrides: cloneOverrides(state.overrides),
  };
}

export function toggleOwnedCharacter(
  state: AppState,
  characterId: CharacterId
): AppState {
  const ownedCharacterIds = state.roster.ownedCharacterIds.includes(characterId)
    ? state.roster.ownedCharacterIds.filter((id) => id !== characterId)
    : [...state.roster.ownedCharacterIds, characterId];

  return {
    ...state,
    roster: {
      ...state.roster,
      ownedCharacterIds,
    },
  };
}

export function updateCharacterConfig(
  state: AppState,
  characterId: CharacterId,
  config: Partial<CharacterConfig>
): AppState {
  const currentConfig = state.overrides[characterId] ?? {
    isTemplate: false,
    chain: 0,
    signatureRank: 0,
  };

  return {
    ...state,
    overrides: {
      ...state.overrides,
      [characterId]: {
        ...currentConfig,
        ...config,
      },
    },
  };
}

export function updatePreferences(
  state: AppState,
  preferences: Partial<Preferences>
): AppState {
  return {
    ...state,
    preferences: {
      ...state.preferences,
      ...preferences,
    },
  };
}
