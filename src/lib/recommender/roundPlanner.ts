import type {
  BossEncounter,
  Character,
  CharacterId,
  Preferences,
  Round,
  RosterState,
  TeamTemplate,
} from '../../types/domain';
import {
  allocateGlobalUsage,
  type StrategyGoal,
} from './globalAllocator';
import {
  scoreCharacterCandidate,
  type CharacterProfile,
} from './scoring';

export interface RoundRecommendation {
  encounterId: string;
  characterId: CharacterId;
  templateId: string;
  score: number;
  reason: string;
}

export interface RoundPlannerInput {
  round: Round;
  encounters: readonly BossEncounter[];
  characters: readonly Character[];
  teamTemplates: readonly TeamTemplate[];
  roster: RosterState;
  preferences: Preferences;
  strategyGoal: StrategyGoal;
  profileByCharacterId?: Partial<Record<CharacterId, CharacterProfile>>;
}

interface CandidateOption {
  character: Character;
  template: TeamTemplate;
  baseScore: number;
  reserveBias: number;
  reasons: string[];
}

function buildEncounterMap(
  encounters: readonly BossEncounter[]
): Map<string, BossEncounter> {
  return new Map(encounters.map((encounter) => [encounter.id, encounter]));
}

function scoreOption(
  input: {
    character: Character;
    template: TeamTemplate;
    encounter: BossEncounter;
    preferences: Preferences;
    profile?: CharacterProfile;
    strategyGoal: StrategyGoal;
  }
): CandidateOption {
  const scoreResult = scoreCharacterCandidate({
    character: input.character,
    template: input.template,
    encounter: input.encounter,
    preferences: input.preferences,
    profile: input.profile,
  });
  const allocation = allocateGlobalUsage(input.character, input.strategyGoal);

  return {
    character: input.character,
    template: input.template,
    baseScore: scoreResult.score,
    reserveBias: allocation.reserveBias,
    reasons: scoreResult.reasons,
  };
}

function createFallbackRecommendation(
  encounterId: string,
  reason: string
): RoundRecommendation {
  return {
    encounterId,
    characterId: 'unassigned',
    templateId: 'unassigned',
    score: 0,
    reason,
  };
}

function getCandidatePriority(
  candidate: CandidateOption,
  strategyGoal: StrategyGoal
): number {
  if (strategyGoal === 'reserve') {
    return candidate.baseScore - candidate.reserveBias * 2;
  }

  return candidate.baseScore;
}

function compareCandidateOptions(
  left: CandidateOption,
  right: CandidateOption,
  leftIndex: number,
  rightIndex: number,
  strategyGoal: StrategyGoal
): number {
  const leftPriority = getCandidatePriority(left, strategyGoal);
  const rightPriority = getCandidatePriority(right, strategyGoal);
  const scoreDelta = rightPriority - leftPriority;
  if (scoreDelta !== 0) {
    return scoreDelta;
  }

  const templateDelta = right.template.id.localeCompare(left.template.id);
  if (templateDelta !== 0) {
    return templateDelta;
  }

  const characterDelta = right.character.id.localeCompare(left.character.id);
  if (characterDelta !== 0) {
    return characterDelta;
  }

  return leftIndex - rightIndex;
}

export function planRoundRecommendations(
  input: RoundPlannerInput
): RoundRecommendation[] {
  const encounterMap = buildEncounterMap(input.encounters);
  const characterById = new Map(
    input.characters.map((character) => [character.id, character] as const)
  );
  const usageByCharacterId = new Map<CharacterId, number>();

  for (const character of input.characters) {
    usageByCharacterId.set(character.id, 0);
  }

  const recommendations: RoundRecommendation[] = [];

  for (const encounterId of input.round.encounterIds) {
    const encounter = encounterMap.get(encounterId);
    if (!encounter) {
      recommendations.push(
        createFallbackRecommendation(
          encounterId,
          `missing encounter ${encounterId}; fallback recommendation`
        )
      );
      continue;
    }

    const candidateOptions: CandidateOption[] = [];

    for (const characterId of input.roster.ownedCharacterIds) {
      const character = characterById.get(characterId);
      if (!character) {
        continue;
      }

      const usage = usageByCharacterId.get(character.id) ?? 0;
      const allocation = allocateGlobalUsage(character, input.strategyGoal);
      if (usage >= allocation.maxUses) {
        continue;
      }

      const matchingTemplates = input.teamTemplates.filter((template) => {
        return template.characterIds.includes(character.id);
      });

      for (const template of matchingTemplates) {
        if (
          encounter.recommendedTeamTemplateIds.length > 0 &&
          !encounter.recommendedTeamTemplateIds.includes(template.id)
        ) {
          continue;
        }

        candidateOptions.push(
          scoreOption({
            character,
            template,
            encounter,
            preferences: input.preferences,
            profile: input.profileByCharacterId?.[character.id],
            strategyGoal: input.strategyGoal,
          })
        );
      }
    }

    if (candidateOptions.length === 0) {
      recommendations.push(
        createFallbackRecommendation(
          encounter.id,
          `no valid candidate for ${encounter.id}; fallback recommendation`
        )
      );
      continue;
    }

    candidateOptions.sort((left, right) => {
      const leftIndex = input.characters.findIndex(
        (character) => character.id === left.character.id
      );
      const rightIndex = input.characters.findIndex(
        (character) => character.id === right.character.id
      );

      return compareCandidateOptions(
        left,
        right,
        leftIndex,
        rightIndex,
        input.strategyGoal
      );
    });

    const chosen = candidateOptions[0];
    const currentUsage = usageByCharacterId.get(chosen.character.id) ?? 0;
    usageByCharacterId.set(chosen.character.id, currentUsage + 1);

    const reserveNote =
      chosen.reserveBias > 0 && input.strategyGoal !== 'aggressive'
        ? chosen.reserveBias > 1
          ? 'reserve bias favors holding this healer for later encounters'
          : 'reserve bias keeps this pick flexible for later encounters'
        : '';

    const reasonParts = [...chosen.reasons];
    if (reserveNote) {
      reasonParts.push(reserveNote);
    }

    recommendations.push({
      encounterId: encounter.id,
      characterId: chosen.character.id,
      templateId: chosen.template.id,
      score: chosen.baseScore,
      reason: reasonParts.join('; '),
    });
  }

  return recommendations;
}
