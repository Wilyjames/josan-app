// ============================================================
//  PROJEKTIERUNG · LE PLAN DE POSE D'UN WARNSYSTEM
//
//  La Stückliste (systeme.js) dit COMBIEN d'appareils. L'équipe qui monte a
//  besoin de savoir OÙ : ce fichier pose chaque appareil d'une feuille
//  d'avertissement à son km, le numérote, mesure le câble entre voisins ou
//  la distance radio à la centrale, et propose un ordre de montage.
//
//  RÈGLES DE CE FICHIER :
//    · rien n'est recalculé : nombre de Warngeber, écart, points
//      d'enclenchement viennent de `blatt.stueckliste` ;
//    · les longueurs sont GÉOMÉTRIQUES (différence de km), sans réserve,
//      comme dans stueckliste() : aucune source n'en fixe ;
//    · ce qui n'est pas saisi (côté de la voie, km de la centrale, km d'une
//      Ausschaltstelle) reste `null` et sort en Hinweis ;
//    · une limite que le profil ne porte pas n'est PAS contrôlée : son nom
//      ressort dans `ungeprueft` ;
//    · le temps de montage n'existe que si la maison donne ses minutes
//      (`haus.aufbau.montageMinuten`), sinon `null` ;
//    · l'ordre de montage est une PROPOSITION (aucune source publique) : le
//      Hinweis `aufbau_reihenfolge_vorschlag` le dit.
//
//  Aucun texte d'écran ici : des codes (phrases dans hinweisTextAufbau.js).
// ============================================================
import { kmZahl } from "./regeln.js";
import { STANDARD_PROFIL, profilVon } from "./systeme.js";
import { zentraleKmFuer } from "./zentraleKm.js"; import { csvFeld } from "../../lib/export/datev.js";   // A6 23.12 : LE csvFeld de la maison (formules)

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const zahlVon = (feld) => (feld && istZahl(feld.wert) ? feld.wert : null);
const meter = (km) => Math.round(km * 1000);
const rund1 = (x) => Math.round(x * 10) / 10;

export const GLEISSEITEN = Object.freeze(["links", "rechts"]);
export const ROLLEN = Object.freeze(["zentrale", "warngeber", "einschaltstelle", "ausschaltstelle"]);
/** Les minutes par appareil que la maison peut donner (`haus.aufbau.montageMinuten`). */
export const MONTAGE_FELDER = ROLLEN;

/** Tous les codes que ce fichier peut rendre (le banc et hinweisTextAufbau.js s'y mesurent). */
export const AUFBAU_CODES = Object.freeze([
  "aufbau_ohne_stueckliste", "aufbau_warngeber_angaben_fehlen", "aufbau_gleisseite_fehlt", "aufbau_zentrale_km_fehlt",
  "aufbau_einschaltstelle_km_fehlt", "aufbau_ausschaltstelle_km_fehlt", "aufbau_ausschaltstellen_mehr_als_geplant",
  "aufbau_kette_kuerzer_als_warnbereich", "aufbau_abstand_enger_als_plan", "aufbau_abstand_weiter_als_plan", "aufbau_kettenbeginn_angepasst",
  "aufbau_geraete_ueber_systemgrenze", "aufbau_teilnehmer_zaehlung_pruefen", "aufbau_kette_ueber_systemgrenze",
  "aufbau_einschaltstellen_ueber_systemgrenze", "aufbau_kabel_ueber_systemgrenze", "aufbau_kabel_unvollstaendig",
  "aufbau_repeater_noetig", "aufbau_funkreichweite_ueberschritten", "aufbau_reihenfolge_vorschlag",
]);

/** Le profil d'une feuille : celui de la maison s'il porte cette clé, sinon celui de la liste. */
export function profilDesBlatts(blatt, haus) {
  const id = blatt && blatt.system && blatt.system.id;
  const eigene = haus && haus.systemProfile && typeof haus.systemProfile === "object" ? haus.systemProfile : {};
  const eigen = id ? eigene[id] || Object.values(eigene).find((p) => p && p.id === id) : null;
  return profilVon(eigen || id || STANDARD_PROFIL);
}

