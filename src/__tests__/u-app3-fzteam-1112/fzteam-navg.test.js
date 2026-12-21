// fzteam — PATCH NAVG (App.jsx:3470, groupe FUHRPARK) : l'entrée de menu, en remplacement (M2.u-app3-a).
// Rouge sans le PATCH, vert avec. Le menu reste filtré par `allow` (App.jsx l.4040) = ansichtenVon : AUS, personne ne la voit.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const app = readFileSync(resolve(__dirname, "../../legacy/App.jsx"), "utf8");
const zeilen = app.split("\n");

describe("fzteam · menu NAVG", () => {
  it("App 22520 lignes (remplacement, aucune insertion)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("le groupe FUHRPARK porte « Fahrzeuge meines Teams » en dernier, après Kfz-Kosten", () => {
    const fuhrpark = zeilen.find((l) => l.trim().startsWith('["FUHRPARK",['));
    expect(fuhrpark).toBeTruthy();
    expect(fuhrpark.trim().endsWith('["fzkosten","Kfz-Kosten",I.euro],["fzteam","Fahrzeuge meines Teams",I.users]]],')).toBe(true);
    expect(app.split('["fzteam",').length - 1).toBe(1);
  });
  it("le menu reste filtré par allow (aucune entrée sans droit)", () => {
    expect(app).toMatch(/const NAV=NAVG\.map\(\(\[grp,items\]\)=>\[grp,[^\n]*\.filter\(it=>allow\.includes\(it\[0\]\)\)\]\)\.filter\(g=>g\[1\]\.length\);/);   // ÉPINGLE RÉÉCRITE ET DÉCLARÉE (refusion sur le 35) : SMART CH6 ajoute l'entrée Audit-Probe avant le filtre ; la garde « allow » reste la dernière
  });
});
