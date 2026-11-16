// ============================================================
//  PROJEKTIERUNG · LES RÈGLES (calcul pur, ni réseau ni écran)
//
//  Sources : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md ; DGUV Regel 101-024
//  (4.5 et Anhang 4) ; le Vordruck 132.0118V10. Les paramètres et le
//  catalogue des mesures vivent dans regelwerk.js, les tableaux officiels
//  dans annaeherungTabellen.js : ici, seulement le calcul.
//
//  Quatre décisions :
//    1. la mesure cochée par la BzS → le procédé (regelwerk.js), et ce que
//       vaut la colonne du tableau 3.1 ;
//    2. la Sicherheitsfrist = Räumzeit + Sicherheitszuschlag (4.5.7) ;
//    3. la vitesse pendant les travaux (2.9) et la Frist →
//       l'Annäherungsstrecke, lue dans le tableau officiel ;
//    4. les voies averties → la ou les feuilles, avec un Beginn der
//       Annäherungsstrecke PAR CÔTÉ.
//
//  Rien n'est deviné : une donnée absente rend un `fehler`, jamais un
//  nombre plausible. Les 23 plans signés lus pour le concept restent le
//  banc : la lecture du tableau officiel redonne leurs 20 valeurs.
// ============================================================
import { EINSCHALTUNG_HFE, EINSCHALTUNG_TD, WARNSIGNAL_WA2, ZENTRALE_BEI_DEN_VERSICHERTEN } from "./blattWortlaut.js";
import { ausLaTabelle, ausTabelle, TABELLE_KMH } from "./annaeherungTabellen.js";
import { A08_GRENZEN, MIT_VORBILD, PARAMETER, VERFAHREN, regelwerk, verfahrenVon } from "./regelwerk.js";

/** Les valeurs par défaut, telles que le reste du module les lit. */
export const STANDARD = Object.freeze({
  sicherheitszuschlagS: PARAMETER.sicherheitszuschlagS.wert,
  raeumzeitS: PARAMETER.raeumzeitNglS.wert,
  asVerfahren: PARAMETER.asVerfahren.wert,
  stufeKmh: PARAMETER.stufeKmh.wert,
  vMaxKmh: TABELLE_KMH[TABELLE_KMH.length - 1],
  warngeberJeRichtung: PARAMETER.warngeberJeRichtungMin.wert,
  abstandWarngeberM: PARAMETER.abstandWarngeberM.wert,
  einschaltung: EINSCHALTUNG_HFE,
  warnsignal: WARNSIGNAL_WA2,
  warnsignalpegelDbA: PARAMETER.warnsignalpegelDbA.wert,
  zentrale: ZENTRALE_BEI_DEN_VERSICHERTEN,
});

/** Ce que la feuille coche à « Art der Einschaltung ». */
export const EINSCHALTUNG_WORT = Object.freeze({ handschalter: EINSCHALTUNG_HFE, technisch: EINSCHALTUNG_TD });

/** Deux voies voisines sont « bout à bout » si elles se recouvrent de moins
 *  que cette longueur (km) ; au-delà elles sont parallèles. */
const UEBERLAPPUNG_KETTE_KM = 0.05;

const rund3 = (x) => Math.round(x * 1000) / 1000;
const zehner = (roh) => Math.ceil((roh - 1e-6) / 10) * 10;
const istZahl = (x) => typeof x === "number" && Number.isFinite(x);

/** Les réglages effectifs : déjà résolus (`optionen.werte`), ou les options
 *  d'appel posées sur les défauts. Les anciens noms restent lus. */
function werteVon(o = {}) {
  if (o.werte) return o.werte;
  return regelwerk({ sicherheitszuschlagS: o.zuschlagS, raeumzeitNglS: o.raeumzeitS, raeumzeitAglS: o.raeumzeitS, ...o }).werte;
}

