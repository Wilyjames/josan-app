// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-18 (ln-09, ln-09bis) : migration
//  20261111421800, interrupteur read_from["sakra:schreiben_fest"] (AUS).
//  Deux mondes : SANS (avant) et AVEC. 16 rôles. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql";
const ALLE = [...DROLES, "ma"];
let alt, neu;
const ids = {};

async function decor(db) {
  const anna = (await db.query("insert into public.mitarbeiter (name) values ('Anna Arndt') returning id")).rows[0].id;
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [anna, KONTEN.ma.sub]);
  ids.n = (await db.query("insert into public.sakra_kanal_nachrichten (text, von_name, autor_id) values ('an den Kanal', 'Erfunden', $1) returning id", [KONTEN.master.sub])).rows[0].id;
  await db.query("update public.sakra_kanal_nachrichten set id = $1 where id = $2", ["00000000-0000-4000-8000-0000000d0001", ids.n]);
  ids.n = "00000000-0000-4000-8000-0000000d0001";
}
async function geste(db, wer, sql, p) {
  await db.exec("begin");
  try {
    return await als(db, wer, async () => {
      await db.exec("savepoint s");
      try { const r = await db.query(sql, p); return "ok:" + r.affectedRows; } catch (e) { await db.exec("rollback to savepoint s"); return e.code; }
    });
  } finally { await db.exec("rollback"); }
}
const anheften = (db, w) => geste(db, w, "insert into public.sakra_kanal_nachrichten (text, von_name, autor_id, gepinnt) values ('angeheftet', 'x', $1, true)", [KONTEN[w].sub]);
const normal = (db, w) => geste(db, w, "insert into public.sakra_kanal_nachrichten (text, von_name, autor_id) values ('normal', 'x', $1)", [KONTEN[w].sub]);
const gelesen = (db, w) => geste(db, w, "insert into public.sakra_kanal_lesungen (nachricht_id, leser_key, leser_id) values ($1, $2, $3)", [ids.n, w, KONTEN[w].sub]);
async function matrix(db) { const m = {}; for (const w of ALLE) m[w] = [await anheften(db, w), await normal(db, w), await gelesen(db, w)]; return m; }
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"sakra:schreiben_fest": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"sakra:schreiben_fest": "an"}'::jsonb`
  : "update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from'");

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 240000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-18 · canal Sakra : épingler à la création, « lu » sur l'invisible", () => {
  it("AVANT (SANS 421800) : le Mitarbeiter crée un message épinglé ; material pose « lu » sur un message qu'il ne voit pas", async () => {
    const m = await matrix(alt);
    console.log("[S-CHANTIER-18] avant [anheften, normal, gelesen] :", JSON.stringify(m));
    expect(m.ma[0]).toBe("ok:1");
    expect(m.material[2]).toBe("ok:1");
    expect((await als(alt, "material", () => alt.query("select count(*)::int n from public.sakra_kanal_nachrichten"))).rows[0].n).toBe(0);
  });
  it("AUS (défaut) : identique à aujourd'hui, 16 rôles × 3 gestes", async () => {
    expect(await matrix(neu)).toEqual(await matrix(alt));
  });
  it("AN : épingler à la création = ln.bearbeiten seulement ; « lu » = qui voit le message ; créer un message normal inchangé", async () => {
    const aus = await matrix(neu);
    await schalter(neu, true);
    try {
      const an = await matrix(neu);
      console.log("[S-CHANTIER-18] AN :", JSON.stringify(an));
      for (const w of ALLE) expect(an[w][1], w).toBe(aus[w][1]);
      expect(an.ma[0]).toBe("42501");
      expect(an.master[0]).toBe("ok:1"); expect(an.lnb[0]).toBe("ok:1");
      expect(an.material[2]).toBe("42501");
      expect(an.ma[2]).toBe("ok:1");                 // le message au canal est lisible par le Mitarbeiter
      for (const w of ["master", "chefin", "teamleiter", "lnb", "qm"]) expect(an[w][2], w).toBe("ok:1");
    } finally { await schalter(neu, false); }
  });
  it("la migration se rejoue sans erreur", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    await neu.exec("begin");
    try { await neu.exec(SQL); await neu.exec(SQL);
      expect((await neu.query("select count(*)::int n from pg_policies where policyname in ('sakra_kanal_nachrichten_insert', 'sakra_kanal_lesungen_eigene') and with_check like '%sakra_schreiben_fest_an%'")).rows[0].n).toBe(2);
    } finally { await neu.exec("rollback"); }
  });
});
