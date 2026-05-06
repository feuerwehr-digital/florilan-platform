import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit2, Trash2, Check, X, Loader2, ChevronDown,
  Lock, Eye, EyeOff,
} from 'lucide-react';
import { adminApi } from '../../api/client';
import { SOFTWARE_FIELD_DEFINITIONS } from '../../config/softwareConfig';
import toast from 'react-hot-toast';
import type { SoftwareConfigField } from '../../config/softwareConfig';

interface SoftwareIntegration {
  id: string;
  software_id: string;
  software_name: string;
  enabled: boolean;
  config: Record<string, any>;
  created_at: string;
  updated_at: string;
}

interface FormState {
  [key: string]: any;
}

export function SoftwareManagerTab() {
  const [software, setSoftware] = useState<SoftwareIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [formState, setFormState] = useState<FormState>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadSoftware();
  }, []);

  const loadSoftware = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getSoftware();
      setSoftware(data);
    } catch (err) {
      toast.error('Fehler beim Laden der Software');
      setSoftware([]);
    } finally {
      setLoading(false);
    }
  };

  const getFields = (softwareId: string): SoftwareConfigField[] => {
    return SOFTWARE_FIELD_DEFINITIONS[softwareId] || [];
  };

  const handleEditStart = (sw: SoftwareIntegration) => {
    setEditing(sw.software_id);
    setFormState(sw.config || {});
    setExpandedId(sw.software_id);
  };

  const handleEditCancel = () => {
    setEditing(null);
    setFormState({});
  };

  const handleInputChange = (fieldName: string, value: any) => {
    setFormState(prev => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleSave = async (sw: SoftwareIntegration) => {
    try {
      await adminApi.updateSoftware(sw.software_id, { config: formState });
      setSoftware(prev => prev.map(s => s.software_id === sw.software_id ? { ...s, config: formState } : s));
      toast.success(`${sw.software_name} aktualisiert`);
      setEditing(null);
    } catch (err) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleToggle = async (sw: SoftwareIntegration) => {
    try {
      await adminApi.updateSoftware(sw.software_id, { enabled: !sw.enabled });
      setSoftware(prev => prev.map(s => s.software_id === sw.software_id ? { ...s, enabled: !s.enabled } : s));
      toast.success(sw.enabled ? `${sw.software_name} deaktiviert` : `${sw.software_name} aktiviert`);
    } catch (err) {
      toast.error('Fehler beim Ändern des Status');
    }
  };

  const handleDelete = async (sw: SoftwareIntegration) => {
    if (!confirm(`${sw.software_name} wirklich löschen?`)) return;
    try {
      await adminApi.deleteSoftware(sw.software_id);
      setSoftware(prev => prev.filter(s => s.software_id !== sw.software_id));
      toast.success(`${sw.software_name} gelöscht`);
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  const togglePasswordVisibility = (fieldName: string) => {
    setVisiblePasswords(prev => {
      const next = new Set(prev);
      if (next.has(fieldName)) {
        next.delete(fieldName);
      } else {
        next.add(fieldName);
      }
      return next;
    });
  };

  const renderFieldInput = (field: SoftwareConfigField, value: any) => {
    const isPassword = field.type === 'password';
    const isVisible = visiblePasswords.has(field.name);

    if (field.type === 'select' && field.options) {
      return (
        <select
          value={value || ''}
          onChange={(e) => handleInputChange(field.name, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-gray-900"
        >
          <option value="">-- Wählen --</option>
          {field.options.map((opt: { label: string; value: string }) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      );
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          value={value || ''}
          onChange={(e) => handleInputChange(field.name, e.target.value)}
          placeholder={field.placeholder}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 text-gray-900 font-mono text-sm"
        />
      );
    }

    return (
      <div className="relative">
        <input
          type={isPassword && !isVisible ? 'password' : 'text'}
          value={value || ''}
          onChange={(e) => handleInputChange(field.name, e.target.value)}
          placeholder={field.placeholder}
          className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 text-gray-900"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => togglePasswordVisibility(field.name)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin" size={24} />
      </div>
    );
  }

  return (
    <div style={{ color: 'rgba(255,255,255,0.87)' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Integration</h2>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
          Verwalten Sie externe Software und systemweite Anbindungen in einer einheitlichen Modulstruktur.
        </p>
      </div>

      {software.length === 0 ? (
        <div style={{ padding: 24, background: 'rgba(255,255,255,0.05)', borderRadius: 8, textAlign: 'center', color: 'rgba(255,255,255,0.6)' }}>
          Noch keine Software konfiguriert.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {software.map((sw) => {
            const fields = getFields(sw.software_id);
            const isEditing = editing === sw.software_id;
            const isExpanded = expandedId === sw.software_id;

            return (
              <motion.div
                key={sw.software_id}
                layout
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${sw.enabled ? 'rgba(34,197,94,0.3)' : 'rgba(107,114,128,0.3)'}`,
                  borderRadius: 8,
                  padding: 16,
                  transition: 'all 0.2s',
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'space-between', marginBottom: isExpanded ? 16 : 0 }}>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : sw.software_id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      flex: 1,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: 'inherit',
                    }}
                  >
                    <ChevronDown size={18} style={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.2s' }} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{sw.software_name}</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{sw.software_id}</div>
                    </div>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      onClick={() => handleToggle(sw)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: sw.enabled ? 'rgba(34,197,94,0.2)' : 'rgba(107,114,128,0.2)',
                        border: 'none',
                        cursor: 'pointer',
                        color: sw.enabled ? '#22c55e' : '#6b7280',
                      }}
                      title={sw.enabled ? 'Deaktivieren' : 'Aktivieren'}
                    >
                      {sw.enabled ? <Check size={16} /> : <X size={16} />}
                    </button>

                    {isEditing ? (
                      <>
                        <button
                          onClick={() => handleSave(sw)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'rgba(34,197,94,0.2)',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#22c55e',
                          }}
                          title="Speichern"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={handleEditCancel}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'rgba(239,68,68,0.2)',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#ef4444',
                          }}
                          title="Abbrechen"
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditStart(sw)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'rgba(59,130,246,0.2)',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#3b82f6',
                          }}
                          title="Bearbeiten"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(sw)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'rgba(239,68,68,0.2)',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#ef4444',
                          }}
                          title="Löschen"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div style={{ paddingTop: 16, paddingLeft: 26, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {fields.length === 0 ? (
                          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>Keine konfigurierbaren Felder für diese Software.</p>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {fields.map((field) => (
                              <div key={field.name}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, fontWeight: 500, fontSize: 13 }}>
                                  {field.label}
                                  {field.encrypted && <Lock size={12} style={{ color: 'rgba(255,255,255,0.4)' }} />}
                                  {field.required && <span style={{ color: '#ef4444' }}>*</span>}
                                </label>
                                {renderFieldInput(field, formState[field.name])}
                                {field.description && (
                                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                                    {field.description}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
