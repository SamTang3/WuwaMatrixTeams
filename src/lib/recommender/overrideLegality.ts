import type {
  BossEncounter,
  Character,
  CharacterId,
  Preferences,
  Round,
  RosterState,
  TeamTemplate,
} from '../../types/domain';
import type { RoundRecommendation } from './roundPlanner';
import type { StrategyGoal } from './globalAllocator';
import {
  commitTemplateMembers,
  isTemplateLegalForEncounter,
} from './templateLegality';

export interface ResolvedRoundTemplateAssignment {
  templateId: string | undefined;
  source: 'override' | 'recommendation' | 'none';
}

interface OverrideLegalityInput {
  round: Round;
  encounters: readonly BossEncounter[];
  recommendations: readonly RoundRecommendation[];
  characters: readonly Character[];
  teamTemplates: readonly TeamTemplate[];
  roster: RosterState;
  preferences: Preferences;
  strategyGoal: StrategyGoal;
  manualOverrides: Record<string, string | undefined>;
}

function uniqueTemplateIds(templateIds: (string | undefined)[]) {
  const seen = new Set<string>();
  const results: string[] = [];

  for (const templateId of templateIds) {
    if (!templateId || seen.has(templateId)) {
      continue;
    }

    seen.add(templateId);
    results.push(templateId);
  }

  return results;
}

export function resolveRoundTemplateAssignments(
  input: OverrideLegalityInput
): Map<string, ResolvedRoundTemplateAssignment> {
  const encounterById = new Map(
    input.encounters.map((encounter) => [encounter.id, encounter] as const)
  );
  const recommendationByEncounterId = new Map(
    input.recommendations.map((recommendation) => [
      recommendation.encounterId,
      recommendation,
    ] as const)
  );
  const characterById = new Map(
    input.characters.map((character) => [character.id, character] as const)
  );
  const templateById = new Map(
    input.teamTemplates.map((template) => [template.id, template] as const)
  );
  const ownedCharacterIds = new Set(input.roster.ownedCharacterIds);
  const usageByCharacterId = new Map<CharacterId, number>(
    input.characters.map((character) => [character.id, 0] as const)
  );
  const committedTemplateByCharacterId = new Map<CharacterId, string>();
  const assignments = new Map<string, ResolvedRoundTemplateAssignment>();

  for (const encounterId of input.round.encounterIds) {
    const encounter = encounterById.get(encounterId);
    const recommendation = recommendationByEncounterId.get(encounterId);

    if (!encounter || !recommendation) {
      assignments.set(encounterId, {
        templateId: undefined,
        source: 'none',
      });
      continue;
    }

    const candidateTemplateIds = uniqueTemplateIds([
      input.manualOverrides[encounterId],
      recommendation.templateId,
    ]);

    let activeAssignment: ResolvedRoundTemplateAssignment = {
      templateId: undefined,
      source: 'none',
    };

    for (const templateId of candidateTemplateIds) {
      const template = templateById.get(templateId);
      if (!template) {
        continue;
      }

      if (
        !isTemplateLegalForEncounter({
          template,
          encounter,
          ownedCharacterIds,
          characterById,
          usageByCharacterId,
          committedTemplateByCharacterId,
          preferences: input.preferences,
          strategyGoal: input.strategyGoal,
        })
      ) {
        continue;
      }

      commitTemplateMembers({
        template,
        usageByCharacterId,
        committedTemplateByCharacterId,
        allowMetaSplit: input.preferences.allowMetaSplit,
      });

      activeAssignment = {
        templateId: template.id,
        source:
          input.manualOverrides[encounterId] === template.id
            ? 'override'
            : 'recommendation',
      };
      break;
    }

    assignments.set(encounterId, activeAssignment);
  }

  return assignments;
}

export function getLegalOverrideTemplateIdsForEncounter(
  input: OverrideLegalityInput & {
    encounterId: string;
  }
): string[] {
  const encounter = input.encounters.find(
    (item) => item.id === input.encounterId
  );

  if (!encounter) {
    return [];
  }

  const currentAssignments = resolveRoundTemplateAssignments(input);
  const currentTemplateId = currentAssignments.get(input.encounterId)?.templateId;
  const candidateTemplateIds =
    encounter.recommendedTeamTemplateIds.length > 0
      ? encounter.recommendedTeamTemplateIds
      : input.teamTemplates.map((template) => template.id);

  return candidateTemplateIds.filter((templateId) => {
    if (templateId === currentTemplateId) {
      return false;
    }

    const candidateAssignments = resolveRoundTemplateAssignments({
      ...input,
      manualOverrides: {
        ...input.manualOverrides,
        [input.encounterId]: templateId,
      },
    });

    return candidateAssignments.get(input.encounterId)?.templateId === templateId;
  });
}
