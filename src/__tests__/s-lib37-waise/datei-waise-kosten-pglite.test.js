// ============================================================
//  FICHIERS ORPHELINS — BANC DE COÛT (13.11.2026, M2.s-lib37 ; demandé par M2 03:24Z).
//  Monde = toutes les migrations + droits de prod, puis un app_state À LA TAILLE DE LA PROD (M2, 13.11 : 441 clés,
//  58,6 Mo) : 69 file:* (~0,6 Mo chacun, 41 Mo) + 372 autres clés (17,6 Mo de JSON), comme la mesure (b).
//  On mesure le temps de lecture d'UN file:* non jugé (orphelin vrai = pire cas : la recherche parcourt TOUTES les
//  valeurs app_state, puis les colonnes du catalogue, sans rien trouver), en session Dispo (lnb), AUS puis AN.
//  Borne : 5 s par lecture dans PGlite (WASM, plus lent qu'un vrai Postgres) — posée ici pour la première fois, à ne
//  jamais monter. Les temps mesurés sont écrits dans WAISE_KOSTEN (facultatif) pour le rendu.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const MB = 1024 * 1024;
const WAISE = "waise-kosten-0000-4000-8000-000000000001";
const REF = "ref-kosten-0000-4000-8000-000000000002";
let db; const T = {};

beforeAll(async () => {
  db = await basisAufbauen({});
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  const fileWert = (i) => JSON.stringify({ name: `f${i}.jpg`, type: "image/jpeg", data: "data:image/jpeg;base64," + "A".repeat(Math.round(0.6 * MB)) });
  for (let i = 0; i < 67; i++) await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [`file:kosten-${i}`, fileWert(i)]);
  for (const id of [WAISE, REF]) await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [`file:${id}`, fileWert(id)]);
  // 372 clés non file:*, 17,6 Mo en tout ; REF est cité dans la DERNIÈRE (le juge la trouve au bout)
  const proKey = Math.round((17.6 * MB) / 372);
  for (let i = 0; i < 372; i++) {
    const zeilen = []; let n = 0;
    while (n < proKey) { const z = { id: `z-${i}-${zeilen.length}`, text: "Eintrag ".repeat(8), fileId: `kein-treffer-${i}-${zeilen.length}` }; zeilen.push(z); n += JSON.stringify(z).length; }
    if (i === 371) zeilen.push({ id: "letzte", fileId: REF });
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [`state:kosten-${i}`, JSON.stringify(zeilen)]);
  }
  const g = (await db.query("select count(*)::int n, round(sum(length(value))::numeric / 1048576, 1) mo from public.app_state")).rows[0];
  T.app_state = { schluessel: g.n, mo: Number(g.mo) };
}, 900000);
afterAll(async () => { if (process.env.WAISE_KOSTEN) fs.writeFileSync(process.env.WAISE_KOSTEN, JSON.stringify(T, null, 1)); await db?.close(); });

const lesen = async (id) => { const t0 = performance.now(); const r = await als(db, "lnb", () => db.query("select length(value) n from public.app_state where key = $1", ["file:" + id])); return { ms: Math.round(performance.now() - t0), gelesen: r.rows.length }; };
const schalter = (an) => db.query(an
  ? "update public.app_config set value = value || '{\"app_state.datei_waise_eng\":\"ein\"}'::jsonb where key = 'read_from'"
  : "update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from'");

describe("coût de la règle des orphelins, app_state à la taille de la prod", () => {
  it("le monde a la taille annoncée (≥ 441 clés, ≥ 58 Mo)", () => {
    expect(T.app_state.schluessel).toBeGreaterThanOrEqual(441);
    expect(T.app_state.mo).toBeGreaterThanOrEqual(58);
  });
  it("AUS : un file:* non jugé se lit comme aujourd'hui (référence de temps)", async () => {
    await schalter(false); await lesen(WAISE);
    T.aus_waise = await lesen(WAISE); T.aus_ref = await lesen(REF);
    expect(T.aus_waise.gelesen).toBe(1);
    expect(T.aus_waise.ms).toBeLessThan(5000);
  });
  it("AN : orphelin vrai (pire cas : tout parcouru, rien trouvé) — fermé à lnb, sous la borne", async () => {
    await schalter(true); await lesen(WAISE);
    T.an_waise = await lesen(WAISE);
    expect(T.an_waise.gelesen).toBe(0);
    expect(T.an_waise.ms).toBeLessThan(5000);
  });
  it("AN : fichier cité dans la DERNIÈRE clé — lu, sous la borne", async () => {
    T.an_ref = await lesen(REF);
    expect(T.an_ref.gelesen).toBe(1);
    expect(T.an_ref.ms).toBeLessThan(5000);
    await schalter(false);
  });
});
