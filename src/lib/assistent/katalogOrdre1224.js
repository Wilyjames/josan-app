// ============================================================
//  JOSAN · L'ORDRE DU CATALOGUE AVANT LA QUESTION (24.12.2026, ordre du Chef : Josan zu 100 %). Clé `josan:zwilling_eins_1223` (AUS : `null`).
//
//  Essayé dans la vraie app : 16 des 32 ordres du catalogue qui ouvrent un écran répondaient à côté, parce que la phrase était d'abord lue
//  comme une question (« Trag die fehlenden Stundensätze ein » → « Ist-Zeiten im Dezember: nichts offen »). Ici une phrase qui EST un ordre
//  du catalogue, mot pour mot ou dite un peu autrement, se reconnaît d'abord. Une vraie question ne l'est jamais. Pur : rien n'est lu ni écrit.
// ============================================================
import { tagesFrage, ohneBitte } from "./tagesFrage1225.js";
import { fragenAn } from "./wissen/fragen/schalter.js";
import { normalisieren } from "./lesehilfe.js";
import { SMART_KATALOG, ART } from "../smart/katalog.js";
import { KATALOG_AUFTRAG_1219 } from "./auftragKatalog1219.js";
import { JE_SCHIRM } from "../klareWorte1225.js"; import { ansichtenVon } from "../roles.js"; import { kolonneSatz } from "./kolonneSatz1224.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const FRAGE = /^(?:wer|wen|wem|wessen|was|welche[rsnm]?|wie|wo|wohin|woher|wann|warum|wieso|gibt|ist|sind|hat|haben|habe|kann|konnen|darf|muss)$/;
const NEIN = /\b(?:nicht|nie|kein\w*|niemals)\b/iu;
const FUELL = new Set("bitte mal jetzt noch der die das den dem des ein eine einen einem einer eines ich du mir mich uns wir will mochte sollst kannst mochten und oder fur von vom zu zum zur auf an am in im mit ohne uber nach seiner seinem seine ihre ihrer ihren sein aus statt gegen josan wily willy heute sind ist nicht".split(" "));
const PARTIKEL = new Set(["ein", "an", "vor", "zu", "ab", "aus", "hoch", "fest", "zusammen", "zuruck", "nach", "um", "bei"]);
/** « Trag … ein » et « … eintragen » : un seul verbe ; « Such », « Suche », « suchen » : un seul mot. */
const stamm = (w) => { let s = w; for (let i = 0; i < 3; i += 1) { const k = s.replace(/(?:ungen|ung|ens|en|es|er|em|e|n|s|t)$/u, ""); if (k.length < 4) break; s = k; } return s.slice(0, 9); };
function worte(text) {
  const l = normalisieren(txt(text)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean); if (!l.length) return [];
  const p = l.at(-1); const kopf = l.findIndex((w) => !FUELL.has(w));
  const m = kopf >= 0 && l.length > 1 && PARTIKEL.has(p) && kopf < l.length - 1 ? [...l.slice(0, kopf), p + l[kopf], ...l.slice(kopf + 1, -1)] : l;
  return [...new Set(m.filter((w) => !FUELL.has(w)).map((w) => stamm(w.replace(new RegExp(`^(${[...PARTIKEL].join("|")})zu(?=[a-z]{4,}en$)`), "$1"))))];
}
let _index = null;
const index = () => (_index = _index || SMART_KATALOG.filter((e) => e.art === ART.AUFTRAG && e.ansicht && e.id !== "dok-a3").map((e) => ({ e, k: worte(e.satz).join(" "), w: worte(e.satz) })));

