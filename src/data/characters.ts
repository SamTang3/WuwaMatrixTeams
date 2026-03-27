import type { Character } from '../types/domain';

export const characters = [
  {
    id: 'camellya',
    name: '卡梅莉娅',
    title: '绯叶舞者',
    element: '湮灭',
    role: '主C',
  },
  {
    id: 'roccia',
    name: '洛可可',
    title: '碎浪调律',
    element: '气动',
    role: '辅助',
  },
  {
    id: 'shorekeeper',
    name: '守岸人',
    title: '潮汐回声',
    element: '衍射',
    role: '辅助',
  },
  {
    id: 'jinhsi',
    name: '今汐',
    title: '云海巡执',
    element: '冷凝',
    role: '主C',
  },
  {
    id: 'zhezhi',
    name: '折枝',
    title: '墨韵匠心',
    element: '导电',
    role: '副C',
  },
] as const satisfies readonly Character[];
