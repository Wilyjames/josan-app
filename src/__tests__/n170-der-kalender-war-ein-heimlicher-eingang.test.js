// ============================================================
//  16.08 · DÉFAUT n°170 — LE CALENDRIER ÉTAIT UNE ENTRÉE CACHÉE DES BANCS.
//
//  Mesuré pour de vrai, à 02 h 17 le 16.08 : la suite est passée de VERTE à
//  ROUGE sans qu'une ligne de code produit ait bougé. Huit tests, trois
//  fichiers, tous autour du Vorschuss :
//
//      Error: fällig erst im Lohn 2026-09 — ein früherer Abzug nimmt Geld,
//             das noch nicht fällig ist
//      AssertionError: expected '2026-10-15' to be '2026-09-15'
//
//  Le PRODUIT avait raison. La règle n°115 — « le 15 qui coupe » — dit qu'un
//  Vorschuss accordé jusqu'au 15 part au salaire de CE mois, et accordé après,
//  du mois SUIVANT. Le dépôt lit l'heure de la MACHINE ; les bancs, eux,
//  écrivaient « 2026-09-15 » en dur et prenaient le mois de paie « 2026-08 »
//  pour acquis. À minuit le 16, le monde a changé de côté de la règle.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : la DATE DU JOUR
//  décidait du résultat, et aucun banc ne la posait. Une entrée que personne
//  ne contrôle n'est pas une constante, c'est un tirage.
//
//  Ce que ça coûtait : la suite verte est la SEULE porte du déploiement. Ce
//  défaut fermait donc la porte, tout seul, du 16 à la fin de chaque mois —
//  tous les mois, sans que personne n'ait rien fait.
//
//  RÉFÉRENCE : la règle du Wortlaut (n°115), pas l'implémentation — les dates
//  attendues ci-dessous se déduisent de l'énoncé « jusqu'au 15 inclus → ce
//  mois ; après → le mois suivant ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { abzugFaelligkeit, naechsteFaelligkeit } from "../modules/antraege/logic.js";

describe("n°170 · UNIT — la règle du 15, sur les jours qui la coupent", () => {
  it("① jusqu'au 15 INCLUS : le salaire de ce mois-ci", () => {
    expect(abzugFaelligkeit("2026-08-01")).toBe("2026-08-15");
    expect(abzugFaelligkeit("2026-08-14")).toBe("2026-08-15");
    expect(abzugFaelligkeit("2026-08-15")).toBe("2026-08-15");
  });

  it("② à partir du 16 : le salaire du mois suivant — c'est le basculement", () => {
    expect(abzugFaelligkeit("2026-08-16")).toBe("2026-09-15");
    expect(abzugFaelligkeit("2026-08-31")).toBe("2026-09-15");
  });

  it("③ et décembre passe à l'année d'après, sans se tromper de mois", () => {
    expect(abzugFaelligkeit("2026-12-15")).toBe("2026-12-15");
    expect(abzugFaelligkeit("2026-12-16")).toBe("2027-01-15");
    expect(naechsteFaelligkeit("2026-12")).toBe("2027-01-15");
  });

  it("④ un reste écrêté part au 15 du mois d'APRÈS celui qu'on vient de servir", () => {
    expect(naechsteFaelligkeit("2026-08")).toBe("2026-09-15");
    expect(naechsteFaelligkeit("2026-09")).toBe("2026-10-15");
  });

  it("⑤ une date illisible ne fabrique pas d'échéance", () => {
    for (const mauvais of ["", null, undefined, "irgendwann", "2026-08"])
      expect(abzugFaelligkeit(mauvais)).toBeNull();
    for (const mauvais of ["", null, undefined, "2026-08-10"])
      expect(naechsteFaelligkeit(mauvais)).toBeNull();
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la vraie chaîne demande → décision → coupe, avec une
//  horloge POSÉE ; puis les bancs voisins, qui ne doivent plus laisser le
//  calendrier décider à leur place.
//  Sens 1 (horloge -> dépôt) : le même acte, joué le 10 puis le 20, ne donne
//    pas la même échéance — et c'est la règle qui le veut.
//  Sens 2 (dépôt -> bancs) : les blocs qui exercent cette règle déclarent
//    leur horloge.
// ------------------------------------------------------------
describe("n°170 · KETTE — le même acte, deux jours, deux échéances", () => {
  beforeAll(() => { vi.useFakeTimers(); });
  afterAll(() => { vi.useRealTimers(); });

  const echeanceAm = async (tag) => {
    vi.setSystemTime(new Date(`${tag}T09:00:00Z`));
    const { MEM, setDemo } = await import("../lib/storage.js");
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    const { sonstigeAntraegeRepository: repo } = await import("../modules/antraege/repository.js");
    const v = await repo.antragStellen({ typ: "vorschuss", name: "Anna", mitarbeiterId: "m1",
      betrag: 300, grund: "Test" });
    const g = await repo.antragBearbeiten({ id: v.id, status: "genehmigt",
      bearbeitetVon: "Chefin" });
    return g.abzugFaellig;
  };

  it("⑥ posé le 10 → il part au salaire d'août ; posé le 20 → à celui de septembre", async () => {
    expect(await echeanceAm("2026-08-10")).toBe("2026-08-15");
    expect(await echeanceAm("2026-08-20")).toBe("2026-09-15");
  });

  it("⑦ le 15 est encore du bon côté — la borne est INCLUSE", async () => {
    expect(await echeanceAm("2026-08-15")).toBe("2026-08-15");
    expect(await echeanceAm("2026-08-16")).toBe("2026-09-15");
  });
});

const FIXIERT = [
  "src/modules/antraege/__tests__/abzug-kappung.test.js",
  "src/__tests__/lauf500.familie10.test.js",
  "src/__tests__/lauf500.querschnitt.test.js",
];

describe("n°170 · KETTE — les bancs qui jouent cette règle posent leur horloge", () => {
  it("⑧ chacun des trois fixe une date, au lieu de subir celle du jour", () => {
    for (const f of FIXIERT) {
      const src = readFileSync(new URL("../../" + f, import.meta.url), "utf8");
      expect(src, `${f} : aucune horloge posée`).toMatch(/vi\.setSystemTime\(/);
      expect(src, `${f} : l'horloge doit être rendue à la fin`).toMatch(/vi\.useRealTimers\(\)/);
    }
  });

  it("⑨ et aucun d'eux n'attend plus une date écrite en dur SANS horloge", () => {
    for (const f of FIXIERT) {
      const src = readFileSync(new URL("../../" + f, import.meta.url), "utf8");
      const datums = [...src.matchAll(/"20\d\d-\d\d-15"/g)].length;
      if (datums > 0)
        expect(src, `${f} : ${datums} échéance(s) en dur sans horloge posée`)
          .toMatch(/vi\.setSystemTime\(/);
    }
  });
});
