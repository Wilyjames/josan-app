// ============================================================
//  SIM5 — O6 · PORTE ⑩ : `vertragAendern` — ET ICI, CE N'EST PLUS SEULEMENT
//  UNE QUESTION DE DATES.
//
//  `unterkunftVertragRepository.aendern` (repository.js:1372) est le crayon du
//  bail : il change `von`, `bis`, `betrag`, `nebenkosten`, `kaution`, le
//  partenaire. Il ne demandait AUCUN verrou de mois.
//
//  LES DATES, D'ABORD — le geste que les neuf portes d'avant connaissent : une
//  borne qui bouge déplace des mois entiers, et le calcul est celui de la
//  porte ② (`belegungPatchMonate`).
//
//  MAIS LE MONTANT, ENSUITE, ET C'EST PLUS GRAVE. Mesuré à la source
//  (`monatsKostenAm`, logic.js) : le coût d'un mois est
//  `betrag + nebenkosten` DU CONTRAT ACTIF. Changer l'un des deux ne déplace
//  aucune date et change pourtant le coût de CHAQUE MOIS QUE LE CONTRAT
//  RECOUVRE — y compris un mois arrêté dont l'Abrechnung a déjà été lue et
//  payée. La décision du 23.10 (§0 bis, 02 h 37, coordinateur cloud par
//  délégation) ne dit pas « toute nuit » : elle dit « toute nuit, tout loyer
//  OU TOUT MONTANT ». C'est ici que le troisième mot compte.
//
//  ET `kaution` N'EN FAIT PAS PARTIE, mesuré aussi : `monatsKostenAm` ne la
//  lit pas. Une caution n'est pas un loyer mensuel ; la demander au verrou
//  serait un sur-appel, et la clause ⑥ l'interdit.
//
//  LES CLAUSES
//    ① la fonction pure : un changement de MONTANT nomme tous les mois du bail.
//    ② RACCOURCIR une date : août entier se vide.
//    ③ LE MONTANT, SANS AUCUNE DATE : un août clos refuse — c'est la clause
//      qui n'existe nulle part ailleurs dans ce lot.
//    ④ les CHARGES comptent comme le loyer (`nebenkosten`).
//    ⑤ et RIEN n'est écrit quand le verrou refuse.
//    ⑥ L'AUTRE BORD : un patch qui ne touche ni date ni coût mensuel
//      (`partner`, `kaution`, `notiz`) passe sous un mois clos.
//    ⑦ L'AUTRE BORD : un patch de montant sur un bail entièrement dans des
//      mois ouverts passe.
//    ⑧ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit
//      « Vertragsende liegt vor dem Beginn », pas le message du mois.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE. La l.1378 porte une
//  citation sur `if (fehler) throw new Error(fehler);` — cet acte reste EN
//  TÊTE de sa ligne, le verrou vient derrière.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import * as Tore from "../monatsTore.js";

const AKTEUR = "SIM5-O6-Etendues-10";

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

const bail = async (uId, von, bis, p = {}) => {
  const v = await V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
    von, ...(bis ? { bis } : {}), betrag: 900, nebenkosten: 50, ...p }, AKTEUR);
  return v.id;
};

describe("SIM5 O6 — porte ⑩ : le crayon d'un bail, et le MONTANT qui change tous ses mois", () => {
  it("① la fonction pure : un changement de MONTANT nomme tous les mois du bail", () => {
    const alt = { von: "2026-06-01", bis: "2026-09-30", betrag: 900, nebenkosten: 50 };
    const m = Tore.vertragPatchMonate({ alt, neu: { ...alt, betrag: 1200 }, patch: { betrag: 1200 } });
    expect(m, "le loyer de CHAQUE mois recouvert change")
      .toEqual(["2026-06", "2026-07", "2026-08", "2026-09"]);
    const rien = Tore.vertragPatchMonate({ alt, neu: { ...alt, kaution: 1800 }, patch: { kaution: 1800 } });
    expect(rien, "la caution n'est pas un loyer mensuel : monatsKostenAm ne la lit pas")
      .toEqual([]);
  });

  it("② RACCOURCIR une date : un AOÛT clos refuse le patch, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => V.aendern(vId, { bis: "2026-07-05" }, AKTEUR));
    expect(f, "aout se vidait : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Vertrag ändern");
  });

  it("③ LE MONTANT, SANS AUCUNE DATE : un AOÛT clos refuse le changement de loyer", async () => {
    // Aucune borne ne bouge. Et pourtant `monatsKostenAm` rend
    // `betrag + nebenkosten` pour CHAQUE mois du bail : le coût d'août change,
    // dans un mois dont l'Abrechnung a déjà été lue et payée.
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => V.aendern(vId, { betrag: 1200 }, AKTEUR));
    expect(f, "le loyer d'aout changeait : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Vertrag ändern");
  });

  it("④ LES CHARGES comptent comme le loyer : `nebenkosten` aussi", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => V.aendern(vId, { nebenkosten: 180 }, AKTEUR));
    expect(f, "monatsKostenAm additionne betrag ET nebenkosten").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑤ et RIEN n'est écrit quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await refus(() => V.aendern(vId, { betrag: 1200 }, AKTEUR));
    const relu = await relire(vId);
    expect(relu.betrag, "le loyer n'a pas bouge").toBe(900);
    expect(relu.bis, "ni la borne").toBe("2026-09-30");
  });

  it("⑥ L'AUTRE BORD : ni date ni coût mensuel — `partner`, `kaution`, `notiz` passent", async () => {
    // `kaution` est mesurée hors de `monatsKostenAm` : la demander au verrou
    // serait un SUR-APPEL, et un mois demandé en trop rend le geste impossible
    // alors que rien n'y change.
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    const r = await V.aendern(vId, { partner: "Neue Verwaltung", kaution: 1800, notiz: "x" }, AKTEUR);
    expect(r && r.partner, "le partenaire est bien change").toBe("Neue Verwaltung");
    expect(r.kaution, "et la caution aussi").toBe(1800);
    const relu = await relire(vId);
    expect(relu.betrag, "le loyer est intact").toBe(900);
    expect(relu.bis, "et les dates aussi").toBe("2026-09-30");
  });

  it("⑦ L'AUTRE BORD : un patch de montant sur un bail dans des mois OUVERTS passe", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-10-01", "2026-10-31");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await V.aendern(vId, { betrag: 1200 }, AKTEUR);
    expect(r && r.betrag, "le loyer est bien change dans un mois ouvert").toBe(1200);
  });

  it("⑧ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-09-05", "2026-09-20");
    await clore("2026-08");
    const f = await refus(() => V.aendern(vId, { bis: "2026-08-30" }, AKTEUR));
    expect(f, "une fin avant le debut est refusee").toBeTruthy();
    expect(String(f && f.message), "et c'est SA faute qui est nommee, pas le mois")
      .toContain("Vertragsende liegt vor dem Beginn");
  });
});
