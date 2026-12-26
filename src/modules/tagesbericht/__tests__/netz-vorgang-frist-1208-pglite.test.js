// ============================================================
//  M3-DF (08.12) — « DOUBLONS FUHRPARK, FRIST MINIMALE, MEIN ZWILLING PAR PROFIL ». PGlite, deux mondes :
//  W = toutes les migrations ; B = sans les trois migrations du lot (20261208020500, 021000, 021500).
//   ① les fichiers : sans les lignes « -- lot VE / FM / MZP », les corps redéfinis = leurs bases ; les inverses les rendent ;
//      aucun DELETE, aucune table de paie nommée ;
//   ② clés AUS (absentes, « aus », « AN ») : la même batterie (ouvertures du moteur sur des anlass hebdomadaires et « plan_ »,
//      Fristen écrites, rappels « Aufgabe überfällig », escalades « Aufgabe eskaliert », Mein Zwilling de quatre comptes)
//      rend À L'OCTET ce que rend le monde SANS le lot (md5 imprimés) ;
//   ③ netz:vorgang_eindeutig_1208 AN : même identité ouverte → rien ouvert ; comptage à blanc (rien écrit) ; GF seule ;
//      clôture journalisée du plus ancien ; retour = exactement les lignes journalisées ;
//   ④ netz:frist_mindest_1208 AN : Frist = max(Frist, ouverture + 14 j) (dossier ET motor), sauf Frist légale ; N par
//      app_config ; comptage à blanc ; relevé journalisé + rappels programmés tombés ; le moteur n'escalade pas avant ;
//      tâches de chaîne : rappel et escalade à la Frist effective ; retour exact (55000 sous la clé) ;
//   ⑤ zwilling:mein_profil_schritte_1208 AN : le membre du profil (sans la fonction) voit l'étape ; le membre d'une partie voit
//      SA partie ; Frist effective rendue ; paie / geld jamais ; clé AUS : rien de plus ;
//   ⑥ inverses : 55000 sous la clé ; puis les corps d'avant.
//   ⑦ 20261208022000 (clé netz:frist_mindest_1208) : un suivi « dossier » dont la tâche de l'étape précédente est ouverte
//      n'escalade pas ; fermée, sa Frist part de la fermeture (+ Frist minimale) ; Frist légale et tâche introuvable : comme hier.
//  DONNÉES INVENTÉES (comptes de banc _welt.js, sujets « s01 »…), aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spaeter1224 } from "./_spaeter1224.js";

const J = (x) => JSON.stringify(x);
const M_VE = "20261208020500_netz_vorgang_eindeutig.sql";
const M_FM = "20261208021000_netz_frist_mindest.sql";
const M_MZ = "20261208021500_zwilling_mein_profil_schritte.sql";
const M_DF = "20261208022000_netz_dossier_frist_vorgaenger.sql";   // la phase ⓕ : le suivi « dossier » en avance d'une étape
const LOT = [M_VE, M_FM, M_MZ, M_DF];
const K_VE = "netz:vorgang_eindeutig_1208";
const K_FM = "netz:frist_mindest_1208";
const K_MZ = "zwilling:mein_profil_schritte_1208";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const mig = (m) => lies(`supabase/migrations/${m}`);
const inv = (m) => lies(`supabase/rollback/${m.replace(".sql", "_inverse.sql")}`);
const sub = (k) => KONTEN[k].sub;
const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : J(x)).digest("hex");
const neutral = (x) => J(x).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>")
  .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}(:\d{2})?)?/g, "<zeit>").replace(/:\d{13}\b/g, ":<ms>");
const zeigen = (z) => { console.log(z); if (process.env.DF_MD5) fs.appendFileSync(process.env.DF_MD5, `${z}\n`); };
const ohne = (s, tag) => s.split("\n").filter((l) => !l.includes(`-- lot ${tag}`)).join("\n");
const KORPUS = { VE: ["netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)"],
  FM: ["aufgabe_eskalation_soll(timestamp with time zone)", "notify_auto_taeglich_soll(date)"],
  MZP: ["tagesbericht_mein_zwilling_lesen()"], DF: ["netz_motor_ticken()"] };
const KOERPER = (fs_) => `select coalesce(jsonb_object_agg(p.oid::regprocedure::text, p.prosrc), '{}'::jsonb) r from pg_proc p
  where p.oid in (${fs_.map((f) => `'public.${f}'::regprocedure`).join(", ")})`;
// P1 (24.12) : 20261221900000 greffe le délai réglé (« eing:1 ») dans netz_motor_vorgang_oeffnen, que ce lot repose : dehors dans les deux mondes
const EING = "20261221900000_planspiel_eingestellt_real.sql";
const nurName = (f) => f.replace(/\(.*$/, "");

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
  const aus = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, schalter, aus };
};

