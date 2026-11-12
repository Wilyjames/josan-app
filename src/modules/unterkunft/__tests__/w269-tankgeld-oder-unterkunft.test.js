// ============================================================
//  WORTLAUT 269 — TANKGELD ODER UNTERKUNFT (le message de la Chefin, 30.09).
//
//  « Si vous voyez qu'on a planifié quelqu'un et qu'il vous demande déjà
//    pour le Tank : 2 jours 150 €, 3 jours 200 ou 250 €, 4 jours 350 €, ça
//    doit attirer votre attention. »
//  « lui prendre une Unterkunft et lui donner seulement le Tank pour
//    l'aller au début et le retour à la fin »
//  « Ce contrôle doit être fait avant de se mettre à überweisen »
//  « Un Mitarbeiter ne peut pas conduire du lundi au dimanche, chaque jour »
//
//  Les valeurs attendues viennent de SES exemples, jamais de l'implémentation.
//
//  DEUX ÉTAGES :
//    UNIT  — la logique pure de `tankgeld.js` : alerte, comparaison, prix de
//            bascule, repos, lit déjà là, contrôle et sa trace ;
//    KETTE — la vraie porte `unterkunftEntscheidungRepository` (la décision
//            de la Dispo relue par la Prüfung) et la vraie carte du Leitstand
//            Kraftstoff, peinte avec le plan.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  tankUnterkunftPruefung, tankVergleich, tankDerWoche, tankProTagAusVerlauf, tankParameter,
  tankParameterMarken, pruefungFehlt, pruefungNotiz, PRUEFUNG_ERGEBNISSE, TANK_PRUEFUNG_STANDARD,
} from "../tankgeld.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import LeitstandAnfragen from "../../kraftstoff/components/LeitstandAnfragen.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const MA = { id: "p-269-ma", name: "P-269-MITARBEITER" };
const BS = "P-269-BAUSTELLE";
const TAG = "p269kw41";
// Semaine du lundi 05.10.2099 : loin dans le futur, aucun mois clos ne mord.
const MONTAG = "2099-10-05T12:00:00";
const ISO = ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09", "2099-10-10", "2099-10-11"];

/** Une semaine du plan : l'homme planifié les jours `tage` (0 = lundi). */
function woche(tage, { uhrzeit = "07:00 - 16:00", status = "" } = {}) {
  const titles = Array(7).fill("");
  const days = Array(7).fill(null).map(() => ({ status, uhrzeit }));
  const perDay = Array(7).fill(null);
  for (const d of tage) { titles[d] = BS; perDay[d] = { gemeldet: MA.name }; }
  return { tag: TAG, monday: MONTAG, blocks: [{ titles, days, pers: [{ perDay }] }] };
}

/** Une demande de Tank pour le jour `d`, sur la Schicht du plan. */
const anfrage = (d, betrag, o = {}) => ({
  id: `a${d}`, maId: MA.id, name: MA.name, status: "angenommen",
  schichtId: `${TAG}_0_${d}_0`, schichtInfo: { baustelle: BS },
  betragVorschlag: betrag, betragFreigegeben: betrag, hinRueck: true, kmBerechnet: 480,
  createdAt: ISO[d] + "T06:00:00.000Z", ...o,
});

