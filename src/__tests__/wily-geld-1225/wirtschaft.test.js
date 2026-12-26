// Z2, 25.12.2026 — die Aufträge der Rentabilität an den echten Türen (Speicher der Vorschau, erfundene Namen) : Karte, Ja, Basis wieder gelesen, Rückgängig, und ohne Recht nichts.
import { it, expect, beforeEach, vi } from "vitest"; import { MEM, setDemo } from "../../lib/storage.js"; import { WIRT_GESTEN, WIRT_TUER as T, wirtTueren, regelWerte, fristAus } from "../../modules/assistent/voll1224/wirtschaft1225.js"; import { WELT, JETZT } from "./_banc.js";
vi.mock("../../modules/notifications/repository.js", async (o) => { const m = await o(); return { ...m, notificationsRepository: { ...m.notificationsRepository, sende: async () => null } }; });
const E = "state:statistik_entscheidungen", R = "state:statistik_wirtschaftregeln", t = wirtTueren(), lies = (k) => (typeof MEM[k] === "string" ? JSON.parse(MEM[k]) : MEM[k]), karte = (satz, drole = "chefin") => WIRT_GESTEN.find((g) => g.re.test(satz)).lesen({ satz, welt: WELT, jetzt: JETZT, kontext: { drole } });
const ja = async (satz, drole) => { const k = await karte(satz, drole); expect(k.schritt, JSON.stringify(k)).toBeTruthy(); const a = { ...k.schritt.args, von: "Eva Probe" }, ergebnis = await t[k.schritt.porte](a); return { k, ergebnis, zurueck: () => t[`${k.schritt.porte}Zurueck`]({ ...a, ergebnis }) }; };
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); MEM[E] = { entscheidungen: [] }; MEM[R] = {}; });
const VOLL = "Schlag eine Wirtschafts-Maßnahme vor für Musterstadt Gbf: Fahrten bündeln, verantwortlich Cleo Musterfeld, spart 300 Euro im Monat, bis 31.01.2027, weil Kosten zu hoch";
it("vorschlagen : alles aus dem Satz, einmal geschrieben, zurück heißt abgelehnt", async () => {
  const r = await ja(VOLL); expect(r.ergebnis.ok).toBe(true); expect(lies(E).entscheidungen).toHaveLength(1);
  expect(lies(E).entscheidungen[0]).toMatchObject({ baustelle: "Musterstadt Gbf", massnahme: "Fahrten bündeln", verantwortlich: "Cleo Musterfeld", problem: "Kosten zu hoch", potenzialKosten: 300, frist: "2027-01-31", status: "Vorgeschlagen" });
  expect((await karte(VOLL)).halt).toMatch(/schon vorgeschlagen/); expect((await r.zurueck()).ok).toBe(true); expect(lies(E).entscheidungen[0].status).toBe("Abgelehnt");
});
it("vorschlagen : was fehlt, wird gefragt", async () => {
  expect((await karte("Schlag eine Wirtschafts-Maßnahme vor")).halt).toMatch(/Baustelle/); expect((await karte("Schlag eine Wirtschafts-Maßnahme vor für Musterstadt Gbf")).halt).toMatch(/getan/);
  expect((await karte("Schlag eine Wirtschafts-Maßnahme vor für Musterstadt Gbf: Fahrten bündeln")).halt).toMatch(/verantwortlich/); expect((await karte("Schlag eine Wirtschafts-Maßnahme vor für Musterstadt Gbf: Fahrten bündeln, verantwortlich Cleo Musterfeld")).halt).toMatch(/Problem/);
});
it("weiterführen : Schritt für Schritt, nie einer übersprungen, und zurück", async () => {
  await ja(VOLL); const st = () => lies(E).entscheidungen[0].status, auf = (z) => `Setz die Wirtschafts-Maßnahme „Fahrten bündeln“ ${z}`; const zu = await karte(auf("auf Umgesetzt")); expect(zu.schritt).toBeUndefined(); expect(zu.halt).toMatch(/In Prüfung/);
  const r = await ja(auf("auf In Prüfung")); expect(st()).toBe("In Prüfung"); expect((await r.zurueck()).ok).toBe(true); expect(st()).toBe("Vorgeschlagen");
  for (const z of ["In Prüfung", "Entschieden", "In Umsetzung", "Umgesetzt"]) { await ja(auf("weiter")); expect(st()).toBe(z); } expect((await r.zurueck()).ok).not.toBe(true); expect((await karte(auf("weiter"))).halt).toMatch(/umgesetzt/i);
});
it("ablehnen und die Ablehnung aufheben : nur mit Grund", async () => {
  await ja(VOLL); const st = () => lies(E).entscheidungen[0].status; expect((await karte("Lehn die Wirtschafts-Maßnahme „Fahrten bündeln“ ab")).halt).toMatch(/Grund/); await ja("Lehn die Wirtschafts-Maßnahme „Fahrten bündeln“ ab: Zu teuer"); expect(st()).toBe("Abgelehnt");
  const r = await ja("Heb die Ablehnung der Wirtschafts-Maßnahme „Fahrten bündeln“ auf: Neue Zahlen"); expect(st()).toBe("In Prüfung"); expect((await r.zurueck()).ok).toBe(true); expect(st()).toBe("Abgelehnt");
});
it("die Ampel : Wert setzen, Unsinn abweisen, auf Standard, und zurück", async () => {
  expect(regelWerte("grün ab 15 Prozent, orange ab 4,5 Prozent, Datenqualität 80 Prozent")).toEqual({ margeGruen: 15, margeOrange: 4.5, qualitaetMin: 80 });
  const r = await ja("Setz die Regel der Wirtschaft: grün ab 15 Prozent"); expect(+lies(R).margeGruen).toBe(15); expect((await r.zurueck()).ok).toBe(true); expect(+lies(R).margeGruen).toBe(12); expect((await karte("Setz die Regel der Wirtschaft: orange ab 40 Prozent")).halt).toMatch(/unter Grün/);
  await ja("Setz die Regel der Wirtschaft: grün ab 20 Prozent"); const s = await ja("Setz die Regeln der Wirtschaft auf Standard zurück: War nur ein Versuch"); expect(lies(R)).toEqual({}); expect((await s.zurueck()).ok).toBe(true); expect(+lies(R).margeGruen).toBe(20);
});
it("ohne Recht schreibt keine Tür", async () => {
  for (const n of Object.values(T)) { expect((await t[n]({ profil: "mitarbeiter", von: "Probe" })).ok).not.toBe(true); expect((await t[`${n}Zurueck`]({ profil: "mitarbeiter", von: "Probe" })).ok).not.toBe(true); } expect(lies(E).entscheidungen).toEqual([]); expect(lies(R)).toEqual({});
});
it("bis wann : Datum, Monatsende, Wochen", () => { const f = (x) => fristAus(x, "2026-12-25"); expect([f("bis 31.1."), f("bis 31.01.2027"), f("bis Ende Februar"), f("in zwei Wochen"), f("frist: 5.2.27"), f("bis 31.02."), f("Fahrten bündeln")]).toEqual(["2027-01-31", "2027-01-31", "2027-02-28", "2027-01-08", "2027-02-05", "", ""]); });
