import type { BossEncounter, Character, Preferences, TeamTemplate } from '../../types/domain';

export interface CharacterProfile {
  rarity: 4 | 5;
  chain: number;
  signatureRank: number;
}

export interface CharacterScoreInput {
  character: Character;
  template: TeamTemplate;
  encounter: BossEncounter;
  preferences: Preferences;
  profile?: Partial<CharacterProfile>;
}

export interface CharacterScoreResult {
  score: number;
  reasons: string[];
}

function clampBonus(value: number, maxBonus: number): number {
  return Math.max(0, Math.min(value, maxBonus));
}

function isSupportRole(character: Character): boolean {
  return character.id === 'shorekeeper';
}

function isMainRole(character: Character): boolean {
  return character.id === 'camellya' || character.id === 'jinhsi';
}

export function scoreCharacterCandidate(
  input: CharacterScoreInput
): CharacterScoreResult {
  const reasons: string[] = [];
  const profile = input.profile ?? {};
  let score = 10;

  if (profile.rarity === 5) {
    score += 5;
    reasons.push('high rarity');
  } else if (profile.rarity === 4) {
    score += 2;
    reasons.push('solid rarity');
  }

  if (input.preferences.preferredCharacterIds.includes(input.character.id)) {
    score += 3;
    reasons.push(`preferred character ${input.character.id}`);
  }

  if (input.preferences.preferredTeamTemplateIds.includes(input.template.id)) {
    score += 4;
    reasons.push(`preferred template ${input.template.id}`);
  }

  if (input.encounter.recommendedTeamTemplateIds.includes(input.template.id)) {
    score += 6;
    reasons.push(`encounter fit ${input.encounter.id}`);
  }

  if (input.preferences.avoidedBossIds.includes(input.encounter.id)) {
    score -= 10;
    reasons.push(`avoid encounter ${input.encounter.id}`);
  }

  if (isSupportRole(input.character)) {
    score += 3;
    reasons.push('support role');
  } else if (isMainRole(input.character)) {
    score += 2;
    reasons.push('main role');
  } else {
    score += 1;
    reasons.push('sub role');
  }

  const chainBonus = clampBonus(profile.chain ?? 0, 3);
  if (chainBonus > 0) {
    score += chainBonus;
    reasons.push(`chain ${profile.chain ?? 0}`);
  }

  const signatureBonus = clampBonus(profile.signatureRank ?? 0, 2);
  if (signatureBonus > 0) {
    score += signatureBonus;
    reasons.push(`signature ${profile.signatureRank ?? 0}`);
  }

  if (reasons.length === 0) {
    reasons.push('baseline fit');
  }

  return {
    score,
    reasons,
  };
}
