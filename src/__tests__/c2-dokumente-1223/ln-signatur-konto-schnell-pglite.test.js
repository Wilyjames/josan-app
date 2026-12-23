// C2-VITESSE-SERVEUR (23.12.2026) — 20261223645000 : la garde des signatures (t41_ln_signatur_konto) compare par hachage. MÊME VERDICT, MÊME TEXTE DE REFUS.
//  1 200 écritures tirées au sort (graine fixe), jouées sur deux tables jumelles : l'une porte la fonction d'hier, l'autre celle du jour.
//  Fiches sans id, id nombre, en double, pas un objet ; zones absentes, vides, nombres ; signatures d'un autre compte ou d'une autre fiche ; une seule fiche nommée ; sans compte ; clé éteinte.
//  Puis le volume : 1 100 fiches signées, une retirée. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, U } from "../w4/_ma-schreiben.js";

const N = "20261223645000_ln_signatur_konto_schnell_1223";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
let db, graine = 11;
const rnd = (n) => { graine = (graine * 1103515245 + 12345) % 2147483648; return Math.floor((graine / 2147483648) * n); };
const eins = (a) => a[rnd(a.length)];
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async () => (await q("select pg_get_functiondef(oid) d, proacl::text a from pg_proc where proname = 't41_ln_signatur_konto'"))[0];
const schalter = (an) => q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ln:signatur_konto', $1::text)) on conflict (key) do update set value = public.app_config.value || excluded.value", [an ? "an" : "aus"]);
const alsWer = (sub) => q("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : ""]);
const sig = (ma) => eins([{ konto: U.bert, maId: ma, zone: eins(["ag", "an", "", null, 1, undefined]) }, { konto: U.bert, zone: eins(["ag", "an", "x\"y"]) }, { konto: eins([U.anna, "", null]), zone: eins(["ag", "neu"]) }, { konto: U.bert, maId: eins(["fremd", " ", ma]), zone: eins(["an", "z3"]) }, { zone: eins(["ag", "an"]), name: "Probe" }, eins(["text", 5, null])]);
const fiche = (ma) => eins([() => ({ id: eins(["d1", "d2", "d3", "d4", 7, "7", null, ""]), unterschriften: Array.from({ length: rnd(4) }, () => sig(ma)) }), () => ({ id: `d${rnd(6)}`, unterschriften: Array.from({ length: 1 + rnd(3) }, () => sig(ma)) }), () => ({ unterschriften: [sig(ma)] }), () => ({ id: "d1", unterschriften: "keine" }), () => eins([null, 3, "x", []])])();
const aendern = (l, ma) => { const x = JSON.parse(JSON.stringify(l)); for (let i = 0; i < 1 + rnd(2); i += 1) { const w = rnd(5); if (w === 0) x.splice(rnd(x.length + 1), 1); else if (w === 1) x.splice(rnd(x.length + 1), 0, fiche(ma)); else if (w === 2 && x.length) { const f = x[rnd(x.length)]; if (f && Array.isArray(f.unterschriften)) f.unterschriften.push(sig(ma)); } else if (w === 3) x.reverse(); } return x; };
const versuch = async (t, sql, p) => { try { return JSON.stringify(await q(sql.replace("TAB", t), p)); } catch (e) { return `! ${e.code} ${e.message} · ${e.hint || ""}`; } };

beforeAll(async () => {
  db = await baseAufbauen(); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); await schalter(true);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("645000 : la garde des signatures", () => {
  it("même verdict et même texte sur 1 200 écritures ; droits égaux ; corps inattendu laissé ; retour exact", async () => {
    const d0 = await def(); expect(d0.d).not.toContain("20261223645000");
    await db.exec(d0.d.replace("public.t41_ln_signatur_konto(", "public.t41_gestern("));
    await db.exec(lies(`supabase/migrations/${N}.sql`)); const d1 = await def(); expect(d1.d).not.toBe(d0.d); expect(d1.a).toBe(d0.a);
    await db.exec(`create table public.zw_alt (key text primary key, value text); create table public.zw_neu (key text primary key, value text);
      create trigger x before insert or update of value on public.zw_alt for each row execute function public.t41_gestern(); create trigger x before insert or update of value on public.zw_neu for each row execute function public.t41_ln_signatur_konto();`);
    const ma = (await q("select nullif(btrim(mitarbeiter_id), '') m from public.profiles where id = $1", [U.bert]))[0].m; expect(ma).toBeTruthy();
    let ja = 0, nein = 0; const texte = new Set();
    for (let k = 0; k < 1200; k += 1) {
      const alt = Array.from({ length: rnd(6) }, () => fiche(ma)), neu = k % 9 === 0 ? eins([{ a: 1 }, "kein json", null, ""]) : aendern(alt, ma);
      const A = JSON.stringify(alt), B = typeof neu === "string" || neu === null ? neu : JSON.stringify(neu);
      await alsWer(null); await db.exec("begin"); if (k % 7) for (const t of ["zw_alt", "zw_neu"]) await q(`insert into public.${t} values ('k', $1)`, [A]);
      await alsWer(k % 11 === 0 ? null : U.bert); if (k % 13 === 0) await schalter(false); if (k % 4 === 0) await q("select set_config('josan.dokument_teil', $1, true)", [eins(["d1", "d2", "7", "gibtesnicht"])]);
      const sql = k % 7 ? "update public.TAB set value = $1 where key = 'k' returning value" : "insert into public.TAB values ('k', $1) returning value";
      await db.exec("savepoint s"); const a = await versuch("zw_alt", sql, [B]); await db.exec("rollback to savepoint s"); const b = await versuch("zw_neu", sql, [B]); await db.exec("rollback");
      expect(b, `Fall ${k} : ${A} → ${B}`).toBe(a); if (a.startsWith("!")) { nein += 1; texte.add(a); } else ja += 1;
    }
    expect(ja).toBeGreaterThan(500); expect(nein).toBeGreaterThan(150); expect(texte.size).toBeGreaterThan(5);
    await alsWer(null); await db.exec("drop table public.zw_alt; drop table public.zw_neu; drop function public.t41_gestern()");
    await db.exec(lies(`supabase/migrations/${N}.sql`)); expect((await def()).d).toBe(d1.d);
    await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); expect(await def()).toEqual(d0);
    await db.exec("begin; create or replace function public.t41_ln_signatur_konto() returns trigger language plpgsql as $$ begin return new; end $$"); await db.exec(lies(`supabase/migrations/${N}.sql`)); expect((await def()).d).toContain("begin return new; end"); await db.exec("rollback");
  }, 600000);

  it("au volume : 1 100 fiches signées, une retirée ; plus rien ne croît au carré", async () => {
    const liste = Array.from({ length: 1100 }, (_, i) => ({ id: `v${i}`, unterschriften: [{ zone: "ag", konto: "k", bild: "A".repeat(300) }, { zone: "an", konto: "k" }] })), ohne = liste.filter((_, i) => i !== 9);
    const messen = async () => { await db.exec("begin; create table public.zw (key text, value text); create trigger x before update of value on public.zw for each row execute function public.t41_ln_signatur_konto()"); await alsWer(null); await q("insert into public.zw values ('k', $1)", [JSON.stringify(liste)]); await alsWer(U.bert); const t = performance.now(); await q("update public.zw set value = $1", [JSON.stringify(ohne)]); const ms = performance.now() - t; await db.exec("rollback"); return ms; };
    await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); const vorher = await messen(); await db.exec(lies(`supabase/migrations/${N}.sql`)); const nachher = await messen();
    console.log(`[645000] retrait d'une fiche parmi 1 100 signées, la garde seule : ${vorher.toFixed(0)} → ${nachher.toFixed(0)} ms`); expect(nachher).toBeLessThan(vorher / 5);
  }, 600000);
});
