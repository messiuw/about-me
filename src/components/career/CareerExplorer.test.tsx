import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { careerStations } from '../../content/career';
import { CareerExplorer } from './CareerExplorer';
import levelStyles from './EnergyLevel.module.css';

const BUTTON_NAMES = [
  'n=1 Studium',
  'n=2 Promotion',
  'n=3 2017–2022',
  'n=4 2022–2025',
  'n=5 seit 2025',
].map((name, index) => ({ level: index + 1, name }));

function renderExplorer() {
  const user = userEvent.setup();
  render(<CareerExplorer stations={careerStations} />);
  return user;
}

function expectOnlyPressed(level: number) {
  for (const button of BUTTON_NAMES) {
    expect(screen.getByRole('button', { name: button.name })).toHaveAttribute(
      'aria-pressed',
      String(button.level === level),
    );
  }
}

function expectHeading(text: string) {
  const headings = screen.getAllByRole('heading', { level: 2 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveTextContent(text);
}

function expectDiagramSelected(level: number) {
  BUTTON_NAMES.forEach((button) => {
    const group = screen.getByTestId(`hit-${button.level}`).parentElement;
    if (button.level === level) {
      expect(group).toHaveClass(levelStyles.selected);
    } else {
      expect(group).not.toHaveClass(levelStyles.selected);
    }
  });
}

describe('CareerExplorer', () => {
  it('starts with n = 1 selected', () => {
    renderExplorer();
    expectOnlyPressed(1);
    expectHeading('n = 1 · Studium');
    expectDiagramSelected(1);
  });

  it('selects station 4 when its button is clicked', async () => {
    const user = renderExplorer();
    await user.click(screen.getByRole('button', { name: 'n=4 2022–2025' }));

    expectOnlyPressed(4);
    expectHeading('n = 4 · 2022–2025');
    const panel = screen.getByTestId('panel-4');
    expect(panel).not.toHaveAttribute('aria-hidden');
    expect(within(panel).getByText('Senior Software Ingenieur')).toBeVisible();
    expect(within(panel).getByText('E₄ = 16 E₁ · 3 Knoten')).toBeVisible();
    expectDiagramSelected(4);
  });

  it('selects Promotion when the n = 2 hit area is clicked', async () => {
    const user = renderExplorer();
    await user.click(screen.getByTestId('hit-2'));

    expectOnlyPressed(2);
    expectHeading('n = 2 · Promotion');
    expectDiagramSelected(2);
  });

  it('keeps the selection when the same hit area or button is clicked again', async () => {
    const user = renderExplorer();
    await user.click(screen.getByTestId('hit-2'));
    await user.click(screen.getByTestId('hit-2'));
    expectOnlyPressed(2);
    expectHeading('n = 2 · Promotion');

    await user.click(screen.getByRole('button', { name: 'n=3 2017–2022' }));
    await user.click(screen.getByRole('button', { name: 'n=3 2017–2022' }));
    expectOnlyPressed(3);
    expectHeading('n = 3 · 2017–2022');
  });

  it('selects levels with Enter and Space', async () => {
    const user = renderExplorer();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'n=2 Promotion' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expectOnlyPressed(2);
    expectHeading('n = 2 · Promotion');

    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'n=4 2022–2025' })).toHaveFocus();
    await user.keyboard(' ');
    expectOnlyPressed(4);
    expectHeading('n = 4 · 2022–2025');
    expectDiagramSelected(4);
  });

  it('reaches the levels only through the five buttons when tabbing', async () => {
    const user = renderExplorer();
    const visited: Element[] = [];
    for (let i = 0; i < BUTTON_NAMES.length; i += 1) {
      await user.tab();
      visited.push(document.activeElement as Element);
    }
    expect(visited).toEqual(screen.getAllByRole('button'));
    expect(screen.getAllByRole('button')).toHaveLength(5);

    await user.tab();
    expect(document.body).toHaveFocus();
  });
});
