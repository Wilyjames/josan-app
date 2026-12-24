// ============================================================
//  S5-LAGE · 23.12.2026 — LA LAGE, LA BANDE ET LE BOUTON J SUR LA LISTE COMMUNE.
//  (V5 §2.2 et §2.3 ; ordre du Chef du 23.12. : même chose, même ordre, même chiffre partout ;
//   une chose réglée à un endroit disparaît partout.)
//
//  LA LISTE N'EST PAS CALCULÉE ICI : c'est `wasLiegtBei` (zwillingNeu/kern/liste.js, Z0). Ce fichier la range
//  pour trois vues : les horizons et les sept dimensions de la Lage, les phrases de la bande sur un écran, le
//  nombre du bouton J. PUR : ni lecture, ni écriture, ni horloge.
//
//  Clé josan:zwilling_eins_1223 ; éteinte, rien d'ici n'est appelé.
// ============================================================
import { wasLiegtBei } from "../zwillingNeu/kern/liste.js"; import { zahlenVon } from "../zwillingNeu/kern/bestand.js";
import { teileAusApp } from "../zwillingNeu/kern/teile.js";
import { zustandStand } from "../zwillingZustand/zustand.js";
import { wocheMitTag } from "../../lib/smart/startTag.js";
import { DIMENSION, DIMENSIONEN, dimensionVonRegel } from "../../lib/smart/dimensionen.js";
import { BEIFAHRER_GRUND, BEIFAHRER_MAX, fremderSatz, gleicheZusammen } from "../../lib/smart/beifahrer.js";
import { erfahrungSaetze } from "../../lib/smart/erfahrungSaetze.js";
import { HORIZONT, horizontVon } from "../../lib/smart/lage.js";
import { leerSatz, nichtAllesGeladen } from "../../lib/planUngelesen.js";
import { absageText } from "./absageHeute.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";

export const lageNeuAn = () => zwillingEinsAn();
const L = (x) => (Array.isArray(x) ? x : []);
const s = (x) => String(x ?? "").trim();

/**
 *  LA LISTE D'UN PROFIL, telle que l'app la tient déjà (kern/teile.js, aucune lecture de plus).
 *  `speicher` : le stockage du compte (« Später » y est rangé par compte, pas sous la clé nue de l'appareil).
 *  `dazu` : les Teile du direct que l'écran a lus ({ DRAN, FAELLE }) ; absents, la liste les dit « nicht gelesen ».
 */
export function lageListe({ drole, jetzt = Date.now(), speicher, dazu = {}, stand = zustandStand() }) {
  const l = wasLiegtBei({ profil: drole, teile: teileAusApp(drole, { jetzt, dazu, stand, speicher }), jetzt });
  return { ...l, gelesen: l.zahlen.offen !== null };
}

/** Un Leistungsnachweis s'ouvre dans l'onglet de sa règle (« Fehlend » pour « LN fehlt »), sur la semaine de la chose quand l'app la tient ; null = la porte ordinaire. */
export function lnZielVon(ziel, e, weeks) {
  if (!ziel || ziel.view !== "ln" || !ziel.unteransicht) return null;
  const w = e && e.tag ? wocheMitTag(weeks, e.tag) : null;
  return { view: "ln", unteransicht: ziel.unteransicht, ...(w ? { weekTag: w.tag } : {}) };
}

/** La dimension d'une chose : ce que la règle dit ; un cas que seul le Planspiel calcule est du Zwilling. */
export function dimensionVon(e) {
  if (e.art === "ablauf") return DIMENSION.KETTE;
  const d = dimensionVonRegel(e.regel);
  return e.art === "fall" && d.id === DIMENSION.KOMPASS ? DIMENSION.ZWILLING : d.id;
}

/** Heute, diese Woche, dieser Monat : chaque chose une fois, dans l'ordre de la liste ; sans date, à part. */
export function horizonteVon(liste, jetzt) {
  const aus = { [HORIZONT.HEUTE]: [], [HORIZONT.WOCHE]: [], [HORIZONT.MONAT]: [], [HORIZONT.SPAETER]: [], [HORIZONT.OHNE]: [] };
  for (const e of [...L(liste.eintraege), ...L(liste.danach)]) aus[horizontVon({ tag: e.tag }, new Date(jetzt).toISOString())].push(e);
  return aus;
}

