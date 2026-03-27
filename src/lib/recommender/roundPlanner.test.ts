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
});
