// ============================================================
//  LOT DP (M3, 08.12) — « CHAQUE PROFIL REÇOIT SA PART » : 20261208023000 (clé netz:dossier_profil_aktuell_1208). PGlite.
//  Les dossiers ouverts avant les profils ont une copie FIGÉE sans `profil` ni `teile` ; le moteur a une étape d'avance.
//   ① le fichier : sans les lignes « -- lot DP », les trois corps = ceux d'avant (20261207070500, 20261204200400) ; l'inverse
//      les rend ; 0 DELETE, aucune paie, aucun corps du moteur (ticken / ausfuehren / vorgang_oeffnen) redéfini
//   ② clé AUS : prosrc (sans les lignes) = la base ; la batterie (remise, porteur suivant, dossiers du moteur, deux passages du
//      moteur) rend À L'OCTET ce que rend l'arbre SANS la migration (absente, « aus », « AN », « true »)
//   ③ clé AN, (a) : un membre du profil du modèle à jour remet l'étape figée sans profil ; reconnue par l'IDENTITÉ (l'étape
//      a changé de place au modèle) ; étape non reconnue : comme avant
//   ④ clé AN, (a) parties : la remise attend toutes les parties ; une étape déjà remise à une personne garde sa tâche simple
//   ⑤ clé AN, (b) garde Lohn : une étape Lohn à un profil hors liste fermée ne prend rien
//   ⑥ clé AN, (c) : le moteur compte l'étape RÉELLEMENT en cours (le Vorgang n + 1 attend la tâche n) ; tâche introuvable :
//      la lecture d'avant ; (d) rien n'est réécrit (state:ketten, state:koordination intacts)
//   ⑦ inverse : 55000 sous la clé AN ; puis les corps d'avant, les fonctions du lot retirées
//  DONNÉES INVENTÉES (comptes de banc _welt.js), aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261208023000_netz_dossier_profil_aktuell.sql";
const CLE = "netz:dossier_profil_aktuell_1208";
const CLE1 = "netz:profil_empfang_1206";
const CLE2 = "netz:profil_teile_1206";
const HEUTE = "2026-12-08";   // un mardi
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const sub = (k) => KONTEN[k].sub;
const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : J(x)).digest("hex");
const neutral = (x) => J(x).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>")
  .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}(:\d{2})?)?/g, "<zeit>").replace(/:\d{10,13}\b/g, ":<ms>");
/** Les md5 imprimés ; DP_MD5=<fichier> : aussi écrits dans ce fichier (le rapport de pose les recopie). */
const zeigen = (z) => { console.log(z); if (process.env.DP_MD5) fs.appendFileSync(process.env.DP_MD5, `${z}\n`); };
const ohneDP = (s) => s.split("\n").filter((l) => !l.includes("-- lot DP")).join("\n");
const FUNKTIONEN = ["tagesbericht_ablauf_weitergabe_eintragen(text,integer)", "tagesbericht_ablauf_empfaenger(text,date)", "netz_motor_dossiers()"];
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

const TEILE = [{ profil: "teamleiter", titel: "Teil TL", frist_werktage: 1 }, { profil: "kraftstoff", titel: "Teil KS", frist_werktage: 2 }];
/** Les modèles À JOUR. dp_profil : l'étape « Bearbeiten » a changé de PLACE (2 → 3) et porte un profil. */
const MODELLE = [
  ["dp_profil", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 1 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Vorbereiten", frist_werktage: 1 },
    { nr: 3, funktion_id: "verwaltung", titel: "Bearbeiten", frist_werktage: 1, profil: "teamleiter" },
    { nr: 4, funktion_id: "einsatzleitung", titel: "Abschluss", frist_werktage: 1 }], "frei"],
  ["dp_teile", [{ nr: 1, funktion_id: "verwaltung", titel: "Start", frist_werktage: 1 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Teilen", frist_werktage: 1, teile: TEILE },
    { nr: 3, funktion_id: "verwaltung", titel: "Ende", frist_werktage: 1 }], "frei"],
  ["dp_lohn", [{ nr: 1, funktion_id: "verwaltung", titel: "Start", frist_werktage: 1 },
    { nr: 2, funktion_id: "verwaltung", titel: "Lohn prüfen", frist_werktage: 1, profil: "teamleiter" },
    { nr: 3, funktion_id: "einsatzleitung", titel: "Ende", frist_werktage: 1 }], "paie"],
  ["dp_motor", [{ nr: 1, funktion_id: "verwaltung", titel: "A", frist_werktage: 1 },
    { nr: 2, funktion_id: "verwaltung", titel: "B", frist_werktage: 1 }], "frei"],
];

