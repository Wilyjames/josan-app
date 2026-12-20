// ============================================================
//  M3-NS (07.12) — « ÉTAPE DU MOTEUR À PROFIL » : 20261207210500 (clé netz:schritt_profil_1207). PGlite.
//  Le défaut : un Vorgang du moteur a pour `traeger` le porteur de la FONCTION ; les lots 1/2 sonnent les membres du profil
//  (ou des parties), mais netz_schritt_ende_meine (traeger = moi) et netz_schritt_erledigt (42501) les ignorent.
//   ① le fichier : sans les lignes « -- lot SP », les deux corps = ceux de 20261204201990 ; l'inverse = ces corps ; 0 DELETE
//   ② clé AUS : prosrc (sans les lignes) = la base ; la même batterie rend À L'OCTET ce que rend l'arbre SANS la migration
//   ③ clé AN : le membre du profil (non porteur) voit l'étape et la ferme ; un autre : 42501 comme hier ; porteur, Leitung inchangés
//   ④ parties : chaque membre ferme SA partie ; l'étape reste ouverte (pas de relais) jusqu'à la dernière ; puis relais
//   ⑤ garde Lohn à l'accès : une étape Lohn à un profil hors liste fermée ne s'ouvre pas ; « lohn » oui
//   ⑥ clé du lot 1 AUS : rien de plus (pas de cloche, pas d'accès)
//   ⑦ inverse : 55000 sous la clé AN ; puis les corps d'avant, les aides retirées, la table gardée si non vide
//  SP_BASIS=1 : les assertions AN (③–⑤) jouées sur l'arbre SANS la migration → ROUGES (le défaut prouvé).
//  DONNÉES INVENTÉES (comptes de banc _welt.js), aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261207210500_netz_schritt_profil.sql";
const CLE = "netz:schritt_profil_1207";
const CLE1 = "netz:profil_empfang_1206";
const CLE2 = "netz:profil_teile_1206";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const GREFFE = lies("supabase/migrations/20261204201990_netz_schritt_ende_greffe.sql");
const sub = (k) => KONTEN[k].sub;
const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : J(x)).digest("hex");
const neutral = (x) => J(x).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>")
  .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}(:\d{2})?)?/g, "<zeit>").replace(/:\d{13}\b/g, ":<ms>");
/** Les md5 imprimés ; SP_MD5=<fichier> : aussi écrits dans ce fichier (le rapport de pose les recopie). */
const zeigen = (z) => { console.log(z); if (process.env.SP_MD5) fs.appendFileSync(process.env.SP_MD5, `${z}\n`); };
const ohneSP = (s) => s.split("\n").filter((l) => !l.includes("-- lot SP") && !l.includes("-- lot MF")).join("\n");   // M3 hotfix 08.12 : + les lignes « -- lot MF » (20261208034000, clé zwilling:mein_fokus_1208 AUS, sans effet)
const FUNKTIONEN = ["netz_schritt_erledigt(uuid)", "netz_schritt_ende_meine()"];
const KOERPER = `select coalesce(jsonb_object_agg(p.oid::regprocedure::text, p.prosrc), '{}'::jsonb) r from pg_proc p
  where p.oid in (${FUNKTIONEN.map((f) => `'public.${f}'::regprocedure`).join(", ")})`;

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

/** [id, étapes, catégorie] — étape 1 à profil / à parties / Lohn ; étape 2 : le relais. */
const ABLAEUFE = [
  ["sp_profil", [{ nr: 1, funktion_id: "verwaltung", titel: "Antrag prüfen", frist_werktage: 2, profil: "teamleiter" },
    { nr: 2, funktion_id: "verwaltung", titel: "Abschluss", frist_werktage: 2 }], "frei"],
  ["sp_teile", [{ nr: 1, funktion_id: "verwaltung", titel: "Aufteilen", frist_werktage: 2,
    teile: [{ profil: "teamleiter", titel: "Teil TL", frist_werktage: 1 }, { profil: "kraftstoff", titel: "Teil KS", frist_werktage: 1 }] },
  { nr: 2, funktion_id: "verwaltung", titel: "Danach", frist_werktage: 2 }], "frei"],
  ["sp_lohn", [{ nr: 1, funktion_id: "verwaltung", titel: "Lohn prüfen", frist_werktage: 2, profil: "teamleiter" }], "paie"],
  ["sp_lohn_ok", [{ nr: 1, funktion_id: "verwaltung", titel: "Lohn abgleichen", frist_werktage: 2, profil: "lohn" }], "paie"],
  ["sp_lohn_teile", [{ nr: 1, funktion_id: "verwaltung", titel: "Lohn teilen", frist_werktage: 2,
    teile: [{ profil: "lohn", titel: "Teil LB", frist_werktage: 1 }, { profil: "teamleiter", titel: "Teil TL", frist_werktage: 1 }] }], "paie"],
  ["sp_ohne", [{ nr: 1, funktion_id: "verwaltung", titel: "Ohne Profil", frist_werktage: 2 }], "frei"],
];

