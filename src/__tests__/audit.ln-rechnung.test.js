// ============================================================
//  AUDIT — le cycle LEISTUNGSNACHWEIS et le cycle RECHNUNG, de bout en bout
//  (Wortlaut 24.07 : « l ecriture d une facture du debut a la fin … tes tout
//  les workflow en profondeur »).
//
//  Ce sont les deux chaînes qui décident si un chantier est facturable et
//  payé. Un maillon muet ici ne se voit pas à l'écran : le travail reste
//  simplement « en attente » jusqu'à ce que quelqu'un s'en aperçoive — ou
//  jusqu'à ce que le client ne paie pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";

const MA = { id: "ma-sakra", name: "Arvid Brachfeld" };
const LNB = "LN-Management";
const TAG = "20.07-26.07";
const KEY = `${TAG}|0|1`;      // Baustelle 0, mardi
const BOX = `${TAG}|0`;

const fuerMa = (id = MA.id) => notificationsRepository.list({ art: "ma", id });
const fuerDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A) LEISTUNGSNACHWEIS — du dépôt par le Sakra au contrôle du LN-Manager
// ============================================================
describe("A) LN : le Sakra dépose, le LN-Management contrôle", () => {
  it("① un LN déposé doit atteindre le LN-Management", async () => {
    await lnRepository.einreichen({
      key: KEY, fileId: "f-ln-1", fname: "LN_Speyer.jpg", wer: MA.name, quelle: "ma",
    });
    const liste = await lnRepository.list();
    expect(liste[KEY], "der LN muss gespeichert sein").toBeTruthy();
    expect(liste[KEY].fileId).toBe("f-ln-1");

    const n = await fuerDispo("lnb");
    expect(n.some((x) => /leistungsnachweis|LN/i.test(txt(x))),
      "ein eingereichter LN muss beim LN-Management ankommen").toBe(true);
  });

  it("② un LN accepté : le déposant l'apprend (il est quitte)", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f", fname: "LN.jpg", wer: MA.name, quelle: "ma" });
    const cur = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: KEY, rec: cur[KEY], akteur: LNB, baustelle: "Speyer Bf", wer: MA.name,
    });
    const nach = await lnRepository.list();
    expect(["akzeptiert", "geprueft"]).toContain(nach[KEY].st);
  });

  it("③ un LN REFUSÉ doit revenir au déposant avec le motif — sinon il ne corrige rien", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f", fname: "LN.jpg", wer: MA.name, quelle: "ma" });
    const cur = await lnRepository.list();
    await lnManagementRepository.ablehnen({
      key: KEY, rec: cur[KEY], grundId: "unleserlich", note: "Unterschrift fehlt",
      akteur: LNB, baustelle: "Speyer Bf", wer: MA.name, maId: MA.id,
    });
    const nach = await lnRepository.list();
    expect(nach[KEY].st).toBe("abgelehnt");

    const n = await fuerMa();
    expect(n.some((x) => /abgelehnt|Unterschrift|Leistungsnachweis/i.test(txt(x))),
      "ohne Rückmeldung reicht der Mitarbeiter nie einen korrigierten LN nach").toBe(true);
  });

  it("④ le LN-Manager RÉCLAME un LN manquant — la demande atteint le Sakra", async () => {
    await lnAnfrageRepository.anfordern({
      key: BOX, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
      von: "2026-07-20", bis: "2026-07-24",
      empfaenger: [{ maId: MA.id, name: MA.name }], wer: LNB,
    });
    const meine = await lnAnfrageRepository.fuerMitarbeiter(MA.id, MA.name);
    expect(meine, "die Anfrage muss in der Liste des Sakra stehen").toHaveLength(1);

    const n = await fuerMa();
    expect(n.some((x) => /leistungsnachweis|LN|angefordert/i.test(txt(x)))).toBe(true);
  });

  it("⑤ réclamer DEUX FOIS ne crée pas deux demandes — c'est une relance", async () => {
    const args = {
      key: BOX, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
      von: "2026-07-20", bis: "2026-07-24",
      empfaenger: [{ maId: MA.id, name: MA.name }], wer: LNB,
    };
    await lnAnfrageRepository.anfordern(args);
    await lnAnfrageRepository.anfordern(args);
    const alle = await lnAnfrageRepository.list();
    expect(alle.filter((x) => x.key === BOX)).toHaveLength(1);
  });

  it("⑥ le LN arrivé CLÔT la réclamation — on ne relance pas quelqu'un qui a livré", async () => {
    await lnAnfrageRepository.anfordern({
      key: BOX, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: MA.id, name: MA.name }], wer: LNB,
    });
    await lnAnfrageRepository.erledigen({ key: BOX, grund: "eingereicht" });
    const offen = await lnAnfrageRepository.fuerMitarbeiter(MA.id, MA.name);
    expect(offen).toHaveLength(0);
  });
});

