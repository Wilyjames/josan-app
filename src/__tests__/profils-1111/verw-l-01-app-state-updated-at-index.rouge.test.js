// ROUGE VOULU : PR-verw-l-01 — le tic de relève (toutes les 2 min, chaque onglet, tous les profils) filtre et trie app_state par updated_at, et aucune migration ne pose d'index sur cette colonne. À verdir par une migration NEUVE (create index … on public.app_state (updated_at)) ; propriétaire : serveur (M2.chef-serveur), pose : A.
// ============================================================
//  PROFILS-1111 · verw-l (M2.p-verw-l, 11.11.2026) — LENTEUR, SERVEUR.
//
//  LA REQUÊTE (src/supabase.js, `aenderungenSeit`) :
//      .from("app_state").select("key,version,updated_at").gt("updated_at", seit)
//      .order("updated_at", { ascending: true }).limit(1000)
//  QUI L'APPELLE : src/lib/versionsTout.js (tick) ← src/legacy/App.jsx (setInterval 120000 ms),
//  donc chaque onglet ouvert de chaque profil, toutes les 2 minutes.
//
//  MESURE (scripts/profils-1111/verw-l-serveur-plan.mjs, monde PGlite du banc, 5134 lignes,
//  rôle authenticated + claims Verwaltung) : Limit ← Sort ← Seq Scan app_state ; 131 lignes
//  rendues, 5003 lues puis écartées ; la politique app_state_lesen (app_state_lesbar(key),
//  security definer) est jugée sur CHAQUE ligne avant le filtre de date.
//
//  CE BANC NE MESURE AUCUN TEMPS : il lit les migrations. Rouge tant qu'aucun index de
//  app_state ne porte updated_at ET que la requête existe encore ; vert dès que l'index est
//  posé (ou que la relève ne filtre plus sur updated_at).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const sql = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
  .map((f) => fs.readFileSync(path.join(MIG, f), "utf8").replace(/--[^\n]*/g, " ")).join("\n").replace(/\s+/g, " ");
const indexe = [...sql.matchAll(/create (?:unique )?index (?:concurrently )?(?:if not exists )?(\w+) on (?:public\.)?app_state(?: using \w+)? ?\(([^;]*?)\)(?: where [^;]*)?;/gi)]
  .map((m) => ({ name: m[1], spalten: m[2] }));
const SUPA = fs.readFileSync(path.join(ROOT, "src", "supabase.js"), "utf8");
const releve = /async aenderungenSeit\(seit\) \{[\s\S]{0,600}?\.gt\("updated_at", seit\)[\s\S]{0,200}?\.order\("updated_at"/.test(SUPA);

describe("PR-verw-l-01 · app_state : la relève par updated_at a son index", () => {
  it("témoin : le banc sait lire les index de app_state (celui du préfixe de clé existe)", () => {
    expect(indexe.map((i) => i.name)).toContain("app_state_key_prefix_idx");
  });
  it("témoin : la relève est bien appelée toutes les 2 minutes par l'hôte", () => {
    const APP = fs.readFileSync(path.join(ROOT, "src", "legacy", "App.jsx"), "utf8");
    expect(APP).toMatch(/setInterval\(toutTick,120000\)/);
  });
  it("ROUGE : un index de app_state porte updated_at tant que aenderungenSeit filtre et trie dessus", () => {
    const couvert = indexe.some((i) => /^\s*"?updated_at"?\b/.test(i.spalten));
    expect(!releve || couvert, `index de app_state : ${JSON.stringify(indexe)} — aucun ne commence par updated_at`).toBe(true);
  });
});
