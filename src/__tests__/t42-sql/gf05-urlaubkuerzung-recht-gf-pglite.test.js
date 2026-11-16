// ============================================================
//  A.mig · 14.11.2026 · train 42 · GF-05 — 20261113433790 : lohn.urlaubkuerzung_entscheiden aussi à la
//  Geschäftsführung, derrière read_from["lohn:urlaub_kuerzung_entscheidung"] = "an" (interrupteur de B5).
//  Base : B5 étape 1 (20261113433310, train 41) est posée avant — le droit est au catalogue.
//   ① AUS : le fichier rejoué ne change rien (ni ligne geschaeftsfuehrung, ni standard) ;
//   ② AN : la Geschäftsführung a le droit (ligne + chefin au standard) ; aucune autre ligne retirée ;
//   ③ rejeu sous AN : une seule ligne, chefin une seule fois ; aucune fonction posée.
//  Monde de la matrice RLS (droits de PRODUCTION) + le geste de pose de B5 rejoué. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433790_gf05_urlaubkuerzung_recht_gf.sql"), "utf8");
const R = "lohn.urlaubkuerzung_entscheiden";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"lohn:urlaub_kuerzung_entscheidung":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'lohn:urlaub_kuerzung_entscheidung' where key = 'read_from'");
const zeilen = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [R])).map((z) => z.r);
const standard = async () => (await q("select standard from public.rechte_katalog where recht = $1", [R]))[0]?.standard;
const fnZahl = async () => (await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'"))[0].n;

beforeAll(async () => {
  db = await weltAufbauen();
  // le monde recharge role_permissions depuis l'instantané prod : on rejoue le geste de pose de B5 (lohn + administrator)
  await q("insert into public.role_permissions (rolle, permission) values ('lohn', $1), ('administrator', $1) on conflict do nothing", [R]);
}, 600000);

describe("GF-05 · 433790 · urlaubkuerzung_entscheiden aussi à la GF (après B5 433310)", () => {
  it("⓪ témoin : B5 a posé le droit, sans la Geschäftsführung", async () => {
    expect(await standard()).toEqual(["master", "lohn"]);
    expect(await zeilen()).toEqual(["administrator", "lohn"]);
  });
  it("① AUS : rejouer le fichier ne change rien", async () => {
    await schalter(false);
    await db.exec(MIG);
    expect(await standard()).toEqual(["master", "lohn"]);
    expect(await zeilen()).toEqual(["administrator", "lohn"]);
  });
  it("② AN : la Geschäftsführung reçoit le droit, rien n'est retiré", async () => {
    await schalter(true);
    await db.exec(MIG);
    expect(await standard()).toEqual(["master", "lohn", "chefin"]);
    expect(await zeilen()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
  });
  it("③ rejeu sous AN : idempotent ; aucune fonction posée", async () => {
    const vor = await fnZahl();
    await db.exec(MIG);
    expect(await standard()).toEqual(["master", "lohn", "chefin"]);
    expect(await zeilen()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(await fnZahl()).toBe(vor);
    await schalter(false);
  });
});
