import type { Character } from '../types/domain';

export const characters = [
  {
    id: 'camellya',
    name: '閸椻剝顣懢澶娾枍',
    title: '缂侇垰褰鹃懜鐐垛偓?',
    element: 'havoc',
    role: 'main',
  },
  {
    id: 'roccia',
    name: '濞叉稑褰查崣?',
    title: '绾板孩姘拫鍐ㄧ伐',
    element: 'anemo',
    role: 'support',
  },
  {
    id: 'shorekeeper',
    name: '鐎瑰牆鍝烘禍?',
    title: '濞碱喗鐫堥崶鐐诧紣',
    element: 'spectro',
    role: 'support',
  },
  {
    id: 'jinhsi',
    name: '娴犲﹥鐫?',
    title: '娴滄垶鎹ｅ鈩冨⒔',
    element: 'glacio',
    role: 'main',
  },
  {
    id: 'zhezhi',
    name: '閹舵ɑ鐏?',
    title: '婢с劑鐓归崠鐘茬妇',
    element: 'electro',
    role: 'sub',
  },
] as const satisfies readonly Character[];