const fs1 = (nr, funktion_id, titel) => ({ nr, funktion_id, funktion_name: funktion_id, titel, frist_werktage: 1 });
/** Un dossier à copie FIGÉE (sans profil ni parties). `staende` : le stand de folge_1…n au dossier. */
const dossier = (modell, anlass, schritte, staende) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: modell }, schritte }, anlass },
  schritte: staende.map((st, i) => ({ code: `folge_${i + 1}`, stand: st, ...(st === "erledigt" ? { rang: i + 1 } : {}) })) });
const A = (d, n, rest = "") => `kette:${d.id}:folge_${n}${rest}`;
const todo = (d, n, status, extra = {}) => ({ id: A(d, n, extra.teil ? `:teil_${extra.teil}` : ""), status, refTabelle: "ketten", refId: d.id,
  ...(extra.von ? { abhaengigVon: extra.von } : {}) });

/** Le monde d'un passage (tag) : six dossiers figés et leurs tâches. */
function lage(tag) {
  const P = dossier("dp_profil", `${tag}_p`, [fs1(1, "verwaltung", "Prüfen"), fs1(2, "verwaltung", "Bearbeiten"), fs1(3, "einsatzleitung", "Abschluss")], ["erledigt", "erledigt", "offen"]);
  const U = dossier("dp_profil", `${tag}_u`, [fs1(1, "verwaltung", "Prüfen"), fs1(2, "verwaltung", "Bearbeiten (alt)"), fs1(3, "einsatzleitung", "Abschluss")], ["erledigt", "erledigt", "offen"]);
  const T = dossier("dp_teile", `${tag}_t`, [fs1(1, "verwaltung", "Start"), fs1(2, "einsatzleitung", "Teilen"), fs1(3, "verwaltung", "Ende")], ["erledigt", "erledigt", "offen"]);
  const T2 = dossier("dp_teile", `${tag}_s`, [fs1(1, "verwaltung", "Start"), fs1(2, "einsatzleitung", "Teilen"), fs1(3, "verwaltung", "Ende")], ["erledigt", "erledigt", "offen"]);
  const L = dossier("dp_lohn", `${tag}_l`, [fs1(1, "verwaltung", "Start"), fs1(2, "verwaltung", "Lohn prüfen"), fs1(3, "einsatzleitung", "Ende")], ["erledigt", "erledigt", "offen"]);
  const M = dossier("dp_motor", `${tag}_m`, [fs1(1, "verwaltung", "A"), fs1(2, "verwaltung", "B")], ["erledigt", "offen"]);
  const N = dossier("dp_motor", `${tag}_n`, [fs1(1, "verwaltung", "A"), fs1(2, "verwaltung", "B")], ["erledigt", "offen"]);   // tâche introuvable
  const todos = [
    todo(P, 1, "erledigt"), todo(P, 2, "erledigt", { von: A(P, 1) }), todo(P, 3, "zugewiesen", { von: A(P, 2) }),
    todo(U, 1, "erledigt"), todo(U, 2, "erledigt", { von: A(U, 1) }), todo(U, 3, "zugewiesen", { von: A(U, 2) }),
    todo(T, 1, "erledigt"), todo(T, 2, "erledigt", { teil: 1, von: A(T, 1) }), todo(T, 2, "zugewiesen", { teil: 2, von: A(T, 1) }),
    todo(T2, 1, "erledigt"), todo(T2, 2, "zugewiesen", { von: A(T2, 1) }),
    todo(L, 1, "erledigt"), todo(L, 2, "erledigt", { von: A(L, 1) }), todo(L, 3, "zugewiesen", { von: A(L, 2) }),
    todo(M, 1, "zugewiesen"),
  ];
  return { P, U, T, T2, L, M, N, ketten: [P, U, T, T2, L, M, N], todos };
}

