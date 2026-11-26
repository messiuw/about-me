import { useId } from 'react';
import type { CareerStation, Level } from '../../content/career';
import styles from './LevelSelector.module.css';

export interface LevelSelectorProps {
  stations: readonly CareerStation[];
  selectedLevel: Level;
  onSelect(level: Level): void;
}

export function LevelSelector({
  stations,
  selectedLevel,
  onSelect,
}: LevelSelectorProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className={styles.selector}>
      <span id={labelId} className={styles.label}>
        ZUSTAND WÄHLEN
      </span>
      <div className={styles.buttons}>
        {stations.map((station, index) => {
          const level = index + 1;
          const selected = level === selectedLevel;
          return (
            <button
              key={level}
              type="button"
              className={selected ? styles.selected : styles.button}
              aria-pressed={selected}
              onClick={() => onSelect(level)}
            >
              n={level} {station.tag}
            </button>
          );
        })}
      </div>
    </div>
  );
}
