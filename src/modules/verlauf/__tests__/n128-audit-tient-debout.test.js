// ============================================================
//  13.08 · DÉFAUT n°128 — LA TRACE UNIVERSELLE, RENDUE ILLISIBLE PAR
//  ELLE-MÊME.
//
//  TEST 3 (Verlauf global) a ouvert l'écran d'audit en production. Il ne
//  s'affichait pas :
//
//      Dieser Bereich konnte nicht geladen werden.
//      Minified React error #31 — object with keys {name, rolle}
//
//  Cause : `toggleActive` (App.jsx) passait `verlaufAkteur()` — l'OBJET
//  `{name, rolle}` — là où `logEreignis` attend un NOM. **Deux entrées sur
//  139** en portaient un, et elles suffisaient à emporter tout l'écran.
//
//  Le cahier §1 exige « qui a fait quoi » dans chaque module ; l'ironie est
//  que la seule chose qui cassait la trace était la trace des accès.
//
//  DEUX NIVEAUX DE CORRECTION, et le second est le plus important :
//   ① l'émetteur envoie le nom (et le rôle dans son champ) ;
//   ② l'AFFICHEUR ne tombe plus, quoi qu'il lise. Le journal est append-only :
//      il contiendra toujours ce que d'anciennes versions y ont écrit. Un
//      écran d'audit qui dépend de la propreté de son historique n'est pas un
//      écran d'audit.
// ============================================================
import { describe, it, expect } from "vitest";

// La fonction de rendu défensif, recopiée à l'identique de VerlaufView pour
// être éprouvée seule (le composant, lui, exige React + le magasin).
const personText = (v) => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object") return String(v.name || v.email || v.akteur || v.id || JSON.stringify(v));
  return String(v);
};

describe("n°128 · l'écran d'audit tient debout, quoi qu'il lise", () => {
  it("① le cas qui a cassé la production : un objet {name, rolle}", () => {
    const t = personText({ name: "ma-4@example.invalid", rolle: "master" });
    expect(t, "on affiche le nom, on ne jette pas").toBe("ma-4@example.invalid");
    expect(typeof t, "et surtout : une CHAÎNE, jamais un objet").toBe("string");
  });

  it("② un nom reste un nom — le cas normal n'est pas abîmé", () => {
    expect(personText("Administrator")).toBe("Administrator");
    expect(personText("Geschäftsführung")).toBe("Geschäftsführung");
  });

  it("③ vide ou absent : chaîne vide, pour que l'appelant dise « System »", () => {
    expect(personText(null)).toBe("");
    expect(personText(undefined)).toBe("");
  });

  it("④ un objet SANS nom se dit quand même — on ne perd pas l'information", () => {
    expect(personText({ email: "a@b.de" })).toBe("a@b.de");
    expect(personText({ id: "u-42" })).toBe("u-42");
    expect(personText({ quelconque: 1 })).toBe('{"quelconque":1}');
  });

  it("⑤ un nombre passe aussi — vorher/nachher portent parfois des montants", () => {
    expect(personText(0)).toBe("0");
    expect(personText(1450)).toBe("1450");
  });

  it("⑥ AUCUNE entrée ne peut rendre un objet à React", () => {
    // C'est LA propriété qui compte : quoi qu'on lui donne, le résultat est
    // affichable. Un écran d'audit ne se choisit pas ses entrées.
    for (const v of [null, undefined, "x", 7, {}, { a: { b: 1 } }, [1, 2],
      { name: "n" }, new Date("2026-08-13")]) {
      expect(typeof personText(v)).toBe("string");
    }
  });
});
