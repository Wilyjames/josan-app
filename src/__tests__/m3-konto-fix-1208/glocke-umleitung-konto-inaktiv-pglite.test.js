// ============================================================
//  M3 konto-fix 1208 · C5 — une cloche « ma:<id> » vers un homme dont le compte
//  est DÉSACTIVÉ part à la Verwaltung avec « ohne App-Konto » : faux, il a un
//  compte. Migration 20261208026100 (clé verwaltung:konto_fix_1208).
//  Banc PGlite (toutes les migrations rejouées, vrais RPC, RLS).
//   ① l'inverse rend le corps n°1064 à l'octet (md5), droits/signature inchangés ;
//   ② TÉMOIN clé AUS : « ohne App-Konto » (le texte d'hier) ;
//   ③ clé « an » : « App-Konto deaktiviert », daten.konto_inaktiv ;
//   ④ clé « an », personne sans compte du tout : « ohne App-Konto », comme hier.
//  Données inventées (Berta Probe, Mona Lager).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { werkbank, START, BERTA_U, MONA_U } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__kfC5 || (globalThis.__kfC5 = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__kfC5 || (globalThis.__kfC5 = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);

const MIG = "supabase/migrations/20261208026100_glocke_umleitung_konto_inaktiv.sql";
const INV = "supabase/rollback/20261208026100_glocke_umleitung_konto_inaktiv_inverse.sql";
const MD5_1064 = "c53f12819869f52a0026266c3c9c0782";   // 20261123190000, le corps en prod
const SCHALTER = "verwaltung:konto_fix_1208";
const VERW_U = "00000000-0000-4000-8000-00000c0f1c05";

const spielen = async (datei) => { await W.admin("select 1"); await G.db.exec(fs.readFileSync(datei, "utf8")); };
const koerper = async () => (await W.admin("select md5(prosrc) m, proacl::text acl, pg_get_function_identity_arguments(oid) sig, prosecdef, proconfig::text cfg from pg_proc where oid = to_regprocedure('public.glocke_senden(jsonb)')"))[0];
let n = 0;
const senden = async (an) => {
  const id = `gx:kf_c5:${an}:n=${++n}`;
  const r = await W.rpc(MONA_U, "glocke_senden", { p_liste: [{ an, typ: "material_erinnerung", id, titel: "Rückgabe offen", text: "Bohrhammer zurückgeben", prioritaet: "info", ziel: { view: "material" } }] });
  expect(r.error).toBeNull();
  const z = await W.admin("select empfaenger_id, text, daten from public.notifications where quelle_id = $1", [id]);
  return { d: r.data, z };
};

beforeAll(async () => {
  await W.aufbauen(START());
  await W.admin("insert into auth.users (id, email) values ($1, 'verw@audit.test')", [VERW_U]);
  await W.admin("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'verw@audit.test', 'disposition', 'verwaltung', true)", [VERW_U]);
  await W.admin("update public.profiles set aktiv = false where id = $1", [BERTA_U]);   // Austritt → s2
}, 600000);
afterAll(async () => { await W.abbauen(); });

describe("C5 · la déviation W2 nomme un compte désactivé (clé verwaltung:konto_fix_1208)", () => {
  it("① le rejeu porte le corps neuf ; l'inverse rend le corps n°1064 à l'octet, droits/signature/options inchangés", async () => {
    const nach = await koerper();
    expect(nach.m).not.toBe(MD5_1064);
    await spielen(INV);
    const vor = await koerper();
    expect(vor.m).toBe(MD5_1064);
    expect({ ...vor, m: 0 }).toEqual({ ...nach, m: 0 });
    await spielen(MIG);
    expect((await koerper()).m).toBe(nach.m);
  }, 300000);

  it("② TÉMOIN clé AUS : le compte désactivé passe pour « ohne App-Konto » (le texte d'hier)", async () => {
    await W.schalter(SCHALTER, null);
    const { z } = await senden("ma:ma-berta");
    expect(z).toHaveLength(1);
    expect(z[0].empfaenger_id).toBe(VERW_U);
    expect(z[0].text).toContain("· ohne App-Konto — ");
    expect(z[0].daten.konto_inaktiv).toBeUndefined();
  }, 300000);

  it("③ clé « an » : « App-Konto deaktiviert », daten.konto_inaktiv, toujours à la Verwaltung", async () => {
    await W.schalter(SCHALTER, "an");
    const { z } = await senden("ma:ma-berta");
    expect(z).toHaveLength(1);
    expect(z[0].empfaenger_id).toBe(VERW_U);
    expect(z[0].text).toContain("· App-Konto deaktiviert — Bohrhammer zurückgeben");
    expect(z[0].text).not.toContain("ohne App-Konto");
    expect(z[0].daten).toMatchObject({ umgeleitet_von: "ma:ma-berta", ohne_konto: true, konto_inaktiv: true });
  }, 300000);

  it("④ clé « an », aucun compte du tout : « ohne App-Konto », comme hier", async () => {
    await W.schalter(SCHALTER, "an");
    const { z } = await senden("ma:ma-niemand");
    expect(z).toHaveLength(1);
    expect(z[0].text).toContain("· ohne App-Konto — ");
    expect(z[0].daten.konto_inaktiv).toBeUndefined();
  }, 300000);

  it("clé « an », compte ACTIF : la cloche va à l'homme, pas de déviation", async () => {
    await W.schalter(SCHALTER, "an");
    await W.admin("update public.profiles set aktiv = true where id = $1", [BERTA_U]);
    try {
      const { z } = await senden("ma:ma-berta");
      expect(z.map((r) => r.empfaenger_id)).toEqual([BERTA_U]);
    } finally { await W.admin("update public.profiles set aktiv = false where id = $1", [BERTA_U]); }
  }, 300000);
});
