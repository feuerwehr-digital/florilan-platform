// Website module onboarding data

export interface WebsiteSection {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'hero' | 'content' | 'interactive' | 'footer';
  optional: boolean;
}

export interface WebsiteTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  style: 'minimal' | 'modern' | 'playful' | 'professional';
  defaultSections: string[];
  primaryColor?: string;
  accentColor?: string;
}

export interface WebsiteThemeMeta {
  templateId: string;
  author: string;
  version: string;
  updatedAt: string;
  category: 'business' | 'community' | 'magazine' | 'modern';
  focus: string;
  previewTitle: string;
  previewText: string;
  features: string[];
}

export const WEBSITE_SECTIONS: Record<string, WebsiteSection> = {
  'hero-banner': {
    id: 'hero-banner',
    name: 'Hero-Banner',
    description: 'Großes Einstiegsbild mit Claim und Einsatzfokus',
    icon: '🔥',
    category: 'hero',
    optional: false,
  },
  'navigation-bar': {
    id: 'navigation-bar',
    name: 'Navigationsleiste',
    description: 'Klare Hauptnavigation für Besucher',
    icon: '🧭',
    category: 'hero',
    optional: false,
  },
  'about-us': {
    id: 'about-us',
    name: 'Über uns',
    description: 'Kurzprofil, Werte und Geschichte der Wehr',
    icon: '👨‍🚒',
    category: 'content',
    optional: false,
  },
  'news-feed': {
    id: 'news-feed',
    name: 'Aktuelle Nachrichten',
    description: 'Neuigkeiten aus Übungen und Einsätzen',
    icon: '📰',
    category: 'content',
    optional: true,
  },
  'events-calendar': {
    id: 'events-calendar',
    name: 'Termine & Veranstaltungen',
    description: 'Dienstplan, Übungen und öffentliche Termine',
    icon: '📅',
    category: 'content',
    optional: true,
  },
  'equipment-showcase': {
    id: 'equipment-showcase',
    name: 'Fahrzeuge & Geräte',
    description: 'Vorstellung des Fuhrparks und der Ausstattung',
    icon: '🚒',
    category: 'content',
    optional: true,
  },
  'members-section': {
    id: 'members-section',
    name: 'Team & Mitglieder',
    description: 'Vorstellung der Mannschaft und Ansprechpartner',
    icon: '👥',
    category: 'content',
    optional: true,
  },
  'volunteer-info': {
    id: 'volunteer-info',
    name: 'Mitmachen',
    description: 'Infos für Interessierte und Quereinsteiger',
    icon: '🤝',
    category: 'content',
    optional: true,
  },
  'image-gallery': {
    id: 'image-gallery',
    name: 'Bildergalerie',
    description: 'Einsatz- und Veranstaltungsfotos',
    icon: '📸',
    category: 'interactive',
    optional: true,
  },
  'contact-form': {
    id: 'contact-form',
    name: 'Kontaktformular',
    description: 'Direkter Draht zur Feuerwehr',
    icon: '✉️',
    category: 'interactive',
    optional: true,
  },
  'map-embed': {
    id: 'map-embed',
    name: 'Karte & Adresse',
    description: 'Standort und Anfahrt zum Feuerwehrhaus',
    icon: '📍',
    category: 'interactive',
    optional: true,
  },
  'newsletter-signup': {
    id: 'newsletter-signup',
    name: 'Newsletter',
    description: 'Neuigkeiten per E-Mail abonnieren',
    icon: '📨',
    category: 'interactive',
    optional: true,
  },
  'social-media': {
    id: 'social-media',
    name: 'Social Media Links',
    description: 'Verknüpfung zu euren Social-Kanälen',
    icon: '📱',
    category: 'interactive',
    optional: true,
  },
  'footer-info': {
    id: 'footer-info',
    name: 'Footer-Informationen',
    description: 'Kontakt, Notrufhinweis und Links',
    icon: 'ℹ️',
    category: 'footer',
    optional: false,
  },
  'footer-legal': {
    id: 'footer-legal',
    name: 'Rechtliches',
    description: 'Impressum und Datenschutz',
    icon: '⚖️',
    category: 'footer',
    optional: false,
  },
  'social-footer': {
    id: 'social-footer',
    name: 'Social Footer',
    description: 'Social Icons im Footer',
    icon: '🔗',
    category: 'footer',
    optional: true,
  },
  recruitment: {
    id: 'recruitment',
    name: 'Nachwuchswerbung',
    description: 'Jugendfeuerwehr und Einstiegsmöglichkeiten',
    icon: '🚀',
    category: 'content',
    optional: true,
  },
  training: {
    id: 'training',
    name: 'Schulungen',
    description: 'Aus- und Weiterbildungsangebote',
    icon: '🎓',
    category: 'content',
    optional: true,
  },
  incidents: {
    id: 'incidents',
    name: 'Einsatzberichte',
    description: 'Berichte und Rückblicke zu Einsätzen',
    icon: '🚨',
    category: 'content',
    optional: true,
  },
  history: {
    id: 'history',
    name: 'Historie',
    description: 'Chronik, Meilensteine und Tradition',
    icon: '🏛️',
    category: 'content',
    optional: true,
  },
  sponsors: {
    id: 'sponsors',
    name: 'Partner & Sponsoren',
    description: 'Unterstützer aus der Region',
    icon: '🏅',
    category: 'content',
    optional: true,
  },
  locations: {
    id: 'locations',
    name: 'Standorte',
    description: 'Wachen und Einsatzgebiete',
    icon: '🗺️',
    category: 'content',
    optional: true,
  },
  fleet: {
    id: 'fleet',
    name: 'Fuhrpark',
    description: 'Details zu Fahrzeugen und Beladung',
    icon: '🚒',
    category: 'content',
    optional: true,
  },
  testimonials: {
    id: 'testimonials',
    name: 'Stimmen aus der Wehr',
    description: 'Erfahrungsberichte von Mitgliedern',
    icon: '💬',
    category: 'interactive',
    optional: true,
  },
  donate: {
    id: 'donate',
    name: 'Spenden',
    description: 'Unterstützungsmöglichkeiten für Förderer',
    icon: '❤️',
    category: 'interactive',
    optional: true,
  },
  faq: {
    id: 'faq',
    name: 'FAQ',
    description: 'Häufige Fragen kurz beantwortet',
    icon: '❓',
    category: 'interactive',
    optional: true,
  },
  'video-heroic': {
    id: 'video-heroic',
    name: 'Video Hero',
    description: 'Dynamischer Einstieg mit Video',
    icon: '🎬',
    category: 'hero',
    optional: true,
  },
  'hero-carousel': {
    id: 'hero-carousel',
    name: 'Hero Karussell',
    description: 'Mehrere Slides für Startseite und Kampagnen',
    icon: '🎠',
    category: 'hero',
    optional: true,
  },
};

