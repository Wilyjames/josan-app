// ============================================================
//  n°242 — L'INCERTITUDE DE L'OCR N'ARRIVAIT PAS JUSQU'À CELUI QUI DÉCIDE
//
//  Bloc 16 : « L'OCR doit pouvoir analyser : plusieurs PDF ; plusieurs pages ;
//  plusieurs tickets dans le même PDF ; les documents Multitank ; plusieurs
//  montants différents. » — et PLAN-V2 §2.3 : le montant lu est un VORSCHLAG,
//  jamais un arbitre ; la saisie humaine fait foi.
//
//  Mesuré à l'écran le 18.08 (TEST 55), trois PDF sur une même demande :
//    · l'écran du MITARBEITER disait « 🔍 Erkannt: 7,00 € (4 Tickets) » PUIS
//      « ⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen »,
//      et nommait les trois montants d'une page Multitank ;
//    · l'écran de la PRÜFUNG — celui qui porte le bouton « 🔍 OCR übernehmen
//      (7,00 €) », celui qui décide du montant payé — n'en disait RIEN.
//
//  Le Mitarbeiter, qui n'arbitre pas, était averti. Le gestionnaire, qui
//  arbitre, ne l'était pas. `ungeleseneDateien` était calculé au dépôt et
//  mourait dans l'état d'un composant : jamais enregistré sur le Beleg, donc
//  jamais lisible en aval.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. Le commentaire d'`ocr.js`
//  nommait pourtant le risque et sa victime : « le Tank-Manager pouvait la
//  reprendre telle quelle (belegPruefen · ocrUebernommen) ». Le garde-fou
//  avait été posé du seul côté qui ne décide rien.
//
//  DEUX ÉTAGES :
//    UNIT   — `ocrLuecken`, la règle propre du module par sa surface exportée.
//    KETTE  — les VRAIS modules voisins, dans les deux sens :
//             AMONT   lecture OCR réelle (ocrFelderAusText → ungeleseneDateien)
//                     → belegEinreichen : la mesure survit au dépôt ;
//             AVAL    belegEinreichen → notifications (le gestionnaire est
//                     appelé) → nachPhasen (la file qu'il lit) → ocrLuecken,
//                     puis belegPruefen(ocrUebernommen) : la lecture partielle
//                     devient de l'argent sur le compte du Mitarbeiter.
//
//  Les valeurs attendues viennent des justificatifs joués en production
//  (3,00 € + 2,00 € + 2,00 € = 7,00 €), pas de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { ocrFelderAusText, ocrLuecken, nachPhasen, saldenListe } from "../logic.js";
import { ungeleseneDateien } from "../ocr.js";

const BOB = { id: "ma-bob", name: "Bob Muster" };

// --- Les trois justificatifs joués à l'écran, en TEXTE (ce que l'OCR lit). --
const BELEG_A = {
  name: "P-T55-beleg-A-aral.pdf",
  seiten: ["ARAL TANKSTELLE HERNE\nBeleg Nr. 445120\nDatum 12.08.2026\n"
    + "DIESEL 1,95 L\nKennzeichen HER-JS 214\nSUMME EUR 3,00"],
};
const BELEG_B = {
  name: "P-T55-beleg-B-zwei-tankungen.pdf",
  seiten: [
    "SHELL AUTOHOF\nTicket Nr 778901\nDatum 13.08.2026\nSUPER E10 1,30 L\nSUMME EUR 2,00",
    // UN justificatif, PLUSIEURS pleins : deux Tankungen + leur total.
    "SHELL AUTOHOF MULTITANK\nTicket Nr 778902\nDatum 13.08.2026\n"
    + "Tankung 1 DIESEL 0,78 L\nBetrag EUR 1,20\nTankung 2 DIESEL 0,52 L\n"
    + "Betrag EUR 0,80\nGESAMT EUR 2,00",
  ],
};
const BELEG_C = { // impression effacée : plus un seul chiffre de montant
  name: "P-T55-beleg-C-unleserlich.pdf",
  seiten: ["TANKSTELLE\nBELEG\nDATUM\nSUMME EUR\nxxxxxxxxxxxx"],
};

/** Le chemin RÉEL de la lecture : chaque page passe par l'extraction du
 *  module, une page = un ticket (la règle de `erkenneDateien`). */
