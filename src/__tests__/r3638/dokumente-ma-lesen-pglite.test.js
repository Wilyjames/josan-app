// ============================================================================
//  r363.8 · DATENSCHUTZ — die MA-Sitzung liest state:dokumente nicht mehr
//  ganz (Deploy-Befund Staging 01.11. ~00:58Z). Schalter `e16_01`, Standard AUS.
//  Migration 20261101566000_r3638_dokumente_ma_lesen.sql.
// ============================================================================
//  ① AUS (Standard) = heute : Zeile, Köpfe, Ketten — MA und Büro — byte-gleich
//    wie ohne die Migration ; role_permissions unverändert.
//  ② EIN : die MA-Sitzung liest die Zeile nicht mehr (RLS, kv_tabellen_lesen,
//    app_state_lesbar) ; ihre Köpfe/Ketten nur die eigenen Ketten ; fremde
//    Wurzeln bleiben leer. Büro liest alles wie heute.
//  ③ EIN : die MA-Geste kommt an (dokument_ma_setzen, MA-Wache unverändert),
//    eine fremde Fiche nicht ; die alte Tür dokument_setzen sieht die Zeile
//    nicht mehr (Kollision) ; AUS : dokument_ma_setzen verweigert.
//  ④ der Schalter : eine Zeile, AUS ; AUS → EIN → AUS kehrt zurück.
//  ⑤ Messung : Bytes der Dokument-Lesung einer MA-Sitzung (ganz / Kette).
//  Rot ohne die Migration : DOKSCHUTZ_OHNE=1.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { Buffer } from "node:buffer";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261101566000_r3638_dokumente_ma_lesen.sql";
const OHNE = process.env.DOKSCHUTZ_OHNE === "1";
const MA = "00000000-0000-4000-8000-00003638d501";
const BUERO = "00000000-0000-4000-8000-00003638d502";
const MA2 = "00000000-0000-4000-8000-00003638d503";

const block = (zellen) => ({ a: "Baustelle", rn: "", t: ["x", "x", "x", "x", "x", "x", "x"], d: [], p: zellen, m: [] });
const zelle = (name, maId) => ["SAKRA", name, "", "", maId];
const WOCHE44 = { tag: "KW44", monday: "2026-10-26T00:00:00.000Z",
  blocks: [block([[zelle("Anna Muster", "m-1"), null, null, null, null, null, null]]),
           block([[zelle("Bert Beispiel", "m-2"), null, null, null, null, null, null]])] };
const STAMM = { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] };
const dok = (id, extra) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", umlauf: [], unterschriften: [],
  felder: { notiz: "Inhalt " + id + " ".repeat(400) }, ...extra });
const DOKUMENTE = [
  dok("d-a1", { baustelle: "KW44|0", zeitraum: { tage: [0] } }),                                  // Anna, Kasten
  dok("d-a2", { wurzel: "d-a1", version: 2, baustelle: "KW44|0", zeitraum: { tage: [0] } }),      // Anna, neue Version
  dok("d-b1", { baustelle: "KW44|1", zeitraum: { tage: [0] } }),                                  // Bert
  dok("d-c1", { baustelle: "KW43|0", zeitraum: { von: "2026-10-19", bis: "2026-11-01" } }),       // LN-Grappe, Anna in KW44
  dok("d-d1", { baustelle: "KW45|0", zeitraum: { von: "2026-11-02", bis: "2026-11-08" } }),       // fremd
];
const ANNA = ["d-a1", "d-c1"].sort();

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitNeu || f !== NEU) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'ma@d.test'), ($2, 'buero@d.test'), ($3, 'ma2@d.test')", [MA, BUERO, MA2]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@d.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma2@d.test', 'mitarbeiter', 'm-9', 'Nora Niemand')", [MA2]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'buero@d.test', 'dispo', 'master')", [BUERO]);
  const W = { "state:dokumente": DOKUMENTE, "plan:week:KW44": WOCHE44, "app:stammdaten": STAMM };
  for (const [k, v] of Object.entries(W))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const rpc = async (name, args = []) => {
    const ph = args.map((_, i) => "$" + (i + 1)).join(", ");
    const [r] = await q(`select public.${name}(${ph}) as r`, args);
    return r ? r.r : null;
  };
  const liest = (sub) => als(sub, async () => {
    const z = await q("select value from public.app_state where key = 'state:dokumente'");
    const [t] = await q("select value, da from public.kv_tabellen_lesen($1::text[])", [["state:dokumente"]]);
    const [l] = await q("select public.app_state_lesbar('state:dokumente') as l");
    return {
      zeile: z.length ? z[0].value : null, tuer: t && t.da ? t.value : null, lesbar: l.l,
      koepfe: await rpc("dokumente_wahlkoepfe_lesen"),
      ketten: await rpc("dokumente_ketten_lesen", [["d-a1", "d-b1", "d-c1", "d-d1"]]),
    };
  });
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e16_01'", [an]);
  const rechte = async () => (await q("select md5(string_agg(rolle::text || '|' || permission::text, ',' order by rolle::text, permission::text)) h, count(*)::int n from public.role_permissions"))[0];
  return { db, q, als, rpc, liest, schalte, rechte };
}

