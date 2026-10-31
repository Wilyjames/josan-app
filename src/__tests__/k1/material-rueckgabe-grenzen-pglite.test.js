// ============================================================
//  K1-BAU-MAT3 · 31.10.2026 — Auflagen M3 + L1 (Deploy-Review zu
//  fix/material-rueckgabe-pruefung @ 4b1c9afed) und A1 (K4-PRÜFER-50,
//  #43 6542493695) : die enge Einreich-Tür material_rueckgabe_einreichen
//  nimmt vom MA-Gerät nur, was ihm zusteht.
//
//  AUFBAU wie material-rueckgabe-einreichen-pglite.test.js : PGlite mit ALLEN
//  Migrationen ; jede RPC läuft über _pglite-rest.js UNTER RLS
//  (`set role authenticated`, Claims des MA-Profils). DATEN ERFUNDEN.
//
//  ⓐ L1 : eigene maId + fremder maName → abgelegt wird der EIGENE Name.
//  ⓑ M3 : menge 1e9 / "NaN" / "Infinity" / 100001 → abgelehnt, nichts geschrieben.
//  ⓒ M3 : notiz 2 MB → abgelehnt ; notiz 2001 Zeichen → abgelehnt.
//  ⓓ M3 : p_audit « gefälscht » (wer, maId, ts) → die Zeile trägt die Server-Werte.
//  ⓔ L1/A3 : leere maId + eigener Name → die eigene maId ; fremde maId + eigener Name → 42501.
//  ⓕ Lager-Sitzung (Recht schreiben.material) : wer = eigener Name, maId der Rückgabe.
//  Push 1b (Deploy zu d591f00b2) : ⓖ createdAt vom Server ; ⓗ ohne auffindbaren
//  Namen « MA <id> », nie der Name vom Gerät ; ⓘ p_audit : nur die id (wenn neu),
//  kein fremder Schlüssel, eine bestehende Journal-Zeile wird nie überschrieben.
//  Push 2b (Mengengrenze) : ⓙ 4 ausgegeben, 3 + 3 gleichzeitig → genau eine ;
//  ⓚ nie gehabt / 9999 → abgelehnt ; ⓛ Freigabe zweier Rückgaben über dem, was
//  draußen ist → abgelehnt (23514), eine allein geht, die zweite danach nicht.
//  151400 (Deploy zu 0bd6d5df3) : ⓝ der Freigabe-Trigger ist linear (5000 Rückgaben
//  unter fester Zeitgrenze) und steigt ohne Änderung der rueckgaben früh aus ;
//  ⓞ die Hilfsfunktionen sind für authenticated nicht aufrufbar ; ⓟ « draußen »
//  wie im Client (andere Bewegungstypen zählen dazu, Mengen wie mengeZahl).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k1MatGrenzRest || (globalThis.__k1MatGrenzRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k1MatGrenzRest || (globalThis.__k1MatGrenzRest = await import("../w4/_pglite-rest.js"));

const BERTA_U = "00000000-0000-4000-8000-00004b1e0101";
const MONA_U = "00000000-0000-4000-8000-00004b1e0102";
const CLEO_U = "00000000-0000-4000-8000-00004b1e0103";   // 1b : MA-Konto, dessen Name nirgends steht
const KEY = "state:material";
const BS = "Musterstadt";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];

