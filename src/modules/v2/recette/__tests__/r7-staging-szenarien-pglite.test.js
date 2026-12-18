// ============================================================
//  V2-RECETTE · R7 (LISTE-RESTE-V2-1218 §3.G) — les scénarios de la recette staging (scripts/v2-recette-staging/
//  szenarien.mjs) joués d'abord en PGlite : base entière (toutes les migrations), deux comptes (einsatzleiter = « A »,
//  chefin = « B »), la porte serveur réelle plan_woche_lesen / plan_woche_schreiben, semaine de TEST 2031.
//  Prouve les cas R16 (concurrence), R18 (même demande renvoyée), R20 (reprise ailleurs) et « deux sessions sur la même
//  semaine » côté serveur, avant staging ; contre-épreuves : un serveur qui écrase (sans empreinte) est vu.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";
import { readFileSync } from "node:fs";
import { adresseRefus, sitzungUeberRest, zeile } from "../../../../../scripts/v2-recette-staging/lauf.mjs";
import { SZENARIEN, alleSpielen, vorbereiten, veraltet, gleichzeitig, wiederholt, TEST_TAG } from "../../../../../scripts/v2-recette-staging/szenarien.mjs";

const J = JSON.stringify;
let db;
const sitzung = (konto) => async (name, args) => {
  const sql = name === "plan_woche_lesen" ? "select public.plan_woche_lesen($1) r" : "select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r";
  const p = name === "plan_woche_lesen" ? [args.p_tag] : [args.p_tag, J(args.p_woche), args.p_gelesen == null ? null : J(args.p_gelesen)];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await db.query(sql, p)).rows[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
};
const S = () => ({ a: sitzung("einsatzleiter"), b: sitzung("chefin") });

beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("R7 · recette réelle, scénarios joués en PGlite (porte serveur réelle)", () => {
  it("la semaine de test se prépare (créée puis remise) ; elle est en 2031", async () => {
    const l = await vorbereiten(S().a);
    expect(l.woche.tag).toBe(TEST_TAG);
    expect(l.woche.blocks.map((b) => b.t[0])).toEqual(["R7 Kasten A", "R7 Kasten B"]);
    expect(l.version).toBeGreaterThan(0);
  }, 120000);

  it("R16 · R18 · R20 · deux sessions : les cinq scénarios passent, chacun avec ses pas", async () => {
    const r = await alleSpielen(S());
    expect(r.map((x) => [x.id, x.ok, x.befund])).toEqual([
      ["veraltet", true, expect.stringMatching(/^Ein Effekt/)],
      ["getrennt", true, expect.stringMatching(/^Beide Änderungen/)],
      ["gleichzeitig", true, expect.stringMatching(/^Genau ein Gewinner/)],
      ["wiederholt", true, expect.stringMatching(/^Kein zweiter Effekt/)],
      ["anderswo", true, expect.stringMatching(/^Gleicher Stand/)],
    ]);
    expect(r.every((x) => x.schritte.length >= 2)).toBe(true);
    expect(SZENARIEN).toHaveLength(5);
  }, 300000);

  it("R16 · contre-épreuve : une session qui écrit SANS sa lecture (p_gelesen = celle de l'autre) passerait — le scénario la verrait", async () => {
    // une « fausse » session B qui relit juste avant d'écrire (pas de lecture périmée) : le scénario attend un refus et doit échouer
    const s = S();
    const frisch = async (name, args) => (name === "plan_woche_schreiben" ? s.b(name, { ...args, p_gelesen: (await s.b("plan_woche_lesen", { p_tag: args.p_tag })).gelesen }) : s.b(name, args));
    const r = await veraltet({ a: s.a, b: frisch });
    expect(r.ok).toBe(false);
    expect(r.befund).toBe("ABWEICHUNG");
  }, 120000);

  it("R18 · contre-épreuve : un serveur qui accepterait la répétition comme nouvelle écriture serait vu", async () => {
    const s = S();
    let n = 0;
    // la répétition reçoit une lecture fraîche : elle « passe » comme une 2e écriture (version +1) si le titre diffère
    const zweimal = async (name, args) => {
      if (name !== "plan_woche_schreiben") return s.a(name, args);
      if (args.p_woche.blocks[1].t[0] === "R7 einmal") n += 1;
      if (n === 2) { const l = await s.a("plan_woche_lesen", { p_tag: args.p_tag }); const w = JSON.parse(J(args.p_woche)); w.blocks[1].t[0] = "R7 zweimal"; return s.a(name, { ...args, p_woche: w, p_gelesen: l.gelesen }); }
      return s.a(name, args);
    };
    const r = await wiederholt({ a: zweimal });
    expect(n).toBe(2);
    expect(r.ok).toBe(false);
    expect(r.schritte[1][1]).toMatchObject({ ok: true });   // la répétition falsifiée a bien écrit : vue
  }, 120000);

  it("gleichzeitig : sur une seule connexion, l'ordre est sérialisé — le gagnant est le premier arrivé, jamais les deux", async () => {
    const r = await gleichzeitig(S());
    const [a, b] = [r.schritte[0][1].a, r.schritte[0][1].b];
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    expect([a, b].find((x) => !x.ok).code).toBe("kasten_geaendert");
  }, 120000);
});

