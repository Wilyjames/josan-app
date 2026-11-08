// FIX-TEAM (ordre de A, 08.11 17:26Z) — L'INSTRUMENT DES PORTES MA (scripts/portes.mjs) mesure chaque écran à SON moment et au
//  protocole de SON image : bureau 1285 CSS × (largeur dk-*.png / 1285), fenêtre = hauteur / DPR ; horloge par écran (UHR, sources).
//  Mutants (chacun ROUGE) : I-1440 (VP bureau rendu à "1440", "1") ; I-dpr (DPR figé à 1) ; I-uhr (portes ne passe plus `uhr`) ;
//  I-team (Team remis à 10:00, après le pointage).
//  Le banc navigateur (scripts/maquette/portes-instrument-bank.mjs) chiffre l'effet : ancienne géométrie nettement plus haute.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { UHR, BUREAU_CSS, bureauGeometrie, pngGroesse } from "../../../scripts/maquette/portes-geometrie.mjs";

const PORTES = fs.readFileSync(path.resolve("scripts/portes.mjs"), "utf8");
const APP_UHR = fs.readFileSync(path.resolve("scripts/maquette/captures/app-uhr.cjs"), "utf8");
const EINS = ["Heute", "Plan", "Stunden", "Team", "Tank", "Material"];

/** Les images dk-*.png de la palette, depuis git (origin/coord/uebergabe) ; null si la référence est absente. */
const dk = (() => {
  for (const ref of ["origin/coord/uebergabe", "coord/uebergabe"]) {
    try {
      const d = fs.mkdtempSync(path.join(os.tmpdir(), "portes-dk-"));
      for (const n of ["heute", "plan", "stunden", "team", "tank", "material"])
        fs.writeFileSync(path.join(d, `dk-${n}.png`), execFileSync("git", ["show", `${ref}:maquettes/palette/ecrans/dk-${n}.png`], { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }));
      return d;
    } catch { /* référence suivante */ }
  }
  return null;
})();

describe("portes MA · l'instrument mesure au moment et au protocole de chaque image", () => {
  it("① le bureau suit l'image : 1285 CSS, DPR = largeur / 1285, fenêtre = hauteur / DPR (dk-team 1373 → 1,0685, 836)", () => {
    if (!dk) return;   // sans la palette en git : ②③ gardent le câblage
    for (const n of ["heute", "plan", "stunden", "team", "tank", "material"]) {
      const f = path.join(dk, `dk-${n}.png`), { breite, hoehe } = pngGroesse(f), g = bureauGeometrie(f);
      expect(g.w, n).toBe(1285);
      expect(g.dpr, n).toBeCloseTo(breite / 1285, 10);
      expect(g.h, n).toBe(Math.round(hoehe / (breite / 1285)));
    }
    const t = bureauGeometrie(path.join(dk, "dk-team.png"));
    expect([t.dpr.toFixed(4), t.h]).toEqual(["1.0685", 837]);
    expect(bureauGeometrie(path.join(dk, "dk-plan.png")).dpr.toFixed(4)).toBe("1.0693");
  });
  it("② portes.mjs capture le bureau par bureauGeometrie et passe horloge + hauteur à app-uhr.cjs (I-1440, I-dpr, I-uhr)", () => {
    expect(BUREAU_CSS).toBe(1285);
    expect(PORTES).toMatch(/import \{ UHR, bureauGeometrie \} from "\.\/maquette\/portes-geometrie\.mjs"/);
    expect(PORTES).toMatch(/\["bureau", "bureau", "", "hell", "dk-"\]/);
    expect(PORTES).not.toMatch(/\["1440", "1440", "1", "hell", "dk-"\]/);
    expect(PORTES).toMatch(/const geo = pre === "dk-" \? bureauGeometrie\(ref\)/);
    expect(PORTES).toMatch(/const w = String\(geo\.w\), dpr = String\(geo\.dpr\), uhr = UHR\[reiter\]\.iso;/);
    expect(PORTES).toMatch(/app-uhr\.cjs"\), reiter, png, String\(PORT\), w, dpr, thema, "", uhr, String\(geo\.h\)\]/);
    expect(APP_UHR).toMatch(/uhr = "2026-11-09T09:00:00Z", hauteur = "900"\] = process\.argv;/);
    expect(APP_UHR).toMatch(/setFixedTime\(new Date\(uhr\)\)/);
    expect(APP_UHR).toMatch(/height: \+hauteur/);
  });
  it("③ une horloge par écran, chacune avec sa source ; Team AVANT le pointage, Heute pendant (« läuft »), lundi 09.11 (I-team)", () => {
    expect(Object.keys(UHR).sort()).toEqual([...EINS].sort());
    for (const e of EINS) {
      expect(UHR[e].iso, e).toMatch(/^2026-11-09T\d\d:\d\d:00Z$/);
      expect(UHR[e].quelle.length, e).toBeGreaterThan(20);
      const berlin = new Date(UHR[e].iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
      expect(UHR[e].berlin, e).toContain(berlin);
    }
    expect(UHR.Team.iso).toBe("2026-11-09T05:30:00Z");
    expect(UHR.Heute.iso).toBe("2026-11-09T10:30:00Z");
  });
});
