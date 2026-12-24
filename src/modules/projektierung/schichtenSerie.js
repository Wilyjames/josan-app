// ============================================================
//  PROJEKTIERUNG · TOUTES LES SCHICHTEN DU PLAN, EN UN GESTE
//
//  Concept d'optimisation, Baustein 2 (« Go » du propriétaire, 17.11.2026).
//  Jusqu'ici une Schicht naissait d'un jour à la fois. Ici le planificateur
//  voit tous les jours que le plan couvre, coche ceux où l'on travaille, et
//  un geste les crée : par semaine UN Kasten (une Baustelle), chaque jour
//  coché marqué « geplant » et rempli des champs du plan (SiPla, Betra, Art
//  der Arbeit, Unterlagen, lieu, km, l'heure quand l'Abschnitt 1.4 la dit).
//  Comme pour une Schicht seule : aucune personne n'est posée.
//
//  Les jours offerts : la fenêtre de l'Abschnitt 1.4 quand elle se lit, sinon
//  la Gültigkeit ; jamais le passé. Un jour n'est pas créable quand le plan y
//  a déjà une Schicht, ou quand sa semaine n'existe pas (encore) au Wochenplan
//  — il reste affiché, avec sa raison.
//  La présélection suit le plan : « täglich / jeweils … » de tel jour à tel
//  jour coche ces jours-là (« werktags » : sans le dimanche ni les jours fériés légaux du Bundesland de la Baustelle) ; sinon rien n'est coché d'avance.
//
//  Pur : aucune écriture ici. L'écran passe chaque mutateur à `updateWeek`.
//  Banc : __tests__/schichtenSerie.test.js
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { tagPlus } from "./meldungen.js";
import { abgleichKw } from "./besetzungAbgleich.js";
import { inGeltung, kastenAusPlan } from "./wochenplan.js"; import { keinWerktag } from "./werktag1224.js";

/** Au plus tant de jours offerts d'un coup : la liste reste lisible sur un téléphone. */
export const SERIE_MAX_TAGE = 62;
export const SERIE_GRUND = Object.freeze({ SCHON: "serie_schon_angelegt", WOCHE: "anlegen_woche_fehlt", GELTUNG: "anlegen_teils_ausserhalb" });

const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
const istTag = (v) => typeof v === "string" && ISO_TAG.test(v);
const wochentag = (iso) => (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7;   // 0 = lundi

/** Où tombe un jour dans le Wochenplan : `{ weekTag, tag }`, ou null si sa semaine n'y est pas. */
function wocheVon(weeks, datum) {
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.tag || !w.monday) continue;
    for (let d = 0; d < 7; d += 1) if (isoDay(dayDate(w.monday, d)) === datum) return { weekTag: w.tag, tag: d };
  }
  return null;
}

/**
 * Les jours que le plan couvre, à partir d'aujourd'hui, chacun avec ce qui l'empêche d'être créé.
 * @param {object} p
 * @param {object} p.soll      `sollvorgaben()` : `geltung {von, bis}`
 * @param {object} [p.zeiten]  `arbeitszeiten(modell)` : les fenêtres de l'Abschnitt 1.4
 * @param {string} p.heute     jour ISO (Berlin)
 * @param {Array}  p.weeks     `data.weeks`
 * @param {object} [p.stammdaten], @param {string[]} [p.namen]  la Baustelle et son Land (« werktags »)
 * @param {Iterable<string>} [p.belegt]  les jours où une Schicht cite déjà ce plan
 * @returns {{von:string|null, bis:string|null, gekuerzt:boolean, quelle:"arbeitszeit"|"gueltigkeit"|null,
 *            tage:Array<{datum:string, wt:number, kw:number, weekTag:string|null, tag:number|null, grund:string|null, vorwahl:boolean}>}}
 */
