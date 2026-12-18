// ============================================================
//  V2-RACCORD R4 — 20261218170000 v2_signal_marken : les quatre marques d'un signal V2 (concept 12.3 r. 3), dans la base.
//  Monde INVENTÉ (m2-s-droits/_welt.js : profils et droits comme en production).
//  ① le profil qui porte le signal pose et lit SES marques ; ② jamais celles d'un autre profil ; sans « plan » : rien ;
//  anon : rien ; ③ une marque ne recule jamais, qui/quand posés par la base ; ④ aucune suppression ; ⑤ l'inverse retire tout.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const INV = "supabase/rollback/20261218170000_v2_signal_marken_inverse.sql";
const D = "dossier:schicht:schicht|kw51-2026|0|3";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const J = (x) => JSON.stringify(x);
/** Une requête au nom d'un compte (k) ; rend les lignes, ou le code d'erreur. */
const als = async (k, sql, p = []) => {
  await db.exec("begin");
  try {
    if (k === "anon") {
      await db.exec("set local role anon");
    } else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = await q(sql, p); await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};

beforeAll(async () => { db = await weltAufbauen(); }, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("V2-RACCORD R4 · v2_signal_marken", () => {
  it("① l'Einsatzleitung pose et lit la marque de SON profil", async () => {
    expect(await als("einsatzleiter", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am) values ($1, 'einsatzleiter', now()) returning profil", [D])).toEqual([{ profil: "einsatzleiter" }]);
    const r = await als("einsatzleiter", "select profil, gelesen_am is not null as g, uebernommen_am is null as u, geaendert_von from public.v2_signal_marken where dossier_id = $1", [D]);
    expect(r).toEqual([{ profil: "einsatzleiter", g: true, u: true, geaendert_von: KONTEN.einsatzleiter.sub }]);
  });
  it("② jamais pour un autre profil ; un autre profil ne lit pas ; Mitarbeiter et anon : rien", async () => {
    expect(await als("einsatzleiter", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am) values ($1, 'chefin', now())", [D])).toBe("42501");
    expect(await als("chefin", "select * from public.v2_signal_marken")).toEqual([]);
    expect(await als("ma", "select * from public.v2_signal_marken")).toEqual([]);
    expect(await als("ma", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am) values ($1, 'mitarbeiter', now())", [D])).toBe("42501");
    expect(await als("anon", "select * from public.v2_signal_marken")).toBe("42501");
    expect(await als("inaktiv", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am) values ($1, 'chefin', now())", [D])).toBe("42501");
  });
  it("③ une marque ne recule jamais (upsert « übernommen » garde « gelesen » ; null n'efface rien)", async () => {
    await als("einsatzleiter", `insert into public.v2_signal_marken (dossier_id, profil, uebernommen_am) values ($1, 'einsatzleiter', now())
      on conflict (dossier_id, profil) do update set uebernommen_am = excluded.uebernommen_am, gelesen_am = excluded.gelesen_am`, [D]);
    const r = await als("einsatzleiter", "select gelesen_am is not null as g, uebernommen_am is not null as u, ausgefuehrt_am is null as a from public.v2_signal_marken where dossier_id = $1", [D]);
    expect(r).toEqual([{ g: true, u: true, a: true }]);
    await als("einsatzleiter", "update public.v2_signal_marken set gelesen_am = null, uebernommen_am = null, version = 0 where dossier_id = $1", [D]);
    expect(await als("einsatzleiter", "select gelesen_am is not null as g, uebernommen_am is not null as u from public.v2_signal_marken where dossier_id = $1", [D])).toEqual([{ g: true, u: true }]);
  });
  it("④ aucune suppression", async () => {
    expect(await als("einsatzleiter", "delete from public.v2_signal_marken where dossier_id = $1 returning 1", [D])).toBe("42501");
    expect((await q("select count(*)::int as n from public.v2_signal_marken"))[0].n).toBe(1);
  });
  it("⑤ l'inverse retire la table et ses fonctions", async () => {
    await db.exec(lies(INV));
    expect((await q("select to_regclass('public.v2_signal_marken') as t"))[0].t).toBeNull();
    expect((await q("select count(*)::int as n from pg_proc where proname in ('v2_signal_profil_meins', 'v2_signal_marken_vorwaerts')"))[0].n).toBe(0);
  });
});
