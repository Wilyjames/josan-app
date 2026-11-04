// ============================================================================
//  K3-LOS-R3 · K05.4b — L'ancien rôle serveur « einsatzplaner » est désactivé
//  par défaut, et les profils existants ne sont pas touchés.
// ============================================================================
//  CE QUI L'A FAIT ÉCRIRE. `einsatzplaner` est une valeur d'enum v1 sans aucun
//  profil d'écran (`drole_aus_rolle` rend null, W4 20261028030500), mais les
//  graines en bloc « tous les rôles serveur sauf mitarbeiter » lui ont donné
//  34 droits, dont 12 d'ÉCRITURE. Le catalogue, lui, ne le nomme nulle part :
//  ces lignes ne sont donc pas des droits par défaut légitimes.
//  Réponse de l'Inhaber K05.4b (a) : le désactiver par défaut, le documenter,
//  sans toucher aux profils existants (⚠ retrait de ses droits par défaut).
//
//  Le banc mesure l'AVANT (sans la migration) puis l'APRÈS, dans la même base.
//  Sur la base, le fichier de migration n'existe pas et le banc tombe.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031123700_k05_4b_einsatzplaner_standard_weg.sql";
const ROLLE = "einsatzplaner";

// Mesuré sur r363 `ad11ace5f` : les 34 droits que la graine en bloc a donnés.
const VORHER_RECHTE = [
  "abschluss.summen_lesen", "anschlaege.select", "anschlaege.write", "antraege.daten_lesen",
  "baustellen.write", "chat.archiv.select", "dateien.write", "dispo.kollegen_lesen",
  "distanz.write", "durchfuehrung.select", "durchfuehrung.write", "einsatzsteuerung.select",
  "erinnerungen.select", "finanzen.daten_lesen", "interne_post.write", "kraftstoff.daten_lesen",
  "material.planen", "material.select", "mitarbeiter.select", "mitteilungen.select",
  "mitteilungen.write", "nachweise.select", "plan.anlegen", "plan.select", "plan.write",
  "presence.select", "projekte.daten_lesen", "stammdaten.adressen_lesen",
  "unterkunft.daten_lesen", "verlauf.alle_lesen", "verwaltung.write", "whatsapp.erfassen",
  "whatsapp.select", "zeitbefund.select",
];
// Les droits d'écriture parmi eux : c'est la part qui pesait.
const VORHER_SCHREIBEN = VORHER_RECHTE.filter((p) => /\.(write|anlegen|planen|erfassen)$/.test(p));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const rechteVon = async (rolle) =>
  (await q("select permission from public.role_permissions where rolle::text = $1 order by permission", [rolle]))
    .map((r) => r.permission);
const alleZeilen = async () =>
  (await q("select rolle::text as rolle, permission from public.role_permissions order by rolle, permission"))
    .map((r) => `${r.rolle}|${r.permission}`);
const profileAbbild = async () =>
  (await q(`select id::text as id, email, role, rolle::text as rolle, drole,
                   coalesce(droles, '{}')::text as droles, coalesce(aktiv, true) as aktiv
              from public.profiles order by id`))
    .map((r) => JSON.stringify(r));

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);

  // Un compte qui porte l'ancien rôle serveur au champ `rolle`, mais dont le
  // profil est Teamleiter : il doit sortir du lot INTACT (« sans toucher aux
  // profils existants »).
  const ALT = "00000000-0000-4000-8000-0000000r3b01".replace("r3b01", "0ab01");
  await db.exec(`
    insert into auth.users (id, email) values ('${ALT}', 'alt.r3@test');
    insert into public.profiles (id, email, role, drole, rolle)
      values ('${ALT}', 'alt.r3@test', 'disposition', 'teamleiter', 'einsatzplaner');
  `);

  vorher.ep = await rechteVon(ROLLE);
  vorher.alle = await alleZeilen();
  vorher.profile = await profileAbbild();
  vorher.tl = await rechteVon("teamleiter");

  await spielen(db, NEU);
}, 300000);   // train 5 : décor PGlite (toutes les migrations), > 20 s sous la suite
afterAll(async () => { if (db) await db.close(); });

