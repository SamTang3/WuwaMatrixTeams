import type { Character } from '../types/domain';

export type CharacterRoleOption = 'main' | 'sub' | 'support';

interface CharacterCardProps {
  character: Character;
  displayName: string;
  displayTitle: string;
  owned: boolean;
  limited: boolean;
  selectedRole: CharacterRoleOption;
  selectedChain: number;
  signatureRank: number;
  onToggleOwned: (characterId: string) => void;
  onRoleChange: (characterId: string, role: CharacterRoleOption) => void;
  onChainChange: (characterId: string, chain: number) => void;
  onSignatureRankChange: (characterId: string, rank: number) => void;
}

const roleLabels: Record<CharacterRoleOption, string> = {
  main: '模板主轴',
  sub: '模板副轴',
  support: '模板协同',
};

const elementLabels: Record<Character['element'], string> = {
  anemo: '气动',
  electro: '导电',
  glacio: '冷凝',
  fusion: '热熔',
  spectro: '衍射',
  havoc: '湮灭',
};

const roleTagLabels: Record<Character['role'], string> = {
  main: '主C模板',
  sub: '副C模板',
  support: '辅助模板',
};

const emblemMap: Record<string, string> = {
  camellya: 'CM',
  roccia: 'RC',
  shorekeeper: 'SK',
  jinhsi: 'JS',
  zhezhi: 'ZZ',
};

export default function CharacterCard({
  character,
  displayName,
  displayTitle,
  owned,
  limited,
  selectedRole,
  selectedChain,
  signatureRank,
  onToggleOwned,
  onRoleChange,
  onChainChange,
  onSignatureRankChange,
}: CharacterCardProps) {
  return (
    <article className={`character-card ${owned ? 'is-owned' : ''}`}>
      <div className="character-topline">
        <span className="character-emblem" aria-hidden="true">
          {emblemMap[character.id] ?? displayName.slice(0, 2)}
        </span>
        <div className="character-heading">
          <p className="character-name">{displayName}</p>
          <p className="character-title">{displayTitle}</p>
        </div>
        <span className={`state-chip ${owned ? 'state-owned' : 'state-missing'}`}>
          {owned ? '已入档' : '未录入'}
        </span>
      </div>

      <div className="character-tags" aria-label={`${displayName} 标签`}>
        <span>{elementLabels[character.element]}</span>
        <span>{roleTagLabels[character.role]}</span>
        <span>{limited ? '限定档案' : '常驻档案'}</span>
      </div>

      <button
        type="button"
        className={`ownership-toggle ${owned ? 'is-active' : ''}`}
        aria-pressed={owned}
        aria-label={`${owned ? '撤出档案' : '纳入档案'} ${displayName}`}
        onClick={() => onToggleOwned(character.id)}
      >
        {owned ? '档案已锁定' : '纳入战备库'}
      </button>

      {owned ? (
        <div className="character-config" role="group" aria-label={`${displayName} 调度配置`}>
          <div className="config-block">
            <span className="config-label">模板定位</span>
            <div className="role-toggle-row">
              {(Object.entries(roleLabels) as [CharacterRoleOption, string][]).map(([role, label]) => (
                <button
                  key={role}
                  type="button"
                  className={`role-pill ${selectedRole === role ? 'is-selected' : ''}`}
                  aria-pressed={selectedRole === role}
                  aria-label={`${label} ${displayName}`}
                  onClick={() => onRoleChange(character.id, role)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="field-block">
            <span className="config-label">{displayName} 共鸣链</span>
            <select
              value={String(selectedChain)}
              onChange={(event) => onChainChange(character.id, Number(event.target.value))}
            >
              {Array.from({ length: 7 }, (_, index) => (
                <option key={index} value={index}>
                  {index} 链
                </option>
              ))}
            </select>
          </label>

          {limited ? (
            <label className="field-block">
              <span className="config-label">{displayName} 专武</span>
              <select
                value={String(signatureRank)}
                onChange={(event) => onSignatureRankChange(character.id, Number(event.target.value))}
              >
                <option value="0">0 无专武</option>
                <option value="1">1 阶</option>
                <option value="2">2 阶</option>
                <option value="3">3 阶</option>
                <option value="4">4 阶</option>
                <option value="5">5 阶</option>
              </select>
            </label>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
