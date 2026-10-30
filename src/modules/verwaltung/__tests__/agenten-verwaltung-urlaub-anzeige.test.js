// ------------------------------------------------------------
//  Q22 · LA MOITIÉ AFFICHAGE — LE TABLEAU GÉNÉRAL CESSE DE MENTIR
//  EN ATTENDANT LA REPRISE.                       (03.09.2026, midi)
//
//  CE QUI RESTAIT FAUX APRÈS LA RÉPARATION DU MATIN. Q13 COUPE un congé à
//  cheval sur le 31.12 : les jours de janvier n'entrent plus dans le droit de
//  l'année qui s'achève, ils attendent dans `konto.genommenJahre`. Q22 (matin)
//  a posé les deux portes qui les REPRENNENT — `urlaubSpeichern` (le
//  formulaire) et `urlaubJahrUebernehmen` (la première lecture d'une FICHE).
//  Les deux ÉCRIVENT, et les deux passent par le dossier d'UN Mitarbeiter.
//
//  Le TABLEAU GÉNÉRAL de l'onglet Urlaub, lui, liste tout le monde sans ouvrir
//  aucune fiche. Pour chaque ligne qu'on n'avait pas ouverte, il affichait
//  encore `Rest 20` — Anspruch 24 moins les 4 jours de décembre — alors que
//  SIX jours de janvier étaient déjà pris. Des jours de congé invisibles au
//  solde, toujours dans le même sens (en faveur du compte, contre
//  l'entreprise), sur toute une liste à la fois.
//
//  LA DÉCISION DE LA SESSION : l'affichage REPLIE la poche EN LECTURE. Il
//  n'écrit rien, ne trace rien, ne remplace pas la reprise — il cesse de
//  mentir en l'attendant. L'écriture réelle reste à l'ouverture de la fiche.
//
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   ① le cas de Wilfrid : Anspruch 24, congé 28.12.2026 → 08.01.2027 ; en 2027
//     le solde affiché vaut 18 AVANT que la fiche n'ait été ouverte une fois.
//   ② la lecture n'ÉCRIT rien : ni le compte du magasin, ni une ligne de
//     Verlauf — cent affichages ne font pas un fait.
//   ③ elle est IDEMPOTENTE : le chiffre est le même avant et après la reprise
//     réelle — l'écran ne compte pas deux fois la poche.
//   ④ ses gardes : une fiche déjà à l'année (ou en avance), une fiche sans
//     poche pour l'année affichée, un compte sans année écrite — intacts.
//   ⑤ le report mort ne ressuscite pas : l'affichage juge le 30.03 sur l'année
//     ÉCRITE, il ne fait pas passer le compte à l'année suivante.
//   ⑥ le tableau général de l'écran LIT cette règle (lue sur la source : le
//     dépôt n'a ni jsdom ni testing-library — comme n°302, n°307, Q22 matin).
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { urlaubKontoAnzeige, urlaubRestAnzeige, urlaubGenommenEffektiv } from "../logic.js";

const JSX = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const IM_JAHR_2027 = new Date("2027-02-02T09:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le journal est partagé par tous les workers : on filtre sur l'identifiant
 *  exact du dossier, jamais sur les N dernières lignes. */
const spurenFuer = async (maId) =>
  (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));

/** Le compte de Wilfrid, construit par les VRAIES portes du dépôt : compte
 *  2026 ouvert avec le droit du contrat, congé 28.12 → 08.01 décompté. */