// les modèles : fahrzeug_nehmen (#2 Fuhrpark), abwesenheit_ersatz (#1 Frist légale EFZG, #2 Verwaltung ; classé paie par ses
// mots : le moteur ne le suit pas — il sert aux tâches de chaîne), fahrzeug (#3 Frist légale StVZO § 29, suivi par le moteur), df_teile (parties),
// df_lohn (classe paie)
const ABLAEUFE = [
  ["fahrzeug_nehmen", "Fahrzeug nehmen", [{ nr: 1, funktion_id: "fp", titel: "Anfrage", frist_werktage: 0, profil: "fuhrpark" },
    { nr: 2, funktion_id: "fp", titel: "Übernahme prüfen", frist_werktage: 1, profil: "fuhrpark" },
    { nr: 3, funktion_id: "fp", titel: "Einsatzplanung", frist_werktage: 1, profil: "fuhrpark" }], "plan"],
  ["abwesenheit_ersatz", "Krankmeldung", [{ nr: 1, funktion_id: "vw", titel: "AU anfordern", frist_werktage: 1 },
    { nr: 2, funktion_id: "vw", titel: "Nachweise prüfen", frist_werktage: 1, profil: "verwaltung" }], "plan"],
  ["fahrzeug", "Fahrzeug", [{ nr: 1, funktion_id: "fp", titel: "Termin", frist_werktage: 1 },
    { nr: 2, funktion_id: "fp", titel: "Versicherung", frist_werktage: 1 }, { nr: 3, funktion_id: "fp", titel: "Fahrten absichern", frist_werktage: 1 }], "plan"],
  ["df_teile", "Teile", [{ nr: 1, funktion_id: "vw", titel: "Aufteilen", frist_werktage: 1,
    teile: [{ profil: "material", titel: "Teil Material", frist_werktage: 1 }, { profil: "qm", titel: "Teil QM", frist_werktage: 1 }] }], "plan"],
  ["df_lohn", "Lohn", [{ nr: 1, funktion_id: "vw", titel: "Lohn prüfen", frist_werktage: 1, profil: "lohn" }], "paie"],
];
const HEUTE = "2026-12-09";   // tagesbericht_heute() du banc (le jour de modèle) ; les tâches et les Fristen se mesurent au jour RÉEL de Berlin
const berlin = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d);
const ECHT = berlin(new Date());
const tagVon = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tag = (n) => tagVon(ECHT, n);
const GESETZT = new Date(Date.now() - 3 * 864e5);   // les tâches posées il y a 3 jours
const EFF = tagVon(berlin(GESETZT), 14);

