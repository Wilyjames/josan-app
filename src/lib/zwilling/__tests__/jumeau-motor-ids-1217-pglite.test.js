// ============================================================
//  C8 LOT 5 (REPRISE, 17.12.2026) — 20261217200800 (ids moteur EN PROD), 20261217201000 (catalogue aligné, pose 1217-d) et
//  20261217200900 (commentaire de 400200), arbre ENTIER. DONNÉES INVENTÉES (niveaux de banc).
//  L'état de la prod est reconstruit : jumeau_katalog_1216 = le RELEVÉ FIGÉ de ce que 400000 a posé vers 01h
//  (scripts/adapt-jumeau-1216/katalog-prod-1217.json : 335 Abläufe, 943 lignes, 8 ids longs sur 58 lignes), signale_v2_plan
//  avec 9 renvois longs, plus des niveaux du moteur (netz_motor_stufen) posés par un client d'avant C8 lot 4.
//  Lot 5b : LISTE EXPLICITE de trois colonnes, égalités seules. Pose 1217-d : 18 ids longs, 535 Abläufe dans le code.
//   ① l'état prod ;
//   ② 200800 puis 201000 : la liste passe à l'id moteur ; le catalogue serveur porte chaque ligne du client à l'identique
//      (+ les lignes d'Abläufe absents du code, gardées : aucun DELETE) ; renvois des signaux concordants ; un niveau dont la forme
//      moteur existe déjà reste ; TOUT le reste du schéma est intact ; aucune regex, aucune recherche dans le schéma ;
//   ③ rejouées : rien ; staging (200800 à 8 paires déjà passée) → la version à 18 puis 201000 : le même état ;
//   ④ les inverses rendent l'état prod (les lignes insérées par 201000 restent, aucun DELETE) ; re-aller = après ;
//   ⑤ 200900 : le commentaire d'hier → le nouveau ; rejouée : rien ; la garde de paie du corps passe ; l'inverse le rend.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { motorId, motorSchritt } from "../motorId1217.js";
import { SIGNALE } from "../../../modules/signale1216/signalPlan.js";
import { zeilen, zeilenGepostet } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";
import { bilanz } from "../../../../scripts/adapt-jumeau-1216/katalog-angleich-sql.mjs";

