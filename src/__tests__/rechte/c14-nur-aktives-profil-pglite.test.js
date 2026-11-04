// ============================================================================
//  K3-LOS-R3 · C14 — ein Konto mit mehreren Profilen: das AKTIVE entscheidet.
//  Hinter einem Schalter, Standard AUS.
// ============================================================================
//  CE QUI L'A FAIT ÉCRIRE. `rollen_von` (20261028030000, ligne 90 ss.) fait
//  l'UNION de `profiles.rolle` et des rôles tirés de `array[drole] || droles`.
//  Un compte qui porte drole = 'lohn' et droles = {lohn, teamleiter} est donc
//  Lohn ET Teamleiter au serveur EN MÊME TEMPS, quel que soit l'écran ouvert.
//  Réponse de l'Inhaber C14 (a) : « Le profil actif (⚠ retrait des droits des
//  autres profils pendant ce temps) ».
//
//  ET POURQUOI UN SCHALTER. La règle touche CHAQUE contrôle de droits :
//  `aktuelle_rollen()` délègue à `rollen_von`. ENTSCHIEDEN par le Leitstand
//  (#43, 6532411779 point 3) : schalter, STANDARD AUS, et seul le Deploy le
//  pose. Ce banc mesure donc DEUX choses, et la première compte autant que la
//  seconde :
//    · AUS (l'état après le fichier) = le comportement d'avant, MOT POUR MOT ;
//    · AN = seul le profil actif.
//
//  Le banc mesure l'AVANT (sans la migration) puis l'APRÈS, dans la même base.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031123730_c14_nur_aktives_profil.sql";
const SCHLUESSEL = "rechte_nur_aktives_profil";

const U = {
  multi: "00000000-0000-4000-8000-00000c140001",      // drole lohn + droles {lohn, teamleiter}
  ma: "00000000-0000-4000-8000-00000c140002",         // role mitarbeiter (court-circuit)
  zu: "00000000-0000-4000-8000-00000c140003",         // aktiv = false
  unbekannt: "00000000-0000-4000-8000-00000c140004",  // drole sans correspondance
  ohne: "00000000-0000-4000-8000-00000c140005",       // auth.users sans ligne profiles
  maDrift: "00000000-0000-4000-8000-00000c140006",    // role mitarbeiter + rolle dérivée
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const rollenVon = async (id) => (await q("select public.rollen_von($1) as r", [id]))[0]?.r ?? null;
const acl = async () =>
  (await q(`select coalesce(p.proacl::text, '') as acl from pg_proc p
              join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'rollen_von'`))[0].acl;

/** Le schalter. `null` = la clé n'existe pas — l'état que le fichier laisse. */
async function schalter(wert) {
  if (wert === null) {
    await db.query("delete from public.app_config where key = $1", [SCHLUESSEL]);
    return;
  }
  await db.query(
    `insert into public.app_config (key, value) values ($1, to_jsonb($2::boolean))
       on conflict (key) do update set value = excluded.value`,
    [SCHLUESSEL, wert],
  );
}

/** Le schalter posé TEL QUEL, pour mesurer les valeurs qu'un Deploy pourrait
 *  écrire par erreur. */
async function schalterRoh(json) {
  await db.query(
    `insert into public.app_config (key, value) values ($1, $2::jsonb)
       on conflict (key) do update set value = excluded.value`,
    [SCHLUESSEL, json],
  );
}

/** Les rôles vus par `aktuelle_rollen()`, donc par les policies. */
async function alsKonto(id) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: id, user_role: "lohn" })]);
  const r = (await q("select public.aktuelle_rollen() as r"))[0].r;
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}

