export type CharacterId = string;
export type TeamTemplateId = string;
export type BossEncounterId = string;
export type RoundId = 'R1';

export interface Character {
  id: CharacterId;
  name: string;
  title: string;
  element: '气动' | '导电' | '冷凝' | '热熔' | '衍射' | '湮灭';
  role: '主C' | '副C' | '辅助';
}

export interface RosterState {
  ownedCharacterIds: CharacterId[];
  builtCharacterIds: CharacterId[];
  favoriteCharacterIds: CharacterId[];
}

export interface Preferences {
  preferredCharacterIds: CharacterId[];
  preferredTeamTemplateIds: TeamTemplateId[];
  avoidedBossIds: BossEncounterId[];
  notes: string[];
}

export interface TeamTemplate {
  id: TeamTemplateId;
  name: string;
  description: string;
  characterIds: readonly [CharacterId, CharacterId, CharacterId];
}

export interface BossEncounter {
  id: BossEncounterId;
  name: string;
  bossName: string;
  roundId: RoundId;
  threatLevel: '低' | '中' | '高';
  recommendedTeamTemplateIds: TeamTemplateId[];
  notes: string;
}

export interface Round {
  id: RoundId;
  name: string;
  encounterIds: BossEncounterId[];
}

export interface MatrixSeason {
  id: string;
  name: string;
  seasonLabel: string;
  rounds: Round[];
  encounters: BossEncounter[];
}
