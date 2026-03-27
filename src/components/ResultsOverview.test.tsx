import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';
import { characters, matrixSeason, teamTemplates } from '../data';
import type { RecommendationRound } from '../lib/recommender/appAdapter';
import { starterPreferences, starterRosterState } from '../state/defaults';
import ResultsOverview from './ResultsOverview';

afterEach(() => {
  cleanup();
});

function renderResultsOverview(props?: {
  recommendationRounds?: RecommendationRound[];
  manualOverrides?: Record<string, string | undefined>;
  season?: typeof matrixSeason;
}) {
  const season =
    props?.season ??
    {
      ...matrixSeason,
      rounds: [
        {
          id: 'R1',
          name: '第一轮',
          encounterIds: ['r1-encounter-3'],
        },
      ],
      encounters: matrixSeason.encounters.filter(
        (encounter) => encounter.id === 'r1-encounter-3'
      ),
    };

  const recommendationRounds: RecommendationRound[] =
    props?.recommendationRounds ?? [
      {
        round: season.rounds[0],
        recommendations: [
          {
            encounterId: 'r1-encounter-3',
            characterId: 'camellya',
            templateId: 'red-bloom',
            score: 99,
            reason: '原始旧理由',
          },
        ],
      },
    ];

  return render(
    <ResultsOverview
      season={season}
      recommendationRounds={recommendationRounds}
      characters={characters}
      teamTemplates={teamTemplates}
      selectedGoalLabel="均衡"
      allowMetaSplit={false}
      roster={starterRosterState}
      preferences={starterPreferences}
      strategyGoal="balanced"
      manualOverrides={props?.manualOverrides ?? {}}
      onOverride={() => {}}
    />
  );
}

describe('ResultsOverview', () => {
  it('renders the overview headings in the app shell', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '作战总览' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '第一轮' })).toBeInTheDocument();
    expect(screen.getAllByText('手动改派')).not.toHaveLength(0);
  });

  it('does not offer illegal override buttons in the default planner state', () => {
    render(<App />);

    expect(
      screen.queryByRole('button', {
        name: '赤沙裂隙 改派为 墨潮平衡',
      })
    ).not.toBeInTheDocument();
  });

  it('ignores illegal manual overrides when rendering card rationale', () => {
    renderResultsOverview({
      recommendationRounds: [
        {
          round: {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'],
          },
          recommendations: [
            {
              encounterId: 'r1-encounter-1',
              characterId: 'camellya',
              templateId: 'red-bloom',
              score: 100,
              reason: 'red bloom',
            },
            {
              encounterId: 'r1-encounter-2',
              characterId: 'jinhsi',
              templateId: 'ink-balance',
              score: 90,
              reason: 'ink balance',
            },
            {
              encounterId: 'r1-encounter-3',
              characterId: 'unassigned',
              templateId: 'unassigned',
              score: 0,
              reason: 'fallback',
            },
          ],
        },
      ],
      season: {
        ...matrixSeason,
        rounds: [
          {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'],
          },
        ],
        encounters: matrixSeason.encounters.filter((encounter) =>
          ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'].includes(
            encounter.id
          )
        ),
      },
      manualOverrides: {
        'r1-encounter-3': 'ink-balance',
      },
    });

    expect(screen.queryByText('手动改派已生效')).not.toBeInTheDocument();
    expect(screen.getByText('fallback')).toBeInTheDocument();
  });

  it('counts only legally active templates in the coverage summary', () => {
    renderResultsOverview({
      season: {
        ...matrixSeason,
        rounds: [
          {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'],
          },
        ],
        encounters: matrixSeason.encounters.filter((encounter) =>
          ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'].includes(
            encounter.id
          )
        ),
      },
      recommendationRounds: [
        {
          round: {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'],
          },
          recommendations: [
            {
              encounterId: 'r1-encounter-1',
              characterId: 'camellya',
              templateId: 'red-bloom',
              score: 100,
              reason: 'red bloom',
            },
            {
              encounterId: 'r1-encounter-2',
              characterId: 'jinhsi',
              templateId: 'ink-balance',
              score: 90,
              reason: 'ink balance',
            },
            {
              encounterId: 'r1-encounter-3',
              characterId: 'unassigned',
              templateId: 'unassigned',
              score: 0,
              reason: 'fallback',
            },
          ],
        },
      ],
      manualOverrides: {
        'r1-encounter-3': 'ink-balance',
      },
    });

    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'STRONG' && element.textContent === '1/3'
      )
    ).toBeInTheDocument();
  });

  it('hides override buttons when no alternate template is legal for the current round state', () => {
    renderResultsOverview({
      season: {
        ...matrixSeason,
        rounds: [
          {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'],
          },
        ],
        encounters: matrixSeason.encounters.filter((encounter) =>
          ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'].includes(
            encounter.id
          )
        ),
      },
      recommendationRounds: [
        {
          round: {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-1', 'r1-encounter-2', 'r1-encounter-3'],
          },
          recommendations: [
            {
              encounterId: 'r1-encounter-1',
              characterId: 'camellya',
              templateId: 'red-bloom',
              score: 100,
              reason: 'red bloom lock-in',
            },
            {
              encounterId: 'r1-encounter-2',
              characterId: 'jinhsi',
              templateId: 'ink-balance',
              score: 95,
              reason: 'ink balance lock-in',
            },
            {
              encounterId: 'r1-encounter-3',
              characterId: 'unassigned',
              templateId: 'unassigned',
              score: 0,
              reason: 'fallback',
            },
          ],
        },
      ],
    });

    expect(
      screen.queryByRole('button', { name: '赤沙裂隙 改派为 赤花绽阵' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '赤沙裂隙 改派为 墨潮平衡' })
    ).not.toBeInTheDocument();
  });

  it('shows legal override buttons for wildcard encounters', () => {
    renderResultsOverview({
      season: {
        ...matrixSeason,
        rounds: [
          {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['wildcard-encounter'],
          },
        ],
        encounters: [
          {
            id: 'wildcard-encounter',
            name: '自由节点',
            bossName: '自由首领',
            roundId: 'R1',
            threatLevel: 'high',
            recommendedTeamTemplateIds: [],
            notes: 'any legal template is allowed',
          },
        ],
      },
      recommendationRounds: [
        {
          round: {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['wildcard-encounter'],
          },
          recommendations: [
            {
              encounterId: 'wildcard-encounter',
              characterId: 'unassigned',
              templateId: 'unassigned',
              score: 0,
              reason: 'fallback',
            },
          ],
        },
      ],
    });

    expect(
      screen.getByRole('button', { name: '自由节点 改派为 赤花绽阵' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '自由节点 改派为 墨潮平衡' })
    ).toBeInTheDocument();
  });
});
