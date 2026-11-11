// ============================================================
//  S-INDEX-26 (M2.s-index, 11.11.2026) — lire une semaine du plan parcourait
//  TOUTE la table schicht_zeilen, une fois par Kasten : plan_woche_lesen
//  (et donc la réponse de chaque plan_woche_schreiben), plan_wochen_lesen
//  (lecture groupée du démarrage), papierkorb_plan_block_ablegen (Kasten
//  retiré). Migration 20261111425300 : même requête, jointure en lateral,
//  servie par l'index schicht_zeilen (schicht_id, zeilen_index).
//   ROUGE AVANT : plan_wochen_lesen (démarrage) : 1 parcours complet de schicht_zeilen
//                 par Kasten ; les deux autres selon les estimations (pas affirmé).
//   VERT APRÈS  : 0 Seq Scan de schicht_zeilen ; quelques lignes lues.
//   PARITÉ      : réponses identiques octet pour octet (3 semaines, une par
//                 une et groupées, maître et Mitarbeiter) ; ligne de
//                 Papierkorb identique quand un Kasten est retiré.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { packWeek } from "../../lib/woche.js";
import { demoData } from "../../lib/demoData.js";
import { basisOhnePlage, anwenden, als, gonfler, KONTEN } from "./_welt.js";

const stamp = (week, am) => { const w = JSON.parse(JSON.stringify(week)); for (const b of (w.blocks || [])) for (const d of (b.days || [])) if (d) d.stand = { am, von: "Banc" }; return w; };
let db, tags, N, ORIGINE; const avant = {}, apres = {};

// compteurs de la transaction (pg_stat_xact_*), différence début / fin du geste : exacts, sans attendre le vidage des statistiques.
// Le geste mesuré tourne dans une transaction ANNULÉE (lectures, et le retrait de Kasten, qui ne doit rien laisser).
const gemessen = async (fn) => {
  const z = async () => { const x = (await db.query("select coalesce(seq_scan,0) s, coalesce(seq_tup_read,0) t from pg_stat_xact_user_tables where relname = 'schicht_zeilen'")).rows[0]; return [Number(x.s), Number(x.t)]; };
  await db.exec("begin");
  try {
    const a = await z(); const r = await fn(); const b = await z();
    return { r, scans: b[0] - a[0], lignes: b[1] - a[1] };
  } finally { await db.exec("rollback"); }
};
const lesen = (k, tag) => als(db, k, async () => JSON.stringify((await db.query("select public.plan_woche_lesen($1) r", [tag])).rows[0].r));
const lesenViele = (k) => als(db, k, async () => JSON.stringify((await db.query("select public.plan_wochen_lesen($1) r", [tags])).rows[0].r));
/** Retire le dernier Kasten de la 1re semaine (transaction annulée par gemessen) : la ligne de Papierkorb déposée, et ce que l'écriture a lu. */
const kastenWeg = () => gemessen(() => als(db, KONTEN.master, async () => {
      const l = (await db.query("select public.plan_woche_lesen($1) r", [tags[0]])).rows[0].r;
      const w = structuredClone(l.woche); w.blocks = w.blocks.slice(0, w.blocks.length - 1);
      const r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [tags[0], JSON.stringify(w), JSON.stringify(l.gelesen)])).rows[0].r;
      const pk = (await db.query("select domaene, schluessel, bezeichnung, daten from public.papierkorb where domaene = 'plan' order by entfernt_am desc limit 1")).rows;
      return JSON.stringify({ ok: r.ok, pk });
    }));
const mesure = async () => ({
  une: await gemessen(async () => { const o = []; for (const t of tags) o.push(await lesen(KONTEN.master, t)); return o; }),
  groupee: await gemessen(() => lesenViele(KONTEN.master)),
  ma: await gemessen(async () => [await lesen(KONTEN.ma, tags[0]), await lesenViele(KONTEN.ma)]),
  kasten: await kastenWeg(),
});

