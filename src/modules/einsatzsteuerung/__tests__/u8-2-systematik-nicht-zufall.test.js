// ============================================================
//  E8 · U8.2 — UNE ERREUR SYSTÉMATIQUE N'EST PAS UN ÉCART.
//
//  Contrat, verbatim :
//
//      « Calculer les erreurs SYSTÉMATIQUES par Baustelle et fonction, par
//        exemple : `Frankfurt : temps sous-estimé de 12 % depuis 4 mois`. »
//
//  LA DIFFÉRENCE EST TOUT LE SUJET. Une Schicht qui déborde de deux heures,
//  c'est la vie. Le MÊME chantier qui déborde de 12 % pendant quatre mois,
//  c'est une prévision fausse — et une chose qu'on peut corriger. Confondre
//  les deux produit soit du bruit permanent, soit des corrections appliquées
//  à des accidents.
//
//  TROIS GARDES, CHACUNE FERMANT UNE FAÇON DE SE TROMPER :
//   ① assez de mesures — deux Schichten ne font pas une tendance ;
//   ② un sens commun — des écarts qui s'annulent sont de l'imprécision, pas
//     un biais ;
//   ③ la médiane, pas la moyenne — une Schicht catastrophique inventerait un
//     biais à elle seule.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  un vrai biais est trouvé, et la phrase du contrat s'écrit.
//   F2  trop peu de mesures → on ne conclut PAS, et on dit pourquoi.
//   F3  des écarts qui s'annulent ne sont PAS un système.
//   F4  une seule Schicht catastrophique n'invente pas un biais (médiane).
//   F5  un biais réel mais minuscule ne mérite pas d'être crié.
//   F6  les axes NON comparables sont écartés — et comptés.
//   F7  un groupe dont on ne peut rien dire ne DISPARAÎT pas.
//   F8  le regroupement est choisi par l'appelant (Baustelle, fonction, les
//       deux) — ce n'est pas à cette fonction de décider ce qui fait sens.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ACHSE, SYSTEMATIK_MIN_PROBEN, systematischeFehler, systematikText, LAGE,
} from "../logic.js";

/** Fabrique une ligne U8.1 avec un écart donné en pourcentage. */
const zeile = (baustelle, prozent, { funktion = "100 SI", vergleichbar = true } = {}) => ({
  ref: { baustelle, funktion },
  achsen: {
    [ACHSE.STUNDEN]: {
      plan: 8, ist: 8 * (1 + prozent / 100), differenz: 8 * prozent / 100,
      prozent, lage: vergleichbar ? LAGE.GEMESSEN : LAGE.UNBEKANNT,
      vergleichbar, grund: vergleichbar ? "" : "keine_messung",
    },
  },
});

