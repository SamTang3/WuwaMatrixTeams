import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders roster, strategy input, and the recommendation overview together', () => {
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
      screen.getByRole('heading', { name: '作战总览' })
    ).toBeInTheDocument();
  });

  it('uses the shared dossier shell and responsive stylesheet for the full page', () => {
    const { container } = render(<App />);

    expect(container.querySelector('.app-shell')).toBeInTheDocument();
    expect(container.querySelector('.app-frame')).toBeInTheDocument();
    expect(container.querySelector('.command-stage')).toBeInTheDocument();
    expect(container.querySelector('.results-stage')).toBeInTheDocument();
    expect(container.querySelector('section[aria-label="战备编组区"]')).toBeInTheDocument();
    expect(container.querySelector('section[aria-label="作战结果区"]')).toBeInTheDocument();
    expect(container.querySelector('style')).not.toBeInTheDocument();
  });
});
