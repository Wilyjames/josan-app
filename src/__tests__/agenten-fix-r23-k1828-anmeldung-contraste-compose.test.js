// ============================================================
//  R23 · K-1828 — DEUX TEXTES DE L'ECRAN DE CONNEXION SOUS LE SEUIL WCAG
//  UNE FOIS POSES SUR CE QUI EST VRAIMENT PEINT. Reparation du 03.09.2026
//  (soir, correcteur R01+R23+R24+instrument).
//
//  LE FAIT, mesure a l'ecran par le couloir B (sonde
//  scripts/v10/tmp/_couloir-b-l6-video.mjs, rapport
//  docs/AUTOPILOT/V10/OEIL-L6-VIDEO-2026-09-03.json, trois largeurs
//  handy 390 / tablette 768 / arbeitsplatz 1440, build local) : le fond
//  REELLEMENT compose sous ces deux textes — la <video> .jg-video (poster
//  /rail-bg.jpg au readyState du gel) plus les trois voiles
//  semi-transparents de .jg-root — vaut rgb(51,59,70) sous la ligne
//  « Anmeldung mit E-Mail und Passwort. » et rgb(43,48,51) sous la ligne
//  « Planung · Sicherheit · Team ». Contre CE fond, les couleurs d'avant
//  rendaient 3.27 (il manquait 1.23) et 4.49 (il manquait 0.01 — un bord,
//  nomme comme tel, jamais gonfle).
//
//  POURQUOI PERSONNE NE L'AVAIT VU : l'Œil jugeait ces textes contre
//  rgb(10,21,35), le fond de div.jg-root, qui n'est peint sous AUCUN
//  d'eux (la video est un FRERE, pas un ancetre) — defaut d'instrument
//  K-1827, repare le meme soir dans scripts/v10/oeil/oeil.mjs. Contre ce
//  fond suppose les deux textes rendaient 5.30 et 6.17, tous deux
//  au-dessus du seuil : le defaut de l'app etait ENTERRE par le defaut de
//  l'instrument.
//
//  CE BANC NE LIT PAS UN VERDICT : il RECALCULE le contraste, avec les
//  fonctions PURES de l'organe (scripts/v10/oeil/kontrast.mjs, importees,
//  jamais recopiees — lecon K-1778), a partir des couleurs LUES DANS
//  src/AuthGate.jsx tel qu'il est aujourd'hui. Si quelqu'un rend ces deux
//  textes plus pales demain, ce banc rougit.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { analyseFarbe, kontrast, schwelle } from "../../scripts/v10/oeil/kontrast.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SOURCE = readFileSync(join(RACINE, "src", "AuthGate.jsx"), "utf8");

// Le fond REELLEMENT peint sous chaque texte, tel que la sonde du couloir B
// l'a compose au pixel (glyphes rendus transparents, capture redessinee
// dans un canvas dans la page, pixel lu a trois points de chaque texte).
const FOND_ANMELDUNG = { r: 51, g: 59, b: 70, a: 1 };   // sous « Anmeldung mit E-Mail... »
const FOND_TAGLINE = { r: 43, g: 48, b: 51, a: 1 };     // sous « Planung · Sicherheit... »
// Le fond que l'Œil SUPPOSAIT (div.jg-root) et qui n'est peint sous ni l'un ni l'autre.
const FOND_SUPPOSE = { r: 10, g: 21, b: 35, a: 1 };

const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16), a: 1 });

// La couleur telle qu'elle est ecrite AUJOURD'HUI dans le composant, lue a
// cote du texte qu'elle teint : pas de constante recopiee a la main.
function couleurDuTexte(marqueur) {
  const i = SOURCE.indexOf(marqueur);
  expect(i, `le texte « ${marqueur} » vit toujours dans AuthGate.jsx`).toBeGreaterThan(-1);
  const avant = SOURCE.slice(0, i);
  const m = [...avant.matchAll(/color:\s*"(#[0-9A-Fa-f]{6})"/g)];
  expect(m.length, "une couleur precede le texte").toBeGreaterThan(0);
  return m[m.length - 1][1];
}

const ANMELDUNG = "Anmeldung mit E-Mail und Passwort.";
const TAGLINE = "Planung · Sicherheit · Team";

describe("R23 · K-1828 — l'ecran de connexion se lit sur ce qui est vraiment peint", () => {
  it("① reproduit le defaut : les couleurs D'AVANT tombent sous le seuil contre le fond compose", () => {
    // 12 px et 12,5 px : seuil 4.5 dans les deux cas (jamais du grand texte).
    expect(schwelle(12, false)).toBe(4.5);
    expect(schwelle(12.5, true)).toBe(4.5);
    expect(kontrast(hex("#7E8B9C"), FOND_ANMELDUNG)).toBe(3.27);
    expect(kontrast(hex("#8A97A6"), FOND_TAGLINE)).toBe(4.49);
  });

  it("② reproduit la couverture : contre le fond SUPPOSE par l'Œil, les memes couleurs passaient", () => {
    expect(kontrast(hex("#7E8B9C"), FOND_SUPPOSE)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(hex("#8A97A6"), FOND_SUPPOSE)).toBeGreaterThanOrEqual(4.5);
    // C'est la surestimation de K-1827, chiffree : le fond suppose flatte.
    expect(kontrast(hex("#7E8B9C"), FOND_SUPPOSE)).toBeGreaterThan(kontrast(hex("#7E8B9C"), FOND_ANMELDUNG));
    expect(kontrast(hex("#8A97A6"), FOND_SUPPOSE)).toBeGreaterThan(kontrast(hex("#8A97A6"), FOND_TAGLINE));
  });

  it("③ REPARE — « Anmeldung mit E-Mail und Passwort. » tient le seuil sur le fond compose", () => {
    const c = couleurDuTexte(ANMELDUNG);
    expect(c).not.toBe("#7E8B9C");
    const r = kontrast(hex(c), FOND_ANMELDUNG);
    expect(r, `${c} contre rgb(51,59,70)`).toBeGreaterThanOrEqual(4.5);
    expect(r).toBe(7.26);
  });

  it("④ REPARE — « Planung · Sicherheit · Team » tient le seuil sur le fond compose", () => {
    const c = couleurDuTexte(TAGLINE);
    expect(c).not.toBe("#8A97A6");
    const r = kontrast(hex(c), FOND_TAGLINE);
    expect(r, `${c} contre rgb(43,48,51)`).toBeGreaterThanOrEqual(4.5);
    expect(r).toBe(6.77);
  });

  it("⑤ la reparation tient AUSSI sur le fond suppose et sur le pire des deux fonds mesures", () => {
    for (const marqueur of [ANMELDUNG, TAGLINE]) {
      const fg = hex(couleurDuTexte(marqueur));
      for (const fond of [FOND_ANMELDUNG, FOND_TAGLINE, FOND_SUPPOSE]) {
        expect(kontrast(fg, fond)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("⑥ les couleurs se lisent bien comme des rgb() par l'organe (aucun format invente)", () => {
    for (const marqueur of [ANMELDUNG, TAGLINE]) {
      const c = hex(couleurDuTexte(marqueur));
      expect(analyseFarbe(`rgb(${c.r}, ${c.g}, ${c.b})`)).toEqual({ r: c.r, g: c.g, b: c.b, a: 1 });
    }
  });
});
