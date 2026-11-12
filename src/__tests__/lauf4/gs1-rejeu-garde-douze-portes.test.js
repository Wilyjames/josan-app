// ============================================================
//  LAUF 4 · GATE SWEEP ① · REJEU-GARDE — LE BANC DU LOT.
//
//  LE LOT : les 25 cellules rouges du groupe ① du gate-sweep du 24.10.2026
//  (`docs/RENDUS/gate-sweep-24-10.md`, branche `rendu-gate-sweep`), réparties
//  sur 12 portes. Un seul bug par porte produit les DEUX rouges du groupe :
//  DOUBLE CLICK (« deux appels en vol n'égalent pas un appel ») et
//  IDEMPOTENCE (« le geste rejoué change le monde »).
//
//  L'IDIOME MESURÉ, celui que ce lot recopie porte par porte :
//  `zeitbefundRepository.abrechnungNachtragen`
//  (`src/modules/zeitbefund/repository.js:992-999`) — une clef frappée par
//  l'ÉMETTEUR (`clientRequestId`), relue APRÈS toutes les gardes de la
//  maison, et qui rend l'écriture DÉJÀ FAITE sans erreur et sans second
//  effet. Elle ne transforme jamais un geste refusé en geste accepté, et deux
//  envois DÉLIBÉRÉS restent deux envois : ils portent deux clefs.
//
//  CE BANC MESURE LES DOUZE, y compris celles que le socle garde DÉJÀ (le
//  gate-sweep a mesuré `train-8-fonte` ; ce banc mesure `v2-socle`). Une
//  porte déjà verte garde sa clause : c'est elle qui empêche la garde de
//  repartir au prochain train.
//
//  À blanc, comme tout le banc du LAUF 4 : MEM (`src/lib/storage.js`), mode
//  démo, aucun réseau, aucune base, aucun navigateur. Le monde est VIDE au
//  départ — on ne sème que ce que la porte jugée réclame.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet, sSet } from "../../lib/storage.js";
import { monde, journal, journalTous, deuxFois } from "./_didem-banc.js";

import { bestaetigungRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { auditMappeRepository, AUDIT_MAPPE_KEY } from "../../data/repositories/auditMappe.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY } from "../../modules/fahrgemeinschaft/repository.js";
import { lohnKlaerungRepository } from "../../modules/lohn/klaerung.js";
import { statistikRepository } from "../../modules/statistik/repository.js";
import {
  unterkunftRepository, unterkunftVertragRepository, unterkunftZuordnungRepository,
  UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZUORDNUNG_KEY,
} from "../../modules/unterkunft/repository.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";

const AKTEUR = "VT2609 · le propriétaire";
/** LA CLEF DE L'ENVOI, frappée par l'émetteur : opaque, jamais dérivée d'une
 *  horloge ni d'un contenu qui peut se répéter. */
const ruf = (n) => `ruf-gs1-${n}`;

/** La maison de référence du lot — elle sert à quatre portes. */
async function hausSetzen() {
  const u = await unterkunftRepository.anlegen(
    { name: "GS1-Haus Nord", plaetze: 4, kostenMonat: 900 }, AKTEUR);
  return u.id;
}

describe("LAUF 4 · GATE SWEEP ① · rejeu-garde — les 12 portes du groupe", () => {
  beforeEach(() => monde());

  // ------------------------------------------------------------
  //  ① bestaetigungRepository.bloeckeVerschieben
  //     src/modules/bestaetigung/repository.js:471
  //     Ce geste est un DELTA positionnel : rejoué, il décale une fois de
  //     plus (b7 → b8 → b9).
  //     DÉJÀ GARDÉE sur le socle (train 4) par la clef de l'émetteur, rangée
  //     dans `conf2.__verschiebungen`. La clause la tient en place.
  // ------------------------------------------------------------
  it("① bloeckeVerschieben — le même décalage rejoué ne décale pas deux fois", async () => {
    const tag = "2026-11-23";
    await sSet(CONF2_KEY, { [`${tag}_A1`]: { schichten: { "b7:m04": { bestaetigt: true } } } });
    const R = ruf("verschieben");
    await bestaetigungRepository.bloeckeVerschieben(tag, 7, R);
    await bestaetigungRepository.bloeckeVerschieben(tag, 7, R);
    const conf2 = await sGet(CONF2_KEY, {});
    const schl = Object.keys(conf2[`${tag}_A1`].schichten);
    expect(schl, `bestaetigung/repository.js:471 : la clef a glissé à ${schl.join(",")}`).toEqual(["b8:m04"]);
  });

  // ------------------------------------------------------------
  //  ② auditMappeRepository.umfangSetzen
  //     src/data/repositories/auditMappe.js:197
  //     L'écran passe `basis` (la version qu'il a LUE) : le premier appel la
  //     périme, et le second se fait refuser « veraltet » — deux appels en
  //     vol n'égalent donc pas un appel.
  // ------------------------------------------------------------
  it("② umfangSetzen — le même périmètre reposé avec la MÊME base ne se fait pas refuser", async () => {
    const a = await auditMappeRepository.anlegen({ titel: "GS1 · Audit 2026-11" });
    const id = a.mappe.id;
    const basis = a.mappe.version;
    const baustellen = [{ aNummer: "A-4711", name: "Nord", kunde: "Josan", von: "2026-11-02", bis: "2026-11-27" }];
    const R = ruf("umfang");
    const un = await auditMappeRepository.umfangSetzen({ id, basis, baustellen, auswahl: {}, clientRequestId: R });
    const deux = await auditMappeRepository.umfangSetzen({ id, basis, baustellen, auswahl: {}, clientRequestId: R });
    expect(un.refus, "le premier appel doit passer").toBeUndefined();
    expect(deux.refus, `auditMappe.js:197 : le second appel est refusé ${deux.refus && deux.refus.code}`).toBeUndefined();
    const alle = await sGet(AUDIT_MAPPE_KEY, []);
    expect(alle[0].versionen.length, `auditMappe.js:197 : ${alle[0].versionen.length} versions pour un périmètre posé une fois`).toBe(2);
  });

  // ------------------------------------------------------------
  //  ③ fahrgemeinschaftenRepository.mitfahrtAbsagen
  //     src/modules/fahrgemeinschaft/repository.js:1292
  //     DÉJÀ GARDÉE sur le socle (train 4) — par une garde de CONTENU, pas
  //     par une clef d'émetteur : la porte n'en prend pas dans sa signature.
  //     La clause reste : c'est elle qui empêche la garde de repartir.
  // ------------------------------------------------------------
  it("③ mitfahrtAbsagen — la même absage rejouée ne réécrit pas son horodatage", async () => {
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{
      id: "fg-gs1", datum: "2026-11-24", baustelle: "Nord", status: "Geplant",
      fahrer: { maId: "m04", name: "Sabine Krug" },
      mitfahrer: [{ maId: "m15", name: "Stefan Huber" }],
      empfangen: { m15: { ts: "2026-11-23T08:00:00.000Z" } }, absagen: {},
    }] });
    const wer = { maId: "m15", name: "Stefan Huber" };
    const un = await fahrgemeinschaftenRepository.mitfahrtAbsagen(
      "fg-gs1", { ...wer }, "Krank gemeldet", AKTEUR);
    const deux = await fahrgemeinschaftenRepository.mitfahrtAbsagen(
      "fg-gs1", { ...wer }, "Krank gemeldet", AKTEUR);
    expect(deux.absagen.m15.ts, "fahrgemeinschaft/repository.js:1292 : l'horodatage de l'absage a été réécrit")
      .toBe(un.absagen.m15.ts);
    const j = await journal("fahrgemeinschaft", "mitfahrt_abgesagt");
    expect(j.length, `fahrgemeinschaft/repository.js:1292 : ${j.length} lignes « mitfahrt_abgesagt » pour une absage`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ④ lohnKlaerungRepository.fragen
  //     src/modules/lohn/klaerung.js:519
  // ------------------------------------------------------------
  it("④ fragen — la même question rejouée ne réécrit pas son horodatage", async () => {
    const f = await lohnKlaerungRepository.anlegen(
      { name: "Stefan Huber", monat: "2026-11", schicht: "Nord", grund: "Stunden unklar" }, AKTEUR);
    const R = ruf("frage");
    const un = await lohnKlaerungRepository.fragen(f.id, "Wie viele Stunden am 24.11?", AKTEUR, R);
    const deux = await lohnKlaerungRepository.fragen(f.id, "Wie viele Stunden am 24.11?", AKTEUR, R);
    expect(deux.frageTs, "lohn/klaerung.js:519 : l'horodatage de la question a été réécrit").toBe(un.frageTs);
    const j = await journalTous("lohnklaerung_gefragt");
    expect(j.length, `lohn/klaerung.js:519 : ${j.length} lignes « lohnklaerung_gefragt » pour une question`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑤ statistikRepository.rechnungZeitraumZuruecksetzen
  //     src/modules/statistik/repository.js:927
  //     Cette porte ne détient pas la donnée (`state:finanzen`, écrit par
  //     l'écran) : son seul effet de monde est SA LIGNE DE VERLAUF.
  // ------------------------------------------------------------
  it("⑤ rechnungZeitraumZuruecksetzen — le même retour rejoué ne pose pas deux lignes au Verlauf", async () => {
    const R = ruf("zeitraum");
    const args = { nr: "RE-2026-1104", akteur: AKTEUR, grund: "Falsche Periode übernommen",
      vorher: { von: "2026-11-01", bis: "2026-11-30", akzeptiert: true }, clientRequestId: R };
    await deuxFois(statistikRepository.rechnungZeitraumZuruecksetzen, args);
    const j = await journal("statistik", "rechnung_zeitraum_zurueckgesetzt");
    expect(j.length, `statistik/repository.js:927 : ${j.length} lignes « rechnung_zeitraum_zurueckgesetzt » pour un retour`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑥ unterkunftRepository.belegen · src/modules/unterkunft/repository.js:281
  //     LA PORTE MODÈLE DU GROUPE (le gate-sweep l'a vérifiée sur pièces).
  //     DÉJÀ GARDÉE sur le socle, par la clef de l'émetteur : c'est d'elle,
  //     et de `zahlungErfassen` juste en dessous, que ce lot recopie la
  //     moitié magasin de l'idiome vers les quatre portes voisines.
  // ------------------------------------------------------------
  it("⑥ belegen — un second clic ne pose pas un second lit", async () => {
    const id = await hausSetzen();
    const R = ruf("belegen");
    await unterkunftRepository.belegen(id, { maId: "m15", name: "Stefan Huber",
      von: "2026-11-02", bis: "2026-11-27", bett: "Z1-B2", clientRequestId: R }, AKTEUR);
    await unterkunftRepository.belegen(id, { maId: "m15", name: "Stefan Huber",
      von: "2026-11-02", bis: "2026-11-27", bett: "Z1-B2", clientRequestId: R }, AKTEUR);
    const u = (await sGet(UNTERKUNFT_KEY, {})).unterkuenfte.find((x) => x.id === id);
    expect(u.belegungen.length, `unterkunft/repository.js:281 : ${u.belegungen.length} occupations pour un séjour`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑦ unterkunftRepository.zahlungErfassen · :587
  //     DÉJÀ GARDÉE sur le socle, par la clef de l'émetteur.
  // ------------------------------------------------------------
  it("⑦ zahlungErfassen — un second clic ne paie pas deux fois", async () => {
    const id = await hausSetzen();
    const R = ruf("zahlung");
    const geste = { monat: "2026-11", betrag: 900, bezahltAm: "2026-11-05", clientRequestId: R };
    await unterkunftRepository.zahlungErfassen(id, { ...geste }, AKTEUR);
    await unterkunftRepository.zahlungErfassen(id, { ...geste }, AKTEUR);
    const u = (await sGet(UNTERKUNFT_KEY, {})).unterkuenfte.find((x) => x.id === id);
    const somme = (u.zahlungen || []).reduce((s, z) => s + (+z.betrag || 0), 0);
    expect(somme, `unterkunft/repository.js:587 : ${somme} € payés pour un loyer de 900 €`).toBe(900);
  });

  // ------------------------------------------------------------
  //  ⑧ unterkunftVertragRepository.anlegen · :1351
  // ------------------------------------------------------------
  it("⑧ Vertrag.anlegen — un second clic ne signe pas deux baux", async () => {
    const unterkunftId = await hausSetzen();
    const R = ruf("vertrag-anlegen");
    const daten = { unterkunftId, partner: "Hausverwaltung Nord", von: "2026-11-01",
      betrag: 900, nebenkosten: 120, clientRequestId: R };
    await unterkunftVertragRepository.anlegen({ ...daten }, AKTEUR);
    await unterkunftVertragRepository.anlegen({ ...daten }, AKTEUR);
    const v = (await sGet(UNTERKUNFT_VERTRAG_KEY, {})).vertraege || [];
    expect(v.length, `unterkunft/repository.js:1351 : ${v.length} baux pour un contrat signé`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑨ unterkunftVertragRepository.beenden · :1438
  //     Rejoué, `beendetVorherBis` prend la valeur de la CLÔTURE au lieu du
  //     terme d'avant : le chemin de retour (`wiederOeffnen`) ne retrouve
  //     plus ce que la clôture a écrasé.
  // ------------------------------------------------------------
  it("⑨ Vertrag.beenden — la même clôture rejouée ne mange pas le terme d'avant", async () => {
    const unterkunftId = await hausSetzen();
    const v = await unterkunftVertragRepository.anlegen(
      { unterkunftId, partner: "Nord", von: "2026-11-01", bis: "2027-10-31", betrag: 900 }, AKTEUR);
    const R = ruf("vertrag-beenden");
    await unterkunftVertragRepository.beenden(v.id, "2026-12-31", AKTEUR, "Standort geschlossen", R);
    await unterkunftVertragRepository.beenden(v.id, "2026-12-31", AKTEUR, "Standort geschlossen", R);
    const nv = ((await sGet(UNTERKUNFT_VERTRAG_KEY, {})).vertraege || []).find((x) => x.id === v.id);
    expect(nv.beendetVorherBis, "unterkunft/repository.js:1438 : le terme d'avant a été écrasé par la clôture")
      .toBe("2027-10-31");
    const j = await journal("unterkunft", "vertrag_beendet");
    expect(j.length, `unterkunft/repository.js:1438 : ${j.length} lignes « vertrag_beendet » pour une clôture`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑩ unterkunftZuordnungRepository.anlegen · :1189
  // ------------------------------------------------------------
  it("⑩ Zuordnung.anlegen — un second clic n'affecte pas deux fois la même Baustelle", async () => {
    const unterkunftId = await hausSetzen();
    const R = ruf("zuordnung-anlegen");
    const daten = { unterkunftId, baustelle: "A-4711 Nord", von: "2026-11-02",
      bis: "2026-11-27", geplant: 3, tatsaechlich: 3, clientRequestId: R };
    await unterkunftZuordnungRepository.anlegen({ ...daten }, AKTEUR);
    await unterkunftZuordnungRepository.anlegen({ ...daten }, AKTEUR);
    const z = (await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {})).zuordnungen || [];
    expect(z.length, `unterkunft/repository.js:1189 : ${z.length} affectations pour une seule`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑪ verwaltungRepository.urlaubSpeichern · :3483
  //     Deux départs du même formulaire ne doivent pas accorder deux fois la
  //     différence saisie : c'est de l'argent (des jours de congé).
  //     DÉJÀ GARDÉE sur le socle (train 4, D1) — par `zielErreicht`, une
  //     garde de CONTENU champ par champ : la porte ne prend pas de clef
  //     d'émetteur. La clause reste pour tenir la garde en place.
  // ------------------------------------------------------------
  it("⑪ urlaubSpeichern — le même formulaire rejoué n'accorde pas deux fois sa différence", async () => {
    const konto = { jahr: 2026, anspruch: 32, genommen: 4, uebertrag: 0,
      basis: { anspruch: 30, genommen: 4, uebertrag: 0 } };
    await sSet(VERWALTUNG_KEY, { urlaubKonto: { m15: { jahr: 2026, anspruch: 30, genommen: 4, uebertrag: 0 } } });
    await verwaltungRepository.urlaubSpeichern("m15", { ...konto }, AKTEUR);
    await verwaltungRepository.urlaubSpeichern("m15", { ...konto }, AKTEUR);
    const k = (await sGet(VERWALTUNG_KEY, {})).urlaubKonto.m15;
    expect(k.anspruch, `verwaltung/repository.js:3483 : Anspruch ${k.anspruch} pour une saisie de 32`).toBe(32);
    const j = await journalTous("urlaubkonto_korrigiert");
    expect(j.length, `verwaltung/repository.js:3483 : ${j.length} lignes « urlaubkonto_korrigiert » pour une saisie`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑫ materialRepository.qrEinzelKategorieSetzen · :2740
  //     Le réglage POSE une valeur (il n'empile rien) — mais son journal
  //     privé `audit`, lui, empile une ligne à chaque appel, et le Verlauf
  //     aussi. (3 rouges à elle seule : elle ajoute RÜCKWEG, groupe ③.)
  // ------------------------------------------------------------
  it("⑫ qrEinzelKategorieSetzen — le même réglage rejoué ne pose pas deux lignes", async () => {
    const R = ruf("qr-kategorie");
    await materialRepository.qrEinzelKategorieSetzen("Werkzeug", true, AKTEUR, R);
    await materialRepository.qrEinzelKategorieSetzen("Werkzeug", true, AKTEUR, R);
    const S = await sGet(MATERIAL_KEY, {});
    const lignes = (S.audit || []).filter((a) => a.aktion === "qr_einzel_kategorie");
    expect(lignes.length, `material/repository.js:2740 : ${lignes.length} lignes « qr_einzel_kategorie » au journal privé`).toBe(1);
    const j = await journal("material", "qr_einzel_kategorie_gesetzt");
    expect(j.length, `material/repository.js:2740 : ${j.length} lignes au Verlauf pour un réglage`).toBe(1);
  });

  // ------------------------------------------------------------
  //  ⑬ LA MOITIÉ QUE LA GARDE NE DOIT PAS MANGER : deux envois DÉLIBÉRÉS
  //     portent deux clefs, et restent deux actes.
  // ------------------------------------------------------------
  it("⑬ deux clefs restent deux actes — la garde ne refuse rien de légitime", async () => {
    const unterkunftId = await hausSetzen();
    const daten = { unterkunftId, baustelle: "A-4711 Nord", von: "2026-11-02", bis: "2026-11-27", geplant: 3 };
    await unterkunftZuordnungRepository.anlegen({ ...daten, clientRequestId: ruf("z-a") }, AKTEUR);
    await unterkunftZuordnungRepository.anlegen({ ...daten, baustelle: "A-4712 Süd", clientRequestId: ruf("z-b") }, AKTEUR);
    const z = (await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {})).zuordnungen || [];
    expect(z.length, "deux affectations distinctes doivent rester deux").toBe(2);
  });
});
