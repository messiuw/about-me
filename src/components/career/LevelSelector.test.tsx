import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { careerStations } from '../../content/career';
import { LevelSelector } from './LevelSelector';

describe('LevelSelector', () => {
  it('renders five named buttons with only the selected one pressed', () => {
    render(
      <LevelSelector
        stations={careerStations}
        selectedLevel={4}
        onSelect={() => {}}
      />,
    );
    expect(
      screen.getByRole('group', { name: 'ZUSTAND WÄHLEN' }),
    ).toBeInTheDocument();
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual([
      'n=1 Studium',
      'n=2 Promotion',
      'n=3 2017–2022',
      'n=4 2022–2025',
      'n=5 seit 2025',
    ]);
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'false',
      'true',
      'false',
    ]);
  });

  it('calls onSelect with the clicked level', () => {
    const onSelect = vi.fn();
    render(
      <LevelSelector
        stations={careerStations}
        selectedLevel={1}
        onSelect={onSelect}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'n=3 2017–2022' }));
    expect(onSelect).toHaveBeenCalledWith(3);
  });
});