/**
 * Les km des Warngeber d'une chaîne.
 *
 * · La chaîne couvre la zone ((n − 1) × écart ≥ longueur) : le premier et le
 *   dernier sont posés AUX LIMITES, les autres à pas égal (pas ≤ écart du plan).
 * · Le compte de la maison tient (n × écart ≥ longueur) mais pas (n − 1) × écart :
 *   premier et dernier aux limites quand même, le pas dépasse l'écart du plan
 *   (`gestreckt`) — il faudrait ⌈L / écart⌉ + 1 appareils pour le tenir.
 * · La chaîne est plus courte que la zone (chantier mobile, 1 + 1 de la
 *   maison) : elle part de `beginnKm` (défaut : le petit km) à l'écart du
 *   plan, et `restM` dit ce qui reste sans Warngeber.
 *
 * @returns {{standorteKm:number[], schrittM:number, ketteM:number, laengeM:number, restM:number, deckt:boolean, gestreckt:boolean, angepasst:boolean} | {fehler:string}}
 */
export function warngeberStandorte(kmKlein, kmGross, anzahl, abstandM, beginnKm = null) {
  if (!istZahl(kmKlein) || !istZahl(kmGross) || !Number.isInteger(anzahl) || anzahl < 1 || !istZahl(abstandM) || abstandM <= 0) return { fehler: "aufbau_warngeber_angaben_fehlen" };
  const a = meter(Math.min(kmKlein, kmGross));
  const b = meter(Math.max(kmKlein, kmGross));
  const laengeM = b - a;
  const ketteVoll = (anzahl - 1) * abstandM;
  if (anzahl > 1 && ketteVoll + 1e-9 >= laengeM) {
    const schritt = laengeM / (anzahl - 1);
    const standorteKm = Array.from({ length: anzahl }, (_, i) => (i === anzahl - 1 ? b : Math.round(a + i * schritt)) / 1000);
    return { standorteKm, schrittM: rund1(schritt), ketteM: laengeM, laengeM, restM: 0, deckt: true, gestreckt: false, angepasst: false };
  }
  // Le compte de la maison (un Warngeber par écart, regeln.js) : n × écart
  // couvre la longueur. Premier et dernier aux limites, le pas dépasse alors
  // l'écart du plan : `gestreckt` le dit, rien n'est caché.
  if (anzahl > 1 && anzahl * abstandM + 1e-9 >= laengeM) {
    const schritt = laengeM / (anzahl - 1);
    const standorteKm = Array.from({ length: anzahl }, (_, i) => (i === anzahl - 1 ? b : Math.round(a + i * schritt)) / 1000);
    return { standorteKm, schrittM: rund1(schritt), ketteM: laengeM, laengeM, restM: 0, deckt: true, gestreckt: true, angepasst: false };
  }
  const wunsch = istZahl(beginnKm) ? meter(beginnKm) : a;
  const start = Math.min(Math.max(wunsch, a), Math.max(a, b - ketteVoll));
  const standorteKm = Array.from({ length: anzahl }, (_, i) => Math.round(start + i * abstandM) / 1000);
  return { standorteKm, schrittM: abstandM, ketteM: ketteVoll, laengeM, restM: rund1(laengeM - ketteVoll), deckt: laengeM === 0, gestreckt: false, angepasst: start !== wunsch };
}

/** Temps de montage : seulement avec les minutes de la maison pour CHAQUE rôle posé. */
export function montagezeit(geraete, haus) {
  const min = haus && haus.aufbau && haus.aufbau.montageMinuten;
  if (!min || typeof min !== "object") return null;
  const je = {};
  let summe = 0;
  for (const g of geraete) {
    if (!istZahl(min[g.rolle]) || min[g.rolle] < 0) return null;
    je[g.rolle] = (je[g.rolle] || 0) + min[g.rolle];
    summe += min[g.rolle];
  }
  return geraete.length ? { minuten: rund1(summe), jeRolle: je, quelle: "haus" } : null;
}

