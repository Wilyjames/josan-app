// ============================================================
//  LES LIVRES DE BORD — ce que les constructeurs partagent (12.09.2026).
//  Pur : aucune I/O. Les dates sont des jours ISO (`YYYY-MM-DD`) ; la date
//  MÉTIER prime sur la date de saisie (règle transversale 1 du concept).
//
//  Un constructeur reçoit un `welt` (ce que son lecteur a lu dans les magasins)
//  et des `optionen` ({ spanne, schwellen, fokus, sicht, jetzt, aktionName }) ;
//  il rend `{ buch, maskieren }`, le livre rempli avec les briques de
//  `../buch.js` (objekt, tabelle, absatz, untertitel, postenTabelle).
// ============================================================
import { clean, euro, fmtH } from "../../../lib/format.js";
import { isoDay, revDate } from "../../../lib/dates.js";
import { tagVon, tagLabel, imZeitraum, datumVon, namenMaskieren } from "../logic.js";
import { objekt, tabelle, absatz, untertitel, postenTabelle, neuesBuch } from "../buch.js";
import { auffaelligkeit, seitText, tageZwischen } from "../regeln.js";

export { tagVon, tagLabel, imZeitraum, datumVon, euro, fmtH, clean, namenMaskieren };
export { objekt, tabelle, absatz, untertitel, postenTabelle, neuesBuch };
export { auffaelligkeit, seitText, tageZwischen };

/** Le jour de référence des règles (« seit n Tagen »). */
export function stichtagVon(spanne, jetzt = new Date()) {
  // Le jour de la production : une règle de retard juge l'ÉTAT PRÉSENT d'un
  // fait passé (un LN qui manque encore aujourd'hui manque, même si la période
  // documentée est close) ; une Schicht future n'est jamais « en retard ».
  return isoDay(jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date());
}

/** Un jour ISO décalé de n jours. */
export function tagPlus(iso, n) {
  const d = revDate(tagVon(iso));
  if (!d) return "";
  return isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

/** `HH:MM` d'un horodatage, ou "". */
export function zeitVon(ts) {
  const d = revDate(ts);
  return d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : "";
}

/** `YYYY-MM` d'un jour. */
export const monatVon = (iso) => tagVon(iso).slice(0, 7);

/** Le Fokus (concept §5) : UN objet. Vide = tout. Substring, sans casse. */
export function fokusPasst(fokus, ...namen) {
  const f = clean(fokus).toLowerCase();
  if (!f) return true;
  return namen.some((n) => clean(n).toLowerCase().includes(f));
}

// n°482 : une seule écriture de l'arrondi dans la maison (`lib/format.js`).
import { rund2 } from "../../../lib/format.js";
export { rund2 };
export const summe = (liste, f) => rund2((liste || []).reduce((s, x) => s + (Number(f(x)) || 0), 0));
export const jaNein = (v) => (v ? "ja" : "nein");
export const vonN = (a, b) => `${a} von ${b}`;
export const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? "" : String(Number(v)));

/** Une pièce de l'annexe « Anlagen » (buch.anlagen). */
export const anlage = ({ name, art, datum, wer = "", dateiId = null, objekt: obj = "" } = {}) =>
  ({ name: clean(name) || (dateiId ? String(dateiId) : "Datei"), art: clean(art), datum: tagVon(datum) || "",
    wer: clean(wer), dateiId: dateiId || null, objekt: clean(obj) });

/** Dédoublonne les pièces par fichier. */
export function anlagenSammeln(liste) {
  const gesehen = new Set();
  const out = [];
  for (const a of liste || []) {
    if (!a) continue;
    const k = a.dateiId || a.name;
    if (!k || gesehen.has(k)) continue;
    gesehen.add(k);
    out.push(a);
  }
  return out;
}

/** Les actes du journal qui RÉÉCRIVENT le passé (concept §2 : Storno,
 *  Widerruf, Wiederherstellung, Korrektur, Wiedereröffnung) — la section
 *  « Korrekturen und Rücknahmen », le seul endroit où « ce qui a changé » est
 *  légitime. Rend des lignes pour `KORR_SPALTEN` (buch.js). */
