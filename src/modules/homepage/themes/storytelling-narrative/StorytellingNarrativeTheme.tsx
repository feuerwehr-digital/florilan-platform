import type { ThemeComponentProps } from '../types';

export function StorytellingNarrativeTheme({ compact = false }: ThemeComponentProps) {
  return (
    <div style={{ minHeight: compact ? 240 : 860, background: '#170f33', color: '#f5f3ff', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(167,139,250,0.36)' }}>
      <div style={{ padding: compact ? '10px 12px' : '16px 24px', borderBottom: '1px solid rgba(167,139,250,0.35)', background: 'rgba(49,46,129,0.92)', display: 'flex', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: compact ? 10 : 13, letterSpacing: 0.5 }}>EINSATZGESCHICHTEN</strong>
        <span style={{ fontSize: compact ? 8 : 11, color: '#ddd6fe' }}>REPORTAGE | BILDER | TEAM</span>
      </div>

      <div style={{ padding: compact ? '12px 12px 14px' : '26px 24px 30px', background: 'linear-gradient(145deg, rgba(99,102,241,0.36), rgba(126,34,206,0.9) 66%)' }}>
        <div style={{ fontSize: compact ? 16 : 35, fontWeight: 900, lineHeight: 1.08 }}>Wenn Sekunden zaehlen,<br />zaehlt Vertrauen.</div>
        {!compact && <p style={{ marginTop: 12, color: '#e9d5ff', maxWidth: 640 }}>Magazinartiges Theme mit Fokus auf emotionale Einsatzberichte, Teamstimmen und starke Bildsprache.</p>}
      </div>

      <div style={{ padding: compact ? '10px 12px' : '20px 24px', display: 'grid', gridTemplateColumns: compact ? '1fr 1fr' : '1.4fr 1fr', gap: 10 }}>
        <div style={{ borderRadius: 10, border: '1px solid rgba(167,139,250,0.38)', background: 'rgba(76,29,149,0.6)', padding: compact ? 8 : 12 }}>
          <div style={{ fontWeight: 800, marginBottom: 6, fontSize: compact ? 11 : 15 }}>Einsatzbericht B11</div>
          <div style={{ fontSize: compact ? 9 : 12, color: '#e9d5ff' }}>Technische Rettung bei schwerem Verkehrsunfall, 4 Personen betreut.</div>
        </div>
        <div style={{ borderRadius: 10, border: '1px solid rgba(167,139,250,0.38)', background: 'rgba(76,29,149,0.6)', padding: compact ? 8 : 12 }}>
          <div style={{ fontWeight: 800, marginBottom: 6, fontSize: compact ? 11 : 15 }}>Bildergalerie</div>
          <div style={{ fontSize: compact ? 9 : 12, color: '#e9d5ff' }}>Tag der offenen Tuer 2026.</div>
        </div>
      </div>

      {!compact && (
        <div style={{ padding: '0 24px 24px' }}>
          <div style={{ borderRadius: 12, border: '1px solid rgba(236,72,153,0.45)', background: 'rgba(76,29,149,0.55)', padding: 14 }}>
            <div style={{ fontSize: 12, color: '#f9a8d4', marginBottom: 8 }}>STIMME AUS DER WEHR</div>
            "Kameradschaft ist fuer uns kein Slogan, sondern gelebter Alltag im Einsatz."
          </div>
        </div>
      )}
    </div>
  );
}
