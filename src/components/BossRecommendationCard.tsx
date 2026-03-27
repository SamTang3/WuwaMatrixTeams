import type { RoundRecommendation } from '../lib/recommender/roundPlanner';
import type {
  BossEncounter,
  Character,
  CharacterId,
  TeamTemplate,
} from '../types/domain';

interface BossRecommendationCardProps {
  encounter: BossEncounter;
  recommendation: RoundRecommendation;
  template: TeamTemplate | undefined;
  teamCharacters: Character[];
  currentAnchor: Character | undefined;
  alternateTemplates: TeamTemplate[];
  isManuallyOverridden: boolean;
  onOverride: (templateId: string) => void;
}

function getThreatLabel(threatLevel: BossEncounter['threatLevel']) {
  if (threatLevel === 'high') {
    return '高压目标';
  }

  if (threatLevel === 'medium') {
    return '中压目标';
  }

  return '常规目标';
}

function formatReason(reason: string): string[] {
  return reason
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);
}

function getAnchorName(
  currentAnchor: Character | undefined,
  fallbackCharacterIds: readonly CharacterId[],
  teamCharacters: Character[]
) {
  if (currentAnchor) {
    return currentAnchor.name;
  }

  const fallbackId = fallbackCharacterIds[0];
  return (
    teamCharacters.find((character) => character.id === fallbackId)?.name ?? '待指派'
  );
}

export default function BossRecommendationCard({
  encounter,
  recommendation,
  template,
  teamCharacters,
  currentAnchor,
  alternateTemplates,
  isManuallyOverridden,
  onOverride,
}: BossRecommendationCardProps) {
  const reasonItems = isManuallyOverridden
    ? [
        '手动改派已生效',
        `改用模板：${template?.name ?? '暂无可用模板'}`,
        ...(template ? [template.description] : []),
      ]
    : formatReason(recommendation.reason);
  const anchorName = template
    ? getAnchorName(currentAnchor, template.characterIds, teamCharacters)
    : '待指派';

  return (
    <article className={`boss-card ${isManuallyOverridden ? 'is-overridden' : ''}`}>
      <div className="boss-card-header">
        <div>
          <p className="boss-card-kicker">{encounter.name}</p>
          <h4>{encounter.bossName}</h4>
        </div>
        <span className={`threat-chip threat-${encounter.threatLevel}`}>
          {getThreatLabel(encounter.threatLevel)}
        </span>
      </div>

      <div className="boss-card-grid">
        <section className="boss-card-block">
          <p className="boss-card-label">当前调派</p>
          <strong>{template?.name ?? '暂无可用模板'}</strong>
          <p className="boss-card-copy">
            锚点共鸣者：{anchorName}
            {isManuallyOverridden ? ' · 已手动改派' : ''}
          </p>
          <div className="team-strip" aria-label={`${encounter.name} 队伍成员`}>
            {teamCharacters.length > 0 ? (
              teamCharacters.map((character) => (
                <span key={character.id}>{character.name}</span>
              ))
            ) : (
              <span>暂无成员</span>
            )}
          </div>
        </section>

        <section className="boss-card-block">
          <p className="boss-card-label">战术依据</p>
          <ul className="reason-list">
            {reasonItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
            <li>{encounter.notes}</li>
          </ul>
        </section>
      </div>

      <section className="boss-card-block override-block">
        <div className="override-copy">
          <p className="boss-card-label">手动改派</p>
          <p className="boss-card-copy">需要改用别的模板时，可在此快速覆写当前建议。</p>
        </div>
        <div className="override-actions">
          {alternateTemplates.length > 0 ? (
            alternateTemplates.map((alternateTemplate) => (
              <button
                key={alternateTemplate.id}
                type="button"
                className="override-button"
                aria-label={`${encounter.name} 改派为 ${alternateTemplate.name}`}
                onClick={() => onOverride(alternateTemplate.id)}
              >
                改派为 {alternateTemplate.name}
              </button>
            ))
          ) : (
            <span className="override-empty">当前没有其他可切换模板。</span>
          )}
        </div>
      </section>
    </article>
  );
}
