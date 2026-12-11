import { useState } from 'react';
import type { CareerStation, Level } from '../../content/career';
import { EnergyDiagram } from './EnergyDiagram';
import { LevelPanel } from './LevelPanel';
import { LevelSelector } from './LevelSelector';
import styles from './CareerExplorer.module.css';

export interface CareerExplorerProps {
  stations: readonly CareerStation[];
  initialLevel?: Level;
}

export function CareerExplorer({
  stations,
  initialLevel,
}: CareerExplorerProps) {
  const [selectedLevel, setSelectedLevel] = useState<Level>(initialLevel ?? 1);
  const levels = stations.map((_, index) => index + 1);

  return (
    <div className={styles.explorer}>
      <figure className={styles.figure}>
        <EnergyDiagram
          levels={levels}
          selectedLevel={selectedLevel}
          onSelect={setSelectedLevel}
          className={styles.diagram}
        />
      </figure>
      <div className={styles.side}>
        <LevelPanel stations={stations} selectedLevel={selectedLevel} />
        <LevelSelector
          stations={stations}
          selectedLevel={selectedLevel}
          onSelect={setSelectedLevel}
        />
      </div>
    </div>
  );
}
