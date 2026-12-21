// ============================================================
//  AUDIT §19 G6 (18.12.2026) — 20261218540000_v2_dossier_wohnort.sql dans le monde PGlite (toutes les migrations) :
//   ① clé v2audit:g6_wohnort_1218 AUS : un dossier avec un lieu de vie est stocké comme hier (corps de 20261218490000)
//   ② AN : wohnort / anschrift / heimatort, à toute profondeur → 22023 ; le lieu d'une Baustelle (« ort », « adresse ») reste permis ;
//      la paie reste refusée
//   ③ inverse : le corps de 20261218490000 (immutable), le lieu de vie redevient permis même clé AN
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const INV = "supabase/rollback/20261218540000_v2_dossier_wohnort_inverse.sql";
const J = (x) => JSON.stringify(x);
let db; let n = 0;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, w]);
const speichern = async (diagnose) => {
  n += 1;
  const id = `ent-${String(n).padStart(16, "0")}`;
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q("select public.zwilling_entscheidung_speichern($1, 'B', $2::jsonb, '{}'::jsonb, '[{\"id\": \"var-a\"}]'::jsonb) r", [id, J(diagnose)]))[0].r;
    await db.exec("commit"); return r.phase;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
beforeAll(async () => {
  db = await weltAufbauen();
  await schalter("zwilling:regler_1213", "an"); await schalter("concept:v2_dossier_1218", "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT 19 · G6 · 20261218540000", () => {
  it("① AUS : le lieu de vie passe comme hier ; la paie reste refusée", async () => {
    expect(await speichern({ person: { wohnort: "x" } })).toBe("gespeichert");
    expect(await speichern({ lohn: 1 })).toBe("22023");
  });
  it("② AN : lieu de vie refusé à toute profondeur ; lieu de la Baustelle permis", async () => {
    await schalter("v2audit:g6_wohnort_1218", "an");
    expect(await speichern({ person: { wohnort: "x" } })).toBe("22023");
    expect(await speichern({ a: [{ Anschrift: "x" }] })).toBe("22023");
    expect(await speichern({ heimatort: "x" })).toBe("22023");
    expect(await speichern({ baustelle: { ort: "B", adresse: "Weg 1" } })).toBe("gespeichert");
    expect(await speichern({ Stundensatz: 1 })).toBe("22023");
    await schalter("v2audit:g6_wohnort_1218", "aus");
    expect(await speichern({ wohnort: "x" })).toBe("gespeichert");
  });
  it("③ inverse : le corps de 20261218490000 (immutable) ; le lieu de vie redevient permis même clé AN", async () => {
    await schalter("v2audit:g6_wohnort_1218", "an");
    await db.exec(fs.readFileSync(path.join(process.cwd(), INV), "utf8"));
    expect((await q("select provolatile v from pg_proc where proname = 'v2_dossier_verbotene_schluessel'"))[0].v).toBe("i");
    expect(await speichern({ wohnort: "x" })).toBe("gespeichert");
    expect(await speichern({ lohn: 1 })).toBe("22023");
  });
});
