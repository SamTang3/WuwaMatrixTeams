import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { characters, matrixSeason, teamTemplates } from '../data';
import type { RecommendationRound } from '../lib/recommender/appAdapter';
import App from '../App';
import ResultsOverview from './ResultsOverview';

function renderResultsOverview(props?: {
  recommendationRounds?: RecommendationRound[];
  manualOverrides?: Record<string, string | undefined>;
}) {
  const season = {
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
      manualOverrides={props?.manualOverrides ?? {}}
      onOverride={() => {}}
    />
  );
}

describe('ResultsOverview', () => {
  it('renders a recommendation overview with round details and manual override actions', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '作战总览' })
    ).toBeInTheDocument();
    expect(screen.getByText('第一轮')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /改派为 墨潮平衡/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('手动改派')).not.toHaveLength(0);
  });

  it('updates the card when a manual override is applied', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getAllByRole('button', { name: '赤沙裂隙 改派为 墨潮平衡' })[0]
    );

    expect(screen.getAllByText('墨潮平衡')).not.toHaveLength(0);
    expect(screen.getByText(/已手动改派/)).toBeInTheDocument();
  });

  it('derives the anchor from the active template after a manual override', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getAllByRole('button', { name: '赤沙裂隙 改派为 墨潮平衡' })[0]
    );

    expect(
      screen.getAllByText('锚点共鸣者：今汐 · 已手动改派')
    ).not.toHaveLength(0);
  });

  it('replaces stale recommendation rationale when an override is active', () => {
    renderResultsOverview({
      manualOverrides: {
        'r1-encounter-3': 'ink-balance',
      },
    });

    expect(screen.queryByText('原始旧理由')).not.toBeInTheDocument();
    expect(screen.getAllByText('手动改派已生效')).not.toHaveLength(0);
    expect(screen.getAllByText('改用模板：墨潮平衡')).not.toHaveLength(0);
  });

  it('updates summary coverage counts when an unassigned encounter is manually assigned', () => {
    renderResultsOverview({
      recommendationRounds: [
        {
          round: {
            id: 'R1',
            name: '第一轮',
            encounterIds: ['r1-encounter-3'],
          },
          recommendations: [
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

    expect(screen.getAllByText('1/1')).not.toHaveLength(0);
    expect(screen.getAllByText('全部节点均有推荐')).not.toHaveLength(0);
  });
});
