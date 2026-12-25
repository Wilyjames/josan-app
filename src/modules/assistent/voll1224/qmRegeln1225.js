// LES RÈGLES DE LA NOTE ET LES LEÇONS (Z3, 25.12.2026). Clé `josan:zwilling_eins_1223`, appelé par projekt.js (QM_VOR). Une Lektion se ferme et se rouvre avec son motif ; une Notenregel se change comme dans son panneau.
// Une règle changée ne vaut que pour la suite : chaque ligne déjà écrite garde ses points. La carte montre l'avant et l'après ; « Rückgängig » remet l'avant.
import { txt, nein, RUECKNAHME } from "../handelnBueroHilfe.js"; import { teilen, ohneEnde, lies } from "./projektHilfe.js"; import { eins } from "./qmAkten.js";

const L = (x) => (Array.isArray(x) ? x : []), S = (porte, args, text) => ({ porte, args, text });
const lehrenM = async () => { const [a, b] = await Promise.all([import("../../../lib/erfahrung/repository.js"), import("../../../lib/erfahrung/lehren.js")]); return { repo: a.lehrenRepository, stand: b.lehreStand }; };
const notenM = async () => { const [a, b] = await Promise.all([import("../../notation/repository.js"), import("../../notation/logic.js")]); return { repo: a.notationRepository, ...b }; };
export const REGELN_LESEN = Object.freeze({ rgLehren: async () => { const l = await lies("state:lehren", []); return l && L(l); }, rgNoten: () => lies("state:notation", {}) });

