// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P04 : KRAFTSTOFF
//  (Wortlaut 83 — 50 scénarios clés : décisions sur les Anfragen,
//   Belege et ARGENT sur le compte des personnes, Zuordnung aux
//   chantiers, coûts dynamiques, gardes, synchronisation n°85.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock } from "../lib/woche.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { kraftstoffProBaustelle, pauschalKraftstoff, schrittFehler } from "../modules/kraftstoff/logic.js";
import { postfachBaustellen, postfachKraftstoff } from "../modules/dateien/logic.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const MANAGER = "Kraftstoff";
const ANNA = { id: "ma-a", name: "Anna Muster" };
const BERND = { id: "ma-b", name: "Bernd Klein" };

function macheWoche() {
  const blocks = [];
  for (const [bi, titel] of [[0, "Speyer Bf"], [1, "Karlsruhe Gbf"]]) {
    const b = emptyBlock();
    b.addr = `Adresse ${titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: `A-47${bi}0` };
    }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? (bi === 0 ? ANNA : BERND).name : "",
      abgerechnet: "", auto: d < 5 ? "X" : "" })) }];
    blocks.push(b);
  }
  return { tag: TAG, monday: MONTAG, blocks };
}

async function einreichen(ma, extra = {}) {
  return kraftstoffRepository.einreichen({
    maId: ma.id, name: ma.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100,
    betragGeschaetzt: 40, fahrzeugTyp: "auto", ...extra,
  });
}
/** Demande → acceptation → Beleg. Retourne le contexte complet. */
async function bisBeleg({ ma, freigegeben, belegBetrag, schichtId = null, besonderheit = null, baustellen = null }) {
  const a = await einreichen(ma, {
    betragGeschaetzt: freigegeben, schichtId,
    besonderheit: !!besonderheit, besonderheitGrund: besonderheit || null,
  });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: freigegeben, notiz: "geprüft", bearbeiter: MANAGER,
  });
  const u = await kraftstoffRepository.uebersicht(ma.id);
  const tx = (u.anfragen.find((x) => x.id === a.id) || {}).transaktion;
  if (belegBetrag == null) return { anfrage: a, tx, beleg: null };
  const r = await kraftstoffRepository.belegEinreichen({
    maId: ma.id, transaktionId: tx.id, dateiId: "f-" + a.id, belegBetrag,
    ...(baustellen ? { baustellen } : {}),
  });
  return { anfrage: a, tx, beleg: r.beleg, differenz: r.differenz };
}
const saldoVon = async (ma) => (await kraftstoffRepository.uebersicht(ma.id)).saldo;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · MES DÉCISIONS SUR LES ANFRAGEN (10)
// ============================================================
describe("A · les décisions sur les Anfragen", () => {
  it("A1 · annehmen : angenommen, transaction au montant versé, Beleg attendu", async () => {
    const a = await einreichen(ANNA);
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: MANAGER });
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const neu = u.anfragen.find((x) => x.id === a.id);
    expect(neu.status).toBe("angenommen");
    expect(neu.betragFreigegeben).toBe(40);
    expect(neu.transaktion.betrag).toBe(40);
  });
  it("A2 · la note de traitement est PFLICHT — la décision se documente", async () => {
    const a = await einreichen(ANNA);
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, bearbeiter: MANAGER }))
      .rejects.toThrow(/Notiz/);
  });
  it("A3 · ablehnen : le motif est Pflicht, puis le refus est posé", async () => {
    const a = await einreichen(ANNA);
    await expect(kraftstoffRepository.ablehnen({ anfrageId: a.id, bearbeiter: MANAGER })).rejects.toThrow();
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Fahrt unnötig", bearbeiter: MANAGER });
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.find((x) => x.id === a.id).status).toBe("abgelehnt");
  });
  it("A4 · une Anfrage déjà traitée ne se traite pas deux fois", async () => {
    const a = await einreichen(ANNA);
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: MANAGER });
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "nochmal", bearbeiter: MANAGER }))
      .rejects.toThrow(/bereits bearbeitet/);
  });
  it("A5 · montant manquant ou négatif → refus net", async () => {
    const a = await einreichen(ANNA);
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: -5, notiz: "x", bearbeiter: MANAGER }))
      .rejects.toThrow(/Betrag/);
  });
  it("A6 · le Leitstand compte juste : 12 Anfragen → 6 acceptées, 2 refusées, 4 en attente", async () => {
    const alle = [];
    for (let i = 0; i < 12; i++) alle.push(await einreichen(i % 2 ? BERND : ANNA, { zielAdresse: "Ziel " + i + ", Speyer" }));
    for (let i = 0; i < 6; i++)
      await kraftstoffRepository.annehmen({ anfrageId: alle[i].id, betragFreigegeben: 40, notiz: "ok", bearbeiter: MANAGER });
    for (let i = 6; i < 8; i++)
      await kraftstoffRepository.ablehnen({ anfrageId: alle[i].id, grund: "doppelt", bearbeiter: MANAGER });
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.filter((x) => x.status === "angenommen")).toHaveLength(6);
    expect(lt.anfragen.filter((x) => x.status === "abgelehnt")).toHaveLength(2);
    expect(lt.anfragen.filter((x) => x.status === "eingereicht")).toHaveLength(4);
  });
  it("A7 · montant PROPOSÉ et montant FREIGEGEBEN : les deux vivent côte à côte (überwacht)", async () => {
    const a = await einreichen(ANNA, { betragGeschaetzt: 40 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 35, notiz: "km neu gerechnet", bearbeiter: MANAGER });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id);
    expect(neu.betragGeschaetzt).toBe(40);
    expect(neu.betragFreigegeben).toBe(35);
  });
  it("A8 · une BESONDERE FAHRT (sans Schicht) passe avec son motif", async () => {
    const a = await einreichen(ANNA, { schichtId: null, besonderheit: true, besonderheitGrund: "Material vom Lager holen" });
    expect(a.besonderheit).toBe(true);
    expect(a.besonderheitGrund).toBe("Material vom Lager holen");
  });
  it("A9 · le formulaire garde ses règles : Schicht obligatoire, Besonderheit exige son motif", () => {
    expect(schrittFehler(1, {})).toMatch(/Schicht/);
    expect(schrittFehler(1, { besonderheit: true })).toMatch(/Grund/);
    expect(schrittFehler(1, { besonderheit: true, besonderheitGrund: "Werkstatt" })).toBeNull();
    expect(schrittFehler(1, { schichtId: "x" })).toBeNull();
  });
  it("A10 · le MA voit MA décision et sa note dans son propre suivi", async () => {
    const a = await einreichen(ANNA);
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "geprüft, Route ok", bearbeiter: MANAGER });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id);
    expect(neu.bearbeitungNotiz).toBe("geprüft, Route ok");
    expect(neu.bearbeiter).toBe(MANAGER);
  });
});

// ============================================================
//  B · LES BELEGE ET L'ARGENT (10)
// ============================================================
describe("B · les Belege et l'argent des comptes", () => {
  it("B1 · Beleg conforme → aucun solde", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 50 });
    expect(await saldoVon(ANNA)).toBe(0);
  });
  it("B2 · Beleg 38 € pour 50 € versés → dette de 12 €", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    expect(await saldoVon(ANNA)).toBe(-12);
  });
  it("B3 · un SEUL Beleg par transaction", async () => {
    const { tx } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    await expect(kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f-2", belegBetrag: 50,
    })).rejects.toThrow(/bereits eingereicht/);
  });
  it("B4 · le contrôle CONFORME ne bouge rien", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 50 });
    const r = await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 50, bearbeiter: MANAGER });
    expect(r.betragFinal).toBe(50);
    expect(await saldoVon(ANNA)).toBe(0);
  });
  it("B5 · le contrôle corrige à la hausse : seul l'ÉCART bouge (−12 puis +4 = −8)", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    const r = await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 42, bearbeiter: MANAGER });
    expect(r.korrektur).toBe(4);
    expect(await saldoVon(ANNA)).toBe(-8);
  });
  it("B6 · contrôle au-dessus du versé : la dette s'efface, JAMAIS de crédit", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    const r = await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 61, bearbeiter: MANAGER });
    expect(r.differenz).toBe(11);
    expect(await saldoVon(ANNA)).toBe(0);
  });
  it("B7 · dépensé 63 € pour 47 € reçus → aucune dette (le MA n'est pas puni d'avoir payé plus)", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 47, belegBetrag: 63 });
    expect(await saldoVon(ANNA)).toBe(0);
  });
  it("B8 · Aufrechnung FREIGESCHALTET : la dette se défalque du versement suivant", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 }); // dette −12
    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === anfrage.id);
    expect(neu.transaktion.betrag).toBe(28); // 40 − 12
  });
  it("B9 · SANS Freischaltung : rien n'est défalqué — la décision appartient au gestionnaire", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 }); // dette −12
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === anfrage.id);
    expect(neu.transaktion.betrag).toBe(40);
  });
  it("B10 · les dettes s'ADDITIONNENT : −12 puis −5 → −17", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 25 });
    expect(await saldoVon(ANNA)).toBe(-17);
  });
});

// ============================================================
//  C · ZUORDNUNG & COÛTS PAR CHANTIER (10)
// ============================================================
describe("C · la Zuordnung des Belege et les coûts par chantier", () => {
  it("C1 · le MA nomme sa Baustelle → la Zuordnung se fait AUTOMATIQUEMENT", async () => {
    const { beleg } = await bisBeleg({
      ma: ANNA, freigegeben: 20, belegBetrag: 18,
      baustellen: [{ schichtId: `${TAG}_0_1_0`, baustelle: "Speyer Bf" }],
    });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[beleg.id]).toBeTruthy();
    expect(z[beleg.id].ziele[0].baustelleKey).toBe(`${TAG}|0`);
  });
  it("C2 · le manager rattache À LA MAIN — nom, note, acteur documentés", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 27 });
    const r = await lnManagementRepository.tankbelegZuordnen({
      belegId: beleg.id, baustelleKey: `${TAG}|1`, baustelle: "Karlsruhe Gbf", note: "Materialfahrt", akteur: MANAGER,
    });
    expect(r.rec.baustelleKey).toBe(`${TAG}|1`);
  });
  it("C3 · réattribuer REMPLACE — un Beleg n'est jamais sur deux chantiers", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|1`, baustelle: "Karlsruhe Gbf", akteur: MANAGER });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[beleg.id].baustelleKey).toBe(`${TAG}|1`);
    expect(Object.keys(z)).toHaveLength(1);
  });
  it("C4 · aufheben libère le Beleg — il retourne à traiter", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER });
    await lnManagementRepository.tankbelegAufheben({ belegId: beleg.id, akteur: MANAGER, baustelle: "Speyer Bf", grund: "Banc: Zuordnung aufgehoben" });
    expect((await lnManagementRepository.tankbelegZuordnungList())[beleg.id]).toBeUndefined();
  });
  it("C5 · le Beleg rattaché apparaît dans le DOSSIER de son chantier", async () => {
    const week = macheWoche();
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    const kasten = postfachBaustellen([week]).find((k) => k.title === "Speyer Bf");
    expect(postfachKraftstoff(MEM["state:fuelreq"], kasten, z, 7.5).belege).toHaveLength(1);
  });
  it("C6 · détaché → il DISPARAÎT du dossier (aucun coût fantôme)", async () => {
    const week = macheWoche();
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER });
    await lnManagementRepository.tankbelegAufheben({ belegId: beleg.id, akteur: MANAGER, baustelle: "Speyer Bf", grund: "Banc: Zuordnung aufgehoben" });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    const kasten = postfachBaustellen([week]).find((k) => k.title === "Speyer Bf");
    expect(postfachKraftstoff(MEM["state:fuelreq"], kasten, z, 7.5).belege).toHaveLength(0);
  });
  it("C7 · les coûts du chantier remontent (kraftstoffProBaustelle > 0) — la Rentabilität en dépend", async () => {
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER });
    const konso = kraftstoffProBaustelle(MEM["state:fuelreq"], {
      namen: ["Speyer Bf"], anrs: ["A-4700"], weekTag: TAG, bi: 0,
      tankbelegZuordnung: await lnManagementRepository.tankbelegZuordnungList(), verbrauch: 7.5,
    });
    expect(konso.betrag).toBeGreaterThan(0);
  });
  it("C8 · la dépense d'un chantier n'atteint JAMAIS l'autre", async () => {
    const week = macheWoche();
    const { beleg } = await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({ belegId: beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    const karlsruhe = postfachBaustellen([week]).find((k) => k.title === "Karlsruhe Gbf");
    expect(postfachKraftstoff(MEM["state:fuelreq"], karlsruhe, z, 7.5).belege).toHaveLength(0);
  });
  it("C9 · les Besondere Fahrten non rattachées se répartissent en forfait", async () => {
    const week = macheWoche();
    await bisBeleg({ ma: ANNA, freigegeben: 30, belegBetrag: 30, besonderheit: "Materialtransport" });
    await bisBeleg({ ma: BERND, freigegeben: 25, belegBetrag: 25, besonderheit: "Werkstattfahrt" });
    const pausch = pauschalKraftstoff(MEM["state:fuelreq"], {
      kaesten: postfachBaustellen([week]),
      tankbelegZuordnung: await lnManagementRepository.tankbelegZuordnungList(),
    });
    expect(pausch).toBeTruthy();
  });
  it("C10 · sans aucune donnée : le coût du chantier est 0 — pas de chiffre fantôme", () => {
    const konso = kraftstoffProBaustelle(MEM["state:fuelreq"] || {}, {
      namen: ["Speyer Bf"], anrs: ["A-4700"], weekTag: TAG, bi: 0, tankbelegZuordnung: {}, verbrauch: 7.5,
    });
    expect(konso.betrag || 0).toBe(0);
  });
});

