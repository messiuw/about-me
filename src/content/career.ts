// Personal content: not covered by the MIT license of this repository.
// All rights reserved. See LICENSE.

export type Level = number; // 1-based

export interface CareerStation {
  readonly tag: string;
  readonly period: string;
  readonly title: string;
  readonly text: string;
}

export const careerStations: readonly CareerStation[] = [
  {
    tag: 'Studium',
    period: '2007 – 2012',
    title: 'Chemie an der Goethe-Universität Frankfurt',
    text: 'Bachelor (2007 – 2011) und Master (2011 – 2012) in Chemie. Die Grundlage für alles Weitere: Probleme analytisch zerlegen, Modelle bilden und Ergebnisse sauber belegen.',
  },
  {
    tag: 'Promotion',
    period: '2013 – 2017',
    title: 'Dr. phil. nat. in Theoretischer Chemie',
    text: 'Promotion in Theoretischer Chemie an der Goethe-Universität Frankfurt, Thema: Molecular-Level Approaches to Photosensitive Nanostructured Materials: High-Dimensional Quantum Dynamics and Kinetic Monte Carlo Simulations. Wissenschaftliches Arbeiten mit mathematischen Modellen – abstrahieren, formalisieren, überprüfen.',
  },
  {
    tag: '2017–2022',
    period: '2017 – 2022',
    title: 'Software Specialist, später Senior Software Specialist',
    text: 'Einstieg in die Java-Entwicklung einer Anwendung zur Erstellung und Emission strukturierter Produkte, auf Client- und Serverseite: Schnittstellen zu Aufsichtsbehörden und ein automatisierterer Workflow (Straight Through Processing), um manuelle Eingriffe zu reduzieren. Nach einem Jahr zum Senior befördert. Außerdem ein neues Angular-Reporting-Tool für Ad-hoc-Reports in Echtzeit, samt REST-Schnittstellen und erweitertem Login im Backend.',
  },
  {
    tag: '2022–2025',
    period: '2022 – 2025',
    title: 'Senior Software Ingenieur',
    text: 'Full-Stack-Entwicklung für das bankfachliche Umfeld: Online-Banking, Brokerage sowie Kunden- und Beraterprozesse, unter anderem papierlose Antragsstrecken und Echtzeitzahlungen. Von der Anforderung über Umsetzungskonzept und Aufwandsschätzung bis zu Tests, Code Reviews und Auslieferung – dazu Einarbeitung neuer Kollegen und Mitarbeit in der Frontend-Community.',
  },
  {
    tag: 'seit 2025',
    period: 'seit 2025',
    title: 'Senior Software Entwickler',
    text: 'Architektur und Weiterentwicklung der unternehmenseigenen KI-Plattform: Sprachmodelle werden kontrolliert an bestehende Fachanwendungen angebunden – mit Rechteprüfung, serverseitigen Zugriffskontrollen und unterbrechbaren Abläufen zwischen Server und Client. Dazu KI-gestützte Dokumentenverarbeitung mit OCR, Werkzeuge für Daten- und Reporting-Zugriff und ein konfigurierbares React-Dashboard.',
  },
];
