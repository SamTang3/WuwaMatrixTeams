import { planRoundRecommendations, type RoundRecommendation } from './roundPlanner';
import type { CharacterProfile } from './scoring';
import type { AppState, CharacterOverrides } from '../../state/appState';
import type {
  Character,
  CharacterId,
  MatrixSeason,
  Preferences,
  Round,
  StrategyGoal,
  TeamTemplate,
} from '../../types/domain';

export interface RecommendationRound {
  round: Round;
  recommendations: RoundRecommendation[];
}

function uniqueCharacterIds(characterIds: readonly CharacterId[]): CharacterId[] {
  return Array.from(new Set(characterIds));
}

export function mapStrategyGoalForRecommender(
  goal: StrategyGoal
): 'balanced' | 'reserve' | 'aggressive' {
  if (goal === 'breadth') {
    return 'reserve';
  }

  if (goal === 'power') {
    return 'aggressive';
  }

  return 'balanced';
}

export function createRecommenderPreferences(
  preferences: Preferences,
  overrides: CharacterOverrides
): Preferences {
  const templateMarkedIds = Object.entries(overrides)
    .filter(([, config]) => config.isTemplate)
    .map(([characterId]) => characterId);

  return {
    ...preferences,
    preferredCharacterIds: uniqueCharacterIds([
      ...preferences.preferredCharacterIds,
      ...templateMarkedIds,
    ]),
  };
}

export function createCharacterProfiles(
  overrides: CharacterOverrides
): Partial<Record<CharacterId, CharacterProfile>> {
  return Object.fromEntries(
    Object.entries(overrides)
      .filter(([, config]) => config.chain > 0 || config.signatureRank > 0)
      .map(([characterId, config]) => [
        characterId,
        {
          chain: config.chain,
          signatureRank: config.signatureRank,
        },
      ])
  );
}

export function createSeasonRecommendations(input: {
  season: MatrixSeason;
  characters: readonly Character[];
  teamTemplates: readonly TeamTemplate[];
  state: AppState;
}): RecommendationRound[] {
  const preferences = createRecommenderPreferences(
    input.state.preferences,
    input.state.overrides
  );
  const strategyGoal = mapStrategyGoalForRecommender(preferences.goal);
  const profileByCharacterId = createCharacterProfiles(input.state.overrides);

  return input.season.rounds.map((round) => ({
    round,
    recommendations: planRoundRecommendations({
      round,
      encounters: input.season.encounters,
      characters: input.characters,
      teamTemplates: input.teamTemplates,
      roster: input.state.roster,
      preferences,
      strategyGoal,
      profileByCharacterId,
    }),
  }));
}
