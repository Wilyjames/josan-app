// ============================================================
//  M10-A16 (04.12) intégration 6 — 20261204201950_netz_verantwortung_motor.sql : LES 3 LIGNES « -- lot T17 » DU MOTEUR
//  (texte exact : _verantwortung-motor.js, MOTOR_ZEILEN) et la ligne T17 de netz_eskalation_ketten, sur les DERNIERS corps en
//  vigueur dans l'ordre de pose. PGlite, monde entier (toutes les migrations). Aucune donnée de personne, aucune donnée de paie.
//   ① le fichier : ticken = corps 200400 + 2 lignes T17 (mitMotorZeilen), ausfuehren = corps 20261202000400 + 1 ligne, ketten =
//      corps 201900 + la ligne T17 de 201320 (après la boucle) — À L'OCTET ; aucune autre ligne ; posé = le fichier
//   ② le moteur a ses lignes (netz_verantwortung_motor() vrai) ; clé AUS : marques '{}', ketten() = la réponse de 201900
//   ③ inverse : 55000 sous la clé ; rend les trois corps d'avant à l'octet ; l'inverse de 201320 refuse tant que 201950 est là,
//      passe après ; re-aller = le fichier ; droits gardés (service_role seul)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { mitMotorZeilen, MOTOR_ZEILEN } from "./_verantwortung-motor.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const T1 = lies("supabase/migrations/20261204200400_netz_schritt_ende.sql");
const P400 = lies("supabase/migrations/20261202000400_netz_perf_lauf.sql");
const AUSF = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261204200800_netz_signal_kanal.sql")) ? lies("supabase/migrations/20261204200800_netz_signal_kanal.sql") : P400;   // M10-A16c (04.12, décision M10 96) : le DERNIER corps de netz_motor_ausfuehren avant 201950 = 200800 (T6b : 000400 + 18 lignes « -- lot t6b ») s'il est là (hier : 000400)
const DECKEL = lies(fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261204201910_netz_eskalation_ablauf.sql")) ? "supabase/migrations/20261204201910_netz_eskalation_ablauf.sql" : "supabase/migrations/20261204201900_netz_eskalation_deckel.sql");   // M10-A16b (04.12) : le DERNIER corps de ketten avant 201950 = 201910 (A1b) s'il est là (hier : 201900)
const T17 = lies("supabase/migrations/20261204201320_netz_verantwortung.sql");
const MIG = lies("supabase/migrations/20261204201950_netz_verantwortung_motor.sql");
const INV = lies("supabase/rollback/20261204201950_netz_verantwortung_motor_inverse.sql");
const INV17 = lies("supabase/rollback/20261204201320_netz_verantwortung_inverse.sql");
const CLE = "zwilling:eskalation_verantwortung_1204";
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); if (i < 0) return null; const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const KETTEN_ZEILE = T17.split("\n").find((z) => z.includes("public.netz_verantwortung_marken();") && z.includes("-- lot T17"));
const mitKettenZeile = (src) => { const a = "\n  end loop;\n  return v;\nend;\n"; expect(src.split(a).length).toBe(2); return src.replace(a, `\n  end loop;\n${KETTEN_ZEILE}\n  return v;\nend;\n`); };
const SIG = { netz_motor_ticken: "public.netz_motor_ticken()", netz_motor_ausfuehren: "public.netz_motor_ausfuehren(uuid,text)", netz_eskalation_ketten: "public.netz_eskalation_ketten()" };
const VORHER = { netz_motor_ticken: korpus(T1, "netz_motor_ticken"), netz_motor_ausfuehren: korpus(AUSF, "netz_motor_ausfuehren"), netz_eskalation_ketten: korpus(DECKEL, "netz_eskalation_ketten") };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(f) { await db.exec("begin"); try { await f(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  // C1 (17.12) : + 20261216400100 (ADAPT-JUMEAU-2 réécrit en place la borne « nr < 8 » de netz_motor_ticken) — monde sans elle, assertions inchangées
  db = await weltAufbauen({ ohne: ["20261208034000_zwilling_mein_fokus.sql", "20261216400100_jumeau_nr_grenze.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201990_netz_schritt_ende_greffe.sql", "20261214120900_netz_wortliste_schnell.sql"] });   // M40-T1G (04.12) lot T1-greffe : le lot 201950 tel que livré — 201990 repose ticken = 201950 + lignes « -- lot T1-greffe » (prouvé par netz-schritt-ende-greffe-1204-pglite) (hier : weltAufbauen())   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // REPRISE-L (15.12) : + 20261214120900 (lenteur, en prod 15.12 01:22Z : repose netz_eskalation_ketten après 201950, seule l'empreinte A1b change ; 121100 exige ses corps et ne pose rien sans elle) — ajout de liste, assertions inchangées
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier 201950", () => {
  it("chaque corps = le DERNIER corps en vigueur + les seules lignes « -- lot T17 », à l'octet ; posé = le fichier", async () => {
    expect(korpus(MIG, "netz_motor_ticken")).toBe(mitMotorZeilen("netz_motor_ticken", VORHER.netz_motor_ticken));
    expect(korpus(MIG, "netz_motor_ausfuehren")).toBe(mitMotorZeilen("netz_motor_ausfuehren", VORHER.netz_motor_ausfuehren));
    expect(korpus(MIG, "netz_eskalation_ketten")).toBe(mitKettenZeile(VORHER.netz_eskalation_ketten));
    for (const f of Object.keys(SIG)) {
      const neu = korpus(MIG, f).split("\n"); const alt = new Set(VORHER[f].split("\n"));
      const plus = neu.filter((z) => !alt.has(z));
      expect(plus.length, f).toBe({ netz_motor_ticken: 2, netz_motor_ausfuehren: 1, netz_eskalation_ketten: 1 }[f]);
      expect(plus.every((z) => z.includes("-- lot T17")), f).toBe(true);
      expect(neu.filter((z) => !z.includes("-- lot T17")).join("\n"), f).toBe(VORHER[f]);
      expect(await body(f), f).toBe(korpus(MIG, f));
    }
    expect(MOTOR_ZEILEN.every((z) => MIG.includes(z.zeile))).toBe(true);
    expect(/\bdelete\b|\bdrop\s+table\b|\btruncate\b/i.test(MIG.replace(/--[^\n]*/g, ""))).toBe(false);
  });
  it("droits : service_role seul ; definer ; search_path ''", async () => {
    for (const s of Object.values(SIG)) {
      const d = await eins("select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n, has_function_privilege('service_role', p.oid, 'execute') r from pg_proc p where p.oid = $1::regprocedure", [s]);
      expect(d, s).toEqual({ d: true, c: ["search_path=\"\""], a: false, n: false, r: true });
    }
  });
});

describe("② le moteur a ses lignes ; clé AUS = hier", () => {
  it("netz_verantwortung_motor() vrai ; clé absente / aus : marques '{}', netz_verantwortung_an() faux ; ketten() = la réponse du corps 201900", async () => {
    expect((await eins("select public.netz_verantwortung_motor() r")).r).toBe(true);
    for (const w of [undefined, "aus", "AN"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect((await eins("select public.netz_verantwortung_an() r")).r, String(w)).toBe(false);
      expect((await eins("select public.netz_verantwortung_marken() r")).r, String(w)).toEqual({});
      const jetzt = (await eins("select public.netz_eskalation_ketten() r")).r;
      await imTx(async () => {
        await db.exec(INV);
        expect((await eins("select public.netz_eskalation_ketten() r")).r, String(w)).toEqual(jetzt);
      });
    }
    await ohne(CLE);
  });
});

describe("③ inverse", () => {
  it("55000 sous la clé ; rend les corps d'avant à l'octet ; 201320⁻¹ refuse avant, passe après ; re-aller = le fichier", async () => {
    await schalter({ [CLE]: "an" });
    await imTx(async () => { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); });
    await ohne(CLE);
    await imTx(async () => { await expect(db.exec(INV17)).rejects.toMatchObject({ code: "55000" }); });   // le moteur appelle encore la fonction de T17
    await imTx(async () => {
      await db.exec(INV);
      for (const f of Object.keys(SIG)) expect(await body(f), f).toBe(VORHER[f]);
      expect((await eins("select public.netz_verantwortung_motor() r")).r).toBe(false);
      for (const s of Object.values(SIG)) expect((await eins("select has_function_privilege('authenticated', $1::regprocedure, 'execute') a, has_function_privilege('service_role', $1::regprocedure, 'execute') s", [s])), s).toEqual({ a: false, s: true });
      await db.exec("savepoint s17");
      await db.exec(INV17);   // l'inverse de T17 passe une fois les lignes du moteur retirées
      expect(await body("netz_eskalation_ketten"), "R1 (M40-R2 §15) : retrait de T17 seul").toBe(VORHER.netz_eskalation_ketten);   // M10-A16c (04.12) : 201950⁻¹ puis 201320⁻¹ → ketten = le corps de 201910 À L'OCTET (201900 / 201910 gardées) (hier : non vérifié)
      await db.exec("rollback to savepoint s17");
      await db.exec(INV);   // rejouable
      await db.exec(MIG);   // re-aller
      for (const f of Object.keys(SIG)) expect(await body(f), f).toBe(korpus(MIG, f));
    });
  }, 600_000);
});
