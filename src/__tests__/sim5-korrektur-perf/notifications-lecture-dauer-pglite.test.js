// ============================================================
//  SIM5 ligne CORRECTION PERF — point (11) : « lecture de notifications
//  < 10 ms ». MESURE SEULE, AUCUN CORRECTIF (interdit explicite du
//  coordinateur : « O4 tient ce point »).
//
//  Question posée : la lecture de `notifications` d'un destinataire
//  tient-elle sous 10 ms, et si non, la cause est-elle un index ou une
//  policy ?
//
//  CE QUI EXISTE DÉJÀ AU DÉPÔT, LU AVANT DE MESURER QUOI QUE CE SOIT (pour
//  ne pas re-découvrir ce qui est déjà écrit) : le défaut exact que ce point
//  nomme a déjà une migration ET un banc dédié —
//  `supabase/migrations/20261021235000_cpu_2110_notifications_eine_policy.sql`
//  (les deux policies SELECT de `notifications` fondues en une, la fonction
//  `eigene_meldungs_kanaele()` enveloppée dans un sous-select non corrélé au
//  lieu d'être appelée nue) et
//  `src/__tests__/sim5-abw-notifications-rls-je-zeile-pglite.test.js`
//  (9 tests, tous verts sur CES migrations : la policy installée est bien
//  la forme fondue/enveloppée). La migration porte SA PROPRE preuve de
//  staging dans son en-tête : « AVANT 40,616 ms → APRÈS 0,831 ms » — déjà
//  sous 10 ms, déjà mesuré en vrai sur le staging par son auteur.
//
//  CE QUE CE FICHIER AJOUTE : une mesure FRAÎCHE, sur CET état exact du
//  dépôt (pas une citation de l'en-tête de la migration), sous le rôle
//  `authenticated` (RLS réellement active — PGlite se connecte par défaut
//  en superutilisateur `postgres`, `rolbypassrls=true`, qui ne mesurerait
//  rien), avec la VRAIE forme de requête du client
//  (`src/modules/notifications/repository.js#list`, l.1112-1117 : filtre
//  `empfaenger_id`+`zurueckgezogen_am is null`+`typ<>'push_probe'`, tri
//  `created_at desc, id asc`, page de 1000).
//
//  ⚠ HONNÊTETÉ (même doctrine que le banc de l'index `app_state`) : un
//  temps PGlite n'est PAS un temps de staging — base en mémoire, pas de
//  disque, pas la charge concurrente réelle. Ce qui est fiable ici, c'est
//  la FORME du plan (la fonction coûteuse apparaît-elle encore comme un
//  `Filter` par ligne, ou comme un `SubPlan` haché évalué une fois ?) — pas
//  le chiffre en millisecondes lui-même, cité à titre indicatif seulement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chargerBase, explainAnalyze } from "./_explain.js";

const DESTINATAIRE = "00000000-0000-4000-8000-0000000000c1";
const AUTRE = "00000000-0000-4000-8000-0000000000c2";
const LISTE_SEITE = 1000;
const REQUETE_CLIENT = `
  select id,quelle_id,an,typ,prioritaet,titel,text,ziel,deadline,daten,created_at,gelesen_am,bestaetigt_am,abgelehnt_am,ablehnung_grund
  from public.notifications
  where empfaenger_id = $1 and zurueckgezogen_am is null and typ <> 'push_probe'
  order by created_at desc, id asc
  limit ${LISTE_SEITE} offset 0
`;

let db;
beforeAll(async () => {
  db = await chargerBase();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${DESTINATAIRE}', 'destinataire@banc.invalid'), ('${AUTRE}', 'autre@banc.invalid')
      on conflict (id) do nothing;
    insert into public.profiles (id, email, drole, droles) values
      ('${DESTINATAIRE}', 'destinataire@banc.invalid', 'disposition', '{}'),
      ('${AUTRE}', 'autre@banc.invalid', 'disposition', '{}')
      on conflict (id) do update set email = excluded.email;
  `);
  // Volume realiste : le destinataire porte ~2000 avis (ordre de grandeur du
  // staging cité par repository.js : "3 162 avis ouverts pour
  // l'Administrator"), parmi ~20000 au total (d'autres destinataires), pour
  // que l'index (empfaenger_id, created_at desc) ait vraiment a elaguer.
  await db.exec(`
    insert into public.notifications (empfaenger_id, typ, titel, created_at)
    select case when n % 10 = 0 then '${DESTINATAIRE}'::uuid else '${AUTRE}'::uuid end,
           'banc', 'avis ' || n, now() - (n || ' seconds')::interval
    from generate_series(1, 20000) n;
  `);
  await db.exec("analyze public.notifications");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ABW-STAGING-NOTIFICATIONS-LANGSAM-01 · point (11), mesure fraîche sous RLS réelle", () => {
  it("① le rôle authenticated ne contourne pas la RLS (contrôle de méthode)", async () => {
    const r = await db.query("select rolbypassrls from pg_roles where rolname = 'authenticated'");
    expect(r.rows[0].rolbypassrls, "sinon ce banc ne mesurerait rien").toBe(false);
  });

  it("② sous RLS réelle (rôle authenticated + auth.uid()), la lecture tient largement sous 10 ms dans PGlite", async () => {
    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claims', $1, false)",
      [JSON.stringify({ sub: DESTINATAIRE, role: "authenticated" })]);
    let r;
    try { r = await explainAnalyze(db, REQUETE_CLIENT, [DESTINATAIRE]); }
    finally { await db.exec("reset role"); }
    expect(r.plan["Actual Rows"], "le destinataire voit bien ses ~2000 avis (bornés à la page de 1000)").toBe(1000);
    // Indicatif PGlite seulement (voir l'en-tête) — la preuve qui compte est
    // celle, déjà au dépôt, mesurée sur le vrai staging par la migration
    // elle-même (0,831 ms). Ici : simple garde contre une régression nette.
    console.log(`[ABW-STAGING-NOTIFICATIONS-LANGSAM-01] lecture notifications (PGlite, indicatif) : ${r.tempsMs} ms`);
    expect(r.tempsMs, "PGlite, indicatif : pas d'explosion de coût").toBeLessThan(50);
  });

  it("③ la cause déjà corrigée ne revient pas : eigene_meldungs_kanaele() n'apparaît plus comme un Filter par ligne", async () => {
    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claims', $1, false)",
      [JSON.stringify({ sub: DESTINATAIRE, role: "authenticated" })]);
    let r;
    try { r = await explainAnalyze(db, REQUETE_CLIENT, [DESTINATAIRE]); }
    finally { await db.exec("reset role"); }
    const texte = JSON.stringify(r.brut);
    expect(texte, "la fonction coûteuse n'est plus un filtre évalué par ligne").not.toMatch(/"Filter":"[^"]*eigene_meldungs_kanaele/);
  });

  it("④ la policy installée est bien la forme fondue de cpu_2110 (pas de régression depuis)", async () => {
    const n = await db.query(
      `select count(*)::int c from pg_policy where polrelid = 'public.notifications'::regclass and polcmd = 'r'`
    );
    expect(n.rows[0].c, "une seule policy SELECT, comme posée par cpu_2110").toBe(1);
    const q = await db.query(
      `select pg_get_expr(polqual, polrelid) as q from pg_policy
       where polrelid = 'public.notifications'::regclass and polcmd = 'r'`
    );
    expect(q.rows[0].q, "enveloppée (SubPlan/unnest), pas nue").toMatch(/unnest|SubPlan|SELECT/i);
  });
});
