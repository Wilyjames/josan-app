// ============================================================
//  NACHTRAG-MODELL-1203 (M11, 03.12.2026) — les aides PURES (ou de lecture) des écrans du modèle, hors des fichiers
//  de composants (react-refresh). Partagées par LvLosePanel.jsx (écran d'hier) et NachtragModellPanel.jsx.
// ============================================================
import { tt } from "../../i18n.js";
import { euro, clean } from "../../lib/format.js";
import { sGet } from "../../lib/storage.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../ln/rechnungRepository.js";
import { NACHTRAG_KEY } from "./logic.js";
import { vertragZusammenfuehren } from "./trackerEinstellungen.js";
import { lvAusWorkbook, loseZusammenfuehren } from "./lvImport.js";
import { modellStatus, losCode, ntNummer } from "./nachtragModell.js";

const deZ = (x, n = 1) => (Math.round((+x || 0) * 10 ** n) / 10 ** n).toFixed(n).replace(".", ",");
const pctTxt = (q) => `${deZ((+q || 0) * 100, 1)} %`;

/** La lecture des factures, de la Zuordnung et des Nachträge (clé ["projekte","lv-rechnungen"]) — la MÊME que la queryFn de
 *  LvLosePanel.jsx (gardée là mot pour mot : banc audit-1011-m2 la lit dans le source). Même clé = même cache. */
export async function lvRechnungenLesen() {
  // Audit 10.11.2026 (baustelle-ln M2) : les Nachträge — la Menge-NT accordée compte dans le Soll et l'alarme.
  const [reg, zuordnung, nachtraege] = await Promise.all([sGet("state:rechnreg", { rows: [] }), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet(NACHTRAG_KEY, [])]);
  return { reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
}

/** L'import de la Mengenermittlung (xlsx) pour la vue LV du modèle — le MÊME geste que `importieren` de LvLosePanel.jsx
 *  (gardé là mot pour mot : banc mod-projekte-1111-schirme lit son source). `an` : règle de fusion du Tracker (le modèle : true). */
export async function lvImportieren(file, { speichern, melde, an = false }) {
  if (!file) return;
  try {
    const { leseWorkbook } = await import("../../lib/excel.js");   // chunk existant (chargé à la demande) ; lvImport est pur, sans xlsx
    const r = lvAusWorkbook(leseWorkbook(new Uint8Array(await file.arrayBuffer())));
    if (!r.lose.length) { melde(tt("Keine LV-Tabelle gefunden (Spalten Positionen · Kurztext · Preis · Menge - LV)."), "err"); return; }
    if (!(await speichern((p) => ({ vertrag: vertragZusammenfuehren(p.vertrag, r.vertrag, an), lose: loseZusammenfuehren(p.lose || [], r.lose, { an }) })))) return;   // audit 11.11 : pas de « importiert » après un refus
    melde(`${r.lose.length} ${tt(r.lose.length === 1 ? "Los importiert" : "Lose importiert")}${r.fehler.length ? ` · ${tt("nicht als LV gelesen")}: ${r.fehler.map((x) => x.blatt).join(", ")}` : ""}`, r.fehler.length ? "warn" : undefined);
  } catch (e) { melde(String((e && e.message) || e), "err"); }
}

/**
 * Le stand du modèle → la forme exacte que lisent les écrans Tracker* (pur) : la ligne C8 des tuiles (kpi.text), et pour
 * l'Alarm-Zentrale la ligne-titre (kopf) et le marquage rouge / ocre des cellules (§3.3), depuis les seuils du modèle.
 */
export function fuerSchirm(stand) {
  const P = stand.param || {};
  const lose = (stand.lose || []).map((t) => {
    const kpi = { ...t.kpi, text: `${euro(t.kpi.restNetto)} von ${euro(t.kpi.budget)} netto` };
    const zeilen = (t.alarm.zeilen || []).map((z) => ({ ...z,
      rot: { restQuote: z.gesamt > 0 && z.restAnteil <= P.alarm + 1e-12, erschoepft: !!z.erschoepftVorEnde, ntVorschlag: z.ntVorschlag > 0, ntBedarf: z.ntBedarf > 0 },
      ocker: { restQuote: z.gesamt > 0 && z.restAnteil > P.alarm + 1e-12 && z.restAnteil <= P.warn + 1e-12 } }));
    const alarm = { ...t.alarm, zeilen, kopf: `Los ${clean(t.projektNr) || t.code} · ${clean(t.titel)} · Budget-Rest ${pctTxt(t.kpi.restAnteil)} · ${t.kpi.status}` };
    return { ...t, kpi, alarm };
  });
  return { ...stand, lose };
}

/** Les Nachträge du modèle (ref lv:<Los du projet>), avec leur n° NT-<Los>-NNN (D10, même compte que le moteur). */
export function modellNachtraege(projekt, nachtraege = []) {
  const lose = ((projekt && projekt.lose) || []).filter(Boolean);
  const rang = new Map(lose.map((l, i) => [l.id, i])); const zaehler = new Map(); const out = [];
  for (const n of Array.isArray(nachtraege) ? nachtraege : []) {
    const m = /^lv:(.+)$/.exec(clean(n && n.ref)); if (!m || !rang.has(m[1]) || !modellStatus(n.status)) continue;
    const i = (zaehler.get(m[1]) || 0) + 1; zaehler.set(m[1], i);
    const los = lose[rang.get(m[1])];
    out.push({ n, los, ntNr: ntNummer(losCode(los, rang.get(m[1])), i), wort: modellStatus(n.status) });
  }
  return out;
}

