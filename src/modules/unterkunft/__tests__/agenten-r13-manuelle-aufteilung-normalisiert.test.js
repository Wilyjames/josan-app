// ============================================================
//  R13 · UNTERKUNFT — LA RÉPARTITION « MANUELL » RENORMALISE LES
//  POURCENTAGES QUE LA VERWALTUNG A ÉCRITS.
//
//  CE QUI L'A FAIT NAÎTRE. Rubrique A11 du dossier R13 (« l'argent : la
//  maison est un coût qui remonte ») et A2 (« un loyer suivi … au
//  centime »). Le module promet trois méthodes de répartition d'un
//  loyer entre les chantiers qui partagent un toit, et la troisième
//  s'appelle un POURCENTAGE :
//
//    src/modules/unterkunft/logic.js l.812-816
//      /** Répartit les coûts d'UN mois entre les Baustellen …
//       *  `methode` : "personen" (défaut) · "naechte" · "manuell"
//       *  (z.anteilProzent). … le Leerstand reste VISIBLE et jamais
//       *  réparti en douce. */
//
//  CE QUI EST MESURÉ. Le poids manuel est bien lu (l.884 : `if (methode
//  === "manuell") return +z.anteilProzent || 0;`), mais il repasse
//  ensuite par la même normalisation que les têtes et les nuits :
//
//    src/modules/unterkunft/logic.js l.905-907
//      const teile = aktive.map((z, i) => ({ …
//        anteil: summe > 0 ? R2(gewichte[i] / summe * 100) / 100 : 0,
//        betrag: summe > 0 ? R2(nutzbar * gewichte[i] / summe) : 0, }));
//
//  `summe` est la somme des pourcentages saisis. Quand elle ne fait pas
//  100, chaque part est étirée jusqu'à ce qu'elle la fasse. Un
//  pourcentage qu'on renormalise n'est plus un pourcentage : c'est un
//  poids relatif — et l'écriture qui le nomme « Prozent » ment.
//
//  SCÉNARIO (entrées → sortie fausse). Maison P-* de 4 places,
//  1 000,00 € pour le mois 2026-08, deux Zuordnungen P-* qui couvrent
//  tout le mois avec 2 personnes chacune. La Verwaltung décide de
//  n'imputer que la MOITIÉ du loyer aux chantiers — 30 % à P-R13-BAU-A,
//  20 % à P-R13-BAU-B — et de laisser les 500 € restants au compte de
//  la maison, comme le fait le Leerstand pour la vacance.
//
//    attendu : BAU-A 300,00 € · BAU-B 200,00 € · 500,00 € non imputés
//    obtenu  : BAU-A 600,00 € · BAU-B 400,00 € · leerstand 0,00 €
//
//  300,00 € atterrissent sur un chantier auquel personne ne les a mis,
//  et le reste non imputé n'est visible NULLE PART dans le retour.
//
//  RÈGLE DE FOND (regle_metier) : `anteilProzent` est-il un pourcentage
//  ABSOLU du loyer, ou un poids relatif à normaliser ? Les deux se
//  défendent — la doctrine dit que le propriétaire tranche. Ce que le test
//  mesure sans rien supposer, c'est que le mot du code (« Prozent »,
//  « anteil ») et le calcul ne disent pas la même chose.
//
//  Aucun écran ne passe `methode: "manuell"` aujourd'hui (l'Übersicht
//  appelle la fonction sans méthode, donc "personen") : le défaut vit
//  dans le contrat PUBLIC du module, pas encore sous les yeux d'un
//  opérateur. Gravité moyenne pour cette raison, et pas basse : le
//  champ `anteilProzent` est accepté et stocké par le repository
//  (repository.js l.535).
// ============================================================
import { describe, it, expect } from "vitest";
import { aufteilungJeBaustelle, anteilSummeFehler, naechteImMonat, tagVorher, monateVon,
  zeitraumUeberlappt } from "../logic.js";

const HAUS = { id: "p-r13-geteilt", name: "P-R13-GETEILT", plaetze: 4,
  belegungen: [], zahlungen: [] };
const MONAT = "2026-08";
const ZUO = [
  { id: "p-r13-z1", unterkunftId: "p-r13-geteilt", baustelle: "P-R13-BAU-A",
    von: "2026-08-01", bis: "2026-08-31", geplant: 2, tatsaechlich: 2,
    anteilProzent: 30, beendet: false },
  { id: "p-r13-z2", unterkunftId: "p-r13-geteilt", baustelle: "P-R13-BAU-B",
    von: "2026-08-01", bis: "2026-08-31", geplant: 2, tatsaechlich: 2,
    anteilProzent: 20, beendet: false },
];

