import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Trash2, Check, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { WEBSITE_TEMPLATES, WEBSITE_SECTIONS, WEBSITE_THEME_META } from '../../config/moduleInitConfig.ts';
import type { WebsiteSection, WebsiteTemplate, WebsiteThemeMeta } from '../../config/moduleInitConfig.ts';
import { HOMEPAGE_THEME_COMPONENTS } from './themes';

interface HomepageSetupProps {
  allowSectionEditing?: boolean;
  initialConfig?: {
    templateId?: string;
    sections?: string[];
    sectionOrder?: string[];
  };
  onComplete: (config: {
    templateId: string;
    templateName: string;
    sections: string[];
    sectionOrder: string[];
    colors: {
      primary?: string;
      accent?: string;
    };
  }) => void;
}

type Step = 'template' | 'sections' | 'review';

const SETUP_PROGRESS_KEY = 'florilan.homepage.setup.progress.v1';
const EDIT_PROGRESS_KEY = 'florilan.homepage.editor.progress.v1';

const CATEGORY_ORDER = ['hero', 'content', 'interactive', 'footer'] as const;
const CATEGORY_LABELS: Record<string, string> = {
  hero: 'Hero & Navigation',
  content: 'Inhalte',
  interactive: 'Interaktiv',
  footer: 'Footer',
};

function moveItem(order: string[], sourceId: string, targetId: string): string[] {
  const sourceIndex = order.indexOf(sourceId);
  const targetIndex = order.indexOf(targetId);
  if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) {
    return order;
  }

  const next = [...order];
  [next[sourceIndex], next[targetIndex]] = [next[targetIndex], next[sourceIndex]];
  return next;
}

