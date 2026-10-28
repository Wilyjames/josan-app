// ============================================================
//  LAUF 4 · K4 · LA PASSE DE DROITS (demande coordination, 13.10).
//  Garde scripts/v10/lauf4/droits-pass.mjs réutilisable pour la campagne :
//  chaque verdict décidable (OUI/NON) doit prédire exactement le refus ou
//  le succès que le passage/l'essai interdit du générateur a déjà posé.
// ============================================================
import { describe, it, expect } from "vitest";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { passeDeDroits, passeDeDroitsFenster } from "../../../scripts/v10/lauf4/droits-pass.mjs";

const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const MIENS = gesten.filter((g) => g.quelle === "kontrolle" && ["passage", "falscher-akteur"].includes(g.id.split("|")[2]));

describe("LAUF 4 · la passe de droits", () => {
  it("un verdict décidable (OUI/NON) prédit exactement le passage ou l'essai interdit déjà posé", () => {
    expect(MIENS.length).toBeGreaterThan(500);
    let decides = 0;
    for (const g of MIENS) {
      const v = passeDeDroits(g);
      if (v.verdict === "INDECIDABLE") continue;
      decides++;
      const attendu = v.verdict === "OUI" ? "ok" : (g.erwartet.still ? "still" : "refus");   // r35 (28.10.2026, Inhaber) : NON sur une porte silencieuse = « still », rien écrit
      expect(g.erwartet.ergebnis, `${g.id} : ${v.motif}`).toBe(attendu);
      expect(v.preuve.length, g.id).toBeGreaterThan(0);
    }
    expect(decides).toBeGreaterThan(500);
  });

  it("le Mitarbeiter n'est jamais tranché par la matrice de bureau ou par DISPO_ALLOW", () => {
    const siens = gesten.filter((g) => g.akteur && g.akteur.profil === "mitarbeiter");
    for (const g of siens) {
      const v = passeDeDroits(g);
      if (v.verdict !== "INDECIDABLE") {
        // seul un recht.art hors matrix/ansicht (eigen, système…) peut encore trancher
        expect(v.preuve, g.id).not.toEqual(expect.arrayContaining([expect.stringContaining("roles.js")]));
      }
    }
  });

  it("une porte ou un acteur absent de FAKTEN rend INDÉCIDABLE, jamais une devinette", () => {
    expect(passeDeDroits({ tor: "repository.inconnue", akteur: { profil: "master" } }).verdict).toBe("INDECIDABLE");
    expect(passeDeDroits({ tor: null, akteur: { profil: "master" } }).verdict).toBe("INDECIDABLE");
    expect(passeDeDroits({ tor: "rechte.schreibrechtSetzen", akteur: {} }).verdict).toBe("INDECIDABLE");
  });

  it("passeDeDroitsFenster rend un tableau parallèle, un verdict par geste", () => {
    const r = passeDeDroitsFenster(MIENS.slice(0, 10));
    expect(r.length).toBe(10);
    for (const x of r) expect(["OUI", "NON", "INDECIDABLE"]).toContain(x.verdict);
  });
});
