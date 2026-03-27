import type { TeamTemplate } from '../types/domain';

export const teamTemplates = [
  {
    id: 'red-bloom',
    name: '赤花绽阵',
    description: '卡梅莉娅主打输出，洛可可负责聚怪，守岸人稳住全队。',
    characterIds: ['camellya', 'roccia', 'shorekeeper'],
  },
  {
    id: 'ink-balance',
    name: '墨潮平衡',
    description: '今汐与折枝轮转输出，守岸人补足生存与容错。',
    characterIds: ['jinhsi', 'zhezhi', 'shorekeeper'],
  },
] as const satisfies readonly TeamTemplate[];
