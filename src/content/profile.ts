export interface FooterLink {
  readonly label: string;
  readonly href: string;
}

export interface Profile {
  readonly pageTitle: string;
  readonly pageDescription: string;
  readonly formulaLine: string;
  readonly name: string;
  readonly subtitle: string;
  readonly links: readonly FooterLink[];
  readonly loginLink: string;
}

export const profile: Profile = {
  pageTitle: 'Matthias – Teilchen im Kasten',
  pageDescription:
    'Matthias – Softwareentwickler, Dr. rer. nat. in theoretischer Chemie. Sein Werdegang als Energieniveaus eines Teilchens im Kasten.',
  formulaLine: 'Ĥψₙ = Eₙψₙ · Eₙ = n²h² / 8mL²',
  name: 'Matthias',
  subtitle: 'Softwareentwickler · Dr. rer. nat. in theoretischer Chemie',
  links: [
    { label: 'GitHub', href: '[GITHUB-URL]' },
    { label: 'Mail', href: 'mailto:[MAIL-ADRESSE]' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/matthias-polkehn-742318438/',
    },
  ],
  loginLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
};
