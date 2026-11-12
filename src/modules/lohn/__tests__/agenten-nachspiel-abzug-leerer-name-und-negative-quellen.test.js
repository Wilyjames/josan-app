// ============================================================
//  NACHSPIEL (2e tour) · 03.09.2026 — LES DEUX RETENUES ECARTEES, REJOUEES
//  PAR LES PORTES QUE LE PREMIER REJEU N'AVAIT PAS OUVERTES (cluster lohn).
//
//  POURQUOI CE BANC EXISTE. Le premier rejeu du jour
//  (agenten-nachspiel-abzug-negativ-und-namenlos) a ferme le cas « la retenue
//  sans nom s'evapore » en jouant le nom ABSENT (`maName: null` -> repli sur
//  l'identifiant). le propriétaire : « corrige tous les problemes, TOUS ». Entre
//  « absent » et « rempli » il reste un troisieme etat, celui que produit un
//  registre reel : le nom BLANC (« " " », un espace insecable colle a la
//  saisie, un nom efface caractere par caractere sans que la ligne parte).
//  `maName || null` (kraftstoff/repository.js l.850) le laisse passer — un
//  espace est truthy — et il n'est refuse par aucune garde en amont.
//
//  Meme chose cote NEGATIF : le premier rejeu a mesure les deux gardes de
//  montant (`vorschussAbzugFehler`, `!(schuld > 0)`). Il restait le PLAFOND
//  du mois (`abzugKappung`, le troisieme chemin par lequel un euro se decide)
//  et la porte de CREATION de l'avance, que personne n'avait jouee.
//
//  CE BANC NE LIT AUCUN FICHIER SOURCE. Il fait tourner les depots reels sur
//  le magasin en memoire, puis passe ce qu'ils ont ECRIT aux trois portes de
//  la paie (`abzuegeJeMitarbeiter`, `mitAbzuegen`, `datevZeilen`). Ce qui est
//  mesure, ce sont des euros.
//
//  VERDICTS DU REJEU — le detail est au-dessus de chaque describe :
//   · le nom BLANC : DEFAUT, produit par la porte reelle du Kraftstoff, et
//     REPARE dans lohn/logic.js (`abzuegeJeMitarbeiter`) ;
//   · le montant NEGATIF : SAIN aux trois chemins essayes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen } from "../logic.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../../antraege/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../kraftstoff/repository.js";
import { saldenListe } from "../../kraftstoff/logic.js";

const MONAT = "2026-08";

/** Le mois de paie deja calcule : un homme, 1 000,00 EUR de brut, l'ID que
 *  le registre pose sur la ligne (logic.js l.245). */
const RES = () => ({
  monat: MONAT, rundung: "none",
  rows: [{ name: "Max Mustermann", maId: "u-77", count: 4, netMin: 2400,
    grund: 1000, zuschlagSum: 0, brutto: 1000, bruttoGerundet: 1000,
    ohneSatz: 0, ausfallMin: 0, istCount: 4, zuschlaege: {}, rows: [],
    katStunden: 0, katBetrag: 0 }],
  summe: { mitarbeiter: 1, count: 4, netMin: 2400, grund: 1000, zuschlagSum: 0,
    brutto: 1000, bruttoGerundet: 1000, ohneSatz: 0, ausfallMin: 0, istCount: 4,
    katStunden: 0, katBetrag: 0 },
});

const fuelLesen = () => sGet(FUELREQ_KEY, null);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** La dette de carburant telle que `belegPruefen` l'ecrit : une bewegung
 *  negative sur le compte de l'homme. */
async function schuldSetzen(maId, betrag) {
  await kraftstoffRepository.einreichen({ maId, betragVorschlag: 100 });
  const S = await fuelLesen();
  await sSet(FUELREQ_KEY, { ...S, bewegungen: [...(S.bewegungen || []),
    { id: "b-" + maId, maId, betrag: -Math.abs(betrag), grund: "tankbeleg_differenz",
      createdAt: "2026-08-01T08:00:00.000Z" }] });
}

