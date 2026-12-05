// ============================================================
//  ZWILLING · « FUNKTION EINSTELLEN » (lot T7, M10-A8 04.12) — LE CALCUL. Clé `zwilling:funktion_regler_1204`
//  (zwillingFunktionRegler.js). AUS : ce fichier n'est jamais appelé.
//
//  CE QUE LE LOT AJOUTE (trou T7 du concept, Steuerung, ligne « Fonction ») :
//   · LE JUMEAU LIT LA RÈGLE D1 : qui porte une fonction un jour donné est demandé à `traegerAm` (traegerAm.js, la jumelle EXACTE
//     de tagesbericht_traeger_am) — titulaire présent, sinon le remplaçant de plus petit rang, lui-même présent ; fonction
//     partagée ; deux titulaires sans la case = conflit ; week-end et fériés RP. Une fonction dont le titulaire manque PASSE AU
//     REMPLAÇANT au lieu d'être comptée « sans porteur » (RAPPORT-QR §5.1) ;
//   · TITULAIRE ET REMPLAÇANT SIMULÉS : « wie eingetragen », « keine », ou « die Hauptperson von ‹Y› » — une ligne d'affectation
//     SIMULÉE, jamais écrite ; une personne n'est jamais nommée (on dit la fonction qu'elle tient) ;
//   · L'ABSENCE SIMULÉE : la ou les Hauptpersonen de la fonction manquent du jour J+ab pendant n jours — une fenêtre d'absence
//     simulée PAR PERSONNE : les autres fonctions de la même personne en sont touchées aussi (« Auch betroffen ») ;
//   · LA HÖCHSTLAST PRO TAG (le paramètre `kapazitaet` de T9, resté sans écran) : au plus n débuts d'étape par jour ouvré et par
//     fonction ; au-delà l'étape attend (file). Dossiers en cours : la file de ce fichier ; Abläufe en plus : l'option
//     `kapazitaet` de simuliereSignal (T9), telle quelle.
//  AVANT / APRÈS : « vorher » = les affectations telles qu'elles sont saisies, aucune absence, les Höchstlasten enregistrées ;
//  « nachher » = les hypothèses de la Leitung.
//
//  PUR : ni React, ni I/O, ni horloge (le jour est PASSÉ), ni écriture. Une source absente = « nicht gelesen », jamais « en
//  ordre » ni 0. Aucun nom, aucun e-mail, aucun identifiant de personne ne sort d'ici (les profil_id ne servent qu'à D1).
//  Aucune donnée de paie ; un lien de paie n'est jamais suivi (simNetz). Absences RÉELLES, « Kann nicht », comptes inactifs :
//  non lus par le Cockpit — dit dans les hypothèses, jamais devinés.
//  Fiche : docs/schalter/zwilling-funktion-regler-1204.md
// ============================================================
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { netzBauen, simuliereSignal } from "../../lib/zwilling/ablaufNetz.js";
import { werktagePlus } from "./ablauf.js";
import { traegerAm } from "./traegerAm.js";
import { simNetz, offeneJeFunktion, fristBegrenzt, kurzDatum, WAS_WAERE_TEXT, WAS_WAERE_MAX_TAGE, WAS_WAERE_MAX_SCHRITTE,
  WAS_WAERE_MAX_MEHR } from "./wasWaere.js";
import { motorLaeufe, komplettDraehte } from "./wasWaereKomplett.js";

/** La plus grande Höchstlast (celle du serveur, 20261204200900). 0 = aucune limite. */
export const FREGLER_MAX_LAST = 50;
/** Le calendrier D1 montré quand aucune absence n'est supposée : les n prochains jours ouvrés. */
export const FREGLER_KALENDER_TAGE = 10;
/** Jusqu'où D1 cherche un jour porté (jours calendaires) ; au-delà : « blockiert ». */
export const FREGLER_HORIZONT = 400;
export const BESETZUNG_WIE = "wie";
export const BESETZUNG_KEINE = "keine";
export const BESETZUNG_VON = "von:";

export const FREGLER_TEXT = Object.freeze({
  titel: "Funktion einstellen",
  ic: "👥",
  unter: "Höchstlast pro Tag, Hauptperson und Vertretung — erst durchspielen, dann übernehmen.",
  liste_traeger: "Wer trägt die Funktion (Regel wie im Betrieb)",
  liste_laufend: "Laufende Abläufe",
  liste_mehr: "Mehr Arbeit",
  liste_blockiert: "Blockiert oder verschoben",
  liste_auch: "Auch betroffen",
  liste_annahmen: "Annahmen",
  wie: "wie eingetragen",
  keine: "keine",
  nur_last: "Übernommen wird nur die Höchstlast. Hauptperson und Vertretung trägst du in Stamm › Zuordnungen ein.",
  motor_nicht: "Die Höchstlast bremst das Netz heute nicht: der Zwilling rechnet damit und zeigt sie an.",
  unveraendert: "Die Höchstlast ist unverändert — es gibt nichts zu übernehmen.",
  annahme_regel: "Ein Schritt beginnt erst, wenn seine Funktion für seine ganze Dauer getragen ist (Werktage, Feiertage RP).",
  annahme_echt: `Echte Abwesenheiten, « Kann nicht » und inaktive Konten: ${WAS_WAERE_TEXT.nicht_gelesen} — gerechnet wird mit den Zuordnungen und dem angenommenen Ausfall.`,
  annahme_last: "Höchstlast: so viele Schritte beginnt eine Funktion pro Werktag; die offenen Schritte von heute zählen mit.",
  annahme_getrennt: "Laufende Abläufe und zusätzliche Abläufe werden getrennt gerechnet (je eine eigene Warteschlange).",
});

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const FERTIG = new Set(["erledigt", "storniert"]);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const zahl = (v, min, max) => { if (v === "" || v == null) return null; const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : null; };
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const tag10 = (v) => { const t = text(v).slice(0, 10); return TAG.test(t) ? t : ""; };
const archiviert = (x) => !!x && (x.archiviert === true || !!x.archiviert_am);
const namen = (xs) => { const m = new Map(); for (const x of liste(xs)) if (x.id) m.set(x.id, x.name); return m; };
const endeText = (x) => (x === null ? "kein Ende (blockiert)" : kurzDatum(x));

