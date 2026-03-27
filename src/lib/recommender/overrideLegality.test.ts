import { describe, expect, it } from 'vitest';
import { characters, matrixSeason, teamTemplates } from '../../data';
import { starterPreferences, starterRosterState } from '../../state/defaults';
import { planRoundRecommendations } from './roundPlanner';
import {
  getLegalOverrideTemplateIdsForEncounter,
  resolveRoundTemplateAssignments,
} from './overrideLegality';

describe('overrideLegality', () => {
  it('requires full-template ownership before offering an override option', () => {
    const round = {
      id: 'R1',
      name: 'ownership round',
      encounterIds: ['ownership-encounter'],
    } as const;

    const legalTemplateIds = getLegalOverrideTemplateIdsForEncounter({
      round,
      encounters: [
        {
          id: 'ownership-encounter',
          name: 'ownership encounter',
          bossName: 'ownership boss',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: ['red-bloom', 'ink-balance'],
          notes: 'ownership check',
        },
      ],
      recommendations: [
        {
          encounterId: 'ownership-encounter',
          characterId: 'camellya',
          templateId: 'red-bloom',
          score: 10,
          reason: 'base plan',
        },
      ],
      encounterId: 'ownership-encounter',
      characters,
      teamTemplates,
      roster: {
        ownedCharacterIds: ['camellya', 'roccia', 'shorekeeper'],
        builtCharacterIds: [],
        favoriteCharacterIds: [],
      },
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      manualOverrides: {},
    });

    expect(legalTemplateIds).toEqual([]);
  });

  it('filters out overrides that would exceed per-character usage caps', () => {
    const round = matrixSeason.rounds[0];
    const splitAllowedPreferences = {
      ...starterPreferences,
      allowMetaSplit: true,
    };
    const recommendations = planRoundRecommendations({
      round,
      encounters: matrixSeason.encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: splitAllowedPreferences,
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    const legalTemplateIds = getLegalOverrideTemplateIdsForEncounter({
      round,
      encounters: matrixSeason.encounters,
      recommendations,
      encounterId: 'r1-encounter-3',
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: splitAllowedPreferences,
      strategyGoal: 'balanced',
      manualOverrides: {},
    });

    expect(recommendations.map((item) => item.templateId)).toEqual([
      'red-bloom',
      'ink-balance',
      'unassigned',
      'unassigned',
      'unassigned',
    ]);
    expect(legalTemplateIds).toEqual([]);
  });

  it('respects allowMetaSplit when checking override legality', () => {
    const round = {
      id: 'R1',
      name: 'meta split round',
      encounterIds: ['meta-encounter-1', 'meta-encounter-2'],
    } as const;
    const encounters = [
      {
        id: 'meta-encounter-1',
        name: 'meta encounter 1',
        bossName: 'meta boss 1',
        roundId: 'R1',
        threatLevel: 'high',
        recommendedTeamTemplateIds: ['red-bloom'],
        notes: 'opens with red bloom',
      },
      {
        id: 'meta-encounter-2',
        name: 'meta encounter 2',
        bossName: 'meta boss 2',
        roundId: 'R1',
        threatLevel: 'high',
        recommendedTeamTemplateIds: ['ink-balance'],
        notes: 'asks for ink balance next',
      },
    ] as const;
    const recommendations = [
      {
        encounterId: 'meta-encounter-1',
        characterId: 'camellya',
        templateId: 'red-bloom',
        score: 20,
        reason: 'base red bloom',
      },
      {
        encounterId: 'meta-encounter-2',
        characterId: 'unassigned',
        templateId: 'unassigned',
        score: 0,
        reason: 'fallback',
      },
    ] as const;

    const splitLocked = getLegalOverrideTemplateIdsForEncounter({
      round,
      encounters,
      recommendations,
      encounterId: 'meta-encounter-2',
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      manualOverrides: {},
    });

    const splitAllowed = getLegalOverrideTemplateIdsForEncounter({
      round,
      encounters,
      recommendations,
      encounterId: 'meta-encounter-2',
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: {
        ...starterPreferences,
        allowMetaSplit: true,
      },
      strategyGoal: 'balanced',
      manualOverrides: {},
    });

    expect(splitLocked).toEqual([]);
    expect(splitAllowed).toEqual(['ink-balance']);
  });

  it('ignores stale manual overrides that would create an impossible active set', () => {
    const round = matrixSeason.rounds[0];
    const splitAllowedPreferences = {
      ...starterPreferences,
      allowMetaSplit: true,
    };
    const recommendations = planRoundRecommendations({
      round,
      encounters: matrixSeason.encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: splitAllowedPreferences,
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    const assignments = resolveRoundTemplateAssignments({
      round,
      encounters: matrixSeason.encounters,
      recommendations,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: splitAllowedPreferences,
      strategyGoal: 'balanced',
      manualOverrides: {
        'r1-encounter-3': 'ink-balance',
      },
    });

    expect(assignments.get('r1-encounter-1')?.templateId).toBe('red-bloom');
    expect(assignments.get('r1-encounter-2')?.templateId).toBe('ink-balance');
    expect(assignments.get('r1-encounter-3')?.templateId).toBeUndefined();
    expect(assignments.get('r1-encounter-3')?.source).toBe('none');
  });

  it('returns any legal template for wildcard encounters', () => {
    const round = {
      id: 'R1',
      name: 'wildcard round',
      encounterIds: ['wildcard-encounter'],
    } as const;

    const legalTemplateIds = getLegalOverrideTemplateIdsForEncounter({
      round,
      encounters: [
        {
          id: 'wildcard-encounter',
          name: 'wildcard encounter',
          bossName: 'wildcard boss',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: [],
          notes: 'accepts any legal team',
        },
      ],
      recommendations: [
        {
          encounterId: 'wildcard-encounter',
          characterId: 'unassigned',
          templateId: 'unassigned',
          score: 0,
          reason: 'fallback',
        },
      ],
      encounterId: 'wildcard-encounter',
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      manualOverrides: {},
    });

    expect(legalTemplateIds).toEqual(['red-bloom', 'ink-balance']);
  });
});
