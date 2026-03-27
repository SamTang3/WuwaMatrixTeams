import { describe, expect, it } from 'vitest';
import { characters, matrixSeason, teamTemplates } from '../../data';
import { starterPreferences, starterRosterState } from '../../test/fixtures';
import { planRoundRecommendations } from './roundPlanner';

describe('planRoundRecommendations', () => {
  it('returns one recommendation per encounter with non-empty reasons', () => {
    const round = matrixSeason.rounds.find((item) => item.id === 'R1');

    expect(round).toBeDefined();
    expect(matrixSeason.encounters.find((item) => item.id === 'r1-encounter-3')?.threatLevel).toBe('high');

    const recommendations = planRoundRecommendations({
      round: round!,
      encounters: matrixSeason.encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      strategyGoal: 'reserve',
      profileByCharacterId: {
        camellya: { rarity: 5, chain: 2, signatureRank: 2 },
        roccia: { rarity: 5, chain: 1, signatureRank: 1 },
        shorekeeper: { rarity: 5, chain: 0, signatureRank: 1 },
        jinhsi: { rarity: 5, chain: 2, signatureRank: 0 },
        zhezhi: { rarity: 5, chain: 1, signatureRank: 0 },
      },
    });

    expect(recommendations).toHaveLength(5);
    expect(recommendations.map((item) => item.encounterId)).toEqual(
      round!.encounterIds
    );

    for (const recommendation of recommendations) {
      expect(recommendation.reason.trim()).not.toEqual('');
      expect(recommendation.characterId).toBeDefined();
      expect(recommendation.templateId).toBeDefined();
    }
  });

  it('keeps healer usage within the global allocation cap', () => {
    const round = matrixSeason.rounds.find((item) => item.id === 'R1');

    expect(round).toBeDefined();
    expect(matrixSeason.encounters.find((item) => item.id === 'r1-encounter-1')?.threatLevel).toBe('medium');

    const recommendations = planRoundRecommendations({
      round: round!,
      encounters: matrixSeason.encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      strategyGoal: 'reserve',
      profileByCharacterId: {
        camellya: { rarity: 5, chain: 2, signatureRank: 2 },
        roccia: { rarity: 5, chain: 1, signatureRank: 1 },
        shorekeeper: { rarity: 5, chain: 0, signatureRank: 1 },
        jinhsi: { rarity: 5, chain: 2, signatureRank: 0 },
        zhezhi: { rarity: 5, chain: 1, signatureRank: 0 },
      },
    });

    const healerUses = recommendations.filter(
      (item) => item.characterId === 'shorekeeper'
    ).length;
    const mainUses = recommendations.filter(
      (item) => item.characterId === 'camellya'
    ).length;

    expect(healerUses).toBeLessThanOrEqual(2);
    expect(mainUses).toBeLessThanOrEqual(1);
  });

  it('can change picks when the strategy goal changes', () => {
    const round = matrixSeason.rounds.find((item) => item.id === 'R1');

    expect(round).toBeDefined();

    const sharedInput = {
      round: round!,
      encounters: matrixSeason.encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      profileByCharacterId: {
        camellya: { rarity: 5, chain: 0, signatureRank: 0 },
        roccia: { rarity: 5, chain: 0, signatureRank: 0 },
        shorekeeper: { rarity: 5, chain: 0, signatureRank: 0 },
        jinhsi: { rarity: 5, chain: 0, signatureRank: 0 },
        zhezhi: { rarity: 5, chain: 0, signatureRank: 0 },
      },
    } as const;

    const balanced = planRoundRecommendations({
      ...sharedInput,
      strategyGoal: 'balanced',
    });

    const reserve = planRoundRecommendations({
      ...sharedInput,
      strategyGoal: 'reserve',
    });

    expect(balanced[0]?.characterId).toBe('shorekeeper');
    expect(reserve[0]?.characterId).toBe('camellya');
  });

  it('falls back when a recommended template is missing any team member', () => {
    const round = {
      id: 'R1',
      name: 'ownership check',
      encounterIds: ['ownership-encounter'],
    } as const;

    const recommendations = planRoundRecommendations({
      round,
      encounters: [
        {
          id: 'ownership-encounter',
          name: 'ownership encounter',
          bossName: 'ownership boss',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: ['red-bloom'],
          notes: 'requires the full template',
        },
      ],
      characters,
      teamTemplates,
      roster: {
        ownedCharacterIds: ['camellya', 'shorekeeper'],
        builtCharacterIds: [],
        favoriteCharacterIds: [],
      },
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    expect(recommendations).toHaveLength(1);
    expect(recommendations[0]?.templateId).toBe('unassigned');
    expect(recommendations[0]?.reason).toContain('fallback');
  });

  it('counts every displayed template member against usage limits', () => {
    const round = {
      id: 'R1',
      name: 'usage check',
      encounterIds: ['usage-encounter-1', 'usage-encounter-2'],
    } as const;

    const recommendations = planRoundRecommendations({
      round,
      encounters: [
        {
          id: 'usage-encounter-1',
          name: 'usage encounter 1',
          bossName: 'usage boss 1',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: ['red-bloom'],
          notes: 'first red bloom slot',
        },
        {
          id: 'usage-encounter-2',
          name: 'usage encounter 2',
          bossName: 'usage boss 2',
          roundId: 'R1',
          threatLevel: 'high',
          recommendedTeamTemplateIds: ['red-bloom'],
          notes: 'second red bloom slot',
        },
      ],
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    expect(recommendations.map((item) => item.templateId)).toEqual([
      'red-bloom',
      'unassigned',
    ]);
  });

  it('changes recommendations when meta split is enabled', () => {
    const round = {
      id: 'R1',
      name: 'meta split check',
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
        notes: 'starts with red bloom',
      },
      {
        id: 'meta-encounter-2',
        name: 'meta encounter 2',
        bossName: 'meta boss 2',
        roundId: 'R1',
        threatLevel: 'high',
        recommendedTeamTemplateIds: ['ink-balance'],
        notes: 'then asks for ink balance',
      },
    ] as const;

    const splitLocked = planRoundRecommendations({
      round,
      encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    const splitAllowed = planRoundRecommendations({
      round,
      encounters,
      characters,
      teamTemplates,
      roster: starterRosterState,
      preferences: {
        ...starterPreferences,
        allowMetaSplit: true,
      },
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    expect(splitLocked.map((item) => item.templateId)).toEqual([
      'red-bloom',
      'unassigned',
    ]);
    expect(splitAllowed.map((item) => item.templateId)).toEqual([
      'red-bloom',
      'ink-balance',
    ]);
  });

  it('returns a fallback recommendation when encounter data or candidates are missing', () => {
    const round = {
      id: 'R1',
      name: 'fallback round',
      encounterIds: ['r1-encounter-1', 'missing-encounter'],
    } as const;

    const recommendations = planRoundRecommendations({
      round,
      encounters: matrixSeason.encounters.slice(0, 1),
      characters,
      teamTemplates,
      roster: {
        ownedCharacterIds: [],
        builtCharacterIds: [],
        favoriteCharacterIds: [],
      },
      preferences: starterPreferences,
      strategyGoal: 'balanced',
      profileByCharacterId: {},
    });

    expect(recommendations).toHaveLength(2);
    expect(recommendations.map((item) => item.encounterId)).toEqual(
      round.encounterIds
    );
    expect(recommendations[0]).toEqual({
      encounterId: 'r1-encounter-1',
      characterId: 'unassigned',
      templateId: 'unassigned',
      score: 0,
      reason: expect.stringContaining('fallback'),
    });
    expect(recommendations[1]).toEqual({
      encounterId: 'missing-encounter',
      characterId: 'unassigned',
      templateId: 'unassigned',
      score: 0,
      reason: expect.stringContaining('missing encounter'),
    });
  });
});
