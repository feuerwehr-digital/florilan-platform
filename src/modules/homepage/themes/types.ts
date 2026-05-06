import type { ReactElement } from 'react';

export interface ThemeComponentProps {
  compact?: boolean;
}

export type ThemeComponent = (props: ThemeComponentProps) => ReactElement;

export const THEME_SAMPLE = {
  organization: 'Freiwillige Feuerwehr Ebenhausen-Schäftlarn',
  claim: 'Retten. Löschen. Bergen. Schützen.',
  stats: [
    { label: 'Aktive Mitglieder', value: '64' },
    { label: 'Einsätze in 2026', value: '112' },
    { label: 'Fahrzeuge', value: '9' },
  ],
  highlights: [
    'Tag der offenen Tür am 27. Mai',
    'Neue TS8/8 im Löschfahrzeug in Dienst gestellt',
    'Jugendfeuerwehr startet neue Ausbildungsrunde',
  ],
};
