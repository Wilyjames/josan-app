// =============================================================================
//  M3.css-finir · 12.11.2026 — ENVELOPPE VITEST de banc-contraste.mjs (W9 + ①). Navigateur (Chromium, playwright) :
//  M2.preuves-36 SEUL. Ne change rien à la mesure ni aux seuils : elle appelle l'instrument tel quel, puis relit sa sortie.
//  Contrôles de scripts/m3-css/instrument.test.js (m3/css-balayage-1111 @307c3bc25b) repris à l'identique.
//  Arbre : tête du 36 (ou du 35) + m3/css-contraste-1112 + m3/ln-ordre-w9-zone-1112 (familles 5/6), avec scripts/m3-css de
//  m3/css-balayage-1111 @307c3bc25b (abri.mjs) : `git checkout 307c3bc25b -- scripts/m3-css` (arbre de travail, jamais commité).
//  Commande (racine de l'arbre, après rm -rf "${R:?}/dist") :
//    M3_NAV=1 M3_SORTIE=/chemin/contraste.json <lanceur-piège @fe84f2af50> \
//      ./node_modules/.bin/vitest run --project baenke src/__tests__/css-contraste-1112/banc-contraste.nav.test.js
//  VERT = familles 1-15, 4 largeurs (360, 412, 768, 1280) × clair/sombre : « fautes » = 0 (seuil de chaque famille,
//  4,5:1 pour le texte) ; chaque famille non optionnelle vue au moins une fois (la 8 est optionnelle : nommée si absente) ;
//  requêtes hors 127.0.0.1 = 0. Sans M3_NAV=1, ce fichier ne lance rien.
// =============================================================================
import { it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const GARDE = "6dfaaf9adb";
const ECHT = ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"];

it("W9 · banc-contraste : 15 familles, clair et sombre, 0 faute", async () => {
  if (process.env.M3_NAV !== "1") return;
  let garde = true;
  try { execFileSync("git", ["merge-base", "--is-ancestor", GARDE, "HEAD"], { stdio: "ignore" }); } catch { garde = false; }
  expect(garde, "GARDE absente de l'arbre : rien ne se lance").toBe(true);
  const reel = ECHT.filter((k) => process.env[k] && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(process.env[k]));
  expect(reel, "variable Supabase réelle présente : lancer par le lanceur-piège").toEqual([]);
  const sortie = path.resolve(process.env.M3_SORTIE || "banc-contraste.json");
  globalThis.__M3_ARGS = ["node", path.resolve("src/__tests__/css-contraste-1112/banc-contraste.mjs"), "--out", sortie];
  globalThis.__M3_ERGEBNIS = null;
  let leve = null;
  try { await import("./banc-contraste.mjs"); } catch (e) { leve = String(e && e.message || e); }
  const r = globalThis.__M3_ERGEBNIS;
  expect(r, "l'instrument n'a pas rendu __M3_ERGEBNIS : " + (leve || "")).toBeTruthy();
  expect(globalThis.__M3_CLES, "pruefe(server) non appelé").toBeTruthy();
  expect(globalThis.__M3_WELT, "weltPruefen(page) non appelé").toBeTruthy();
  expect(r.fremd).toEqual([]);
  const res = JSON.parse(fs.readFileSync(sortie, "utf8"));
  expect(res.familles.map((b) => b.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  expect(res.familles.filter((b) => b.cibleAbsente && !b.nonRencontree).map((b) => b.n), "famille jamais vue").toEqual([]);
  expect([res.fautes, leve], res.resume.join(" | ")).toEqual([0, null]);
}, 3 * 3600 * 1000);