describe("269 · UNIT — l'alerte, sur les exemples de la Chefin", () => {
  it("① « 4 jours 350 € » avec cinq jours planifiés : l'alerte est dringend et le calcul se lit", () => {
    const weeks = [woche([0, 1, 2, 3, 4])];
    const anfragen = [anfrage(0, 87.5), anfrage(1, 87.5), anfrage(2, 87.5),
      anfrage(3, 87.5, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[3], anfragen, weeks });
    expect(p.aktiv).toBe(true);
    expect(p.tank.summe).toBe(350);
    expect(p.tank.tage).toBe(4);
    expect(p.tank.proTag, "ce que coûtent UN aller et UN retour").toBe(87.5);
    expect(p.plan.tage).toBe(5);
    expect(p.plan.quelle).toBe("plan");
    // Tous les jours aller-retour : 5 × 87,50 = 437,50 € ; « 400 ou 500 € de
    // Tank pour un Mitarbeiter en une semaine » : c'est le cas dringend.
    expect(p.vergleich.pendelnEuro).toBe(437.5);
    expect(p.stufe).toBe("hoch");
    // Avec une Unterkunft : seulement l'aller du début et le retour de la fin.
    expect(p.vergleich.anAbreiseEuro).toBe(87.5);
    expect(p.vergleich.lohntBisEuro).toBe(350);
    expect(p.vergleich.naechte.naechte).toBe(4);
    expect(p.vergleich.lohntBisProNacht).toBe(87.5);
    expect(p.gruende.join(" | ")).toContain("Tank diese Woche: 350,00 € für 4 Tag(e)");
    expect(p.gruende.join(" | ")).toContain("Eine Unterkunft lohnt sich bis 350,00 €");
  });

  it("② « 2 jours 150 € » : cela doit attirer l'attention, sans être encore dringend", () => {
    const weeks = [woche([0, 1])];
    const anfragen = [anfrage(0, 75), anfrage(1, 75, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks });
    expect(p.aktiv).toBe(true);
    expect(p.stufe).toBe("hinweis");
    expect(p.tank.summe).toBe(150);
    expect(p.vergleich.lohntBisEuro, "2 × 75 − 75").toBe(75);
    expect(p.vergleich.naechte.naechte).toBe(1);
  });

  it("③ « 3 jours 250 € » : l'alerte s'allume aussi", () => {
    const weeks = [woche([0, 1, 2])];
    const anfragen = [anfrage(0, 83.33), anfrage(1, 83.33), anfrage(2, 83.34, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[2], anfragen, weeks });
    expect(p.aktiv).toBe(true);
    expect(p.tank.summe).toBe(250);
  });

  it("④ l'exemple de la Chefin : « une Unterkunft pour 5 jours à 250 € » contre la route tous les jours", () => {
    const v = tankVergleich({ proTag: 100, planTage: 5, unterkunftEuro: 250 });
    // 5 × 100 = 500 € (« 500 € de Tank en une semaine ») contre 250 € + un
    // aller-retour de 100 € : 150 € d'économie, et un homme qui se repose.
    expect(v.pendelnEuro).toBe(500);
    expect(v.ersparnisEuro).toBe(150);
    expect(v.formel).toContain("nur Hin am Anfang und Zurück am Ende");
  });

  it("⑤ un seul jour, ou un petit montant : pas d'alerte ; un refus et une Besonderheit ne comptent pas", () => {
    const weeks = [woche([0])];
    const un = [anfrage(0, 90, { status: "eingereicht" })];
    expect(tankUnterkunftPruefung({ anfrage: un[0], anfragen: un, weeks }).aktiv).toBe(false);
    const w2 = [woche([0, 1])];
    const mit = [anfrage(0, 75, { status: "abgelehnt" }),
      anfrage(1, 75, { id: "b1", besonderheit: true, schichtId: null }),
      anfrage(1, 40, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: mit[2], anfragen: mit, weeks: w2 });
    expect(p.tank.summe, "ni le refus ni la course matériel").toBe(40);
    expect(p.aktiv, "2 × 40 = 80 € restent sous 150 €").toBe(false);
  });

  it("⑥ aucune valeur inventée : sans Tank connu, pas de chiffre de comparaison", () => {
    const v = tankVergleich({ proTag: null, planTage: 5 });
    expect(v.bekannt).toBe(false);
    expect(v.pendelnEuro).toBeNull();
    expect(v.lohntBisEuro).toBeNull();
    expect(tankUnterkunftPruefung({ anfrage: null }).aktiv).toBe(false);
  });

  it("⑦ un jour annulé au plan ne se compte pas comme un jour de route", () => {
    const w = woche([0, 1, 2]);
    w.blocks[0].days[2].status = "Storniert";
    const anfragen = [anfrage(0, 75), anfrage(1, 75, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks: [w] });
    expect(p.plan.tage).toBe(2);
  });
});

