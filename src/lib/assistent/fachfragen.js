// ============================================================
//  K3/fn-assistent — LES QUATRE MODULES DE LOT J/K SUR LE CHEMIN DE LA QUESTION.
//
//  `vergleichen.js`, `simulieren.js`, `anomalien.js` et `prozeduren.js`
//  existaient, testés, sans aucun importeur de production : l'assistant ne
//  pouvait ni comparer deux périodes (Wortlaut 340), ni simuler, ni nommer une
//  anomalie, ni mener une procédure. Ce fichier est leur porte : il LIT la
//  phrase, juge le droit, tire les faits du monde (`welt`) que l'hôte tient
//  déjà, appelle le module, et rend un résultat de la même forme que
//  `frageStellen` (`{ erkannt, frage, parameter, antwort | refus |
//  praezisierung }`). `formulierung.js` en fait des phrases (`fachsaetze.js`).
//
//  LECTURE SEULE, ET C'EST LA RÈGLE DE CE LOT : rien ici n'écrit. Pas de
//  stockage, pas de réseau, pas de journal. Les seuls gestes rendus sont des
//  NAVIGATIONS (ouvrir un écran), que l'écran de l'assistant exécute au clic
//  par sa porte `gehZu`, comme pour toutes les autres réponses. Une procédure
//  est MONTRÉE (où en est-on, quelle étape suit) ; elle n'est jamais menée.
//
//  CE QU'ELLE NE FAIT PAS NON PLUS : deviner. Une moitié de comparaison dont
//  le plan n'est pas chargé pour toute la période reste NON LUE (le module le
//  dit), un fait de procédure que l'hôte n'a pas lu reste « nicht geprüft ».
// ============================================================
import { ansichtenVon } from "../roles.js";
import { dayDate, isoDay, berlinTag, kwGibtEs, jahrOhneAngabe } from "../dates.js";   // T-07 : la KW existe-t-elle dans cette année — une règle, un fabricant
import { nkSichtbarFuer } from "../audit/nichtkonformitaeten.js";
import { lnWarteschlange } from "../../modules/ln/dossier.js";
import { wasFehlt } from "../../modules/zeitbefund/logic.js";
import { geschlosseneMonate } from "../../modules/abschluss/logic.js";
import * as wochenLots from "../planung/wochenLots.js";
import { zeitbefundeLesen, abschluesseLesen } from "./weltLeser.js";
import { vergleichen, MASS } from "./vergleichen.js";
import { simulieren, ART as SIM_ART } from "./simulieren.js";
import { anomalien } from "./anomalien.js";
import { prozedurStand, prozedurGeste, prozedurenFuer, prozedurVon } from "./prozeduren.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Texte réduit pour reconnaître : minuscules, sans accents ni tréma (ä → a). */
const norm = (s) => txt(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss")
  .replace(/[^a-z0-9\s.]/g, " ").replace(/\s+/g, " ").trim();

/** Les quatre familles que ce fichier porte. Les valeurs sont celles de
 *  `frage` dans les résultats des modules. */
export const FACH = Object.freeze({
  VERGLEICH: "vergleich", SIMULATION: "simulation", ANOMALIE: "anomalie", PROZEDUR: "prozedur",
});

const KEIN_RECHT = (ausgang) => ({
  code: "kein_recht", text: "Diese Frage ist für dein Profil nicht freigegeben.", ausgang,
});
const darfAnsicht = (k, ansicht, ausgang) =>
  (k && ansichtenVon(txt(k.drole)).includes(ansicht) ? null : KEIN_RECHT(ausgang));

// ------------------------------------------------------------
//  ① RECONNAÎTRE. Des mots précis, de peur d'avaler les questions que le
//  Faktenraum sait déjà (il passe APRÈS : ces verbes-ci sont étroits).
// ------------------------------------------------------------
const TRIGGER = Object.freeze([
  [FACH.SIMULATION, /\b(was ware wenn|was ware|was passiert wenn|was geschieht wenn|what if|what would happen|que se passerait|que se passe t il si|et si)\b/],
  [FACH.ANOMALIE, /\b(auffallig\w*|anomal\w*|ausreisser|ungewohnlich\w*|unusual|outlier\w*|inhabituel\w*|etrange\w*)\b/],
  [FACH.VERGLEICH, /\b(vergleich\w*|gegenuberstell\w*|compare\w*|comparer|compar\w+|compara\w*)\b/],
  [FACH.PROZEDUR, /\b(schritt fur schritt|prozedur\w*|procedure\w*|step by step|pas a pas|monatsabschluss|mitarbeiter aufnehmen|neuen mitarbeiter|lnw vorbereiten)\b/],
]);

export function fachFrageErkennen(text) {
  const n = norm(text);
  if (!n) return null;
  for (const [art, re] of TRIGGER) if (re.test(n)) return { art, n };
  return null;
}

const MONATE = Object.freeze([
  ["januar", "janvier", "january", "ocak", "styczen", "ianuarie"],
  ["februar", "fevrier", "february", "subat", "luty", "februarie"],
  ["marz", "mars", "march", "mart", "marzec", "martie"],
  ["april", "avril", "april", "nisan", "kwiecien", "aprilie"],
  ["mai", "mai", "may", "mayis", "maj", "mai"],
  ["juni", "juin", "june", "haziran", "czerwiec", "iunie"],
  ["juli", "juillet", "july", "temmuz", "lipiec", "iulie"],
  ["august", "aout", "august", "agustos", "sierpien", "august"],
  ["september", "septembre", "september", "eylul", "wrzesien", "septembrie"],
  ["oktober", "octobre", "october", "ekim", "pazdziernik", "octombrie"],
  ["november", "novembre", "november", "kasim", "listopad", "noiembrie"],
  ["dezember", "decembre", "december", "aralik", "grudzien", "decembrie"],
]);
const MONAT_NAME = Object.freeze(MONATE.map((m) => m[0].charAt(0).toUpperCase() + m[0].slice(1)));

const jetztVon = (welt) => {
  const j = welt && welt.jetzt ? new Date(welt.jetzt) : new Date();
  return Number.isNaN(j.getTime()) ? new Date() : j;
};
//  C2-JAHRESWECHSEL (23.12.2026) : sans Jahreszahl, c'est l'année la PLUS PROCHE de « jetzt ». Le 04.01.2027,
//  « Dezember » est décembre 2026 (pas décembre 2027, vide) ; « KW 53 » est la KW 53/2026, et le 28.12.2026
//  « KW 1 » est la KW 1/2027. À égale distance, l'année en cours.
const montagDerKw = (nr, jahr) => { const v = new Date(jahr, 0, 4, 12); v.setDate(v.getDate() - ((v.getDay() + 6) % 7) + (nr - 1) * 7); return v; };
const jahrDerKwOhneAngabe = (nr, jetzt) => { const j = jetzt.getFullYear();
  return [j, j - 1, j + 1].filter((x) => kwGibtEs(nr, x)).map((x) => ({ x, d: Math.abs(montagDerKw(nr, x) - jetzt) }))
    .reduce((a, b) => (a && a.d <= b.d ? a : b), null)?.x ?? null; };
const zwei = (n) => String(n).padStart(2, "0");

/** Un morceau de phrase → un côté de comparaison, ou `null`.
 *  `{ art:"monat", von, bis, titel }` | `{ art:"kw", … }` | `{ art:"ort", ort, titel }`. */
function seiteAus(roh, welt) {
  const n = norm(roh);
  if (!n) return null;
  const jm = /\b(20\d\d)\b/.exec(n);
  const genannt = jm ? Number(jm[1]) : null;
  for (let i = 0; i < MONATE.length; i++) {
    if (MONATE[i].some((w) => new RegExp(`\\b${w}\\b`).test(n))) {
      const jahr = genannt ?? jahrOhneAngabe(15, i + 1, jetztVon(welt));
      const letzter = new Date(jahr, i + 1, 0).getDate();
      return { art: "monat", titel: `${MONAT_NAME[i]} ${jahr}`, von: `${jahr}-${zwei(i + 1)}-01`, bis: `${jahr}-${zwei(i + 1)}-${zwei(letzter)}` };
    }
  }
  const kw = /\b(?:kw|woche|semaine|week|sem)\s*\.?\s*(\d{1,2})\b/.exec(n);
  if (kw) {
    const nr = Number(kw[1]);
    const jahr = genannt ?? jahrDerKwOhneAngabe(nr, jetztVon(welt));
    //  T-07 (audit transverse 11.11) — UNE KW QUE L'ANNÉE NE PORTE PAS N'EST
    //  PAS UNE KW. Seul l'intervalle 1..53 était contrôlé ; or 2025 n'a que 52
    //  semaines ISO, et « KW 53 2025 » glissait au lundi 29.12.2025, qui est la
    //  KW 1 de 2026. La comparaison portait donc sur une AUTRE semaine que
    //  celle de son propre titre « KW 53/2025 », et rien ne le disait.
    //  `faktenraum` posait déjà la question (S034-5) ; cette porte-ci, non.
    //  Sans semaine qui existe, la page n'est pas trouvée : on ne compare pas.
    if (!kwGibtEs(nr, jahr)) return null;
    const mo = montagDerKw(nr, jahr);
    const so = new Date(mo); so.setDate(mo.getDate() + 6);
    return { art: "kw", titel: `KW ${nr}/${jahr}`, von: isoDay(mo), bis: isoDay(so) };
  }
  const ort = txt(roh).replace(/^(?:den|die|das|dem|der|baustelle|chantier|site)\s+/i, "").replace(/[?!.]+$/, "").trim();
  return ort.length >= 3 ? { art: "ort", titel: ort, ort } : null;
}

// ------------------------------------------------------------
//  ② LIRE LE MONDE. Tout vient de `welt`, déjà tenu par l'hôte.
// ------------------------------------------------------------
const wochenVon = (welt) => (welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null);

/** Le plan couvre-t-il TOUS les jours de [von, bis] ? Sinon la moitié reste
 *  non lue : un mois à moitié chargé comparé à un mois entier est un faux. */
function jourListe(von, bis) {
  const out = [];
  const a = new Date(`${von}T12:00:00`), b = new Date(`${bis}T12:00:00`);
  for (let d = a; d <= b; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12)) out.push(isoDay(d));
  return out;
}
function abgedeckt(weeks, von, bis) {
  if (!weeks) return false;
  const da = new Set();
  for (const w of weeks) for (let d = 0; d < 7; d++) { const x = dayDate(w && w.monday, d); if (x) da.add(isoDay(x)); }
  return jourListe(von, bis).every((t) => da.has(t));
}

