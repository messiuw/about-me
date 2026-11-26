import {
  HIT_HEIGHT,
  LABEL_X,
  WALL_LEFT_X,
  WALL_RIGHT_X,
  energyFactor,
  levelY,
  subscript,
  wavePoints,
} from '../../lib/particleInBox';
import type { Level } from '../../content/career';
import styles from './EnergyLevel.module.css';

export interface EnergyLevelProps {
  level: Level;
  selected: boolean;
  onSelect(level: Level): void;
}

const HIT_WIDTH = 520;
const LABEL_BASELINE_OFFSET = 4;

export function EnergyLevel({ level, selected, onSelect }: EnergyLevelProps) {
  const y = levelY(level);
  const points = wavePoints(level)
    .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(' ');
  const label = `n=${level} · E${subscript(level)} = ${energyFactor(level)}E₁`;
  const state = selected ? styles.selected : styles.idle;

  return (
    <g className={state}>
      <line
        className={styles.base}
        x1={WALL_LEFT_X}
        y1={y.toFixed(1)}
        x2={WALL_RIGHT_X}
        y2={y.toFixed(1)}
        strokeDasharray="4 5"
      />
      <polyline className={styles.wave} fill="none" points={points} />
      <rect
        className={styles.hit}
        data-testid={`hit-${level}`}
        aria-hidden="true"
        x={WALL_LEFT_X}
        y={(y - HIT_HEIGHT / 2).toFixed(1)}
        width={HIT_WIDTH}
        height={HIT_HEIGHT}
        onClick={() => onSelect(level)}
      />
      <text
        className={styles.label}
        x={LABEL_X}
        y={(y + LABEL_BASELINE_OFFSET).toFixed(1)}
        fontSize="13"
      >
        {label}
      </text>
    </g>
  );
}