// ---- 1. les leçons ----------------------------------------------------------------------------------------------------------
const lehreLesen = (auf) => async (o) => {
  const bsp = auf ? "Zum Beispiel: Öffne die Lektion Gerüst wieder: kommt noch einmal vor" : "Zum Beispiel: Schließ die Lektion Gerüst: ist behoben", alle = await o.lesen.rgLehren(); if (!alle) return { halt: "Die Lektionen sind nicht gelesen. Es wird nichts geändert." };
  const { stand } = await lehrenM(), { kopf, text } = teilen(o.satz), wort = (l) => [Object.values(l.geltung || {}).map(txt).filter(Boolean).join(", "), txt(l.text)].filter(Boolean).join(": "), r = eins(kopf.replace(/\b(?:die|der)\s+(?:lektion|lehre)\b|\bwieder\b|^(?:bitte\s+)?\S+/giu, " "), alle.filter((l) => l && stand(l) === (auf ? "geschlossen" : "aktiv")), wort, bsp, auf ? "Es gibt keine geschlossene Lektion." : "Es gibt keine offene Lektion."); if (r.halt) return r;
  const grund = ohneEnde(text), zeilen = [["Lektion", wort(r.x)], ["Grund", grund || "fehlt"]]; if (!grund) return { halt: `Warum? ${bsp}`, zeilen };
  return { zeilen, offen: [auf ? "Sie erscheint wieder beim Vorbereiten." : "Sie erscheint nicht mehr beim Vorbereiten, bleibt aber gespeichert."], schritt: S(auf ? "lehreOeffnen" : "lehreSchliessen", { id: r.x.id, grund, profil: o.kontext.drole }, auf ? "Die Lektion wieder öffnen" : "Die Lektion schließen") };
};
// ---- 2. les règles -----------------------------------------------------------------------------------------------------------
/** Was sich sagen lässt : das Wort, wo der Wert steht, und wie er heißt. Ein Abzug ist immer 0 oder negativ. */
const REGEL = [
  [/tankbeleg/iu, ["deltas", "tankbeleg_fehlt"], "Tankbeleg fehlt", "p"], [/(?:ln|leistungsnachweis)\p{L}*\s+(?:.*\s)?(?:verspätet|spät|verspätung|zu\s+spät)/iu, ["deltas", "ln_verspaetung"], "LN verspätet", "p"], [/(?:ln|leistungsnachweis)\p{L}*\s+(?:.*\s)?(?:abgelehnt|ablehnung)/iu, ["deltas", "ln_ablehnung"], "LN abgelehnt", "p"],
  [/dokument/iu, ["deltas", "dokument_verspaetung"], "Dokument verspätet", "p"], [/stellungnahme|vorfall|schuld/iu, ["deltas", "stellungnahme"], "Schuld an einem Vorfall", "p"],
  [/(?:starke?\p{L}*|große?\p{L}*)\s+verspätung/iu, ["puenktlichkeit", "starkDelta"], "Starke Verspätung", "p"], [/(?:leichte?\p{L}*|kleine?\p{L}*)\s+verspätung/iu, ["puenktlichkeit", "leichtDelta"], "Leichte Verspätung", "p"], [/toleranz/iu, ["puenktlichkeit", "toleranzMinuten"], "Toleranz beim Check-in", "min"], [/pünktlichkeit|pünktlich/iu, ["puenktlichkeit", "bonus"], "Pünktlich eingecheckt", "plus"], [/startwert|anfangswert/iu, ["startwert"], "Startwert", "wert"],
];
const an = (o, p) => p.reduce((x, k) => (x || {})[k], o), mitWert = (o, p, w) => (p.length === 1 ? { ...o, [p[0]]: w } : { ...o, [p[0]]: { ...(o[p[0]] || {}), [p[1]]: w } }), zeig = (w, art) => (art === "min" ? `${w} Minuten` : art === "wert" ? `${w} Punkte` : `${w > 0 ? "+" : ""}${w} Punkte`);
async function regelLesen(o) {
  const bsp = "Zum Beispiel: Setz die Notenregel Tankbeleg fehlt auf 3 Punkte", N = await o.lesen.rgNoten(); if (!N) return { halt: "Die Bewertung ist nicht gelesen. Es wird nichts geändert." }; const M = await notenM(), jetzt = M.notationRegelnMitStandard(N.regeln), t = REGEL.find(([re]) => re.test(o.satz));
  if (!t) return { halt: `Welche Regel meinst du? ${bsp}`, zeilen: REGEL.map(([, p, name, art]) => [name, zeig(an(jetzt, p), art)]) }; const [, pfad, name, art] = t, z = /(-|minus\s*)?(\d{1,3})(?!\d)\s*(?:punkte?n?|minuten?|min)?\s*[.!]*$/iu.exec(teilen(o.satz).kopf), alt = an(jetzt, pfad); if (!z) return { halt: `Auf wie viel? ${bsp}`, zeilen: [[name, zeig(alt, art)]] };
  const wert = art === "p" ? -Number(z[2]) || 0 : Number(z[2]), neu = mitWert(jetzt, pfad, wert), fehler = M.regelnFehler(neu), zeilen = [["Regel", name], ["Bisher", zeig(alt, art)], ["Neu", zeig(wert, art)]]; if (fehler) return { halt: `${fehler[0].toUpperCase()}${fehler.slice(1)}.`, zeilen }; if (wert === alt) return { halt: "Dieser Wert steht schon da.", zeilen };
  return { zeilen, offen: ["Das gilt ab jetzt. Punkte, die schon eingetragen sind, ändern sich nicht."], schritt: S("notenRegelSetzen", { regeln: neu, vorher: N.regeln || null }, "Die Notenregel ändern") };
}
async function standardLesen(o) {
  const bsp = "Zum Beispiel: Setz die Notenregeln auf Standard zurück: neue Absprache", N = await o.lesen.rgNoten(); if (!N) return { halt: "Die Bewertung ist nicht gelesen. Es wird nichts geändert." }; const M = await notenM(), jetzt = M.notationRegelnMitStandard(N.regeln), std = M.notationRegelnMitStandard(null), grund = ohneEnde(teilen(o.satz).text);
  const anders = REGEL.filter(([, p]) => an(jetzt, p) !== an(std, p)).map(([, p, name, art]) => [name, `${zeig(an(jetzt, p), art)}, dann ${zeig(an(std, p), art)}`]); if (JSON.stringify(jetzt) === JSON.stringify(std)) return { halt: "Die Notenregeln stehen schon auf dem Standard." }; const zeilen = [...anders, ["Grund", grund || "fehlt"]]; if (!grund) return { halt: `Warum? ${bsp}`, zeilen };
  return { zeilen, offen: ["Das gilt ab jetzt. Punkte, die schon eingetragen sind, ändern sich nicht."], schritt: S("notenRegelStandard", { grund, vorher: N.regeln || null }, "Alle Notenregeln auf den Standard zurücksetzen") };
}
const FRAGE = /\?$|^(?:wer|was|wie|wo|wann|welche\w*|warum|gibt|ist|sind|hat|haben|zeig\w*)\b/iu, G = (id, titel, recht, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, recht, re: { test: (s) => !FRAGE.test(txt(s)) && re.test(s) }, lesen }), NR = "(?:noten-?\\s?|bewertungs-?\\s?)regeln?";
export const REGELN_GESTEN = Object.freeze([
  G("lehre-auf", "Lektion wieder öffnen", ["erfahrung", "lehren_eigen"], /^(?:bitte\s+)?(?:öffne|mach)\p{L}*\s+(?:die\s+)?(?:lektion|lehre)\b.*\bwieder\b/iu, lehreLesen(true)),
  G("lehre-zu", "Lektion schließen", ["erfahrung", "lehren_eigen"], /^(?:bitte\s+)?(?:schließ|schliess|beend)\p{L}*\s+(?:die\s+)?(?:lektion|lehre)\b/iu, lehreLesen(false)),
  G("regel-standard", "Notenregeln auf Standard", ["notation"], new RegExp(`^(?:bitte\\s+)?(?:setz|stell|nimm)\\p{L}*\\s+(?:die\\s+)?${NR}\\s+.*\\bstandard`, "iu"), standardLesen),
  G("regel-note", "Notenregel ändern", ["notation"], new RegExp(`^(?:bitte\\s+)?(?:setz|stell|änder)\\p{L}*\\s+(?:die\\s+|den\\s+|(?:bei|in)\\s+(?:der|den)\\s+)?${NR}(?!\\p{L})`, "iu"), regelLesen),
]);
const mit = (f) => async (a = {}) => { try { const r = await f(a); return r && r.refus ? nein(txt(r.refus.code) || "nein", txt(r.refus.text) || "Die App hat das nicht angenommen.") : { ok: true, id: a.id }; } catch (e) { return nein("nein", txt(e && e.message) || "Die App hat das nicht angenommen."); } };
const lehre = (was, grund) => mit(async (a) => (await lehrenM()).repo[was]({ id: a.id, grund: grund || a.grund, von: a.von, drole: a.profil })), zurueck = mit(async (a) => { const { repo } = await notenM(); return a.vorher ? repo.regelnSpeichern(a.vorher) : repo.regelnZuruecksetzen(RUECKNAHME); });
export const regelnTueren = () => ({
  lehreOeffnen: lehre("lehreWiederoeffnen"), lehreOeffnenWeg: lehre("lehreSchliessen", RUECKNAHME), lehreSchliessen: lehre("lehreSchliessen"), lehreSchliessenWeg: lehre("lehreWiederoeffnen", RUECKNAHME),
  notenRegelSetzen: mit(async (a) => (await notenM()).repo.regelnSpeichern(a.regeln)), notenRegelSetzenWeg: zurueck, notenRegelStandard: mit(async (a) => (await notenM()).repo.regelnZuruecksetzen(a.grund)), notenRegelStandardWeg: zurueck,
});
