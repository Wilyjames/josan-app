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
import { buehne, abbau, zeile, nachweis, admin, alsB, A, B } from "./_zwei-geraete.js";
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
  { regel: "Dokumentationen : Nummernkreis (Zähler) — Wächter nk:<zähler> (KERN v2d ③ nimmt den gleichen Zählerstand als erledigt an)", d: "dokumentationen", start: { eintraege: [], zaehler: { "akte|2026": 4 } },
    b: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-b", nummer: "AK-5", schluesselLinie: "x|1" }], zaehler: { ...w.zaehler, "akte|2026": 5 } }),
    a: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-a", nummer: "AK-5", schluesselLinie: "x|2" }], zaehler: { ...w.zaehler, "akte|2026": 5 } }),
    aAnders: (w) => ({ ...w, eintraege: [...w.eintraege, { id: "d-a", nummer: "PR-1", schluesselLinie: "x|2" }], zaehler: { ...w.zaehler, "proj|2026": 1 } }),
    bereich: "nk:akte|2026", konflikt: { teil: "zaehler", id: "akte|2026" } },   // KERN v2h (C) : die Kollision nennt die Zähler-Zeile, nichts geschrieben
];

// KERN v2e/B1 : die Basis einer Geste kommt aus der HERKUNFT des gesendeten Werts (Knoten aus sGet). Eine
// Geburt in eine LEERE Liste trägt keinen gelesenen Knoten und geht den heutigen Weg ; jede Liste der
// Startwerte bekommt deshalb einen Saat-Eintrag ohne Bereich (wie im Betrieb : Listen sind selten leer).
// Die Saat trägt die Pflichtfelder des Spiegels ihrer Domäne (kvs_dokumentationen : nummer, abteilung, art…).
const SAAT_FELDER = { dokumentationen: { nummer: "SAAT-1", abteilungId: "a", art: "monat", schluessel: "saat", erstelltAm: "2026-10-01T08:00:00.000Z" } };
const mitSaat = (d, w) => Object.fromEntries(Object.entries(w).map(([k, v]) => [k, Array.isArray(v) ? [{ id: "saat-" + k, ...(SAAT_FELDER[d] || {}) }, ...v] : v]));
for (const r of REGELN) r.start = mitSaat(r.d, r.start);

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
        expect(e.zeilenKonflikt).toEqual(r.konflikt ? r.konflikt : r.bereich ? { teil: "waechter", id: r.bereich } : { teil: r.teil, id: r.id });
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

describe("U8 · `waechter` im KV-Wert : alte Leser unberührt (R18-Nachprüfung a)", () => {
  it("die Spiegel kvs_* spiegeln ihn nicht in Fachtabellen : Parität 0, kein Spiegelfehler, keine Fachzeile trägt einen Bereich", async () => {
    for (const r of REGELN) {
      const d = dom(r);
      const w = JSON.parse((await admin("select value from public.app_state where key = $1", [d.key]))[0].value);
      if (!w.waechter) { await start(d.key, d.domaene, true, r.start); await S.sSet(d.key, r.aAnders(r.start)).catch(() => null); }
      const nachher = JSON.parse((await admin("select value from public.app_state where key = $1", [d.key]))[0].value);
      if (r.bereich) expect(Object.keys(nachher.waechter || {}).length, d.domaene + " trägt Wächter").toBeGreaterThan(0);
      const p = (await admin("select public.kv_spiegel_angleichen($1, false) r", [d.domaene]))[0].r.paritaet;
      const schlecht = ["fehlt", "ueberzaehlig", "abweichend", "unlesbar", "ohne_id"].filter((k) => Number(p[k] || 0) !== 0);
      expect(schlecht, d.domaene + " " + JSON.stringify(p)).toEqual([]);
      expect((await admin("select count(*)::int n from public.kv_spiegel_fehler where domaene = $1", [d.domaene]))[0].n, d.domaene).toBe(0);
    }
    const q = await admin("select tabelle from public.kv_lese_quellen where spiegel = any($1)", [[...new Set(REGELN.map((r) => r.d))]]);
    for (const { tabelle } of q) for (const t of tabelle.split("+").map((x) => x.trim())) {
      const n = (await admin(`select count(*)::int n from public.${t} where daten::text like '%"tag-bs:%' or daten::text like '%"haus:%' or daten::text like '%"u-monat:%'`, []))[0].n;
      expect(n, t + " : keine Wächter-Zeile als Fachzeile").toBe(0);
    }
  });
});