const MIG = fs.readFileSync("supabase/migrations/20261217200800_jumeau_motor_ids.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200800_jumeau_motor_ids_inverse.sql", "utf8");
const ZAEHLEN = fs.readFileSync("scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql", "utf8");
const ANG = fs.readFileSync("supabase/migrations/20261217201000_jumeau_katalog_angleich.sql", "utf8");
const ANG_INV = fs.readFileSync("supabase/rollback/20261217201000_jumeau_katalog_angleich_inverse.sql", "utf8");
const PROD_ZEILEN = JSON.parse(fs.readFileSync("scripts/adapt-jumeau-1216/katalog-prod-1217.json", "utf8")).zeilen;
const K_MIG = fs.readFileSync("supabase/migrations/20261217200900_jumeau_meine_ablaeufe_kommentar.sql", "utf8");
const K_INV = fs.readFileSync("supabase/rollback/20261217200900_jumeau_meine_ablaeufe_kommentar_inverse.sql", "utf8");
const PAARE = [...MIG.matchAll(/\('([a-z0-9_]+)', '([a-z0-9_]+)'\)/g)].filter((m) => m[1].length > 40).map((m) => [m[1], m[2]]);
const LANG = PAARE.map((p) => p[0]);
// les 8 ids longs que la prod porte (relevé) ; les 10 autres n'existent que dans le code de la pose
const LANG_PROD = [...new Set(PROD_ZEILEN.map((r) => r.ablauf_id).filter((x) => x.length > 40))].sort();
// C8 (rouges pose 1217) : 201000 est FIGÉE (déjà en prod). Elle a posé les 2 pas d4_verwaltung_einsatz_freigabe, que le catalogue
// corrigé ne porte plus (ils citaient AbwesenheitenView.jsx, fichier de paie : retirés par le rassembleur). Au serveur : 2 lignes
// inertes de plus que le client, gardées (aucun DELETE) ; exactement celles-ci, nommées.
const AUS_DEM_KATALOG = ["d4_verwaltung_einsatz_freigabe#1", "d4_verwaltung_einsatz_freigabe#2"];
// C8 K4 (17.12) : les 6 pas « Tagesbericht schreiben » sont au bureau dans le code ; 201000 (FIGÉE) les a posés « mitarbeiter »,
// 20261217201600 les remet d'aplomb. Ici (avant 201600) : la valeur figée, pour ces 6 lignes nommées seulement.
const VOR_K4 = (r) => (r.ablauf_id === "d2_tagesbericht_tagesbericht_schreiben" && r.nr >= 1 && r.nr <= 6 ? { ...r, profil: "mitarbeiter", auch: [] } : r);
const [A_SCHICHT, A_AUFGABE, A_KRAFT] = ["d1_einsatzsteuerung_schicht_detail_pflegen", "d1_koordination_aufgabe_zuweisen_und_pruefen", "kraftstoff_ablauf_leitstand_belegverfolgung"];
const ZEILE = (r) => `(${[r.ablauf_id, r.ablauf_name].map((x) => `'${x.replace(/'/g, "''")}'`).join(", ")}, ${r.nr}, '${r.titel.replace(/'/g, "''")}', '${r.profil}', array[${r.auch.map((x) => `'${x}'`).join(", ")}]::text[], ${r.frist_werktage == null ? "null" : r.frist_werktage})`;
const sortiert = (xs) => xs.slice().sort((a, b) => (a.ablauf_id < b.ablauf_id ? -1 : a.ablauf_id > b.ablauf_id ? 1 : a.nr - b.nr));
const MUSTER = (ids) => `(^|[^a-z0-9_])(${ids.join("|")})([^a-z0-9_]|$)`;
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;

/** Toutes les colonnes (hors paie) qui portent un id long : { "table.spalte": n }. */
async function langZaehlen({ journale = false } = {}) {
  const sp = await q(`select c.table_name t, c.column_name k from information_schema.columns c
    join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
    where c.table_schema = 'public' and (c.data_type in ('text', 'character varying', 'jsonb') or (c.data_type = 'ARRAY' and c.udt_name in ('_text', '_varchar')))
      and c.table_name !~ '^lohn' and c.table_name not in ('app_state', 'app_state_history')`);
  const out = {};
  for (const { t, k } of sp) {
    if (!journale && /(_verlauf|_journal|_spur|_anpassung|_log|_audit)$/.test(t)) continue;
    const [{ n }] = await q(`select count(*)::int n from public."${t}" where "${k}"::text ~ $1`, [MUSTER(LANG)]);
    if (n) out[`${t}.${k}`] = n;
  }
  return out;
}
const LISTE = ["jumeau_katalog_1216.ablauf_id", "signale_v2_plan.ablauf", "netz_motor_stufen.element"];
const ausserListe = (z) => Object.fromEntries(Object.entries(z).filter(([k]) => !LISTE.includes(k)));
/** Le script de comptage de la prod (lecture seule, même liste) : { tabelle: "lang/kurz" }. */
async function zaehlen() {
  const r = await q(ZAEHLEN.replace(/^--.*$/gm, ""));
  return Object.fromEntries(r.map((x) => [x.tabelle, `${x.lang}/${x.kurz}`]));
}
async function bild() {
  return {
    katalog: await q("select ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage from public.jumeau_katalog_1216 order by 1, 3"),
    plan: await q("select typ, ablauf from public.signale_v2_plan order by 1"),
    stufen: await q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3"),
  };
}

beforeAll(async () => {
  W = await weltAufbauen();
  // l'état de la prod : le catalogue posé vers 01h (relevé, ids longs) ; le plan des signaux avec ses renvois longs (l'inverse de
  // 200800) ; des niveaux posés sur des ids longs par un client d'avant C8 lot 4
  await W.exec("delete from public.jumeau_katalog_1216");   // banc seulement (PGlite) : la table de la pose remplacée par le relevé
  await W.exec(`insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values ${PROD_ZEILEN.map(ZEILE).join(",\n")}`);
  await W.exec(INV);
  const stufe = (art, el, aktion) => q("insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ($1, $2, $3, 1, 'Banc C8')", [art, el, aktion]);
  await stufe("schritt", `${A_KRAFT}#3`, "alle");
  await stufe("ablauf", A_SCHICHT, "erinnern");
  await stufe("schritt", `${A_AUFGABE}#2`, "starten");
  await stufe("schritt", `${motorId(A_AUFGABE)}#2`, "starten");   // la forme moteur existe déjà : la longue reste
  await stufe("schritt", "banc_c8_ablauf#2", "alle");   // hors des ids longs : jamais touchée
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("ids moteur en prod (200800), catalogue aligné (201000), commentaire (200900)", () => {
  let prod, nach;
  const KURZ = () => PAARE.map((p) => p[1]);
  const kurzZeilen = () => zeilenGepostet().filter((r) => KURZ().includes(r.ablauf_id)).length;
  it("① l'état prod : 943 lignes (335 Abläufe), 58 longues au catalogue, 9 renvois longs au plan", async () => {
    expect(PAARE).toHaveLength(18);
    for (const [l, k] of PAARE) expect(motorId(l)).toBe(k);
    expect(LANG_PROD).toHaveLength(8);
    expect(LANG_PROD.every((l) => LANG.includes(l))).toBe(true);
    prod = await bild();
    expect(prod.katalog).toHaveLength(943);
    expect(new Set(prod.katalog.map((r) => r.ablauf_id)).size).toBe(335);
    expect(prod.katalog.filter((r) => LANG.includes(r.ablauf_id))).toHaveLength(58);
    expect(prod.plan.filter((r) => r.ablauf && LANG.includes(r.ablauf.split("#")[0]))).toHaveLength(9);
    const z = await langZaehlen();
    expect(z["jumeau_katalog_1216.ablauf_id"]).toBe(58);
    expect(z["signale_v2_plan.ablauf"]).toBe(9);
    expect(z["netz_motor_stufen.element"]).toBe(3);
    expect(await zaehlen()).toEqual({ jumeau_katalog_1216: "58/0", signale_v2_plan: "9/0", netz_motor_stufen: "3/1" });
  });

  it("② 200800 puis 201000 : l'id moteur ; le client entier côté serveur ; rien d'autre ne bouge", async () => {
    // les migrations n'écrivent que dans les tables de la liste, par égalité / clé (aucune regex, aucune recherche dans le schéma)
    expect([...MIG.matchAll(/\bupdate public\.(\w+)/g)].map((m) => m[1]).sort()).toEqual(["jumeau_katalog_1216", "netz_motor_stufen", "signale_v2_plan"]);
    expect(MIG).not.toMatch(/information_schema|regexp_replace|::text ~|sicherung_tabellen\b.*set/);
    expect([...ANG.matchAll(/\b(insert into|update|delete from)\s+public\.(\w+)/g)].map((m) => `${m[1]} ${m[2]}`)).toEqual(["insert into jumeau_katalog_1216"]);
    expect(ANG.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|information_schema|regexp_replace/i);
    const vorher = await langZaehlen({ journale: true });
    await W.exec(MIG);
    expect(await zaehlen()).toEqual({ jumeau_katalog_1216: "0/58", signale_v2_plan: "0/9", netz_motor_stufen: "1/3" });
    await W.exec(ANG);
    const z = await langZaehlen({ journale: true });
    expect(ausserListe(z)).toEqual(ausserListe(vorher));   // sauvegardes, journaux, app_state, réglages : à l'identique
    expect(z["jumeau_katalog_1216.ablauf_id"]).toBeUndefined();
    expect(z["signale_v2_plan.ablauf"]).toBeUndefined();
    expect(z["netz_motor_stufen.element"]).toBe(1);   // la longue dont la forme moteur existait déjà
    expect(await zaehlen()).toEqual({ jumeau_katalog_1216: `0/${kurzZeilen()}`, signale_v2_plan: "0/9", netz_motor_stufen: "1/3" });
    nach = await bild();
    // chaque ligne que le client lit (katalog-sql.mjs, la même porte motorKatalog) est au serveur, à l'identique ;
    // les autres lignes du serveur = celles du relevé dont l'Ablauf n'est plus dans le code (gardées, aucun DELETE)
    const client = sortiert(zeilenGepostet());   // ROUGES 1218 : 201000 posée : le code de son temps (deltas-1218.mjs)
    const s = new Map(nach.katalog.map((r) => [`${r.ablauf_id}#${r.nr}`, r]));
    for (const r of client) expect(s.get(`${r.ablauf_id}#${r.nr}`), `${r.ablauf_id}#${r.nr}`).toEqual(VOR_K4(r));
    const b = bilanz();
    const ck = new Set(client.map((r) => `${r.ablauf_id}#${r.nr}`));
    expect(AUS_DEM_KATALOG.every((k) => s.has(k) && !ck.has(k) && !b.verwaist.some((r) => `${r.ablauf_id}#${r.nr}` === k))).toBe(true);
    for (const k of AUS_DEM_KATALOG) expect(ANG).toContain(`('${k.split("#")[0]}', `);
    expect(nach.katalog.length).toBe(client.length + b.verwaist.length + AUS_DEM_KATALOG.length);
    expect(b.geaendert).toEqual([]);
    expect(b.neu.length).toBe(client.length - 717);
    expect(nach.katalog.filter((r) => r.ablauf_id.length > 40)).toEqual([]);
    // chaque renvoi d'un signal vers un id long = ce que traduit la porte client (motorSchritt)
    const kurzRef = new Set(SIGNALE.map((x) => motorSchritt(x.ablauf)));
    const ids = new Set(nach.katalog.map((r) => r.ablauf_id));
    for (const r of nach.plan.filter((x) => x.ablauf && PAARE.some(([, k]) => x.ablauf.startsWith(`${k}#`)))) {
      expect(kurzRef.has(r.ablauf), r.typ).toBe(true);
      expect(ids.has(r.ablauf.split("#")[0]), r.typ).toBe(true);
    }
    const el = nach.stufen.map((r) => `${r.art}|${r.element}|${r.aktion}`);
    expect(el).toContain(`schritt|${motorId(A_KRAFT)}#3|alle`);
    expect(el).toContain(`ablauf|${motorId(A_SCHICHT)}|erinnern`);
    expect(el).toContain(`schritt|${A_AUFGABE}#2|starten`);
    expect(el).toContain(`schritt|${motorId(A_AUFGABE)}#2|starten`);
    expect(el).toContain("schritt|banc_c8_ablauf#2|alle");
  });

  it("③ rejouées : rien ; staging (200800 à 8 paires déjà passée) puis 18 paires et 201000 : le même état", async () => {
    await W.exec(MIG);
    await W.exec(ANG);
    expect(await bild()).toEqual(nach);
    // staging : la version à 8 paires (celle posée), puis celle-ci
    const NEU10 = LANG.filter((l) => !LANG_PROD.includes(l));
    expect(NEU10).toHaveLength(10);
    const mig8 = MIG.replace(/\(values\n[\s\S]*?\) as x\(lang, kurz\)/, `(values\n    ${LANG_PROD.map((l) => `('${l}', '${motorId(l)}')`).join(",\n    ")}) as x(lang, kurz)`);
    expect([...mig8.matchAll(/\('([a-z0-9_]+)', '([a-z0-9_]+)'\)/g)].filter((m) => m[1].length > 40)).toHaveLength(8);
    await W.exec(ANG_INV);
    await W.exec(INV);
    await W.exec(mig8);
    await W.exec(MIG);
    await W.exec(ANG);
    expect(await bild()).toEqual(nach);
  });

  it("④ les inverses rendent l'état prod (les lignes insérées restent) ; re-aller = après", async () => {
    await W.exec(ANG_INV);
    await W.exec(INV);
    const zur = await bild();
    const pk = new Set(prod.katalog.map((r) => `${r.ablauf_id}#${r.nr}`));
    expect(zur.katalog.filter((r) => pk.has(`${r.ablauf_id}#${r.nr}`))).toEqual(prod.katalog);
    expect(zur.katalog.length).toBe(prod.katalog.length + bilanz().neu.length + AUS_DEM_KATALOG.length);   // aucun DELETE
    expect(zur.plan).toEqual(prod.plan);
    expect(zur.stufen).toEqual(prod.stufen);
    await W.exec(MIG);
    await W.exec(ANG);
    expect(await bild()).toEqual(nach);
  });

  it("⑤ 200900 : le commentaire d'hier (prod) → le nouveau ; rejouée : rien ; la garde de paie du corps ; l'inverse", async () => {
    const def = async () => (await q("select pg_get_functiondef('public.zwilling_meine_ablaeufe()'::regprocedure) d"))[0].d;
    const src = async () => (await q("select prosrc s from pg_proc where proname = 'zwilling_meine_ablaeufe'"))[0].s;
    const dep = await def();
    expect(dep).toContain("(un seul ; jedes et le profil de la paie à personne)");
    await W.exec(K_INV);   // l'état de la prod (400200 appliquée le 17.12 avec l'ancien commentaire)
    const p = await def();
    expect(p).toContain("(un seul ; jedes et lohn à personne)");
    expect(p.replace("(un seul ; jedes et lohn à personne)", "(un seul ; jedes et le profil de la paie à personne)")).toBe(dep);
    await W.exec(K_MIG);
    expect(await def()).toBe(dep);
    expect(await src()).not.toMatch(/\blohn\w*/i);
    await W.exec(K_MIG);
    expect(await def()).toBe(dep);
  });
});
