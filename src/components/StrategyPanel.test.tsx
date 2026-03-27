import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import StrategyPanel from './StrategyPanel';

describe('StrategyPanel', () => {
  it('renders corrected strategy goals and allow-meta-split control', async () => {
    const user = userEvent.setup();
    const handleGoalChange = vi.fn();
    const handleMetaSplitChange = vi.fn();

    render(
      <StrategyPanel
        selectedGoal="breadth"
        allowMetaSplit={false}
        onGoalChange={handleGoalChange}
        onAllowMetaSplitChange={handleMetaSplitChange}
      />
    );

    expect(screen.getByRole('heading', { name: '战术指令' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '优先保证队伍广度' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '优先保证队伍强度' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '均衡' })).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: '优先保证队伍强度' }));
    expect(handleGoalChange).toHaveBeenCalledWith('power');

    const toggle = screen.getByRole('checkbox', { name: '允许强势队伍拆分' });
    expect(toggle).not.toBeChecked();

    await user.click(toggle);
    expect(handleMetaSplitChange).toHaveBeenCalledWith(true);
  });
});
