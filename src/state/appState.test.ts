import { describe, expect, it } from 'vitest';
import {
  createInitialAppState,
  defaultPreferences,
  toggleOwnedCharacter,
  updateCharacterConfig,
  updatePreferences,
} from './appState';
import {
  starterPreferences,
  starterRosterState,
} from '../test/fixtures';

describe('app state helpers', () => {
  it('creates the default app state', () => {
    expect(createInitialAppState()).toEqual({
      roster: starterRosterState,
      preferences: starterPreferences,
      overrides: {},
    });

    expect(defaultPreferences).toEqual(starterPreferences);
  });

  it('toggles owned characters without mutating the original state', () => {
    const state = createInitialAppState({
      roster: {
        ownedCharacterIds: [],
        builtCharacterIds: [],
        favoriteCharacterIds: [],
      },
    });
    const owned = toggleOwnedCharacter(state, 'camellya');

    expect(owned.roster.ownedCharacterIds).toEqual(['camellya']);
    expect(state.roster.ownedCharacterIds).toEqual([]);

    const unowned = toggleOwnedCharacter(owned, 'camellya');
    expect(unowned.roster.ownedCharacterIds).toEqual([]);
  });

  it('updates a character config by merging the existing config', () => {
    const state = createInitialAppState({
      overrides: {
        camellya: {
          signatureRank: 1,
        },
      },
    });

    const next = updateCharacterConfig(state, 'camellya', {
      signatureRank: 2,
    });

    expect(next.overrides.camellya).toEqual({ signatureRank: 2 });
  });

  it('updates preferences by merging the provided fields', () => {
    const state = createInitialAppState({
      preferences: {
        preferredCharacterIds: [],
        preferredTeamTemplateIds: [],
        avoidedBossIds: [],
        notes: [],
      },
    });

    const next = updatePreferences(state, {
      preferredTeamTemplateIds: ['red-bloom'],
      notes: ['prioritize sustain'],
    });

    expect(next.preferences.preferredTeamTemplateIds).toEqual(['red-bloom']);
    expect(next.preferences.notes).toEqual(['prioritize sustain']);
    expect(next.preferences.preferredCharacterIds).toEqual([]);
  });
});
