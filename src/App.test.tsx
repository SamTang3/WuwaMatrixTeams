import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('updates the command summary when a roster entry is toggled from the page', async () => {
    const user = userEvent.setup();
    render(<App />);

    const header = screen.getByRole('banner', { name: '终焉矩阵指挥总览' });
    expect(within(header).getByText('5/5')).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: '卡梅莉娅 调度配置' })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '撤出档案 卡梅莉娅' }));

    expect(within(header).getByText('4/5')).toBeInTheDocument();
    expect(
      screen.queryByRole('group', { name: '卡梅莉娅 调度配置' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '纳入档案 卡梅莉娅' })
    ).toBeInTheDocument();
  });

  it('renders the default tactical archive shell', () => {
    const { container } = render(<App />);
    const header = screen.getByRole('banner', { name: '终焉矩阵指挥总览' });

    expect(
      screen.getByRole('heading', { name: '终焉矩阵配队推荐' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '共鸣者档案墙' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '战术指令' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '作战总览' })
    ).toBeInTheDocument();
    expect(within(header).getByText('5/5')).toBeInTheDocument();
    expect(container.querySelector('.app-shell')).toBeInTheDocument();
    expect(container.querySelector('.app-frame')).toBeInTheDocument();
    expect(container.querySelector('.command-stage')).toBeInTheDocument();
    expect(container.querySelector('.results-stage')).toBeInTheDocument();
    expect(container.querySelector('style')).not.toBeInTheDocument();
  });
});
