// ============================================================
//  FIX-PROFILS LOT 2 (REPRISE C7, 17.12.2026) — 20261217200100_fix_vertretung_vorschlag sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES.
//   ① la proposition SQL est celle du client (VERTRETUNG_VORSCHLAG), paire pour paire ;
//   ② clé AUS : l'application n'écrit rien ;
//   ③ clé AN : remplit les profils vides, ne remplace jamais une Vertretung réglée, trace chaque ligne, rejouable ;
//   ④ les profils à un seul porteur (agrégats) avec la proposition de second relais ;
//   ⑤ droits : authenticated ne peut pas appliquer ; ⑥ inverse : retour au vide, la ligne de la Leitung reste.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { VERTRETUNG_VORSCHLAG } from "../../modules/zwillingRegler/vertretungVorschlag.js";

const J = (x) => JSON.stringify(x);
const INV = fs.readFileSync("supabase/rollback/20261217200100_fix_vertretung_vorschlag_inverse.sql", "utf8");
const MIG = fs.readFileSync("supabase/migrations/20261217200100_fix_vertretung_vorschlag.sql", "utf8");
const CLE = "fix:vertretung_vorschlag_1217";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const tabelle = async () => Object.fromEntries((await q("select profil, vertretung from public.zwilling_vertretung order by profil")).map((r) => [r.profil, r.vertretung]));
const anwenden = async () => (await q("select public.zwilling_vertretung_vorschlag_anwenden() r"))[0].r;

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:vertretung_vorschlag_1217", () => {
  it("① la proposition SQL = VERTRETUNG_VORSCHLAG du client", async () => {
    const sql = Object.fromEntries((await q("select profil, vertretung from public.zwilling_vertretung_vorschlag()")).map((r) => [r.profil, r.vertretung]));
    expect(sql).toEqual({ ...VERTRETUNG_VORSCHLAG });
    const buero = (await q("select unnest(public.zwilling_buero_profile()) p")).map((r) => r.p).sort();
    expect(Object.keys(sql).sort()).toEqual(buero);
  });

  it("② clé AUS : rien n'est écrit", async () => {
    const vorher = await tabelle();
    const r = await anwenden();
    expect(r.angewendet).toBe(false);
    expect(await tabelle()).toEqual(vorher);
  });

  it("③ clé AN : remplit les vides, garde la Vertretung de la Leitung, trace, rejouable", async () => {
    await q("insert into public.zwilling_vertretung (profil, vertretung, geaendert_von) values ('kraftstoff', 'material', $1)", [KONTEN.chefin.sub]);
    await schalter({ [CLE]: "an" });
    const r = await anwenden();
    expect(r.angewendet).toBe(true);
    expect(r.geschrieben).toBe(14);
    const t = await tabelle();
    expect(t.kraftstoff).toBe("material");                  // réglée par la Leitung : jamais remplacée
    for (const [p, v] of Object.entries(VERTRETUNG_VORSCHLAG)) if (p !== "kraftstoff") expect(t[p], p).toBe(v);
    const spur = await q("select count(*)::int n from public.zwilling_katalog_verlauf where von_profil = 'vorschlag_1217'");
    expect(spur[0].n).toBe(14);
    const zweit = await anwenden();
    expect(zweit.geschrieben).toBe(0);
    expect(await tabelle()).toEqual(t);
  });

  it("④ profils à un seul porteur : agrégats et second relais proposé, aucun nom", async () => {
    const r = (await q("select public.zwilling_einzeltraeger_lesen() r"))[0].r;
    expect(Array.isArray(r)).toBe(true);
    for (const z of r) {
      expect(z.konten).toBeLessThanOrEqual(1);
      expect(Object.keys(z).sort()).toEqual(["konten", "profil", "vertretung", "zweiter_relais_konten", "zweiter_relais_vorschlag"]);
      expect(z.zweiter_relais_vorschlag).toBe(VERTRETUNG_VORSCHLAG[z.profil]);
    }
    expect(J(r)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);   // aucun identifiant de compte
  });

  it("⑤ un compte connecté ne peut ni appliquer ni lire les agrégats", async () => {
    for (const f of ["zwilling_vertretung_vorschlag_anwenden", "zwilling_einzeltraeger_lesen"]) {
      await W.exec("begin");
      let code = null;
      try {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
        await W.exec("set local role authenticated");
        await q(`select public.${f}()`);
      } catch (e) { code = e.code; }
      await W.exec("rollback");
      expect(code, f).toBe("42501");
    }
  });

  it("⑥ inverse : les lignes du Vorschlag redeviennent vides, celle de la Leitung reste ; rejouer la migration est sans effet", async () => {
    await W.exec(INV);
    const t = await tabelle();
    expect(t.kraftstoff).toBe("material");
    for (const p of Object.keys(VERTRETUNG_VORSCHLAG)) if (p !== "kraftstoff") expect(t[p] ?? null, p).toBe(null);
    expect((await q("select to_regprocedure('public.zwilling_vertretung_vorschlag_anwenden()') f"))[0].f).toBe(null);
    await W.exec(MIG);
    expect(await tabelle()).toEqual(t);
  });
});
