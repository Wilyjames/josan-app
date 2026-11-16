// ============================================================
//  PROJEKTIERUNG · LES RÈGLES (calcul pur, ni réseau ni écran)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 4.1 à 4.4.
//  Chaque règle vient de la lecture de 23 Sicherungspläne signés ; les
//  bancs (__tests__/regeln.test.js) portent les nombres du corpus.
//
//  Trois décisions vivent ici :
//    1. la mesure cochée par la BzS → faut-il une Projektierung, et que
//       vaut la colonne du tableau 3.1 ;
//    2. la vitesse pendant les travaux (2.9, JAMAIS vzul 2.8) →
//       l'Annäherungsstrecke ;
//    3. les voies voisines en mesure 5 → la ou les feuilles, avec un
//       Beginn der Annäherungsstrecke PAR CÔTÉ.
//
//  Rien n'est deviné : une donnée absente rend un `fehler`, jamais un
//  nombre plausible.
// ============================================================

/** Les valeurs fixes de la maison (section 4.4). Elles iront dans une
 *  table de réglages ; d'ici là ce sont les valeurs par défaut. */
import { EINSCHALTUNG_HFE, WARNSIGNAL_WA2, ZENTRALE_BEI_DEN_VERSICHERTEN } from "./blattWortlaut.js";

export const STANDARD = Object.freeze({
  sicherheitszuschlagS: 25,
  raeumzeitS: 0,
  stufeKmh: 20,
  vMaxKmh: 160,
  warngeberJeRichtung: 1,
  abstandWarngeberM: 30,
  einschaltung: EINSCHALTUNG_HFE,
  warnsignal: WARNSIGNAL_WA2,
  warnsignalpegelDbA: 120,
  zentrale: ZENTRALE_BEI_DEN_VERSICHERTEN,
});

/** Deux voies voisines sont « bout à bout » si elles se recouvrent de moins
 *  que cette longueur (km) ; au-delà elles sont parallèles. */
const UEBERLAPPUNG_KETTE_KM = 0.05;

const rund3 = (x) => Math.round(x * 1000) / 1000;

