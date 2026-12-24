// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — AUDIT-CIRCUITS-1207 §C « Nachtrag terrain ».
//
//  L'Ablauf « nachtrag » confie trois pas au terrain : 1a « Mehrleistung melden (Menge,
//  Fotos) » à l'Einsatzleitung, 3a « LN + Nachweise beifügen » au LN-Management, 3b
//  « Mehrleistung bestätigen » à l'Einsatzleitung. Aucun écran ne les portait, et ni l'EL
//  ni le LN-Management n'écrivent le domaine `nachtrag` (master, chefin, projektmanager).
//
//  CE MODULE (logique pure, aucune écriture) :
//   · la clé read_from["projekte:nachtrag_terrain_1208"] = "an" (AUS = la base : aucun
//     geste, aucun bloc, et le serveur refuse les deux gestes) ;
//   · le droit ÉTROIT `nachtrag_nachweis` (master, chefin, einsatzleiter, lnb) : joindre
//     des Nachweise et confirmer la Mehrleistung sur un Nachtrag EXISTANT, déclarer une
//     Mehrleistung — jamais un montant, un statut, un einreichen ni une décision ;
//   · la forme d'une Mehrleistung (`state:mehrleistungen`) : SANS aucun champ d'argent.
//  Fiche : docs/schalter/projekte-nachtrag-terrain-1208.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { clean, zahlAusDe } from "../../lib/format.js";
import { gehoertZuProjekt } from "./logic.js";

export const NACHTRAG_TERRAIN_SCHALTER = "projekte:nachtrag_terrain_1208";
export const MEHRLEISTUNG_KEY = "state:mehrleistungen";
export const MEHRLEISTUNG_QK = ["projekte", "mehrleistungen"];   // sous la racine « projekte » : chaque invalidation du module la touche
export const NACHWEIS_BEREICH = "nachtrag_nachweis";
export const MEHRLEISTUNG_FOTOS_MAX = 6;
/** Les champs qu'un porteur du seul droit étroit peut toucher sur un Nachtrag (miroir de la garde serveur). */
export const NACHWEIS_FELDER = Object.freeze(["dateien", "einsaetze", "lnIds", "mehrleistungBestaetigt"]);
/** Ce qu'une Mehrleistung ne porte JAMAIS quand le terrain la déclare (miroir de la garde serveur). */
export const MEHRLEISTUNG_VERBOTEN = Object.freeze(["betrag", "preis", "summe", "positionen", "rechnungNr", "nachtragId", "nachtragNr"]);

export function nachtragTerrainAn() {
  try { return schalterAn(NACHTRAG_TERRAIN_SCHALTER) === true; } catch { return false; }
}

/** Le circuit complet (`nachtrag`) ou le droit étroit (`nachtrag_nachweis`). */
export function darfNachweisTerrain(drole, overrides = schreibRechteAktuell()) {
  const d = clean(drole);
  if (!d) return false;
  return darfSchreiben("nachtrag", d, overrides) || darfSchreiben(NACHWEIS_BEREICH, d, overrides);
}

const zahl = (v) => {
  if (v === "" || v == null) return NaN;
  return zahlAusDe(v) ?? NaN;   // P1 23.12 : « 1.250 » entrait comme 1,25
};

/** Le refus d'une déclaration, ou null. */
export function mehrleistungFehler(f = {}) {
  const m = zahl(f.menge);
  if (!Number.isFinite(m) || m <= 0) return "Menge angeben (größer als 0)";
  if (!clean(f.einheit)) return "Einheit angeben";
  if (!clean(f.beschreibung)) return "Beschreibung angeben";
  if (!clean(f.projektId) && !clean(f.baustelle)) return "Baustelle fehlt";
  if (f.tag && !/^\d{4}-\d{2}-\d{2}$/.test(String(f.tag))) return "Bitte Datum wählen (JJJJ-MM-TT)";
  if (Array.isArray(f.fotoIds) && f.fotoIds.length > MEHRLEISTUNG_FOTOS_MAX) return `Höchstens ${MEHRLEISTUNG_FOTOS_MAX} Fotos.`;
  return null;
}