export const WEBSITE_TEMPLATES: WebsiteTemplate[] = [
  {
    id: 'live-homepage',
    name: 'Aktuelle Startseite',
    description: 'Exakte Kopie der derzeitigen Homepage mit derselben visuellen Sprache und Struktur.',
    thumbnail: '🎯',
    style: 'minimal',
    primaryColor: '#1f2937',
    accentColor: '#dc2626',
    defaultSections: [
      'navigation-bar',
      'hero-banner',
      'about-us',
      'news-feed',
      'events-calendar',
      'contact-form',
      'map-embed',
      'footer-info',
      'footer-legal',
    ],
  },
  {
    id: 'professional-modern',
    name: 'Professionell Modern',
    description: 'Ausgewogenes Layout für größere Wehren mit vielen Inhalten.',
    thumbnail: '🏢',
    style: 'professional',
    primaryColor: '#111827',
    accentColor: '#f97316',
    defaultSections: [
      'navigation-bar',
      'hero-banner',
      'about-us',
      'equipment-showcase',
      'members-section',
      'news-feed',
      'events-calendar',
      'image-gallery',
      'contact-form',
      'map-embed',
      'newsletter-signup',
      'social-media',
      'footer-info',
      'social-footer',
      'footer-legal',
    ],
  },
  {
    id: 'community-focused',
    name: 'Community Fokus',
    description: 'Starker Fokus auf Nachwuchs, Ehrenamt und lokale Nähe.',
    thumbnail: '👥',
    style: 'modern',
    primaryColor: '#065f46',
    accentColor: '#dc2626',
    defaultSections: [
      'navigation-bar',
      'hero-banner',
      'about-us',
      'recruitment',
      'volunteer-info',
      'training',
      'members-section',
      'events-calendar',
      'incidents',
      'news-feed',
      'image-gallery',
      'sponsors',
      'contact-form',
      'map-embed',
      'donate',
      'faq',
      'footer-info',
      'social-footer',
      'footer-legal',
    ],
  },
  {
    id: 'storytelling-narrative',
    name: 'Storytelling',
    description: 'Mehr Emotion durch Geschichten, Fotos und Einsatzberichte.',
    thumbnail: '📖',
    style: 'playful',
    primaryColor: '#7c3aed',
    accentColor: '#ec4899',
    defaultSections: [
      'navigation-bar',
      'hero-banner',
      'about-us',
      'incidents',
      'testimonials',
      'image-gallery',
      'equipment-showcase',
      'volunteer-info',
      'news-feed',
      'events-calendar',
      'contact-form',
      'map-embed',
      'social-media',
      'donate',
      'footer-info',
      'social-footer',
      'footer-legal',
    ],
  },
  {
    id: 'historic-tradition',
    name: 'Historie & Tradition',
    description: 'Traditioneller Auftritt mit Chronik, Vereinsgeschichte und regionaler Identität.',
    thumbnail: '🏛️',
    style: 'professional',
    primaryColor: '#292524',
    accentColor: '#b45309',
    defaultSections: [
      'navigation-bar',
      'hero-banner',
      'about-us',
      'history',
      'incidents',
      'fleet',
      'events-calendar',
      'image-gallery',
      'contact-form',
      'map-embed',
      'footer-info',
      'footer-legal',
    ],
  },
];

