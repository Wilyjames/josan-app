// ============================================================
//  FIX-CHIFFRES 16.12.2026 — 20261216100200 (hotfix:frist_eine_1216) : une Frist d'étape, une source (zwilling_frist),
//  le modèle d'Ablauf en copie. Monde INVENTÉ (un Ablauf « banc_frist » de 2 étapes).
//  ① fichier additif ; ② clé AUS : chaque écran garde sa table (comme hier) ; ③ Regler → modèle (version + 1, trace, les autres
//  clés de l'étape gardées, pas de boucle) ; ④ Cockpit → zwilling_frist (trace) ; 0 Werktage → la ligne firma désactivée ;
//  ⑤ zwilling_frist_wert rend la même valeur que le modèle ; ⑥ l'inverse désactive les deux triggers.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "supabase/migrations/20261216100200_frist_eine_quelle.sql";
const INV = "supabase/rollback/20261216100200_frist_eine_quelle_inverse.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const modell = async () => (await q("select version, schritte from public.tagesbericht_ablaeufe where id = 'banc_frist'"))[0];
const frist = async () => (await q("select wert::float8 w, aktiv from public.zwilling_frist where art = 'schritt' and element = 'banc_frist#1' and portee = 'firma'"))[0] || null;
const cockpit = (alt, neu) => q(`insert into public.netz_reglage_versionen (version, art, feld, ablauf_id, nr, alt, neu, ablauf_version_vorher, ablauf_version_nachher, quelle, ergebnis, grund)
  values ((select coalesce(max(version), 0) + 1 from public.netz_reglage_versionen), 'anwenden', 'frist', 'banc_frist', 1, $1::jsonb, $2::jsonb, 1, 2, 'hand', '{"art":"frist","stichtag":"2026-12-16","von":"2026-12-16"}', 'Banc Cockpit')`, [JSON.stringify(alt), JSON.stringify(neu)]);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('banc_frist', 'Banc Frist (erfunden)', 1,
    '[{"nr":1,"funktion_id":"f1","titel":"Prüfen","frist_werktage":2,"aufgabe_id":"00000000-0000-4000-8000-000000000001"},{"nr":2,"funktion_id":"f2","titel":"Freigeben","frist_werktage":1}]')`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261216100200", () => {
  it("① additif : ni DELETE, ni DROP, ni TRUNCATE", () => {
    for (const f of [MIG, INV]) expect(/\b(delete\s+from|drop\s|truncate)\b/i.test(lies(f).replace(/^--.*$/gm, ""))).toBe(false);
  });
  it("② clé AUS : le Regler écrit sa table, le modèle ne bouge pas ; le Cockpit écrit, zwilling_frist ne bouge pas", async () => {
    await q("insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit) values ('schritt', 'banc_frist#1', 'firma', '', 4, 'werktage')");
    expect((await modell()).version).toBe(1);
    await cockpit({ nr: 1, frist_werktage: 2 }, { nr: 1, frist_werktage: 6 });
    expect((await frist()).w).toBe(4);
  });
  it("③ clé AN : Regler → modèle (version + 1, trace, autres clés gardées), sans boucle", async () => {
    await schalter({ "hotfix:frist_eine_1216": "an" });
    const n0 = (await q("select count(*)::int n from public.netz_reglage_versionen"))[0].n;
    await q("update public.zwilling_frist set wert = 3 where element = 'banc_frist#1'");
    const m = await modell();
    expect(m.version).toBe(2);
    expect(m.schritte[0]).toEqual({ nr: 1, funktion_id: "f1", titel: "Prüfen", frist_werktage: 3, aufgabe_id: "00000000-0000-4000-8000-000000000001" });
    expect(m.schritte[1].frist_werktage).toBe(1);
    expect((await q("select count(*)::int n from public.netz_reglage_versionen"))[0].n).toBe(n0 + 1);
    expect((await frist()).w).toBe(3);   // pas de boucle : la copie n'a pas réécrit zwilling_frist
  });
  it("④ clé AN : Cockpit → zwilling_frist (trace) ; 0 Werktage → ligne firma désactivée", async () => {
    await cockpit({ nr: 1, frist_werktage: 3 }, { nr: 1, frist_werktage: 5 });
    expect(await frist()).toEqual({ w: 5, aktiv: true });
    expect((await q("select count(*)::int n from public.zwilling_regler_verlauf where grund like 'FIX-CHIFFRES 1216:%'"))[0].n).toBe(1);
    await cockpit({ nr: 1, frist_werktage: 5 }, { nr: 1, frist_werktage: 0 });
    expect((await frist()).aktiv).toBe(false);
  });
  it("⑤ la Frist qui vaut = celle du modèle", async () => {
    await q("update public.zwilling_frist set wert = 7, aktiv = true where element = 'banc_frist#1'");
    const w = (await q("select (public.zwilling_frist_wert('schritt', 'banc_frist#1') ->> 'wert')::numeric::int w"))[0].w;
    expect(w).toBe(7);
    expect((await modell()).schritte[0].frist_werktage).toBe(7);
  });
  it("⑥ l'inverse désactive les deux triggers", async () => {
    await db.exec(lies(INV));
    await q("update public.zwilling_frist set wert = 9 where element = 'banc_frist#1'");
    expect((await modell()).schritte[0].frist_werktage).toBe(7);
  });
});
