import XLSX from 'xlsx';
import { query } from '../db/client.ts';
import { v4 as uuidv4 } from 'uuid';

// ─── Excel date conversion ────────────────────────────────────────────────────
function excelDateToDate(excelDate: number | null): string | null {
  if (!excelDate) return null;
  const date = new Date((excelDate - 25569) * 86400000);
  return date.toISOString().split('T')[0];
}

function excelDateToDateTime(excelDate: number | null): string | null {
  if (!excelDate) return null;
  return new Date((excelDate - 25569) * 86400000).toISOString();
}

// ─── Geräte Import ────────────────────────────────────────────────────────────
export interface GeraeteImportResult {
  total: number;
  imported: number;
  updated: number;
  skipped: number;
  errors: Array<{ row: number; error: string }>;
}

export async function importGeraeteFromXlsx(
  buffer: Buffer,
  importedBy: string
): Promise<GeraeteImportResult> {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, raw: true });

  const importId = uuidv4();
  const result: GeraeteImportResult = { total: 0, imported: 0, updated: 0, skipped: 0, errors: [] };

  if (rows.length < 2) return result;

  // Row 0 is headers – skip
  const dataRows = rows.slice(1);
  result.total = dataRows.length;

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i] as any[];
    if (!row || !row[1]) { result.skipped++; continue; } // Skip empty rows

    try {
      const sybosId = row[0] ? parseInt(String(row[0])) : null;
      
      // Map all 30 SyBOS columns
      const geraet = {
        sybos_id: sybosId,
        bezeichnung: String(row[1] || '').trim(),
        inventar_nr: row[2] ? String(row[2]).trim() : null,
        zusatz_inventar_nr: row[3] ? String(row[3]).trim() : null,
        barcodes: row[4] ? String(row[4]).trim() : null,
        kategorie: row[5] ? String(row[5]).trim() : null,
        klasse_1: row[6] ? String(row[6]).trim() : null,
        klasse_2: row[7] ? String(row[7]).trim() : null,
        klasse_3: row[8] ? String(row[8]).trim() : null,
        vorlage: row[12] ? String(row[12]).trim() : null,
        dienststelle: row[13] ? String(row[13]).trim() : null,
        verfuegbar_von: excelDateToDate(row[15]),
        verfuegbar_bis: excelDateToDate(row[16]),
        einheit_verwendungsnachweis: row[17] ? String(row[17]).trim() : null,
        status: row[18] ? String(row[18]).trim() : 'aktiv',
        anschaffungs_datum: excelDateToDate(row[19]),
        lebensdauer: row[20] ? parseFloat(String(row[20])) : null,
        einheit: row[21] ? String(row[21]).trim() : null,
        einkaufspreis: row[22] ? parseFloat(String(row[22])) : null,
        hersteller: row[23] ? String(row[23]).trim() : null,
        hersteller_typ: row[24] ? String(row[24]).trim() : null,
        baujahr: row[25] ? parseInt(String(row[25])) : null,
        seriennummer: row[26] ? String(row[26]).trim() : null,
        bemerkung: row[27] ? String(row[27]).trim() : null,
        material_typ: row[28] ? String(row[28]).trim() : null,
        zubehoer: row[29] ? String(row[29]).trim() : null,
        besitzer: row[30] ? String(row[30]).trim() : null,
      };

      if (sybosId) {
        // Upsert by SyBOS ID
        const existing = await query('SELECT id FROM gw_geraete WHERE sybos_id = $1', [sybosId]);
        
        if (existing.rows.length > 0) {
          await query(
            `UPDATE gw_geraete SET
              bezeichnung=$1, inventar_nr=$2, kategorie=$3, klasse_1=$4, klasse_2=$5, klasse_3=$6,
              dienststelle=$7, status=$8, anschaffungs_datum=$9, hersteller=$10, hersteller_typ=$11,
              baujahr=$12, seriennummer=$13, bemerkung=$14, material_typ=$15, besitzer=$16,
              einkaufspreis=$17, updated_at=NOW()
            WHERE sybos_id=$18`,
            [
              geraet.bezeichnung, geraet.inventar_nr, geraet.kategorie, geraet.klasse_1,
              geraet.klasse_2, geraet.klasse_3, geraet.dienststelle, geraet.status,
              geraet.anschaffungs_datum, geraet.hersteller, geraet.hersteller_typ,
              geraet.baujahr, geraet.seriennummer, geraet.bemerkung, geraet.material_typ,
              geraet.besitzer, geraet.einkaufspreis, sybosId
            ]
          );
          result.updated++;
        } else {
          await query(
            `INSERT INTO gw_geraete (
              sybos_id, bezeichnung, inventar_nr, zusatz_inventar_nr, barcodes,
              kategorie, klasse_1, klasse_2, klasse_3, vorlage,
              dienststelle, verfuegbar_von, verfuegbar_bis, einheit_verwendungsnachweis,
              status, anschaffungs_datum, lebensdauer, einheit, einkaufspreis,
              hersteller, hersteller_typ, baujahr, seriennummer, bemerkung,
              material_typ, zubehoer, besitzer
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)`,
            Object.values(geraet)
          );
          result.imported++;
        }
      } else {
        // No SyBOS ID, insert as new
        await query(
          'INSERT INTO gw_geraete (bezeichnung, kategorie, klasse_1, klasse_2, dienststelle, status, bemerkung) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [geraet.bezeichnung, geraet.kategorie, geraet.klasse_1, geraet.klasse_2, geraet.dienststelle, geraet.status, geraet.bemerkung]
        );
        result.imported++;
      }
    } catch (err: any) {
      result.errors.push({ row: i + 2, error: err.message });
    }
  }

  // Log import
  await query(
    'INSERT INTO gw_imports (id, filename, total_rows, imported_rows, skipped_rows, error_rows, errors, imported_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
    [importId, 'sybos-geraete.xlsx', result.total, result.imported + result.updated, result.skipped, result.errors.length, JSON.stringify(result.errors), importedBy]
  );

  return result;
}

