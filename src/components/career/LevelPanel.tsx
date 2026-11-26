import { energyLabel, wavefunctionLabel } from '../../lib/particleInBox';
import type { CareerStation, Level } from '../../content/career';
import styles from './LevelPanel.module.css';

export interface LevelPanelProps {
  stations: readonly CareerStation[];
  selectedLevel: Level;
}

export function LevelPanel({ stations, selectedLevel }: LevelPanelProps) {
  return (
    <section aria-live="polite">
      <div className={styles.card}>
        {stations.map((station, index) => {
          const level = index + 1;
          const selected = level === selectedLevel;
          return (
            <article
              key={level}
              className={selected ? styles.selected : styles.hidden}
              aria-hidden={selected ? undefined : true}
              data-testid={`panel-${level}`}
            >
              <div className={styles.meta}>
                <span>{station.period}</span>
                <span>{energyLabel(level)}</span>
              </div>
              <h2 className={styles.heading}>
                n = {level} · {station.tag}
              </h2>
              <p className={styles.wavefunction}>{wavefunctionLabel(level)}</p>
              <p className={styles.title}>{station.title}</p>
              <p className={styles.text}>{station.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