/** « 71,440 » ou 71.44 → 71.44 ; tout le reste → null. */
export function kmZahl(wert) {
  if (typeof wert === "number") return Number.isFinite(wert) ? wert : null;
  if (typeof wert !== "string") return null;
  const t = wert.trim().replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

/** Sicherheitsfrist = Räumzeit + Sicherheitszuschlag (DGUV Regel 101-024, 4.5.7). */
export function sicherheitsfrist(raeumzeitS = STANDARD.raeumzeitS, zuschlagS = STANDARD.sicherheitszuschlagS) {
  return raeumzeitS + zuschlagS;
}

/**
 * Annäherungsstrecke en mètres.
 *
 * `asVerfahren` :
 *   "tabelle" (défaut) — le tableau officiel : la vitesse monte à la vitesse
 *       supérieure que le tableau porte, la Frist au multiple de 5 supérieur.
 *       Avec `laVerfahren: "arbeitsstelle"` et une vitesse locale `vOrtKmh`
 *       plus haute, c'est le tableau des Langsamfahrstellen (Anhang 4.2) ;
 *   "stufe" — la vitesse monte au palier de `stufeKmh`, puis v × t / 3,6
 *       arrondi à la dizaine supérieure ;
 *   "formel" — la vitesse exacte, même arrondi.
 * `zuschlagM` s'ajoute au résultat (installation d'avertissement propre à
 * une machine : 150 m).
 */
export function annaeherungsstrecke(vKmh, fristS = sicherheitsfrist(), optionen = {}) {
  const verfahren = optionen.asVerfahren ?? (optionen.stufeKmh != null ? "stufe" : STANDARD.asVerfahren);
  const vMax = optionen.vMaxKmh ?? STANDARD.vMaxKmh;
  const mehr = optionen.zuschlagM ?? 0;
  if (!istZahl(vKmh) || vKmh <= 0) return { fehler: "geschwindigkeit_fehlt" };
  if (!istZahl(fristS) || fristS <= 0) return { fehler: "sicherheitsfrist_fehlt" };
  // Intermédiaires exposés pour le Rechenweg (16.11.2026) : `rohM` = v × t / 3,6 avant tout arrondi
  // (la Gegenprobe d'une valeur lue), `weg` = le chemin pris, `zuschlagGrund` = pourquoi `zuschlagM`.
  const fertig = (r, weg) => ({
    ...r, meter: r.meter + mehr, fristS, verfahren, weg, rohM: istZahl(r.vStufeKmh) ? (r.vStufeKmh / 3.6) * fristS : null,
    ...(mehr ? { zuschlagM: mehr, zuschlagGrund: optionen.zuschlagGrund ?? null } : {}),
  });

  if (verfahren === "tabelle") {
    const durchgehend = ausTabelle(vKmh, fristS);
    if (durchgehend.fehler === "geschwindigkeit_ueber_tabelle") return { fehler: "geschwindigkeit_ueber_grenze", vMaxKmh: durchgehend.vMaxKmh };
    const mitLa = optionen.laVerfahren === "arbeitsstelle" && istZahl(optionen.vOrtKmh) && optionen.vOrtKmh > vKmh;
    if (mitLa) {
      const la = ausLaTabelle(optionen.vOrtKmh, vKmh, fristS);
      if (la.fehler) return { fehler: la.fehler === "geschwindigkeit_ueber_tabelle" ? "geschwindigkeit_ueber_grenze" : la.fehler };
      // Le tableau ne porte pas toutes les vitesses : monté d'une colonne, il
      // peut dépasser ce que donne la vitesse locale sans réduction. Les deux
      // valeurs majorent la distance réelle ; la plus petite suffit.
      const ohne = ausTabelle(optionen.vOrtKmh, fristS);
      const r = !ohne.fehler && ohne.meter < la.meter ? ohne : la;
      return fertig({ meter: r.meter, vStufeKmh: r.vTabelleKmh, vLaKmh: r.vLaTabelleKmh ?? null, fristTabelleS: r.fristTabelleS, quelle: r.quelle }, r === la ? "la_tabelle" : "tabelle");
    }
    if (durchgehend.fehler === "frist_ausserhalb_tabelle") {
      // Au-delà de 45 s le tableau s'arrête ; sa loi (v × t / 3,6) continue.
      const v = TABELLE_KMH.find((x) => x >= vKmh - 1e-9);
      return fertig({ meter: zehner((v / 3.6) * fristS), vStufeKmh: v, fristTabelleS: null, ausserhalbTabelle: true, quelle: null }, "tabelle_fortgesetzt");
    }
    return fertig({ meter: durchgehend.meter, vStufeKmh: durchgehend.vTabelleKmh, fristTabelleS: durchgehend.fristTabelleS, quelle: durchgehend.quelle }, "tabelle");
  }

  if (vKmh > vMax) return { fehler: "geschwindigkeit_ueber_grenze", vMaxKmh: vMax };
  const stufe = optionen.stufeKmh ?? STANDARD.stufeKmh;
  const vStufe = verfahren === "stufe" ? Math.ceil(vKmh / stufe - 1e-9) * stufe : vKmh;
  // Le millième retranché avant l'arrondi protège des restes binaires
  // (une valeur déjà ronde ne doit pas sauter à la dizaine suivante).
  return fertig({ meter: zehner((vStufe / 3.6) * fristS), vStufeKmh: vStufe, quelle: null }, verfahren === "stufe" ? "stufe" : "formel");
}

/**
 * La mesure cochée décide.
 * @param {"agl"|"ngl"} art
 * @param {number|null} massnahme  numéro de la mesure cochée dans le catalogue
 * @param {object} unter  sous-cases
 * @returns {{projektierung:boolean, art31:string, grund:string, verfahren:string, warnung:boolean, blatt:string|null} | {fehler:string}}
 *   projektierung : une feuille d'avertissement (système ou plan de postes) est due
 */
export function entscheidung(art, massnahme, unter = {}) {
  const r = verfahrenVon(art, massnahme, unter || {});
  if (r.fehler) return { fehler: r.fehler };
  const v = VERFAHREN[r.verfahren];
  return {
    projektierung: v.blatt === "warnsystem" || v.blatt === "postenplan",
    art31: v.art31, grund: `${art}_${r.verfahren}`, verfahren: r.verfahren, warnung: v.warnung, blatt: v.blatt,
  };
}

/**
 * Les 150 m de la RRil 132.0118 A08, Abschnitt 1 (13). La règle se décide sur la NATURE de la
 * voie, pas sur le nom du procédé (une voie voisine en mesure 5 avec Überwachungsposten porte la
 * même clé `handschalter_ueberwachung` que l'Arbeitsgleis n° 4) :
 *   - d'office : TWS mit Handschalter im nicht gesperrten Arbeitsgleis (Arbeitsgleis, mesure 4) ;
 *   - d'office : installation d'avertissement propre à une Großbaumaschine (réglage `maschineneigeneWarnanlage`) ;
 *   - jamais d'office pour le Handschalter d'une voie voisine.
 * `handschalterVerlaengerung` (true/false) force ou retire, et un Hinweis le dit.
 * @returns {{meter:number, grund:string|null, hinweise:string[]}}
 */
export function verlaengerung150(gleis, einschaltung, w) {
  const regel = gleis.art === "agl" && gleis.massnahme === 4 && einschaltung === "handschalter";
  const hinweise = [];
  let hand = regel;
  if (einschaltung === "handschalter" && w.handschalterVerlaengerung === true && !regel) { hand = true; hinweise.push("handschalter_150m_erzwungen"); }
  if (w.handschalterVerlaengerung === false && regel) { hand = false; hinweise.push("handschalter_150m_abgewaehlt"); }
  if (regel && hand) hinweise.push("handschalter_agl_aussenposten_verlaengerte_as", "handschalter_agl_sicherungsposten_berechnete_as");
  const maschine = Boolean(w.maschineneigeneWarnanlage);
  return { meter: hand || maschine ? w.maschinenWarnanlageM : 0, grund: maschine ? "maschineneigene_warnanlage" : hand ? (regel ? "handschalter_agl" : "handschalter_erzwungen") : null, regel, hinweise };
}

/**
 * Tout ce qui se calcule pour UNE voie : procédé, Räumzeit, Frist,
 * Annäherungsstrecke, et les alertes que les bornes officielles lèvent.
 * @returns {object | {fehler:string}}
 */
export function gleisRechnung(gleis, optionen = {}) {
  const e = entscheidung(gleis.art, gleis.massnahme, gleis.unter);
  if (e.fehler) return { fehler: e.fehler };
  const w = werteVon(optionen);
  const v = VERFAHREN[e.verfahren];
  const hinweise = [];
  const vHoch = Math.max(istZahl(gleis.vArbeitKmh) ? gleis.vArbeitKmh : 0, 0);
  if (!MIT_VORBILD.includes(e.verfahren)) hinweise.push("tabelle31_ohne_vorbild");
  if (e.verfahren === "absperrposten" && vHoch > w.vMaxAbsperrpostenKmh) hinweise.push("absperrposten_ueber_160");
  if (e.verfahren.startsWith("feste_absperrung")) {
    if (vHoch > 160) hinweise.push("feste_absperrung_ueber_160");
    else if (vHoch > 120) hinweise.push("feste_absperrung_121_160");
  }
  if (!v.warnung && e.verfahren !== "benachrichtigung") return { ...e, einschaltung: null, hinweise };

  const raeumzeit = istZahl(gleis.raeumzeitS) ? gleis.raeumzeitS : gleis.art === "agl" ? w.raeumzeitAglS : w.raeumzeitNglS;
  if (!istZahl(raeumzeit)) return { fehler: "raeumzeit_fehlt" };
  // Un Sicherheitszuschlag saisi pour la feuille de cette voie (dossier.js, blattWerte) passe devant.
  const zuschlag = istZahl(gleis.zuschlagS) ? gleis.zuschlagS : w.sicherheitszuschlagS;
  const frist = sicherheitsfrist(raeumzeit, zuschlag);
  if (gleis.art === "agl" && v.raeumzeitMax && raeumzeit > w[v.raeumzeitMax]) hinweise.push("raeumzeit_ueber_grenze");
  if (v.ueberwachung && (frist < w.fristMinUeberwachungspostenS || frist > w.fristMaxUeberwachungspostenS)) hinweise.push("frist_ausserhalb_ueberwachungsposten");
  const vOrt = istZahl(gleis.vZulKmh) ? gleis.vZulKmh : null;
  if (gleis.art === "agl" && e.art31 === "warnung" && Math.max(vOrt ?? 0, vHoch) > w.vMaxAglNichtGesperrtKmh) hinweise.push("agl_ueber_200_sperren");

  let einschaltung = v.einschaltung;
  if (einschaltung === "wahl") {
    einschaltung = ["handschalter", "technisch", "posten"].includes(optionen.einschaltungWahl) ? optionen.einschaltungWahl : null;
    if (!einschaltung) hinweise.push("einschaltung_waehlen");
  }

  // RRil 132.0118 A08 : sous 20 s sur une feuille de système d'avertissement, la condition
  // (15 s en radio bidirectionnelle, 10 s en câble seul, accord de la BzS) est à acquitter.
  if (v.blatt === "warnsystem" && einschaltung !== "posten" && zuschlag < A08_GRENZEN.zuschlagMinAtwsS.wert) hinweise.push("sicherheitszuschlag_unter_atws_minimum");
  // Note 2 du tableau 3.1 et A08 Abschnitt 1 (13) : les 150 m.
  const plus = verlaengerung150(gleis, einschaltung, w);
  hinweise.push(...plus.hinweise);
  if (plus.regel && zuschlag < A08_GRENZEN.handschalterAglZuschlagMinS.wert) hinweise.push("handschalter_agl_zuschlag_unter_15");
  const as = annaeherungsstrecke(gleis.vArbeitKmh, frist, {
    asVerfahren: w.asVerfahren, stufeKmh: w.stufeKmh, laVerfahren: w.laVerfahren, vOrtKmh: vOrt,
    zuschlagM: plus.meter, zuschlagGrund: plus.grund ?? null,
  });
  if (as.fehler) return { fehler: as.fehler };
  if (as.ausserhalbTabelle) hinweise.push("as_ausserhalb_tabelle");
  // La vitesse réduite ne vaut pour le calcul que si elle règne sur TOUTE
  // l'approche ; sinon c'est le tableau des Langsamfahrstellen (réglage).
  if (v.warnung && vOrt != null && vOrt > gleis.vArbeitKmh && w.laVerfahren !== "arbeitsstelle") hinweise.push("la_annaeherung_pruefen");
  // Le choix « posten » (mesure 2 de l'Arbeitsgleis) : des Sicherungsposten avertissent,
  // la feuille est un plan de postes, sans centrale ni Warngeber.
  const blatt = v.einschaltung === "wahl" && einschaltung === "posten" ? "postenplan" : e.blatt;
  return { ...e, blatt, einschaltung, raeumzeitS: raeumzeit, zuschlagS: zuschlag, fristS: frist, as, verlaengerungM: plus.meter, verlaengerungGrund: plus.grund, hinweise };
}

/**
 * Une colonne du tableau 3.1.
 * `null` = case laissée vide ; "entfällt" et "gestrichen" tels que le
 * formulaire les montre.
 */
export function spalte31(gleis, optionen = {}) {
  const r = gleisRechnung(gleis, optionen);
  if (r.fehler) return { fehler: r.fehler };
  const agl = gleis.art === "agl";
  const fa = agl ? "gestrichen" : "Nein";
  const leer = { raeumzeit: agl ? "entfällt" : null, zuschlag: "entfällt", frist: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein", arbeitsunterbrechung: "Nein" };
  if (r.art31 === "sperrung") return { sperrung: "Ja", festeAbsperrung: fa, ...leer };
  if (r.art31 === "feste_absperrung") return { sperrung: "Nein", festeAbsperrung: "Ja", ...leer };
  if (r.art31 === "absperrposten") return { sperrung: "Nein", festeAbsperrung: "Nein", ...leer };
  // Une voie voisine où l'on n'entre pas : la case Räumzeit reste vide,
  // comme sur les plans signés. Dans une voie de travail, elle se montre.
  const gerechnet = {
    raeumzeit: agl || r.raeumzeitS > 0 ? r.raeumzeitS : null,
    zuschlag: r.zuschlagS, frist: r.fristS, annaeherungsstrecke: r.as.meter,
  };
  if (r.art31 === "benachrichtigung") return { sperrung: "Nein", festeAbsperrung: fa, ...gerechnet, signal: "Nein", arbeitsunterbrechung: agl ? "Ja" : "Nein" };
  return {
    sperrung: r.art31 === "sperrung_warnung" ? "Ja" : "Nein",
    festeAbsperrung: r.art31 === "feste_absperrung_warnung" ? "Ja" : fa,
    ...gerechnet, signal: "Ja", arbeitsunterbrechung: agl ? "Ja" : "Nein",
  };
}

/**
 * Nombre de Warngeber pour une longueur à avertir. Deux comptages :
 *   "haus" (défaut de CETTE fonction, règle donnée par le propriétaire le 16.11.2026) : un tous
 *     les `abstandM` mètres (30 m, ou 27 m sur une machine), jamais moins d'un par direction ;
 *     elle redonne les feuilles signées (60 m à 30 m → 1 + 1 ; 400 m à 27 m → 7 + 7) ;
 *   "aufstellregel" (BahnPraxis B 7-8/2013, Abbildung 5) : ⌈L ÷ Abstand⌉ + 1 par chaîne.
 * Dans les deux cas le total est arrondi à la paire supérieure (autant par direction) : la
 * couverture peut donc DÉPASSER la longueur (90 m à 30 m → 3 → 2 + 2 = 4, soit 120 m).
 * `nachHausregel` et `nachAufstellregel` portent toujours les deux chiffres bruts.
 */
export function warngeberAnzahl(laengeM, abstandM = STANDARD.abstandWarngeberM, zaehlung = "haus") {
  if (typeof abstandM !== "number" || !(abstandM > 0)) return { fehler: "abstand_fehlt" };
  if (typeof laengeM !== "number" || !Number.isFinite(laengeM) || laengeM < 0) return { fehler: "laenge_fehlt" };
  const haus = Math.max(2, Math.floor(laengeM / abstandM + 1e-9));
  if (zaehlung !== "aufstellregel") {
    const jeRichtung = Math.ceil(haus / 2);
    return { gesamt: jeRichtung * 2, jeRichtung, abstandM, abdeckungM: jeRichtung * 2 * abstandM };
  }
  const regel = Math.max(2, Math.ceil(laengeM / abstandM - 1e-9) + 1);
  const jeRichtung = Math.ceil(regel / 2);
  return { gesamt: jeRichtung * 2, jeRichtung, abstandM, abdeckungM: jeRichtung * 2 * abstandM, zaehlung: "aufstellregel", nachAufstellregel: regel, nachHausregel: Math.ceil(haus / 2) * 2 };
}

/**
 * Règle du propriétaire (Vorgabe des Hauses, 16.11.2026) : nombre de Warngeber (« Box ») =
 * Annäherungsstrecke ÷ Abstand, arrondi à l'entier supérieur (420 m à 30 m → 14 ; à 27 m → 16).
 * Rend aussi les deux autres comptages quand la longueur du Warnbereich est connue.
 */
export function warngeberNachAnnaeherung(annaeherungsstreckeM, abstandM = STANDARD.abstandWarngeberM, laengeM = null, seiten = null) {
  if (typeof abstandM !== "number" || !(abstandM > 0)) return { fehler: "abstand_fehlt" };
  if (!istZahl(annaeherungsstreckeM) || annaeherungsstreckeM < 0) return { fehler: "annaeherungsstrecke_fehlt" };
  const gesamt = Math.max(1, Math.ceil(annaeherungsstreckeM / abstandM - 1e-9));
  const andere = istZahl(laengeM) && laengeM >= 0 ? warngeberAnzahl(laengeM, abstandM, "aufstellregel") : null;
  // Répartition par sens : la somme des deux est le total ; le côté à la plus longue AS
  // prend le Warngeber de plus quand le total est impair (`seiten` = { links, rechts } en m).
  const mehr = Math.ceil(gesamt / 2);
  const linksMehr = !seiten || !(seiten.rechts > seiten.links);
  return {
    gesamt, jeRichtung: mehr, richtung: { links: linksMehr ? mehr : gesamt - mehr, rechts: linksMehr ? gesamt - mehr : mehr }, abstandM, abdeckungM: gesamt * abstandM, zaehlung: "annaeherung", annaeherungsstreckeM,
    nachHausregel: andere && !andere.fehler ? andere.nachHausregel : null, nachAufstellregel: andere && !andere.fehler ? andere.nachAufstellregel : null,
  };
}

/** von/bis du SiPla (parfois dans le sens décroissant) → [klein, gross]. */
function bereich(gleis) {
  const a = kmZahl(gleis.kmVon);
  const b = kmZahl(gleis.kmBis);
  if (a == null || b == null) return null;
  return a <= b ? [a, b] : [b, a];
}

function ueberlappung(x, y) {
  return Math.min(x[1], y[1]) - Math.max(x[0], y[0]);
}

/**
 * Les feuilles d'avertissement d'un SiPla.
 *
 * - Comptent les voies dont le procédé avertit par un système ou par des
 *   postes (regelwerk.js) : voies voisines ET voies de travail.
 * - Voies bout à bout (la même voie physique qui change de nom ou de
 *   vitesse), même procédé : UNE feuille, une Annäherungsstrecke par côté.
 * - Voies parallèles : une feuille par voie, qui nomme la voie protégée.
 * - Le Beginn der Annäherungsstrecke s'éloigne de la zone, à chaque bout.
 * - `planKmAbsteigend` : sur le plan, les km décroissent de gauche à droite ;
 *   le grand km est alors à gauche.
 *
 * @param {Array<{art:string,name:string,kmVon:any,kmBis:any,massnahme:number,unter?:object,vArbeitKmh:number,vZulKmh?:number,raeumzeitS?:number}>} gleise
 * @returns {{blaetter: Array, hinweise: string[]} | {fehler: string, gleis?: string}}
 */
export function blaetter(gleise, optionen = {}) {
  const warn = [];
  for (const g of gleise) {
    const r = gleisRechnung(g, optionen);
    if (r.fehler) {
      // Une voie sans feuille ne doit pas empêcher celles des autres.
      const e = entscheidung(g.art, g.massnahme, g.unter);
      if (e.fehler || e.projektierung) return { fehler: r.fehler, gleis: g.name };
      continue;
    }
    if (!r.projektierung) continue;
    const b = bereich(g);
    if (!b) return { fehler: "km_fehlt", gleis: g.name };
    warn.push({
      name: g.name, art: g.art, klein: b[0], gross: b[1], as: r.as.meter, v: g.vArbeitKmh,
      verfahren: r.verfahren, einschaltung: r.einschaltung, blatt: r.blatt,
      raeumzeitS: r.raeumzeitS, zuschlagS: r.zuschlagS, fristS: r.fristS, quelle: r.as.quelle ?? null,
    });
  }
  warn.sort((x, y) => x.klein - y.klein || x.gross - y.gross);

  // Chaînes : une voie rejoint la chaîne si elle prolonge la dernière sans
  // la recouvrir, avec le même procédé ; sinon elle ouvre sa propre feuille.
  const ketten = [];
  for (const w of warn) {
    const kette = ketten.find((k) => {
      const letzte = k[k.length - 1];
      const u = ueberlappung([letzte.klein, letzte.gross], [w.klein, w.gross]);
      // Bout à bout = la suite de la MÊME voie : elle commence et finit plus loin, et ne recouvre
      // la précédente que d'une petite part de la plus courte des deux. Deux voies voisines qui
      // couvrent les mêmes km (chantier court ou ponctuel) sont parallèles : chacune sa feuille,
      // sinon un côté perdrait la distance de la voie la plus rapide.
      const kurz = Math.min(letzte.gross - letzte.klein, w.gross - w.klein);
      const nacheinander = w.klein > letzte.klein && w.gross > letzte.gross && kurz > 0 && Math.max(u, 0) <= kurz / 2;
      return letzte.art === w.art && letzte.verfahren === w.verfahren && letzte.einschaltung === w.einschaltung
        && nacheinander && u <= UEBERLAPPUNG_KETTE_KM && w.klein >= letzte.gross - UEBERLAPPUNG_KETTE_KM
        && w.klein - letzte.gross <= UEBERLAPPUNG_KETTE_KM;
    });
    if (kette) kette.push(w); else ketten.push([w]);
  }

  const hinweise = [];
  const liste = ketten.map((k) => {
    const erste = k[0];
    const letzte = k[k.length - 1];
    const kmKlein = erste.klein;
    const kmGross = letzte.gross;
    const seiteKlein = { km: kmKlein, annaeherungsstreckeM: erste.as, beginnKm: rund3(kmKlein - erste.as / 1000), gleis: erste.name };
    const seiteGross = { km: kmGross, annaeherungsstreckeM: letzte.as, beginnKm: rund3(kmGross + letzte.as / 1000), gleis: letzte.name };
    if (k.length > 1 && erste.as !== letzte.as) hinweise.push("annaeherungsstrecke_je_seite_verschieden");
    if (k.some((w) => w.as > Math.max(erste.as, letzte.as))) hinweise.push("hoehere_geschwindigkeit_im_inneren");
    const absteigend = Boolean(optionen.planKmAbsteigend);
    // La Frist la plus longue de la chaîne se montre ; chaque côté garde sa distance.
    const laengste = k.reduce((a, w) => (w.fristS > a.fristS ? w : a), erste);
    return {
      schutzgleise: k.map((w) => w.name),
      schutzgleisArt: erste.art,
      verfahren: erste.verfahren, einschaltArt: erste.einschaltung, blattArt: erste.blatt,
      kmKlein, kmGross,
      ausdehnungM: Math.round((kmGross - kmKlein) * 1000),
      links: absteigend ? seiteGross : seiteKlein,
      rechts: absteigend ? seiteKlein : seiteGross,
      raeumzeitS: laengste.raeumzeitS, zuschlagS: laengste.zuschlagS, fristS: laengste.fristS,
      quelle: erste.quelle,
    };
  });
  if (liste.length > 1) hinweise.push("mehrere_blaetter_schutzgleis_nennen");
  return { blaetter: liste, hinweise };
}
