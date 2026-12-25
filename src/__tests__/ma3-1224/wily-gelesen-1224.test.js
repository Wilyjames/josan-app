// MA-3 (25.12.2026) — « Aushang gelesen », « Aufgabe erledigt », die Sprache : eine Karte mit dem Text, ein « Ja », die Funktion des Knopfs auf dem Bildschirm.
import { it, expect, vi, beforeEach, afterAll } from "vitest";
const S = vi.hoisted(() => ({ ruf: [], les: {}, fd: { offen: [], erledigt: [] }, items: [], fehler: [] }));
vi.mock("../../modules/anschlaege/repository.js", async (o) => ({ ...(await o()), anschlaegeRepository: { list: async () => ({ items: S.items }), lesungen: async () => S.les, alsGelesen: async (a) => { S.ruf.push(["gelesen", a]); S.les = { ...S.les, [a.id]: { [a.leserId]: new Date().toISOString() } }; }, lesungZuruecknehmen: async (a) => { S.ruf.push(["zurueck", a]); return { ok: true }; } } }));
vi.mock("../../modules/anforderungen/anforderungen.js", async (o) => ({ ...(await o()), anforderungenRepository: { fuerDich: async () => S.fd, antworten: async (id, a) => { if (S.fd.weg) throw new Error("Diese Anfrage ist schon geschlossen"); S.ruf.push(["antwort", id, a]); } } }));
vi.mock("../../modules/notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { zurueckziehenAlle: async (l) => { S.ruf.push(["glocken", l]); } } }));
vi.mock("../../lib/leseFehler.js", async (o) => ({ ...(await o()), leseFehlerFuer: () => S.fehler.length > 0 }));
vi.mock("../../lib/woche.js", async (o) => { const w = await o(); return { ...w, weekEinsaetze: (x) => (x && x.test ? x.test : w.weekEinsaetze(x)) }; });
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen, mitBueroTueren } from "../../modules/assistent/handelnBuero.js"; import { auftragAusfuehren } from "../../lib/assistent/auftragLauf.js"; import { MA_LESEN } from "../../modules/assistent/voll1224/ma.js"; import { MA_WIDERRUF } from "../../lib/assistent/widerruf1224/ma.js"; import { unterwegsMa } from "../../modules/assistent/unterwegsMa.js"; import { knopfHostSetzen } from "../../modules/maHeute/knoepfe1224.js"; import { kannWarten } from "../../modules/assistent/jaWarten1224.js";

const ICH = { name: "Max Muster", maId: "m1" }; let K, wochen = [];
const welt = () => ({ ma: { ...ICH, weeks: wochen, stamm: [], stammdaten: { mitarbeiter: [] }, nurLesen: false, antraege: [], ist: {}, anwesen: {}, material: {} } });
const karte = (satz) => { const kontext = { drole: null, person: ICH }, jetzt = new Date("2027-01-06T08:00:00Z"), b = bueroBefehl(satz, { welt: welt(), kontext, jetzt }); return b && bueroLesen(b, { welt: welt(), kontext, jetzt, lesen: { maAushaenge: MA_LESEN.maAushaenge, maFuerDich: MA_LESEN.maFuerDich, maPsaDa: MA_LESEN.maPsaDa } }); };
const ja = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Max Muster" }, tueren: mitBueroTueren({ maKern: K }) });
const halt = (b) => (b.pruefungen || []).filter((p) => p.art === "halt").map((p) => p.text).join(" ");
const frist = { gruppe: "spaeter", etikett: "bis Fr." };
beforeEach(() => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); S.ruf.length = 0; S.les = {}; S.fehler = []; S.fd = { offen: [], erledigt: [] }; S.items = [{ id: "a1", titel: "Kälte auf der Baustelle", text: "Warme Pause alle zwei Stunden.", zielgruppe: "alle", ts: "2026-12-20T08:00:00Z", von: "Büro" }]; K = { name: "Max Muster", me: { id: "m1", name: "Max Muster" }, nurLesen: false, data: { weeks: [], stammdaten: {} } }; });
afterAll(() => schalterLeserSetzen(null));

