// Personal content: not covered by the MIT license of this repository.
// All rights reserved. See LICENSE.

export interface FooterLink {
  readonly label: string;
  readonly href: string;
}

export interface NotFoundContent {
  readonly pageTitle: string;
  readonly pageDescription: string;
  readonly formulaLine: string;
  readonly heading: string;
  readonly text: string;
  readonly homeLinkLabel: string;
}

export interface Profile {
  readonly pageTitle: string;
  readonly pageDescription: string;
  readonly formulaLine: string;
  readonly name: string;
  readonly subtitle: string;
  readonly links: readonly FooterLink[];
  readonly loginLink: string;
  readonly notFound: NotFoundContent;
}

export const profile: Profile = {
  pageTitle: 'matthias.dev',
  pageDescription:
    'Matthias – Softwareentwickler, Dr. phil. nat. in theoretischer Chemie. Sein Werdegang als Energieniveaus eines Teilchens im Kasten.',
  formulaLine: 'Ĥψₙ = Eₙψₙ · Eₙ = n²h² / 8mL²',
  name: 'Matthias Polkehn',
  subtitle: 'Softwareentwickler · Dr. phil. nat. in theoretischer Chemie',
  links: [
    { label: 'Publikationen', href: '/publikationen/' },
    { label: 'GitHub', href: 'https://github.com/messiuw' },
    { label: 'Mail', href: 'mailto:mpolkehn@gmx.net' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/matthias-polkehn-742318438/',
    },
  ],
  loginLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  notFound: {
    pageTitle: 'Seite nicht gefunden – Matthias',
    pageDescription:
      'Diese Seite existiert nicht. Zurück zur Startseite von Matthias.',
    formulaLine: 'ψ(x) = 0 außerhalb des Kastens',
    heading: 'Seite nicht gefunden',
    text: 'Unter dieser Adresse gibt es nichts zu sehen.',
    homeLinkLabel: 'Zur Startseite',
  },
};
