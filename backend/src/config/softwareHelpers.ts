// Helper functions for software integration
import { SOFTWARE_FIELD_DEFINITIONS, type SoftwareConfigField } from './softwareConfig';

// Map software IDs to their names (imported from frontend catalog)
export function getSoftwareName(softwareId: string): string {
  const SOFTWARE_NAMES: Record<string, string> = {
    'ff-agent': 'FF-Agent',
    'alamos': 'ALAMOS FE2',
    'divera': 'DIVERA 24/7',
    'groupalarm': 'GroupAlarm',
    'fireboard': 'Fireboard',
    'rescuetablet': 'rescueTABLET',
    'lardis-one': 'LARDIS:ONE',
    'bosmon': 'BosMon',
    'wasserkarte': 'Wasserkarte.info',
    'sybos': 'SyBOS',
    'mp-feuer': 'MP-Feuer',
    'feueron': 'Dragerware.ZMS FeuerON',
    'fireplan': 'Fireplan',
    'eurocommand': 'Eurocommand',
    'tetracontrol': 'TETRAcontrol',
    'edp': 'EDP',
    'microsoft-365': 'Microsoft 365',
    'sharepoint': 'SharePoint',
    'google-workspace': 'Google Workspace',
    'nextcloud': 'Nextcloud',
  };
  return SOFTWARE_NAMES[softwareId] || softwareId;
}

// Get field definitions for a software
export function getSoftwareFields(softwareId: string): SoftwareConfigField[] {
  return SOFTWARE_FIELD_DEFINITIONS[softwareId] || [];
}

// Validate software configuration
export function validateSoftwareConfig(softwareId: string, config: Record<string, any>): { valid: boolean; errors: string[] } {
  const fields = getSoftwareFields(softwareId);
  const errors: string[] = [];

  for (const field of fields) {
    if (field.required && !config[field.name]) {
      errors.push(`${field.label} ist erforderlich`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