const GRUND_TEXT = Object.freeze({
  unbesetzt: "kein Träger (weder Hauptperson noch Vertretung anwesend)",
  funktion_fehlt: "Funktion fehlt oder ist archiviert",
  ausfall: "Ausfall ohne Vertretung",
  konflikt: "zwei Hauptpersonen gleichzeitig, Funktion nicht geteilt",
});

// ------------------------------------------------------------
//  LA HÖCHSTLAST ENREGISTRÉE (réponse de netz_funktion_last_lesen)
// ------------------------------------------------------------

/** → { funktionId: n ≥ 1 } (les limites en vigueur), ou null quand la réponse n'est pas lisible (« nicht gelesen »). */
export function lastKarte(antwort) {
  if (!istObj(antwort) || antwort.fehler !== undefined || !Array.isArray(antwort.last)) return null;
  const k = {};
  for (const x of antwort.last) {
    const n = istObj(x) ? zahl(x.wert, 0, FREGLER_MAX_LAST) : null;
    if (n !== null && n >= 1 && text(x.funktion)) k[text(x.funktion)] = n;
  }
  return k;
}

/** L'état en vigueur d'UNE fonction : { wert (0 = aucune limite), version (0 = jamais réglée) } ; null = non lu. */
export function lastStand(antwort, funktionId) {
  if (!istObj(antwort) || antwort.fehler !== undefined || !Array.isArray(antwort.last)) return null;
  const x = antwort.last.find((y) => istObj(y) && text(y.funktion) === text(funktionId));
  const wert = x ? zahl(x.wert, 0, FREGLER_MAX_LAST) : 0;
  const version = x && Number.isInteger(x.version) && x.version >= 1 ? x.version : 0;
  return { wert: wert === null ? 0 : wert, version };
}

/** Le champ « Höchstlast » : "" = inchangée (null), sinon un entier 0–50 ; invalide = undefined. */
export function lastEingabe(v) {
  if (v === "" || v == null) return null;
  const n = zahl(text(v), 0, FREGLER_MAX_LAST);
  return n === null ? undefined : n;
}

/** Le choix « Hauptperson / Vertretung annehmen » : "wie" | "keine" | "von:<funktionId>" ; autre chose = null. */
export function besetzungWahl(v) {
  const t = text(v) || BESETZUNG_WIE;
  if (t === BESETZUNG_WIE || t === BESETZUNG_KEINE) return t;
  return t.startsWith(BESETZUNG_VON) && text(t.slice(BESETZUNG_VON.length)) ? t : null;
}

// ------------------------------------------------------------
//  LE MONDE DE D1 : les affectations saisies, plus les hypothèses (jamais écrites)
// ------------------------------------------------------------

/**
 * → { gelesen, welt, hinweise: [texte], abwesend: Set(profil), ausfall: { von, bis } | null }.
 * `annahme` { funktion, haupt, vertretung, ausfall: { von, bis } | null, stichtag } (toutes facultatives) : sans elle, le monde
 * tel qu'il est saisi. Affectations non lues (`zuordnungen` non tableau) : `gelesen: false`, `welt: null` (personne n'est bloqué).
 * Une ligne sans profil_id vaut une personne inconnue À ELLE (identité opaque `?:<n>`), comme le compte de T9.
 */
export function d1Welt({ zuordnungen = null, funktionen = null, annahme = null } = {}) {
  if (!Array.isArray(zuordnungen)) return { gelesen: false, welt: null, hinweise: [], abwesend: new Set(), ausfall: null };
  const fnMap = namen(funktionen);
  const fn = (id) => fnMap.get(id) || id;
  let zeilen = zuordnungen.map((z, i) => {
    if (!istObj(z) || !text(z.funktion_id)) return null;
    const art = text(z.art || z.rolle);
    if (art !== "haupt" && art !== "vertretung") return null;
    return { id: z.id ?? `z:${i}`, profil_id: z.profil_id == null || z.profil_id === "" ? `?:${i}` : z.profil_id, funktion_id: text(z.funktion_id), art,
      gueltig_ab: tag10(z.gueltig_ab) || "2026-01-01", gueltig_bis: tag10(z.gueltig_bis) || null,
      rang: Number.isInteger(z.rang) && z.rang >= 1 ? z.rang : null, archiviert: archiviert(z) };
  }).filter(Boolean);
  const welt = { zuordnungen: zeilen };
  if (Array.isArray(funktionen)) welt.funktionen = funktionen.filter((f) => f && f.id).map((f) => ({ id: f.id, geteilt: f.geteilt === true, archiviert: archiviert(f) }));
  const hinweise = [];
  const a = istObj(annahme) ? annahme : null;
  const fid = a ? text(a.funktion) : "";
  const stichtag = a && TAG.test(text(a.stichtag)) ? a.stichtag : null;
  const inKraft = (z, t) => !z.archiviert && z.gueltig_ab <= t && (!z.gueltig_bis || t <= z.gueltig_bis);
  const hauptVon = (y, t) => zeilen.filter((z) => z.funktion_id === y && z.art === "haupt" && inKraft(z, t))
    .sort((p, q) => p.gueltig_ab.localeCompare(q.gueltig_ab) || String(p.profil_id).localeCompare(String(q.profil_id)));
  if (fid && stichtag) {
    for (const art of ["haupt", "vertretung"]) {
      const wahl = besetzungWahl(a[art]);
      if (!wahl || wahl === BESETZUNG_WIE) continue;
      const wort = art === "haupt" ? "Hauptperson" : "Vertretung";
      let neu = null;
      if (wahl !== BESETZUNG_KEINE) {
        const y = text(wahl.slice(BESETZUNG_VON.length));
        const h = hauptVon(y, stichtag);
        if (!h.length) hinweise.push(`${fn(y)} hat am ${kurzDatum(stichtag)} keine Hauptperson — die angenommene ${wort} bleibt leer.`);
        else {
          if (h.length > 1) hinweise.push(`${fn(y)} hat mehrere Hauptpersonen — angenommen wird die zuerst eingetragene.`);
          neu = { id: `sim:${art}`, profil_id: h[0].profil_id, funktion_id: fid, art, gueltig_ab: "2026-01-01", gueltig_bis: null,
            rang: art === "vertretung" ? 1 : null, archiviert: false };
        }
      }
      zeilen = zeilen.filter((z) => !(z.funktion_id === fid && z.art === art));
      if (neu) zeilen.push(neu);
    }
    // la même personne titulaire ET remplaçante de la fonction : D1 la tient pour titulaire (aucun remplaçant de plus)
    welt.zuordnungen = zeilen;
  }
  const abwesend = new Set();
  let ausfall = null;
  if (fid && a && istObj(a.ausfall) && TAG.test(text(a.ausfall.von)) && TAG.test(text(a.ausfall.bis)) && a.ausfall.von <= a.ausfall.bis) {
    ausfall = { von: a.ausfall.von, bis: a.ausfall.bis };
    for (const z of zeilen) {
      if (z.funktion_id === fid && z.art === "haupt" && !z.archiviert && z.gueltig_ab <= ausfall.bis && (!z.gueltig_bis || ausfall.von <= z.gueltig_bis)) abwesend.add(z.profil_id);
    }
    welt.fenster = [...abwesend].map((p, i) => ({ id: `sim:fenster:${i}`, profil_id: p, von: ausfall.von, bis: ausfall.bis }));
  }
  return { gelesen: true, welt, hinweise, abwesend, ausfall };
}

