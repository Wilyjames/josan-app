// ============================================================
//  HOTFIX material-ux · K1-BAU-MATUX · Punkt 5 — der Ausgabe-QR je Baustelle
//  ist für ALLE Baustellen da, ohne Klick ; « Neuen QR-Code erzeugen » bleibt.
//  ENTSCHIEDEN (a) : die idempotente Server-Tür material_bs_qr_ergaenzen
//  (Migration 20261101574000) legt die fehlenden Tokens an.
//  ① Server (PGlite, alle Migrationen) : nur Baustellen OHNE Eintrag bekommen
//    ein Token im Format des Scans ; ein bestehendes bleibt, ein gesperrtes
//    bleibt gesperrt ; zweiter Aufruf : nichts, Version unverändert ; die
//    übrigen Felder Byte für Byte ; ein MA ohne Schreibrecht wird abgewiesen.
//  ② Scan des Standard-QR → die Ausgabe der RICHTIGEN Baustelle.
//  ③ Client : höchstens EIN Aufruf je Baustelle und Sitzung, keine Schleife.
//  Rot vor dem Bau : die Tür fehlt (MATUX_OHNE=1 spielt die Migration nicht).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { bsQrLink, bsQrTokenAusText, bsQrAufloesen, bsQrSchluessel, bsQrFehlend, bsQrErgaenzenZeilen } from "../baustellenQrLogik.js";
import { bsQrAutoVersuch, _bsQrAutoVergessen, baustellenQrErgaenzen } from "../baustellenQr.js";

const NEU = "20261101574000_hotfix_material_bs_qr_ergaenzen.sql";
const OHNE = process.env.MATUX_OHNE === "1";
const BUERO = "00000000-0000-4000-8000-0000574000b1";
const MA = "00000000-0000-4000-8000-0000574000a1";
const BAUSTELLEN = ["Mannheim Strecke", "Karlsruhe Gbf", "BÜ Wiesloch", "Heidelberg Hbf"];
const MATERIAL = { inventar: [{ id: "a1", name: "Leitkegel", bestand: 10 }], bewegungen: [], rueckgaben: [],
  baustellenQr: {
    "mannheim strecke": { baustelle: "Mannheim Strecke", token: "abcdefghjk", erzeugtAm: "2026-10-30T07:00:00.000Z", erzeugtVon: "Lager", alt: ["zzzzzzzzzz"] },
    "heidelberg hbf": { baustelle: "Heidelberg Hbf", token: "", entzogenAm: "2026-10-31T07:00:00.000Z", alt: ["yyyyyyyyyy"] },
  },
  audit: [{ id: "x1", aktion: "material_baustellen_qr_erzeugt", baustelle: "Mannheim Strecke", ts: "2026-10-30T07:00:00.000Z" }],
  zuletzt: "Text   mit  Abständen" };
// Der Text, wie der Client ihn schrieb (Schlüsselreihenfolge des Clients).
const TEXT = JSON.stringify(MATERIAL);
const ZEILEN = bsQrErgaenzenZeilen(BAUSTELLEN);

let db, q, als;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'buero@m.test'), ($2, 'ma@m.test')", [BUERO, MA]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'buero@m.test', 'dispo', 'master')", [BUERO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@m.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await q("insert into public.app_state (key, value, version) values ('state:material', $1, 7) on conflict (key) do update set value = excluded.value, version = 7", [TEXT]);
  als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const ergaenzen = (sub) => als(sub, async () => (await q("select public.material_bs_qr_ergaenzen($1::jsonb) as r", [JSON.stringify(ZEILEN)]))[0].r);
const zeile = async () => (await q("select value, version from public.app_state where key = 'state:material'"))[0];

describe("① die Server-Tür legt nur die fehlenden Tokens an, idempotent", () => {
  it("ein MA ohne Schreibrecht wird abgewiesen, nichts geschrieben", async () => {
    const r = await ergaenzen(MA);
    expect(r && r.fehler, JSON.stringify(r)).toBeTruthy();
    expect((await zeile()).version).toBe(7);
  });
  it("die Materialverwaltung : Karlsruhe und BÜ Wiesloch bekommen ein Token, Mannheim behält seins, Heidelberg bleibt gesperrt", async () => {
    const r = await ergaenzen(BUERO);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true, neu: 2, version: 8 });
    const z = await zeile();
    const m = JSON.parse(z.value);
    const qr = m.baustellenQr;
    expect(qr["mannheim strecke"].token).toBe("abcdefghjk");
    expect(qr["heidelberg hbf"].token).toBe("");
    for (const k of ["karlsruhe gbf", bsQrSchluessel("BÜ Wiesloch")]) {
      expect(qr[k], k).toBeTruthy();
      expect(qr[k].token, k).toMatch(/^[abcdefghjkmnpqrstuvwxyz23456789]{10}$/);
      expect(qr[k].erzeugtVon).toBe("automatisch");
      expect(["abcdefghjk", "zzzzzzzzzz", "yyyyyyyyyy"]).not.toContain(qr[k].token);
    }
    expect(qr["karlsruhe gbf"].baustelle).toBe("Karlsruhe Gbf");
    expect(m.audit.length).toBe(3);
    // die übrigen Felder Byte für Byte, in der Reihenfolge des Clients
    for (const k of ["inventar", "bewegungen", "rueckgaben", "zuletzt"]) expect(z.value, k).toContain(JSON.stringify(k) + ":" + JSON.stringify(MATERIAL[k]));
    expect(z.value.indexOf('"inventar"')).toBeLessThan(z.value.indexOf('"baustellenQr"'));
    expect(z.value).toContain(JSON.stringify(MATERIAL.baustellenQr["mannheim strecke"]));
  });
  it("zweiter Aufruf : nichts fehlt, keine Schreibung, Version unverändert", async () => {
    const vorher = await zeile();
    const r = await ergaenzen(BUERO);
    expect(r).toMatchObject({ ok: true, neu: 0, version: 8 });
    const nachher = await zeile();
    expect(nachher.version).toBe(8);
    expect(nachher.value).toBe(vorher.value);
  });
});

