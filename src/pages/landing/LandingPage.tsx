import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, Check, ExternalLink, ChevronDown, ChevronUp,
  Globe, Users, Wrench, ClipboardList, Shirt, Wind,
  Shield, Database, Code2, Heart, Zap, Server,
  Building2, HelpCircle,
} from 'lucide-react';

// ─── Pricing Data ──────────────────────────────────────────────────────────────
const PLANS = [
  {
    id: 'cloud',
    name: 'FloriLAN Cloud',
    price: '19',
    priceUnit: '/ Monat',
    priceSub: 'Jährlich abgerechnet, inkl. Hosting',
    highlight: true,
    badge: 'Empfohlen',
    badgeColor: '#CC0000',
    description: 'Vollständig gehostet, gewartet und aktualisiert. Wir kümmern uns um alles.',
    features: [
      'Unbegrenzte Mitglieder',
      'Automatische Updates',
      'Tägliche Backups + SharePoint-Sync',
      'SSL, CDN, 99.9% SLA',
      'E-Mail-Support',
      'Alle Plugins inklusive',
      'Optionaler Azure AD / M365-Login',
    ],
    cta: 'Kostenlos testen (30 Tage)',
    ctaLink: '#',
    nonprofitNote: 'Feuerwehren erhalten auf Anfrage 80% Rabatt.',
  },
  {
    id: 'selfhosted',
    name: 'FloriLAN Self-Hosted',
    price: '9',
    priceUnit: '/ Monat',
    priceSub: 'Lizenz für eigenen Server / Docker',
    highlight: false,
    badge: null,
    badgeColor: '',
    description: 'Volle Kontrolle. Läuft auf eurem eigenen Server, in der Cloud oder lokal.',
    features: [
      'Eigener Server / Docker',
      'Alle Plugins inklusive',
      'Community Support (GitHub)',
      'Eigene Datenhaltung & DSGVO',
      'Azure / On-Premise / Raspberry Pi',
      'Quellcode-Zugang (Plattform)',
      'Kein Lock-in',
    ],
    cta: 'Lizenz kaufen',
    ctaLink: '#',
    nonprofitNote: '2.000€ Non-Profit-Budget verfügbar →',
  },
  {
    id: 'open',
    name: 'Plugin-SDK',
    price: '0',
    priceUnit: 'kostenlos',
    priceSub: 'Open Source · MIT Lizenz',
    highlight: false,
    badge: 'Open Source',
    badgeColor: '#10B981',
    description: 'Entwickle deine eigenen Plugins für FloriLAN und teile sie mit der Community.',
    features: [
      'Plugin-SDK vollständig Open Source',
      'Eigene Plugins entwickeln',
      'Andere Software integrieren',
      'Im Plugin-Marketplace veröffentlichen',
      'TypeScript / Node.js / React',
      'Vollständige Dokumentation',
      'Community auf GitHub & Discord',
    ],
    cta: 'SDK herunterladen',
    ctaLink: 'https://github.com/florilan/plugin-sdk',
    nonprofitNote: null,
  },
];

// ─── Plugin Module cards ───────────────────────────────────────────────────────
const PLUGINS = [
  { icon: Globe,         name: 'Homepage',       desc: 'CMS, News, Termine',         color: '#10B981', free: true },
  { icon: Users,         name: 'Mitgliederbereich', desc: 'Intern, Kalender, M365',  color: '#3B82F6', free: true },
  { icon: Wrench,        name: 'Gerätewartung',  desc: 'SyBOS Import, Prüffristen',  color: '#F59E0B', free: true },
  { icon: ClipboardList, name: 'Verwaltung',     desc: 'Stunden, Zertifikate',       color: '#8B5CF6', free: true },
  { icon: Shirt,         name: 'Kleiderwart',    desc: 'Bekleidung & Ausrüstung',    color: '#EC4899', free: true },
  { icon: Wind,          name: 'Atemschutz',     desc: 'AGT, G26-Prüfungen',        color: '#06B6D4', free: true },
  { icon: Code2,         name: 'Dein Plugin',    desc: 'Eigene Integration bauen',   color: '#9333EA', free: true },
];

