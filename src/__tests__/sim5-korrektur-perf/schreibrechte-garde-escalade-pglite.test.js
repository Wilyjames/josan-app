// ============================================================
//  SIM5 ligne CORRECTION PERF/SÉCURITÉ — garde contre l'escalade de droits
//  par `app:stammdaten` -> `schreibrechte` (train 4).
//
//  LE DÉFAUT MESURÉ : `app_state_override_uebernehmen` (20261016090000,
//  révisé 20261016170000) recopie `app:stammdaten` -> `schreibrechte` dans
//  `app_state_bereich_override` à CHAQUE écriture du blob, sans juger QUI
//  écrit. Le domaine « plan » (où vivent `einsatzleiter` et `teamleiter`,
//  `src/lib/roles.js:922`) peut écrire `app:stammdaten`
//  (`app_state_schreibmatrix`, l.396) — donc un einsatzleiter peut, dans le
//  même JSON qu'il a déjà le droit d'écrire, poser n'importe quel
//  `schreibrechte` et s'accorder (ou accorder à qui il veut) n'importe quel
//  domaine.
//
//  LA MIGRATION NEUVE (`20261023040000_sim5_schreibrechte_garde_escalade.sql`)
//  ajoute un déclencheur BEFORE qui refuse (42501) un CHANGEMENT de
//  `schreibrechte` si `app_state_drole()` n'est ni `master` ni `chefin`.
//  Une écriture qui ne touche pas `schreibrechte` passe comme avant
//  (`AdressenErfassen`, qui écrit le même blob pour autre chose).
//
//  LES CAS DEMANDÉS (rouge sans la migration, vert avec), plus un cinquième
//  trouvé par le banc lui-même et corrigé avant livraison (voir l'en-tête
//  de la migration) :
//    • einsatzleiter change schreibrechte                      → refusé (42501)
//    • einsatzleiter écrit le blob SANS toucher schreibrechte  → passe
//    • chefin change schreibrechte                             → passe
//    • master change schreibrechte                             → passe
//    • HORS SESSION DISPO (service_role/SQL direct, drole NULL) → passe
//      (la garde se tait, comme app_state_matrix_urteil — sinon ce banc
//      cassait src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js)
//
//  DÉCISIONS DÉLÉGUÉES PAR ISTZEITEN, APRÈS RELECTURE DE LA GARDE :
//    T1 : schreibrechte RETIRÉ (clef absente) ou mis à `null` par un
//         einsatzleiter — déjà refusé par le code (comparaison `jsonb`),
//         désormais PROUVÉ par les cas ③bis/③ter, pas seulement déduit.
//    T2 : la migration avait un `grant execute` superflu, qui contredisait
//         sa propre phrase « aucun grant ne change » — retiré (voir
//         l'en-tête de la migration) ; prouvé absent par le cas ⑨ ci-dessous.
//    T3 : le motif du refus est traduit dans `src/i18n.auto.js`, cinq
//         langues, fin de chaque bloc — prouvé présent par le cas ⑩.
//
//  ÉCRIT, JAMAIS APPLIQUÉ — ni au staging ni en production, qui ne sont
//  jamais contactés par ce banc PGlite.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import i18n from "../../i18n.auto.js";
import { chargerBase, spielen, migrationsListe } from "./_explain.js";

const MIGRATION = "20261023040000_sim5_schreibrechte_garde_escalade.sql";
const AVANT = "20261023030000_sim5_app_state_key_pattern_idx.sql";

const EINSATZLEITER = "00000000-0000-4000-8000-0000000000e1";
const CHEFIN = "00000000-0000-4000-8000-0000000000e2";
const MASTER = "00000000-0000-4000-8000-0000000000e3";

