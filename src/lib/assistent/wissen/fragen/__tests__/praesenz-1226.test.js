// K7 · 26.12.2026 (COORD) — was der Schirm « Durchführung » der Einsatzleitung zeigt, sagt Wily auch. Erfundene Namen ; heute ist Mittwoch, 16.12.2026, 10 Uhr.
import { it, expect } from "vitest"; import { frag, text, id } from "./hilfe-neu-1224.js"; import { welt } from "./welt.js"; import { alltagWeg } from "../../../alltagWeg1226.js";
import { praesenzVergleich } from "../../../../../modules/ln/klaerung.js"; import { arbeitsliste, dsKey } from "../../../../../modules/durchfuehrung/logic.js"; import { weekEinsaetze } from "../../../../woche.js"; import { dayDate, isoDay } from "../../../../dates.js"; import { darfFrage } from "../index.js"; import { DISPO_ALLOW } from "../../../../roles.js"; import { namensSchluessel } from "../../../../format.js";
const O = (drole) => ({ drole, orte: ["Gleis Beispiel", "Bahnhof Muster"], personen: ["Max Muster", "Beispiel Ben"] }), weg = (q, d = "einsatzleiter") => alltagWeg(q, O(d)), LEER = { ist: {}, anwesen: {}, durchfuehrung: {}, elkontrolle: {}, klaerungen: [], checkins: [] };
const mit = (teil = {}) => { const w = welt(); return { ...w, fragen: { ...w.fragen, praesenz: { wert: { ...LEER, ...teil }, stand: "2026-12-16T09:00:00Z" } } }; };
const sag = (q, teil, d = "einsatzleiter") => { const e = frag(d, weg(q, d) || q, mit(teil)); expect(id(e), q).toBe("plan-f49"); return text(e); };
/** Die beendeten Schicht-Tage dieser Woche, wie der Schirm sie rechnet. */
const W = welt().data.weeks.find((w) => isoDay(dayDate(w.monday, 0)) === "2026-12-14"), G = praesenzVergleich(W, {}).map((g) => ({ ...g, iso: isoDay(dayDate(W.monday, g.tag)) })), um = G.filter((g) => g.iso < "2026-12-16"), g0 = um[0], p0 = g0 && g0.personen[0];
it("die Welt hat beendete Schicht-Tage", () => { expect(um.length).toBeGreaterThan(0); expect(G.some((g) => g.iso > "2026-12-16")).toBe(true); });
it("die Wege der Einsatzleitung ; die Qualität behält ihre Zahl", () => {
  for (const [q, m] of [["Welche Schichten sind in Klärung?", "#klaerung"], ["Wer hat gestern länger gearbeitet als geplant?", "#laenger"], ["Welche Kontrollen fehlen?", "#kontrolle"], ["Wo wurde noch nicht kontrolliert?", "#kontrolle"], ["Wie viele Kontrollen haben wir gemacht?", "#kontrolle #gemacht"], ["Wann war die letzte Kontrolle am Gleis Beispiel?", "#kontrolle #letzte"], ["Wer ist heute nicht erschienen?", "#nichtda"], ["Wer war gestern anwesend?", "#da"], ["Welche Schichten sind noch nicht gemeldet?", "#ungemeldet"], ["Welche Durchführung fehlt noch?", "#konstat"], ["Was ist mit der Durchführung am Gleis Beispiel?", "#konstat"], ["Gibt es Abweichungen zwischen Plan und Durchführung?", "#abweichung"], ["Welche Schichten habe ich schon abgeschlossen?", "#abgeschlossen"], ["Wie steht die Präsenz-Kontrolle?", "#stand"]]) expect(weg(q), q).toContain(`⇢plan-f49 ${m} `);
  for (const d of ["chefin", "master", "qm"]) { expect(weg("Welche Kontrollen fehlen?", d)).not.toContain("plan-f49"); expect(weg("Wie viele Kontrollen haben wir gemacht?", d)).toContain("⇢qm-f15 #gemacht"); }
  for (const q of ["Welche Lohn-Klärungen sind offen?", "Welche Führerscheinkontrollen fehlen?", "Wer hat sich noch nicht krank gemeldet?", "Wer kommt morgen nicht?", "Welche Projekte sind abgeschlossen?", "Welche Abweichungen sind offen?", "Wer ist heute krank?"]) expect(weg(q), q).not.toContain("plan-f49");
  for (const d of ["fuhrpark", "material", "verwaltung"]) expect(weg("Wer war gestern anwesend?", d)).not.toContain("plan-f49");
});
it("wer den Schirm hat, darf fragen ; sonst niemand", () => { for (const d of Object.keys(DISPO_ALLOW)) expect(darfFrage("plan-f49", { drole: d, person: { name: "Muster Büro" } }), d).toBe(DISPO_ALLOW[d].includes("durchfuehrung")); });
it("nicht gelesen ist keine Null", () => { const w = welt(), e = frag("einsatzleiter", weg("Welche Kontrollen fehlen?"), { ...w, fragen: { ...w.fragen, praesenz: { wert: null, stand: "2026-12-16T09:00:00Z" } } }); expect(text(e)).toContain("nicht gelesen"); expect(text(e)).not.toMatch(/\b0 /); });
it("Kontrollen : der Schirm zählt, die Zukunft fehlt nie", () => {
  expect(sag("Welche Kontrollen fehlen?")).toContain(`${um.length} von ${um.length} beendete`);
  const elkontrolle = { [`${W.tag}|${g0.bi}|${g0.tag}`]: { status: "bestaetigt", wer: "Muster Leitung", ts: "2026-12-15T08:00:00Z", rolle: "einsatzleiter" } };
  expect(sag("Welche Kontrollen fehlen?", { elkontrolle })).not.toContain(`${um.length} von ${um.length} `);
  const t = sag("Wie viele Kontrollen haben wir gemacht?", { elkontrolle }); expect(t).toContain(`1 von ${um.length} beendete`); expect(t).toContain("vom Einsatzleiter bestätigt von Muster Leitung"); expect(t).toContain("Kontrollbogen der Qualität sind nicht dabei");
  expect(sag("Wann war die letzte Kontrolle?", { elkontrolle })).toContain(`Die letzte bestätigte Präsenz-Kontrolle: `); expect(sag("Wann war die letzte Kontrolle?")).toContain("noch keine Präsenz-Kontrolle bestätigt");
});
it("in Klärung : nur die offene, nie ihr Text", () => {
  const ref = { weekTag: W.tag, bi: g0.bi, tag: g0.tag }; expect(sag("Welche Schichten sind in Klärung?", { klaerungen: [{ ref, status: "offen" }] })).toContain("1 Schicht-Tag ist in Klärung.");
  expect(sag("Welche Schichten sind in Klärung?", { klaerungen: [{ ref, status: "abgeschlossen" }] })).toContain("Keine Schicht ist in Klärung.");
});
it("länger als geplant : aus Soll und Ist ; ohne Ist-Zeit kein « niemand »", () => {
  const tag = g0.iso.split("-").reverse().join("."), q = `Wer hat am ${tag} länger gearbeitet als geplant?`; expect(sag(q)).toContain("Das kann ich noch nicht sagen");
  const [h, m] = p0.geplant.bis.split(":").map(Number), bis = `${String((h + 1) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`, t = sag(q, { ist: { [p0.id]: { von: p0.geplant.von, bis, st: "ok" } } });
  expect(t).toContain("1 Person hat länger gearbeitet als geplant."); expect(t).toContain(`${p0.name}: +1:00 Stunden`);
  expect(sag(q.replace("länger", "kürzer"), { ist: { [p0.id]: { von: p0.geplant.von, bis, st: "ok" } } })).toContain("niemand kürzer");
});
it("da und nicht da : das Eingetragene ; der Grund wird nie gesagt ; ohne Eintrag steht es da", () => {
  const tag = g0.iso.split("-").reverse().join("."), anwesen = { [p0.id]: { st: "abwesend", grund: "Krank (AU)" } };
  const t = sag(`Wer ist am ${tag} nicht erschienen?`, { anwesen }); expect(t).toContain("1 eingeteilte Person ist als abwesend eingetragen."); expect(t).toContain(`${p0.name}: abwesend`); expect(t).not.toMatch(/krank/i);
  expect(sag(`Wer ist am ${tag} nicht erschienen?`)).toContain("noch nichts eingetragen");
  expect(sag(`Wer war am ${tag} anwesend?`, { anwesen: { [p0.id]: { st: "anwesend" } } })).toContain(`${p0.name}: war da`);
});
it("Durchführung : dieselbe Liste wie dort", () => {
  const JETZT = new Date("2026-12-16T09:00:00Z"), l = arbeitsliste(W, {}, JETZT, weekEinsaetze(W)); expect(l.length).toBeGreaterThan(0); expect(sag("Welche Durchführung fehlt noch?")).toContain(`Bei ${l.length} von ${l.length} beendeten`);
  const e = l[0], durchfuehrung = { [`${W.tag}_${namensSchluessel(e.name)}`]: { schichten: { [dsKey(e)]: { st: "durchgefuehrt" } } } }; expect(sag("Welche Durchführung fehlt noch?", { durchfuehrung })).toMatch(l.length > 1 ? new RegExp(`Bei ${l.length - 1} von ${l.length} beendeten`) : /festgestellt/);
});
it("Meldung, Abweichung, abgeschlossen, Stand", () => {
  expect(sag("Welche Schichten sind noch nicht gemeldet?")).toContain(`${um.length} beendete`); const anwesen = { [p0.id]: { st: "abwesend" } };
  const a = sag("Gibt es Abweichungen zwischen Plan und Durchführung?", { anwesen }); expect(a).toContain("1 Schicht-Tag hat eine gemeldete Abweichung vom Plan."); expect(a).toContain(`${p0.name} abwesend`);
  expect(sag("Welche Schichten habe ich schon abgeschlossen?", { elkontrolle: { [`${W.tag}|${g0.bi}|${g0.tag}`]: { status: "abgeschlossen" } } })).toContain("1 Schicht-Tag ist abgeschlossen.");
  expect(sag("Wie steht die Präsenz-Kontrolle?")).toContain(`${um.length} noch nicht gemeldet`);
});
