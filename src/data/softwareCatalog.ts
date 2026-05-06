import type { LucideIcon } from 'lucide-react';
import {
  BellRing,
  Map,
  Radio,
  Shield,
  Users,
} from 'lucide-react';

export interface SoftwareItem {
  id: string;
  name: string;
  description: string;
  logoText: string;
  logoUrl?: string;
  color: string;
  tags: string[];
  recommendedModules: string[];
}

export interface SoftwareCategory {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  items: SoftwareItem[];
}

export const SOFTWARE_CATALOG: SoftwareCategory[] = [
  {
    id: 'alarmierung',
    name: 'Alarmierung & Kommunikation',
    description: 'Digitale Alarmierung, Rueckmeldungen und Personalverfuegbarkeit.',
    icon: BellRing,
    color: '#ef4444',
    items: [
      {
        id: 'ff-agent',
        name: 'FF-Agent',
        description: 'Alarmierung, Fahrzeugstatus und Mitglieder-Sync für Feuerwehren.',
        logoText: 'FFA',
        logoUrl: 'https://logo.clearbit.com/ff-agent.com',
        color: '#dc2626',
        tags: ['alarmierung', 'status', 'mitglieder', 'push'],
        recommendedModules: ['intern', 'verwaltung'],
      },
      {
        id: 'alamos',
        name: 'ALAMOS FE2',
        description: 'Alarmierung, Einsatzbenachrichtigung und Team-Kommunikation.',
        logoText: 'AL',
        logoUrl: 'https://logo.clearbit.com/alamos.gmbh',
        color: '#f97316',
        tags: ['alarmierung', 'einsatz', 'kommunikation'],
        recommendedModules: ['intern'],
      },
      {
        id: 'divera',
        name: 'DIVERA 24/7',
        description: 'Alarmierung, Verfügbarkeit, Rückmeldungen und Einsatzgruppen.',
        logoText: 'D24',
        logoUrl: 'https://logo.clearbit.com/divera247.com',
        color: '#b91c1c',
        tags: ['alarmierung', 'verfuegbarkeit', 'gruppen'],
        recommendedModules: ['intern'],
      },
      {
        id: 'groupalarm',
        name: 'GroupAlarm',
        description: 'Gruppenalarmierung und Benachrichtigung für Organisationen.',
        logoText: 'GA',
        logoUrl: 'https://logo.clearbit.com/groupalarm.com',
        color: '#16a34a',
        tags: ['alarmierung', 'nachrichten', 'gruppen'],
        recommendedModules: ['intern'],
      },
    ],
  },
  {
    id: 'einsatz',
    name: 'Einsatzfuehrung & Lage',
    description: 'Lagefuehrung, Alarmmonitor, Navigation und Einsatzunterstuetzung.',
    icon: Map,
    color: '#0ea5e9',
    items: [
      {
        id: 'fireboard',
        name: 'Fireboard',
        description: 'Digitale Einsatzfuehrung und Lageunterstuetzung fuer BOS.',
        logoText: 'FB',
        logoUrl: 'https://logo.clearbit.com/fireboard.net',
        color: '#2563eb',
        tags: ['einsatz', 'lage', 'alarmmonitor', 'fuehrung'],
        recommendedModules: ['intern'],
      },
      {
        id: 'rescuetablet',
        name: 'rescueTABLET',
        description: 'Einsatzunterstuetzung und mobile Lageinformationen im Fahrzeug.',
        logoText: 'RT',
        logoUrl: 'https://logo.clearbit.com/rescuetablet.de',
        color: '#0891b2',
        tags: ['einsatz', 'tablet', 'lage', 'fahrzeug'],
        recommendedModules: ['intern', 'geraetewart'],
      },
      {
        id: 'lardis-one',
        name: 'LARDIS:ONE',
        description: 'Einsatznavigation, Funk- und Statusunterstuetzung fuer Einsatzfahrzeuge.',
        logoText: 'L1',
        logoUrl: 'https://logo.clearbit.com/lardis-one.de',
        color: '#0f766e',
        tags: ['navigation', 'funk', 'status', 'fahrzeug'],
        recommendedModules: ['intern', 'geraetewart'],
      },
      {
        id: 'bosmon',
        name: 'BosMon',
        description: 'Empfang, Weiterleitung und Monitoring von BOS-Meldungen.',
        logoText: 'BM',
        logoUrl: 'https://logo.clearbit.com/bosmon.de',
        color: '#0284c7',
        tags: ['bos', 'meldungen', 'schnittstelle', 'monitoring'],
        recommendedModules: ['intern'],
      },
      {
        id: 'wasserkarte',
        name: 'Wasserkarte.info',
        description: 'Hydranten- und Wasserentnahmestellen fuer die Einsatzplanung.',
        logoText: 'WK',
        logoUrl: 'https://logo.clearbit.com/wasserkarte.info',
        color: '#06b6d4',
        tags: ['hydranten', 'wasser', 'karte', 'einsatz'],
        recommendedModules: ['intern'],
      },
    ],
  },
  {
    id: 'verwaltung',
    name: 'Feuerwehrverwaltung',
    description: 'Mitglieder, Lehrgaenge, Dokumentation und Verwaltungsprozesse.',
    icon: Users,
    color: '#8b5cf6',
    items: [
      {
        id: 'sybos',
        name: 'SyBOS',
        description: 'Verwaltungs- und Geraeteplattform mit Importen und Datenpflege.',
        logoText: 'SB',
        logoUrl: '/logos/sybos.svg',
        color: '#d97706',
        tags: ['verwaltung', 'geraete', 'mitglieder', 'import'],
        recommendedModules: ['verwaltung', 'geraetewart'],
      },
      {
        id: 'mp-feuer',
        name: 'MP-Feuer',
        description: 'Feuerwehrverwaltung und Datenaustausch aus dem MP-BOS-Umfeld.',
        logoText: 'MP',
        logoUrl: '/logos/mp-feuer.svg',
        color: '#7c3aed',
        tags: ['verwaltung', 'mitglieder', 'daten'],
        recommendedModules: ['verwaltung'],
      },
      {
        id: 'feueron',
        name: 'Dragerware.ZMS FeuerON',
        description: 'Verwaltung und Stammdatenplattform fuer Feuerwehren.',
        logoText: 'FO',
        logoUrl: '/logos/feueron.svg',
        color: '#14b8a6',
        tags: ['verwaltung', 'mitglieder', 'stammdaten'],
        recommendedModules: ['verwaltung'],
      },
      {
        id: 'fireplan',
        name: 'Fireplan',
        description: 'Planung, Verfuegbarkeit und Organisationsstruktur fuer Feuerwehren.',
        logoText: 'FP',
        logoUrl: '/logos/fireplan.svg',
        color: '#0ea5e9',
        tags: ['planung', 'verwaltung', 'verfuegbarkeit'],
        recommendedModules: ['intern', 'verwaltung'],
      },
    ],
  },
  {
    id: 'leitstelle',
    name: 'Leitstelle & BOS-Schnittstellen',
    description: 'Leitstellenintegration und BOS-spezifische Datenanbindung.',
    icon: Radio,
    color: '#22c55e',
    items: [
      {
        id: 'eurocommand',
        name: 'Eurocommand',
        description: 'Einsatzfuehrungssoftware mit BOS-Fokus und Leitstellenanbindung.',
        logoText: 'EC',
        logoUrl: '/logos/eurocommand.svg',
        color: '#15803d',
        tags: ['leitstelle', 'einsatzfuehrung', 'bos'],
        recommendedModules: ['intern'],
      },
      {
        id: 'tetracontrol',
        name: 'TETRAcontrol',
        description: 'Schnittstelle fuer TETRA-/Pager- und Alarmierungsprozesse.',
        logoText: 'TC',
        logoUrl: '/logos/tetracontrol.svg',
        color: '#16a34a',
        tags: ['tetra', 'pager', 'alarmierung', 'schnittstelle'],
        recommendedModules: ['intern'],
      },
      {
        id: 'edp',
        name: 'EDP',
        description: 'Einsatzleitsoftware fuer BOS-Leitstellenumfelder.',
        logoText: 'EDP',
        logoUrl: '/logos/edp.svg',
        color: '#22c55e',
        tags: ['leitstelle', 'einsatzleitsoftware', 'bos'],
        recommendedModules: ['intern'],
      },
    ],
  },
  {
    id: 'basis',
    name: 'Basis-IT (optional)',
    description: 'Hauefige Grundsysteme rund um Dokumente und Zusammenarbeit.',
    icon: Shield,
    color: '#3b82f6',
    items: [
      {
        id: 'microsoft-365',
        name: 'Microsoft 365',
        description: 'Office, Teams und SharePoint fuer den Feuerwehr-Alltag.',
        logoText: 'M365',
        logoUrl: 'https://logo.clearbit.com/microsoft.com',
        color: '#0078d4',
        tags: ['office', 'teams', 'zusammenarbeit'],
        recommendedModules: ['intern', 'verwaltung'],
      },
      {
        id: 'sharepoint',
        name: 'SharePoint',
        description: 'Dokumentenablage und Teamseiten, oft als Teil von M365.',
        logoText: 'SP',
        logoUrl: 'https://logo.clearbit.com/sharepoint.com',
        color: '#2563eb',
        tags: ['dokumente', 'm365', 'teamseiten'],
        recommendedModules: ['intern', 'verwaltung'],
      },
      {
        id: 'google-workspace',
        name: 'Google Workspace',
        description: 'Mail, Kalender und Dokumente, teils in kleineren Wehren genutzt.',
        logoText: 'GW',
        logoUrl: 'https://logo.clearbit.com/workspace.google.com',
        color: '#ea4335',
        tags: ['mail', 'kalender', 'dokumente'],
        recommendedModules: ['intern', 'verwaltung'],
      },
      {
        id: 'nextcloud',
        name: 'Nextcloud',
        description: 'Self-hosted Dateien und gemeinsame Kalender/Kontakte.',
        logoText: 'NC',
        logoUrl: 'https://cdn.simpleicons.org/nextcloud',
        color: '#0ea5e9',
        tags: ['dateien', 'self-hosted', 'cloud'],
        recommendedModules: ['intern'],
      },
    ],
  },
];

export function getAllSoftwareItems(): SoftwareItem[] {
  return SOFTWARE_CATALOG.flatMap(category => category.items);
}