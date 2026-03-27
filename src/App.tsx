import { useEffect, useMemo, useState } from 'react';
import { characters, matrixSeason, teamTemplates } from './data';
import { loadAppState, saveAppState } from './lib/storage';
import { createSeasonRecommendations } from './lib/recommender/appAdapter';
import {
  toggleOwnedCharacter,
  updateCharacterConfig,
  updatePreferences,
  type AppState,
} from './state/appState';
import Header from './components/Header';
import CharacterGrid from './components/CharacterGrid';
import ResultsOverview from './components/ResultsOverview';
import StrategyPanel, { getStrategyGoalLabel } from './components/StrategyPanel';
import type { StrategyGoal } from './types/domain';

const dossierStyles = `
  :root {
    color-scheme: light;
    --sand-50: #f7efe2;
    --sand-100: #efe1ce;
    --sand-200: #d7c2a7;
    --ink-900: #2d221d;
    --ink-700: #5d4538;
    --ink-500: #8f6b58;
    --copper-700: #924a33;
    --copper-500: #bd6745;
    --copper-300: #d89572;
    --line-soft: rgba(146, 74, 51, 0.16);
    --panel-shadow: 0 26px 70px rgba(84, 53, 37, 0.12);
  }

  body {
    margin: 0;
    color: var(--ink-900);
    background:
      radial-gradient(circle at top left, rgba(217, 167, 129, 0.26), transparent 22%),
      radial-gradient(circle at bottom right, rgba(155, 98, 69, 0.16), transparent 28%),
      linear-gradient(180deg, #fbf5eb 0%, #f1e4d2 100%);
    font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif;
  }

  .app-shell {
    min-height: 100vh;
    padding: 32px;
    display: grid;
    gap: 24px;
    background-image:
      linear-gradient(rgba(146, 74, 51, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(146, 74, 51, 0.05) 1px, transparent 1px);
    background-size: 28px 28px;
  }

  .command-header,
  .panel {
    position: relative;
    border: 1px solid var(--line-soft);
    background: linear-gradient(180deg, rgba(255,255,255,0.78), rgba(250,244,235,0.94));
    box-shadow: var(--panel-shadow);
  }

  .command-header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 24px;
    padding: 28px 32px;
    border-radius: 28px;
    overflow: hidden;
  }

  .command-header::after,
  .panel::after {
    content: '';
    position: absolute;
    inset: 10px;
    border: 1px solid rgba(146, 74, 51, 0.08);
    pointer-events: none;
  }

  .command-kicker,
  .panel-kicker {
    margin: 0 0 12px;
    color: var(--copper-700);
    letter-spacing: 0.24em;
    font-size: 0.78rem;
    text-transform: uppercase;
  }

  h1,
  h2,
  p {
    margin: 0;
  }

  h1 {
    font-size: clamp(2.2rem, 3.8vw, 4rem);
    line-height: 1;
  }

  h2 {
    font-size: 1.55rem;
  }

  .command-copy,
  .panel-note,
  .strategy-description,
  .character-title,
  .toggle-copy span {
    color: var(--ink-700);
    line-height: 1.65;
  }

  .command-copy {
    max-width: 62ch;
    margin-top: 14px;
  }

  .header-metrics {
    display: grid;
    gap: 12px;
    margin: 0;
    min-width: 220px;
  }

  .header-metrics div {
    padding: 16px 18px;
    border-radius: 18px;
    background: rgba(146, 74, 51, 0.06);
    border: 1px solid rgba(146, 74, 51, 0.12);
  }

  .header-metrics dt {
    color: var(--ink-500);
    font-size: 0.85rem;
  }

  .header-metrics dd {
    margin: 6px 0 0;
    font-size: 1.3rem;
    font-weight: 700;
  }

  .command-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(320px, 0.84fr);
    gap: 24px;
    align-items: start;
  }

  .panel {
    border-radius: 24px;
    padding: 24px;
  }

  .panel-heading {
    display: grid;
    gap: 8px;
    margin-bottom: 20px;
  }

  .character-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
  }

  .character-card {
    display: grid;
    gap: 14px;
    padding: 18px;
    min-height: 280px;
    border-radius: 22px;
    background: linear-gradient(180deg, rgba(255, 249, 241, 0.96), rgba(241, 228, 210, 0.92));
    border: 1px solid rgba(146, 74, 51, 0.12);
    transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
  }

  .character-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 18px 28px rgba(120, 76, 56, 0.12);
  }

  .character-card.is-owned {
    border-color: rgba(146, 74, 51, 0.28);
    box-shadow: inset 0 0 0 1px rgba(189, 103, 69, 0.18);
  }

  .character-topline {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
  }

  .character-emblem {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 18px;
    color: white;
    background: linear-gradient(135deg, var(--copper-500), var(--copper-700));
    font-weight: 700;
    letter-spacing: 0.08em;
  }

  .character-name {
    font-size: 1.06rem;
    font-weight: 700;
  }

  .state-chip,
  .character-tags span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 6px 10px;
    border-radius: 999px;
    border: 1px solid rgba(146, 74, 51, 0.12);
    font-size: 0.8rem;
  }

  .state-owned {
    background: rgba(146, 74, 51, 0.1);
    color: var(--copper-700);
  }

  .state-missing {
    background: rgba(93, 69, 56, 0.06);
    color: var(--ink-700);
  }

  .character-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .ownership-toggle,
  select {
    border-radius: 14px;
    border: 1px solid rgba(146, 74, 51, 0.18);
    background: rgba(255,255,255,0.84);
    color: var(--ink-900);
  }

  .ownership-toggle {
    cursor: pointer;
    padding: 12px 14px;
    font-weight: 700;
    background: rgba(146, 74, 51, 0.06);
  }

  .ownership-toggle.is-active {
    color: white;
    background: linear-gradient(135deg, var(--copper-500), var(--copper-700));
  }

  .character-config {
    display: grid;
    gap: 12px;
    padding-top: 4px;
  }

  .toggle-block,
  .field-block,
  .strategy-group,
  .meta-split-toggle {
    background: rgba(255,255,255,0.56);
    border: 1px solid rgba(146, 74, 51, 0.1);
  }

  .toggle-block,
  .field-block {
    display: grid;
    gap: 10px;
    padding: 12px;
    border-radius: 16px;
  }

  .config-label,
  legend {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ink-700);
  }

  .template-toggle {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    padding: 12px;
    border-radius: 14px;
    background: rgba(146, 74, 51, 0.04);
    border: 1px solid rgba(146, 74, 51, 0.12);
  }

  .template-toggle input,
  .strategy-option input,
  .meta-split-toggle input {
    accent-color: var(--copper-700);
  }

  .template-toggle.is-enabled,
  .strategy-option.is-selected,
  .meta-split-toggle.is-enabled {
    border-color: rgba(146, 74, 51, 0.24);
    background: rgba(146, 74, 51, 0.08);
  }

  .toggle-copy {
    display: grid;
    gap: 4px;
  }

  select {
    width: 100%;
    padding: 10px 12px;
  }

  .strategy-group {
    margin: 0;
    padding: 14px;
    border-radius: 18px;
  }

  legend {
    padding: 0 8px;
  }

  .strategy-options {
    display: grid;
    gap: 10px;
    margin-top: 6px;
  }

  .strategy-option,
  .meta-split-toggle {
    display: grid;
    gap: 6px;
    padding: 14px;
    border-radius: 16px;
    cursor: pointer;
  }

  .strategy-label {
    font-weight: 700;
  }

  .meta-split-toggle {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
  }

  @media (max-width: 980px) {
    .command-layout {
      grid-template-columns: 1fr;
    }

    .command-header {
      grid-template-columns: 1fr;
    }
  }

  .results-overview {
    display: grid;
    gap: 20px;
  }

  .results-summary-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .summary-card,
  .boss-card,
  .round-panel {
    border: 1px solid rgba(146, 74, 51, 0.14);
    background: linear-gradient(180deg, rgba(255, 249, 241, 0.94), rgba(243, 231, 216, 0.9));
  }

  .summary-card {
    display: grid;
    gap: 8px;
    padding: 18px;
    border-radius: 18px;
  }

  .summary-label,
  .boss-card-label,
  .boss-card-kicker {
    margin: 0;
    color: var(--ink-500);
    font-size: 0.82rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .summary-card strong,
  .boss-card strong,
  .round-panel h3,
  .boss-card h4 {
    font-size: 1.18rem;
  }

  .round-panel h3,
  .boss-card h4 {
    margin: 0;
  }

  .results-rounds,
  .round-card-list {
    display: grid;
    gap: 16px;
  }

  .round-panel {
    padding: 20px;
    border-radius: 24px;
  }

  .round-panel-heading {
    margin-bottom: 16px;
  }

  .boss-card {
    display: grid;
    gap: 16px;
    padding: 18px;
    border-radius: 20px;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.35);
  }

  .boss-card.is-overridden {
    border-color: rgba(146, 74, 51, 0.3);
    box-shadow: inset 0 0 0 1px rgba(189, 103, 69, 0.2);
  }

  .boss-card-header,
  .boss-card-grid,
  .override-block {
    display: grid;
    gap: 12px;
  }

  .boss-card-header {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }

  .boss-card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .boss-card-block {
    display: grid;
    gap: 10px;
    padding: 14px;
    border-radius: 16px;
    background: rgba(255,255,255,0.52);
    border: 1px solid rgba(146, 74, 51, 0.12);
  }

  .boss-card-copy,
  .summary-card span,
  .override-empty,
  .reason-list {
    color: var(--ink-700);
    line-height: 1.6;
  }

  .team-strip,
  .override-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .team-strip span,
  .threat-chip,
  .override-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid rgba(146, 74, 51, 0.14);
  }

  .team-strip span,
  .threat-chip {
    background: rgba(146, 74, 51, 0.08);
  }

  .threat-high {
    color: #7f2418;
    background: rgba(193, 74, 52, 0.12);
  }

  .threat-medium {
    color: #855125;
    background: rgba(205, 142, 68, 0.12);
  }

  .threat-low {
    color: #385f52;
    background: rgba(72, 136, 112, 0.12);
  }

  .reason-list {
    margin: 0;
    padding-left: 18px;
  }

  .override-block {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }

  .override-copy {
    display: grid;
    gap: 4px;
  }

  .override-button {
    cursor: pointer;
    color: white;
    background: linear-gradient(135deg, var(--copper-500), var(--copper-700));
    border: none;
    font-weight: 700;
  }
`;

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

  const configByCharacterId = useMemo(
    () => Object.fromEntries(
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
    setManualOverrides((current) => ({
      ...current,
      [encounterId]: templateId,
    }));
  }

  return (
    <>
      <style>{dossierStyles}</style>
      <main className="app-shell">
        <Header
          ownedCount={ownedCount}
          totalCount={totalCount}
          selectedGoalLabel={selectedGoalLabel}
        />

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

        <ResultsOverview
          season={matrixSeason}
          recommendationRounds={recommendationRounds}
          characters={characters}
          teamTemplates={teamTemplates}
          selectedGoalLabel={selectedGoalLabel}
          allowMetaSplit={appState.preferences.allowMetaSplit}
          manualOverrides={manualOverrides}
          onOverride={handleOverride}
        />
      </main>
    </>
  );
}
