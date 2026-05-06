export interface ModuleLifecycleDefinition {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  setupRoute: string;
  settingsRoute: string;
  setupLabel: string;
  settingsLabel: string;
  firstSetupRequired: boolean;
  setupSummary: string;
  settingsSummary: string;
}

export const MODULE_LIFECYCLE: Record<string, ModuleLifecycleDefinition> = {
  homepage: {
    id: 'homepage',
    name: 'Homepage',
    description: 'Öffentliche Website, CMS, News und Termine',
    color: '#10B981',
    icon: '🌐',
    setupRoute: '/admin/module/homepage',
    settingsRoute: '/admin/module/homepage',
    setupLabel: 'Website einrichten',
    settingsLabel: 'Website-Einstellungen',
    firstSetupRequired: true,
    setupSummary: 'Template wählen, Sektionen aktivieren und Reihenfolge festlegen.',
    settingsSummary: 'Design, Inhalte und Veröffentlichungsregeln anpassen.',
  },
  intern: {
    id: 'intern',
    name: 'Mitgliederbereich',
    description: 'Dashboard für Mitglieder, Termine und Hinweise',
    color: '#3B82F6',
    icon: '👥',
    setupRoute: '/admin/module/intern',
    settingsRoute: '/admin/module/intern',
    setupLabel: 'Mitgliederbereich einrichten',
    settingsLabel: 'Mitgliederbereich-Einstellungen',
    firstSetupRequired: true,
    setupSummary: 'Startansicht, Widgets und Sichtbarkeit konfigurieren.',
    settingsSummary: 'Kacheln, Termine und Standard-Bausteine verwalten.',
  },
  geraetewart: {
    id: 'geraetewart',
    name: 'Gerätewartung',
    description: 'Fahrzeuge, Geräte, Prüffristen und Import',
    color: '#F59E0B',
    icon: '🚙',
    setupRoute: '/admin/module/geraetewart',
    settingsRoute: '/admin/module/geraetewart',
    setupLabel: 'Gerätewartung einrichten',
    settingsLabel: 'Gerätewartung-Einstellungen',
    firstSetupRequired: true,
    setupSummary: 'Importquelle, Prüfintervalle und Kategorien vorbereiten.',
    settingsSummary: 'SyBOS-Verbindung und Wartungsregeln anpassen.',
  },
  verwaltung: {
    id: 'verwaltung',
    name: 'Verwaltung',
    description: 'Mitglieder, Stunden, Zertifikate und Synchronisation',
    color: '#8B5CF6',
    icon: '📋',
    setupRoute: '/admin/module/verwaltung',
    settingsRoute: '/admin/module/verwaltung',
    setupLabel: 'Verwaltung einrichten',
    settingsLabel: 'Verwaltungs-Einstellungen',
    firstSetupRequired: true,
    setupSummary: 'Datenquelle, Rollen und Startdaten festlegen.',
    settingsSummary: 'Import- und Synchronisationsregeln verwalten.',
  },
  kleiderwart: {
    id: 'kleiderwart',
    name: 'Kleiderwart',
    description: 'Ausrüstung, Ausgabe und Bestände',
    color: '#EC4899',
    icon: '👕',
    setupRoute: '/admin/module/kleiderwart',
    settingsRoute: '/admin/module/kleiderwart',
    setupLabel: 'Kleiderwart einrichten',
    settingsLabel: 'Kleiderwart-Einstellungen',
    firstSetupRequired: true,
    setupSummary: 'Inventar-Klassen und Ausgabeprozesse definieren.',
    settingsSummary: 'Bestandsregeln und Ausgabevorlagen verwalten.',
  },
  atemschutz: {
    id: 'atemschutz',
    name: 'Atemschutz',
    description: 'AGT-Verwaltung, G26 und Übungsnachweise',
    color: '#06B6D4',
    icon: '🦺',
    setupRoute: '/admin/module/atemschutz',
    settingsRoute: '/admin/module/atemschutz',
    setupLabel: 'Atemschutz einrichten',
    settingsLabel: 'Atemschutz-Einstellungen',
    firstSetupRequired: true,
    setupSummary: 'Prüffristen, Fristenwarnungen und Gruppen festlegen.',
    settingsSummary: 'AGT-Regeln und Prüfzyklen anpassen.',
  },
};

export function getModuleLifecycle(moduleId: string): ModuleLifecycleDefinition | undefined {
  return MODULE_LIFECYCLE[moduleId];
}
