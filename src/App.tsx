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
import type { CharacterRoleOption } from './components/CharacterCard';
import StrategyPanel, {
  getStrategyGoalLabel,
  type StrategyGoal,
} from './components/StrategyPanel';

const GOAL_PREFIX = 'ui:goal:';
const META_SPLIT_PREFIX = 'ui:meta-split:';
const ROLE_PREFIX = 'ui:role:';
const CHAIN_PREFIX = 'ui:chain:';

function parseUiState(notes: readonly string[]) {
  const roleByCharacterId: Record<string, CharacterRoleOption> = {};
  const chainByCharacterId: Record<string, number> = {};
  let selectedGoal: StrategyGoal = 'stable-clear';
  let allowMetaSplit = false;
  const freeNotes: string[] = [];

  notes.forEach((note) => {
    if (note.startsWith(GOAL_PREFIX)) {
      const value = note.slice(GOAL_PREFIX.length) as StrategyGoal;
      if (value === 'stable-clear' || value === 'push-score' || value === 'favorite-first') {
        selectedGoal = value;
        return;
      }
    }

    if (note.startsWith(META_SPLIT_PREFIX)) {
      allowMetaSplit = note.slice(META_SPLIT_PREFIX.length) === '1';
      return;
    }

    if (note.startsWith(ROLE_PREFIX)) {
      const [characterId, role] = note.slice(ROLE_PREFIX.length).split(':');
      if (role === 'main' || role === 'sub' || role === 'support') {
        roleByCharacterId[characterId] = role;
        return;
      }
    }

    if (note.startsWith(CHAIN_PREFIX)) {
      const [characterId, rawChain] = note.slice(CHAIN_PREFIX.length).split(':');
      const parsedChain = Number(rawChain);
      if (Number.isFinite(parsedChain)) {
        chainByCharacterId[characterId] = parsedChain;
        return;
      }
    }

    freeNotes.push(note);
  });

  return {
    selectedGoal,
    allowMetaSplit,
    roleByCharacterId,
    chainByCharacterId,
    freeNotes,
  };
}

