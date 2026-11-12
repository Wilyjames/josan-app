// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  AGENT R03 · 02.09.2026 — LA RETENUE QUI PAIE, ET LA RETENUE
//  QUI N'ARRIVE JAMAIS.
//
//  CE QUI L'A FAIT NAITRE. Le dossier R03 pose deux lois a sa rubrique
//  A5 (« dette a zero, dette NEGATIVE INTERDITE ») et a sa rubrique A11
//  (« chaque euro retenu a sa ligne, chaque ligne son euro, et la porte
//  DATEV 2000 lit exactement ce qui est ne ici »). La porte d'entree de
//  l'argent negatif est UNE seule fonction, `abzuegeJeMitarbeiter`
//  (`src/modules/lohn/logic.js:488`), et son garde tient en une ligne,
//  `logic.js:495` :
//
//      const b = +betrag || 0;
//      if (!n || !b) return;
//
//  `!b` ecarte le zero. Il n'ecarte PAS le negatif : −150 est vrai. Et
//  `!n` ecarte le nom vide — en SILENCE, sans une ligne nulle part.
//
//  Les deux trous ont chacun une source amont reelle :
//  · le negatif : une coupe corrigee (`abzuege: [{ betrag: -150 }]`), un
//    remboursement saisi dans le champ de la retenue ;
//  · le nom vide : `kraftstoff/repository.js:792` ecrit
//    `maName: maName || null` — le nom du Mitarbeiter est OPTIONNEL sur
//    un Lohnabzug, alors que `lohnabzugBestaetigen`
//    (`kraftstoff/repository.js:822`) remet le compte carburant a ZERO
//    et ecrit au Mitarbeiter « Dein Kraftstoff-Konto ist wieder
//    ausgeglichen » — sur la foi d'une retenue qui, elle, n'atteindra
//    jamais la paie.
//
//  CE QUI EST MESURE. Trois faits, jamais supposes : l'euro retenu par
//  `abzuegeJeMitarbeiter`, l'euro verse par `mitAbzuegen`, et le montant
//  de la ligne DATEV 2000 telle que `datevZeilen` l'ecrit. Rien d'autre.
//
//  ─────────────────────────────────────────────────────────────
//  02.09.2026 — CE QUE CE BANC EPINGLE DESORMAIS (vague 2, cluster lohn).
//
//  le propriétaire a tranche le 02.09 : « corrige les 245 ». Les deux defauts
//  ci-dessus ont ete repris un a un : leur SCENARIO ne naît pas. La
//  premisse est fausse chaque fois, par une garde EN AMONT de
//  `abzuegeJeMitarbeiter`. Le code de `logic.js` n'est donc PAS touche ;
//  les preuves deviennent des tests SAINS qui epinglent la garde reelle —
//  c'est elle qui doit tenir, et c'est sa disparition qui ouvrirait le trou.
//
//  ① LE NEGATIF n'a pas de source. Le tableau `abzuege` n'est ecrit que par
//    `antraege/repository.js#vorschussAbziehen`, qui passe d'abord par
//    `vorschussAbzugFehler` (`antraege/timeline.js`, interdit n°4) :
//    « Betrag muss größer als 0 sein », puis « mehr abziehen als offen ».
//    Cote carburant, `lohnabzugVorschlagen` refuse `!(schuld > 0)` et prend
//    `betrag: schuld` — jamais le nombre d'un operateur ; et
//    `lohnabzugBestaetigen` refuse encore `!(betrag > 0)`.
//
//  ② LE NOM VIDE n'a pas de source non plus. `maName: maName || null` est une
//    normalisation defensive : le seul appelant de production
//    (`kraftstoff/components/LeitstandBelege.jsx`) passe `maName: s.name`, et
//    `saldenListe` (`kraftstoff/logic.js`) ecrit `name: namen.get(maId) || maId`
//    — a defaut de nom, l'ID sert de repli, jamais le vide. Cote Vorschuss, la
//    seule porte de depot (`antraege/components/MaSonstigeAntraege.jsx`) passe
//    `name: me.name`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen, csvDatev } from "../logic.js";
import { vorschussAbzugFehler } from "../../antraege/timeline.js";

