// FIX-TEAM (ordre de A, 08.11 17:26Z) — L'INSTRUMENT DES PORTES MA (scripts/portes.mjs) mesure chaque écran à SON moment et au
//  protocole de SON image : bureau 1285 CSS × (largeur dk-*.png / 1285), fenêtre = hauteur / DPR ; horloge par écran (UHR, sources).
//  Mutants (chacun ROUGE) : I-1440 (VP bureau rendu à "1440", "1") ; I-dpr (DPR figé à 1) ; I-uhr (portes ne passe plus `uhr`) ;
//  I-team (Team remis à 10:00, après le pointage) ; I-dk-heute (dk-heute au moment de heute-waehrend, 11:30) ;
//  I-vue (portes prend l'horloge du téléphone pour le bureau).
//  Le banc navigateur (scripts/maquette/portes-instrument-bank.mjs) chiffre l'effet : ancienne géométrie nettement plus haute.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { UHR, uhrFuer, BUREAU_CSS, bureauGeometrie, pngGroesse } from "../../../scripts/maquette/portes-geometrie.mjs";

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
    expect(PORTES).toMatch(/import \{ UHR, uhrFuer, bureauGeometrie \} from "\.\/maquette\/portes-geometrie\.mjs"/);
    expect(PORTES).toMatch(/\["bureau", "bureau", "", "hell", "dk-"\]/);
    expect(PORTES).not.toMatch(/\["1440", "1440", "1", "hell", "dk-"\]/);
    expect(PORTES).toMatch(/const geo = pre === "dk-" \? bureauGeometrie\(ref\)/);
    expect(PORTES).toMatch(/const w = String\(geo\.w\), dpr = String\(geo\.dpr\), uhr = uhrFuer\(reiter, vpName\)\.iso;/);
    expect(PORTES).toMatch(/app-uhr\.cjs"\), reiter, png, String\(PORT\), w, dpr, thema, "", uhr, String\(geo\.h\)\]/);
    expect(APP_UHR).toMatch(/uhr = "2026-11-09T09:00:00Z", hauteur = "900"\] = process\.argv;/);
    expect(APP_UHR).toMatch(/setFixedTime\(new Date\(uhr\)\)/);
    expect(APP_UHR).toMatch(/height: \+hauteur/);
  });
  it("③ une horloge par écran ET par vue, chacune avec sa source ; Team avant le pointage ; Heute : « läuft » au téléphone, « vor » au bureau (I-team, I-dk-heute)", () => {
    expect(Object.keys(UHR).sort()).toEqual([...EINS].sort());
    for (const e of EINS) for (const vue of ["390", "bureau"]) {
      const h = UHR[e][vue];
      expect(h.iso, `${e} ${vue}`).toMatch(/^2026-11-09T\d\d:\d\d:00Z$/);
      expect(h.quelle.length, `${e} ${vue}`).toBeGreaterThan(20);
      const berlin = new Date(h.iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
      expect(h.berlin, `${e} ${vue}`).toContain(berlin);
    }
    expect(UHR.Team["390"].iso).toBe("2026-11-09T05:30:00Z");
    expect(UHR.Team.bureau.iso).toBe("2026-11-09T05:30:00Z");
    expect(UHR.Heute["390"].iso).toBe("2026-11-09T10:30:00Z");   // heute-waehrend, 11:30
    expect(UHR.Heute.bureau.iso).toBe("2026-11-09T05:40:00Z");   // dk-heute, « vor », 06:40 (FIX-HEUTE)
    expect(UHR.Heute.bureau.iso).not.toBe(UHR.Heute["390"].iso);
  });
  it("④ uhrFuer : le bureau prend l'horloge de dk-*.png, le téléphone et le sombre celle de l'image 390 (I-vue)", () => {
    expect(uhrFuer("Heute", "bureau").iso).toBe("2026-11-09T05:40:00Z");
    expect(uhrFuer("Heute", "390").iso).toBe("2026-11-09T10:30:00Z");
    expect(uhrFuer("Heute", "sombre 390").iso).toBe("2026-11-09T10:30:00Z");
    expect(PORTES).toMatch(/\["bureau", "bureau", "", "hell", "dk-"\]/);   // le nom de vue passé à uhrFuer est bien « bureau »
  });
});
