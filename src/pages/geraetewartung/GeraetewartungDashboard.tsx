import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wrench, Search, Upload, AlertTriangle, CheckCircle,
  Clock, Package, Filter, Download, QrCode, Plus,
  Calendar, ChevronRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import * as XLSX from 'xlsx';
import { MOCK_EQUIPMENT } from '../../data/mockData';
import type { Equipment } from '../../types';

const STATUS_CONFIG = {
  verfügbar: { label: 'Verfügbar', badgeClass: 'badge-green', icon: <CheckCircle size={12} /> },
  in_wartung: { label: 'In Wartung', badgeClass: 'badge-yellow', icon: <Clock size={12} /> },
  defekt: { label: 'Defekt', badgeClass: 'badge-red', icon: <AlertTriangle size={12} /> },
  ausgemustert: { label: 'Ausgemustert', badgeClass: 'badge-gray', icon: null },
};

function getDaysUntil(isoString?: string): number | null {
  if (!isoString) return null;
  return Math.ceil((new Date(isoString).getTime() - Date.now()) / 86400000);
}

function InspectionBadge({ date }: { date?: string }) {
  if (!date) return <span className="text-muted text-xs">—</span>;
  const days = getDaysUntil(date)!;
  if (days < 0) return <span className="badge badge-red">Überfällig ({Math.abs(days)}d)</span>;
  if (days <= 30) return <span className="badge badge-yellow">In {days} Tagen</span>;
  return <span className="text-xs text-muted">{format(new Date(date), 'dd.MM.yyyy', { locale: de })}</span>;
}