it("Aushang : der Text steht auf der Karte, das « Ja » unterschreibt, Rückgängig nimmt es zurück", async () => {
  const b = await karte("Ich habe den Aushang gelesen"); expect(JSON.stringify(b.entwurf)).toContain("Warme Pause alle zwei Stunden."); expect(kannWarten(b.auftrag)).toBe(true); const r = await ja(b); expect(r.ok, JSON.stringify(r)).toBe(true);
  expect(S.ruf[0]).toEqual(["gelesen", { id: "a1", leserId: expect.stringContaining("m1"), stand: null }]); expect(MA_WIDERRUF.maAushangGelesen.porte).toBe("maAushangZurueck"); await mitBueroTueren({ maKern: K }).maAushangZurueck({ id: "a1" }); expect(S.ruf.some((x) => x[0] === "zurueck" && x[1].grund)).toBe(true);
});
it("zwei Aushänge : Wily fragt welchen ; ein Wort daraus oder « alle » reicht", async () => {
  S.items.push({ id: "a2", titel: "Neue Tankkarte", text: "Ab Januar.", zielgruppe: "alle", ts: "2026-12-21T08:00:00Z" });
  expect(halt(await karte("Ich habe den Aushang gelesen"))).toContain("Welchen Aushang"); expect((await karte("aushang tankkarte gelesen")).auftrag.schritte.map((s) => s.args.id)).toEqual(["a2"]); expect((await karte("ich habe alle aushänge gelesen")).auftrag.schritte).toHaveLength(2);
});
it("schon bestätigt, nicht für mich, oder nicht gelesen : nichts wird geschrieben, und es wird gesagt", async () => {
  S.items[0].zielgruppe = "dispo"; expect(halt(await karte("Ich habe den Aushang gelesen"))).toContain("Kein Aushang wartet"); S.items = [{ id: "a1", titel: "X", text: "Y", zielgruppe: "alle", ts: "2026-12-20T08:00:00Z" }]; await ja(await karte("Ich habe den Aushang gelesen")); expect(halt(await karte("Ich habe den Aushang gelesen"))).toContain("Kein Aushang wartet");
  S.fehler = ["x"]; expect(halt(await karte("Ich habe den Aushang gelesen"))).toContain("lädt gerade nicht");
});
it("Checkliste : jeder Punkt steht da, das « Ja » meldet alle", async () => {
  S.fd.offen = [{ id: "c1", typ: "checkliste", faelligkeit: frist, details: { punkte: ["Helm", "Weste"] } }]; const b = await karte("die checkliste ist fertig"); expect(JSON.stringify(b.entwurf)).toContain("Weste"); await ja(b); expect(S.ruf).toEqual([["antwort", "c1", { punkte: [0, 1] }]]);
});
it("Aufgabe : was nur ein « Gesehen » braucht, wird erledigt ; ein Tankbeleg erst, wenn er gesendet ist", async () => {
  S.fd.offen = [{ id: "e1", typ: "erinnerung", titel: "Schlüssel abgeben", faelligkeit: frist, details: { text: "bis Freitag" } }]; await ja(await karte("Die Aufgabe ist erledigt")); expect(S.ruf).toEqual([["antwort", "e1", {}]]);
  S.fd.offen = [{ id: "t1", typ: "tankbeleg_anfordern", faelligkeit: frist, details: {} }]; expect(halt(await karte("Die Aufgabe ist erledigt"))).toContain("Tankbeleg senden"); S.fd.offen = []; expect(halt(await karte("Die Aufgabe ist erledigt"))).toContain("nichts offen");
});
it("die Tür sagt Nein : der Grund steht da, nichts gilt als erledigt", async () => { S.fd = { offen: [{ id: "e1", typ: "erinnerung", titel: "A", faelligkeit: frist, details: {} }], erledigt: [], weg: true }; const r = await ja(await karte("Die Aufgabe ist erledigt")); expect(r.ok).toBe(false); expect(JSON.stringify(r)).toContain("schon geschlossen"); });
it("Sprache : die Wahrheit, kein Weg zu einem Knopf, den es nicht gibt", () => { const f = (q) => JSON.stringify(unterwegsMa(q, { welt: null, kontext: { person: ICH } })); expect(f("Stell die App auf Türkisch")).toContain("auf Türkisch reden"); expect(f("sprache umstellen")).toContain("nur auf Deutsch, auch deinen Plan"); expect(f("app auf arabisch")).not.toContain("reden"); expect(f("Schreib Eva auf Polnisch: hallo")).not.toContain("nur auf Deutsch, auch deinen Plan"); });
it("PSA : die Schicht von heute, der Haken des Plans, und zurück ; ohne Schicht wird nichts geschrieben", async () => {
  const E = { id: "p1", sid: "s-p1", tag: 2, pi: 0, von: "07:00", bis: "15:00", name: "Max Muster", maId: "m1", baustelle: "Hanau", block: 0, net: 450, funktion: "150 SA", status: "Bestätigt" }; wochen = []; const h = { psaq: {}, setPsaq: (v) => { h.psaq = v; return Promise.resolve(); }, name: "Max Muster", tueren: { maKern: K } }; knopfHostSetzen(h);
  expect(halt(await karte("Meine PSA ist vollständig"))).toContain("keine Schicht"); wochen = [{ tag: "KW01", monday: "2027-01-04", blocks: [{ titles: ["Hanau"], persons: [] }], test: [E] }]; const b = await karte("Meine PSA ist vollständig"); expect((await ja(b)).ok).toBe(true); expect(h.psaq.p1.name).toBe("Max Muster");
  expect(halt(await karte("psa komplett"))).toContain("schon bestätigt"); await mitBueroTueren({ maKern: K }).maPsaWeg({ schicht: "p1" }); expect(h.psaq.p1).toBe(undefined); knopfHostSetzen(null);
});