describe("K05.4b · l'ancien rôle serveur einsatzplaner", () => {
  it("① AVANT : le rôle porte 34 droits, dont 12 d'écriture — et aucun profil d'écran", async () => {
    expect(vorher.ep).toEqual(VORHER_RECHTE);
    expect(vorher.ep).toHaveLength(34);
    expect(VORHER_SCHREIBEN).toHaveLength(12);
    const [{ d }] = await q("select public.drole_aus_rolle($1) as d", [ROLLE]);
    expect(d, "einsatzplaner n'a aucun profil d'écran").toBeNull();
  });

  it("② AVANT : le catalogue ne nomme pas le rôle — ces 34 lignes ne sont pas des droits par défaut légitimes", async () => {
    const [{ n }] = await q("select count(*)::int n from public.rechte_katalog where $1 = any(standard)", [ROLLE]);
    expect(n, "rechte_katalog.standard ne doit jamais nommer einsatzplaner").toBe(0);
  });

  it("③ APRÈS : le rôle ne porte plus aucun droit (⚠ retrait), la valeur d'enum reste", async () => {
    expect(await rechteVon(ROLLE)).toEqual([]);
    const [{ n }] = await q("select count(*)::int n from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'rolle' and e.enumlabel = $1", [ROLLE]);
    expect(n, "la valeur d'enum ne se retire pas").toBe(1);
  });

  it("④ APRÈS : aucun autre rôle ne perd un droit — le retrait est chirurgical", async () => {
    const nachher = await alleZeilen();
    const weg = vorher.alle.filter((z) => !nachher.includes(z));
    const neu = nachher.filter((z) => !vorher.alle.includes(z));
    expect(weg, "seules les lignes einsatzplaner partent").toEqual(VORHER_RECHTE.map((p) => `${ROLLE}|${p}`));
    expect(neu, "la migration n'ajoute aucune ligne").toEqual([]);
    expect(await rechteVon("teamleiter"), "le Teamleiter garde exactement ses droits").toEqual(vorher.tl);
  });

  it("⑤ APRÈS : `public.profiles` est intacte, y compris le compte qui portait l'ancien rôle", async () => {
    expect(await profileAbbild(), "aucune ligne de profiles ne change").toEqual(vorher.profile);
  });

  it("⑥ rejouable : un second passage ne change plus rien", async () => {
    const avant = await alleZeilen();
    await spielen(db, NEU);
    expect(await alleZeilen()).toEqual(avant);
    expect(await profileAbbild()).toEqual(vorher.profile);
  });
});

// ============================================================================
//  ⑦ LA CLAUSE DANS L'ORDRE DU RÉEL — ajoutée le 30.10.2026 (Delta R3, après
//  le ROUGE de K3-PRÜFER-QCM, #43 6533964353).
//
//  POURQUOI UN SECOND DÉCOR. Le banc ci-dessus joue la graine AVANT la
//  migration (ligne 60, puis NEU ligne 78). Dans cet ordre, `delete` passe
//  après la graine et le retrait tient toujours — c'est la raison pour
//  laquelle aucun banc du lot ne pouvait voir la fuite. L'en-tête de la
//  migration, elle, nomme l'autre ordre comme la réalité mesurée :
//  « toutes les migrations, PUIS la graine ». C'est l'ordre d'un `db reset`,
//  d'un staging neuf, d'un prod remonté.
//
//  L'ordre du banc ci-dessus n'est PAS modifié (il mesure l'avant/après de la
//  migration, ce qui demande cet ordre-là) : cet essai AJOUTE le second ordre
//  dans sa propre base, pour que la fuite ne puisse plus repasser.
//
//  Rouge sur `70f2260e7` (la graine semait 12 lignes, dont 5 d'écriture),
//  vert après le retrait des 12 lignes de `supabase/seed.sql`.
// ============================================================================
describe("K05.4b · dans l'ordre du réel : toutes les migrations, PUIS la graine", () => {
  let db2;
  const q2 = async (sql, p) => (await db2.query(sql, p)).rows;

  beforeAll(async () => {
    db2 = new PGlite({ extensions: { pgcrypto } });
    await db2.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db2, f);   // TOUTES, NEU comprise
    await db2.exec(fs.readFileSync(SEED, "utf8"));               // PUIS la graine
    await supabaseTischrechte(db2);
  });
  afterAll(async () => { if (db2) await db2.close(); });

  it("⑦ la graine ne rend aucun droit à einsatzplaner — count(*) = 0", async () => {
    const rechte = (await q2(
      "select permission from public.role_permissions where rolle::text = $1 order by permission",
      [ROLLE],
    )).map((r) => r.permission);
    expect(
      rechte,
      "la graine est le jeu de données standard : elle ne doit pas re-semer le rôle retiré",
    ).toEqual([]);

    const [{ n }] = await q2(
      "select count(*)::int n from public.role_permissions where rolle::text = $1", [ROLLE]);
    expect(n).toBe(0);
  });

  it("⑦b aucun droit d'ÉCRITURE ne revient par la graine", async () => {
    const schreibend = (await q2(
      `select permission from public.role_permissions
         where rolle::text = $1 and permission ~ '\\.(write|anlegen|planen|erfassen)$'
         order by permission`, [ROLLE])).map((r) => r.permission);
    expect(
      schreibend,
      "plan.write est précisément le droit que l'Inhaber a repris en K05.4b",
    ).toEqual([]);
  });

  it("⑦c la valeur d'enum reste — le retrait porte sur les droits, pas sur l'enum", async () => {
    const [{ n }] = await q2(
      `select count(*)::int n from pg_enum e join pg_type t on t.oid = e.enumtypid
         where t.typname = 'rolle' and e.enumlabel = $1`, [ROLLE]);
    expect(n, "une valeur d'enum ne se retire pas (la graine la garde)").toBe(1);
  });

  it("⑦d les autres rôles gardent bien leurs droits de graine — la clause ne mesure pas une base vide", async () => {
    const [{ n }] = await q2(
      "select count(*)::int n from public.role_permissions where rolle::text = 'einsatzleiter'");
    expect(n, "einsatzleiter garde ses droits : la graine a bien été jouée").toBeGreaterThan(0);
    const [{ w }] = await q2(
      `select count(*)::int w from public.role_permissions
         where rolle::text = 'einsatzleiter' and permission = 'plan.write'`);
    expect(w, "einsatzleiter porte plan.write dans le standard après le retrait").toBe(1);
  });
});
