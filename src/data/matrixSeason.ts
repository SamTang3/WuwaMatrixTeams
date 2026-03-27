import type { MatrixSeason } from '../types/domain';

export const matrixSeason = {
  id: 'season-2026-03',
  name: '矩阵深塔',
  seasonLabel: '当前赛季',
  rounds: [
    {
      id: 'R1',
      name: '第一轮',
      encounterIds: [
        'r1-encounter-1',
        'r1-encounter-2',
        'r1-encounter-3',
        'r1-encounter-4',
        'r1-encounter-5',
      ],
    },
  ],
  encounters: [
    {
      id: 'r1-encounter-1',
      name: '潮痕试炼',
      bossName: '海蚀战械',
      roundId: 'R1',
      threatLevel: 'medium',
      recommendedTeamTemplateIds: ['red-bloom'],
      notes: '优先处理前排护盾。',
    },
    {
      id: 'r1-encounter-2',
      name: '雾港回声',
      bossName: '雾港巡猎者',
      roundId: 'R1',
      threatLevel: 'low',
      recommendedTeamTemplateIds: ['ink-balance'],
      notes: '拉开距离，注意点名。',
    },
    {
      id: 'r1-encounter-3',
      name: '赤沙裂隙',
      bossName: '赤沙守卫',
      roundId: 'R1',
      threatLevel: 'high',
      recommendedTeamTemplateIds: ['red-bloom', 'ink-balance'],
      notes: '爆发窗口短，保留大招。',
    },
    {
      id: 'r1-encounter-4',
      name: '月湾残影',
      bossName: '月湾残影体',
      roundId: 'R1',
      threatLevel: 'medium',
      recommendedTeamTemplateIds: ['ink-balance'],
      notes: '躲开范围砸地。',
    },
    {
      id: 'r1-encounter-5',
      name: '终幕裂潮',
      bossName: '深潮统领',
      roundId: 'R1',
      threatLevel: 'high',
      recommendedTeamTemplateIds: ['red-bloom'],
      notes: '最后一波留技能收尾。',
    },
  ],
} as const satisfies MatrixSeason;
