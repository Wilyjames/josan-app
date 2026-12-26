// S5, 25.12.2026 — « Erledigt » nur, wenn es jemand liest : Konto vorhanden, richtiger Team-Chat. Alles erfunden.
import { describe, it, expect } from "vitest";
import { nurMitKonto, ohneKontoSatz } from "../../modules/assistent/voll1224/kontoDa1225.js";
import { nachrichten } from "../../modules/assistent/handelnBueroHilfe.js";

const LEUTE = [{ id: "a1", name: "Alba Testmann", tel: "0100 1" }, { id: "b2", name: "Falk Demowski" }, { id: "c3", name: "Kira Vorlage" }];
const welt = { data: { stammdaten: { mitarbeiter: LEUTE } } }, konto = (weg) => async (ids) => ids.filter((i) => weg.includes(i));
const karte = (leute) => { const r = nachrichten(leute.map((m) => ({ maId: m.id, name: m.name, text: "Tor Nord" })), { kontext: { person: { name: "Eva Probe" } }, welt, zeilen: [] });
  return { entwurf: { art: "buero", zeilen: r.zeilen }, pruefungen: [], blockiert: false, auftrag: { id: "nachricht-senden", schritte: r.schritte, vorschau: [...r.schritte.map((s) => s.text), "Den Vorgang im Verlauf eintragen"] } }; };

describe("wer kein Konto hat, liest nichts", () => {
  it("eine Person ohne Konto: kein Ja, mit Telefonnummer", async () => {
    const b = await nurMitKonto(karte(LEUTE.slice(0, 1)), { welt, konto: konto(["a1"]) });
    expect(b.blockiert).toBe(true); expect(b.pruefungen.at(-1).text).toBe("Alba Testmann hat kein aktives Konto in der App und liest die Nachricht nicht. Es wird nichts gesendet. Bitte selbst anrufen: 0100 1");
  });
  it("drei Personen, eine ohne Konto: zwei Nachrichten, die dritte steht da", async () => {
    const b = await nurMitKonto(karte(LEUTE), { welt, konto: konto(["b2"]) });
    expect(b.blockiert).toBe(false); expect(b.auftrag.schritte.map((s) => s.args.an)).toEqual(["ma:a1", "ma:c3"]);
    expect(b.entwurf.zeilen[0]).toEqual(["An (2)", "Alba Testmann, Kira Vorlage"]); expect(JSON.stringify(b.auftrag.vorschau)).not.toMatch(/Falk/); expect(b.pruefungen.at(-1).text).toMatch(/Falk Demowski/);
  });
  it("alle mit Konto: die Karte bleibt dieselbe; nicht gelesen: es steht da; Demo: nichts", async () => {
    const k = karte(LEUTE); expect(await nurMitKonto(k, { welt, konto: konto([]) })).toBe(k); expect(await nurMitKonto(k, { welt, konto: async () => undefined })).toBe(k);
    expect((await nurMitKonto(k, { welt, konto: async () => null })).pruefungen.at(-1).text).toMatch(/nicht gelesen/);
  });
  it("die Notiz « erinnert » nennt nur, wer erinnert wurde", async () => {
    const k = karte(LEUTE); k.auftrag.schritte.push({ porte: "bestaetigungErinnert", args: { woche: "x", namen: LEUTE.map((m) => m.name) }, text: "Vermerken" });
    expect((await nurMitKonto(k, { welt, konto: konto(["b2"]) })).auftrag.schritte.at(-1).args.namen).toEqual(["Alba Testmann", "Kira Vorlage"]);
  });
  it("« Die Person bekommt eine Nachricht » gilt nur mit Konto", async () => {
    const k = { entwurf: { zeilen: [["Person", "Alba Testmann"]] }, pruefungen: [{ art: "offen", stand: "offen", text: "Die Person bekommt eine Nachricht." }], auftrag: { schritte: [{ porte: "x", args: {}, text: "Genehmigen" }] } };
    expect((await nurMitKonto(k, { welt, konto: konto(["a1"]) })).pruefungen.at(-1).text).toMatch(/Kein aktives Konto.*Alba Testmann/); expect(await nurMitKonto(k, { welt, konto: konto([]) })).toBe(k);
    const mit = { ...k, entwurf: { zeilen: [["Person", "Alba Testmann"], ["Gleichzeitig abwesend", LEUTE.map((m) => m.name).filter((n) => n !== "Alba Testmann").join(" · ")]] } }; expect(await nurMitKonto(mit, { welt, konto: async (ids) => ids.filter((i) => i !== "a1") }), "wer nur auch weg ist, wird nicht angerufen").toBe(mit);
    expect(await ohneKontoSatz(["Niemand Bekannt"], welt, konto(["a1"]))).toBe("");
  });
  it("wer ausgenommen ist, wird nicht zum Anrufen genannt ; eine Nachricht nur an die Leitung verspricht der Person nichts (S1 26.12)", async () => {
    const k = (text, zeilen) => ({ entwurf: { zeilen }, pruefungen: [{ art: "offen", stand: "offen", text }], auftrag: { schritte: [{ porte: "x", args: {}, text: "Eintragen" }] } });
    const a = await nurMitKonto(k("Jede Person bekommt eine Nachricht.", [["Personen", "Alba Testmann"], ["Nicht dabei", "Falk Demowski"]]), { welt, konto: konto(["a1", "b2"]) }); expect(a.pruefungen.at(-1).text).toMatch(/Alba Testmann$/);
    const b = k("Geschäftsführung und Lohnbuchhaltung bekommen eine Nachricht.", [["Person", "Alba Testmann"]]); expect(await nurMitKonto(b, { welt, konto: konto(["a1"]) })).toBe(b);
  });
});