// ─── FAQ ───────────────────────────────────────────────────────────────────────
const FAQS = [
  {
    q: 'Wie bekommt unsere Feuerwehr die ~2.000€ Non-Profit-Budget?',
    a: 'Viele Cloud-Anbieter (Microsoft Azure, AWS, Google Cloud) bieten spezielle Non-Profit-Programme an. Für gemeinnützige Feuerwehren stellt z.B. Microsoft über "Microsoft for Nonprofits" bis zu 3.500\$ Azure-Credits pro Jahr bereit. Wir helfen euch dabei, den Antrag zu stellen und die Plattform damit zu betreiben.',
  },
  {
    q: 'Was kostet es wirklich pro Monat?',
    a: 'Cloud: ~19€/Monat (oder ~2,30€/Monat mit Non-Profit-Credits). Self-Hosted: ~9€/Monat Lizenzgebühr + eigene Serverkosten (oft <5€/Monat auf einem günstigen VPS). Alle Plugins sind in beiden Varianten kostenlos.',
  },
  {
    q: 'Sind wirklich alle Plugins kostenlos?',
    a: 'Ja! Alle offiziellen FloriLAN-Plugins (Homepage, Gerätewartung, Verwaltung, Kleiderwart, Atemschutz, ...) sind immer kostenlos und im Preis enthalten. Das Plugin-SDK ist MIT-lizenziert. Drittanbieter-Plugins können eigene Preise haben.',
  },
  {
    q: 'Kann unsere Feuerwehr eigene Plugins entwickeln?',
    a: 'Absolut. Das Plugin-SDK ist vollständig Open Source (MIT). Mit TypeScript/Node.js und React können beliebige Integrationen gebaut werden – z.B. für eigene Alarmierungssysteme, Haustechnik, oder andere Vereins-Software.',
  },
  {
    q: 'Wird SyBOS vollständig unterstützt?',
    a: 'FloriLAN importiert SyBOS-Exporte vollständig: Geräte (30 Spalten) und Tätigkeiten (13 Spalten) via XLSX. Eine REST-API-Anbindung ist vorbereitet, sofern SyBOS das API-Modul freischaltet.',
  },
  {
    q: 'Was passiert mit unseren Daten?',
    a: 'Beim Cloud-Hosting liegen die Daten auf EU-Servern (Azure Deutschland). Beim Self-Hosting habt ihr vollständige Kontrolle. Automatische tägliche Backups werden in eure eigene SharePoint-Instanz hochgeladen.',
  },
];

