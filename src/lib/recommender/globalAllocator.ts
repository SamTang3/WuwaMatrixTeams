import type { Character } from '../../types/domain';

export type StrategyGoal = 'balanced' | 'reserve' | 'aggressive';

export interface GlobalUsageAllocation {
  maxUses: number;
  reserveBias: number;
}

export function allocateGlobalUsage(
  character: Character,
  strategyGoal: StrategyGoal
): GlobalUsageAllocation {
  const maxUses = character.role === 'support' ? 2 : 1;

  if (strategyGoal === 'aggressive') {
    return {
      maxUses,
      reserveBias: 0,
    };
  }

  if (strategyGoal === 'reserve') {
    return {
      maxUses,
      reserveBias: character.role === 'support' ? 2 : 1,
    };
  }

  return {
    maxUses,
    reserveBias: 1,
  };
}
