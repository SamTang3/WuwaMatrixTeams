import type { MatrixSeason } from '../types/domain';

export const matrixSeason = {
  id: 'season-2026-03',
  name: '閻晠妯€濞ｅ崬顢?',
  seasonLabel: '瑜版挸澧犵挧娑橆劀',
  rounds: [
    {
      id: 'R1',
      name: '缁楊兛绔存潪?',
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
      name: '濞碱喚妫旂拠鏇犲仹',
      bossName: '濞寸柉娈岄幋妯活潾',
      roundId: 'R1',
      threatLevel: 'medium',
      recommendedTeamTemplateIds: ['red-bloom'],
      notes: '娴兼ê鍘涙径鍕倞閸撳秵甯撻幎銈囨禈閵?',
    },
    {
      id: 'r1-encounter-2',
      name: '闂嗙偓鑵愰崶鐐诧紣',
      bossName: '闂嗙偓鑵愬锛勫閼?',
      roundId: 'R1',
      threatLevel: 'low',
      recommendedTeamTemplateIds: ['ink-balance'],
      notes: '閹峰绱戠捄婵堫瀲閿涘本鏁為幇蹇曞仯閸氬秲鈧?',
    },
    {
      id: 'r1-encounter-3',
      name: '鐠с倖鐭欑憗鍌炴',
      bossName: '鐠с倖鐭欑€瑰牆宕?',
      roundId: 'R1',
      threatLevel: 'high',
      recommendedTeamTemplateIds: ['red-bloom', 'ink-balance'],
      notes: '閻栧棗褰傜粣妤€褰涢惌顓ㄧ礉娣囨繄鏆€婢堆勫珣閵?',
    },
    {
      id: 'r1-encounter-4',
      name: '閺堝牊鍜曞▓瀣',
      bossName: '閺堝牊鍜曞▓瀣娴?',
      roundId: 'R1',
      threatLevel: 'medium',
      recommendedTeamTemplateIds: ['ink-balance'],
      notes: '闊彃绱戦懠鍐ㄦ纯閻婀撮妴?',
    },
    {
      id: 'r1-encounter-5',
      name: '缂佸牆绠风憗鍌涚枂',
      bossName: '濞ｈ鲸鐤嗙紒鐔碱暙',
      roundId: 'R1',
      threatLevel: 'high',
      recommendedTeamTemplateIds: ['red-bloom'],
      notes: '閺堚偓閸氬簼绔村▔銏㈡殌閹垛偓閼宠姤鏁圭亸淇扁偓?',
    },
  ],
} as const satisfies MatrixSeason;
