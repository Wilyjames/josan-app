// ============================================================
//  V10 · COULOIR B, 03.09.2026 (soir) — L6 NE S'EXCUSE PLUS SUR UN DEGRADE.
//
//  LE FAIT, mesure a l'ecran sur le BUILD LOCAL avant d'ecrire une ligne
//  (docs/AUTOPILOT/V10/OEIL-L6-BOUTONS-2026-09-03.json, sonde
//  scripts/v10/tmp/_couloir-b-l6-boutons.mjs, trois largeurs) : l'Œil
//  rendait « L6_sans_fond: 2 » sur ses trois cellules, sans jamais nommer
//  les deux textes. Nommes, ce sont les DEUX BOUTONS de l'ecran public —
//  « Mitarbeiter » (13 px, .jg-tab.on) et « Anmelden » (15 px), tous deux
//  sur `linear-gradient(135deg,#D4BC85,#B99A56)` (src/AuthGate.jsx l.52).
//  La loi du contraste ne disait donc RIEN des SEULS controles de l'ecran
//  que tout utilisateur voit en premier, et son silence passait pour une
//  impossibilite de mesure.
//
//  CE QUE L'APP N'A PAS : les deux boutons se lisent tres bien (8.35 et
//  5.76 contre les deux arrets, seuil 4.5). L'APPLICATION N'EST PAS EN
//  CAUSE — c'est l'INSTRUMENT qui etait aveugle, et un instrument aveugle
//  rend un vert qui ne prouve rien.
//
//  Les valeurs ci-dessous ne sont pas inventees : ce sont celles que la
//  sonde a relevees dans le navigateur, a l'octet.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  analyseFarbe, farbstopps, istMessbar, kontrast, schwelle, verlaufUrteil,
} from "../../scripts/v10/oeil/kontrast.mjs";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// Le degrade des deux boutons, tel que le navigateur le CALCULE (les
// couleurs y sont normalisees en rgb() — c'est ce que la sonde a lu).
const DEGRADE_BOUTON = "linear-gradient(135deg, rgb(212, 188, 133), rgb(185, 154, 86))";
const TEXTE_BOUTON = "rgb(18, 37, 61)"; // #12253D

describe("L6 · le contraste sur un degrade (couloir B, 03.09.2026)", () => {
  it("① lit les arrets de couleur d'un degrade calcule", () => {
    const s = farbstopps(DEGRADE_BOUTON);
    expect(s).toHaveLength(2);
    expect(s[0]).toMatchObject({ r: 212, g: 188, b: 133 });
    expect(s[1]).toMatchObject({ r: 185, g: 154, b: 86 });
  });

  it("② un degrade est mesurable, une image et une video ne le sont pas", () => {
    expect(istMessbar(DEGRADE_BOUTON)).toBe(true);
    expect(istMessbar('url("/rail-bg.jpg")')).toBe(false);
    expect(istMessbar("none")).toBe(false);
    // Un degrade POSE SUR une image reste non mesurable : la couche du
    // dessous n'est pas connue. On ne devine pas.
    expect(istMessbar('linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255)), url("/rail-bg.jpg")')).toBe(false);
  });

  it("③ retrouve les ratios releves DANS le navigateur par la sonde", () => {
    const fg = analyseFarbe(TEXTE_BOUTON);
    expect(kontrast(fg, { r: 212, g: 188, b: 133, a: 1 })).toBe(8.35);
    expect(kontrast(fg, { r: 185, g: 154, b: 86, a: 1 })).toBe(5.76);
  });

  it("④ juge sur le PIRE arret, jamais sur le plus flatteur", () => {
    const u = verlaufUrteil({ couleur: TEXTE_BOUTON, bild: DEGRADE_BOUTON, px: 13, gras: true });
    expect(u.messbar).toBe(true);
    expect(u.pire.ratio).toBe(5.76);
    expect(u.pire.fond).toBe("rgb(185, 154, 86)");
    expect(u.seuil).toBe(4.5);
    expect(u.ok).toBe(true);
  });

  it("⑤ les DEUX boutons de l'ecran public passent — l'app n'etait pas en cause", () => {
    for (const [texte, px] of [["Mitarbeiter", 13], ["Anmelden", 15]]) {
      const u = verlaufUrteil({ couleur: TEXTE_BOUTON, bild: DEGRADE_BOUTON, px, gras: true });
      expect(u.ok, `${texte} (${px}px) doit se lire au soleil`).toBe(true);
      expect(u.pire.ratio).toBeGreaterThanOrEqual(u.seuil);
    }
  });

  it("⑥ un degrade qui ECHOUE est rendu faux — la loi mord vraiment", () => {
    // gris clair sur le meme degrade dore : le pire arret ne suit plus.
    const u = verlaufUrteil({ couleur: "rgb(200, 200, 200)", bild: DEGRADE_BOUTON, px: 13, gras: false });
    expect(u.messbar).toBe(true);
    expect(u.ok).toBe(false);
    expect(u.pire.ratio).toBeLessThan(4.5);
  });

  it("⑦ garde les seuils WCAG que L6 appliquait deja — aucun seuil invente", () => {
    expect(schwelle(13, false)).toBe(4.5);
    expect(schwelle(15, true)).toBe(4.5);
    expect(schwelle(24, false)).toBe(3.0);
    expect(schwelle(18.66, true)).toBe(3.0);
    expect(schwelle(18.66, false)).toBe(4.5);
  });

  it("⑧ un texte semi-transparent est COMPOSE avant la mesure", () => {
    const opaque = kontrast({ r: 0, g: 0, b: 0, a: 1 }, { r: 255, g: 255, b: 255 });
    const moitie = kontrast({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255 });
    expect(opaque).toBeGreaterThan(moitie);
  });

  it("⑨ une image ou une video reste NON MESURABLE, et le dit", () => {
    const u = verlaufUrteil({ couleur: TEXTE_BOUTON, bild: 'url("/rail-bg.jpg")', px: 16, gras: false });
    expect(u.messbar).toBe(false);
    expect(u.grund).toBe("bild_oder_video");
  });

  it("⑩ l'Œil IMPORTE ce jugement et n'en garde aucune copie (K-1778)", () => {
    const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");
    expect(OEIL).toMatch(/import\s*\{\s*verlaufUrteil\s*\}\s*from\s*"\.\/kontrast\.mjs"/);
    expect(OEIL).toMatch(/verlaufUrteil\(t\)/);
    // et le rapport NOMME ce qu'il n'a pas su mesurer : un compteur nu
    // ne se juge pas, c'est ce qui a cache les deux boutons si longtemps.
    expect(OEIL).toMatch(/L6_sans_fond_liste/);
  });
});