async function konto(id, email, { role = "disposition", drole, droles, rolle, aktiv = true }) {
  await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
  await db.query(
    `insert into public.profiles (id, email, role, drole, droles, rolle, aktiv)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [id, email, role, drole, droles, rolle, aktiv],
  );
}

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);

  await konto(U.multi, "c14.multi@test", { drole: "lohn", droles: ["lohn", "teamleiter"], rolle: "lohn" });
  await konto(U.ma, "c14.ma@test", { role: "mitarbeiter", drole: "teamleiter", droles: ["teamleiter", "lohn"], rolle: "mitarbeiter" });
  await konto(U.zu, "c14.zu@test", { drole: "lohn", droles: ["lohn", "teamleiter"], rolle: "lohn", aktiv: false });
  await konto(U.unbekannt, "c14.unbekannt@test", { drole: "kein_profil_das_es_gibt", droles: ["kein_profil_das_es_gibt"], rolle: "teamleiter" });
  await db.query("insert into auth.users (id, email) values ($1, $2)", [U.ohne, "c14.ohne@test"]);
  // LE SALARIÉ DONT LA `rolle` A DÉRIVÉ — exactement ce que C13 répare, et qui
  // existe DÉJÀ en base le temps que le nettoyage passe. Sans le court-circuit,
  // l'UNION lui rendrait son ancien rôle À CÔTÉ de « mitarbeiter » (mesuré : la
  // mutation « court-circuit retiré » survivait sans ce compte).
  await konto(U.maDrift, "c14.madrift@test", { role: "mitarbeiter", drole: "teamleiter", droles: ["teamleiter"], rolle: "teamleiter" });

  // ---- AVANT : le trou, mesuré ------------------------------------------
  vorher.multi = await rollenVon(U.multi);
  vorher.ma = await rollenVon(U.ma);
  vorher.maDrift = await rollenVon(U.maDrift);
  vorher.zu = await rollenVon(U.zu);
  vorher.unbekannt = await rollenVon(U.unbekannt);
  vorher.ohne = await rollenVon(U.ohne);
  vorher.nullId = await rollenVon(null);
  vorher.aktuelle = await alsKonto(U.multi);
  vorher.acl = await acl();

  await spielen(db, NEU);
}, 300000);   // train 5 : décor PGlite (toutes les migrations), > 20 s sous la suite
afterAll(async () => { if (db) await db.close(); });

describe("C14 · das aktive Profil entscheidet", () => {
  it("① AVANT : un compte à deux profils est les DEUX rôles en même temps", () => {
    expect(vorher.multi).toContain("lohn");
    expect(vorher.multi, "le trou : Teamleiter compte alors que Lohn est actif").toContain("teamleiter");
    expect(vorher.multi.length, "deux rôles pour un seul profil actif").toBe(2);
  });

  it("② le fichier ne pose AUCUNE ligne dans app_config — le schalter naît absent", async () => {
    const n = (await q("select count(*)::int n from public.app_config where key = $1", [SCHLUESSEL]))[0].n;
    expect(n, "poser la clé est le geste du Deploy, pas celui de cette migration").toBe(0);
  });

  it("③ SCHALTER AUS (clé absente) : le comportement est celui d'avant, mot pour mot", async () => {
    await schalter(null);
    expect(await rollenVon(U.multi)).toEqual(vorher.multi);
    expect(await rollenVon(U.ma)).toEqual(vorher.ma);
    expect(await rollenVon(U.maDrift)).toEqual(vorher.maDrift);
    expect(await rollenVon(U.zu)).toEqual(vorher.zu);
    expect(await rollenVon(U.unbekannt)).toEqual(vorher.unbekannt);
    expect(await rollenVon(U.ohne)).toEqual(vorher.ohne);
    expect(await rollenVon(null)).toEqual(vorher.nullId);
  });

  it("④ seules les valeurs d'ouverture connues ouvrent — et rien ne casse", async () => {
    await schalter(false);
    expect(await rollenVon(U.multi), "false : AUS").toEqual(vorher.multi);

    // UNE VALEUR INATTENDUE NE DOIT PAS CASSER LA PORTE QU'ELLE GARDE. Lue en
    // texte, pas en booléen : un `::boolean` ici ferait tomber CHAQUE contrôle
    // de droits avec une exception.
    for (const roh of ['"aus"', '"vielleicht"', '0', '"TRUE"', 'null', '{"an":true}']) {
      await schalterRoh(roh);
      expect(await rollenVon(U.multi), `value = ${roh} : AUS, et aucune exception`)
        .toEqual(vorher.multi);
    }

    // Les mots d'ouverture, eux, ouvrent — « an » est l'idiome de la maison
    // (kollision_spur, 20261031090000 ligne 108).
    for (const roh of ['true', '"true"', '"an"', '"on"', '"1"']) {
      await schalterRoh(roh);
      expect(await rollenVon(U.multi), `value = ${roh} : AN`).toEqual(["lohn"]);
    }
    await schalter(null);
  });

  it("⑤ SCHALTER AN : seul le profil ACTIF reste", async () => {
    await schalter(true);
    expect(await rollenVon(U.multi)).toEqual(["lohn"]);
    await schalter(null);
  });

  it("⑥ SCHALTER AN : les autres profils du compte sont retirés (⚠ retrait voulu)", async () => {
    await schalter(true);
    const jetzt = await rollenVon(U.multi);
    expect(vorher.multi, "Teamleiter comptait avant").toContain("teamleiter");
    expect(jetzt, "et ne compte plus pendant que Lohn est actif").not.toContain("teamleiter");
    expect(jetzt.length).toBe(1);
    // Et le profil actif suit l'écran : on change `drole`, le rôle suit.
    await db.query("update public.profiles set drole = 'teamleiter' where id = $1", [U.multi]);
    expect(await rollenVon(U.multi), "l'autre profil devient l'actif, et c'est lui seul")
      .toEqual(["teamleiter"]);
    await db.query("update public.profiles set drole = 'lohn', rolle = 'lohn' where id = $1", [U.multi]);
    await schalter(null);
  });

  it("⑦ SCHALTER AN : une correspondance inconnue ne rend JAMAIS '{}' à un compte actif", async () => {
    await schalter(true);
    const r = await rollenVon(U.unbekannt);
    expect(r, "repli sur profiles.rolle — fermer tous les accès par accident serait pire")
      .toEqual(["teamleiter"]);
    expect(r.length).toBeGreaterThan(0);
    await schalter(null);
  });

  it("⑧ les trois garde-fous passent AVANT le schalter, dans les deux positions", async () => {
    for (const wert of [null, true]) {
      await schalter(wert);
      const wie = `schalter=${wert}`;
      expect(await rollenVon(null), `${wie} : p_uid nul → NULL`).toBe(null);
      expect(await rollenVon(U.ohne), `${wie} : pas de ligne profiles → NULL`).toBe(null);
      expect(await rollenVon(U.zu), `${wie} : aktiv = false → rien`).toEqual([]);
      expect(await rollenVon(U.ma), `${wie} : le court-circuit du salarié tient (R35)`)
        .toEqual(["mitarbeiter"]);
      expect(await rollenVon(U.maDrift),
        `${wie} : et une rolle dérivée ne rend PAS son ancien rôle au salarié`)
        .toEqual(["mitarbeiter"]);
    }
    await schalter(null);
  });

  it("⑨ les droits d'exécution de la fonction ne bougent pas", async () => {
    const jetzt = await acl();
    expect(jetzt, "create or replace garde l'ACL").toBe(vorher.acl);
    expect(jetzt).toMatch(/service_role=X/);
    expect(jetzt, "ni authenticated ni anon ne l'exécutent").not.toMatch(/\bauthenticated=X/);
    expect(jetzt).not.toMatch(/\banon=X/);
  });

  it("⑩ aktuelle_rollen() suit le schalter — c'est le chemin des policies", async () => {
    await schalter(null);
    expect(await alsKonto(U.multi), "AUS : comme avant").toEqual(vorher.aktuelle);
    expect(vorher.aktuelle, "et avant, les deux rôles y étaient").toContain("teamleiter");
    await schalter(true);
    expect(await alsKonto(U.multi), "AN : le profil actif seul, jusque dans les policies")
      .toEqual(["lohn"]);
    await schalter(null);
  });

  it("⑪ rejouable : un second passage ne change rien", async () => {
    await spielen(db, NEU);
    const n = (await q("select count(*)::int n from public.app_config where key = $1", [SCHLUESSEL]))[0].n;
    expect(n, "et toujours pas de clé posée").toBe(0);
    expect(await rollenVon(U.multi)).toEqual(vorher.multi);
    await schalter(true);
    expect(await rollenVon(U.multi)).toEqual(["lohn"]);
    await schalter(null);
  });
});
