// m1/ba-04-chantier-1111 (11.11.2026) — GESTE TERRAIN « Abschluss sur un mois passé » (banc local, profil GF, 390 px) :
//  Controlling › Monat & Statistik › « ‹ » (Oktober 2026) › « 🔒 Monat schließen — Öffnen in Lohn-Monat → » ouvrait le
//  Prüfassistent sur NOVEMBRE 2026 (le mois courant) : le mois choisi était perdu, il fallait reculer à la main.
//  Attendu : le renvoi ouvre le Lohn-Monat SUR CE MOIS, par la cible que la tuile « Lohnsumme » de la même vue emploie
//  déjà (App.jsx:12618, goto("lohnauto", { tab: "monat", monat })). Banc de COMPORTEMENT : le onClick est pris tel
//  qu'écrit dans la source et exécuté.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "MonatsAbschluss.jsx"), "utf8");

describe("A1 · « Öffnen in Lohn-Monat » garde le mois", () => {
  it("le renvoi passe le mois affiché (Oktober 2026 → monat 2026-10, onglet monat)", () => {
    const zeile = SRC.split("\n").find((l) => l.includes('{tt("Öffnen in")} {tt("Lohn-Monat")} →</button>'));
    expect(zeile).toBeTruthy();
    const m = zeile.match(/onClick=\{(\(\) => goto\([^}]*\}?\))\}/);
    expect(m, "onClick du renvoi introuvable").toBeTruthy();
    const rufe = [];
    new Function("goto", "monat", `return (${m[1]});`)((...a) => rufe.push(a), "2026-10")();
    expect(rufe).toEqual([["lohnauto", { tab: "monat", monat: "2026-10" }]]);
  });
});