/** Une semaine SYNTHÉTIQUE, copie : seuls les jours de [von, bis] gardent leurs
 *  cellules de personnes (`perDay` vidé ailleurs). Le plan n'est pas touché. */
function wocheImZeitraum(weeks, von, bis, blockFilter = null) {
  const blocks = [];
  for (const w of weeks) {
    for (const b of (Array.isArray(w && w.blocks) ? w.blocks : [])) {
      if (!b || (blockFilter && !blockFilter(b))) continue;
      const nb = { ...b, days: Array.isArray(b.days) ? b.days.slice() : [], pers: [] };
      for (const p of (Array.isArray(b.pers) ? b.pers : [])) {
        const perDay = Array.from({ length: 7 }, (_, d) => {
          const x = dayDate(w.monday, d); const t = x ? isoDay(x) : "";
          return von && bis ? ((t >= von && t <= bis) ? ((p && p.perDay && p.perDay[d]) || {}) : {}) : ((p && p.perDay && p.perDay[d]) || {});
        });
        nb.pers.push({ ...(p || {}), perDay });
      }
      blocks.push(nb);
    }
  }
  return { blocks };
}

const ortPasst = (ort, text) => {
  const a = norm(ort), b = norm(text);
  return a.length >= 3 && b.includes(a);
};
const blockPasstOrt = (ort) => (b) => ortPasst(ort, `${txt(b.addr)} ${(Array.isArray(b.titles) ? b.titles : []).join(" ")}`);

