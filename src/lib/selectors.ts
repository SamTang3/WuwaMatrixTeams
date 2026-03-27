import type { CharacterId } from '../types/domain';
import type { AppState, CharacterConfig } from '../state/appState';

export function selectOwnedCharacterIds(state: AppState): readonly CharacterId[] {
  return state.roster.ownedCharacterIds;
}

export function isCharacterOwned(
  state: AppState,
  characterId: CharacterId
): boolean {
  return state.roster.ownedCharacterIds.includes(characterId);
}

export function selectCharacterConfig(
  state: AppState,
  characterId: CharacterId
): CharacterConfig {
  return state.overrides[characterId] ?? {
    isTemplate: false,
    chain: 0,
    signatureRank: 0,
  };
}
