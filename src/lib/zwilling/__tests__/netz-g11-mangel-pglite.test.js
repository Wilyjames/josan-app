// ============================================================
//  NETZ G11 (M3 t32p, « la dernière retouche ») — 20261129901500 : Rückgabe mit Mangel, sur le corps actuel.
//   ① coches et pouce seuls (✓ ✔ ✔️ ☑ ✅ 👍 👍🏽), espaces Unicode et BOM seuls, « — », « ... » : aucun fait ;
//   ② ce qui reste un Mangel : « Mängel festgestellt », « ✓ Kratzer », un texte non latin, un autre emoji (💥) ;
//   ③ témoin : le corps de 901400 comptait ① comme des Mangel ; ④ inverse = 901400 à l'octet ; hors des deux listes de
//      translate, le corps est celui de 901400 ; droits ; rejouable.
//  Monde de la matrice RLS (toutes les migrations). Jour de Berlin fixé au 01.12.2026. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const RACINE = process.cwd();
const MIG = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901500_netz_g11_mangel.sql"), "utf8");
const INV = fs.readFileSync(path.join(RACINE, "supabase/rollback/20261129901500_netz_g11_mangel_inverse.sql"), "utf8");
const ALT = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901400_netz_g10_mangel.sql"), "utf8");
const TYP = "fuhrpark:rueckgabe_mangel";

const LEER = ["✓", "✔", "✔️", "☑", "✅", "👍", "👍🏽", " ✓ ", "✓✓", "　", " ", "﻿", "﻿　 ", "—", "...", "👍 ok"];
const MANGEL = ["Mängel festgestellt", "✓ Kratzer", "царапина", "💥", "👎"];
const NEU_LEER = LEER.slice(0, 13);   // ce que 901400 comptait comme Mangel (« — », « ... », « 👍 ok » étaient déjà vides)

let n = 0;
const fahrzeuge = []; const protokolle = [];
const neu = (maengel) => {
  const id = `p${++n}`; fahrzeuge.push({ id: `fz${n}`, status: "verfuegbar" });
  protokolle.push({ id, fahrzeugId: `fz${n}`, art: "rueckgabe", ts: "2026-11-25T09:00:00.000Z", maengel });
  return id;
};
const leerIds = LEER.map(neu);
const mangelIds = MANGEL.map(neu);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const mangel = async () => (await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r.filter((f) => f.typ === TYP).map((f) => f.objekt);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`,
  [JSON.stringify({ "tagesbericht:netz": "an", "tagesbericht:netz_rueckgabe_mangel": "an" })]);
  await q("insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ fahrzeuge, ereignisse: [], versicherungen: [], protokolle })]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ G11 · 20261129901500 — coches, pouce, espaces Unicode", () => {
  it("① seuls, ils ne font aucun fait", async () => {
    const m = new Set(await mangel());
    LEER.forEach((t, i) => expect(m.has(leerIds[i]), JSON.stringify(t)).toBe(false));
  });

  it("② ce qui reste un Mangel", async () => {
    const m = new Set(await mangel());
    MANGEL.forEach((t, i) => expect(m.has(mangelIds[i]), JSON.stringify(t)).toBe(true));
    expect((await mangel()).sort()).toEqual([...mangelIds].sort());
  });

  it("③ témoin : 901400 les comptait comme des Mangel", async () => {
    await db.exec(INV);
    const alt = new Set(await mangel());
    await db.exec(MIG);
    NEU_LEER.forEach((t) => expect(alt.has(leerIds[LEER.indexOf(t)]), JSON.stringify(t)).toBe(true));
    MANGEL.forEach((t, i) => expect(alt.has(mangelIds[i]), JSON.stringify(t)).toBe(true));
  });

  it("④ inverse à l'octet ; seules les deux listes de translate changent ; droits ; rejouable", async () => {
    const corps = (s) => s.slice(s.indexOf("create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()")).trimEnd();
    expect(corps(INV)).toBe(corps(ALT));
    // les deux listes ne sont faites que de signes non ASCII et d'espaces : sans eux, les corps sont identiques
    const ohneListen = (s) => corps(s).replace(/--.*$/gm, "").replace(/[^ -~\s]/g, "").replace(/\s+/g, " ");
    expect(ohneListen(MIG)).toBe(ohneListen(ALT));
    expect((corps(MIG).match(/translate\(/g) || []).length).toBe(2);
    const ex = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') x", [r]).then((x) => x[0].x);
    expect([await ex("service_role"), await ex("authenticated"), await ex("anon")]).toEqual([true, false, false]);
    expect((await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_fuhrpark'"))[0])
      .toEqual({ d: true, c: ["search_path=\"\""] });
    await db.exec(MIG); await db.exec(MIG);
    expect((await mangel()).sort()).toEqual([...mangelIds].sort());
  });
});