export function GeraetewartungDashboard() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [items, setItems] = useState<Equipment[]>(MOCK_EQUIPMENT);
  const [importing, setImporting] = useState(false);

  const filtered = items.filter(e => {
    const matchSearch = !search || e.bezeichnung.toLowerCase().includes(search.toLowerCase()) ||
      e.seriennummer?.toLowerCase().includes(search.toLowerCase()) ||
      e.inventarNr?.toLowerCase().includes(search.toLowerCase()) ||
      e.kategorie?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: items.length,
    available: items.filter(e => e.status === 'verfügbar').length,
    maintenance: items.filter(e => e.status === 'in_wartung').length,
    defect: items.filter(e => e.status === 'defekt').length,
    due: items.filter(e => {
      const d = getDaysUntil(e.nextInspectionDate);
      return d !== null && d <= 30;
    }).length,
  };

  // SyBOS Excel Import
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const wb = XLSX.read(ev.target?.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<any>(ws, { raw: false });
      // Map SyBOS columns to our Equipment type
      const imported: Equipment[] = rows.map((row, idx) => ({
        id: String(row['ID'] || idx),
        bezeichnung: String(row['Bezeichnung'] || ''),
        inventarNr: row['Inventar-Nr.'] || undefined,
        zusatzInventarNr: row['Zusatz-Inventar-Nr.'] || undefined,
        barcodes: row['Barcodes'] || undefined,
        kategorie: row['Kategorie'] || undefined,
        klasse1: row['Klasse 1'] || undefined,
        klasse2: row['Klasse 2'] || undefined,
        klasse3: row['Klasse 3'] || undefined,
        kurzbezeichnungKlasse1: row['Kurzbezeichnung Klasse 1'] || undefined,
        kurzbezeichnungKlasse2: row['Kurzbezeichnung Klasse 2'] || undefined,
        kurzbezeichnungKlasse3: row['Kurzbezeichnung Klasse 3'] || undefined,
        vorlage: row['Vorlage'] || undefined,
        dienststelle: row['Dienststelle'] || undefined,
        organisationsId: row['Organisations-ID'] || undefined,
        verfuegbarVon: row['Verfügbar von'] || undefined,
        verfuegbarBis: row['Verfügbar bis'] || undefined,
        einheitVerwendungsnachweis: row['Einheit Verwendungsnachweis'] || undefined,
        status: (row['Status'] === 'Gesperrt') ? 'defekt' : 'verfügbar',
        anschaffungsDatum: row['Anschaffungs-Datum'] || undefined,
        lebensdauer: row['Lebensdauer'] ? Number(row['Lebensdauer']) : undefined,
        einheit: row['Einheit'] || undefined,
        einkaufspreis: row['Einkaufspreis'] ? Number(row['Einkaufspreis']) : undefined,
        hersteller: row['Hersteller/Marke'] || undefined,
        herstellerTyp: row['Hersteller-Typen Bezeichnung'] || undefined,
        herstellungsJahr: row['Herstellungs-Jahr (Baujahr)'] ? Number(row['Herstellungs-Jahr (Baujahr)']) : undefined,
        seriennummer: row['Seriennummer'] || undefined,
        bemerkung: row['Bemerkung'] || undefined,
        materialTyp: row['Material-Typ'] || undefined,
        zubehoer: row['Zubehör'] || undefined,
        besitzer: row['Besitzer'] || undefined,
      }));
      setItems(imported);
      setImporting(false);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  // Export
  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(items.map(e => ({
      ID: e.id, Bezeichnung: e.bezeichnung, 'Inventar-Nr.': e.inventarNr,
      Kategorie: e.kategorie, Status: e.status, Hersteller: e.hersteller,
      Seriennummer: e.seriennummer, 'Nächste Prüfung': e.nextInspectionDate,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Geräte');
    XLSX.writeFile(wb, `Geraete_Export_${format(new Date(), 'yyyyMMdd')}.xlsx`);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="page-title">Gerätewartung</h2>
            <p className="page-subtitle">Inventar, Prüftermine und Wartungsplanung</p>
          </div>
          <div className="flex gap-2">
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={16} />
              SyBOS Import
              <input type="file" accept=".xlsx,.xls" onChange={handleImport} style={{ display: 'none' }} id="sybos-import" />
            </label>
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Download size={16} />
              Export
            </button>
            <button className="btn btn-primary btn-sm" id="add-equipment-btn">
              <Plus size={16} />
              Gerät hinzufügen
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-stat mb-6">
        {[
          { icon: <Package size={20} />, iconClass: 'stat-icon-blue', value: stats.total, label: 'Geräte gesamt' },
          { icon: <CheckCircle size={20} />, iconClass: 'stat-icon-green', value: stats.available, label: 'Verfügbar' },
          { icon: <Clock size={20} />, iconClass: 'stat-icon-yellow', value: stats.maintenance, label: 'In Wartung' },
          { icon: <AlertTriangle size={20} />, iconClass: 'stat-icon-red', value: stats.defect, label: 'Defekt' },
          { icon: <Calendar size={20} />, iconClass: 'stat-icon-yellow', value: stats.due, label: 'Prüfung fällig (≤30 Tage)' },
        ].map((s, i) => (
          <motion.div
            key={i} className="stat-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className={`stat-icon ${s.iconClass}`}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Import feedback */}
      {importing && (
        <div className="alert alert-warning mb-4">
          <Clock size={16} />
          Importiere SyBOS-Daten...
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="search-wrapper flex-1" style={{ minWidth: 200 }}>
            <Search size={16} className="search-icon" />
            <input
              type="search"
              placeholder="Gerät, Inventarnummer, Seriennummer suchen..."
              className="search-input"
              id="equipment-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} style={{ color: 'var(--text-muted)' }} />
            {['all', 'verfügbar', 'in_wartung', 'defekt', 'ausgemustert'].map(s => (
              <button
                key={s}
                className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setStatusFilter(s)}
                id={`filter-${s}`}
              >
                {s === 'all' ? 'Alle' : STATUS_CONFIG[s as keyof typeof STATUS_CONFIG]?.label || s}
              </button>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm">
            <QrCode size={16} />
            QR-Scanner
          </button>
        </div>
      </div>

      {/* Equipment Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div style={{ marginBottom: 8, fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
          {filtered.length} von {items.length} Geräten
        </div>
        <div className="table-container">
          <table className="table" id="equipment-table">
            <thead>
              <tr>
                <th>Bezeichnung</th>
                <th>Inventar-Nr.</th>
                <th>Kategorie</th>
                <th>Hersteller</th>
                <th>Seriennummer</th>
                <th>Status</th>
                <th>Nächste Prüfung</th>
                <th>Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
                    Keine Geräte gefunden
                  </td>
                </tr>
              ) : (
                filtered.map(e => {
                  const statusCfg = STATUS_CONFIG[e.status];
                  return (
                    <tr key={e.id}>
                      <td>
                        <div className="font-medium">{e.bezeichnung}</div>
                        {e.bemerkung && (
                          <div className="text-xs text-muted">{e.bemerkung}</div>
                        )}
                      </td>
                      <td className="text-sm">{e.inventarNr || '—'}</td>
                      <td>
                        <div className="text-sm">{e.kategorie || '—'}</div>
                        {e.klasse1 && <div className="text-xs text-muted truncate" style={{ maxWidth: 150 }}>{e.klasse1}</div>}
                      </td>
                      <td className="text-sm">{e.hersteller || '—'}</td>
                      <td className="text-sm" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8em' }}>
                        {e.seriennummer || '—'}
                      </td>
                      <td>
                        <span className={`badge ${statusCfg.badgeClass}`}>
                          {statusCfg.icon}{statusCfg.label}
                        </span>
                      </td>
                      <td><InspectionBadge date={e.nextInspectionDate} /></td>
                      <td>
                        <div className="flex gap-1">
                          <button className="btn btn-ghost btn-icon-sm" title="Details">
                            <ChevronRight size={14} />
                          </button>
                          <button className="btn btn-ghost btn-icon-sm" title="Wartung eintragen">
                            <Wrench size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
