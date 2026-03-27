import type { Character } from '../types/domain';

export const characters = [
  {
    id: 'camellya',
    name: '卡梅莉娅',
    title: '绯叶舞者',
    element: 'havoc',
    role: 'main',
  },
  {
    id: 'roccia',
    name: '洛可可',
    title: '碎浪调律',
    element: 'anemo',
    role: 'support',
  },
  {
    id: 'shorekeeper',
    name: '守岸人',
    title: '潮汐回声',
    element: 'spectro',
    role: 'support',
  },
  {
    id: 'jinhsi',
    name: '今汐',
    title: '云海巡执',
    element: 'glacio',
    role: 'main',
  },
  {
    id: 'zhezhi',
    name: '折枝',
    title: '墨韵匠心',
    element: 'electro',
    role: 'sub',
  },
] as const satisfies readonly Character[];
