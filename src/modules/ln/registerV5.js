// ============================================================
//  HOTFIX 13.11.2026 (propriétaire) · LE RECHNUNGSAUSGANG « TRACKER v5 ».
//
//  Demande du propriétaire, en trois points :
//   (1) la Zuordnung part du tableau Excel « Rechnungsausgang » de la maison :
//       on tape le NUMÉRO, l'app tire toute la ligne ; l'app s'adapte à CE
//       tableau (onglets de mois + « 2025 », en-tête trouvé par « Nummer » en
//       colonne A, colonnes par NOM) ;
//   (2) on recharge de temps en temps une version plus récente : RIEN de
//       l'ancien tableau ne se perd — fusion par numéro, jamais d'effacement,
//       l'ancienne valeur d'une ligne changée reste dans son historique ;
//   (3) plusieurs factures par Schicht et par Baustelle (erloesSchicht.js).
//
//  Tout est derrière l'interrupteur client `read_from["rechnung.register_v5"]
//  = "an"` (docs/schalter/rechnung-register-v5.md). AUS : `registerZeilen`
//  rend `parseRegister(wb)` tel quel et `registerNachImport` rend
//  `{ stand, rows }` comme avant — l'écran « Daten » remplace comme aujourd'hui.
//
//  L'ARGENT n'est pas relu ici : chaque onglet de données passe par
//  `parseRegister` (lib/excel.js), seul lecteur d'argent du Rechnungsausgang
//  (SIM5 · A18). Ce module ne fait que choisir les onglets, ajouter les
//  colonnes descriptives du v5 (Leistungszeitraum en texte, Bestellnummer,
//  Info…) et lire les onglets de Storno.
//
//  Fonctions pures (sauf la lecture de l'interrupteur), sans React.
// ============================================================
import * as XLSX from "xlsx";
import { clean } from "../../lib/format.js";
import { isRegStorno } from "../../lib/geld.js";
import { schalterAn } from "../../data/backendFlag.js";

