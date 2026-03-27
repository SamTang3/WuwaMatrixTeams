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
  notes: ['优先稳健配队', '尽量保留守岸人作为通用辅助。'],
} as const satisfies Preferences;