/** Les jours ouvrés de `von` à `bis` inclus (au plus `max`). */
function werktage(von, bis, max = 400) {
  const out = [];
  let t = werktagePlus(von, 0);
  while (t && t <= bis && out.length < max) { out.push(t); t = werktagePlus(t, 1); }
  return out;
}

/**
 * Le juge d'une étape selon D1 : `pruefer(funktionId, beginn, faellig)` → { ab, grund?, vertreten? } (le contrat `verfuegbar` de
 * simuliereSignal). L'étape commence le premier jour ouvré à partir duquel la fonction est PORTÉE (titulaire ou remplaçant
 * présent) tous les jours ouvrés de sa durée ; `vertreten` : un remplaçant la porte au moins un de ces jours. Monde non lu :
 * personne n'est déclaré bloqué (`gelesen: false`).
 */
export function d1Pruefer(d1) {
  const gelesen = !!d1 && d1.gelesen === true && !!d1.welt;
  if (!gelesen) return { gelesen: false, pruefer: (fid, beginn) => ({ ab: beginn }), am: () => null };
  const { welt, abwesend, ausfall } = d1;
  // D1 ne lit que les lignes de SA fonction : un monde par fonction (mêmes fenêtres), même réponse, moins de lignes à filtrer
  const jeF = new Map();
  for (const z of welt.zuordnungen) { const l = jeF.get(z.funktion_id) || []; l.push(z); jeF.set(z.funktion_id, l); }
  const vomAusfall = new Set();
  for (const z of welt.zuordnungen) if (abwesend.has(z.profil_id)) vomAusfall.add(z.funktion_id);
  const cache = new Map();
  const am = (fid, tag) => {
    const k = `${fid}|${tag}`;
    if (cache.has(k)) return cache.get(k);
    const r = traegerAm(fid, tag, { ...welt, zuordnungen: jeF.get(fid) || [] });
    let out;
    if (!r || !r.inKraft) out = { frei: false, grund: "funktion_fehlt", art: "fehlt" };
    else if (r.art === "ungedeckt") {
      out = { frei: false, art: r.konflikt ? "konflikt" : "ohne",
        grund: r.konflikt ? "konflikt" : ausfall && tag >= ausfall.von && tag <= ausfall.bis && vomAusfall.has(fid) ? "ausfall" : "unbesetzt" };
    } else out = { frei: true, art: r.art, rang: r.rang, vertreten: r.art === "vertretung" };
    cache.set(k, out);
    return out;
  };
  const pruefer = (fid, beginn, faellig) => {
    let t = werktagePlus(beginn, 0);
    if (!t) return { ab: null, grund: "unbesetzt" };
    const laenge = Math.max(1, werktage(t, faellig && faellig >= t ? faellig : t, 366).length);
    const grenze = berlinTagPlus(t, FREGLER_HORIZONT);
    let grund = null;
    for (let runde = 0; runde < 200; runde += 1) {
      let letzter = null; let vertreten = false; let d = t;
      for (let i = 0; i < laenge; i += 1) {
        const x = am(fid, d);
        if (!x.frei) { letzter = d; if (!grund) grund = x.grund; if (x.grund === "funktion_fehlt") return { ab: null, grund: x.grund }; } else if (x.vertreten) vertreten = true;
        d = werktagePlus(d, 1);
      }
      if (letzter === null) return { ab: t, ...(vertreten ? { vertreten: true } : {}), ...(grund ? { grund } : {}) };
      t = werktagePlus(letzter, 1);
      if (t > grenze) break;
    }
    return { ab: null, grund: grund || "unbesetzt" };
  };
  return { gelesen: true, pruefer, am };
}

/** Le calendrier D1 d'une fonction sur une liste de jours ouvrés : combien portés par qui (on COMPTE). null = monde non lu. */
export function traegerTage(funktionId, tage, juge) {
  if (!juge || !juge.gelesen) return null;
  const z = { werktage: 0, haupt: 0, vertretung: 0, ohne: 0, konflikt: 0, fehlt: 0, rang: null };
  for (const t of liste(tage)) {
    const x = juge.am(funktionId, t);
    z.werktage += 1;
    z[x.art] = (z[x.art] || 0) + 1;
    if (x.art === "vertretung" && Number.isInteger(x.rang) && (z.rang === null || x.rang < z.rang)) z.rang = x.rang;
  }
  return z;
}