async function seed(db) {
  const H = helfer(db);
  await H.q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await H.q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", "netz:schritt_ende_1204": "an",
    [CLE1]: "an", [CLE2]: "an" });
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`,
  [sub("einsatzleiter"), sub("verwaltung")]);
  const klasse = (art, element, kat, fp) => H.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, $3, 'Banc DP', md5($4)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, kat, fp]);
  for (const [id, schritte, kat] of MODELLE) {
    await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, id, J(schritte)]);
    await klasse("ablauf", id, kat, id);
    for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, kat, `${s.funktion_id}|${s.titel}`);
  }
  expect(await H.als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 50, max_glocken_pro_lauf: 50 })])).toMatchObject({ version: 2 });
  for (const [id] of MODELLE) for (const a of ["starten", "schliessen", "weitergeben"]) {
    await H.als("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  }
  await H.q("update public.netz_motor_uhr set an_seit = now() - interval '1 day', echt_seit = now() - interval '1 day', stufen_seit = now() - interval '1 day', letzter_lauf = now(), letzter_modus = 'echt' where id = 1");
}

const zustand = (db, x) => helfer(db).q(`insert into public.app_state (key, value) values ('state:ketten', $1), ('state:koordination', $2)
  on conflict (key) do update set value = excluded.value`, [J(x.ketten), J({ todos: x.todos })]);
const EIN = "select public.tagesbericht_ablauf_weitergabe_eintragen($1, $2) r";
const EMPF = "select public.tagesbericht_ablauf_empfaenger($1, $2::date) r";
const DOSS = "select public.netz_motor_dossiers() r";
const vorgaenge = async (H, tag) => (await H.q(`select ablauf_id || '#' || nr || '|' || anlass || '|' || stand || '|' || herkunft z from public.netz_motor_vorgaenge
  where anlass like $1 order by ablauf_id, anlass, nr`, [`${tag}\\_%`])).map((x) => x.z);
const rohState = async (H) => (await H.q("select key, value from public.app_state where key in ('state:ketten', 'state:koordination') order by key")).map((x) => md5(neutral(x.value)));   // horodatages neutralisés (geaendertAm, am)

/** La batterie : les mêmes gestes dans un monde ; tout ce qui est observable (ids neutralisés). */
async function batterie(db, tag) {
  const H = helfer(db);
  const x = lage(tag);
  await zustand(db, x);
  const r = { ein: {}, empf: {} };
  r.ein.tl_profil = await H.als("teamleiter", EIN, [x.P.id, 2]);
  r.ein.tl_alt = await H.als("teamleiter", EIN, [x.U.id, 2]);
  r.ein.tl_teile = await H.als("teamleiter", EIN, [x.T.id, 2]);
  r.ein.tl_lohn = await H.als("teamleiter", EIN, [x.L.id, 2]);
  r.ein.traeger = await H.als("verwaltung", EIN, [x.U.id, 2]);
  r.ein.fremd = await H.als("statistiker", EIN, [x.P.id, 2]);
  r.empf.tl = await H.als("teamleiter", EMPF, ["einsatzleitung", HEUTE]);
  r.empf.ks = await H.als("kraftstoff", EMPF, ["verwaltung", HEUTE]);
  r.empf.traeger = await H.als("verwaltung", EMPF, ["einsatzleitung", HEUTE]);
  r.dossiers = (await H.eins(DOSS)).r.filter((d) => String(d.anlass).startsWith(`${tag}_`));
  r.lauf1 = neutral((await H.eins("select public.netz_motor_ticken() r")).r);
  r.vorgaenge1 = await vorgaenge(H, tag);
  r.lauf2 = neutral((await H.eins("select public.netz_motor_ticken() r")).r);
  r.vorgaenge2 = await vorgaenge(H, tag);
  r.state = await rohState(H);
  return { x, r };
}

let W; let B; let H; let HB;
beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261216400100_jumeau_nr_grenze.sql", "20261216400100_jumeau_nr_grenze.sql"] }), weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261216400100_jumeau_nr_grenze.sql", MIGRATION] })]);   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await seed(W); await seed(B);
  H = helfer(W); HB = helfer(B);
}, 900_000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① le fichier", () => {
  it("sans les lignes « -- lot DP », les trois corps = ceux d'avant ; l'inverse les rend ; aucun DELETE, aucune paie, aucun corps du moteur", () => {
    const P2 = lies("supabase/migrations/20261207070500_netz_profil_teile.sql");
    const T1 = lies("supabase/migrations/20261204200400_netz_schritt_ende.sql");
    const korpus = (t, kopf) => { const a = t.indexOf(kopf); expect(a).toBeGreaterThan(0); return t.slice(a, t.indexOf("\n$$;", a) + 4); };
    const basis = [korpus(P2, "create or replace function public.tagesbericht_ablauf_weitergabe_eintragen("),
      korpus(P2, "create or replace function public.tagesbericht_ablauf_empfaenger("), korpus(T1, "create or replace function public.netz_motor_dossiers(")];
    const neu = [korpus(MIG, "create or replace function public.tagesbericht_ablauf_weitergabe_eintragen("),
      korpus(MIG, "create or replace function public.tagesbericht_ablauf_empfaenger("), korpus(MIG, "create or replace function public.netz_motor_dossiers(")];
    for (const [i, b] of basis.entries()) { expect(ohneDP(neu[i])).toBe(b); expect(INV).toContain(b); }
    expect(MIG.split("\n").filter((l) => l.includes("-- lot DP") && !l.startsWith("--")).length).toBe(4);
    expect(INV).not.toContain("-- lot DP");
    // le code PROPRE au lot (aides + lignes « -- lot DP ») n'écrit rien ; les corps repris restent ceux d'avant (vérifié ci-dessus)
    const eigen = `${MIG.slice(0, MIG.indexOf("-- >>> lot DP"))}\n${MIG.split("\n").filter((l) => l.includes("-- lot DP")).join("\n")}`;
    expect(eigen.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\b|\btruncate\b|\bupdate\s+public\b|\binsert\s+into\b/i);
    for (const t of [MIG, INV]) {
      const code = t.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\b|\btruncate\b/i);
      expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto|zeitbefund|urlaub_|abwesenheit/i);
    }
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdrop\b/i);
    expect(MIG).not.toMatch(/function public\.netz_motor_(ticken|ausfuehren|vorgang_oeffnen)\(/);
    expect(MIGRATION >= "20261208023000").toBe(true);
  });
});

describe("② clé AUS = l'arbre d'avant à l'octet", () => {
  it("prosrc sans les lignes « -- lot DP » = la base ; droits identiques ; les aides fermées", async () => {
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    for (const f of FUNKTIONEN) expect(ohneDP(k[f]), f).toBe(kb[f]);
    const RECHTE = `select jsonb_agg(jsonb_build_object('f', f, 'r', r, 'e', has_function_privilege(r, ('public.' || f)::regprocedure, 'execute')) order by f, r) r
      from unnest($1::text[]) f, unnest(array['anon', 'authenticated', 'service_role']) r`;
    expect((await H.eins(RECHTE, [FUNKTIONEN])).r).toEqual((await HB.eins(RECHTE, [FUNKTIONEN])).r);
    for (const f of ["netz_dossier_profil_an()", "netz_dossier_todos()", "netz_dossier_folge_mit(jsonb,jsonb,jsonb)", "netz_dossier_folge(jsonb,jsonb)",
      "netz_dossier_naechste_darf(jsonb,text,uuid)", "netz_dossier_stand(jsonb)"]) {
      expect((await H.eins(`select has_function_privilege('authenticated', 'public.${f}'::regprocedure, 'execute') r`)).r, f).toBe(false);
    }
    expect((await H.eins("select has_function_privilege('anon', 'public.netz_dossier_profil_lesen(text)'::regprocedure, 'execute') r")).r).toBe(false);
    zeigen(`[DP] md5 corps (sans lignes DP) ${md5(FUNKTIONEN.map((f) => ohneDP(k[f])).join("\n"))} = base ${md5(FUNKTIONEN.map((f) => kb[f]).join("\n"))}`);
  });
  it("la batterie (remises, porteur suivant, dossiers du moteur, deux passages) : avec = sans la migration", async () => {
    for (const val of [null, "aus", "AN", "true"]) {
      const tag = `aus${val || "x"}`.toLowerCase();
      if (val) await H.schalter({ [CLE]: val }); else await H.ohne(CLE);
      const a = await batterie(W, tag); const b = await batterie(B, tag);
      expect(neutral(a.r)).toBe(neutral(b.r));
      expect(a.r.ein.tl_profil).toMatch(/^42501 /);   // le constat 1, tel qu'hier
      expect(a.r.vorgaenge1.filter((v) => v.startsWith("dp_motor#"))[0]).toMatch(/^dp_motor#2\|/);   // le constat 2, tel qu'hier
      expect(await H.als("teamleiter", "select public.netz_dossier_profil_lesen(null) r")).toMatch(/^55000 /);
      if (!val) zeigen(`[DP] md5 batterie AUS avec ${md5(neutral(a.r))} = sans ${md5(neutral(b.r))}`);
    }
    await H.ohne(CLE);
  });
});

describe("③–⑥ clé AN", () => {
  let x; let vor;
  beforeAll(async () => {
    await H.schalter({ [CLE]: "an" });
    x = lage("an");
    await zustand(W, x);
    vor = await rohState(H);
  });
  afterAll(async () => { await H.ohne(CLE); });

  it("netz_dossier_profil_lesen : le profil par l'identité, les parties ; ni l'étape non reconnue, ni la tâche simple déjà posée, ni la garde Lohn", async () => {
    const r = await H.als("teamleiter", "select public.netz_dossier_profil_lesen(null) r");
    const nach = Object.fromEntries(r.ketten.filter((k) => k.kette_id.includes(":an_")).map((k) => [k.kette_id, k.schritte]));
    expect(nach).toEqual({ [x.P.id]: [{ nr: 2, profil: "teamleiter" }], [x.T.id]: [{ nr: 2, teile: TEILE }] });
    expect(await H.als("teamleiter", "select public.netz_dossier_profil_lesen($1) r", [x.U.id])).toEqual({ ketten: [] });
    expect(await H.als("ma", "select public.netz_dossier_profil_lesen(null) r")).toMatch(/^42501 /);
    expect(await H.als("teamleiter", "select public.netz_dossier_profil_lesen('autre:x') r")).toMatch(/^22023 /);
    // la clé du lot 2 AUS : les parties ne sont plus prises ; la clé du lot 1 AUS : rien
    await H.ohne(CLE2);
    const r2 = await H.als("teamleiter", "select public.netz_dossier_profil_lesen(null) r");
    expect(r2.ketten.filter((k) => k.kette_id.includes(":an_")).map((k) => k.kette_id)).toEqual([x.P.id]);
    await H.ohne(CLE1);
    expect((await H.als("teamleiter", "select public.netz_dossier_profil_lesen(null) r")).ketten).toEqual([]);
    await H.schalter({ [CLE1]: "an", [CLE2]: "an" });
  });

  it("(a) un membre du profil du modèle à jour remet l'étape figée ; le porteur suivant lui est lisible ; non reconnue : 42501 comme hier", async () => {
    expect(await H.als("teamleiter", EMPF, ["einsatzleitung", HEUTE])).toMatchObject({ funktion_id: "einsatzleitung", besetzt: true });
    expect(await H.als("statistiker", EMPF, ["einsatzleitung", HEUTE])).toMatch(/^42501 /);
    expect(await H.als("teamleiter", EIN, [x.P.id, 2])).toMatchObject({ kette_id: x.P.id, nr: 2, eingetragen: 3, unveraendert: false });
    expect(await H.als("teamleiter", EIN, [x.U.id, 2])).toMatch(/^42501 /);
    expect(await H.als("statistiker", EIN, [x.P.id, 2])).toMatch(/^42501 /);
    expect(await H.als("verwaltung", EIN, [x.U.id, 2])).toMatchObject({ eingetragen: 3 });   // le porteur : inchangé
  });

  it("(a) parties : la remise attend TOUTES les parties, puis le membre de l'autre partie remet", async () => {
    expect(await H.als("teamleiter", EIN, [x.T.id, 2])).toMatch(/^22023 Dieser Schritt ist noch nicht erledigt/);
    expect(await H.als("kraftstoff", EMPF, ["verwaltung", HEUTE])).toMatchObject({ funktion_id: "verwaltung" });
    const todos = x.todos.map((t) => (t.id === A(x.T, 2, ":teil_2") ? { ...t, status: "erledigt" } : t)).concat([todo(x.T, 3, "zugewiesen", { von: A(x.T, 2, ":teil_2") })]);
    const ketten = JSON.parse((await H.eins("select value from public.app_state where key = 'state:ketten'")).value);
    await zustand(W, { ketten, todos });
    expect(await H.als("kraftstoff", EIN, [x.T.id, 2])).toMatchObject({ eingetragen: 3, unveraendert: false });
    // l'étape déjà remise à une personne (tâche simple) : pas de parties, la règle d'avant
    expect(await H.als("teamleiter", EIN, [x.T2.id, 2])).toMatch(/^42501 /);
  });

  it("(b) garde Lohn : l'étape Lohn au profil Teamleiter (hors liste) ne prend rien", async () => {
    expect(await H.als("teamleiter", EIN, [x.L.id, 2])).toMatch(/^42501 /);
    expect((await H.als("teamleiter", "select public.netz_dossier_profil_lesen($1) r", [x.L.id])).ketten).toEqual([]);
  });

  it("(c) le moteur compte l'étape réellement en cours ; (d) rien n'est réécrit par la lecture", async () => {
    const y = lage("mo");
    const ketten = JSON.parse((await H.eins("select value from public.app_state where key = 'state:ketten'")).value).concat(y.ketten);
    const todos = JSON.parse((await H.eins("select value from public.app_state where key = 'state:koordination'")).value).todos.concat(y.todos);
    await zustand(W, { ketten, todos });
    const st0 = await rohState(H);
    await H.als("teamleiter", "select public.netz_dossier_profil_lesen(null) r");
    await H.als("teamleiter", EMPF, ["einsatzleitung", HEUTE]);
    const d = (await H.eins(DOSS)).r.filter((z) => z.anlass.startsWith("mo_") && z.modell === "dp_motor");
    expect(d.map((z) => [z.anlass, z.schritte.map((s) => s.stand)])).toEqual([["mo_m", ["in_arbeit", "offen"]], ["mo_n", ["erledigt", "offen"]]]);
    const dp = (await H.eins(DOSS)).r.find((z) => z.anlass === "mo_p");
    expect(dp.schritte.map((s) => s.stand)).toEqual(["erledigt", "erledigt", "offen"]);   // tâches 1 et 2 faites
    expect(await rohState(H)).toEqual(st0);   // (d) : lire (dossiers du moteur, profil du modèle, porteur suivant) n'écrit rien
    await H.eins("select public.netz_motor_ticken() r");
    const v1 = await vorgaenge(H, "mo");
    expect(v1.filter((v) => v.startsWith("dp_motor#"))).toEqual(["dp_motor#1|mo_m|offen|dossier", "dp_motor#2|mo_n|offen|dossier"]);
    // la tâche 1 faite : l'étape 1 se ferme (fait observé), le relais ouvre l'étape 2
    await zustand(W, { ketten, todos: todos.map((t) => (t.id === A(y.M, 1) ? { ...t, status: "erledigt" } : t)) });
    await H.eins("select public.netz_motor_ticken() r");
    const g = (await H.q(`select aktion || '#' || nr || '|' || coalesce(grund, '-') z from public.netz_motor_aktionen
      where ablauf_id = 'dp_motor' and anlass = 'mo_m' order by erstellt_am, aktion`)).map((z) => z.z);
    expect(g[0]).toBe("schliessen#1|erledigt");
    await H.eins("select public.netz_motor_ticken() r");
    const v2 = (await vorgaenge(H, "mo")).filter((v) => v.includes("|mo_m|"));
    expect(v2[0]).toMatch(/^dp_motor#1\|mo_m\|geschlossen\|/);
    zeigen(`[DP] AN moteur : ${J(v2)} ; gestes ${J(g)}`);
    // (d) : le moteur n'écrit ni les dossiers ni les tâches (le seul changement : la tâche 1 faite par le banc)
    expect((await rohState(H))[0]).toBe(st0[0]);
    expect(vor.length).toBe(2);
  });
});

describe("⑦ inverse", () => {
  it("55000 sous la clé AN ; puis les corps d'avant, les fonctions du lot retirées", async () => {
    await H.schalter({ [CLE]: "an" });
    await expect(W.exec(INV)).rejects.toThrow(/ausschalten/);
    await H.ohne(CLE);
    await W.exec(INV);
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    for (const f of FUNKTIONEN) expect(k[f], f).toBe(kb[f]);
    const NAMEN = "select coalesce(string_agg(proname, ',' order by proname), '') r from pg_proc where proname like 'netz_dossier_%'";   // MOTIF train-1208d : 20261208022000 (lot DF) pose aussi netz_dossier_berlin_tag / _frist_ab / _vorgaenger_lage — on compare au monde sans le lot (hier : count = 0)
    expect((await H.eins(NAMEN)).r).toBe((await HB.eins(NAMEN)).r);
    expect((await H.eins(NAMEN)).r.split(",").filter((n) => ["netz_dossier_folge", "netz_dossier_folge_mit", "netz_dossier_naechste_darf", "netz_dossier_profil_an", "netz_dossier_profil_lesen", "netz_dossier_stand", "netz_dossier_todos"].includes(n))).toEqual([]);
  });
});
