import {
  HIT_HEIGHT,
  WALL_LEFT_X,
  WALL_RIGHT_X,
  levelY,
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

export function EnergyLevel({ level, selected, onSelect }: EnergyLevelProps) {
  const y = levelY(level);
  const points = wavePoints(level)
    .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(' ');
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
        vectorEffect="non-scaling-stroke"
      />
      <polyline
        className={styles.wave}
        fill="none"
        vectorEffect="non-scaling-stroke"
        points={points}
      />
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
    </g>
  );
}
