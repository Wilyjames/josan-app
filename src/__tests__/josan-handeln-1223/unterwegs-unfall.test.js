// MA-1 (24.12.2026) — « Es hat einen Unfall gegeben » au bureau : d'abord les secours, puis la Verwaltung, après un « Ja ». Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => an.wert }));
const { unterwegs, kurzGesagt } = await import("../../modules/assistent/unterwegs.js");
const JETZT = new Date("2026-12-24T05:00:00Z"), welt = { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }] } }, antraege: [], wissen: {} };
const u = (q, { drole = "teamleiter", faden = [] } = {}) => unterwegs(q, { welt, kontext: { drole, person: { name: "Emil Leitung", maId: "m9" } }, faden, jetzt: JETZT });
const kopf = (q, o) => { const r = u(q, o); return r && r.f ? r.f.saetze[0].text : null; }, HILFE = "Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.";
beforeEach(() => { an.wert = true; });

describe("Josan: ein Unfall", () => {
  it.each(["Es hat einen Unfall gegeben", "Unfall!", "Wir hatten einen Arbeitsunfall", "Dario Beispiel ist verletzt", "Dario ist gestürzt und kommt heute nicht", "Einer blutet stark", "Ein Kollege ist bewusstlos", "Wir brauchen einen Krankenwagen", "Unfall mit dem Bus", "Es gab einen Verkehrsunfall",
    "Was mache ich bei einem Unfall?", "Wie melde ich einen Unfall?"])("%s : d'abord les secours", (q) => { for (const drole of ["teamleiter", "einsatzleiter", "chefin"]) expect(kopf(q, { drole }), drole).toBe(HILFE); });
  it.each(["Gab es diese Woche einen Unfall?", "Welche Unfälle sind offen?", "Hat es einen Unfall gegeben?", "Zeig mir den Unfall von gestern", "Es gab keinen Unfall", "Niemand ist verletzt", "Die Ruhezeit ist verletzt", "Hier wurde eine Regel verletzt", "Unfallverhütung Schulung", "Wer fehlt heute?",
    "Weise der Verwaltung eine Aufgabe zu: Unfall aufnehmen", "Schick Dario Beispiel eine Nachricht: es gab einen Unfall"])("%s : pas une alerte", (q) => expect(kopf(q)).not.toBe(HILFE));
  it("« ja » prépare la tâche, sans nom ni blessure ; « nein » ne fait rien ; clé AUS : comme hier", () => {
    const satz = "Dario Beispiel blutet, Unfall", r = u(satz), faden = [{ id: "a", text: satz, f: r.f }]; expect(r.f.art).toBe("praezisierung"); expect(r.f.saetze.at(-1).text).toBe("Soll ich der Verwaltung Bescheid geben?");
    expect(u("ja", { faden }).satz).toBe("Weise der Verwaltung eine Aufgabe zu: Es gab einen Unfall, bitte sofort bei mir melden und den Unfall aufnehmen, bis 24.12.2026"); expect(JSON.stringify(r.f)).not.toMatch(/Dario|blutet/);
    expect(u("nein", { faden }).f.saetze[0].text).toBe("Gut, ich mache nichts."); expect(kurzGesagt({ f: r.f })).toMatch(/^Zuerst helfen\. .*112/); an.wert = false; expect(u(satz)).toBeNull();
  });
  it("avec un Fahrzeug, le Fuhrpark se choisit aussi", () => { const q = "Unfall mit dem Bus", f = u(q).f; expect(f.vorschlaege.map((v) => v.text)).toEqual(["Ja, Verwaltung", "Lieber Fuhrpark"]); expect(u("Fuhrpark", { faden: [{ id: "a", text: q, f }] }).satz).toMatch(/^Weise dem Fuhrpark eine Aufgabe zu/); });
});