/**
 *  LES SEPT DIMENSIONS, chacune avec son compte : tiré de la même liste, jamais d'un second calcul.
 *  `zahl` null = nicht gelesen. Le Kompass porte le compte de toute la liste.
 */
export function dimensionenVon(liste, { auftraege, lektionen } = {}) {
  const alle = [...L(liste.eintraege), ...L(liste.danach)], ohne = (w) => L(liste.nichtGelesen).some((x) => s(x) === w);
  const je = (id) => alle.filter((e) => dimensionVon(e) === id);
  const zahl = {
    [DIMENSION.KOMPASS]: [liste.gelesen ? alle.length : null, alle],
    [DIMENSION.VORSCHAU]: [liste.gelesen ? je(DIMENSION.VORSCHAU).length : null, je(DIMENSION.VORSCHAU)],
    [DIMENSION.RADAR]: [liste.gelesen ? je(DIMENSION.RADAR).length : null, je(DIMENSION.RADAR)],
    [DIMENSION.KETTE]: [ohne("Laufende Abläufe") && !je(DIMENSION.KETTE).length ? null : je(DIMENSION.KETTE).length, je(DIMENSION.KETTE)],
    [DIMENSION.ZWILLING]: [ohne("Berechnete Fälle der Woche") ? null : alle.filter((e) => e.art === "fall").length, alle.filter((e) => e.art === "fall")],
    [DIMENSION.ASSISTENT]: [Array.isArray(auftraege) ? auftraege.filter((a) => a && s(a.stand) === "offen").length : null, []],
    [DIMENSION.ERFAHRUNG]: [Array.isArray(lektionen) ? lektionen.filter((x) => x && x.stand === "treffen").length : null, []],
  };
  return DIMENSIONEN.map((d) => ({ id: d.id, wort: d.wort, satz: d.satz, zahl: zahl[d.id][0], eintraege: zahl[d.id][1] }));
}

const SCHWERE = (e) => (e.schwere === "rot" || e.dringend ? "rot" : e.schwere || "info");

/** Une chose de la liste, dans la forme que la bande sait montrer (JosanBand.jsx). */
export function satzAus(e, { anderswo = false } = {}) {
  return {
    id: e.id, regel: s(e.regel), dimension: dimensionVon(e), dimensionBekannt: true, ic: "", schwere: SCHWERE(e),
    text: e.was, ursache: [e.warum, e.folge].filter(Boolean).join(" ") || null, namen: [e.wo, e.wann].filter(Boolean), wochentag: null,
    anzahl: e.anzahl > 1 ? e.anzahl : null, aktion: { view: e.ziel.view, anker: e.ziel.anker || null, pfad: e.ziel.pfad || null },
    verantwortlichLabel: null, frist: null, abschluss: null, bis: e.bis, geste: e.geste, warumDu: e.warumDu, anderswo, eintrag: e,
  };
}

/**
 *  LA BANDE D'UN ÉCRAN. D'abord ce qui se règle ICI, dans l'ordre de la liste ; `zusatz` (les phrases du plan et de
 *  l'Erfahrung que seul cet écran connaît) ensuite, s'il reste une place ; elles ne sont pas dans la liste, donc dans aucun nombre. Rien ici : la chose la plus urgente d'ailleurs, avec son bouton,
 *  au lieu de « in deiner Lage wartet etwas ». Rien nulle part : elle se tait. La Lage porte déjà la liste.
 */