async function kontoDesFalls(maId) {
  await verwaltungRepository.urlaubSpeichern(maId, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung");
  await verwaltungRepository.urlaubVerbuchen({
    maId, antragId: `A-${maId}`, von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung" });
  return (await verwaltungRepository.uebersicht()).urlaubKonto[maId];
}

// ============================================================
//  ① LE CAS DE WILFRID — SANS OUVRIR LA FICHE
// ============================================================
describe("Q22 affichage · le tableau général compte janvier avant toute ouverture de fiche (K1 : 38 en février, 18 dès le 01.04)", () => {
  it("Anspruch 24, congé 28.12.2026→08.01.2027 : en février 2027 le solde AFFICHÉ vaut 38 (24 + report 20 − 6)", async () => {
    const MA = "P-Q22-TAB1";
    const k = await kontoDesFalls(MA);
    expect(k.jahr, "la fiche est restée sur l'année d'avant : personne ne l'a ouverte").toBe(2026);
    expect(+k.genommen, "quatre jours ouvrés de décembre pèsent sur 2026").toBe(4);
    expect(k.genommenJahre["2027"], "six jours de janvier attendent dans la poche 2027").toBe(6);

    // Ce que fait la ligne du tableau général (mêmes arguments que l'écran).
    const rest = urlaubRestAnzeige(k, IM_JAHR_2027, 24, {});
    // 30.10.2026 · K1 (18-H1/H4) : le reste de 2026 (24 − 4 = 20) passe en report jusqu'au 31.03.2027.
    expect(rest.wert, "24 + 20 − 6 : les jours de janvier comptent, la fiche n'a pas eu à s'ouvrir").toBe(38);
    expect(rest.unbekannt, "le droit est connu — 24 saisis").toBe(false);
  });

  it("la colonne Genommen de la même ligne dit 6, pas 4 : les quatre nombres se réconcilient", async () => {
    const MA = "P-Q22-TAB2";
    const k = await kontoDesFalls(MA);
    const anz = urlaubKontoAnzeige(k, IM_JAHR_2027);
    expect(anz.uebernommen, "six jours se replient pour l'affichage").toBe(6);
    expect(anz.vonJahr, "et l'écran sait de quelle année ils viennent").toBe(2026);
    const gen = urlaubGenommenEffektiv(anz.konto, {});
    expect(gen.effektiv, "Genommen affiché").toBe(6);
    // 24 (Anspruch) + 20 (Übertrag, reste de 2026 — K1, 18-H1) − 6 (Genommen) = 38 (Rest) : la ligne se lit.
    expect(anz.konto.uebertrag).toBe(20);
    expect(24 + anz.konto.uebertrag - gen.effektiv).toBe(urlaubRestAnzeige(k, IM_JAHR_2027, 24, {}).wert);
  });

  it("le solde de l'année ÉCRITE ne bouge pas : en 2026 la ligne dit toujours 20", async () => {
    const MA = "P-Q22-TAB3";
    const k = await kontoDesFalls(MA);
    // Les jours de janvier appartiennent à 2027 : ils ne pèsent PAS sur 2026.
    expect(urlaubRestAnzeige(k, new Date("2026-12-30T09:00:00"), 24, {}).wert).toBe(20);
  });
});

// ============================================================
//  ② UNE LECTURE N'ÉCRIT RIEN — ET NE TRACE RIEN (n°158)
// ============================================================
describe("Q22 affichage · l'écran regarde, il ne décide pas", () => {
  it("cent affichages ne changent ni le compte du magasin ni le Verlauf", async () => {
    const MA = "P-Q22-TAB4";
    const k = await kontoDesFalls(MA);
    const spurenVorher = (await spurenFuer(MA)).length;
    const kopie = JSON.parse(JSON.stringify(k));

    for (let i = 0; i < 100; i++) urlaubRestAnzeige(k, IM_JAHR_2027, 24, {});

    expect(k, "l'objet reçu n'est pas muté").toEqual(kopie);
    const nachher = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(nachher.jahr, "le compte est TOUJOURS sur 2026 : rien n'a été repris").toBe(2026);
    expect(+nachher.genommen, "et son compteur écrit vaut toujours 4").toBe(4);
    expect(nachher.genommenJahre["2027"], "la poche est intacte — la reprise reste à faire").toBe(6);
    expect((await spurenFuer(MA)).length,
      "aucune ligne de Verlauf : un affichage n'est pas un fait").toBe(spurenVorher);
  });
});

// ============================================================
//  ③ IDEMPOTENCE — LE MÊME CHIFFRE AVANT ET APRÈS LA REPRISE RÉELLE
// ============================================================
describe("Q22 affichage · avant et après la reprise, un seul chiffre", () => {
  it("38 avant l'ouverture de la fiche, 38 après — la poche ne compte pas deux fois", async () => {
    const MA = "P-Q22-TAB5";
    const k = await kontoDesFalls(MA);
    const avant = urlaubRestAnzeige(k, IM_JAHR_2027, 24, {}).wert;

    await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    const k2 = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k2.jahr, "la reprise a bien eu lieu").toBe(2027);
    expect(+k2.genommen, "et elle a écrit les six jours").toBe(6);

    const apres = urlaubRestAnzeige(k2, IM_JAHR_2027, 24, {}).wert;
    expect(apres, "le chiffre écrit est celui qu'on affichait déjà").toBe(avant);
    // 30.10.2026 · K1 (18-H1/H4) : le reste de 2026 (24 − 4 = 20) passe en report jusqu'au 31.03.2027.
    expect(apres).toBe(38);
    expect(urlaubKontoAnzeige(k2, IM_JAHR_2027).uebernommen,
      "plus rien à replier : la poche 2027 est vidée").toBe(0);
  });
});

// ============================================================
//  ④ LES GARDES — L'AFFICHAGE NE REPLIE QUE CE QU'IL DOIT
// ============================================================
describe("Q22 affichage · les gardes", () => {
  it("une fiche déjà à l'année affichée n'est pas touchée", () => {
    const k = { anspruch: 24, genommen: 3, jahr: 2027, genommenJahre: { 2028: 5 } };
    const a = urlaubKontoAnzeige(k, IM_JAHR_2027);
    expect(a.uebernommen).toBe(0);
    expect(a.konto, "l'objet reçu est rendu tel quel").toBe(k);
    expect(urlaubRestAnzeige(k, IM_JAHR_2027, 24).wert, "24 − 3 : la poche 2028 attend son année").toBe(21);
  });

  it("une fiche EN AVANCE sur l'écran n'est jamais ramenée en arrière", () => {
    const k = { anspruch: 24, genommen: 2, jahr: 2028, genommenJahre: { 2027: 6 } };
    const a = urlaubKontoAnzeige(k, IM_JAHR_2027);
    expect(a.uebernommen, "on n'affiche pas 2027 pour un compte passé à 2028").toBe(0);
    expect(urlaubRestAnzeige(k, IM_JAHR_2027, 24).wert).toBe(22);
  });

  it("une fiche en retard SANS poche pour l'année affichée passe quand même à l'année affichée", () => {
    // 30.10.2026 · K1 (18-H4) : « garde son compteur » était le défaut — le compte
    // restait sur 2026 (Rest 20 en 2027, « Urlaubsanspruch 2026 »). Les 4 jours
    // appartiennent à 2026 ; 2027 ouvre avec 24 et le reste 2026 (20) en report.
    const k = { anspruch: 24, genommen: 4, jahr: 2026 };
    expect(urlaubKontoAnzeige(k, IM_JAHR_2027).uebernommen).toBe(0);
    expect(urlaubKontoAnzeige(k, IM_JAHR_2027).konto).toMatchObject({ jahr: 2027, genommen: 0, uebertrag: 20 });
    expect(urlaubRestAnzeige(k, IM_JAHR_2027, 24).wert).toBe(44);
  });

  it("un compte sans année écrite, un compte vide, un `now` absurde : rien ne casse", () => {
    expect(urlaubKontoAnzeige({ anspruch: 24, genommen: 4 }, IM_JAHR_2027).uebernommen).toBe(0);
    expect(urlaubKontoAnzeige(null, IM_JAHR_2027).konto).toEqual({});
    // Une date illisible retombe sur l'année d'aujourd'hui — jamais sur NaN,
    // qui replierait n'importe quelle poche. (Écrit avec l'année courante :
    // un banc ne doit pas changer de verdict au Nouvel An.)
    const jetzt = new Date().getFullYear();
    expect(urlaubKontoAnzeige({ jahr: jetzt, genommenJahre: { [jetzt + 1]: 6 } }, new Date("pas une date")).uebernommen)
      .toBe(0);
    expect(urlaubRestAnzeige(null, IM_JAHR_2027).unbekannt, "sans droit connu, on ne dit pas un solde").toBe(true);
  });

  it("un `now` donné en chaîne (comme le fait un appelant pressé) est compris", () => {
    const k = { anspruch: 24, genommen: 4, jahr: 2026, genommenJahre: { 2027: 6 } };
    expect(urlaubRestAnzeige(k, "2027-02-02T09:00:00", 24).wert).toBe(38);   // 30.10.2026 · K1 : 24 + 20 (reste 2026) − 6
  });
});

// ============================================================
//  ⑤ LE REPORT MORT NE RESSUSCITE PAS
// ============================================================
describe("Q22 affichage · le 30.03 se juge sur l'année ÉCRITE", () => {
  it("un Übertrag 2026 périmé ne revit pas parce que l'écran replie la poche", () => {
    const k = { anspruch: 24, genommen: 4, uebertrag: 3, jahr: 2026, genommenJahre: { 2027: 6 } };
    // Le défaut que ce banc gardait : l'Übertrag 3 (de 2025) revivant jusqu'au
    // 31.03.2027 — le solde dirait 21 (24 + 3 − 6). 30.10.2026 · K1 (18-H1) :
    // l'affichage passe à 2027 avec le report CALCULÉ du reste de 2026
    // (24 − 4 = 20), jamais avec l'ancien 3 : 24 + 20 − 6 = 38. Le 01.04 (QCM U2) : 38
    // sans avertissement, 18 avertissement inscrit (jours de poche NON datés : U3 n'en
    // consomme rien, comme aujourd'hui).
    expect(urlaubRestAnzeige(k, IM_JAHR_2027, 24).wert).not.toBe(21);
    expect(urlaubRestAnzeige(k, IM_JAHR_2027, 24).wert).toBe(38);
    expect(urlaubRestAnzeige(k, new Date("2027-04-01T09:00:00"), 24).wert).toBe(38);
    expect(urlaubRestAnzeige({ ...k, uebertragHinweise: { 2027: "2027-02-01" } }, new Date("2027-04-01T09:00:00"), 24).wert).toBe(18);
    expect(urlaubKontoAnzeige(k, IM_JAHR_2027).konto.uebertrag, "l'ancien 3 ne revit pas").toBe(20);
    expect(urlaubKontoAnzeige(k, IM_JAHR_2027).konto.jahr,
      "l'année affichée est celle du compte montré").toBe(2027);
  });
});

// ============================================================
//  ⑥ L'ÉCRAN LIT BIEN CETTE RÈGLE
// ============================================================
describe("Q22 affichage · le tableau général de l'onglet Urlaub applique la règle", () => {
  it("VerwaltungBereich.jsx importe et appelle `urlaubKontoAnzeige`", () => {
    expect(JSX, "la règle vient du module, elle n'est pas recopiée à l'écran")
      .toMatch(/import[\s\S]*urlaubKontoAnzeige[\s\S]*from "\.\.\/logic\.js"/);
    expect(JSX).toMatch(/urlaubKontoAnzeige\(kRoh,\s*now[,)]/);   // 30.10.2026 · K1 : + { standard, belegtDurch }
  });

  it("les cellules Anspruch/Genommen/Rest lisent le compte REPLIÉ, le formulaire le compte BRUT", () => {
    expect(JSX, "le compte replié alimente la ligne").toMatch(/const k = anzJahr\.konto;/);
    // `start(m)` — la porte du formulaire d'édition — lit le magasin, pas
    // l'affichage : on ne fait jamais SAISIR à un humain un chiffre replié.
    expect(JSX).toMatch(/const start = \(m\) => \{\s*\n\s*const k = vw\.urlaubKonto\[m\.id\]/);
  });

  it("la ligne NOMME le fait : un chiffre pas encore écrit se dit", () => {
    expect(JSX).toMatch(/anzJahr\.uebernommen > 0 && <span className="kf-chip"/);
    expect(JSX, "et la phrase passe par tt() — six langues").
      toMatch(/tt\("Aus dem Vorjahr zurückgelegte Tage/);
  });
});