// ------------------------------------------------------------
//  CAS A — LE NOM BLANC. DEFAUT, MESURE, REPARE.
//
//  Etat denonce : « la retenue confirmee sans nom s'evapore : le compte
//  carburant est solde a zero, la paie ne coupe rien ». Ecarte le 02.09 a la
//  lecture (« saldenListe ecrit `name: namen.get(maId) || maId`, jamais le
//  vide »), puis referme le 03.09 au matin pour le nom ABSENT.
//
//  REJOUE ICI AVEC UN NOM BLANC, par les portes reelles : la proposition du
//  Kraftstoff-Manager l'accepte (`maName || null` ne voit pas un espace), la
//  confirmation solde le compte a zero — et `abzuegeJeMitarbeiter` jetait la
//  coupe : `zu()` refusait le nom vide APRES avoir trim(), donc sans jamais
//  remplir l'index par identifiant que la reparation du matin avait pose.
//  Les 300,00 EUR disparaissaient entre les deux modules : dette effacee,
//  homme paye en entier, et pas meme une ligne fantome pour le montrer.
//
//  REPARATION (lohn/logic.js) : quand le nom manque ET que l'identifiant est
//  la, l'euro se range sous l'identifiant — exactement le repli que
//  `saldenListe` applique deja (`namen.get(maId) || maId`), aucune convention
//  nouvelle — et l'index par ID le fait rejoindre sa ligne dans `mitAbzuegen`.
//  On ne devine aucun nom : on refuse seulement de perdre un euro.
// ------------------------------------------------------------
describe("NACHSPIEL R03 ③ — le nom BLANC, rejoue aux portes reelles", () => {
  it("① la porte du Kraftstoff ACCEPTE un nom blanc — un espace n'est pas rien pour `maName || null`", async () => {
    await schuldSetzen("u-77", 300);
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: "u-77", maName: "   ", monat: MONAT, bearbeiter: "Kraftstoff" });
    expect(vor.maName, "la garde d'amont ne voit pas la difference — c'est la porte du scenario").toBe("   ");
    expect(vor.betrag).toBe(300);
  });

  it("② confirmee, elle solde le compte a zero — la moitie visible du geste", async () => {
    await schuldSetzen("u-77", 300);
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: "u-77", maName: "   ", monat: MONAT, bearbeiter: "Kraftstoff" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn", monat: MONAT });
    const S = await fuelLesen();
    const saldo = saldenListe({ anfragen: S.anfragen, bewegungen: S.bewegungen, konten: S.konten })[0].saldo;
    expect(saldo).toBe(0);
  });

  it("③ …et l'autre moitie ARRIVE MAINTENANT : les 300,00 EUR coupent la ligne de Max (defaut repare)", async () => {
    await schuldSetzen("u-77", 300);
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: "u-77", maName: "   ", monat: MONAT, bearbeiter: "Kraftstoff" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn", monat: MONAT });
    const S = await fuelLesen();
    const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff: S.lohnabzuege || [], monat: MONAT });
    const res = mitAbzuegen(RES(), jeMa);
    const max = res.rows.find((r) => r.name === "Max Mustermann");
    expect(max.abzuege, "avant la reparation : 0,00 EUR — l'euro etait perdu entre les deux modules").toBe(300);
    expect(max.auszahlung).toBe(700);
    expect(res.summe.abzuege).toBe(300);
    // Et aucun homme fantome ne s'ouvre a cote : la coupe est consommee UNE fois.
    expect(res.rows.map((r) => r.name)).toEqual(["Max Mustermann"]);
    expect(res.summe.mitarbeiter).toBe(1);
  });

  it("④ la porte DATEV en rend compte : 2000 « Abzuege » a -300,00, jamais un positif", async () => {
    await schuldSetzen("u-77", 300);
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: "u-77", maName: "   ", monat: MONAT, bearbeiter: "Kraftstoff" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn", monat: MONAT });
    const S = await fuelLesen();
    const res = mitAbzuegen(RES(), abzuegeJeMitarbeiter({
      antraege: [], kraftstoff: S.lohnabzuege || [], monat: MONAT }));
    const z = datevZeilen(res).find((x) => x.lohnart === 2000);
    expect(z, "sans ligne 2000, le Steuerberater ne voit pas la coupe").toBeTruthy();
    expect(z.betrag).toBe(-300);
    expect(z.bezeichnung).toMatch(/Abzuege/);
  });

  it("⑤ GARDE-FOU — un nom VRAI garde la priorite : rien ne bouge pour les mois qui concordent", async () => {
    const kraftstoff = [{ id: "l1", maId: "u-77", maName: "Max Mustermann",
      betrag: 300, monat: MONAT, status: "bestaetigt" }];
    const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff, monat: MONAT });
    expect([...jeMa.keys()], "le contrat Map<nom, euros> ne gagne aucune clef parasite").toEqual(["Max Mustermann"]);
    expect(mitAbzuegen(RES(), jeMa).rows[0].abzuege).toBe(300);
  });
});