/** Les écarts que CETTE personne voit — le même filtre que l'écran du registre. */
function sichtbareAbweichungen(kontext, welt) {
  if (!welt || !Array.isArray(welt.abweichungen)) return null;
  return nkSichtbarFuer(welt.abweichungen, {
    drole: txt(kontext && kontext.drole), person: (kontext && kontext.person) || null,
    schreibRechte: (kontext && kontext.schreibRechte) || null,
  });
}
const nkTag = (n) => berlinTag(txt(n && n.erfasstAm)) || txt(n && n.erfasstAm).slice(0, 10);

function massAus(n) {
  if (/\b(abweichung\w*|ecart\w*|deviation\w*|nichtkonformit\w*)\b/.test(n)) return MASS.ABWEICHUNGEN;
  if (/\b(ln|lnw|leistungsnachweis\w*|dossier\w*)\b/.test(n)) return MASS.LN;
  return MASS.STUNDEN;
}

const RECHT_ANSICHT = Object.freeze({ [MASS.STUNDEN]: "plan", [MASS.ABWEICHUNGEN]: "abweichungen", [MASS.LN]: "ln" });
const RECHT_AUSGANG = Object.freeze({
  plan: "Wer die Ansicht Wochenplan hat, kann sie stellen.",
  abweichungen: "Wer die Ansicht Abweichungen & Maßnahmen hat, kann sie stellen.",
  ln: "Wer die Ansicht Leistungsnachweise hat, kann sie stellen.",
});
// ------------------------------------------------------------
//  11.11.2026 (P083-F2 puis revue, wagon 2) — UN SUJET QUE CES FAMILLES NE
//  MESURENT PAS SE REFUSE, il ne se rabat pas sur les heures du plan.
//  `massAus` rend STUNDEN à tout ce qui n'est ni écart ni LN : « Was ist beim
//  Kraftstoff auffällig? » recevait « nichts sticht heraus · Quelle:
//  Wochenplan », « Vergleiche den Lohn Oktober mit September » les heures du
//  plan. Le refus ne vaut que si la phrase NE NOMME PAS elle-même une mesure
//  lue (« Sind die Stunden beim Tanklager Nord auffällig? » reste une question
//  d'heures), et les mots sont des mots entiers (un chantier « Tanklager » ou
//  « Materiallager » n'est pas un sujet).
// ------------------------------------------------------------
const GEMESSEN_WORT = /\b(stunden\w*|arbeitszeit\w*|heures?|hours?|abweichung\w*|ecart\w*|deviation\w*|nichtkonformit\w*|ln|lnw|leistungsnachweis\w*|dossier\w*)\b/;
const KRAFTSTOFF_WORT = /\b(kraftstoff\w*|tank|tanken|tank(?:beleg|anfrage|quittung|rechnung|karte|kosten|fullung)\w*|sprit\w*|diesel|benzin|carburant|fuel)\b/;
const FREMD_WORT = /\b(lohn|lohne|lohnkosten|gehalt|gehalter|kosten|umsatz|umsatze|material|materialien|urlaub|urlaube|krankheit\w*|krankmeldung\w*|fahrzeug|fahrzeuge|unterkunft|unterkunfte)\b/;
const NICHT_GEMESSEN = Object.freeze({
  kraftstoff_anomalie: "Auffälligkeiten beim Kraftstoff misst Josan noch nicht — gemessen werden nur die Stunden im Plan und die Abweichungen.",
  anomalie: "Auffälligkeiten dazu misst Josan noch nicht — gemessen werden nur die Stunden im Plan und die Abweichungen.",
  vergleich: "Das kann Josan noch nicht vergleichen — verglichen werden nur die Stunden im Plan, die Abweichungen und die Leistungsnachweise.",
});
/** `null`, ou le refus « nicht_gemessen » d'un sujet hors mesure. */
function fremdesThema(n, familie) {
  if (GEMESSEN_WORT.test(n)) return null;
  const kraftstoff = KRAFTSTOFF_WORT.test(n);
  if (!kraftstoff && !FREMD_WORT.test(n)) return null;
  const text = familie === FACH.ANOMALIE
    ? (kraftstoff ? NICHT_GEMESSEN.kraftstoff_anomalie : NICHT_GEMESSEN.anomalie) : NICHT_GEMESSEN.vergleich;
  return { code: "nicht_gemessen", text, ausgang: null };
}
const VERGLEICH_BEISPIEL = "Was soll ich vergleichen? Zum Beispiel: Vergleiche Oktober mit September.";

