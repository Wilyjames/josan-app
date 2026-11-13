#!/usr/bin/env node
// ============================================================
//  PR-ma-l-04 (M2.t-urgent, 12.11.2026) — COMPTEUR STATIQUE, sans navigateur ni réseau.
//  Faute (profil ma-l, RAPPORT-m2-p-ma-l-1111 l.34) : les écrans du Mitarbeiter (Heute, Team,
//  Tank, Material, Profil, Dokument) tirent `geteilt-spaet` EN ENTIER à leur 1re ouverture.
//  Ici, la règle se juge sur des NOMS de fichiers, lus dans le manifeste du build
//  (dist/.vite/manifest.json) : pour chaque écran, la fermeture de ses imports STATIQUES,
//  moins ce que le démarrage (index.html) a déjà tiré. Aucune borne de temps.
//    node scripts/zero-pr-1111/pr-ma-l-04-zaehler.mjs --dist <build fait avec build.manifest>
//  Code 0 = aucun écran MA ne tire geteilt-spaet ; 1 = au moins un ; 2 = manifeste illisible.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

/** Les écrans du Mitarbeiter (onglet → module source, tel que legacy/App.jsx les charge par faul()). */
export const MA_SCHIRME = Object.freeze([
  ["heute", "src/modules/smart/components/LageMitarbeiter.jsx"],
  ["team", "src/modules/chat/maKanaele/MaTeamKanaele.jsx"],
  ["tank", "src/modules/maB3/KraftstoffEinstieg.jsx"],
  ["tank", "src/modules/kraftstoff/components/KraftstoffBereich.jsx"],
  ["material", "src/modules/maB3/MaterialMaEinstieg.jsx"],
  ["profil", "src/modules/ma-profil/ProfilMaquette.jsx"],
  ["dokument", "src/components/MaDokument.jsx"],
]);

export const istSpaet = (datei) => /(^|\/)geteilt-spaet-[\w-]+\.js$/.test(datei);

/** Pur : la fermeture statique (clés du manifeste) depuis une clé. */
export function fermeture(manifest, cle) {
  const vu = new Set(); const pile = [cle];
  while (pile.length) { const k = pile.pop(); if (vu.has(k) || !manifest[k]) continue; vu.add(k); for (const i of manifest[k].imports || []) pile.push(i); }
  return vu;
}

/** Pur : pour chaque écran, les fichiers JS tirés en plus du démarrage, et ceux de geteilt-spaet. */
export function zaehlen(manifest, schirme = MA_SCHIRME) {
  const start = new Set([...fermeture(manifest, "index.html")].map((k) => manifest[k].file));
  return schirme.map(([reiter, quelle]) => {
    if (!manifest[quelle]) return { reiter, quelle, fehlt: true, neu: [], spaet: [] };
    const neu = [...fermeture(manifest, quelle)].map((k) => manifest[k].file).filter((f) => !start.has(f));
    return { reiter, quelle, fehlt: false, neu, spaet: neu.filter(istSpaet) };
  });
}

const gz = (dist, dateien) => dateien.reduce((s, f) => s + zlib.gzipSync(fs.readFileSync(path.join(dist, f))).length, 0);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--dist");
  const dist = i < 0 ? "dist" : process.argv[i + 1];
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(path.join(dist, ".vite", "manifest.json"), "utf8")); }
  catch { console.error(`manifeste introuvable : ${dist}/.vite/manifest.json (vite build --manifest)`); process.exit(2); }
  const zeilen = zaehlen(manifest);
  for (const z of zeilen) {
    if (z.fehlt) { console.log(`${z.reiter.padEnd(9)} ${z.quelle} : PAS DE CHUNK`); continue; }
    console.log(`${z.reiter.padEnd(9)} ${path.basename(z.quelle).padEnd(26)} +${String(z.neu.length).padStart(2)} fichiers, ${(gz(dist, z.neu) / 1024).toFixed(0).padStart(5)} Ko gz ; geteilt-spaet : ${z.spaet.length ? "OUI " + (gz(dist, z.spaet) / 1024).toFixed(0) + " Ko gz" : "non"}`);
  }
  process.exit(zeilen.some((z) => z.fehlt) ? 2 : zeilen.some((z) => z.spaet.length) ? 1 : 0);
}
