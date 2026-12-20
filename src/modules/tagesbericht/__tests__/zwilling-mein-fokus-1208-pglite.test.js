// ============================================================
//  M3 hotfix (08.12) — « MEIN DIGITALER ZWILLING · FOKUS » : 20261208034000 (clé zwilling:mein_fokus_1208). PGlite.
//  Le défaut : un Vorgang du moteur garde le `traeger` FIGÉ à son ouverture ; netz_schritt_ende_meine le montre à ce porteur
//  d'un jour pour toujours (Fuhrpark, Tank… chez « Buchhaltung »), et le porteur d'aujourd'hui ne le voit pas.
//   ① le fichier : sans les lignes « -- lot MF », les deux corps = ceux de 20261207210500 ; l'inverse les rend ; 0 DELETE
//   ② clé AUS (absente, « aus », « AN », « true ») : prosrc sans les lignes = 20261207210500 ; la liste d'hier (porteur figé)
//   ③ clé AN : la liste suit le porteur DU JOUR de la fonction de l'étape (titulaire ; remplaçant D1 les jours ouvrés) ;
//      profil / parties inchangés ; `via` et `funktion` ; « Erledigt » du porteur du jour ; un tiers : 42501
//   ④ inverse : 55000 sous la clé AN ; puis les corps de 20261207210500 (md5), les trois aides retirées ; la migration rejouable
//  DONNÉES INVENTÉES (comptes de banc _welt.js), aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261208034000_zwilling_mein_fokus.sql";
const CLE = "zwilling:mein_fokus_1208";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const SP = lies("supabase/migrations/20261207210500_netz_schritt_profil.sql");
const MIG2 = lies("supabase/migrations/20261208034100_zwilling_mein_fokus_profil_aktiv.sql");
const INV2 = lies("supabase/rollback/20261208034100_zwilling_mein_fokus_profil_aktiv_inverse.sql");
const sub = (k) => KONTEN[k].sub;
const md5 = (x) => crypto.createHash("md5").update(x).digest("hex");
const ohneMF = (s) => s.split("\n").filter((l) => !l.includes("-- lot MF")).join("\n");
const FUNKTIONEN = ["netz_schritt_erledigt(uuid)", "netz_schritt_ende_meine()"];
const KOERPER = `select coalesce(jsonb_object_agg(p.oid::regprocedure::text, p.prosrc), '{}'::jsonb) r from pg_proc p
  where p.oid in (${FUNKTIONEN.map((f) => `'public.${f}'::regprocedure`).join(", ")})`;
const SP_ABSCHNITT = (() => {
  const a = SP.indexOf("-- ⑦ « Erledigt » du porteur");
  const ENDE = "grant execute on function public.netz_schritt_ende_meine() to authenticated, service_role;";
  return SP.slice(a, SP.indexOf(ENDE) + ENDE.length);
})();
/** prosrc d'une fonction tel que le fichier le pose (entre « as $$ » et « $$; »). */
const prosrc = (text, fn) => { const i = text.indexOf(`create or replace function public.${fn}(`); const a = text.indexOf("as $$", i) + 5; return text.slice(a, text.indexOf("\n$$;", a) + 1); };

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const eins = async (sql, p) => (await q(sql, p))[0];
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, schalter, ohne };
};

/** [id, étapes] — la fonction de l'étape 1 décide (catalogue) ; mf_profil : étape à profil (lot 1). */
const ABLAEUFE = [
  ["mf_fuhrpark", [{ nr: 1, funktion_id: "lager_fuhrpark", titel: "Fuhrpark: TÜV terminieren", frist_werktage: 2 },
    { nr: 2, funktion_id: "lager_fuhrpark", titel: "Versicherung prüfen", frist_werktage: 2 }]],
  ["mf_tank", [{ nr: 1, funktion_id: "tank_ln", titel: "Tankverlauf kontrollieren", frist_werktage: 2 }]],
  ["mf_eigen", [{ nr: 1, funktion_id: "verwaltung", titel: "Eigene Aufgabe", frist_werktage: 2 }]],
  ["mf_profil", [{ nr: 1, funktion_id: "verwaltung", titel: "Antrag prüfen", frist_werktage: 2, profil: "teamleiter" }]],
];

