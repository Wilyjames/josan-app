// ============================================================
//  SIM5 — O6 · ÉTENDUES, PORTE ⑥ : `vertragWiederOeffnen` — LE RETOUR DU
//  CONTRAT. La dernière de la famille des trois retours.
//
//  `unterkunftVertragRepository.wiederOeffnen` (repository.js:1406) rend un
//  contrat de bail à la vie : `status: "Aktiv"`, et le `bis` qu'il avait AVANT
//  la clôture (`beendetVorherBis`, posé par `beenden` l.1453).
//
//  CE QUE SON PROPRE EN-TÊTE PROMET, ET CE QUE LA MESURE TROUVE. Il écrit :
//  « verrou du mois du terme effacé — LE LOYER D'UN MOIS CLOS NE SE RALLUME
//  PAS EN SILENCE ». La promesse est juste et la porte ne la tient qu'à moitié :
//  elle demande UN mois (l.1412), celui du terme effacé. Or le TERME fait
//  autorité sur le MONTANT depuis le n°253 (`monatsKostenAm`) : rendre son
//  terme à un contrat RALLUME son loyer dans CHAQUE mois qu'il recouvre.
//
//  TROIS CAS, TROIS CLAUSES :
//
//    ① LE MOIS DU MILIEU — clôture au 10.07, terme reposé au 30.09 : le loyer
//      d'AOÛT se rallume en entier. La porte ne demande que juillet.
//
//    ④ LE TERME RENDU VIDE — un contrat sans terme retrouve « ouvert » : son
//      loyer se rallume jusqu'à MAINTENANT.
//
//    ③ ET L'AUTRE BORD, QUI COMPTE AUTANT. Terme reposé au 20.08, septembre
//      clos : septembre ne se rallume PAS, le retour doit PASSER. C'est la
//      leçon que la sonde m'a donnée à la porte ⑤ — un demi-correctif qui
//      irait « jusqu'à maintenant » sans regarder le terme reposé serait TROP
//      strict, et un mois demandé en trop rend le geste impossible alors que
//      rien n'y change. Sans cette clause, la sonde ne distingue rien.
//
//  UN SEUL MOIS EST CLOS PAR CLAUSE, juillet restant OUVERT : sans quoi le
//  seul mois que la porte sait nommer porterait le refus à la place de celui
//  qu'on veut prouver.
//
//  LA DÉCISION : §0 bis du 23.10.2026 à 02 h 37, coordinateur cloud par
//  délégation. Le calcul est celui des portes ④ et ⑤ (`wiederOeffnenMonate`,
//  monatsTore.js, non cité) : aucun second vocabulaire pour un seul fait. La
//  l.1412 de `repository.js` PORTE DEUX CITATIONS : elle garde l'appel au
//  verrou, sous le même nom, à sa ligne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Etendues-6";
const MOTIF = "Der Vermieter verlängert.";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const relire = async (id) => (await V.liste()).find((x) => x.id === id) || {};

/** Un bail posé puis CLÔTURÉ, avant toute clôture de mois. `bis` omis = sans
 *  terme (la forme du cas ④). */
const bailClos = async (uId, von, bis, ende) => {
  const v = await V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
    von, ...(bis ? { bis } : {}), betrag: 900 }, AKTEUR);
  await V.beenden(v.id, ende, AKTEUR, "Kündigung");
  const relu = await relire(v.id);
  expect(relu.status, "le bail est bien clos").toBe("Beendet");
  expect(relu.bis, "la cloture a ecrit sa date").toBe(ende);
  expect(relu.beendetVorherBis, "et le terme d'avant est garde de cote").toBe(bis || "");
  return v.id;
};

