import { useEffect, useMemo, useState } from 'react';
import { characters, matrixSeason, teamTemplates } from './data';
import Header from './components/Header';
import CharacterGrid from './components/CharacterGrid';
import ResultsOverview from './components/ResultsOverview';
import StrategyPanel, { getStrategyGoalLabel } from './components/StrategyPanel';
import { loadAppState, saveAppState } from './lib/storage';
import {
  createSeasonRecommendations,
  mapStrategyGoalForRecommender,
} from './lib/recommender/appAdapter';
import { getLegalOverrideTemplateIdsForEncounter } from './lib/recommender/overrideLegality';
import {
  toggleOwnedCharacter,
  updateCharacterConfig,
  updatePreferences,
  type AppState,
} from './state/appState';
import type { StrategyGoal } from './types/domain';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [manualOverrides, setManualOverrides] = useState<
    Record<string, string | undefined>
  >({});

  useEffect(() => {
    saveAppState(undefined, appState);
  }, [appState]);

  const ownedCount = appState.roster.ownedCharacterIds.length;
  const totalCount = characters.length;
  const selectedGoalLabel = getStrategyGoalLabel(appState.preferences.goal);
  const strategyGoal = mapStrategyGoalForRecommender(appState.preferences.goal);

  const configByCharacterId = useMemo(
    () =>
      Object.fromEntries(
        characters.map((character) => [
          character.id,
          appState.overrides[character.id] ?? {
            isTemplate: false,
            chain: 0,
            signatureRank: 0,
          },
        ])
      ),
    [appState.overrides]
  );

  const recommendationRounds = useMemo(
    () =>
      createSeasonRecommendations({
        season: matrixSeason,
        characters,
        teamTemplates,
        state: appState,
      }),
    [appState]
  );

  function handleToggleOwned(characterId: string) {
    setAppState((currentState) => toggleOwnedCharacter(currentState, characterId));
  }

  function handleTemplateChange(characterId: string, isTemplate: boolean) {
    setAppState((currentState) =>
      updateCharacterConfig(currentState, characterId, {
        isTemplate,
      })
    );
  }

  function handleChainChange(characterId: string, chain: number) {
    setAppState((currentState) =>
      updateCharacterConfig(currentState, characterId, {
        chain,
      })
    );
  }

  function handleSignatureRankChange(characterId: string, signatureRank: number) {
    setAppState((currentState) =>
      updateCharacterConfig(currentState, characterId, {
        signatureRank,
      })
    );
  }

  function handleGoalChange(goal: StrategyGoal) {
    setAppState((currentState) =>
      updatePreferences(currentState, {
        goal,
      })
    );
  }

  function handleAllowMetaSplitChange(allowMetaSplit: boolean) {
    setAppState((currentState) =>
      updatePreferences(currentState, {
        allowMetaSplit,
      })
    );
  }

  function handleOverride(encounterId: string, templateId: string) {
    setManualOverrides((current) => {
      const recommendationRound = recommendationRounds.find((item) =>
        item.recommendations.some(
          (recommendation) => recommendation.encounterId === encounterId
        )
      );

      if (!recommendationRound) {
        return current;
      }

      const legalOverrideTemplateIds = getLegalOverrideTemplateIdsForEncounter({
        round: recommendationRound.round,
        encounters: matrixSeason.encounters,
        recommendations: recommendationRound.recommendations,
        encounterId,
        characters,
        teamTemplates,
        roster: appState.roster,
        preferences: appState.preferences,
        strategyGoal,
        manualOverrides: current,
      });

      if (!legalOverrideTemplateIds.includes(templateId)) {
        return current;
      }

      return {
        ...current,
        [encounterId]: templateId,
      };
    });
  }

  return (
    <main className="app-shell">
      <div className="app-frame">
        <Header
          ownedCount={ownedCount}
          totalCount={totalCount}
          selectedGoalLabel={selectedGoalLabel}
        />

        <section className="command-stage" aria-label="战备编组区">
          <div className="command-layout">
            <CharacterGrid
              characters={characters}
              ownedCharacterIds={appState.roster.ownedCharacterIds}
              templateByCharacterId={Object.fromEntries(
                Object.entries(configByCharacterId).map(([characterId, config]) => [
                  characterId,
                  config.isTemplate,
                ])
              )}
              chainByCharacterId={Object.fromEntries(
                Object.entries(configByCharacterId).map(([characterId, config]) => [
                  characterId,
                  config.chain,
                ])
              )}
              signatureRankByCharacterId={Object.fromEntries(
                Object.entries(configByCharacterId).map(([characterId, config]) => [
                  characterId,
                  config.signatureRank,
                ])
              )}
              onToggleOwned={handleToggleOwned}
              onTemplateChange={handleTemplateChange}
              onChainChange={handleChainChange}
              onSignatureRankChange={handleSignatureRankChange}
            />

            <StrategyPanel
              selectedGoal={appState.preferences.goal}
              allowMetaSplit={appState.preferences.allowMetaSplit}
              onGoalChange={handleGoalChange}
              onAllowMetaSplitChange={handleAllowMetaSplitChange}
            />
          </div>
        </section>

        <section className="results-stage" aria-label="作战结果区">
          <ResultsOverview
            season={matrixSeason}
            recommendationRounds={recommendationRounds}
            characters={characters}
            teamTemplates={teamTemplates}
            selectedGoalLabel={selectedGoalLabel}
            allowMetaSplit={appState.preferences.allowMetaSplit}
            roster={appState.roster}
            preferences={appState.preferences}
            strategyGoal={strategyGoal}
            manualOverrides={manualOverrides}
            onOverride={handleOverride}
          />
        </section>
      </div>
    </main>
  );
}