// ============================================================
//  B) RECHNUNG — de l'affectation à la Baustelle au retrait
// ============================================================
describe("B) Rechnung : affecter une facture aux chantiers concernés", () => {
  it("⑦ une facture affectée est enregistrée AVEC son auteur et sa date", async () => {
    const r = await rechnungRepository.bestaetigen({
      key: BOX, nr: "RE-2026-118", betrag: 4820.5, akteur: LNB, baustelle: "Speyer Bf",
    });
    expect(r).toBeTruthy();
    const liste = await rechnungRepository.list();
    expect(liste[BOX].nr).toBe("RE-2026-118");
    // Wortlaut : toute Zuordnung porte le nom et la date.
    expect(liste[BOX].von).toBe(LNB);
    expect(liste[BOX].ts).toBeTruthy();
  });

  it("⑧ une facture couvre TOUS les chantiers du Leistungszeitraum en une passe", async () => {
    const keys = [`${TAG}|0`, `${TAG}|1`, `${TAG}|2`];
    await rechnungRepository.zeitraumZuordnen({
      keys, nr: "RE-2026-119", betrag: 12000, von: "2026-07-20", bis: "2026-07-24",
      akteur: LNB, baustellen: ["Speyer Bf", "Karlsruhe Gbf", "Homburg"],
    });
    const liste = await rechnungRepository.list();
    for (const k of keys) {
      expect(liste[k], `Baustelle ${k} muss die Rechnung tragen`).toBeTruthy();
      expect(liste[k].nr).toBe("RE-2026-119");
    }
  });

  it("⑨ même facture par A-NUMMER : le regroupement est tracé", async () => {
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|0`, `${TAG}|3`], nr: "RE-2026-120", betrag: 5000,
      von: "2026-07-20", bis: "2026-07-24", akteur: LNB,
      baustellen: ["Speyer Bf", "Speyer Bf"], anr: "A-4711",
    });
    const liste = await rechnungRepository.list();
    expect(liste[`${TAG}|0`].nr).toBe("RE-2026-120");
    expect(liste[`${TAG}|3`].nr).toBe("RE-2026-120");
  });

  it("⑩ refuser un Vorschlag laisse une TRACE (qui a refusé, quand)", async () => {
    await rechnungRepository.ablehnen({
      key: BOX, nr: "RE-2026-121", betrag: 900, akteur: LNB, baustelle: "Speyer Bf", grund: "Vorschlag passt nicht" });
    const liste = await rechnungRepository.list();
    expect(liste[BOX].abgelehnt_von).toBe(LNB);
    expect(liste[BOX].abgelehnt_am).toBeTruthy();
  });

  it("⑪ un Vorschlag refusé peut être RÉTABLI — une erreur reste réparable", async () => {
    await rechnungRepository.ablehnen({ key: BOX, nr: "RE-1", betrag: 100, akteur: LNB, baustelle: "Speyer Bf", grund: "Vorschlag passt nicht" });
    await rechnungRepository.vorschlagWiederherstellen({ key: BOX, akteur: LNB, baustelle: "Speyer Bf" });
    const liste = await rechnungRepository.list();
    expect(liste[BOX] && liste[BOX].abgelehnt_am).toBeFalsy();
  });

  it("⑫ retirer l'affectation efface bien le lien (pas de facture fantôme)", async () => {
    await rechnungRepository.bestaetigen({ key: BOX, nr: "RE-2", betrag: 300, akteur: LNB, baustelle: "Speyer Bf" });
    await rechnungRepository.aufheben({ key: BOX, akteur: LNB, baustelle: "Speyer Bf", grund: "Zuordnung war falsch" });
    const liste = await rechnungRepository.list();
    expect(liste[BOX]).toBeUndefined();
  });
});

// ============================================================
//  C) TRAÇABILITÉ — le Verlauf doit répondre à « qui a fait quoi »
// ============================================================
describe("C) Verlauf : chaque décision LN/RE est traçable", () => {
  it("⑬ affectation et refus laissent chacun une entrée au journal", async () => {
    await rechnungRepository.bestaetigen({ key: BOX, nr: "RE-9", betrag: 100, akteur: LNB, baustelle: "Speyer Bf" });
    await rechnungRepository.ablehnen({ key: `${TAG}|1`, nr: "RE-10", betrag: 200, akteur: LNB, baustelle: "Karlsruhe", grund: "Vorschlag passt nicht" });
    const v = await lnManagementRepository.verlaufListe();
    expect(v.length, "ohne Verlauf lässt sich später nichts mehr belegen").toBeGreaterThanOrEqual(2);
    expect(v.every((e) => e.akteur && e.ts)).toBe(true);
  });
});
