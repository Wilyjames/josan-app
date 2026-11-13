// =============================================================================
//  M3.css-finir · 12.11.2026 — ENVELOPPE VITEST de sticky-peinture.mjs (W11). Navigateur (Chromium, playwright) : M2.preuves-36 SEUL.
//  Ne change rien à la mesure : elle appelle l'instrument tel quel, puis juge sa sortie (w11-criteres.mjs, stickyVert).
//  Arbre : tête du 36 (ou du 35) + m3/css-chat-cls-1112, avec scripts/m3-css de m3/css-balayage-1111 @307c3bc25b
//  (abri.mjs, proxy-piège) : `git checkout 307c3bc25b -- scripts/m3-css` (arbre de travail seulement, jamais commité).
//  M3_MID : facultatif. Absent = le MA de démo des bancs MA verts, tiré de src/lib/demoData.js à l'exécution (_garde-nav.mjs).
//  Commande (racine de l'arbre, après rm -rf "${R:?}/dist") :
//    M3_NAV=1 M3_SORTIE=/chemin/sticky-peinture.json <lanceur-piège @fe84f2af50> \
//      ./node_modules/.bin/vitest run --project baenke scripts/m3-css/sticky-peinture.test.js
//  VERT = 20 cases (10 largeurs × clair/sombre), sans erreur ; pile : 0 élément d'arrière-plan visible et 0 texte ;
//  zones de texte identiques et témoin d'arrière-plan qui CHANGE ; bande .mx-sh-h épinglée, identique, témoin dessous
//  qui CHANGE ; requêtes hors 127.0.0.1 = 0. Sans M3_NAV=1, ce fichier ne lance rien.
// =============================================================================
import { it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { actif, avant, apres, midSetzen } from "./_garde-nav.mjs";
import { stickyVert } from "./w11-criteres.mjs";

it("W11 · sticky-peinture : la bande collante du chat ne laisse rien passer (20 cases)", async () => {
  if (!actif()) return;
  await midSetzen();   // M3_MID : environnement, sinon données de démo (voir _garde-nav.mjs)
  const sortie = path.resolve(process.env.M3_SORTIE || "sticky-peinture.json");
  avant(path.resolve("scripts/m3-css/sticky-peinture.mjs"), ["--out", sortie]);
  await import("./sticky-peinture.mjs");
  apres();
  const v = stickyVert(JSON.parse(fs.readFileSync(sortie, "utf8")));
  expect(v.raisons).toEqual([]);
}, 3 * 3600 * 1000);