const traegerSatz = (z) => {
  if (!z) return WAS_WAERE_TEXT.nicht_gelesen;
  if (!z.werktage) return "kein Werktag im Zeitraum";
  if (z.fehlt === z.werktage) return "Funktion fehlt oder ist archiviert";
  const teile = [`Hauptperson ${z.haupt}`, `Vertretung ${z.vertretung}${z.vertretung && z.rang ? ` (Rang ${z.rang})` : ""}`, `ohne Träger ${z.ohne + z.konflikt + z.fehlt}`];
  return `${mehrzahl(z.werktage, "Werktag", "Werktage")} — ${teile.join(", ")}${z.konflikt ? " (zwei Hauptpersonen gleichzeitig, Funktion nicht geteilt)" : ""}`;
};

// ------------------------------------------------------------
//  LES DOSSIERS EN COURS (et les étapes suivies par le moteur) : le plan restant, jugé par D1, avec la file
// ------------------------------------------------------------

/** La file d'une fonction plafonnée, partagée par tous les dossiers d'un calcul (la règle de T9 : au plus n débuts par jour ouvré). */
function platzGeber(kapazitaet) {
  if (!istObj(kapazitaet) || !Object.keys(kapazitaet).length) return null;
  const belegt = new Map();
  return (fid, tag) => {
    const n = Math.floor(Number(kapazitaet[fid]));
    if (!Number.isFinite(n) || n < 1) return tag;
    let t = tag;
    for (let i = 0; i < 400 && (belegt.get(`${fid}|${t}`) || 0) >= n; i += 1) t = werktagePlus(t, 1);
    belegt.set(`${fid}|${t}`, (belegt.get(`${fid}|${t}`) || 0) + 1);
    return t;
  };
}

function planen(zeilen, heute, pruefer, platz) {
  const i0 = zeilen.findIndex((z) => !FERTIG.has(z.stand));
  if (i0 < 0) return null;
  let d = werktagePlus(heute, 0);
  const schritte = [];
  for (let i = i0; i < zeilen.length; i += 1) {
    const s = zeilen[i];
    if (i > i0 && FERTIG.has(s.stand)) continue;
    const frist = fristBegrenzt(s.frist_werktage);
    let beginn = d;
    const termin = i === i0 ? text(s.aufgabe && s.aufgabe.deadline).slice(0, 10) : "";
    let faellig = TAG.test(termin) && termin >= heute ? werktagePlus(termin, 0) : werktagePlus(beginn, frist);
    const v = pruefer(s.funktion_id, beginn, faellig) || {};
    const eintrag = { nr: s.nr, titel: text(s.titel), funktion_id: s.funktion_id };
    if (!v.ab) {
      schritte.push({ ...eintrag, stand: "blockiert", grund: v.grund || "unbesetzt" });
      for (const w of zeilen.slice(i + 1)) if (!FERTIG.has(w.stand)) schritte.push({ nr: w.nr, titel: text(w.titel), funktion_id: w.funktion_id, stand: "wartet" });
      return { ende: null, schritte };
    }
    let wartetBis = null;
    if (v.ab > beginn) { wartetBis = v.ab; beginn = v.ab; faellig = werktagePlus(beginn, frist); }
    let spaeter = false;
    if (platz) { const p = platz(s.funktion_id, beginn); if (p > beginn) { beginn = p; faellig = werktagePlus(beginn, frist); spaeter = true; } }
    schritte.push({ ...eintrag, stand: "geplant", tag: beginn, faellig, ...(v.vertreten === true ? { vertreten: true } : {}),
      ...(wartetBis ? { wartetBis, grund: v.grund || "unbesetzt" } : {}), ...(spaeter ? { last: true } : {}) });
    d = faellig;
  }
  return { ende: d, schritte };
}

function laufendRechnen(quellen, heute, pruefer, kapazitaet) {
  const platz = platzGeber(kapazitaet);
  let gezaehlt = 0; let gekappt = false;
  const plaene = [];
  for (const { kette, lage, motor } of quellen) {
    if (!kette || kette.abgebrochen) { plaene.push(null); continue; }
    const rest = WAS_WAERE_MAX_SCHRITTE - gezaehlt;
    if (rest <= 0) { gekappt = true; plaene.push(null); continue; }
    const teil = liste(lage).slice(0, rest);
    if (teil.length < liste(lage).length) gekappt = true;
    gezaehlt += teil.length;
    const modell = kette.kontext && kette.kontext.folge && kette.kontext.folge.modell;
    const name = (text(modell && modell.name) || "ein Ablauf") + (motor ? " (vom Netz verfolgt)" : "");
    const plan = planen(teil, heute, pruefer, platz);
    plaene.push(plan ? { ...plan, name } : null);
  }
  return { plaene, gekappt };
}

/** Les nombres d'un monde pour la fonction réglée (dossiers en cours). */
function zaehlen(plaene, fid) {
  const z = { schritte: 0, ablaeufe: 0, vertreten: 0, warten: 0, blockiert: 0, spaeter: 0, ende: null, ohneEnde: 0, andereGesperrt: 0 };
  for (const p of plaene) {
    if (!p) continue;
    const eigen = p.schritte.filter((s) => s.funktion_id === fid);
    for (const s of p.schritte) {
      if (s.funktion_id === fid) continue;
      if (s.stand !== "geplant" || s.wartetBis) z.andereGesperrt += 1;
    }
    if (p.ende === null) z.ohneEnde += 1; else if (!z.ende || p.ende > z.ende) z.ende = p.ende;
    if (!eigen.length) continue;
    z.ablaeufe += 1;
    for (const s of eigen) {
      z.schritte += 1;
      if (s.stand !== "geplant") z.blockiert += 1;
      else { if (s.vertreten) z.vertreten += 1; if (s.wartetBis) z.warten += 1; if (s.last) z.spaeter += 1; }
    }
  }
  return z;
}

