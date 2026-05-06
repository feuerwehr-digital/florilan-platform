// Software integration field definitions
// Each software can have custom configuration fields

export interface SoftwareConfigField {
  name: string;
  label: string;
  type: 'text' | 'password' | 'email' | 'url' | 'number' | 'select' | 'textarea';
  required: boolean;
  placeholder?: string;
  description?: string;
  options?: { label: string; value: string }[];
  encrypted?: boolean; // For sensitive fields like API keys
}

export interface SoftwareIntegration {
  id: string;
  software_id: string;
  software_name: string;
  enabled: boolean;
  config: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface SoftwareConfigMetadata {
  software_id: string;
  fields: SoftwareConfigField[];
}

// Software-specific field definitions
export const SOFTWARE_FIELD_DEFINITIONS: Record<string, SoftwareConfigField[]> = {
  'ff-agent': [
    {
      name: 'ordGuid',
      label: 'Organisation GUID',
      type: 'text',
      required: true,
      placeholder: 'z.B. 123e4567-e89b-12d3-a456-426614174000',
      description: 'Die eindeutige Organisations-ID von FF-Agent',
    },
    {
      name: 'apiKey',
      label: 'API Schlüssel',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'Geheim API Key für die Verbindung',
    },
    {
      name: 'syncInterval',
      label: 'Sync-Intervall (Sekunden)',
      type: 'number',
      required: false,
      placeholder: '300',
      description: 'Wie oft Daten synchronisiert werden (default: 300s)',
    },
  ],
  'alamos': [
    {
      name: 'apiUrl',
      label: 'API URL',
      type: 'url',
      required: true,
      placeholder: 'https://api.alamos.de',
      description: 'Base URL der ALAMOS API',
    },
    {
      name: 'clientId',
      label: 'Client ID',
      type: 'text',
      required: true,
      description: 'OAuth Client ID',
    },
    {
      name: 'clientSecret',
      label: 'Client Secret',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'OAuth Client Secret',
    },
  ],
  'divera': [
    {
      name: 'apiKey',
      label: 'API Schlüssel',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'DIVERA 24/7 API Key',
    },
    {
      name: 'organizationId',
      label: 'Organisations-ID',
      type: 'text',
      required: true,
      description: 'Eindeutige ID der Organisation in DIVERA',
    },
  ],
  'groupalarm': [
    {
      name: 'apiKey',
      label: 'API Schlüssel',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'GroupAlarm API Key',
    },
    {
      name: 'organizationId',
      label: 'Organisations-ID',
      type: 'text',
      required: true,
      description: 'GroupAlarm Organisations-Identifier',
    },
  ],
  'fireboard': [
    {
      name: 'apiToken',
      label: 'API Token',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'Fireboard API Access Token',
    },
    {
      name: 'stationId',
      label: 'Wachen-ID',
      type: 'text',
      required: true,
      description: 'Eindeutige Wachen-ID in Fireboard',
    },
  ],
  'rescuetablet': [
    {
      name: 'serverUrl',
      label: 'Server URL',
      type: 'url',
      required: true,
      placeholder: 'https://rescuetablet.example.com',
      description: 'rescueTABLET Server Adresse',
    },
    {
      name: 'username',
      label: 'Benutzername',
      type: 'text',
      required: true,
      description: 'Anmeldename für rescueTABLET',
    },
    {
      name: 'password',
      label: 'Passwort',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'rescueTABLET Passwort',
    },
  ],
  'lardis-one': [
    {
      name: 'licenseKey',
      label: 'Lizenznummer',
      type: 'text',
      required: true,
      description: 'LARDIS:ONE Lizenznummer',
    },
    {
      name: 'dispatcherId',
      label: 'Dispatcher ID',
      type: 'text',
      required: true,
      description: 'Zugeordnete Dispatcher-ID',
    },
  ],
  'bosmon': [
    {
      name: 'dataFeedUrl',
      label: 'Daten-Feed URL',
      type: 'url',
      required: true,
      placeholder: 'https://bosmon.example.com/feed',
      description: 'BOS-Meldungs-Feed Adresse',
    },
    {
      name: 'apiKey',
      label: 'API Schlüssel',
      type: 'password',
      required: false,
      encrypted: true,
      description: 'Optionaler API Key für authentifizierte Feeds',
    },
  ],
  'wasserkarte': [
    {
      name: 'regionCode',
      label: 'Region/Bundesland',
      type: 'select',
      required: true,
      description: 'Wasserkarte Region',
      options: [
        { label: 'Baden-Württemberg', value: 'bw' },
        { label: 'Bayern', value: 'by' },
        { label: 'Berlin', value: 'be' },
        { label: 'Brandenburg', value: 'bb' },
        { label: 'Bremen', value: 'hb' },
        { label: 'Hamburg', value: 'hh' },
        { label: 'Hessen', value: 'he' },
        { label: 'Mecklenburg-Vorpommern', value: 'mv' },
        { label: 'Niedersachsen', value: 'ni' },
        { label: 'Nordrhein-Westfalen', value: 'nw' },
        { label: 'Rheinland-Pfalz', value: 'rp' },
        { label: 'Saarland', value: 'sl' },
        { label: 'Sachsen', value: 'sn' },
        { label: 'Sachsen-Anhalt', value: 'st' },
        { label: 'Schleswig-Holstein', value: 'sh' },
        { label: 'Thüringen', value: 'th' },
      ],
    },
  ],
  'sybos': [
    {
      name: 'exportUrl',
      label: 'Export-URL',
      type: 'url',
      required: true,
      placeholder: 'https://sybos.example.com/export',
      description: 'SyBOS Daten-Export Endpunkt',
    },
    {
      name: 'username',
      label: 'Benutzername',
      type: 'text',
      required: true,
      description: 'SyBOS Benutzer',
    },
    {
      name: 'password',
      label: 'Passwort',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'SyBOS Passwort',
    },
    {
      name: 'syncEnabled',
      label: 'Auto-Sync aktivieren',
      type: 'select',
      required: false,
      options: [
        { label: 'Ja', value: 'true' },
        { label: 'Nein', value: 'false' },
      ],
      description: 'Automatische Synchronisierung der Daten',
    },
  ],
  'mp-feuer': [
    {
      name: 'serverUrl',
      label: 'MP-BOS Server URL',
      type: 'url',
      required: true,
      placeholder: 'https://mpbos.example.com',
      description: 'MP-BOS Server Adresse',
    },
    {
      name: 'organizationKey',
      label: 'Organisations-Schlüssel',
      type: 'text',
      required: true,
      description: 'Eindeutiger Organisations-Identifikator',
    },
  ],
  'feueron': [
    {
      name: 'instanceUrl',
      label: 'Instanz URL',
      type: 'url',
      required: true,
      placeholder: 'https://feueron.example.com',
      description: 'FeuerON Instanz Adresse',
    },
    {
      name: 'apiUsername',
      label: 'API Benutzername',
      type: 'text',
      required: true,
      description: 'Benutzername für API-Zugriff',
    },
    {
      name: 'apiPassword',
      label: 'API Passwort',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'Passwort für API-Zugriff',
    },
  ],
  'fireplan': [
    {
      name: 'tenantId',
      label: 'Mandanten-ID',
      type: 'text',
      required: true,
      description: 'Fireplan Mandanten-Identifikator',
    },
    {
      name: 'apiKey',
      label: 'API Schlüssel',
      type: 'password',
      required: true,
      encrypted: true,
      description: 'Fireplan API Schlüssel',
    },
  ],
  'eurocommand': [
    {
      name: 'connectorUrl',
      label: 'Connector URL',
      type: 'url',
      required: true,
      placeholder: 'https://eurocommand.example.com',
      description: 'Eurocommand Connector Adresse',
    },
    {
      name: 'facilityId',
      label: 'Einrichtungs-ID',
      type: 'text',
      required: true,
      description: 'Eindeutige ID der Einrichtung',
    },
  ],
  'tetracontrol': [
    {
      name: 'webserverUrl',
      label: 'Webserver URL',
      type: 'url',
      required: false,
      placeholder: 'https://tetracontrol.example.com',
      description: 'TETRAcontrol Webserver (optional)',
    },
    {
      name: 'configFile',
      label: 'Konfigurationspfad',
      type: 'text',
      required: false,
      placeholder: '/etc/tetracontrol/config.xml',
      description: 'Lokaler Pfad zur TETRAcontrol Konfiguration',
    },
  ],
  'edp': [
    {
      name: 'dispatchCenterUrl',
      label: 'Leitstellen-URL',
      type: 'url',
      required: true,
      placeholder: 'https://edp.example.com',
      description: 'EDP Leitstellen-Schnittstelle',
    },
    {
      name: 'facilityCode',
      label: 'Einrichtungs-Code',
      type: 'text',
      required: true,
      description: 'EDP Einrichtungs-Codierung',
    },
  ],
};
