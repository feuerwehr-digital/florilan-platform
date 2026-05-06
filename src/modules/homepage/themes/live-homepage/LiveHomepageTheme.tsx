import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Heart, ChevronRight, Menu, X, AlertTriangle, ExternalLink } from 'lucide-react';
import { useConfigStore } from '../../../../store';
import { MOCK_ARTICLES } from '../../../../data/mockData';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import type { Article } from '../../../../types';
import type { ThemeComponentProps } from '../types';

const InstagramIcon = ({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

export function LiveHomepageTheme({ compact = false }: ThemeComponentProps) {
  const { config } = useConfigStore();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const publishedArticles: Article[] = MOCK_ARTICLES.filter((article): article is Article => article.status === 'published');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (compact) {
    return (
      <div style={{ height: 148, borderRadius: 12, overflow: 'hidden', background: '#121212', color: 'white', position: 'relative' }}>
        <div style={{ height: 26, background: 'linear-gradient(90deg, #a1a1aa, #6b7280)', display: 'flex', alignItems: 'center', padding: '0 8px', gap: 8 }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, background: '#fff' }} />
          <div style={{ flex: 1, height: 7, borderRadius: 999, background: 'rgba(255,255,255,0.7)' }} />
          <div style={{ width: 26, height: 12, borderRadius: 999, background: '#dc2626' }} />
        </div>
        <div style={{ position: 'absolute', inset: 26, background: 'linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.75))' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1 }}>Freiwillige Feuerwehr</div>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#ff3333', textTransform: 'uppercase', lineHeight: 1.1 }}>Ebenhausen-Schäftlarn</div>
          </div>
        </div>
      </div>
    );
  }

  const navLinks = [
    { href: '#news', label: 'News & Einsätze' },
    { href: '#social', label: 'Einsatzbilder' },
    { href: '#mitglied', label: 'Mitglied werden' },
    { href: '#kontakt', label: 'Kontakt' },
  ];

  return (
    <div style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-primary)', background: '#fcfcfc', minHeight: '100vh' }}>
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        zIndex: 100, padding: scrolled ? '12px 24px' : '24px',
        transition: 'all 0.4s ease',
        display: 'flex', justifyContent: 'center', pointerEvents: 'none',
      }}>
        <nav style={{
          background: scrolled ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(24px) saturate(180%)',
          boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.1)' : '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          color: scrolled ? '#111' : '#fff',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          width: '100%', maxWidth: 1200,
          borderRadius: 999, height: 68,
          display: 'flex', alignItems: 'center', gap: 24,
          padding: '0 24px',
          pointerEvents: 'auto',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
            {config.logoUrl && (
              <img src={config.logoUrl} alt="Logo" style={{ height: 48, width: 48, objectFit: 'contain' }} />
            )}
            <div style={{ color: scrolled ? '#111' : 'white' }}>
              <div style={{ fontWeight: 900, fontSize: '0.95rem', lineHeight: 1.1, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                {config.organizationName}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} style={{ padding: '8px 16px', borderRadius: 999, fontSize: '0.9rem', fontWeight: 600, color: scrolled ? '#333' : 'white', textDecoration: 'none' }}>
                {link.label}
              </a>
            ))}
          </div>
          <a href="/intern" className="btn" style={{ background: '#CC0000', color: 'white', borderRadius: 999, border: 'none', boxShadow: '0 4px 14px rgba(204,0,0,0.4)', padding: '10px 28px' }}>
            Login
          </a>
          <button className="btn-icon" onClick={() => setMobileMenu(!mobileMenu)} style={{ display: 'none', color: scrolled ? '#111' : 'white' }}>
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </div>

      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'white', padding: '120px 32px 80px', overflow: 'hidden', background: '#111' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,16,16,0.6) 0%, rgba(16,16,16,0.95) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 10, maxWidth: 900 }}>
          {config.logoUrl && <img src={config.logoUrl} alt="Logo" style={{ width: 140, height: 140, margin: '0 auto 32px' }} />}
          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: 48, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
            Freiwillige Feuerwehr<br />
            <span style={{ color: '#FF3333' }}>Ebenhausen-Schäftlarn</span>
          </h1>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/antrag" className="btn btn-lg" style={{ background: 'white', color: '#CC0000', fontWeight: 800, borderRadius: 999, padding: '0 32px', height: 56, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Heart size={20} color="#CC0000" style={{ fill: '#CC0000' }} />
              Jetzt Retter werden
            </a>
            <a href="#news" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 999, padding: '0 32px', height: 56, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
              Aktuelle Einsaetze
              <ChevronRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <section style={{ padding: '100px 32px', background: '#fff', position: 'relative' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ color: '#CC0000', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', marginBottom: 12 }}>#Feuerwehr Hautnah</div>
          <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 16, color: '#111', letterSpacing: '-0.02em' }}>Unser Imagefilm</h2>
          <p style={{ color: '#555', fontSize: '1.1rem', marginBottom: 40, maxWidth: 650, margin: '0 auto 40px', lineHeight: 1.6 }}>Erlebe die Kameradschaft, die Technik und den Alltag unserer Einsatzkraefte hautnah in unserem offiziellen Imagefilm.</p>
          <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.15)', border: '8px solid white', background: '#000' }}>
            <iframe width="100%" height="100%" src="https://www.youtube.com/embed/L0DBACX8umY?rel=0" title="Imagefilm" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
          </div>
        </div>
      </section>

      {publishedArticles.length > 0 && (
        <section id="news" style={{ padding: '100px 32px', maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ color: '#CC0000', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', marginBottom: 12 }}>#Einsatzberichte & News</div>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 12, letterSpacing: '-0.02em', color: '#111' }}>Aktuelles aus unserer Wehr</h2>
          </div>
          <div className="grid-3" style={{ gap: 32 }}>
            {publishedArticles.map((article, i) => (
              <motion.article key={article.id} className="card" style={{ overflow: 'hidden', padding: 0, borderRadius: 24, background: 'white', border: '1px solid #eee' }} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
                <div style={{ height: 220, position: 'relative', background: 'linear-gradient(135deg, rgba(204,0,0,0.8), rgba(0,0,0,0.8))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AlertTriangle size={64} style={{ color: 'white', opacity: 0.1 }} />
                </div>
                <div style={{ padding: '32px 24px' }}>
                  <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: 12, fontWeight: 600 }}>{article.publishedAt && format(new Date(article.publishedAt), 'dd. MMMM yyyy', { locale: de })}</div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 12, lineHeight: 1.3, color: '#111' }}>{article.title}</h3>
                  <p style={{ color: '#555', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24 }}>{article.excerpt}</p>
                  <a href={`/news/${article.slug}`} style={{ color: '#CC0000', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Weiterlesen <ChevronRight size={16} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      <section id="social" style={{ background: '#f5f5f5', padding: '100px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 64 }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, boxShadow: '0 10px 30px rgba(220, 39, 67, 0.3)' }}>
              <InstagramIcon color="white" size={32} />
            </div>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 16, letterSpacing: '-0.02em', color: '#111' }}>Folge uns auf Instagram</h2>
            <p style={{ color: '#555', maxWidth: 600, fontSize: '1.1rem', marginBottom: 32 }}>Einsatzbilder, Uebungen und Einblicke in den Alltag unserer Freiwilligen Feuerwehr.</p>
            <a href="https://www.instagram.com/feuerwehrebenhausenschaeftlarn" target="_blank" rel="noopener noreferrer" className="btn btn-lg" style={{ background: '#111', color: 'white', borderRadius: 999, fontWeight: 700 }}>
              @feuerwehrebenhausenschaeftlarn <ExternalLink size={16} />
            </a>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, borderRadius: 32, overflow: 'hidden' }}>
            {[
              { label: '🔥 Einsatz 04/2026', hue: 'rgba(204,0,0,0.8)' },
              { label: '🚒 Uebung RTW', hue: 'rgba(180,0,0,0.8)' },
              { label: '👨‍🚒 Jugendfeuerwehr', hue: 'rgba(150,0,0,0.8)' },
              { label: '🛡️ Atemschutz', hue: 'rgba(120,0,0,0.8)' },
            ].map((img, i) => (
              <a key={i} href="https://www.instagram.com/feuerwehrebenhausenschaeftlarn" target="_blank" rel="noopener noreferrer" style={{ position: 'relative', display: 'flex', overflow: 'hidden', aspectRatio: '1/1', background: `linear-gradient(135deg, ${img.hue}, rgba(0,0,0,0.9))`, alignItems: 'center', justifyContent: 'center', color: 'white', textDecoration: 'none', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em', transition: 'all 0.3s' }} className="ig-post">
                <div style={{ zIndex: 1, textShadow: '0 2px 10px rgba(0,0,0,0.5)', transition: 'transform 0.5s ease' }}>{img.label}</div>
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.3s ease', zIndex: 2 }}>
                  <InstagramIcon color="white" size={48} />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="mitglied" style={{ position: 'relative', background: `url('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80') center/cover fixed`, borderTop: '6px solid #FFCC00', padding: '120px 32px', textAlign: 'center', color: 'white' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(204,0,0,0.92)' }} />
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ maxWidth: 800, margin: '0 auto', position: 'relative', zIndex: 10 }}>
          <Heart size={64} style={{ fill: 'white', color: 'white', margin: '0 auto 24px' }} />
          <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, marginBottom: 24, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Werde Teil unserer Gemeinschaft</h2>
          <p style={{ opacity: 0.9, fontSize: '1.2rem', lineHeight: 1.7, marginBottom: 40 }}>Ob aktives Feuerwehrmitglied, im Jugendfeuerwehr-Bereich oder bei unserer Foerdermitgliedschaft – es gibt viele Moeglichkeiten, einen Beitrag zu leisten. Wir freuen uns auf dich!</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/antrag" className="btn btn-lg" style={{ background: 'white', color: '#CC0000', borderRadius: 999, fontWeight: 800, padding: '0 40px', height: 60, textDecoration: 'none', display: 'flex', alignItems: 'center' }} id="join-btn">Online Mitgliedsantrag ausfuellen</a>
            <a href="#kontakt" className="btn btn-secondary btn-lg" style={{ borderRadius: 999, padding: '0 40px', height: 60, border: '2px solid white', color: 'white', fontWeight: 700 }}>Erst Fragen? Kontakt!</a>
          </div>
        </motion.div>
      </section>

      <section id="kontakt" style={{ padding: '100px 32px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}><h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: 12, color: '#111' }}>Kontakt</h2></div>
        <div className="grid-3" style={{ gap: 24 }}>
          {[
            { icon: <MapPin size={28} />, label: 'Feuerwehrhaus', value: 'Am Feuerwehrhaus 1\n82064 Ebenhausen-Schäftlarn' },
            { icon: <Phone size={28} />, label: 'Im Notfall', value: '112', highlight: true },
            { icon: <Mail size={28} />, label: 'E-Mail', value: 'info@ffe-s.de' },
          ].map((c) => (
            <div key={c.label} className="card" style={{ textAlign: 'center', gap: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', border: c.highlight ? '2px solid #CC0000' : '1px solid #eee', borderRadius: 24, padding: 32, background: c.highlight ? '#CC0000' : 'white', color: c.highlight ? 'white' : '#111', boxShadow: c.highlight ? '0 20px 40px rgba(204,0,0,0.2)' : 'none' }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: c.highlight ? 'rgba(255,255,255,0.2)' : 'rgba(204,0,0,0.1)', color: c.highlight ? 'white' : '#CC0000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.icon}</div>
              <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{c.label}</div>
              <div style={{ opacity: 0.8, fontSize: '1rem', whiteSpace: 'pre-line', fontWeight: c.highlight ? 700 : 400 }}>{c.value}</div>
            </div>
          ))}
        </div>
      </section>

      <footer style={{
        borderTop: '1px solid #eee',
        background: 'white',
        padding: '48px 32px',
        textAlign: 'center',
        color: '#888',
        fontSize: '0.9rem',
      }}>
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>
          {config.logoUrl && <img src={config.logoUrl} alt="Logo" style={{ height: 48, filter: 'grayscale(1) opacity(0.5)' }} />}
        </div>
        <div style={{ fontWeight: 600, marginBottom: 8, color: '#333' }}>© {new Date().getFullYear()} {config.organizationName}</div>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', fontWeight: 500 }}>
          <a href="/datenschutz" style={{ color: '#888', textDecoration: 'none' }}>Datenschutz</a>
          <a href="/impressum" style={{ color: '#888', textDecoration: 'none' }}>Impressum</a>
          <a href="/intern" style={{ color: '#CC0000', textDecoration: 'none' }}>Mitglieder-Login</a>
        </div>
      </footer>
    </div>
  );
}
