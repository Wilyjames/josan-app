// ============================================================
//  DÉFAUT n°348 — <html lang> SUIT ENFIN LA LANGUE ACTIVE.
//
//  File v6, l.248, mesuré le 22.08 à l'écran (profil GF, langue tr) :
//  le sélecteur sur Türkçe depuis plusieurs écrans, et
//  `document.documentElement.lang === "de"`. Conséquence rendue : la
//  puce « Önemli » sous `text-transform: uppercase` s'affichait
//  « ÖNEMLI » au lieu de « ÖNEMLİ » — en turc, le i majuscule est İ, et
//  c'est le NAVIGATEUR qui applique les règles de casse de la langue
//  DÉCLARÉE. La valeur du dictionnaire était juste ; l'attribut
//  manquait. Racine différente du n°337 (les signes retirés du
//  dictionnaire) — d'où sa ligne à part.
//
//  Le correctif vit au SEUL point de passage : `setActiveLang`
//  (les trois appelants — AuthGate ×2, App l.996 — y passent tous, et
//  le premier rendu aussi). La suite tourne en environnement node :
//  le banc pose un STUB de document et vérifie l'écriture ; le rendu
//  «ÖNEMLİ» lui-même est un verdict d'écran (session v10).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setActiveLang, LANG } from "../i18n.js";

let documentAvant;
beforeEach(() => {
  documentAvant = globalThis.document;
  globalThis.document = { documentElement: { lang: "" } };
});
afterEach(() => {
  globalThis.document = documentAvant;
  setActiveLang("de");
});

describe("n°348 · <html lang> au point de passage unique", () => {
  
  
  it("③ une langue inconnue retombe sur l'allemand — jamais un attribut vide", () => {
    setActiveLang("xx");
    expect(globalThis.document.documentElement.lang).toBe("de-DE");
  });

  });
