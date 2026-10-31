// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — WRITE-SKEW (Pflicht-Nachtrag Review U5).
//  Je Regel über mehrere Einträge (Wächter-Zeile, u8Domaenen.js) : zwei
//  Geräte versuchen GLEICHZEITIG, die Regel zu verletzen — B schreibt genau
//  zwischen dem Lesen und dem Schreiben von A (die Datenbank hält A's
//  kv_zeilen_setzen an, bis B durch ist). Erwartet : B kommt durch, A bekommt
//  die benannte Kollision der Wächter-Zeile (teil "waechter", id = Bereich),
//  nichts von A wird geschrieben. Gegenprobe : dieselbe Geste in einem
//  ANDEREN Bereich → 0 Kollision. Schalter schreib_zeile.<d> = "ein".
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, nachweis, admin, A, B } from "./_zwei-geraete.js";
import { eintragAenderungenNachSpec } from "../../lib/kvEintraege.js";

vi.setConfig({ testTimeout: 180000 });
vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

// Regel : Domäne, Startwert, Geste von B, Geste von A (gleicher Bereich), Geste von A (anderer Bereich), Bereich
const H = (id, name, adresse, belegungen = []) => ({ id, name, adresse, belegungen });
const REGELN = [
  { regel: "Unterkunft : dasselbe Haus (Name + Adresse) nicht zweimal", d: "unterkunft", start: { unterkuenfte: [] },
    b: (w) => ({ ...w, unterkuenfte: [...w.unterkuenfte, H("h-b", "Haus Nord", "Weg 1")] }),
    a: (w) => ({ ...w, unterkuenfte: [...w.unterkuenfte, H("h-a", "haus nord", " Weg 1")] }),
    aAnders: (w) => ({ ...w, unterkuenfte: [...w.unterkuenfte, H("h-a", "Haus Süd", "Weg 2")] }),
    bereich: "haus:haus nord|weg 1" },
  { regel: "Unterkunft : dieselbe Person nicht gleichzeitig in zwei Häusern (Warnung haus_doppelt_belegt)", d: "unterkunft",
    start: { unterkuenfte: [H("h1", "Haus 1", "A"), H("h2", "Haus 2", "B")] },
    b: (w) => ({ ...w, unterkuenfte: w.unterkuenfte.map((h) => (h.id === "h1" ? { ...h, belegungen: [{ id: "b-b", maId: "m1", von: "2026-11-02", bis: "2026-11-06" }] } : h)) }),
    a: (w) => ({ ...w, unterkuenfte: w.unterkuenfte.map((h) => (h.id === "h2" ? { ...h, belegungen: [{ id: "b-a", maId: "m1", von: "2026-11-03", bis: "2026-11-05" }] } : h)) }),
    aAnders: (w) => ({ ...w, unterkuenfte: w.unterkuenfte.map((h) => (h.id === "h2" ? { ...h, belegungen: [{ id: "b-a", maId: "m2", von: "2026-11-03", bis: "2026-11-05" }] } : h)) }),
    bereich: "ma:m1" },
  { regel: "Zuordnungen : Anteile je Unterkunft = 100 %, Kapazität", d: "unterkunft_zuordnungen", start: { zuordnungen: [] },
    b: (w) => ({ zuordnungen: [...w.zuordnungen, { id: "z-b", unterkunftId: "u1", baustelle: "BS-1", anteilProzent: 60, quelle: "manuell" }] }),
    a: (w) => ({ zuordnungen: [...w.zuordnungen, { id: "z-a", unterkunftId: "u1", baustelle: "BS-2", anteilProzent: 60, quelle: "manuell" }] }),
    aAnders: (w) => ({ zuordnungen: [...w.zuordnungen, { id: "z-a", unterkunftId: "u2", baustelle: "BS-2", anteilProzent: 100, quelle: "manuell" }] }),
    bereich: "u:u1" },
  { regel: "Verträge : je Unterkunft (Laufzeiten, Soll)", d: "unterkunft_vertraege", start: { vertraege: [] },
    b: (w) => ({ vertraege: [...w.vertraege, { id: "v-b", unterkunftId: "u1", von: "2026-11-01", betrag: 900 }] }),
    a: (w) => ({ vertraege: [...w.vertraege, { id: "v-a", unterkunftId: "u1", von: "2026-11-01", betrag: 950 }] }),
    aAnders: (w) => ({ vertraege: [...w.vertraege, { id: "v-a", unterkunftId: "u2", von: "2026-11-01", betrag: 950 }] }),
    bereich: "u:u1" },
  { regel: "Zahlungen : je Unterkunft und Monat (Summe Soll/Ist)", d: "unterkunft_zahlungen", start: { zahlungen: [] },
    b: (w) => ({ zahlungen: [...w.zahlungen, { id: "zl-b", unterkunftId: "u1", monat: "2026-11", betragIst: 500 }] }),
    a: (w) => ({ zahlungen: [...w.zahlungen, { id: "zl-a", unterkunftId: "u1", monat: "2026-11", betragIst: 500 }] }),
    aAnders: (w) => ({ zahlungen: [...w.zahlungen, { id: "zl-a", unterkunftId: "u1", monat: "2026-12", betragIst: 500 }] }),
    bereich: "u-monat:u1|2026-11" },
  { regel: "Entscheidungen : eine lebende Entscheidung je Person × Baustelle × Beginn", d: "unterkunft_entscheidungen",
    start: { entscheidungen: [], kandidaten: [] },
    b: (w) => ({ ...w, entscheidungen: [...w.entscheidungen, { id: "e-b", mitarbeiterName: "Anna Muster", baustelle: "BS-1", von: "2026-11-02", wahl: "unterkunft", zurueckgenommen: false }] }),
    a: (w) => ({ ...w, entscheidungen: [...w.entscheidungen, { id: "e-a", mitarbeiterName: "anna  muster", baustelle: "bs-1", von: "2026-11-02T00:00", wahl: "pendeln", zurueckgenommen: false }] }),
    aAnders: (w) => ({ ...w, entscheidungen: [...w.entscheidungen, { id: "e-a", mitarbeiterName: "Anna Muster", baustelle: "BS-1", von: "2026-11-09", wahl: "pendeln", zurueckgenommen: false }] }),
    bereich: "e-n:anna muster|bs-1|2026-11-02" },
  { regel: "Kandidaten : derselbe Kandidat nicht zweimal", d: "unterkunft_entscheidungen", start: { entscheidungen: [], kandidaten: [] },
    b: (w) => ({ ...w, kandidaten: [...w.kandidaten, { id: "k-b", mitarbeiterName: "Bert", baustelle: "BS-1", von: "2026-11-02" }] }),
    a: (w) => ({ ...w, kandidaten: [...w.kandidaten, { id: "k-a", mitarbeiterName: "Bert", baustelle: "BS-1", von: "2026-11-02" }] }),
    aAnders: (w) => ({ ...w, kandidaten: [...w.kandidaten, { id: "k-a", mitarbeiterName: "Carla", baustelle: "BS-1", von: "2026-11-02" }] }),
    bereich: "k:bert|bs-1|2026-11-02" },
  { regel: "Fahrten : zweites Fahrzeug je Tag × Baustelle nur mit Grund", d: "fahrgemeinschaft", start: { fahrten: [] },
    b: (w) => ({ fahrten: [...w.fahrten, { id: "f-b", datum: "2026-11-02", baustelle: "Nord", fahrerId: "m1", plaetze: 3, mitfahrer: [] }] }),
    a: (w) => ({ fahrten: [...w.fahrten, { id: "f-a", datum: "2026-11-02", baustelle: "Nord", fahrerId: "m2", plaetze: 3, mitfahrer: [] }] }),
    aAnders: (w) => ({ fahrten: [...w.fahrten, { id: "f-a", datum: "2026-11-02", baustelle: "Süd", fahrerId: "m2", plaetze: 3, mitfahrer: [] }] }),
    bereich: "tag-bs:2026-11-02|nord" },
  { regel: "Fahrten : eine Person an einem Tag nicht in zwei Fahrten (Plätze)", d: "fahrgemeinschaft", start: { fahrten: [] },
    b: (w) => ({ fahrten: [...w.fahrten, { id: "f-b", datum: "2026-11-02", baustelle: "Nord", fahrerId: "m1", plaetze: 3, mitfahrer: [{ maId: "m9" }] }] }),
    a: (w) => ({ fahrten: [...w.fahrten, { id: "f-a", datum: "2026-11-02", baustelle: "Süd", fahrerId: "m2", plaetze: 3, mitfahrer: [{ maId: "m9" }] }] }),
    aAnders: (w) => ({ fahrten: [...w.fahrten, { id: "f-a", datum: "2026-11-02", baustelle: "Süd", fahrerId: "m2", plaetze: 3, mitfahrer: [{ maId: "m8" }] }] }),
    bereich: "tag-ma:2026-11-02|m9" },
  { regel: "Fahrgemeinschaften : ein Vorschlag wird einmal bestätigt", d: "fahrgemeinschaften", start: { fahrgemeinschaften: [] },
    b: (w) => ({ fahrgemeinschaften: [...w.fahrgemeinschaften, { id: "g-b", quelleVorschlagId: "fgv:1", status: "Bestätigt" }] }),
    a: (w) => ({ fahrgemeinschaften: [...w.fahrgemeinschaften, { id: "g-a", quelleVorschlagId: "fgv:1", status: "Bestätigt" }] }),
    aAnders: (w) => ({ fahrgemeinschaften: [...w.fahrgemeinschaften, { id: "g-a", quelleVorschlagId: "fgv:2", status: "Bestätigt" }] }),
    bereich: "quelle:fgv:1" },
  { regel: "Probleme : je Fahrgemeinschaft", d: "fahrgemeinschaft_probleme", start: { probleme: [] },
    b: (w) => ({ probleme: [...w.probleme, { id: "p-b", fgId: "g1", typ: "fahrer_ausgefallen", status: "offen" }] }),
    a: (w) => ({ probleme: [...w.probleme, { id: "p-a", fgId: "g1", typ: "fahrer_ausgefallen", status: "offen" }] }),
    aAnders: (w) => ({ probleme: [...w.probleme, { id: "p-a", fgId: "g2", typ: "fahrer_ausgefallen", status: "offen" }] }),
    bereich: "fg:g1" },
  { regel: "Notation : eine Bewertung je Quelle × Bezug × Person", d: "notation",
    start: { bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [], regeln: null },
    b: (w) => ({ ...w, bewertungEreignisse: [...w.bewertungEreignisse, { id: "be-b", quelle: "el", refId: "r1", mitarbeiterId: "m1", punkte: -1 }] }),
    a: (w) => ({ ...w, bewertungEreignisse: [...w.bewertungEreignisse, { id: "be-a", quelle: "el", refId: "r1", mitarbeiterId: "m1", punkte: -1 }] }),
    aAnders: (w) => ({ ...w, bewertungEreignisse: [...w.bewertungEreignisse, { id: "be-a", quelle: "el", refId: "r2", mitarbeiterId: "m1", punkte: -1 }] }),
    bereich: "bew:el|r1|m1" },
  { regel: "Notation : ein Notenvorschlag je Quelle × Bezug", d: "notation",
    start: { bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [], regeln: null },
    b: (w) => ({ ...w, notenVorschlaege: [...w.notenVorschlaege, { id: "nv-b", quelle: "puenktlichkeit", refId: "r1" }] }),
    a: (w) => ({ ...w, notenVorschlaege: [...w.notenVorschlaege, { id: "nv-a", quelle: "puenktlichkeit", refId: "r1" }] }),
    aAnders: (w) => ({ ...w, notenVorschlaege: [...w.notenVorschlaege, { id: "nv-a", quelle: "puenktlichkeit", refId: "r2" }] }),
    bereich: "nv:puenktlichkeit|r1" },
  { regel: "Dokumentationen : eine aktuelle Fassung je Linie", d: "dokumentationen", start: { eintraege: [], zaehler: {} },
    b: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-b", nummer: "AK-1", schluesselLinie: "akte|bs-1", version: 1 }] }),
    a: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-a", nummer: "AK-2", schluesselLinie: "akte|bs-1", version: 1 }] }),
    aAnders: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-a", nummer: "AK-2", schluesselLinie: "akte|bs-2", version: 1 }] }),
    bereich: "linie:akte|bs-1" },
  { regel: "Dokumentationen : Nummernkreis (Zähler) — die Zähler-Zeile selbst", d: "dokumentationen", start: { eintraege: [], zaehler: { "akte|2026": 4 } },
    b: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-b", nummer: "AK-5", schluesselLinie: "x|1" }], zaehler: { ...w.zaehler, "akte|2026": 5 } }),
    a: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-a", nummer: "AK-5", schluesselLinie: "x|2" }], zaehler: { ...w.zaehler, "akte|2026": 5 } }),
    aAnders: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-a", nummer: "PR-1", schluesselLinie: "x|2" }], zaehler: { ...w.zaehler, "proj|2026": 1 } }),
    bereich: null, teil: "zaehler", id: "akte|2026" },
];

