import { describe, expect, it, vi } from 'vitest';
import {
  loadAppState,
  saveAppState,
  STORAGE_KEY,
} from './storage';
import { createInitialAppState } from '../state/appState';

describe('storage helpers', () => {
  it('uses a stable storage key', () => {
    expect(STORAGE_KEY).toBe('wuwa-teams-app-state');
  });

  it('loads the initial state when nothing is stored', () => {
    const storage = {
      getItem: vi.fn().mockReturnValue(null),
      setItem: vi.fn(),
    };

    expect(loadAppState(storage)).toEqual(createInitialAppState());
  });

  it('round-trips a persisted app state with explicit strategy and roster config fields', () => {
    const state = createInitialAppState({
      roster: {
        ownedCharacterIds: ['camellya'],
        builtCharacterIds: [],
        favoriteCharacterIds: ['camellya'],
      },
      preferences: {
        preferredCharacterIds: ['camellya'],
        preferredTeamTemplateIds: ['red-bloom'],
        avoidedBossIds: [],
        notes: ['keep camellya built'],
        goal: 'balanced',
        allowMetaSplit: true,
      },
      overrides: {
        camellya: {
          isTemplate: true,
          chain: 5,
          signatureRank: 2,
        },
      },
    });

    const storage = {
      getItem: vi.fn().mockReturnValue(null),
      setItem: vi.fn(),
    };

    saveAppState(storage, state);
    expect(storage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(state)
    );

    storage.getItem.mockReturnValue(JSON.stringify(state));
    expect(loadAppState(storage)).toEqual(state);
  });

  it('migrates a legacy saved payload into the new app state shape', () => {
    const storage = {
      getItem: vi.fn().mockReturnValue(
        JSON.stringify({
          roster: {
            ownedCharacterIds: ['camellya'],
            builtCharacterIds: ['camellya'],
            favoriteCharacterIds: ['camellya'],
          },
          preferences: {
            preferredCharacterIds: ['camellya'],
            preferredTeamTemplateIds: ['red-bloom'],
            avoidedBossIds: ['r1-encounter-4'],
            notes: ['keep camellya built'],
          },
          overrides: {
            camellya: {
              signatureRank: 2,
            },
          },
        })
      ),
      setItem: vi.fn(),
    };

    expect(loadAppState(storage)).toEqual(
      createInitialAppState({
        roster: {
          ownedCharacterIds: ['camellya'],
          builtCharacterIds: ['camellya'],
          favoriteCharacterIds: ['camellya'],
        },
        preferences: {
          preferredCharacterIds: ['camellya'],
          preferredTeamTemplateIds: ['red-bloom'],
          avoidedBossIds: ['r1-encounter-4'],
          notes: ['keep camellya built'],
          goal: 'balanced',
          allowMetaSplit: false,
        },
        overrides: {
          camellya: {
            isTemplate: false,
            chain: 0,
            signatureRank: 2,
          },
        },
      })
    );
  });

  it('falls back to the initial state for invalid stored data', () => {
    const storage = {
      getItem: vi.fn().mockReturnValue('{not-json'),
      setItem: vi.fn(),
    };

    expect(loadAppState(storage)).toEqual(createInitialAppState());
  });

  it('falls back to the initial state for structurally invalid stored data', () => {
    const storage = {
      getItem: vi.fn().mockReturnValue(
        JSON.stringify({
          roster: {
            ownedCharacterIds: ['camellya'],
            builtCharacterIds: 'not-an-array',
            favoriteCharacterIds: [],
          },
          preferences: {
            preferredCharacterIds: ['camellya'],
            preferredTeamTemplateIds: [],
            avoidedBossIds: [],
            notes: [],
            goal: 'power',
            allowMetaSplit: true,
          },
          overrides: {
            camellya: {
              isTemplate: 'yes',
              chain: 5,
              signatureRank: 'two',
            },
          },
        })
      ),
      setItem: vi.fn(),
    };

    expect(loadAppState(storage)).toEqual(createInitialAppState());
  });
});
