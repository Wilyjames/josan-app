// S1 25.12.2026 — « Wily denkt weiter » : was nach einer ausgeführten Karte kommt (josan:wily_denkt_weiter_1225).
import { it, expect, vi, beforeAll } from "vitest"; vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, welt } from "../ma2-sprache-1224/_lauf.js"; import { bueroBefehl } from "../../modules/assistent/handelnBuero.js";
import { frageStellen } from "../../lib/assistent/faktenraum.js"; import { OEFFNUNG_FRAGEN, fragenFuerBeruf, kernzeile, oeffnung } from "../../modules/assistent/oeffnung1225.js";
import { KETTEN, denktAn, folgenLesen, naechste, sachenDerKarte, schichtenIn } from "../../modules/assistent/denktWeiter1225.js";
const jetzt = new Date("2026-12-24T09:00:00Z"); let w, p, n; beforeAll(async () => { schalterLeserSetzen(() => KARTE); await laden(); w = welt(); p = w.data.stammdaten.mitarbeiter[0]; n = p.name; });
const karte = (id, zeilen, args = {}) => ({ titel: "x", buero: { id }, entwurf: { zeilen }, auftrag: { id: "a", schritte: [{ args }] } }), geht = (satz, extra = {}) => ({ titel: satz, entwurf: { zeilen: [["Neu", satz]] }, pruefungen: [], auftrag: { id: "b", schritte: [{ args: {} }], vorschau: [satz] }, ...extra });
it("ohne Schlüssel : aus", () => expect(denktAn()).toBe(false));
it("aus der Karte gelesen : Person, Tage, Fahrzeug ; ein vergangener Tag zählt nicht als nächster", () => {
  const k = sachenDerKarte(karte("krank_eintragen", [["Person", n], ["Zeit", "24.12.2026 bis 28.12.2026"], ["Auto", "Kombi 3"]]), { welt: w, jetzt }); expect([k.person.name, k.von, k.bis, k.wagen]).toEqual([n, "2026-12-24", "2026-12-28", "Kombi 3"]);
  expect(sachenDerKarte(karte("x", [["Zeit", "01.12.2026 bis 03.12.2026"]]), { welt: w, jetzt }).von).toBe(null);
});
it("jeder Satz der Ketten ist einer, den Wily als Karte kennt", () => {
  const k = { id: "", titel: "Schaden eintragen", person: p, personen: [p], ort: "Testdorf BÜ", orte: ["Testdorf BÜ"], von: "2026-12-24", bis: "2026-12-30", wagen: "Kombi 3", heute: "2026-12-24", zeilen: [["Projekt", "Probe Nord"]] };
  for (const [ids, f] of KETTEN) for (const s of f(k, w)) if (!/^Erinnere mich/u.test(s.satz)) expect(bueroBefehl(s.satz, { welt: w, kontext: { drole: "master", person: { name: "Eva Probe" } }, jetzt }), `${ids[0]}: ${s.satz}`).toBeTruthy();
});
it("nur was jetzt geht, höchstens vier ; eine fremde Sache wird eine Aufgabe ; Endgültiges nie mit « Alles machen »", async () => {
  const b = karte("person_entfernen", [["Person", n]]), gesagt = []; expect(naechste(b, { welt: w, jetzt }).length).toBeGreaterThan(2);
  const l = await folgenLesen(b, { welt: w, jetzt, kontext: { drole: "verwaltung" }, lies: async (s) => { gesagt.push(s); if (/Rückgabe von/u.test(s) && !/Aufgabe/u.test(s)) return { fremd: true, blockiert: true }; if (/Fahrzeug weg/u.test(s)) return null; return geht(s, /Sperr den Zugang/u.test(s) ? { pruefungen: [{ text: "Das lässt sich nicht zurücknehmen" }] } : {}); } });
  expect(l.length).toBeLessThanOrEqual(4); expect(l[0].text).toMatch(/Aufgabe an/u); expect(l.some((x) => /Fahrzeug weg/u.test(x.satz))).toBe(false); expect(l.find((x) => /Zugang/u.test(x.satz)).alle).toBe(false);
});
it("das Bett bleibt, wenn der Aufenthalt lange nach der Rückkehr weiterläuft", async () => {
  const b = karte("krank_eintragen", [["Person", n], ["Zeit", "24.12.2026 bis 26.12.2026"]]), mit = (bis) => folgenLesen(b, { welt: w, jetzt, kontext: { drole: "master" }, lies: async (s) => (/Zimmer/u.test(s) ? geht(s, { auftrag: { id: "u", schritte: [{ args: { vorher: { von: "2026-12-20", bis } } }] } }) : null) });
  expect(await mit("2026-12-27")).toHaveLength(1); expect(await mit("2027-01-20")).toHaveLength(0);
});
it("eine unbekannte Karte, ein leerer Plan : nichts, kein Fehler", async () => { expect(naechste(karte("gibtsnicht", []), { welt: w, jetzt })).toEqual([]); expect(schichtenIn(p, "2026-12-24", "2026-12-26", {})).toEqual([]); expect(await folgenLesen(karte("krank_eintragen", []), { welt: {}, jetzt, kontext: null, lies: async () => null })).toEqual([]); });
it("krank : die Schichten der Karte brauchen Ersatz, auch wenn der Plan sie schon losgelassen hat ; ein offenes Bett bleibt bei zwei Tagen", async () => {
  const b = karte("krank_eintragen", [["Person", n], ["Zeitraum", "28.12.2026 bis 29.12.2026"], ["Schichten in dieser Zeit", "2: 28.12.2026, Testdorf BÜ · 29.12.2026, Testdorf BÜ"]]), t = naechste(b, { welt: { ...w, data: { ...w.data, weeks: [] } }, jetzt }).map((s) => s.satz);
  expect(t.slice(0, 2)).toEqual([`Such einen Ersatz für ${n} am 28.12.2026 und plan ihn ein`, `Such einen Ersatz für ${n} am 29.12.2026 und plan ihn ein`]);
  const offen = await folgenLesen(b, { welt: w, jetzt, kontext: { drole: "master" }, lies: async (s) => (/Zimmer/u.test(s) ? geht(s, { auftrag: { id: "u", schritte: [{ args: { vorher: { von: "2026-12-20", bis: "" } } }] } }) : null) }); expect(offen).toEqual([]);
});
it("nur noch eine Wahl offen : der Knopf öffnet die Karte mit ihrer Auswahl, nie mit « Alles machen » ; « Geprüft: 0 Fahrten » fällt weg", async () => {
  const b = karte("fz_werkstatt", [["Fahrzeug", "Kombi 3"], ["Fährt gerade", n], ["Tag", "24.12.2026"]]), l = await folgenLesen(b, { welt: w, jetzt, kontext: { drole: "fuhrpark" }, lies: async () => ({ blockiert: true, pruefungen: [] }), waehlen: async () => [{ text: "Kombi 4", frage: "x" }] });
  expect(l).toHaveLength(1); expect([l[0].wirkung, l[0].alle, l[0].befehl.wahl.length]).toEqual(["Du wählst: Kombi 4", false, 1]);
  const raus = karte("pl_raus", [["Person", n], ["Wann", "28.12.2026"]]), r = await folgenLesen(raus, { welt: w, jetzt, kontext: { drole: "master" }, lies: async (s) => (/Prüfe die Fahrten/u.test(s) ? geht(s, { entwurf: { zeilen: [["Geprüft", "0 Fahrten"]] } }) : geht(s, /Ersatz/u.test(s) ? { titel: "Im Plan ausführen" } : {})) });
  expect(r.some((x) => /Fahrten anpassen/u.test(x.text))).toBe(false); const e = r.find((x) => /^Ersatz/u.test(x.text)); expect([e.alle, /und plan ihn ein$/u.test(e.satz)]).toEqual([false, true]);
});
it("nur weitergegeben : nichts folgt ; was ein anderer macht, wird eine Aufgabe, beim Qualitätsmanagement eine Frage ; die eigene Sache kommt in die eigenen Aufgaben", async () => {
  const krank = karte("krank_eintragen", [["Person", n], ["Zeitraum", "28.12.2026 bis 28.12.2026"], ["Schichten in dieser Zeit", "1: 28.12.2026, Testdorf BÜ"]]), nurWeiter = async (s) => (/^(?:Weise|Frag|Leg)/u.test(s) ? geht(s) : null), f = (b, drole) => folgenLesen(b, { welt: w, jetzt, kontext: { drole }, lies: nurWeiter });
  expect(await f(karte("krank_eintragen", [["An", "Einsatzleitung"], ["Text", `Bitte prüfen: Trag eine Krankmeldung für ${n} ein, von 28.12.2026 bis 29.12.2026`]]), "fuhrpark")).toEqual([]);
  expect((await f(krank, "verwaltung"))[0].satz).toBe(`Weise der Einsatzleitung eine Aufgabe zu: Ersatz für ${n} finden, 28.12.2026, bis 26.12.2026`); expect((await f(krank, "qm"))[0].satz).toMatch(/^Frag die Einsatzleitung: Könnt ihr/u); expect(await f(krank, "master")).toEqual([]);
  expect((await f(karte("abweichung", [["Baustelle", "Bahnhof Muster"]]), "qm")).map((x) => x.satz)[0]).toMatch(/^Leg mir eine Aufgabe an: Maßnahme/u);
});
// Beim Öffnen : was die Person gleich gefragt hätte.
const auf = (drole, extra = {}) => oeffnung({ kontext: { drole, person: { name: "Eva Probe" } }, welt: () => w, vorrat: { welt: w.fragen, nachgelesen: { has: () => true }, holen: async () => {} }, ...extra });
it("jede Morgenfrage gehört dem Beruf : verstanden und nicht verweigert", () => { for (const d of Object.keys(OEFFNUNG_FRAGEN)) for (const [, q] of fragenFuerBeruf(d)) { const e = frageStellen(q, { drole: d, person: { name: "Eva Probe" } }, w); expect(e.erkannt && !e.refus, `${d}: ${q}`).toBe(true); } });
it("jeder Beruf bekommt seine Zeilen, jede mit ihrer Frage ; kein « gehört nicht zu deinem Profil », keine leere Zeile", async () => {
  for (const d of Object.keys(OEFFNUNG_FRAGEN)) { const r = await auf(d); expect(r, d).toBeTruthy(); const t = r.f.saetze.slice(1).map((s) => s.text); expect(t.length, d).toBe(r.f.vorschlaege.length); expect(t.join(" "), d).not.toMatch(/gehört nicht|dein Profil|wird gelesen/u); }
  expect((await auf("einsatzleiter")).f.saetze.map((s) => s.text).join(" ")).toMatch(/ohne Person.*Änderung am Plan.*abgelaufen/u); expect((await auf("fuhrpark")).f.saetze[1].text).toMatch(/^TÜV/u);
});
it("wo nichts ist, steht nichts", async () => {
  expect(kernzeile({ saetze: [{ text: "Seit gestern hat sich nichts geändert." }] })).toBe(null); expect(kernzeile({ art: "refus", saetze: [{ text: "x" }] })).toBe(null); expect(kernzeile({ saetze: [{ text: "Morgen: alle 3 geplanten Schichten sind bestätigt." }] })).toBe(null);
  expect(await auf("master", { fragen: [["x", "blablub gibtsnicht"]] })).toBe(null); expect(await oeffnung({ kontext: null, welt: () => w })).toBe(null);
});
