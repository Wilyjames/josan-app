// ZWILLING-SMART-4, 26.12.2026 — EIN AUSHANG ANS SCHWARZE BRETT, gesagt und bis zum « Ja » und zurück gespielt : dieselbe Tür wie der Knopf « Veröffentlichen », der Speicher der Vorführung, alles erfunden.
import { it, expect, vi, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" })); vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
schalterLeserSetzen(() => KARTE);
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { aushangTueren, AUSHANG_SCHALTER } = await import("../../modules/assistent/voll1224/aushang1226.js"), { notificationsRepository } = await import("../../modules/notifications/repository.js");
const JETZT = new Date("2026-12-26T09:00:00Z"), MA = ["Eva Einsatz", "Tim Teamleiter", "Anna Arndt"].map((name, i) => ({ id: `m${i}`, name, funktion: i ? "100 SI" : "150 SA" })), WELT = { file: {}, wissen: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [], preis: 1.8 }, weeks: [] } }, K = (d) => ({ drole: d, person: { name: "Kim Büro" } });
const befehl = (s, d = "chefin") => bueroBefehl(s, { welt: WELT, kontext: K(d), jetzt: JETZT }), gelesen = (s, d = "chefin") => { const r = unterwegs(s, { welt: WELT, kontext: K(d), jetzt: JETZT, faden: [], ordre: (q) => befehl(q, d) }); return (r && r.satz) || s; }, karte = async (s, d = "chefin") => bueroLesen(befehl(gelesen(s, d), d), { welt: WELT, kontext: K(d), jetzt: JETZT });
const halt = (b) => ((b.pruefungen || []).find((p) => p.art === "halt") || {}).text, brett = async () => (await sGet("state:anschlaege", { items: [] })).items, S = "Häng ans Schwarze Brett: Inventur ist am 04.01.2027 um 9 Uhr";
beforeEach(async () => { vi.restoreAllMocks(); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", [AUSHANG_SCHALTER]: "an" }); await sSet("app:stammdaten", WELT.data.stammdaten); });

it("so sagt man es, und die Karte ist die des Aushangs ; ein QR-Aushang und eine Frage sind es nicht", () => {
  const id = (s) => ((befehl(gelesen(s)) || {}).buero || {}).id;
  for (const s of [S, "Schreib einen Aushang: Tor 2 ist bis Freitag gesperrt", "Bitte häng ans schwarze Brett für die Sakras: neue Westen liegen im Lager", "Mach einen Aushang für alle Mitarbeiter: Betriebsruhe ab 23.12.", "Neuer Aushang: Der Parkplatz ist zu"]) expect([s, id(s)]).toEqual([s, "aushang_neu"]);
  for (const s of ["Druck den QR-Aushang für Halle 3", "Wer hat den Aushang nicht gelesen?", "Schreib Eva Einsatz: Der Aushang hängt schief"]) expect([s, id(s) === "aushang_neu"]).toEqual([s, false]);
});
it("Taste aus : nichts davon", () => { delete KARTE[AUSHANG_SCHALTER]; expect(((befehl(gelesen(S)) || {}).buero || {}).id).not.toBe("aushang_neu"); });
it("vor dem Ja : der ganze Text, für wen, an wie viele ; nichts ist geschrieben", async () => {
  const b = await karte(S), z = Object.fromEntries(b.entwurf.zeilen); expect(halt(b)).toBe(undefined); expect(z.Aushang).toBe("Inventur ist am 04.01.2027 um 9 Uhr"); expect(z.Für).toBe("Alle"); expect(z["Geht an"]).toBe("3 Mitarbeiter und 15 Profile im Büro"); expect(await brett()).toHaveLength(0);
  const s = await karte("Häng ans Schwarze Brett für die Sakras: neue Westen"); expect(Object.fromEntries(s.entwurf.zeilen)["Geht an"]).toBe("1 Mitarbeiter");
});
it("Ja, noch einmal Ja, zurück : ein Aushang, die Meldungen dazu, dann nichts mehr", async () => {
  const an = vi.spyOn(notificationsRepository, "sendeAlle").mockResolvedValue(), weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockResolvedValue(), x = (await karte(S)).auftrag.schritte.at(-1), t = aushangTueren(); expect((await karte(S)).auftrag.schritte.at(-1).args.ruf).toBe(x.args.ruf);
  expect((await t.aushangNeu1226(x.args)).ok).toBe(true); expect((await t.aushangNeu1226(x.args)).ok).toBe(true); expect((await brett()).map((a) => [a.text, a.von, a.zielgruppe])).toEqual([["Inventur ist am 04.01.2027 um 9 Uhr", "Kim Büro", "alle"]]); expect(an).toHaveBeenCalledTimes(1); expect(an.mock.calls[0][0]).toHaveLength(18);
  expect((await karte(S)).auftrag.schritte.at(-1).args.ruf).not.toBe(x.args.ruf);
  const z = await t.aushangNeu1226Zurueck(x.args); expect(z.ok, JSON.stringify(z)).toBe(true); expect(await brett()).toHaveLength(0); expect(weg).toHaveBeenCalledTimes(1); expect((await t.aushangNeu1226Zurueck(x.args)).ok).toBe(false);
});
it("ohne Recht, für eine einzelne Baustelle, schon vorbei, leer : ein klarer Satz statt eines Knopfes", async () => {
  expect(halt(await karte(S, "lohn"))).toMatch(/dein Profil nicht/u); expect((await aushangTueren().aushangNeu1226({ titel: "x", text: "y", zielgruppe: "alle", profil: "lohn" })).ok).toBe(false);
  expect(halt(await karte("Häng ans Schwarze Brett für Halle 3: Tor ist zu"))).toMatch(/einzelne Personen/u); expect(halt(await karte("Häng ans Schwarze Brett, gültig bis 01.12.2026: Tor ist zu"))).toMatch(/muss noch kommen/u);
});