/** P1 24.12 : le jour de la Schicht où l'on a ouvert « Mehrleistung », lu sur les boutons de jour de son Kasten (Mo … So, `data-datum`).
 *  Avant, le formulaire proposait toujours aujourd'hui : ouvert dans la Schicht du lundi, il datait la Mehrleistung du jeudi. Rien trouvé : "". */
export function tagDesKastens(el, d) {
  for (let n = el; n && typeof n.querySelectorAll === "function"; n = n.parentElement) {
    const l = n.querySelectorAll('[data-anker="kasten.tag"]');
    if (l.length) { const t = l[d] && l[d].getAttribute("data-datum"); return /^\d{4}-\d{2}-\d{2}$/.test(t || "") ? t : ""; }
  }
  return "";
}

/** L'entrée « Mehrleistung gemeldet » — aucun champ d'argent, aucun lien vers un Nachtrag. */
export function mehrleistungBauen(f, { id, von = null, jetzt = new Date() } = {}) {
  const fehler = mehrleistungFehler(f);
  if (fehler) throw new Error(fehler);
  const fotoIds = [...new Set((Array.isArray(f.fotoIds) ? f.fotoIds : []).map((x) => clean(x)).filter(Boolean))].slice(0, MEHRLEISTUNG_FOTOS_MAX);
  return {
    id, status: "gemeldet",
    projektId: clean(f.projektId) || null, losId: clean(f.losId) || null,
    pnr: clean(f.pnr), anr: clean(f.anr), baustelle: clean(f.baustelle),
    tag: clean(f.tag) || null,
    menge: zahl(f.menge), einheit: clean(f.einheit), beschreibung: clean(f.beschreibung),
    fotoIds,
    ...(clean(f.clientRequestId) ? { clientRequestId: clean(f.clientRequestId) } : {}),
    gemeldetVon: von || null, ts: jetzt.toISOString(),
  };
}

/** Les Mehrleistungen d'un projet : par projektId ; sans projektId, par la règle du projet (Projekt-Nr., A-Nr., Baustelle). */
export function mehrleistungenDesProjekts(liste, projekt) {
  if (!projekt) return [];
  return (Array.isArray(liste) ? liste : []).filter((m) => m && typeof m === "object"
    && (m.projektId ? m.projektId === projekt.id : gehoertZuProjekt(projekt, m)));
}

/** Les Mehrleistungen encore à reprendre en Nachtrag (l'écran du Projektmanager). */
export function offeneMehrleistungen(liste, projekt) {
  return mehrleistungenDesProjekts(liste, projekt).filter((m) => m.status === "gemeldet");
}

/** Les Mehrleistungen d'une cellule du plan (même Baustelle, même Projekt-Nr. ou A-Nr.). */
export function mehrleistungenDesEinsatzes(liste, einsatz, projektId = null) {
  const n = (x) => clean(x).toLowerCase();
  const e = einsatz || {};
  return (Array.isArray(liste) ? liste : []).filter((m) => m && typeof m === "object" && (
    (projektId && m.projektId === projektId)
    || (n(e.pnr) && n(m.pnr) === n(e.pnr))
    || (n(e.anr) && n(m.anr) === n(e.anr))
    || (n(e.baustelle) && n(e.baustelle) !== "—" && n(m.baustelle) === n(e.baustelle))));
}