describe("269 · UNIT — le repos, et le lit déjà là", () => {
  it("⑧ « du lundi au dimanche, chaque jour » : une raison en soi, même quand l'argent ne tranche pas", () => {
    const weeks = [woche([0, 1, 2, 3, 4, 5, 6])];
    const anfragen = [anfrage(0, 10), anfrage(1, 10, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks });
    expect(p.ruhe.tageInFolge).toBe(7);
    expect(p.ruhe.hinweis).toBe(true);
    expect(p.ruhe.ganzeWoche).toBe(true);
    expect(p.aktiv).toBe(true);
    expect(p.stufe).toBe("hoch");
    expect(p.gruende.join(" | ")).toContain("von Montag bis Sonntag");
  });

  it("⑨ un lit déjà là et du Tank chaque jour : une contradiction, dite en premier", () => {
    const weeks = [woche([0, 1, 2])];
    // 2 × 90 € : le Tank d'un aller-retour vers le domicile, pas un trajet local.
    const anfragen = [anfrage(0, 90), anfrage(1, 90, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks,
      unterkunftVorhanden: { id: "u1", name: "P-269-HAUS" } });
    expect(p.widerspruch).toBe(true);
    expect(p.stufe).toBe("hoch");
    expect(p.gruende[0]).toContain("Unterkunft vorhanden (P-269-HAUS)");
    expect(p.ruhe.hinweis, "il dort sur place : pas de repos manqué").toBe(false);
  });

  it("⑨ bis (revue du 30.09) : logé, deux petits trajets locaux ne sont PAS une contradiction", () => {
    const weeks = [woche([0, 1, 2])];
    const anfragen = [anfrage(0, 12), anfrage(1, 12, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks,
      unterkunftVorhanden: { id: "u1", name: "P-269-HAUS" } });
    expect(p.widerspruch).toBe(false);
    expect(p.aktiv, "le concept prévoit les « Lokale Fahrten »").toBe(false);
  });

  it("⑩ la Schicht de nuit dort le jour suivant : N jours = N nuits", () => {
    const weeks = [woche([0, 1, 2], { uhrzeit: "20:00 - 06:00" })];
    const anfragen = [anfrage(0, 80), anfrage(1, 80), anfrage(2, 80, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[2], anfragen, weeks });
    expect(p.vergleich.naechte.naechte).toBe(3);
  });
});

describe("269 · UNIT — le contrôle AVANT l'Überweisung, et sa trace", () => {
  const weeks = [woche([0, 1, 2, 3, 4])];
  const anfragen = [anfrage(0, 87.5), anfrage(1, 87.5), anfrage(2, 87.5), anfrage(3, 87.5, { status: "eingereicht" })];

  it("⑪ l'alerte allumée, la Freigabe attend qu'on ait regardé ; n'importe laquelle des réponses suffit", () => {
    const p = tankUnterkunftPruefung({ anfrage: anfragen[3], anfragen, weeks });
    expect(pruefungFehlt(p, "")).toContain("Tankgeld oder Unterkunft");
    for (const o of PRUEFUNG_ERGEBNISSE) expect(pruefungFehlt(p, o.key)).toBeNull();
  });

  it("⑫ la réponse entre dans la Notiz de Freigabe, donc au Verlauf, avec le nom de qui libère", () => {
    expect(pruefungNotiz("einmalig", "Nachtschicht kurzfristig"))
      .toBe("[Unterkunft-Prüfung: Geprüft: kurzfristig oder einmalig, eine Unterkunft lohnt nicht] Nachtschicht kurzfristig");
    expect(pruefungNotiz("", "nur Notiz"), "sans contrôle, la Notiz reste la Notiz").toBe("nur Notiz");
  });

  it("⑬ pas d'alerte, pas de contrôle exigé", () => {
    const un = [anfrage(0, 90, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: un[0], anfragen: un, weeks: [woche([0])] });
    expect(pruefungFehlt(p, "")).toBeNull();
  });

  it("⑭ les seuils sont les exemples de la Chefin, tranchés par le propriétaire (Wortlaut 273) ; JOSAN peut les changer", () => {
    expect(TANK_PRUEFUNG_STANDARD.tankAufmerksamkeitAbEuro).toBe(150);
    expect(TANK_PRUEFUNG_STANDARD.tankAufmerksamkeitAbTagen).toBe(2);
    // Wortlaut 273 ① : « Ils ne portent plus la marque Vorschlag ».
    expect(tankParameterMarken(null).every((m) => m.marke === "bestaetigt")).toBe(true);
    expect(tankParameterMarken(null)[0].text).toBe("Entschieden von le propriétaire am 30.09.2026 (Wortlaut 273)");
    const regeln = { tankAufmerksamkeitAbEuro: 500, bestaetigtAm: "2099-10-01", bestaetigtVon: "P-269-GF" };
    expect(tankParameter(regeln).tankAufmerksamkeitAbEuro).toBe(500);
    expect(tankParameterMarken(regeln)[0].text).toContain("P-269-GF");
    const zwei = [anfrage(0, 75), anfrage(1, 75, { status: "eingereicht" })];
    expect(tankUnterkunftPruefung({ anfrage: zwei[1], anfragen: zwei, weeks: [woche([0, 1])], regeln }).aktiv).toBe(false);
  });

  it("⑮ avant le Plan : le Tank d'un jour s'apprend des demandes passées, par homme et par Baustelle", () => {
    const v = tankProTagAusVerlauf({ anfragen, weeks, maId: MA.id, maName: MA.name, baustelle: BS });
    expect(v.proTag).toBe(87.5);
    expect(v.tage).toBe(4);
    expect(tankProTagAusVerlauf({ anfragen, weeks, maId: MA.id, maName: MA.name, baustelle: "ANDERE" }).proTag).toBeNull();
    const w = tankDerWoche({ anfragen, weeks, maId: MA.id, maName: MA.name, baustelle: BS, tagIso: ISO[0] });
    expect(w.km).toBe(1920);
  });
});