beforeAll(async () => {
  db = await basisOhnePlage();
  const data = demoData();
  tags = data.weeks.map((w) => w.tag);
  for (const w of data.weeks) await als(db, KONTEN.master, () => db.query("select public.plan_woche_schreiben($1, $2::jsonb, null)", [w.tag, JSON.stringify(packWeek(stamp(w, "2026-10-29T08:00:00.000Z")))]));
  // d'autres semaines : lignes étrangères aux semaines lues, comme en production
  await gonfler(db, "plan_bloecke", 2000, {});
  await gonfler(db, "schichten", 20000, { ln_status: "null", source_key: "'gonfle:' || i", wochentag: "(i % 7)", block_id: "md5('blk.' || (i / 7))::uuid", woche_id: "md5('wo.' || (i / 70))::uuid", block_index: "((i / 7) % 10)" });
  N = await gonfler(db, "schicht_zeilen", 40000, {});
  ORIGINE = (await db.query(`select proname, prosecdef, provolatile, proconfig::text c from pg_proc
      where proname in ('plan_woche_lesen','plan_wochen_lesen','papierkorb_plan_block_ablegen') order by 1`)).rows.map((r) => `${r.proname}:${r.prosecdef}:${r.provolatile}:${r.c}`);
  Object.assign(avant, await mesure());
  await anwenden(db, "20261111425300");
  Object.assign(apres, await mesure());
  if (process.env.S26_LOG) console.log(JSON.stringify(Object.fromEntries(["une","groupee","ma","kasten"].map((k) => [k, [avant[k].scans, avant[k].lignes, apres[k].scans, apres[k].lignes]]))));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("S-INDEX-26 · lire une semaine du plan passe par l'index de schicht_zeilen", () => {
  it("le jeu : 3 semaines écrites et lues (≥ 4 Kästen en tout), schicht_zeilen gonflée", () => {
    expect(tags).toHaveLength(3);
    expect(N).toBeGreaterThan(40000);
    expect(avant.une.r.map((r) => JSON.parse(r).woche.blocks.length).reduce((x, y) => x + y, 0)).toBeGreaterThanOrEqual(4);
  });
  it("AVANT (témoin rouge) : la lecture groupée du démarrage parcourt schicht_zeilen en entier, une fois par Kasten", () => {
    const kaesten = avant.une.r.map((r) => JSON.parse(r).woche.blocks.length).reduce((x, y) => x + y, 0);
    expect(avant.groupee.scans).toBeGreaterThanOrEqual(kaesten);
    expect(avant.groupee.lignes).toBeGreaterThanOrEqual(kaesten * N);
    // plan_woche_lesen (une semaine) et le retrait d'un Kasten : AVANT, le plan dépend des estimations
    // (sonde du 11.11 : 2 parcours complets par lecture avec 30 000 schichten / 2 000 Kästen ; 0 ici).
    // Rien n'est affirmé sur leur « avant » ; leur « après » est jugé ci-dessous, quel que soit le jeu.
  });
  it("APRÈS : plus aucun parcours de schicht_zeilen, ni en lecture, ni groupée, ni au retrait d'un Kasten", () => {
    for (const k of ["une", "groupee", "ma", "kasten"]) { expect(apres[k].scans, k).toBe(0); expect(apres[k].lignes, k).toBe(0); }
  });
  it("PARITÉ : réponses identiques octet pour octet (une par une, groupée, Mitarbeiter) ; même Papierkorb au retrait d'un Kasten", () => {
    expect(apres.une.r).toEqual(avant.une.r);
    expect(apres.groupee.r).toBe(avant.groupee.r);
    expect(apres.ma.r).toEqual(avant.ma.r);
    expect(apres.kasten.r).toBe(avant.kasten.r);
    expect(JSON.parse(avant.kasten.r).ok).toBe(true);
    expect(JSON.parse(avant.kasten.r).pk).toHaveLength(1);
  });
  it("les attributs des trois fonctions sont ceux d'avant (definer, volatilité, search_path) et la migration se rejoue", async () => {
    const attr = async () => (await db.query(`select proname, prosecdef, provolatile, proconfig::text c from pg_proc
      where proname in ('plan_woche_lesen','plan_wochen_lesen','papierkorb_plan_block_ablegen') order by 1`)).rows;
    const vorher = await attr();
    // ceux d'origine, relus dans une base SANS la plage (le banc tourne sur la même base, après la migration)
    expect(vorher.map((r) => `${r.proname}:${r.prosecdef}:${r.provolatile}:${r.c}`)).toEqual(ORIGINE);
    await anwenden(db, "20261111425300");
    expect(await attr()).toEqual(vorher);
  });
});