// ------------------------------------------------------------
//  ③ LES QUATRE RÉPONSES
// ------------------------------------------------------------
function vergleichFrage(n, text, kontext, welt) {
  const mass = massAus(n);
  const ansicht = RECHT_ANSICHT[mass];
  const refus = darfAnsicht(kontext, ansicht, RECHT_AUSGANG[ansicht]);
  const kopf = { erkannt: true, frage: FACH.VERGLEICH, spracheDerFrage: "de" };
  const fremd = fremdesThema(n, FACH.VERGLEICH);
  if (fremd) return { ...kopf, refus: fremd };
  if (refus) return { ...kopf, refus };

  // « Vergleiche X mit Y » : tout ce qui suit le verbe, coupé sur le premier lien.
  const rest = txt(text).replace(/^.*?(?:vergleich\w*|gegenuberstell\w*|compare\w*|comparer|compara\w*)\s*/i, "")
    .replace(/\b(?:die|der|das|den|dem)?\s*(stunden|abweichungen|leistungsnachweise?|ln)\b/gi, " ").trim();
  const teile = rest.split(/\s+(?:mit|und|gegen|zu|vs\.?|mit dem|with|avec|et|and|versus|contre)\s+/i).map((s) => s.trim()).filter(Boolean);
  const a = teile.length === 2 ? seiteAus(teile[0], welt) : null;
  const b = teile.length === 2 ? seiteAus(teile[1], welt) : null;
  if (!a || !b || a.art !== b.art || (a.art === "ort" && mass === MASS.LN)) {
    return { ...kopf, parameter: { mass }, fehlend: ["seiten"], praezisierung: VERGLEICH_BEISPIEL };
  }
  const weeks = wochenVon(welt);
  const sichtbar = mass === MASS.ABWEICHUNGEN ? sichtbareAbweichungen(kontext, welt) : null;
  const gesamt = mass === MASS.LN && weeks && welt.lnState && typeof welt.lnState === "object"
    ? lnWarteschlange(weeks, welt.lnState, { kunden: welt.kunden || null }) : null;

  const baue = (s) => {
    const out = { titel: s.titel };
    if (s.art === "ort") {
      if (mass === MASS.STUNDEN) out.week = weeks ? wocheImZeitraum(weeks, null, null, blockPasstOrt(s.ort)) : null;
      if (mass === MASS.ABWEICHUNGEN) out.passt = (nk) => ortPasst(s.ort, txt(nk && nk.ziel && nk.ziel.bezeichnung));
      return out;
    }
    const voll = abgedeckt(weeks, s.von, s.bis);
    if (mass === MASS.STUNDEN) out.week = voll ? wocheImZeitraum(weeks, s.von, s.bis) : null;
    if (mass === MASS.ABWEICHUNGEN) out.passt = (nk) => { const t = nkTag(nk); return t >= s.von && t <= s.bis; };
    if (mass === MASS.LN) {
      out.ln = voll && gesamt ? gesamt : null;
      out.passt = (d) => { const t = txt(d && d.zeitraum && d.zeitraum.von); return t >= s.von && t <= s.bis; };
    }
    return out;
  };
  const p = { mass, art: a.art === "ort" ? "ort" : "zeitraum", a: baue(a), b: baue(b), darf: true };
  const lesewelt = { ...welt, abweichungen: sichtbar, lnState: welt && welt.lnState };
  return { ...kopf, parameter: { mass, a: a.titel, b: b.titel }, antwort: vergleichen(p, lesewelt, wochenLots) };
}