/** Ordre proposé : centrale, Warngeber en s'éloignant d'elle, sorties, entrées ; démontage à l'envers. */
function reihenfolge(geraete, zentraleKm) {
  const rang = { zentrale: 0, warngeber: 1, ausschaltstelle: 2, einschaltstelle: 3 };
  const weg = (g) => (g.km == null ? Infinity : zentraleKm == null ? g.km : Math.abs(g.km - zentraleKm));
  const auf = [...geraete].sort((x, y) => rang[x.rolle] - rang[y.rolle] || weg(x) - weg(y) || x.nr - y.nr).map((g) => g.nr);
  return { aufbau: auf, abbau: [...auf].reverse() };
}

/**
 * Le plan de pose d'UNE feuille d'avertissement.
 * @param {object} blatt   feuille de planen() (avec `stueckliste`, `system`)
 * @param {object} angaben { seite: "links"|"rechts", kettenBeginnKm, ausschaltKm: [], zentraleKm }
 * @param {object} kontext { haus, nr }
 */
export function blattAufstellplan(blatt, angaben = {}, kontext = {}) {
  const nr = kontext.nr || 1;
  const gleis = blatt && Array.isArray(blatt.schutzgleise) ? blatt.schutzgleise.join(" / ") : null;
  const hinweise = [];
  const melden = (code, mehr = {}) => hinweise.push({ code, blatt: nr, ...(gleis ? { gleis } : {}), ...mehr });
  const leer = { blatt: nr, gleis, profil: null, verbindung: null, geraete: [], kabel: null, funk: null, reihenfolge: { aufbau: [], abbau: [] }, montagezeit: null, ungeprueft: [], hinweise };
  const s = blatt && blatt.stueckliste;
  if (!blatt || blatt.blattArt !== "warnsystem" || !s) { melden("aufbau_ohne_stueckliste"); return { ...leer, fehler: "aufbau_ohne_stueckliste" }; }
  const p = profilDesBlatts(blatt, kontext.haus) || profilVon(STANDARD_PROFIL);
  const g = p.grenzen || {};
  const ungeprueft = [];
  const grenze = (feld) => { const v = zahlVon(g[feld]); if (v == null && !ungeprueft.includes(feld)) ungeprueft.push(feld); return v; };

  const seite = GLEISSEITEN.includes(angaben.seite) ? angaben.seite : null;
  if (!seite) melden("aufbau_gleisseite_fehlt");
  const zentraleKm = kmZahl(angaben.zentraleKm);
  if (zentraleKm == null) melden("aufbau_zentrale_km_fehlt");
  const mitKabel = p.verbindung === "kabel";
  const roh = [];

  // ── Warngeber ──
  const n = s.warngeber && s.warngeber.gesamt;
  const abstand = s.warngeber && s.warngeber.abstandM;
  const orte = warngeberStandorte(blatt.kmKlein, blatt.kmGross, n, abstand, kmZahl(angaben.kettenBeginnKm));
  let kette = null;
  if (orte.fehler) melden(orte.fehler);
  else {
    kette = { schrittM: orte.schrittM, abstandPlanM: abstand, ketteM: orte.ketteM, warnbereichM: orte.laengeM, restM: orte.restM, deckt: orte.deckt };
    if (!orte.deckt) melden("aufbau_kette_kuerzer_als_warnbereich", { ketteM: orte.ketteM, laengeM: orte.laengeM, restM: orte.restM });
    else if (orte.gestreckt) melden("aufbau_abstand_weiter_als_plan", { schrittM: orte.schrittM, abstandM: abstand, anzahl: n, noetig: Math.ceil(orte.laengeM / abstand - 1e-9) + 1 });
    else if (orte.schrittM < abstand - 0.05) melden("aufbau_abstand_enger_als_plan", { schrittM: orte.schrittM, abstandM: abstand });
    if (orte.angepasst) melden("aufbau_kettenbeginn_angepasst");
    // Tête radio et suite au câble (stueckliste : `funk` têtes, `kabel` suivants).
    const gemischt = p.verbindung === "funk_kabel" && s.warngeber.kabel > 0 && s.warngeber.funk > 0;
    const gruppe = gemischt ? Math.ceil(n / s.warngeber.funk) : null;
    orte.standorteKm.forEach((km, i) => roh.push({
      rolle: "warngeber", kennung: `WG ${i + 1}`, km, gleisseite: seite, gleis: null,
      anbindung: mitKabel || (gemischt && i % gruppe !== 0) ? "kabel" : "funk", kettenGruppe: gemischt ? Math.floor(i / gruppe) + 1 : mitKabel ? 1 : null,
    }));
  }

  // ── Centrale ──
  roh.push({ rolle: "zentrale", kennung: "Z", km: zentraleKm, gleisseite: seite, gleis: null, anbindung: mitKabel ? "kabel" : "funk", kettenGruppe: mitKabel ? 1 : null });

  // ── Points d'enclenchement : au Beginn der Annäherungsstrecke de chaque côté ──
  const det = (p.detektoren || []).find((d) => d.bezeichnung === s.detektor) || null;
  // Un contact de rail (mécanique, inductif) se pose DANS la voie ; un radar ou un Handschalter, non.
  const imGleis = det && (det.bauart === "mechanisch" || det.bauart === "induktiv");
  const ein = [...(s.einschaltstellen || [])].sort((x, y) => (x.km ?? Infinity) - (y.km ?? Infinity));
  ein.forEach((e, i) => {
    if (!istZahl(e.km)) melden("aufbau_einschaltstelle_km_fehlt", { stelle: i + 1 });
    roh.push({
      rolle: "einschaltstelle", kennung: `ES ${i + 1}`, km: istZahl(e.km) ? e.km : null, gleisseite: e.art === "technisch" && imGleis ? "gleis" : seite, gleis: e.gleis ?? null,
      anbindung: mitKabel ? "kabel" : "funk", kettenGruppe: mitKabel ? 1 : null, art: e.art, blattSeite: e.seite,
      detektor: e.art === "technisch" ? s.detektor || null : null, detektoren: e.art === "technisch" ? e.detektoren ?? null : 0, handschalter: e.handschalter || 0,
    });
  });

  // ── Points de sortie : le nombre vient du plan, le km se saisit ──
  const anzahlAus = (s.ausschaltstellen && s.ausschaltstellen.anzahl) || 0;
  const ausKm = (Array.isArray(angaben.ausschaltKm) ? angaben.ausschaltKm : []).map(kmZahl).filter((x) => x != null);
  if (ausKm.length > anzahlAus) melden("aufbau_ausschaltstellen_mehr_als_geplant", { angegeben: ausKm.length, geplant: anzahlAus });
  if (ausKm.length < anzahlAus) melden("aufbau_ausschaltstelle_km_fehlt", { anzahl: anzahlAus - ausKm.length });
  for (let i = 0; i < anzahlAus; i += 1) {
    roh.push({
      rolle: "ausschaltstelle", kennung: `AS ${i + 1}`, km: ausKm[i] ?? null, gleisseite: imGleis ? "gleis" : seite, gleis: null,
      anbindung: mitKabel ? "kabel" : "funk", kettenGruppe: mitKabel ? 1 : null, detektor: s.detektor || null,
    });
  }

  // ── Numérotation : dans le sens des km croissants ; sans km, à la fin ──
  const ordnung = roh.map((x, i) => ({ x, i })).sort((u, v) => (u.x.km ?? Infinity) - (v.x.km ?? Infinity) || u.i - v.i);
  const geraete = ordnung.map(({ x }, i) => ({
    nr: i + 1, ...x,
    entfernungZurZentraleM: x.rolle === "zentrale" ? 0 : x.km != null && zentraleKm != null ? Math.abs(meter(x.km) - meter(zentraleKm)) : null,
    kabelZumVorgaengerM: null,
  }));

  // ── Câble : entre voisins d'une même chaîne, dans l'ordre des km ──
  let kabel = null;
  const amKabel = geraete.filter((x) => x.anbindung === "kabel");
  if (amKabel.length) {
    const abschnitte = [];
    const gruppen = [...new Set(amKabel.map((x) => x.kettenGruppe))];
    let vollstaendig = true;
    for (const nrGruppe of gruppen) {
      // Tête radio comprise : le câble part d'elle.
      const glieder = geraete.filter((x) => x.kettenGruppe === nrGruppe);
      if (glieder.some((x) => x.km == null)) vollstaendig = false;
      const mitKm = glieder.filter((x) => x.km != null);
      for (let i = 1; i < mitKm.length; i += 1) {
        const laengeM = meter(mitKm[i].km) - meter(mitKm[i - 1].km);
        mitKm[i].kabelZumVorgaengerM = laengeM;
        abschnitte.push({ von: mitKm[i - 1].kennung, nach: mitKm[i].kennung, laengeM, kette: nrGruppe });
      }
    }
    const gesamtM = abschnitte.reduce((a, x) => a + x.laengeM, 0);
    kabel = { abschnitte, gesamtM, vollstaendig, ohneReserve: true, laengsteKetteM: Math.max(0, ...gruppen.map((k) => abschnitte.filter((x) => x.kette === k).reduce((a, x) => a + x.laengeM, 0))) };
    if (!vollstaendig) melden("aufbau_kabel_unvollstaendig");
    const maxKabel = grenze("kabelMaxM");
    if (maxKabel != null && gesamtM > maxKabel) melden("aufbau_kabel_ueber_systemgrenze", { kabelM: gesamtM, maxM: maxKabel });
    const maxKette = grenze("warngeberMaxJeKette");
    const groesste = Math.max(0, ...gruppen.map((k) => geraete.filter((x) => x.kettenGruppe === k && x.rolle === "warngeber").length));
    if (maxKette != null && groesste > maxKette) melden("aufbau_kette_ueber_systemgrenze", { anzahl: groesste, max: maxKette });
  }

  // ── Radio : chaque appareil contre la portée ; un relais double au plus ──
  let funk = null;
  const amFunk = geraete.filter((x) => x.anbindung === "funk" && x.rolle !== "zentrale");
  if (amFunk.length) {
    const reichweite = grenze("funkreichweiteM");
    const faktor = reichweite == null ? null : zahlVon(g.repeaterFaktor);
    const strecken = amFunk.map((x) => {
      const d = x.entfernungZurZentraleM;
      const status = d == null ? "unbekannt" : reichweite == null ? "ungeprueft" : d <= reichweite ? "direkt" : faktor != null && d <= reichweite * faktor ? "repeater" : "ueberschritten";
      if (status === "repeater") melden("aufbau_repeater_noetig", { geraet: x.kennung, entfernungM: d, reichweiteM: reichweite });
      if (status === "ueberschritten") melden("aufbau_funkreichweite_ueberschritten", { geraet: x.kennung, entfernungM: d, reichweiteM: reichweite });
      return { geraet: x.kennung, nr: x.nr, entfernungM: d, status };
    });
    // Un relais par appareil hors portée directe : le km du relais ne se devine pas.
    funk = { reichweiteM: reichweite, repeaterFaktor: faktor, strecken, repeater: strecken.filter((x) => x.status === "repeater").length, weitesteM: strecken.some((x) => x.entfernungM == null) ? null : Math.max(0, ...strecken.map((x) => x.entfernungM)) };   // 23.12. : une distance inconnue ne fait pas « 0 m »
  }

  // ── Nombre d'appareils contre le profil ──
  const anzahlWg = geraete.filter((x) => x.rolle === "warngeber").length;
  const maxWg = [grenze("warngeberMaxJeZentrale"), grenze("teilnehmerMax")].filter((x) => x != null);
  if (maxWg.length && anzahlWg > Math.min(...maxWg)) melden("aufbau_geraete_ueber_systemgrenze", { anzahl: anzahlWg, max: Math.min(...maxWg) });
  else {
    // « Teilnehmer » : la liste de la DB ne dit pas si centrale et émetteurs comptent.
    const teilnehmer = zahlVon(g.teilnehmerMax);
    const alleFunk = geraete.filter((x) => x.anbindung === "funk").length;
    if (teilnehmer != null && alleFunk > teilnehmer) melden("aufbau_teilnehmer_zaehlung_pruefen", { anzahl: alleFunk, max: teilnehmer });
  }
  const maxEin = grenze("einschaltstellenMax");
  if (maxEin != null && ein.length > maxEin) melden("aufbau_einschaltstellen_ueber_systemgrenze", { anzahl: ein.length, max: maxEin });

  return {
    blatt: nr, gleis, profil: p.id, hersteller: p.hersteller || null, baureihe: p.baureihe || null, verbindung: p.verbindung,
    kmKlein: blatt.kmKlein, kmGross: blatt.kmGross, zentraleKm, gleisseite: seite, kette, geraete, kabel, funk,
    reihenfolge: reihenfolge(geraete, zentraleKm), montagezeit: montagezeit(geraete, kontext.haus),
    // Les limites que le profil ne porte pas : elles n'ont PAS été contrôlées.
    ungeprueft: p.hersteller ? ungeprueft : [], hinweise,
  };
}

