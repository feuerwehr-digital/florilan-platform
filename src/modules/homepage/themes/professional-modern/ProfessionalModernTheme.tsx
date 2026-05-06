import type { ThemeComponentProps } from '../types';

export function ProfessionalModernTheme({ compact = false }: ThemeComponentProps) {
  return (
    <div style={{ minHeight: compact ? 240 : 860, background: '#060b12', color: '#f8fafc', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(148,163,184,0.28)' }}>
      <div style={{ padding: compact ? '10px 12px' : '16px 24px', borderBottom: '1px solid rgba(148,163,184,0.25)', background: 'rgba(15,23,42,0.9)', display: 'flex', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: compact ? 10 : 13, letterSpacing: 0.5 }}>FEUERWEHR PORTAL</strong>
        <span style={{ fontSize: compact ? 8 : 11, color: '#93c5fd' }}>ADMIN | BERICHTE | PRESSE</span>
      </div>

      <div style={{ padding: compact ? '12px 12px 14px' : '26px 24px 30px', background: 'linear-gradient(155deg, rgba(30,64,175,0.33), rgba(15,23,42,0.95) 58%)' }}>
        <div style={{ fontSize: compact ? 16 : 35, fontWeight: 900, lineHeight: 1.08 }}>Lagebild. Transparenz.<br />Einsatzbereitschaft.</div>
        {!compact && <p style={{ marginTop: 12, color: '#cbd5e1', maxWidth: 640 }}>Strukturiertes Behörden-/Verwaltungsdesign fuer Feuerwehren mit vielen Inhalten und klaren Navigationswegen.</p>}
      </div>

      <div style={{ padding: compact ? '10px 12px' : '20px 24px', display: 'grid', gridTemplateColumns: compact ? 'repeat(3,1fr)' : 'repeat(3,1fr)', gap: 10 }}>
        {[
          ['12', 'Offene Meldungen'],
          ['96%', 'Ausbildungsquote'],
          ['24h', 'Rufbereitschaft'],
        ].map(([value, label]) => (
          <div key={label} style={{ borderRadius: 10, border: '1px solid rgba(148,163,184,0.35)', background: 'rgba(15,23,42,0.85)', padding: compact ? 8 : 12 }}>
            <div style={{ fontSize: compact ? 14 : 26, fontWeight: 800 }}>{value}</div>
            <div style={{ fontSize: compact ? 9 : 12, color: '#94a3b8' }}>{label}</div>
          </div>
        ))}
      </div>

      {!compact && (
        <div style={{ padding: '0 24px 24px', display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 12 }}>
          <div style={{ borderRadius: 12, border: '1px solid rgba(148,163,184,0.35)', background: 'rgba(15,23,42,0.85)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#60a5fa', marginBottom: 8 }}>FUHRPARK STATUS</div>
            Alle Einsatzfahrzeuge einsatzklar. Wartung LF20 am Dienstag geplant.
          </div>
          <div style={{ borderRadius: 12, border: '1px solid rgba(148,163,184,0.35)', background: 'rgba(15,23,42,0.85)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#60a5fa', marginBottom: 8 }}>PRESSEHINWEIS</div>
            Rueckblick auf den Tag der offenen Tuer jetzt online.
          </div>
        </div>
      )}
    </div>
  );
}