const START = () => ({
  inventar: [
    { id: "art-sh2", name: "Sh2 Schutzhaltscheibe", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2 },
    { id: "art-fern", name: "Funkgerät", kategorie: "Kommunikation", einheit: "Stück", bestand: 6, mindest: 1 },
    { id: "art-kabel", name: "Kabel", kategorie: "Sonstiges", einheit: "Meter", bestand: 300000, mindest: 0 },
    { id: "art-lampe", name: "Warnleuchte", kategorie: "Sicherung", einheit: "Stück", bestand: 5, mindest: 1 },
  ],
  bewegungen: [
    // 2b : die Tür prüft jetzt die Menge gegen die bewegungen — Berta trägt genug für die Fälle ⓐ–ⓘ
    { id: "b-berta-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 100, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", ts: "2026-10-20T08:00:00.000Z" },
    { id: "b-dora-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", ts: "2026-10-20T08:00:00.000Z" },
    { id: "b-berta-kabel", artikelId: "art-kabel", typ: "ausgabe", menge: 200000, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", ts: "2026-10-20T08:00:00.000Z" },
    { id: "b-berta-fern", artikelId: "art-fern", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", ts: "2026-10-20T08:00:00.000Z" },
    { id: "b-cleo-fern", artikelId: "art-fern", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Mona Lager", empfaenger: "Cleo", empfaengerId: "ma-cleo", ts: "2026-10-20T08:00:00.000Z" },
    { id: "b-dora-fern-neben", artikelId: "art-fern", typ: "ausgabe", menge: 4, baustelle: "Nebenstadt", wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", ts: "2026-10-20T08:00:00.000Z" },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", ts: "2026-10-20T08:00:00.000Z" }],
});

let SB;
async function als(sub) {
  G.sub = sub;
  if (!SB) {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, location: { search: "", hostname: "localhost" } });
    SB = (await import("../../supabase.js")).supabase;
  }
  return SB;
}
let n = 0;
const rueck = (x = {}) => ({ id: `r-g-${++n}`, artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
  fotoId: "file:g", fotoName: "rueck.jpg", zustand: "einsatzbereit", createdAt: "2026-10-31T10:00:00.000Z", ...x });
async function einreichen(sub, r, audit = null) {
  const sb = await als(sub);
  const vorher = await stand();
  const a = await sb.rpc("material_rueckgabe_einreichen", { p_rueckgabe: r, p_audit: audit });
  const nachher = await stand();
  const s = JSON.parse(nachher.value);
  return { error: a.error, data: a.data, unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value,
    abgelegt: s.rueckgaben.find((x) => x.id === r.id) || null, audit: s.audit.filter((x) => x.zielId === r.id) };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@grenz.test'), ($2, 'mona@grenz.test')", [BERTA_U, MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@grenz.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, name) values ($1, 'mona@grenz.test', 'material', 'material', 'Mona Lager')", [MONA_U]);
  await admin("insert into auth.users (id, email) values ($1, 'cleo@grenz.test')", [CLEO_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'cleo@grenz.test', 'mitarbeiter', 'mitarbeiter', 'ma-cleo')", [CLEO_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@grenz.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }] })]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("K1-BAU-MAT3 · die enge Rückgabe-Tür nimmt vom MA-Gerät nur, was ihm zusteht (unter RLS)", () => {
  it("ⓐ L1 : eigene maId + fremder maName → abgelegt wird der EIGENE Name", async () => {
    const r = rueck({ maName: "Dora Muster" });
    const x = await einreichen(BERTA_U, r);
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect({ maId: x.abgelegt.maId, maName: x.abgelegt.maName, status: x.abgelegt.status }).toEqual({ maId: "ma-berta", maName: "Berta Muster", status: "pruefung" });
  }, 120000);

  for (const [was, menge] of [["1e9", 1e9], ['"NaN"', "NaN"], ['"Infinity"', "Infinity"], ['"-Infinity"', "-Infinity"], ["100001", 100001]]) {
    it(`ⓑ M3 : menge ${was} → abgelehnt (22023), nichts geschrieben`, async () => {
      const x = await einreichen(BERTA_U, rueck({ menge }));
      expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("22023");
      expect(x.unveraendert).toBe(true);
    }, 120000);
  }
  it("ⓑ M3 : menge 100000 (die Obergrenze selbst) geht durch", async () => {
    const x = await einreichen(BERTA_U, rueck({ menge: 100000, artikelId: "art-kabel" }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.abgelegt && x.abgelegt.menge).toBe(100000);
  }, 120000);

  it("ⓒ M3 : notiz 2 MB → abgelehnt ; 2001 Zeichen → abgelehnt ; 2000 Zeichen → angenommen", async () => {
    const gross = await einreichen(BERTA_U, rueck({ notiz: "x".repeat(2 * 1024 * 1024) }));
    expect(gross.error && gross.error.code, JSON.stringify(gross.error && gross.error.code)).toBe("22023");
    expect(gross.unveraendert).toBe(true);
    const lang = await einreichen(BERTA_U, rueck({ notiz: "ü".repeat(2001) }));
    expect(lang.error && lang.error.code, JSON.stringify(lang.error)).toBe("22023");
    expect(lang.unveraendert).toBe(true);
    const ok = await einreichen(BERTA_U, rueck({ notiz: "ü".repeat(2000) }));
    expect(ok.error, JSON.stringify(ok.error)).toBeNull();
  }, 120000);

  it("ⓓ M3 : p_audit « gefälscht » (wer, maId, ts, Gegenstand) → die Journal-Zeile trägt die Server-Werte", async () => {
    const r = rueck({ maName: "Dora Muster", menge: 2 });
    const vorher = Date.now();
    const x = await einreichen(BERTA_U, r, { id: "a-fake", wer: "Mona Lager", maId: "ma-dora", ts: "2000-01-01T00:00:00.000Z",
      aktion: "rueckgabe_akzeptiert", zielId: "r-anders", menge: 99, baustelle: "Anderswo", nachher: { status: "Rückgabe in Prüfung" },
      daten: { maName: "Dora Muster", menge: 99 } });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.audit.length).toBe(1);
    const z = x.audit[0];
    expect({ wer: z.wer, maId: z.maId, aktion: z.aktion, zielId: z.zielId, menge: z.menge, baustelle: z.baustelle })
      .toEqual({ wer: "Berta Muster", maId: "ma-berta", aktion: "rueckgabe_eingereicht", zielId: r.id, menge: 2, baustelle: BS });
    expect(Date.parse(z.ts), `ts ${z.ts}`).toBeGreaterThanOrEqual(vorher - 120000);
    expect({ maName: z.daten.maName, menge: z.daten.menge, artikelName: z.daten.artikelName }).toEqual({ maName: "Berta Muster", menge: 2, artikelName: "Sh2 Schutzhaltscheibe" });
  }, 120000);

  it("ⓔ L1/A3 : leere maId + eigener Name → die eigene maId ; fremde maId + eigener Name → 42501 von der Tür", async () => {
    const r = rueck({ maId: null });
    const x = await einreichen(BERTA_U, r);
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect({ maId: x.abgelegt.maId, maName: x.abgelegt.maName }).toEqual({ maId: "ma-berta", maName: "Berta Muster" });
    const f = await einreichen(BERTA_U, rueck({ maId: "ma-dora", maName: "Berta Muster" }));
    expect(f.error && f.error.code).toBe("42501");
    expect(f.error.message).toMatch(/nur eigene Rückgaben/);
    expect(f.unveraendert).toBe(true);
  }, 120000);

  it("ⓕ Lager-Sitzung : die Rückgabe bleibt die des MA, das Journal nennt die handelnde Sitzung", async () => {
    const r = rueck({ maId: "ma-dora", maName: "Dora Muster" });
    const x = await einreichen(MONA_U, r, { wer: "Dora Muster", maId: "ma-x", ts: "2000-01-01T00:00:00.000Z" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect({ maId: x.abgelegt.maId, maName: x.abgelegt.maName }).toEqual({ maId: "ma-dora", maName: "Dora Muster" });
    expect({ wer: x.audit[0].wer, maId: x.audit[0].maId }).toEqual({ wer: "Mona Lager", maId: "ma-dora" });
    expect(x.audit[0].ts).not.toBe("2000-01-01T00:00:00.000Z");
  }, 120000);

  it("ⓖ 1b : createdAt setzt der Server — ein Gerät legt seine Rückgabe nicht in einen anderen Monat", async () => {
    const vorher = Date.now();
    const r = rueck({ createdAt: "2020-01-15T10:00:00.000Z" });
    const x = await einreichen(BERTA_U, r);
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.abgelegt.createdAt).not.toBe("2020-01-15T10:00:00.000Z");
    expect(Date.parse(x.abgelegt.createdAt), x.abgelegt.createdAt).toBeGreaterThanOrEqual(vorher - 120000);
  }, 120000);

  it("ⓗ 1b : kein eigener Name auffindbar → « MA <id> », nie der Name vom Gerät (Rückgabe und Journal)", async () => {
    const r = rueck({ maId: "ma-cleo", maName: "Dora Muster", artikelId: "art-fern" });
    const x = await einreichen(CLEO_U, r, { wer: "Dora Muster" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect({ maId: x.abgelegt.maId, maName: x.abgelegt.maName, wer: x.audit[0].wer }).toEqual({ maId: "ma-cleo", maName: "MA ma-cleo", wer: "MA ma-cleo" });
  }, 120000);

  it("ⓘ 1b : p_audit — nur erlaubte Schlüssel, eine bestehende Journal-id wird nie überschrieben", async () => {
    const r1 = rueck();
    const x1 = await einreichen(BERTA_U, r1, { id: "a-1", boese: "x", status: "akzeptiert", pruefer: "Berta Muster", nachher: { status: "akzeptiert" } });
    expect(x1.error, JSON.stringify(x1.error)).toBeNull();
    const z = x1.audit[0];
    expect(z.id, "die vorhandene id a-1 wird nicht wiederverwendet").not.toBe("a-1");
    expect(Object.keys(z)).not.toEqual(expect.arrayContaining(["boese"]));
    expect({ status: z.status, pruefer: z.pruefer, nachher: z.nachher }).toEqual({ status: undefined, pruefer: undefined, nachher: { status: "Rückgabe in Prüfung" } });
    const s = JSON.parse((await stand()).value);
    const a1 = s.audit.filter((a) => a.id === "a-1");
    expect(a1, "die alte Zeile a-1 bleibt genau einmal und unverändert").toEqual([START().audit[0]]);
    const r2 = rueck();
    const x2 = await einreichen(BERTA_U, r2, { id: "a-frisch-1" });
    expect(x2.audit[0].id, "eine neue id vom Gerät bleibt").toBe("a-frisch-1");
  }, 120000);

  // ---- Push 2b ------------------------------------------------------------------
  it("ⓙ 2b : 4 ausgegeben, zwei Rückgaben 3 + 3 gleichzeitig → genau eine wird angenommen", async () => {
    const sb = await als(BERTA_U);
    const a = rueck({ artikelId: "art-fern", menge: 3 }), b = rueck({ artikelId: "art-fern", menge: 3 });
    const [ra, rb] = await Promise.all([a, b].map((r) => sb.rpc("material_rueckgabe_einreichen", { p_rueckgabe: r, p_audit: null })));
    const fehler = [ra, rb].filter((x) => x.error);
    expect(fehler.length, JSON.stringify([ra.error, rb.error])).toBe(1);
    expect(fehler[0].error.code).toBe("22023");
    expect(fehler[0].error.message).toMatch(/höher als die noch zugeordnete Menge/);
    const s = JSON.parse((await stand()).value);
    expect(s.rueckgaben.filter((x) => x.id === a.id || x.id === b.id).length, "genau eine am Server").toBe(1);
  }, 120000);

  it("ⓚ 2b : nie gehabt → abgelehnt ; 9999 von 100 → abgelehnt ; nichts geschrieben", async () => {
    const nie = await einreichen(BERTA_U, rueck({ artikelId: "art-lampe", menge: 1 }));
    expect(nie.error && nie.error.code, JSON.stringify(nie.error)).toBe("22023");
    expect(nie.unveraendert).toBe(true);
    const viel = await einreichen(BERTA_U, rueck({ menge: 9999 }));
    expect(viel.error && viel.error.code, JSON.stringify(viel.error)).toBe("22023");
    expect(viel.unveraendert).toBe(true);
  }, 120000);

  it("ⓛ 2b : Freigabe — zwei Rückgaben 3 + 3 bei 4 draußen in EINER Schreibung → 23514 ; eine allein geht ; die zweite danach nicht", async () => {
    const r1 = { id: "r-frei-1", artikelId: "art-fern", baustelle: "Nebenstadt", menge: 3, maId: "ma-dora", maName: "Dora Muster", fotoId: "file:f1", status: "pruefung", createdAt: "2026-10-31T09:00:00.000Z" };
    const r2 = { ...r1, id: "r-frei-2", fotoId: "file:f2" };
    const v0 = JSON.parse((await stand()).value);
    v0.rueckgaben.push(r1, r2);
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v0), KEY]);
    const freigeben = (v, ids) => ({ ...v,
      rueckgaben: v.rueckgaben.map((r) => (ids.includes(r.id) ? { ...r, status: "akzeptiert", pruefer: "Mona Lager" } : r)),
      bewegungen: [...v.bewegungen, ...ids.map((id) => ({ id: "b-" + id, artikelId: "art-fern", typ: "rueckgabe", menge: 3, baustelle: "Nebenstadt", wer: "Dora Muster", rueckgabeId: id, ts: "2026-10-31T11:00:00.000Z" }))] });
    const schreiben = async (wert) => {
      await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MONA_U, role: "authenticated" })]);
      await G.db.exec("set role authenticated");
      try { await G.db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), KEY]); return null; }
      catch (e) { return { code: e.code, message: String(e.message) }; }
      finally { await G.db.exec("reset role"); }
    };
    const beide = await schreiben(freigeben(v0, ["r-frei-1", "r-frei-2"]));
    expect(beide && beide.code, JSON.stringify(beide)).toBe("23514");
    expect(beide.message).toMatch(/bereits zurückgebucht/);
    const eine = await schreiben(freigeben(JSON.parse((await stand()).value), ["r-frei-1"]));
    expect(eine, JSON.stringify(eine)).toBeNull();
    const zweite = await schreiben(freigeben(JSON.parse((await stand()).value), ["r-frei-2"]));
    expect(zweite && zweite.code, JSON.stringify(zweite)).toBe("23514");
    const s = JSON.parse((await stand()).value);
    expect(s.rueckgaben.filter((r) => r.id.startsWith("r-frei-")).map((r) => r.status)).toEqual(["akzeptiert", "pruefung"]);
  }, 120000);

  // ---- 151400 ---------------------------------------------------------------------
  const alsLager = async (text, params) => {
    await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MONA_U, role: "authenticated" })]);
    await G.db.exec("set role authenticated");
    try { await G.db.query(text, params); return null; }
    catch (e) { return { code: e.code, message: String(e.message) }; }
    finally { await G.db.exec("reset role"); }
  };
  it("ⓝ 151400 : Freigabe-Trigger linear — 5000 Rückgaben (Verlauf freigegeben), eine Freigabe unter fester Zeitgrenze ; ohne Änderung der rueckgaben früher Ausstieg", async () => {
    const N = 5000;
    const v = JSON.parse((await stand()).value);
    v.bewegungen.push({ id: "b-massen", artikelId: "art-kabel", typ: "ausgabe", menge: 5, baustelle: "Massenstadt", wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", ts: "2026-10-20T08:00:00.000Z" });
    // ein Lager mit Geschichte : N längst freigegebene Rückgaben, dazu drei offene zu je 2
    for (let i = 0; i < N; i++) v.rueckgaben.push({ id: "r-alt-" + i, artikelId: "art-sh2", baustelle: "Altstadt", menge: 1, maId: "ma-dora", maName: "Dora Muster", fotoId: "f", status: "akzeptiert", createdAt: "2026-09-01T09:00:00.000Z" });
    for (const i of [1, 2, 3]) v.rueckgaben.push({ id: "r-m-" + i, artikelId: "art-kabel", baustelle: "Massenstadt", menge: 2, maId: "ma-dora", maName: "Dora Muster", fotoId: "f", status: "pruefung", createdAt: "2026-10-31T09:00:00.000Z" });
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v), KEY]);
    const schreib = async (aendern) => {
      const w = JSON.parse((await stand()).value); aendern(w);
      const t = performance.now();
      const f = await alsLager("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(w), KEY]);
      return { f, ms: performance.now() - t };
    };
    const freigeben = (id) => (w) => { w.rueckgaben = w.rueckgaben.map((r) => (r.id === id ? { ...r, status: "akzeptiert" } : r));
      w.bewegungen.push({ id: "b-" + id, artikelId: "art-kabel", typ: "rueckgabe", menge: 2, baustelle: "Massenstadt", wer: "Dora Muster", ts: "2026-10-31T11:00:00.000Z" }); };
    // Bezug : dieselbe Art Schreibung ohne den Trigger (übrige Trigger + JSON), damit die Grenze nicht an der Maschine hängt
    await admin("alter table public.app_state disable trigger trg_16_material_freigabe_grenze");
    const ohne = await schreib((w) => { w.audit.push({ id: "a-bezug", aktion: "notiz", ts: "2026-10-31T11:00:00.000Z" }); w.rueckgaben.push({ id: "r-bezug", artikelId: "art-sh2", baustelle: "Altstadt", menge: 1, maName: "Dora Muster", status: "abgelehnt" }); });
    await admin("alter table public.app_state enable trigger trg_16_material_freigabe_grenze");
    const frei = await schreib(freigeben("r-m-1"));
    expect(frei.f, JSON.stringify(frei.f)).toBeNull();
    const gleich = await schreib((w) => { w.audit.push({ id: "a-massen", aktion: "notiz", wer: "Mona Lager", ts: "2026-10-31T11:01:00.000Z" }); });
    expect(gleich.f, JSON.stringify(gleich.f)).toBeNull();
    // die Grenze greift weiter : 5 ausgegeben, 2 zurück → 3 draußen ; r-m-2 + r-m-3 (4) auf einmal → 23514
    const beide = await schreib((w) => { freigeben("r-m-2")(w); freigeben("r-m-3")(w); });
    expect(beide.f && beide.f.code, JSON.stringify(beide.f)).toBe("23514");
    console.error(`[ⓝ] ${N} Rückgaben : Freigabe ${frei.ms.toFixed(0)} ms · ohne Änderung ${gleich.ms.toFixed(0)} ms · abgewiesen ${beide.ms.toFixed(0)} ms · Bezug ohne Trigger ${ohne.ms.toFixed(0)} ms`);
    expect(frei.ms, "Freigabe : höchstens 1,5 s über dem Bezug").toBeLessThan(ohne.ms + 1500);
    expect(beide.ms, "Abweisung : höchstens 1,5 s über dem Bezug").toBeLessThan(ohne.ms + 1500);
    expect(gleich.ms, "früher Ausstieg : höchstens 1 s über dem Bezug").toBeLessThan(ohne.ms + 1000);
    // aufräumen : die übrigen Fälle lesen einen kleinen Stand
    const v5 = JSON.parse((await stand()).value);
    v5.rueckgaben = v5.rueckgaben.filter((r) => !/^r-(alt|m)-|^r-bezug$/.test(r.id));
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v5), KEY]);
  }, 240000);

  it("ⓞ 151400 : material_rueckgabe_rest, material_freigabe_grenze, material_name_norm, material_menge_zahl — für authenticated nicht aufrufbar", async () => {
    for (const aufruf of ["select public.material_rueckgabe_rest('{}'::jsonb, 'a', 'b', null, 'c')", "select public.material_name_norm('X')",
      "select public.material_menge_zahl('1'::jsonb)"]) {
      const f = await alsLager(aufruf, []);
      expect(f && f.code, aufruf + " " + JSON.stringify(f)).toBe("42501");
    }
    const r = await admin("select has_function_privilege('authenticated', 'public.material_freigabe_grenze()', 'execute') as darf");
    expect(r[0].darf).toBe(false);
    const sp = await admin("select proconfig from pg_proc where proname = 'material_name_norm'");
    expect(String(sp[0].proconfig)).toMatch(/search_path/);
  }, 120000);

  it("ⓟ 151400 : « draußen » wie im Client — ein anderer Bewegungstyp zählt dazu, « 2,5 » ist 2,5", async () => {
    const v = JSON.parse((await stand()).value);
    v.bewegungen.push(
      { id: "b-ost-1", artikelId: "art-fern", typ: "ausgabe", menge: 2, baustelle: "Oststadt", wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", ts: "2026-10-20T08:00:00.000Z" },
      { id: "b-ost-2", artikelId: "art-fern", typ: "material_offen_nach_austritt", menge: "2,5", baustelle: "Oststadt", wer: "Mona Lager", ts: "2026-10-21T08:00:00.000Z" });
    v.rueckgaben.push({ id: "r-ost", artikelId: "art-fern", baustelle: "Oststadt", menge: 4, maId: "ma-dora", maName: "Dora Muster", fotoId: "f", status: "pruefung", createdAt: "2026-10-31T09:00:00.000Z" });
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v), KEY]);
    // Client (artikelStand) : 2 + 2,5 = 4,5 draußen → eine Freigabe von 4 ist erlaubt ; der Server darf nicht strenger sein
    const v1 = JSON.parse((await stand()).value);
    v1.rueckgaben = v1.rueckgaben.map((r) => (r.id === "r-ost" ? { ...r, status: "akzeptiert" } : r));
    const f = await alsLager("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v1), KEY]);
    expect(f, JSON.stringify(f)).toBeNull();
    const L = await import("../../modules/material/logic.js");
    const st = L.artikelStand(v.inventar.find((a) => a.id === "art-fern"), v.bewegungen);
    expect(st.jeBaustelle.Oststadt, "der Client zählt genauso").toBe(4.5);
  }, 120000);
});
