// ============================================================
//  K3-ZUSCHLAG-SAETZE · 30.10.2026 (Inhaber Nr. 9, #20 6521778616) —
//  OHNE DAS RECHT VERWEIGERT DER SERVER.
//  (20261031099700_lohn_zuschlaege_bearbeiten_recht.sql)
//
//  ① Standard : lohn, chefin (GF), master ändern die Zuschläge wie bisher.
//  ② nimmt der Inhaber dem Lohn das Recht, verweigert der Server die
//    Änderung von `zuschlaege` und `vma` (42501) — die Stundensätze
//    (`loehne`) schreibt der Lohn weiter (lohn.write, unverändert).
//  ③ Katalog : das Recht steht drin, Standard master/chefin/lohn ; kein
//    anderes Recht hat sich bewegt.
//  ④ ein zweiter Lauf legt ein entzogenes Recht nicht wieder an.
//  ROT OHNE DIE MIGRATION : K3_ZS_OHNE=1.
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base, ok, nein } from "../w4/_r32.js";
import { setzen, schreiben, lesen } from "../w4/_ma-schreiben.js";

const MIGRATION = "20261031099700_lohn_zuschlaege_bearbeiten_recht.sql";
const SQL = () => readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");
const OHNE = process.env.K3_ZS_OHNE === "1";
const RECHT = "lohn.zuschlaege_bearbeiten";
const KEY = "state:lohnsaetze";
const START = { loehne: { "anna-a": { std: 15 } }, zuschlaege: { regeln: [{ id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100 }], feiertage: [] }, vma: { modus: "hinweis", satz: 14, schwelle: 8 } };

let db, vorherZeilen;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeilen = async () => (await q("select rolle::text || '|' || permission k from public.role_permissions order by 1")).map((r) => r.k);
const wert = async () => { const v = (await lesen(db, KEY)).value; return typeof v === "string" ? JSON.parse(v) : v; };
const mit = (alt, f) => { const n = JSON.parse(JSON.stringify(alt)); f(n); return n; };

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  // Hinweis 2 (K3-PRÜFER-G) : hat der Inhaber lohn.write einem weiteren Profil gegeben, bekommt es das neue Recht mit.
  await db.query("insert into public.role_permissions (rolle, permission) values ('verwaltung', 'lohn.write') on conflict do nothing");
  vorherZeilen = await zeilen();
  if (!OHNE) await db.exec(SQL());
  await setzen(db, KEY, START);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① Standard : wer heute schreibt, schreibt weiter", () => {
  for (const wer of ["lohn", "chefin", "master"])
    it(`${wer} ändert den Nachtzuschlag ab einem Datum`, async () => {
      const neu = mit(await wert(), (n) => n.zuschlaege.regeln.push({ ...n.zuschlaege.regeln[0], id: "z-" + wer, proz: 30, gueltigAb: "2026-11-01" }));
      ok(await schreiben(db, wer, KEY, neu), wer);
    });
});

describe("② ohne das Recht verweigert der Server", () => {
  it("der Inhaber nimmt dem Lohn das Recht", async () => {
    await db.query("delete from public.role_permissions where rolle = 'lohn' and permission = $1", [RECHT]);
  });
  it("Zuschlag ändern : 42501", async () => {
    const neu = mit(await wert(), (n) => { n.zuschlaege.regeln[0].proz = 99; });
    nein(await schreiben(db, "lohn", KEY, neu), "lohn ohne Recht");
    expect((await wert()).zuschlaege.regeln[0].proz).toBe(25);
  });
  it("VMA ändern : 42501", async () => {
    const neu = mit(await wert(), (n) => { n.vma.versionen = [{ satz: 20, schwelle: 8, gueltigAb: "2026-11-01" }]; });
    nein(await schreiben(db, "lohn", KEY, neu), "lohn ohne Recht (VMA)");
  });
  it("Stundensatz ändern bleibt erlaubt (lohn.write)", async () => {
    const neu = mit(await wert(), (n) => { n.loehne["anna-a"].std = 16; });
    ok(await schreiben(db, "lohn", KEY, neu), "lohn Stundensatz");
  });
});

describe("③ Katalog und Zeilen", () => {
  it("Katalog : Standard master, chefin, lohn", async () => {
    const k = await q("select standard from public.rechte_katalog where recht = $1", [RECHT]);
    expect(k.length).toBe(1);
    expect([...k[0].standard].sort()).toEqual(["chefin", "lohn", "master"]);
  });
  it("Saat = wer lohn.write trägt (+ administrator) : auch das weitere Profil", async () => {
    const traeger = (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((r) => r.r);
    const lw = (await q("select rolle::text r from public.role_permissions where permission = 'lohn.write' order by 1")).map((r) => r.r);
    expect(traeger.filter((r) => r !== "lohn")).toEqual([...new Set([...lw, "administrator"])].filter((r) => r !== "lohn").sort());
    expect(traeger).toContain("verwaltung");
  });
  it("nur das neue Recht ist dazugekommen", async () => {
    const jetzt = await zeilen();
    const neu = jetzt.filter((k) => !vorherZeilen.includes(k));
    expect(neu.every((k) => k.endsWith("|" + RECHT))).toBe(true);
    expect(vorherZeilen.filter((k) => !jetzt.includes(k)).every((k) => k === "lohn|" + RECHT)).toBe(true);
  });
});

describe("④ zweiter Lauf", () => {
  it("legt das entzogene Recht nicht wieder an", async () => {
    await db.exec(SQL());
    expect((await q("select 1 from public.role_permissions where rolle = 'lohn' and permission = $1", [RECHT])).length).toBe(0);
  });
});
