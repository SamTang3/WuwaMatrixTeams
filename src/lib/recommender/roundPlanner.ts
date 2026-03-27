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

function isTemplateRecommended(
  template: TeamTemplate,
  encounter: BossEncounter
): boolean {
  return (
    encounter.recommendedTeamTemplateIds.length === 0 ||
    encounter.recommendedTeamTemplateIds.includes(template.id)
  );
}

function isTemplateOwned(
  template: TeamTemplate,
  ownedCharacterIds: ReadonlySet<CharacterId>
): boolean {
  return template.characterIds.every((characterId) =>
    ownedCharacterIds.has(characterId)
  );
}

function canUseTemplateMembers(
  template: TeamTemplate,
  characterById: ReadonlyMap<CharacterId, Character>,
  usageByCharacterId: ReadonlyMap<CharacterId, number>,
  strategyGoal: StrategyGoal
): boolean {
  return template.characterIds.every((characterId) => {
    const character = characterById.get(characterId);
    if (!character) {
      return false;
    }

    const usage = usageByCharacterId.get(characterId) ?? 0;
    return usage < allocateGlobalUsage(character, strategyGoal).maxUses;
  });
}

function preservesTemplateIntegrity(
  template: TeamTemplate,
  allowMetaSplit: boolean,
  committedTemplateByCharacterId: ReadonlyMap<CharacterId, string>
): boolean {
  if (allowMetaSplit) {
    return true;
  }

  return template.characterIds.every((characterId) => {
    const committedTemplateId = committedTemplateByCharacterId.get(characterId);
    return (
      committedTemplateId === undefined || committedTemplateId === template.id
    );
  });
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

function selectTemplateAnchor(input: {
  template: TeamTemplate;
  encounter: BossEncounter;
  characters: readonly Character[];
  characterById: ReadonlyMap<CharacterId, Character>;
  preferences: Preferences;
  strategyGoal: StrategyGoal;
  profileByCharacterId?: Partial<Record<CharacterId, CharacterProfile>>;
}): CandidateOption | undefined {
  let bestCandidate: CandidateOption | undefined;

  for (const characterId of input.template.characterIds) {
    const character = input.characterById.get(characterId);
    if (!character) {
      return undefined;
    }

    const candidate = scoreOption({
      character,
      template: input.template,
      encounter: input.encounter,
      preferences: input.preferences,
      profile: input.profileByCharacterId?.[character.id],
      strategyGoal: input.strategyGoal,
    });

    if (!bestCandidate) {
      bestCandidate = candidate;
      continue;
    }

    const bestIndex = input.characters.findIndex(
      (item) => item.id === bestCandidate.character.id
    );
    const currentIndex = input.characters.findIndex(
      (item) => item.id === candidate.character.id
    );

    if (
      compareCandidateOptions(
        candidate,
        bestCandidate,
        currentIndex,
        bestIndex,
        input.strategyGoal
      ) < 0
    ) {
      bestCandidate = candidate;
    }
  }

  return bestCandidate;
}

export function planRoundRecommendations(
  input: RoundPlannerInput
): RoundRecommendation[] {
  const encounterMap = buildEncounterMap(input.encounters);
  const characterById = new Map(
    input.characters.map((character) => [character.id, character] as const)
  );
  const usageByCharacterId = new Map<CharacterId, number>();
  const committedTemplateByCharacterId = new Map<CharacterId, string>();
  const ownedCharacterIds = new Set(input.roster.ownedCharacterIds);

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

    for (const template of input.teamTemplates) {
      if (!isTemplateRecommended(template, encounter)) {
        continue;
      }

      if (!isTemplateOwned(template, ownedCharacterIds)) {
        continue;
      }

      if (
        !canUseTemplateMembers(
          template,
          characterById,
          usageByCharacterId,
          input.strategyGoal
        )
      ) {
        continue;
      }

      if (
        !preservesTemplateIntegrity(
          template,
          input.preferences.allowMetaSplit,
          committedTemplateByCharacterId
        )
      ) {
        continue;
      }

      const anchor = selectTemplateAnchor({
        template,
        encounter,
        characters: input.characters,
        characterById,
        preferences: input.preferences,
        strategyGoal: input.strategyGoal,
        profileByCharacterId: input.profileByCharacterId,
      });
      if (!anchor) {
        continue;
      }

      candidateOptions.push(anchor);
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
    for (const characterId of chosen.template.characterIds) {
      const currentUsage = usageByCharacterId.get(characterId) ?? 0;
      usageByCharacterId.set(characterId, currentUsage + 1);
      if (!input.preferences.allowMetaSplit) {
        committedTemplateByCharacterId.set(characterId, chosen.template.id);
      }
    }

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
