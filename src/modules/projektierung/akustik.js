// ============================================================
//  PROJEKTIERUNG · AUDIBILITÉ DU SIGNAL D'AVERTISSEMENT (calcul pur)
//
//  regeln.js compte les Warngeber par écart fixe ; ce fichier demande si le
//  signal s'entend au poste de travail par-dessus le bruit des machines.
//
//  Le modèle : chaque Warngeber est une source ponctuelle en champ libre,
//      L(d) = L0 − k · log10(d / d0)      (k = 20, d0 = 1 m, paramètres)
//  la chaîne est posée à la distance e de l'axe de la voie de travail, un
//  Warngeber tous les 2a ; le poste le plus mal servi est à mi-distance de
//  deux Warngeber, donc à d = √(a² + e²). Le signal doit y dépasser le bruit
//  de la machine de la marge (3 dB(A), BG BAU C 432).
//
//  Ce modèle est PLUS FAVORABLE que le diagramme officiel (C 432) : sur les
//  deux exemples écrits de la BahnPraxis (126 dB(A)/30 m → 97 ; 116/20 m →
//  90) il couvre environ 1,5 à 1,7 dB de trop. `abgleich()` mesure cet écart
//  et le verdict « knapp » le rend visible : une réserve plus petite que
//  l'écart ne vaut pas preuve. Le calcul prépare la Projektierung ; il ne
//  remplace ni le diagramme du fabricant ni la Wahrnehmbarkeitsprobe.
// ============================================================
import { KATASTER_MASCHINEN, akustikParameter } from "./akustikDaten.js";
import { warngeberAnzahl } from "./regeln.js";
import { ABDECKUNG } from "./systeme.js";

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const rund = (x, stellen = 1) => (istZahl(x) ? Math.round(x * 10 ** stellen) / 10 ** stellen : null);
const ab = (x, stellen = 1) => Math.floor(x * 10 ** stellen + 1e-9) / 10 ** stellen;

/**
 * Niveau d'un Warngeber à la distance `dM`. En deçà de d0 le niveau nominal
 * reste (pas de gain en champ proche).
 * @returns {number|null}
 */
export function pegelInAbstand(pegelDbA, dM, { bezugsabstandM = 1, abnahmeJeDekadeDb = 20 } = {}) {
  if (!istZahl(pegelDbA) || !istZahl(dM) || dM < 0 || !(bezugsabstandM > 0)) return null;
  return pegelDbA - abnahmeJeDekadeDb * Math.log10(Math.max(dM, bezugsabstandM) / bezugsabstandM);
}

/** Somme énergétique de plusieurs niveaux : 10 · log10(Σ 10^(L/10)). */
export function pegelSumme(pegel) {
  const liste = (pegel || []).filter(istZahl);
  if (!liste.length) return null;
  return 10 * Math.log10(liste.reduce((s, l) => s + 10 ** (l / 10), 0));
}

/** Distance à laquelle le niveau tombe à `zielDbA` : d0 · 10^((L0 − Ziel)/k). */
export function abstandFuerPegel(pegelDbA, zielDbA, { bezugsabstandM = 1, abnahmeJeDekadeDb = 20 } = {}) {
  if (!istZahl(pegelDbA) || !istZahl(zielDbA)) return null;
  return bezugsabstandM * 10 ** ((pegelDbA - zielDbA) / abnahmeJeDekadeDb);
}

/**
 * Les `anzahl` Warngeber d'une chaîne, centrés sur la zone [0 ; laengeM] :
 * le premier et le dernier débordent d'un demi-écart quand anzahl × écart = longueur.
 */
export function ketteStandorte(laengeM, anzahl, abstandM) {
  if (!istZahl(laengeM) || !Number.isInteger(anzahl) || anzahl < 1 || !(abstandM > 0)) return [];
  return Array.from({ length: anzahl }, (_, i) => laengeM / 2 + (i - (anzahl - 1) / 2) * abstandM);
}

/**
 * Niveau du signal au point `xM` de l'axe de la voie de travail.
 * @param {{eM:number, summierung?:string, bezugsabstandM?:number, abnahmeJeDekadeDb?:number}} p
 * @returns {{pegelDbA:number, naechsterDbA:number, summeDbA:number}|null}
 */
export function pegelAmOrt(xM, standorte, pegelDbA, p = {}) {
  const e = istZahl(p.eM) ? p.eM : 0;
  const einzeln = (standorte || []).map((s) => pegelInAbstand(pegelDbA, Math.hypot(xM - s, e), p)).filter(istZahl);
  if (!einzeln.length) return null;
  const naechsterDbA = Math.max(...einzeln);
  const summeDbA = pegelSumme(einzeln);
  return { pegelDbA: p.summierung === "energetisch" ? summeDbA : naechsterDbA, naechsterDbA, summeDbA };
}

