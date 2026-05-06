import { motion } from 'framer-motion';
import {
  Users, Wrench, Clock, Flame, AlertTriangle,
  Calendar, ChevronRight, MapPin, Truck, Bell,
  TrendingUp, Activity, CheckCircle,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { useAuthStore } from '../../store';
import {
  MOCK_INCIDENTS, MOCK_ANNOUNCEMENTS, MOCK_CALENDAR,
  MOCK_STATS, MOCK_VEHICLE_STATUSES,
} from '../../data/mockData';
import { VEHICLE_STATUS_LABELS, VEHICLE_STATUS_COLORS } from '../../types';

const FADE_UP = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 },
};

const STAGGER = {
  animate: { transition: { staggerChildren: 0.07 } },
};

function timeAgo(isoString: string) {
  return formatDistanceToNow(new Date(isoString), { locale: de, addSuffix: true });
}



export function InternDashboard() {
  const { user } = useAuthStore();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Guten Morgen' : hour < 18 ? 'Guten Tag' : 'Guten Abend';

  const activeIncidents = MOCK_INCIDENTS.filter(i => i.status === 'active');
  const upcomingEvents = MOCK_CALENDAR.slice(0, 3);

  return (
    <div className="page-container">
      {/* Active Incident Alert */}
      {activeIncidents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            background: 'linear-gradient(135deg, #CC0000, #990000)',
            borderRadius: 'var(--border-radius-lg)',
            padding: '20px 24px',
            marginBottom: '24px',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 8px 32px rgba(204,0,0,0.35)',
          }}
        >
          <div style={{
            width: 48, height: 48,
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Flame size={24} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>
              🚨 EINSATZ AKTIV – {activeIncidents[0].keyword}
            </div>
            <div style={{ opacity: 0.9, fontSize: 'var(--font-size-sm)', marginTop: 4 }}>
              {activeIncidents[0].message} · {activeIncidents[0].location}, {activeIncidents[0].district}
            </div>
          </div>
          <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.8, whiteSpace: 'nowrap' }}>
            {timeAgo(activeIncidents[0].alarmDate)}
          </div>
        </motion.div>
      )}

      {/* Greeting */}
      <motion.div className="page-header" {...FADE_UP}>
        <h2 className="page-title">{greeting}, {user?.firstName || 'Feuerwehrkamerad'}! 👋</h2>
        <p className="page-subtitle">
          Hier ist deine persönliche Übersicht für heute, {format(new Date(), "EEEE, dd. MMMM yyyy", { locale: de })}
        </p>
      </motion.div>

      {/* Stat Cards */}
      <motion.div
        className="grid-stat mb-8"
        variants={STAGGER}
        initial="initial"
        animate="animate"
      >
        {[
          {
            icon: <Users size={22} />, iconClass: 'stat-icon-blue',
            value: MOCK_STATS.activeMembers, label: 'Aktive Mitglieder',
            trend: MOCK_STATS.activeMembersTrend, trendColor: 'var(--color-success)',
          },
          {
            icon: <Flame size={22} />, iconClass: 'stat-icon-red',
            value: MOCK_STATS.incidentsYear, label: 'Einsätze dieses Jahr',
            trend: MOCK_STATS.incidentsTrend, trendColor: 'var(--color-warning)',
          },
          {
            icon: <Clock size={22} />, iconClass: 'stat-icon-green',
            value: MOCK_STATS.totalHoursYear, label: 'Dienststunden (Gesamt)',
            trend: 'Aktives Jahr', trendColor: 'var(--color-info)',
          },
          {
            icon: <Wrench size={22} />, iconClass: 'stat-icon-yellow',
            value: MOCK_STATS.equipmentDue, label: 'Geräte zur Prüfung fällig',
            trend: `von ${MOCK_STATS.equipmentCount} gesamt`, trendColor: 'var(--color-warning)',
          },
        ].map((s, i) => (
          <motion.div key={i} className="stat-card" variants={FADE_UP}>
            <div className={`stat-icon ${s.iconClass}`}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value.toLocaleString('de-DE')}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-trend" style={{ color: s.trendColor }}>
                <TrendingUp size={12} style={{ display: 'inline-block', marginRight: 4 }} />
                {s.trend}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Grid */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left column */}
        <div className="flex-col gap-6">
          {/* Recent Incidents */}
          <motion.div className="card" {...FADE_UP}>
            <div className="flex items-center justify-between mb-6">
              <div className="section-title">
                <Flame size={18} />
                Letzte Einsätze
              </div>
              <a href="/intern/einsaetze" className="btn btn-ghost btn-sm text-secondary">
                Alle <ChevronRight size={14} />
              </a>
            </div>
            <div className="flex-col gap-3">
              {MOCK_INCIDENTS.map(incident => (
                <div key={incident.id} className="incident-item">
                  <div className="incident-icon">{incident.keyword?.split(' ')[0]}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{incident.keyword}</span>
                      <span className={`badge ${incident.status === 'active' ? 'badge-red' : 'badge-gray'}`}>
                        {incident.status === 'active' ? '● AKTIV' : 'Abgeschlossen'}
                      </span>
                    </div>
                    <div className="text-sm text-secondary truncate">{incident.message}</div>
                    {incident.location && (
                      <div className="flex items-center gap-1 text-xs text-muted mt-1">
                        <MapPin size={11} />
                        {incident.location}, {incident.district}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted" style={{ whiteSpace: 'nowrap' }}>
                    {timeAgo(incident.alarmDate)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Vehicle Status */}
          <motion.div className="card" {...FADE_UP}>
            <div className="flex items-center justify-between mb-6">
              <div className="section-title">
                <Truck size={18} />
                Fahrzeugstatus
              </div>
            </div>
            <div className="flex-col gap-3">
              {MOCK_VEHICLE_STATUSES.map(v => (
                <div key={v.address} className="flex items-center gap-3" style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--border-radius)',
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border-color)',
                }}>
                  <div style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: VEHICLE_STATUS_COLORS[v.status],
                    flexShrink: 0,
                    boxShadow: `0 0 0 3px ${VEHICLE_STATUS_COLORS[v.status]}30`,
                  }} />
                  <div style={{ flex: 1, fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{v.name}</div>
                  <div style={{
                    fontSize: 'var(--font-size-xs)', fontWeight: 500,
                    color: VEHICLE_STATUS_COLORS[v.status],
                  }}>
                    {VEHICLE_STATUS_LABELS[v.status]}
                  </div>
                  {v.lastUpdate && (
                    <div className="text-xs text-muted">
                      {timeAgo(v.lastUpdate)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right column */}
        <div className="flex-col gap-6">
          {/* Announcements */}
          <motion.div className="card" {...FADE_UP}>
            <div className="flex items-center justify-between mb-6">
              <div className="section-title">
                <Bell size={18} />
                Ankündigungen
              </div>
            </div>
            <div className="flex-col gap-4">
              {MOCK_ANNOUNCEMENTS.map(a => (
                <div key={a.id} style={{
                  padding: '14px',
                  borderRadius: 'var(--border-radius)',
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border-color)',
                  borderLeft: `3px solid ${
                    a.priority === 'urgent' ? 'var(--color-danger)' :
                    a.priority === 'high' ? 'var(--color-primary)' :
                    'var(--border-color)'
                  }`,
                }}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-semibold text-sm">{a.title}</span>
                    {a.priority === 'high' && (
                      <AlertTriangle size={14} style={{ color: 'var(--color-warning)', flexShrink: 0 }} />
                    )}
                  </div>
                  <p className="text-sm text-secondary" style={{ lineHeight: 1.5, margin: 0 }}>{a.content}</p>
                  <div className="flex items-center gap-2 mt-3 text-xs text-muted">
                    <span>{a.author}</span>
                    <span>·</span>
                    <span>{timeAgo(a.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Upcoming Events */}
          <motion.div className="card" {...FADE_UP}>
            <div className="flex items-center justify-between mb-6">
              <div className="section-title">
                <Calendar size={18} />
                Nächste Termine
              </div>
              <a href="/intern/kalender" className="btn btn-ghost btn-sm text-secondary">
                Alle <ChevronRight size={14} />
              </a>
            </div>
            <div className="flex-col gap-3">
              {upcomingEvents.map(ev => (
                <div key={ev.id} className="flex items-center gap-3" style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--border-radius)',
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border-color)',
                }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 8,
                    background: ev.type === 'exercise' ? 'var(--color-primary-muted)' :
                      ev.type === 'training' ? 'rgba(59,130,246,0.12)' : 'rgba(168,85,247,0.12)',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    color: ev.type === 'exercise' ? 'var(--color-primary)' :
                      ev.type === 'training' ? '#3b82f6' : '#9333ea',
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1 }}>
                      {format(new Date(ev.start), 'dd', { locale: de })}
                    </div>
                    <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {format(new Date(ev.start), 'MMM', { locale: de })}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{ev.title}</div>
                    <div className="text-xs text-muted mt-1">
                      {ev.allDay ? 'Ganztägig' : format(new Date(ev.start), 'HH:mm', { locale: de }) + ' Uhr'}
                      {ev.description && ` · ${ev.description}`}
                    </div>
                  </div>
                  <Activity size={14} style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }} />
                </div>
              ))}
            </div>
          </motion.div>

          {/* My Certificates */}
          <motion.div className="card" {...FADE_UP}>
            <div className="flex items-center mb-6">
              <div className="section-title">
                <CheckCircle size={18} />
                Meine Zertifikate
              </div>
            </div>
            <div className="flex-col gap-2">
              {user?.certificates?.slice(0, 4).map(cert => (
                <div key={cert.id} className="flex items-center gap-3" style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--border-radius)',
                }}>
                  <CheckCircle size={16} style={{ color: 'var(--color-success)', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div className="text-sm font-medium">{cert.name}</div>
                    <div className="text-xs text-muted">
                      {format(new Date(cert.issuedDate), 'dd.MM.yyyy', { locale: de })}
                      {cert.expiryDate && ` · bis ${format(new Date(cert.expiryDate), 'dd.MM.yyyy', { locale: de })}`}
                    </div>
                  </div>
                  {cert.expiryDate && new Date(cert.expiryDate) < new Date(Date.now() + 90 * 86400000) && (
                    <span className="badge badge-yellow">Bald ablaufend</span>
                  )}
                </div>
              ))}
              {(user?.certificates?.length || 0) > 4 && (
                <div className="text-xs text-muted text-center mt-2">
                  +{(user?.certificates?.length || 0) - 4} weitere Zertifikate
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Microsoft 365 & Google Services */}
      <motion.div className="card mt-6" {...FADE_UP}>
        <div className="section-title mb-6">
          🔗 Verknüpfte Dienste
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {[
            { name: 'Microsoft Teams', emoji: '💬', color: '#5059C9', url: 'https://teams.microsoft.com' },
            { name: 'SharePoint', emoji: '📁', color: '#036C70', url: 'https://sharepoint.com' },
            { name: 'Outlook', emoji: '📧', color: '#0078D4', url: 'https://outlook.office365.com' },
            { name: 'Google Drive', emoji: '📂', color: '#34A853', url: 'https://drive.google.com' },
            { name: 'Google Meet', emoji: '🎥', color: '#00897B', url: 'https://meet.google.com' },
            { name: 'Google Kalender', emoji: '📅', color: '#1A73E8', url: 'https://calendar.google.com' },
            { name: 'OneDrive', emoji: '☁️', color: '#0078D4', url: 'https://onedrive.live.com' },
            { name: 'YouTube', emoji: '▶️', color: '#FF0000', url: 'https://youtube.com' },
          ].map(service => (
            <a
              key={service.name}
              href={service.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                background: 'var(--bg-surface-2)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 500,
                color: 'var(--text-primary)',
                textDecoration: 'none',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = service.color;
                (e.currentTarget as HTMLElement).style.background = `${service.color}12`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)';
                (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-2)';
              }}
            >
              <span style={{ fontSize: 20 }}>{service.emoji}</span>
              {service.name}
            </a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
