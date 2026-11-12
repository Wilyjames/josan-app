// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-05 (MAJEUR) — banc ROUGE voulu.
// Vu dans le navigateur : Plan › Schicht passée › LN « hochladen » › « Datei wählen & hochladen » (dépôt lent, 3,5 s) puis,
// pendant le dépôt, le même bouton une 2e fois avec un autre PDF → 2 `file:*` en base, state:fileindex + state:ln écrits deux
// fois ; la ligne LN pointe sur le 2e fichier, le 1er reste en base sans rattachement (orphelin). Le bouton reste actif
// pendant tout le dépôt et rien ne dit « en cours ».
// Cause : src/legacy/App.jsx `upLn` (≈ l.20516-20531) : aucun verrou entre le choix du fichier et `setLnForm(null)`.
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const app = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const a = app.indexOf("const upLn=async(ev)=>"); const upLn = app.slice(a, app.indexOf("setLnForm(null);};", a) + 18);

describe("PR-ma-c-05 · un seul dépôt LN à la fois", () => {
  it("garde-fou", () => { expect(a).toBeGreaterThan(0); expect(upLn).toContain("saveFile("); });
  it("ROUGE : upLn pose un verrou (ref ou état) AVANT le premier await et le lève à la fin", () => {
    const avant = upLn.slice(0, upLn.indexOf("await"));
    expect(/(lnLaeuft|lnSendet|upLaeuft|laeuft|busy|imFlug)\w*\.current|set(LnLaeuft|LnSendet|UpLaeuft|Busy)\(true\)/.test(avant), "2 choix rapides = 2 fichiers, le 1er orphelin").toBe(true);
  });
});
