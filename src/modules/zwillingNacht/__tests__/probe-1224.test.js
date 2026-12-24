// ============================================================
//  T3 · DER ZWILLING PROBT MORGEN — l'exactitude, sur la semaine inventée du banc SIMKERN (_woche.js), calculée de tête.
//  Nord Mo+Di 22–06 (p1, p2) · Süd Mi 06–14 (p3 conduit F1, p3 et p4 dorment en H1) · West Do 06–14 (p1, p2). Une Schicht = 900 min.
//  LA PREUVE DU MÊME CALCUL : chaque plan gardé est, octet pour octet, `optionen[0]` de `rechnen` (la ville, « Wer kann einspringen? »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { rechnen, merkNeu } from "../../planspiel1215/host/plan1222/simkern/index.js";
import { voll, KARTE, MO, DI, MI, DO, FR, SO, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { probeRechnen, probeLauf, probenVon, planFuer, planPruefen, ereignisVon, tagWort, probeSatz, abdruckVon } from "../probe.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const EIN = (heute, mehr = {}) => ({ stand: voll(), heute, ...mehr });
const keys = (p) => p.plaene.map((x) => x.key).sort();

describe("wer gespielt wird", () => {
  it("Dienstag: die zwei Personen der Nachtschicht Nord, kein Fahrzeug, kein Haus", () => {
    expect(probenVon(EIN(MO), DI).proben).toEqual([{ art: "person", id: "p1" }, { art: "person", id: "p2" }]);
  });
  it("Mittwoch: zwei Personen, das Fahrzeug des Fahrers, das Haus des Teams", () => {
    expect(probenVon(EIN(DI), MI).proben).toEqual([{ art: "person", id: "p3" }, { art: "person", id: "p4" }, { art: "fahrzeug", id: "F1" }, { art: "haus", id: "H1" }]);
  });
  it("ein Tag ohne Schicht: niemand, und der Satz sagt es", () => {
    const p = probeRechnen(EIN(DO), { tag: FR });
    expect(p.gelesen).toBe(true); expect(p.plaene).toEqual([]);
    expect(p.satz).toBe("Für morgen ist niemand eingeplant. Nichts zu proben.");
  });
  it("ohne Tag: morgen", () => { expect(probeRechnen(EIN(MO)).tag).toBe(DI); });
  it("ein vergangener Tag und ein fehlender Plan: nicht gelesen, keine Zahl", () => {
    expect(probeRechnen(EIN(DI), { tag: MO })).toMatchObject({ gelesen: false, grund: "Dieser Tag ist vorbei.", plaene: [] });
    expect(probeRechnen({ stand: null, heute: MO })).toMatchObject({ gelesen: false, plaene: [], satz: "" });
    expect(probeRechnen({ stand: voll() })).toMatchObject({ gelesen: false, grund: "Der heutige Tag fehlt." });
  });
});

describe("derselbe Rechner wie die Stadt", () => {
  it("jeder Plan ist optionen[0] von rechnen, Wort für Wort", () => {
    for (const [heute, tag] of [[MO, DI], [DI, MI], [MI, DO], [MO, MO]]) {
      const p = probeRechnen(EIN(heute), { tag });
      expect(p.plaene.length).toBeGreaterThan(0);
      for (const x of p.plaene) {
        const r = rechnen(EIN(heute), [ereignisVon(x.art, x.id, tag)], { anzahl: 1, bis: tag }), o = r.optionen[0];
        expect(x.minutenVerlust).toBe(r.lage.danach.minutenOffen - r.lage.vorher.minutenOffen);
        expect(x.minutenRest).toBe(o.lage.minutenOffen - r.lage.vorher.minutenOffen);
        expect(x.option.aktionen).toEqual(o.aktionen);
        expect(x.option.titel).toBe(o.titel);
        expect(x.option.stunden).toEqual(o.stunden);
      }
    }
  });
  it("mit und ohne Merk dieselbe Antwort", () => {
    expect(probeRechnen(EIN(DI), { tag: MI, merk: merkNeu() })).toEqual(probeRechnen(EIN(DI), { tag: MI }));
  });
});

describe("die Zahlen von Hand", () => {
  it("Dienstag: 2 Ersatzpläne, je 15 Std. offen und ganz gedeckt", () => {
    const p = probeRechnen(EIN(MO), { tag: DI });
    expect(p.satz).toBe("Für morgen liegen 2 Ersatzpläne bereit.");
    expect(p.zahl).toEqual({ bereit: 2, hand: 0, teil: 0, ohne: 0, ruhig: 0 });
    expect(p.geprueft).toEqual({ person: 2, fahrzeug: 0, haus: 0 });
    for (const x of p.plaene) {
      expect(x).toMatchObject({ zustand: "bereit", minutenVerlust: 900, minutenRest: 0, schichten: 1, tag: DI });
      expect(x.option.aktionen.map((a) => a.art)).toEqual(["plan.ersatz", "plan.senden"]);
    }
  });
  it("Mittwoch: Person, Fahrer, Fahrzeug bereit; das Haus ist von Hand zu regeln", () => {
    const p = probeRechnen(EIN(DI), { tag: MI });
    expect(keys(p)).toEqual(["fahrzeug:F1", "haus:H1", "person:p3", "person:p4"]);
    expect(p.zahl).toEqual({ bereit: 3, hand: 1, teil: 0, ohne: 0, ruhig: 0 });
    expect(p.satz).toBe("Für morgen liegen 3 Ersatzpläne bereit. Für 1 Ausfall steht der Weg fest, er ist von Hand zu gehen.");
    expect(planFuer(p, { art: "haus", id: "H1" })).toMatchObject({ zustand: "hand" });
    expect(planFuer(p, { art: "person", id: "p3" }).option.aktionen.map((a) => a.art)).toEqual(["plan.ersatz", "fahrzeug.zuordnen", "plan.senden"]);
    expect(planFuer(p, { art: "fahrzeug", id: "F1" }).option.aktionen.map((a) => a.art)).toEqual(["fahrzeug.zuordnen"]);
    expect(p.plaene[0].zustand).toBe("hand");      // le plus lourd d'abord
  });
  it("niemand kann einspringen: ohne Lösung, und es steht da", () => {
    const zu = Object.fromEntries(["p5", "p6", "p7", "p3", "p4"].map((id) => [id, { [DI]: "nein", [MI]: "nein" }]));
    const p = probeRechnen({ stand: voll({ verf: undefined }), heute: MO, }, { tag: DI });
    expect(p.zahl.bereit).toBe(2);
    const q = probeRechnen({ stand: { ...voll(), verf: Object.fromEntries(Object.entries(voll().verf).map(([id, v]) => [id, { ...v, ...(zu[id] || {}) }])) }, heute: MO }, { tag: DI });
    expect(q.zahl).toEqual({ bereit: 0, hand: 0, teil: 0, ohne: 2, ruhig: 0 });
    expect(q.satz).toBe("Für 2 Ausfälle gibt es noch keine Lösung.");
    for (const x of q.plaene) { expect(x.option).toBe(null); expect(x.minutenRest).toBe(900); }
  });
  it("heute statt morgen, und eine Schicht, die schon vorbei ist, wird nicht mehr gespielt", () => {
    expect(probeRechnen(EIN(MO), { tag: MO }).satz).toBe("Für heute liegen 2 Ersatzpläne bereit.");
    const spaet = Math.floor(Date.UTC(2026, 11, 23, 14, 0) / 60000);   // Mi 15:00 Berlin : Süd (06–14) est finie
    expect(probenVon({ stand: voll(), heute: MI, jetzt: spaet }, MI).proben).toEqual([]);
  });
});

describe("im Moment des Ausfalls: neu geprüft", () => {
  it("nichts hat sich geändert: der Plan hält", () => {
    const p = probeRechnen(EIN(MO), { tag: DI }), plan = planFuer(p, { art: "person", id: "p1" });
    const n = planPruefen(EIN(DI), plan);
    expect(n).toMatchObject({ gelesen: true, gleich: true });
    expect(n.plan.option.aktionen).toEqual(plan.option.aktionen);
    expect(n.satz).toBe("Der Ersatzplan von heute Nacht ist gerade neu geprüft und hält. 15 Std. werden offen. Der Ersatzplan deckt alles.");
  });
  it("der Ersatz der Nacht ist inzwischen selbst weg: neu gerechnet, ein anderer Plan", () => {
    const p = probeRechnen(EIN(MO), { tag: DI }), plan = planFuer(p, { art: "person", id: "p1" });
    const ersatz = plan.option.schritte.map((s) => s.personId).find(Boolean);
    expect(["p5", "p7"]).toContain(ersatz);
    const s = voll(); s.verf[ersatz] = { ...s.verf[ersatz], [DI]: "nein", [MI]: "nein" };
    const n = planPruefen({ stand: s, heute: DI }, plan);
    expect(n.gleich).toBe(false);
    expect(n.plan.zustand).toBe("bereit");
    expect(n.plan.option.schritte.map((x) => x.personId)).not.toContain(ersatz);
    expect(n.satz).toMatch(/^Seit heute Nacht hat sich etwas geändert, der Ersatzplan ist neu gerechnet\./);
  });
  it("ohne Plan: nichts", () => { expect(planPruefen(EIN(MO), null)).toMatchObject({ gelesen: false, plan: null }); });
});

describe("Worte und Form", () => {
  it("kein Name, kein NaN, nichts geschrieben", () => {
    const p = probeRechnen(EIN(DI), { tag: MI });
    expect(p.schreibt).toBe(false);
    const text = JSON.stringify({ ...p, plaene: p.plaene.map((x) => ({ ...x, option: x.option && { ...x.option, aktionen: [] }, abdruck: "" })) });
    expect(text).not.toMatch(/Person p\d/); expect(text).not.toMatch(/NaN|undefined/);
  });
  it("der Lauf meldet jeden Schritt", () => {
    const lauf = probeLauf(EIN(DI), { tag: MI }), schritte = [];
    for (;;) { const s = lauf.next(); if (s.done) break; schritte.push(s.value); }
    expect(schritte).toEqual([1, 2, 3, 4].map((fertig) => ({ fertig, von: 4 })));
  });
  it("tagWort, probeSatz, abdruckVon", () => {
    expect(tagWort(MO, MO)).toBe("heute"); expect(tagWort(DI, MO)).toBe("morgen"); expect(tagWort(SO, MO)).toBe("den 27.12.");
    expect(probeSatz({ zahl: { bereit: 1, hand: 0, teil: 1, ohne: 1, ruhig: 0 }, von: 3, tag: SO, heute: MO })).toBe("Für den 27.12. liegt 1 Ersatzplan bereit. 1 Ausfall hat nur eine Teillösung. Für 1 Ausfall gibt es noch keine Lösung.");
    expect(probeSatz({ zahl: { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 2 }, von: 2, tag: DI, heute: MO })).toBe("Morgen öffnet kein einzelner Ausfall eine Schicht.");
    expect(abdruckVon(null)).toBe("");
  });
});