/**
 * Le plan de pose de toutes les feuilles d'avertissement d'un plan.
 *
 * @param {object} modell   plan lu (non utilisé pour le calcul, gardé pour le contrat)
 * @param {object} plan     résultat de planen()
 * @param {object} aufbau   `optionen.aufbau` : { seite, kettenBeginnKm, ausschaltKm, blaetter: { [nr]: { … } } }
 * @param {object} kontext  { haus, optionen } — `optionen.zentraleKm` est le km de la centrale du dossier
 * @returns {{blaetter:Array, hinweise:Array<{code:string}>}}
 */
export function aufstellplan(modell, plan, aufbau, kontext = {}) {
  const a = aufbau && typeof aufbau === "object" ? aufbau : {};
  const opt = kontext.optionen && typeof kontext.optionen === "object" ? kontext.optionen : {};
  const liste = ((plan && plan.blaetter) || []).map((b, i) => ({ b, nr: i + 1 })).filter(({ b }) => b && b.blattArt === "warnsystem");
  const blaetter = liste.map(({ b, nr }) => {
    const je = { zentraleKm: b.zentraleKm ?? zentraleKmFuer(opt, nr - 1).km, ...a, ...((a.blaetter && a.blaetter[nr]) || {}) };
    return blattAufstellplan(b, je, { haus: kontext.haus, nr });
  });
  const hinweise = blaetter.flatMap((x) => x.hinweise);
  if (blaetter.some((x) => x.geraete.length)) hinweise.push({ code: "aufbau_reihenfolge_vorschlag" });
  return { blaetter, hinweise };
}

