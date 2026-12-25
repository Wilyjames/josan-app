#!/usr/bin/env node
// LOTS-RESTES · 25.12.2026 — LES LISTES QUI CITENT LE CODE SE REFONT D'UN SEUL COUP, avant chaque train.
//  Chaque étape est le générateur du dépôt, dans l'ordre où l'une lit l'autre. Rien n'est inventé : un script qui échoue arrête tout.
//  Usage : node scripts/register-vor-zug.mjs        (docs/ablaeufe-1216/dissection et scripts/v10/lauf4/kontrollen.mjs déjà en commit ; environ 3 min)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const SCHRITTE = [
  ["scripts/ablaeufe-1216/zeilen-nachziehen.mjs", "--schreiben"],     // relevés des Abläufe : chaque ligne citée suit le code
  ["docs/ablaeufe-1216/dissection/lohn/zusammenfuehren.mjs"],        // les lots de la paie → DL
  ["docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs"],       // les lots d'autonomie → D5
  ["docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs"],          // les lots D2 (projets, LN, Tagesbericht) → D2
  ["docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"],               // où les anciens ids vivent encore
  ["docs/ablaeufe-1217/katalog-bauen.mjs"],                          // les 705 Abläufe
  ["docs/ablaeufe-1217/vernetzung-bauen.mjs"],                       // leurs liens
  ["scripts/vernetzung/luecken-bauen.mjs"],                          // les trous du catalogue (V8)
  ["scripts/ablaeufe-1216/rassembler.mjs"],                          // le catalogue
  ["scripts/adapt-jumeau-1216/entsprechung.mjs"],                    // fonctions du jumeau ↔ pas
  ["scripts/c2-maxalter/maxalter.mjs"],                              // âge maximal par source
  ["scripts/planspiel-1218/katalog1217-bauen.mjs"],                  // catalogue 1217 de la ville
  ["scripts/smart-assistent-1223/komplemente.mjs"],                  // ce qui a changé dans AssistentFrage.jsx, mot pour mot
  ["scripts/plan-unterschied-seite.mjs"],                            // la même fonction dans la page de la ville
  ["scripts/v10/lauf4/recalage-par-motif.mjs", "--ecrire"],          // LAUF 4 : un refus cité se retrouve par son texte
  ["scripts/v10/lauf4/kontrollen.mjs"],                              // LAUF 4 : les jours des contrôles
  ["scripts/v10/lauf4/liens.mjs"],
  ["scripts/v10/lauf4/liens.mjs", "--plan"],
  ["scripts/v10/lauf4/profil-tage.mjs"],                             // LAUF 4 : la table profil x jour
  ["scripts/v10/lauf4/leser-anker-poser.mjs"],
  ["scripts/c2-gate-sweep/inventar-outils.mjs", "--schreiben"],
  ["scripts/c2-vitesse/css-kritisch.mjs", "--erneuern"],              // le CSS du premier écran : son empreinte suit chaque feuille
  ["scripts/v10/loi/wortlaut-abdeckung.mjs"],
];
for (const [skript, ...rest] of SCHRITTE) {
  const zeilen = execFileSync("node", [skript, ...rest], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "inherit"] }).trim().split("\n");
  console.log(`${skript} : ${(skript.includes("zeilen-nachziehen") ? zeilen[0] : zeilen[zeilen.length - 1]).trim().slice(0, 160)}`);
}
// Une liste où seule l'heure de sa génération a bougé reste celle du dernier commit : sinon chaque réunion de deux branches est un conflit.
const ohneZeit = (s) => s.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z|Compile le \d{4}-\d{2}-\d{2} \d{2}:\d{2}/g, "");
for (const f of execFileSync("git", ["diff", "--name-only"], { encoding: "utf8" }).trim().split("\n").filter(Boolean)) {
  const alt = execFileSync("git", ["show", `HEAD:./${f}`], { encoding: "utf8", maxBuffer: 1 << 28 }), neu = (() => { try { return readFileSync(f, "utf8"); } catch { return null; } })();
  if (neu !== null && neu !== alt && ohneZeit(neu) === ohneZeit(alt)) writeFileSync(f, alt);
}
console.log(execFileSync("git", ["status", "--short"], { encoding: "utf8" }).trim() || "Alle Listen waren schon aktuell.");
