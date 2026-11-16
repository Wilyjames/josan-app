// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — L'INVARIANT QUE PERSONNE
//  N'ÉCRIVAIT : LES PORTEURS NE PORTENT JAMAIS PLUS QUE CE QUI EST DEHORS.
//
//  Le module tient DEUX registres du même matériel, par deux routes :
//   · le registre du STOCK — `artikelStand(...).jeBaustelle[bs]`, « combien
//     est dehors sur ce chantier » (les sorties moins les retours, moins les
//     `verlust`/`schaden`, décision 38 pour le `verbrauch`) ;
//   · le registre des HOMMES — `traegerAnteile(...)`, « qui en porte combien »
//     (le rejeu chronologique de `verteilungRejeu`, du dernier servi au
//     premier, avec les contre-écritures de storno/fehlschlag écartées).
//  Les deux peuvent légitimement DIFFÉRER vers le bas : une remise en
//  `depot` ne nomme personne, donc du matériel est dehors sans porteur.
//  Mais l'inverse serait une faute : si les porteurs portaient PLUS que ce
//  qui est dehors, un retour déchargerait une quantité qui n'existe pas —
//  c'est exactement la forme du défaut que `verlustBuchen` a connu
//  (« le stock avait raison, les hommes avaient tort »).
//
//  Ce banc écrit l'invariant `Σ porteurs ≤ dehors` sur sept historiques,
//  dont ceux qui ont déjà produit des fautes dans ce module. Il ne corrige
//  rien : au 11.11 il est VERT partout. Il est là pour que la prochaine
//  main qui touche `verteilungRejeu`, `traegerAnteile` ou `artikelStand`
//  l'apprenne du banc et non de la production. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { artikelStand, traegerAnteile } from "../logic.js";

const ARTIKEL = { id: "a1", name: "Leitkegel", bestand: 100, einheit: "Stück" };
const BS = "Bahnhof Nord";
const reihe = (liste) => liste.map((x, i) => ({ id: `b${i + 1}`, artikelId: "a1", baustelle: BS,
  ts: `2026-11-${String(10 + i).padStart(2, "0")}T08:00:00.000Z`, ...x }));

/** Ce qui est dehors sur CE chantier, par le registre du stock. */
const dehors = (bew) => Math.round(((artikelStand(ARTIKEL, bew, { verbrauch: [] }).jeBaustelle || {})[BS] || 0) * 100) / 100;
/** Tout ce que les porteurs portent sur CE chantier : on demande plus que
 *  tout, et `anteile` rend alors l'intégralité du registre des hommes. */
const porte = (bew) => {
  const t = traegerAnteile(bew, { artikelId: "a1", baustelle: BS, menge: 1e6 });
  return Math.round(t.anteile.reduce((s, x) => s + x.menge, 0) * 100) / 100;
};

const HISTOIRES = {
  "deux porteurs et un retour partiel": [
    { typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
    { typ: "ausgabe", menge: 6, empfaenger: "Porteur B" },
    { typ: "rueckgabe", menge: 4, wer: "Porteur B" },
  ],
  "une Ausgabe stornierte, par son lien explicite": [
    { typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
    { typ: "rueckgabe", menge: 10, wer: "Porteur A", stornoVon: "b1", quelle: "storno" },
    { typ: "ausgabe", menge: 7, empfaenger: "Porteur B" },
  ],
  "un Verlust NOMMÉ": [
    { typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
    { typ: "verlust", menge: 3, empfaenger: "Porteur A" },
  ],
  "un Verlust SANS nom (constaté à l'inventaire)": [
    { typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
    { typ: "ausgabe", menge: 5, empfaenger: "Porteur B" },
    { typ: "verlust", menge: 4 },
  ],
  "la jambe sortante d'un transfert": [
    { typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
    { typ: "rueckgabe", menge: 4, quelle: "transfer", transferId: "t1" },
  ],
  "une remise en dépôt, personne n'est nommé": [
    { typ: "ausgabe", menge: 10, uebergabeArt: "depot" },
    { typ: "ausgabe", menge: 5, empfaenger: "Porteur B" },
  ],
  "un retour de PLUS que ce qui est dehors": [
    { typ: "ausgabe", menge: 5, empfaenger: "Porteur A" },
    { typ: "rueckgabe", menge: 9, wer: "Porteur A" },
  ],
};

describe("les porteurs ne portent jamais plus que ce qui est dehors", () => {
  for (const [nom, liste] of Object.entries(HISTOIRES)) {
    it(nom, () => {
      const bew = reihe(liste);
      expect(porte(bew), `${nom} : porteurs ${porte(bew)} > dehors ${dehors(bew)}`).toBeLessThanOrEqual(dehors(bew));
    });
  }

  it("et les chiffres exacts, pour que l'invariant ne se vérifie pas à vide", () => {
    const partiel = reihe(HISTOIRES["deux porteurs et un retour partiel"]);
    expect([dehors(partiel), porte(partiel)]).toEqual([12, 12]);
    // Le dépôt est le seul écart LÉGITIME : 10 pièces dehors que personne ne porte.
    const depot = reihe(HISTOIRES["une remise en dépôt, personne n'est nommé"]);
    expect([dehors(depot), porte(depot)]).toEqual([15, 5]);
    // Rendre plus que ce qui est sorti ne met personne en négatif.
    const trop = reihe(HISTOIRES["un retour de PLUS que ce qui est dehors"]);
    expect([dehors(trop), porte(trop)]).toEqual([0, 0]);
  });

  it("un retour ne peut pas décharger une quantité qui n'existe pas", () => {
    const bew = reihe(HISTOIRES["deux porteurs et un retour partiel"]);
    const t = traegerAnteile(bew, { artikelId: "a1", baustelle: BS, menge: 1000 });
    // `rest` dit tout haut ce qui n'a pas trouvé de porteur — il ne s'invente pas de porteur.
    expect(t.rest).toBe(1000 - 12);
    expect(t.anteile.every((x) => x.menge > 0)).toBe(true);
  });
});