describe("269 · KETTE — les vraies portes et la vraie carte", () => {
  it("⑯ la Dispo a déjà choisi la route à la planification : la vraie décision relue, le contrôle n'est pas redemandé", async () => {
    await unterkunftEntscheidungRepository.entscheidungFesthalten({
      mitarbeiterId: MA.id, mitarbeiterName: MA.name, baustelle: BS,
      von: ISO[0], bis: ISO[4], wahl: "fahrt", entschiedenVon: "P-269-DISPO",
    }, "P-269-DISPO");
    const [e] = await unterkunftEntscheidungRepository.liste();
    const weeks = [woche([0, 1, 2, 3, 4])];
    const anfragen = [anfrage(0, 87.5), anfrage(1, 87.5, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks, entscheidung: e });
    expect(p.aktiv, "l'alerte reste visible").toBe(true);
    expect(p.geprueft.wahl).toBe("fahrt");
    expect(p.geprueft.von).toBe("P-269-DISPO");
    expect(pruefungFehlt(p, "")).toBeNull();
  });

  const lt = (anfragen) => ({ laedt: false, anfragen,
    anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} });

  // ============================================================
  //  BUGS-947 L13 — LE DECOR VIVAIT DE LA TOLERANCE DE LA SOURCE.
  //
  //  Ces deux cas rendaient `LeitstandAnfragen` SANS `unterkunftKontext`.
  //  Cela marchait par accident : `pruefungVon` lisait alors `uk.unterkuenfte`
  //  a `undefined` comme « pas de lit » et `uk.entscheidungen` comme une liste
  //  vide — donc la Pruefung se prononcait quand meme, et la carte s affichait.
  //
  //  La maison a depuis referme ce trou (S146-6) : « pas encore lu » n est pas
  //  « rien », et une Pruefung sans ses deux sources ne se prononce plus.
  //  `KraftstoffLeitstand` passe en effet `null` tant que les lectures ne sont
  //  pas abouties, et de vrais tableaux ensuite. Le decor doit dire la meme
  //  chose : les deux listes SONT lues, et elles sont vides — c est exactement
  //  l etat que ces deux cas veulent peindre (aucun lit, aucune decision).
  //  Rien n est relache ici : la carte reste jugee sur ce qu elle affiche.
  // ============================================================
  const UK_GELESEN_LEER = { unterkuenfte: [], entscheidungen: [], regeln: null };

  it("⑰ la carte du Leitstand montre l'alerte et le compte d'en-tête, là où l'argent part", () => {
    const weeks = [woche([0, 1, 2, 3, 4])];
    const anfragen = [anfrage(0, 87.5), anfrage(1, 87.5), anfrage(2, 87.5),
      anfrage(3, 87.5, { status: "eingereicht", revisionen: [] })];
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(anfragen), fahrzeuge: [], toast: null, weeks, drole: "kraftstoff",
        unterkunftKontext: UK_GELESEN_LEER }));
    expect(html).toContain('data-anker="kraftstoff.anfrage.unterkunft-pruefung"');
    expect(html).toContain('data-anker="kraftstoff.anfragen.unterkunft-hinweise"');
    expect(html).toContain("Tankgeld oder Unterkunft prüfen");
    expect(html).toContain("Eine Unterkunft lohnt sich bis 350,00 €");
  });

  it("⑱ sous les seuils, la carte reste telle qu'elle était", () => {
    const weeks = [woche([0])];
    const anfragen = [anfrage(0, 30, { status: "eingereicht", revisionen: [] })];
    const html = renderToStaticMarkup(createElement(LeitstandAnfragen,
      { lt: lt(anfragen), fahrzeuge: [], toast: null, weeks, drole: "kraftstoff",
        unterkunftKontext: UK_GELESEN_LEER }));
    expect(html).not.toContain("kraftstoff.anfrage.unterkunft-pruefung");
  });
});
