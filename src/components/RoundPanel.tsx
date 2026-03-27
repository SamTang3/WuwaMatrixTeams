import BossRecommendationCard from './BossRecommendationCard';
import type { RoundRecommendation } from '../lib/recommender/roundPlanner';
import type {
  BossEncounter,
  Character,
  Round,
  TeamTemplate,
} from '../types/domain';

interface RoundPanelProps {
  round: Round;
  encounters: BossEncounter[];
  recommendations: RoundRecommendation[];
  charactersById: Map<string, Character>;
  templatesById: Map<string, TeamTemplate>;
  manualOverrides: Record<string, string | undefined>;
  onOverride: (encounterId: string, templateId: string) => void;
}

function getCurrentTemplate(
  recommendation: RoundRecommendation,
  templatesById: Map<string, TeamTemplate>,
  manualOverrides: Record<string, string | undefined>
) {
  const overrideTemplateId = manualOverrides[recommendation.encounterId];
  return templatesById.get(overrideTemplateId ?? recommendation.templateId);
}

export default function RoundPanel({
  round,
  encounters,
  recommendations,
  charactersById,
  templatesById,
  manualOverrides,
  onOverride,
}: RoundPanelProps) {
  return (
    <section className="round-panel panel" aria-labelledby={`round-title-${round.id}`}>
      <div className="panel-heading round-panel-heading">
        <div>
          <p className="panel-kicker">ROUND DOSSIER</p>
          <h3 id={`round-title-${round.id}`}>{round.name}</h3>
        </div>
        <p className="panel-note">按轮次查看每个首领节点的推荐模板、锚点角色与手动改派入口。</p>
      </div>

      <div className="round-card-list">
        {recommendations.map((recommendation) => {
          const encounter = encounters.find(
            (item) => item.id === recommendation.encounterId
          );
          if (!encounter) {
            return null;
          }

          const template = getCurrentTemplate(
            recommendation,
            templatesById,
            manualOverrides
          );
          const teamCharacters = template
            ? template.characterIds
                .map((characterId) => charactersById.get(characterId))
                .filter((character): character is Character => Boolean(character))
            : [];
          const currentAnchor =
            template?.characterIds.includes(recommendation.characterId)
              ? charactersById.get(recommendation.characterId)
              : undefined;
          const alternateTemplates = encounter.recommendedTeamTemplateIds
            .map((templateId) => templatesById.get(templateId))
            .filter((item): item is TeamTemplate => Boolean(item))
            .filter((item) => item.id !== template?.id);

          return (
            <BossRecommendationCard
              key={recommendation.encounterId}
              encounter={encounter}
              recommendation={recommendation}
              template={template}
              teamCharacters={teamCharacters}
              currentAnchor={currentAnchor}
              alternateTemplates={alternateTemplates}
              isManuallyOverridden={
                Boolean(manualOverrides[recommendation.encounterId]) &&
                manualOverrides[recommendation.encounterId] !== recommendation.templateId
              }
              onOverride={(templateId) =>
                onOverride(recommendation.encounterId, templateId)
              }
            />
          );
        })}
      </div>
    </section>
  );
}
