import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App smoke test', () => {
  it('renders the recommender heading and action button', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '终焉矩阵配队推荐' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '开始推荐' })
    ).toBeInTheDocument();
  });
});
