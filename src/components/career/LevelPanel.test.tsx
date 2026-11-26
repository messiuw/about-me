import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { careerStations } from '../../content/career';
import { LevelPanel } from './LevelPanel';

describe('LevelPanel', () => {
  it('exposes only the selected station and marks the rest aria-hidden', () => {
    const { container } = render(
      <LevelPanel stations={careerStations} selectedLevel={4} />,
    );
    expect(container.querySelector('section')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(screen.getAllByTestId(/^panel-/)).toHaveLength(5);
    expect(screen.getByText('Senior Software Ingenieur')).toBeInTheDocument();
    expect(screen.getByText('E₄ = 16 E₁ · 3 Knoten')).toBeInTheDocument();
    expect(screen.getByText('2022 – 2025')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'n = 4 · 2022–2025' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('panel-4')).not.toHaveAttribute('aria-hidden');
    for (const n of [1, 2, 3, 5]) {
      expect(screen.getByTestId(`panel-${n}`)).toHaveAttribute(
        'aria-hidden',
        'true',
      );
    }
  });
});