async function seed(db) {
  const H = helfer(db);
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select date '${HEUTE}' $$`);
  await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", "netz:schritt_ende_1204": "an",
    "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "zwilling:mein_zwilling_1205": "an",
    "koordination:eskalation_server_1130": "an" });
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('fp', 'Fuhrpark', 1), ('vw', 'Verwaltung', 2) on conflict do nothing");
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'fp', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'vw', 'haupt', '2026-01-01', null)`,
  [sub("einsatzleiter"), sub("verwaltung")]);
  for (const [id, name, schritte, kat] of ABLAEUFE) {
    await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
    await H.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', $1, $2, 'Banc DF', md5($1))
      on conflict (art, element) do update set kategorie = excluded.kategorie`, [id, kat]);
  }
  // les chaînes et leurs tâches d'étape (state:ketten / state:koordination), posées il y a 3 jours, Frist dépassée
  const dossier = (modell, anlass) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
    kontext: { folge: { modell: { id: modell, version: 1, name: modell }, schritte: ABLAEUFE.find((a) => a[0] === modell)[2] }, anlass: "Anlass" },
    schritte: [], abgebrochen: null, eroeffnetAm: `${tag(-3)}T09:00:00.000Z` });
  const auf = (d, id, extra = {}) => ({ id, status: "zugewiesen", quelle: "zugewiesen", titel: "Aufgabe", refTabelle: "ketten", refId: d.id,
    deadline: tag(-2), createdAt: GESETZT.toISOString(), gesetztVon: "teamleiter", besitzerRolle: "fuhrpark", ...extra });
  const D1 = dossier("fahrzeug_nehmen", "s01_20261130"); const D2 = dossier("abwesenheit_ersatz", "s02");
  const D3 = dossier("df_teile", "s03"); const D4 = dossier("df_lohn", "s04");
  const todos = [auf(D1, `kette:${D1.id}:folge_1`), auf(D2, `kette:${D2.id}:folge_1`, { besitzerRolle: "verwaltung" }),
    auf(D2, `kette:${D2.id}:folge_2`, { besitzerRolle: "verwaltung" }),
    auf(D3, `kette:${D3.id}:folge_1:teil_1`, { besitzerRolle: "material" }), auf(D3, `kette:${D3.id}:folge_1:teil_2`, { besitzerRolle: "qm", status: "erledigt" }),
    auf(D4, `kette:${D4.id}:folge_1`, { besitzerRolle: "lohn" })];
  await H.q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [J([D1, D2, D3, D4]), J({ todos })]);
}

/** Ouvre un Vorgang par la porte du moteur (session de service), ouverture = il y a `vor` jours (netz_perf_jetzt décalé le temps
 *  de l'appel, puis rendu tel quel). Rend l'id, ou null (rien ouvert). */
const ORIG = new WeakMap();
const oeffnen = async (H, ablauf, nr, anlass, herkunft = "dossier", vor = 3) => {
  if (!ORIG.has(H)) ORIG.set(H, (await H.eins("select pg_get_functiondef('public.netz_perf_jetzt()'::regprocedure) d")).d);
  await H.q(`create or replace function public.netz_perf_jetzt() returns timestamptz language sql stable set search_path = '' as $$ select now() - interval '${vor} days' $$`);
  try {
    return (await H.eins("select public.netz_motor_vorgang_oeffnen($1, $2, $3, null, $4, null) r", [ablauf, nr, anlass, herkunft])).r;
  } finally { await H.q(ORIG.get(H)); }
};
const zeilen = async (H, tagPrefix) => (await H.q(`select ablauf_id || '#' || nr || '|' || anlass || '|' || stand || '|' || coalesce(grund, '-') || '|' || coalesce(frist::text, '-') z
  from public.netz_motor_vorgaenge where anlass like $1 or anlass like $2 order by ablauf_id, nr, anlass`, [`${tagPrefix}%`, `plan_fahrzeug_bedarf_${tagPrefix}%`])).map((x) => x.z);

/** La batterie observable sous les clés AUS. */
async function batterie(db, t) {
  const H = helfer(db);
  const r = { auf: {} };
  r.auf.a = await oeffnen(H, "fahrzeug_nehmen", 2, `${t}s01_20261130`) !== null;
  r.auf.b = await oeffnen(H, "fahrzeug_nehmen", 2, `${t}s01_20261207`) !== null;
  r.auf.c = await oeffnen(H, "fahrzeug_nehmen", 2, `plan_fahrzeug_bedarf_${t}s05_20261130`) !== null;
  r.auf.d = await oeffnen(H, "fahrzeug_nehmen", 2, `plan_fahrzeug_bedarf_${t}s05_20261207`) !== null;
  r.auf.e = await oeffnen(H, "abwesenheit_ersatz", 1, `${t}s02`) !== null;
  r.auf.f = await oeffnen(H, "abwesenheit_ersatz", 2, `${t}s02`, "motor") !== null;
  r.zeilen = await zeilen(H, t);
  r.erinnerung = (await H.q("select objekt, an, titel, text from public.notify_auto_taeglich_soll($1::date) where objekt like 'todo:kette:%' order by objekt, an", [ECHT]));
  r.eskalation = (await H.q("select quelle_id, an, text from public.aufgabe_eskalation_soll(now()) where quelle_id like 'aufgabe-eskal:kette:%' order by quelle_id"));
  r.mz = {};
  for (const k of ["einsatzleiter", "verwaltung", "fuhrpark", "material"]) r.mz[k] = await H.als(k, "select public.tagesbericht_mein_zwilling_lesen() r");
  return r;
}

let W; let B; let H; let HB;
beforeAll(async () => {
  // DF_EF=<fichier> : le lot « faits de fin » (20261208010500, autre branche, posé AVANT ce lot ; il redéfinit ticken et
  // ausfuehren, que ce lot ne touche pas) joué dans les DEUX mondes (corps de fonctions seulement) — la même batterie doit tenir
  const ef = process.env.DF_EF ? fs.readFileSync(process.env.DF_EF, "utf8") : null;
  [W, B] = await Promise.all([weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", EING] }), weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", EING, ...LOT] })]);   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  if (ef) { await W.exec(ef); await B.exec(ef); }
  if (ef) zeigen(`[DF] monde avec 20261208010500 (faits de fin) : ${(await W.query("select to_regprocedure('public.netz_ende_fakten_an()') is not null r")).rows[0].r}`);
  await seed(W); await seed(B);
  H = helfer(W); HB = helfer(B);
}, 1_800_000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① les fichiers", () => {
  it("sans les lignes du lot, les corps = leurs bases ; les inverses les rendent ; aucun DELETE, aucune paie", () => {
    const BASIS = {
      VE: [lies("supabase/migrations/20261202000520_netz_echt_alles.sql"), "create or replace function public.netz_motor_vorgang_oeffnen", "grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;"],
      FM1: [lies("supabase/migrations/20261130198200_g4_eskalation_episode.sql"), "create or replace function public.aufgabe_eskalation_soll", "revoke all on function public.aufgabe_eskalation_soll(timestamptz) from public, anon, authenticated, service_role;"],
      FM2: [lies("supabase/migrations/20261130132000_l7_rappels_vertagung_aushang.sql"), "create or replace function public.notify_auto_taeglich_soll", "revoke all on function public.notify_auto_taeglich_soll(date) from public, anon, authenticated;"],
      DF: [lies("supabase/migrations/20261208010500_netz_ende_fakten.sql"), "create or replace function public.netz_motor_ticken()", "\n$$;"],
      MZP: [lies("supabase/migrations/20261205112300_tagesbericht_mein_zwilling.sql"), "create or replace function public.tagesbericht_mein_zwilling_lesen", "grant execute on function public.tagesbericht_mein_zwilling_lesen() to authenticated, service_role;"],
    };
    const stueck = (s, a, e) => { const i = s.indexOf(a); const j = s.indexOf(e, i) + e.length; expect(i).toBeGreaterThan(-1); return s.slice(i, j); };
    const paare = [["VE", M_VE, "VE"], ["FM1", M_FM, "FM"], ["FM2", M_FM, "FM"], ["MZP", M_MZ, "MZP"], ["DF", M_DF, "DF"]];
    for (const [b, m, t] of paare) {
      const [src, a, e] = BASIS[b];
      const base = stueck(src, a, e);
      expect(ohne(stueck(mig(m), a, e), t), b).toBe(base);
      expect(inv(m), b).toContain(base);
    }
    expect(mig(M_VE).split("\n").filter((l) => l.includes("-- lot VE")).length).toBe(3);
    expect(mig(M_DF).split("\n").filter((l) => l.includes("-- lot DF")).length).toBe(6);   // trois d'en-tête + trois lignes
    expect(mig(M_DF).split("\n").filter((l) => l.includes("-- lot EF")).length).toBe(6);   // les cinq lignes du lot EF gardées + une d'en-tête
    expect(M_DF < "20261208023000").toBe(true);   // deux lignes d'en-tête + la ligne
    for (const m of LOT) {
      for (const t of [mig(m), inv(m)]) {
        const code = t.replace(/--[^\n]*/g, "");
        expect(code, m).not.toMatch(/\bdelete\b|\btruncate\b/i);
        expect(code, m).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto|zeitbefund|urlaub_/i);
      }
      expect(m > "20261208020000").toBe(true);
    }
  });
});

describe("② clés AUS = l'arbre d'avant à l'octet", () => {
  it("prosrc sans les lignes = la base ; droits identiques", async () => {
    const alle = [...KORPUS.VE, ...KORPUS.FM, ...KORPUS.MZP, ...KORPUS.DF];
    const k = (await H.eins(KOERPER(alle))).r; const kb = (await HB.eins(KOERPER(alle))).r;
    const sans = (f) => ohne(ohne(ohne(ohne(k[f] || k[Object.keys(k).find((x) => nurName(x) === nurName(f))], "VE"), "FM"), "MZP"), "DF");
    const base = (f) => kb[f] || kb[Object.keys(kb).find((x) => nurName(x) === nurName(f))];
    for (const f of alle) expect(sans(f), f).toBe(base(f));
    const RECHTE = `select jsonb_agg(jsonb_build_object('f', f, 'r', r, 'e', has_function_privilege(r, ('public.' || f)::regprocedure, 'execute')) order by f, r) r
      from unnest($1::text[]) f, unnest(array['anon', 'authenticated', 'service_role']) r`;
    expect((await H.eins(RECHTE, [alle])).r).toEqual((await HB.eins(RECHTE, [alle])).r);
    zeigen(`[DF] md5 corps (sans lignes du lot) ${md5(alle.map(sans).join("\n"))} = base ${md5(alle.map(base).join("\n"))}`);
  });
  it("la batterie (ouvertures, Fristen, rappels, escalades, Mein Zwilling) : avec = sans le lot", async () => {
    for (const val of [null, "aus", "AN"]) {
      const t = `x${val ? val.toLowerCase() : "0"}_`;
      if (val) await H.schalter({ [K_VE]: val, [K_FM]: val, [K_MZ]: val }); else { await H.aus(K_VE); await H.aus(K_FM); await H.aus(K_MZ); }
      const a = await batterie(W, t); const b = await batterie(B, t);
      expect(neutral(a)).toBe(neutral(b));
      expect(a.auf).toMatchObject({ a: true, b: true, c: true, d: true });   // le défaut d'hier : une semaine = un Vorgang de plus
      if (!val) zeigen(`[DF] md5 batterie AUS (TZ=${process.env.TZ || "-"}) avec ${md5(neutral(a))} = sans ${md5(neutral(b))}`);
    }
    for (const t of ["netz_vorgang_eindeutig_journal", "netz_frist_mindest_journal"]) {
      expect((await H.eins(`select count(*)::int r from public.${t}`)).r, t).toBe(0);
    }
    await H.aus(K_VE); await H.aus(K_FM); await H.aus(K_MZ);
  });
});

describe("③ netz:vorgang_eindeutig_1208 AN", () => {
  it("même identité ouverte → rien ouvert ; autre sujet, autre étape → ouvert", async () => {
    const t = "ve1_";
    // deux doublons nés clé AUS (le cas de la prod), puis la clé
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `${t}s01_20261130`, "dossier", 4)).not.toBeNull();
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `${t}s01_20261207`, "dossier", 3)).not.toBeNull();
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `plan_fahrzeug_bedarf_${t}s05_20261130`, "dossier", 3)).not.toBeNull();
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `plan_fahrzeug_bedarf_${t}s05_20261207`, "dossier", 3)).not.toBeNull();
    await H.schalter({ [K_VE]: "an" });
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `${t}s01_20261214`)).toBeNull();
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `plan_fahrzeug_bedarf_${t}s05`)).toBeNull();                 // sans date
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `plan_fahrzeug_bedarf_${t}s05_20261214`)).toBeNull();
    expect(await oeffnen(H, "fahrzeug_nehmen", 2, `${t}s06_20261214`)).not.toBeNull();                          // autre sujet
    expect(await oeffnen(H, "fahrzeug_nehmen", 3, `${t}s01_20261214`)).not.toBeNull();                          // autre étape
    expect((await H.eins("select public.netz_vorgang_identitaet('fahrzeug_nehmen', 1, 'plan:fahrzeug_bedarf:abc.20261207') r")).r).toBe("fahrzeug_nehmen#1|abc");
    expect((await H.eins("select public.netz_vorgang_identitaet('x', 1, 'lohn_2026_11') r")).r).toBe("x#1|lohn_2026_11");
  });
  it("comptage à blanc : rien écrit, comptes par profil ; GF seule ; clôture journalisée ; retour exact", async () => {
    const vorher = await zeilen(H, "ve1_");
    expect(await H.als("verwaltung", "select public.netz_vorgang_eindeutig_bereinigen(true) r")).toMatch(/^42501 /);
    expect(await H.als("teamleiter", "select public.netz_vorgang_eindeutig_bereinigen(false) r")).toMatch(/^42501 /);
    const blanc = await H.als("chefin", "select public.netz_vorgang_eindeutig_bereinigen(true) r");
    // 2 doublons ici + 2 par batterie de ② (trois batteries) = 8, tous fahrzeug_nehmen #2 (profil fuhrpark)
    expect(blanc).toMatchObject({ trocken: true, zu_schliessen: 8, nach_ablauf: { "fahrzeug_nehmen#2": 8 } });
    expect(blanc.nach_profil.fuhrpark.zu_schliessen).toBe(8);
    expect(await zeilen(H, "ve1_")).toEqual(vorher);
    await H.aus(K_VE);
    expect(await H.als("chefin", "select public.netz_vorgang_eindeutig_bereinigen(false) r")).toMatch(/^55000 /);
    await H.schalter({ [K_VE]: "an" });
    const echt = await H.als("chefin", "select public.netz_vorgang_eindeutig_bereinigen(false) r");
    expect(echt).toMatchObject({ trocken: false, zu_schliessen: 8, geschlossen: 8 });
    const nach = await zeilen(H, "ve1_");
    expect(nach.filter((z) => z.includes("|geschlossen|doppelt_zusammengefuehrt|")).map((z) => z.split("|")[1]).sort())
      .toEqual(["plan_fahrzeug_bedarf_ve1_s05_20261130", "ve1_s01_20261130"]);   // le plus récent reste (ouverture, puis date du suffixe)
    expect((await H.eins("select count(*)::int r from public.netz_vorgang_eindeutig_journal where lauf = $1", [echt.lauf])).r).toBe(8);
    expect((await H.als("chefin", "select public.netz_vorgang_eindeutig_bereinigen(true) r")).zu_schliessen).toBe(0);
    const z = await H.als("chefin", "select public.netz_vorgang_eindeutig_zurueck($1) r", [echt.lauf]);
    expect(z).toMatchObject({ wieder_offen: 8, journal: 8 });
    expect(await zeilen(H, "ve1_")).toEqual(vorher);
    await H.aus(K_VE);
  });
});

describe("④ netz:frist_mindest_1208 AN", () => {
  it("Vorgänge neufs : Frist = ouverture + 14 j (dossier et motor) ; Frist légale inchangée ; N par app_config", async () => {
    await H.schalter({ [K_FM]: "an" });
    const frist = async (id) => (await H.eins("select frist::text r from public.netz_motor_vorgaenge where id = $1", [id])).r;
    const auf = (await H.eins("select (now() at time zone 'Europe/Berlin')::date - 3 d")).d;
    const plus = (n) => { const d = new Date(auf); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    expect(await frist(await oeffnen(H, "fahrzeug_nehmen", 2, "fm1_s01_20261207"))).toBe(plus(14));
    expect(await frist(await oeffnen(H, "fahrzeug_nehmen", 3, "fm1_s02", "motor"))).toBe(plus(14));
    const legal = await oeffnen(H, "fahrzeug", 3, "fm1_s02");
    expect(legal).not.toBeNull();
    expect(await frist(legal)).not.toBe(plus(14));
    expect((await H.eins("select count(*)::int r from public.netz_frist_mindest_journal where ziel_id = $1", [legal])).r).toBe(0);
    await H.q("insert into public.app_config (key, value) values ('netz_frist_mindest', '{\"tage\": 20}') on conflict (key) do update set value = excluded.value");
    expect(await frist(await oeffnen(H, "fahrzeug_nehmen", 2, "fm1_s07"))).toBe(plus(20));
    await H.q("update public.app_config set value = '{\"tage\": 14}' where key = 'netz_frist_mindest'");
  });
  it("Vorgänge déjà ouverts : comptage à blanc, relevé journalisé, rappels programmés tombés, le moteur n'escalade pas ; retour exact", async () => {
    await H.aus(K_FM);
    const alt = await oeffnen(H, "fahrzeug_nehmen", 2, "fm2_s01", "dossier", 5);
    const altLegal = await oeffnen(H, "fahrzeug", 3, "fm2_s02", "dossier", 5);
    await H.q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, simuliert, zustand, faellig_ab)
      values ('erinnern:banc:fm2', 'erinnern', $1, 'fahrzeug_nehmen', 2, 'fm2_s01', 1, 2, false, 'wartet', now() + interval '1 hour')`, [alt]);
    const vorher = await zeilen(H, "fm2_");
    const blanc = await H.als("chefin", "select public.netz_frist_mindest_anwenden(true) r");
    expect(blanc.trocken).toBe(true);
    expect(blanc.tage).toBe(14);
    expect(blanc.vorgaenge.aendern).toBeGreaterThan(0);
    expect(blanc.vorgaenge.ausnahme_legal["fahrzeug#3"]).toBeGreaterThan(0);
    expect(blanc.vorgaenge.erinnern_programmiert_fallen).toBe(1);
    expect(await zeilen(H, "fm2_")).toEqual(vorher);
    expect(await H.als("verwaltung", "select public.netz_frist_mindest_anwenden(true) r")).toMatch(/^42501 /);
    expect(await H.als("chefin", "select public.netz_frist_mindest_anwenden(false) r")).toMatch(/^55000 /);
    await H.schalter({ [K_FM]: "an" });
    const echt = await H.als("chefin", "select public.netz_frist_mindest_anwenden(false) r");
    expect(echt.geaendert).toBe(blanc.vorgaenge.aendern);
    expect(echt.erinnern_hinfaellig).toBe(1);
    const fr = async (id) => (await H.eins("select frist::text r from public.netz_motor_vorgaenge where id = $1", [id])).r;
    const auf5 = (await H.eins("select ((now() at time zone 'Europe/Berlin')::date - 5 + 14)::text d")).d;
    expect(await fr(alt)).toBe(auf5);
    expect(await fr(altLegal)).not.toBe(auf5);
    expect((await H.eins("select zustand r from public.netz_motor_aktionen where schluessel = 'erinnern:banc:fm2'")).r).toBe("hinfaellig");
    expect((await H.als("chefin", "select public.netz_frist_mindest_anwenden(true) r")).vorgaenge.aendern).toBe(0);
    // le moteur : aucune Erinnerung neuve sur une étape dont la Frist effective est à venir
    await W.exec("begin");
    try {
      await H.eins("select public.netz_motor_ticken() r");
      expect((await H.eins(`select count(*)::int r from public.netz_motor_aktionen a join public.netz_motor_vorgaenge v on v.id = a.vorgang_id
        where a.aktion = 'erinnern' and a.zustand <> 'hinfaellig' and v.frist > (now() at time zone 'Europe/Berlin')::date`)).r).toBe(0);
    } finally { await W.exec("rollback"); }
    expect(await H.als("chefin", "select public.netz_frist_mindest_zurueck() r")).toMatch(/^55000 /);
    await H.aus(K_FM);
    const z = await H.als("chefin", "select public.netz_frist_mindest_zurueck() r");
    expect(z.erinnern).toBe(1);
    expect(await zeilen(H, "fm2_")).toEqual(vorher);
    expect((await H.eins("select zustand r from public.netz_motor_aktionen where schluessel = 'erinnern:banc:fm2'")).r).toBe("wartet");
  });
  it("tâches de chaîne : rappel et escalade à la Frist effective ; Frist légale comme hier", async () => {
    const lesen = async () => ({
      e: (await H.q("select quelle_id from public.aufgabe_eskalation_soll(now()) where quelle_id like 'aufgabe-eskal:kette:%' order by 1")).map((x) => x.quelle_id),
      n: (await H.q("select objekt from public.notify_auto_taeglich_soll($1::date) where objekt like 'todo:kette:%' order by 1", [ECHT])).map((x) => x.objekt) });
    const vorher = await lesen();
    expect(vorher.n.length).toBe(5);
    await H.schalter({ [K_FM]: "an" });
    const nach = await lesen();
    // seule la tâche de l'étape légale (abwesenheit_ersatz#1, EFZG) reste due
    expect(nach.n).toEqual(["todo:kette:funktion_folge:abwesenheit_ersatz:s02:folge_1"]);
    expect(nach.e.every((q) => q.includes("abwesenheit_ersatz:s02:folge_1"))).toBe(true);
    expect(nach.e.length).toBeGreaterThan(0);
    const blanc = await H.als("chefin", "select public.netz_frist_mindest_anwenden(true) r");
    expect(blanc.aufgaben).toMatchObject({ offen: 5, aendern: 4, ausnahme_legal: 1, heute_ueberfaellig_vorher: 5, heute_ueberfaellig_nachher: 1 });
    await H.aus(K_FM);
    expect(await lesen()).toEqual(vorher);
  });
});