// ------------------------------------------------------------
//  MEHR ARBEIT : n Abläufe de plus, jugés par D1, file `kapazitaet` de simuliereSignal (T9)
// ------------------------------------------------------------
function mehrRechnen({ netz, signal, am, pruefer, kapazitaet, fid }) {
  const r = simuliereSignal(netz, { signal, am, maxZeilen: WAS_WAERE_MAX_SCHRITTE, dauer: (s) => fristBegrenzt(s && s.frist_werktage),
    verfuegbar: pruefer, unter: true, folgeBlockiert: true, ...(istObj(kapazitaet) && Object.keys(kapazitaet).length ? { kapazitaet } : {}) });
  if (!r.gueltig) return null;
  const z = r.zeitlinie.slice(0, WAS_WAERE_MAX_SCHRITTE);
  const geplant = z.filter((x) => x.stand === "geplant");
  const starts = new Map();
  for (const x of geplant) if (x.funktion_id === fid) starts.set(x.tag, (starts.get(x.tag) || 0) + 1);
  const dauerhaft = z.filter((x) => x.stand === "blockiert").length;
  const wartend = z.filter((x) => x.stand === "wartet").length;
  return { r, z, schritte: geplant.length, eigen: geplant.filter((x) => x.funktion_id === fid).length,
    vertreten: geplant.filter((x) => x.funktion_id === fid && x.vertreten).length,
    ende: dauerhaft || wartend ? null : geplant.reduce((m, x) => (x.faellig && x.faellig > m ? x.faellig : m), r.am),
    planbarBis: geplant.reduce((m, x) => (x.faellig && x.faellig > m ? x.faellig : m), r.am),
    dauerhaft, wartend, zeitweise: r.blockiert.filter((b) => b.bis).length, starts,
    meisteStarts: [...starts.values()].reduce((m, n) => Math.max(m, n), 0),
    gekappt: !!r.gekappt || r.zeitlinie.length > z.length };
}

// ------------------------------------------------------------
//  LA SIMULATION : avant / après
// ------------------------------------------------------------

/**
 * Les réglages d'UNE fonction, joués par le jumeau. Entrées : `funktionId`, `last` ("" = inchangée | 0–50), `haupt` et
 * `vertretung` ("wie" | "keine" | "von:<funktionId>"), `ausfallAn` + `abTag` (0–60) + `tage` (1–60), `ablaufId` + `anzahl`
 * (0 = aucun Ablauf de plus, ≤ 50) ; `lastAntwort` = la réponse de netz_funktion_last_lesen (illisible : « nicht gelesen ») ;
 * `motor` = le verlauf lu par le client (undefined : pas demandé ; illisible : « nicht gelesen »).
 * → { gueltig, satz, listen: [{ art, titel, zeilen: [{ text }] }], nichtGelesen, zahlen, entwurf, ergebnis } | { gueltig: false, grund }.
 * `entwurf` / `ergebnis` : le brouillon fermé et le résumé chiffré pour netz_funktion_last_anwenden — null quand la Höchstlast
 * ne change pas ou que la valeur enregistrée n'a pas été lue (rien à reprendre).
 */
