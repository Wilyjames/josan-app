// ============================================================
//  S-INDEX-04 (M2.s-index, 11.11.2026) — papierkorb : la policy de lecture
//  « papierkorb_darf_lesen(domaene) » rejugeait les droits À CHAQUE LIGNE.
//  L'écran lit « order by entfernt_am desc limit 200 » : un compte SANS le
//  droit ne remplit jamais la limite → toute la table jugée ligne par ligne.
//  Migration 20261111425200 : le même prédicat en ligne, authorize() dans des
//  sous-selects (une fois par requête).
//   ROUGE AVANT : un appel de papierkorb_darf_lesen par ligne lue.
//   VERT APRÈS  : 0 appel de la fonction ; authorize() ≤ 3 par requête.
//   PARITÉ      : mêmes lignes visibles par compte ; et la policy dit toujours
//                 la même chose que la fonction (qui reste pour les RPC).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisOhnePlage, anwenden, als, plan, gonfler, sichtbar, appelsPendant, KONTEN } from "./_welt.js";

const N = 6000;
// la lecture de l'écran (src/modules/papierkorb/repository.js : order entfernt_am desc, limit 200)
const REQ = "select id, domaene, schluessel, entfernt_am from public.papierkorb order by entfernt_am desc limit 200";
let db; const avant = {}, apres = {}; let qualAvant, qualApres;
// Train 32 (M2.chef-serveur) : 20261111419120 (revue papierkorb, M1.r27, PK-13) pose AVANT nous la même policy,
// au même prédicat en InitPlan. 425200 la voit « déjà autre » et ne fait rien. Le témoin AVANT se lit donc
// selon le monde : sans 419120, la fonction par ligne (rouge) ; avec 419120, déjà la forme InitPlan exacte.
const AVEC_419120 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261111419120_papierkorb_lesen_einmal_je_abfrage.sql"));
const QUAL_INITPLAN = "(( SELECT authorize('sonder.vollzugriff'::text) AS authorize) OR ((domaene = 'dokumente'::text) AND ( SELECT authorize('sonder.papierkorb_lesen'::text) AS authorize) AND ( SELECT authorize('schreiben.dateien'::text) AS authorize)))";
const mesure = async () => {
  const o = {};
  for (const [n, k] of Object.entries(KONTEN)) {
    const lire = () => als(db, k, () => db.query(REQ));
    o[n] = { fonction: await appelsPendant(db, "papierkorb_darf_lesen", lire), authorize: await appelsPendant(db, "authorize", lire),
      vues: await sichtbar(db, k, "papierkorb"), page: JSON.stringify((await lire()).rows), plan: await plan(db, k, REQ) };
  }
  return o;
};

