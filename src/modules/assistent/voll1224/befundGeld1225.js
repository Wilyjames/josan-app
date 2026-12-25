// Z2, 25.12.2026 (Chef : « ein Auftrag für jeden Knopf ») — EINEN BEFUND DER RENTABILITÄT ZURÜCKNEHMEN ODER WIEDER ÖFFNEN. Anlegen, Aufgabe und Abschluss stehen schon in qmBefund1225.js und qmAkten.js (Z3).
// Türen, Pflicht-Gründe und Monatssperre sind die des Schirms (statistik/befunde.js).
import { txt, nein, RUECKNAHME, orteImSatz } from "../handelnBueroHilfe.js"; import { darfSchreiben } from "../../../lib/roles.js"; import { euro, wer } from "./geldHilfe.js"; import { lies } from "./projektHilfe.js"; import { grundWahl } from "./grundWahl1225.js"; import { grundIm } from "./lnEingang.js"; import { dieSache } from "./koord.js";
export const BF_TUER = Object.freeze({ WEG: "befundZurueckziehen", AUF: "befundOeffnen" });
const L = (x) => (Array.isArray(x) ? x : []), alle = async () => { const s = await lies("state:statistik_befunde", {}); return s ? L(s.befunde) : null; }, OFFEN = ["offen", "in_arbeit"], WORT = { offen: "offen", in_arbeit: "in Arbeit", abgeschlossen: "abgeschlossen", zurueckgenommen: "zurückgenommen" };
/** Welcher Befund : sein Titel, sonst die Baustelle, sonst der einzige. */
async function welcher(o, passt, leer) {
  const da = await alle(); if (!da) return { halt: "Die Befunde sind nicht gelesen. Es wird nichts geändert." }; const l = da.filter(passt); if (!l.length) return { halt: leer }; const { kopf, grund } = grundIm(o.satz), orte = orteImSatz(kopf, o.welt), hier = l.filter((b) => orte.includes(txt(b.baustelle)));
  const wahl = hier.length === 1 ? { eins: hier[0] } : dieSache(kopf.replace(/(?:^|\s)(?:leg|eine|aufgabe|zum|befund|an|schließ|den|ab|ergebnis|öffne|wieder|nimm|zurück|euro|minus|[\d.,]+)(?=[\s,.]|$)/giu, " "), hier.length ? hier : l, (b) => txt(b.titel), { was: "Zur Auswahl", welche: "Welcher Befund", bsp: "" }); if (!wahl.eins) return { halt: "Welcher Befund?", zeilen: [["Zur Auswahl", (hier.length ? hier : l).slice(0, 6).map((b) => txt(b.titel)).join(" · ")]] };
  const b = wahl.eins; return { b, grund, kopf, zeilen: [["Befund", txt(b.titel)], ["Bei", txt(b.baustelle)], ["Stand", WORT[b.status] || "offen"]] };
}
const schritt = (o, porte, b, text, mehr = {}) => ({ porte, args: { id: b.id, alt: b.status, ...mehr, ...wer(o) }, text });
async function wegLesen(o) {
  const w = await welcher(o, (b) => OFFEN.includes(b.status), "Es ist gerade kein Befund offen."); if (w.halt) return w; const { b, zeilen, grund } = w; if (!grund) return grundWahl("Warum zurücknehmen?", [["Was", `${txt(b.titel)}, ${txt(b.baustelle)}`]], "Zum Beispiel: Nimm den Befund „Zu viele Fahrten“ zurück: War ein Irrtum", ["War ein Irrtum", "Doppelt angelegt", "Hat sich erledigt"]);
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Er bleibt im Verlauf und lässt sich wieder öffnen.", ...(b.aufgabeId ? ["Die Aufgabe dazu bleibt stehen."] : [])], schritt: schritt(o, BF_TUER.WEG, b, "Den Befund zurücknehmen", { grund }) };
}
async function aufLesen(o) {
  const w = await welcher(o, (b) => b.status === "abgeschlossen" || b.status === "zurueckgenommen", "Es gibt keinen Befund, der zu ist."); if (w.halt) return w; const { b, zeilen, grund } = w; if (!grund) return grundWahl("Warum wieder öffnen?", [["Was", `${txt(b.titel)}, ${txt(b.baustelle)}`]], "Zum Beispiel: Öffne den Befund „Zu viele Fahrten“ wieder: Nicht behoben", ["Nicht behoben", "Falsches Ergebnis", "War ein Versehen"]);
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Er ist danach wieder offen.", ...(b.nachherWert != null ? [`Das Ergebnis ${euro(b.nachherWert)} fällt weg.`] : [])], schritt: schritt(o, BF_TUER.AUF, b, "Den Befund wieder öffnen", { grund, nachher: b.nachherWert ?? null }) };
}
const g = (id, titel, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["defizit", "rentab"], recht: ["kosten"], re, passt: (s) => !/\?\s*$/u.test(s), lesen });
export const BF_GESTEN = Object.freeze([
  g("bf_weg", "Befund zurücknehmen", /^(?:bitte\s+)?nimm\s+den\s+befund(?!\p{L}).*\szurück(?!\p{L})/iu, wegLesen), g("bf_auf", "Befund wieder öffnen", /^(?:bitte\s+)?öffne\s+den\s+befund(?!\p{L}).*\swieder(?!\p{L})/iu, aufLesen),
]);
const ANDERS = "Das hat sich inzwischen geändert. Es wird nichts überschrieben. Frag bitte noch einmal.";
const tun = (stand, f) => async (a = {}) => { if (!darfSchreiben("kosten", a.profil, a.schreibRechte || undefined)) return nein("recht", "Das gehört nicht zu deinem Bereich."); try { const R = (await import("../../statistik/befunde.js")).befundRepository, b = L(await R.liste()).find((x) => x.id === a.id); if (!b || !stand(b, a)) return nein("geaendert", ANDERS); const r = await f(R, a, b); return r && r.ok === false ? r : { ok: true }; } catch (e) { return nein("abgelehnt", txt(e && e.message) || "Das wurde nicht gespeichert."); } };
const wie = (b, a) => b.status === a.alt;
export const bfTueren = () => ({
  [BF_TUER.WEG]: tun(wie, (R, a) => R.befundZuruecknehmen({ id: a.id, grund: a.grund, akteur: a.von })), befundZurueckziehenZurueck: tun((b) => b.status === "zurueckgenommen", (R, a) => R.befundWiedereroeffnen({ id: a.id, grund: RUECKNAHME, akteur: a.von })),
  [BF_TUER.AUF]: tun(wie, (R, a) => R.befundWiedereroeffnen({ id: a.id, grund: a.grund, akteur: a.von })), befundOeffnenZurueck: tun((b) => OFFEN.includes(b.status), (R, a) => (a.alt === "abgeschlossen" ? R.befundAbschliessen({ id: a.id, nachherWert: a.nachher, grund: RUECKNAHME, akteur: a.von }) : R.befundZuruecknehmen({ id: a.id, grund: RUECKNAHME, akteur: a.von }))),
});
