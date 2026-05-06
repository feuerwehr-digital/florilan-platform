import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, User, Upload, Plus, FileText, Settings, History, Check, ChevronDown, RotateCcw, Camera, Cloud } from 'lucide-react';
import type { VerwaltungsMitglied, FieldHistoryEntry } from '../../store/verwaltungStore';
import { useVerwaltungStore } from '../../store/verwaltungStore';
import { useAuthStore } from '../../store';
import { BavarianRankBadge } from './BavarianRankBadge';
import type { BavarianRank } from '../../types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface Props {
  mitglied: VerwaltungsMitglied;
  onBack: () => void;
}

const RANKS: BavarianRank[] = [
  'Kein Dienstgrad', 'Feuerwehranwärter', 'Feuerwehrmann', 'Oberfeuerwehrmann', 
  'Hauptfeuerwehrmann', 'Löschmeister', 'Oberlöschmeister', 'Hauptlöschmeister', 
  'Brandmeister', 'Oberbrandmeister', 'Hauptbrandmeister',
  'Kreisbrandmeister', 'Stadtbrandmeister', 'Kreisbrandinspektor', 'Stadtbrandinspektor', 'Kreisbrandrat', 'Stadtbrandrat',
  'Stellv. Kommandant', 'Kommandant'
];

function RankSelector({ value, onChange, readOnly }: { value?: BavarianRank, onChange: (r: BavarianRank) => void, readOnly: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (readOnly) return (
    <div className="flex items-center gap-2">
      <BavarianRankBadge rank={value} showLabel={false} />
      <span>{value || 'Kein Dienstgrad'}</span>
    </div>
  );

  return (
    <div className="relative" ref={ref}>
      <div 
        className="flex items-center gap-2 cursor-pointer hover:bg-white/5 border border-transparent hover:border-white/10 rounded-md px-2 py-1.5 transition-colors"
        onClick={() => setOpen(!open)}
        title="Dienstgrad ändern"
      >
        <BavarianRankBadge rank={value} showLabel={false} />
        <span className="font-semibold text-[15px]">{value || 'Kein Dienstgrad'}</span>
        <ChevronDown size={14} className="text-gray-400 ml-1" />
      </div>

      {open && (
        <div 
          className="absolute top-full mt-2 left-0 z-50 rounded-xl shadow-2xl border border-white/10 w-72 max-h-[320px] overflow-y-auto"
          style={{ 
             background: 'rgba(25, 25, 25, 0.65)', 
             backdropFilter: 'blur(24px)', 
             WebkitBackdropFilter: 'blur(24px)',
             boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}
        >
          <div className="p-1.5 flex flex-col gap-0.5">
            {RANKS.map(r => (
              <div 
                key={r}
                className={`flex items-center gap-3 px-3 py-2 cursor-pointer rounded-lg transition-colors ${value === r ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-gray-300 hover:text-white'}`}
                onClick={() => { onChange(r); setOpen(false); }}
              >
                <BavarianRankBadge rank={r} showLabel={false} />
                <span className="text-[14px] flex-1">{r}</span>
                {value === r && <Check size={14} className="text-blue-400" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Standardized Editable Action Field
function InlineField({ 
  value, 
  onSave, 
  label, 
  type = 'text', 
  canEdit = false, 
  history = [],
  onRevert
}: { 
  value: string, 
  label: string, 
  type?: string, 
  onSave: (v: string) => void, 
  canEdit: boolean,
  history?: FieldHistoryEntry[],
  onRevert?: (oldVal: string) => void
}) {
  const [editing, setEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [tempVal, setTempVal] = useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close history when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
         setShowHistory(false);
         setEditing(false);
         if (tempVal !== value) onSave(tempVal);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [tempVal, value, onSave]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setEditing(false);
      setShowHistory(false);
      if (tempVal !== value) onSave(tempVal);
    }
    if (e.key === 'Escape') {
       setTempVal(value);
       setEditing(false);
       setShowHistory(false);
    }
  };

  return (
    <div className="form-group mb-5" ref={wrapperRef}>
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest block mb-1.5 pl-1">{label}</label>
      <div className="relative flex items-center group">
        {!editing ? (
          <div 
            className="w-full flex items-center px-3 py-2 rounded-md text-[15px] cursor-pointer hover:bg-[var(--bg-surface-2)] transition-colors"
            style={{ color: 'var(--text-primary)' }}
            onClick={() => { if (canEdit) setEditing(true) }}
          >
             {value || <span className="text-muted italic">Leer</span>}
          </div>
        ) : (
          <input 
            autoFocus
            type={type}
            className="form-input"
            style={{ paddingRight: 74, paddingLeft: 12, paddingBottom: 8, paddingTop: 8 }}
            value={tempVal} 
            onChange={e => setTempVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Wert eingeben..."
          />
        )}
        
        {/* Archive / History Action - only visible when editing */}
        {editing && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
             <button 
                className="btn btn-ghost btn-icon-sm"
                style={{ 
                   padding: 6, 
                   background: showHistory ? 'var(--bg-surface-3)' : 'transparent',
                   color: showHistory ? 'var(--text-primary)' : 'var(--text-muted)'
                }}
                onClick={(e) => { e.preventDefault(); setShowHistory(!showHistory); }}
                title="Historie anzeigen & Wiederherstellen"
             >
                <History size={15} />
             </button>
             <button 
                className="btn btn-icon-sm"
                style={{
                  padding: 6,
                  color: 'var(--color-primary)',
                  background: 'var(--color-primary-muted)'
                }}
                onClick={(e) => { 
                  e.preventDefault(); 
                  setEditing(false); 
                  if(tempVal !== value) onSave(tempVal);
                }}
                title="Speichern"
             >
                <Check size={15} />
             </button>
          </div>
        )}

        {/* History Dropdown */}
        {showHistory && editing && (
          <div 
             className="absolute top-full right-0 mt-3 w-[420px] z-50 rounded-xl overflow-hidden shadow-2xl" 
             style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)', backdropFilter: 'blur(20px)' }}
          >
             <div className="px-4 py-3 flex justify-between items-center" style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                <h4 className="text-[13px] font-bold text-gray-200 flex items-center gap-2">
                  <History size={14} className="text-gray-400" /> Änderungsverlauf
                </h4>
                <div className="text-[11px] font-medium text-gray-300 px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {history.length} Einträge
                </div>
             </div>
             {history.length === 0 ? (
                <div className="text-sm text-gray-500 p-8 text-center" style={{ background: 'rgba(0,0,0,0.1)' }}>
                  <div className="mb-2">Kein Verlauf für dieses Feld.</div>
                  <div className="text-[11px] opacity-60">Bearbeite das Feld, um Historie aufzuzeichnen.</div>
                </div>
             ) : (
                <div className="max-h-[300px] overflow-y-auto w-full" style={{ background: 'rgba(0,0,0,0.1)' }}>
                  <table className="w-full text-left border-collapse">
                    <tbody>
                      {history.map((h, i) => (
                        <tr key={h.id} className="group transition-colors hover:bg-black/20" style={{ borderBottom: i < history.length -1 ? '1px solid var(--border-color)' : 'none' }}>
                           <td className="py-3 px-4 align-top w-[35%]" style={{ borderRight: '1px solid var(--border-color)' }}>
                              <div className="text-[12px] font-medium text-gray-300 mb-0.5">
                                {format(new Date(h.datum), 'dd. MMM', {locale: de})} <span className="text-gray-500">{format(new Date(h.datum), 'HH:mm')}</span>
                              </div>
                              <div className="text-[10px] text-gray-500 truncate" title={h.autor}>👤 {h.autor}</div>
                           </td>
                           <td className="py-3 px-4 align-top">
                              <div className="flex flex-col gap-1.5 text-[12px] font-mono tracking-tight text-white">
                                 <div className="flex items-center gap-2">
                                    <span style={{ color: 'var(--text-muted)' }}>Aus:</span>
                                    <span style={{ color: '#ef4444', textDecoration: 'line-through' }} className="truncate max-w-[140px]" title={h.alterWert || 'Leer'}>{h.alterWert || 'Leer'}</span>
                                 </div>
                                 <div className="flex items-center gap-2">
                                    <span style={{ color: 'var(--text-muted)' }}>Zu:&nbsp;&nbsp;</span>
                                    <span style={{ color: '#22c55e' }} className="truncate max-w-[140px]" title={h.neuerWert || 'Leer'}>{h.neuerWert || 'Leer'}</span>
                                 </div>
                              </div>
                           </td>
                           <td className="py-3 pr-4 align-middle text-right pl-2">
                             {canEdit && onRevert && (
                               <button 
                                 onClick={(e) => { 
                                   e.preventDefault();
                                   onRevert(h.alterWert); 
                                   setShowHistory(false); 
                                   setEditing(false);
                                 }} 
                                 className="opacity-0 group-hover:opacity-100 btn btn-sm btn-icon-sm ml-auto shadow-sm"
                                 style={{ background: 'var(--bg-surface-3)', color: 'var(--text-primary)' }}
                                 title="Wert wiederherstellen"
                               >
                                  <RotateCcw size={14} />
                               </button>
                             )}
                           </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
}

export function MitgliederDetailView({ mitglied, onBack }: Props) {
  const { user } = useAuthStore();
  const { updatePersonaldaten, addZertifikatZuQualifikation, setDienstgrad } = useVerwaltungStore();
  
  const [activeTab, setActiveTab] = useState<'stammdaten' | 'personalstand' | 'dokumente' | 'ausstattung' | 'historie'>('stammdaten');

  // === Berechtigungen berechnen ===
  const userRoles: string[] = (user as any)?.roles || [];
  const isSelf = (user as any)?.email === mitglied.personal.ms365Email || (user as any)?.email === mitglied.personal.email;
  const canEditStammdaten = !!(isSelf || ['admin', 'verwaltung', 'vorstand', 'kommandant'].some(r => userRoles.includes(r)));
  const canEditPersonalstand = !!(['admin', 'verwaltung', 'vorstand', 'kommandant', 'gruppenfuehrer'].some(r => userRoles.includes(r)));
  // canEditAusstattung: not yet used in UI (placeholder for future)

  // Field Saver
  const saveField = (key: keyof typeof mitglied.personal, value: string) => {
    updatePersonaldaten(mitglied.id, { [key]: value });
  };

  const handleUploadClick = (qualId: string) => {
    if (!canEditPersonalstand) return;
    addZertifikatZuQualifikation(mitglied.id, qualId, `/mocks/uploaded_${Date.now()}.pdf`);
  };

  const getHistoryForField = (fieldName: string) => {
     return mitglied.historie?.filter(h => h.feld === fieldName) || [];
  };

  return (
    <div className="motion-div">
      <div className="flex items-center gap-4 mb-6">
        <button className="btn btn-ghost btn-icon" onClick={onBack}>
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center gap-6 p-6 border-b border-gray-800">
          {/* M365 Avatar */}
          <div className="relative group cursor-pointer shrink-0 w-16 h-16 rounded-full overflow-hidden flex items-center justify-center transition-all shadow-md" 
               style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)' }}
               onClick={() => {
                  const input = document.getElementById('avatar-upload');
                  if (input) input.click();
               }}>
             <User size={28} style={{ color: 'var(--text-muted)' }} className="group-hover:opacity-0 transition-opacity" />
             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera size={20} className="text-white" />
             </div>
             <input 
                type="file" 
                id="avatar-upload" 
                className="hidden"
                style={{ display: 'none' }}
                accept="image/*"
                onChange={(e) => {
                   if(e.target.files && e.target.files[0]) {
                      console.log('Upload avatar');
                   }
                }}
             />
          </div>
          
          <div className="flex flex-col justify-center">
             <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold flex items-center gap-3" style={{ lineHeight: 1.1 }}>
                  {mitglied.personal.vorname} {mitglied.personal.zuname}
                </h2>
                {mitglied.personal.ms365Email && (
                   <div className="bg-[#1e40af]/20 border border-[#3b82f6]/30 text-[#60a5fa] text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded flex items-center gap-1">
                      <Cloud size={10} /> M365 Sync
                   </div>
                )}
             </div>
            <div className="text-muted text-sm mt-1 flex items-center gap-4">
              <span className={`badge ${mitglied.status === 'Aktiv' ? 'badge-green' : 'badge-blue'}`}>{mitglied.status}</span>
              <span>syBOS-ID: {mitglied.personal.syBosId || '—'}</span>
              <div className="h-4 w-[1px] bg-gray-700" />
              <RankSelector 
                 value={mitglied.dienstgrad} 
                 readOnly={!canEditPersonalstand}
                 onChange={(r) => setDienstgrad(mitglied.id, r)} 
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-6" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 0, overflowX: 'auto' }}>
        {[
          { key: 'stammdaten', label: 'Stammdaten & Persönliches' },
          { key: 'personalstand', label: 'Personalstand (Qualifikationen)' },
          { key: 'dokumente', label: 'Dokumente' },
          { key: 'ausstattung', label: 'Ausstattung' },
          { key: 'historie', label: 'Gesamt-Historie' },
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
              transition: 'all 0.2s', marginBottom: -1, borderRadius: '8px 8px 0 0',
              whiteSpace: 'nowrap'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ minHeight: 400 }}>
        
        {/* ======================================================== */}
        {/* REITER: STAMMDATEN */}
        {/* ======================================================== */}
        {activeTab === 'stammdaten' && (
          <div>
            {/* Top row: 2 columns */}
            <div className="grid-2" style={{ gap: 48, marginBottom: 48 }}>
               <div>
                  <h3 className="section-title mb-6">Persönliche Daten</h3>
                  <InlineField canEdit={canEditStammdaten} label="Anrede" value={mitglied.personal.anrede} onSave={(v) => saveField('anrede', v)} history={getHistoryForField('anrede')} onRevert={(old) => saveField('anrede', old)} />
                  <div className="grid-2 gap-4">
                    <InlineField canEdit={canEditStammdaten} label="Vorname" value={mitglied.personal.vorname} onSave={(v) => saveField('vorname', v)} history={getHistoryForField('vorname')} onRevert={(old) => saveField('vorname', old)} />
                    <InlineField canEdit={canEditStammdaten} label="Nachname" value={mitglied.personal.zuname} onSave={(v) => saveField('zuname', v)} history={getHistoryForField('zuname')} onRevert={(old) => saveField('zuname', old)} />
                  </div>
                  <InlineField canEdit={canEditStammdaten} label="Geburtsdatum (YYYY-MM-DD)" type="date" value={mitglied.personal.geburtsdatum} onSave={(v) => saveField('geburtsdatum', v)} history={getHistoryForField('geburtsdatum')} onRevert={(old) => saveField('geburtsdatum', old)} />
                  <InlineField canEdit={canEditStammdaten} label="Beruf" value={mitglied.personal.beruf || ''} onSave={(v) => saveField('beruf', v)} history={getHistoryForField('beruf')} onRevert={(old) => saveField('beruf', old)} />
               </div>
               
               <div>
                  <h3 className="section-title mb-6">Kontakt & Erreichbarkeit</h3>
                  <InlineField canEdit={canEditStammdaten} label="Straße & Hausnummer" value={mitglied.personal.strasse} onSave={(v) => saveField('strasse', v)} history={getHistoryForField('strasse')} onRevert={(old) => saveField('strasse', old)} />
                  <InlineField canEdit={canEditStammdaten} label="PLZ & Ort" value={mitglied.personal.plzOrt} onSave={(v) => saveField('plzOrt', v)} history={getHistoryForField('plzOrt')} onRevert={(old) => saveField('plzOrt', old)} />
                  <InlineField canEdit={canEditStammdaten} label="E-Mail Privat" type="email" value={mitglied.personal.email} onSave={(v) => saveField('email', v)} history={getHistoryForField('email')} onRevert={(old) => saveField('email', old)} />
                  <InlineField canEdit={canEditStammdaten} label="Mobiltelefon" type="tel" value={mitglied.personal.telefonMobil || ''} onSave={(v) => saveField('telefonMobil', v)} history={getHistoryForField('telefonMobil')} onRevert={(old) => saveField('telefonMobil', old)} />
               </div>
            </div>

            {/* Bottom row: Full width M365 */}
            {mitglied.personal.ms365Email && (
              <div style={{ marginTop: 40, paddingTop: 40, borderTop: '1px solid var(--border-color)' }}>
                  <h3 className="section-title mb-6 flex items-center gap-2">
                     <Cloud size={18} className="text-blue-400" />
                     Microsoft 365 (Entra ID)
                  </h3>
                  <div className="grid-2" style={{ gap: 48 }}>
                     <div className="form-group mb-5">
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest block mb-1.5 pl-1">Prinzipalname (UPN)</label>
                        <div className="w-full flex items-center px-3 py-2 rounded-md text-[15px]" style={{ color: 'var(--text-primary)', background: 'var(--bg-surface-2)' }}>
                           {mitglied.personal.ms365Email}
                        </div>
                     </div>
                     <div className="form-group mb-5">
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest block mb-1.5 pl-1">Kontostatus</label>
                        <div className="w-full flex items-center px-3 py-2 rounded-md text-[15px] font-semibold text-emerald-400" style={{ background: 'var(--bg-surface-2)' }}>
                           <Check size={16} className="mr-1.5" /> Aktiv & Lizenziert
                        </div>
                     </div>
                  </div>
                  <div className="text-[13px] px-2" style={{ color: 'var(--text-muted)' }}>
                    💡 Diese Identität wird für das Single Sign-On (SSO) und Exchange genutzt. Profilbild und Passwort werden von M365 verwaltet.
                  </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* REITER: PERSONALSTAND */}
        {/* ======================================================== */}
        {activeTab === 'personalstand' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="section-title m-0">Relevante Qualifikationen</h3>
              {canEditPersonalstand && <button className="btn btn-secondary btn-sm"><Plus size={16} /> Hinzufügen</button>}
            </div>
            
            <div className="table-container mb-12">
              <table className="table">
                <thead>
                  <tr>
                    <th>Typ</th>
                    <th>Bezeichnung</th>
                    <th>Gültig ab</th>
                    <th>Zertifikat / Anhang</th>
                    <th>Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {mitglied.qualifikationen.map(q => (
                    <tr key={q.id}>
                      <td>
                        <span className={`badge ${q.typ === 'Funktion' ? 'badge-red' : q.typ === 'Dienstgrad' ? 'badge-blue' : 'badge-purple'}`}>
                          {q.typ}
                        </span>
                      </td>
                      <td className="font-medium">
                         {q.typ === 'Dienstgrad' ? (
                            <div className="flex items-center gap-2">
                               <BavarianRankBadge rank={q.bezeichnung as any} showLabel={false} />
                               <span>{q.bezeichnung}</span>
                            </div>
                         ) : q.bezeichnung}
                      </td>
                      <td>{format(new Date(q.datumVon), 'dd.MM.yyyy', { locale: de })}</td>
                      <td>
                        {q.zertifikatUrl ? (
                           <div className="flex items-center gap-2 text-sm text-green-600 font-semibold cursor-pointer hover:underline">
                              <FileText size={16} /> hinterlegt (PDF)
                           </div>
                        ) : (
                          canEditPersonalstand && (
                            <button onClick={() => handleUploadClick(q.id)} className="btn btn-ghost btn-sm text-muted" style={{ padding: '4px 8px' }}>
                               <Upload size={14} /> Anhängen
                            </button>
                          )
                        )}
                      </td>
                      <td>
                        {canEditPersonalstand && <button className="btn btn-ghost btn-icon-sm"><Settings size={14} /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Historie der Qualifikationen */}
            <h4 className="text-sm font-bold text-muted uppercase flex items-center gap-2 mb-4"><History size={16} /> Ernennungs-Historie</h4>
            <div className="relative pl-4 border-l-2 border-gray-700 space-y-6">
               <div className="relative">
                 <div className="absolute -left-[21px] top-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#111]" />
                 <div className="text-sm font-bold text-gray-300">24.03.2025 – Atemschutzgeräteträger bestanden</div>
                 <div className="text-xs text-gray-500">Erfasst durch: Löschmeister Meier</div>
               </div>
               <div className="relative">
                 <div className="absolute -left-[21px] top-1 w-3 h-3 bg-gray-600 rounded-full border-2 border-[#111]" />
                 <div className="text-sm font-bold text-gray-300">06.01.2023 – Beförderung zum Oberfeuerwehrmann</div>
                 <div className="text-xs text-gray-500">Jahreshauptversammlung</div>
               </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* REITER: GESAMT-HISTORIE */}
        {/* ======================================================== */}
        {activeTab === 'historie' && (
           <div>
             <h3 className="section-title mb-6">Aktivitäten & Änderungen</h3>
             {mitglied.historie && mitglied.historie.length > 0 ? (
               <div className="space-y-4">
                 {mitglied.historie.map(h => (
                   <div key={h.id} className="p-4 bg-gray-800/30 border border-gray-700/50 rounded-lg flex items-center justify-between">
                      <div>
                         <div className="text-sm font-bold text-primary mb-1 uppercase tracking-widest text-xs">Feld: {h.feld}</div>
                         <div className="flex gap-4 items-center">
                            <span className="line-through text-red-400 opacity-80">{h.alterWert || 'Leer'}</span>
                            <span className="text-muted">→</span>
                            <span className="text-green-400 font-bold">{h.neuerWert || 'Leer'}</span>
                         </div>
                      </div>
                      <div className="text-right">
                         <div className="text-sm text-gray-300">{format(new Date(h.datum), 'dd.MM.yyyy HH:mm')}</div>
                         <div className="text-xs text-gray-500">durch {h.autor}</div>
                      </div>
                   </div>
                 ))}
               </div>
             ) : (
                <div className="text-center py-12 text-muted">Bisher keine Änderungen protokolliert.</div>
             )}
           </div>
        )}

        {activeTab === 'dokumente' && <div className="text-center py-12 text-muted">Ablage für externe Dokumente</div>}
        {activeTab === 'ausstattung' && <div className="text-center py-12 text-muted">Spind- & Materialverwaltung</div>}
      </div>
    </div>
  );
}
