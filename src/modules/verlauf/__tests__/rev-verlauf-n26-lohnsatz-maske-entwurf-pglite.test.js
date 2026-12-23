// ============================================================
//  n° 26 (11.11.2026) — banc des migrations 20261111304000–304300 (ex-brouillon « NUMÉRO À VENIR »),
//  jouées sur la chaîne complète (PGlite). Rien n'est posé nulle part : les fichiers sont lus ici.
//
//  ① parité AUS : interrupteur absent, chaque RPC du journal et la lecture directe rendent
//     EXACTEMENT ce qu'elles rendaient avant le brouillon, pour Teamleiter, Lohn et Admin ;
//  ② AN : taux par personne (n° 26), correction de Fixgehalt/taux (H1), lecture directe (H5)
//     masqués pour le Teamleiter ; Lohn et Admin lisent tout ;
//  ③ H2 : la correction d'une pièce médicale suit sa ligne d'origine ;
//  ④ rejouable, signatures et SECURITY inchangées, role_permissions intact.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../../../__tests__/w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../../lib/rechteSpeicher.js";

// Les quatre migrations numérotées par le coordinateur (11.11.2026), dans l'ordre de la chaîne.
const N26 = ["20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql", "20261111304100_rev_verlauf_h2_korrektur_medizin.sql",
  "20261111304200_rev_verlauf_h5_direkt_lesen.sql", "20261111304300_rev_verlauf_seite_maske.sql"];
