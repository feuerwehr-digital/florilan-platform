import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Send, CheckCircle, ChevronRight, FileText } from 'lucide-react';
import { useVerwaltungStore } from '../../store/verwaltungStore';
import { useConfigStore } from '../../store';

export function MitgliedsantragForm() {
  const { config } = useConfigStore();
  const addAntrag = useVerwaltungStore(state => state.addAntrag);
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    art: 'Aktiv' as 'Aktiv' | 'Passiv' | 'Jugend',
    nachricht: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAntrag({
      vorname: formData.vorname,
      nachname: formData.nachname,
      email: formData.email,
      telefon: formData.telefon,
      art: formData.art
    });
    setStep(3); // Success step
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9f9f9', paddingTop: 100, paddingBottom: 100 }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 24px' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Heart size={48} color="#CC0000" style={{ fill: '#CC0000', margin: '0 auto 16px' }} />
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#111', letterSpacing: '-0.02em', marginBottom: 16 }}>
            Mitgliedsantrag
          </h1>
          <p style={{ color: '#555', fontSize: '1.2rem', maxWidth: 600, margin: '0 auto' }}>
            Willkommen bei der {config.organizationName}! Fülle einfach das Formular aus und wir melden uns bei dir in Kürze.
          </p>
        </div>

        {/* Steps */}
        <div className="card" style={{ background: 'white', borderRadius: 24, padding: 48, boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 24 }}>Art der Mitgliedschaft wählen</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, marginBottom: 32 }}>
                {[
                  { id: 'Aktiv', title: 'Aktiver Feuerwehrdienst', desc: 'Du bist zwischen 18 und 65 Jahren alt und hast Lust auf Action, Technik und Kameradschaft.' },
                  { id: 'Jugend', title: 'Jugendfeuerwehr', desc: 'Du bist zwischen 12 und 18 Jahren alt und möchtest die Feuerwehr kennenlernen.' },
                  { id: 'Passiv', title: 'Fördermitglied', desc: 'Du möchtest unsere Arbeit finanziell unterstützen, ohne selbst in den Einsatz zu gehen.' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    onClick={() => setFormData({ ...formData, art: opt.id as any })}
                    style={{ 
                      padding: 24, borderRadius: 16, 
                      border: formData.art === opt.id ? '2px solid #CC0000' : '2px solid #eee',
                      background: formData.art === opt.id ? 'rgba(204,0,0,0.02)' : 'white',
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: 8, color: formData.art === opt.id ? '#CC0000' : '#111' }}>
                      {opt.title}
                    </div>
                    <div style={{ color: '#666' }}>{opt.desc}</div>
                  </div>
                ))}
              </div>
              <button 
                className="btn btn-lg" 
                onClick={() => setStep(2)}
                style={{ width: '100%', borderRadius: 999, background: '#111', color: 'white', fontWeight: 700 }}
              >
                Weiter zu den persönlichen Daten <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleSubmit}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
                <button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#888', transform: 'rotate(180deg)' }}>
                  <ChevronRight size={24} />
                </button>
                Daten für {formData.art}
              </h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>Vorname</label>
                  <input type="text" required className="input" value={formData.vorname} onChange={e => setFormData({...formData, vorname: e.target.value})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>Nachname</label>
                  <input type="text" required className="input" value={formData.nachname} onChange={e => setFormData({...formData, nachname: e.target.value})} />
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>E-Mail Adresse *</label>
                <input type="email" required className="input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>Telefon (optional)</label>
                <input type="tel" className="input" value={formData.telefon} onChange={e => setFormData({...formData, telefon: e.target.value})} />
              </div>

              <button 
                type="submit"
                className="btn btn-lg" 
                style={{ width: '100%', borderRadius: 999, background: '#CC0000', color: 'white', fontWeight: 700, display: 'flex', justifyContent: 'center', gap: 8 }}
              >
                <Send size={20} /> Antrag kostenfrei absenden
              </button>
            </motion.form>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ width: 80, height: 80, borderRadius: 40, background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <CheckCircle size={40} />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: 16 }}>Antrag eingegangen!</h2>
              <p style={{ color: '#555', fontSize: '1.1rem', marginBottom: 32 }}>
                Vielen Dank <strong>{formData.vorname}</strong>! Dein Antrag liegt nun bei der Kommandantschaft vor. 
                <br /><br />
                Zur Bestätigung haben wir dir eine E-Mail an <strong>{formData.email}</strong> gesendet. Darin findest du auch einen Link, mit dem du den aktuellen Bearbeitungsstatus jederzeit einsehen kannst.
              </p>
              
              <div style={{ padding: 24, background: '#f5f5f5', borderRadius: 16, textAlign: 'left', marginBottom: 32 }}>
                <div style={{ fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><FileText size={20} /> Dein Bearbeitungsstatus (Demo)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { title: 'Antrag eingegangen', active: true },
                    { title: 'Einkleidung (Kleiderwart)', active: false },
                    { title: 'Persönliches Willkommensgespräch', active: false },
                    { title: 'Account-Erstellung abgeschlossen', active: false },
                  ].map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'center', opacity: s.active ? 1 : 0.4 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 12, background: s.active ? '#CC0000' : '#ccc', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>{i + 1}</div>
                      <div style={{ fontWeight: s.active ? 700 : 500 }}>{s.title}</div>
                    </div>
                  ))}
                </div>
              </div>

              <a href="/" className="btn" style={{ background: '#111', color: 'white', borderRadius: 999 }}>
                Zurück zur Startseite
              </a>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