/** Quelle de la semaine à simuler : celle que le texte nomme (KW), sinon celle
 *  qui contient « jetzt », sinon la première chargée. */
function wocheWaehlen(weeks, n, welt) {
  if (!weeks || !weeks.length) return null;
  const s = seiteAus(n, welt);
  const hat = (w, t) => { for (let d = 0; d < 7; d++) { const x = dayDate(w && w.monday, d); if (x && isoDay(x) === t) return true; } return false; };
  if (s && s.art === "kw") { const w = weeks.find((x) => hat(x, s.von)); if (w) return w; }
  const jetzt = welt && welt.jetzt ? new Date(welt.jetzt) : new Date();
  const heute = Number.isNaN(jetzt.getTime()) ? "" : isoDay(jetzt);
  return weeks.find((x) => hat(x, heute)) || weeks[0];
}

function simulationFrage(n, text, kontext, welt, woerter) {
  const kopf = { erkannt: true, frage: FACH.SIMULATION, spracheDerFrage: "de" };
  const refus = darfAnsicht(kontext, "plan", RECHT_AUSGANG.plan);
  if (refus) return { ...kopf, refus };
  const weeks = wochenVon(welt);
  const week = wocheWaehlen(weeks, n, welt);
  const ctxFuer = welt && typeof welt.ctxFuer === "function" ? welt.ctxFuer : null;
  const varianten = /\b(variante\w*|reihenfolge|strategie\w*|vorrang|alternativ\w*)\b/.test(n);
  if (varianten) {
    const r = wochenLots.variantenVergleich({ week, ctxFuer });
    return { ...kopf, parameter: { art: SIM_ART.VARIANTEN }, antwort: simulieren({ darf: true, art: SIM_ART.VARIANTEN, ergebnis: r }) };
  }
  // La personne : le plus long nom de la maison que la phrase contient.
  const personen = (woerter && Array.isArray(woerter.personen) ? woerter.personen : []).filter(Boolean);
  const hit = personen.filter((p) => norm(p).length >= 3 && n.includes(norm(p))).sort((x, y) => y.length - x.length)[0]
    || personen.filter((p) => norm(p).split(" ").some((w) => w.length >= 4 && new RegExp(`\\b${w}\\b`).test(n)))[0] || "";
  const r = wochenLots.wasWaereWenn({ week, ctxFuer, ohne: hit });
  return { ...kopf, parameter: { art: SIM_ART.OHNE_PERSON, ohne: hit || null },
    antwort: simulieren({ darf: true, art: SIM_ART.OHNE_PERSON, ergebnis: r }) };
}

