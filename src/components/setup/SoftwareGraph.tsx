import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Search, X, ChevronRight } from 'lucide-react';
import { SOFTWARE_CATALOG, getAllSoftwareItems, type SoftwareCategory, type SoftwareItem } from '../../data/softwareCatalog';

interface SoftwareGraphProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
}

const NO_SOFTWARE_ID = 'no-software';

type FullscreenMode =
  | { kind: 'all' }
  | { kind: 'category'; categoryId: string };

function matchesQuery(item: SoftwareItem, query: string): boolean {
  if (!query.trim()) return true;
  const normalized = query.toLowerCase();
  const haystack = [item.name, item.description, item.tags.join(' ')].join(' ').toLowerCase();
  return haystack.includes(normalized);
}

function selectedInCategoryCount(category: SoftwareCategory, selectedIds: string[]): number {
  return category.items.filter(item => selectedIds.includes(item.id)).length;
}

export function SoftwareGraph({ selectedIds, onToggle }: SoftwareGraphProps) {
  const [query, setQuery] = useState('');
  const [fullscreen, setFullscreen] = useState<FullscreenMode | null>(null);
  const [logoAttemptIndex, setLogoAttemptIndex] = useState<Record<string, number>>({});

  const hasNoSoftwareSelected = selectedIds.includes(NO_SOFTWARE_ID);
  const selectedCount = selectedIds.filter(id => id !== NO_SOFTWARE_ID).length;
  const allItems = getAllSoftwareItems();

  const activeCategory = useMemo(() => {
    if (!fullscreen || fullscreen.kind !== 'category') return null;
    return SOFTWARE_CATALOG.find(category => category.id === fullscreen.categoryId) ?? null;
  }, [fullscreen]);

  const fullscreenItems = useMemo(() => {
    const baseItems = fullscreen?.kind === 'all'
      ? allItems
      : (activeCategory?.items ?? []);

    return baseItems.filter(item => matchesQuery(item, query));
  }, [fullscreen, activeCategory, allItems, query]);

  useEffect(() => {
    if (!fullscreen) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFullscreen(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreen]);

  const openAllSearch = () => {
    setQuery('');
    setFullscreen({ kind: 'all' });
  };

  const openCategory = (categoryId: string) => {
    setQuery('');
    setFullscreen({ kind: 'category', categoryId });
  };

  const getLogoCandidates = (item: SoftwareItem): string[] => {
    const candidates: string[] = [];

    if (item.logoUrl) {
      candidates.push(item.logoUrl);

      // Special case for Clearbit URLs: extract the target domain and add robust favicon providers.
      const clearbitPrefix = 'https://logo.clearbit.com/';
      if (item.logoUrl.startsWith(clearbitPrefix)) {
        const domain = item.logoUrl.slice(clearbitPrefix.length).split('/')[0].trim();
        if (domain) {
          candidates.push(`https://icons.duckduckgo.com/ip3/${domain}.ico`);
          candidates.push(`https://www.google.com/s2/favicons?domain=${domain}&sz=64`);
        }
      }
    }

    candidates.push('/favicon.svg');
    return Array.from(new Set(candidates));
  };

  const getLogoSrc = (item: SoftwareItem): string => {
    const candidates = getLogoCandidates(item);
    const attemptIndex = logoAttemptIndex[item.id] ?? 0;
    return candidates[Math.min(attemptIndex, candidates.length - 1)];
  };

  const handleLogoError = (item: SoftwareItem) => {
    const candidates = getLogoCandidates(item);
    setLogoAttemptIndex(prev => {
      const current = prev[item.id] ?? 0;
      if (current >= candidates.length - 1) {
        return prev;
      }
      return { ...prev, [item.id]: current + 1 };
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>
          {hasNoSoftwareSelected ? 'Aktuell keine Software ausgewaehlt' : `${selectedCount} ausgewaehlt`}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {selectedIds.filter(id => id !== NO_SOFTWARE_ID).slice(0, 4).map(id => {
            const item = allItems.find(entry => entry.id === id);
            if (!item) return null;

            return (
              <span
                key={id}
                style={{
                  padding: '5px 10px',
                  borderRadius: 999,
                  background: `${item.color}18`,
                  border: `1px solid ${item.color}40`,
                  color: 'white',
                  fontSize: 12,
                }}
              >
                {item.name}
              </span>
            );
          })}
          {selectedIds.filter(id => id !== NO_SOFTWARE_ID).length > 4 && (
            <span style={{ padding: '5px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
              +{selectedIds.filter(id => id !== NO_SOFTWARE_ID).length - 4}
            </span>
          )}
        </div>
      </div>

      <button
        onClick={() => onToggle(NO_SOFTWARE_ID)}
        style={{
          width: '100%',
          marginBottom: 16,
          borderRadius: 12,
          border: `1.5px solid ${hasNoSoftwareSelected ? '#22c55e' : 'rgba(255,255,255,0.15)'}`,
          background: hasNoSoftwareSelected ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.04)',
          color: 'white',
          textAlign: 'left',
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: 'pointer',
        }}
      >
        <span style={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: `2px solid ${hasNoSoftwareSelected ? '#22c55e' : 'rgba(255,255,255,0.3)'}`,
          background: hasNoSoftwareSelected ? '#22c55e' : 'transparent',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {hasNoSoftwareSelected && <Check size={11} color="white" />}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Aktuell noch keine Software im Einsatz</span>
      </button>

      <div style={{ marginBottom: 14 }}>
        <label style={{ display: 'block', color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Vollstaendige Suche
        </label>
        <button
          onClick={openAllSearch}
          style={{
            width: '100%',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.16)',
            background: 'rgba(255,255,255,0.05)',
            color: 'white',
            padding: '11px 12px',
            textAlign: 'left',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Search size={15} color="rgba(255,255,255,0.65)" />
          Alle Systeme durchsuchen (Fullscreen)
        </button>
      </div>

      <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, marginBottom: 10 }}>
        Oder Kategorie waehlen. Dann oeffnet sich die Fullscreen-Ansicht fuer diese Kategorie.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        {SOFTWARE_CATALOG.map(category => {
          const Icon = category.icon;
          const selected = selectedInCategoryCount(category, selectedIds);

          return (
            <button
              key={category.id}
              onClick={() => openCategory(category.id)}
              style={{
                borderRadius: 14,
                border: `1px solid ${category.color}55`,
                background: 'rgba(255,255,255,0.04)',
                color: 'white',
                padding: '14px 14px',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: `${category.color}25`,
                    border: `1px solid ${category.color}66`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Icon size={15} color={category.color} />
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{category.name}</span>
                </div>
                <ChevronRight size={16} color="rgba(255,255,255,0.55)" />
              </div>
              <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, lineHeight: 1.35 }}>{category.description}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>
                <span>{category.items.length} Systeme</span>
                <span>{selected} ausgewaehlt</span>
              </div>
            </button>
          );
        })}
      </div>

      {fullscreen && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(5, 3, 8, 0.88)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            flexDirection: 'column',
            padding: '20px clamp(16px, 3vw, 36px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12 }}>
            <div style={{ color: 'white' }}>
              <div style={{ fontSize: 11, letterSpacing: '0.8px', textTransform: 'uppercase', opacity: 0.65 }}>
                {fullscreen.kind === 'all' ? 'Vollstaendige Suche' : 'Kategorie'}
              </div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>
                {fullscreen.kind === 'all' ? 'Alle Software-Systeme' : (activeCategory?.name ?? 'Kategorie')}
              </div>
            </div>
            <button
              onClick={() => setFullscreen(null)}
              style={{
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.08)',
                color: 'white',
                borderRadius: 10,
                padding: '10px 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <X size={14} /> Schliessen
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
              <Search size={16} color="rgba(255,255,255,0.35)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Nach Hersteller, Produkt oder Stichwort suchen ..."
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 38px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.16)',
                  background: 'rgba(255,255,255,0.06)',
                  color: 'white',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </div>
            <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>{fullscreenItems.length} Treffer</div>
          </div>

          <div style={{
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.04)',
            padding: 14,
            flex: 1,
            overflow: 'auto',
          }}>
            {fullscreenItems.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {fullscreenItems.map(item => {
                  const isSelected = selectedIds.includes(item.id);
                  const logoSrc = getLogoSrc(item);

                  return (
                    <button
                      key={item.id}
                      onClick={() => onToggle(item.id)}
                      style={{
                        borderRadius: 14,
                        border: `1.5px solid ${isSelected ? item.color : 'rgba(255,255,255,0.16)'}`,
                        background: isSelected ? `${item.color}20` : 'rgba(255,255,255,0.05)',
                        color: 'white',
                        textAlign: 'left',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        minHeight: 84,
                        position: 'relative',
                      }}
                    >
                      <span style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        background: 'rgba(255,255,255,0.94)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}>
                        <img
                          src={logoSrc}
                          alt={`${item.name} Logo`}
                          style={{ width: 30, height: 30, objectFit: 'contain' }}
                          onError={() => handleLogoError(item)}
                        />
                      </span>

                      <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span style={{ fontWeight: 700, fontSize: 13 }}>{item.name}</span>
                        <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, lineHeight: 1.35 }}>{item.description}</span>
                      </span>

                      <span style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: `2px solid ${isSelected ? item.color : 'rgba(255,255,255,0.3)'}`,
                        background: isSelected ? item.color : 'transparent',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        {isSelected && <Check size={10} color="white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{
                border: '1px dashed rgba(255,255,255,0.2)',
                borderRadius: 12,
                padding: 24,
                textAlign: 'center',
                color: 'rgba(255,255,255,0.6)',
              }}>
                Keine Treffer fuer diese Suche.
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