/** La courbe du niveau le long de [0 ; laengeM], un point par `schrittM`. */
export function pegelVerlauf(laengeM, standorte, pegelDbA, p = {}, schrittM = 1) {
  if (!(laengeM > 0) || !(schrittM > 0)) return [];
  const punkte = [];
  const n = Math.min(2000, Math.ceil(laengeM / schrittM - 1e-9));
  for (let i = 0; i <= n; i++) {
    const xM = Math.min(laengeM, i * (laengeM / n));
    const o = pegelAmOrt(xM, standorte, pegelDbA, p);
    if (o) punkte.push({ xM: rund(xM, 2), pegelDbA: o.pegelDbA });
  }
  return punkte;
}

// Niveau à mi-distance de deux Warngeber d'une chaîne régulière (±40 voisins).
function pegelMitte(abstandM, pegelDbA, p) {
  const standorte = Array.from({ length: 80 }, (_, i) => (i - 39.5) * abstandM);
  return pegelAmOrt(0, standorte, pegelDbA, p).pegelDbA;
}

/**
 * Écart maximal 2a des Warngeber pour que le signal tienne `erforderlichDbA`
 * à mi-distance. `erreichbar: false` = même serrée, la chaîne côté champ ne
 * suffit pas (la distance e à elle seule mange déjà le niveau).
 * @returns {{erreichbar:boolean, abstandM:number|null, begrenztM:number|null}}
 */
export function abstandMax(pegelDbA, erforderlichDbA, p = {}) {
  if (!istZahl(pegelDbA) || !istZahl(erforderlichDbA)) return { erreichbar: false, abstandM: null, begrenztM: null };
  const e = istZahl(p.eM) ? p.eM : 0;
  const grenze = istZahl(p.abstandDiagrammMaxM) ? p.abstandDiagrammMaxM : Infinity;
  let abstandM;
  if (p.summierung === "energetisch") {
    let lo = 1;
    let hi = 1000;
    if (pegelMitte(lo, pegelDbA, p) < erforderlichDbA) return { erreichbar: false, abstandM: 0, begrenztM: 0 };
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (pegelMitte(m, pegelDbA, p) >= erforderlichDbA) lo = m; else hi = m; }
    abstandM = lo;
  } else {
    const d = abstandFuerPegel(pegelDbA, erforderlichDbA, p);
    if (!(d > e) || d < (p.bezugsabstandM || 1)) return { erreichbar: false, abstandM: 0, begrenztM: 0 };
    abstandM = 2 * Math.sqrt(d * d - e * e);
  }
  return { erreichbar: true, abstandM: ab(abstandM), begrenztM: ab(Math.min(abstandM, grenze)) };
}

/**
 * L'écart entre ce modèle et les exemples ÉCRITS de la source (systeme.js :
 * ABDECKUNG). `abweichungDb` > 0 : le modèle couvre plus de bruit que la
 * source ne l'accorde. `maxDb` sert de zone « knapp ».
 */
export function abgleich(werte) {
  const zeilen = ABDECKUNG.map((b) => {
    const p = { ...werte, eM: b.eM };
    const modellDbA = pegelMitte(b.abstandM, b.pegelDbA, p) - werte.ueberStoerschallDb;
    return { pegelDbA: b.pegelDbA, abstandM: b.abstandM, eM: b.eM, quelleDbA: b.stoerschallDbA, modellDbA: rund(modellDbA, 2), abweichungDb: rund(modellDbA - b.stoerschallDbA, 2), quelle: b.quelle, stelle: b.stelle };
  });
  return { zeilen, maxDb: Math.max(0, ...zeilen.map((z) => z.abweichungDb)) };
}

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim();
/** La ligne du Störschallkataster qui porte exactement ce nom (ou une de ses variantes). */
export function katasterZeile(name) {
  const n = norm(name);
  if (!n) return null;
  return KATASTER_MASCHINEN.find((k) => norm(k.name) === n || k.name.split(/\s*\/\s*|\s+bzw\.\s+/).some((teil) => norm(teil) === n)) || null;
}

/**
 * Les machines présentes : celles de l'Abschnitt 1 du plan, puis celles
 * saisies au dossier. Un niveau de 0 ou absent = pas d'indication.
 */