/** Ce que le Nachtrag reprend d'une Mehrleistung : jamais un montant (betrag 0, le PM le pose ensuite). */
export function nachtragAusMehrleistung(m, projektId) {
  return {
    projektId, typ: "frei", ...(m.losId ? { ref: `lv:${m.losId}` } : {}),
    betreff: `Mehrleistung: ${m.beschreibung}`, menge: +m.menge || 0, einheit: m.einheit || "", betrag: 0,
    begruendung: `Gemeldet vom Einsatz${m.tag ? " am " + m.tag : ""}${m.baustelle ? " · " + m.baustelle : ""}${m.gemeldetVon ? " · " + m.gemeldetVon : ""}`,
    dateien: (m.fotoIds || []).map((id, i) => ({ dateiId: id, name: `Mehrleistung-Foto-${i + 1}.jpg`, typ: "image/jpeg" })),
    clientRequestId: "ml:" + m.id + (m.wiederOffen ? ":" + m.wiederOffen : ""),   // P3 (23.12) : rouverte après un storno → un Nachtrag NEUF, pas le storniert
  };
}

/** La cloche du pas 1a : au Projektmanager, qui en fait un Nachtrag (pas 2). */
export function mehrleistungGlocke(m) {
  return { an: "dispo:projektmanager", typ: "mehrleistung_gemeldet", prioritaet: "wichtig",
    id: "ml-gem:" + m.id, titel: "Mehrleistung gemeldet: " + (m.baustelle || m.pnr || m.anr || "Baustelle"),
    text: `${m.menge} ${m.einheit} · ${m.beschreibung}`, ziel: { view: "projekte" } };
}

/** La cloche du pas 3b. */
export function bestaetigtGlocke(n) {
  return { an: "dispo:projektmanager", typ: "mehrleistung_bestaetigt", prioritaet: "info",
    id: "ml-best:" + n.id, titel: `Mehrleistung bestätigt: Nachtrag ${n.nr || n.id}`,
    text: clean(n.betreff), ziel: { view: "projekte", ...(n.projektId ? { projektId: n.projektId } : {}) } };
}

const schluessel = (x) => (x && typeof x === "object" ? String(x.dateiId || x.name || "") : String(x == null ? "" : x).trim());

/** Ajouter des Nachweise : l'union, jamais un retrait (pas 3a). */
export function nachweisVereinen(alt = {}, neu = {}) {
  const eine = (a, b) => {
    const out = (Array.isArray(a) ? a : []).filter((x) => schluessel(x));
    const da = new Set(out.map(schluessel));
    for (const x of (Array.isArray(b) ? b : [])) { const k = schluessel(x); if (k && !da.has(k)) { out.push(typeof x === "object" ? x : k); da.add(k); } }
    return out;
  };
  return { dateien: eine(alt.dateien, neu.dateien), einsaetze: eine(alt.einsaetze, neu.einsaetze), lnIds: eine(alt.lnIds, neu.lnIds) };
}

/**
 * La règle du droit étroit, côté client (le serveur juge la même) : de `alt` à `neu`, seuls
 * NACHWEIS_FELDER bougent ; les listes ne font que grandir ; la confirmation ne se pose qu'une fois.
 * Rend le refus, ou null.
 */
export function nachweisAenderungFehler(alt, neu) {
  if (!alt || !neu) return "Nachtrag nicht gefunden";
  const ohne = (o) => { const k = { ...o }; for (const f of NACHWEIS_FELDER) delete k[f]; return JSON.stringify(Object.keys(k).sort().map((x) => [x, k[x]])); };
  if (ohne(alt) !== ohne(neu)) return "Nur Nachweise und die Bestätigung der Mehrleistung dürfen sich ändern";
  for (const f of ["dateien", "einsaetze", "lnIds"]) {
    const a = new Set((Array.isArray(alt[f]) ? alt[f] : []).map(schluessel));
    const b = new Set((Array.isArray(neu[f]) ? neu[f] : []).map(schluessel));
    for (const x of a) if (!b.has(x)) return "Ein Nachweis wird nur ergänzt, nie entfernt";
  }
  if (alt.mehrleistungBestaetigt && JSON.stringify(alt.mehrleistungBestaetigt) !== JSON.stringify(neu.mehrleistungBestaetigt)) return "Die Mehrleistung ist schon bestätigt";
  return null;
}
