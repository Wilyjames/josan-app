// ============================================================
//  Z1 · LOT N3 (13.12.2026) — audit app-BUSINESS-1213, HAUT 9 : LA BG-UNFALLANZEIGE SOUS 3 JOURS (§ 193 SGB VII).
//
//  Clé business:bg_unfallanzeige_frist_1213 (AUS par défaut). PUR : `heute` = « AAAA-MM-JJ » (Berlin) passé.
//  Une déclaration du Verbandbuch (arbeitsunfaelle, lue par verbandbuch_lesen : Verwaltung, Lohn) dont la BG-Unfallanzeige
//  n'est ni « erstattet » ni « nicht_noetig », avec Arbeitsunfähigkeit, non archivée → un fait, échéance = jour de
//  l'accident + 3 jours. Le fait ne porte AUCUN détail médical : ni corps, ni Hergang, ni le mot « arbeitsunfähig » ;
//  seulement la Baustelle, le jour et l'échéance. Il disparaît dès que la décision BG est posée.
//  Le même fait est posé côté serveur (cloches, 20261213200200) vers la Verwaltung, et vers la GF dès l'échéance.
// ============================================================
import { berlinTag } from "../../lib/dates.js";

const plusTage = (iso, n) => { const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n)); return d.toISOString().slice(0, 10); };
const de = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/** Le jour (Berlin) de l'accident, « AAAA-MM-JJ », ou "". */
export function unfallTag(r) {
  try { const t = r && r.unfall_am ? berlinTag(new Date(r.unfall_am)) : ""; return /^\d{4}-\d{2}-\d{2}$/.test(t || "") ? t : ""; } catch { return ""; }
}

/** [{ id, name, baustelle, tag, frist, grund, stand, ueberfaellig }], l'échéance la plus proche d'abord. */
export function bgFristListe(verbandbuch, heute) {
  const h = /^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) ? heute : "";
  if (!h || !Array.isArray(verbandbuch)) return [];
  const out = [];
  for (const r of verbandbuch) {
    if (!r || !r.id || r.archiviert_am || r.arbeitsunfaehig !== true || r.bg_anzeige) continue;
    const tag = unfallTag(r); if (!tag) continue;
    const frist = plusTage(tag, 3), ueberfaellig = h > frist;
    out.push({ id: `bg:${r.id}`, name: `Arbeitsunfall vom ${de(tag)}`, baustelle: String(r.baustelle || "").trim(), tag, frist,
      grund: ueberfaellig ? `Frist am ${de(frist)} abgelaufen` : `Frist bis ${de(frist)}`, stand: ueberfaellig ? "überfällig" : "offen", ueberfaellig });
  }
  return out.sort((a, b) => a.frist.localeCompare(b.frist) || a.id.localeCompare(b.id));
}
