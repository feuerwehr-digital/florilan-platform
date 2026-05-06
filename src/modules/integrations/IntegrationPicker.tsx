import { useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { INTEGRATION_CATALOG, INTEGRATION_CATEGORIES, type Integration } from './catalog';

interface IntegrationPickerProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
  /** Optional: pass true/false to force dark/light styling. Defaults to true (dark). */
  isDarkMode?: boolean;
}

const NO_SOFTWARE_ID = 'no-software';

function LogoImage({ integration }: { integration: Integration }) {
  const [failed, setFailed] = useState(false);

  if (!integration.logoUrl || failed) {
    return (
      <div style={{
        width: 36, height: 36,
        borderRadius: 8,
        background: `${integration.color}22`,
        border: `1px solid ${integration.color}44`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10, fontWeight: 800, color: integration.color,
        flexShrink: 0,
        letterSpacing: '-0.5px',
      }}>
        {integration.logoText}
      </div>
    );
  }

  return (
    <div style={{
      width: 36, height: 36,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.92)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      <img
        src={integration.logoUrl}
        alt={integration.name}
        style={{ width: 26, height: 26, objectFit: 'contain' }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function IntegrationPicker({ selectedIds, onToggle, isDarkMode = true }: IntegrationPickerProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const hasNoSoftware = selectedIds.includes(NO_SOFTWARE_ID);
  const selectedCount = selectedIds.filter(id => id !== NO_SOFTWARE_ID).length;

  // Adaptive colors
  const textPrimary = isDarkMode ? 'white' : 'rgba(0,0,0,0.85)';
  const textMuted = isDarkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)';
  const inputBg = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
  const inputBorder = isDarkMode ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.12)';
  const noSwBg = isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
  const itemBg = isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
  const pillInactiveBorder = isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const pillInactiveColor = isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.45)';
  const pillAllActiveBg = isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  const pillAllActiveColor = isDarkMode ? 'white' : 'rgba(0,0,0,0.80)';
  const pillAllActiveBorder = isDarkMode ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.25)';
  const emptyBorder = isDarkMode ? '1px dashed rgba(255,255,255,0.12)' : '1px dashed rgba(0,0,0,0.12)';
  const emptyColor = isDarkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)';
  const countColor = isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
  const clearBtnColor = isDarkMode ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)';
  const searchIconColor = isDarkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.30)';

  const filtered = INTEGRATION_CATALOG.filter(item => {
    if (activeCategory && item.category !== activeCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some(t => t.includes(q))
      );
    }
    return true;
  });

  return (
    <div>
      {/* Selected summary chips */}
      {selectedCount > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {selectedIds.filter(id => id !== NO_SOFTWARE_ID).map(id => {
            const item = INTEGRATION_CATALOG.find(i => i.id === id);
            if (!item) return null;
            return (
              <button
                key={id}
                onClick={() => onToggle(id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '4px 10px 4px 6px',
                  borderRadius: 999,
                  background: `${item.color}20`,
                  border: `1px solid ${item.color}50`,
                  color: textPrimary,
                  fontSize: 12, fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span style={{
                  width: 16, height: 16, borderRadius: '50%',
                  background: item.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Check size={10} color="white" />
                </span>
                {item.name}
                <X size={11} color={textMuted} />
              </button>
            );
          })}
        </div>
      )}

      {/* "No software" option */}
      <button
        onClick={() => onToggle(NO_SOFTWARE_ID)}
        style={{
          width: '100%',
          marginBottom: 14,
          borderRadius: 10,
          border: `1.5px solid ${hasNoSoftware ? '#22c55e' : pillInactiveBorder}`,
          background: hasNoSoftware ? 'rgba(34,197,94,0.10)' : noSwBg,
          color: textMuted,
          textAlign: 'left',
          padding: '10px 14px',
          display: 'flex', alignItems: 'center', gap: 10,
          cursor: 'pointer',
          fontSize: 13,
          transition: 'all 0.15s',
        }}
      >
        <span style={{
          width: 18, height: 18, borderRadius: '50%',
          border: `2px solid ${hasNoSoftware ? '#22c55e' : pillInactiveBorder}`,
          background: hasNoSoftware ? '#22c55e' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {hasNoSoftware && <Check size={11} color="white" />}
        </span>
        Wir nutzen aktuell noch keine dieser Systeme
      </button>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <Search size={14} color={searchIconColor} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Suchen..."
          style={{
            width: '100%',
            padding: '9px 12px 9px 32px',
            borderRadius: 10,
            border: inputBorder,
            background: inputBg,
            color: textPrimary,
            fontSize: 13,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: clearBtnColor, display: 'flex' }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Category filter pills */}
      {!search && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            onClick={() => setActiveCategory(null)}
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              border: `1px solid ${activeCategory === null ? pillAllActiveBorder : pillInactiveBorder}`,
              background: activeCategory === null ? pillAllActiveBg : 'transparent',
              color: activeCategory === null ? pillAllActiveColor : pillInactiveColor,
              fontSize: 12, fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            Alle
          </button>
          {INTEGRATION_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                border: `1px solid ${activeCategory === cat.id ? cat.color : pillInactiveBorder}`,
                background: activeCategory === cat.id ? `${cat.color}20` : 'transparent',
                color: activeCategory === cat.id ? cat.color : pillInactiveColor,
                fontSize: 12, fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Integration grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 8,
        maxHeight: 340,
        overflowY: 'auto',
        paddingRight: 2,
      }}>
        {filtered.map(item => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => onToggle(item.id)}
              style={{
                borderRadius: 12,
                border: `1.5px solid ${isSelected ? item.color : pillInactiveBorder}`,
                background: isSelected ? `${item.color}18` : itemBg,
                color: textPrimary,
                textAlign: 'left',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                transition: 'all 0.15s',
                position: 'relative',
              }}
            >
              <LogoImage integration={item} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 10, color: textMuted, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {item.description}
                </div>
              </div>
              {isSelected && (
                <span style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 16, height: 16, borderRadius: '50%',
                  background: item.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Check size={10} color="white" />
                </span>
              )}
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            padding: '24px',
            textAlign: 'center',
            color: emptyColor,
            fontSize: 13,
            border: emptyBorder,
            borderRadius: 12,
          }}>
            Keine Integrationen gefunden.
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <div style={{ marginTop: 8, fontSize: 11, color: countColor, textAlign: 'right' }}>
          {filtered.length} {filtered.length === 1 ? 'Integration' : 'Integrationen'} · {selectedCount} ausgewählt
        </div>
      )}
    </div>
  );
}