function anomalieFrage(n, kontext, welt) {
  const kopf = { erkannt: true, frage: FACH.ANOMALIE, spracheDerFrage: "de" };
  const fremd = fremdesThema(n, FACH.ANOMALIE);
  if (fremd) return { ...kopf, refus: fremd };
  //  Une anomalie des LN n'est pas mesurée non plus (`anomalien` ne lit que les
  //  heures et les écarts) : la ramener aux heures du plan était le même faux.
  if (massAus(n) === MASS.LN && !/\b(stunden\w*|arbeitszeit\w*)\b/.test(n)) return { ...kopf, refus: { code: "nicht_gemessen", text: NICHT_GEMESSEN.anomalie, ausgang: null } };
  const mass = massAus(n) === MASS.ABWEICHUNGEN ? MASS.ABWEICHUNGEN : MASS.STUNDEN;
  const ansicht = RECHT_ANSICHT[mass];
  const refus = darfAnsicht(kontext, ansicht, RECHT_AUSGANG[ansicht]);
  if (refus) return { ...kopf, refus };
  const weeks = wochenVon(welt) || [];
  const sicht = mass === MASS.ABWEICHUNGEN ? sichtbareAbweichungen(kontext, welt) : null;
  // Une série = une valeur par semaine chargée. Un point non lisible est
  // NOMMÉ non lu (le module le compte), jamais ramené à zéro.
  const punkte = weeks.map((w) => {
    const von = isoDay(dayDate(w && w.monday, 0)), bis = isoDay(dayDate(w && w.monday, 6));
    const titel = `${von} – ${bis}`;
    if (mass === MASS.ABWEICHUNGEN) {
      if (!sicht) return { titel, gemessen: false, wert: null, grund: "abweichungen_ungelesen", quelle: "assistent/faktenraum.abweichungenAntwort" };
      const z = sicht.filter((nk) => { const t = nkTag(nk); return t >= von && t <= bis; }).length;
      return { titel, gemessen: true, wert: z, quelle: "assistent/faktenraum.abweichungenAntwort" };
    }
    const je = wochenLots.stundenJePerson(w);
    if (!je || !(je.minuten instanceof Map)) return { titel, gemessen: false, wert: null, grund: "plan_ungelesen", quelle: "planung/wochenLots.stundenJePerson" };
    if (je.ungemessen > 0) return { titel, gemessen: false, wert: null, grund: "stunden_unvollstaendig", quelle: "planung/wochenLots.stundenJePerson" };
    let m = 0; for (const v of je.minuten.values()) m += Number(v) || 0;
    return { titel, gemessen: true, wert: m, quelle: "planung/wochenLots.stundenJePerson" };
  });
  return { ...kopf, parameter: { mass }, antwort: anomalien({ mass, punkte, darf: true }) };
}