export function funktionSimulation({ modelle = null, funktionen = null, laufend = null, motor, zuordnungen = null, heute, lastAntwort = null,
  draehte = null, funktionId, last = "", haupt = BESETZUNG_WIE, vertretung = BESETZUNG_WIE, ausfallAn = false, abTag = 0, tage = 10,
  ablaufId = "", anzahl = 0 } = {}) {
  const fid = text(funktionId);
  if (!fid || !TAG.test(text(heute))) return { gueltig: false, grund: "eingabe" };
  const aktiv = Array.isArray(funktionen) ? funktionen.filter((f) => f && f.id && !archiviert(f)) : null;
  if (aktiv && !aktiv.some((f) => f.id === fid)) return { gueltig: false, grund: "eingabe" };
  const wHaupt = besetzungWahl(haupt); const wVert = besetzungWahl(vertretung);
  const lastNeu = lastEingabe(last);
  const mehrN = zahl(anzahl === "" || anzahl == null ? 0 : anzahl, 0, WAS_WAERE_MAX_MEHR);
  if (!wHaupt || !wVert || lastNeu === undefined || mehrN === null) return { gueltig: false, grund: "eingabe" };
  for (const w of [wHaupt, wVert]) {
    if (!w.startsWith(BESETZUNG_VON)) continue;
    const y = text(w.slice(BESETZUNG_VON.length));
    if (y === fid || (aktiv && !aktiv.some((f) => f.id === y))) return { gueltig: false, grund: "eingabe" };
  }
  let ausfall = null;
  if (ausfallAn) {
    const ab = zahl(abTag, 0, WAS_WAERE_MAX_TAGE); const dauer = zahl(tage, 1, WAS_WAERE_MAX_TAGE);
    if (ab === null || dauer === null) return { gueltig: false, grund: "eingabe" };
    const von = berlinTagPlus(heute, ab);
    ausfall = { von, bis: berlinTagPlus(von, dauer - 1), dauer };
  }
  const m = mehrN > 0 ? liste(modelle).find((x) => x.id === text(ablaufId) && !archiviert(x)) : null;
  if (mehrN > 0 && Array.isArray(modelle) && modelle.length && !m) return { gueltig: false, grund: "eingabe" };

  const fnMap = namen(funktionen);
  const fn = (id) => fnMap.get(id) || id;
  const f = fn(fid);
  const nichtGelesen = [];
  const gespeichert = lastKarte(lastAntwort);
  if (gespeichert === null) nichtGelesen.push("gespeicherte Höchstlast");
  const stand = lastStand(lastAntwort, fid);
  const kapVor = gespeichert || {};
  const wert = lastNeu === null ? (stand ? stand.wert : 0) : lastNeu;
  const kapNach = { ...kapVor };
  if (wert >= 1) kapNach[fid] = wert; else delete kapNach[fid];

  const stichtag = ausfall ? ausfall.von : werktagePlus(heute, 0);
  const weltVor = d1Welt({ zuordnungen, funktionen });
  const weltNach = d1Welt({ zuordnungen, funktionen, annahme: { funktion: fid, haupt: wHaupt, vertretung: wVert, ausfall, stichtag } });
  const jVor = d1Pruefer(weltVor); const jNach = d1Pruefer(weltNach);
  if (!jNach.gelesen) nichtGelesen.push("Besetzung");

  // ① qui porte la fonction (D1), jour par jour
  const periode = ausfall ? werktage(ausfall.von, ausfall.bis) : werktage(stichtag, werktagePlus(stichtag, FREGLER_KALENDER_TAGE - 1));
  const tVor = traegerTage(fid, periode, jVor); const tNach = traegerTage(fid, periode, jNach);
  const zeitraum = periode.length ? `${kurzDatum(periode[0])}–${kurzDatum(periode[periode.length - 1])}` : (ausfall ? `${kurzDatum(ausfall.von)}–${kurzDatum(ausfall.bis)}` : "");
  const traegerZeilen = [{ text: `Vorher (${FREGLER_TEXT.wie}, ohne Ausfall), ${zeitraum}: ${traegerSatz(tVor)}` },
    { text: `Nachher (angenommen), ${zeitraum}: ${traegerSatz(tNach)}` }];
  const auch = [];
  if (jVor.gelesen && jNach.gelesen && aktiv && periode.length) {
    for (const g of aktiv) {
      if (g.id === fid) continue;
      const a = traegerTage(g.id, periode, jVor); const b = traegerTage(g.id, periode, jNach);
      if (a.haupt === b.haupt && a.vertretung === b.vertretung && a.ohne === b.ohne && a.konflikt === b.konflikt) continue;
      auch.push({ text: `${g.name || g.id}: ${traegerSatz(b)} (vorher: Hauptperson ${a.haupt}, Vertretung ${a.vertretung}, ohne Träger ${a.ohne + a.konflikt}) — dieselbe Person fehlt dort auch` });
    }
  }

  // ② les dossiers en cours et les étapes suivies par le moteur
  const motorListe = motor === undefined ? undefined : motorLaeufe(motor, modelle);
  if (!Array.isArray(laufend)) nichtGelesen.push("laufende Abläufe");
  if (motorListe === null) nichtGelesen.push("vom Netz verfolgte Schritte");
  const quellen = [...liste(laufend).map((x) => ({ ...x, motor: false })), ...(motorListe || [])];
  const lVor = laufendRechnen(quellen, heute, jVor.pruefer, kapVor);
  const lNach = laufendRechnen(quellen, heute, jNach.pruefer, kapNach);
  const zVor = zaehlen(lVor.plaene, fid); const zNach = zaehlen(lNach.plaene, fid);
  const laufendZeilen = []; const gesperrt = [];
  lNach.plaene.forEach((p, i) => {
    const o = lVor.plaene[i];
    if (!p || !o) return;
    for (const s of p.schritte) {
      const wer = `${fn(s.funktion_id)}: ${s.titel || `Schritt ${s.nr}`} (${p.name})`;
      if (s.stand === "blockiert") gesperrt.push({ text: `${wer} — blockiert: ${GRUND_TEXT[s.grund] || GRUND_TEXT.unbesetzt}` });
      else if (s.stand === "wartet") gesperrt.push({ text: `${wer} — wartet auf einen blockierten Schritt` });
      else if (s.wartetBis) gesperrt.push({ text: `${wer} — kann erst am ${kurzDatum(s.wartetBis)} beginnen (${GRUND_TEXT[s.grund] || GRUND_TEXT.unbesetzt})` });
      else if (s.last) gesperrt.push({ text: `${wer} — beginnt wegen der Höchstlast erst am ${kurzDatum(s.tag)}` });
    }
    const eigen = p.schritte.filter((s) => s.funktion_id === fid);
    const vertretenNeu = eigen.filter((s) => s.vertreten).length;
    const vertretenAlt = o.schritte.filter((s) => s.funktion_id === fid && s.vertreten).length;
    if (p.ende === o.ende && vertretenNeu === vertretenAlt) return;
    const was = eigen.map((s) => s.titel || `Schritt ${s.nr}`).join(", ");
    laufendZeilen.push({ text: p.ende === o.ende ? `${p.name}: ${was} — die Vertretung übernimmt, Ende bleibt ${endeText(o.ende)}`
      : `${p.name}${was ? `: ${was}` : ""} — Ende ${endeText(o.ende)} → ${endeText(p.ende)}` });
  });

  // ③ mehr Arbeit
  let mehr = null;
  if (mehrN > 0) {
    if (!m) nichtGelesen.push("Abläufe");
    else {
      const kabel = Array.isArray(draehte) ? draehte : komplettDraehte();
      const basis = simNetz(modelle, kabel, { unter: true });
      const signal = `mehr:${m.id}`;
      const netz = netzBauen({ ablaeufe: basis.ablaeufe,
        verknuepfungen: [...basis.verknuepfungen, ...Array.from({ length: mehrN }, () => ({ art: "startet", von: signal, nach: m.id }))] });
      const am = werktagePlus(heute, 0);
      const vor = mehrRechnen({ netz, signal, am, pruefer: jVor.pruefer, kapazitaet: kapVor, fid });
      const nach = mehrRechnen({ netz, signal, am, pruefer: jNach.pruefer, kapazitaet: kapNach, fid });
      if (vor && nach) mehr = { vor, nach, name: m.name, am };
    }
  }

  // ④ les phrases
  const saetze = [];
  if (ausfall) {
    if (!tNach) saetze.push(`Wenn ${f} vom ${kurzDatum(ausfall.von)} bis ${kurzDatum(ausfall.bis)} fehlt: die Besetzung ist ${WAS_WAERE_TEXT.nicht_gelesen}.`);
    else if (!tNach.werktage) saetze.push(`Vom ${kurzDatum(ausfall.von)} bis ${kurzDatum(ausfall.bis)} liegt kein Werktag: der Ausfall ändert nichts.`);
    else if (!weltNach.abwesend.size) saetze.push(`${f} hat im Zeitraum keine Hauptperson: es fällt niemand aus. ${tNach.vertretung ? `Die Vertretung trägt die Funktion an ${tNach.vertretung} von ${mehrzahl(tNach.werktage, "Werktag", "Werktagen")}.` : `Die Funktion ist an ${mehrzahl(tNach.ohne + tNach.konflikt, "Werktag", "Werktagen")} ohne Träger.`}`);
    else if (tNach.vertretung === tNach.werktage) saetze.push(`Wenn ${f} vom ${kurzDatum(ausfall.von)} bis ${kurzDatum(ausfall.bis)} fehlt, trägt die Vertretung die Funktion an allen ${mehrzahl(tNach.werktage, "Werktag", "Werktagen")}.`);
    else if (tNach.vertretung > 0) saetze.push(`Wenn ${f} vom ${kurzDatum(ausfall.von)} bis ${kurzDatum(ausfall.bis)} fehlt, trägt die Vertretung die Funktion an ${tNach.vertretung} von ${mehrzahl(tNach.werktage, "Werktag", "Werktagen")}; an ${tNach.ohne + tNach.konflikt} ist sie ohne Träger.`);
    else saetze.push(`Wenn ${f} vom ${kurzDatum(ausfall.von)} bis ${kurzDatum(ausfall.bis)} fehlt, ist die Funktion an ${mehrzahl(tNach.ohne + tNach.konflikt, "Werktag", "Werktagen")} ohne Träger: keine Vertretung ist anwesend.`);
  } else if (tNach && tVor && (tNach.haupt !== tVor.haupt || tNach.vertretung !== tVor.vertretung || tNach.ohne !== tVor.ohne || tNach.konflikt !== tVor.konflikt)) {
    saetze.push(`Mit der angenommenen Besetzung ist ${f} in den nächsten ${mehrzahl(tNach.werktage, "Werktag", "Werktagen")} an ${tNach.haupt} von der Hauptperson, an ${tNach.vertretung} von der Vertretung getragen und an ${tNach.ohne + tNach.konflikt} ohne Träger.`);
  } else if (tNach && tNach.werktage && tNach.ohne + tNach.konflikt + tNach.fehlt > 0) {
    saetze.push(`${f} ist in den nächsten ${mehrzahl(tNach.werktage, "Werktag", "Werktagen")} an ${tNach.ohne + tNach.konflikt + tNach.fehlt} ohne Träger.`);
  }
  if (!Array.isArray(laufend) && !motorListe) saetze.push(`Laufende Abläufe: ${WAS_WAERE_TEXT.nicht_gelesen}.`);
  else if (!zNach.schritte) saetze.push(`In den laufenden Abläufen liegt kein offener Schritt bei ${f}.`);
  else {
    let s = `Laufende Abläufe: ${mehrzahl(zNach.schritte, "offener Schritt", "offene Schritte")} bei ${f} in ${mehrzahl(zNach.ablaeufe, "Ablauf", "Abläufen")}`;
    const teile = [];
    if (zNach.vertreten) teile.push(`${zNach.vertreten} übernimmt die Vertretung`);
    if (zNach.warten) teile.push(`${mehrzahl(zNach.warten, "wartet", "warten")} auf einen Träger`);
    if (zNach.spaeter) teile.push(`${mehrzahl(zNach.spaeter, "beginnt", "beginnen")} wegen der Höchstlast später`);
    if (zNach.blockiert) teile.push(`${mehrzahl(zNach.blockiert, "ist", "sind")} blockiert`);
    s += teile.length ? ` — ${teile.join(", ")}.` : ".";
    saetze.push(s);
  }
  if (Array.isArray(laufend) || motorListe) {
    const eV = zVor.ohneEnde ? "kein Ende absehbar" : zVor.ende ? kurzDatum(zVor.ende) : "—";
    const eN = zNach.ohneEnde ? "kein Ende absehbar" : zNach.ende ? kurzDatum(zNach.ende) : "—";
    if (zVor.ende || zNach.ende || zVor.ohneEnde || zNach.ohneEnde) saetze.push(eV === eN ? `Spätestes Ende der laufenden Abläufe: ${eN} (wie vorher).` : `Spätestes Ende der laufenden Abläufe: ${eV} → ${eN}.`);
  }
  const mehrZeilen = [];
  if (mehr) {
    const e = (x) => (x.ende === null ? `kein Ende absehbar (planbar bis ${kurzDatum(x.planbarBis)})` : kurzDatum(x.ende));
    saetze.push(`Mit ${mehrN} weiteren «${mehr.name}» ab ${kurzDatum(mehr.am)}: Ende ${e(mehr.vor) === e(mehr.nach) ? `${e(mehr.nach)} (wie vorher)` : `${e(mehr.vor)} → ${e(mehr.nach)}`}.`);
    mehrZeilen.push({ text: `Schritte zusammen: ${mehr.nach.schritte}, davon bei ${f}: ${mehr.nach.eigen}` + (mehr.nach.vertreten ? ` (${mehr.nach.vertreten} übernimmt die Vertretung)` : "") });
    if (wert >= 1) {
      const voll = [...mehr.nach.starts.values()].filter((n) => n >= wert).length;
      mehrZeilen.push({ text: `${f} beginnt höchstens ${mehrzahl(wert, "Schritt", "Schritte")} pro Werktag — an ${mehrzahl(voll, "Tag", "Tagen")} ausgeschöpft.` });
    } else if (mehr.nach.meisteStarts > 0) mehrZeilen.push({ text: `${f} ohne Höchstlast: bis zu ${mehrzahl(mehr.nach.meisteStarts, "Schritt beginnt", "Schritte beginnen")} am selben Tag.` });
    const n = mehr.nach.dauerhaft + mehr.nach.wartend + mehr.nach.zeitweise;
    if (n) mehrZeilen.push({ text: `${mehrzahl(mehr.nach.zeitweise, "Schritt wartet", "Schritte warten")} auf einen Träger, ${mehr.nach.dauerhaft} blockiert, ${mehr.nach.wartend} dahinter.` });
    if (mehr.nach.gekappt) mehrZeilen.push({ text: `Gerechnet bis ${WAS_WAERE_MAX_SCHRITTE} Schritte — der Rest ist nicht gezählt.` });
  }

  const annahmen = [];
  const wahlText = (w) => (w === BESETZUNG_WIE ? FREGLER_TEXT.wie : w === BESETZUNG_KEINE ? FREGLER_TEXT.keine : `die Hauptperson von ${fn(text(w.slice(BESETZUNG_VON.length)))}`);
  annahmen.push({ text: `Hauptperson von ${f}: ${wahlText(wHaupt)} · Vertretung: ${wahlText(wVert)}` });
  annahmen.push({ text: `Höchstlast von ${f}: ${wert >= 1 ? `${wert} pro Werktag` : "keine Grenze"}`
    + (stand ? ` (gespeichert: ${stand.wert >= 1 ? stand.wert : "keine Grenze"})` : ` (gespeichert: ${WAS_WAERE_TEXT.nicht_gelesen})`) });
  for (const h of weltNach.hinweise) annahmen.push({ text: h });
  annahmen.push({ text: FREGLER_TEXT.annahme_regel });
  annahmen.push({ text: FREGLER_TEXT.annahme_last });
  if (mehr) annahmen.push({ text: FREGLER_TEXT.annahme_getrennt });
  annahmen.push({ text: FREGLER_TEXT.annahme_echt });
  if (motorListe === null) annahmen.push({ text: `Vom Netz verfolgte Schritte: ${WAS_WAERE_TEXT.nicht_gelesen}` });
  else if (motorListe) annahmen.push({ text: `Vom Netz verfolgte Schritte: ${motorListe.length} offen (ohne die aus laufenden Abläufen)` });
  if (lNach.gekappt) annahmen.push({ text: `Gerechnet bis ${WAS_WAERE_MAX_SCHRITTE} Schritte — der Rest ist nicht gezählt.` });

  const listen = [{ art: "traeger", titel: FREGLER_TEXT.liste_traeger, zeilen: traegerZeilen }];
  if (laufendZeilen.length) listen.push({ art: "laufend", titel: FREGLER_TEXT.liste_laufend, zeilen: laufendZeilen });
  if (mehrZeilen.length) listen.push({ art: "mehr", titel: FREGLER_TEXT.liste_mehr, zeilen: mehrZeilen });
  if (gesperrt.length) listen.push({ art: "blockiert", titel: FREGLER_TEXT.liste_blockiert, zeilen: gesperrt });
  if (auch.length) listen.push({ art: "auch", titel: FREGLER_TEXT.liste_auch, zeilen: auch });
  listen.push({ art: "annahmen", titel: FREGLER_TEXT.liste_annahmen, zeilen: annahmen });

  const zahlen = { wert, alt: stand ? stand.wert : null, offen: zNach.schritte, ablaeufe: zNach.ablaeufe, vertreten: zNach.vertreten, warten: zNach.warten,
    spaeter: zNach.spaeter, blockiert: zNach.blockiert, ende_vorher: zVor.ohneEnde ? null : zVor.ende, ende_nachher: zNach.ohneEnde ? null : zNach.ende,
    ohne_ende_vorher: zVor.ohneEnde, ohne_ende_nachher: zNach.ohneEnde, traeger_vorher: tVor, traeger_nachher: tNach,
    mehr: mehr ? { anzahl: mehrN, ende_vorher: mehr.vor.ende, ende_nachher: mehr.nach.ende, schritte: mehr.nach.schritte, eigen: mehr.nach.eigen } : null };
  const aendert = !!stand && wert !== stand.wert;
  const entwurf = aendert ? { art: "funktion_last", funktion: fid, wert } : null;
  const ergebnis = aendert ? { art: "funktion_last", funktion: fid, wert, alt: stand.wert, von: text(heute), stichtag: text(heute),
    offen: zNach.schritte, ablaeufe: zNach.ablaeufe, spaeter: zNach.spaeter, warten: zNach.warten, blockiert: zNach.blockiert,
    ende_vorher: zahlen.ende_vorher, ende_nachher: zahlen.ende_nachher,
    haupt: wHaupt.startsWith(BESETZUNG_VON) ? "von" : wHaupt, vertretung: wVert.startsWith(BESETZUNG_VON) ? "von" : wVert,
    ausfall_tage: ausfall ? ausfall.dauer : 0, mehr: mehr ? mehrN : 0,
    ...(mehr ? { mehr_ende_vorher: mehr.vor.ende, mehr_ende_nachher: mehr.nach.ende } : {}) } : null;
  return { gueltig: true, satz: saetze.join(" "), listen, nichtGelesen, zahlen, entwurf, ergebnis, stand: stand ? stand.version : null,
    ...(ausfall ? { von: ausfall.von, bis: ausfall.bis } : {}) };
}