async function commeUtilisateur(db, uid, drole, fn) {
  await db.exec(`
    insert into auth.users (id, email) values ('${uid}', '${drole}@banc.invalid')
      on conflict (id) do nothing;
    insert into public.profiles (id, email, drole, droles) values
      ('${uid}', '${drole}@banc.invalid', '${drole}', '{}')
      on conflict (id) do update set drole = excluded.drole;
  `);
  await db.exec("set role authenticated");
  await db.query("select set_config('request.jwt.claims', $1, false)", [
    JSON.stringify({ sub: uid, role: "authenticated" }),
  ]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
  }
}

// Le blob ancien (déjà posé, hors policy, comme le fait le rattrapage de
// 20261016090000) : un schreibrechte qui N'inclut PAS "lohn" pour
// einsatzleiter — le banc change ensuite précisément ce champ.
const BLOB_AVANT = JSON.stringify({
  schreibrechte: { plan: ["einsatzleiter", "teamleiter"] },
  adresse: { strasse: "Alte Straße 1" },
});

// Posé comme MASTER (authenticated + RLS réelle) : réaliste — la toute
// première pose de schreibrechte est elle-même un acte de Direction — et
// ça marche aussi bien SANS la migration neuve (le déclencheur n'existe pas
// encore) que AVEC (master passe la garde).
async function poserBlobAncien(db) {
  await commeUtilisateur(db, MASTER, "master", () =>
    db.query(
      `insert into public.app_state (key, value) values ('app:stammdaten', $1)
         on conflict (key) do update set value = excluded.value`,
      [BLOB_AVANT]
    )
  );
}

async function ecrireBlob(db, uid, drole, valeurJson) {
  return commeUtilisateur(db, uid, drole, () =>
    db.query(`update public.app_state set value = $1 where key = 'app:stammdaten'`, [valeurJson])
  );
}

