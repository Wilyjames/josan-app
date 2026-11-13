// ============================================================
//  FICHIERS ORPHELINS, A2' — BANC DE COÛT (13.11.2026, M2.s-lib37 ; demandé par M2 03:24Z et chef-serveur-2 …tc69 A).
//  Monde = toutes les migrations + droits de prod, puis un app_state À LA TAILLE DE LA PROD (M2, 13.11 : 441 clés,
//  58,6 Mo) : 69 file:* (~0,6 Mo chacun) + 371 clés JSON + state:dokumente de 6 Mo (le blob cité par chef-serveur-2).
//  Mesures (session Dispo lnb pour la lecture) :
//    · lecture d'un file:* MARQUÉ, AUS puis AN : la lecture est une recherche par clé primaire, coût constant ;
//    · écriture de state:dokumente (6 Mo), trigger AUS puis AN (13 orphelins marqués) ;
//    · temps du calcul hors lecture.
//  Bornes posées ICI pour la première fois, à ne jamais monter : lecture AN ≤ lecture AUS × 3 + 150 ms ; écriture AN
//  ≤ écriture AUS × 3 + 500 ms ; calcul ≤ 120 s (PGlite, WASM : plus lent qu'un vrai Postgres). Chaque mesure est la
//  MÉDIANE de 5 essais (une mesure de charge se rend déterministe). Temps écrits dans WAISE_KOSTEN (facultatif).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const MB = 1024 * 1024;
const T = {};
let db;
const fid = (i) => `kosten-${String(i).padStart(3, "0")}-0000-4000-8000-000000000000`;
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

beforeAll(async () => {
  db = await basisAufbauen({});
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  const bild = "A".repeat(Math.round(0.6 * MB));
  for (let i = 0; i < 69; i++) await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)",
    ["file:" + fid(i), JSON.stringify({ name: `f${i}.jpg`, type: "image/jpeg", data: "data:image/jpeg;base64," + bild })]);
  await db.query("update public.app_state set updated_at = now() - interval '10 days' where key like 'file:kosten-%'");
  // 56 fichiers référencés (comme la prod : 69 − 13), répartis dans 371 clés JSON (≈ 11,6 Mo)
  const proKey = Math.round((11.6 * MB) / 371);
  for (let i = 0; i < 371; i++) {
    const z = []; let n = 0;
    if (i < 56) z.push({ id: "ref", dateiId: fid(13 + i) });
    while (n < proKey) { const e = { id: `z-${i}-${z.length}`, text: "Eintrag ".repeat(8), wert: z.length }; z.push(e); n += JSON.stringify(e).length; }
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [`state:kosten-${i}`, JSON.stringify(z)]);
  }
  T.doku = JSON.stringify({ eintraege: Array.from({ length: 12000 }, (_, i) => ({ id: `d-${i}`, titel: "Dokument ".repeat(50) })) });
  await db.query("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1)", [T.doku]);
  const g = (await db.query("select count(*)::int n, round(sum(length(value))::numeric / 1048576, 1) mo from public.app_state")).rows[0];
  T.app_state = { schluessel: g.n, mo: Number(g.mo), dokumente_mo: Math.round(T.doku.length / MB * 10) / 10 };
  delete T.doku;
}, 900000);
afterAll(async () => { if (process.env.WAISE_KOSTEN) fs.writeFileSync(process.env.WAISE_KOSTEN, JSON.stringify(T, null, 1)); await db?.close(); });

const schalter = (an) => db.query(an
  ? "update public.app_config set value = value || '{\"app_state.datei_waise_eng\":\"ein\"}'::jsonb where key = 'read_from'"
  : "update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from'");
async function lesenMs() {
  const xs = [];
  for (let k = 0; k < 5; k++) { const t0 = performance.now(); await als(db, "lnb", () => db.query("select length(value) n from public.app_state where key = $1", ["file:" + fid(0)])); xs.push(performance.now() - t0); }
  return Math.round(median(xs));
}
async function schreibenMs() {
  const xs = []; const v = (await db.query("select value from public.app_state where key = 'state:dokumente'")).rows[0].value;
  for (let k = 0; k < 5; k++) { const t0 = performance.now(); await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'", [v.slice(0, -1) + " ".repeat(k % 2) + v.slice(-1)]); xs.push(performance.now() - t0); }
  return Math.round(median(xs));
}

describe("A2' · coût à la taille de la prod", () => {
  it("le monde a la taille annoncée (≥ 441 clés, ≥ 58 Mo, state:dokumente ≈ 6 Mo)", () => {
    expect(T.app_state.schluessel).toBeGreaterThanOrEqual(441);
    expect(T.app_state.mo).toBeGreaterThanOrEqual(58);
    expect(T.app_state.dokumente_mo).toBeGreaterThanOrEqual(5.5);
  });
  it("le calcul hors lecture marque les 13 orphelins, sous la borne de temps", async () => {
    const t0 = performance.now();
    const r = (await db.query("select public.app_state_datei_waisen_berechnen() r")).rows[0].r;
    T.berechnen_ms = Math.round(performance.now() - t0); T.berechnen = r;
    expect(r.markiert).toBe(13);
    expect(T.berechnen_ms).toBeLessThan(120000);
  });
  it("lecture d'un file:* marqué : AN coûte comme AUS (clé primaire)", async () => {
    await schalter(false); await lesenMs(); T.lesen_aus_ms = await lesenMs();
    await schalter(true); await lesenMs(); T.lesen_an_ms = await lesenMs();
    expect(T.lesen_an_ms).toBeLessThanOrEqual(T.lesen_aus_ms * 3 + 150);
    const r = await als(db, "lnb", () => db.query("select 1 from public.app_state where key = $1", ["file:" + fid(0)]));
    expect(r.rows.length, "sous AN, l'orphelin est bien fermé à lnb").toBe(0);
  });
  it("écriture de state:dokumente (6 Mo) : le trigger sous AN reste sous la borne, sous AUS il ne fait rien", async () => {
    await schalter(false); await schreibenMs(); T.schreiben_aus_ms = await schreibenMs();
    await schalter(true); await schreibenMs(); T.schreiben_an_ms = await schreibenMs();
    await schalter(false);
    expect(T.schreiben_an_ms).toBeLessThanOrEqual(T.schreiben_aus_ms * 3 + 500);
    const n = (await db.query("select count(*)::int n from public.app_state_datei_waise where waise")).rows[0].n;
    expect(n, "aucune écriture de state:dokumente ne cite un orphelin : les 13 restent marqués").toBe(13);
  });
});
