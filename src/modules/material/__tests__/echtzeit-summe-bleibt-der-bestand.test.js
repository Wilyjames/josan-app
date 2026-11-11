// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — SECOND INVARIANT QUE
//  PERSONNE N'ÉCRIVAIT : LA SOMME DES LIGNES DE L'ÉCHTZEIT-ÜBERSICHT EST
//  LE BESTAND DE L'ARTICLE. Aucune pièce n'apparaît deux fois, aucune ne
//  disparaît de la vue.
//
//  POURQUOI CET INVARIANT MÉRITE UN BANC. Les deux fautes mesurées en
//  production sur cet écran sont exactement des violations de cette égalité :
//   · n°311 (20.08) — `P-TEST40-Kegel`, 6 im Lager et 4 draußen (gesamt 10) :
//     l'écran rendait SIX lignes totalisant **14**. Les quatre de trop étaient
//     trois remises `depot` sans réponse que le journal montrait déjà
//     rentrées, comptées une seconde fois « unterwegs ».
//   · n°263 (19.08) — 10 cônes dont 5 dehors et 1 rendu cassé : la ligne
//     disait `4 · DEFEKT` pendant que « Bestand & Radar » disait
//     `DEFEKT 1 · VERFÜGBAR 4` ; la cassée n'apparaissait nulle part.
//  Les deux sont corrigées depuis. Ce banc écrit la RÈGLE qu'elles ont
//  coûtée, pour qu'un troisième écart se voie au banc et non chez le chef de
//  dépôt. Au 11.11 il est VERT : ce n'est pas un correctif, c'est une garde.
//
//  Les mouvements portent la forme que la porte écrit vraiment — un
//  `verlust`/`schaden` de `verlustBuchen` porte son `zustand` (`verloren` /
//  `defekt`, `repository.js`), sans quoi le banc ne jouerait pas le vrai
//  chemin. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { echtzeitUebersicht, artikelStand } from "../logic.js";

const ARTIKEL = { id: "a1", name: "Leitkegel", bestand: 10, einheit: "Stück" };
const reihe = (liste) => liste.map((x, i) => ({ id: `b${i + 1}`, artikelId: "a1",
  ts: `2026-11-${String(10 + i).padStart(2, "0")}T08:00:00.000Z`, ...x }));
const lignes = (bew) => echtzeitUebersicht({ inventar: [ARTIKEL], bewegungen: bew });
const somme = (bew) => Math.round(lignes(bew).reduce((s, r) => s + (Number(r.menge) || 0), 0) * 100) / 100;

const HISTOIRES = {
  "rien n'a bougé": [],
  "6 im Lager, 4 dehors sur deux chantiers": [
    { typ: "ausgabe", menge: 1, baustelle: "BS1", empfaenger: "Porteur A" },
    { typ: "ausgabe", menge: 3, baustelle: "BS2", empfaenger: "Porteur B" },
  ],
  "n°263 : 5 dehors, 1 rendu cassé": [
    { typ: "ausgabe", menge: 5, baustelle: "BS1", empfaenger: "Porteur A" },
    { typ: "rueckgabe", menge: 1, baustelle: "BS1", wer: "Porteur A", zustand: "defekt" },
  ],
  "n°311 : des remises en dépôt déjà rentrées": [
    { typ: "ausgabe", menge: 1, baustelle: "BS1", uebergabeArt: "depot" },
    { typ: "rueckgabe", menge: 1, baustelle: "BS1" },
    { typ: "ausgabe", menge: 3, baustelle: "BS2", uebergabeArt: "depot" },
    { typ: "rueckgabe", menge: 3, baustelle: "BS2" },
    { typ: "ausgabe", menge: 4, baustelle: "BS3", empfaenger: "Porteur C" },
  ],
  "un Verlust et un Schaden, avec leur zustand": [
    { typ: "ausgabe", menge: 6, baustelle: "BS1", empfaenger: "Porteur A" },
    { typ: "verlust", menge: 2, baustelle: "BS1", zustand: "verloren" },
    { typ: "schaden", menge: 1, baustelle: "BS1", zustand: "defekt" },
  ],
  "tout est dehors": [{ typ: "ausgabe", menge: 10, baustelle: "BS1", empfaenger: "Porteur A" }],
};

describe("la somme des lignes de l'Echtzeit-Übersicht est le Bestand", () => {
  for (const [nom, liste] of Object.entries(HISTOIRES)) {
    it(nom, () => {
      const bew = reihe(liste);
      expect(somme(bew), `${nom} : somme ${somme(bew)} ≠ bestand ${artikelStand(ARTIKEL, bew).bestand}`)
        .toBe(artikelStand(ARTIKEL, bew).bestand);
    });
  }

  it("n°311 : les remises rentrées ne se comptent PAS une seconde fois (6 + 4, jamais 14)", () => {
    const bew = reihe(HISTOIRES["n°311 : des remises en dépôt déjà rentrées"]);
    expect(somme(bew)).toBe(10);
    expect(lignes(bew).length).toBeLessThanOrEqual(3);   // pas six lignes pour deux faits
  });

  it("n°263 : la pièce cassée est là, et elle est SEULE à porter le mot", () => {
    const bew = reihe(HISTOIRES["n°263 : 5 dehors, 1 rendu cassé"]);
    const defekt = lignes(bew).filter((r) => String(r.status || r.lage || "").toLowerCase().includes("defekt"));
    expect(defekt).toHaveLength(1);
    expect(defekt[0].menge).toBe(1);
    expect(somme(bew)).toBe(10);
  });

  it("un Schaden entre bien au defekt (il n'est ni dehors, ni au Lager, ni nulle part)", () => {
    const bew = reihe(HISTOIRES["un Verlust et un Schaden, avec leur zustand"]);
    const defekt = lignes(bew).filter((r) => String(r.status || r.lage || "").toLowerCase().includes("defekt"));
    expect(defekt).toHaveLength(1);
    expect(defekt[0].menge).toBe(1);
    expect(somme(bew)).toBe(10);
  });
});
