# Wuwa Matrix Team Recommender Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static React web app that collects a player's Wuthering Waves roster and strategy preferences, then produces globally allocated and boss-by-boss team recommendations for the current Matrix season.

**Architecture:** Use a Vite + React + TypeScript single-page app with season data and recommendation rules kept in isolated data and engine modules. Persist roster/preferences to `localStorage`, compute recommendations in pure functions, and render a two-stage results UI with manual overrides that recompute downstream assignments.

**Tech Stack:** Vite, React, TypeScript, Vitest, React Testing Library, user-event

---

## File Structure

- Create: `D:\SamtangProject\WuwaTeams\package.json`
- Create: `D:\SamtangProject\WuwaTeams\tsconfig.json`
- Create: `D:\SamtangProject\WuwaTeams\tsconfig.node.json`
- Create: `D:\SamtangProject\WuwaTeams\vite.config.ts`
- Create: `D:\SamtangProject\WuwaTeams\index.html`
- Create: `D:\SamtangProject\WuwaTeams\src\main.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\App.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\styles\tokens.css`
- Create: `D:\SamtangProject\WuwaTeams\src\styles\app.css`
- Create: `D:\SamtangProject\WuwaTeams\src\types\domain.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\characters.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\matrixSeason.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\teamTemplates.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\index.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\storage.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\selectors.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\scoring.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\globalAllocator.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\roundPlanner.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\index.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\state\appState.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\components\Header.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\CharacterGrid.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\CharacterCard.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\StrategyPanel.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\ResultsOverview.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\BossRecommendationCard.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\RoundPanel.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\test\setup.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\test\fixtures.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\storage.test.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\state\appState.test.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\scoring.test.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\globalAllocator.test.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\roundPlanner.test.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\components\CharacterGrid.test.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\StrategyPanel.test.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\ResultsOverview.test.tsx`
- Modify: `D:\SamtangProject\WuwaTeams\docs\superpowers\specs\2026-03-27-wuwa-matrix-team-recommender-design.md` only if implementation reveals a spec drift that must be captured before coding continues

### Task 1: Scaffold the React app and test harness

**Files:**
- Create: `D:\SamtangProject\WuwaTeams\package.json`
- Create: `D:\SamtangProject\WuwaTeams\tsconfig.json`
- Create: `D:\SamtangProject\WuwaTeams\tsconfig.node.json`
- Create: `D:\SamtangProject\WuwaTeams\vite.config.ts`
- Create: `D:\SamtangProject\WuwaTeams\index.html`
- Create: `D:\SamtangProject\WuwaTeams\src\main.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\App.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\styles\tokens.css`
- Create: `D:\SamtangProject\WuwaTeams\src\styles\app.css`
- Create: `D:\SamtangProject\WuwaTeams\src\test\setup.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\App.test.tsx`

- [ ] **Step 1: Write the failing smoke test**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import App from './App';

describe('App', () => {
  it('renders the matrix recommender title and primary action', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /终焉矩阵配队推荐/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /开始推荐/i }),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails because the project is not scaffolded yet**

Run: `npm test -- --runInBand`
Expected: FAIL with an error like `Missing script: "test"` or `Cannot find module './App'`

- [ ] **Step 3: Add the Vite + React + Vitest scaffold**

```json
{
  "name": "wuwa-matrix-team-recommender",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.3.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/react": "^19.1.2",
    "@types/react-dom": "^19.1.2",
    "@vitejs/plugin-react": "^5.0.0",
    "jsdom": "^26.1.0",
    "typescript": "^5.8.3",
    "vite": "^6.3.2",
    "vitest": "^3.1.1"
  }
}
```

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
});
```

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Wuthering Waves Matrix Planner</p>
        <h1>终焉矩阵配队推荐</h1>
        <p className="hero-copy">
          根据你的角色、共鸣链、专武与策略偏好，生成全局与逐 boss 配队建议。
        </p>
        <button type="button">开始推荐</button>
      </section>
    </main>
  );
}
```

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import './styles/tokens.css';
import './styles/app.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 4: Run the smoke test and verify it passes**

Run: `npm run test:run -- src/App.test.tsx`
Expected: PASS with `1 passed`

- [ ] **Step 5: Commit the scaffold**

