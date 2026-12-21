// =============================================================================
//  M3.css-finir · 12.11.2026 — ENVELOPPE VITEST de la RE-MESURE du profil ma (W11) avec la sonde, dont messen.js
//  @307c3bc25b (critère sticky-transparent corrigé). Navigateur (Chromium, playwright) : M2.preuves-36 SEUL.
//  Ne change rien à la mesure : elle appelle sonde.mjs tel quel (--profils ma --themes hell,dunkel --onglets, largeurs
//  par défaut de la sonde), puis compte sticky-transparent dans son JSONL (w11-criteres.mjs, maVert).
//  docs/audit-css-1111/ma.json N'EST PAS réécrit : la sortie va dans M3_SORTIE (un .jsonl hors du dépôt).
//  Arbre : comme sticky-peinture.test.js (scripts/m3-css de m3/css-balayage-1111 @307c3bc25b dans l'arbre de travail).
//  M3_MID : facultatif. Absent = le MA de démo des bancs MA verts, tiré de src/lib/demoData.js à l'exécution (_garde-nav.mjs).
//  Commande :
//    M3_NAV=1 M3_SORTIE=/chemin/ma.jsonl <lanceur-piège @fe84f2af50> \
//      ./node_modules/.bin/vitest run --project baenke scripts/m3-css/ma-remesure.test.js
//  VERT = sticky-transparent = 0 sur tout le profil ma (audit : 100), les 3 écrans du recompte mesurés sans erreur
//  (chat › neue-nachricht, chat › antraege-belege, stunden › urlaub-beantragen) ; requêtes hors 127.0.0.1 = 0.
//  Facultatif, pour un ma.json à côté : node scripts/m3-css/audit-json.mjs --racine . ma /chemin/ma.json /chemin/ma.jsonl
// =============================================================================
import { it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { actif, avant, apres, midSetzen } from "./_garde-nav.mjs";
import { maVert } from "./w11-criteres.mjs";

it("W11 · re-mesure ma : sticky-transparent 100 → 0", async () => {
  if (!actif()) return;
  await midSetzen();   // M3_MID : environnement, sinon données de démo (voir _garde-nav.mjs)
  const sortie = path.resolve(process.env.M3_SORTIE || "ma.jsonl");
  avant(path.resolve("scripts/m3-css/sonde.mjs"), ["--profils", "ma", "--themes", "hell,dunkel", "--onglets", "--out", sortie]);
  await import("./sonde.mjs");
  apres();
  const lignes = fs.readFileSync(sortie, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const v = maVert(lignes);
  expect(v.raisons).toEqual([]);
}, 6 * 3600 * 1000);
