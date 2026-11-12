// ============================================================
//  SIM5 — la séquence COMPLÈTE du train 3 (7 migrations) PUIS du train 4
//  (3 migrations), jouée deux fois de suite sur PGlite.
//
//  CONSIGNE DU COORDINATEUR : prouver qu'aucune des dix ne casse l'autre,
//  et que l'ENSEMBLE est rejouable — pas seulement chaque migration prise
//  seule (ce que les bancs propres à chaque ligne prouvent déjà :
//  sim5-o4-migrationen-zweimal-pglite.test.js pour les six d'O4,
//  app-state-key-pattern-idx-pglite.test.js et
//  schreibrechte-garde-escalade-pglite.test.js pour les deux de
//  korrektur-perf). Ce banc-ci teste l'INTERACTION : la même séquence,
//  dans l'ordre de pose, deux fois de suite, sur la même base.
//
//  LES DIX, DANS L'ORDRE D'APPLICATION (noms strictement croissants) :
//    TRAIN 3 (origin/sim5/train-3-compo, déjà au dépôt de cette branche) :
//      1. 20261022220000 (O4)        — retire la FK baustellen_loeschungen
//      2. 20261022221000 (O4)        — push_uhr_ticken, garde anti-chevauchement
//      3. 20261022223000 (O4)        — glocke_empfaenger/senden, push_faellige_beanspruchen
//      4. 20261022224000 (O4)        — push_probe_anfordern part tout de suite
//      5. 20261022233000 (Istzeiten) — matrice += azkkorrektur, lohnsonderfall (lohn)
//      6. 20261023000000 (O4)        — notification_upsert, idempotence de sens
//      7. 20261023001500 (O6)        — matrice += nachfassen (qm), posée sur mot de le propriétaire
//    TRAIN 4 (rapportées ici depuis leurs branches propres, OCTET POUR OCTET,
//    pour que CE banc puisse les rejouer ensemble — voir le commit) :
//      8. 20261023002000 (O4, sim5/korrektur-o4) — glocke_senden : plus de
//         quelle_id inventé (redéfinit la fonction posée par la n° 3,
//         APRÈS elle dans l'ordre — la fonction finit dans SON état)
//      9. 20261023030000 (korrektur-perf) — index text_pattern_ops sur app_state.key
//     10. 20261023040000 (korrektur-perf) — garde BEFORE contre l'escalade schreibrechte
//
//  ⚠ FICHIER DE TEST SEULEMENT. Les dix migrations existent déjà chacune
//  sur sa propre branche (ou, pour la n° 8, copiée ici depuis
//  sim5/korrektur-o4, vérifiée octet pour octet par le commit) ; AUCUNE
//  n'est appliquée à un staging ou une production par ce fichier, qui ne
//  s'y connecte jamais.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { chargerBase, spielen, migrationsListe } from "./_explain.js";

const AVANT = "20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql";

const SEQUENCE = [
  "20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql",
  "20261022221000_sim5_push_uhr_ticken_ohne_stau.sql",
  "20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql",
  "20261022224000_sim5_push_probe_geht_sofort.sql",
  "20261022233000_istzeiten_azk_sonderfall_schreibmatrix.sql",
  "20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql",
  "20261023001500_sim5_o6_nachfassen_in_der_rechtematrix.sql",
  "20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql",
  "20261023030000_sim5_app_state_key_pattern_idx.sql",
  "20261023040000_sim5_schreibrechte_garde_escalade.sql",
];

/** Tout ce que les dix migrations touchent, relevé une fois, comparé entre
 *  les deux passages. Les FONCTIONS par leur corps exact
 *  (pg_get_functiondef), pas seulement « elle existe ». */
async function signature(db) {
  const fns = await db.query(`
    select p.proname, pg_get_functiondef(p.oid) as def
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname = any($1)
     order by p.proname, p.oid
  `, [["push_uhr_ticken", "glocke_empfaenger", "glocke_senden",
       "push_faellige_beanspruchen", "push_probe_anfordern",
       "notification_upsert", "app_state_schreibrechte_garde"]]);
  const fk = await db.query(`
    select 1 from pg_constraint where conname = 'baustellen_loeschungen_baustelle_id_fkey'
  `);
  const idx = await db.query(`
    select indexdef from pg_indexes where indexname = 'app_state_key_prefix_idx'
  `);
  const trg = await db.query(`
    select tgname from pg_trigger where tgname = 'app_state_schreibrechte_garde_trg'
  `);
  const matrice = await db.query(`
    select grundschluessel, bereich from public.app_state_schreibmatrix
     where grundschluessel in ('state:azkkorrektur', 'state:lohnsonderfall', 'state:nachfassen')
     order by grundschluessel, bereich
  `);
  const standard = await db.query(`
    select drole from public.app_state_bereich_standard where bereich = 'nachfassen' order by drole
  `);
  return {
    fns: fns.rows.map((r) => ({ nom: r.proname, def: r.def })),
    fkEncorePresente: fk.rows.length > 0,
    index: idx.rows.map((r) => r.indexdef),
    trigger: trg.rows.map((r) => r.tgname),
    matrice: matrice.rows,
    standard: standard.rows.map((r) => r.drole),
  };
}

let db;
let sigApres1, sigApres2;