const MONAT = "2026-08";
const KS_REPO = readFileSync(new URL("../../kraftstoff/repository.js", import.meta.url), "utf8");
const KS_LOGIK = readFileSync(new URL("../../kraftstoff/logic.js", import.meta.url), "utf8");
const KS_LEITSTAND = readFileSync(
  new URL("../../kraftstoff/components/LeitstandBelege.jsx", import.meta.url), "utf8");
const MA_ANTRAEGE = readFileSync(
  new URL("../../antraege/components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");

/** Le Vorschuss tel qu'il se presente a la porte de la coupe : accorde,
 *  du au mois mesure, 300,00 EUR encore ouverts. */
const VORSCHUSS = () => ({ id: "v-1", typ: "vorschuss", status: "genehmigt",
  betrag: 300, abzugFaellig: MONAT, abzuege: [] });

/** Un homme, un mois, 1 000 EUR de brut. Le decor minimal du dossier. */
const RES = () => ({
  monat: MONAT,
  rows: [{ name: "Max Mustermann", count: 1, netMin: 480, grund: 1000, zuschlagSum: 0,
    brutto: 1000, bruttoGerundet: 1000, zuschlaege: {}, katJe: {} }],
  summe: { count: 1, netMin: 480, grund: 1000, zuschlagSum: 0, brutto: 1000,
    bruttoGerundet: 1000, mitarbeiter: 1 },
  rundung: "none",
});
const SD = { mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
  steuerklasse: 1 }], loehne: { "ma-1": { std: 20 } } };

describe("R03 · A5 — la dette negative que rien n'interdit", () => {
  it("SAIN · une retenue de zero euro n'entre pas dans le mois", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-0", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: 0 }] }],
      monat: MONAT,
    });
    expect(jeMa.size).toBe(0);
  });

  it("SAIN · une retenue positive sort en NEGATIF sous la Lohnart 2000", () => {
    const jeMa = new Map([["Max Mustermann", 150]]);
    const z = datevZeilen(mitAbzuegen(RES(), jeMa), SD).find((x) => x.lohnart === 2000);
    expect(z.betrag).toBe(-150);
  });

  // 02.09.2026 — SAIN (preuve retournee). Le negatif n'atteint jamais
  // `abzuege` : la SEULE porte qui ecrit ce tableau refuse le montant a
  // l'entree, par l'interdit n°4. C'est LA le garde-fou de l'argent — il se
  // mesure ici, en amont de la paie.
  it("SAIN · la porte du Vorschuss refuse une coupe de −150,00 EUR", () => {
    expect(vorschussAbzugFehler({ antrag: VORSCHUSS(), monat: MONAT, betragJetzt: -150 }))
      .toBe("Betrag muss größer als 0 sein");
    // Et le zero non plus ne passe pas : une coupe qui ne coupe rien n'existe pas.
    expect(vorschussAbzugFehler({ antrag: VORSCHUSS(), monat: MONAT, betragJetzt: 0 }))
      .toBe("Betrag muss größer als 0 sein");
  });

  // 02.09.2026 — SAIN (preuve retournee). Avec la seule retenue que la porte
  // laisse naitre — un montant POSITIF — le versement descend, il ne monte pas.
  it("SAIN · un mois a 1 000,00 EUR de brut ne verse jamais plus de 1 000,00 EUR", () => {
    expect(vorschussAbzugFehler({ antrag: VORSCHUSS(), monat: MONAT, betragJetzt: 150,
      aenderungsGrund: "Teilzahlung vereinbart" })).toBeNull();
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-1", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: 150 }] }],
      monat: MONAT,
    });
    const mit = mitAbzuegen(RES(), jeMa);
    expect(mit.rows[0].auszahlung).toBe(850);
    expect(mit.summe.auszahlung).toBeLessThanOrEqual(1000);
  });

  // 02.09.2026 — SAIN (preuve retournee). A11 : le seul montant qui atteint la
  // Lohnart 2000 vient de portes qui n'emettent que du positif, et `datevZeilen`
  // l'inverse UNE fois. Une ligne 2000 positive n'a donc pas de source — c'est
  // l'inversion, ici, qui doit rester vraie.
  it("SAIN · la ligne DATEV 2000 porte l'exact oppose de ce qui est retenu", () => {
    const jeMa = abzuegeJeMitarbeiter({
      kraftstoff: [{ id: "kz-1", status: "bestaetigt", monat: MONAT,
        maName: "Max Mustermann", betrag: 57.4 }],
      monat: MONAT,
    });
    const z = datevZeilen(mitAbzuegen(RES(), jeMa), SD).find((x) => x.lohnart === 2000);
    expect(z.betrag).toBe(-57.4);
    expect(z.bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
  });

  it("SAIN · le CSV DATEV du mois porte la retenue en NEGATIF, jamais en versement", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-1", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: 150 }] }],
      monat: MONAT,
    });
    const ligne = csvDatev(mitAbzuegen(RES(), jeMa), SD, null)
      .split(/\r?\n/).find((l) => l.includes(";2000;"));
    expect(ligne || "", ligne || "(aucune ligne 2000)").toMatch(/;-150,00;/);
    expect(ligne || "").not.toMatch(/;150,00;/);
  });

  // 02.09.2026 — SAIN (preuve retournee). Cote carburant, le montant n'est
  // jamais saisi : il EST la dette du compte, et deux portes verifient qu'elle
  // est strictement positive — a la proposition, puis a la confirmation.
  it("SAIN · la porte carburant n'emet jamais une retenue negative", () => {
    expect(KS_REPO, "proposer : rien a couper sans dette ouverte")
      .toContain("if (!(schuld > 0)) throw new Error(\"Keine offene Differenz");
    expect(KS_REPO, "le montant propose EST la dette, pas un nombre saisi")
      .toContain("betrag: schuld,");
    expect(KS_REPO, "confirmer : la dette du moment est verifiee une seconde fois")
      .toContain("if (!(betrag > 0)) throw new Error(\"Keine offene Differenz mehr");
  });
});