export const WEBSITE_THEME_META: Record<string, WebsiteThemeMeta> = {
  'live-homepage': {
    templateId: 'live-homepage',
    author: 'FloriLAN Themes',
    version: '1.3.0',
    updatedAt: '2026-04-06',
    category: 'modern',
    focus: 'Exakte Live-Homepage als Referenz-Theme',
    previewTitle: 'Die aktuelle Startseite als Template',
    previewText: 'Dieses Theme ist die direkte Kopie der bestehenden Homepage und dient als reale Vorlage im Theme-Manager.',
    features: ['Originale Startseiten-Struktur', 'Live-Homepage-Layout', 'Direkter Einsatz als Template'],
  },
  'professional-modern': {
    templateId: 'professional-modern',
    author: 'FloriLAN Themes',
    version: '2.0.1',
    updatedAt: '2026-03-26',
    category: 'business',
    focus: 'Professioneller Auftritt mit vielen Inhaltsbereichen',
    previewTitle: 'Feuerwehr digital organisiert',
    previewText: 'Für größere Wehren mit umfassender Kommunikation, Fuhrpark und Mitgliederdarstellung.',
    features: ['Erweiterter Content-Bereich', 'Newsletter-Sektion', 'Social-Module'],
  },
  'community-focused': {
    templateId: 'community-focused',
    author: 'FloriLAN Themes',
    version: '1.7.4',
    updatedAt: '2026-03-18',
    category: 'community',
    focus: 'Nachwuchsgewinnung und lokales Engagement',
    previewTitle: 'Gemeinsam für unsere Gemeinde',
    previewText: 'Starker Community-Fokus mit Ehrenamt, Jugend und regionalen Partnern.',
    features: ['Recruiting-Module', 'Community-Sektionen', 'Spenden-Call-to-Action'],
  },
  'storytelling-narrative': {
    templateId: 'storytelling-narrative',
    author: 'FloriLAN Themes',
    version: '1.5.9',
    updatedAt: '2026-03-30',
    category: 'magazine',
    focus: 'Emotionale Darstellung von Einsätzen und Teamgeschichten',
    previewTitle: 'Einsatzberichte, die Vertrauen schaffen',
    previewText: 'Magazinähnlicher Aufbau mit Fokus auf Bilder, Stories und Einsatzchronik.',
    features: ['Story-Abschnitte', 'Galerie-Fokus', 'Testimonial-Bausteine'],
  },
  'historic-tradition': {
    templateId: 'historic-tradition',
    author: 'FloriLAN Themes',
    version: '1.0.0',
    updatedAt: '2026-04-06',
    category: 'community',
    focus: 'Klassisches Feuerwehrbild mit Fokus auf Chronik und Tradition',
    previewTitle: 'Verlässlich seit Generationen',
    previewText: 'Ideal für Wehren mit starkem Vereinsleben, Historie und regionalem Bezug.',
    features: ['Chronik-Module', 'Historische Galerie', 'Traditionelles Farbschema'],
  },
};

export interface ModuleInitConfig {
  moduleId: string;
  moduleName: string;
  description: string;
  requiredFields?: Record<string, { type: string; label: string; required: boolean }>;
  templates?: WebsiteTemplate[];
}

export const MODULE_INIT_CONFIGS: Record<string, ModuleInitConfig> = {
  homepage: {
    moduleId: 'homepage',
    moduleName: 'Homepage',
    description: 'Öffentliche Website für eure Feuerwehr',
    templates: WEBSITE_TEMPLATES,
  },
  intern: {
    moduleId: 'intern',
    moduleName: 'Mitgliederbereich',
    description: 'Internes Dashboard und Kalender',
    requiredFields: {},
  },
  verwaltung: {
    moduleId: 'verwaltung',
    moduleName: 'Verwaltung',
    description: 'Mitgliederverwaltung und Dienststunden',
    requiredFields: {},
  },
  geraetewart: {
    moduleId: 'geraetewart',
    moduleName: 'Gerätewartung',
    description: 'Fahrzeug- und Geräteverwaltung',
    requiredFields: {},
  },
};