/** L'ordre du catalogue que dit cette phrase : { id, satz, regel, genau }, sinon `null`. */
export function katalogOrdre(text) {
  if (!fragenAn()) return null; const t = txt(text); if (tagesFrage(t) || ohneBitte(t)) return null; if (!t || t.length > 200 || /\?\s*$/u.test(t) || kolonneSatz(t)) return null;
  const erstes = normalisieren(t).split(/[^a-z0-9]+/).filter(Boolean)[0]; if (!erstes || FRAGE.test(erstes)) return null;
  const auf = schirmWort(t) || knopfWort(t); if (auf) return auf; const w = worte(t); if (w.length < 2) return null; const k = w.join(" ");
  const neinSatz = NEIN.test(t); if (neinSatz && !index().some((x) => NEIN.test(x.e.satz) && x.w.every((y) => w.includes(y)))) return null;   // « … bitte nicht … » n'est jamais l'ordre
  const fertig = (x, genau) => ({ id: x.e.id, satz: x.e.satz, ansicht: x.e.ansicht, regel: KATALOG_AUFTRAG_1219[x.e.id] || null, genau });
  const da = index().find((x) => x.k === k); if (da) return fertig(da, true);
  const l = index().map((x) => { const n = x.w.filter((y) => w.includes(y)).length; return { x, n, ab: n / x.w.length, zu: n / w.length }; }).filter((y) => y.n >= 2 && (w.length > 2 || w.includes(y.x.w[0])) && (y.ab >= 0.75 && y.zu >= 0.6 || y.ab >= 0.6 && y.zu === 1)).sort((a, b) => b.ab + b.zu - a.ab - a.zu);
  return l.length && (l.length === 1 || l[0].ab + l[0].zu > l[1].ab + l[1].zu) ? fertig(l[0].x, false) : null;
}

/** Les noms du menu (NAVG, legacy/App.jsx) : une carte dit QUEL écran s'ouvre. */
export const SCHIRM_NAME = Object.freeze({
  todos: "Meine Aufgaben", entscheidungen: "Entscheidungen", todosall: "Alle Aufgaben", koord: "Koordination", ziele: "Ziele", plan: "Wochenplan", unbest: "Offene Bestätigungen", abwesenheiten: "Abwesenheiten", antr: "Anträge", durchfuehrung: "Durchführung", msgs: "Mitteilungen", wa: "WhatsApp", ln: "Leistungsnachweise", postfach: "Baustellen-Postfach", datencenter: "Datencenter",
  dokumentation: "Dokumentation", dokumente: "Dokumente & Befähigungen", schulungen: "Schulungen", urlaubverw: "Urlaub", bestaetigungen: "Bestätigungen", kosten: "Kosten", psakleidung: "PSA & Kleidung", medizinisch: "Medizin. Unterlagen", stamm: "Stammdaten", speicher: "Speicher", lohnauto: "Lohn (automatisch)", lohn: "Lohnabrechnungen", lohnmonat: "Lohn-Monat", loehne: "Stundenlöhne",
  material: "Material", matverfolgung: "Material-QR", fuel: "Kraftstoff", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", fzliste: "Fahrzeugliste", fzzuord: "Auto ↔ Mitarbeiter", fzprotokoll: "Übergabe-Protokolle", fzpostfach: "Fahrzeugpostfach", fzfuehrerschein: "Führerscheine", fzadac: "ADAC", fzwartung: "TÜV & Wartung", fzereignis: "Ereignisse", fzfahrten: "Fahrten je Fahrzeug", fzversicherung: "Versicherung", fzkosten: "Kfz-Kosten",
  berichte: "Berichte", rentab: "Rentabilität je Baustelle", statzuord: "Kosten-Zuordnung", finanzen: "Kosten & Erlöse", projekte: "Projekte & Nachträge", qmcockpit: "QM-Übersicht", abweichungen: "Abweichungen & Maßnahmen", notation: "Notation",
});

