import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  HardDrive, CloudUpload, Clock, CheckCircle, XCircle,
  Download, RefreshCw, Loader2, AlertTriangle, Shield,
  Folder, Calendar, Info,
} from 'lucide-react';
import { backupApi } from '../../api/client';
import { useConfigStore } from '../../store';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface BackupRecord {
  id: string;
  created_at: string;
  size_bytes: number;
  status: 'completed' | 'failed' | 'pending' | 'in_progress';
  sharepoint_url?: string;
  filename: string;
  type: 'automatic' | 'manual';
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// Demo data for when backend is not connected
const DEMO_BACKUPS: BackupRecord[] = [
  { id: '1', created_at: new Date(Date.now() - 86400000).toISOString(),     size_bytes: 2_340_000, status: 'completed', sharepoint_url: '#', filename: 'backup_2026-04-05_03-00-00.zip', type: 'automatic' },
  { id: '2', created_at: new Date(Date.now() - 86400000 * 2).toISOString(), size_bytes: 2_280_000, status: 'completed', sharepoint_url: '#', filename: 'backup_2026-04-04_03-00-00.zip', type: 'automatic' },
  { id: '3', created_at: new Date(Date.now() - 86400000 * 3).toISOString(), size_bytes: 2_100_000, status: 'completed', sharepoint_url: '#', filename: 'backup_2026-04-03_15-22-11.zip', type: 'manual' },
  { id: '4', created_at: new Date(Date.now() - 86400000 * 5).toISOString(), size_bytes: 0,         status: 'failed',    filename: 'backup_2026-04-01_03-00-00.zip', type: 'automatic' },
];

export function BackupTab() {
  const { config } = useConfigStore();
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [pollingId, setPollingId] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadBackups();
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  const loadBackups = async () => {
    try {
      const data = await backupApi.list();
      setBackups(data);
    } catch {
      setBackups(DEMO_BACKUPS);
    } finally {
      setLoading(false);
    }
  };

  const handleTrigger = async () => {
    setTriggering(true);
    try {
      const { backupId } = await backupApi.trigger();
      toast.success('Backup gestartet!');
      setPollingId(backupId);

      // Add pending entry
      const pending: BackupRecord = {
        id: backupId,
        created_at: new Date().toISOString(),
        size_bytes: 0,
        status: 'in_progress',
        filename: `backup_${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.zip`,
        type: 'manual',
      };
      setBackups(prev => [pending, ...prev]);

      // Poll for completion
      pollRef.current = setInterval(async () => {
        try {
          const status = await backupApi.getStatus(backupId);
          if (status.status === 'completed' || status.status === 'failed') {
            clearInterval(pollRef.current!);
            setPollingId(null);
            setBackups(prev => prev.map(b => b.id === backupId ? { ...b, ...status } : b));
            if (status.status === 'completed') {
              toast.success('✅ Backup erfolgreich abgeschlossen!');
            } else {
              toast.error('Backup fehlgeschlagen');
            }
          }
        } catch { clearInterval(pollRef.current!); setPollingId(null); }
      }, 3000);

    } catch {
      // Demo mode: simulate locally
      toast.success('💾 Backup gestartet (Demo-Modus)');
      setTimeout(() => {
        const newBackup: BackupRecord = {
          id: Date.now().toString(),
          created_at: new Date().toISOString(),
          size_bytes: 2_450_000,
          status: 'completed',
          filename: `backup_${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.zip`,
          type: 'manual',
        };
        setBackups(prev => [newBackup, ...prev.slice(0, 9)]);
        toast.success('✅ Backup simuliert!');
      }, 2500);
    } finally {
      setTriggering(false);
    }
  };

  const lastSuccess = backups.find(b => b.status === 'completed');
  const sharepointPath = config.organizationShortName
    ? `/sites/${config.organizationShortName}/FloriLAN/Backup/`
    : '/sites/[FW-Kürzel]/FloriLAN/Backup/';

  return (
    <div>
      {/* Status Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        <div style={{ padding: '18px 20px', borderRadius: 12, background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 12, marginBottom: 8 }}>
            <Clock size={14} /> Letztes Backup
          </div>
          {lastSuccess ? (
            <>
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                {format(new Date(lastSuccess.created_at), 'dd. MMM yyyy', { locale: de })}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {format(new Date(lastSuccess.created_at), 'HH:mm', { locale: de })} Uhr · {formatBytes(lastSuccess.size_bytes)}
              </div>
            </>
          ) : (
            <div style={{ color: 'var(--color-danger)', fontWeight: 600, fontSize: 14 }}>Noch kein Backup</div>
          )}
        </div>

        <div style={{ padding: '18px 20px', borderRadius: 12, background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 12, marginBottom: 8 }}>
            <HardDrive size={14} /> Gespeichert
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
            {formatBytes(backups.filter(b => b.status === 'completed').reduce((sum, b) => sum + b.size_bytes, 0))}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {backups.filter(b => b.status === 'completed').length} erfolgreiche Backups
          </div>
        </div>

        <div style={{ padding: '18px 20px', borderRadius: 12, background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 12, marginBottom: 8 }}>
            <CloudUpload size={14} /> SharePoint-Pfad
          </div>
          <div style={{ fontWeight: 600, fontSize: 11, color: 'var(--color-primary)', wordBreak: 'break-all', lineHeight: 1.4 }}>
            {sharepointPath}
          </div>
        </div>
      </div>

      {/* Trigger Button */}
      <motion.button
        onClick={handleTrigger}
        disabled={triggering || !!pollingId}
        whileHover={!triggering ? { scale: 1.02 } : {}}
        whileTap={!triggering ? { scale: 0.98 } : {}}
        style={{
          width: '100%', padding: '16px', borderRadius: 14, marginBottom: 28,
          background: triggering || pollingId ? 'var(--bg-surface-2)' : 'var(--color-primary)',
          border: `2px solid ${triggering || pollingId ? 'var(--border-color)' : 'var(--color-primary)'}`,
          color: triggering || pollingId ? 'var(--text-muted)' : 'white',
          fontSize: 15, fontWeight: 700, cursor: triggering || pollingId ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          boxShadow: triggering || pollingId ? 'none' : '0 4px 20px var(--color-primary-shadow)',
          transition: 'all 0.2s',
        }}
      >
        {(triggering || pollingId) ? (
          <><Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> Backup läuft...</>
        ) : (
          <><HardDrive size={18} /> Manuelles Backup jetzt erstellen</>
        )}
      </motion.button>

      {/* Info about automation */}
      <div style={{
        padding: '12px 16px', borderRadius: 10, marginBottom: 24,
        background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)',
        display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: 'rgba(134,239,172,1)',
      }}>
        <Shield size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Automatisches Backup:</strong> Täglich um 03:00 Uhr. Das Backup enthält alle Datenbanktabellen 
          als JSON + ZIP und wird automatisch in SharePoint hochgeladen.<br />
          <span style={{ opacity: 0.8 }}>SharePoint-Pfad: <code style={{ background: 'rgba(0,0,0,0.2)', padding: '0 4px', borderRadius: 4 }}>{sharepointPath}</code></span>
        </div>
      </div>

      {/* Backup Table */}
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={16} /> Backup-Verlauf
          </span>
          <button onClick={loadBackups} className="btn btn-ghost btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <RefreshCw size={13} /> Aktualisieren
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <Loader2 size={20} style={{ animation: 'spin 1s linear infinite', marginBottom: 8 }} />
            <div>Lade Backup-Verlauf...</div>
          </div>
        ) : backups.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <Folder size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
            <div>Noch keine Backups vorhanden</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-surface-2)' }}>
                {['Dateiname', 'Typ', 'Datum', 'Größe', 'Status', 'Aktion'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border-color)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {backups.map((backup, i) => (
                <motion.tr
                  key={backup.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ borderBottom: '1px solid var(--border-color)' }}
                >
                  <td style={{ padding: '12px 16px', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                    {backup.filename}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, textTransform: 'uppercase',
                      background: backup.type === 'manual' ? 'rgba(139,92,246,0.12)' : 'rgba(59,130,246,0.12)',
                      color: backup.type === 'manual' ? '#a78bfa' : '#60a5fa',
                    }}>
                      {backup.type === 'manual' ? 'Manuell' : 'Automatisch'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>
                    {format(new Date(backup.created_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>
                    {backup.size_bytes > 0 ? formatBytes(backup.size_bytes) : '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {backup.status === 'completed' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#22c55e', fontSize: 12, fontWeight: 600 }}>
                        <CheckCircle size={13} /> Erfolgreich
                      </span>
                    )}
                    {backup.status === 'failed' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#ef4444', fontSize: 12, fontWeight: 600 }}>
                        <XCircle size={13} /> Fehlgeschlagen
                      </span>
                    )}
                    {(backup.status === 'in_progress' || backup.status === 'pending') && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#f59e0b', fontSize: 12, fontWeight: 600 }}>
                        <Loader2 size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> Läuft...
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {backup.status === 'completed' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <a
                          href={backupApi.getDownloadUrl(backup.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px',
                            borderRadius: 6, fontSize: 11, fontWeight: 600,
                            background: 'var(--bg-surface-3)', color: 'var(--text-secondary)',
                            border: '1px solid var(--border-color)', textDecoration: 'none',
                          }}
                        >
                          <Download size={11} /> ZIP
                        </a>
                        {backup.sharepoint_url && (
                          <a
                            href={backup.sharepoint_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px',
                              borderRadius: 6, fontSize: 11, fontWeight: 600,
                              background: 'rgba(3,108,112,0.12)', color: '#36b9c5',
                              border: '1px solid rgba(3,108,112,0.2)', textDecoration: 'none',
                            }}
                          >
                            <CloudUpload size={11} /> SP
                          </a>
                        )}
                      </div>
                    )}
                    {backup.status === 'failed' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                        <AlertTriangle size={11} /> Kein Download
                      </span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* SharePoint Config Hint */}
      <div style={{
        marginTop: 20, padding: '14px 18px', borderRadius: 10,
        background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
        display: 'flex', gap: 10, fontSize: 12, color: 'var(--text-muted)',
      }}>
        <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          SharePoint-Integration erfordert Azure App-Registrierung mit <code>Files.ReadWrite.All</code>-Berechtigung.
          Konfiguriere Client-ID und Tenant-ID im Bereich <strong>Benutzer &amp; Rechte</strong> unter <strong>Single Sign-On (Azure AD)</strong>.
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