describe("⑤ zwilling:mein_profil_schritte_1208", () => {
  it("AUS : le membre du profil sans la fonction ne voit rien ; AN : il voit l'étape, sa partie ; Frist effective ; paie jamais", async () => {
    const ids = (r) => (r.schritte || []).map((s) => `${s.aufgabe_id}|${s.via || "funktion"}`).sort();
    const fp0 = await H.als("fuhrpark", "select public.tagesbericht_mein_zwilling_lesen() r");
    expect(fp0.funktionen).toEqual([]);
    expect(fp0.schritte).toEqual([]);
    await H.schalter({ [K_MZ]: "an" });
    const fp = await H.als("fuhrpark", "select public.tagesbericht_mein_zwilling_lesen() r");
    expect(ids(fp)).toEqual(["kette:funktion_folge:fahrzeug_nehmen:s01_20261130:folge_1|profil"]);
    expect(fp.schritte[0]).toMatchObject({ nr: 1, anzahl: 3, profil: "fuhrpark", frist: tag(-2), naechster: { nr: 2 } });
    const ma = await H.als("material", "select public.tagesbericht_mein_zwilling_lesen() r");
    expect(ids(ma)).toEqual(["kette:funktion_folge:df_teile:s03:folge_1:teil_1|teil"]);
    expect(ma.schritte[0]).toMatchObject({ teil: 1, teile_anzahl: 2, titel: "Teil Material" });
    expect(ids(await H.als("qm", "select public.tagesbericht_mein_zwilling_lesen() r"))).toEqual([]);      // sa partie est faite
    expect(ids(await H.als("lohn", "select public.tagesbericht_mein_zwilling_lesen() r"))).toEqual([]);    // paie : jamais
    const el = await H.als("einsatzleiter", "select public.tagesbericht_mein_zwilling_lesen() r");        // porteur de fp : comme hier
    expect(ids(el)).toEqual(["kette:funktion_folge:fahrzeug_nehmen:s01_20261130:folge_1|funktion"]);
    await H.schalter({ [K_FM]: "an" });
    const fpF = await H.als("fuhrpark", "select public.tagesbericht_mein_zwilling_lesen() r");
    expect(fpF.schritte[0].frist).toBe(EFF);
    expect((await H.als("einsatzleiter", "select public.tagesbericht_mein_zwilling_lesen() r")).schritte[0].frist).toBe(EFF);
    zeigen(`[DF] Mein Zwilling AN : fuhrpark ${ids(fpF).length} étape(s) via profil, Frist ${fpF.schritte[0].frist} ; material ${ids(ma).length} partie`);
    await H.aus(K_FM); await H.aus(K_MZ);
  });
});