/** D'autres mots pour le même écran, comme on les dit. */
const AUCH = Object.freeze({ plan: ["Plan", "Dienstplan", "Einsatzplan"], fzliste: ["Fahrzeuge", "Fuhrpark", "Autos"], todos: ["Aufgaben"], ln: ["LN", "LNW"], msgs: ["Nachrichten"], projekte: ["Projekte", "Nachträge", "Projekt"], fuel: ["Tanken"], stamm: ["Personal", "Mitarbeiter"], dokumente: ["Dokumente"], qmcockpit: ["Qualität"], finanzen: ["Finanzen", "Erlöse"], unbest: ["Unbestätigt"], rentab: ["Rentabilität"], statzuord: ["Kostenzuordnung"], abweichungen: ["Abweichungen", "Maßnahmen"], lohn: ["Lohn", "Löhne"], lohnauto: ["Lohnabzüge", "Abzüge", "Lohnabzug"], loehne: ["Stundensätze", "Stundenlohn", "Lohnsätze"], fzprotokoll: ["Protokolle"], fzwartung: ["TÜV", "Wartung"], unterkunft: ["Unterkünfte"], fahrgemeinschaft: ["Fahrgemeinschaften"], postfach: ["Postfach"], medizinisch: ["Medizinische Unterlagen"], psakleidung: ["PSA"], berichte: ["Bericht"] });
const eng = (s) => normalisieren(txt(s)).replace(/[^a-z0-9]+/g, "");
let _schirme = null; const MIT_MONAT = /\s+(?:(?:für|im|vom|des)\s+)?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?$/iu;
const OEFFNE = /^(?:bitte\s+)?(?:öffne?|oeffne|geh\w*|spring\w*|wechs\w+|bring\s+mich|mach\w*|starte?|zeige?)\s+(?:bitte\s+)?(?:mir\s+)?(?:(?:zu|zum|zur|in|ins|auf|nach|den|die|das|dem|der|meine?n?|bereich|seite|schirm|bildschirm)\s+)*(.+?)(?:\s+(?:auf|bitte))*[.!]*$/iu;
/** « Öffne den Lohn-Monat », « Geh zum Wochenplan » : l'écran nommé, tel qu'il s'appelle dans le menu. Un mot de plus, et ce n'est plus seulement un écran. */
function schirmWort(t) {
  const m = OEFFNE.exec(t); if (!m || (/^mach/iu.test(t) && !/\sauf[.!]*$/iu.test(t))) return null;
  if (!_schirme) { _schirme = new Map(); for (const [v, l] of Object.entries(AUCH)) for (const w of l) _schirme.set(eng(w), v); for (const [v, n] of Object.entries(SCHIRM_NAME)) _schirme.set(eng(n), v); }
  const v = _schirme.get(eng(m[1])) || _schirme.get(eng(m[1].replace(MIT_MONAT, "")));   // « Zeig mir den Lohn-Monat November » : le mois dit ne change pas l'écran
  if (v === "kosten" && /^(?:bitte\s+)?zeig/iu.test(t) && MIT_MONAT.test(m[1])) return null;   // A5 24.12 : « Zeig mir die Kosten im November » veut les chiffres (wi-f9), pas l'écran
  return v ? { id: null, satz: t, ansicht: v, regel: null, genau: true, schirm: true } : null;
}

/** « Öffne den Bettenbedarf » : un bouton ou un onglet, par son mot clair ou par celui d'avant (klareWorte1225.js, jamais recopié). Un seul écran le porte : il s'ouvre, et la réponse dit le mot
 *  qu'on y lit (celui d'avant, 25.12.). Plusieurs (« Postfach ») : rien n'est deviné. « Zeig mir … » veut souvent la liste, pas l'écran : seulement « öffne », « geh », « spring », « wechsle », « bring mich ». */
const NUR_AUF = /^(?:bitte\s+)?(?:öffne?|oeffne|geh\w*|spring\w*|wechs\w+|bring\s+mich)\s/iu;
let _knoepfe = null;
function knopfWort(t) {
  const m = NUR_AUF.test(t) ? OEFFNE.exec(t) : null; if (!m) return null;
  if (!_knoepfe) { _knoepfe = new Map(); for (const [v, tafel] of Object.entries(JE_SCHIRM)) if (SCHIRM_NAME[v]) for (const [alt, neu] of Object.entries(tafel)) for (const w of [alt, neu]) { const k = eng(w); if (!k) continue; if (!_knoepfe.has(k)) _knoepfe.set(k, new Map()); _knoepfe.get(k).set(v, alt); } }
  const da = _knoepfe.get(eng(m[1])); if (!da || da.size !== 1) return null; const [[ansicht, knopf]] = da;
  return { id: null, satz: t, ansicht, regel: null, genau: true, schirm: true, knopf };
}

