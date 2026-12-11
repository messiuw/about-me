import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EnergyDiagram } from './EnergyDiagram';

const LEVELS = [1, 2, 3, 4, 5] as const;

describe('EnergyDiagram', () => {
  it('renders an accessible image with five levels', () => {
    const { container } = render(
      <EnergyDiagram levels={LEVELS} selectedLevel={1} onSelect={vi.fn()} />,
    );
    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Energieniveaus und Wellenfunktionen eines Teilchens im Kasten, n = 1 bis 5',
    );
    expect(container.querySelectorAll('polyline')).toHaveLength(5);
    expect(screen.getByText('n=3 · E₃ = 9E₁')).toBeInTheDocument();
  });

  it('renders a label for every level', () => {
    render(
      <EnergyDiagram levels={LEVELS} selectedLevel={1} onSelect={vi.fn()} />,
    );
    const expected = [
      'n=1 · E₁ = 1E₁',
      'n=2 · E₂ = 4E₁',
      'n=3 · E₃ = 9E₁',
      'n=4 · E₄ = 16E₁',
      'n=5 · E₅ = 25E₁',
    ];
    for (const text of expected) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  it('renders the axis labels', () => {
    render(
      <EnergyDiagram levels={LEVELS} selectedLevel={1} onSelect={vi.fn()} />,
    );
    expect(screen.getAllByText('V=∞')).toHaveLength(2);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('L')).toBeInTheDocument();
  });

  it('hides the label layer from assistive technology', () => {
    render(
      <EnergyDiagram levels={LEVELS} selectedLevel={1} onSelect={vi.fn()} />,
    );
    const texts = [
      ...screen.getAllByText('V=∞'),
      screen.getByText('n=3 · E₃ = 9E₁'),
      screen.getByText('0'),
      screen.getByText('L'),
    ];
    for (const element of texts) {
      expect(element.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('keeps all text out of the SVG', () => {
    const { container } = render(
      <EnergyDiagram levels={LEVELS} selectedLevel={1} onSelect={vi.fn()} />,
    );
    expect(container.querySelector('svg text')).toBeNull();
    expect(screen.getByRole('img').textContent).toBe('');
  });

  it('hides non-focusable hit areas and reports clicks', () => {
    const onSelect = vi.fn();
    render(
      <EnergyDiagram levels={LEVELS} selectedLevel={1} onSelect={onSelect} />,
    );
    const hit = screen.getByTestId('hit-4');
    expect(hit).toHaveAttribute('aria-hidden', 'true');
    expect(hit).not.toHaveAttribute('tabindex');
    expect(hit).not.toHaveAttribute('role');
    fireEvent.click(hit);
    expect(onSelect).toHaveBeenCalledWith(4);
  });
});