// ============================================================
//  D · GARDES & CYCLE DU BELEG (10)
// ============================================================
describe("D · gardes & cycle du Beleg", () => {
  it("D1 · Anfrage introuvable → erreur nette", async () => {
    await expect(kraftstoffRepository.annehmen({ anfrageId: "gibt-es-nicht", betragFreigegeben: 40, notiz: "x", bearbeiter: MANAGER }))
      .rejects.toThrow(/nicht gefunden/);
  });
  it("D2 · transaction introuvable au dépôt du Beleg → erreur nette", async () => {
    await expect(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: "nix", dateiId: "f", belegBetrag: 10 }))
      .rejects.toThrow();
  });
  it("D3 · une Anfrage refusée ne crée PAS de transaction", async () => {
    const a = await einreichen(ANNA);
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "unnötig", bearbeiter: MANAGER });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id);
    expect(neu.transaktion).toBeFalsy();
  });
  it("D4 · le Beleg attendu naît avec la transaction : fehlt, relance stufe 1, montant versé", async () => {
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    const lt = await kraftstoffRepository.leitstand();
    const beleg = lt.anfragen.find((x) => x.id === anfrage.id).beleg;
    expect(beleg.status).toBe("fehlt");
    expect(beleg.erinnerungsStufe).toBe(1);
    expect(beleg.betragGesendet).toBe(40);
  });
  it("D5 · après le dépôt, le Beleg n'est plus « fehlt »", async () => {
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: 35 });
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.find((x) => x.id === anfrage.id).beleg.status).not.toBe("fehlt");
  });
  it("D6 · les comptes sont SÉPARÉS : la dette d'Anna ne touche pas Bernd", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    expect(await saldoVon(ANNA)).toBe(-12);
    expect(await saldoVon(BERND)).toBe(0);
  });
  it("D7 · la MÊME Anfrage acceptée deux fois EN MÊME TEMPS : une seule passe", async () => {
    const a = await einreichen(ANNA);
    const res = await Promise.allSettled([
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "1", bearbeiter: MANAGER }),
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "2", bearbeiter: MANAGER }),
    ]);
    expect(res.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(res.filter((r) => r.status === "rejected")).toHaveLength(1);
  });
  it("D8 · deux Anfragen différentes acceptées en parallèle → DEUX transactions distinctes", async () => {
    const a1 = await einreichen(ANNA);
    const a2 = await einreichen(BERND);
    await Promise.all([
      kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: MANAGER }),
      kraftstoffRepository.annehmen({ anfrageId: a2.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: MANAGER }),
    ]);
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.filter((x) => x.status === "angenommen")).toHaveLength(2);
  });
  it("D9 · le Leitstand voit TOUT, chaque MA seulement le sien", async () => {
    await einreichen(ANNA);
    await einreichen(BERND);
    expect((await kraftstoffRepository.leitstand()).anfragen).toHaveLength(2);
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).anfragen).toHaveLength(1);
  });
  it("D10 · freigegebenFuer : plusieurs conducteurs autorisés sur la même acceptation", async () => {
    const a = await einreichen(ANNA);
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: MANAGER,
      freigegebenFuer: [ANNA.name, BERND.name],
    });
    const neu = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id);
    expect(neu.freigegebenFuer).toEqual([ANNA.name, BERND.name]);
  });
});

