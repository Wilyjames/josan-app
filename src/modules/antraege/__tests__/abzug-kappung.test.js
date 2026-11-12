// ============================================================
//  11.08 · ON NE COUPE PAS PLUS QUE LE MOIS NE PORTE.
//
//  Mesuré à l'écran, dans le Mitarbeiter-Verlauf de FINALTEST-MA-01 :
//
//      Brutto €     333,28 €
//      Abzüge      −450,12 €
//      Auszahlung  −116,84 €      ← arithmétiquement juste, humainement faux
//
//  L'app avait laissé retenir 450 € sur un mois qui en produit 333.
//
//  Décision de le propriétaire : « refuse la coupe qui dépasse … reporte le reste au
//  mois suivant ». On ne renonce donc à RIEN — la dette reste entière, elle
//  s'étale. Et si le mois ne porte rien du tout, la coupe est refusée : un
//  « 0 € abgezogen » écrit dans le magasin ferait croire à un remboursement
//  qui n'a pas eu lieu.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abzugKappung } from "../timeline.js";
import { naechsteFaelligkeit } from "../logic.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

const genehmigt = async (betrag) => {
  const a = await repo.antragStellen({ mitarbeiterId: "m1", name: "FINALTEST-MA-01",
    typ: "vorschuss", betrag, grund: "Reparatur" });
  return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "chefin", darfEntscheiden: true });
};

describe("la règle pure du plafond", () => {
  it("① le mois porte tout : rien n'est écrêté", () => {
    expect(abzugKappung({ rest: 300, verfuegbar: 1000 }))
      .toEqual({ betrag: 300, uebertrag: 0, gekappt: false, grund: null });
  });

  it("② le mois porte une partie : on prend ce qui rentre, le reste attend", () => {
    const k = abzugKappung({ rest: 450, verfuegbar: 333.28 });
    expect(k.betrag).toBe(333.28);
    expect(k.uebertrag).toBe(116.72);
    expect(k.gekappt).toBe(true);
    expect(k.grund).toContain("nächsten Monat");
  });

  it("③ le mois ne porte rien : tout est reporté, et la coupe se refuse", () => {
    const k = abzugKappung({ rest: 300, verfuegbar: 0 });
    expect(k.betrag).toBe(0);
    expect(k.uebertrag).toBe(300);
    expect(k.grund).toContain("reicht nicht");
  });

  it("④ un plafond INCONNU ne plafonne rien — une ignorance n'est pas une limite", () => {
    expect(abzugKappung({ rest: 300, verfuegbar: null }).betrag).toBe(300);
    expect(abzugKappung({ rest: 300 }).gekappt).toBe(false);
  });

  it("⑤ le report vise le 15 du mois SUIVANT", () => {
    expect(naechsteFaelligkeit("2026-08")).toBe("2026-09-15");
    expect(naechsteFaelligkeit("2026-12"), "et il passe l'année").toBe("2027-01-15");
    expect(naechsteFaelligkeit("")).toBeNull();
  });
});

// ============================================================
//  16.08 · DÉFAUT n°170 — CE BANC ÉTAIT ÉPINGLÉ AU CALENDRIER.
//
//  Les dates attendues ici (« 2026-09-15 ») ne tenaient que si le banc
//  tournait AVANT le 16 du mois. Règle n°115 : un Vorschuss accordé jusqu'au
//  15 part au salaire du 15 de CE mois, accordé après, du mois SUIVANT. Le
//  dépôt lit l'heure de la MACHINE — donc à 00 h 00 le 16, ce banc virait au
//  rouge tout seul, et avec lui toute la suite, et avec elle tout déploiement.
//  Mesuré pour de vrai le 16.08 à 02 h : trois fichiers, huit tests.
//
//  On FIXE donc l'horloge : la règle se mesure sur une date choisie, jamais
//  sur le jour où l'on passe.
// ============================================================
describe("la coupe, sur le vrai dépôt", () => {
  beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-08-10T09:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });

  it("⑥ 450 € demandés sur 333,28 € disponibles → 333,28 € pris, le reste reste dû", async () => {
    const v = await genehmigt(450);
    const nach = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      verfuegbar: 333.28 });
    expect(nach.abzugBetrag).toBe(333.28);
    expect(nach.status, "l'engagement n'est PAS soldé").toBe("genehmigt");
    expect(nach.abzuege[0].gekappt).toBe(true);
    expect(nach.abzugGrund).toContain("nächsten Monat");
  });

  it("⑦ …et l'échéance du reste passe au mois suivant", async () => {
    const v = await genehmigt(450);
    const nach = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      verfuegbar: 333.28 });
    expect(nach.abzugFaellig).toBe("2026-09-15");
  });

  it("⑧ un mois sans place REFUSE la coupe — pas de « 0 € abgezogen »", async () => {
    const v = await genehmigt(300);
    await expect(repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      verfuegbar: 0 })).rejects.toThrow(/reicht nicht/);
    const S = MEM["state:sonstige_antraege"];
    const a = S.antraege.find((x) => x.id === v.id);
    expect(a.status, "rien n'a bougé").toBe("genehmigt");
    expect(a.abzuege, "aucune coupe fantôme").toBeUndefined();
  });

  it("⑨ le mois suivant prend le reste, et l'engagement se solde", async () => {
    const v = await genehmigt(450);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung", verfuegbar: 333.28 });
    const fin = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      monat: "2026-09", verfuegbar: 1000 });
    expect(fin.abzugBetrag).toBe(116.72);
    expect(fin.status).toBe("abgezogen");
    expect(fin.abzuege.reduce((s, z) => s + z.betrag, 0)).toBe(450);
  });

  it("⑩ sans plafond fourni, le comportement d'avant ne change pas", async () => {
    const v = await genehmigt(300);
    const nach = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung" });
    expect(nach.abzugBetrag).toBe(300);
    expect(nach.status).toBe("abgezogen");
  });
});