describe("SIM5 O6 — étendues porte ⑥ : rendre son terme à un bail rallume son loyer dans chaque mois", () => {
  it("① LE MOIS DU MILIEU : un AOÛT clos refuse le retour, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const vId = await bailClos(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => V.wiederOeffnen(vId, MOTIF, AKTEUR));
    expect(f, "le loyer d'aout se rallumait : le retour doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Vertrag wieder öffnen");
  });

  it("② et RIEN n'est écrit quand le verrou refuse : le bail reste clos", async () => {
    const u = await haus("Lindenweg");
    const vId = await bailClos(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    await clore("2026-08");
    await refus(() => V.wiederOeffnen(vId, MOTIF, AKTEUR));
    const relu = await relire(vId);
    expect(relu.status, "il est toujours clos").toBe("Beendet");
    expect(relu.bis, "et son terme n'a pas bouge").toBe("2026-07-10");
    expect(relu.beendetVorherBis, "le terme d'avant est toujours de cote").toBe("2026-09-30");
  });

  it("③ L'AUTRE BORD : AUCUN SUR-APPEL au-delà du terme reposé — septembre clos n'empêche rien", async () => {
    // LA LEÇON DE LA SONDE À LA PORTE ⑤, appliquée AVANT d'écrire le correctif
    // cette fois. Un mois demandé en trop est une faute à part entière : il
    // rend le geste impossible alors que rien n'y change. Terme reposé au
    // 20.08 : septembre ne se rallume pas, le retour doit PASSER.
    const u = await haus("Lindenweg");
    const vId = await bailClos(u.id, "2026-06-01", "2026-08-20", "2026-07-10");
    await clore("2026-09");
    await ouverts("2026-07", "2026-08");
    const r = await V.wiederOeffnen(vId, MOTIF, AKTEUR);
    expect(r, "septembre ne se rallume pas : le retour doit PASSER").toBeTruthy();
    expect((await relire(vId)).bis, "et le terme d'avant est bien repose").toBe("2026-08-20");
  });

  it("④ LE TERME RENDU VIDE : le loyer se rallume jusqu'à MAINTENANT, et un AOÛT clos refuse", async () => {
    const u = await haus("Lindenweg");
    const vId = await bailClos(u.id, "2026-06-01", null, "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09", "2026-10");
    const f = await refus(() => V.wiederOeffnen(vId, MOTIF, AKTEUR));
    expect(f, "un bail sans terme se rallume jusqu'a aujourd'hui").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑤ L'AUTRE BORD : le NON-GESTE reste un non-geste — un bail « Aktiv » ne demande aucun verrou", async () => {
    const u = await haus("Lindenweg");
    const v = await V.anlegen({ unterkunftId: u.id, partner: "Hausverwaltung Lindenweg",
      von: "2026-06-01", bis: "2026-09-30", betrag: 900 }, AKTEUR);
    await clore("2026-08");
    const r = await V.wiederOeffnen(v.id, MOTIF, AKTEUR);
    expect(r && r.bis, "il est rendu tel quel").toBe("2026-09-30");
  });

  it("⑥ L'AUTRE BORD : le MOTIF reste obligatoire, et il est demandé avant le verrou", async () => {
    const u = await haus("Lindenweg");
    const vId = await bailClos(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    const f = await refus(() => V.wiederOeffnen(vId, " ", AKTEUR));
    expect(String(f && f.message)).toContain("Grund der Wiedereröffnung ist Pflicht");
  });

  it("⑦ L'AUTRE BORD : tous les mois ouverts, le retour passe — et le bail redevient « Aktiv »", async () => {
    const u = await haus("Lindenweg");
    const vId = await bailClos(u.id, "2026-10-01", "2026-10-20", "2026-10-10");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await V.wiederOeffnen(vId, MOTIF, AKTEUR);
    expect(r).toBeTruthy();
    const relu = await relire(vId);
    expect(relu.status, "il est de nouveau actif").toBe("Aktiv");
    expect(relu.bis, "le terme d'avant est bien repose").toBe("2026-10-20");
    expect(relu.beendetVorherBis, "et la reserve est effacee").toBeUndefined();
  });
});
