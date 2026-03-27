import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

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
});