// ============================================================
//  E · SYNCHRONISATION & VOLUME (5)
// ============================================================
describe("E · synchronisation & volume (n°85)", () => {
  it("E1 · deux Anfragen déposées au même instant survivent toutes les deux", async () => {
    await Promise.all([einreichen(ANNA), einreichen(BERND)]);
    expect((await kraftstoffRepository.leitstand()).anfragen).toHaveLength(2);
  });
  it("E2 · deux Belege déposés au même instant (transactions différentes) survivent", async () => {
    const r1 = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    const r2 = await bisBeleg({ ma: BERND, freigegeben: 30, belegBetrag: null });
    await Promise.all([
      kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: r1.tx.id, dateiId: "fa", belegBetrag: 40 }),
      kraftstoffRepository.belegEinreichen({ maId: BERND.id, transaktionId: r2.tx.id, dateiId: "fb", belegBetrag: 30 }),
    ]);
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.filter((x) => x.beleg && x.beleg.status !== "fehlt")).toHaveLength(2);
  });
  it("E3 · VOLUME : 30 Anfragen — rien ne se perd, les statuts tombent juste", async () => {
    for (let i = 0; i < 30; i++) await einreichen(i % 2 ? BERND : ANNA, { zielAdresse: "Ziel " + i + ", Speyer" });
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen).toHaveLength(30);
    expect(lt.anfragen.every((x) => x.status === "eingereicht")).toBe(true);
  });
  it("E4 · le refus reste documenté sur l'Anfrage — on saura toujours pourquoi", async () => {
    const a = await einreichen(ANNA);
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Fahrt unnötig", bearbeiter: MANAGER });
    const lt = await kraftstoffRepository.leitstand();
    expect(JSON.stringify(lt.anfragen.find((x) => x.id === a.id))).toContain("Fahrt unnötig");
  });
  it("E5 · le suivi du MA joint chaque transaction à son Anfrage", async () => {
    await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(u.anfragen.every((x) => x.status !== "angenommen" || (x.transaktion && x.transaktion.id))).toBe(true);
  });
});