let S, start, U8;
let dazwischen = null;
beforeAll(async () => {
  U8 = await import("../../lib/umzug/u8Domaenen.js");
  const dom = [...new Set(REGELN.map((r) => r.d))];
  const werte = Object.fromEntries(dom.map((d) => [U8.U8_DOMAENEN.find((x) => x.domaene === d).key, REGELN.find((r) => r.d === d).start]));
  ({ S, start } = await buehne({ domaenen: dom, werte }));
  const rohDb = G.db;
  G.db = new Proxy(rohDb, { get(t, p) {
    if (p === "query") return async (text, params) => {
      if (dazwischen && /kv_zeilen_setzen/.test(text)) {
        const f = dazwischen; dazwischen = null;
        await t.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: B, role: "authenticated" })]);
        await f(t);
        await t.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: A, role: "authenticated" })]);
      }
      return t.query(text, params);
    };
    const v = t[p]; return typeof v === "function" ? v.bind(t) : v;
  } });
}, 600000);
afterAll(abbau);

const dom = (r) => U8.U8_DOMAENEN.find((x) => x.domaene === r.d);
/** Gerät B : seine Geste wie die Anmeldung sie schreibt (mitWaechter), über die Tür, zwischen A's Lesen und Schreiben. */
const bDazwischen = (r, erg) => { dazwischen = async (db) => {
  const d = dom(r);
  const w = JSON.parse((await db.query("select value from public.app_state where key = $1", [d.key])).rows[0].value);
  const x = U8.mitWaechter(d, w, r.b(w), null);
  const plan = eintragAenderungenNachSpec({ domaene: d.domaene, teile: U8.u8Teile(d) }, JSON.stringify(x.basis), JSON.stringify(x.wert));
  erg.r = plan && (await db.query("select public.kv_zeilen_setzen($1, $2::jsonb) r", [d.key, JSON.stringify(plan.aenderungen)])).rows[0].r;
}; };

