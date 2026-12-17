// ============================================================
//  M10-A16c (04.12) intégration 6 — DÉCISION M10 108 : les inverses de l'intégration 5 qui rétablissent un corps que
//  l'intégration 6 repose plus tard REFUSENT 55000 tant que ce corps porte une marque de l'int6 (« -- lot T17 »,
//  « -- lot T1-greffe », « -- lot T14 ») ; sans ces marques, ils font ce qu'ils faisaient hier.
//  PGlite, TOUTE la chaîne de migrations dans l'ordre de pose (aucune exclue), clés absentes. Aucune donnée de personne ni de paie.
//  Pour chaque inverse : ① chaîne entière → 55000 (message « intégration 6 »), le corps en place inchangé ;
//  ② après les inverses de l'int6 qui reposent ce corps (ordre inverse strict) → l'inverse passe ; le corps rendu ne porte plus
//  aucune marque de l'int6 ; ③ re-aller (les migrations rejouées) = les corps des fichiers.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const inv = (n) => lies(`supabase/rollback/${n}_inverse.sql`);
const mig = (n) => lies(`supabase/migrations/${n}.sql`);
const MARKEN = ["-- lot T17", "-- lot T1-greffe", "-- lot T14"];
const hatMarke = (t) => MARKEN.some((m) => t.includes(m));

// inverse de l'int5 → [fonction rétablie, inverses de l'int6 à jouer d'abord (ordre inverse strict), migrations à rejouer au re-aller]
const FAELLE = {
  "20261204200400_netz_schritt_ende": { f: "netz_motor_ticken", vorher: ["20261204201990_netz_schritt_ende_greffe", "20261204201950_netz_verantwortung_motor"] },
  "20261204200230_netz_motor_t2": { f: "netz_motor_fakt_da", vorher: ["20261204201990_netz_schritt_ende_greffe"] },
  "20261204100000_netz_signal_schwelle": { f: "netz_motor_aktion_anlegen", vorher: ["20261204201990_netz_schritt_ende_greffe"] },
  "20261204200000_netz_geld_stufe1": { f: "netz_motor_stufe", vorher: ["20261204200320_netz_stufe3_vorschlag", "20261204200310_netz_kunde_stufe3"] },
};

let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
const body = async (f) => (await eins("select string_agg(p.prosrc, E'\\n--\\n' order by p.oid) s from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1", [f])).s;

// rot-o (11.12, PIN) : + 20261208034000/034100 (Zwilling « mein Fokus » : exigent 201990, 20261207210500 et netz_schritt_profil_offen des lots écartés de ce monde) — elles sortent avec eux, ajout de liste comme 162200f00f / 6c08d235ae ; aucune assertion touchée
beforeAll(async () => { db = await weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", "20261213120000_zwilling_alle_sinne.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261214120700_autopilot_nk_netz.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql"] }); }, 1_800_000);   // PROFIL (06.12) lot 1 : sans 20261206120500 (repose ticken et ausfuehren après l'intégration 6, en dépend ; jugée par netz-profil-empfang-1206-pglite) — assertions inchangées (hier : weltAufbauen())   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // N1 (13.12, ordre Z1) : + 20261213120000, qui repose netz_motor_stufe après l'intégration 6 (même raison que 110300 ; ajout de liste)   // Z1 fusion : + 20261213122000 (rouge-t4, repose netz_motor_stufe après 120000 ; présente sur la fusion)   // C8 17.12 : sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps comparés ici)
afterAll(async () => { await db?.close(); });

describe("décision M10 108 : inverses de l'intégration 5 gardés contre l'effacement des lignes de l'intégration 6", () => {
  for (const [n, { f, vorher }] of Object.entries(FAELLE)) {
    it(`${n}⁻¹ (${f}) : 55000 dans la chaîne entière ; passe après ${vorher.map((v) => v.slice(8, 14)).join(", ")}⁻¹ ; re-aller`, async () => {
      const jetzt = await body(f);
      expect(hatMarke(jetzt), "le corps en place porte une marque de l'int6").toBe(true);
      await db.exec("begin");
      try {
        await expect(db.exec(inv(n))).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("intégration 6") });
      } finally { await db.exec("rollback"); }
      expect(await body(f)).toBe(jetzt);   // ① rien n'a changé
      await db.exec("begin");
      try {
        for (const v of vorher) await db.exec(inv(v));   // ② l'int6 d'abord, ordre inverse strict
        await db.exec(inv(n));
        expect(hatMarke(await body(f)), "plus aucune marque de l'int6").toBe(false);
        await db.exec(mig(n));   // ③ re-aller, dans l'ordre de pose
        for (const v of [...vorher].reverse()) await db.exec(mig(v));
        expect(await body(f)).toBe(jetzt);
      } finally { await db.exec("rollback"); }
    }, 600_000);
  }
});