beforeAll(async () => {
  db = await chargerBase({ jusquA: AVANT, droitsTable: true });

  // PASSAGE 1 : la séquence complète, dans l'ordre.
  for (const f of SEQUENCE) {
    try {
      await spielen(db, f);
    } catch (e) {
      throw new Error(`passage 1, migration "${f}" : ${e.message}`, { cause: e });
    }
  }
  sigApres1 = await signature(db);

  // PASSAGE 2 : EXACTEMENT la même séquence, à la suite, sur LA MÊME base
  // (pas une base neuve) — c'est le cas qui casserait si une migration de
  // la séquence supposait ne jamais être rejouée APRÈS une suivante.
  for (const f of SEQUENCE) {
    try {
      await spielen(db, f);
    } catch (e) {
      throw new Error(`passage 2, migration "${f}" : ${e.message}`, { cause: e });
    }
  }
  sigApres2 = await signature(db);
});

describe("train 3 (7) + train 4 (3), jouées à la suite, deux fois", () => {
  it("① les dix sont bien dans supabase/migrations/, dans l'ordre déclaré", () => {
    const liste = migrationsListe();
    for (const f of SEQUENCE) expect(liste, `${f} manquant`).toContain(f);
    const indices = SEQUENCE.map((f) => liste.indexOf(f));
    for (let i = 1; i < indices.length; i++) {
      expect(indices[i], `${SEQUENCE[i]} doit venir après ${SEQUENCE[i - 1]}`).toBeGreaterThan(indices[i - 1]);
    }
  });

  it("② les dix s'appliquent une première fois, dans l'ordre, sans erreur", () => {
    // Garanti par le beforeAll (il aurait levé) ; cette clause documente
    // le fait comme un résultat nommé, pas seulement un setup silencieux.
    expect(sigApres1.fns.length, "les sept fonctions attendues existent").toBe(7);
  });

  it("③ et la séquence COMPLÈTE se rejoue une seconde fois, à la suite, sans erreur", () => {
    expect(sigApres2.fns.length).toBe(7);
  });

  it("④ le corps de CHAQUE fonction touchée est identique après le second passage (pg_get_functiondef)", () => {
    expect(sigApres2.fns).toEqual(sigApres1.fns);
  });

  it("⑤ la n° 8 (O4, train 4) a bien le DERNIER mot sur glocke_senden : plus de quelle_id inventé", () => {
    const senden = sigApres2.fns.find((f) => f.nom === "glocke_senden");
    expect(senden, "glocke_senden existe").toBeTruthy();
    expect(senden.def, "la clef inventée (nx-<uuid>) a disparu").not.toMatch(/'nx-'\s*\|\|/);
    expect(senden.def, "l'idempotence de sens (n° 8) est bien celle posée en dernier").toMatch(/x\.quelle_id is null/);
  });

  it("⑥ la FK retirée par la n° 1 ne revient pas au second passage", () => {
    expect(sigApres1.fkEncorePresente, "absente après le 1er passage").toBe(false);
    expect(sigApres2.fkEncorePresente, "absente après le 2nd passage aussi").toBe(false);
  });

  it("⑦ l'index de la n° 9 et le déclencheur de la n° 10 existent tous les deux, et ne se gênent pas", () => {
    expect(sigApres2.index).toHaveLength(1);
    expect(sigApres2.index[0]).toMatch(/text_pattern_ops/);
    expect(sigApres2.trigger).toEqual(["app_state_schreibrechte_garde_trg"]);
  });

  it("⑧ la matrice porte les trois lignes neuves (n° 5 et n° 7), une seule fois chacune malgré le rejeu", () => {
    expect(sigApres2.matrice).toEqual([
      { grundschluessel: "state:azkkorrektur", bereich: "lohn" },
      { grundschluessel: "state:lohnsonderfall", bereich: "lohn" },
      { grundschluessel: "state:nachfassen", bereich: "nachfassen" },
    ]);
    expect(sigApres2.standard.sort()).toEqual(["chefin", "master", "qm"]);
  });

  it("⑨ aucune ligne de matrice n'a doublé au second passage (on conflict do nothing tient sur DIX migrations, pas juste sur une)", () => {
    expect(sigApres1.matrice).toEqual(sigApres2.matrice);
    expect(sigApres1.standard).toEqual(sigApres2.standard);
  });

  it("⑩ la garde de la n° 10 (schreibrechte) fonctionne encore après tout ce rejeu — pas qu'elle existe, qu'elle REFUSE", async () => {
    const EINSATZLEITER = "00000000-0000-4000-8000-0000000000f1";
    await db.exec(`
      insert into auth.users (id, email) values ('${EINSATZLEITER}', 'f1@banc.invalid')
        on conflict (id) do nothing;
      insert into public.profiles (id, email, drole, droles) values
        ('${EINSATZLEITER}', 'f1@banc.invalid', 'einsatzleiter', '{}')
        on conflict (id) do update set drole = excluded.drole;
      insert into public.app_state (key, value) values
        ('app:stammdaten', '{"schreibrechte":{"plan":["einsatzleiter"]}}')
        on conflict (key) do update set value = excluded.value;
    `);
    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claims', $1, false)",
      [JSON.stringify({ sub: EINSATZLEITER, role: "authenticated" })]);
    let erreur = null;
    try {
      await db.query(
        `update public.app_state set value = $1 where key = 'app:stammdaten'`,
        ['{"schreibrechte":{"plan":["einsatzleiter"],"lohn":["einsatzleiter"]}}']
      );
    } catch (e) { erreur = e; }
    finally { await db.exec("reset role"); }
    expect(erreur, "toujours refusé en 42501 après tout ce rejeu").toBeTruthy();
    expect(erreur.code).toBe("42501");
  });
});
