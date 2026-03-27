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

    const teamTemplateIds = new Set(teamTemplates.map((template) => template.id));
    for (const encounter of matrixSeason.encounters) {
      for (const templateId of encounter.recommendedTeamTemplateIds) {
        expect(teamTemplateIds.has(templateId)).toBe(true);
      }
    }

    for (const ownedCharacterId of starterRosterState.ownedCharacterIds) {
      expect(characterIds.has(ownedCharacterId)).toBe(true);
    }

    for (const preferredCharacterId of starterPreferences.preferredCharacterIds) {
      expect(characterIds.has(preferredCharacterId)).toBe(true);
    }
  });
});
