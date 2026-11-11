// ============================================================
//  M2.audit-serveur · AUS-06 / AUS-07 / AUS-08 (11.11.2026) — BANC .ROUGE.
//  Trois constats d'ANCIENS audits encore présents sur la prod 32i (c15b37dde7).
//  DONNÉES INVENTÉES.
//
//  AUS-06 (BUG-HUNTER SIM5 DROITS-ATTENDUS 1.1) : app_state_lesbar finit par
//    `coalesce(…, true)` (20261103180000 l.450-452) : une clé sans ligne de
//    lecture est lisible par TOUT profil Dispo. Fahrgemeinschaft, Unterkunft,
//    Kraftstoff, Material lisent state:statistik, state:koordination,
//    state:dossiers, que leur écran ne montre jamais.
//  AUS-07 (AUDIT-BUSINESS K4 G43) : wochen_bestaetigungen est unique sur
//    (woche_tag, namens_schluessel) (20260912140000 l.369) : deux salariés
//    actifs de même nom partagent une confirmation de semaine.
//  AUS-08 (AUDIT-BUSINESS K4 38#7) : le client demande sonder.werksreset, le
//    serveur seulement config.write (20260912370000 l.54) : la GF (config.write,
//    sans sonder.werksreset) déclenche werksreset_tabellen. Mode trocken ici.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

let db;
beforeAll(async () => { db = await basisAufbauen(); }, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("AUS-06 .rouge — clé hors matrice de lecture lisible par tout profil Dispo", () => {
  for (const rolle of ["fahrgemeinschaft", "unterkunft", "kraftstoff", "material"]) {
    it(`${rolle} ne lit pas state:statistik / state:koordination / state:dossiers`, async () => {
      const r = await als(db, rolle, async () => (await db.query(
        "select k, public.app_state_lesbar(k) l from unnest(array['state:statistik','state:koordination','state:dossiers']) k order by k")).rows);
      // ROUGE aujourd'hui : l = true pour les trois
      expect(r.filter((x) => x.l).map((x) => x.k)).toEqual([]);
    }, 60000);
  }
});

describe("AUS-07 .rouge — deux homonymes actifs partagent une confirmation de semaine", () => {
  it("deux lignes (même semaine, même namens_schluessel, deux personnes) doivent coexister", async () => {
    await db.query("delete from public.wochen_bestaetigungen where namens_schluessel = 'aus07 erfunden'");
    await db.query("insert into public.wochen_bestaetigungen (woche_tag, namens_schluessel, gedeckte_schluessel, quelle, source_key) values ('2026-11-09', 'aus07 erfunden', '{}', 'app', 'aus07-a')");
    const c = await code(db.query("insert into public.wochen_bestaetigungen (woche_tag, namens_schluessel, gedeckte_schluessel, quelle, source_key) values ('2026-11-09', 'aus07 erfunden', '{}', 'app', 'aus07-b')"));
    // ROUGE aujourd'hui : 23505 (unique woche_tag + namens_schluessel)
    expect(c).toBe("ok");
  }, 60000);
});

describe("AUS-08 .rouge — Werksreset sans sonder.werksreset", () => {
  it("GF (config.write, pas sonder.werksreset) : werksreset_tabellen trocken doit être refusé", async () => {
    const r = await als(db, "chefin", async () => (await db.query("select public.authorize('config.write') c, public.authorize('sonder.werksreset') w")).rows[0]);
    expect(r).toEqual({ c: true, w: false });
    const c = await code(als(db, "chefin", () => db.query("select public.werksreset_tabellen('aus08', 'banc erfunden', true)")));
    // ROUGE aujourd'hui : "ok"
    expect(c).toBe("42501");
  }, 120000);
});
