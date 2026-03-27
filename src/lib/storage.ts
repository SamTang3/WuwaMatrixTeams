import { createInitialAppState, type AppState } from '../state/appState';

export const STORAGE_KEY = 'wuwa-teams-app-state';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) {
    return storage;
  }

  if (typeof window !== 'undefined') {
    return window.localStorage;
  }

  return null;
}

export function loadAppState(storage?: StorageLike): AppState {
  const resolvedStorage = resolveStorage(storage);

  if (!resolvedStorage) {
    return createInitialAppState();
  }

  try {
    const rawState = resolvedStorage.getItem(STORAGE_KEY);

    if (!rawState) {
      return createInitialAppState();
    }

    return createInitialAppState(JSON.parse(rawState) as Partial<AppState>);
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(
  storage: StorageLike | undefined,
  state: AppState
): void {
  const resolvedStorage = resolveStorage(storage);

  if (!resolvedStorage) {
    return;
  }

  try {
    resolvedStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}