// ─── Tätigkeiten Import ───────────────────────────────────────────────────────
export interface TaetigkeitenImportResult {
  total: number;
  imported: number;
  skipped: number;
  errors: Array<{ row: number; error: string }>;
}

export async function importTaetigkeitenFromXlsx(
  buffer: Buffer,
  importedBy: string
): Promise<TaetigkeitenImportResult> {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, raw: true });

  const result: TaetigkeitenImportResult = { total: 0, imported: 0, skipped: 0, errors: [] };

  if (rows.length < 2) return result;

  const dataRows = rows.slice(1);
  result.total = dataRows.length;

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i] as any[];
    if (!row || !row[0] || !row[1]) { result.skipped++; continue; }

    try {
      // Map all 13 SyBOS Tätigkeiten columns
      const von = excelDateToDateTime(row[0]);
      const bis = excelDateToDateTime(row[1]);
      const dauerH = row[2] ? parseFloat(String(row[2])) : null;
      const adrId = row[12] ? String(row[12]).trim() : null;

      if (!von || !bis || !dauerH) { result.skipped++; continue; }

      // Try to match with existing Mitglied by ADR-ID
      let mitgliedId: string | null = null;
      if (adrId) {
        const mitgl = await query('SELECT id FROM vw_mitglieder WHERE adr_id = $1', [adrId]);
        mitgliedId = mitgl.rows[0]?.id || null;
      }

      await query(
        `INSERT INTO vw_taetigkeiten (
          mitglied_id, von, bis, dauer_h, dienststelle, zuname, vorname,
          taetigkeit, fachbereich, fahrzeug, fahrzeug_anzahl, fahrzeug_einheit, bemerkung, adr_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          mitgliedId,
          von, bis, dauerH,
          row[3] ? String(row[3]).trim() : null,
          row[4] ? String(row[4]).trim() : null,
          row[5] ? String(row[5]).trim() : null,
          row[6] ? String(row[6]).trim() : 'Sonstiges',
          row[7] ? String(row[7]).trim() : null,
          row[8] ? String(row[8]).trim() : null,
          row[9] ? parseFloat(String(row[9])) : null,
          row[10] ? String(row[10]).trim() : null,
          row[11] ? String(row[11]).trim() : null,
          adrId,
        ]
      );

      result.imported++;
    } catch (err: any) {
      result.errors.push({ row: i + 2, error: err.message });
    }
  }

  return result;
}
