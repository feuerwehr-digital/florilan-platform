import type { ThemeComponentProps } from '../types';

export function HistoricTraditionTheme({ compact = false }: ThemeComponentProps) {
  return (
    <div style={{ minHeight: compact ? 240 : 860, background: '#1b1611', color: '#fef3c7', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(217,119,6,0.38)' }}>
      <div style={{ padding: compact ? '10px 12px' : '16px 24px', borderBottom: '1px solid rgba(217,119,6,0.38)', background: 'rgba(41,37,36,0.92)', display: 'flex', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: compact ? 10 : 13, letterSpacing: 0.5 }}>CHRONIK DER FEUERWEHR</strong>
        <span style={{ fontSize: compact ? 8 : 11, color: '#fcd34d' }}>TRADITION | ARCHIV | VEREIN</span>
      </div>

      <div style={{ padding: compact ? '12px 12px 14px' : '26px 24px 30px', background: 'linear-gradient(150deg, rgba(120,53,15,0.45), rgba(41,37,36,0.92) 63%)' }}>
        <div style={{ fontSize: compact ? 16 : 35, fontWeight: 900, lineHeight: 1.08 }}>Seit Generationen im<br />Dienst der Sicherheit.</div>
        {!compact && <p style={{ marginTop: 12, color: '#fde68a', maxWidth: 620 }}>Traditionelles Premium-Theme mit Chronik, Vereinsleben und historischer Bildwelt der Wehr.</p>}
      </div>

      <div style={{ padding: compact ? '10px 12px' : '20px 24px', display: 'grid', gridTemplateColumns: compact ? 'repeat(3,1fr)' : 'repeat(3,1fr)', gap: 10 }}>
        {[
          ['1878', 'Gruendung'],
          ['148', 'Jahre Historie'],
          ['2026', 'Neu modernisiert'],
        ].map(([value, label]) => (
          <div key={label} style={{ borderRadius: 10, border: '1px solid rgba(217,119,6,0.4)', background: 'rgba(68,64,60,0.72)', padding: compact ? 8 : 12 }}>
            <div style={{ fontSize: compact ? 14 : 26, fontWeight: 800 }}>{value}</div>
            <div style={{ fontSize: compact ? 9 : 12, color: '#fde68a' }}>{label}</div>
          </div>
        ))}
      </div>

      {!compact && (
        <div style={{ padding: '0 24px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ borderRadius: 12, border: '1px solid rgba(217,119,6,0.4)', background: 'rgba(68,64,60,0.72)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#fcd34d', marginBottom: 8 }}>CHRONIK-HIGHLIGHT</div>
            1954: Erste Motorpumpe im Dienst, 2025: Sanierung des Geraetehauses abgeschlossen.
          </div>
          <div style={{ borderRadius: 12, border: '1px solid rgba(217,119,6,0.4)', background: 'rgba(68,64,60,0.72)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#fcd34d', marginBottom: 8 }}>VEREINSLEBEN</div>
            Historischer Abend und Ausstellung alter Einsatztechnik im Herbst.
          </div>
        </div>
      )}
    </div>
  );
}