describe("U8.2 — un biais, pas un accident", () => {
  it("F1 · un vrai biais est trouvé, et la phrase s'écrit", () => {
    const z = [10, 14, 11, 13, 12, 15].map((p) => zeile("Frankfurt", p));
    const [f] = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(f.systematisch).toBe(true);
    expect(f.n).toBe(6);
    expect(f.medianProzent).toBeCloseTo(12.5, 1);
    expect(f.richtung).toBe("unterschaetzt");
    const txt = systematikText({ ...f, achse: ACHSE.STUNDEN });
    expect(txt).toContain("Frankfurt");
    expect(txt).toMatch(/unterschätzt/);
    expect(txt).toMatch(/6/);
  });

  it("F2 · trop peu de mesures → on ne conclut PAS", () => {
    // Deux Schichten ne font pas une tendance — et on le DIT, plutot que de
    // laisser un chiffre s'afficher comme s'il valait quelque chose.
    const z = [40, 45].map((p) => zeile("Mainz", p));
    const [f] = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(f.systematisch).toBe(false);
    expect(f.grund).toBe("zu_wenige_proben");
    expect(f.medianProzent, "aucun chiffre a afficher").toBe(null);
    expect(systematikText(f), "et aucune phrase").toBe("");
    expect(SYSTEMATIK_MIN_PROBEN).toBe(5);
  });

  it("F3 · des écarts qui s'annulent ne sont PAS un système", () => {
    // +30, -28, +25, -27, +26, -29 : la moyenne frole zero, mais surtout il
    // n'y a AUCUN sens commun. C'est de l'imprecision, pas un biais.
    const z = [30, -28, 25, -27, 26, -29].map((p) => zeile("Kassel", p));
    const [f] = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(f.systematisch).toBe(false);
    expect(f.grund).toBe("kein_gemeinsamer_sinn");
    expect(f.einigkeit).toBeLessThan(0.7);
    expect(f.richtung, "aucune direction a annoncer").toBe("");
  });

  it("F4 · une seule Schicht catastrophique n'invente pas un biais", () => {
    // +400 % tirerait une MOYENNE a lui seul. La mediane resiste — c'est
    // exactement pour ca qu'elle est la (meme raison qu'en U2.3).
    const z = [1, 2, 0, 1, 2, 400].map((p) => zeile("Hanau", p));
    const [f] = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(f.medianProzent, "la mediane reste basse").toBeLessThan(5);
    expect(f.systematisch, "…donc pas de biais annonce").toBe(false);
    expect(f.grund).toBe("unter_schwelle");
  });

  it("F5 · un biais réel mais minuscule ne mérite pas d'être crié", () => {
    // Un systeme de 1 % est VRAI et sans interet : le signaler userait
    // l'attention pour rien.
    const z = [1, 1.5, 0.8, 1.2, 1.1, 0.9].map((p) => zeile("Offenbach", p));
    const [f] = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(f.richtung, "la direction est bien vue").toBe("unterschaetzt");
    expect(f.systematisch, "…mais elle ne se crie pas").toBe(false);
    expect(f.grund).toBe("unter_schwelle");
  });

  it("F6 · les axes NON comparables sont écartés — et comptés", () => {
    // Sans cette regle, l'unite apprendrait sur du vide, et U8.3
    // corrigerait les previsions futures d'apres.
    const z = [
      ...[10, 12, 11].map((p) => zeile("Rodgau", p)),
      ...[999, 999, 999].map((p) => zeile("Rodgau", p, { vergleichbar: false })),
    ];
    const [f] = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(f.n, "seules les trois mesurables comptent").toBe(3);
    expect(f.verworfen).toBe(3);
    expect(f.systematisch, "…et trois ne suffisent pas").toBe(false);
    expect(f.grund).toBe("zu_wenige_proben");
  });

  it("F7 · un groupe dont on ne peut rien dire ne DISPARAÎT pas", () => {
    // Un groupe qui s'efface faute de mesures se lit comme un groupe sans
    // probleme. C'est le contraire de ce qu'on veut dire.
    const z = [
      ...[10, 14, 11, 13, 12, 15].map((p) => zeile("Frankfurt", p)),
      ...[40, 45].map((p) => zeile("Mainz", p)),
    ];
    const r = systematischeFehler(z, { achse: ACHSE.STUNDEN });
    expect(r.map((x) => x.gruppe).sort()).toEqual(["Frankfurt", "Mainz"]);
    expect(r.find((x) => x.gruppe === "Mainz").grund).toBe("zu_wenige_proben");
  });

  it("F8 · le regroupement est choisi par l'appelant", () => {
    // Ce n'est pas a cette fonction de decider ce qui fait sens dans
    // l'entreprise : par chantier, par fonction, ou par les deux.
    const z = [
      ...[10, 14, 11, 13, 12, 15].map((p) => zeile("Frankfurt", p, { funktion: "100 SI" })),
      ...[10, 14, 11, 13, 12, 15].map((p) => zeile("Mainz", p, { funktion: "100 SI" })),
    ];
    const parFonction = systematischeFehler(z, {
      achse: ACHSE.STUNDEN, schluesselVon: (ref) => ref.funktion,
    });
    expect(parFonction).toHaveLength(1);
    expect(parFonction[0].gruppe).toBe("100 SI");
    expect(parFonction[0].n).toBe(12);
    expect(parFonction[0].systematisch).toBe(true);

    // par les deux
    const parLesDeux = systematischeFehler(z, {
      achse: ACHSE.STUNDEN, schluesselVon: (ref) => `${ref.baustelle} · ${ref.funktion}`,
    });
    expect(parLesDeux).toHaveLength(2);
  });
});
