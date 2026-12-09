import {
  BOX_FLOOR_Y,
  WALL_LEFT_X,
  WALL_RIGHT_X,
} from '../../lib/particleInBox';
import type { Level } from '../../content/career';
import { EnergyLevel } from './EnergyLevel';
import styles from './EnergyDiagram.module.css';

export interface EnergyDiagramProps {
  levels: readonly Level[];
  selectedLevel: Level;
  onSelect(level: Level): void;
}

const WALL_TOP_Y = 14;
const WALL_BOTTOM_Y = 502;
const AXIS_LABEL_BASELINE_Y = 520;
const VIEW_BOX_HEIGHT = AXIS_LABEL_BASELINE_Y - WALL_TOP_Y;

export function EnergyDiagram({
  levels,
  selectedLevel,
  onSelect,
}: EnergyDiagramProps) {
  const first = levels[0];
  const last = levels[levels.length - 1];

  return (
    <svg
      className={styles.diagram}
      viewBox={`0 ${WALL_TOP_Y} 600 ${VIEW_BOX_HEIGHT}`}
      preserveAspectRatio="xMidYMin meet"
      role="img"
      aria-label={`Energieniveaus und Wellenfunktionen eines Teilchens im Kasten, n = ${first} bis ${last}`}
    >
      <rect
        className={styles.background}
        x={WALL_LEFT_X}
        y="20"
        width={WALL_RIGHT_X - WALL_LEFT_X}
        height="480"
      />
      <line
        className={styles.wall}
        x1={WALL_LEFT_X}
        y1={WALL_TOP_Y}
        x2={WALL_LEFT_X}
        y2={WALL_BOTTOM_Y}
        strokeWidth="5"
      />
      <line
        className={styles.wall}
        x1={WALL_RIGHT_X}
        y1={WALL_TOP_Y}
        x2={WALL_RIGHT_X}
        y2={WALL_BOTTOM_Y}
        strokeWidth="5"
      />
      <line
        className={styles.wall}
        x1={WALL_LEFT_X - 2}
        y1={BOX_FLOOR_Y}
        x2={WALL_RIGHT_X + 2}
        y2={BOX_FLOOR_Y}
        strokeWidth="2"
      />
      <text className={styles.axis} x="58" y="32" textAnchor="end">
        V=∞
      </text>
      <text className={styles.axis} x="442" y="32">
        V=∞
      </text>
      <text
        className={styles.axis}
        x={WALL_LEFT_X}
        y={AXIS_LABEL_BASELINE_Y}
        textAnchor="middle"
      >
        0
      </text>
      <text
        className={styles.axis}
        x={WALL_RIGHT_X}
        y={AXIS_LABEL_BASELINE_Y}
        textAnchor="middle"
      >
        L
      </text>
      {levels.map((level) => (
        <EnergyLevel
          key={level}
          level={level}
          selected={level === selectedLevel}
          onSelect={onSelect}
        />
      ))}
    </svg>
  );
}
