// ============================================================
//  LOT M · 02.10.2026 — LE RETOUR ET L'INDICATEUR, À DEUX ÉTAGES.
//
//  UNIT — ce que le module tient seul : deux jugements et rien entre les deux,
//  un second avis qui REMPLACE le premier, un taux qui vaut `null` sans
//  échantillon, et la part des questions comprises qui ne se calcule que sur
//  les lignes qui le disent.
//
//  KETTE — avec un vrai stockage, et avec un stockage muet : rien ne s'écrase
//  sans avoir été lu, et l'indicateur relu dit la même chose.
//
//  LA RÈGLE QUE CE BANC DÉFEND AVANT TOUTES LES AUTRES : un taux de zéro pour
//  cent accuse l'assistant d'avoir été inutile ; `null` dit que personne n'a
//  répondu. Les deux ne se confondent jamais.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  RUECKMELDUNG_KEY, URTEIL, rueckmeldungNeu, rueckmeldungMerken, rueckmeldungenLesen,
  rueckmeldungKennzahl, urteilFuer, RUECKMELDUNG_REFUS,
} from "../rueckmeldung.js";

function speicherMit(valeur = "[]", { stumm = false } = {}) {
  let v = valeur;
  return {
    getItem: (k) => { if (stumm) throw new Error("kein Zugriff"); return k === RUECKMELDUNG_KEY ? v : null; },
    setItem: (k, x) => { if (k === RUECKMELDUNG_KEY) v = x; },
  };
}

const juger = (frage, urteil, extra = {}) =>
  rueckmeldungNeu({ frage, urteil, profil: "qm", ...extra });

// ------------------------------------------------------------ UNIT
describe("LOT M · UNIT — deux jugements, et un avis qui remplace le précédent", () => {
  it("un jugement inconnu et une question vide se refusent, chacun par son mot", () => {
    expect(juger("", URTEIL.HILFREICH).refus).toBe(RUECKMELDUNG_REFUS.ohne_frage);
    expect(juger("Welche Abweichungen sind offen?", "vielleicht").refus)
      .toBe(RUECKMELDUNG_REFUS.unbekanntes_urteil);
  });

  it("le second avis sur la MÊME réponse remplace le premier", () => {
    const s = speicherMit("[]");
    rueckmeldungMerken(s, juger("Welche Abweichungen sind offen?", URTEIL.HILFREICH));
    const liste = rueckmeldungMerken(s, juger("Welche Abweichungen sind offen?", URTEIL.NICHT));
    expect(liste, "deux lignes pour une seule opinion").toHaveLength(1);
    expect(urteilFuer(liste, "Welche Abweichungen sind offen?")).toBe(URTEIL.NICHT);
    expect(rueckmeldungKennzahl(liste).beurteilt).toBe(1);
  });

  it("la même question écrite autrement reste la même réponse", () => {
    const s = speicherMit("[]");
    rueckmeldungMerken(s, juger("Welche Abweichungen sind offen?", URTEIL.HILFREICH));
    const liste = rueckmeldungMerken(s, juger("WELCHE ABWEICHUNGEN SIND OFFEN?", URTEIL.NICHT));
    expect(liste).toHaveLength(1);
  });
});

describe("LOT M · UNIT — un taux sans échantillon n'est pas zéro", () => {
  it("sans une seule réponse jugée, les deux parts valent `null`", () => {
    const k = rueckmeldungKennzahl([]);
    expect(k.beurteilt).toBe(0);
    expect(k.anteilHilfreich, "zéro accuserait l'assistant").toBeNull();
    expect(k.anteilErkannt).toBeNull();
  });

  it("avec des jugements, le taux est un vrai taux", () => {
    const liste = [
      juger("a", URTEIL.HILFREICH), juger("b", URTEIL.HILFREICH),
      juger("c", URTEIL.HILFREICH), juger("d", URTEIL.NICHT),
    ];
    const k = rueckmeldungKennzahl(liste);
    expect(k.beurteilt).toBe(4);
    expect(k.anteilHilfreich).toBe(75);
  });

  it("la part des questions COMPRISES ne compte que les lignes qui le disent", () => {
    const liste = [
      juger("a", URTEIL.HILFREICH, { erkannt: true }),
      juger("b", URTEIL.NICHT, { erkannt: false }),
      juger("c", URTEIL.HILFREICH), // l'écran ne l'a pas dit : hors du compte
    ];
    const k = rueckmeldungKennzahl(liste);
    expect(k.gemessenErkannt, "la ligne muette est entrée dans le compte").toBe(2);
    expect(k.anteilErkannt).toBe(50);
    expect(k.gesamt, "elle reste pourtant dans la liste").toBe(3);
  });

  it("`erkannt` n'est jamais deviné : ce qui n'est ni vrai ni faux reste `null`", () => {
    expect(juger("a", URTEIL.HILFREICH).erkannt).toBeNull();
    expect(juger("a", URTEIL.HILFREICH, { erkannt: "ja" }).erkannt).toBeNull();
    expect(juger("a", URTEIL.HILFREICH, { erkannt: false }).erkannt).toBe(false);
  });

  it("L'INDICATEUR DIT CE QU'IL COMPTE : cet appareil, et il le porte lui-même", () => {
    expect(rueckmeldungKennzahl([]).quelle).toBe("geraet");
  });

  it("par profil, chacun son taux, et aucun taux fabriqué pour un profil muet", () => {
    const liste = [
      juger("a", URTEIL.HILFREICH, { profil: "qm" }),
      juger("b", URTEIL.NICHT, { profil: "qm" }),
      juger("c", URTEIL.HILFREICH, { profil: "lohn" }),
    ];
    const k = rueckmeldungKennzahl(liste);
    expect(k.jeProfil.qm.anteilHilfreich).toBe(50);
    expect(k.jeProfil.lohn.anteilHilfreich).toBe(100);
    expect(k.jeProfil.teamleiter, "un profil sans jugement n'a pas de ligne").toBeUndefined();
    expect(rueckmeldungKennzahl(liste, { profil: "lohn" }).beurteilt).toBe(1);
  });
});

// ------------------------------------------------------------ KETTE
describe("LOT M · KETTE — le stockage, et ses deux silences", () => {
  it("un jugement se relit tel quel, et l'indicateur relu dit la même chose", () => {
    const s = speicherMit("[]");
    rueckmeldungMerken(s, juger("Welche Maßnahme ist überfällig?", URTEIL.HILFREICH, { erkannt: true }));
    const relu = rueckmeldungenLesen(s);
    expect(relu).toHaveLength(1);
    expect(rueckmeldungKennzahl(relu).anteilHilfreich).toBe(100);
    expect(rueckmeldungKennzahl(relu).anteilErkannt).toBe(100);
  });

  it("STOCKAGE MUET : on ne lit rien, on n'écrase rien, et le taux n'existe pas", () => {
    const s = speicherMit("[]", { stumm: true });
    expect(rueckmeldungenLesen(s)).toBeNull();
    expect(rueckmeldungMerken(s, juger("a", URTEIL.HILFREICH))).toBeNull();
    expect(rueckmeldungKennzahl(null), "un indicateur sur une liste non lue").toBeNull();
    expect(urteilFuer(null, "a")).toBeNull();
  });

  it("CE QUI N'EST PAS UNE LISTE ne se lit pas comme une liste vide", () => {
    expect(rueckmeldungenLesen(speicherMit("{}"))).toBeNull();
    expect(rueckmeldungenLesen(speicherMit(""))).toEqual([]);
  });
});