describe("⑦ 20261208022000 : le suivi « dossier » en avance d'une étape", () => {
  it("tâche précédente ouverte → pas d'escalade ; fermée → Frist depuis la fermeture ; légale et introuvable : comme hier", async () => {
    await H.aus(K_VE); await H.aus(K_FM);
    // fahrzeug_nehmen#2 « s01_20261130 » : la tâche folge_1 (seed) est OUVERTE ; ouvert il y a 30 jours → Frist dépassée
    const v = await oeffnen(H, "fahrzeug_nehmen", 2, "s01_20261130", "dossier", 30);
    expect(v).not.toBeNull();
    await H.q("update public.netz_motor_vorgaenge set frist = $2::date where id = $1", [v, tag(-20)]);   // Frist du modèle (jour de banc) → dépassée de 20 jours
    const ab = (sql, p) => H.eins(sql, p).then((x) => x.r);
    const lage = await ab("select public.netz_dossier_vorgaenger_lage() r");
    expect(lage["kette:funktion_folge:fahrzeug_nehmen:s01_20261130:folge_1"]).toMatchObject({ s: "zugewiesen", zu: null });
    const FA = "select public.netz_dossier_frist_ab($1, $2, $3, $4, $5::date, $6::jsonb)::text r";
    expect(await ab(FA, ["fahrzeug_nehmen", 2, "s01_20261130", "dossier", tag(-20), J(lage)])).toBeNull();
    expect(await ab(FA, ["fahrzeug_nehmen", 2, "s01_20261130", "motor", tag(-20), J(lage)])).toBe(tag(-20));
    expect(await ab(FA, ["fahrzeug_nehmen", 1, "s01_20261130", "dossier", tag(-20), J(lage)])).toBe(tag(-20));
    expect(await ab(FA, ["fahrzeug_nehmen", 2, "inconnu", "dossier", tag(-20), J(lage)])).toBe(tag(-20));
    // parties : une ouverte → null ; toutes fermées → depuis la plus tardive
    const teile = { "kette:funktion_folge:df_teile:s03:folge_1:teil_1": { s: "zugewiesen", zu: null }, "kette:funktion_folge:df_teile:s03:folge_1:teil_2": { s: "erledigt", zu: tag(-1) } };
    expect(await ab(FA, ["df_teile", 2, "s03", "dossier", tag(-20), J(teile)])).toBeNull();
    teile["kette:funktion_folge:df_teile:s03:folge_1:teil_1"] = { s: "erledigt", zu: tag(-25) };
    expect(await ab(FA, ["df_teile", 2, "s03", "dossier", tag(-20), J(teile)])).toBe(tag(13));
    // fermée il y a 25 jours : max(fermeture + 1 jour ouvré, fermeture + 14) = il y a 11 jours ; Frist légale (fahrzeug#3) : comme hier
    const zu = { "kette:funktion_folge:fahrzeug_nehmen:s01_20261130:folge_1": { s: "erledigt", zu: tag(-25) }, "kette:funktion_folge:fahrzeug:s09:folge_2": { s: "zugewiesen", zu: null } };
    expect(await ab(FA, ["fahrzeug_nehmen", 2, "s01_20261130", "dossier", tag(-20), J(zu)])).toBe(tag(-11));
    expect(await ab(FA, ["fahrzeug", 3, "s09", "dossier", tag(-20), J(zu)])).toBe(tag(-20));
    // le moteur (transaction annulée) : AUS → le suivi escalade ; AN → aucune Erinnerung sur lui ; tâche fermée hier → toujours rien
    const erinn = `select count(*)::int r from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern'`;
    const lauf = async () => {
      await W.exec("begin");
      try {
        // rot-c (10.12) : le passage d'essai part au jour RÉEL (an_seit = maintenant, premier passage dans la transaction) ; son jour
        // de modèle doit être le jour ouvré SUIVANT le jour réel — la situation du banc écrit le 08.12 (HEUTE = 09.12). Le HEUTE fixe
        // tombait derrière le jour réel dès le 10.12 (0 jour ouvré écoulé : aucun rappel, clé AUS ou AN). Annulé avec la transaction.
        await W.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
          as $$ select public.netz_motor_werktage_plus(date '${ECHT}', 1) $$`);
        let r; let n = 0;
        do { r = (await H.eins("select public.netz_motor_ticken() r")).r; n += 1; } while (r?.lauf === "teil" && n < 200);
        if (process.env.DF_DEBUG) zeigen(`[DF] ⑦ ticken ${J(r)} ${J(await H.q("select aktion, zustand, palier, stufe from public.netz_motor_aktionen where vorgang_id = $1", [v]))} ${J(await H.q("select frist::text, eroeffnet_am::text, herkunft, stand from public.netz_motor_vorgaenge where id = $1", [v]))}`);
        return await ab(erinn, [v]);
      } finally { await W.exec("rollback"); }
    };
    const ausN = await lauf();
    zeigen(`[DF] ⑦ suivi dossier en avance : Erinnerungen AUS ${ausN}`);
    expect(ausN).toBeGreaterThan(0);
    await H.schalter({ [K_FM]: "an" });
    expect(await lauf()).toBe(0);
    const koord = (await H.eins("select value r from public.app_state where key = 'state:koordination'")).r;
    const setz = (todos) => H.q("update public.app_state set value = $1 where key = 'state:koordination'", [J({ ...(typeof koord === "string" ? JSON.parse(koord) : koord), todos })]);
    const alt = (typeof koord === "string" ? JSON.parse(koord) : koord).todos;
    const zuAm = (iso) => alt.map((t) => (t.id === "kette:funktion_folge:fahrzeug_nehmen:s01_20261130:folge_1" ? { ...t, status: "erledigt", erledigtAm: iso } : t));
    try {
      await setz(zuAm(new Date(Date.now() - 864e5).toISOString()));
      expect(await lauf()).toBe(0);
      await setz(zuAm(new Date(Date.now() - 25 * 864e5).toISOString()));
      expect(await lauf()).toBeGreaterThan(0);
    } finally { await setz(alt); }
    // aucune écriture du lot : la Frist de la table est restée
    expect(await ab("select count(*)::int r from public.netz_motor_vorgaenge where id = $1 and stand = 'offen'", [v])).toBe(1);
    await H.aus(K_FM);
  });
});

describe("⑥ inverses", () => {
  it("55000 sous la clé ; puis les corps d'avant, les aides retirées", async () => {
    for (const [m, k] of [[M_DF, K_FM], [M_MZ, K_MZ], [M_FM, K_FM], [M_VE, K_VE]]) {
      await H.schalter({ [k]: "an" });
      await expect(W.exec(inv(m))).rejects.toMatchObject({ code: "55000" });
      await H.aus(k);
    }
    for (const m of [M_DF, M_MZ, M_FM, M_VE]) await W.exec(inv(m));
    await spaeter1224(W);
    const alle = [...KORPUS.VE, ...KORPUS.FM, ...KORPUS.MZP, ...KORPUS.DF];
    expect((await H.eins(KOERPER(alle))).r).toEqual((await HB.eins(KOERPER(alle))).r);
    for (const f of ["netz_vorgang_eindeutig_an()", "netz_frist_mindest_an()", "tagesbericht_mein_profil_schritte_an()", "netz_dossier_vorgaenger_lage()"]) {
      expect((await H.eins(`select to_regprocedure('public.${f}') is null r`)).r, f).toBe(true);
    }
    expect((await H.eins("select count(*)::int r from pg_trigger where tgname = 'netz_frist_mindest'")).r).toBe(0);
    // les journaux non vides restent (aucun DELETE)
    expect((await H.eins("select to_regclass('public.netz_vorgang_eindeutig_journal') is not null r")).r).toBe(true);
  });
});