// ============================================================
//  F · CHAT DE TRANSACTION & RÜCKZAHLUNG (5)
// ============================================================
describe("F · chat de transaction & cycle Rückzahlung", () => {
  it("F1 · MA et gestionnaire discutent SUR la transaction — le fil est conservé", async () => {
    const { tx } = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "ma", name: ANNA.name, text: "Umweg wegen Sperrung" });
    await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "leitstand", name: MANAGER, text: "Verstanden, passt" });
    const lt = await kraftstoffRepository.leitstand();
    expect((lt.chats || []).filter((c) => c.transaktionId === tx.id)).toHaveLength(2);
  });
  it("F2 · SYNCHRO : deux messages du chat au même instant — les deux restent", async () => {
    const { tx } = await bisBeleg({ ma: ANNA, freigegeben: 40, belegBetrag: null });
    await Promise.all([
      kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "ma", name: ANNA.name, text: "A" }),
      kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "leitstand", name: MANAGER, text: "B" }),
    ]);
    const lt = await kraftstoffRepository.leitstand();
    expect((lt.chats || []).filter((c) => c.transaktionId === tx.id)).toHaveLength(2);
  });
  it("F3 · Rückzahlung exigée → offen, et le MA reçoit un KRITISCH", async () => {
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 12, grund: "Beleg unter Auszahlung", bearbeiter: MANAGER,
    });
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.rueckzahlungen.find((r) => r.anfrageId === anfrage.id).status).toBe("offen");
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    const n = (await notificationsRepository.list({ art: "ma", id: ANNA.id }))
      .find((x) => x.typ === "kraftstoff_rueckzahlung");
    expect(n && n.prioritaet).toBe("kritisch");
  });
  it("F4 · pas de DEUXIÈME Rückzahlung ouverte sur la même Anfrage", async () => {
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 12, grund: "…", bearbeiter: MANAGER });
    await expect(kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 12, grund: "…", bearbeiter: MANAGER,
    })).rejects.toThrow();
  });
  it("F5 · Rückzahlung erledigt : le statut change et le MA est informé", async () => {
    const { anfrage } = await bisBeleg({ ma: ANNA, freigegeben: 50, belegBetrag: 38 });
    await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 12, grund: "…", bearbeiter: MANAGER });
    let lt = await kraftstoffRepository.leitstand();
    const r = lt.rueckzahlungen.find((x) => x.anfrageId === anfrage.id);
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "zurueckgezahlt" });
    lt = await kraftstoffRepository.leitstand();
    expect(lt.rueckzahlungen.find((x) => x.id === r.id).status).not.toBe("offen");
  });
});