const wurzeln = (r) => [...new Set(((r && r.liste) || []).map((d) => d.wurzel || d.id))].sort();
// `am` (updated_at) ist die Uhr des Aufbaus, kein Inhalt : verglichen wird ohne sie.
const ohneUhr = (r) => JSON.parse(JSON.stringify(r, (k, v) => (k === "am" ? undefined : v)));
const messen = async (Wt) => ohneUhr({ ma: await Wt.liest(MA), buero: await Wt.liest(BUERO) });

let A, heute, aus, rechteHeute;
beforeAll(async () => {
  const B = await bauen(false);
  heute = await messen(B);
  rechteHeute = await B.rechte();
  await B.db.close();
  A = await bauen(!OHNE);
  aus = await messen(A);
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

describe("r3638 dokumente-ma-lesen · ① Schalter AUS = heute", () => {
  it("heute liest die MA-Sitzung den GANZEN Schlüssel (der Befund)", () => {
    expect(heute.ma.zeile).not.toBe(null);
    expect(JSON.parse(heute.ma.zeile).length).toBe(DOKUMENTE.length);
    expect(heute.ma.lesbar).toBe(true);
  });
  it("Zeile, Tür, Köpfe, Ketten — MA und Büro — gleich wie ohne die Migration", () => {
    expect(aus).toEqual(heute);
  });
  it("role_permissions unverändert (Rechte-Matrix diff 0)", async () => {
    expect(await A.rechte()).toEqual(rechteHeute);
  });
});

describe("r3638 dokumente-ma-lesen · ② Schalter EIN : MA liest nur die eigenen Ketten", () => {
  let ein;
  beforeAll(async () => { await A.schalte(true); ein = await messen(A); await A.schalte(false); }, 120_000);

  it("MA : die Zeile ist verweigert (RLS, kv_tabellen_lesen, app_state_lesbar)", () => {
    expect({ zeile: ein.ma.zeile, tuer: ein.ma.tuer, lesbar: ein.ma.lesbar }).toEqual({ zeile: null, tuer: null, lesbar: false });
  });
  it("MA : Köpfe nur der eigenen Ketten (Kasten + LN-Grappe über die Woche), Version mit", () => {
    expect(wurzeln(ein.ma.koepfe)).toEqual(ANNA);
    expect(ein.ma.koepfe.version).toBe(heute.ma.koepfe.version);
  });
  it("MA : Ketten mit fremden Wurzeln bleiben leer, die eigenen kommen ganz (beide Versionen)", () => {
    expect(wurzeln(ein.ma.ketten)).toEqual(ANNA);
    expect(ein.ma.ketten.liste.map((d) => d.id).sort()).toEqual(["d-a1", "d-a2", "d-c1"]);
  });
  it("Büro (Rolle mit Rechten) liest alles wie heute", () => {
    expect(ein.buero).toEqual(heute.buero);
  });
  it("eine MA-Sitzung ohne Schicht bekommt keine Kette", async () => {
    await A.schalte(true);
    const r = await A.als(MA2, () => A.rpc("dokumente_wahlkoepfe_lesen"));
    await A.schalte(false);
    expect(r.liste).toEqual([]);
  });
  it("dokumente_ketten_der_ids : die Kette einer Fiche (Warteschlange), fremde Fiche leer", async () => {
    await A.schalte(true);
    const eigen = await A.als(MA, () => A.rpc("dokumente_ketten_der_ids", [["d-a2"]]));
    const fremd = await A.als(MA, () => A.rpc("dokumente_ketten_der_ids", [["d-b1"]]));
    await A.schalte(false);
    expect(eigen.liste.map((d) => d.id).sort()).toEqual(["d-a1", "d-a2"]);
    expect(fremd.liste).toEqual([]);
    const b = await A.als(BUERO, () => A.rpc("dokumente_ketten_der_ids", [["d-b1"]]));
    expect(b.liste.map((d) => d.id)).toEqual(["d-b1"]);
  });
});

describe("r3638 dokumente-ma-lesen · ③ die MA-Geste unter EIN", () => {
  const geste = (id) => {
    const d = JSON.parse(JSON.stringify(DOKUMENTE.find((x) => x.id === id)));
    d.umlauf = [{ id: "u-" + id, art: "geoeffnet", am: "2026-11-01T01:00:00.000Z", von: "Anna Muster", maId: "m-1" }];
    return JSON.stringify(d);
  };
  it("AUS : heute schreibt die MA-Sitzung über dokument_setzen ; dokument_ma_setzen verweigert", async () => {
    const v = (await A.q("select version from public.app_state where key = 'state:dokumente'"))[0].version;
    const r = await A.als(MA, () => A.rpc("dokument_ma_setzen", ["state:dokumente", geste("d-a2"), v]));
    expect(r.fehler || "").toMatch(/eingeschraenkte MA-Sitzung/);
  });
  it("EIN : die eigene Geste kommt an (Version +1), eine fremde nicht ; die alte Tür sieht die Zeile nicht", async () => {
    await A.schalte(true);
    const v = Number((await A.q("select version from public.app_state where key = 'state:dokumente'"))[0].version);
    const alt = await A.als(MA, () => A.rpc("dokument_setzen", ["state:dokumente", geste("d-a2"), v]));
    const fremd = await A.als(MA, () => A.rpc("dokument_ma_setzen", ["state:dokumente", geste("d-b1"), v]));
    const eigen = await A.als(MA, () => A.rpc("dokument_ma_setzen", ["state:dokumente", geste("d-a2"), v]));
    await A.schalte(false);
    expect(alt).toEqual({ ok: false, grund: "kollision" });
    expect(fremd).toEqual({ ok: false, grund: "nicht_zugewiesen" });
    expect(eigen && eigen.ok, JSON.stringify(eigen)).toBe(true);
    expect(Number(eigen.version)).toBe(v + 1);
    const liste = JSON.parse((await A.q("select value from public.app_state where key = 'state:dokumente'"))[0].value);
    expect(liste.find((d) => d.id === "d-a2").umlauf.map((u) => u.id)).toEqual(["u-d-a2"]);
    expect(liste.find((d) => d.id === "d-b1").umlauf).toEqual([]);
    expect(liste.length).toBe(DOKUMENTE.length);
  });
});

describe("r3638 dokumente-ma-lesen · ④ der Schalter", () => {
  it("eine Zeile e16_01, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e16_01'")).toEqual([{ tuer: "e16_01", scharf: false }]);
  });
  it("AUS → EIN → AUS : die Lesungen kehren zurück (Büro gleich, MA liest wieder ganz)", async () => {
    await A.schalte(true); await A.schalte(false);
    const m = await messen(A);
    expect(JSON.parse(m.ma.zeile).length).toBe(DOKUMENTE.length);
    expect(m.ma.lesbar).toBe(true);
  });
});

describe("r3638 dokumente-ma-lesen · ⑤ Messung (Bytes einer MA-Dokumentlesung)", () => {
  it("ganz (sGet) gegen Kette (dokumente_ketten_der_ids)", async () => {
    await A.schalte(true);
    const kette = await A.als(MA, () => A.rpc("dokumente_ketten_der_ids", [["d-a2"]]));
    await A.schalte(false);
    const ganz = Buffer.byteLength(heute.ma.zeile, "utf8");
    const teil = Buffer.byteLength(JSON.stringify(kette.liste), "utf8");
    console.log(`[MESSUNG] MA-Dokumentlesung: ganz ${ganz} B, Kette ${teil} B (${DOKUMENTE.length} Fiches im Banc)`);
    expect(teil).toBeLessThan(ganz);
  });
});