describe("garde escalade schreibrechte — ROUGE (sans la migration neuve)", () => {
  let db;
  beforeAll(async () => {
    db = await chargerBase({ jusquA: AVANT });
    await db.exec("reset role");
    await poserBlobAncien(db);
  });

  it("① SANS la garde, einsatzleiter changeant schreibrechte PASSE (c'est le trou)", async () => {
    const neuf = JSON.stringify({
      schreibrechte: { plan: ["einsatzleiter", "teamleiter"], lohn: ["einsatzleiter"] },
      adresse: { strasse: "Alte Straße 1" },
    });
    await expect(ecrireBlob(db, EINSATZLEITER, "einsatzleiter", neuf)).resolves.toBeTruthy();
    const r = await db.query(
      `select value::jsonb -> 'schreibrechte' -> 'lohn' as lohn from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].lohn, "l'escalade a bien été écrite, faute de garde").toEqual(["einsatzleiter"]);
    // on remet le blob d'origine pour ne pas fausser le reste du describe
    await db.exec("reset role");
    await poserBlobAncien(db);
  });
});

describe("garde escalade schreibrechte — VERT (avec la migration neuve)", () => {
  let db;
  beforeAll(async () => {
    db = await chargerBase({ jusquA: AVANT });
    await spielen(db, MIGRATION);
    await spielen(db, MIGRATION); // rejouable deux fois de suite
    await db.exec("reset role");
    await poserBlobAncien(db);
  });

  it("② la migration est bien dans la liste, après l'index préfixe", async () => {
    const liste = migrationsListe();
    expect(liste).toContain(MIGRATION);
    expect(liste.indexOf(MIGRATION)).toBeGreaterThan(liste.indexOf(AVANT));
  });

  it("③ einsatzleiter qui change schreibrechte est REFUSÉ en 42501", async () => {
    await db.exec("reset role");
    await poserBlobAncien(db);
    const neuf = JSON.stringify({
      schreibrechte: { plan: ["einsatzleiter", "teamleiter"], lohn: ["einsatzleiter"] },
      adresse: { strasse: "Alte Straße 1" },
    });
    await expect(ecrireBlob(db, EINSATZLEITER, "einsatzleiter", neuf)).rejects.toMatchObject({
      code: "42501",
      message: expect.stringMatching(/Schreibrechte ändert nur/),
    });
    await db.exec("reset role");
    const r = await db.query(
      `select value::jsonb -> 'schreibrechte' -> 'lohn' as lohn from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].lohn, "rien n'a été écrit : le refus a annulé toute la ligne").toBeNull();
  });

  it("③bis einsatzleiter qui RETIRE schreibrechte (clef absente du JSON) est REFUSÉ en 42501 — décision T1 (Istzeiten)", async () => {
    await db.exec("reset role");
    await poserBlobAncien(db);
    // la clef schreibrechte n'existe plus du tout : v_recht_neu devient NULL
    // (jsonb -> sur une clef absente), distinct de l'ancien schreibrechte non vide.
    const neuf = JSON.stringify({ adresse: { strasse: "Alte Straße 1" } });
    await expect(ecrireBlob(db, EINSATZLEITER, "einsatzleiter", neuf)).rejects.toMatchObject({
      code: "42501",
      message: expect.stringMatching(/Schreibrechte ändert nur/),
    });
    await db.exec("reset role");
    const r = await db.query(
      `select value::jsonb ? 'schreibrechte' as present from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].present, "le retrait n'a pas été écrit : schreibrechte est toujours là").toBe(true);
  });

  it("③ter einsatzleiter qui met schreibrechte à `null` (JSON) est REFUSÉ en 42501 — décision T1 (Istzeiten)", async () => {
    await db.exec("reset role");
    await poserBlobAncien(db);
    // schreibrechte: null est un NULL JSONB (present, typeof 'null'), distinct
    // du SQL NULL ET de l'ancien objet non vide : les deux comptent comme un
    // changement, pas seulement l'absence de clef testée en ③bis.
    const neuf = JSON.stringify({ schreibrechte: null, adresse: { strasse: "Alte Straße 1" } });
    await expect(ecrireBlob(db, EINSATZLEITER, "einsatzleiter", neuf)).rejects.toMatchObject({
      code: "42501",
      message: expect.stringMatching(/Schreibrechte ändert nur/),
    });
    await db.exec("reset role");
    const r = await db.query(
      `select value::jsonb -> 'schreibrechte' as sr from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].sr, "le passage à null n'a pas été écrit").not.toBeNull();
  });

  it("④ einsatzleiter qui écrit le blob SANS toucher schreibrechte PASSE toujours (AdressenErfassen)", async () => {
    await db.exec("reset role");
    await poserBlobAncien(db);
    const neuf = JSON.stringify({
      schreibrechte: { plan: ["einsatzleiter", "teamleiter"] }, // identique, non touché
      adresse: { strasse: "Neue Straße 42" },
    });
    await expect(ecrireBlob(db, EINSATZLEITER, "einsatzleiter", neuf)).resolves.toBeTruthy();
    await db.exec("reset role");
    const r = await db.query(
      `select value::jsonb -> 'adresse' -> 'strasse' as rue from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].rue, "AdressenErfassen n'est pas bloqué").toBe("Neue Straße 42");
  });

  it("⑤ chefin qui change schreibrechte PASSE", async () => {
    await db.exec("reset role");
    await poserBlobAncien(db);
    const neuf = JSON.stringify({
      schreibrechte: { plan: ["einsatzleiter", "teamleiter"], lohn: ["chefin"] },
      adresse: { strasse: "Alte Straße 1" },
    });
    await expect(ecrireBlob(db, CHEFIN, "chefin", neuf)).resolves.toBeTruthy();
    await db.exec("reset role");
    const r = await db.query(
      `select value::jsonb -> 'schreibrechte' -> 'lohn' as lohn from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].lohn).toEqual(["chefin"]);
  });

  it("⑥ master qui change schreibrechte PASSE", async () => {
    await db.exec("reset role");
    await poserBlobAncien(db);
    const neuf = JSON.stringify({
      schreibrechte: { plan: ["einsatzleiter", "teamleiter"], lohn: ["master"] },
      adresse: { strasse: "Alte Straße 1" },
    });
    await expect(ecrireBlob(db, MASTER, "master", neuf)).resolves.toBeTruthy();
    await db.exec("reset role");
    const r = await db.query(
      `select value::jsonb -> 'schreibrechte' -> 'lohn' as lohn from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].lohn).toEqual(["master"]);
  });

  it("⑦ la migration se rejoue une troisième fois sans erreur (idempotence du déclencheur)", async () => {
    await db.exec("reset role");
    await expect(spielen(db, MIGRATION)).resolves.not.toThrow();
  });

  it("⑧ HORS SESSION DISPO (pas de JWT), la garde se tait — comme app_state_matrix_urteil : un écrit direct passe", async () => {
    // Même geste que le cas ④ qui a fait rougir ce banc avant correction :
    // `db.query` direct, sans `set role authenticated`, sans
    // `request.jwt.claims` — exactement ce que fait
    // src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js
    // (cas ④) par un rôle superutilisateur sans session Dispo.
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    const d = await db.query("select public.app_state_drole() as d");
    expect(d.rows[0].d, "aucune session Dispo : app_state_drole() se tait").toBeNull();
    await poserBlobAncien(db);
    const neuf = JSON.stringify({
      schreibrechte: { plan: ["einsatzleiter", "teamleiter"], lohn: ["kraftstoff"] },
      adresse: { strasse: "Alte Straße 1" },
    });
    await expect(
      db.query("update public.app_state set value = $1 where key = 'app:stammdaten'", [neuf])
    ).resolves.toBeTruthy();
    const r = await db.query(
      `select value::jsonb -> 'schreibrechte' -> 'lohn' as lohn from public.app_state where key = 'app:stammdaten'`
    );
    expect(r.rows[0].lohn).toEqual(["kraftstoff"]);
  });

  it("⑨ AUCUN `grant`/`revoke`/`policy` dans le FICHIER de la migration — décision T2 (Istzeiten) : prouvé sur le texte, pas sur les privilèges par défaut", async () => {
    // `information_schema.routine_privileges` montrerait toujours une ligne
    // PUBLIC/EXECUTE pour cette fonction, GRANT ou pas : c'est le privilège
    // par défaut que Postgres pose sur TOUTE fonction neuve (le manifeste
    // d'O4 pour le train 3, §4a, le nomme deja) — mesurer la base ici
    // prouverait le defaut de Postgres, pas ce que CETTE migration a écrit.
    // La preuve qui compte est sur le FICHIER : la phrase de l'en-tête
    // ("aucun grant sur une table ni aucune policy ne change ici") doit
    // être vraie à la lettre.
    const fs = await import("node:fs");
    const texte = fs.readFileSync(
      new URL("../../../supabase/migrations/" + MIGRATION, import.meta.url),
      "utf8"
    );
    const corps = texte.replace(/--.*$/gm, ""); // les commentaires PEUVENT nommer "grant" en le racontant
    expect(corps, "aucun grant dans le corps SQL").not.toMatch(/\bgrant\b/i);
    expect(corps, "aucun revoke dans le corps SQL").not.toMatch(/\brevoke\b/i);
    expect(corps, "aucune policy dans le corps SQL").not.toMatch(/\bpolicy\b/i);
  });

  it("⑩ le motif du refus a sa traduction dans i18n.auto.js, dans les cinq langues — décision T3 (Istzeiten)", async () => {
    const MOTIF = "Schreibrechte ändert nur Geschäftsführung oder Administrator";
    for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
      expect(i18n[langue], `le bloc ${langue} existe`).toBeTruthy();
      expect(i18n[langue][MOTIF], `traduction ${langue} absente`).toBeTruthy();
    }
  });
});
