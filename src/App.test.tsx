import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('focuses the page on roster and strategy input without the extra season summary panel', () => {
    render(<App />);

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
      screen.queryByRole('heading', { name: '矩阵深塔' })
    ).not.toBeInTheDocument();
  });
});
