export type CharacterId = string;
export type TeamTemplateId = string;
export type BossEncounterId = string;
export type RoundId = 'R1';
export type StrategyGoal = 'breadth' | 'power' | 'balanced';

export interface Character {
  id: CharacterId;
  name: string;
  title: string;
  element: 'anemo' | 'electro' | 'glacio' | 'fusion' | 'spectro' | 'havoc';
  role: 'main' | 'sub' | 'support';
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
  goal: StrategyGoal;
  allowMetaSplit: boolean;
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
  threatLevel: 'low' | 'medium' | 'high';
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