async function seed(db) {
  const H = helfer(db);
  await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", "netz:schritt_ende_1204": "an",
    [CLE1]: "an", [CLE2]: "an" });
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`,
  [sub("einsatzleiter"), sub("verwaltung")]);
  const klasse = (art, element, kat, fp) => H.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, $3, 'Banc SP', md5($4)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, kat, fp]);
  for (const [id, schritte, kat] of ABLAEUFE) {
    await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, id, J(schritte)]);
    await klasse("ablauf", id, kat, id);
    for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, kat, `${s.funktion_id}|${s.titel}`);
  }
  expect(await H.als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 50, max_glocken_pro_lauf: 50 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) for (const a of ["starten", "schliessen", "weitergeben"]) {
    await H.als("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  }
  await H.q("update public.netz_motor_uhr set an_seit = now() - interval '1 day', echt_seit = now() - interval '1 day', stufen_seit = now() - interval '1 day', letzter_lauf = now(), letzter_modus = 'echt' where id = 1");
  // le porteur de la fonction « verwaltung » = le compte verwaltung ; membres : teamleiter (drole), kraftstoff (drole), lohn (drole)
}

let ZAEHLER = 0;   // eroeffnet_am distincts et dans le même ordre dans les deux mondes (l'ordre de la liste ne dépend pas d'un id tiré au sort)
const neuVorgang = async (db, ablauf, anlass) => (await helfer(db).eins(`insert into public.netz_motor_vorgaenge
  (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, 1, $2, null, 'motor', 'verwaltung', $3, current_date + 5, now() - interval '1 hour' + make_interval(secs => $4)) returning id`, [ablauf, anlass, sub("verwaltung"), (ZAEHLER += 1)])).id;
const ERL = "select public.netz_schritt_erledigt($1) r";
const MEINE = "select public.netz_schritt_ende_meine() r";
const meineIds = async (H, k) => { const r = await H.als(k, MEINE); return typeof r === "string" ? r : r.schritte.map((s) => s.vorgang); };
const standVon = async (H, id) => (await H.eins("select stand || '|' || coalesce(grund, '-') || '|' || coalesce(geschlossen_von, '-') r from public.netz_motor_vorgaenge where id = $1", [id])).r;
const nr2 = async (H, ablauf, anlass) => Number((await H.eins("select count(*)::int r from public.netz_motor_vorgaenge where ablauf_id = $1 and anlass = $2 and nr = 2", [ablauf, anlass])).r);

/** La batterie : les mêmes gestes dans un monde ; rend tout ce qui est observable (ids neutralisés). */
async function batterie(db, tag) {
  const H = helfer(db);
  const v = {};
  for (const [id] of ABLAEUFE) v[id] = await neuVorgang(db, id, `${tag}_${id}`);
  const r = { meine: {}, erl: {} };
  for (const k of ["verwaltung", "teamleiter", "kraftstoff", "lohn", "statistiker", "chefin"]) r.meine[k] = await H.als(k, MEINE);
  r.erl.fremd = await H.als("statistiker", ERL, [v.sp_profil]);
  r.erl.tl_profil = await H.als("teamleiter", ERL, [v.sp_profil]);
  r.erl.ks_teile = await H.als("kraftstoff", ERL, [v.sp_teile]);
  r.meine.nachTeil = { tl: await H.als("teamleiter", MEINE), ks: await H.als("kraftstoff", MEINE) };
  r.lauf1 = neutral(await H.eins("select public.netz_motor_ticken() r"));
  r.nr2_teile_1 = await nr2(H, "sp_teile", `${tag}_sp_teile`);
  r.erl.tl_teile = await H.als("teamleiter", ERL, [v.sp_teile]);
  r.erl.tl_lohn = await H.als("teamleiter", ERL, [v.sp_lohn]);
  r.erl.lohn_ok = await H.als("lohn", ERL, [v.sp_lohn_ok]);
  r.erl.tl_lohn_teile = await H.als("teamleiter", ERL, [v.sp_lohn_teile]);
  r.erl.tl_ohne = await H.als("teamleiter", ERL, [v.sp_ohne]);
  r.erl.traeger = await H.als("verwaltung", ERL, [v.sp_ohne]);
  r.lauf2 = neutral(await H.eins("select public.netz_motor_ticken() r"));
  r.nr2 = { profil: await nr2(H, "sp_profil", `${tag}_sp_profil`), teile: await nr2(H, "sp_teile", `${tag}_sp_teile`) };
  r.stand = {};
  for (const [id] of ABLAEUFE) r.stand[id] = await standVon(H, v[id]);
  r.gesten = (await H.q(`select regexp_replace(schluessel, '[0-9a-f]{8}-[0-9a-f-]{27}', 'ID', 'g') || '|' || aktion || '|' || ablauf_id || '#' || coalesce(nr, 0) || '|' || zustand z
    from public.netz_motor_aktionen where not simuliert and anlass like $1 order by ablauf_id, nr, aktion, schluessel`, [`${tag}_%`])).map((x) => x.z.replace(/:\d{13}\|/, ":<ms>|"));
  return { v, r };
}

let W; let B; let H; let HB;
const AN_WELT = () => (process.env.SP_BASIS ? B : W);
beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen(), weltAufbauen({ ohne: [MIGRATION, "20261208010500_netz_ende_fakten.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql"] })]);   // M3-NE (08.12) : 20261208010500 exige 20261207210500 — hors du monde B avec elle (ajout de liste)
  await seed(W); await seed(B);
  H = helfer(W); HB = helfer(B);
}, 900_000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① le fichier", () => {
  it("sans les lignes « -- lot SP », les deux corps = 20261204201990 ; l'inverse les rend ; aucun DELETE, aucune paie", () => {
    const debut = GREFFE.indexOf("-- ⑦ « Erledigt » du porteur");
    const ENDE = "grant execute on function public.netz_schritt_ende_meine() to authenticated, service_role;";
    const fin = GREFFE.indexOf(ENDE) + ENDE.length;
    const base = GREFFE.slice(debut, fin);
    expect(base.length).toBeGreaterThan(3000);
    const teil = MIG.slice(MIG.indexOf("-- ⑦ « Erledigt » du porteur")).trimEnd();
    expect(ohneSP(teil)).toBe(base);
    expect(teil.split("\n").filter((l) => l.includes("-- lot SP")).length).toBe(8);
    expect(INV).toContain(base);
    expect(INV).not.toContain("-- lot SP :");
    for (const t of [MIG, INV]) {
      const code = t.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\b|\btruncate\b/i);
      expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto|zeitbefund|urlaub_|abwesenheit/i);
    }
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdrop\b/i);
    expect(Number(MIGRATION.slice(10, 12)) % 15).toBeGreaterThanOrEqual(2);
    expect(Number(MIGRATION.slice(10, 12)) % 15).toBeLessThanOrEqual(9);
    expect(MIGRATION > "20261207120700_netz_profil_verteilung.sql").toBe(true);
  });
});

describe("② clé AUS = l'arbre d'avant à l'octet", () => {
  it("prosrc sans les lignes « -- lot SP » = la base ; droits identiques ; la table neuve fermée", async () => {
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    for (const f of FUNKTIONEN) expect(ohneSP(k[f]), f).toBe(kb[f]);
    const RECHTE = `select jsonb_agg(jsonb_build_object('f', f, 'r', r, 'e', has_function_privilege(r, ('public.' || f)::regprocedure, 'execute')) order by f, r) r
      from unnest($1::text[]) f, unnest(array['anon', 'authenticated', 'service_role']) r`;
    expect((await H.eins(RECHTE, [FUNKTIONEN])).r).toEqual((await HB.eins(RECHTE, [FUNKTIONEN])).r);
    for (const p of ["select", "insert", "update", "delete"]) {
      expect((await H.eins(`select has_table_privilege('authenticated', 'public.netz_schritt_teile_erledigt', '${p}') r`)).r).toBe(false);
    }
    for (const f of ["netz_schritt_profil_an()", "netz_schritt_profil_rolle(text,integer,uuid)", "netz_schritt_profil_offen(uuid,text,integer,uuid)",
      "netz_schritt_profil_teil(uuid,jsonb,uuid)", "netz_schritt_profil_meine(uuid)"]) {
      expect((await H.eins(`select has_function_privilege('authenticated', 'public.${f}'::regprocedure, 'execute') r`)).r, f).toBe(false);
    }
    zeigen(`[SP] md5 corps (sans lignes SP) ${md5(FUNKTIONEN.map((f) => ohneSP(k[f])).join("\n"))} = base ${md5(FUNKTIONEN.map((f) => kb[f]).join("\n"))}`);
  });
  it("la batterie (meine, erledigt de chacun, parties, Lohn, deux passages du moteur) : avec = sans la migration", async () => {
    for (const val of [null, "aus", "AN", "true"]) {
      const tag = `aus${val || "x"}`.toLowerCase();
      if (val) await H.schalter({ [CLE]: val }); else await H.ohne(CLE);
      const a = await batterie(W, tag); const b = await batterie(B, tag);
      expect(neutral(a.r)).toBe(neutral(b.r));
      expect(a.r.erl.tl_profil).toMatch(/^42501 /);   // le défaut, tel qu'hier
      expect(a.r.meine.teamleiter.schritte).toEqual([]);
      if (!val) zeigen(`[SP] md5 batterie AUS avec ${md5(neutral(a.r))} = sans ${md5(neutral(b.r))}`);
    }
    expect((await H.eins("select count(*)::int r from public.netz_schritt_teile_erledigt")).r).toBe(0);
    await H.ohne(CLE);
  });
});

describe("③–⑥ clé AN", () => {
  let X; let a;
  beforeAll(async () => {
    X = helfer(AN_WELT());
    await X.schalter({ [CLE]: "an" });
    a = await batterie(AN_WELT(), "an1");
  }, 300_000);

  it("③ le membre du profil (non porteur) voit l'étape et la ferme ; un autre : 42501 ; le relais suit", () => {
    const { v, r } = a;
    expect(r.meine.teamleiter.schritte.map((s) => s.vorgang)).toEqual(expect.arrayContaining([v.sp_profil, v.sp_teile]));
    expect(r.meine.teamleiter.schritte.map((s) => s.vorgang)).not.toContain(v.sp_ohne);
    expect(r.meine.teamleiter.schritte.find((s) => s.vorgang === v.sp_profil)).toMatchObject({ ablauf: "sp_profil", nr: 1, anzahl: 2, titel: "Antrag prüfen" });
    expect(r.meine.statistiker.schritte).toEqual([]);
    expect(r.erl.fremd).toMatch(/^42501 /);
    expect(r.erl.tl_profil).toMatchObject({ vorgang: v.sp_profil, zustand: "ausgefuehrt", stand: "geschlossen" });
    expect(r.stand.sp_profil).toBe(`geschlossen|erledigt|${sub("teamleiter")}`);
    expect(r.nr2.profil).toBe(1);
    expect(r.erl.tl_ohne).toMatch(/^42501 /);
    expect(r.erl.traeger).toMatchObject({ vorgang: v.sp_ohne, stand: "geschlossen" });
    // le porteur voit toujours toutes ses étapes (la liste d'hier, inchangée pour lui)
    expect(r.meine.verwaltung.schritte.map((s) => s.vorgang)).toEqual(expect.arrayContaining(Object.values(v)));
  });

  it("④ parties : chaque membre ferme SA partie ; ouverte et sans relais jusqu'à la dernière ; puis fermée et relayée", () => {
    const { v, r } = a;
    expect(r.meine.kraftstoff.schritte.map((s) => s.vorgang)).toContain(v.sp_teile);
    expect(r.meine.kraftstoff.schritte.map((s) => s.ablauf)).toEqual(r.meine.kraftstoff.schritte.map(() => "sp_teile"));
    expect(r.erl.ks_teile).toEqual({ vorgang: v.sp_teile, stand: "offen", teile: { fertig: 1, anzahl: 2 } });
    expect(r.meine.nachTeil.ks.schritte.map((s) => s.vorgang)).not.toContain(v.sp_teile);
    expect(r.meine.nachTeil.tl.schritte.map((s) => s.vorgang)).toContain(v.sp_teile);
    expect(r.nr2_teile_1).toBe(0);
    expect(r.erl.tl_teile).toMatchObject({ vorgang: v.sp_teile, zustand: "ausgefuehrt", stand: "geschlossen" });
    expect(r.stand.sp_teile).toBe(`geschlossen|erledigt|${sub("teamleiter")}`);
    expect(r.nr2.teile).toBe(1);
    expect(r.gesten.filter((g) => g.startsWith("erledigt:vorgang:ID") && g.includes("sp_teile#1"))).toHaveLength(1);
  });

  it("⑤ garde Lohn à l'accès : profil hors liste fermée sur une étape Lohn → 42501 ; « lohn » → fermée ; partie TL d'une étape Lohn → 42501", () => {
    const { v, r } = a;
    expect(r.meine.teamleiter.schritte.map((s) => s.vorgang)).not.toContain(v.sp_lohn);
    expect(r.meine.teamleiter.schritte.map((s) => s.vorgang)).not.toContain(v.sp_lohn_teile);
    expect(r.erl.tl_lohn).toMatch(/^42501 /);
    expect(r.erl.tl_lohn_teile).toMatch(/^42501 /);
    expect(r.meine.lohn.schritte.map((s) => s.vorgang)).toEqual(expect.arrayContaining([v.sp_lohn_ok, v.sp_lohn_teile]));
    expect(r.erl.lohn_ok).toMatchObject({ vorgang: v.sp_lohn_ok, stand: "geschlossen" });
    expect(r.stand.sp_lohn).toBe("offen|-|-");
  });

  it("⑥ clé du lot 1 AUS (cloches d'hier) : pas d'accès ; clé SP sans lot 2 : les parties fermées aussi", async () => {
    const db = AN_WELT();
    await X.ohne(CLE1);
    const v1 = await neuVorgang(db, "sp_profil", "an2_sp_profil");
    expect(await meineIds(X, "teamleiter")).not.toContain(v1);
    expect(await X.als("teamleiter", ERL, [v1])).toMatch(/^42501 /);
    await X.schalter({ [CLE1]: "an" }); await X.ohne(CLE2);
    const v2 = await neuVorgang(db, "sp_teile", "an2_sp_teile");
    expect(await X.als("kraftstoff", ERL, [v2])).toMatch(/^42501 /);
    expect(await X.als("teamleiter", ERL, [v1])).toMatchObject({ stand: "geschlossen" });
    await X.schalter({ [CLE2]: "an" });
    // mode test : 55000 avant toute partie notée
    const ver = async () => (await X.eins("select version r from public.netz_motor_einstellungen where id = 1")).r;
    expect(await X.als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', $2) r", [J({ testmodus: true }), await ver()])).toHaveProperty("version");
    expect(await X.als("kraftstoff", ERL, [v2])).toMatch(/^55000 /);
    expect((await X.eins("select count(*)::int r from public.netz_schritt_teile_erledigt where vorgang_id = $1", [v2])).r).toBe(0);
    expect(await X.als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', $2) r", [J({ testmodus: false }), await ver()])).toHaveProperty("version");
  });
});

describe("⑦ inverse", () => {
  it("55000 sous la clé AN ; puis les corps d'avant, les aides retirées, la table gardée (non vide)", async () => {
    if (process.env.SP_BASIS) return;
    await H.schalter({ [CLE]: "an" });
    await expect(W.exec(INV)).rejects.toThrow(/refusé/);
    await H.ohne(CLE);
    await W.exec(INV);
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    for (const f of FUNKTIONEN) expect(k[f], f).toBe(kb[f]);
    expect((await H.eins("select to_regprocedure('public.netz_schritt_profil_rolle(text,integer,uuid)') is null r")).r).toBe(true);
    expect((await H.eins("select to_regclass('public.netz_schritt_teile_erledigt') is not null r")).r).toBe(true);
    await W.exec(MIG);   // rejouable
    expect((await H.eins("select to_regprocedure('public.netz_schritt_profil_rolle(text,integer,uuid)') is not null r")).r).toBe(true);
  });
});