// ------------------------------------------------------------
//  LES FAITS DES PROCÉDURES, lus dans le monde, jamais devinés.
//  Un fait n'est posé que si sa source est LUE ET qu'elle dit quelque chose
//  du sujet ; sinon il reste ABSENT (= « nicht geprüft », avec sa source).
//   · lohn.ist_stunden_vollstaendig : `welt.zeitbefunde` (Zeitbefunde) du mois,
//     par `wasFehlt` ; aucun Zeitbefund ce mois-là = rien lu, donc absent.
//   · lohn.monat_geschlossen        : `welt.abschluesse` (carte du dépôt des
//     clôtures) par `geschlosseneMonate` ; carte absente = absent.
//  Tous les autres faits restent ABSENTS : les Abweichungen du Zeiterfassung et les
//  Nachweise du mois n'ont pas de source dans `welt` ; les faits « lnw.* » portent
//  sur UN dossier choisi (un dossier a toujours l'état « angefordert » : le lire
//  comme « vorbereitung angelegt » serait un faux vrai) ; « ma.* » sur UNE personne.
// ------------------------------------------------------------
/** Le mois d'une clôture : celui que la phrase nomme, sinon le mois d'AVANT « jetzt ». */
function monatDerProzedur(n, welt) {
  const s = seiteAus(n, welt);
  if (s && s.art === "monat") return s.von.slice(0, 7);
  const j = welt && welt.jetzt ? new Date(welt.jetzt) : new Date();
  const d = Number.isNaN(j.getTime()) ? new Date() : j;
  const v = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  return `${v.getFullYear()}-${zwei(v.getMonth() + 1)}`;
}

export function prozedurFaktenLesen(id, welt, monat) {
  const f = {};
  if (id === "lohn_monatsabschluss" && monat) {
    const zb = zeitbefundeLesen(welt).daten;
    if (zb) {
      const imMonat = zb.filter((z) => z && txt(z.tag).slice(0, 7) === monat);
      if (imMonat.length) f["lohn.ist_stunden_vollstaendig"] = !imMonat.some((z) => wasFehlt(z).includes("ist"));
    }
    const ab = abschluesseLesen(welt).daten;
    if (ab) f["lohn.monat_geschlossen"] = geschlosseneMonate(ab).includes(monat);
  }
  return f;
}

/** Où en est la lecture des sources asynchrones de la procédure ? */
function leseStandVon(id, welt) {
  if (id !== "lohn_monatsabschluss") return null;
  const st = [zeitbefundeLesen(welt).stand, abschluesseLesen(welt).stand];
  return st.includes("wird_gelesen") ? "wird_gelesen" : st.includes("fehlt") ? "fehlt" : "bereit";
}