const csvZelle = (v) => { const t = v == null ? "" : typeof v === "number" ? String(v).replace(".", ",") : String(v); return csvFeld(t); };

/**
 * Le tableau d'une feuille en CSV (point-virgule, virgule décimale : Excel allemand).
 * @param {object} blattPlan  une entrée de aufstellplan().blaetter
 * @param {object} wort       AUFBAU_WORT (les mots des colonnes et des rôles)
 */
export function aufstellplanCsv(blattPlan, wort) {
  const w = wort || {};
  const schritt = (liste, nr) => { const i = liste.indexOf(nr); return i < 0 ? "" : i + 1; };
  const zeilen = [w.spalten || ["nr", "geraet", "rolle", "km", "gleisseite", "gleis", "anbindung", "entfernungZurZentraleM", "kabelZumVorgaengerM", "aufbau", "abbau"]];
  for (const x of blattPlan.geraete) {
    zeilen.push([
      x.nr, x.kennung, (w.rolle && w.rolle[x.rolle]) || x.rolle, x.km == null ? "" : x.km.toFixed(3).replace(".", ","),
      x.gleisseite ? (w.gleisseite && w.gleisseite[x.gleisseite]) || x.gleisseite : "", x.gleis, (w.anbindung && w.anbindung[x.anbindung]) || x.anbindung,
      x.entfernungZurZentraleM, x.kabelZumVorgaengerM, schritt(blattPlan.reihenfolge.aufbau, x.nr), schritt(blattPlan.reihenfolge.abbau, x.nr),
    ]);
  }
  return zeilen.map((z) => z.map(csvZelle).join(";")).join("\r\n");
}
