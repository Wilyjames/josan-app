// ============================================================
//  SIM5 — O6 · ÉTENDUES, PORTE ⑤ : `zuordnungWiederOeffnen` — LE RETOUR DE
//  L'AFFECTATION, ET LE TERME QU'ELLE REND.
//
//  `unterkunftZuordnungRepository.wiederOeffnen` (repository.js:1299) rouvre
//  une affectation de maison à chantier. Son en-tête dit l'enjeu : « une
//  Zuordnung décide de la MIETE de la Baustelle » — c'est la clé de
//  répartition du loyer entre les chantiers.
//
//  CE QU'ELLE FAIT, ET C'EST PLUS QU'EFFACER UNE FIN. Elle ne réécrit pas
//  l'histoire : elle REND le `bis` d'avant la clôture (`beendetVorherBis`,
//  posé par `beenden` l.1262). Une clôture au 10.07 sur une affectation qui
//  courait jusqu'au 30.09 écrit `bis: 10.07` et garde `30.09` de côté ;
//  rouvrir REPOSE le 30.09.
//
//  SA RÈGLE D'AUJOURD'HUI : elle demande UN mois, celui du terme effacé
//  (l.1306) — et son propre commentaire le nomme ainsi, « celui dont le loyer
//  a déjà été réparti ». C'est le bon mois, et il manque les autres :
//
//    ① LE MOIS DU MILIEU — 10.07 rendu au 30.09 : les nuits d'AOÛT renaissent
//      en entier, et la part du chantier dans le loyer d'août change. La porte
//      ne demande que juillet.
//
//    ③ ET MÊME LE TERME QU'ELLE REPOSE — septembre, le mois du `bis` RENDU,
//      n'est pas demandé non plus. Ce n'est pas un mois du milieu : c'est une
//      BORNE, et elle manque aussi. C'est la clause qui interdit le
//      demi-correctif.
//
//    ④ LA FIN RENDUE VIDE — une affectation qui n'avait pas de terme retrouve
//      « ouvert » : les nuits renaissent jusqu'à MAINTENANT.
//
//  LA DÉCISION : §0 bis du 23.10.2026 à 02 h 37, coordinateur cloud par
//  délégation. Cinquième porte du lot, une porte par commit.
//
//  UN SEUL MOIS EST CLOS PAR CLAUSE DE REFUS, et juillet — le seul que la
//  porte sait nommer — reste OUVERT : sans quoi il porterait le refus à la
//  place du mois qu'on veut prouver.
//
//  TROIS CLAUSES GARDENT L'AUTRE BORD : le non-geste (une affectation non
//  terminée est rendue AVANT tout verrou), le motif obligatoire, et un retour
//  dont tous les mois sont ouverts passe — EN REPOSANT BIEN le terme d'avant.
//
//  Le refus reste dans `monatSperrePruefen`, seule autorité ; le calcul est
//  celui de la porte ④ (`wiederOeffnenMonate`, monatsTore.js, non cité), avec
//  son `neuBis` — déjà figé par la clause ② de ce lot-là AVANT d'être câblé
//  ici. La l.1306 PORTE UNE CITATION : elle garde l'appel au verrou.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftZuordnungRepository as Z } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Etendues-5";
const MOTIF = "Die Baustelle läuft weiter.";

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

const relire = async (id) => (await Z.liste()).find((x) => x.id === id) || {};

/** Une affectation posée, puis CLÔTURÉE — avant toute clôture de mois, pour que
 *  le verrou ne refuse pas déjà la mise en place du cas. `bis` omis = sans
 *  terme (la forme du cas ④). */
const affectationClose = async (uId, von, bis, ende) => {
  const z = await Z.anlegen({ unterkunftId: uId, baustelle: "VT2609-B07",
    von, ...(bis ? { bis } : {}), geplant: 2 }, AKTEUR);
  await Z.beenden(z.id, ende, AKTEUR, "Ende der Bauphase");
  const relu = await relire(z.id);
  expect(relu.beendet, "l'affectation est bien close").toBe(true);
  expect(relu.bis, "la cloture a ecrit sa date").toBe(ende);
  expect(relu.beendetVorherBis, "et le terme d'avant est garde de cote")
    .toBe(bis || "");
  return z.id;
};