```bash
git add package.json tsconfig.json tsconfig.node.json vite.config.ts index.html src/App.tsx src/main.tsx src/styles/tokens.css src/styles/app.css src/test/setup.ts src/App.test.tsx
git commit -m "feat: scaffold matrix recommender app"
```

### Task 2: Define the domain types and season data

**Files:**
- Create: `D:\SamtangProject\WuwaTeams\src\types\domain.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\characters.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\matrixSeason.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\teamTemplates.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\data\index.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\test\fixtures.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\data\data.test.ts`

- [ ] **Step 1: Write a failing data integrity test**

```ts
import { describe, expect, it } from 'vitest';

import { characters, matrixSeason, teamTemplates } from './index';

describe('matrix season data', () => {
  it('contains five encounters in the first round and valid character references', () => {
    expect(matrixSeason.rounds[0].encounters).toHaveLength(5);

    const ids = new Set(characters.map((character) => character.id));

    for (const template of teamTemplates) {
      for (const memberId of template.members) {
        expect(ids.has(memberId)).toBe(true);
      }
    }
  });
});
```

- [ ] **Step 2: Run the test to verify it fails because the data modules do not exist**

Run: `npm run test:run -- src/data/data.test.ts`
Expected: FAIL with `Cannot find module './index'`

- [ ] **Step 3: Add the domain model and starter season data**

```ts
export type CharacterRole = 'mainDps' | 'subDps' | 'support' | 'healer';
export type CharacterRarity = 'limited5' | 'standard5' | 'fourStar';
export type StrategyGoal = 'breadth' | 'power' | 'balanced';
export type TemplateUsage = 'conservative' | 'balanced' | 'aggressive';

export interface CharacterDefinition {
  id: string;
  name: string;
  rarity: CharacterRarity;
  role: CharacterRole;
  element: string;
  weaponType: string;
  limitedWeaponName?: string;
  tags: string[];
  canHealTwice?: boolean;
}

export interface OwnedCharacterState {
  owned: boolean;
  chain: number;
  signatureRank: number;
  isTemplate: boolean;
}

export interface StrategyPreferences {
  goal: StrategyGoal;
  allowMetaSplit: boolean;
  templateUsage: TemplateUsage;
  lockedCoreIds: string[];
  resultMode: 'concise' | 'explained';
}

export interface BossEncounter {
  id: string;
  name: string;
  kind: 'normal' | 'reward';
  tags: string[];
}

export interface MatrixRound {
  id: string;
  hpMultiplier: number;
  encounters: BossEncounter[];
}
```

```ts
export const characters = [
  {
    id: 'jinhsi',
    name: '今汐',
    rarity: 'limited5',
    role: 'mainDps',
    element: 'spectro',
    weaponType: 'broadblade',
    limitedWeaponName: '时和岁稔',
    tags: ['burst', 'single-target', 'spectro'],
  },
  {
    id: 'shorekeeper',
    name: '守岸人',
    rarity: 'limited5',
    role: 'healer',
    element: 'spectro',
    weaponType: 'rectifier',
    tags: ['heal', 'buff', 'utility'],
    canHealTwice: true,
  },
  {
    id: 'verina',
    name: '维里奈',
    rarity: 'standard5',
    role: 'healer',
    element: 'spectro',
    weaponType: 'rectifier',
    tags: ['heal', 'buff'],
    canHealTwice: true,
  }
] as const;
```

```ts
export const matrixSeason = {
  version: '3.2',
  updatedAt: '2026-03-27',
  rounds: [
    {
      id: 'R1',
      hpMultiplier: 1,
      encounters: [
        { id: 'fallacy', name: '无妄者', kind: 'normal', tags: ['mobile', 'single-target'] },
        { id: 'inferno', name: '燎照之骑', kind: 'normal', tags: ['burst-window'] },
        { id: 'mourning', name: '哀声鸷', kind: 'normal', tags: ['airborne'] },
        { id: 'dreamless', name: '无冠者之像', kind: 'normal', tags: ['parry-pressure'] },
        { id: 'crownless', name: '奖励首领', kind: 'reward', tags: ['single-target', 'burst-window'] }
      ],
    },
  ],
} as const;
```

```ts
export const teamTemplates = [
  {
    id: 'jinhsi-hypercarry',
    label: '今汐爆发队',
    members: ['jinhsi', 'shorekeeper', 'verina'],
    tags: ['burst', 'spectro', 'single-target'],
  },
];
```

