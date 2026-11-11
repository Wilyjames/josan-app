// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — LE TROISIÈME INVARIANT
//  QUE PERSONNE N'ÉCRIVAIT : AUCUN STATUT NE DEVIENT « LIBRE » EN SILENCE.
//
//  `bestandslage.js` traduit un TEXTE de statut en l'un des neuf états du
//  concept (§6.3). La traduction se fait par une table, et la table a un
//  défaut de repli :
//
//      export function lageVon(status) {
//        return LAGE_VON_STATUS.get(norm(status)) || "verfuegbar";
//      }
//
//  Le commentaire au-dessus l'assume : « un état inconnu ne doit pas faire
//  disparaître du stock ». C'est le bon choix pour une chaîne vraiment
//  inconnue — mais c'est aussi, mot pour mot, la FORME DU DOMMAGE de
//  S168-5 : ce qui n'est pas rentré compté comme libre, donc promis une
//  seconde fois. Un statut OUBLIÉ dans la table ne casse rien, ne lève
//  rien, n'allume aucun banc : il grossit « Verfügbar ».
//
//  CE QUI A ÉTÉ MESURÉ LE 11.11 (résultat NÉGATIF, aucune faute) :
//   ① les 29 statuts de `MAT_STATUS` (src/lib/woche.js:238 — le vocabulaire
//      que l'écran propose en override manuel, et qui ressort tel quel de
//      `materialVerlauf` : `m.status || ableitung.status`, logic.js:347)
//      sont TOUS dans la table ;
//   ② les statuts que `materialPlanStatus` DÉRIVE lui-même (« nicht im
//      Bestand », « Rückgabe in Prüfung », « auf Baustelle », « bei
//      Mitarbeiter », « defekt », « im Lager », « Ausgabe geplant »…) sont
//      tous dans la table, et chacun tombe dans l'état que la situation dit
//      vraiment ;
//   ③ `bestandsLage` ne perd aucune quantité : la somme des neuf états
//      égale la somme des `menge` reçues.
//  Et le repli lui-même est HORS D'ATTEINTE aujourd'hui par l'écran : le
//  legacy ne passe à `MaterialLage` que les positions dont le statut est
//  dans `DRAUSSEN_STATUS` ou « defekt » (trois textes, tous dans la table).
//
//  Ce banc ne corrige donc rien. Il POSE l'invariant, pour que la main qui
//  ajoutera le trentième statut — ou qui élargira le filtre du legacy —
//  l'apprenne ici et non sur un chantier où le matériel a été promis deux
//  fois. Données et noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { MAT_STATUS } from "../../../lib/woche.js";
import { MAT_LAGE, lageVon, bestandsLage } from "../bestandslage.js";
import { materialPlanStatus } from "../logic.js";

/** Les SEULS statuts qui veulent dire « libre ». Tout autre statut qui
 *  ressort « verfuegbar » est un oubli dans la table, pas une décision. */
const DARF_FREI_SEIN = new Set(["", "im Lager", "zurück im Lager", "storniert"]);

const ARTIKEL = { id: "a1", name: "Leitkegel", bestand: 100, einheit: "Stück" };
const BS = "Bahnhof Nord";
const reihe = (liste) => liste.map((x, i) => ({ id: `b${i + 1}`, artikelId: "a1", baustelle: BS,
  ts: `2026-11-${String(10 + i).padStart(2, "0")}T08:00:00.000Z`, ...x }));
const stand = (bew, rueck = []) =>
  materialPlanStatus({ name: "Leitkegel", artikelId: "a1" }, BS, [ARTIKEL], reihe(bew), rueck).status;

