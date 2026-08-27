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
  it("① passer au turc déclare tr-TR — les règles de casse turques s'appliquent", () => {
    setActiveLang("tr");
    expect(LANG).toBe("tr");
    expect(globalThis.document.documentElement.lang).toBe("tr-TR");
  });

  it("② chaque langue servie déclare sa locale BCP 47, et le retour à l'allemand aussi", () => {
    const attendu = { de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO" };
    for (const [l, tag] of Object.entries(attendu)) {
      setActiveLang(l);
      expect(globalThis.document.documentElement.lang, l).toBe(tag);
    }
  });

  it("③ une langue inconnue retombe sur l'allemand — jamais un attribut vide", () => {
    setActiveLang("xx");
    expect(globalThis.document.documentElement.lang).toBe("de-DE");
  });

  it("④ hors DOM (worker, banc sans stub), setActiveLang ne casse pas", () => {
    globalThis.document = undefined;
    expect(() => setActiveLang("fr")).not.toThrow();
    expect(LANG).toBe("fr");
  });
});