describe("U8 · Write-Skew : zwei Geräte verletzen gleichzeitig eine Regel über mehrere Einträge", () => {
  for (const r of REGELN) {
    describe(r.regel, () => {
      it("gleicher Bereich → B kommt durch, A bekommt die benannte Kollision der Wächter-Zeile, nichts von A geschrieben", async () => {
        const d = dom(r);
        const gelesen = await start(d.key, d.domaene, true, r.start);
        const erg = {};
        bDazwischen(r, erg);
        const e = await S.sSet(d.key, r.a(gelesen)).then(() => null, (x) => x);
        expect(erg.r && erg.r.ok, "B : " + JSON.stringify(erg.r)).toBe(true);
        expect(e && e.kollision, "A : " + nachweis(e)).toBe(true);
        expect(e.zeilenKonflikt).toEqual(r.bereich ? { teil: "waechter", id: r.bereich } : { teil: r.teil, id: r.id });
        const w = (await zeile(d.key)).wert;
        const { waechter, ...ohne } = w;
        expect(ohne, "nur B steht").toEqual(r.b(r.start));
        if (r.bereich) expect(Object.keys(waechter)).toContain(r.bereich);
      });
      it("anderer Bereich → 0 Kollision, beide stehen", async () => {
        const d = dom(r);
        const gelesen = await start(d.key, d.domaene, true, r.start);
        const erg = {};
        bDazwischen(r, erg);
        const e = await S.sSet(d.key, r.aAnders(gelesen)).then(() => null, (x) => x);
        expect(erg.r && erg.r.ok).toBe(true);
        expect(nachweis(e), "0 Kollision").toBeNull();
        const ohne = { ...(await zeile(d.key)).wert }; delete ohne.waechter;
        const beide = r.aAnders(r.b(r.start));
        expect(ohne, "0 Verlust").toEqual(beide);
      });
    });
  }
});

describe("U8 · Write-Skew : Inventar", () => {
  it("jede Domäne mit Wächter hat mindestens eine Regel in dieser Bank ; (a) blob ist genau die Liste", () => {
    const mitW = U8.U8_DOMAENEN.filter((d) => d.waechter).map((d) => d.domaene).sort();
    expect([...new Set(REGELN.map((r) => r.d))].sort()).toEqual(mitW);
    expect([...U8.U8_BLOB].sort()).toEqual(["fahrgemeinschaft_regeln", "planungsfaelle", "unterkunft_entscheidung_regeln", "unterkunft_regeln"]);
  });
  it("die Wächter-Zeilen sind am Server angemeldet", async () => {
    for (const d of U8.U8_DOMAENEN.filter((x) => x.waechter)) {
      const z = (await admin("select spec from public.kv_zeilen_domaenen where domaene = $1", [d.domaene]))[0];
      expect(z && z.spec.map((t) => t.teil), d.domaene).toContain("waechter");
    }
  });
});
