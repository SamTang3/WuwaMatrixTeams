import { describe, expect, it } from 'vitest';
import { characters, matrixSeason, teamTemplates } from './index';
import {
  starterPreferences,
  starterRosterState,
} from '../test/fixtures';

describe('starter matrix data', () => {
  it('keeps the domain data internally consistent', () => {
    const characterIds = new Set(characters.map((character) => character.id));
    expect(characterIds.size).toBe(characters.length);
    expect(characters.length).toBeGreaterThan(0);

    const teamTemplateIds = new Set(teamTemplates.map((template) => template.id));
    const roundsById = new Map(
      matrixSeason.rounds.map((round) => [round.id, round] as const)
    );

    const templateCharacterIds = teamTemplates.flatMap((template) =>
      template.characterIds
    );
    for (const characterId of templateCharacterIds) {
      expect(characterIds.has(characterId)).toBe(true);
    }

    const roundR1 = matrixSeason.rounds.find((round) => round.id === 'R1');
    expect(roundR1).toBeDefined();
    expect(roundR1?.encounterIds).toHaveLength(5);

    const encounterIds = new Set(
      matrixSeason.encounters.map((encounter) => encounter.id)
    );
    for (const encounterId of roundR1?.encounterIds ?? []) {
      expect(encounterIds.has(encounterId)).toBe(true);
    }

    for (const encounter of matrixSeason.encounters) {
      const round = roundsById.get(encounter.roundId);
      expect(round).toBeDefined();
      expect(round?.encounterIds).toContain(encounter.id);

      for (const templateId of encounter.recommendedTeamTemplateIds) {
        expect(teamTemplateIds.has(templateId)).toBe(true);
      }
    }

    for (const ownedCharacterId of starterRosterState.ownedCharacterIds) {
      expect(characterIds.has(ownedCharacterId)).toBe(true);
    }

    for (const builtCharacterId of starterRosterState.builtCharacterIds) {
      expect(characterIds.has(builtCharacterId)).toBe(true);
    }

    for (const favoriteCharacterId of starterRosterState.favoriteCharacterIds) {
      expect(characterIds.has(favoriteCharacterId)).toBe(true);
    }

    for (const preferredCharacterId of starterPreferences.preferredCharacterIds) {
      expect(characterIds.has(preferredCharacterId)).toBe(true);
    }

    for (const preferredTeamTemplateId of starterPreferences.preferredTeamTemplateIds) {
      expect(teamTemplateIds.has(preferredTeamTemplateId)).toBe(true);
    }

    for (const avoidedBossId of starterPreferences.avoidedBossIds) {
      expect(encounterIds.has(avoidedBossId)).toBe(true);
    }
  });

  it('keeps user-facing display text readable', () => {
    expect(characters[0].name).toBe('卡梅莉娅');
    expect(characters[0].title).toBe('绯叶舞者');
    expect(teamTemplates[0].name).toBe('赤花绽阵');
    expect(matrixSeason.name).toBe('矩阵深塔');
    expect(matrixSeason.seasonLabel).toBe('当前赛季');
    expect(matrixSeason.rounds[0].name).toBe('第一轮');
    expect(matrixSeason.encounters[0].name).toBe('潮痕试炼');
  });
});