async function seed(db) {
  const H = helfer(db);
  await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", "netz:schritt_ende_1204": "an",
    "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "netz:schritt_profil_1207": "an" });
  await H.q(`insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('lager_fuhrpark', 'Lager & Fuhrpark', 2),
    ('tank_ln', 'Tank & LN', 3), ('einsatzleitung', 'Einsatzleitung', 4) on conflict do nothing`);
  // aujourd'hui : verwaltung ← compte verwaltung ; lager_fuhrpark ← compte fuhrpark ; tank_ln : AUCUN titulaire, remplaçant = kraftstoff
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'lager_fuhrpark', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'tank_ln', 'vertretung', '2026-01-01', 1), (gen_random_uuid(), $4, 'einsatzleitung', 'haupt', '2026-01-01', null)`,
  [sub("verwaltung"), sub("fuhrpark"), sub("kraftstoff"), sub("einsatzleiter")]);
  const klasse = (art, element, fp) => H.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, 'frei', 'Banc MF', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
  for (const [id, schritte] of ABLAEUFE) {
    await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, `Ablauf ${id}`, J(schritte)]);
    await klasse("ablauf", id, id);
    for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
  }
  expect(await H.als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 50, max_glocken_pro_lauf: 50 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) for (const a of ["starten", "schliessen", "weitergeben"]) {
    await H.als("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  }
  await H.q("update public.netz_motor_uhr set an_seit = now() - interval '1 day', echt_seit = now() - interval '1 day', stufen_seit = now() - interval '1 day', letzter_lauf = now(), letzter_modus = 'echt' where id = 1");
}

let ZAEHLER = 0;
/** Un Vorgang ouvert du moteur dont le porteur FIGÉ est le compte verwaltung (le porteur d'un autre jour). */
const neuVorgang = async (db, ablauf, funktion, anlass) => (await helfer(db).eins(`insert into public.netz_motor_vorgaenge
  (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, 1, $2, null, 'motor', $3, $4, current_date + 5, now() - interval '1 hour' + make_interval(secs => $5)) returning id`,
[ablauf, anlass, funktion, sub("verwaltung"), (ZAEHLER += 1)])).id;
const ERL = "select public.netz_schritt_erledigt($1) r";
const MEINE = "select public.netz_schritt_ende_meine() r";

let W; let H; let WERKTAG;
const welt = async (tag) => ({
  fp: await neuVorgang(W, "mf_fuhrpark", "lager_fuhrpark", `${tag}_fp`),
  tank: await neuVorgang(W, "mf_tank", "tank_ln", `${tag}_tank`),
  eigen: await neuVorgang(W, "mf_eigen", "verwaltung", `${tag}_eigen`),
  profil: await neuVorgang(W, "mf_profil", "verwaltung", `${tag}_profil`),
});
const ids = async (k) => { const r = await H.als(k, MEINE); return typeof r === "string" ? r : r.schritte.map((s) => s.vorgang); };
const offenIds = async () => new Set((await H.q("select id from public.netz_motor_vorgaenge where stand = 'offen' and herkunft = 'motor'")).map((x) => x.id));

beforeAll(async () => {
  W = await weltAufbauen();
  await seed(W);
  H = helfer(W);
  WERKTAG = (await H.eins("select (public.tagesbericht_traeger_am('tank_ln', public.tagesbericht_heute()) ->> 'werktag')::boolean r")).r;
}, 900_000);
afterAll(async () => { await W?.close(); });

describe("① le fichier", () => {
  it("sans les lignes « -- lot MF », les deux corps = 20261207210500 ; l'inverse les rend ; 0 DELETE, aucune paie", () => {
    const teil = MIG.slice(MIG.indexOf("-- ⑦ (corps de 20261207210500")).trimEnd();
    const norm = (s) => s.replace("-- ⑦ (corps de 20261207210500 + 1 ligne « -- lot MF ») « Erledigt »", "-- ⑦ « Erledigt »")
      .replace("-- ⑧ (corps de 20261207210500 + 1 ligne « -- lot MF ») mes étapes", "-- ⑧ mes étapes");
    expect(ohneMF(norm(teil))).toBe(SP_ABSCHNITT);
    expect(teil.split("\n").filter((l) => l.includes("-- lot MF :")).length).toBe(2);
    expect(INV).toContain(SP_ABSCHNITT);
    expect(INV).not.toContain("-- lot MF :");
    for (const f of ["netz_schritt_erledigt", "netz_schritt_ende_meine"]) {
      expect(MIG).toContain(md5(prosrc(SP, f)));
      expect(MIG).toContain(md5(prosrc(MIG, f)));
      expect(INV).toContain(md5(prosrc(SP, f)));
      expect(INV).toContain(md5(prosrc(MIG, f)));
    }
    for (const t of [MIG, INV]) {
      const code = t.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\b|\btruncate\b/i);
      expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto|zeitbefund|urlaub_|abwesenheit/i);
    }
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdrop\b/i);
    expect(MIGRATION >= "20261208034000").toBe(true);
  });
});

describe("② clé AUS = l'arbre d'avant", () => {
  it("prosrc sans les lignes « -- lot MF » = le corps de 20261207210500 ; aides fermées à authenticated", async () => {
    const k = (await H.eins(KOERPER)).r;
    expect(ohneMF(k["netz_schritt_erledigt(uuid)"])).toBe(prosrc(SP, "netz_schritt_erledigt"));
    expect(ohneMF(k["netz_schritt_ende_meine()"])).toBe(prosrc(SP, "netz_schritt_ende_meine"));
    expect(md5(k["netz_schritt_erledigt(uuid)"])).toBe(md5(prosrc(MIG, "netz_schritt_erledigt")));
    for (const f of ["zwilling_mein_fokus_an()", "netz_schritt_fokus_traegt(text,uuid)", "netz_schritt_fokus_meine(uuid)"]) {
      expect((await H.eins(`select has_function_privilege('authenticated', 'public.${f}'::regprocedure, 'execute') r`)).r, f).toBe(false);
    }
  });
  it("la liste d'hier : le porteur FIGÉ voit tout, le porteur du jour rien ; « Erledigt » du porteur du jour : 42501", async () => {
    for (const val of [null, "aus", "AN", "true"]) {
      if (val) await H.schalter({ [CLE]: val }); else await H.ohne(CLE);
      const v = await welt(`aus${val || "x"}`.toLowerCase());
      expect(await ids("verwaltung")).toEqual(expect.arrayContaining(Object.values(v)));
      expect(await ids("fuhrpark")).not.toContain(v.fp);
      expect(await ids("kraftstoff")).not.toContain(v.tank);
      expect(await ids("teamleiter")).toContain(v.profil);   // lot SP, inchangé
      const r = await H.als("verwaltung", MEINE);
      expect(Object.keys(r.schritte[0]).sort()).toEqual(["ablauf", "anzahl", "frist", "name", "nr", "titel", "vorgang"]);
      expect(await H.als("fuhrpark", ERL, [v.fp])).toMatch(/^42501 /);
    }
    await H.ohne(CLE);
  });
});

describe("③ clé AN", () => {
  let v;
  beforeAll(async () => { await H.schalter({ [CLE]: "an" }); v = await welt("an1"); }, 120_000);

  it("le porteur figé ne voit plus les étapes des fonctions qui ne sont pas les siennes ; garde les siennes et son profil", async () => {
    const m = await ids("verwaltung");
    expect(m).toEqual(expect.arrayContaining([v.eigen, v.profil]));
    expect(m).not.toContain(v.fp);
    expect(m).not.toContain(v.tank);
  });
  it("le porteur du jour reçoit l'étape de sa fonction (via funktion, nom de la fonction) ; le remplaçant D1 les jours ouvrés", async () => {
    const r = await H.als("fuhrpark", MEINE);
    const z = r.schritte.find((s) => s.vorgang === v.fp);
    expect(z).toMatchObject({ ablauf: "mf_fuhrpark", name: "Ablauf mf_fuhrpark", nr: 1, anzahl: 2, titel: "Fuhrpark: TÜV terminieren", via: "funktion", funktion: "Lager & Fuhrpark" });
    expect(r.schritte.map((s) => s.vorgang)).not.toContain(v.eigen);
    if (WERKTAG) expect(await ids("kraftstoff")).toContain(v.tank);
    else expect(await ids("kraftstoff")).not.toContain(v.tank);   // week-end : D1 ne désigne pas de remplaçant (le titulaire, ici aucun)
  });
  it("profil inchangé (via profil) ; un tiers ne voit rien ; chaque étape ouverte a au plus les mêmes destinataires", async () => {
    const tl = await H.als("teamleiter", MEINE);
    expect(tl.schritte.find((s) => s.vorgang === v.profil)).toMatchObject({ via: "profil", funktion: "Verwaltung" });
    const st = await ids("statistiker");
    for (const id of Object.values(v)) expect(st).not.toContain(id);
    const offen = await offenIds();
    for (const k of ["verwaltung", "fuhrpark", "kraftstoff", "teamleiter", "statistiker"]) for (const id of await ids(k)) expect(offen.has(id)).toBe(true);
  });
  it("« Erledigt » : le porteur du jour ferme ; un tiers 42501 ; le porteur figé et la Leitung comme hier", async () => {
    expect(await H.als("statistiker", ERL, [v.eigen])).toMatch(/^42501 /);
    expect(await H.als("fuhrpark", ERL, [v.fp])).toMatchObject({ vorgang: v.fp, stand: "geschlossen" });
    expect((await H.eins("select geschlossen_von::text r from public.netz_motor_vorgaenge where id = $1", [v.fp])).r).toBe(sub("fuhrpark"));
    expect(await ids("fuhrpark")).not.toContain(v.fp);
    expect(await H.als("verwaltung", ERL, [v.tank])).toMatchObject({ vorgang: v.tank, stand: "geschlossen" });
    expect(await H.als("chefin", ERL, [v.eigen])).toMatchObject({ vorgang: v.eigen, stand: "geschlossen" });
  });
});

describe("⑤ 20261208034100 : le profil ACTIF seulement (les profils secondaires `droles` ne font plus recevoir)", () => {
  it("un compte membre par droles voyait l'étape d'un autre profil ; sous la clé, seul le profil actif la reçoit ; fonction inchangée", async () => {
    await H.schalter({ [CLE]: "an" });
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('mf_fp_profil', 'Ablauf mf_fp_profil', 1, $1) on conflict do nothing`,
      [J([{ nr: 1, funktion_id: "einsatzleitung", titel: "TÜV terminieren", frist_werktage: 2, profil: "fuhrpark" }])]);
    await H.q("update public.profiles set droles = array['statistiker', 'fuhrpark', 'kraftstoff', 'material'] where id = $1", [sub("statistiker")]);
    const id = (await H.eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
      values ('mf_fp_profil', 1, 'mf2', null, 'motor', 'einsatzleitung', $1, current_date + 1, now()) returning id`, [sub("einsatzleiter")])).id;
    // le défaut : membre du profil « fuhrpark » par droles
    expect((await H.eins("select public.netz_schritt_profil_offen($1, 'mf_fp_profil', 1, $2) r", [id, sub("statistiker")])).r).toBe(true);
    expect(await ids("statistiker")).not.toContain(id);
    expect(await ids("fuhrpark")).toContain(id);       // profil actif
    expect(await ids("einsatzleiter")).toContain(id);  // porteur du jour de la fonction
    await H.ohne(CLE);
    expect(await ids("statistiker")).toContain(id);    // AUS : la liste d'avant (membre par droles)
    // l'inverse : 55000 sous la clé ; puis le corps de 034000 ; rejouable ; la migration se repose
    await H.schalter({ [CLE]: "an" });
    await expect(W.exec(INV2)).rejects.toMatchObject({ code: "55000" });
    await H.ohne(CLE);
    await W.exec(INV2);
    expect(md5((await H.eins("select prosrc r from pg_proc where oid = 'public.netz_schritt_fokus_meine(uuid)'::regprocedure")).r)).toBe(md5(prosrc(MIG, "netz_schritt_fokus_meine")));
    await W.exec(INV2);
    await W.exec(MIG2); await W.exec(MIG2);
    expect(md5((await H.eins("select prosrc r from pg_proc where oid = 'public.netz_schritt_fokus_meine(uuid)'::regprocedure")).r)).toBe(md5(prosrc(MIG2, "netz_schritt_fokus_meine")));
    expect(MIG2.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b/i);
  });
});

describe("④ inverse", () => {
  it("55000 sous la clé AN ; clé éteinte : les corps de 20261207210500, les aides retirées ; la migration se rejoue", async () => {
    await H.schalter({ [CLE]: "an" });
    await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await H.ohne(CLE);
    await W.exec(INV2);   // ordre de retour : 034100 d'abord
    await W.exec(INV);
    const k = (await H.eins(KOERPER)).r;
    expect(k["netz_schritt_erledigt(uuid)"]).toBe(prosrc(SP, "netz_schritt_erledigt"));
    expect(k["netz_schritt_ende_meine()"]).toBe(prosrc(SP, "netz_schritt_ende_meine"));
    expect((await H.eins("select to_regprocedure('public.netz_schritt_fokus_meine(uuid)') is null and to_regprocedure('public.zwilling_mein_fokus_an()') is null r")).r).toBe(true);
    await W.exec(INV);   // rejouable
    await W.exec(MIG);   // la migration se repose
    await W.exec(MIG);   // et se rejoue
    await W.exec(MIG2);
    expect(md5((await H.eins(KOERPER)).r["netz_schritt_ende_meine()"])).toBe(md5(prosrc(MIG, "netz_schritt_ende_meine")));
  });
});
