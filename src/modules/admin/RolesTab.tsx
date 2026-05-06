import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Plus, X, Save, Trash2, ChevronDown, ChevronRight,
  CheckCircle, Lock, Edit2, Copy, AlertCircle, Loader2,
} from 'lucide-react';
import { useModuleStore } from '../../store';
import {
  DEFAULT_ROLES,
  SYSTEM_PERMISSION_GROUPS,
  MODULE_PERMISSION_GROUPS,
  LEVEL_COLORS,
  LEVEL_LABELS,
  type RoleDefinition,
  type PermissionGroup,
} from '../../config/rolePermissions';
import toast from 'react-hot-toast';

// ── Color palette for role picker ─────────────────────────────────────────────

const COLOR_PALETTE = [
  '#CC0000', '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#22c55e', '#10b981', '#06b6d4', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#ec4899', '#6b7280', '#0f172a',
];

// ── Role Editor Drawer ────────────────────────────────────────────────────────

interface RoleEditorProps {
  role: RoleDefinition;
  activeModuleIds: string[];
  onClose: () => void;
  onSave: (role: RoleDefinition) => void;
  onDelete?: (roleId: string) => void;
}

function RoleEditorDrawer({ role, activeModuleIds, onClose, onSave, onDelete }: RoleEditorProps) {
  const [draft, setDraft] = useState<RoleDefinition>({ ...role, permissions: [...role.permissions] });
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'system-admin': true,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const isNew = role.id === '__new__';

  const toggleGroup = (groupId: string) =>
    setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));

  const togglePermission = (permId: string) => {
    setDraft(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter(p => p !== permId)
        : [...prev.permissions, permId],
    }));
  };

  const toggleGroupAll = (group: PermissionGroup) => {
    const groupPermIds = group.permissions.map(p => p.id);
    const allSelected = groupPermIds.every(id => draft.permissions.includes(id));
    setDraft(prev => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter(id => !groupPermIds.includes(id))
        : [...new Set([...prev.permissions, ...groupPermIds])],
    }));
  };

  const handleSave = async () => {
    if (!draft.label.trim()) { toast.error('Rollenname ist erforderlich'); return; }
    setSaving(true);
    try {
      const finalRole: RoleDefinition = {
        ...draft,
        id: isNew ? draft.label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : draft.id,
      };
      onSave(finalRole);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setDeleting(true);
    try {
      onDelete(draft.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  // Build visible permission groups
  const visibleGroups = [
    ...SYSTEM_PERMISSION_GROUPS,
    ...MODULE_PERMISSION_GROUPS.filter(g => g.moduleId === null || activeModuleIds.includes(g.moduleId)),
  ];

  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 1000 }}
      />
      <motion.div
        key="drawer"
        initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.22 }}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: 520,
          background: 'var(--bg-surface)', borderLeft: '1px solid var(--border-color)',
          zIndex: 1001, overflowY: 'auto', padding: 'var(--space-6)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <button onClick={onClose} className="btn-icon" style={{ position: 'absolute', top: 16, right: 16 }}>
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ marginBottom: 'var(--space-5)', paddingRight: 40 }}>
          <div style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', color: 'var(--text-primary)', marginBottom: 4 }}>
            {isNew ? 'Neue Rolle erstellen' : 'Rolle bearbeiten'}
          </div>
          {draft.builtin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
              <Lock size={11} /> Integrierte Rolle — einige Felder sind schreibgeschützt
            </div>
          )}
        </div>

        {/* Name + Color */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label">Rollenname</label>
            <input
              type="text"
              className="form-input"
              value={draft.label}
              onChange={e => setDraft(p => ({ ...p, label: e.target.value }))}
              placeholder="z.B. Jugendwart"
              disabled={draft.builtin && !isNew}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: 6 }}>Farbe</label>
            <button
              onClick={() => setShowColorPicker(v => !v)}
              style={{
                width: 42, height: 42, borderRadius: 'var(--border-radius)',
                background: draft.color, border: '2px solid var(--border-color)',
                cursor: 'pointer', flexShrink: 0,
              }}
            />
            <AnimatePresence>
              {showColorPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                  style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: 4, zIndex: 10,
                    background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius)', padding: 'var(--space-3)',
                    boxShadow: 'var(--shadow-lg)',
                    display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6,
                  }}
                >
                  {COLOR_PALETTE.map(c => (
                    <button
                      key={c}
                      onClick={() => { setDraft(p => ({ ...p, color: c })); setShowColorPicker(false); }}
                      style={{
                        width: 28, height: 28, borderRadius: 6, background: c,
                        border: draft.color === c ? '2px solid var(--text-primary)' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                  {/* Custom hex input */}
                  <input
                    type="color"
                    value={draft.color}
                    onChange={e => setDraft(p => ({ ...p, color: e.target.value }))}
                    style={{ width: 28, height: 28, borderRadius: 6, border: 'none', cursor: 'pointer', padding: 0 }}
                    title="Benutzerdefinierte Farbe"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Description */}
        <div className="form-group" style={{ marginBottom: 'var(--space-5)' }}>
          <label className="form-label">Beschreibung</label>
          <input
            type="text"
            className="form-input"
            value={draft.description}
            onChange={e => setDraft(p => ({ ...p, description: e.target.value }))}
            placeholder="Kurze Beschreibung der Rolle"
          />
        </div>

        {/* Preview badge */}
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Vorschau</div>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 12px', borderRadius: 'var(--border-radius-full)',
            background: `${draft.color}14`, border: `1px solid ${draft.color}35`,
            color: draft.color, fontWeight: 700, fontSize: 'var(--font-size-xs)',
          }}>
            <Shield size={11} /> {draft.label || 'Rollenname'}
          </span>
        </div>

        {/* Permission count summary */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 'var(--space-3)',
        }}>
          <h4 style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', margin: 0 }}>
            Berechtigungen
          </h4>
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 'var(--border-radius-full)',
            background: `${draft.color}14`, color: draft.color, border: `1px solid ${draft.color}30`,
          }}>
            {draft.permissions.length} ausgewählt
          </span>
        </div>

        {/* Permission groups */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
          {visibleGroups.map(group => {
            const groupPermIds = group.permissions.map(p => p.id);
            const selectedCount = groupPermIds.filter(id => draft.permissions.includes(id)).length;
            const allSelected = selectedCount === groupPermIds.length;
            const someSelected = selectedCount > 0 && !allSelected;
            const isExpanded = expandedGroups[group.id] ?? false;

            return (
              <div
                key={group.id}
                style={{
                  borderRadius: 'var(--border-radius)',
                  border: `1px solid ${selectedCount > 0 ? group.color + '35' : 'var(--border-color)'}`,
                  background: selectedCount > 0 ? `${group.color}06` : 'var(--bg-surface-2)',
                  overflow: 'hidden',
                  transition: 'all 0.15s',
                }}
              >
                {/* Group header */}
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                    padding: 'var(--space-3) var(--space-4)', cursor: 'pointer',
                  }}
                  onClick={() => toggleGroup(group.id)}
                >
                  {/* Select-all checkbox */}
                  <button
                    onClick={e => { e.stopPropagation(); toggleGroupAll(group); }}
                    style={{
                      width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                      border: `2px solid ${allSelected ? group.color : someSelected ? group.color : 'var(--border-color)'}`,
                      background: allSelected ? group.color : someSelected ? `${group.color}30` : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    {allSelected && <CheckCircle size={11} color="white" />}
                    {someSelected && <div style={{ width: 8, height: 2, background: group.color, borderRadius: 1 }} />}
                  </button>

                  <span style={{ fontSize: 16 }}>{group.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
                      {group.label}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{group.description}</div>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 'var(--border-radius-full)',
                    background: selectedCount > 0 ? `${group.color}14` : 'var(--bg-surface-3)',
                    color: selectedCount > 0 ? group.color : 'var(--text-muted)',
                    border: `1px solid ${selectedCount > 0 ? group.color + '30' : 'transparent'}`,
                  }}>
                    {selectedCount}/{groupPermIds.length}
                  </span>
                  {isExpanded ? <ChevronDown size={14} color="var(--text-muted)" /> : <ChevronRight size={14} color="var(--text-muted)" />}
                </div>

                {/* Permission list */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{
                        borderTop: `1px solid ${group.color}20`,
                        padding: 'var(--space-2) var(--space-4) var(--space-3)',
                        display: 'flex', flexDirection: 'column', gap: 4,
                      }}>
                        {group.permissions.map(perm => {
                          const selected = draft.permissions.includes(perm.id);
                          return (
                            <button
                              key={perm.id}
                              onClick={() => togglePermission(perm.id)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                                padding: '7px 10px', borderRadius: 8,
                                border: `1px solid ${selected ? group.color + '30' : 'transparent'}`,
                                background: selected ? `${group.color}08` : 'transparent',
                                cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s',
                                width: '100%',
                              }}
                            >
                              <div style={{
                                width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                                border: `2px solid ${selected ? group.color : 'var(--border-color)'}`,
                                background: selected ? group.color : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.12s',
                              }}>
                                {selected && <CheckCircle size={10} color="white" />}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--text-primary)' }}>
                                  {perm.label}
                                </div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{perm.description}</div>
                              </div>
                              <span style={{
                                fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 4,
                                background: `${LEVEL_COLORS[perm.level]}14`,
                                color: LEVEL_COLORS[perm.level],
                                border: `1px solid ${LEVEL_COLORS[perm.level]}25`,
                                textTransform: 'uppercase', letterSpacing: '0.3px', flexShrink: 0,
                              }}>
                                {LEVEL_LABELS[perm.level]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary"
            style={{ background: draft.color, borderColor: draft.color }}
          >
            {saving ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Save size={15} />}
            {isNew ? 'Rolle erstellen' : 'Änderungen speichern'}
          </button>
          {!draft.builtin && !isNew && onDelete && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn btn-ghost"
              style={{ color: 'var(--color-danger)' }}
            >
              {deleting ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Trash2 size={15} />}
              Rolle löschen
            </button>
          )}
        </div>
      </motion.div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

// ── Main RolesTab ─────────────────────────────────────────────────────────────

export function RolesTab() {
  const { modules } = useModuleStore();
  const activeModuleIds = modules.filter(m => m.enabled && !m.is_core).map(m => m.id);

  const [roles, setRoles] = useState<RoleDefinition[]>(DEFAULT_ROLES);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleSave = (updated: RoleDefinition) => {
    setRoles(prev => {
      const idx = prev.findIndex(r => r.id === updated.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, { ...updated, order: prev.length }];
    });
    toast.success(isCreating ? `Rolle "${updated.label}" erstellt` : `Rolle "${updated.label}" gespeichert`);
    setIsCreating(false);
  };

  const handleDelete = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    setRoles(prev => prev.filter(r => r.id !== roleId));
    toast.success(`Rolle "${role?.label}" gelöscht`);
  };

  const handleDuplicate = (role: RoleDefinition) => {
    const copy: RoleDefinition = {
      ...role,
      id: `${role.id}_copy_${Date.now()}`,
      label: `${role.label} (Kopie)`,
      builtin: false,
      order: roles.length,
    };
    setRoles(prev => [...prev, copy]);
    toast.success(`Rolle "${copy.label}" erstellt`);
  };

  const newRoleTemplate: RoleDefinition = {
    id: '__new__',
    label: '',
    description: '',
    color: '#3b82f6',
    builtin: false,
    order: roles.length,
    permissions: [],
  };

  // Visible permission groups for the summary
  const visibleGroups = [
    ...SYSTEM_PERMISSION_GROUPS,
    ...MODULE_PERMISSION_GROUPS.filter(g => g.moduleId === null || activeModuleIds.includes(g.moduleId)),
  ];

  return (
    <div>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, transparent 100%)',
        border: '1px solid rgba(139,92,246,0.2)',
        borderRadius: 'var(--border-radius-lg)',
        padding: 'var(--space-5) var(--space-6)',
        marginBottom: 'var(--space-5)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 4 }}>
            <Shield size={20} color="#8b5cf6" />
            <span style={{ fontWeight: 800, fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)' }}>
              Rollen & Berechtigungen
            </span>
          </div>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', margin: 0 }}>
            Definiere Rollen mit granularen Berechtigungen für System und Module.
          </p>
        </div>
        <button
          onClick={() => { setIsCreating(true); setSelectedRole(newRoleTemplate); }}
          className="btn btn-primary btn-sm"
          style={{ flexShrink: 0 }}
        >
          <Plus size={14} /> Neue Rolle
        </button>
      </div>

      {/* Module context note */}
      {activeModuleIds.length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--border-radius)',
          background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
          marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)',
        }}>
          <AlertCircle size={12} />
          Berechtigungen für aktive Module werden angezeigt:
          {activeModuleIds.map(id => (
            <span key={id} className="badge badge-gray" style={{ fontSize: 9 }}>{id}</span>
          ))}
        </div>
      )}

      {/* Role cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {roles.sort((a, b) => a.order - b.order).map(role => {
          // Count permissions per group
          const groupSummary = visibleGroups
            .map(g => ({
              group: g,
              count: g.permissions.filter(p => role.permissions.includes(p.id)).length,
              total: g.permissions.length,
            }))
            .filter(s => s.count > 0);

          return (
            <motion.div
              key={role.id}
              layout
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--border-radius)',
                border: `1.5px solid ${role.color}25`,
                background: `${role.color}06`,
                transition: 'all 0.15s',
              }}
            >
              {/* Color dot */}
              <div style={{
                width: 12, height: 12, borderRadius: '50%',
                background: role.color, flexShrink: 0,
                boxShadow: `0 0 0 3px ${role.color}20`,
              }} />

              {/* Name + desc */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
                    {role.label}
                  </span>
                  {role.builtin && (
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: 3,
                      fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 4,
                      background: 'var(--bg-surface-3)', color: 'var(--text-muted)',
                      border: '1px solid var(--border-color)',
                    }}>
                      <Lock size={8} /> Integriert
                    </span>
                  )}
                  <span style={{
                    fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 'var(--border-radius-full)',
                    background: `${role.color}14`, color: role.color, border: `1px solid ${role.color}25`,
                  }}>
                    {role.permissions.length} Berechtigungen
                  </span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{role.description}</div>
                {/* Permission group pills */}
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {groupSummary.slice(0, 5).map(s => (
                    <span key={s.group.id} style={{
                      fontSize: 9, fontWeight: 600, padding: '1px 6px', borderRadius: 'var(--border-radius-full)',
                      background: `${s.group.color}10`, color: s.group.color,
                      border: `1px solid ${s.group.color}20`,
                    }}>
                      {s.group.emoji} {s.group.label} {s.count}/{s.total}
                    </span>
                  ))}
                  {groupSummary.length > 5 && (
                    <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>+{groupSummary.length - 5} weitere</span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button
                  onClick={() => handleDuplicate(role)}
                  className="btn-icon"
                  title="Duplizieren"
                  style={{ width: 30, height: 30 }}
                >
                  <Copy size={13} />
                </button>
                <button
                  onClick={() => { setIsCreating(false); setSelectedRole(role); }}
                  className="btn btn-ghost btn-sm"
                  style={{ gap: 4 }}
                >
                  <Edit2 size={13} /> Bearbeiten
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Permission legend */}
      <div style={{
        marginTop: 'var(--space-6)', padding: 'var(--space-4) var(--space-5)',
        borderRadius: 'var(--border-radius-lg)', background: 'var(--bg-surface-2)',
        border: '1px solid var(--border-color)',
      }}>
        <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
          Berechtigungsstufen
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          {(['read', 'write', 'admin'] as const).map(level => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
                background: `${LEVEL_COLORS[level]}14`, color: LEVEL_COLORS[level],
                border: `1px solid ${LEVEL_COLORS[level]}25`, textTransform: 'uppercase',
              }}>
                {LEVEL_LABELS[level]}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {level === 'read' ? 'Nur lesender Zugriff' : level === 'write' ? 'Lesen und Schreiben' : 'Vollzugriff inkl. Konfiguration'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Role Editor Drawer ── */}
      <AnimatePresence>
        {selectedRole && (
          <RoleEditorDrawer
            role={selectedRole}
            activeModuleIds={activeModuleIds}
            onClose={() => { setSelectedRole(null); setIsCreating(false); }}
            onSave={handleSave}
            onDelete={!selectedRole.builtin ? handleDelete : undefined}
          />
        )}
      </AnimatePresence>
    </div>
  );
}