// ============================================================
//  13.10.2026 · LE MODÈLE DE CHAQUE COMMIT SE LIT AU JOURNAL (clauses 544,
//  547, 548).
//
//  Ce banc ne fige AUCUN chiffre : le journal grossit d'heure en heure
//  pendant la mobilisation, et un compte recopié ici serait faux au train
//  suivant. Il garde la MÉCANIQUE : d'où vient le seuil, ce qui compte pour
//  une infraction, et ce qui n'en est pas une.
//
//  Les deux pièges que ce banc tient fermés :
//  ① le seuil de la clause 548 se LIT dans le journal, il ne se recopie pas ;
//     sans lui, aucune infraction n'est jugée (un inconnu ne condamne pas) ;
//  ② un commit sans ligne « Co-Authored-By » est un INCONNU, jamais un zéro
//     ni une faute.
// ============================================================
import { describe, it, expect } from "vitest";
import { modellVon, messung, schwelle548, ERLAUBT, VERBOTEN } from "../../../scripts/v10/loi/modelle-im-journal.mjs";

const T = (s) => `Claude ${s} <noreply@anthropic.com>`;

describe("UNIT · lire un modèle dans une ligne de co-auteur", () => {
  it("les formes réelles du journal se lisent", () => {
    expect(modellVon(T("Opus 5"))).toBe("Claude Opus 5");
    expect(modellVon(T("Sonnet 5"))).toBe("Claude Sonnet 5");
    expect(modellVon(T("Opus 5.5"))).toBe("Claude Opus 5.5");
    expect(modellVon(T("Fable 5"))).toBe("Claude Fable 5");
  });

  it("une absence de ligne est un inconnu, pas un modèle", () => {
    for (const rien of ["", null, undefined, "Co-Authored-By: le propriétaire <w@e.de>"]) expect(modellVon(rien)).toBeNull();
  });

  it("ce que 548 permet et ce qu'elle interdit", () => {
    expect(ERLAUBT).toEqual(["Claude Sonnet 5", "Claude Opus 5"]);
    expect(VERBOTEN.test("Claude Opus 5.5")).toBe(true);
    expect(VERBOTEN.test("Claude Sonnet 5.5")).toBe(true);
    // Le piège du nombre collé : « 5 » ne doit jamais passer pour « 5.5 ».
    expect(VERBOTEN.test("Claude Opus 5")).toBe(false);
    expect(VERBOTEN.test("Claude Fable 5")).toBe(false);
  });
});

describe("KETTE · la mesure sur le vrai journal", () => {
  it("le seuil de 548 se lit dans le journal, avec son commit et son heure", () => {
    const s = schwelle548();
    expect(s, "le commit « Wortlaut 548 » doit se trouver au journal").toBeTruthy();
    expect(s.commit).toMatch(/^[0-9a-f]{9}$/);
    expect(new Date(s.iso).getTime()).toBeGreaterThan(0);
  });

  it("sans seuil, aucune infraction n'est prononcée", () => {
    const r = messung({ seit: "2026-10-11", schwelle: null });
    expect(r.schwelle).toBeNull();
    expect(r.verstoesse).toEqual([]);
    // Et pourtant la matière est bien là : le relevé n'est pas vide.
    expect(r.commits).toBeGreaterThan(0);
  });

  it("une infraction est postérieure au seuil, nommée, et jamais déduite d'un inconnu", () => {
    const r = messung({ seit: "2026-10-11" });
    expect(r.commits).toBeGreaterThan(0);
    expect(r.ohneTrailer).toBeGreaterThanOrEqual(0);
    expect(r.commits).toBeGreaterThan(r.ohneTrailer);
    for (const v of r.verstoesse) {
      expect(VERBOTEN.test(v.modell), v.commit).toBe(true);
      expect(v.iso > r.schwelle.iso, `${v.commit} doit être APRÈS le seuil`).toBe(true);
      expect(v.commit).toMatch(/^[0-9a-f]{7,}$/);
      expect(v.betreff.length, `${v.commit} doit porter son sujet`).toBeGreaterThan(0);
    }
    // Chaque modèle compté est nommé : jamais un total muet.
    expect(Object.keys(r.proModell).length).toBe(r.modelleGenutzt.length);
    expect(Object.values(r.proModell).reduce((a, b) => a + b, 0)).toBe(r.commits - r.ohneTrailer);
  });

  it("un modèle hors des deux nommés n'est pas rangé parmi les interdits", () => {
    const r = messung({ seit: "2026-10-11" });
    for (const m of r.fremde) {
      expect(ERLAUBT).not.toContain(m);
      expect(VERBOTEN.test(m), `${m} n'est pas un 5.5`).toBe(false);
    }
  });
});