export function maschinenVon(modell, eingabe) {
  const e = eingabe || {};
  const eigene = e.eigeneWarnanlage || {};
  const liste = [];
  for (const a of (modell && modell.abschnitte1) || []) {
    for (const m of a.maschinen || []) liste.push({ name: m.maschine || "", dbA: m.dbA, anzahl: m.anzahl, herkunft: "sipla" });
  }
  for (const m of e.maschinen || []) liste.push({ name: m.name || "", dbA: m.dbA, anzahl: m.anzahl, herkunft: "eingabe", eigeneWarnanlage: m.eigeneWarnanlage === true });
  return liste.map((m) => {
    const zeile = katasterZeile(m.name);
    return {
      name: m.name, anzahl: istZahl(m.anzahl) ? m.anzahl : null, herkunft: m.herkunft,
      dbA: istZahl(m.dbA) && m.dbA > 0 ? m.dbA : null,
      eigeneWarnanlage: m.eigeneWarnanlage === true || eigene[m.name] === true,
      katasterDbA: zeile ? zeile.dbA : null,
    };
  });
}

/**
 * LA FONCTION PRINCIPALE. L'audibilité, feuille par feuille.
 *
 * @param {object} modell   plan lu (abschnitte1[].maschinen[{anzahl, maschine, dbA}])
 * @param {object} plan     résultat de logic.js (blaetter[], arbeitsstelle, regelwerk)
 * @param {object} [eingabe] optionen.akustik :
 *   { maschinen:[{name, dbA, anzahl?, eigeneWarnanlage?}], eigeneWarnanlage:{[nom]:true},
 *     drittesGleis:boolean, pegelDbA:number, parameter:{…PARAMETER_AKUSTIK} }
 * @param {{haus?:object}} [umfeld] haus.akustik.parameter = réglages de la maison
 * @returns {{parameter:object, maschinen:object[], stoerschallDbA:number|null, erforderlichDbA:number|null,
 *            abgleich:object, blaetter:object[], hinweise:Array<{code:string, art:string}>}}
 */
