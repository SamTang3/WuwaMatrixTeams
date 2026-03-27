interface HeaderProps {
  ownedCount: number;
  totalCount: number;
  selectedGoalLabel: string;
}

export default function Header({ ownedCount, totalCount, selectedGoalLabel }: HeaderProps) {
  return (
    <header className="command-header" aria-label="终焉矩阵指挥总览">
      <div>
        <p className="command-kicker">TACTICAL ARCHIVE</p>
        <h1>终焉矩阵配队推荐</h1>
        <p className="command-copy">
          在档案墙中勾选你的共鸣者，并为已持有角色补全调度配置。右侧战术指令会决定推荐器的整体倾向。
        </p>
      </div>
      <dl className="header-metrics">
        <div>
          <dt>已入档案</dt>
          <dd>{ownedCount}/{totalCount}</dd>
        </div>
        <div>
          <dt>当前目标</dt>
          <dd>{selectedGoalLabel}</dd>
        </div>
      </dl>
    </header>
  );
}
