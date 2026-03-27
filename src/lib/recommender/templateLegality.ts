import type {
  BossEncounter,
  Character,
  CharacterId,
  Preferences,
  TeamTemplate,
} from '../../types/domain';
import {
  allocateGlobalUsage,
  type StrategyGoal,
} from './globalAllocator';

export function isTemplateRecommended(
  template: TeamTemplate,
  encounter: BossEncounter
): boolean {
  return (
    encounter.recommendedTeamTemplateIds.length === 0 ||
    encounter.recommendedTeamTemplateIds.includes(template.id)
  );
}

export function isTemplateOwned(
  template: TeamTemplate,
  ownedCharacterIds: ReadonlySet<CharacterId>
): boolean {
  return template.characterIds.every((characterId) =>
    ownedCharacterIds.has(characterId)
  );
}

export function canUseTemplateMembers(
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

export function preservesTemplateIntegrity(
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

export function isTemplateLegalForEncounter(input: {
  template: TeamTemplate;
  encounter: BossEncounter;
  ownedCharacterIds: ReadonlySet<CharacterId>;
  characterById: ReadonlyMap<CharacterId, Character>;
  usageByCharacterId: ReadonlyMap<CharacterId, number>;
  committedTemplateByCharacterId: ReadonlyMap<CharacterId, string>;
  preferences: Preferences;
  strategyGoal: StrategyGoal;
}): boolean {
  return (
    isTemplateRecommended(input.template, input.encounter) &&
    isTemplateOwned(input.template, input.ownedCharacterIds) &&
    canUseTemplateMembers(
      input.template,
      input.characterById,
      input.usageByCharacterId,
      input.strategyGoal
    ) &&
    preservesTemplateIntegrity(
      input.template,
      input.preferences.allowMetaSplit,
      input.committedTemplateByCharacterId
    )
  );
}

export function commitTemplateMembers(input: {
  template: TeamTemplate;
  usageByCharacterId: Map<CharacterId, number>;
  committedTemplateByCharacterId: Map<CharacterId, string>;
  allowMetaSplit: boolean;
}) {
  for (const characterId of input.template.characterIds) {
    const currentUsage = input.usageByCharacterId.get(characterId) ?? 0;
    input.usageByCharacterId.set(characterId, currentUsage + 1);

    if (!input.allowMetaSplit) {
      input.committedTemplateByCharacterId.set(characterId, input.template.id);
    }
  }
}