describe("SIM5 O6 — étendues porte ⑤ : rouvrir une Zuordnung demande tous les mois dont le loyer rebouge", () => {
  it("① LE MOIS DU MILIEU : un AOÛT clos refuse le retour, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => Z.wiederOeffnen(zId, MOTIF, AKTEUR));
    expect(f, "les nuits d'aout renaissaient : le retour doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Zuordnung wieder öffnen");
  });

  it("② et RIEN n'est écrit quand le verrou refuse : l'affectation reste close", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    await clore("2026-08");
    await refus(() => Z.wiederOeffnen(zId, MOTIF, AKTEUR));
    const relu = await relire(zId);
    expect(relu.beendet, "elle est toujours close").toBe(true);
    expect(relu.bis, "et son terme n'a pas bouge").toBe("2026-07-10");
    expect(relu.beendetVorherBis, "le terme d'avant est toujours de cote").toBe("2026-09-30");
  });

  it("③ LE TERME REPOSÉ EST UNE BORNE, ET IL MANQUE AUSSI : un SEPTEMBRE clos refuse", async () => {
    // Ce n'est pas un mois du milieu : c'est le mois du `bis` que le retour
    // REPOSE. La porte ne demande que le mois du terme EFFACÉ, jamais celui du
    // terme RENDU — un demi-correctif qui n'ajouterait que « les mois entre »
    // passerait la clause ① et tomberait ici.
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    await clore("2026-09");
    await ouverts("2026-06", "2026-07", "2026-08");
    const f = await refus(() => Z.wiederOeffnen(zId, MOTIF, AKTEUR));
    expect(f, "septembre revient entierement : le retour doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-09");
  });

  it("④ LA FIN RENDUE VIDE : les nuits renaissent jusqu'à MAINTENANT, et un AOÛT clos refuse", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-06-01", null, "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09", "2026-10");
    const f = await refus(() => Z.wiederOeffnen(zId, MOTIF, AKTEUR));
    expect(f, "une affectation sans terme revient jusqu'a aujourd'hui").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑧ L'AUTRE BORD, ET C'EST LA SONDE QUI ME L'A FAIT ÉCRIRE : AUCUN SUR-APPEL au-delà du terme reposé", async () => {
    // MA CLAUSE ③ NE DISTINGUAIT RIEN, et je ne l'ai pas su en relisant : la
    // sonde a retiré `neuBis` de l'appel et les SEPT clauses sont restées
    // vertes. La raison est intéressante — sans le terme reposé, le calcul va
    // jusqu'à MAINTENANT et demande DAVANTAGE de mois : il refuse donc aussi
    // le septembre clos de ③. Le demi-correctif n'est pas moins strict, il est
    // TROP strict, et c'est une faute à part entière : un mois demandé en trop
    // rend le geste impossible alors que rien n'y change.
    //
    // LE CAS QUI TRANCHE : terme reposé au 20.08, clôture au 10.07, et
    // SEPTEMBRE clos. Les nuits de septembre ne reviennent PAS — l'affectation
    // s'arrête au 20.08. Le retour doit passer. Avec le terme reposé il passe ;
    // sans lui, l'étendue court jusqu'à octobre et septembre le refuse.
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-06-01", "2026-08-20", "2026-07-10");
    await clore("2026-09");
    await ouverts("2026-07", "2026-08");
    const r = await Z.wiederOeffnen(zId, MOTIF, AKTEUR);
    expect(r, "septembre ne revient pas : le retour doit PASSER").toBeTruthy();
    const relu = await relire(zId);
    expect(relu.bis, "et le terme d'avant est bien repose").toBe("2026-08-20");
  });

  it("⑤ L'AUTRE BORD : le NON-GESTE reste un non-geste — une affectation non close ne demande aucun verrou", async () => {
    const u = await haus("Lindenweg");
    const z = await Z.anlegen({ unterkunftId: u.id, baustelle: "VT2609-B07",
      von: "2026-06-01", bis: "2026-09-30", geplant: 2 }, AKTEUR);
    await clore("2026-08");
    const r = await Z.wiederOeffnen(z.id, MOTIF, AKTEUR);
    expect(r && r.bis, "elle est rendue telle quelle").toBe("2026-09-30");
  });

  it("⑥ L'AUTRE BORD : le MOTIF reste obligatoire, et il est demandé avant le verrou", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-06-01", "2026-09-30", "2026-07-10");
    const f = await refus(() => Z.wiederOeffnen(zId, "  ", AKTEUR));
    expect(String(f && f.message)).toContain("Grund der Wiedereröffnung ist Pflicht");
  });

  it("⑦ L'AUTRE BORD : tous les mois ouverts, le retour passe — et il REPOSE bien le terme d'avant", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectationClose(u.id, "2026-10-01", "2026-10-20", "2026-10-10");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await Z.wiederOeffnen(zId, MOTIF, AKTEUR);
    expect(r, "le retour passe").toBeTruthy();
    const relu = await relire(zId);
    expect(relu.beendet, "elle n'est plus close").toBe(false);
    expect(relu.bis, "le terme d'avant est bien repose").toBe("2026-10-20");
    expect(relu.beendetVorherBis, "et la reserve est effacee").toBeUndefined();
  });
});
