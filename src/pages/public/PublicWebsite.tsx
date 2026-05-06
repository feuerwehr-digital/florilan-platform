import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Heart, ChevronRight, Menu, X, AlertTriangle, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useConfigStore } from '../../store';
import { MOCK_ARTICLES } from '../../data/mockData';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const InstagramIcon = ({ size = 24, color = "currentColor" }: { size?: number, color?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

export function PublicWebsite() {
  const { config } = useConfigStore();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const publishedArticles = MOCK_ARTICLES.filter(a => a.status === 'published');

  useEffect(() => {
    const segments = [
      { start: 92, end: 116 },
      { start: 176, end: 194 }
    ];
    let currentSegmentIndex = 0;
    let player: any;
    let checkInterval: any;

    const initPlayer = () => {
      const YT = (window as any).YT;
      if (!YT || !YT.Player) return;
      
      const container = document.getElementById('hero-video-wrapper');
      if (!container) return;
      // Provide a fresh anchor div for the YT player so it doesn't get messed up by React
      container.innerHTML = '<div id="hero-video-player"></div>';

      player = new YT.Player('hero-video-player', {
        videoId: 'L0DBACX8umY',
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          disablekb: 1,
          default_mute: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          start: segments[0].start
        },
        events: {
          onReady: () => {
            player.playVideo();
            if (checkInterval) clearInterval(checkInterval);
            checkInterval = setInterval(() => {
              if (player && typeof player.getCurrentTime === 'function') {
                try {
                  const currentTime = player.getCurrentTime();
                  const currentSegment = segments[currentSegmentIndex];
                  if (currentTime >= currentSegment.end) {
                    currentSegmentIndex = (currentSegmentIndex + 1) % segments.length;
                    player.seekTo(segments[currentSegmentIndex].start, true);
                  } else if (currentTime < currentSegment.start - 2) {
                    player.seekTo(currentSegment.start, true);
                  }
                } catch(e) {}
              }
            }, 200);
          }
        }
      });
    };

    if (!(window as any).YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);

      const oldCallback = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (oldCallback) oldCallback();
        initPlayer();
      };
    } else {
      setTimeout(initPlayer, 100);
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
      if (player && typeof player.destroy === 'function') player.destroy();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#news', label: 'News & Einsätze' },
    { href: '#social', label: 'Einsatzbilder' },
    { href: '#mitglied', label: 'Mitglied werden' },
    { href: '#kontakt', label: 'Kontakt' },
  ];

  const headerGlassStyle = {
    background: scrolled ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(24px) saturate(180%)',
    boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.1)' : '0 4px 20px rgba(0,0,0,0.05)',
    border: '1px solid rgba(255, 255, 255, 0.4)',
    color: scrolled ? '#111' : '#fff',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  };

  return (
    <div style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-primary)', background: '#fcfcfc', minHeight: '100vh' }}>
      
      {/* Floating Liquid Glass Header */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        zIndex: 100, padding: scrolled ? '12px 24px' : '24px',
        transition: 'all 0.4s ease',
        display: 'flex', justifyContent: 'center', pointerEvents: 'none',
      }}>
        <nav style={{
          ...headerGlassStyle,
          width: '100%', maxWidth: 1200,
          borderRadius: 999, height: 68,
          display: 'flex', alignItems: 'center', gap: 24,
          padding: '0 24px',
          pointerEvents: 'auto',
        }}>
          {/* Logo Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
            {config.logoUrl && (
              <img src={config.logoUrl} alt="Logo" style={{
                height: 48, width: 48, objectFit: 'contain',
                filter: scrolled ? 'none' : 'drop-shadow(0px 2px 8px rgba(0,0,0,0.3))'
              }} />
            )}
            <div style={{ color: scrolled ? '#111' : 'white', transition: 'color 0.3s' }}>
              <div style={{ fontWeight: 900, fontSize: '0.95rem', lineHeight: 1.1, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                {config.organizationName}
              </div>
            </div>
          </div>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', gap: 4 }} className="desktop-nav">
            {navLinks.map(l => (
              <a key={l.href} href={l.href} style={{
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: scrolled ? '#333' : 'white',
                transition: 'all 0.2s',
                textDecoration: 'none',
                textShadow: scrolled ? 'none' : '0 1px 4px rgba(0,0,0,0.4)',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(204,0,0,0.1)'; (e.currentTarget as HTMLElement).style.color = '#CC0000'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = scrolled ? '#333' : 'white'; }}
              >
                {l.label}
              </a>
            ))}
          </div>

          <a href="/intern" className="btn" style={{ 
            background: '#CC0000', color: 'white', borderRadius: 999, border: 'none', 
            boxShadow: '0 4px 14px rgba(204,0,0,0.4)', transition: 'all 0.2s', padding: '10px 28px' 
          }} 
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.background = '#AA0000'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.background = '#CC0000'; }}
          id="public-login-btn">
            Login
          </a>
          <button className="btn-icon" onClick={() => setMobileMenu(!mobileMenu)} style={{ display: 'none', color: scrolled ? '#111' : 'white' }} id="public-mobile-menu">
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </div>

      {/* Hero Section – Fire Department Vibe */}
      <section style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: 'white',
        padding: '120px 32px 80px',
        overflow: 'hidden',
        background: '#111',
      }}>
        {/* Background Video */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
          <div 
            id="hero-video-wrapper"
            style={{
              position: 'absolute', top: '50%', left: '50%',
              width: '100vw', height: '56.25vw',
              minHeight: '100vh', minWidth: '177.77vh',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none'
            }}
          ></div>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,16,16,0.6) 0%, rgba(16,16,16,0.95) 100%)' }} />
          <style>{`
            #hero-video-player {
              width: 100% !important;
              height: 100% !important;
              border: none !important;
              display: block;
            }
          `}</style>
        </div>

        {/* Warning Stripes Battenburg Top & Bottom edges */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'repeating-linear-gradient(45deg, #CC0000, #CC0000 20px, white 20px, white 40px)', zIndex: 10 }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 6, background: 'repeating-linear-gradient(-45deg, #CC0000, #CC0000 20px, white 20px, white 40px)', zIndex: 10 }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ maxWidth: 900, position: 'relative', zIndex: 10 }}
        >
          {config.logoUrl && (
            <motion.img 
              src={config.logoUrl} 
              alt="Logo" 
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 }}
              style={{ width: 140, height: 140, margin: '0 auto 32px', filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))' }}
            />
          )}

          <h1 style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 48,
            textShadow: '0 4px 30px rgba(0,0,0,0.8)',
            letterSpacing: '-0.02em',
            textTransform: 'uppercase'
          }}>
            Freiwillige Feuerwehr<br />
            <span style={{ color: '#FF3333' }}>Ebenhausen-Schäftlarn</span>
          </h1>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/antrag" className="btn btn-lg" style={{
              background: 'white', color: '#CC0000',
              fontWeight: 800, borderRadius: 999, padding: '0 32px', height: 56,
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8
            }}>
              <Heart size={20} color="#CC0000" style={{ fill: '#CC0000' }} />
              Jetzt Retter werden
            </a>
            <a href="#news" className="btn btn-lg" style={{
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(12px)',
              color: 'white', border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 999, padding: '0 32px', height: 56,
              textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8
            }}>
              Aktuelle Einsätze
              <ChevronRight size={18} />
            </a>
          </div>
        </motion.div>
      </section>

      {/* Imagefilm Video Section */}
      <section style={{ padding: '100px 32px', background: '#fff', position: 'relative' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ color: '#CC0000', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', marginBottom: 12 }}>
             #Feuerwehr Hautnah
          </div>
          <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 16, color: '#111', letterSpacing: '-0.02em' }}>
            Unser Imagefilm
          </h2>
          <p style={{ color: '#555', fontSize: '1.1rem', marginBottom: 40, maxWidth: 650, margin: '0 auto 40px', lineHeight: 1.6 }}>
            Erlebe die Kameradschaft, die Technik und den Alltag unserer Einsatzkräfte hautnah in unserem offiziellen Imagefilm.
          </p>
          <div style={{
            position: 'relative', width: '100%', aspectRatio: '16/9',
            borderRadius: 24, overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            border: '8px solid white',
            background: '#000',
          }}>
            <iframe 
              width="100%" 
              height="100%" 
              src="https://www.youtube.com/embed/L0DBACX8umY?rel=0" 
              title="Imagefilm" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </section>

      {/* News Section */}
      {publishedArticles.length > 0 && (
        <section id="news" style={{ padding: '100px 32px', maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
             <div style={{ color: '#CC0000', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', marginBottom: 12 }}>
                #Einsatzberichte & News
             </div>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 12, letterSpacing: '-0.02em', color: '#111' }}>
              Aktuelles aus unserer Wehr
            </h2>
          </div>
          <div className="grid-3" style={{ gap: 32 }}>
            {publishedArticles.map((article, i) => (
              <motion.article
                key={article.id}
                className="card"
                style={{ overflow: 'hidden', padding: 0, borderRadius: 24, background: 'white', border: '1px solid #eee' }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
              >
                <div style={{
                  height: 220, position: 'relative',
                  background: `linear-gradient(135deg, rgba(204,0,0,0.8), rgba(0,0,0,0.8))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                   {/* Checkerboard hint on images */}
                   <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, background: 'repeating-linear-gradient(45deg, #CC0000, #CC0000 10px, white 10px, white 20px)', opacity: 0.5 }} />
                  <AlertTriangle size={64} style={{ color: 'white', opacity: 0.1 }} />
                </div>
                <div style={{ padding: '32px 24px' }}>
                  <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: 12, fontWeight: 600 }}>
                    {article.publishedAt && format(new Date(article.publishedAt), 'dd. MMMM yyyy', { locale: de })}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 12, lineHeight: 1.3, color: '#111' }}>
                    {article.title}
                  </h3>
                  <p style={{ color: '#555', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24 }}>
                    {article.excerpt}
                  </p>
                  <a href={`/news/${article.slug}`} style={{ color: '#CC0000', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Weiterlesen <ChevronRight size={16} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* Instagram Feed Section */}
      <section id="social" style={{ background: '#f5f5f5', padding: '100px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 64 }}>
            <div style={{ 
              width: 64, height: 64, borderRadius: 20, 
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
              boxShadow: '0 10px 30px rgba(220, 39, 67, 0.3)'
            }}>
              <InstagramIcon color="white" size={32} />
            </div>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 16, letterSpacing: '-0.02em', color: '#111' }}>
              Folge uns auf Instagram
            </h2>
            <p style={{ color: '#555', maxWidth: 600, fontSize: '1.1rem', marginBottom: 32 }}>
              Einsatzbilder, Übungen und Einblicke in den Alltag unserer Freiwilligen Feuerwehr.
            </p>
            <a 
              href="https://www.instagram.com/feuerwehrebenhausenschaeftlarn" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-lg"
              style={{ background: '#111', color: 'white', borderRadius: 999, fontWeight: 700 }}
            >
              @feuerwehrebenhausenschaeftlarn <ExternalLink size={16} />
            </a>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: 16,
            borderRadius: 32,
            overflow: 'hidden',
          }}>
            {[
              { label: '🔥 Einsatz 04/2026', hue: 'rgba(204,0,0,0.8)' },
              { label: '🚒 Übung RTW', hue: 'rgba(180,0,0,0.8)' },
              { label: '👨‍🚒 Jugendfeuerwehr', hue: 'rgba(150,0,0,0.8)' },
              { label: '🛡️ Atemschutz', hue: 'rgba(120,0,0,0.8)' },
            ].map((img, i) => (
              <a 
                key={i} 
                href="https://www.instagram.com/feuerwehrebenhausenschaeftlarn" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  position: 'relative', display: 'flex', overflow: 'hidden', aspectRatio: '1/1',
                  background: `linear-gradient(135deg, ${img.hue}, rgba(0,0,0,0.9))`,
                  alignItems: 'center', justifyContent: 'center', color: 'white', textDecoration: 'none',
                  fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em',
                  transition: 'all 0.3s'
                }}
                className="ig-post"
              >
                <div style={{ zIndex: 1, textShadow: '0 2px 10px rgba(0,0,0,0.5)', transition: 'transform 0.5s ease' }}>{img.label}</div>
                <div style={{
                  position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.3s ease', zIndex: 2
                }}>
                   <InstagramIcon color="white" size={48} />
                </div>
              </a>
            ))}
          </div>
          <style>{`
            .ig-post:hover > div:nth-child(1) { transform: scale(1.05); }
            .ig-post:hover > div:nth-child(2) { opacity: 1 !important; }
          `}</style>
        </div>
      </section>

      {/* Join Section */}
      <section id="mitglied" style={{
        position: 'relative',
        background: `url('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80') center/cover fixed`,
        borderTop: '6px solid #FFCC00',
        padding: '120px 32px',
        textAlign: 'center',
        color: 'white'
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(204,0,0,0.92)' }} />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ maxWidth: 800, margin: '0 auto', position: 'relative', zIndex: 10 }}
        >
          <Heart size={64} style={{ fill: 'white', color: 'white', margin: '0 auto 24px' }} />
          <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, marginBottom: 24, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            Werde Teil unserer Gemeinschaft
          </h2>
          <p style={{ opacity: 0.9, fontSize: '1.2rem', lineHeight: 1.7, marginBottom: 40 }}>
            Ob aktives Feuerwehrmitglied, im Jugendfeuerwehr-Bereich oder bei unserer
            Fördermitgliedschaft – es gibt viele Möglichkeiten, einen Beitrag zu leisten.
            Wir freuen uns auf dich!
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/antrag" className="btn btn-lg" style={{ background: 'white', color: '#CC0000', borderRadius: 999, fontWeight: 800, padding: '0 40px', height: 60, textDecoration: 'none', display: 'flex', alignItems: 'center' }} id="join-btn">
              Online Mitgliedsantrag ausfüllen
            </a>
            <a href="#kontakt" className="btn btn-secondary btn-lg" style={{ borderRadius: 999, padding: '0 40px', height: 60, border: '2px solid white', color: 'white', fontWeight: 700 }}>
              Erst Fragen? Kontakt!
            </a>
          </div>
        </motion.div>
      </section>

      {/* Contact & Footer */}
      <section id="kontakt" style={{ padding: '100px 32px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: 12, color: '#111' }}>Kontakt</h2>
        </div>
        <div className="grid-3" style={{ gap: 24 }}>
          {[
            { icon: <MapPin size={28} />, label: 'Feuerwehrhaus', value: 'Am Feuerwehrhaus 1\n82064 Ebenhausen-Schäftlarn' },
            { icon: <Phone size={28} />, label: 'Im Notfall', value: '112', highlight: true },
            { icon: <Mail size={28} />, label: 'E-Mail', value: 'info@ffe-s.de' },
          ].map(c => (
            <div key={c.label} className="card" style={{ 
              textAlign: 'center', gap: 16, display: 'flex', flexDirection: 'column', alignItems: 'center',
              border: c.highlight ? '2px solid #CC0000' : '1px solid #eee',
              borderRadius: 24, padding: 32,
              background: c.highlight ? '#CC0000' : 'white',
              color: c.highlight ? 'white' : '#111',
              boxShadow: c.highlight ? '0 20px 40px rgba(204,0,0,0.2)' : 'none'
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: 20,
                background: c.highlight ? 'rgba(255,255,255,0.2)' : 'rgba(204,0,0,0.1)', 
                color: c.highlight ? 'white' : '#CC0000',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {c.icon}
              </div>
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
