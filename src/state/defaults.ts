import type { Preferences, RosterState } from '../types/domain';

export const starterRosterState = {
  ownedCharacterIds: ['camellya', 'roccia', 'shorekeeper', 'jinhsi', 'zhezhi'],
  builtCharacterIds: ['camellya', 'roccia', 'shorekeeper'],
  favoriteCharacterIds: ['camellya', 'shorekeeper'],
} as const satisfies RosterState;

export const starterPreferences = {
  preferredCharacterIds: ['camellya', 'shorekeeper'],
  preferredTeamTemplateIds: ['red-bloom'],
  avoidedBossIds: ['r1-encounter-4'],
  notes: ['priority sustain', 'keep Shorekeeper available'],
  goal: 'balanced',
  allowMetaSplit: false,
} as const satisfies Preferences;