/** « Lage heute » : les étapes ouvertes de la fonction dans les dossiers en cours, face à la Höchstlast enregistrée. Aucun I/O. */
export function lageHeute({ laufend = null, funktionId, lastAntwort = null } = {}) {
  const offen = offeneJeFunktion(laufend);
  const stand = lastStand(lastAntwort, funktionId);
  const n = offen === null ? null : offen[text(funktionId)] || 0;
  const teile = [n === null ? `Offene Schritte heute: ${WAS_WAERE_TEXT.nicht_gelesen}` : `Offene Schritte heute: ${n}`];
  if (!stand) teile.push(`Höchstlast: ${WAS_WAERE_TEXT.nicht_gelesen}`);
  else if (stand.wert < 1) teile.push("Höchstlast: keine Grenze");
  else teile.push(`Höchstlast: ${stand.wert} pro Werktag` + (n ? ` — reicht für ${mehrzahl(Math.ceil(n / stand.wert), "Werktag", "Werktage")}` : ""));
  return { offen: n, wert: stand ? stand.wert : null, version: stand ? stand.version : null, text: teile.join(" · ") };
}

/** Une ligne de l'historique (netz_funktion_last_lesen.liste) → texte. Aucune personne : « von mir » ou rien. */
export function versionZeile(v, funktionen) {
  if (!istObj(v)) return "";
  const fnMap = namen(funktionen);
  const w = (n) => (Number.isInteger(n) && n >= 1 ? `${n} pro Tag` : "keine Grenze");
  const wann = kurzDatum(text(v.geaendert_am) ? berlinTag(v.geaendert_am) || "" : "");
  return `${wann ? `${wann} ` : ""}${fnMap.get(v.funktion) || text(v.funktion)}: ${w(v.alt)} → ${w(v.neu)}${v.art === "zurueck" ? " (zurückgesetzt)" : ""}`
    + (text(v.grund) ? ` — ${text(v.grund)}` : "") + (v.von_ich === true ? " · von mir" : "");
}
