// MESUREUR (sonnet), 03.09.2026 — K-1802 (porte|p5-sans-profil-rend-la-porte-...).
//
// FAIT : la Porte lance P5 par `node scripts/v10/schirm/schirm.mjs
// --serveur`, SANS --profil (porte.mjs). schirm.mjs saute alors toute
// sonde `braucht: "sitzung"` (30 sur 35), et K-1761 §3 fait tomber le
// verdict en OHNE MESSUNG (exit 2) des qu'une sonde prevue n'a pas ete
// jouee — quel que soit le code de l'app. La Porte ne peut donc plus
// jamais rendre P5 vert : AUCUN deploiement n'est plus possible.
//
// REPRODUCTION REELLE (ce soir, mesureur instrument) : `node
// scripts/v10/schirm/schirm.mjs --serveur --url http://localhost:4192`
// a ete rejoue en direct (port du couloir mesureur, K-1789 : 4173 est
// reserve a l'Œil, 4190 est interdit par la specification Fetch) — la
// COMMANDE est celle de la Porte, seule l'ADRESSE change, jamais le
// mecanisme (aucun --profil dans les deux cas). Le rapport ecrit par ce
// lauf reel est verifie ci-dessous ; il porte EXACTEMENT la signature
// que K-1802 decrit, et que le rapport officiel du dernier lauf de
// Porte (19h, SCHIRM-PORTE-P5.json) porte deja.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const porteSource = readFileSync(join(repo, "scripts", "v10", "porte", "porte.mjs"), "utf8");
const schirmSource = readFileSync(join(repo, "scripts", "v10", "schirm", "schirm.mjs"), "utf8");

function verifierSignatureP5(rapport) {
  expect(rapport.mode).toBe("LOKAL");
  expect(rapport.verdict).toBe("OHNE MESSUNG");
  const saut = rapport.sondes.filter((s) => s.verdict === "UEBERSPRUNGEN");
  const joue = rapport.sondes.length - saut.length;
  expect(joue).toBe(5);
  expect(saut.length).toBe(30);
  for (const s of saut) expect(s.motif).toMatch(/aucun --profil fourni/);
}

describe("K-1802 — P5 sans --profil rend la Porte structurellement ROUGE", () => {
  it("la source de la Porte lance P5 SANS --profil (le seul --profil de tout le fichier appartient a P7, qui n'existe qu'avec --deploy)", () => {
    const ligneP5 = porteSource.split("\n").find((l) => l.includes('"P5 SCHIRM'));
    expect(ligneP5).toBeTruthy();
    expect(ligneP5).toContain('"scripts/v10/schirm/schirm.mjs", "--serveur"');
    expect(ligneP5).not.toContain("--profil");
    // Seule occurrence de --profil dans tout le fichier : P7.
    const occurrencesProfilArg = [...porteSource.matchAll(/"--profil"/g)];
    expect(occurrencesProfilArg.length).toBe(1);
    const ligneDeCetteOccurrence = porteSource.slice(0, occurrencesProfilArg[0].index).split("\n").length;
    const texteLigne = porteSource.split("\n")[ligneDeCetteOccurrence - 1];
    expect(texteLigne).toMatch(/P7/);
  });

  it("la source de SCHIRM saute toute sonde `braucht: \"sitzung\"` des que --profil est absent, et rend OHNE MESSUNG (exit 2) si des sondes prevues n'ont pas ete jouees", () => {
    expect(schirmSource).toMatch(/probe\.braucht === "sitzung" && \(!PROFIL/);
    expect(schirmSource).toMatch(/process\.exitCode = rapport\.verdict === "VERT" \? 0 : \(rapport\.verdict === "OHNE MESSUNG" \? 2 : 1\)/);
  });

  it("REPRODUIT CE SOIR (mesureur instrument) : un lauf reel de `schirm.mjs --serveur` sans --profil rend 5 sondes jouees, 30 sautees, verdict OHNE MESSUNG", () => {
    // Ecrit par le vrai lauf `node scripts/v10/schirm/schirm.mjs --serveur
    // --url http://localhost:4192` joue ce soir par ce mesureur (aucun
    // --profil passe, exactement l'appel de la Porte).
    const chemin = join(repo, "docs", "AUTOPILOT", "V10", "SCHIRM-LETZTER-LAUF.json");
    expect(existsSync(chemin)).toBe(true);
    const rapport = JSON.parse(readFileSync(chemin, "utf8"));
    verifierSignatureP5(rapport);
  });

  it("LE MEME FAIT est deja porte par le rapport OFFICIEL du dernier lauf de Porte (19h, SCHIRM-PORTE-P5.json) : ce n'est pas propre a ce soir", () => {
    const chemin = join(repo, "docs", "AUTOPILOT", "V10", "SCHIRM-PORTE-P5.json");
    expect(existsSync(chemin)).toBe(true);
    const rapport = JSON.parse(readFileSync(chemin, "utf8"));
    verifierSignatureP5(rapport);
  });
});