/** Le profil a-t-il une procédure à mener ? (droit de la puce d'exemple) */
export const prozedurDarf = (k) => {
  const d = txt(k && k.drole);
  return d && prozedurenFuer(PROFIL_DER_PROZEDUR[d] || d).length > 0
    ? null : KEIN_RECHT("Diese Schrittfolge gehört zu einem anderen Profil.");
};
export const fachDarfPlan = (k) => darfAnsicht(k, "plan", RECHT_AUSGANG.plan);

const PROZEDUR_WAHL = Object.freeze([
  [/monatsabschluss|lohn/, "lohn_monatsabschluss"],
  [/mitarbeiter|aufnehm/, "mitarbeiter_aufnehmen"],
  [/\b(ln|lnw|leistungsnachweis\w*)\b/, "lnw_vorbereiten"],
]);

// Les procédures nomment leur profil `lohnbuchhaltung` et `ln_management`
// (`prozeduren.js`), la maison les appelle `lohn` et `lnb` (`roles.js`). On
// traduit ICI, sans toucher au module ni aux profils.
const PROFIL_DER_PROZEDUR = Object.freeze({ lohn: "lohnbuchhaltung", lnb: "ln_management" });

function prozedurFrage(n, kontext, welt) {
  const kopf = { erkannt: true, frage: FACH.PROZEDUR, spracheDerFrage: "de" };
  const drole = txt(kontext && kontext.drole);
  const eigene = prozedurenFuer(PROFIL_DER_PROZEDUR[drole] || drole);
  const genannt = (PROZEDUR_WAHL.find(([re]) => re.test(n)) || [])[1] || null;
  const id = genannt || (eigene.length === 1 ? eigene[0].id : null);
  // Le droit se juge avant toute lecture : une procédure d'un autre profil ne se montre pas.
  if (!drole || (id && !eigene.some((p) => p.id === id))) {
    return { ...kopf, refus: KEIN_RECHT("Diese Schrittfolge gehört zu einem anderen Profil.") };
  }
  if (!id) return { ...kopf, parameter: { prozedur: null }, antwort: { frage: FACH.PROZEDUR, gemessen: false, grund: "keine_prozedur", gesten: [] } };
  // Les faits se LISENT dans le monde déjà tenu (voir `prozedurFaktenLesen`) ;
  // ceux que l'hôte pose lui-même dans `welt.prozedurFakten` l'emportent.
  const monat = id === "lohn_monatsabschluss" ? monatDerProzedur(n, welt) : null;
  const fakten = { ...prozedurFaktenLesen(id, welt, monat),
    ...(welt && welt.prozedurFakten && typeof welt.prozedurFakten === "object" ? welt.prozedurFakten : {}) };
  const stand = prozedurStand(id, fakten);
  const g = prozedurGeste(stand);
  const erlaubt = ansichtenVon(drole);
  // Une porte, de navigation, vers une vue que CE profil possède ; jamais d'écriture.
  const gesten = g && erlaubt.includes(g.ziel)
    ? [{ id: "prozedur_oeffnen", art: "navigation", label: "Schritt öffnen", ziel: { view: g.ziel } }] : [];
  return { ...kopf, parameter: { prozedur: id },
    antwort: { frage: FACH.PROZEDUR, gemessen: true, stand, titel: prozedurVon(id).titel, monat, leseStand: leseStandVon(id, welt), gesten } };
}

/**
 *  La porte d'entrée. Rend `null` quand la phrase n'est pas de ces quatre
 *  familles (le Faktenraum continue alors comme avant).
 *
 *  @param woerter  `woerterDerWelt(welt)` : les personnes de la maison.
 */
export function fachFrageStellen(text, kontext = null, welt = null, woerter = null) {
  const erk = fachFrageErkennen(text);
  if (!erk) return null;
  const { art, n } = erk;
  const leer = { fehlend: [], praezisierung: null, refus: null, antwort: null, parameter: null };
  let r;
  if (art === FACH.VERGLEICH) r = vergleichFrage(n, text, kontext, welt);
  else if (art === FACH.SIMULATION) r = simulationFrage(n, text, kontext, welt, woerter);
  else if (art === FACH.ANOMALIE) r = anomalieFrage(n, kontext, welt);
  else r = prozedurFrage(n, kontext, welt);
  return { ...leer, ...r };
}
