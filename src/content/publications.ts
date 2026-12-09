// Personal content: not covered by the MIT license of this repository.
// All rights reserved. See LICENSE.

export interface Dissertation {
  readonly title: string;
  readonly university: string;
  readonly year: number;
  readonly url: string;
  readonly linkLabel: string;
}

export interface Article {
  readonly authors: readonly string[];
  readonly title: string;
  readonly journal: string;
  readonly volume: string;
  readonly pages: string;
  readonly year: number;
  readonly doi: string;
}

export interface PublicationsContent {
  readonly pageTitle: string;
  readonly pageDescription: string;
  readonly formulaLine: string;
  readonly heading: string;
  readonly homeLinkLabel: string;
  readonly dissertationHeading: string;
  readonly articlesHeading: string;
  readonly dissertation: Dissertation;
  readonly articles: readonly Article[];
}

export const ownAuthorName = 'M. Polkehn';

export const doiUrl = (doi: string): string => `https://doi.org/${doi}`;

// Maintained by hand, newest first. Bibliographic data checked against Crossref.
export const publications: PublicationsContent = {
  pageTitle: 'Publikationen – Matthias',
  pageDescription:
    'Publikationen und Dissertation von Matthias Polkehn aus der Theoretischen Chemie.',
  formulaLine: 'iℏ ∂Ψ/∂t = ĤΨ',
  heading: 'Publikationen',
  homeLinkLabel: 'Zur Startseite',
  dissertationHeading: 'Dissertation',
  articlesHeading: 'Fachartikel',
  dissertation: {
    title:
      'Molecular-Level Approaches to Photosensitive Nanostructured Materials: High-Dimensional Quantum Dynamics and Kinetic Monte Carlo Simulations',
    university: 'Goethe-Universität Frankfurt',
    year: 2017,
    url: 'https://publikationen.ub.uni-frankfurt.de/frontdoor/index/index/docId/44393',
    linkLabel: 'Publikationsserver der UB Frankfurt',
  },
  articles: [
    {
      authors: [
        'W. Popp',
        'M. Polkehn',
        'K. H. Hughes',
        'R. Martinazzo',
        'I. Burghardt',
      ],
      title:
        'Vibronic coupling models for donor-acceptor aggregates using an effective-mode scheme: Application to mixed Frenkel and charge-transfer excitons in oligothiophene aggregates',
      journal: 'J. Chem. Phys.',
      volume: '150',
      pages: '244114',
      year: 2019,
      doi: '10.1063/1.5100529',
    },
    {
      authors: ['W. Popp', 'M. Polkehn', 'R. Binder', 'I. Burghardt'],
      title:
        'Coherent Charge Transfer Exciton Formation in Regioregular P3HT: A Quantum Dynamical Study',
      journal: 'J. Phys. Chem. Lett.',
      volume: '10',
      pages: '3326–3332',
      year: 2019,
      doi: '10.1021/acs.jpclett.9b01105',
    },
    {
      authors: ['M. Polkehn', 'H. Tamura', 'I. Burghardt'],
      title:
        'Impact of charge-transfer excitons in regioregular polythiophene on the charge separation at polythiophene-fullerene heterojunctions',
      journal: 'J. Phys. B',
      volume: '51',
      pages: '014003',
      year: 2018,
      doi: '10.1088/1361-6455/aa93d0',
    },
    {
      authors: ['M. Polkehn', 'P. Eisenbrandt', 'H. Tamura', 'I. Burghardt'],
      title:
        'Quantum dynamical studies of ultrafast charge separation in nanostructured organic polymer materials: Effects of vibronic interactions and molecular packing',
      journal: 'Int. J. Quantum Chem.',
      volume: '118',
      pages: 'e25502',
      year: 2018,
      doi: '10.1002/qua.25502',
    },
    {
      authors: ['R. Binder', 'M. Polkehn', 'T. Ma', 'I. Burghardt'],
      title:
        'Ultrafast exciton migration in an HJ-aggregate: Potential surfaces and quantum dynamics',
      journal: 'Chem. Phys.',
      volume: '482',
      pages: '16–26',
      year: 2017,
      doi: '10.1016/j.chemphys.2016.09.037',
    },
    {
      authors: [
        'L. Liu',
        'P. Eisenbrandt',
        'T. Roland',
        'M. Polkehn',
        'P.-O. Schwartz',
        'K. Bruchlos',
        'B. Omiecienski',
        'S. Ludwigs',
        'N. Leclerc',
        'E. Zaborova',
        'J. Léonard',
        'S. Méry',
        'I. Burghardt',
        'S. Haacke',
      ],
      title:
        'Controlling charge separation and recombination by chemical design in donor–acceptor dyads',
      journal: 'Phys. Chem. Chem. Phys.',
      volume: '18',
      pages: '18536–18548',
      year: 2016,
      doi: '10.1039/C6CP00644B',
    },
    {
      authors: [
        'M. Polkehn',
        'H. Tamura',
        'P. Eisenbrandt',
        'S. Haacke',
        'S. Méry',
        'I. Burghardt',
      ],
      title:
        'Molecular Packing Determines Charge Separation in a Liquid Crystalline Bisthiophene–Perylene Diimide Donor–Acceptor Material',
      journal: 'J. Phys. Chem. Lett.',
      volume: '7',
      pages: '1327–1334',
      year: 2016,
      doi: '10.1021/acs.jpclett.6b00277',
    },
    {
      authors: [
        'M. Polkehn',
        'P. Eisenbrandt',
        'H. Tamura',
        'S. Haacke',
        'S. Méry',
        'I. Burghardt',
      ],
      title:
        'Ultrafast excitonic and charge transfer dynamics in nanostructured organic polymer materials',
      journal: 'Proc. SPIE',
      volume: '9884',
      pages: '98840O',
      year: 2016,
      doi: '10.1117/12.2230314',
    },
    {
      authors: [
        'A. Dreuw',
        'M. Polkehn',
        'R. Binder',
        'A. Heckel',
        'S. Knippenberg',
      ],
      title:
        'Computational design of improved two-photon active caging compounds based on nitrodibenzofuran',
      journal: 'J. Comput. Chem.',
      volume: '33',
      pages: '1797–1805',
      year: 2012,
      doi: '10.1002/jcc.23007',
    },
  ],
};
