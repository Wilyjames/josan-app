// AUDIT-1111 komm — ancien audit REVUE-1111/rev-mateam.md (c)4, ENCORE PRÉSENTE (MINEURE) :
// jumeau de P007-4 dans l'ancien MaChat (src/legacy/App.jsx:21419, repli quand
// localStorage["ma.team"] = "alt"). Hors ligne, le toast dit toujours
// « Gesendet ({thema}) — die zuständige Stelle sieht es sofort » ; le nouveau fil
// (maTeamB1/DispoFaden.jsx:54) choisit GESPEICHERT_OFFLINE quand il n'y a pas de réseau.
// Banc de source. Porteur : A.chef-uniques. ROUGE sur 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("AUDIT komm MT-c4 — hors ligne, l'ancien MaChat ne dit pas « sieht es sofort »", () => {
  it("témoin : le nouveau fil choisit le texte hors ligne", () => {
    expect(lies("../../modules/maTeamB1/DispoFaden.jsx")).toMatch(/offline\(\) \? GESPEICHERT_OFFLINE : GESENDET_AN_STELLE/);
  });
  it("App.jsx MaChat : le toast d'envoi a une branche hors ligne", () => {
    const app = lies("../../legacy/App.jsx");
    const i = app.indexOf("toast(themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic]))");
    expect(i).toBeGreaterThan(-1);
    const zeile = app.slice(app.lastIndexOf("\n", i), app.indexOf("\n", i));
    expect(zeile).toMatch(/GESPEICHERT_OFFLINE|navigator\.onLine|offline/);
  });
});
