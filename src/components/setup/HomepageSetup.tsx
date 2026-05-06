import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Trash2, Check } from 'lucide-react';
import { WEBSITE_TEMPLATES, WEBSITE_SECTIONS } from '../../config/moduleInitConfig';
import toast from 'react-hot-toast';

interface HomepageSetupProps {
  onComplete: (config: any) => void;
}

type Step = 'template' | 'sections' | 'review';

export function HomepageSetup({ onComplete }: HomepageSetupProps) {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [sectionOrder, setSectionOrder] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const template = selectedTemplate ? WEBSITE_TEMPLATES.find(t => t.id === selectedTemplate) : null;

  const handleTemplateSelect = (templateId: string) => {
    const tmpl = WEBSITE_TEMPLATES.find(t => t.id === templateId);
    if (tmpl) {
      setSelectedTemplate(templateId);
      setSelectedSections([...tmpl.defaultSections]);
      setSectionOrder([...tmpl.defaultSections]);
      setStep('sections');
    }
  };

  const toggleSection = (sectionId: string) => {
    const section = WEBSITE_SECTIONS[sectionId];
    if (!section) return;

    setSelectedSections(prev => {
      if (prev.includes(sectionId)) {
        return prev.filter(id => id !== sectionId);
      } else {
        return [...prev, sectionId];
      }
    });
  };

  const handleDragStart = (sectionId: string) => {
    setDraggedItem(sectionId);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetId) return;

    const oldIndex = sectionOrder.indexOf(draggedItem);
    const newIndex = sectionOrder.indexOf(targetId);

    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = [...sectionOrder];
    [newOrder[oldIndex], newOrder[newIndex]] = [newOrder[newIndex], newOrder[oldIndex]];
    setSectionOrder(newOrder);
  };

  const handleComplete = () => {
    if (!template || selectedSections.length === 0) {
      toast.error('Bitte wähle mindestens eine Section aus');
      return;
    }

    onComplete({
      templateId: selectedTemplate,
      sections: selectedSections,
      sectionOrder: sectionOrder.filter(id => selectedSections.includes(id)),
      colors: {
        primary: template.primaryColor,
        accent: template.accentColor,
      },
    });
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <AnimatePresence mode="wait">
        {/* Step 1: Template Selection */}
        {step === 'template' && (
          <motion.div
            key="template"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div style={{ marginBottom: 32 }}>
              <h3 style={{ color: 'white', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
                Website-Template auswählen
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
                Wähle ein Design, das zu deiner Feuerwehr passt. Du kannst später noch Sektionen anpassen.
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
            }}>
              {WEBSITE_TEMPLATES.map(tmpl => (
                <motion.button
                  key={tmpl.id}
                  onClick={() => handleTemplateSelect(tmpl.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    padding: 20,
                    borderRadius: 16,
                    background: selectedTemplate === tmpl.id
                      ? 'rgba(59, 130, 246, 0.15)'
                      : 'rgba(255,255,255,0.05)',
                    border: selectedTemplate === tmpl.id
                      ? '2px solid #3b82f6'
                      : '1px solid rgba(255,255,255,0.1)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                >
                  <div style={{ fontSize: 32, marginBottom: 12 }}>{tmpl.thumbnail}</div>
                  <div style={{ color: 'white', fontWeight: 600, marginBottom: 4, fontSize: 16 }}>
                    {tmpl.name}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, lineHeight: 1.5 }}>
                    {tmpl.description}
                  </div>
                  <div style={{
                    marginTop: 12,
                    paddingTop: 12,
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    fontSize: 12,
                    color: 'rgba(255,255,255,0.4)',
                  }}>
                    {tmpl.defaultSections.length} Sektionen vorkonfiguriert
                  </div>

                  {selectedTemplate === tmpl.id && (
                    <div style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#3b82f6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Check size={14} color="white" />
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Step 2: Section Configuration */}
        {step === 'sections' && template && (
          <motion.div
            key="sections"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div style={{ marginBottom: 24 }}>
              <button
                onClick={() => setStep('template')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  fontSize: 14,
                  marginBottom: 16,
                  textDecoration: 'underline',
                }}
              >
                ← Zurück zu Templates
              </button>

              <h3 style={{ color: 'white', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
                Sektionen für „{template.name}" konfigurieren
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
                Wähle aus, welche Sektionen auf deiner Website erscheinen sollen. Du kannst sie auch per Drag-Drop neu ordnen.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Available Sections - Grouped by Category */}
              <div>
                <h4 style={{ color: 'white', fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
                  Verfügbare Sektionen
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {['hero', 'content', 'interactive', 'footer'].map(category => {
                    const sections = Object.entries(WEBSITE_SECTIONS).filter(([, s]) => s.category === category);
                    const categoryLabels: Record<string, string> = {
                      'hero': '🎯 Hero & Navigation',
                      'content': '📝 Inhalte',
                      'interactive': '⚡ Interaktiv',
                      'footer': '🔗 Footer',
                    };

                    return (
                      <div key={category}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {categoryLabels[category]}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {sections.map(([id, section]) => (
                            <button
                              key={id}
                              onClick={() => toggleSection(id)}
                              style={{
                                padding: '10px 12px',
                                borderRadius: 8,
                                background: selectedSections.includes(id)
                                  ? 'rgba(34, 197, 94, 0.2)'
                                  : 'rgba(255,255,255,0.05)',
                                border: selectedSections.includes(id)
                                  ? '1px solid rgba(34, 197, 94, 0.5)'
                                  : '1px solid rgba(255,255,255,0.1)',
                                color: 'white',
                                cursor: 'pointer',
                                textAlign: 'left',
                                fontSize: 12,
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={selectedSections.includes(id)}
                                onChange={() => toggleSection(id)}
                                style={{ cursor: 'pointer' }}
                              />
                              <div>
                                <div style={{ fontWeight: 500 }}>{section.icon} {section.name}</div>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
                                  {section.description}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section Order */}
              <div>
                <h4 style={{ color: 'white', fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
                  Reihenfolge auf der Website ({selectedSections.length})
                </h4>
                <div style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px dashed rgba(255,255,255,0.1)',
                  minHeight: 400,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}>
                  {sectionOrder
                    .filter(id => selectedSections.includes(id))
                    .map(sectionId => {
                      const section = WEBSITE_SECTIONS[sectionId];
                      if (!section) return null;

                      return (
                        <motion.div
                          key={sectionId}
                          draggable
                          onDragStart={() => handleDragStart(sectionId)}
                          onDragOver={(e) => handleDragOver(e, sectionId)}
                          style={{
                            padding: 12,
                            borderRadius: 8,
                            background: 'rgba(59, 130, 246, 0.1)',
                            border: '1px solid rgba(59, 130, 246, 0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            cursor: draggedItem === sectionId ? 'grabbing' : 'grab',
                            opacity: draggedItem === sectionId ? 0.5 : 1,
                          }}
                        >
                          <GripVertical size={16} color="rgba(255,255,255,0.4)" />
                          <div style={{ flex: 1 }}>
                            <div style={{ color: 'white', fontSize: 13, fontWeight: 500 }}>
                              {section.icon} {section.name}
                            </div>
                          </div>
                          <button
                            onClick={() => toggleSection(sectionId)}
                            style={{
                              background: 'rgba(239, 68, 68, 0.2)',
                              border: 'none',
                              borderRadius: 6,
                              color: '#ef4444',
                              cursor: 'pointer',
                              padding: '6px 10px',
                              fontSize: 12,
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </motion.div>
                      );
                    })}
                  {selectedSections.length === 0 && (
                    <div style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '40px 20px', fontSize: 13 }}>
                      Wähle links Sektionen aus
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setStep('template')}
                style={{
                  padding: '10px 20px',
                  borderRadius: 8,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Zurück
              </button>
              <button
                onClick={() => handleComplete()}
                style={{
                  padding: '10px 20px',
                  borderRadius: 8,
                  background: '#3b82f6',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                Weiter →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