beforeAll(async () => {
  // train 32 (A.mig) : 20261111419120 (r27, posée au 32a) réécrit déjà papierkorb_lesen en InitPlan ; le monde
  // « avant » de ce banc est donc le dépôt SANS elle, et la vraie suite (419120 puis 425200) est jugée plus bas.
  db = await basisOhnePlage({ ohne: ["20261111419120"] });
  await gonfler(db, "papierkorb", N, { domaene: "(array['dokumente','ln','plan','antraege','akten'])[1 + (i % 5)]" });
  // un compte qui n'a QUE la lecture du Papierkorb des documents (ni vollzugriff) : la branche « dokumente »
  await db.query(`insert into public.role_permissions (rolle, permission) select 'lohn'::public.rolle, x from unnest(array['sonder.papierkorb_lesen','schreiben.dateien']) x on conflict do nothing`).catch(() => {});
  const qual = async () => (await db.query("select qual from pg_policies where tablename = 'papierkorb' and policyname = 'papierkorb_lesen'")).rows[0].qual;
  Object.assign(avant, await mesure());
  qualAvant = await qual();
  await anwenden(db, "20261111425200");
  qualApres = await qual();
  Object.assign(apres, await mesure());
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("S-INDEX-04 · papierkorb : les droits jugés une fois par requête", () => {
  it("AVANT (témoin rouge) : la fonction est appelée pour chaque ligne lue — toute la table pour qui n'a pas le droit", () => {
    if (AVEC_419120) {
      // 419120 a déjà posé la forme InitPlan, mot pour mot ; 425200 ne la touche pas
      expect(qualAvant).toBe(QUAL_INITPLAN);
      expect(qualApres).toBe(qualAvant);
      for (const n of Object.keys(KONTEN)) expect(avant[n].fonction, n).toBe(0);
      return;
    }
    expect(avant.ma.fonction).toBeGreaterThanOrEqual(N);
    expect(avant.master.fonction).toBeGreaterThanOrEqual(200);
    expect(avant.ma.plan).toMatch(/papierkorb_darf_lesen\(domaene\)/);
  });
  it("APRÈS : plus aucun appel par ligne ; authorize() au plus 3 fois par requête, quel que soit le compte", () => {
    for (const n of Object.keys(KONTEN)) {
      expect(apres[n].fonction, n).toBe(0);
      expect(apres[n].authorize, n).toBeLessThanOrEqual(3);
      expect(apres[n].plan, n).toMatch(/InitPlan/);
      expect(apres[n].plan, n).not.toMatch(/papierkorb_darf_lesen/);
    }
  });
  it("PARITÉ : chaque compte voit les mêmes lignes et la même page ; les trois branches sont jouées (tout / documents seuls / rien)", () => {
    for (const n of Object.keys(KONTEN)) { expect(apres[n].vues, n).toBe(avant[n].vues); expect(apres[n].page, n).toBe(avant[n].page); }
    const vus = (n) => Number(avant[n].vues.split(":")[0]);
    expect(vus("master")).toBe(N);
    expect(vus("ma")).toBe(0);
    expect(vus("lohn")).toBeGreaterThan(0);
    expect(vus("lohn")).toBeLessThan(N);
  });
  it("la policy dit ce que dit la fonction, ligne par ligne (si la fonction change un jour, ce banc rougit)", async () => {
    for (const k of Object.values(KONTEN)) {
      const r = await als(db, k, async () => (await db.query("select count(*) filter (where public.papierkorb_darf_lesen(domaene)) n from public.papierkorb")).rows[0]);
      // sous RLS le compte ne lit que ce que la policy laisse ; la fonction doit dire oui pour toutes, et pour autant de lignes qu'avant
      expect(`${Number(r.n)}`).toBe(apres[Object.keys(KONTEN).find((n) => KONTEN[n] === k)].vues.split(":")[0]);
    }
    const src = (await db.query("select prosrc from pg_proc where proname = 'papierkorb_darf_lesen'")).rows[0].prosrc.replace(/\s+/g, " ").trim();
    expect(src).toBe("select public.authorize('sonder.vollzugriff') or (p_domaene = 'dokumente' and public.authorize('sonder.papierkorb_lesen') and public.authorize('schreiben.dateien'));");
  });
  it("la migration se rejoue sans erreur et ne touche pas une policy déjà autre", async () => {
    const lire = async () => (await db.query("select qual from pg_policies where tablename = 'papierkorb' and policyname = 'papierkorb_lesen'")).rows[0].qual;
    const q = await lire();
    await anwenden(db, "20261111425200");
    expect(await lire()).toBe(q);
  });
});

describe("S-INDEX-04 · dans l'ordre réel du train 32 (19120 posée avant 425200)", () => {
  let db2;
  beforeAll(async () => {
    db2 = await basisOhnePlage();
    await gonfler(db2, "papierkorb", N, { domaene: "(array['dokumente','ln','plan','antraege','akten'])[1 + (i % 5)]" });
    await db2.query(`insert into public.role_permissions (rolle, permission) select 'lohn'::public.rolle, x from unnest(array['sonder.papierkorb_lesen','schreiben.dateien']) x on conflict do nothing`).catch(() => {});
  }, 300000);
  afterAll(async () => { if (db2) await db2.close(); });
  it("425200 n'y change rien, et la lecture n'appelle déjà plus la fonction par ligne", async () => {
    const lire = async () => (await db2.query("select qual from pg_policies where tablename = 'papierkorb' and policyname = 'papierkorb_lesen'")).rows[0].qual;
    const q = await lire();
    await anwenden(db2, "20261111425200");
    expect(await lire()).toBe(q);
    for (const [n, k] of Object.entries(KONTEN)) {
      const f = await appelsPendant(db2, "papierkorb_darf_lesen", () => als(db2, k, () => db2.query(REQ)));
      expect(f, n).toBe(0);
      expect(await sichtbar(db2, k, "papierkorb"), n).toBe(apres[n].vues);
    }
  });
});
