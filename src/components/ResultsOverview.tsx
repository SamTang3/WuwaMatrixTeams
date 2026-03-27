import RoundPanel from './RoundPanel';
import type { RecommendationRound } from '../lib/recommender/appAdapter';
import type {
  BossEncounter,
  Character,
  MatrixSeason,
  TeamTemplate,
} from '../types/domain';

interface ResultsOverviewProps {
  season: MatrixSeason;
  recommendationRounds: RecommendationRound[];
  characters: readonly Character[];
  teamTemplates: readonly TeamTemplate[];
  selectedGoalLabel: string;
  allowMetaSplit: boolean;
  manualOverrides: Record<string, string | undefined>;
  onOverride: (encounterId: string, templateId: string) => void;
}

function getActiveTemplateId(
  encounterId: string,
  fallbackTemplateId: string,
  manualOverrides: Record<string, string | undefined>
) {
  return manualOverrides[encounterId] ?? fallbackTemplateId;
}

function countAssignedRecommendations(
  recommendationRounds: RecommendationRound[],
  manualOverrides: Record<string, string | undefined>,
  templatesById: Map<string, TeamTemplate>
) {
  return recommendationRounds
    .flatMap((item) => item.recommendations)
    .filter((item) =>
      templatesById.has(
        getActiveTemplateId(item.encounterId, item.templateId, manualOverrides)
      )
    ).length;
}

function countFallbackRecommendations(
  recommendationRounds: RecommendationRound[],
  manualOverrides: Record<string, string | undefined>,
  templatesById: Map<string, TeamTemplate>
) {
  return recommendationRounds
    .flatMap((item) => item.recommendations)
    .filter(
      (item) =>
        !templatesById.has(
          getActiveTemplateId(item.encounterId, item.templateId, manualOverrides)
        )
    ).length;
}

export default function ResultsOverview({
  season,
  recommendationRounds,
  characters,
  teamTemplates,
  selectedGoalLabel,
  allowMetaSplit,
  manualOverrides,
  onOverride,
}: ResultsOverviewProps) {
  const charactersById = new Map(
    characters.map((character) => [character.id, character] as const)
  );
  const templatesById = new Map(
    teamTemplates.map((template) => [template.id, template] as const)
  );
  const encounterMap = new Map(
    season.encounters.map((encounter) => [encounter.id, encounter] as const)
  );
  const totalEncounters = recommendationRounds.reduce(
    (total, item) => total + item.recommendations.length,
    0
  );
  const assignedCount = countAssignedRecommendations(
    recommendationRounds,
    manualOverrides,
    templatesById
  );
  const fallbackCount = countFallbackRecommendations(
    recommendationRounds,
    manualOverrides,
    templatesById
  );

  return (
    <section className="results-overview" aria-labelledby="results-title">
      <section className="panel results-summary-panel">
        <div className="panel-heading results-summary-heading">
          <div>
            <p className="panel-kicker">TACTICAL SUMMARY</p>
            <h2 id="results-title">作战总览</h2>
          </div>
          <p className="panel-note">
            当前赛季 {season.seasonLabel} 的建议编组会按轮次展开，你也可以在节点卡片中直接手动改派。
          </p>
        </div>

        <div className="results-summary-grid">
          <article className="summary-card">
            <p className="summary-label">赛季标签</p>
            <strong>{season.name}</strong>
            <span>{season.seasonLabel}</span>
          </article>
          <article className="summary-card">
            <p className="summary-label">当前策略</p>
            <strong>{selectedGoalLabel}</strong>
            <span>{allowMetaSplit ? '允许强势队拆分' : '保持整队完整性'}</span>
          </article>
          <article className="summary-card">
            <p className="summary-label">节点覆盖</p>
            <strong>
              {assignedCount}/{totalEncounters}
            </strong>
            <span>
              {fallbackCount > 0
                ? `仍有 ${fallbackCount} 个节点待补完`
                : '全部节点均有推荐'}
            </span>
          </article>
        </div>
      </section>

      <div className="results-rounds">
        {recommendationRounds.map((item) => (
          <RoundPanel
            key={item.round.id}
            round={item.round}
            encounters={item.round.encounterIds
              .map((encounterId) => encounterMap.get(encounterId))
              .filter((encounter): encounter is BossEncounter => Boolean(encounter))}
            recommendations={item.recommendations}
            charactersById={charactersById}
            templatesById={templatesById}
            manualOverrides={manualOverrides}
            onOverride={onOverride}
          />
        ))}
      </div>
    </section>
  );
}
