// ============================================================
//  DER BEWEIS · RECHNUNG, ZAHLUNG, LOHN, STUNDEN, DURCHFÜHRUNG, NACHWEIS (ZWILLING-SMART-3, 25.12.2026). Vertrag : beweis.js ; aufgerufen von beweis-leser.js. Schreibt nie.
//  Geurteilt wird mit der Rechnung der Türen (u-geld, u-lohn, u-nachweise) auf frisch gelesenen Quellen ; eine Kopie des Geräts zählt nicht.
//  Eine Schulung ist erst « geprüft », wenn eine gültige da ist : ein Termin allein heißt Warten.
// ============================================================
import { ohneHaus } from "./u-geld.js";
import { lohnDing, schichtDing } from "./u-lohn.js";
const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), txt = (x) => String(x ?? "").trim(), klein = (x) => txt(x).toLowerCase(), FEHLT = (was) => new Error(`${was} nicht gelesen`);
const frisch = (Q, l) => Promise.all(l.map((k) => Q.lies(k, {}))), ids = (dinge) => dinge.map((d) => d.id);
async function planFrisch() { const { planungRepository } = await import("../../../data/repositories/planung.js"); if (planungRepository.planAusGeraet && L([...planungRepository.planAusGeraet()]).length) throw FEHLT("Plan"); }
const ganz = async (Q, r, was) => { if (!r) throw FEHLT(was); await (Q.planFrisch || planFrisch)(); return r; };

async function geld(ursache, dinge, Q) { await frisch(Q, ["state:rechnreg", "state:rechnungzuordnung", "state:ln"]); return ganz(Q, await (await import("./u-geld-tueren.js")).geldLage(ursache, ids(dinge), Q.geldHaus), "Rechnungen"); }
async function lohn(_u, dinge, Q) {
  const wer = Q.wer ? Q.wer() : (await import("../../akteurKarte.js")).verlaufAkteur() || {}; if (!wer.drole) throw FEHLT("Lohn");
  return ganz(Q, await (await import("./u-lohn-tueren.js")).lohnLage(ids(dinge), wer, Q.lohnHaus), "Lohn");
}
async function durch(_u, dinge, Q) { await frisch(Q, ["state:durchfuehrung", "state:antraege"]); return ganz(Q, await (await import("./u-nachweise-tueren.js")).durchLage(ids(dinge), Q.nachweisHaus), "Durchführung"); }

/** Eine Meldung des Kompass (Nachweis fehlt, läuft ab, Person nicht planbar) : dieselbe Liste, noch einmal vom Server. */
async function meldung(_u, dinge, Q) {
  const d = await (Q.fakten || (async () => (await import("../../../modules/zwillingZustand/laden.js")).zustandNeuLesen()))(), l = d && d.fakten; if (!Array.isArray(l)) throw FEHLT("Meldungen"); const da = new Set(l.map((f) => txt(f && f.id)));
  return new Map(dinge.map((x) => [x.id, da.has(ohneHaus(x.id)) ? { offen: true, grund: "Der Nachweis fehlt noch." } : { offen: false }]));
}
/** Schulung : dieselbe Frist wie im Haus Qualität (30 Tage) ; eine neue, gültige Schulung zum selben Thema zählt. */
async function schulung(_u, dinge, Q) {
  const [V, D] = await Promise.all([Q.lies("state:verwaltung", null), import("../../dates.js")]); if (!V || !Array.isArray(V.schulungen)) throw FEHLT("Schulungen");
  const heute = D.berlinTag(Q.jetzt()), bis = D.berlinTagPlus(heute, 30), tag = (x) => txt(x).slice(0, 10), gut = (s) => tag(s.ablaufAm) > bis, alle = V.schulungen.filter((s) => s && !s.deletedAt);
  return new Map(dinge.map((d) => { const s = alle.find((x) => `schulung:${txt(x.id)}` === d.id); if (!s) return [d.id, null];
    const l = alle.filter((x) => x !== s && txt(x.mitarbeiterId) === txt(s.mitarbeiterId) && klein(x.thema) === klein(s.thema)), termin = l.map((x) => tag(x.von || x.datum)).filter((t) => t >= heute).sort()[0];
    return [d.id, gut(s) || l.some((x) => gut(x) && tag(x.von || x.datum) <= heute) ? { offen: false, eingetragen: true } : termin ? { offen: true, wartet: true, eingetragen: true, grund: `Der Termin am ${D.anzeigeTag(termin)} steht. Die Schulung selbst fehlt noch.` } : { offen: true, grund: "Eine gültige Schulung fehlt noch." }]; }));
}

const nur = (re) => (dinge) => dinge.length > 0 && dinge.every((d) => re.test(ohneHaus(d.id)));
/** [Ursachen, passt, Leser] ; die Reihe von beweis-leser.js. */
export const GELD_LESER = [
  [["rechnung"], nur(/^(?:(?:ergebnis|bau|baustelle|rechnungfehlt|projekt):|kompass:rechnung_fehlt:)/), geld], [["zahlung"], nur(/^(?:rechnung:|kompass:rechnung_ueberfaellig:)/), geld],
  [["stunden"], (l) => l.length > 0 && l.every((d) => !!schichtDing(d) || lohnDing(d).art === "stunden"), lohn], [["lohn"], nur(/^(?:haus:lohn$|zahl:lohn$|(?:lohnschritt|klaerung|lohnperson):)/), lohn],
  [["durch"], nur(/^schicht:(?:\d{4}-\d\d-\d\d:)?\d+-[0-6]$/), durch], [["nachweis"], nur(/^kompass:(?:pflicht_vor_einsatz|nachweis_laeuft_ab|ma_nicht_planbar):/), meldung], [["nachweis"], nur(/^schulung:/), schulung],
];
