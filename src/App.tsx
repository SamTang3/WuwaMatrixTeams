import { useEffect, useMemo, useState } from 'react';
import { characters, matrixSeason } from './data';
import { loadAppState, saveAppState } from './lib/storage';
import {
  toggleOwnedCharacter,
  updateCharacterConfig,
  updatePreferences,
  type AppState,
} from './state/appState';
import Header from './components/Header';
import CharacterGrid from './components/CharacterGrid';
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
  .panel,
  .status-panel {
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
  .panel::after,
  .status-panel::after {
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
  h3,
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
  .status-copy,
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

  .panel,
  .status-panel {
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
  .character-tags span,
  .summary-list span {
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
  .meta-split-toggle,
  .status-panel {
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
  legend,
  .status-label {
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

  .strategy-stack {
    display: grid;
    gap: 16px;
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

  .status-panel {
    display: grid;
    gap: 16px;
  }

  .summary-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .season-label {
    color: var(--copper-700);
    font-weight: 700;
  }

  @media (max-width: 980px) {
    .command-layout {
      grid-template-columns: 1fr;
    }

    .command-header {
      grid-template-columns: 1fr;
    }
  }
`;

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());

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

          <div className="strategy-stack">
            <StrategyPanel
              selectedGoal={appState.preferences.goal}
              allowMetaSplit={appState.preferences.allowMetaSplit}
              onGoalChange={handleGoalChange}
              onAllowMetaSplitChange={handleAllowMetaSplitChange}
            />

            <aside className="status-panel" aria-labelledby="season-title">
              <div>
                <p className="panel-kicker">SEASON INTEL</p>
                <h3 id="season-title">{matrixSeason.name}</h3>
                <p className="status-copy">{matrixSeason.encounters.length} 个节点已装订入本轮档案。当前策略只负责输入，不提前展示最终编组结果。</p>
              </div>

              <div>
                <p className="status-label">赛季标记</p>
                <p className="season-label">{matrixSeason.seasonLabel}</p>
              </div>

              <div>
                <p className="status-label">已记录偏好</p>
                <div className="summary-list">
                  <span>{selectedGoalLabel}</span>
                  <span>{appState.preferences.allowMetaSplit ? '允许拆强队' : '保留整队'}</span>
                  <span>{ownedCount} 名已入档</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
