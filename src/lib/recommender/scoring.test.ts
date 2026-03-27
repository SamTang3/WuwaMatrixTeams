import { describe, expect, it } from 'vitest';
import { characters, matrixSeason, teamTemplates } from '../../data';
import { scoreCharacterCandidate } from './scoring';

describe('scoreCharacterCandidate', () => {
  it('raises scores for preferred templates, encounter matches, and stronger profile inputs', () => {
    const encounter = matrixSeason.encounters.find(
      (item) => item.id === 'r1-encounter-3'
    );
    const template = teamTemplates.find((item) => item.id === 'red-bloom');
    const character = characters.find((item) => item.id === 'camellya');

    expect(encounter).toBeDefined();
    expect(template).toBeDefined();
    expect(character).toBeDefined();
    expect(character?.element).toBe('havoc');

    const strongProfileScore = scoreCharacterCandidate({
      character: character!,
      template: template!,
      encounter: encounter!,
      preferences: {
        preferredCharacterIds: ['camellya'],
        preferredTeamTemplateIds: ['red-bloom'],
        avoidedBossIds: [],
        notes: [],
      },
      profile: {
        rarity: 5,
        chain: 3,
        signatureRank: 2,
      },
    });

    const weakProfileScore = scoreCharacterCandidate({
      character: character!,
      template: template!,
      encounter: encounter!,
      preferences: {
        preferredCharacterIds: [],
        preferredTeamTemplateIds: [],
        avoidedBossIds: [],
        notes: [],
      },
      profile: {
        rarity: 4,
        chain: 0,
        signatureRank: 0,
      },
    });

    expect(strongProfileScore.score).toBeGreaterThan(weakProfileScore.score);
    expect(strongProfileScore.reasons.join(' ')).toContain('red-bloom');
    expect(strongProfileScore.reasons.join(' ')).not.toEqual('');
  });

  it('reflects role as part of the score', () => {
    const encounter = matrixSeason.encounters.find(
      (item) => item.id === 'r1-encounter-3'
    );
    const template = teamTemplates.find((item) => item.id === 'red-bloom');
    const support = characters.find((item) => item.id === 'roccia');
    const main = characters.find((item) => item.id === 'camellya');

    expect(encounter).toBeDefined();
    expect(template).toBeDefined();
    expect(support).toBeDefined();
    expect(main).toBeDefined();
    expect(support?.role).toBe('support');
    expect(main?.role).toBe('main');

    const supportScore = scoreCharacterCandidate({
      character: support!,
      template: template!,
      encounter: encounter!,
      preferences: {
        preferredCharacterIds: [],
        preferredTeamTemplateIds: [],
        avoidedBossIds: [],
        notes: [],
      },
      profile: {
        rarity: 5,
        chain: 1,
        signatureRank: 1,
      },
    });

    const mainScore = scoreCharacterCandidate({
      character: main!,
      template: template!,
      encounter: encounter!,
      preferences: {
        preferredCharacterIds: [],
        preferredTeamTemplateIds: [],
        avoidedBossIds: [],
        notes: [],
      },
      profile: {
        rarity: 5,
        chain: 1,
        signatureRank: 1,
      },
    });

    expect(supportScore.score).not.toEqual(mainScore.score);
  });
});