/** Un ordre du catalogue que rien d'autre ne prépare : son écran, plutôt qu'une réponse à côté. */
export const katalogSchirm = (kat) => (kat ? { titel: "Öffnen und zeigen", fehlt: [], lesart: { roh: kat.satz }, auftrag: { id: "oeffnen", titel: "Öffnen und zeigen", stufe: "zeigen", schritte: [{ porte: "gehZu", args: { ziel: kat.ansicht, view: kat.ansicht }, text: "Den Bereich öffnen" }], vorschau: ["Den Bereich öffnen"] } } : null);

/** L'écran ou le bouton nommé par son nom gagne sur ce que la phrase laisse deviner (essayé dans l'app, 25.12. : « Öffne den Lohn (automatisch) » ouvrait la Fahrzeugliste). Le même écran deviné : il garde ce qu'il sait (le mois …) ; un ordre du bureau : inchangé. */
export const schirmRichtig = (kat, befehl) => { if (!kat || !kat.schirm || (befehl && befehl.buero)) return befehl; const a = ((((befehl && befehl.auftrag) || {}).schritte || [])[0] || {}).args || {}; return befehl && befehl.auftrag.id === "oeffnen" && txt(a.view || a.ziel) === kat.ansicht ? befehl : katalogSchirm(kat); };

/**
 *  « Öffnen und zeigen » n'écrit rien : l'écran s'ouvre tout de suite, sans « Ja », et la réponse dit lequel.
 *  @returns `null` (un autre ordre, un écran sans nom ici, clé AUS : la carte d'hier) ou { ziel, f } ; `ziel` null : pas pour ce profil.
 */
export function schirmAuf(befehl, { kontext = null, kat = null, frei = true } = {}) {
  const a = befehl && befehl.auftrag; if (!fragenAn() || !a || a.id !== "oeffnen" || befehl.buero || befehl.gruppe || !Array.isArray(a.schritte) || a.schritte.length !== 1) return null;
  const s = a.schritte[0], view = txt(s.args && (s.args.view || s.args.ziel)), name = SCHIRM_NAME[view]; if (s.porte !== "gehZu" || !name) return null;
  let darf; try { darf = (ansichtenVon(kontext && kontext.drole) || []).includes(view); } catch { darf = false; }
  const satz = (text, x = {}) => ({ text, ...x });
  const roh = txt((kat && kat.satz) || (befehl.lesart && befehl.lesart.roh)); if (!darf && !(kontext && kontext.drole) && roh && !OEFFNE.test(roh)) return { ziel: null, f: { sprache: "de", art: "refus", kurz: true, gesten: [], saetze: [satz("Diese Frage kenne ich nicht.", { kopf: true })] } };   // MA-1 24.12 : « wo ist hier Toilette » bekam « Das geht im Bereich Wochenplan »
  if (!darf) return { ziel: null, f: { sprache: "de", art: "antwort", kurz: true, gesten: [], saetze: [satz(`Das geht im Bereich „${name}“. Er gehört nicht zu deinem Profil.`, { kopf: true })] } };
  const ziel = { ...s.args, view }; delete ziel.ziel;
  return { ziel: frei ? ziel : null, f: { sprache: "de", art: "antwort", kurz: true, gesten: [{ id: view, art: "navigation", ziel, text: `${name} öffnen` }],
    saetze: [satz(frei ? `Ich öffne „${name}“.` : `Das geht im Bereich „${name}“.`, { kopf: true }), ...(kat && kat.knopf ? [satz(`Dort findest du „${kat.knopf}“.`)] : []), ...(kat && !kat.schirm ? [satz("Dort machst du es selbst. Wily hat nichts geändert.")] : [])] } };
}
