// SMART · KETTE 26.12 (clé smart:kette_klar_1226) — la réponse du remplaçant arrive chez qui a ouvert la chaîne ; Wily dit la même chose que la carte. Noms inventés.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { readFromKarte } from "../../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import { ersatzAntwortMelden, ketteImZiel } from "../ketteGlocken1226.js";
import { KETTE_KLAR, WARTET } from "../ketteKlar1226.js";
import { ketteKlarAntwort } from "../../assistent/wissen/ketteKlarSatz1226.js";
import { ABSICHT } from "../../assistent/wissen/vertrag.js";

const an = (v = "an") => schalterLeserSetzen(() => ({ [KETTE_KLAR]: v }));
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); an(); });
afterEach(() => { schalterLeserSetzen(readFromKarte); setDemo(false); vi.restoreAllMocks(); });

const ORT = { weekTag: "2026-12-28", block: 1, tag: 2 };
const kette = (rolle) => ({ id: "k1", eroeffnetRolle: rolle });
const frage = (rolle) => notificationsRepository.sende({ id: "k1:frage", an: "ma:m1", typ: "schicht_bestaetigung", prioritaet: "wichtig", titel: "Ersatzschicht, bitte bestätigen", text: "x", ziel: { tab: "plan", ...ORT, ...ketteImZiel(kette(rolle)) } });
const alle = (typ) => notificationsRepository.meldungenVomTyp([typ]);
const ruf = (status, ort = ORT, maId = "m1") => ersatzAntwortMelden([{ maId, ziel: ort }], { name: "Ada Muster", status });

describe("der Ersatz hat geantwortet", () => {
  it("ein Teamleiter hat die Kette geöffnet : er erfährt die Zusage, und die Frage beim Ersatz ist weg", async () => {
    await frage("teamleiter"); expect(await ruf("bestaetigt")).toBe(1);
    const l = await alle("zuweisung_status"); expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ an: "dispo:teamleiter", titel: "Ersatz: Ada Muster hat zugesagt", text: "Die Kette geht weiter.", ziel: { view: "lage" } });
    expect(await alle("schicht_bestaetigung")).toHaveLength(0);
  });
  it("Absage : wichtig, und was fehlt", async () => {
    await frage("chefin"); await ruf("abgelehnt"); expect((await alle("zuweisung_status"))[0]).toMatchObject({ an: "dispo:chefin", prioritaet: "wichtig", text: "Die Kette braucht einen anderen Ersatz." });
  });
  it("die Einsatzleitung hat ihre Glocke schon : keine zweite", async () => {
    await frage("einsatzleiter"); expect(await ruf("bestaetigt")).toBe(0); expect(await alle("zuweisung_status")).toHaveLength(0); expect(await alle("schicht_bestaetigung")).toHaveLength(0);
  });
  it("eine andere Schicht, eine andere Person : nichts", async () => {
    await frage("teamleiter"); expect(await ruf("bestaetigt", { ...ORT, tag: 3 })).toBe(0); expect(await ruf("bestaetigt", ORT, "m2")).toBe(0); expect(await alle("schicht_bestaetigung")).toHaveLength(1);
  });
  it("AUS : wie gestern", async () => {
    await frage("teamleiter"); an("aus"); expect(ketteImZiel(kette("teamleiter"))).toEqual({}); expect(await ruf("bestaetigt")).toBe(0); expect(await alle("schicht_bestaetigung")).toHaveLength(1);
  });
});

describe("Wily sagt dasselbe wie die Karte", () => {
  const w = (mehr) => ({ id: "k1#a", ketteId: "k1", kette: "abwesenheit", schritt: "plan_ersetzen", nr: 1, von: 6, name: "Musterstadt", seit: null, fuer: ["einsatzleiter"], bei: ["einsatzleiter"], grund: "", nebenbei: null, ...mehr });
  const lage = (mir, andere = [], mehr = {}) => ({ gelesen: true, laeuft: mir.length + andere.length, wartetAufDich: mir, andere, nichtGelesen: 0, ...mehr });
  const frag = (l, p = {}) => ketteKlarAntwort({ drole: "einsatzleiter", absichten: [ABSICHT.STATUS], ...p }, l, { T: "Ketten", ziel: { view: "lage" }, schrittWort: (s) => s, profil: (r) => r });
  it.each([[WARTET.JA, "wartet auf dein Ja"], [WARTET.AUFGABE, "wartet auf deine Aufgabe"], [WARTET.FEHLER, "ging nicht"], [WARTET.FEHLT, "die Aufgabe dazu fehlt"], [WARTET.VORBEI, "Die Schicht ist vorbei"], [WARTET.ZUSAGE, "hat noch nicht zugesagt"]])("%s", (art, satz) => {
    expect(frag(lage([w({ art })])).zeilen[0].text).toContain(satz);
  });
  it("blockiert : bei wem und warum", () => {
    expect(frag(lage([w({ art: WARTET.STEHT, bei: ["material"], grund: "Pläne fehlen" })])).zeilen[0].text).toMatch(/blockiert bei material · Grund: Pläne fehlen/);
  });
  it("bei anderen : das Profil und was fehlt ; ungelesen wird gesagt, nie angeklagt", () => {
    const r = frag(lage([], [w({ art: WARTET.JA, bei: ["chefin"] }), w({ art: WARTET.AUFGABE, bei: ["unterkunft"], ungelesen: true })], { nichtGelesen: 1 }));
    expect(r.zeilen.map((z) => z.text)).toEqual(["chefin · plan_ersetzen · Ersatz: Musterstadt · Schritt 1 von 6 · das Ja fehlt"]);
    expect(r.grenze).toBe("1 Kette ist nicht vollständig gelesen."); expect(r.kopf).toContain("1 auf andere Profile");
  });
});