// A3 23.12 : 20261223520300 und 520400 bauen auf den vier Migrationen auf (verlauf_korrigierte_aktion) ; ohne sie können sie nicht gespielt werden.
const NACH_N26 = ["20261223520300_verlauf_personendaten_ohne_wert_1223.sql", "20261223520400_verlauf_lohnsaetze_1223.sql"];
const ENTWURF = N26.map((f) => fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations", f), "utf8")).join("\n");
const ROLLEN = ["teamleiter", "lohn", "administrator"];
const uid = (i) => `00000000-0000-4000-8000-0000000e26${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const SEITE = "public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schalter = async (wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null
    ? `update public.app_config set value = value - 'verlauf:lohnsatz_maske' where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object('verlauf:lohnsatz_maske', $1::text) where key = 'read_from'`,
  wert == null ? [] : [wert]);
};

const ZEILEN = [
  // ref, aktion, vorher, nachher, payload
  ["n26-grund", "grundlohn_geaendert", "16,50", "18,25", { details: null }],
  ["n26-kond", "lohn_kondition_gesetzt", null, "Fix SIPO: 19,00 €", { details: { mitarbeiterId: "ma-7", art: "fix", wert: 19 } }],
  ["n26-waise", "verwaister_stundenlohn_entfernt", "17", null, { details: { id: "ma-x", std: 17, feste: { SIPO: 18 } } }],
  ["n26-fix", "buero_kondition", '{"modus":"fix","fixgehalt":2600}', '{"modus":"fix","fixgehalt":2800}', { id: "fix-1" }],
  ["n26-korr-fix", "eintrag_richtiggestellt", '{"modus":"fix","fixgehalt":2800}', "2900",
    { details: { art: "korrektur", korrigiert: "fix-1", vorher: { aktion: "buero_kondition" }, richtig: "2900" } }],
  ["n26-korr-satz", "eintrag_richtiggestellt", "18,25", "18,52",
    { details: { art: "korrektur", korrigiert: "x", vorher: { aktion: "grundlohn_geaendert" }, richtig: "18,52" } }],
  ["n26-regel", "zuschlag_regel_geaendert", "2", "3", { details: null }],
  ["n26-plan", "schicht_bestaetigt", "offen", "bestaetigt", { details: { maId: "ma-7" } }],
];

const lies = (r) => als(r, async () => ({
  seite: await q(`select ref, aktion, vorher, nachher, details from public.verlauf_seite(p_domaene => 'lohn', p_limit => 500) where ref like 'n26-%' order by ref`),
  richt: await q(`select ref, vorher, nachher, details from public.verlauf_richtigstellungen() where ref like 'n26-%' order by ref`),
  direkt: await q(`select ref_text as ref, vorher, nachher from public.event_log where quelle_key = 'verlauf' and ref_text like 'n26-%' order by ref_text`),
}));
const nachRef = (z) => Object.fromEntries(z.map((x) => [x.ref, x]));

let VOR;
let rpVor;
beforeAll(async () => {
  db = await r32Base({ ohne: [...N26, ...NACH_N26] });   // la chaîne d'AVANT les quatre migrations n° 26 : l'instantané VOR est l'état de prod
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.n26@test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing",
      [uid(i), `${r}.n26@test`, ROLLE_ZU_DROLE[r]]);
  }
  for (const [ref, aktion, vorher, nachher, payload] of ZEILEN) {
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
             values (now(), 'lohn.n26', 'lohn', $1, $2, 'Test', 'lohn', $3, $4, $5, $6::jsonb, false, 'verlauf')`,
    [aktion, SUB.lohn, ref, vorher, nachher, JSON.stringify(payload)]);
  }
  rpVor = (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
  VOR = {};
  for (const r of ROLLEN) VOR[r] = await lies(r);
  await db.exec(ENTWURF);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("n° 26 · brouillon SQL — ① AUS = octet pour octet comme avant", () => {
  it("interrupteur absent : verlauf_seite, verlauf_richtigstellungen et la lecture directe inchangés", async () => {
    await schalter(null);
    for (const r of ROLLEN) expect(await lies(r), r).toEqual(VOR[r]);
  }, 120000);
  it("toute autre valeur que « an » : inchangé", async () => {
    await schalter("ein");
    for (const r of ROLLEN) expect(await lies(r), r).toEqual(VOR[r]);
    await schalter(null);
  }, 120000);
  it("le témoin : AUS, le Teamleiter lit bien aujourd'hui le taux en clair (c'est ce que n° 26 ferme)", async () => {
    const z = nachRef(VOR.teamleiter.seite);
    expect(z["n26-grund"].nachher).toBe("18,25");
    expect(nachRef(VOR.teamleiter.direkt)["n26-fix"].vorher).toContain("2600");   // H5 : la lecture directe contourne le masque Fixgehalt
  });
});

describe("n° 26 · brouillon SQL — ② AN", () => {
  it("Teamleiter : taux, corrections et Fixgehalt masqués ; les autres lignes intactes", async () => {
    await schalter("an");
    const t = await lies("teamleiter");
    const z = nachRef(t.seite);
    expect([z["n26-grund"].vorher, z["n26-grund"].nachher]).toEqual(["—", "—"]);
    expect(z["n26-kond"].vorher).toBe(null);
    expect(z["n26-kond"].nachher).toBe("—");
    expect(z["n26-kond"].details).toEqual({ mitarbeiterId: "ma-7", art: "fix", wert: "—" });
    expect(z["n26-waise"].details).toEqual({ id: "ma-x", std: "—", feste: "—" });
    expect(JSON.parse(z["n26-fix"].vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    expect(JSON.parse(z["n26-korr-fix"].vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    expect(z["n26-korr-fix"].nachher).toBe("—");
    expect(z["n26-korr-fix"].details.richtig).toBe("—");
    expect([z["n26-korr-satz"].vorher, z["n26-korr-satz"].nachher]).toEqual(["—", "—"]);
    const vor = nachRef(VOR.teamleiter.seite);
    expect(z["n26-regel"]).toEqual(vor["n26-regel"]);
    expect(z["n26-plan"]).toEqual(vor["n26-plan"]);
    // la porte des corrections rend la même chose
    const rz = nachRef(t.richt);
    expect(rz["n26-korr-fix"].nachher).toBe("—");
    // H5 : la lecture directe ne rend plus ces lignes, les autres oui
    const d = nachRef(t.direkt);
    for (const ref of ["n26-grund", "n26-kond", "n26-waise", "n26-fix", "n26-korr-fix", "n26-korr-satz"]) expect(d[ref], ref).toBeUndefined();
    expect(d["n26-regel"]).toBeTruthy();
    await schalter(null);
  }, 120000);
  it("Lohn et Administrator : tout comme avant, interrupteur posé", async () => {
    await schalter("an");
    for (const r of ["lohn", "administrator"]) expect(await lies(r), r).toEqual(VOR[r]);
    await schalter(null);
  }, 120000);
});

describe("n° 26 · brouillon SQL — ③ H2", () => {
  it("la correction d'une pièce médicale suit sa ligne (AN), pas avant (AUS)", async () => {
    // une ligne d'origine médicale cachée à qui n'a pas le droit, et sa correction sans marque
    const orig = { id: "dok-1", details: { kategorie: "medizinisch", dokumentId: "d-1", typId: "t-1", mitarbeiterId: "ma-7" } };
    const korr = { details: { art: "korrektur", korrigiert: "dok-1", vorher: { aktion: "dokument_geprueft" } } };
    const versteckt = async (payload, aktion) => (await q(
      "select public.verlauf_med_verdeckt($1, null, $2::jsonb) v", [aktion, JSON.stringify(payload)]))[0].v;
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
             values (now(), 'dok.n26', 'verwaltung', 'dokument_geprueft', $1, 'Test', 'verwaltung', 'x26-dok', $2::jsonb, false, 'verlauf')`,
    [SUB.lohn, JSON.stringify(orig)]);
    const origVerdeckt = await als("teamleiter", () => versteckt(orig, "dokument_geprueft"));
    expect(origVerdeckt, "le cas n'est pas vide : la ligne d'origine est bien cachée au Teamleiter").toBe(true);
    await schalter(null);
    expect(await als("teamleiter", () => versteckt(korr, "eintrag_richtiggestellt"))).toBe(false);
    await schalter("an");
    expect(await als("teamleiter", () => versteckt(korr, "eintrag_richtiggestellt"))).toBe(origVerdeckt);
    // ligne d'origine introuvable : comme aujourd'hui
    expect(await als("teamleiter", () => versteckt({ details: { ...korr.details, korrigiert: "gibt-es-nicht" } }, "eintrag_richtiggestellt"))).toBe(false);
    await schalter(null);
  }, 120000);
});

describe("n° 26 · brouillon SQL — ④ forme", () => {
  it("rejouable, même résultat", async () => {
    await schalter("an");
    const vor = await lies("teamleiter");
    await db.exec(ENTWURF);
    expect(await lies("teamleiter")).toEqual(vor);
    await schalter(null);
    for (const r of ROLLEN) expect(await lies(r), r).toEqual(VOR[r]);
  }, 300000);
  it("verlauf_seite : SECURITY DEFINER, search_path, retour inchangés ; masques internes ; role_permissions intact", async () => {
    const f = (await q(`select p.prosecdef, p.proconfig, pg_get_function_result(p.oid) r from pg_proc p where p.oid = '${SEITE}'::regprocedure`))[0];
    expect(f.prosecdef).toBe(true);
    expect(String(f.proconfig)).toMatch(/search_path=public, pg_temp/);
    expect(f.r).toMatch(/^TABLE\(server_id bigint, id text, ts timestamp with time zone/);
    for (const fn of ["public.verlauf_wert_maske(text, text, jsonb, boolean, text)", "public.verlauf_details_maske(text, jsonb, boolean)"])
      expect((await q(`select has_function_privilege('authenticated', '${fn}', 'execute') x`))[0].x, fn).toBe(false);
    const rp = (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
    expect(rp).toEqual(rpVor);
    const reste = await q(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                            where n.nspname = 'public' and p.prosrc like '%verlauf_ohne_fixgehalt(l.%'`);
    expect(reste).toEqual([]);
  }, 120000);
});
