// P3 (23.12.2026) — le monde entier (toutes les migrations) : l'ordre des projets passe par les vraies portes, du départ au retour. Comptes de banc.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
const N = "projekte.ablauf.nachtragKreislauf"; let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || $1::jsonb", [JSON.stringify(o)]);
const als = async (s, p) => { await db.exec("begin"); try {
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
  const r = (await q(s, p))[0].r; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return e.code; } };
const anlegen = (stufe, k) => als(`select public.zwilling_auftrag_anlegen('g', '${N}', 'projekte.mehrleistungAlsNachtrag', '{"mehrleistungId":"m1"}'::jsonb, $1, $2) r`, [stufe, k]);
beforeAll(async () => { db = await weltAufbauen(); }, 1_800_000);
afterAll(async () => { if (db) await db.close(); });
describe("P3 · monde entier", () => {
  it("domaine AUS : 55000 ; AN : niveau 4 accordé, un seul poste, exécuté, défait", async () => {
    await schalter({ "zwilling:regler_1213": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "vernetzung:auto_max_1217": "an", "planspiel:eingestellt_real_1221": "an" });
    expect(await anlegen(4, "p3-1")).toBe("55000");
    await schalter({ "vernetzung:wirkung_projekte_1217": "an" });
    await db.exec((await import("node:fs")).readFileSync("supabase/migrations/20261223421000_projekte_auto_stufen.sql", "utf8"));   // clé AUTO-MAX AN seulement maintenant : la migration rejouée écrit
    expect((await q("select public.vernetzung_stufe($1, null, null, 'projekte', null, 0) r", [N]))[0].r).toMatchObject({ wirksam: 4 });
    const a = await anlegen(4, "p3-1"); expect(a).toMatchObject({ status: "einspruch_frist", stufe: 4 }); expect(await anlegen(4, "p3-1")).toMatchObject({ id: a.id, neu: false });
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where id = $1", [a.id]); await q("select public.vernetzung_tick()");
    const res = () => als("select public.zwilling_auftrag_reservieren($1) r", [a.id]);
    expect(await res()).toMatchObject({ status: "faellig" }); expect(await res()).toBe("22023");
    expect(await als("select public.zwilling_auftrag_erledigt($1, true, '{}'::jsonb) r", [a.id])).toMatchObject({ status: "ausgefuehrt" });
    expect(await als("select public.zwilling_auftrag_rueckgaengig($1) r", [a.id])).toMatchObject({ status: "rueckgaengig" });
  });
});
