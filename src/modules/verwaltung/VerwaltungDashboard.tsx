import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Mail, GraduationCap, Calendar, FileText,
  Upload, Search, ChevronRight, Plus, ExternalLink, X, Save
} from 'lucide-react';
import { useConfigStore } from '../../store';
import { useVerwaltungStore } from '../../store/verwaltungStore';
import type { VerwaltungsMitglied, Mitgliedsantrag } from '../../store/verwaltungStore';
import { MitgliederDetailView } from '../../components/verwaltung/MitgliederDetailView';
import { BavarianRankBadge } from '../../components/verwaltung/BavarianRankBadge';

export function VerwaltungDashboard() {
  const { config } = useConfigStore();
  const { mitglieder, antraege, updateAntragStatus, updateAntrag } = useVerwaltungStore();

  const [activeTab, setActiveTab] = useState<'members' | 'applications' | 'training' | 'events' | 'secretary'>('members');
  const [search, setSearch] = useState('');
  
  // Navigation State
  const [selectedMitglied, setSelectedMitglied] = useState<VerwaltungsMitglied | null>(null);

  // Kanban Edit Modal State
  const [editingAntrag, setEditingAntrag] = useState<Mitgliedsantrag | null>(null);

  const filteredMembers = mitglieder.filter(m =>
    !search ||
    m.personal.zuname.toLowerCase().includes(search.toLowerCase()) ||
    m.personal.vorname.toLowerCase().includes(search.toLowerCase()) ||
    (m.personal.syBosId && m.personal.syBosId.includes(search))
  );

  // === Kanban Drag & Drop Hander ===
  const handleDragStart = (e: React.DragEvent, antragId: string) => {
    e.dataTransfer.setData('antragId', antragId);
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('dragging');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
    const dropzone = (e.target as HTMLElement).closest('.kanban-column');
    if (dropzone) dropzone.classList.add('drag-over');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    const dropzone = (e.target as HTMLElement).closest('.kanban-column');
    if (dropzone) dropzone.classList.remove('drag-over');
  };

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const dropzone = (e.target as HTMLElement).closest('.kanban-column');
    if (dropzone) dropzone.classList.remove('drag-over');
    
    const antragId = e.dataTransfer.getData('antragId');
    if (antragId) {
       updateAntragStatus(antragId, targetStatus as any);
    }
  };

  // === Edit Antrag Hander ===
  const handleSaveAntrag = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAntrag) {
      updateAntrag(editingAntrag.id, editingAntrag);
      setEditingAntrag(null);
    }
  };


  return (
    <div className="page-container relative">
      <div className="page-header pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="page-title">Verwaltung</h2>
            <p className="page-subtitle">Mitgliederverwaltung, Abzeichen, Anträge & Dokumente</p>
          </div>
          {!selectedMitglied && activeTab === 'members' && (
            <button className="btn btn-primary btn-sm">
              <Plus size={16} /> Mitglied hinzufügen
            </button>
          )}
        </div>
      </div>

      {selectedMitglied ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <MitgliederDetailView 
             mitglied={selectedMitglied} 
             onBack={() => setSelectedMitglied(null)} 
          />
        </motion.div>
      ) : (
        <>
          <div className="flex gap-2 mb-6" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 0, overflowX: 'auto' }}>
            {[
              { key: 'members', label: 'Mitgliederakte', icon: <Users size={15} /> },
              { key: 'applications', label: 'Bewerbungen / Anträge', icon: <Mail size={15} /> },
              { key: 'training', label: 'Lehrgänge & Import', icon: <GraduationCap size={15} /> },
              { key: 'events', label: 'Termine & Umfragen', icon: <Calendar size={15} /> },
              { key: 'secretary', label: 'Schriftführer', icon: <FileText size={15} /> },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                style={{
                  padding: '10px 18px', fontSize: 'var(--font-size-sm)',
                  fontWeight: activeTab === tab.key ? 700 : 500,
                  color: activeTab === tab.key ? 'var(--color-primary)' : 'var(--text-secondary)',
                  borderBottom: `2px solid ${activeTab === tab.key ? 'var(--color-primary)' : 'transparent'}`,
                  background: activeTab === tab.key ? 'var(--color-primary-muted)' : 'none',
                  cursor: 'pointer', borderLeft: 'none', borderRight: 'none', borderTop: 'none',
                  whiteSpace: 'nowrap', transition: 'all 0.2s', marginBottom: -1, borderRadius: '8px 8px 0 0'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{tab.icon} {tab.label}</div>
              </button>
            ))}
          </div>

          {activeTab === 'members' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="card mb-4">
                <div className="search-wrapper w-full max-w-md">
                  <Search size={16} className="search-icon" />
                  <input type="search" placeholder="Name, syBOS-ID..." className="search-input" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
              </div>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Mitglied</th>
                      <th>Status</th>
                      <th>syBOS-ID</th>
                      <th>Dienstgrad</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map(m => (
                      <tr key={m.id} onClick={() => setSelectedMitglied(m)} style={{ cursor: 'pointer' }} className="hover:bg-gray-50">
                        <td>
                          <div className="font-medium">{m.personal.zuname}, {m.personal.vorname}</div>
                          <div className="text-xs text-muted">{m.personal.email}</div>
                        </td>
                        <td><span className={`badge ${m.status === 'Aktiv' ? 'badge-green' : m.status === 'Jugend' ? 'badge-yellow' : 'badge-blue'}`}>{m.status}</span></td>
                        <td className="text-sm">{m.personal.syBosId || '—'}</td>
                        <td>
                          <BavarianRankBadge rank={m.dienstgrad} />
                        </td>
                        <td>
                          <ChevronRight size={18} className="text-muted" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'applications' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-muted">Ziehe die Anträge per Drag&Drop in die jeweilige Spalte. Anträge klicken zum Bearbeiten.</p>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, alignItems: 'start' }}>
                {['Neu', 'Einkleidung', 'Account Erstellung', 'Willkommensgespräch', 'Abgeschlossen'].map(statusName => {
                  const columnAntraege = antraege.filter(a => a.status === statusName);
                  return (
                    <div 
                       key={statusName} 
                       className="kanban-column"
                       onDragOver={handleDragOver}
                       onDragLeave={handleDragLeave}
                       onDrop={(e) => handleDrop(e, statusName)}
                       style={{ background: 'var(--bg-muted)', borderRadius: 12, padding: 12, minHeight: 300, transition: 'background 0.2s', border: '2px dashed transparent' }}
                    >
                      <h4 className="font-bold flex items-center justify-between mb-4">
                        {statusName}
                        <span className="badge" style={{ background: '#e2e8f0', color: '#111' }}>{columnAntraege.length}</span>
                      </h4>
                      
                      <div className="flex flex-col gap-2">
                        {columnAntraege.map(a => (
                          <div 
                             key={a.id} 
                             className="card" 
                             draggable
                             onDragStart={(e) => handleDragStart(e, a.id)}
                             onDragEnd={handleDragEnd}
                             onClick={() => setEditingAntrag(a)}
                             style={{ padding: 12, cursor: 'grab', userSelect: 'none', borderLeft: `4px solid ${a.art === 'Aktiv' ? '#22c55e' : a.art === 'Jugend' ? '#eab308' : '#3b82f6'}` }}
                          >
                            <div className="font-bold text-sm mb-1">{a.nachname}, {a.vorname}</div>
                            <div className="text-xs text-muted mb-2 overflow-hidden text-ellipsis whitespace-nowrap">{a.email}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Edit Modal (Kanban) */}
              <AnimatePresence>
                {editingAntrag && (
                   <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="card" style={{ width: '90%', maxWidth: 500, background: 'var(--bg-surface)' }}>
                       <div className="flex justify-between items-center mb-4">
                         <h3 className="text-xl font-bold">Antrag bearbeiten</h3>
                         <button onClick={() => setEditingAntrag(null)} className="btn btn-ghost btn-icon-sm"><X size={20} /></button>
                       </div>
                       <form onSubmit={handleSaveAntrag}>
                          <div className="form-group mb-4">
                            <label className="block text-sm font-semibold mb-1">Status</label>
                            <select className="input w-full" value={editingAntrag.status} onChange={e => setEditingAntrag({ ...editingAntrag, status: e.target.value as any })}>
                               {['Neu', 'Einkleidung', 'Account Erstellung', 'Willkommensgespräch', 'Abgeschlossen'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                          <div className="form-group mb-4">
                            <label className="block text-sm font-semibold mb-1">Vorname</label>
                            <input className="input w-full" value={editingAntrag.vorname} onChange={e => setEditingAntrag({ ...editingAntrag, vorname: e.target.value })} />
                          </div>
                          <div className="form-group mb-4">
                            <label className="block text-sm font-semibold mb-1">Nachname</label>
                            <input className="input w-full" value={editingAntrag.nachname} onChange={e => setEditingAntrag({ ...editingAntrag, nachname: e.target.value })} />
                          </div>
                          <div className="form-group mb-4">
                            <label className="block text-sm font-semibold mb-1">E-Mail</label>
                            <input type="email" className="input w-full" value={editingAntrag.email} onChange={e => setEditingAntrag({ ...editingAntrag, email: e.target.value })} />
                          </div>
                          <button type="submit" className="btn btn-primary w-full justify-center"><Save size={16}/> Speichern</button>
                       </form>
                     </motion.div>
                   </div>
                )}
              </AnimatePresence>

              <style>{`
                .kanban-column.drag-over { border-color: var(--color-primary) !important; background: var(--color-primary-muted) !important; }
                .card.dragging { opacity: 0.5; }
              `}</style>
            </motion.div>
          )}

          {activeTab === 'training' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid-2" style={{ gap: 24 }}>
              <div className="card">
                <h3 className="section-title"><GraduationCap size={20} /> MP-Feuer</h3>
                <div className="form-group mb-6">
                  <input type="text" className="input bg-gray-50" readOnly value={config.mpFeuerUrl || ''} />
                </div>
                <a href={config.mpFeuerUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full justify-center">
                   Zu MP-Feuer wechseln <ExternalLink size={16} />
                </a>
              </div>
              <div className="card relative overflow-hidden">
                <h3 className="section-title"><Upload size={20} /> CSV / Excel Import</h3>
                <div style={{ border: '2px dashed var(--border-color)', borderRadius: 12, padding: 32, textAlign: 'center', background: 'var(--bg-muted)' }}>
                  <Upload size={32} className="text-muted mx-auto mb-4" />
                  <button className="btn btn-secondary mx-auto">Datei auswählen</button>
                </div>
              </div>
            </motion.div>
          )}
          
          {activeTab === 'events' && (
            <div className="card text-center py-10"><Calendar size={48} className="mx-auto text-muted mb-4" opacity={0.5} /><h3 className="text-xl font-bold">Terminplanung</h3></div>
          )}
          {activeTab === 'secretary' && (
            <div className="card text-center py-10 border-l-4" style={{ borderLeftColor: 'var(--color-blue)' }}><FileText size={48} className="mx-auto text-muted mb-4" opacity={0.5} /><h3 className="text-xl font-bold">Protokolle</h3></div>
          )}
        </>
      )}
    </div>
  );
}