// ─── Component ─────────────────────────────────────────────────────────────────
export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const primary = '#CC0000';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a0a14 0%, #0f0f1e 50%, #0a0a14 100%)',
      color: 'white',
      fontFamily: 'Inter, -apple-system, sans-serif',
      overflowX: 'hidden',
    }}>

      {/* ─── HERO ─── */}
      <section style={{ padding: '100px 24px 80px', textAlign: 'center', position: 'relative' }}>
        {/* Glow */}
        <div style={{
          position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(204,0,0,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          {/* Logo */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 80, height: 80, borderRadius: 22, marginBottom: 28,
            background: `${primary}18`, border: `2px solid ${primary}30`,
            boxShadow: `0 0 40px ${primary}25`,
          }}>
            <Flame size={38} color={primary} />
          </div>

          {/* Brand name */}
          <div style={{ marginBottom: 8 }}>
            <img src="/logos/florilan-logo-white-text.png" alt="FloriLAN" style={{ height: 'clamp(48px, 8vw, 80px)', width: 'auto', margin: '0 auto', display: 'block' }} />
          </div>
          <div style={{ fontSize: 'clamp(16px, 2.5vw, 22px)', color: 'rgba(255,255,255,0.45)', fontWeight: 300, letterSpacing: '3px', marginBottom: 40, textTransform: 'uppercase' }}>
            Feuerwehrverwaltung
          </div>

          <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', color: 'rgba(255,255,255,0.65)', maxWidth: 680, margin: '0 auto 48px', lineHeight: 1.7 }}>
            Die modulare Digitalplattform für Feuerwehren. Kostenlose Plugins, Open-Source-SDK,
            vollständig anpassbar — für jede Wehr, jede Größe.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#pricing" style={{
              padding: '16px 40px', borderRadius: 14,
              background: primary, color: 'white',
              fontSize: 16, fontWeight: 700, textDecoration: 'none',
              boxShadow: `0 8px 32px ${primary}40`,
              transition: 'all 0.2s',
            }}>
              Jetzt starten
            </a>
            <a href="/login" style={{
              padding: '16px 32px', borderRadius: 14,
              background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.85)',
              fontSize: 16, fontWeight: 600, textDecoration: 'none',
              border: '1px solid rgba(255,255,255,0.12)',
            }}>
              Demo ansehen →
            </a>
          </div>
        </motion.div>

        {/* Key Facts */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 48, marginTop: 80, flexWrap: 'wrap' }}>
          {[
            { icon: <Heart size={16} />, label: 'Alle Plugins kostenlos' },
            { icon: <Code2 size={16} />, label: 'SDK Open Source' },
            { icon: <Shield size={16} />, label: 'Daten bleiben bei euch' },
            { icon: <Database size={16} />, label: 'SyBOS & FF-Agent' },
          ].map(f => (
            <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
              <span style={{ color: primary }}>{f.icon}</span>
              {f.label}
            </div>
          ))}
        </div>
      </section>

      {/* ─── PLUGINS ─── */}
      <section style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, marginBottom: 12 }}>
          Alle Plugins. <span style={{ color: primary }}>Immer kostenlos.</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginBottom: 48, fontSize: 16 }}>
          Aktiviere nur was du brauchst. Jedes Plugin ist in beiden Plänen enthalten.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {PLUGINS.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              style={{
                padding: '22px', borderRadius: 16,
                background: `${p.color}0a`,
                border: `1.5px solid ${p.color}25`,
                position: 'relative', cursor: p.name === 'Dein Plugin' ? 'pointer' : 'default',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: `${p.color}18`, border: `1.5px solid ${p.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: p.color,
                }}>
                  <p.icon size={20} />
                </div>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                  background: p.name === 'Dein Plugin' ? 'rgba(147,51,234,0.15)' : 'rgba(34,197,94,0.12)',
                  color: p.name === 'Dein Plugin' ? '#c084fc' : '#4ade80',
                  border: `1px solid ${p.name === 'Dein Plugin' ? 'rgba(147,51,234,0.2)' : 'rgba(34,197,94,0.2)'}`,
                  textTransform: 'uppercase', letterSpacing: '0.5px',
                }}>
                  {p.name === 'Dein Plugin' ? 'Open Source' : 'Kostenlos'}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{p.name}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>{p.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── PRICING ─── */}
      <section id="pricing" style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, marginBottom: 12 }}>
          Einfache & faire Preise
        </h2>
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginBottom: 56, fontSize: 16 }}>
          Keine versteckten Kosten. Non-Profit-Rabatt verfügbar.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{
                borderRadius: 20, padding: plan.highlight ? '36px 32px' : '28px',
                background: plan.highlight
                  ? `linear-gradient(135deg, rgba(204,0,0,0.12), rgba(204,0,0,0.04))`
                  : 'rgba(255,255,255,0.04)',
                border: `1.5px solid ${plan.highlight ? `${primary}50` : 'rgba(255,255,255,0.08)'}`,
                boxShadow: plan.highlight ? `0 20px 60px ${primary}20` : 'none',
                position: 'relative',
              }}
            >
              {plan.badge && (
                <div style={{
                  position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                  background: plan.badgeColor, color: 'white',
                  fontSize: 11, fontWeight: 700, padding: '4px 16px', borderRadius: 20,
                  textTransform: 'uppercase', letterSpacing: '0.5px',
                  whiteSpace: 'nowrap',
                }}>
                  {plan.badge}
                </div>
              )}

              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>{plan.name}</h3>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{plan.description}</p>
              </div>

              <div style={{ marginBottom: 24 }}>
                <span style={{ fontSize: 48, fontWeight: 900, color: plan.highlight ? primary : 'white' }}>
                  {plan.price === '0' ? 'Kostenlos' : `${plan.price}€`}
                </span>
                {plan.price !== '0' && (
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginLeft: 8 }}>{plan.priceUnit}</span>
                )}
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 4 }}>{plan.priceSub}</div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {plan.features.map(f => (
                  <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
                    <Check size={15} style={{ color: '#22c55e', flexShrink: 0, marginTop: 1 }} />
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={plan.ctaLink}
                target={plan.id === 'open' ? '_blank' : '_self'}
                rel="noopener noreferrer"
                style={{
                  display: 'block', textAlign: 'center',
                  padding: '14px', borderRadius: 12,
                  background: plan.highlight ? primary : 'rgba(255,255,255,0.08)',
                  color: 'white', fontSize: 15, fontWeight: 700,
                  textDecoration: 'none',
                  border: `1px solid ${plan.highlight ? primary : 'rgba(255,255,255,0.12)'}`,
                  boxShadow: plan.highlight ? `0 6px 24px ${primary}35` : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {plan.cta}
              </a>

              {plan.nonprofitNote && (
                <div style={{
                  marginTop: 12, padding: '10px 14px', borderRadius: 10, fontSize: 12,
                  background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)',
                  color: '#4ade80', display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <Heart size={12} style={{ flexShrink: 0 }} />
                  {plan.id === 'selfhosted' ? (
                    <a href="#nonprofit" style={{ color: '#4ade80', textDecoration: 'none' }}>{plan.nonprofitNote}</a>
                  ) : plan.nonprofitNote}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── NON-PROFIT SECTION ─── */}
      <section id="nonprofit" style={{ padding: '80px 24px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{
          borderRadius: 24, padding: '48px', textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(59,130,246,0.08))',
          border: '1.5px solid rgba(34,197,94,0.2)',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💰</div>
          <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
            Das <span style={{ color: '#4ade80' }}>2.000€ Non-Profit-Budget</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, lineHeight: 1.7, maxWidth: 620, margin: '0 auto 32px' }}>
            Als gemeinnützige Organisation kann eure Feuerwehr kostenlose Cloud-Credits erhalten
            und FloriLAN damit praktisch umsonst betreiben.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, textAlign: 'left', marginBottom: 32 }}>
            {[
              {
                icon: <Building2 size={18} />, color: '#0078D4',
                title: 'Microsoft Azure for Nonprofits',
                desc: 'Bis zu 3.500\$ Azure-Credits/Jahr. Antrag über Microsoft für Nonprofits. Perfekt für FloriLAN Cloud-Hosting.',
              },
              {
                icon: <Server size={18} />, color: '#FF9900',
                title: 'AWS Nonprofit Credit Program',
                desc: 'Bis zu 1.000\$ AWS-Credits/Jahr für gemeinnützige Organisationen. Alternativ zu Azure.',
              },
              {
                icon: <Zap size={18} />, color: '#34A853',
                title: 'Google for Nonprofits',
                desc: 'Google Cloud Credits + Google Workspace (inkl. Google Ads-Budget bis 10.000\$/Monat).',
              },
            ].map(item => (
              <div key={item.title} style={{
                padding: '20px', borderRadius: 14,
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              }}>
                <div style={{ color: item.color, marginBottom: 10 }}>{item.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{item.title}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            ))}
          </div>

          <a href="mailto:info@florilan.de" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '14px 32px', borderRadius: 12,
            background: '#22c55e', color: 'white',
            fontSize: 15, fontWeight: 700, textDecoration: 'none',
          }}>
            Wir helfen beim Antrag <ExternalLink size={14} />
          </a>
        </div>
      </section>

      {/* ─── OPEN SOURCE SDK ─── */}
      <section style={{ padding: '60px 24px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{
          borderRadius: 24, padding: '48px',
          background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(59,130,246,0.08))',
          border: '1.5px solid rgba(139,92,246,0.2)',
          display: 'flex', gap: 48, alignItems: 'center', flexWrap: 'wrap',
        }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <Code2 size={36} color="#a78bfa" style={{ marginBottom: 16 }} />
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>
              Plugin-SDK ist <span style={{ color: '#a78bfa' }}>Open Source</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, lineHeight: 1.7, marginBottom: 24 }}>
              Entwickle Plugins für FloriLAN mit TypeScript, Node.js und React.
              Integriere SyBOS, FF-Agent, eigene Alarmierungssysteme oder was auch immer deine Feuerwehr braucht.
              Veröffentliche dein Plugin und teile es mit der Community.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a href="https://github.com/florilan/plugin-sdk" target="_blank" rel="noopener noreferrer" style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '12px 24px', borderRadius: 10,
                background: '#a78bfa20', border: '1px solid #a78bfa40',
                color: '#a78bfa', textDecoration: 'none', fontSize: 14, fontWeight: 600,
              }}>
                GitHub <ExternalLink size={13} />
              </a>
              <a href="/docs/plugin-sdk" style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '12px 24px', borderRadius: 10,
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: 14, fontWeight: 600,
              }}>
                Dokumentation
              </a>
            </div>
          </div>

          {/* Code block teaser */}
          <div style={{
            flex: '0 0 auto', minWidth: 280, maxWidth: 340,
            background: 'rgba(0,0,0,0.4)', borderRadius: 14,
            padding: '20px', fontFamily: 'JetBrains Mono, Fira Code, monospace',
            fontSize: 12, lineHeight: 1.8, border: '1px solid rgba(139,92,246,0.2)',
          }}>
            <div style={{ color: '#6b7280', marginBottom: 8, fontSize: 11 }}>// florilan-plugin.ts</div>
            <div>
              <span style={{ color: '#c084fc' }}>export</span>
              <span style={{ color: 'white' }}> const plugin </span>
              <span style={{ color: '#c084fc' }}>=</span>
              <span style={{ color: 'white' }}> {'{'}</span>
            </div>
            <div style={{ paddingLeft: 16 }}>
              <span style={{ color: '#93c5fd' }}>id:</span>
              <span style={{ color: '#86efac' }}> 'my-plugin'</span><span>,</span>
            </div>
            <div style={{ paddingLeft: 16 }}>
              <span style={{ color: '#93c5fd' }}>name:</span>
              <span style={{ color: '#86efac' }}> 'Mein Plugin'</span><span>,</span>
            </div>
            <div style={{ paddingLeft: 16 }}>
              <span style={{ color: '#93c5fd' }}>version:</span>
              <span style={{ color: '#86efac' }}> '1.0.0'</span><span>,</span>
            </div>
            <div style={{ paddingLeft: 16 }}>
              <span style={{ color: '#93c5fd' }}>routes:</span>
              <span style={{ color: 'white' }}> [...]</span><span>,</span>
            </div>
            <div style={{ paddingLeft: 16 }}>
              <span style={{ color: '#93c5fd' }}>sidebar:</span>
              <span style={{ color: 'white' }}> [...]</span><span>,</span>
            </div>
            <div>{'}'}</div>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section style={{ padding: '60px 24px 80px', maxWidth: 800, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 32, fontWeight: 800, marginBottom: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <HelpCircle size={28} color={primary} /> Häufige Fragen
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {FAQS.map((faq, i) => (
            <div key={i} style={{
              borderRadius: 14, overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.08)',
              background: openFaq === i ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
            >
              <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{faq.q}</span>
                {openFaq === i ? <ChevronUp size={18} color={primary} /> : <ChevronDown size={18} style={{ color: 'rgba(255,255,255,0.3)' }} />}
              </div>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ padding: '0 22px 20px', fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '40px 24px', textAlign: 'center',
        color: 'rgba(255,255,255,0.3)', fontSize: 13,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
          <img src="/logos/florilan-logo-white-text.png" alt="FloriLAN" style={{ height: 20, width: 'auto' }} />
        </div>
        <div>Plugin-SDK MIT lizenziert · Entwickelt für Feuerwehren · Kein Lock-in</div>
        <div style={{ marginTop: 8 }}>
          <a href="https://github.com/florilan" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none', marginRight: 20 }}>GitHub</a>
          <a href="mailto:info@florilan.de" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none', marginRight: 20 }}>Kontakt</a>
          <a href="/docs" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>Dokumentation</a>
        </div>
      </footer>
    </div>
  );
}