describe("② Standard-QR scannen → Ausgabe der richtigen Baustelle", () => {
  it("der gedruckte Link jeder Baustelle löst auf ihre Baustelle auf", async () => {
    const { baustellenQr } = JSON.parse((await zeile()).value);
    for (const b of ["Karlsruhe Gbf", "BÜ Wiesloch", "Mannheim Strecke"]) {
      const e = baustellenQr[bsQrSchluessel(b)];
      const gescannt = bsQrTokenAusText(bsQrLink(e.token, "https://app.example.test/"));
      expect(gescannt, b).toBe(e.token);
      expect(bsQrAufloesen(gescannt, baustellenQr).baustelle, b).toBe(b);
    }
    expect(bsQrAufloesen("yyyyyyyyyy", baustellenQr)).toEqual({ ersetzt: "Heidelberg Hbf" });
    expect(bsQrFehlend(BAUSTELLEN, baustellenQr)).toEqual([]);
  });
});

describe("③ Client : höchstens ein Aufruf je Baustelle und Sitzung", () => {
  it("bsQrAutoVersuch lässt jede Baustelle nur einmal durch", () => {
    _bsQrAutoVergessen();
    expect(bsQrAutoVersuch(["Karlsruhe Gbf", "karlsruhe  gbf", "BÜ Wiesloch"])).toEqual(["Karlsruhe Gbf", "BÜ Wiesloch"]);
    for (let i = 0; i < 50; i++) expect(bsQrAutoVersuch(["Karlsruhe Gbf", "BÜ Wiesloch"])).toEqual([]);
    expect(bsQrAutoVersuch(["Neu Bst"])).toEqual(["Neu Bst"]);
  });
  it("baustellenQrErgaenzen ruft die Tür mit Schlüssel und Namen", async () => {
    const rufe = [];
    const r = await baustellenQrErgaenzen(["Karlsruhe Gbf"], { rpc: async (n, a) => { rufe.push([n, a]); return { data: { ok: true, neu: 1 }, error: null }; } });
    expect(r).toEqual({ ok: true, neu: 1 });
    expect(rufe).toEqual([["material_bs_qr_ergaenzen", { p_baustellen: [{ schluessel: "karlsruhe gbf", name: "Karlsruhe Gbf" }] }]]);
    expect(await baustellenQrErgaenzen([], { rpc: async () => { throw new Error("nie"); } })).toEqual({ ok: true, neu: 0 });
  });
  it("der Schirm ruft im Effekt, mit Sperre, ohne Intervall", () => {
    const JSX = fs.readFileSync(new URL("../components/BaustellenQr.jsx", import.meta.url), "utf8");
    const i = JSX.indexOf("const fehlendSchluessel");
    const bloc = JSX.slice(i, JSX.indexOf("}, [geladen, darf, fehlendSchluessel]", i));
    expect(bloc).toMatch(/bsQrAutoVersuch\(/);
    expect(bloc).toMatch(/if \(!geladen \|\| !darf \|\| !fehlendSchluessel\) return;/);
    expect(JSX).not.toMatch(/setInterval|setTimeout/);
  });
});