describe("aucun statut connu ne devient « libre » en silence", () => {
  it("les neuf états sont bien neuf, et le repli est « verfuegbar »", () => {
    expect(MAT_LAGE).toHaveLength(9);
    expect(lageVon("zzz-un-statut-que-personne-n-a-jamais-ecrit")).toBe("verfuegbar");
  });

  // ① le vocabulaire de l'écran, statut par statut.
  for (const s of MAT_STATUS) {
    it(`« ${s || "(vide)"} » a sa place dans la table`, () => {
      const lage = lageVon(s);
      expect(MAT_LAGE).toContain(lage);
      if (!DARF_FREI_SEIN.has(s)) {
        expect(lage, `« ${s} » tombe dans le repli : il manque à LAGE_VON_STATUS`)
          .not.toBe("verfuegbar");
      }
    });
  }

  it("le vocabulaire entier est couvert — pas un statut dans le repli", () => {
    const oublies = MAT_STATUS.filter((s) => !DARF_FREI_SEIN.has(s) && lageVon(s) === "verfuegbar");
    expect(oublies).toEqual([]);
  });

  // ② les statuts que le module DÉRIVE lui-même.
  const DERIVES = {
    "un article qui n'est pas au stock": {
      appel: () => materialPlanStatus({ name: "Nicht-Da" }, BS, [ARTIKEL], [], []).status,
      lage: "verloren",
    },
    "une Rückgabe en Prüfung": {
      appel: () => stand([{ typ: "ausgabe", menge: 10 }],
        [{ id: "r1", artikelId: "a1", baustelle: BS, menge: 4, status: "pruefung" }]),
      lage: "zurueck",
    },
    "une remise en dépôt que personne n'a encore confirmée": {
      appel: () => stand([{ typ: "ausgabe", menge: 10, uebergabeArt: "depot" }]),
      lage: "vorbereitet",
    },
    "du matériel dehors, sans porteur nommé": {
      appel: () => stand([{ typ: "ausgabe", menge: 10 }]),
      lage: "geliefert",
    },
    "du matériel dehors chez un homme": {
      appel: () => stand([{ typ: "ausgabe", menge: 10, empfaenger: "Porteur A" }]),
      lage: "geliefert",
    },
    "tout rentré, et cassé": {
      appel: () => stand([{ typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
        { typ: "rueckgabe", menge: 10, wer: "Porteur A", zustand: "defekt" }]),
      lage: "defekt",
    },
    "tout rentré, et bon": {
      appel: () => stand([{ typ: "ausgabe", menge: 10, empfaenger: "Porteur A" },
        { typ: "rueckgabe", menge: 10, wer: "Porteur A", zustand: "einsatzbereit" }]),
      lage: "verfuegbar",
    },
    "une position du plan dont rien n'est encore sorti": {
      appel: () => stand([]),
      lage: "reserviert",
    },
  };
  for (const [nom, { appel, lage }] of Object.entries(DERIVES)) {
    it(`${nom} → ${lage}`, () => {
      const s = appel();
      expect(lageVon(s), `« ${s} » → ${lageVon(s)}, attendu ${lage}`).toBe(lage);
    });
  }

  // ③ rien ne se perd entre l'entrée et les neuf états.
  it("la somme des neuf états égale la somme des quantités reçues", () => {
    const positionen = [
      { menge: 40, status: "im Lager" },
      { menge: 10, status: "auf Baustelle" },
      { menge: 3, status: "bei Mitarbeiter" },
      { menge: 2, status: "defekt" },
      { menge: 1, status: "verloren" },
      { menge: 5, status: "in Rückgabe" },
      { menge: 4, status: "unterwegs" },
      { menge: 6, status: "Ausgabe geplant" },
      { menge: 2, status: "Ausgabe in Prüfung" },
      { menge: 7, status: "zzz-inconnu" },
    ];
    const total = positionen.reduce((s, p) => s + p.menge, 0);
    const lage = bestandsLage(positionen);
    expect(MAT_LAGE.reduce((s, l) => s + lage[l], 0)).toBe(total);
    expect(lage.gesamt).toBe(total);
  });

  it("une quantité illisible ne fait disparaître personne d'autre", () => {
    const lage = bestandsLage([{ menge: "abc", status: "im Lager" }, { menge: 5, status: "im Lager" },
      null, { status: "auf Baustelle" }]);
    expect(lage.gesamt).toBe(5);
    expect(lage.verfuegbar).toBe(5);
  });

  it("« frei » ne compte jamais ce qui n'est pas rentré (S168-5)", () => {
    const lage = bestandsLage([{ menge: 10, status: "im Lager" },
      { menge: 4, status: "in Rückgabe" }, { menge: 3, status: "auf Baustelle" }]);
    expect(lage.frei).toBe(10);
  });
});
