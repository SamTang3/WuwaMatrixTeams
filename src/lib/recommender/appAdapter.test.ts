import { describe, expect, it } from 'vitest';
import { characters, matrixSeason, teamTemplates } from '../../data';
import {
  createInitialAppState,
  updateCharacterConfig,
} from '../../state/appState';
import {
  createCharacterProfiles,
  createRecommenderPreferences,
  createSeasonRecommendations,
  mapStrategyGoalForRecommender,
} from './appAdapter';

describe('appAdapter', () => {
  it('maps the app strategy goals into the starter recommender goals', () => {
    expect(mapStrategyGoalForRecommender('breadth')).toBe('reserve');
    expect(mapStrategyGoalForRecommender('power')).toBe('aggressive');
    expect(mapStrategyGoalForRecommender('balanced')).toBe('balanced');
  });

  it('treats template-marked characters as preferred picks for the recommender', () => {
    const state = updateCharacterConfig(createInitialAppState(), 'zhezhi', {
      isTemplate: true,
    });

    const preferences = createRecommenderPreferences(
      state.preferences,
      state.overrides
    );

    expect(preferences.preferredCharacterIds).toContain('zhezhi');
  });

  it('passes chain and signature data into the starter recommendation profile', () => {
    const state = updateCharacterConfig(
      updateCharacterConfig(createInitialAppState(), 'camellya', {
        chain: 3,
      }),
      'shorekeeper',
      {
        signatureRank: 2,
      }
    );

    const profiles = createCharacterProfiles(state.overrides);

    expect(profiles.camellya).toEqual({
      chain: 3,
      signatureRank: 0,
    });
    expect(profiles.shorekeeper).toEqual({
      chain: 0,
      signatureRank: 2,
    });
  });

  it('creates one recommendation bundle per round for breadth-style planning', () => {
    const state = createInitialAppState({
      preferences: {
        goal: 'breadth',
      },
    });

    const results = createSeasonRecommendations({
      season: matrixSeason,
      characters,
      teamTemplates,
      state,
    });

    expect(results).toHaveLength(matrixSeason.rounds.length);
    expect(results[0]?.round.id).toBe('R1');
    expect(results[0]?.recommendations).toHaveLength(
      matrixSeason.rounds[0].encounterIds.length
    );
  });

  it('changes season recommendations when allowMetaSplit changes', () => {
    const season = {
      id: 'split-season',
      name: 'split season',
      seasonLabel: 'test season',
      rounds: [
        {
          id: 'R1',
          name: 'split round',
          encounterIds: ['split-encounter-1', 'split-encounter-2'],
        },
      ],
      encounters: [
        {
          id: 'split-encounter-1',
          name: 'split encounter 1',
          bossName: 'split boss 1',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: ['red-bloom'],
          notes: 'open with red bloom',
        },
        {
          id: 'split-encounter-2',
          name: 'split encounter 2',
          bossName: 'split boss 2',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: ['ink-balance'],
          notes: 'follow with ink balance',
        },
      ],
    } as const;

    const splitLocked = createSeasonRecommendations({
      season,
      characters,
      teamTemplates,
      state: createInitialAppState({
        preferences: {
          allowMetaSplit: false,
        },
      }),
    });

    const splitAllowed = createSeasonRecommendations({
      season,
      characters,
      teamTemplates,
      state: createInitialAppState({
        preferences: {
          allowMetaSplit: true,
        },
      }),
    });

    expect(
      splitLocked[0]?.recommendations.map((item) => item.templateId)
    ).toEqual(['red-bloom', 'unassigned']);
    expect(
      splitAllowed[0]?.recommendations.map((item) => item.templateId)
    ).toEqual(['red-bloom', 'ink-balance']);
  });
});