describe("R7 · l'exécutant staging (lauf.mjs) et la lecture « navigateurs fermés »", () => {
  it("refuse la prod, une adresse mal formée ; accepte un staging", () => {
    expect(adresseRefus("https://uvtruhrykxkvjutbzkup.supabase.co")).toMatch(/Prod-URL/);
    expect(adresseRefus("https://abcdefghijklmnopqrst.supabase.co", { prodRef: "abcdefghijklmnopqrst" })).toMatch(/Prod-URL/);
    expect(adresseRefus("http://abcdefghijklmnopqrst.supabase.co")).toMatch(/Form/);
    expect(adresseRefus("")).toMatch(/fehlt/);
    expect(adresseRefus("https://abcdefghijklmnopqrst.supabase.co/")).toBe(null);
  });
  it("une session = un jeton, seulement plan_woche_lesen/schreiben ; une erreur HTTP lève (jamais un succès supposé)", async () => {
    const vu = [];
    const holen = async (url, o) => { vu.push({ url, h: o.headers, body: JSON.parse(o.body) }); return { ok: true, status: 200, text: async () => J({ woche: null }) }; };
    const s = sitzungUeberRest("https://abcdefghijklmnopqrst.supabase.co", "anon-x", "jwt-a", holen);
    expect(await s("plan_woche_lesen", { p_tag: TEST_TAG })).toEqual({ woche: null });
    expect(vu[0]).toEqual({ url: "https://abcdefghijklmnopqrst.supabase.co/rest/v1/rpc/plan_woche_lesen", h: { "Content-Type": "application/json", apikey: "anon-x", Authorization: "Bearer jwt-a" }, body: { p_tag: TEST_TAG } });
    await expect(s("lohn_irgendwas", {})).rejects.toThrow(/nicht erlaubt/);
    const kaputt = sitzungUeberRest("https://abcdefghijklmnopqrst.supabase.co", "a", "j", async () => ({ ok: false, status: 401, text: async () => '{"code":"PGRST301"}' }));
    await expect(kaputt("plan_woche_lesen", { p_tag: TEST_TAG })).rejects.toThrow(/HTTP 401 PGRST301/);
  });
  it("la sortie est masquée : identifiant, verdict, constat — aucun jeton ni adresse", () => {
    const t = zeile({ id: "veraltet", cas: "R16", ok: false, befund: "ABWEICHUNG", schritte: [] });
    expect(t).toMatch(/^ABWEICHUNG\s+veraltet\s+R16 — ABWEICHUNG$/);
    expect(t).not.toMatch(/jwt|supabase|Bearer/);
  });
  it("R35 · navigateurs-fermes.sql se lit sans erreur sur la base entière (lecture seule), et n'écrit rien", async () => {
    const sql = readFileSync(new URL("../../../../../scripts/v2-recette-staging/navigateurs-fermes.sql", import.meta.url), "utf8")
      .replace(/:fenster_debut/g, "'2031-01-01 00:00:00+00'");
    expect(sql).not.toMatch(/\b(insert|update|delete|truncate|alter|drop|create|grant)\b/i);
    // le décor PGlite de pg_cron est un bouchon (runid, end_time) : on lui donne, DANS cette transaction annulée, les colonnes
    // du vrai pg_cron (jobid, status, start_time) et trois exécutions inventées : 2 réussies + 1 échouée dans la fenêtre, 1 avant
    await db.exec("begin");
    try {
      await db.exec(`alter table cron.job_run_details add column if not exists jobid bigint, add column if not exists status text, add column if not exists start_time timestamptz;
        create table if not exists auth.sessions (id uuid primary key default gen_random_uuid(), updated_at timestamptz);`);
      // dans le monde PGlite la migration ne planifie pas (pas de pg_cron réel) : la ligne de planification est posée ici si elle manque
      await db.query("insert into cron.job (jobname, schedule, command) values ('komm-autopilot-1214', '11,41 * * * *', 'select 1') on conflict (jobname) do nothing");
      const job = (await db.query("select jobid from cron.job where jobname = 'komm-autopilot-1214'")).rows[0].jobid;
      await db.query(`insert into cron.job_run_details (jobid, status, start_time, end_time) values
        ($1, 'succeeded', '2031-01-01 00:11+00', '2031-01-01 00:11:02+00'), ($1, 'succeeded', '2031-01-01 00:41+00', '2031-01-01 00:41:02+00'),
        ($1, 'failed', '2031-01-01 01:11+00', '2031-01-01 01:11:01+00'), ($1, 'succeeded', '2030-12-31 23:41+00', '2030-12-31 23:41:02+00')`, [job]);
      const teile = sql.split(/;\s*\n/).map((x) => x.replace(/^\s*--.*$/gm, "").trim()).filter(Boolean);
      expect(teile).toHaveLength(4);
      const r = [];
      for (const teil of teile) r.push((await db.query(teil)).rows);
      expect(r[0].map((x) => x.jobname)).toContain("komm-autopilot-1214");
      expect(r[1].find((x) => x.jobname === "komm-autopilot-1214")).toMatchObject({ laeufe: 3, erfolgreich: 2, fehlgeschlagen: 1 });   // échec = indisponibilité signalée ; la ligne d'avant T0 n'est pas comptée
      expect(r[3][0]).toMatchObject({ sitzungen_aktualisiert: 0 });
    } finally { await db.exec("rollback"); }
  }, 120000);
});

