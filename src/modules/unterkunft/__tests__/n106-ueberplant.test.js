// ============================================================
//  12.08 · DÉFAUT n°106 — UNE MAISON SUR-RÉSERVÉE ÉTAIT CLASSÉE
//  « KRITISCH LEER ».
//
//  S-047 : « deux chantiers se disputent la même place — le conflit est
//  **visible**, pas silencieux ».
//
//  Joué à l'écran : FINALTEST-UK-02, **4 places**, deux Zuordnungen de 3
//  (BAU-003 et BAU-004) → **6 réservées**. L'écran a répondu :
//
//      KRITISCH LEER · FINALTEST-UK-02: 4 Plätze · 6 geplant, noch niemand …
//
//  et l'a rangée dans le panneau **OPTIMIERUNG**, celui qui propose
//  « zusammenlegen, kündigen oder so lassen ». **L'app suggérait de résilier
//  une maison dont on manque de places.**
//
//  Le n°97 avait obtenu que les NOMBRES soient nommés — « 4 Plätze · 6 geplant »
//  est exact. Le VERDICT, lui, n'avait pas suivi : `stufe` se calcule sur
//  `tatsaechlich` (personne n'a encore emménagé → 0) et ignorait `ueberplant`,
//  que `kapazitaetsBilanz` calcule pourtant depuis toujours — et sur lequel la
//  NOTIFICATION, elle, partait bien (`pruefeKapazitaet`).
//
//  Une alerte partait donc aux profils Disposition pendant que l'écran affichait
//  le contraire.
//
//  `ueberbelegt` = trop de gens SUR PLACE. `ueberplant` = trop de gens ATTENDUS.
//  Deux faits distincts, tous deux rouges : le second se règle avant l'arrivée.
// ============================================================
import { describe, it, expect } from "vitest";
import { auslastungsScore, kapazitaetsBilanz, AUSLASTUNG_WORT } from "../logic.js";

const HEUTE = new Date(2026, 7, 12);
const haus = (plaetze) => ({ id: "u2", name: "UK-02", plaetze, kostenMonat: 900, belegungen: [] });
const z = (baustelle, geplant, tatsaechlich = 0) => ({ id: "z-" + baustelle,
  unterkunftId: "u2", baustelle, von: "2026-08-01", bis: "", geplant, tatsaechlich });

const score = (plaetze, zs) => auslastungsScore(haus(plaetze), zs, HEUTE, null);

describe("n°106 · un conflit de places se voit, et se nomme", () => {
  it("① le cas mesuré : 3 + 3 réservées sur 4 places", () => {
    const s = score(4, [z("BAU-003", 3), z("BAU-004", 3)]);
    expect(s.stufe, "il annonçait « kritisch_leer »").toBe("ueberplant");
    expect(s.text).toContain("6 geplant auf 4 Plätzen");
    expect(s.text).toContain("2 zu viel");
    expect(s.text, "et il dit que DEUX chantiers se la disputent").toContain("2 Baustellen");
  });

  it("② le mot existe et n'est pas celui du trop-plein réel", () => {
    expect(AUSLASTUNG_WORT.ueberplant).toBe("Überplant");
    expect(AUSLASTUNG_WORT.ueberplant).not.toBe(AUSLASTUNG_WORT.ueberbelegt);
  });

  it("③ pile à la capacité, aucun conflit", () => {
    expect(score(4, [z("BAU-003", 2), z("BAU-004", 2)]).stufe).not.toBe("ueberplant");
  });

  it("④ des gens DÉJÀ sur place en surnombre restent « überbelegt »", () => {
    const s = score(4, [z("BAU-003", 6, 6)]);
    expect(s.stufe, "le problème est présent, pas à venir").toBe("ueberbelegt");
  });

  it("⑤ une seule Baustelle qui sur-réserve : conflit aussi, sans le décompte", () => {
    const s = score(4, [z("BAU-003", 6)]);
    expect(s.stufe).toBe("ueberplant");
    expect(s.text).toContain("2 zu viel");
    expect(s.text, "un seul chantier — la mention serait trompeuse").not.toContain("Baustellen");
  });

  it("⑥ une maison vraiment vide garde son niveau — la règle n'est pas élargie", () => {
    expect(score(4, []).stufe).toBe("kritisch_leer");
    expect(score(4, [z("BAU-003", 0)]).stufe).toBe("kritisch_leer");
  });

  it("⑦ le bilan portait déjà le fait — c'est le verdict qui l'ignorait", () => {
    const b = kapazitaetsBilanz(haus(4), [z("BAU-003", 3), z("BAU-004", 3)], HEUTE);
    expect(b.ueberplant, "calculé depuis toujours").toBe(true);
    expect(b.geplant).toBe(6);
    expect(b.frei, "plus une place libre").toBe(0);
  });

  it("⑧ sans capacité déclarée, on ne crie pas au conflit", () => {
    expect(score(0, [z("BAU-003", 3)]).stufe).toBe("unbekannt");
  });
});

