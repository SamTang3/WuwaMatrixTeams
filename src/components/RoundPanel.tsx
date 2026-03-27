import BossRecommendationCard from './BossRecommendationCard';
import type { RoundRecommendation } from '../lib/recommender/roundPlanner';
import type { ResolvedRoundTemplateAssignment } from '../lib/recommender/overrideLegality';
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
  activeAssignments: Map<string, ResolvedRoundTemplateAssignment>;
  legalOverrideTemplateIdsByEncounterId: Map<string, string[]>;
  onOverride: (encounterId: string, templateId: string) => void;
}

function getCurrentTemplate(
  encounterId: string,
  templatesById: Map<string, TeamTemplate>,
  activeAssignments: Map<string, ResolvedRoundTemplateAssignment>
) {
  const templateId = activeAssignments.get(encounterId)?.templateId;
  return templateId ? templatesById.get(templateId) : undefined;
}

export default function RoundPanel({
  round,
  encounters,
  recommendations,
  charactersById,
  templatesById,
  activeAssignments,
  legalOverrideTemplateIdsByEncounterId,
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
            recommendation.encounterId,
            templatesById,
            activeAssignments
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
          const alternateTemplates = (
            legalOverrideTemplateIdsByEncounterId.get(recommendation.encounterId) ??
            []
          )
            .map((templateId) => templatesById.get(templateId))
            .filter((item): item is TeamTemplate => Boolean(item));
          const activeAssignment = activeAssignments.get(recommendation.encounterId);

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
                activeAssignment?.source === 'override' &&
                activeAssignment.templateId !== recommendation.templateId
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