function lies(dateien) {
  const tickets = [];
  for (const d of dateien)
    d.seiten.forEach((txt, i) => {
      const felder = ocrFelderAusText(txt);
      if (felder.betrag == null && !felder.betraege.length && d.seiten.length > 1) return;
      tickets.push({ datei: d.name, seite: d.seiten.length > 1 ? i + 1 : 1, ...felder });
    });
  const gelesen = tickets.map((t) => t.betrag).filter((x) => x != null);
  const summe = gelesen.length
    ? Math.round(gelesen.reduce((s, x) => s + x, 0) * 100) / 100 : null;
  return { tickets, summe,
    nichtGelesen: ungeleseneDateien(dateien.map((d) => ({ name: d.name })), tickets) };
}

/** Demande → 7,00 € versés → dépôt du Beleg avec ses trois justificatifs. */
async function reichEin({ dateien, belegBetrag = 7 }) {
  const a = await kraftstoffRepository.einreichen({
    maId: BOB.id, name: BOB.name, zielAdresse: "Speyer", km: 53.9, betragGeschaetzt: 8.62 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 7, notiz: "P-T55", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(BOB.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  const r = lies(dateien);
  await kraftstoffRepository.belegEinreichen({
    maId: BOB.id, transaktionId: tx.id,
    dateiId: "f-1", dateiIds: ["f-2", "f-3"].slice(0, dateien.length - 1),
    belegBetrag, ocrBetrag: r.summe, ocrTickets: r.tickets, ocrNichtGelesen: r.nichtGelesen });
  return { anfrageId: a.id, gelesen: r };
}

const belegVon = async () => {
  const u = await kraftstoffRepository.uebersicht(BOB.id);
  return u.anfragen.map((x) => x.beleg).find(Boolean);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ------------------------------------------------------------------
//  UNIT — la règle propre du module par sa surface exportée
// ------------------------------------------------------------------
describe("UNIT — ce que l'OCR n'a pas su trancher se dit, et se dit en entier", () => {
  it("nomme le fichier dont aucun montant n'a pu être lu", () => {
    const l = ocrLuecken({
      ocrBetrag: 7,
      ocrTickets: [{ datei: "a.pdf", betrag: 3 }, { datei: "c.pdf", betrag: null }],
      ocrNichtGelesen: [{ datei: "c.pdf", ticket: true }],
    });
    expect(l.dateien).toEqual([{ datei: "c.pdf", ticket: true }]);
  });

  it("distingue le fichier LU-SANS-MONTANT du fichier qui n'a rien produit du tout", () => {
    const l = ocrLuecken({
      ocrTickets: [{ datei: "a.pdf", betrag: 3 }],
      ocrNichtGelesen: [{ datei: "c.pdf", ticket: true }, { datei: "d.pdf", ticket: false }],
    });
    expect(l.dateien).toEqual([
      { datei: "c.pdf", ticket: true },
      { datei: "d.pdf", ticket: false },
    ]);
  });

  it("se tait quand tout a été lu — un avertissement permanent n'avertit plus", () => {
    const l = ocrLuecken({
      ocrTickets: [{ datei: "a.pdf", betrag: 3 }, { datei: "b.pdf", betrag: 4 }],
      ocrNichtGelesen: [],
    });
    expect(l.dateien).toEqual([]);
    expect(l.mehrfach).toEqual([]);
  });

  it("nomme les PLUSIEURS montants d'une même page, avec son fichier et sa page", () => {
    const l = ocrLuecken({
      ocrTickets: [
        { datei: "b.pdf", seite: 1, betrag: 2, betraege: [2] },
        { datei: "b.pdf", seite: 2, betrag: 2, betraege: [1.2, 0.8, 2] },
      ],
    });
    expect(l.mehrfach).toEqual([{ datei: "b.pdf", seite: 2, betraege: [1.2, 0.8, 2] }]);
  });

  it("un Beleg d'AVANT ce champ : ce qui se déduit se déduit, ce qui ne se déduit pas se tait", () => {
    // Pas de `ocrNichtGelesen` : les tickets sans montant restent déductibles…
    const alt = ocrLuecken({
      ocrTickets: [{ datei: "a.pdf", betrag: 3 }, { datei: "c.pdf", betrag: null }],
    });
    expect(alt.dateien).toEqual([{ datei: "c.pdf", ticket: true }]);
    // …mais un fichier qui n'a produit AUCUN ticket est invisible : on ne
    // fabrique pas une certitude qu'on n'a pas.
    const stumm = ocrLuecken({ ocrTickets: [{ datei: "a.pdf", betrag: 3 }] });
    expect(stumm.dateien).toEqual([]);
  });

  it("un fichier reste LU dès qu'UNE de ses pages porte un montant", () => {
    const l = ocrLuecken({
      ocrTickets: [
        { datei: "b.pdf", seite: 1, betrag: 2 },
        { datei: "b.pdf", seite: 2, betrag: null },
      ],
    });
    expect(l.dateien).toEqual([]);
  });

  it("un Beleg sans OCR du tout ne raconte rien", () => {
    expect(ocrLuecken(null)).toEqual({ dateien: [], mehrfach: [] });
    expect(ocrLuecken({ belegBetrag: 7 })).toEqual({ dateien: [], mehrfach: [] });
  });
});

// ------------------------------------------------------------------
//  KETTE ① — AMONT : la lecture réelle → le dépôt. La mesure survit.
// ------------------------------------------------------------------
describe("KETTE amont — ce que la lecture a mesuré arrive intact sur le Beleg", () => {
  it("trois justificatifs, quatre tickets, 7,00 € — et le fichier illisible nommé", async () => {
    const { gelesen } = await reichEin({ dateien: [BELEG_A, BELEG_B, BELEG_C] });
    // La lecture elle-même, par le vrai extracteur du module.
    expect(gelesen.summe).toBe(7);
    expect(gelesen.tickets).toHaveLength(4);
    expect(gelesen.nichtGelesen).toEqual([{ datei: BELEG_C.name, ticket: true }]);

    // Le dépôt garde TOUT : les fichiers, les tickets, et ce qui manque.
    const b = await belegVon();
    expect(b.dateien).toEqual(["f-1", "f-2", "f-3"]);
    expect(b.ocrBetrag).toBe(7);
    expect(b.ocrTickets).toHaveLength(4);
    expect(b.ocrNichtGelesen).toEqual([{ datei: BELEG_C.name, ticket: true }]);
  });

  it("le total d'une page Multitank est retenu SANS additionner ses parts", async () => {
    const { gelesen } = await reichEin({ dateien: [BELEG_B] });
    const s2 = gelesen.tickets.find((t) => t.seite === 2);
    // 1,20 + 0,80 + le total 2,00 sont tous lus…
    expect(s2.betraege).toEqual([1.2, 0.8, 2]);
    // …mais le ticket vaut 2,00 €, pas 4,00 €.
    expect(s2.betrag).toBe(2);
    expect(gelesen.summe).toBe(4); // page 1 (2,00) + page 2 (2,00)
  });

  it("la somme lue ne compte QUE ce qui a été lu — jamais un zéro inventé", async () => {
    const sansC = await reichEin({ dateien: [BELEG_A, BELEG_B] });
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); _resetDemo();
    const avecC = await reichEin({ dateien: [BELEG_A, BELEG_B, BELEG_C] });
    // Le fichier illisible n'ajoute rien et n'enlève rien au chiffre…
    expect(avecC.gelesen.summe).toBe(sansC.gelesen.summe);
    // …il ajoute UNE phrase.
    expect(sansC.gelesen.nichtGelesen).toEqual([]);
    expect(avecC.gelesen.nichtGelesen).toHaveLength(1);
  });
});

// ------------------------------------------------------------------
//  KETTE ② — AVAL : le gestionnaire est appelé, lit la file, et décide.
// ------------------------------------------------------------------
describe("KETTE aval — l'écran qui décide reçoit l'incertitude, pas seulement le chiffre", () => {
  it("le dépôt appelle le gestionnaire, et la file le pose devant la Prüfung", async () => {
    await reichEin({ dateien: [BELEG_A, BELEG_B, BELEG_C] });

    // Kraftstoff → Notifications : le gestionnaire est convoqué.
    const an = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    const ruf = an.filter((n) => /Tankbeleg eingereicht/i.test((n.titel || "") + " " + (n.text || "")));
    expect(ruf).toHaveLength(1);
    expect(ruf[0].text).toContain("7,00");

    // Kraftstoff → la file que LeitstandBelege rend.
    const lt = await kraftstoffRepository.leitstand();
    const phasen = nachPhasen(lt.anfragen);
    expect(phasen.beleg_erhalten).toHaveLength(1);

    // …et sur cette carte, ce que l'OCR n'a pas su trancher.
    const l = ocrLuecken(phasen.beleg_erhalten[0].beleg);
    expect(l.dateien).toEqual([{ datei: BELEG_C.name, ticket: true }]);
    expect(l.mehrfach).toEqual([
      { datei: BELEG_B.name, seite: 2, betraege: [1.2, 0.8, 2] },
    ]);
  });

  it("reprendre le chiffre lu est un ACTE D'ARGENT — l'écran doit donc dire sur quoi il est muet", async () => {
    // Le Beleg est déposé à 9,00 € par le Mitarbeiter ; l'OCR n'a lu que 7,00 €
    // (un des trois justificatifs est illisible). Le gestionnaire reprend l'OCR.
    await reichEin({ dateien: [BELEG_A, BELEG_B, BELEG_C], belegBetrag: 9 });
    const avant = await belegVon();
    expect(avant.belegBetrag).toBe(9);

    const lt = await kraftstoffRepository.leitstand();
    const karte = nachPhasen(lt.anfragen).beleg_erhalten[0];
    // Ce que l'écran DOIT montrer à ce moment précis.
    expect(ocrLuecken(karte.beleg).dateien).toHaveLength(1);

    await kraftstoffRepository.belegPruefen({
      belegId: karte.beleg.id, ocrUebernommen: true, bearbeiter: "Kraftstoff-Manager" });

    // Le chiffre partiel est devenu le montant retenu : les 9,00 € déclarés
    // par l'homme ont cédé à 7,00 € lus sur deux justificatifs sur trois.
    const nach = await belegVon();
    expect(nach.belegBetrag).toBe(7);
    expect(nach.ocrStatus).toBe("uebernommen");

    // Kraftstoff → le compte du Mitarbeiter : la dette née de la reprise.
    const lt2 = await kraftstoffRepository.leitstand();
    const konto = saldenListe(lt2).find((s) => s.maId === BOB.id);
    expect(konto.saldo).toBe(0); // 7,00 € retenus = 7,00 € versés
    // Le geste a bien porté sur l'argent : il aurait creusé le compte si le
    // chiffre lu avait été plus bas que le versé.
    expect(nach.verbuchtDifferenz).toBe(0);
  });

  it("un chiffre lu SOUS le versé creuse le compte — d'où l'exigence de nommer les trous", async () => {
    // Seul le justificatif illisible et le petit : l'OCR ne lit que 3,00 €.
    await reichEin({ dateien: [BELEG_A, BELEG_C], belegBetrag: 7 });
    const lt = await kraftstoffRepository.leitstand();
    const karte = nachPhasen(lt.anfragen).beleg_erhalten[0];
    expect(karte.beleg.ocrBetrag).toBe(3);
    expect(ocrLuecken(karte.beleg).dateien).toEqual([{ datei: BELEG_C.name, ticket: true }]);

    await kraftstoffRepository.belegPruefen({
      belegId: karte.beleg.id, ocrUebernommen: true, bearbeiter: "Kraftstoff-Manager" });

    const lt2 = await kraftstoffRepository.leitstand();
    const konto = saldenListe(lt2).find((s) => s.maId === BOB.id);
    // 3,00 € retenus contre 7,00 € versés : l'homme doit 4,00 € — décidés sur
    // une lecture dont un tiers manquait, et que l'écran taisait.
    expect(konto.saldo).toBe(-4);
  });

  it("tout lisible : l'écran de décision ne porte AUCUN avertissement", async () => {
    await reichEin({ dateien: [BELEG_A, BELEG_B] });
    const lt = await kraftstoffRepository.leitstand();
    const karte = nachPhasen(lt.anfragen).beleg_erhalten[0];
    const l = ocrLuecken(karte.beleg);
    expect(l.dateien).toEqual([]);
    // …mais les montants multiples d'une page Multitank restent nommés :
    // ce n'est pas une alerte, c'est ce sur quoi il tranche.
    expect(l.mehrfach).toHaveLength(1);
  });
});