export function HomepageSetup({ onComplete, allowSectionEditing = true, initialConfig }: HomepageSetupProps) {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [sectionOrder, setSectionOrder] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const storageKey = allowSectionEditing ? EDIT_PROGRESS_KEY : SETUP_PROGRESS_KEY;

  useEffect(() => {
    if (!initialConfig?.templateId) return;
    const tmpl = WEBSITE_TEMPLATES.find((entry: WebsiteTemplate) => entry.id === initialConfig.templateId);
    if (!tmpl) return;

    const seedSections = Array.isArray(initialConfig.sections) && initialConfig.sections.length > 0
      ? initialConfig.sections
      : tmpl.defaultSections;
    const seedOrder = Array.isArray(initialConfig.sectionOrder) && initialConfig.sectionOrder.length > 0
      ? initialConfig.sectionOrder
      : seedSections;

    setSelectedTemplate(tmpl.id);
    setSelectedSections([...seedSections]);
    setSectionOrder([...seedOrder]);
    setStep(allowSectionEditing ? 'sections' : 'review');
  }, [initialConfig?.templateId, allowSectionEditing]);

  useEffect(() => {
    if (initialConfig?.templateId) return;

    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;

      const parsed = JSON.parse(raw) as {
        step?: Step;
        selectedTemplate?: string | null;
        selectedSections?: string[];
        sectionOrder?: string[];
      };

      if (parsed.selectedTemplate && WEBSITE_TEMPLATES.some((entry) => entry.id === parsed.selectedTemplate)) {
        setSelectedTemplate(parsed.selectedTemplate);
      }

      if (Array.isArray(parsed.selectedSections)) {
        setSelectedSections(parsed.selectedSections.filter((sectionId) => Boolean(WEBSITE_SECTIONS[sectionId])));
      }

      if (Array.isArray(parsed.sectionOrder)) {
        setSectionOrder(parsed.sectionOrder.filter((sectionId) => Boolean(WEBSITE_SECTIONS[sectionId])));
      }

      if (parsed.step === 'template' || parsed.step === 'sections' || parsed.step === 'review') {
        setStep(parsed.step);
      }
    } catch {
      // Ignore invalid local cache payloads.
    }
  }, [initialConfig?.templateId, storageKey]);

  useEffect(() => {
    const payload = {
      step,
      selectedTemplate,
      selectedSections,
      sectionOrder,
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage failures (private mode, quota).
    }
  }, [step, selectedTemplate, selectedSections, sectionOrder, storageKey]);

  const template = useMemo<WebsiteTemplate | null>(
    () => (selectedTemplate ? WEBSITE_TEMPLATES.find((t: WebsiteTemplate) => t.id === selectedTemplate) ?? null : null),
    [selectedTemplate],
  );

  const selectedSectionObjects = useMemo<WebsiteSection[]>(
    () => sectionOrder
      .filter((id) => selectedSections.includes(id))
      .map((id) => WEBSITE_SECTIONS[id])
      .filter((section): section is WebsiteSection => Boolean(section)),
    [sectionOrder, selectedSections],
  );

  const previewTemplate = useMemo<WebsiteTemplate | null>(
    () => (previewThemeId ? WEBSITE_TEMPLATES.find((entry: WebsiteTemplate) => entry.id === previewThemeId) ?? null : null),
    [previewThemeId],
  );

  const previewThemeMeta = useMemo<WebsiteThemeMeta | null>(
    () => (previewThemeId ? WEBSITE_THEME_META[previewThemeId] ?? null : null),
    [previewThemeId],
  );

  const previewCategoryMap = useMemo<Record<string, WebsiteSection[]>>(() => {
    if (!previewTemplate) return {};

    const categories: Record<string, WebsiteSection[]> = {
      hero: [],
      content: [],
      interactive: [],
      footer: [],
    };

    previewTemplate.defaultSections.forEach((sectionId) => {
      const section = WEBSITE_SECTIONS[sectionId];
      if (!section) return;
      categories[section.category].push(section);
    });

    return categories;
  }, [previewTemplate]);

  const PreviewThemeComponent = previewTemplate ? HOMEPAGE_THEME_COMPONENTS[previewTemplate.id] : undefined;

  const handleTemplateSelect = (templateId: string) => {
    const tmpl = WEBSITE_TEMPLATES.find((entry: WebsiteTemplate) => entry.id === templateId);
    if (!tmpl) return;

    setSelectedTemplate(templateId);
    setSelectedSections([...tmpl.defaultSections]);
    setSectionOrder([...tmpl.defaultSections]);
    setStep(allowSectionEditing ? 'sections' : 'review');
  };

  const handleOpenThemePreview = (templateId: string) => {
    setPreviewThemeId(templateId);
  };

  const handleApplyPreviewedTheme = () => {
    if (!previewThemeId) return;
    handleTemplateSelect(previewThemeId);
    setPreviewThemeId(null);
  };

  const toggleSection = (sectionId: string) => {
    if (!WEBSITE_SECTIONS[sectionId]) return;

    setSelectedSections((prev) => {
      if (prev.includes(sectionId)) {
        return prev.filter((id) => id !== sectionId);
      }
      if (!sectionOrder.includes(sectionId)) {
        setSectionOrder((current) => [...current, sectionId]);
      }
      return [...prev, sectionId];
    });
  };

  const handleDragOver = (event: React.DragEvent, targetId: string) => {
    event.preventDefault();
    if (!draggedItem || draggedItem === targetId) return;
    setSectionOrder((prev) => moveItem(prev, draggedItem, targetId));
  };

  const goToReview = () => {
    if (!template) {
      toast.error('Bitte zuerst ein Template auswählen.');
      return;
    }
    if (selectedSections.length === 0) {
      toast.error('Bitte aktiviere mindestens eine Sektion.');
      return;
    }
    setStep('review');
  };

  const handleComplete = () => {
    if (!template || selectedSections.length === 0) {
      toast.error('Bitte überprüfe Template und Sektionen.');
      return;
    }

    const finalConfig = {
      templateId: template.id,
      templateName: template.name,
      sections: selectedSections,
      sectionOrder: sectionOrder.filter((id) => selectedSections.includes(id)),
      colors: {
        primary: template.primaryColor,
        accent: template.accentColor,
      },
    };

    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore cache cleanup failures.
    }

    onComplete(finalConfig);
  };

  return (
    <div style={{ padding: '8px 0' }}>
      <AnimatePresence mode="wait">
        {step === 'template' && (
          <motion.div key="template" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 6 }}>Website-Template auswählen</h3>
              <p className="text-muted" style={{ fontSize: 13 }}>
                Wähle ein Theme wie im WordPress Theme-Manager und öffne die Live-Vorschau für Details.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {WEBSITE_TEMPLATES.map((tmpl: WebsiteTemplate) => (
                <motion.div
                  key={tmpl.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  style={{
                    textAlign: 'left',
                    padding: 14,
                    borderRadius: 12,
                    border: selectedTemplate === tmpl.id ? '1px solid var(--color-primary)' : '1px solid var(--border-color)',
                    background: selectedTemplate === tmpl.id ? 'var(--color-primary-muted)' : 'var(--bg-surface-2)',
                  }}
                >
                  <div style={{ borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', marginBottom: 10, overflow: 'hidden', height: 148, background: '#020617' }}>
                    {(() => {
                      const ThemeComponent = HOMEPAGE_THEME_COMPONENTS[tmpl.id];
                      if (!ThemeComponent) {
                        return <div style={{ color: 'white', fontSize: 12, padding: 12 }}>Keine Vorschau verfügbar</div>;
                      }
                      return <ThemeComponent compact />;
                    })()}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>{tmpl.thumbnail}</span>
                    {selectedTemplate === tmpl.id && <Check size={14} />}
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{tmpl.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{tmpl.description}</div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, gap: 8 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleOpenThemePreview(tmpl.id)}>
                      <Eye size={14} /> Vorschau
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleTemplateSelect(tmpl.id)}>
                      Theme nutzen
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <AnimatePresence>
              {previewTemplate && previewThemeMeta && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(2, 6, 23, 0.82)',
                    backdropFilter: 'blur(4px)',
                    zIndex: 1000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 20,
                  }}
                  onClick={() => setPreviewThemeId(null)}
                >
                  <motion.div
                    initial={{ scale: 0.98, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.98, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      width: 'min(1240px, 96vw)',
                      maxHeight: '90vh',
                      borderRadius: 16,
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-surface)',
                      overflow: 'hidden',
                      display: 'grid',
                      gridTemplateColumns: '1.15fr 0.85fr',
                    }}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div style={{ padding: 18, borderRight: '1px solid var(--border-color)', minHeight: 560, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                        <div>
                          <div style={{ fontSize: 18, fontWeight: 700 }}>{previewTemplate.thumbnail} {previewTemplate.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{previewThemeMeta.category.toUpperCase()} • v{previewThemeMeta.version} • {previewThemeMeta.author}</div>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => setPreviewThemeId(null)}>
                          <X size={14} />
                        </button>
                      </div>

                      <div style={{ borderRadius: 12, border: '1px solid rgba(255,255,255,0.14)', overflow: 'auto', background: '#020617', flex: 1 }}>
                        {PreviewThemeComponent ? <PreviewThemeComponent /> : <div style={{ color: 'white', padding: 16 }}>Keine Vorschau verfügbar</div>}
                      </div>
                    </div>

                    <div style={{ padding: 18, overflowY: 'auto' }}>
                      <div style={{ marginBottom: 10, fontSize: 16, fontWeight: 700 }}>Standard-Kategorien dieses Themes</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
                        Rechts siehst du die Kategorien und Sektionen, die standardmäßig mit diesem Theme aktiviert werden.
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {CATEGORY_ORDER.map((category) => {
                          const sections = previewCategoryMap[category] ?? [];
                          return (
                            <div key={category} style={{ borderRadius: 10, border: '1px solid var(--border-color)', background: 'var(--bg-surface-2)', padding: 10 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                <span style={{ fontSize: 12, fontWeight: 700 }}>{CATEGORY_LABELS[category]}</span>
                                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{sections.length} Sektionen</span>
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {sections.map((section) => (
                                  <span key={section.id} style={{ borderRadius: 999, border: '1px solid var(--border-color)', background: 'var(--bg-surface)', padding: '4px 8px', fontSize: 11 }}>
                                    {section.icon} {section.name}
                                  </span>
                                ))}
                                {sections.length === 0 && (
                                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Keine Standard-Sektionen</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ marginTop: 16, borderTop: '1px solid var(--border-color)', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Letztes Update: {previewThemeMeta.updatedAt}</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setPreviewThemeId(null)}>Schließen</button>
                          <button className="btn btn-primary btn-sm" onClick={handleApplyPreviewedTheme}>Theme übernehmen</button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {step === 'sections' && template && allowSectionEditing && (
          <motion.div key="sections" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ marginBottom: 20 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setStep('template')}>
                Zurück zu Templates
              </button>
              <h3 style={{ marginTop: 12, marginBottom: 6 }}>Sektionen für {template.name} konfigurieren</h3>
              <p className="text-muted" style={{ fontSize: 13 }}>
                Aktiviere die gewünschten Inhaltsblöcke und ordne sie per Drag-and-Drop.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <h4 style={{ fontSize: 13, marginBottom: 10 }}>Verfügbare Sektionen</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {CATEGORY_ORDER.map((category) => {
                    const sections = (Object.entries(WEBSITE_SECTIONS) as Array<[string, WebsiteSection]>).filter(([, section]) => section.category === category);
                    return (
                      <div key={category}>
                        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.4, marginBottom: 8, color: 'var(--text-secondary)' }}>
                          {CATEGORY_LABELS[category]}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {sections.map(([id, section]) => (
                            <button
                              key={id}
                              onClick={() => toggleSection(id)}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 10,
                                padding: '10px 12px',
                                borderRadius: 8,
                                border: selectedSections.includes(id) ? '1px solid rgba(34, 197, 94, 0.45)' : '1px solid var(--border-color)',
                                background: selectedSections.includes(id) ? 'rgba(34, 197, 94, 0.1)' : 'var(--bg-surface-2)',
                                color: 'var(--text-primary)',
                                textAlign: 'left',
                                cursor: 'pointer',
                              }}
                            >
                              <input type="checkbox" readOnly checked={selectedSections.includes(id)} />
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600 }}>{section.icon} {section.name}</div>
                                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{section.description}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: 13, marginBottom: 10 }}>Reihenfolge auf der Startseite ({selectedSections.length})</h4>
                <div style={{ minHeight: 320, border: '1px dashed var(--border-color)', borderRadius: 10, padding: 10, background: 'var(--bg-surface-2)' }}>
                  {selectedSectionObjects.length === 0 && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center', paddingTop: 42 }}>
                      Wähle links Sektionen aus, um deine Startseite aufzubauen.
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedSectionObjects.map((section) => (
                      <motion.div
                        key={section.id}
                        draggable
                        onDragStart={() => setDraggedItem(section.id)}
                        onDragEnd={() => setDraggedItem(null)}
                        onDragOver={(event) => handleDragOver(event, section.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          border: '1px solid var(--border-color)',
                          borderRadius: 8,
                          padding: '10px 12px',
                          background: 'var(--bg-surface)',
                          cursor: draggedItem === section.id ? 'grabbing' : 'grab',
                        }}
                      >
                        <GripVertical size={14} />
                        <div style={{ flex: 1, fontSize: 12 }}>
                          {section.icon} {section.name}
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleSection(section.id)}>
                          <Trash2 size={12} />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setStep('template')}>Zurück</button>
              <button className="btn btn-primary btn-sm" onClick={goToReview}>Weiter zur Prüfung</button>
            </div>
          </motion.div>
        )}

        {step === 'review' && template && (
          <motion.div key="review" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <h3 style={{ marginBottom: 8 }}>Prüfen und bestätigen</h3>
            <p className="text-muted" style={{ fontSize: 13, marginBottom: 14 }}>
              Ein letzter Check, dann speichern wir die Homepage-Konfiguration.
            </p>

            <div style={{ border: '1px solid var(--border-color)', borderRadius: 10, background: 'var(--bg-surface-2)', padding: 14, marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Gewähltes Template</div>
              <div style={{ fontWeight: 600 }}>{template.thumbnail} {template.name}</div>
            </div>

            <div style={{ border: '1px solid var(--border-color)', borderRadius: 10, background: 'var(--bg-surface-2)', padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>Aktive Sektionen ({selectedSectionObjects.length})</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selectedSectionObjects.map((section) => (
                  <span key={section.id} style={{ fontSize: 12, border: '1px solid var(--border-color)', borderRadius: 999, padding: '4px 8px', background: 'var(--bg-surface)' }}>
                    {section.icon} {section.name}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setStep('sections')}>Zurück</button>
              <button className="btn btn-primary btn-sm" onClick={handleComplete}>
                <Check size={14} /> Speichern und übernehmen
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
