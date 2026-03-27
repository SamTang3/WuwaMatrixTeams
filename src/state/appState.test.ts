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
} from './defaults';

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

  it('updates a character config by merging explicit roster input fields', () => {
    const state = createInitialAppState({
      overrides: {
        camellya: {
          isTemplate: false,
          chain: 2,
          signatureRank: 1,
        },
      },
    });

    const next = updateCharacterConfig(state, 'camellya', {
      isTemplate: true,
      signatureRank: 0,
    });

    expect(next.overrides.camellya).toEqual({
      isTemplate: true,
      chain: 2,
      signatureRank: 0,
    });
  });

  it('updates preferences by merging strategy fields alongside existing inputs', () => {
    const state = createInitialAppState({
      preferences: {
        preferredCharacterIds: [],
        preferredTeamTemplateIds: [],
        avoidedBossIds: [],
        notes: [],
        goal: 'breadth',
        allowMetaSplit: false,
      },
    });

    const next = updatePreferences(state, {
      preferredTeamTemplateIds: ['red-bloom'],
      goal: 'power',
      allowMetaSplit: true,
    });

    expect(next.preferences.preferredTeamTemplateIds).toEqual(['red-bloom']);
    expect(next.preferences.goal).toBe('power');
    expect(next.preferences.allowMetaSplit).toBe(true);
    expect(next.preferences.preferredCharacterIds).toEqual([]);
  });
});