export function bandVon(liste, view, { zusatz = [], stumm = false } = {}) {
  const leer = { gelesen: true, grund: null, saetze: [], weitere: 0, anderswo: 0, stumm: 0, ohneFrist: 0 };
  if (!liste || !liste.gelesen) return { ...leer, gelesen: false, grund: BEIFAHRER_GRUND.NICHT_GELESEN };
  const alle = L(liste.eintraege), hier = alle.filter((e) => e.ziel && e.ziel.view === view), da = new Set(hier.map((e) => e.id));
  if (stumm) return { ...leer, grund: BEIFAHRER_GRUND.KOMPASS_HIER, anderswo: alle.length };
  const reihe = [...hier.map((e) => satzAus(e)), ...L(zusatz).filter((x) => x && !da.has(x.id))];
  if (reihe.length) return { ...leer, saetze: reihe.slice(0, BEIFAHRER_MAX), weitere: Math.max(0, hier.length - BEIFAHRER_MAX), anderswo: alle.length - hier.length };
  if (alle.length) return { ...leer, saetze: [satzAus(alle[0], { anderswo: true })], weitere: 0, anderswo: alle.length };
  return { ...leer, grund: BEIFAHRER_GRUND.NICHTS };
}

/** Ce que seul cet écran connaît : les phrases du plan ouvert (sur le plan), puis les leçons de l'Erfahrung. */
export function zusatzVon(view, { planSaetze, lektionen, baustellen } = {}) {
  const e = erfahrungSaetze(lektionen, { view, baustellen });
  return gleicheZusammen([...(view === "plan" ? L(planSaetze) : []), ...(e.gelesen ? e.saetze : [])].map(fremderSatz).filter((x) => x.id));
}

/** Le bouton J : le compte de la liste, le même sur chaque écran que dans la Lage. `anderswo` : combien ne se règlent pas ici. Pas lu : pas de nombre. */
export function knopfVon(liste, band) {
  if (!band || !band.gelesen) return { gelesen: false, zahl: null, dringend: null, anderswo: null, beifahrer: band };
  const z = zahlenVon(liste, (e) => SCHWERE(e) === "rot");   // S5, 24.12 : les cas du Kompass, comme la pastille du menu ; le titre dit aussi les lignes, comme la Lage
  return { gelesen: true, zahl: z.faelle ?? z.offen, ...(z.faelle === undefined ? {} : { zeilen: z.offen }), dringend: z.rot, weitere: z.weitere || 0, anderswo: band.grund === BEIFAHRER_GRUND.KOMPASS_HIER ? 0 : band.anderswo, beifahrer: band };
}

/** « Später » : un report par fait que la ligne couvre (Z0, `eintrag.spaeter`) ; un fait qui change fait revenir la chose. */
export function spaeterFuer(e) {
  const f = L(e && e.spaeter).filter((x) => x && s(x.id));
  return f.length ? { ...f[0], ...(f.length > 1 ? { gleiche: f } : {}) } : null;
}

// ------------------------------------------------------------ LE MITARBEITER : la même liste (Z0), ses onglets pour écrans.
/** Sa liste, tirée de `lageMitarbeiter()` (ce que Heute tient déjà). Ici l'écran est un onglet ; ses pièces ont leur place dans Profil. */
export function lageListeMa({ lage, personId = null, jetzt = Date.now() }) {
  const l = wasLiegtBei({ profil: "mitarbeiter", personId, teile: { MA: lage || null }, jetzt }), um = (e) => ({ ...e, ziel: { ...e.ziel, view: e.ziel.reiter, anker: e.ziel.reiter === "profil" ? "ma-nachweise" : null } });
  return { ...l, eintraege: l.eintraege.map(um), vorn: l.vorn.map(um), danach: l.danach.map(um), gelesen: l.zahlen.offen !== null };
}
/** Sa bande : comme au bureau. Rien d'ouvert mais une source muette : elle le dit, elle ne fait pas croire que tout va bien. */
export function bandMa(liste, tab) {
  const b = bandVon(liste, tab), fehlt = L(liste && liste.nichtGelesen);
  if (b.grund !== BEIFAHRER_GRUND.NICHTS || !fehlt.length) return b;
  return { ...b, grund: null, saetze: [{ id: "ma-nicht-gelesen", regel: "", dimension: DIMENSION.KOMPASS, dimensionBekannt: true, ic: "", schwere: "info", text: "Josan konnte nicht alles lesen", ursache: null, namen: fehlt, wochentag: null, anzahl: null, aktion: null, verantwortlichLabel: null, frist: null, abschluss: null }] };
}