function buildNotes(
  baseNotes: readonly string[],
  selectedGoal: StrategyGoal,
  allowMetaSplit: boolean,
  roleByCharacterId: Record<string, CharacterRoleOption>,
  chainByCharacterId: Record<string, number>
) {
  const roleNotes = Object.entries(roleByCharacterId)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([characterId, role]) => `${ROLE_PREFIX}${characterId}:${role}`);
  const chainNotes = Object.entries(chainByCharacterId)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([characterId, chain]) => `${CHAIN_PREFIX}${characterId}:${chain}`);

  return [
    `${GOAL_PREFIX}${selectedGoal}`,
    `${META_SPLIT_PREFIX}${allowMetaSplit ? '1' : '0'}`,
    ...roleNotes,
    ...chainNotes,
    ...baseNotes,
  ];
}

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
  .character-title {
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
  .role-pill,
  select {
    border-radius: 14px;
    border: 1px solid rgba(146, 74, 51, 0.18);
    background: rgba(255,255,255,0.84);
    color: var(--ink-900);
  }

  .ownership-toggle,
  .role-pill {
    cursor: pointer;
  }

  .ownership-toggle {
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

  .config-block,
  .field-block,
  .strategy-group,
  .meta-split-toggle,
  .status-panel {
    background: rgba(255,255,255,0.56);
    border: 1px solid rgba(146, 74, 51, 0.1);
  }

  .config-block,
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

  .role-toggle-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .role-pill {
    padding: 10px 12px;
  }

  .role-pill.is-selected {
    color: white;
    background: linear-gradient(135deg, var(--copper-500), var(--copper-700));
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

  .strategy-option input,
  .meta-split-toggle input {
    accent-color: var(--copper-700);
  }

  .strategy-option.is-selected,
  .meta-split-toggle.is-enabled {
    border-color: rgba(146, 74, 51, 0.24);
    background: rgba(146, 74, 51, 0.08);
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

  const parsedUiState = useMemo(
    () => parseUiState(appState.preferences.notes),
    [appState.preferences.notes]
  );

  const ownedCount = appState.roster.ownedCharacterIds.length;
  const totalCount = characters.length;
  const selectedGoalLabel = getStrategyGoalLabel(parsedUiState.selectedGoal);

  function updateUiNotes(nextValues: {
    selectedGoal?: StrategyGoal;
    allowMetaSplit?: boolean;
    roleByCharacterId?: Record<string, CharacterRoleOption>;
    chainByCharacterId?: Record<string, number>;
  }) {
    setAppState((currentState) => {
      const currentUi = parseUiState(currentState.preferences.notes);
      return updatePreferences(currentState, {
        notes: buildNotes(
          currentUi.freeNotes,
          nextValues.selectedGoal ?? currentUi.selectedGoal,
          nextValues.allowMetaSplit ?? currentUi.allowMetaSplit,
          nextValues.roleByCharacterId ?? currentUi.roleByCharacterId,
          nextValues.chainByCharacterId ?? currentUi.chainByCharacterId
        ),
      });
    });
  }

  function handleToggleOwned(characterId: string) {
    setAppState((currentState) => {
      const nextState = toggleOwnedCharacter(currentState, characterId);
      const isOwned = nextState.roster.ownedCharacterIds.includes(characterId);
      const currentUi = parseUiState(nextState.preferences.notes);
      const nextRoles = { ...currentUi.roleByCharacterId };
      const nextChains = { ...currentUi.chainByCharacterId };
      const character = characters.find((item) => item.id === characterId);

      if (!isOwned) {
        delete nextRoles[characterId];
        delete nextChains[characterId];
      } else if (character) {
        nextRoles[characterId] = currentUi.roleByCharacterId[characterId] ?? character.role;
        nextChains[characterId] = currentUi.chainByCharacterId[characterId] ?? 0;
      }

      const nextWithNotes = updatePreferences(nextState, {
        notes: buildNotes(
          currentUi.freeNotes,
          currentUi.selectedGoal,
          currentUi.allowMetaSplit,
          nextRoles,
          nextChains
        ),
      });

      return !isOwned
        ? updateCharacterConfig(nextWithNotes, characterId, { signatureRank: 0 })
        : nextWithNotes;
    });
  }

  function handleRoleChange(characterId: string, role: CharacterRoleOption) {
    updateUiNotes({
      roleByCharacterId: {
        ...parsedUiState.roleByCharacterId,
        [characterId]: role,
      },
    });
  }

  function handleChainChange(characterId: string, chain: number) {
    updateUiNotes({
      chainByCharacterId: {
        ...parsedUiState.chainByCharacterId,
        [characterId]: chain,
      },
    });
  }

  function handleSignatureRankChange(characterId: string, signatureRank: number) {
    setAppState((currentState) =>
      updateCharacterConfig(currentState, characterId, {
        signatureRank,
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
            roleByCharacterId={parsedUiState.roleByCharacterId}
            chainByCharacterId={parsedUiState.chainByCharacterId}
            signatureRankByCharacterId={Object.fromEntries(
              Object.entries(appState.overrides).map(([characterId, config]) => [
                characterId,
                config.signatureRank,
              ])
            )}
            onToggleOwned={handleToggleOwned}
            onRoleChange={handleRoleChange}
            onChainChange={handleChainChange}
            onSignatureRankChange={handleSignatureRankChange}
          />

          <div className="strategy-stack">
            <StrategyPanel
              selectedGoal={parsedUiState.selectedGoal}
              allowMetaSplit={parsedUiState.allowMetaSplit}
              onGoalChange={(selectedGoal) => updateUiNotes({ selectedGoal })}
              onAllowMetaSplitChange={(allowMetaSplit) => updateUiNotes({ allowMetaSplit })}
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
                  <span>{parsedUiState.allowMetaSplit ? '允许拆强队' : '保留整队'}</span>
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
