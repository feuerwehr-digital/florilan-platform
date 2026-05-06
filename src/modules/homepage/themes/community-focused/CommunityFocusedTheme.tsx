import type { ThemeComponentProps } from '../types';

export function CommunityFocusedTheme({ compact = false }: ThemeComponentProps) {
  return (
    <div style={{ minHeight: compact ? 240 : 860, background: '#032b25', color: '#ecfeff', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(45,212,191,0.35)' }}>
      <div style={{ padding: compact ? '10px 12px' : '16px 24px', borderBottom: '1px solid rgba(45,212,191,0.34)', background: 'rgba(6,78,59,0.92)', display: 'flex', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: compact ? 10 : 13, letterSpacing: 0.5 }}>UNSERE FEUERWEHR IN DER GEMEINDE</strong>
        <span style={{ fontSize: compact ? 8 : 11, color: '#99f6e4' }}>JUGEND | EHRENAMT | VEREIN</span>
      </div>

      <div style={{ padding: compact ? '12px 12px 14px' : '26px 24px 30px', background: 'linear-gradient(150deg, rgba(13,148,136,0.35), rgba(6,78,59,0.94) 60%)' }}>
        <div style={{ fontSize: compact ? 16 : 35, fontWeight: 900, lineHeight: 1.08 }}>Gemeinsam. Lokal.<br />Einsatzbereit.</div>
        {!compact && <p style={{ marginTop: 12, color: '#ccfbf1', maxWidth: 620 }}>Fokus auf Nachwuchs, Vereinsleben und lokale Beteiligung bei gleichzeitig professioneller Einsatzkommunikation.</p>}
      </div>

      <div style={{ padding: compact ? '10px 12px' : '20px 24px', display: 'grid', gridTemplateColumns: compact ? 'repeat(3,1fr)' : 'repeat(3,1fr)', gap: 10 }}>
        {[
          ['34', 'Jugendgruppe'],
          ['52', 'Aktive Einsaetze'],
          ['18', 'Vereinstermine'],
        ].map(([value, label]) => (
          <div key={label} style={{ borderRadius: 10, border: '1px solid rgba(45,212,191,0.42)', background: 'rgba(15,118,110,0.6)', padding: compact ? 8 : 12 }}>
            <div style={{ fontSize: compact ? 14 : 26, fontWeight: 800 }}>{value}</div>
            <div style={{ fontSize: compact ? 9 : 12, color: '#ccfbf1' }}>{label}</div>
          </div>
        ))}
      </div>

      {!compact && (
        <div style={{ padding: '0 24px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ borderRadius: 12, border: '1px solid rgba(45,212,191,0.42)', background: 'rgba(15,118,110,0.62)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#a7f3d0', marginBottom: 8 }}>MITMACHEN</div>
            Neueinsteigerabend jeden ersten Mittwoch im Monat, 19:00 Uhr.
          </div>
          <div style={{ borderRadius: 12, border: '1px solid rgba(45,212,191,0.42)', background: 'rgba(15,118,110,0.62)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#a7f3d0', marginBottom: 8 }}>VERANSTALTUNG</div>
            Sommerfest am Feuerwehrhaus mit Fahrzeugschau und Kinderprogramm.
          </div>
        </div>
      )}
    </div>
  );
}
