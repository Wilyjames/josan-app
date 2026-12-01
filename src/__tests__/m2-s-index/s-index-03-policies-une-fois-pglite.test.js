// ============================================================
//  S-INDEX-03 (M2.s-index, 11.11.2026) — RLS : 22 policies appelaient une
//  fonction STABLE sans argument de ligne (auth.uid(), authorize('…'),
//  eigene_mitarbeiter_id(), eigene_meldungs_kanaele(), c15_e22_14_zu()) À NU :
//  PostgreSQL la rappelle pour chaque ligne lue. Migration 20261111425100 : le
//  même appel dans un sous-select scalaire (InitPlan, une fois par requête).
//   ROUGE AVANT : 22 policies nues ; schulungen lue par un Mitarbeiter =
//                 un appel d'eigene_mitarbeiter_id() PAR ligne.
//   VERT APRÈS  : 0 policy nue ; 1 appel par requête.
//   PARITÉ      : ① le texte de TOUTES les policies du schéma, sous-selects
//                 retirés, est mot pour mot celui d'avant ; ② les lignes
//                 visibles / modifiables de chaque table touchée sont les
//                 mêmes, pour trois comptes, porte e22_14 ouverte et fermée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisOhnePlage, anwenden, als, plan, masse, gonfler, sichtbar, appelsPendant, KONTEN, PLAGE } from "./_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
// M9 (01.12) rouges-base-5 : l'« avant » est la base AU JOUR de la plage (11.11), les migrations d'après retirées. Hier : tout
// le dépôt sauf la plage, donc 425100 rejouée par-dessus des tables nées plus tard (client_fehler_zaehler,
// kraftstoff_beleg_ablehnung, kraftstoff_beleg_stellvertretend) : 25 policies sur 20 tables au lieu des 22 sur 17 qu'elle a trouvées.
const APRES_PLAGE = () => migrationsListe().filter((f) => f.slice(0, 14) > PLAGE + "999");