// ============================================================
//  LA SUITE — TROIS NOMBRES QUI DÉPASSAIENT LA CAPACITÉ.
//
//  Mesuré juste après le conflit, sur le KPI « Kapazität gesamt » :
//
//      0/16 · 9 geplant · 9 frei
//
//  Or **0 + 9 + 9 = 18 pour 16 places**. Aucun des trois n'est faux : `frei`
//  est plafonné à 0 par maison — sinon une maison sur-réservée « rendrait »
//  des places aux autres. Mais l'invariant obtenu au S-044 (« 0 + 3 + 9 = 12 »,
//  quatre écrans concordants) ne PEUT pas tenir dès qu'une maison déborde.
//
//  Le lecteur qui refait l'addition trouve 2 de trop et ne sait pas d'où ils
//  viennent. Ce banc garde l'identité qui, elle, tient toujours.
// ============================================================
describe("n°106 bis · le KPI global rend compte de l'excédent", () => {
  /** L'agrégat du KPI, extrait de la même boucle que le composant. */
  const global = (maisons) => {
    let kapazitaet = 0, geplant = 0, tatsaechlich = 0, frei = 0, ueber = 0;
    for (const { plaetze, zs } of maisons) {
      const b = kapazitaetsBilanz({ id: "u2", name: "x", plaetze, belegungen: [] }, zs, HEUTE);
      kapazitaet += b.kapazitaet; geplant += b.geplant;
      tatsaechlich += b.tatsaechlich; frei += b.frei;
      ueber += Math.max(0, b.geplant - b.kapazitaet);
    }
    return { kapazitaet, geplant, tatsaechlich, frei, ueber };
  };

  it("⑨ le cas mesuré : 16 places, 9 réservées, 9 libres — et 2 de trop", () => {
    const g = global([
      { plaetze: 12, zs: [{ ...z("BAU-001", 3), unterkunftId: "u2" }] },
      { plaetze: 4, zs: [z("BAU-003", 3), z("BAU-004", 3)] },
    ]);
    expect(g.kapazitaet).toBe(16);
    expect(g.geplant).toBe(9);
    expect(g.frei).toBe(9);
    expect(g.ueber, "les deux places qui n'existent pas").toBe(2);
  });

  it("⑩ l'identité qui tient TOUJOURS : geplant + frei − über = kapazität", () => {
    const cas = [
      [{ plaetze: 12, zs: [{ ...z("BAU-001", 3), unterkunftId: "u2" }] }, { plaetze: 4, zs: [z("BAU-003", 3), z("BAU-004", 3)] }],
      [{ plaetze: 10, zs: [z("A", 10)] }],
      [{ plaetze: 10, zs: [] }],
      [{ plaetze: 5, zs: [z("A", 9)] }],
    ];
    for (const m of cas) {
      const g = global(m);
      expect(g.geplant + g.frei - g.ueber, JSON.stringify(m)).toBe(g.kapazitaet);
    }
  });

  it("⑪ sans conflit, l'excédent vaut zéro et rien ne s'affiche", () => {
    const g = global([{ plaetze: 12, zs: [z("A", 3)] }]);
    expect(g.ueber).toBe(0);
    expect(g.geplant + g.frei, "l'invariant du S-044, intact").toBe(g.kapazitaet);
  });
});