// ------------------------------------------------------------
//  CAS B — LE MONTANT NEGATIF, AUX DEUX CHEMINS NON JOUES. SAIN, MESURE.
//
//  Etat denonce : « la retenue negative verse de l'argent — et la porte DATEV
//  2000 ecrit un montant POSITIF sous le libelle Abzuege ». Le premier rejeu
//  a ferme les deux gardes de montant. Restaient : (1) la porte de CREATION
//  de l'avance — un Vorschuss negatif ou infini entre-t-il seulement dans le
//  magasin ? — et (2) le PLAFOND du mois, `abzugKappung`, qui est le
//  troisieme endroit ou un euro se decide (`verfuegbar`).
//
//  VERDICT : SAIN. La creation refuse le negatif, le zero, le NaN et
//  l'infini ; le plafond refuse de couper sur un mois qui ne porte rien. Ces
//  mesures restent comme garde-fous : le jour ou l'une de ces trois portes
//  laisserait passer un montant <= 0, la ligne DATEV 2000 sortirait en
//  POSITIF sous « Abzuege » et cette famille redeviendrait vraie.
// ------------------------------------------------------------
describe("NACHSPIEL R03 ④ — le negatif a la creation et au plafond", () => {
  const stellen = (betrag) => sonstigeAntraegeRepository.antragStellen({
    mitarbeiterId: "u-77", name: "Max Mustermann", typ: "vorschuss",
    betrag, grund: "Kaution" });

  it("① un Vorschuss de -150,00 EUR n'entre pas dans le magasin", async () => {
    await expect(stellen(-150)).rejects.toThrow(/Betrag/);
    expect(await sGet(SONSTIGE_KEY, null)).toBeNull();
  });

  it("② ni 0,00 EUR, ni NaN, ni l'infini — les quatre bords de la meme garde", async () => {
    for (const b of [0, "abc", "1e999", -0.01]) await expect(stellen(b)).rejects.toThrow(/Betrag/);
    expect(await sGet(SONSTIGE_KEY, null)).toBeNull();
  });

  /** Le mois de paie que l'app elle-meme rend exigible (n°115 : le 15 de ce
   *  mois, sinon le 15 du suivant). On ne le choisit pas — on le lit. */
  const genehmigen = async (betrag) => {
    const a = await stellen(betrag);
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Chefin" });
    const S = await sGet(SONSTIGE_KEY, null);
    const nach = S.antraege.find((x) => x.id === a.id);
    return { id: a.id, lohnMonat: String(nach.abzugFaellig).slice(0, 7) };
  };

  it("③ le PLAFOND du mois refuse au lieu d'ecrire une coupe <= 0", async () => {
    const a = await genehmigen(300);
    // `verfuegbar` = ce que le mois porte encore. Un mois qui ne porte RIEN
    // ne coupe pas : un « 0 EUR abgezogen » ferait croire a un remboursement.
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: a.lohnMonat, verfuegbar: 0,
    })).rejects.toThrow();
    const S = await sGet(SONSTIGE_KEY, null);
    const nach = S.antraege.find((x) => x.id === a.id);
    expect(nach.abzuege == null || nach.abzuege.length === 0,
      "un refus qui laisserait une tranche derriere lui serait pire que le defaut").toBe(true);
  });

  it("④ …et une coupe HONNETE plafonnee reste POSITIVE — donc negative au DATEV", async () => {
    const a = await genehmigen(300);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: a.lohnMonat, verfuegbar: 120 });
    const S = await sGet(SONSTIGE_KEY, null);
    const jeMa = abzuegeJeMitarbeiter({ antraege: S.antraege, kraftstoff: [], monat: a.lohnMonat });
    expect(jeMa.get("Max Mustermann")).toBe(120);
    const res = mitAbzuegen(RES(), jeMa);
    expect(res.rows[0].auszahlung, "la coupe DESCEND le versement — elle ne le monte jamais").toBe(880);
    expect(datevZeilen(res).find((x) => x.lohnart === 2000).betrag).toBe(-120);
  });
});
