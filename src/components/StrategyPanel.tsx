import type { StrategyGoal } from '../types/domain';

interface StrategyPanelProps {
  selectedGoal: StrategyGoal;
  allowMetaSplit: boolean;
  onGoalChange: (goal: StrategyGoal) => void;
  onAllowMetaSplitChange: (value: boolean) => void;
}

const goals: { value: StrategyGoal; label: string; description: string }[] = [
  {
    value: 'breadth',
    label: '优先保证队伍广度',
    description: '优先让每一层都有可用队伍，不把战力过度集中在单一路线。',
  },
  {
    value: 'power',
    label: '优先保证队伍强度',
    description: '让最强角色优先聚拢，确保关键节点能打出最高强度。',
  },
  {
    value: 'balanced',
    label: '均衡',
    description: '在覆盖面与单队强度之间保持中性折中。',
  },
];

export function getStrategyGoalLabel(goal: StrategyGoal) {
  return goals.find((item) => item.value === goal)?.label ?? '均衡';
}

export default function StrategyPanel({
  selectedGoal,
  allowMetaSplit,
  onGoalChange,
  onAllowMetaSplitChange,
}: StrategyPanelProps) {
  return (
    <section className="panel strategy-panel" aria-labelledby="strategy-title">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">COMMAND DOSSIER</p>
          <h2 id="strategy-title">战术指令</h2>
        </div>
        <p className="panel-note">这些偏好会影响推荐器对强队整合、分配和本命倾斜的判断。</p>
      </div>

      <fieldset className="strategy-group">
        <legend>策略目标</legend>
        <div className="strategy-options">
          {goals.map((goal) => (
            <label key={goal.value} className={`strategy-option ${selectedGoal === goal.value ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="strategy-goal"
                value={goal.value}
                aria-label={goal.label}
                checked={selectedGoal === goal.value}
                onChange={() => onGoalChange(goal.value)}
              />
              <span className="strategy-label">{goal.label}</span>
              <span className="strategy-description">{goal.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className={`meta-split-toggle ${allowMetaSplit ? 'is-enabled' : ''}`}>
        <input
          type="checkbox"
          aria-label="允许强势队伍拆分"
          checked={allowMetaSplit}
          onChange={(event) => onAllowMetaSplitChange(event.target.checked)}
        />
        <span className="toggle-copy">
          <span className="strategy-label">允许强势队伍拆分</span>
          <span className="strategy-description">在不同关卡之间拆开核心模板，换取更高总收益。</span>
        </span>
      </label>
    </section>
  );
}
