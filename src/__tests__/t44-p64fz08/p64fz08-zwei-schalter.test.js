// ============================================================
//  T44.9 · P64 + FZ-08 — LES DEUX INTERRUPTEURS DE « MEINE MELDUNGEN »,
//  ET LA CARTE DANS LAQUELLE CHAQUE LISTE ATTERRIT.
//
//  POURQUOI UNE SECONDE CLÉ (M3 obmq, sur CTRL ik69). `ma:meine_meldungen`
//  est POSÉE en V5 ce soir : elle allume les deux listes telles que le 41 les
//  a écrites, dans l'écran mort. Le portage branche les mêmes listes sur
//  l'écran vivant ; livré derrière cette seule clé, il se serait allumé tout
//  seul le soir de la pose. L'écran vivant exige donc LES DEUX clés.
//
//  ET UNE SECONDE CHOSE, TROUVÉE EN RELISANT MA PROPRE LIVRAISON : le bloc
//  « MES signalements Fahrzeug » était posé dans la carte MEINE UNTERKUNFT.
//  Le banc d'origine épinglait l'ancre, pas la carte qui la contient — il
//  était donc vert avec les pannes de véhicule affichées sous « Unterkunft ».
//  Les deux clauses de fin ferment ce trou : chaque liste est épinglée DANS
//  sa carte, par l'identifiant de la section.
// ============================================================
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const karte = { wert: {}, krach: false };
vi.mock("../../data/backendFlag.js", async () => {
  const echt = await vi.importActual("../../data/backendFlag.js");
  return {
    ...echt,
    schalterAn: (d) => { if (karte.krach) throw new Error("karte kaputt"); return karte.wert[d] === "an"; },
  };
});
const { meineMeldungenProfilAn, MEINE_MELDUNGEN_SCHALTER, MEINE_MELDUNGEN_PROFIL_SCHALTER } =
  await import("../../modules/ma-profil/meineMeldungenSchalter.js");

const V5 = "ma:meine_meldungen";
const PROFIL = "ma:meine_meldungen_profil";

beforeEach(() => { karte.wert = {}; karte.krach = false; });
afterEach(() => { karte.wert = {}; karte.krach = false; });

describe("T44.9 P64+FZ-08 · les deux clés, dans les deux sens", () => {
  it("les noms sont ceux de la décision", () => {
    expect(MEINE_MELDUNGEN_SCHALTER).toBe(V5);
    expect(MEINE_MELDUNGEN_PROFIL_SCHALTER).toBe(PROFIL);
  });

  it("aucune des deux : éteint", () => {
    expect(meineMeldungenProfilAn()).toBe(false);
  });

  it("LE CAS DE CE SOIR — V5 posée, clé du profil PAS posée : RIEN ne change", () => {
    karte.wert[V5] = "an";
    expect(meineMeldungenProfilAn()).toBe(false);
  });

  it("l'autre sens — clé du profil posée, V5 pas encore : éteint aussi", () => {
    karte.wert[PROFIL] = "an";
    expect(meineMeldungenProfilAn()).toBe(false);
  });

  it("LES DEUX : les listes paraissent", () => {
    karte.wert[V5] = "an"; karte.wert[PROFIL] = "an";
    expect(meineMeldungenProfilAn()).toBe(true);
  });

  it("rien d'autre que la chaîne « an » n'allume", () => {
    karte.wert[V5] = "an";
    for (const v of [true, "AN", 1, "ja", {}]) {
      karte.wert[PROFIL] = v;
      expect(meineMeldungenProfilAn()).toBe(false);
    }
  });

  it("une carte qui casse vaut AUS", () => {
    karte.wert[V5] = "an"; karte.wert[PROFIL] = "an"; karte.krach = true;
    expect(meineMeldungenProfilAn()).toBe(false);
  });

  it("la lecture passe par schalterAn, jamais par kastenKarte", () => {
    const brut = readFileSync("src/modules/ma-profil/meineMeldungenSchalter.js", "utf8");
    const SRC = brut.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(SRC).toMatch(/schalterAn\(MEINE_MELDUNGEN_SCHALTER\) === true/);
    expect(SRC).toMatch(/schalterAn\(MEINE_MELDUNGEN_PROFIL_SCHALTER\) === true/);
    expect(SRC).not.toMatch(/kastenKarte|readFromKarte/);
  });
});

describe("T44.9 P64+FZ-08 · chaque liste dans SA carte", () => {
  const PM = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");
  const code = PM.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  it("l'écran appelle la porte unique, et ne lit plus la clé V5 tout seul", () => {
    expect(code).toMatch(/const meldAnMa = meineMeldungenProfilAn\(\);/);
    expect(code).not.toMatch(/schalterAn\("ma:meine_meldungen"\)/);
  });

  //  Le découpage : chaque `const s… = (` ouvre une carte et la section porte
  //  son `id`. On prend le texte d'une carte en coupant au `const s` suivant.
  const carte = (nom) => {
    const i = code.indexOf("  const " + nom + " = (");
    expect(i, "carte " + nom + " introuvable").toBeGreaterThan(-1);
    const j = code.indexOf("\n  const s", i + 10);
    return code.slice(i, j > 0 ? j : undefined);
  };

  it("« MES signalements Fahrzeug » est dans la carte FAHRZEUG, pas ailleurs", () => {
    const fz = carte("sFz");
    expect(fz).toContain('id="pf-fz"');
    expect(fz).toContain('data-anker="fuhrpark-meine-meldungen-ma"');
    //  et surtout : PAS dans la carte Unterkunft, où elle avait été posée
    expect(carte("sUnterk")).not.toContain('data-anker="fuhrpark-meine-meldungen-ma"');
    expect(code.split('data-anker="fuhrpark-meine-meldungen-ma"').length - 1).toBe(1);
  });

  it("« MES signalements covoiturage » est dans la carte FAHRGEMEINSCHAFT", () => {
    const fg = carte("sFg");
    expect(fg).toContain('data-anker="fg-meine-meldungen-ma"');
    expect(carte("sUnterk")).not.toContain('data-anker="fg-meine-meldungen-ma"');
    expect(code.split('data-anker="fg-meine-meldungen-ma"').length - 1).toBe(1);
  });

  it("les deux listes restent en LECTURE SEULE : aucun bouton", () => {
    for (const ancre of ["fuhrpark-meine-meldungen-ma", "fg-meine-meldungen-ma"]) {
      const i = code.indexOf('data-anker="' + ancre + '"');
      const bloc = code.slice(i, code.indexOf(": null}", i));
      expect(bloc, ancre).not.toMatch(/onClick|<button/);
    }
  });
});
