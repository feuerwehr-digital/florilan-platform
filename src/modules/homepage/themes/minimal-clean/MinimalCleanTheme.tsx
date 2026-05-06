import { useMemo, useState } from 'react';
import type { ThemeComponentProps } from '../types';

export function MinimalCleanTheme({ compact = false }: ThemeComponentProps) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  if (compact) {
    return (
      <div style={{ height: 148, background: '#020617', position: 'relative', overflow: 'hidden' }}>
        <iframe
          title="Aktuelle Startseite (Compact Preview)"
          src="/?themePreview=compact"
          style={{
            width: 1280,
            height: 720,
            border: 'none',
            transform: 'scale(0.205)',
            transformOrigin: 'top left',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        <div style={{ position: 'absolute', inset: 0, border: '1px solid rgba(220, 38, 38, 0.34)', borderRadius: 8, pointerEvents: 'none' }} />
      </div>
    );
  }

  const preset = useMemo(() => {
    if (device === 'tablet') {
      return { width: 'min(820px, 100%)', label: 'Tablet' };
    }
    if (device === 'mobile') {
      return { width: 'min(430px, 100%)', label: 'Mobile' };
    }
    return { width: '100%', label: 'Desktop' };
  }, [device]);

  return (
    <div style={{ minHeight: 860, background: '#020617', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px', borderBottom: '1px solid rgba(148,163,184,0.25)', background: 'rgba(2,6,23,0.88)' }}>
        <div style={{ fontSize: 12, color: '#cbd5e1' }}>Live-Vorschau der aktuellen Startseite</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['desktop', 'tablet', 'mobile'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDevice(mode)}
              style={{
                padding: '4px 9px',
                borderRadius: 999,
                border: mode === device ? '1px solid rgba(239,68,68,0.65)' : '1px solid rgba(148,163,184,0.4)',
                background: mode === device ? 'rgba(239,68,68,0.16)' : 'rgba(15,23,42,0.7)',
                color: mode === device ? '#fee2e2' : '#cbd5e1',
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              {mode === 'desktop' ? 'Desktop' : mode === 'tablet' ? 'Tablet' : 'Mobile'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', background: '#020617', padding: 12 }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', paddingBottom: 8 }}>
          <div style={{ borderRadius: 12, border: '1px solid rgba(148,163,184,0.42)', boxShadow: '0 16px 40px rgba(0,0,0,0.45)', overflow: 'hidden', width: preset.width, maxWidth: '100%', height: 'calc(100vh - 220px)', minHeight: 620, background: '#000' }}>
            <iframe
              title={`Aktuelle Startseite (${preset.label})`}
              src="/"
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block',
                background: '#000',
                overflow: 'auto',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
