import {
  BOX_FLOOR_Y,
  LABEL_X,
  WALL_LEFT_X,
  WALL_RIGHT_X,
  energyFactor,
  levelY,
  subscript,
} from '../../lib/particleInBox';
import type { Level } from '../../content/career';
import { EnergyLevel } from './EnergyLevel';
import styles from './EnergyDiagram.module.css';

export interface EnergyDiagramProps {
  levels: readonly Level[];
  selectedLevel: Level;
  onSelect(level: Level): void;
  className?: string;
}

const WALL_TOP_Y = 14;
const WALL_BOTTOM_Y = BOX_FLOOR_Y + 1;
const AXIS_LABEL_BASELINE_Y = 520;
const VIEW_BOX_WIDTH = 600;
const VIEW_BOX_HEIGHT = WALL_BOTTOM_Y - WALL_TOP_Y;
const LEVEL_LABEL_BASELINE_OFFSET = 4;

type Anchor = 'start' | 'middle' | 'end';

interface LabelProps {
  x: number;
  y: number;
  anchor?: Anchor;
  className: string;
  children: string;
}

function Label({ x, y, anchor = 'start', className, children }: LabelProps) {
  return (
    <span
      className={`${styles.label} ${styles[anchor]} ${className}`}
      style={{
        left: `${(x / VIEW_BOX_WIDTH) * 100}%`,
        top: `${((y - WALL_TOP_Y) / VIEW_BOX_HEIGHT) * 100}%`,
      }}
    >
      {children}
    </span>
  );
}

export function EnergyDiagram({
  levels,
  selectedLevel,
  onSelect,
  className,
}: EnergyDiagramProps) {
  const first = levels[0];
  const last = levels[levels.length - 1];

  return (
    <div
      className={className ? `${styles.root} ${className}` : styles.root}
      style={{ aspectRatio: `${VIEW_BOX_WIDTH} / ${VIEW_BOX_HEIGHT}` }}
    >
      <svg
        className={styles.diagram}
        viewBox={`0 ${WALL_TOP_Y} ${VIEW_BOX_WIDTH} ${VIEW_BOX_HEIGHT}`}
        preserveAspectRatio="none"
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
          vectorEffect="non-scaling-stroke"
        />
        <line
          className={styles.wall}
          x1={WALL_RIGHT_X}
          y1={WALL_TOP_Y}
          x2={WALL_RIGHT_X}
          y2={WALL_BOTTOM_Y}
          vectorEffect="non-scaling-stroke"
        />
        <line
          className={styles.floor}
          x1={WALL_LEFT_X - 2}
          y1={BOX_FLOOR_Y}
          x2={WALL_RIGHT_X + 2}
          y2={BOX_FLOOR_Y}
          vectorEffect="non-scaling-stroke"
        />
        {levels.map((level) => (
          <EnergyLevel
            key={level}
            level={level}
            selected={level === selectedLevel}
            onSelect={onSelect}
            bottomY={WALL_BOTTOM_Y}
          />
        ))}
      </svg>
      <div className={styles.labels} aria-hidden="true">
        <Label x={58} y={32} anchor="end" className={styles.axis}>
          V=∞
        </Label>
        <Label x={442} y={32} className={styles.axis}>
          V=∞
        </Label>
        <Label
          x={WALL_LEFT_X}
          y={AXIS_LABEL_BASELINE_Y}
          anchor="middle"
          className={styles.axis}
        >
          0
        </Label>
        <Label
          x={WALL_RIGHT_X}
          y={AXIS_LABEL_BASELINE_Y}
          anchor="middle"
          className={styles.axis}
        >
          L
        </Label>
        {levels.map((level) => (
          <Label
            key={level}
            x={LABEL_X}
            y={levelY(level) + LEVEL_LABEL_BASELINE_OFFSET}
            className={level === selectedLevel ? styles.selected : styles.idle}
          >
            {`n=${level} · E${subscript(level)} = ${energyFactor(level)}E₁`}
          </Label>
        ))}
      </div>
    </div>
  );
}
