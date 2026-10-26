// ===========================================================================
//  A14 · 22.10.2026 — LES ABSAGES DE LA PORTE PARLENT CINQ LANGUES.
//
//  POURQUOI CETTE GARDE EXISTE. `schreibFehlerText` (src/lib/storage.js:332)
//  rend le message TEL QUEL — `istKollision(e) ? KOLLISION_MELDUNG :
//  (e && e.message) || "Speichern fehlgeschlagen"` — et l'écran le livre à
//  `tt()` par ses DEUX chemins : le jet (`PhaseCSchirme.jsx:306`, `:386`) et
//  le refus rendu (`:339`, `:381`). Une phrase que la porte jette et que le
//  dictionnaire ne connaît pas sort donc EN ALLEMAND NU devant celui qui ne
//  lit pas l'allemand, sous un code d'apparence parfaitement correcte.
//
//  Et rien ne l'attrapait : `n356` ne garde pas une famille, il relit DIX
//  TEXTES NOMMÉS, et aucun des dix n'est un refus jeté.
//
//  CE QUE LA GARDE NE FAIT PAS. Elle ne gèle aucun défaut. La clause ④ est un
//  CLIQUET : elle compte les refus en ligne non traduits et interdit qu'il y en
//  ait DE PLUS — les corriger la laisse verte. Geler le compte à l'identique
//  aurait fait rougir celui qui les répare, ce qui est l'inverse d'une garde.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const PORTE = path.resolve("src/modules/projekte/repository.js");
const SRC = fs.readFileSync(PORTE, "utf8");

// Les deux phrases que le lot C m'a laissées (fix/ABW-A14-PORTE-ET-GESTE.md,
// « LA LISTE POUR O1 », points 1 et 3). Elles sont ici MOT POUR MOT : un point
// ou une virgule déplacé en ferait une AUTRE clé, donc un mot mort.
const A_MOI = [
  "Keine Berechtigung: einen Punkt der Checkliste zeichnet nur ab, wer Projekte schreiben darf.",
  "Dieser Punkt hat keinen Schlüssel: ohne ihn wüsste niemand, was abgezeichnet wurde.",
];
// Posée par le lot C lui-même, parce que son geste l'affiche aussi avant
// d'appeler la porte. Tenue ici parce que c'est la même famille de refus.
const A_LUI = "Für diese Baustelle gibt es keine Akte: ein Punkt wird erst nach dem Anlegen der Akte abgezeichnet.";

// Toute fabrique `const x = (…) => new Error(<arg>)`, avec son argument BRUT.
// On lit le fichier ENTIER : pas de fenêtre de taille fixe (le chantier des
// fenêtres du 17.10 — `SRC.slice(i, i + 900)` — et sa septième forme).
const fabriques = () => {
  const out = [];
  const re = /const\s+(\w+)\s*=\s*\([^)]*\)\s*=>\s*new Error\(([\s\S]*?)\);/g;
  let m;
  while ((m = re.exec(SRC))) out.push({ nom: m[1], arg: m[2].trim() });
  return out;
};
const UNE_CHAINE = /^"((?:[^"\\]|\\.)*)"$/;
const phraseConstante = (arg) => {
  const plat = arg.replace(/\n\s*/g, "");       // la fabrique tient sur deux lignes
  const m = UNE_CHAINE.exec(plat);
  return m ? JSON.parse('"' + m[1] + '"') : null;
};
const enLangues = (texte) => LANGUES.filter((l) => auto[l] && auto[l][texte]);

describe("A14 · les absages de la porte parlent cinq langues", () => {
  
  
  
  
  
  it("⑥ cliquet : pas un refus INTERPOLÉ de plus — un message interpolé n'est la clé de rien", () => {
    const jets = [...SRC.matchAll(/throw new Error\(([\s\S]*?)\);/g)].map((m) => m[1].trim());
    const fabr = fabriques().map((f) => f.arg);
    const porteLeRole = (a) => /String\(\s*drole/.test(a.replace(/\n\s*/g, ""));
    const interpoles = [...jets, ...fabr].filter(porteLeRole);
    // Lot C l'a mesuré pour ses deux voisines de palier, et je l'ai étendu au
    // fichier : QUATRE refus portent leur `drole` DANS le texte (deux jets en
    // ligne, deux fabriques). Ceux-là ne peuvent pas être traduits du tout —
    // aucune clé ne les attrapera jamais, parce que la chaîne change avec le
    // profil. C'est un défaut plus profond qu'une clé manquante, et ni lot C
    // ni moi ne l'ouvrons de notre côté : il change le message de portes
    // existantes. À la coordination d'en faire un ABW.
    expect(interpoles.length, "refus qui interpolent drole : " + interpoles.length).toBeLessThanOrEqual(4);
  });
});