describe("R13 · la répartition manuelle d'un loyer", () => {
  it("SAIN — la méthode par défaut (personen) répartit et boucle au centime", () => {
    const t = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZUO,
      monat: MONAT, kosten: 1000 });
    expect(t.betragMonat).toBe(1000);
    expect(t.teile.map((x) => x.betrag), "2 têtes contre 2 têtes").toEqual([500, 500]);
    const somme = Math.round(t.teile.reduce((s, x) => s + x.betrag, 0) * 100)
      + Math.round(t.leerstand.betrag * 100);
    expect(somme, "aucun centime perdu ni inventé").toBe(100000);
  });

  it("LE FAIT MESURÉ — la maison est pleine, donc rien n'est vacant", () => {
    const t = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZUO,
      monat: MONAT, kosten: 1000, methode: "manuell" });
    expect(t.naechtePlaetze, "4 têtes × 31 nuits").toBe(124);
    expect(t.leerstand.betrag, "4 places sur 4 occupées tout le mois").toBe(0);
  });

  // ---- LE DÉFAUT ----
  it("« manuell » étire 30 % + 20 % jusqu'à 100 % du loyer", () => {
    const t = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZUO,
      monat: MONAT, kosten: 1000, methode: "manuell" });
    expect(t.teile.map((x) => x.betrag),
      "30 % et 20 % de 1000 € ; aujourd'hui : 600 et 400").toEqual([300, 200]);
  });

  it("… et le pourcentage rendu n'est pas celui qui a été saisi", () => {
    const t = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZUO,
      monat: MONAT, kosten: 1000, methode: "manuell" });
    expect(t.teile.map((x) => x.anteil),
      "0,30 et 0,20 saisis ; aujourd'hui : 0,60 et 0,40").toEqual([0.3, 0.2]);
  });

  it("… et les 500 € non imputés ne sont visibles nulle part", () => {
    // ASSERTION ADAPTÉE À LA RÈGLE RETENUE (Q24, 02.09.2026) — le propriétaire a
    // tranché : `anteilProzent` est un pourcentage ABSOLU, et une répartition
    // dont la somme ne fait pas 100 est REFUSÉE à l'écriture. Le non-imputé
    // ne peut donc pas se confondre avec le Leerstand : la vacance, c'est de
    // l'argent payé pour un lit vide (ici 0, la maison est pleine — le test
    // « LE FAIT MESURÉ » ci-dessus le mesure) ; ceci, c'est de l'argent
    // qu'aucun chantier n'a reçu. Il sort sous son propre nom.
    const t = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZUO,
      monat: MONAT, kosten: 1000, methode: "manuell" });
    const impute = Math.round(t.teile.reduce((s, x) => s + x.betrag, 0) * 100);
    const reste = Math.round(t.betragMonat * 100) - impute;
    expect(Math.round(t.nichtZugeordnet.betrag * 100),
      "ce que personne n'a imputé doit rester lisible").toBe(reste);
    expect(reste, "la moitié du loyer").toBe(50000);
    expect(Math.round(t.leerstand.betrag * 100) + impute + reste,
      "aucun centime perdu ni inventé").toBe(100000);
  });

  it("la règle de le propriétaire : une répartition manuelle qui ne fait pas 100 % ne s'écrit pas", () => {
    // Q24 — le refus est à l'ÉCRITURE, c'est ce qui rend le cas ci-dessus
    // impossible sur des données neuves ; `aufteilungJeBaustelle` reste
    // honnête sur les anciennes au lieu d'étirer les parts.
    expect(anteilSummeFehler([ZUO[0]], ZUO[1]),
      "30 % + 20 % = 50 % : refusé, avec le chiffre dans le message")
      .toBe("Manuelle Anteile müssen zusammen 100 % ergeben — aktuell 50 %.");
    expect(anteilSummeFehler([ZUO[0]], { ...ZUO[1], anteilProzent: 70 }),
      "30 % + 70 % : la maison est entière, on écrit").toBe(null);
    expect(anteilSummeFehler([{ ...ZUO[0], anteilProzent: null }],
      { ...ZUO[1], anteilProzent: null }),
      "aucune part manuelle : rien à vérifier, le cas courant").toBe(null);
  });
});

// ------------------------------------------------------------
//  A5/A12 — LES BORDS DU TEMPS, mesurés et trouvés SAINS.
// ------------------------------------------------------------
describe("R13 · les bords du temps (A5, A12)", () => {
  it("SAIN — février bissextile et février ordinaire", () => {
    expect(naechteImMonat("2028-02-01", "2028-02-29", "2028-02"), "2028 bissextile").toBe(29);
    expect(naechteImMonat("2026-02-01", "", "2026-02"), "2026 ordinaire, période ouverte").toBe(28);
  });

  it("SAIN — un séjour à cheval sur le changement d'ANNÉE se coupe en deux", () => {
    expect(naechteImMonat("2026-12-20", "2027-01-10", "2026-12"), "20 → 31 décembre").toBe(12);
    expect(naechteImMonat("2026-12-20", "2027-01-10", "2027-01"), "1 → 10 janvier").toBe(10);
    expect(naechteImMonat("2026-12-20", "2027-01-10", "2026-11"), "hors du séjour").toBe(0);
  });

  it("SAIN — une période à l'envers ne compte AUCUNE nuit", () => {
    expect(naechteImMonat("2026-08-20", "2026-08-10", "2026-08")).toBe(0);
    expect(zeitraumUeberlappt("2026-08-20", "2026-08-10", "2026-08-15", "2026-08-15")).toBe(false);
  });

  it("SAIN — la veille traverse le passage à l'heure d'été de Berlin", () => {
    // 2026-03-29 : dernier dimanche de mars, l'heure saute de 02h à 03h.
    expect(tagVorher("2026-03-29"), "23 heures de jour ne font pas deux jours").toBe("2026-03-28");
    // et le passage à l'heure d'hiver, 25 heures.
    expect(tagVorher("2026-10-25")).toBe("2026-10-24");
    // et le changement d'année.
    expect(tagVorher("2027-01-01")).toBe("2026-12-31");
  });

  it("SAIN — les mois de vie franchissent l'année sans trou ni doublon", () => {
    const u = { vertragsBeginn: "2026-11-01", belegungen: [], zahlungen: [] };
    expect(monateVon(u, "2027-02", [])).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
  });
});
