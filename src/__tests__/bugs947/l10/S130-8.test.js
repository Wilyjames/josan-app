// ============================================================
//  BUGS-947 / L10 · S130-8 — LA PORTE PROMETTAIT UN REFUS QU'ELLE NE FAISAIT
//  PAS.
//
//  Le fait : le commentaire d'`eigentumSetzen` dit « une firme posee sur
//  `josan` serait un contresens, et la porte le dit plutot que de l'accepter
//  en silence ». La branche `firma` ne regardait JAMAIS la mesure :
//  « Massnahme : Josan » gardait tranquillement le nom d'une entreprise
//  exterieure, que les ecrans et la Checkliste relisent ensuite comme un
//  fait.
//
//  TEXTE NEUF A SIGNALER (CONSIGNES §5) : le motif de refus
//  « Eine Fremdfirma passt nicht zu einer Josan-Massnahme » n'a pas encore
//  ses cinq traductions — a router vers le lot i18n (L02).
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  eigentumSetzen, eigentumNormalisieren, EIGENTUM_WERT, EIGENTUM_FELDER,
} from "../../../modules/einsatzsteuerung/zusatz.js";

const josan = () => {
  let z = {};
  for (const f of EIGENTUM_FELDER) z = eigentumSetzen(z, f, EIGENTUM_WERT.JOSAN);
  return z;
};
const fremd = () => {
  let z = {};
  for (const f of EIGENTUM_FELDER) z = eigentumSetzen(z, f, EIGENTUM_WERT.FREMD);
  return z;
};

describe("S130-8 · une firme ne se pose pas sur une mesure Josan", () => {
  it("la porte refuse, avec son motif", () => {
    expect(() => eigentumSetzen(josan(), "firma", "Beispielbau GmbH"))
      .toThrow(/Fremdfirma/);
  });

  it("et elle n'a RIEN ecrit — le refus laisse l'etat intact", () => {
    const z = josan();
    try { eigentumSetzen(z, "firma", "Beispielbau GmbH"); } catch { /* attendu */ }
    expect(eigentumNormalisieren(z.eigentum).firma).toBeUndefined();
  });

  it("sur une mesure `fremd`, la firme s'ecrit comme avant", () => {
    const z = eigentumSetzen(fremd(), "firma", "Beispielbau GmbH");
    expect(eigentumNormalisieren(z.eigentum).firma).toBe("Beispielbau GmbH");
  });

  it("sur une mesure inconnue, la firme s'ecrit aussi — on ne devine pas Josan", () => {
    const z = eigentumSetzen({}, "firma", "Beispielbau GmbH");
    expect(eigentumNormalisieren(z.eigentum).firma).toBe("Beispielbau GmbH");
    const u = eigentumSetzen(eigentumSetzen({}, "massnahme", EIGENTUM_WERT.UNBEKANNT),
      "firma", "Beispielbau GmbH");
    expect(eigentumNormalisieren(u.eigentum).firma).toBe("Beispielbau GmbH");
  });

  it("EFFACER la firme reste toujours possible — c'est la sortie du contresens", () => {
    let z = eigentumSetzen(fremd(), "firma", "Beispielbau GmbH");
    z = eigentumSetzen(z, "massnahme", EIGENTUM_WERT.JOSAN);
    const leer = eigentumSetzen(z, "firma", "");
    expect(eigentumNormalisieren(leer.eigentum).firma).toBeUndefined();
  });

  it("les autres champs du groupe gardent leur contrat", () => {
    expect(() => eigentumSetzen({}, "unbekanntes_feld", "x")).toThrow(/Unbekanntes Eigentums-Feld/);
    for (const f of EIGENTUM_FELDER) {
      expect(eigentumNormalisieren(eigentumSetzen({}, f, EIGENTUM_WERT.FREMD).eigentum)[f])
        .toBe(EIGENTUM_WERT.FREMD);
    }
  });
});
