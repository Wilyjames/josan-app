// S2 25.12 — die kurzen Aufträge zum offenen Dossier : « nimm B », « nur Samstag », « mach das », « zurück ». Erfundene Welt.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"); const { fertige, wilyBeginnt, dossierWort, dossierFrage, fragtDossier, dossierInHand } = await import("../../modules/assistent/dossierGespraech1225.js"), { beginnt, heuteNichtMehr } = await import("../../modules/assistent/wilyBeginnt1225.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { dossierOeffnen } = await import("../../lib/zwilling/dossier1225.js");
beforeAll(() => schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an", "zwilling:loest_alles_1224": "an" }))); afterAll(() => schalterLeserSetzen(null));
const jetzt = new Date("2026-12-24T11:00:00+01:00"), wer = { drole: "master", name: "Eva Leitung", id: "u1", schreibRechte: null, jetzt };
const beleg = (n) => ({ id: `anfrage:${n}`, name: "Musterstadt Gbf", leute: [`m${n}`], namen: [`Person ${n}`] }), zeilen = [{ titel: "Tankbeleg fehlt", ursache: "beleg", dinge: [beleg(1), beleg(2)] }, { titel: "Zahlung offen", ursache: "zahlung", dinge: [{ id: "rechnung:7" }] }, { titel: "Schicht nicht bestätigt", ursache: "zusage", dinge: [{ id: "schicht:2026-12-28:0-1", name: "Testdorf BÜ", leute: ["m3"], namen: ["Enno Sandmark"], tag: "2026-12-29" }] }];
const texte = (f) => f.saetze.map((s) => s.text).join(" | ");
const D = dossierOeffnen({ art: "person", titel: "Posten offen", ort: "Testdorf BÜ", dinge: [{ id: "schicht:2026-12-21:0-5", name: "Testdorf BÜ", tag: "2026-12-26", von: "06:00", bis: "14:00", funktion: "SA" }, { id: "schicht:2026-12-21:0-6", name: "Testdorf BÜ", tag: "2026-12-27", von: "06:00", bis: "14:00", funktion: "SI", grund: "Enno Sandmark hat zu wenig Ruhe" }], loesungen: [{ id: "a", knopf: "Alba Testmann einsetzen", wirkung: "Alba steht dann im Plan.", beste: true }, { id: "b", knopf: "Freiwillige fragen", wirkung: "Alle bekommen eine Nachricht." }], frist: { am: "2026-12-24T17:00:00Z", warum: "Danach reicht die Ruhezeit nicht." }, liegtBei: null });
const { dossierAuftrag } = await import("../../modules/assistent/dossierAuftrag1225.js"), { dossierMerken, dossierLesen } = await import("../../lib/zwilling/dossierSpeicher1225.js"), { dossierGewaehlt } = await import("../../lib/zwilling/dossier1225.js");
const los = (q, d = D, faden = []) => dossierAuftrag(q, { faden, jetzt, dossier: d, wer }), ids = (r) => r.f.loesen.dinge.map((x) => x.id);
it("« nur Samstag », « ohne Sonntag », « alles wieder » : die Wahl im Dossier ; ein Tag ohne Sache wird gesagt", () => {
  const s = los("nur Samstag"); expect(ids(s)).toEqual(["schicht:2026-12-21:0-5"]); expect(texte(s.f)).toMatch(/^Nur das: Testdorf BÜ · 26\.12\.2026/u); expect(ids(los("ohne Sonntag"))).toEqual(["schicht:2026-12-21:0-5"]); expect(ids(los("mach nur den ersten"))).toEqual(["schicht:2026-12-21:0-5"]);
  expect(ids(los("alles wieder", s.f.dossier))).toHaveLength(2); expect(texte(los("nur Montag").f)).toMatch(/^Am 28\.12\.2026 ist in diesem Dossier nichts offen/u); expect(texte(los("ohne Samstag", s.f.dossier).f)).toMatch(/bliebe nichts übrig/u);
});
it("« nimm B » zeigt genau diesen Weg ; das « Ja » drückt ihn erst danach ; einen vierten Weg gibt es nicht", () => {
  const a = los("nimm A"), b = los("nimm Lösung zwei"); expect(texte(a.f)).toMatch(/^A: /u); expect(texte(b.f)).toMatch(/^B: /u); expect(b.f.dossier.variante).toBe("B"); if (b.f.loesen.haupt) expect(b.f.loesen.haupt.id).not.toBe(a.f.loesen.haupt && a.f.loesen.haupt.id); for (const q of ["ich nehme die zweite Variante", "Variante B", "lieber B"]) expect(texte(los(q).f), q).toBe(texte(b.f));
  const m = los("mach das"); expect(m.f.loesen.dinge).toHaveLength(2); expect(texte(m.f)).toMatch(/Soll ich\?|Tipp bitte auf den Knopf/u); expect(texte(los("zeig mir vorher").f)).toMatch(/^Noch ist nichts geändert\./u);
});
it("in der Probe kein Knopf ; « zurück » geht dorthin, wo es offen war ; das offene Dossier aus Smart merkt sich die Wahl", () => {
  const p = los("mach das", { ...D, modus: "simulation" }); expect(p.f.loesen).toBe(undefined); expect(texte(p.f)).toMatch(/Das ist eine Probe/u); expect(los("zurück", { ...D, zurueck: { view: "plan" } })).toEqual({ oeffne: { view: "plan" } }); expect(los("zurück")).toBe(null);
  dossierMerken({ ...D, gelesenAm: jetzt.toISOString() }, wer); dossierAuftrag("nur Samstag", { faden: [], jetzt, wer }); expect(dossierGewaehlt(dossierLesen(wer)).map((x) => x.id)).toEqual(["schicht:2026-12-21:0-5"]); dossierMerken(null, wer);
});
it("ein Satz mit eigener Sache gehört nicht dem Dossier ; ohne Dossier und bei offener Karte bleibt alles, wie es war", () => {
  for (const q of ["nimm Enno aus dem Plan", "nur Bruno Probst am Montag nach Hanau", "mach das Licht im Lager an", "ohne Helm darf niemand rein", "nimm zwei Helme", "Setz B auf Samstag", "alles gut", "zurück an den Absender"]) expect(los(q), q).toBe(null);
  expect(los("mach das", null)).toBe(null); expect(texte(los("nimm B", null).f)).toMatch(/^Gerade ist keine Sache offen/u); expect(los("nimm B", null, [{ f: { vorschlaege: [{ text: "x" }] } }])).toBe(null); expect(los("nimm B", D, [{ befehl: {}, stand: "offen" }])).toBe(null);
  const u = unterwegs("nur Samstag", { welt: { data: {} }, kontext: { drole: "master", permissions: {} }, faden: [], jetzt, dossier: D }); expect(u.klar).toBe(true); expect(u.f.loesen.dinge).toHaveLength(1);
});

describe("« do » auf Schwäbisch ist da, nicht Donnerstag", () => {
  it("nur der gesagte Tag wird ein Tag", async () => {
    const { tagKurz } = await import("../../modules/assistent/voll1224/planWorte.js");
    expect(tagKurz("goht net, do fehlet scho zwoi")).toBe("goht net, da fehlet scho zwoi");
    expect(tagKurz("dr bruno isch am do krank")).toBe("dr bruno isch am donnerstag krank");
    expect(tagKurz("bruno do 7 uhr")).toBe("bruno donnerstag 7 uhr");
    expect(tagKurz("bruno do frei")).toBe("bruno donnerstag frei");
  });
});

describe("eine Frage mit dem Fragewort in der Mitte wird kein Auftrag", () => {
  it("Fragen ja, Aufträge und weitergegebene Fragen nein", async () => {
    const { frageMitten } = await import("../../lib/assistent/frageMitten1225.js");
    for (const s of ["bus 5 wann kommt der endlich ausser werkstatt", "bis wann muss ich haus übungsblick kündigen", "treffpunkt beispielhausen is das immer noch der parkplatz oder wurd das geändert"]) expect(frageMitten(s), s).toBe(true);
    for (const s of ["Treffpunkt Beispielhausen ist jetzt der Parkplatz", "Frag Bruno Probst, wann er kommt", "Sag allen in Testdorf: wann ist Schluss, sagt der Teamleiter", "Kündige das Haus Übungsblick zum 31.03.2027", "Bus 5 kommt am Montag in die Werkstatt"]) expect(frageMitten(s), s).toBe(false);
  });
});
