import type { Character } from '../../types/domain';

export type StrategyGoal = 'balanced' | 'reserve' | 'aggressive';

export interface GlobalUsageAllocation {
  maxUses: number;
  reserveBias: number;
}

function isHealer(character: Character): boolean {
  return character.id === 'shorekeeper';
}

export function allocateGlobalUsage(
  character: Character,
  strategyGoal: StrategyGoal
): GlobalUsageAllocation {
  const maxUses = isHealer(character) ? 2 : 1;

  if (strategyGoal === 'aggressive') {
    return {
      maxUses,
      reserveBias: 0,
    };
  }

  if (strategyGoal === 'reserve') {
    return {
      maxUses,
      reserveBias: isHealer(character) ? 2 : 1,
    };
  }

  return {
    maxUses,
    reserveBias: 1,
  };
}
