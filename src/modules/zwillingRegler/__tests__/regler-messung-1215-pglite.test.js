// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 (clé hotfix:regler_messung_1215) — le serveur, INCHANGÉ, face à ce que le front envoie.
//  Le Regler envoyait p_profil « regler » : refusé pour tous (42501), même la chefin. Le front envoie désormais, pour la
//  messung seulement, le drole de la chefin ou du master. Ce banc prouve sur l'arbre ENTIER (PGlite) :
//   ① « regler » est refusé pour tous les comptes (la cause du 403) ;
//   ② chefin et master lisent leur messung (comme le Leitstand) ;
//   ③ aucun autre rôle n'en profite : les 13 autres profils du bureau, le Mitarbeiter, un compte désactivé, un compte sans
//      profil et l'anonyme restent refusés pour « chefin » et « master » — la garde serveur n'a pas bougé ;
//   ④ aucune migration, aucune fonction touchée par ce lot.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, SPALTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    if (k !== "anon") await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const lesen = (k, profil) => als(k, "select public.zwilling_messung_lesen($1) r", [profil]);

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "zwilling:messung_alles_1213": "an" })]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("le serveur face au Regler", () => {
  it("① « regler » n'est le profil de personne : refusé pour tous (42501)", async () => {
    for (const k of SPALTEN) expect(await lesen(k, "regler"), k).toBe("42501");
  });
  it("② chefin et master lisent leur messung", async () => {
    for (const k of ["chefin", "master"]) {
      const r = await lesen(k, k);
      expect(typeof r, k).toBe("object");
      expect(r.profil, k).toBe(k);
    }
  });
  it("③ aucun autre compte ne lit la messung de la chefin ou du master", async () => {
    for (const k of SPALTEN.filter((x) => x !== "chefin" && x !== "master")) {
      expect(await lesen(k, "chefin"), `${k} → chefin`).toBe("42501");
      expect(await lesen(k, "master"), `${k} → master`).toBe("42501");
    }
  });
  it("④ ce lot ne touche aucune migration ni fonction serveur", () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
    expect(lies("src/modules/zwillingRegler/leitstand/reglerMessung.js")).not.toMatch(/create\s+or\s+replace|supabase\.rpc/i);
    expect(fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /regler_messung/.test(f))).toEqual([]);
  });
});