/** « 71,440 » ou 71.44 → 71.44 ; tout le reste → null. */
export function kmZahl(wert) {
  if (typeof wert === "number") return Number.isFinite(wert) ? wert : null;
  if (typeof wert !== "string") return null;
  const t = wert.trim().replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

/** Sicherheitsfrist = Räumzeit + Sicherheitszuschlag. */
export function sicherheitsfrist(raeumzeitS = STANDARD.raeumzeitS, zuschlagS = STANDARD.sicherheitszuschlagS) {
  return raeumzeitS + zuschlagS;
}

/**
 * Annäherungsstrecke en mètres.
 * La vitesse monte au palier supérieur (20 km/h), passe en m/s, se multiplie
 * par la Frist, puis s'arrondit à la dizaine de mètres supérieure.
 * 110 → 840 et 150 → 1120 prouvent le palier (sans lui : 770 et 1050).
 */
export function annaeherungsstrecke(vKmh, fristS = sicherheitsfrist(), optionen = {}) {
  const stufe = optionen.stufeKmh ?? STANDARD.stufeKmh;
  const vMax = optionen.vMaxKmh ?? STANDARD.vMaxKmh;
  if (typeof vKmh !== "number" || !Number.isFinite(vKmh) || vKmh <= 0) {
    return { fehler: "geschwindigkeit_fehlt" };
  }
  if (vKmh > vMax) return { fehler: "geschwindigkeit_ueber_grenze", vMaxKmh: vMax };
  if (typeof fristS !== "number" || !Number.isFinite(fristS) || fristS <= 0) {
    return { fehler: "sicherheitsfrist_fehlt" };
  }
  const vStufe = Math.ceil(vKmh / stufe) * stufe;
  // Le millième retranché avant l'arrondi protège des restes binaires
  // (une valeur déjà ronde ne doit pas sauter à la dizaine suivante).
  const roh = (vStufe / 3.6) * fristS;
  const meter = Math.ceil((roh - 1e-6) / 10) * 10;
  return { meter, vStufeKmh: vStufe, fristS };
}

/**
 * La mesure cochée décide (section 4.1).
 * @param {"agl"|"ngl"} art
 * @param {number|null} massnahme  numéro de la mesure cochée dans le catalogue
 * @param {{hoechstens20?: boolean}} unter  sous-cases
 * @returns {{projektierung: boolean, art31: string, grund: string} | {fehler: string}}
 *   art31 : "sperrung" | "feste_absperrung" | "warnung" | "absperrposten"
 */
export function entscheidung(art, massnahme, unter = {}) {
  if (massnahme == null) return { fehler: "keine_massnahme_angekreuzt" };
  if (art === "agl") {
    if (massnahme === 1) return { projektierung: false, art31: "sperrung", grund: "agl_keine_fahrten" };
    if (massnahme === 2 && unter.hoechstens20) {
      return { projektierung: false, art31: "sperrung", grund: "agl_fahren_hoechstens_20" };
    }
    return { fehler: "agl_massnahme_ohne_regel" };
  }
  if (art === "ngl") {
    if (massnahme === 1) return { projektierung: false, art31: "sperrung", grund: "ngl_uv_sperrung" };
    if (massnahme === 2) return { projektierung: false, art31: "feste_absperrung", grund: "ngl_feste_absperrung" };
    if (massnahme === 5) return { projektierung: true, art31: "warnung", grund: "ngl_sipo_mit_handschalter" };
    if (massnahme === 8) return { projektierung: false, art31: "absperrposten", grund: "ngl_absperrposten" };
    // 3 et 4 (ATWS) : aucun exemple lu, donc aucune règle inventée.
    return { fehler: "ngl_massnahme_ohne_regel" };
  }
  return { fehler: "gleisart_unbekannt" };
}

/**
 * Une colonne du tableau 3.1.
 * `null` = case laissée vide ; "entfällt" et "gestrichen" tels que le
 * formulaire les montre.
 */
export function spalte31(gleis, optionen = {}) {
  const e = entscheidung(gleis.art, gleis.massnahme, gleis.unter);
  if (e.fehler) return { fehler: e.fehler };
  const fa = gleis.art === "agl" ? "gestrichen" : "Nein";
  const leer = { raeumzeit: gleis.art === "agl" ? "entfällt" : null, zuschlag: "entfällt", frist: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein", arbeitsunterbrechung: "Nein" };
  if (e.art31 === "sperrung") return { sperrung: "Ja", festeAbsperrung: fa, ...leer };
  if (e.art31 === "feste_absperrung") return { sperrung: "Nein", festeAbsperrung: "Ja", ...leer };
  if (e.art31 === "absperrposten") return { sperrung: "Nein", festeAbsperrung: "Nein", ...leer };
  const zuschlag = optionen.zuschlagS ?? STANDARD.sicherheitszuschlagS;
  const raeumzeit = optionen.raeumzeitS ?? STANDARD.raeumzeitS;
  const frist = sicherheitsfrist(raeumzeit, zuschlag);
  const as = annaeherungsstrecke(gleis.vArbeitKmh, frist, optionen);
  if (as.fehler) return { fehler: as.fehler };
  return {
    sperrung: "Nein", festeAbsperrung: "Nein", raeumzeit: null,
    zuschlag, frist, annaeherungsstrecke: as.meter, signal: "Ja", arbeitsunterbrechung: "Nein",
  };
}

/**
 * Nombre de Warngeber pour une longueur à avertir : un tous les `abstandM`
 * mètres (30 m, ou 27 m sur une machine), sans dépasser la longueur, et
 * jamais moins d'un par direction. Règle donnée par le propriétaire le
 * 16.11.2026 ; elle redonne les feuilles signées (60 m à 30 m → 1 + 1 ;
 * 400 m à 27 m → 7 + 7).
 */
export function warngeberAnzahl(laengeM, abstandM = STANDARD.abstandWarngeberM) {
  if (typeof abstandM !== "number" || !(abstandM > 0)) return { fehler: "abstand_fehlt" };
  if (typeof laengeM !== "number" || !Number.isFinite(laengeM) || laengeM < 0) return { fehler: "laenge_fehlt" };
  const gesamt = Math.max(2, Math.floor(laengeM / abstandM + 1e-9));
  const jeRichtung = Math.ceil(gesamt / 2);
  return { gesamt: jeRichtung * 2, jeRichtung, abstandM, abdeckungM: jeRichtung * 2 * abstandM };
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
 * Les feuilles de Projektierung d'un SiPla (section 4.3).
 *
 * - Seules les voies voisines en mesure 5 comptent.
 * - Voies bout à bout (la même voie physique qui change de nom ou de
 *   vitesse) : UNE feuille, une Annäherungsstrecke par côté.
 * - Voies parallèles : une feuille par voie, qui nomme la voie protégée.
 * - Le Beginn der Annäherungsstrecke s'éloigne de la zone, à chaque bout.
 * - `planKmAbsteigend` : sur le plan, les km décroissent de gauche à droite ;
 *   le grand km est alors à gauche.
 *
 * @param {Array<{art:string,name:string,kmVon:any,kmBis:any,massnahme:number,unter?:object,vArbeitKmh:number}>} gleise
 * @returns {{blaetter: Array, hinweise: string[]} | {fehler: string, gleis?: string}}
 */
export function blaetter(gleise, optionen = {}) {
  const zuschlag = optionen.zuschlagS ?? STANDARD.sicherheitszuschlagS;
  const raeumzeit = optionen.raeumzeitS ?? STANDARD.raeumzeitS;
  const frist = sicherheitsfrist(raeumzeit, zuschlag);
  const warn = [];
  for (const g of gleise) {
    const e = entscheidung(g.art, g.massnahme, g.unter);
    if (e.fehler) return { fehler: e.fehler, gleis: g.name };
    if (!e.projektierung) continue;
    const b = bereich(g);
    if (!b) return { fehler: "km_fehlt", gleis: g.name };
    const as = annaeherungsstrecke(g.vArbeitKmh, frist, optionen);
    if (as.fehler) return { fehler: as.fehler, gleis: g.name };
    warn.push({ name: g.name, klein: b[0], gross: b[1], as: as.meter, v: g.vArbeitKmh });
  }
  warn.sort((x, y) => x.klein - y.klein || x.gross - y.gross);

  // Chaînes : une voie rejoint la chaîne si elle prolonge la dernière sans
  // la recouvrir ; sinon elle ouvre sa propre feuille.
  const ketten = [];
  for (const w of warn) {
    const kette = ketten.find((k) => {
      const letzte = k[k.length - 1];
      const u = ueberlappung([letzte.klein, letzte.gross], [w.klein, w.gross]);
      return u <= UEBERLAPPUNG_KETTE_KM && w.klein >= letzte.gross - UEBERLAPPUNG_KETTE_KM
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
    return {
      schutzgleise: k.map((w) => w.name),
      kmKlein, kmGross,
      ausdehnungM: Math.round((kmGross - kmKlein) * 1000),
      links: absteigend ? seiteGross : seiteKlein,
      rechts: absteigend ? seiteKlein : seiteGross,
      raeumzeitS: raeumzeit, zuschlagS: zuschlag, fristS: frist,
    };
  });
  if (liste.length > 1) hinweise.push("mehrere_blaetter_schutzgleis_nennen");
  return { blaetter: liste, hinweise };
}