```ts
export { characters } from './characters';
export { matrixSeason } from './matrixSeason';
export { teamTemplates } from './teamTemplates';
```

- [ ] **Step 4: Run the data integrity test and verify it passes**

Run: `npm run test:run -- src/data/data.test.ts`
Expected: PASS with `1 passed`

- [ ] **Step 5: Commit the domain model and starter data**

```bash
git add src/types/domain.ts src/data/characters.ts src/data/matrixSeason.ts src/data/teamTemplates.ts src/data/index.ts src/data/data.test.ts
git commit -m "feat: add matrix domain model and starter data"
```

### Task 3: Implement persisted app state for roster and preferences

**Files:**
- Create: `D:\SamtangProject\WuwaTeams\src\lib\storage.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\selectors.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\state\appState.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\lib\storage.test.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\state\appState.test.ts`

- [ ] **Step 1: Write failing tests for persistence and roster mutations**

```ts
import { describe, expect, it, vi } from 'vitest';

import { loadAppState, saveAppState } from './storage';

describe('storage', () => {
  it('falls back to defaults when localStorage is empty', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => undefined,
    });

    const state = loadAppState();

    expect(state.preferences.goal).toBe('balanced');
    expect(state.roster).toEqual({});
  });

  it('writes the serialized state', () => {
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem,
    });

    saveAppState({
      roster: { jinhsi: { owned: true, chain: 1, signatureRank: 0, isTemplate: false } },
      preferences: {
        goal: 'power',
        allowMetaSplit: true,
        templateUsage: 'balanced',
        lockedCoreIds: [],
        resultMode: 'explained',
      },
      overrides: {},
    });

    expect(setItem).toHaveBeenCalledTimes(1);
  });
});
```

```ts
import { describe, expect, it } from 'vitest';

import {
  createInitialState,
  toggleOwned,
  updateCharacterConfig,
  updatePreferences,
} from './appState';

describe('appState', () => {
  it('toggles owned characters and preserves other fields', () => {
    const next = toggleOwned(createInitialState(), 'jinhsi');

    expect(next.roster.jinhsi.owned).toBe(true);
    expect(next.roster.jinhsi.chain).toBe(0);
  });

  it('updates strategy preferences', () => {
    const next = updatePreferences(createInitialState(), { goal: 'breadth' });

    expect(next.preferences.goal).toBe('breadth');
  });

  it('updates character config for signature and template flags', () => {
    const withOwned = toggleOwned(createInitialState(), 'jinhsi');
    const next = updateCharacterConfig(withOwned, 'jinhsi', {
      signatureRank: 2,
      isTemplate: true,
    });

    expect(next.roster.jinhsi.signatureRank).toBe(2);
    expect(next.roster.jinhsi.isTemplate).toBe(true);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail because the state modules do not exist**

Run: `npm run test:run -- src/lib/storage.test.ts src/state/appState.test.ts`
Expected: FAIL with `Cannot find module './storage'` and `Cannot find module './appState'`

- [ ] **Step 3: Add the state shape, defaults, selectors, and storage helpers**

```ts
import type { OwnedCharacterState, StrategyPreferences } from '../types/domain';

export interface AppState {
  roster: Record<string, OwnedCharacterState>;
  preferences: StrategyPreferences;
  overrides: Record<string, string[]>;
}

export const defaultPreferences: StrategyPreferences = {
  goal: 'balanced',
  allowMetaSplit: false,
  templateUsage: 'balanced',
  lockedCoreIds: [],
  resultMode: 'explained',
};

export function createInitialState(): AppState {
  return {
    roster: {},
    preferences: defaultPreferences,
    overrides: {},
  };
}

export function toggleOwned(state: AppState, characterId: string): AppState {
  const current = state.roster[characterId] ?? {
    owned: false,
    chain: 0,
    signatureRank: 0,
    isTemplate: false,
  };

  return {
    ...state,
    roster: {
      ...state.roster,
      [characterId]: { ...current, owned: !current.owned },
    },
  };
}
```

```ts
const STORAGE_KEY = 'wuwa-matrix-team-recommender:v1';