export function serieTage({ soll, zeiten = null, heute, weeks = [], belegt = [], stammdaten = null, namen = [] } = {}) {
  const leer = { von: null, bis: null, gekuerzt: false, quelle: null, tage: [] };
  const g = soll && soll.geltung;
  if (!g || !istTag(g.von) || !istTag(g.bis) || !istTag(heute)) return leer;
  // La fenêtre de 1.4 quand elle porte des jours ; elle ne sort jamais de la Gültigkeit.
  const fenster = ((zeiten && zeiten.fenster) || []).filter((f) => istTag(f.vonTag) && istTag(f.bisTag));
  const ausPlan = fenster.length > 0;
  const planVon = ausPlan ? fenster.map((f) => f.vonTag).sort()[0] : g.von;
  const planBis = ausPlan ? fenster.map((f) => f.bisTag).sort().slice(-1)[0] : g.bis;
  const von = [planVon, g.von, heute].sort().slice(-1)[0];
  const bis = [planBis, g.bis].sort()[0];
  if (von > bis) return { ...leer, von, bis, quelle: ausPlan ? "arbeitszeit" : "gueltigkeit" };
  const taeglich = fenster.filter((f) => f.art === "taeglich");
  const schon = new Set(belegt);
  const uhrzeit = (soll.arbeitszeit && soll.arbeitszeit.uhrzeit) || "";
  const tage = [];
  let gekuerzt = false;
  for (let datum = von; datum <= bis; datum = tagPlus(datum, 1)) {
    if (tage.length >= SERIE_MAX_TAGE) { gekuerzt = true; break; }
    const ort = wocheVon(weeks, datum);
    const grund = schon.has(datum) ? SERIE_GRUND.SCHON : !ort ? SERIE_GRUND.WOCHE : !inGeltung(g, datum, uhrzeit) ? SERIE_GRUND.GELTUNG : null;
    const frei = keinWerktag(datum, { stammdaten, namen });
    tage.push({
      datum, wt: wochentag(datum), kw: abgleichKw(datum), weekTag: ort ? ort.weekTag : null, tag: ort ? ort.tag : null, grund,
      vorwahl: !grund && taeglich.some((f) => datum >= f.vonTag && datum <= f.bisTag && !(f.werktags && frei)),
      ...(frei && frei.grund === "feiertag" ? { feiertag: true, land: frei.land } : {}),
    });
  }
  return { von, bis, gekuerzt, quelle: ausPlan ? "arbeitszeit" : "gueltigkeit", tage };
}

/**
 * Le geste d'écriture pour les jours choisis ; refusé en entier avec sa raison quand il ne doit pas se faire.
 * @param {object} p   soll, tage (jours ISO choisis), heute, weeks, darf, beispiel, akteur, belegt
 * @returns {{fehler:string}|{wochen:Array<{weekTag:string, tage:number[], daten:string[], mutator:Function}>, angelegt:number,
 *            uebersprungen:Array<{datum:string, grund:string}>, uhrzeit:string}}
 */
export function serieAusPlan({ soll, tage, heute = null, weeks = [], darf = false, beispiel = false, akteur = null, belegt = [] } = {}) {
  if (!soll || !soll.nummer) return { fehler: "anlegen_ohne_nummer" };
  if (beispiel) return { fehler: "anlegen_beispiel" };
  if (!darf) return { fehler: "anlegen_kein_recht" };
  if (!akteur) return { fehler: "anlegen_akteur_fehlt" };
  const gewaehlt = [...new Set((Array.isArray(tage) ? tage : []).filter(istTag))].sort();
  if (!gewaehlt.length) return { fehler: "anlegen_datum_fehlt" };
  const schon = new Set(belegt);
  const jeWoche = new Map();
  const uebersprungen = [];
  for (const datum of gewaehlt) {
    if (soll.geltung && (datum < soll.geltung.von || datum > soll.geltung.bis)) { uebersprungen.push({ datum, grund: "anlegen_ausserhalb_geltung" }); continue; }
    if (!inGeltung(soll.geltung, datum, (soll.arbeitszeit && soll.arbeitszeit.uhrzeit) || "")) { uebersprungen.push({ datum, grund: SERIE_GRUND.GELTUNG }); continue; }
    if (heute && datum < heute) { uebersprungen.push({ datum, grund: "anlegen_vergangen" }); continue; }
    if (schon.has(datum)) { uebersprungen.push({ datum, grund: SERIE_GRUND.SCHON }); continue; }
    const ort = wocheVon(weeks, datum);
    if (!ort) { uebersprungen.push({ datum, grund: SERIE_GRUND.WOCHE }); continue; }
    if (!jeWoche.has(ort.weekTag)) jeWoche.set(ort.weekTag, { weekTag: ort.weekTag, tage: [], daten: [] });
    const w = jeWoche.get(ort.weekTag);
    w.tage.push(ort.tag); w.daten.push(datum);
  }
  const wochen = [...jeWoche.values()].map((w) => ({ ...w, mutator: kastenAusPlan(soll, w.tage) }));
  return { wochen, angelegt: wochen.reduce((n, w) => n + w.daten.length, 0), uebersprungen, uhrzeit: (soll.arbeitszeit && soll.arbeitszeit.uhrzeit) || "" };
}
