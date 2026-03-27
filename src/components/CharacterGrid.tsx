import type { Character } from '../types/domain';
import CharacterCard, { type CharacterRoleOption } from './CharacterCard';

interface CharacterGridProps {
  characters: readonly Character[];
  ownedCharacterIds: readonly string[];
  roleByCharacterId: Record<string, CharacterRoleOption>;
  chainByCharacterId: Record<string, number>;
  signatureRankByCharacterId: Record<string, number>;
  onToggleOwned: (characterId: string) => void;
  onRoleChange: (characterId: string, role: CharacterRoleOption) => void;
  onChainChange: (characterId: string, chain: number) => void;
  onSignatureRankChange: (characterId: string, rank: number) => void;
}

const dossierMeta: Record<string, { name: string; title: string; limited: boolean }> = {
  camellya: { name: '卡梅莉娅', title: '绯花执笔', limited: true },
  roccia: { name: '洛可可', title: '碎浪调律', limited: false },
  shorekeeper: { name: '守岸人', title: '潮汐回声', limited: true },
  jinhsi: { name: '今汐', title: '云海巫执', limited: true },
  zhezhi: { name: '折枝', title: '墨韵匠心', limited: true },
};

export function getCharacterDossier(character: Character) {
  return dossierMeta[character.id] ?? {
    name: character.name,
    title: character.title,
    limited: false,
  };
}

export default function CharacterGrid({
  characters,
  ownedCharacterIds,
  roleByCharacterId,
  chainByCharacterId,
  signatureRankByCharacterId,
  onToggleOwned,
  onRoleChange,
  onChainChange,
  onSignatureRankChange,
}: CharacterGridProps) {
  return (
    <section className="panel panel-grid" aria-labelledby="roster-title">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">ROSTER WALL</p>
          <h2 id="roster-title">共鸣者档案墙</h2>
        </div>
        <p className="panel-note">点击卡片即可纳入名册。已持有角色会展开调度配置。</p>
      </div>

      <div className="character-grid">
        {characters.map((character) => {
          const dossier = getCharacterDossier(character);
          const owned = ownedCharacterIds.includes(character.id);

          return (
            <CharacterCard
              key={character.id}
              character={character}
              displayName={dossier.name}
              displayTitle={dossier.title}
              owned={owned}
              limited={dossier.limited}
              selectedRole={roleByCharacterId[character.id] ?? character.role}
              selectedChain={chainByCharacterId[character.id] ?? 0}
              signatureRank={signatureRankByCharacterId[character.id] ?? 0}
              onToggleOwned={onToggleOwned}
              onRoleChange={onRoleChange}
              onChainChange={onChainChange}
              onSignatureRankChange={onSignatureRankChange}
            />
          );
        })}
      </div>
    </section>
  );
}
