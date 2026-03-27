export type StrategyGoal = 'stable-clear' | 'push-score' | 'favorite-first';

interface StrategyPanelProps {
  selectedGoal: StrategyGoal;
  allowMetaSplit: boolean;
  onGoalChange: (goal: StrategyGoal) => void;
  onAllowMetaSplitChange: (value: boolean) => void;
}

const goals: { value: StrategyGoal; label: string; description: string }[] = [
  {
    value: 'stable-clear',
    label: '稳定通关',
    description: '优先保证每轮都有稳妥解。',
  },
  {
    value: 'push-score',
    label: '优先满星',
    description: '允许更激进的拆队，追求高压轮次上限。',
  },
  {
    value: 'favorite-first',
    label: '偏爱本命',
    description: '尽量围绕你偏好的角色组织主队。',
  },
];

export function getStrategyGoalLabel(goal: StrategyGoal) {
  return goals.find((item) => item.value === goal)?.label ?? '稳定通关';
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
