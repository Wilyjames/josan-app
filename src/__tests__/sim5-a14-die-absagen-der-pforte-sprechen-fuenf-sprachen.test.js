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
import auto from "../i18n.auto.js";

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
  it("① les deux phrases laissées à O1 sont des clés dans les CINQ langues", () => {
    for (const texte of A_MOI) {
      expect(enLangues(texte), texte).toEqual(LANGUES);
    }
  });

  it("② et aucune traduction n'est l'allemand recopié", () => {
    for (const texte of A_MOI) {
      for (const l of LANGUES) {
        expect(auto[l][texte], l + " · " + texte.slice(0, 40)).not.toBe(texte);
        expect(String(auto[l][texte]).trim().length, l).toBeGreaterThan(10);
      }
    }
  });

  it("③ toute fabrique de refus dont l'argument est une phrase CONSTANTE est une clé en cinq langues", () => {
    const constantes = fabriques()
      .map((f) => ({ ...f, texte: phraseConstante(f.arg) }))
      .filter((f) => f.texte);
    for (const f of constantes) {
      expect(enLangues(f.texte), f.nom + " → " + f.texte.slice(0, 50)).toEqual(LANGUES);
    }
    // CETTE CLAUSE DATE L'ARBRE. Sur `sim5/korrektur-o1` au 22.10 la porte
    // d'A14 n'est pas encore fusionnée : les seules fabriques présentes
    // (`aktenRechtFehlt`, `akteAnlegenRechtFehlt`) INTERPOLENT leur `drole`,
    // donc aucune n'est une phrase constante et la liste est vide. Le jour où
    // `sim5/korrektur-checkliste-a14` entre, elle porte les trois refus d'A14
    // et la clause devient vivante sans qu'une ligne change ici.
    const interpolees = fabriques().filter((f) => !phraseConstante(f.arg));
    expect(constantes.length + interpolees.length).toBe(fabriques().length);
  });

  it("④ cliquet, resserré sur l'état réparé : AUCUN refus en ligne ne reste muet", () => {
    const re = /throw new Error\(\s*"((?:[^"\\\\]|\\\\.)*)"\s*\)/g;
    const muets = [];
    let m;
    while ((m = re.exec(SRC))) {
      const texte = JSON.parse('"' + m[1] + '"');
      if (enLangues(texte).length < LANGUES.length) muets.push(texte);
    }
    // MESURÉ LE 22.10, ET JE CORRIGE MON PROPRE CHIFFRE : j'avais écrit
    // « trois » dans COORDINATION.md et dans un message de commit, parce que
    // je l'avais lu sur un `grep … | head -5`. Le vrai compte de ce fichier :
    // 18 `throw new Error(…)`, dont 13 à phrase constante — et ONZE d'entre
    // eux (sept phrases distinctes, « Projekt nicht gefunden » quatre fois)
    // ne sont dans AUCUNE des cinq langues. Deux seulement le sont.
    // POSÉES LE 23.10 sur ordre de la coordination : les HUIT phrases
    // distinctes (onze occurrences) ont désormais leurs cinq langues, dans le
    // vocabulaire déjà choisi par la maison — « X nicht gefunden » → « X
    // introuvable », « … angeben » → « Indiquer … », « LN fehlt » → « LN
    // manquant », Nachtrag → avenant, Variante → variante, Betreff → objet.
    // Le cliquet est donc resserré de onze à ZÉRO. S'il rougit, c'est qu'un
    // refus constant est né sans ses clés : son texte est dans le message
    // d'échec, et le poser coûte une ligne par langue, en fin de bloc dans
    // src/i18n.auto.js (périmètre i18n).
    expect(muets.length, "refus en ligne sans leurs cinq langues : " + JSON.stringify(muets)).toBe(0);
  });

  it("⑤ le refus que le lot C a posé lui-même tient aussi ses cinq langues, QUAND il est là", () => {
    const present = enLangues(A_LUI).length;
    // Sur ma branche il n'est pas encore posé (il vient avec la porte) : la
    // clause exige alors ZÉRO ou CINQ, jamais un dictionnaire à moitié traduit
    // — c'est l'état bancal qui ferait sortir le refus en allemand nu pour
    // deux lecteurs sur cinq.
    expect([0, LANGUES.length]).toContain(present);
  });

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
