// ============================================================
//  LAUF 4 · LE SOL DU VERLAUF AU J0 (lot M3, phase D).
//
//  Le 12.10.2026, la premiere passe a blanc du joueur d'ecran a laisse la
//  cascade des sentinelles ecrire huit actes sous p-rolle-master, horodates
//  au 26.11.2026 05:40 parce que l'horloge du test etait injectee et que
//  l'app horodate au client. Aucun n'est un geste du Drehbuch, et aucun n'a
//  de chemin de retour qui ameliore l'etat (rapport M3-PHASE-D.md).
//
//  Le J0 doit donc les RETIRER de ce qu'il attribue au test. Ce banc garde le
//  fichier qui les nomme : sa forme, et son compte de huit. Il ne touche ni
//  navigateur, ni base, ni reseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const FICHIER = resolve(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4/VERLAUF-SOL-2026-11-26.json");

describe("LAUF 4 · le sol du Verlauf au J0 (M3)", () => {
  it("le fichier existe et se lit", () => {
    expect(existsSync(FICHIER)).toBe(true);
    expect(() => JSON.parse(readFileSync(FICHIER, "utf8"))).not.toThrow();
  });

  const sol = existsSync(FICHIER) ? JSON.parse(readFileSync(FICHIER, "utf8")) : null;

  it("porte le jour, l'heure, le compte et sa signature", () => {
    expect(sol.tag).toBe("2026-11-26");
    expect(sol.uhr).toBe("05:40");
    expect(sol.konto).toBe("p-rolle-master");
    expect(String(sol.signatur || "")).toMatch(/M3/);
    // Le motif et l'absence de chemin de retour ne se devinent pas : ils
    // s'ecrivent, sinon un lecteur du J0 croira a un oubli.
    expect(String(sol.motiv || "").length).toBeGreaterThan(80);
    expect(String(sol.rueckweg || "").length).toBeGreaterThan(80);
  });

  it("compte HUIT actes, et le dit aussi en clair", () => {
    expect(Array.isArray(sol.akte)).toBe(true);
    expect(sol.akte).toHaveLength(8);
    expect(sol.anzahl).toBe(8);
  });

  it("chaque acte nomme son domaine, son sens et sa cle", () => {
    const sens = new Set(["gesendet", "zurueckgezogen", "zugriff-verweigert"]);
    const nrs = new Set();
    for (const a of sol.akte) {
      expect(typeof a.nr).toBe("number");
      expect(nrs.has(a.nr)).toBe(false); // pas deux fois le meme numero
      nrs.add(a.nr);
      expect(String(a.bereich || "")).not.toBe("");
      expect(sens.has(a.sinn)).toBe(true);
      expect(String(a.schluessel || "").length).toBeGreaterThan(8);
    }
    expect([...nrs].sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("les actes de cloche portent leur vorher → nachher, mesure et non suppose", () => {
    const cloches = sol.akte.filter((a) => a.bereich === "notifications");
    expect(cloches).toHaveLength(7);
    for (const a of cloches) {
      expect(Number.isInteger(a.vorher)).toBe(true);
      expect(Number.isInteger(a.nachher)).toBe(true);
      // Un envoi monte le compteur, un retrait le descend : un fichier qui
      // dirait le contraire aurait releve l'acte a l'envers.
      if (a.sinn === "gesendet") expect(a.nachher).toBeGreaterThan(a.vorher);
      if (a.sinn === "zurueckgezogen") expect(a.nachher).toBeLessThan(a.vorher);
    }
    expect(cloches.filter((a) => a.sinn === "gesendet")).toHaveLength(3);
    expect(cloches.filter((a) => a.sinn === "zurueckgezogen")).toHaveLength(4);
  });

  it("le refus d'acces nomme son motif, pas seulement son ecran", () => {
    const refus = sol.akte.filter((a) => a.sinn === "zugriff-verweigert");
    expect(refus).toHaveLength(1);
    expect(refus[0].grund).toMatch(/DISPO_ALLOW/);
    expect(refus[0].schluessel).toMatch(/vorschuss/);
  });

  it("le palier de relance remplace dit qu'il n'y a rien a restaurer", () => {
    // nr 2 (:14) a remplace nr 5 (:3) sur le MEME Beleg, au meme instant.
    const envoye = sol.akte.find((a) => /ks-beleg-mahnung:.*:14$/.test(a.schluessel || ""));
    const retire = sol.akte.find((a) => /ks-beleg-mahnung:.*:3$/.test(a.schluessel || ""));
    expect(envoye && retire).toBeTruthy();
    const belegDe = (a) => String(a.schluessel).split(":")[1];
    expect(belegDe(envoye)).toBe(belegDe(retire));
    expect(String(retire.bemerkung || "")).toMatch(/rien a restaurer|remplace/i);
  });
});