const KORREKTUR = /storn|widerruf|wiederherstell|korrektur|korrigiert|wiedereroeffn|wiedereröffn|zurueckgenommen|zurückgenommen|zurueck_|_zurueck|geloescht|gelöscht|entfernt|wieder_geoeffnet|geoeffnet|wieder_offen|reset/i;

export function korrekturenAus(verlauf = [], spanne = null, { nurDomaenen = null, aktionName = (c) => c, maskieren = [] } = {}) {
  const m = (v) => (maskieren && maskieren.length ? namenMaskieren(v, maskieren) : v);
  const flach = (v) => (v == null || v === "" ? "" : typeof v === "object"
    ? Object.entries(v).filter(([, x]) => x != null && x !== "").map(([k, x]) => `${k}: ${typeof x === "object" ? JSON.stringify(x) : x}`).join(" · ")
    : String(v));
  const out = [];
  for (const e of verlauf || []) {
    if (!e || !KORREKTUR.test(String(e.aktion || ""))) continue;
    if (nurDomaenen && !nurDomaenen.includes(e.domaene)) continue;
    if (spanne && !imZeitraum(e.ts, spanne)) continue;
    const was = [];
    if (e.vorher != null || e.nachher != null) was.push(`${flach(e.vorher) || "—"} → ${flach(e.nachher) || "—"}`);
    if (e.ref) was.push(`Bezug: ${flach(e.ref)}`);
    out.push({ datum: tagVon(e.ts), ts: e.ts, wer: clean(e.akteur), aktion: clean(aktionName(e.aktion)) || clean(e.aktion),
      was: m(was.join(" · ")), grund: m(flach(e.grund)) });
  }
  return out.sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
}

/** Les mois d'une période, dans l'ordre (`YYYY-MM`). */
export function monateDer(spanne) {
  const out = [];
  if (!spanne) return out;
  let m = spanne.von.slice(0, 7);
  const ende = spanne.bis.slice(0, 7);
  let schutz = 0;
  while (m <= ende && schutz++ < 400) {
    out.push(m);
    const j = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
    m = mo === 12 ? `${j + 1}-01` : `${j}-${String(mo + 1).padStart(2, "0")}`;
  }
  return out;
}

const MONATE_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** `September 2026` — le PDF est allemand, quelle que soit la langue de l'écran. */
export const monatLabelDe = (m) => {
  const x = /^(\d{4})-(\d{2})$/.exec(String(m || ""));
  return x ? `${MONATE_DE[Number(x[2]) - 1] || x[2]} ${x[1]}` : String(m || "");
};

const WOCHENTAGE_DE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
/** `Montag, 05.10.2026` */
export const tagMitWochentag = (iso) => {
  const d = revDate(tagVon(iso));
  return d ? `${WOCHENTAGE_DE[d.getDay()]}, ${tagLabel(tagVon(iso))}` : tagLabel(iso);
};

/** Le nom d'une personne tel que les dépôts l'écrivent (plusieurs champs). */
export const personName = (o) => clean((o && (o.maName || o.name || o.mitarbeiterName || o.mitarbeiter || o.wer)) || "");

/** Une ligne « Monat » d'un livre annuel — le Jahresbericht est condensé
 *  par mois (décision 8) : on regroupe des lignes datées par `YYYY-MM`. */
export function nachMonat(zeilen, datumVonZeile) {
  const je = new Map();
  for (const z of zeilen || []) {
    const m = monatVon(datumVonZeile(z));
    if (!m) continue;
    if (!je.has(m)) je.set(m, []);
    je.get(m).push(z);
  }
  return [...je.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

/** Le grand niveau d'un livre : `tag` et `woche` détaillent chaque fait,
 *  `monat` une ligne par objet et par jour, `jahr` une ligne par mois. */
export const stufeVon = (spanne) => (spanne && spanne.art) || "tag";
export const istDetail = (spanne) => ["tag", "woche"].includes(stufeVon(spanne));