describe("R03 · A2 — la retenue confirmee qui n'atteint jamais la paie", () => {
  // CHAINE — le nom du Mitarbeiter est OPTIONNEL a la naissance du Lohnabzug.
  it("KETTE · `lohnabzugVorschlagen` accepte un Lohnabzug SANS nom", () => {
    expect(KS_REPO).toContain("maName: maName || null");
  });

  // CHAINE — et sa confirmation remet pourtant le compte a zero.
  it("KETTE · `lohnabzugBestaetigen` ecrit l'Ausgleich et annonce le compte a zero", () => {
    expect(KS_REPO).toContain('grund: "lohnabzug"');
    expect(KS_REPO).toContain("Dein Kraftstoff-Konto ist wieder ausgeglichen");
  });

  it("SAIN · avec son nom, la retenue carburant confirmee arrive bien dans le mois", () => {
    const jeMa = abzuegeJeMitarbeiter({
      kraftstoff: [{ id: "kz-1", status: "bestaetigt", monat: MONAT,
        maName: "Max Mustermann", betrag: 57.4 }],
      monat: MONAT,
    });
    expect(jeMa.get("Max Mustermann")).toBe(57.4);
  });

  // 02.09.2026 — SAIN (preuve retournee). Le Lohnabzug sans nom n'est pas un
  // etat que l'application sait produire : le nom vient de `saldenListe`, qui
  // retombe sur l'ID plutot que sur le vide, et le seul appelant de production
  // le transmet. C'est ce repli-la qui tient la chaine Kraftstoff → Lohn.
  it("SAIN · la porte carburant ne propose jamais une retenue sans nom", () => {
    expect(KS_LOGIK, "a defaut de nom, l'ID sert de repli — jamais le vide")
      .toContain("name: namen.get(maId) || maId");
    expect(KS_LEITSTAND, "le seul appelant de production transmet ce nom")
      .toContain("lohnabzugVorschlagen({ maId: s.maId, maName: s.name");
  });

  // 02.09.2026 — SAIN (preuve retournee). Meme chose cote Vorschuss : la seule
  // porte de depot d'un Antrag porte le nom du Mitarbeiter connecte, et l'avance
  // coupee sous ce nom arrive bien dans le mois de paie.
  it("SAIN · l'avance deposee porte le nom du Mitarbeiter, et sa coupe arrive au Lohn", () => {
    expect(MA_ANTRAEGE, "le depot nomme toujours son auteur")
      .toContain("mitarbeiterId: me.id, name: me.name");
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-2", typ: "vorschuss", name: "Max Mustermann", mitarbeiterId: "ma-1",
        status: "abgezogen", abzugMonat: MONAT, betrag: 300 }],
      monat: MONAT,
    });
    expect(jeMa.get("Max Mustermann")).toBe(300);
  });
});