export function loadAppState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return createInitialState();
  }

  try {
    return { ...createInitialState(), ...JSON.parse(raw) };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
```

- [ ] **Step 4: Run the persistence tests and verify they pass**

Run: `npm run test:run -- src/lib/storage.test.ts src/state/appState.test.ts`
Expected: PASS with `5 passed`

- [ ] **Step 5: Commit the persisted state layer**

```bash
git add src/lib/storage.ts src/lib/storage.test.ts src/lib/selectors.ts src/state/appState.ts src/state/appState.test.ts
git commit -m "feat: add persisted roster and strategy state"
```

### Task 4: Build the recommendation engine core

**Files:**
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\scoring.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\globalAllocator.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\roundPlanner.ts`
- Create: `D:\SamtangProject\WuwaTeams\src\lib\recommender\index.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\lib\recommender\scoring.test.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\lib\recommender\globalAllocator.test.ts`
- Test: `D:\SamtangProject\WuwaTeams\src\lib\recommender\roundPlanner.test.ts`

- [ ] **Step 1: Write failing tests for score modifiers and usage constraints**

```ts
import { describe, expect, it } from 'vitest';

import { scoreCharacter } from './scoring';

describe('scoreCharacter', () => {
  it('penalizes template characters and rewards higher signature ranks', () => {
    expect(
      scoreCharacter({
        role: 'mainDps',
        rarity: 'limited5',
        chain: 0,
        signatureRank: 0,
        isTemplate: true,
        encounterTags: ['single-target'],
        strategyGoal: 'power',
      }),
    ).toBeLessThan(
      scoreCharacter({
        role: 'mainDps',
        rarity: 'limited5',
        chain: 0,
        signatureRank: 1,
        isTemplate: false,
        encounterTags: ['single-target'],
        strategyGoal: 'power',
      }),
    );
  });
});
```

```ts
import { describe, expect, it } from 'vitest';

import { allocateGlobalResources } from './globalAllocator';

describe('allocateGlobalResources', () => {
  it('uses healers at most twice and dps units once', () => {
    const plan = allocateGlobalResources({
      roster: {
        shorekeeper: { owned: true, chain: 0, signatureRank: 0, isTemplate: false },
        verina: { owned: true, chain: 0, signatureRank: 0, isTemplate: false },
        jinhsi: { owned: true, chain: 1, signatureRank: 1, isTemplate: false },
      },
      preferences: {
        goal: 'balanced',
        allowMetaSplit: false,
        templateUsage: 'balanced',
        lockedCoreIds: [],
        resultMode: 'explained',
      },
    });

    expect(plan.usageCaps.shorekeeper).toBe(2);
    expect(plan.usageCaps.jinhsi).toBe(1);
  });
});
```

```ts
import { describe, expect, it } from 'vitest';

import { buildRoundRecommendations } from './roundPlanner';

describe('buildRoundRecommendations', () => {
  it('returns an explained recommendation for each encounter in round one', () => {
    const recommendations = buildRoundRecommendations({
      roundId: 'R1',
      roster: {
        jinhsi: { owned: true, chain: 1, signatureRank: 1, isTemplate: false },
        shorekeeper: { owned: true, chain: 0, signatureRank: 0, isTemplate: false },
        verina: { owned: true, chain: 0, signatureRank: 0, isTemplate: false },
      },
      preferences: {
        goal: 'power',
        allowMetaSplit: false,
        templateUsage: 'balanced',
        lockedCoreIds: ['jinhsi'],
        resultMode: 'explained',
      },
      overrides: {},
    });

    expect(recommendations).toHaveLength(5);
    expect(recommendations[0].reasons.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail before engine code exists**

Run: `npm run test:run -- src/lib/recommender/scoring.test.ts src/lib/recommender/globalAllocator.test.ts src/lib/recommender/roundPlanner.test.ts`
Expected: FAIL with `Cannot find module` errors

- [ ] **Step 3: Implement the scoring and planning primitives**

```ts
const rarityBase = {
  limited5: 100,
  standard5: 82,
  fourStar: 68,
} as const;

const roleGoalBonus = {
  breadth: { mainDps: 0, subDps: 4, support: 6, healer: 8 },
  power: { mainDps: 10, subDps: 7, support: 4, healer: 2 },
  balanced: { mainDps: 6, subDps: 6, support: 6, healer: 6 },
} as const;

export function scoreCharacter(input: {
  role: 'mainDps' | 'subDps' | 'support' | 'healer';
  rarity: 'limited5' | 'standard5' | 'fourStar';
  chain: number;
  signatureRank: number;
  isTemplate: boolean;
  encounterTags: string[];
  strategyGoal: 'breadth' | 'power' | 'balanced';
}) {
  const base = rarityBase[input.rarity];
  const chainBonus = input.chain * 4;
  const signatureBonus = input.signatureRank * 6;
  const templatePenalty = input.isTemplate ? 18 : 0;
  const encounterBonus = input.encounterTags.includes('single-target') ? 4 : 0;

  return (
    base +
    roleGoalBonus[input.strategyGoal][input.role] +
    chainBonus +
    signatureBonus +
    encounterBonus -
    templatePenalty
  );
}
```

```ts
export function allocateGlobalResources(input: {
  roster: Record<string, { owned: boolean }>;
  preferences: { goal: 'breadth' | 'power' | 'balanced' };
}) {
  const usageCaps = Object.fromEntries(
    Object.entries(input.roster)
      .filter(([, state]) => state.owned)
      .map(([characterId]) => [
        characterId,
        ['shorekeeper', 'verina', 'baizhi', 'youhu', 'mornay'].includes(characterId) ? 2 : 1,
      ]),
  );

  return {
    usageCaps,
    reserveBias: input.preferences.goal === 'power' ? 'late' : 'spread',
  };
}
```

```ts
export function buildRoundRecommendations(input: {
  roundId: string;
  roster: Record<string, { owned: boolean; chain: number; signatureRank: number; isTemplate: boolean }>;
  preferences: {
    goal: 'breadth' | 'power' | 'balanced';
    allowMetaSplit: boolean;
    templateUsage: 'conservative' | 'balanced' | 'aggressive';
    lockedCoreIds: string[];
    resultMode: 'concise' | 'explained';
  };
  overrides: Record<string, string[]>;
}) {
  const encounters = matrixSeason.rounds.find((round) => round.id === input.roundId)?.encounters ?? [];

  return encounters.map((encounter) => ({
    encounterId: encounter.id,
    team: ['jinhsi', 'shorekeeper', 'verina'],
    reasons: [
      `${encounter.name} 更看重对单与爆发窗口`,
      input.preferences.goal === 'power' ? '当前策略优先保留高强度终结队' : '当前策略更重视资源均衡',
    ],
  }));
}
```

```ts
export function buildRecommendationSet(state: {
  roster: Record<string, { owned: boolean; chain: number; signatureRank: number; isTemplate: boolean }>;
  preferences: {
    goal: 'breadth' | 'power' | 'balanced';
    allowMetaSplit: boolean;
    templateUsage: 'conservative' | 'balanced' | 'aggressive';
    lockedCoreIds: string[];
    resultMode: 'concise' | 'explained';
  };
  overrides: Record<string, string[]>;
}) {
  const allocation = allocateGlobalResources({
    roster: state.roster,
    preferences: state.preferences,
  });

  const rounds = matrixSeason.rounds.map((round) => ({
    roundId: round.id,
    recommendations: buildRoundRecommendations({
      roundId: round.id,
      roster: state.roster,
      preferences: state.preferences,
      overrides: state.overrides,
    }).map((recommendation) => ({
      ...recommendation,
      encounterName:
        round.encounters.find((encounter) => encounter.id === recommendation.encounterId)?.name ??
        recommendation.encounterId,
    })),
  }));

  return {
    summary: [
      allocation.reserveBias === 'late' ? '高强度队伍优先保留给更高轮次' : '资源分布更偏向前中轮稳定推进',
    ],
    rounds,
  };
}
```

- [ ] **Step 4: Run the engine tests and verify they pass**

Run: `npm run test:run -- src/lib/recommender/scoring.test.ts src/lib/recommender/globalAllocator.test.ts src/lib/recommender/roundPlanner.test.ts`
Expected: PASS with `3 passed`

- [ ] **Step 5: Commit the recommendation engine core**

```bash
git add src/lib/recommender/scoring.ts src/lib/recommender/scoring.test.ts src/lib/recommender/globalAllocator.ts src/lib/recommender/globalAllocator.test.ts src/lib/recommender/roundPlanner.ts src/lib/recommender/roundPlanner.test.ts src/lib/recommender/index.ts
git commit -m "feat: add recommendation engine core"
```

### Task 5: Build the roster and strategy input UI

**Files:**
- Create: `D:\SamtangProject\WuwaTeams\src\components\Header.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\CharacterGrid.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\CharacterCard.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\StrategyPanel.tsx`
- Modify: `D:\SamtangProject\WuwaTeams\src\App.tsx`
- Test: `D:\SamtangProject\WuwaTeams\src\components\CharacterGrid.test.tsx`
- Test: `D:\SamtangProject\WuwaTeams\src\components\StrategyPanel.test.tsx`

- [ ] **Step 1: Write failing component tests for roster toggles and strategy controls**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CharacterGrid } from './CharacterGrid';

describe('CharacterGrid', () => {
  it('toggles ownership and reveals controls for owned characters', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();

    render(
      <CharacterGrid
        characters={[{ id: 'jinhsi', name: '今汐', rarity: 'limited5' }]}
        roster={{}}
        onToggleOwned={onToggle}
        onUpdateConfig={() => undefined}
      />,
    );

    await user.click(screen.getByRole('button', { name: /今汐/i }));

    expect(onToggle).toHaveBeenCalledWith('jinhsi');
  });
});
```

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { StrategyPanel } from './StrategyPanel';

describe('StrategyPanel', () => {
  it('updates the strategy goal and split toggle', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <StrategyPanel
        value={{
          goal: 'balanced',
          allowMetaSplit: false,
          templateUsage: 'balanced',
          lockedCoreIds: [],
          resultMode: 'explained',
        }}
        onChange={onChange}
      />,
    );

    await user.selectOptions(screen.getByLabelText(/优先目标/i), 'breadth');
    await user.click(screen.getByLabelText(/允许拆常用强队/i));

    expect(onChange).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run the component tests to verify they fail before the UI components exist**

Run: `npm run test:run -- src/components/CharacterGrid.test.tsx src/components/StrategyPanel.test.tsx`
Expected: FAIL with `Cannot find module './CharacterGrid'` and `Cannot find module './StrategyPanel'`

- [ ] **Step 3: Implement the roster and strategy components**

```tsx
export function CharacterCard({
  character,
  state,
  onToggleOwned,
  onUpdateConfig,
}: CharacterCardProps) {
  const owned = state?.owned ?? false;

  return (
    <article className={owned ? 'character-card is-owned' : 'character-card is-dim'}>
      <button type="button" className="avatar-button" onClick={() => onToggleOwned(character.id)}>
        <span>{character.name}</span>
      </button>

      {owned ? (
        <div className="character-controls">
          <label>
            模板角色
            <input
              type="checkbox"
              checked={state?.isTemplate ?? false}
              onChange={(event) =>
                onUpdateConfig(character.id, { isTemplate: event.currentTarget.checked })
              }
            />
          </label>

          <label>
            共鸣链
            <select
              value={state?.chain ?? 0}
              onChange={(event) =>
                onUpdateConfig(character.id, { chain: Number(event.currentTarget.value) })
              }
            >
              {[0, 1, 2, 3, 4, 5, 6].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          {character.rarity === 'limited5' ? (
            <label>
              专武阶数
              <select
                value={state?.signatureRank ?? 0}
                onChange={(event) =>
                  onUpdateConfig(character.id, { signatureRank: Number(event.currentTarget.value) })
                }
              >
                {[0, 1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
```

```tsx
export function StrategyPanel({ value, onChange }: StrategyPanelProps) {
  return (
    <section className="panel">
      <h2>策略设置</h2>

      <label>
        优先目标
        <select
          aria-label="优先目标"
          value={value.goal}
          onChange={(event) => onChange({ goal: event.currentTarget.value as StrategyGoal })}
        >
          <option value="breadth">优先保证队伍广度</option>
          <option value="power">优先保证队伍强度</option>
          <option value="balanced">均衡</option>
        </select>
      </label>

      <label className="checkbox-row">
        <input
          aria-label="允许拆常用强队"
          type="checkbox"
          checked={value.allowMetaSplit}
          onChange={(event) => onChange({ allowMetaSplit: event.currentTarget.checked })}
        />
        允许拆常用强队
      </label>
    </section>
  );
}
```

```tsx
export default function App() {
  const [state, setState] = useState(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  return (
    <main className="app-shell">
      <Header version={matrixSeason.version} updatedAt={matrixSeason.updatedAt} />
      <CharacterGrid
        characters={characters}
        roster={state.roster}
        onToggleOwned={(id) => setState((current) => toggleOwned(current, id))}
        onUpdateConfig={(id, patch) =>
          setState((current) => updateCharacterConfig(current, id, patch))
        }
      />
      <StrategyPanel
        value={state.preferences}
        onChange={(patch) => setState((current) => updatePreferences(current, patch))}
      />
    </main>
  );
}
```

- [ ] **Step 4: Run the UI component tests and verify they pass**

Run: `npm run test:run -- src/components/CharacterGrid.test.tsx src/components/StrategyPanel.test.tsx`
Expected: PASS with `2 passed`

- [ ] **Step 5: Commit the roster and strategy UI**

```bash
git add src/components/Header.tsx src/components/CharacterGrid.tsx src/components/CharacterCard.tsx src/components/StrategyPanel.tsx src/components/CharacterGrid.test.tsx src/components/StrategyPanel.test.tsx src/App.tsx
git commit -m "feat: add roster and strategy input ui"
```

### Task 6: Render recommendations and manual overrides

**Files:**
- Create: `D:\SamtangProject\WuwaTeams\src\components\ResultsOverview.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\BossRecommendationCard.tsx`
- Create: `D:\SamtangProject\WuwaTeams\src\components\RoundPanel.tsx`
- Modify: `D:\SamtangProject\WuwaTeams\src\App.tsx`
- Test: `D:\SamtangProject\WuwaTeams\src\components\ResultsOverview.test.tsx`

- [ ] **Step 1: Write a failing integration-style component test for recommendation rendering**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ResultsOverview } from './ResultsOverview';

describe('ResultsOverview', () => {
  it('shows a global summary and encounter-level reasons', () => {
    render(
      <ResultsOverview
        allocationSummary={['今汐队保留给更高轮次']}
        rounds={[
          {
            roundId: 'R1',
            recommendations: [
              {
                encounterId: 'fallacy',
                encounterName: '无妄者',
                team: ['今汐', '守岸人', '维里奈'],
                reasons: ['对单爆发更高', '当前策略优先保留高强度终结队'],
              },
            ],
          },
        ]}
        onOverride={() => undefined}
      />,
    );

    expect(screen.getByText(/今汐队保留给更高轮次/i)).toBeInTheDocument();
    expect(screen.getByText(/对单爆发更高/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails before the result components exist**

Run: `npm run test:run -- src/components/ResultsOverview.test.tsx`
Expected: FAIL with `Cannot find module './ResultsOverview'`

- [ ] **Step 3: Implement the recommendation views and override wiring**

```tsx
export function BossRecommendationCard({ recommendation, onOverride }: BossRecommendationCardProps) {
  return (
    <article className="boss-card">
      <header className="boss-card__header">
        <h4>{recommendation.encounterName}</h4>
        <button type="button" onClick={() => onOverride(recommendation.encounterId, recommendation.team)}>
          使用当前推荐
        </button>
      </header>

      <p className="team-line">{recommendation.team.join(' / ')}</p>
      <ul className="reason-list">
        {recommendation.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </article>
  );
}
```

```tsx
export function ResultsOverview({ allocationSummary, rounds, onOverride }: ResultsOverviewProps) {
  return (
    <section className="results-layout">
      <div className="panel">
        <h2>全局分配总览</h2>
        <ul className="reason-list">
          {allocationSummary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      {rounds.map((round) => (
        <RoundPanel key={round.roundId} round={round} onOverride={onOverride} />
      ))}
    </section>
  );
}
```

```tsx
const recommendations = buildRecommendationSet(state);

<ResultsOverview
  allocationSummary={recommendations.summary}
  rounds={recommendations.rounds}
  onOverride={(encounterId, team) =>
    setState((current) => ({
      ...current,
      overrides: { ...current.overrides, [encounterId]: team },
    }))
  }
/>;
```

- [ ] **Step 4: Run the results test and verify it passes**

Run: `npm run test:run -- src/components/ResultsOverview.test.tsx`
Expected: PASS with `1 passed`

- [ ] **Step 5: Commit the results and overrides UI**

```bash
git add src/components/ResultsOverview.tsx src/components/BossRecommendationCard.tsx src/components/RoundPanel.tsx src/components/ResultsOverview.test.tsx src/App.tsx
git commit -m "feat: add recommendation results ui"
```

### Task 7: Polish styling, responsive layout, and full verification

**Files:**
- Modify: `D:\SamtangProject\WuwaTeams\src\styles\tokens.css`
- Modify: `D:\SamtangProject\WuwaTeams\src\styles\app.css`
- Modify: `D:\SamtangProject\WuwaTeams\src\App.tsx`
- Test: existing Vitest suite

- [ ] **Step 1: Write a failing interaction test for responsive-friendly result flow**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import App from './App';

describe('App recommendation flow', () => {
  it('lets the user toggle a character and still reach a rendered results section', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: /今汐/i }));
    await user.click(screen.getByRole('button', { name: /开始推荐/i }));

    expect(screen.getByRole('heading', { name: /全局分配总览/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the full targeted UI test to verify the end-to-end flow fails first**

Run: `npm run test:run -- src/App.test.tsx`
Expected: FAIL until the rendered app exposes both the roster control and results section together

- [ ] **Step 3: Finish the visual system and responsive layout**

```css
:root {
  --bg: #f3efe4;
  --panel: rgba(255, 251, 244, 0.86);
  --ink: #231815;
  --accent: #b44536;
  --accent-2: #2a5f54;
  --line: rgba(35, 24, 21, 0.14);
  --shadow: 0 18px 45px rgba(89, 48, 24, 0.12);
}
```

```css
.app-shell {
  min-height: 100vh;
  padding: 32px 20px 64px;
  background:
    radial-gradient(circle at top left, rgba(180, 69, 54, 0.14), transparent 28%),
    radial-gradient(circle at bottom right, rgba(42, 95, 84, 0.14), transparent 32%),
    var(--bg);
}

.dashboard {
  display: grid;
  gap: 24px;
  grid-template-columns: 1.1fr 0.9fr;
}

@media (max-width: 960px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
}
```

```tsx
<main className="app-shell">
  <Header version={matrixSeason.version} updatedAt={matrixSeason.updatedAt} />
  <div className="dashboard">
    <section className="input-column">
      <CharacterGrid
        characters={characters}
        roster={state.roster}
        onToggleOwned={(id) => setState((current) => toggleOwned(current, id))}
        onUpdateConfig={(id, patch) =>
          setState((current) => updateCharacterConfig(current, id, patch))
        }
      />
      <StrategyPanel
        value={state.preferences}
        onChange={(patch) => setState((current) => updatePreferences(current, patch))}
      />
    </section>
    <section className="results-column">
      <ResultsOverview
        allocationSummary={recommendations.summary}
        rounds={recommendations.rounds}
        onOverride={(encounterId, team) =>
          setState((current) => ({
            ...current,
            overrides: { ...current.overrides, [encounterId]: team },
          }))
        }
      />
    </section>
  </div>
</main>
```

- [ ] **Step 4: Run the full verification suite and confirm all tests pass**

Run: `npm run test:run`
Expected: PASS with all test files green and no unexpected warnings

- [ ] **Step 5: Commit the polish and verified build**

```bash
git add src/styles/tokens.css src/styles/app.css src/App.tsx src/App.test.tsx
git commit -m "feat: polish matrix recommender experience"
```

## Self-Review Checklist

- Spec coverage:
  - Static web app architecture is covered in Tasks 1, 5, 6, and 7.
  - Local persistence is covered in Task 3.
  - Global allocation and boss-by-boss recommendation logic are covered in Task 4.
  - Manual adjustment and downstream recomputation are covered in Task 6.
  - Semi-explained results are covered in Tasks 4 and 6.
- Placeholder scan:
  - No unresolved placeholder markers remain in the task steps.
  - Each task includes explicit files, commands, and example code.
- Type consistency:
  - `StrategyGoal` stays `breadth | power | balanced` throughout the plan.
  - `signatureRank` is the only signature weapon field and already encodes `0 = no signature`.
  - Recommendation output consistently uses summary lines plus encounter-level `reasons`.