export function akustik(modell, plan, eingabe, { haus } = {}) {
  const e = eingabe || {};
  const hausAkustik = (haus && haus.akustik) || {};
  const rw = akustikParameter(hausAkustik.parameter, e.parameter);
  const w = rw.werte;
  const hinweise = rw.verstoesse.map((v) => ({ code: v.code, art: "pruefen", parameter: v.parameter, wert: v.wert }));
  const melden = (code, mehr = {}, art = "pruefen") => hinweise.push({ code, art, ...mehr });

  const maschinen = maschinenVon(modell, e);
  for (const m of maschinen) {
    if (m.eigeneWarnanlage) continue;
    if (m.dbA == null) melden("akustik_maschine_ohne_pegel", { maschine: m.name });
    else if (m.katasterDbA != null && m.dbA < m.katasterDbA) melden("akustik_unter_kataster", { maschine: m.name, dbA: m.dbA, katasterDbA: m.katasterDbA });
  }
  const laut = maschinen.filter((m) => !m.eigeneWarnanlage && m.dbA != null).map((m) => m.dbA);
  if (e.drittesGleis === true) laut.push(w.stoerschallDrittesGleisDbA);
  const stoerschallDbA = laut.length ? Math.max(...laut) : null;
  const erforderlichDbA = stoerschallDbA == null ? null : stoerschallDbA + w.ueberStoerschallDb;
  const vergleich = abgleich(w);

  const ort = (plan && plan.arbeitsstelle) || {};
  const warnblaetter = ((plan && plan.blaetter) || []).filter((b) => b.blattArt === "warnsystem");
  const ergebnis = { parameter: rw, maschinen, stoerschallDbA, erforderlichDbA, abgleich: vergleich, blaetter: [], hinweise };
  if (!warnblaetter.length) return ergebnis;
  if (stoerschallDbA == null) melden("akustik_stoerschall_fehlt");
  else if (stoerschallDbA > w.stoerschallSpitzeFeldketteDbA) melden("akustik_spitze_ueber_feldkette", { stoerschallDbA, grenzeDbA: w.stoerschallSpitzeFeldketteDbA });

  for (const b of warnblaetter) {
    const gleis = (b.schutzgleise || []).join(" / ") || b.gleis || null;
    const wg = b.warngeber || {};
    const pegelDbA = istZahl(e.pegelDbA) ? e.pegelDbA : istZahl(b.warnsignalpegelDbA) ? b.warnsignalpegelDbA : null;
    const p = { ...w, eM: w.ketteAbstandGleisachseM };
    const zeile = { gleis, pegelDbA, abstandM: istZahl(wg.abstandM) ? wg.abstandM : null, anzahl: istZahl(wg.gesamt) ? wg.gesamt : null, eM: p.eM,
      laengeM: null, standorte: [], kurve: [], minPegelDbA: null, reserveDb: null, abstandMaxM: null, erreichbar: null, zusaetzlich: null, urteil: "offen" };
    ergebnis.blaetter.push(zeile);
    if (pegelDbA == null) { melden("akustik_pegel_fehlt", { gleis }); continue; }
    if (zeile.abstandM == null || zeile.anzahl == null) { melden("akustik_warngeber_fehlen", { gleis }); continue; }
    if (zeile.abstandM > w.abstandDiagrammMaxM) melden("akustik_abstand_ueber_diagramm", { gleis, abstandM: zeile.abstandM, grenzeM: w.abstandDiagrammMaxM });

    // La zone jugée : celle que la chaîne couvre, au plus l'Arbeitsstelle.
    const gedeckt = zeile.anzahl * zeile.abstandM;
    zeile.laengeM = istZahl(ort.laengeM) && ort.laengeM > 0 ? Math.min(ort.laengeM, gedeckt) : gedeckt;
    if (istZahl(ort.laengeM) && ort.laengeM > gedeckt + 1e-9) melden("akustik_kette_kuerzer_als_arbeitsstelle", { gleis, laengeM: ort.laengeM, abdeckungM: gedeckt }, ort.wandernd ? "info" : "pruefen");
    zeile.standorte = ketteStandorte(zeile.laengeM, zeile.anzahl, zeile.abstandM).map((x) => rund(x, 2));
    zeile.kurve = pegelVerlauf(zeile.laengeM, zeile.standorte, pegelDbA, p).map((k) => ({ xM: k.xM, pegelDbA: rund(k.pegelDbA, 2) }));
    zeile.minPegelDbA = zeile.kurve.length ? Math.min(...zeile.kurve.map((k) => k.pegelDbA)) : null;
    if (w.pegelAmOhrMaxDbA != null && pegelInAbstand(pegelDbA, p.eM, p) > w.pegelAmOhrMaxDbA) melden("akustik_pegel_am_ohr_zu_hoch", { gleis, grenzeDbA: w.pegelAmOhrMaxDbA });
    if (erforderlichDbA == null || zeile.minPegelDbA == null) continue;
    if (w.pegelAmOhrMinDbA != null && zeile.minPegelDbA < w.pegelAmOhrMinDbA) melden("akustik_pegel_am_ohr_zu_niedrig", { gleis, grenzeDbA: w.pegelAmOhrMinDbA });

    zeile.reserveDb = rund(zeile.minPegelDbA - erforderlichDbA, 2);
    const max = abstandMax(pegelDbA, erforderlichDbA, p);
    zeile.erreichbar = max.erreichbar;
    zeile.abstandMaxM = max.erreichbar ? max.begrenztM : null;
    if (zeile.reserveDb < 0) {
      zeile.urteil = "reicht_nicht";
      if (!max.erreichbar || max.begrenztM < 1) {
        zeile.erreichbar = false; zeile.abstandMaxM = null;
        melden("akustik_kollektiv_reicht_nicht", { gleis, pegelDbA, stoerschallDbA, erforderlichDbA });
      } else {
        const neu = warngeberAnzahl(zeile.laengeM, Math.max(1, Math.floor(max.begrenztM)));
        zeile.zusaetzlich = neu && !neu.fehler ? Math.max(0, neu.gesamt - zeile.anzahl) : null;
        melden("akustik_signal_reicht_nicht", { gleis, reserveDb: zeile.reserveDb, abstandM: zeile.abstandM, abstandMaxM: zeile.abstandMaxM, zusaetzlich: zeile.zusaetzlich });
      }
    } else if (zeile.reserveDb < vergleich.maxDb) {
      zeile.urteil = "knapp";
      melden("akustik_knapp", { gleis, reserveDb: zeile.reserveDb, modellDb: vergleich.maxDb });
    } else zeile.urteil = "reicht";
  }
  if (ergebnis.blaetter.some((z) => z.urteil !== "offen")) melden("akustik_wahrnehmbarkeitsprobe", {}, "info");
  return ergebnis;
}

export const AKUSTIK_CODES = Object.freeze([
  "akustik_parameter_unbekannt", "akustik_parameter_ausserhalb", "akustik_maschine_ohne_pegel", "akustik_unter_kataster",
  "akustik_stoerschall_fehlt", "akustik_spitze_ueber_feldkette", "akustik_pegel_fehlt", "akustik_warngeber_fehlen",
  "akustik_abstand_ueber_diagramm", "akustik_kette_kuerzer_als_arbeitsstelle", "akustik_pegel_am_ohr_zu_hoch", "akustik_pegel_am_ohr_zu_niedrig",
  "akustik_kollektiv_reicht_nicht", "akustik_signal_reicht_nicht", "akustik_knapp", "akustik_wahrnehmbarkeitsprobe",
]);