const NU = /(?<!SELECT )(?<![a-z_.])((?:auth\.uid|public\.authorize|public\.eigene_mitarbeiter_id|public\.c15_e22_14_zu|public\.eigene_meldungs_kanaele)\((?:'[^']*'(?:::text)?)?\))/;
const ATTENDUES = 22;
let db, maUuid; const avant = {}, apres = {}; let polAvant, polApres, tables;

const policies = async () => {
  await db.exec("begin; set local search_path = ''");
  try { return (await db.query("select tablename, policyname, cmd, roles::text roles, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2")).rows; }
  finally { await db.exec("rollback"); }
};
const nues = (liste) => liste.filter((p) => NU.test(`${p.qual || ""} ## ${p.with_check || ""}`));
// retire les sous-selects posés par la migration : « ( SELECT f() AS w) » → « f() », « ( SELECT f() AS k)::text[] » → « f() »
const sansEnveloppe = (t) => (t == null ? t : t.replace(/\( SELECT ([^()]+\(\)) AS k\)::text\[\]/g, "$1").replace(/\( SELECT ([^()]+\([^()]*\)) AS w\)/g, "$1"));
const empreintes = async () => {
  const o = {};
  for (const t of tables) for (const [n, k] of Object.entries(KONTEN)) {
    o[`${t}/${n}/lire`] = await sichtbar(db, k, t);
    o[`${t}/${n}/écrire`] = await sichtbar(db, k, t, { pourEcrire: true }).catch((e) => "refus:" + String(e.message).slice(0, 60));
  }
  return o;
};
const porte = (zu) => db.query("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e22_14'", [zu]);

beforeAll(async () => {
  db = await basisOhnePlage({ ohne: APRES_PLAGE() });   // M9 (01.12) rouges-base-5 (hier : basisOhnePlage() sur tout le dépôt)
  maUuid = (await db.query("select id from public.mitarbeiter where source_key = $1", [KONTEN.ma.maId])).rows[0].id;
  polAvant = await policies();
  tables = [...new Set(nues(polAvant).map((p) => p.tablename))].sort();
  // un jeu où chaque compte voit QUELQUE CHOSE et pas tout : des lignes à lui, des lignes aux autres
  const moi = { uid: `(array['${KONTEN.ma.id}','${KONTEN.lohn.id}','${KONTEN.master.id}', md5('x' || i)])[1 + (i % 4)]`,
    kanal: `(array['konto:${KONTEN.ma.email}','ma:${KONTEN.ma.maId}','dispo:lohn','global','konto:autre@x.test'])[1 + (i % 5)]` };
  const SPEZ = {
    schulungen: { mitarbeiter_id: `case when i % 4 = 0 then '${maUuid}'::uuid else md5('fk.' || (i % 50))::uuid end` },
    dokumente_wache_probe: { wer: `(${moi.uid})::uuid` },
    interne_post: { von_email: `(array['${KONTEN.ma.email}','${KONTEN.lohn.email}','autre@x.test'])[1 + (i % 3)]` },
    interne_post_empfaenger: { empfaenger: `(array['${KONTEN.ma.email}','${KONTEN.lohn.email}','autre@x.test'])[1 + (i % 3)]`, post_id: "md5('interne_post.id.' || (1 + i % 40))::uuid" },
    nachricht_lesungen: { leser_id: `(array['${KONTEN.ma.maId}','lohn','master','autre'])[1 + (i % 4)]` },
    notification_quittungen: { leser: moi.kanal },
    profilbilder: { inhaber_id: `(array['${KONTEN.ma.email}','${KONTEN.lohn.email}','autre@x.test'])[1 + (i % 3)]`, mitarbeiter_id: `case when i % 4 = 0 then '${maUuid}'::uuid else md5('fk.' || (i % 50))::uuid end`, datei_id: "md5('dateien.id.' || i)::uuid" },
  };
  avant.lignes = {};
  for (const t of tables) avant.lignes[t] = await gonfler(db, t, 400, SPEZ[t] || {})
    // une table de réglages aux valeurs fermées (check) garde ses lignes du dépôt
    .catch(async () => Number((await db.query(`select count(*) n from public."${t}"`)).rows[0].n));
  await masse(db, "select 1", tables);
  // la mesure « par ligne » : schulungen, 6 000 lignes de plus, lue par le Mitarbeiter
  await gonfler(db, "schulungen", 6000, { ...SPEZ.schulungen, source_key: "'gros-' || i", id: "md5('gros.' || i)::uuid" });
  avant.schulungenN = Number((await db.query("select count(*) n from public.schulungen")).rows[0].n);
  avant.appels = await appelsPendant(db, "eigene_mitarbeiter_id", () => als(db, KONTEN.ma, () => db.query("select id, thema, datum from public.schulungen order by datum desc limit 100")));
  avant.plan = await plan(db, KONTEN.ma, "select id, thema, datum from public.schulungen order by datum desc limit 100");
  await porte(false); avant.ouverte = await empreintes();
  await porte(true); avant.fermee = await empreintes();
  await porte(false);

  await anwenden(db, "20261111425100");

  polApres = await policies();
  apres.appels = await appelsPendant(db, "eigene_mitarbeiter_id", () => als(db, KONTEN.ma, () => db.query("select id, thema, datum from public.schulungen order by datum desc limit 100")));
  apres.plan = await plan(db, KONTEN.ma, "select id, thema, datum from public.schulungen order by datum desc limit 100");
  await porte(false); apres.ouverte = await empreintes();
  await porte(true); apres.fermee = await empreintes();
  await porte(false);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("S-INDEX-03 · RLS : la fonction stable est jugée une fois par requête", () => {
  it(`AVANT (témoin rouge) : ${ATTENDUES} policies appellent la fonction à nu, sur 17 tables`, () => {
    expect(nues(polAvant).map((p) => `${p.tablename}.${p.policyname}`)).toHaveLength(ATTENDUES);
    expect(tables).toHaveLength(17);
  });
  it("AVANT (témoin rouge) : schulungen lue par un Mitarbeiter = un appel d'eigene_mitarbeiter_id() par ligne", () => {
    expect(avant.schulungenN).toBeGreaterThan(6000);
    expect(avant.appels).toBeGreaterThanOrEqual(avant.schulungenN);
    expect(avant.plan).toMatch(/mitarbeiter_id = eigene_mitarbeiter_id\(\)/);
  });
  it("APRÈS : plus aucune policy nue ; la migration se rejoue sans rien changer", async () => {
    expect(nues(polApres)).toEqual([]);
    await anwenden(db, "20261111425100");
    expect(await policies()).toEqual(polApres);
  });
  it("APRÈS : la même lecture = au plus 2 appels (un InitPlan), quel que soit le nombre de lignes", () => {
    expect(apres.appels).toBeLessThanOrEqual(2);
    expect(apres.plan).toMatch(/InitPlan/);
    expect(apres.plan).not.toMatch(/mitarbeiter_id = eigene_mitarbeiter_id\(\)/);
  });
  it("PARITÉ ① : sous-selects retirés, le texte de CHAQUE policy du schéma est celui d'avant ; seules les 22 ont bougé", () => {
    expect(polApres).toHaveLength(polAvant.length);
    const change = [];
    polApres.forEach((p, i) => {
      const a = polAvant[i];
      expect(`${p.tablename}.${p.policyname}.${p.cmd}.${p.roles}`).toBe(`${a.tablename}.${a.policyname}.${a.cmd}.${a.roles}`);
      expect(sansEnveloppe(p.qual), `${p.tablename}.${p.policyname} using`).toBe(a.qual);
      expect(sansEnveloppe(p.with_check), `${p.tablename}.${p.policyname} check`).toBe(a.with_check);
      if (p.qual !== a.qual || p.with_check !== a.with_check) change.push(`${p.tablename}.${p.policyname}`);
    });
    expect(change).toEqual(nues(polAvant).map((p) => `${p.tablename}.${p.policyname}`));
  });
  it("PARITÉ ② : chaque table touchée a des lignes, et chaque compte y voit / peut y écrire les mêmes, porte e22_14 ouverte et fermée", () => {
    expect(Object.entries(avant.lignes).filter(([, n]) => !(n > 0))).toEqual([]);
    expect(apres.ouverte).toEqual(avant.ouverte);
    expect(apres.fermee).toEqual(avant.fermee);
  });
  it("PARITÉ ② n'est pas vide de sens : les comptes ne voient ni tout ni rien partout (le jeu discrimine)", () => {
    const vus = (o, n) => tables.map((t) => Number(o[`${t}/${n}/lire`].split(":")[0]));
    const total = tables.map((t) => avant.lignes[t]);
    const ma = vus(avant.ouverte, "ma"), master = vus(avant.ouverte, "master");
    expect(ma.filter((v, i) => v > 0 && v < total[i]).length, "tables où le Mitarbeiter voit une PARTIE").toBeGreaterThanOrEqual(4);
    expect(master.filter((v) => v > 0).length, "tables où le maître voit des lignes").toBeGreaterThanOrEqual(10);
    expect(JSON.stringify(avant.fermee)).not.toBe(JSON.stringify(avant.ouverte));
  });
});
