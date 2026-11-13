// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-05 (MAJEUR) — banc ROUGE voulu.
// Vu dans le navigateur : Plan › Schicht passée › LN « hochladen » › « Datei wählen & hochladen » (dépôt lent, 3,5 s) puis,
// pendant le dépôt, le même bouton une 2e fois avec un autre PDF → 2 `file:*` en base, state:fileindex + state:ln écrits deux
// fois ; la ligne LN pointe sur le 2e fichier, le 1er reste en base sans rattachement (orphelin). Le bouton reste actif
// pendant tout le dépôt et rien ne dit « en cours ».
// Cause : src/legacy/App.jsx `upLn` (≈ l.20516-20531) : aucun verrou entre le choix du fichier et `setLnForm(null)`.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const app = quelle();
const a = app.indexOf("const upLn=async(ev)=>"); const upLn = app.slice(a, app.indexOf("setLnForm(null);};", a) + 18);

describe("PR-ma-c-05 · un seul dépôt LN à la fois", () => {
  it("garde-fou", () => { expect(a).toBeGreaterThan(0); expect(upLn).toContain("saveFile("); });
  it("ROUGE : upLn pose un verrou (ref ou état) AVANT le premier await et le lève à la fin", () => {
    const avant = upLn.slice(0, upLn.indexOf("await"));
    expect(/(lnLaeuft|lnSendet|upLaeuft|laeuft|busy|imFlug)\w*\.current|set(LnLaeuft|LnSendet|UpLaeuft|Busy)\(true\)/.test(avant), "2 choix rapides = 2 fichiers, le 1er orphelin").toBe(true);
  });
});
// A.u-app2 : repris du banc de M2.p-ma-c (m2/p-ma-c-1111@9aa3d25c74) ; ajout : le verrou est levé à la fin et sur l'échec du premier await, le bouton de l'écran App est fermé pendant le dépôt.
describe("A.u-app2 · PR-ma-c-05 — le verrou se lève, le bouton se ferme", () => {
  it("levé en fin de geste et si la lecture des mois clos échoue", () => {
    expect(upLn).toMatch(/lnLaeuft\.current=false;setLnSendet\(false\);setLnForm\(null\);\};$/);
    expect(upLn).toMatch(/\.catch\(e=>\{lnLaeuft\.current=false;setLnSendet\(false\);throw e;\}\)/);
  });
  it("« Datei wählen & hochladen » est fermé pendant le dépôt", () => {
    expect(app).toMatch(/<button className="btn-prim" style=\{\{width:"auto"\}\} disabled=\{lnSendet\} title=\{lnSendet\?tt\("Wird gesendet …"\):""\} onClick=\{\(\)=>lnFileRef\.current&&lnFileRef\.current\.click\(\)\}>📎 \{tt\("Datei wählen & hochladen"\)\}/);
  });
});
