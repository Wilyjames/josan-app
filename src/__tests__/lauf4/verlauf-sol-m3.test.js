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

  // ============================================================
  //  POURQUOI CE BANC NE COMPTE PLUS, ET COMPARE.
  //
  //  Trois fois cette nuit un chiffre en dur a derive : mon propre bilan
  //  annoncait « cinq cas » en en jouant sept, deux lots incrementaient la meme
  //  assertion chez K9, et un fantome 777 sur 779 a survecu a un recompte. La
  //  forme a trois etages, dans l'ordre : comparer un ENSEMBLE plutot qu'un
  //  compte ; sinon lire le nombre dans un fichier de mesure pose dans le MEME
  //  geste que les donnees ; sinon garder un litteral comme PLANCHER et jamais
  //  comme egalite.
  //
  //  Ici le premier etage etait DEJA la, plus bas : l'ensemble des numeros est
  //  compare a [1..8]. C'est lui qui interdit a un acte de disparaitre en
  //  silence, et il rend les comptes inutiles — huit numeros distincts font huit
  //  actes. Les cinq egalites de ce fichier ne gardaient donc rien que cet
  //  ensemble ne garde mieux, et chacune pouvait deriver seule.
  // ============================================================
  it("declare autant d actes qu il en porte, et ce nombre vient du fichier lui-meme", () => {
    expect(Array.isArray(sol.akte)).toBe(true);
    // DEUXIEME ETAGE : le nombre est lu dans le fichier de mesure, pose dans le
    // meme geste que les actes. Un fichier tronque a sept actes qui oublierait
    // de corriger son `anzahl` tombe ici ; un fichier tronque qui le corrige
    // tombe sur l'ensemble [1..8], plus bas.
    expect(sol.anzahl).toBe(sol.akte.length);
    expect(sol.anzahl).toBeGreaterThanOrEqual(1);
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
    // PREMIER ETAGE : un ENSEMBLE, pas un compte. Les cloches sont exactement
    // les actes qui ne sont pas le refus d acces — on le dit comme une
    // PARTITION, qui tient quel que soit le nombre, au lieu d un « sept » qui
    // perime au prochain acte releve.
    const refusNrs = sol.akte.filter((a) => a.sinn === "zugriff-verweigert").map((a) => a.nr);
    const clocheNrs = cloches.map((a) => a.nr);
    expect([...clocheNrs, ...refusNrs].sort((x, y) => x - y)).toEqual(sol.akte.map((a) => a.nr).sort((x, y) => x - y));
    expect(clocheNrs.length).toBeGreaterThanOrEqual(1);
    for (const a of cloches) {
      expect(Number.isInteger(a.vorher)).toBe(true);
      expect(Number.isInteger(a.nachher)).toBe(true);
      // Un envoi monte le compteur, un retrait le descend : un fichier qui
      // dirait le contraire aurait releve l'acte a l'envers.
      if (a.sinn === "gesendet") expect(a.nachher).toBeGreaterThan(a.vorher);
      if (a.sinn === "zurueckgezogen") expect(a.nachher).toBeLessThan(a.vorher);
    }
    // LES DEUX SENS SONT PRESENTS, ET ILS EPUISENT LES CLOCHES. Les « trois »
    // et « quatre » ne gardaient rien de plus : l ensemble [1..8] empeche un
    // acte de disparaitre, et la garde de sens ci-dessus verifie la DIRECTION
    // de chacun. Ce qui compte vraiment est donc qu aucun troisieme sens ne se
    // glisse chez les cloches, et que les deux directions aient ete observees —
    // un releve qui n aurait que des envois ne prouverait pas le retour.
    const envois = cloches.filter((a) => a.sinn === "gesendet");
    const retraits = cloches.filter((a) => a.sinn === "zurueckgezogen");
    expect(envois.length + retraits.length).toBe(cloches.length);
    expect(envois.length).toBeGreaterThanOrEqual(1);
    expect(retraits.length).toBeGreaterThanOrEqual(1);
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