export const REGISTER_V5_SCHALTER = "rechnung.register_v5";
/** L'interrupteur, lu sans jamais jeter (hors session : AUS). */
export function registerV5An() {
  try { return schalterAn(REGISTER_V5_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  Les onglets.
// ------------------------------------------------------------
const blattName = (s) => clean(String(s || "")).toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const MONATE = new Set(["januar", "februar", "maerz", "april", "mai", "juni", "juli",
  "august", "september", "oktober", "november", "dezember"]);
/** Un onglet de données : un mois, ou une année d'archive (« 2025 »). */
export const istDatenBlatt = (sn) => MONATE.has(blattName(sn)) || /^\d{4}$/.test(blattName(sn));
const istStornoBlatt = (sn) => blattName(sn) === "stornobearbeitung";
const istErsatzBlatt = (sn) => blattName(sn) === "ersatz-zuordnung" || blattName(sn) === "ersatzzuordnung";

/** Le classeur est-il un « Tracker v5 » ? Au moins un onglet de mois, et un
 *  en-tête « Nummer » en colonne A dans l'un d'eux. */
export function istRegisterV5(wb) {
  const namen = (wb && wb.SheetNames) || [];
  return namen.some((sn) => MONATE.has(blattName(sn)) && kopfZeile(wb.Sheets[sn]) >= 0);
}

// ------------------------------------------------------------
//  L'en-tête : la cellule « Nummer » en colonne A (ligne 7 dans les mois
//  2026, ligne 3 dans « 2025 » ; jamais à une place fixe).
// ------------------------------------------------------------
const KOPF_SUCHE = 40;
const zelle = (ws, r, c) => { const x = ws && ws[XLSX.utils.encode_cell({ r, c })]; return x ? (x.v ?? null) : null; };
const kopfText = (v) => clean(String(v ?? "")).toLowerCase();

export function kopfZeile(ws) {
  if (!ws || !ws["!ref"]) return -1;
  const R = XLSX.utils.decode_range(ws["!ref"]);
  for (let r = R.s.r; r <= Math.min(R.e.r, KOPF_SUCHE); r++) if (kopfText(zelle(ws, r, 0)) === "nummer") return r;
  return -1;
}

function kopfKarte(ws, hr) {
  const R = XLSX.utils.decode_range(ws["!ref"]);
  const m = {};
  for (let c = 0; c <= Math.min(R.e.c, 60); c++) {
    const t = kopfText(zelle(ws, hr, c));
    if (t && m[t] == null) m[t] = c;
  }
  return m;
}

const textWert = (v) => {
  if (v == null) return "";
  if (v instanceof Date) {
    if (isNaN(v)) return "";
    const p = (n) => String(n).padStart(2, "0");
    return `${p(v.getDate())}.${p(v.getMonth() + 1)}.${v.getFullYear()}`;
  }
  return clean(String(v));
};
const zahlWert = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Les colonnes descriptives du v5 qu'aucun autre lecteur ne prend. */
const ZUSATZ_TEXT = [["leistungszeitraum", "zeitraumText"], ["monat", "monat"], ["bestellnummer", "bestellnr"],
  ["einheit", "einheit"], ["alarm", "alarm"]];
const ZUSATZ_ZAHL = [["kürzung", "kuerzung"], ["skonto", "skonto"], ["skonto %", "skontoProzent"], ["tage", "tage"]];
const INFO = ["info 1", "info 2", "info 3", "info 4", "info 5"];

/** blatt\u0000nr → colonnes descriptives (première occurrence dans l'onglet,
 *  comme la dédoublonnage de `parseRegister`). */
function zusatzJeZeile(wb, blaetter) {
  const out = new Map();
  blaetter.forEach((sn) => {
    const ws = wb.Sheets[sn]; const hr = kopfZeile(ws);
    if (hr < 0) return;
    const k = kopfKarte(ws, hr);
    const R = XLSX.utils.decode_range(ws["!ref"]);
    for (let r = hr + 1; r <= R.e.r; r++) {
      const nr = textWert(zelle(ws, r, k["nummer"]));
      const key = sn + "\u0000" + nr;
      if (!nr || out.has(key)) continue;
      const z = {};
      // Toujours présents (vides au besoin) : une valeur qui arrive plus tard
      // se voit alors comme un changement à la fusion suivante.
      ZUSATZ_TEXT.forEach(([spalte, feld]) => { z[feld] = k[spalte] != null ? textWert(zelle(ws, r, k[spalte])) : ""; });
      ZUSATZ_ZAHL.forEach(([spalte, feld]) => { z[feld] = k[spalte] != null ? zahlWert(zelle(ws, r, k[spalte])) : null; });
      z.info = INFO.map((s) => (k[s] != null ? textWert(zelle(ws, r, k[s])) : "")).filter(Boolean);
      z.zeile = r + 1;
      out.set(key, z);
    }
  });
  return out;
}

/** Les Stornos des onglets de tableau de bord : la colonne « Nummer » (ou
 *  « Storno-Nr. », « stornierte Rechnung ») de Stornobearbeitung, et la paire
 *  storniert → Ersatz d'Ersatz-Zuordnung. Rend Map nr → { ersatzNr, ersatzNrs }.
 *  En-têtes du vrai classeur (propriétaire, 13.11 22:20Z, M4 …ksrk) : Stornobearbeitung
 *  l.10 « Nr. | Datum | … | Ersatz 1 | Datum | Brutto (€) | Status | Ersatz 2 … » ;
 *  Ersatz-Zuordnung l.9 « Nr. | Storno-Nr. | … | Ersatz-Nr. 1 … Ersatz-Nr. 4 | … ».
 *  Datum / Brutto / Status reviennent 4 fois : on ne lit que la colonne du numéro
 *  et les colonnes « Ersatz[-Nr.] n » (par position, jamais par nom répété). Une
 *  colonne « Storno-Nr. » passe AVANT « Nr. » (là, « Nr. » est le n° de ligne). */
function stornoAusBlaettern(wb) {
  const out = new Map();
  ((wb && wb.SheetNames) || []).forEach((sn) => {
    const storno = istStornoBlatt(sn), ersatz = istErsatzBlatt(sn);
    if (!storno && !ersatz) return;
    const ws = wb.Sheets[sn]; if (!ws || !ws["!ref"]) return;
    const R = XLSX.utils.decode_range(ws["!ref"]);
    for (let hr = R.s.r; hr <= Math.min(R.e.r, KOPF_SUCHE); hr++) {
      const namen = [];
      for (let c = 0; c <= Math.min(R.e.c, 40); c++) namen.push(kopfText(zelle(ws, hr, c)));
      const cStorno = namen.findIndex((t) => /^storno[- ]?(nr\.?|nummer)$|^stornierte rechnung/.test(t));
      const cNr = cStorno >= 0 ? cStorno : namen.findIndex((t) => /^(nr\.?|nummer)$|^storniert(e)?( nr\.?| nummer)?$|^rechnung(snummer|s-nr\.?)?$/.test(t));
      if (cNr < 0) continue;
      // « Ersatz 1 », « Ersatz-Nr. 2 », « Ersatz-Nr. », « neue Rechnung » — jamais « Ersatz Brutto (€) », « Anzahl Ersatz », « Idx Ersatz 1 ».
      const cErs = namen.map((t, i) => (i !== cNr && /^(ersatz([- ]?(nr\.?|nummer))?\s*\d*|neue rechnung(snummer|s-nr\.?)?)$/.test(t) ? i : -1)).filter((i) => i >= 0);
      if (ersatz && !cErs.length) continue;
      for (let r = hr + 1; r <= R.e.r; r++) {
        const nr = textWert(zelle(ws, r, cNr));
        if (!nr || /^summe$/i.test(nr)) continue;
        const e = out.get(nr) || {};
        const ens = cErs.map((c) => textWert(zelle(ws, r, c))).filter(Boolean);
        if (ens.length) { e.ersatzNrs = [...new Set([...(e.ersatzNrs || []), ...ens])]; e.ersatzNr = e.ersatzNrs[0]; }
        out.set(nr, e);
      }
      return;
    }
  });
  return out;
}

/** Le lecteur v5 : `parseRegister` sur les onglets de données seulement
 *  (mois + archive ; Übersicht, Fälligkeit, Hilfsdaten… ignorés), plus les
 *  colonnes descriptives et les Stornos des onglets de Storno. */
export function parseRegisterV5(wb, parseRegister) {
  const blaetter = ((wb && wb.SheetNames) || []).filter((sn) => istDatenBlatt(sn) && kopfZeile(wb.Sheets[sn]) >= 0);
  const rows = parseRegister({ SheetNames: blaetter, Sheets: wb.Sheets });
  const zusatz = zusatzJeZeile(wb, blaetter);
  const storno = stornoAusBlaettern(wb);
  return rows.map((r) => {
    const z = zusatz.get(r.blatt + "\u0000" + r.nr) || {};
    const s = storno.get(r.nr);
    const out = { ...r, ...z, quelle: "v5" };
    if (s) {
      if (!isRegStorno(out.status)) out.status = "storniert";
      out.stornoQuelle = "Stornobearbeitung";
      if (s.ersatzNr) { out.ersatzNr = s.ersatzNr; if (s.ersatzNrs && s.ersatzNrs.length > 1) out.ersatzNrs = s.ersatzNrs; }
    }
    return out;
  });
}

/** Le point d'entrée de l'import (« Register hochladen ») : v5 si
 *  l'interrupteur est EIN et que le classeur est un v5 ; sinon
 *  `parseRegister(wb)`, exactement comme avant. */
export function registerZeilen(wb, parseRegister, an = registerV5An()) {
  return an && istRegisterV5(wb) ? parseRegisterV5(wb, parseRegister) : parseRegister(wb);
}

/** Les onglets de données qui ont un en-tête « Nummer » mais AUCUNE ligne
 *  numérotée. grund « formeln » : des cellules sous l'en-tête portent une
 *  formule sans valeur enregistrée (fichier écrit par un outil qui ne calcule
 *  pas ; le lecteur ne voit que des cases vides — onglet « 2025 », 14.11) ;
 *  « leer » sinon. Rend [] sous AUS ou hors v5. */
export function ungeleseneBlaetter(wb, an = registerV5An()) {
  if (!an || !istRegisterV5(wb)) return [];
  const out = [];
  wb.SheetNames.filter(istDatenBlatt).forEach((sn) => {
    const ws = wb.Sheets[sn]; const hr = kopfZeile(ws);
    if (hr < 0) return;
    const R = XLSX.utils.decode_range(ws["!ref"]);
    let nummern = 0, formeln = 0;
    for (let r = hr + 1; r <= R.e.r; r++) if (textWert(zelle(ws, r, 0))) nummern++;
    if (nummern) return;
    Object.keys(ws).forEach((a) => {
      if (a[0] === "!") return;
      const c = ws[a];
      if (c && c.f != null && (c.v == null || c.v === "") && XLSX.utils.decode_cell(a).r > hr) formeln++;
    });
    out.push({ blatt: sn, grund: formeln ? "formeln" : "leer", formeln });
  });
  return out;
}

/** Le toast d'avertissement pour ces onglets ("" s'il n'y en a pas). */
export function blattMeldung(wb, an = registerV5An()) {
  const l = ungeleseneBlaetter(wb, an);
  if (!l.length) return "";
  const f = l.filter((b) => b.grund === "formeln").map((b) => `„${b.blatt}“`);
  const e = l.filter((b) => b.grund === "leer").map((b) => `„${b.blatt}“`);
  const z = [];
  if (f.length) z.push(`Blatt ${f.join(", ")}: Formeln ohne gespeicherte Werte – nicht gelesen. Datei in Excel öffnen, speichern und erneut hochladen.`);
  if (e.length) z.push(`Blatt ${e.join(", ")}: Kopfzeile gefunden, aber keine Rechnungszeile – nicht gelesen.`);
  return z.join(" ");
}

// ------------------------------------------------------------
//  (2) LA FUSION. Clef : le numéro nettoyé (`clean(nr)`, la clef de tous
//  les lecteurs du registre). Neuve → ajoutée ; connue et changée → mise à
//  jour, l'ancienne valeur dans `historie` ; absente du nouveau fichier →
//  GARDÉE, marquée `nichtMehrImRegister`. Les Zuordnungen vivent ailleurs
//  (Kasten, `state:erloeszuordnung`) : la fusion ne les touche pas.
// ------------------------------------------------------------
const META = new Set(["historie", "erstGesehen", "zuletztGesehen", "nichtMehrImRegister", "geldNichtGelesen", "zeitraumNichtGelesen", "zeile"]);
const gleich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const HISTORIE_MAX = 50;

function nachNr(rows) {
  const m = new Map();
  (Array.isArray(rows) ? rows : []).forEach((r) => {
    const nr = r && r.nr != null ? clean(String(r.nr)) : "";
    if (nr) m.set(nr, r);
  });
  return m;
}

/** Les champs qui ont changé, avec l'ANCIENNE valeur. Un champ que l'ancienne
 *  ligne n'avait pas du tout (premier chargement v5 sur un registre de
 *  l'ancien format : Bestellnummer, Info…) n'est pas un changement. */
export function feldAenderungen(alt, neu) {
  const out = {};
  new Set([...Object.keys(alt || {}), ...Object.keys(neu || {})]).forEach((k) => {
    if (META.has(k) || !alt || alt[k] === undefined) return;
    if (!gleich(alt[k], neu && neu[k])) out[k] = alt[k] ?? null;
  });
  return out;
}

/** @returns { rows, bilanz: { neu, aktualisiert, unveraendert, behalten,
 *            neuNr, aktualisiertNr, behaltenNr, neuStorniert } } */
export function registerZusammenfuehren(altRows, neuRows, stand = new Date().toISOString()) {
  const alt = nachNr(altRows);
  const neu = nachNr(neuRows);
  const rows = [];
  const b = { neu: 0, aktualisiert: 0, unveraendert: 0, behalten: 0, neuNr: [], aktualisiertNr: [], behaltenNr: [], neuStorniert: [] };
  neu.forEach((n, nr) => {
    const a = alt.get(nr);
    if (!a) {
      b.neu++; b.neuNr.push(nr);
      rows.push({ ...n, erstGesehen: stand, zuletztGesehen: stand });
      return;
    }
    const diff = feldAenderungen(a, n);
    const basis = { ...n, erstGesehen: a.erstGesehen || null, zuletztGesehen: stand };
    if (Array.isArray(a.historie) && a.historie.length) basis.historie = a.historie;
    if (!Object.keys(diff).length) {
      b.unveraendert++;
      rows.push(basis);
      return;
    }
    b.aktualisiert++; b.aktualisiertNr.push(nr);
    if (!isRegStorno(a.status) && isRegStorno(n.status)) b.neuStorniert.push(nr);
    const eintrag = { bis: stand, von: a.zuletztGesehen || a.erstGesehen || null, alt: diff };
    basis.historie = [...(basis.historie || []), eintrag].slice(-HISTORIE_MAX);
    rows.push(basis);
  });
  alt.forEach((a, nr) => {
    if (neu.has(nr)) return;
    b.behalten++; b.behaltenNr.push(nr);
    rows.push({ ...a, nichtMehrImRegister: a.nichtMehrImRegister || stand });
  });
  const num = (x, y) => x.localeCompare(y, "de", { numeric: true });
  ["neuNr", "aktualisiertNr", "behaltenNr", "neuStorniert"].forEach((k) => b[k].sort(num));
  return { rows, bilanz: b };
}

/** Ce que l'import écrit dans `state:rechnreg`. AUS : `{ stand, rows }` —
 *  le remplacement d'aujourd'hui, à l'identique. EIN : la fusion. */
export function registerNachImport(rechnreg, rows, an = registerV5An(), stand = new Date().toISOString()) {
  if (!an) return { stand, rows };
  const f = registerZusammenfuehren((rechnreg && rechnreg.rows) || [], rows, stand);
  return { stand, rows: f.rows, bilanz: f.bilanz };
}

const LISTE_MAX = 8;
const liste = (xs) => (xs.length > LISTE_MAX ? `${xs.slice(0, LISTE_MAX).join(", ")} … (+${xs.length - LISTE_MAX})` : xs.join(", "));

/** Les lignes du bilan, en mots (la question avant l'écriture et le toast). */
export function bilanzZeilen(b) {
  if (!b) return [];
  const z = [
    `${b.neu} neu`,
    `${b.aktualisiert} aktualisiert${b.aktualisiertNr.length ? ": " + liste(b.aktualisiertNr) : ""}`,
    `${b.unveraendert} unverändert`,
    `${b.behalten} nicht mehr im Register (behalten)${b.behaltenNr.length ? ": " + liste(b.behaltenNr) : ""}`,
  ];
  if (b.neuStorniert.length) z.push(`${b.neuStorniert.length} neu storniert: ${liste(b.neuStorniert)}`);
  return z;
}

/** Le toast après l'import. AUS : le texte d'aujourd'hui, mot pour mot. */
export function registerImportMeldung(neu, altAnzahl, euro) {
  const rows = (neu && neu.rows) || [];
  const eing = euro(rows.filter((r) => !isRegStorno(r.status)).reduce((s, r) => s + (Number(r.eingNetto) || 0), 0));
  if (!neu || !neu.bilanz) return `Register geladen: ${rows.length} Rechnungen (vorher ${altAnzahl}) · Eingegangen netto gesamt ${euro(rows.reduce((s, r) => s + r.eingNetto, 0))}`;
  return `Register aktualisiert: ${bilanzZeilen(neu.bilanz).slice(0, 4).join(" · ")} — ${rows.length} Rechnungen · Eingegangen netto gesamt ${eing}`;
}

// ------------------------------------------------------------
//  (1) LA FICHE D'UN NUMÉRO : tout ce que la ligne du tableau dit.
// ------------------------------------------------------------
const datumText = (iso) => {
  if (!iso) return "";
  const d = new Date(iso); if (isNaN(d)) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
};

/** La ligne du registre pour un numéro tapé (nettoyé), ou null. */
export function rechnungZuNr(rechnreg, nr) {
  const n = clean(String(nr ?? ""));
  if (!n) return null;
  let hit = null;
  ((rechnreg && rechnreg.rows) || []).forEach((r) => { if (r && clean(String(r.nr ?? "")) === n) hit = r; });
  return hit;
}

/** [[Bezeichnung, Wert]] dans l'ordre du propriétaire : Datum, Objekt,
 *  Leistungszeitraum, Netto, Brutto, Eingegangen, Offen, Kunde, Baustelle,
 *  Bestellnummer, Fälligkeit, Status. `euro` est passé (lib/format.js). */
export function rechnungFelder(row, euro) {
  if (!row) return [];
  const zr = row.zeitraumText || [datumText(row.von), datumText(row.bis)].filter(Boolean).join(" – ");
  const status = isRegStorno(row.status) ? "storniert" + (row.ersatzNr ? ` (Ersatz ${row.ersatzNr})` : "")
    : (clean(row.status) || ((Number(row.offen) || 0) > 0.005 ? "offen" : ""));
  return [
    ["Datum", datumText(row.datum)], ["Objekt", clean(row.anr)], ["Leistungszeitraum", zr],
    ["Netto", euro(Number(row.netto) || 0)], ["Brutto", euro(Number(row.brutto) || 0)],
    ["Eingegangen", euro(Number(row.eingB) || 0)], ["Offen", euro(Number(row.offen) || 0)],
    ["Kunde", clean(row.kunde)], ["Baustelle", clean(row.baustelle)], ["Bestellnummer", clean(row.bestellnr)],
    ["Fälligkeit", datumText(row.faellig)], ["Status", status + (row.nichtMehrImRegister ? " · nicht mehr im Register" : "")],
  ];
}

/** Les A-Nummern d'une cellule « Objekt » (« A791627, A791628 »). */
const anrTeile = (s) => String(s || "").split(/[,;/\s]+/).map((x) => clean(x).toUpperCase()).filter(Boolean);

/** Les numéros proposés pour une Schicht : ceux dont l'Objekt porte l'A-Nr.
 *  de la Schicht ; Storno exclus, déjà posés exclus. */
export function vorschlaegeFuerSchicht(rechnreg, anr, schonGesetzt = []) {
  const ziel = new Set(anrTeile(anr));
  if (!ziel.size) return [];
  const weg = new Set((schonGesetzt || []).map((x) => clean(String(x))));
  return ((rechnreg && rechnreg.rows) || [])
    .filter((r) => r && clean(String(r.nr ?? "")) && !isRegStorno(r.status) && !weg.has(clean(String(r.nr))))
    .filter((r) => anrTeile(r.anr).some((a) => ziel.has(a)))
    .sort((a, b) => String(b.nr).localeCompare(String(a.nr), "de", { numeric: true }));
}