// ------------------------------------------------------------
//  ALTER CLIENT GEGEN TÜR (R18 zu A1). Gerät B = alter Client (r363.5, Schalter für ihn AUS) :
//  schreibt den GANZEN Wert ohne `waechter`, mit dem CAS der Version. Gerät A = neuer Client, Tür + Wächter.
// ------------------------------------------------------------
const KEY_U = "state:unterkunft";
const HAUS = (id) => ({ id, name: "Haus Nord", adresse: "Weg 1", belegungen: [] });
const SAAT_U = { unterkuenfte: [{ id: "saat-unterkuenfte" }] };
async function bAlt(wert, version) {
  return alsB("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning key",
    [JSON.stringify(wert), KEY_U, version]);
}
describe("U8 · Write-Skew : alter Client (ganzer Wert, ohne Wächter) gegen die Tür", () => {
  it("Tür zuerst, dann der alte Client auf seiner gelesenen Version → Kollision über das CAS des ganzen Schlüssels, Regel hält", async () => {
    const gelesen = await start(KEY_U, "unterkunft", true, SAAT_U);
    const v0 = Number((await admin("select version from public.app_state where key = $1", [KEY_U]))[0].version);
    G.protokoll.length = 0;
    expect(nachweis(await S.sSet(KEY_U, { ...gelesen, unterkuenfte: [...gelesen.unterkuenfte, HAUS("h-a")] }).then(() => null, (x) => x))).toBeNull();
    expect(G.protokoll.some((p) => p.rpc === "kv_zeilen_setzen"), "A über die Tür").toBe(true);
    expect(await bAlt({ unterkuenfte: [...SAAT_U.unterkuenfte, HAUS("h-b")] }, v0), "der alte Client kollidiert (0 Zeilen)").toHaveLength(0);
    const w = JSON.parse((await admin("select value from public.app_state where key = $1", [KEY_U]))[0].value);
    expect(w.unterkuenfte.map((h) => h.id), "ein Haus Nord").toEqual(["saat-unterkuenfte", "h-a"]);
  });
  // GESCHLOSSEN durch KERN v2h (D) + u8Anmelden (Wächter-Gesten senden pruefen « *blob », Mutationsprobe rot ohne). Früher : schreibt der alte Client
  // ZUERST, setzt er keinen Wächter ; die Tür prüft nur die Zeilen, die A nennt (Geburt h-a, Wächter-Zeile, beide
  // unverändert seit A's Lesen) und läßt A durch. Auch `pruefen` (KERN v2e, 161700) schließt das nicht : es prüft nur
  // Zeilen, die A NENNEN kann ; die verletzende Zeile ist eine NEUE fremde Zeile (h-b), und der alte Client berührt
  // keine Zeile, die A kennt. Schließen ließe es sich mit einer Server-Marke für Nicht-Tür-Schreibungen (Wächter
  // « *blob », vom Auslöser bei jeder Blob-Schreibung gesetzt, von der Tür per `pruefen` geprüft) ; dafür müßte der
  // KERN seine Schreibung VOR dem UPDATE kennzeichnen (josan.kv_zeilen_tuer wird erst danach gesetzt) — KERN-Sache.
  it("alter Client zuerst, dann die Tür → Kollision (KERN v2h (D) : Wächter-Gesten prüfen « *blob »)", async () => {
    const gelesen = await start(KEY_U, "unterkunft", true, SAAT_U);
    const v0 = Number((await admin("select version from public.app_state where key = $1", [KEY_U]))[0].version);
    expect(await bAlt({ unterkuenfte: [...SAAT_U.unterkuenfte, HAUS("h-b")] }, v0)).toHaveLength(1);
    const e = await S.sSet(KEY_U, { ...gelesen, unterkuenfte: [...gelesen.unterkuenfte, HAUS("h-a")] }).then(() => null, (x) => x);
    expect(e && e.kollision, "keine stille Verletzung").toBe(true);
  });
});

// ------------------------------------------------------------
//  N1 (R31) : `nachsenden` — eine wartende Geste (Netz weg) geht beim Nachsenden als ZEILEN durch die Tür,
//  mit Wächter-Zeile, nie als ganzer Wert. Mutationsprobe : ohne `nachsenden` in u8Anmelden geht sie als Blob
//  (app_state-Update) — diese Klausel wird rot.
// ------------------------------------------------------------
describe("U8 · N1 : Nachsenden einer wartenden Geste geht als Zeilen (u8Anmelden.nachsenden)", () => {
  it("Netz weg → wartet ; Netz da → ausstandSenden schreibt über kv_zeilen_setzen, kein Blob, Wächter gesetzt", async () => {
    const { supabase } = await import("../../supabase.js");
    const gelesen = await start(KEY_U, "unterkunft", true, SAAT_U);
    const echt = supabase.rpc;
    supabase.rpc = (fn, args, o) => (fn === "kv_zeilen_setzen"
      ? Promise.resolve({ data: null, error: { message: "Failed to fetch", code: "" } }) : echt.call(supabase, fn, args, o));
    let e;
    try { e = await S.sSet(KEY_U, { ...gelesen, unterkuenfte: [...gelesen.unterkuenfte, { id: "h-ost", name: "Haus Ost", adresse: "Weg 3", belegungen: [] }] }).then(() => null, (x) => x); }
    finally { supabase.rpc = echt; }
    expect(nachweis(e), "die Geste wartet, kein Fehler").toBeNull();
    expect(S.ausstehendeSchreibungen().some((x) => x && x.key === KEY_U), "in der Schlange").toBe(true);
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(G.protokoll.some((p) => p.rpc === "kv_zeilen_setzen"), "nachgesendet über die Tür").toBe(true);
    expect(G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select"), "kein ganzer Wert").toEqual([]);
    const w = JSON.parse((await admin("select value from public.app_state where key = $1", [KEY_U]))[0].value);
    expect(w.unterkuenfte.map((h) => h.id)).toEqual(["saat-unterkuenfte", "h-ost"]);
    expect(Object.keys(w.waechter || {}), "Wächter-Zeile auch beim Nachsenden").toContain("haus:haus ost|weg 3");
  });
});
