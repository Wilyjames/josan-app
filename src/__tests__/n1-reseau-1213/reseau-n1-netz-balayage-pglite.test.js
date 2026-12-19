// ============================================================
//  N1 (13.12.2026, lot réseau) — LE BALAYAGE DU NETZ : chaque fonction réseau que l'app peut appeler
//  (`authenticated` a EXECUTE ; netz_*, glocke*, waechter*, tagesbericht_*, zwilling_*, josan_*, kv_zeilen*,
//  app_state_eigen*, push_* : 238 fonctions à la fusion 43fec33572), EXÉCUTÉE pour chacun des 20 comptes du
//  monde m2-s-droits (15 profils Büro, 2 Mitarbeiter, un compte désactivé, un compte sans profil, anon) avec
//  quatre jeux d'entrées : tout nul ; vide ({}, '', 0, aujourd'hui) ; hors bornes (1900-01-01, -2^31, textes
//  de 3000 signes, jsonb mêlé) ; extrêmes (2999-12-31, 2^31-1, injection de texte). Toutes les clés que les
//  migrations lisent sont ALLUMÉES (sauf les clés interdites) : les gardes de clé ne cachent rien.
//  Chaque appel dans une transaction annulée, borne de 8 s comme la prod (statement_timeout).
//  ① aucun appel ne sort une erreur SQL brute (texte natif de Postgres : clé étrangère, NOT NULL, json
//     illisible, « cannot extract elements »…) : un refus propre (42501), un rejet nommé (22023, 55000,
//     P0001, PT409) ou un résultat ;
//  ② anon est refusé partout (42501), un compte sans profil ou désactivé n'obtient jamais un résultat d'une
//     fonction qui écrit ; un Mitarbeiter n'atteint aucune fonction tagesbericht_* / netz_* d'écriture ;
//  ③ aucun appel ne dépasse 8 s (aucun 57014).
//  Rouge avant 20261213600100 (4 fonctions, 80 appels bruts). Base neuve tous les 15 fonctions (la pile de
//  PGlite dérive après des milliers d'erreurs : 54001 sans rapport avec la fonction appelée).
//  DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { funktionen, aufruf, urteil, KONTO_LISTE, VARIANTEN, alleSchalter } from "./_sweep-run.mjs";

const PAKET = 15;
const MIG = path.join(process.cwd(), "supabase/migrations");
let SCHALTER;
async function welt() {
  const db = await weltAufbauen({});
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(SCHALTER)]);
  return db;
}

let ERG = [];
beforeAll(async () => {
  SCHALTER = alleSchalter(migrationsListe().map((f) => fs.readFileSync(path.join(MIG, f), "utf8")));
  let db = await welt();
  const liste = await funktionen(db);
  for (let i = 0; i < liste.length; i++) {
    if (i && i % PAKET === 0) { await db.close(); db = await welt(); }
    const f = liste[i];
    for (const k of KONTO_LISTE) for (const v of VARIANTEN) {
      if (k === "anon" && v !== "null") continue;
      let r;
      try { r = await aufruf(db, f, k, v); } catch { r = { code: "54001" }; }
      if (r.code === "54001") { try { await db.close(); } catch { /* */ } db = await welt(); r = await aufruf(db, f, k, v); }
      delete r.r;
      ERG.push({ name: f.name, f: `${f.name}(${f.sig})`, vol: f.vol, k, v, u: urteil(r, k), ...r });
    }
  }
  await db.close();
  if (process.env.N1_MATRIX) fs.writeFileSync(process.env.N1_MATRIX, JSON.stringify(ERG));
}, 7_200_000);

describe("N1 · balayage du Netz sur PGlite", () => {
  it("toutes les fonctions réseau sont balayées (au moins 200), pour 20 comptes et 4 jeux d'entrées", () => {
    const n = new Set(ERG.map((x) => x.f)).size;
    expect(n).toBeGreaterThanOrEqual(200);
    expect(ERG.length).toBe(n * ((KONTO_LISTE.length - 1) * VARIANTEN.length + 1));
  });
  it("① aucune erreur SQL brute", () => {
    const roh = ERG.filter((x) => x.u === "roh").map((x) => `${x.f} · ${x.k}/${x.v} · ${x.code} ${x.msg}`);
    expect([...new Set(roh)].slice(0, 30)).toEqual([]);
  });
  it("② anon refusé partout ; compte sans profil / désactivé : aucun résultat d'une fonction qui écrit", () => {
    expect(ERG.filter((x) => x.k === "anon" && x.code !== "42501").map((x) => x.f)).toEqual([]);
    const schreibt = ERG.filter((x) => (x.k === "ohne" || x.k === "inaktiv") && x.vol === "v" && x.code === "ok"
      && /^(netz_|tagesbericht_|zwilling_|glocke_senden|glocke_zurueckziehen|josan_)/.test(x.name) && !/_(lesen|stand|status|liste)$/.test(x.name));
    expect(schreibt.map((x) => `${x.f} ${x.k}/${x.v}`)).toEqual([]);
  });
  it("② un Mitarbeiter n'obtient aucun résultat d'une fonction tagesbericht_* / netz_* qui écrit", () => {
    const ma = ERG.filter((x) => (x.k === "ma" || x.k === "ma2") && x.vol === "v" && x.code === "ok" && /^(netz_|tagesbericht_)/.test(x.name));
    expect(ma.map((x) => `${x.f} ${x.k}/${x.v}`)).toEqual([]);
  });
  it("③ aucun appel au-delà de la borne de 8 s", () => {
    expect(ERG.filter((x) => x.code === "57014" || x.ms > 8000).map((x) => `${x.f} ${x.k}/${x.v} ${x.ms} ms`)).toEqual([]);
  });
});
