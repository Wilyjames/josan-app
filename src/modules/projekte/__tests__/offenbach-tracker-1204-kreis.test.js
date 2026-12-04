// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — LE CIRCUIT « LV & Lose » d'un projet
//  Offenbach par les VRAIES portes du dépôt (projekteRepository sur le stockage en mémoire, aucune base) :
//  la case « Nachtrag-Modell » (AN puis AUS) → saisie des LN libérés dans le Los → Rechnung brutto / bezahlt am →
//  Bestell-Nr. et budget du Los (Parameter) → dépassement → NT-Antrag → registre (NT-010-001, prix figé) →
//  Genehmigt (Menge et budget du Los montent) → case AUS : l'écran d'hier, AUCUNE donnée perdue.
//  Les gestes sont ceux des écrans, mot pour mot : LnErfassen (abrufe + 1), lnFeldPatch, parameterPatch(eingabenLesen),
//  ntAntragZuNachtrag + nachtragErfassen + nachtragStatus (preiseFix, mengenGenehmigt), aendern({ nachtragModell }).
//  Sources : docs/NACHTRAG-TRACKER-SPEC.md, bus travail/M3/NACHTRAG-MODELL-1203.md §7, travail/M11/PRUEFUNG-nachtrag-modell-1203.md.
//  DONNÉES INVENTÉES. Aucun code applicatif touché par ce lot.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../logic.js";
import { bueroProjekt, alleLn, LN, LOS_ID, LV_NETTO_CT, HEUTE } from "./fixtures/offenbach-tracker-1204.js";

const SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
const { projekteRepository: repo } = await import("../repository.js");
const { modellStand, modellProjekt, ntAntragZuNachtrag, preiseFixFuer, modellSchritte, MODELL_STATUS, NACHTRAG_MODELL_SCHALTER, STATUS, LN_STATUS } = await import("../nachtragModell.js");
const { modellNachtraege } = await import("../nachtragModellSchirm.js");
const { trackerStand, lnFeldPatch } = await import("../trackerDaten.js");
const { ntAntrag, ntAntragEingang } = await import("../ntAntrag.js");
const { parameterPatch, eingabenLesen, lvZellePatch } = await import("../trackerEinstellungen.js");
const { mengenFuerEntscheid } = await import("../trackerStatus.js");
const { lnMengenAusEingabe } = await import("../eingabe.js");
const { HANDLUNG } = await import("../alarmZentrale.js");

const GF = "Leitung (erfunden)";
const ID = "erfunden-e990000010";
const projekt = async () => (await sGet(PROJEKTE_KEY, [])).find((p) => p.id === ID);
const nachtraege = () => sGet(NACHTRAG_KEY, []);
const stand = async (zuordnung = {}) => modellStand(await projekt(), { reg: [], zuordnung, nachtraege: await nachtraege() }, { heute: HEUTE });
const pos = (L, nr) => L.positionen.find((z) => z.nr === nr);
/** Le geste de LnErfassen (LvLosePanel.jsx) : la ligne s'ajoute aux abrufe du Los, par la porte aendern. */
const lnErfassen = (abruf) => repo.aendern(ID, (p) => ({ lose: (p.lose || []).map((l) => (l.id === LOS_ID ? { ...l, abrufe: [...(l.abrufe || []), abruf] } : l)) }), GF);
/** Les quatre LN saisis comme à l'écran : LN, Rechnungs-Nr., Datum, Mengen ; puis Rechnung brutto et bezahlt am dans l'onglet du Los. */
async function vierLnErfassen() {
  const alle = alleLn();
  for (const a of alle) {
    const eingabe = Object.fromEntries(Object.entries(a.mengen).map(([nr, m]) => [nr, String(m).replace(".", ",")]));   // tapé à l'allemande : « 62,5 »
    const gelesen = lnMengenAusEingabe(eingabe);
    expect(gelesen.ungueltig).toEqual([]);
    await lnErfassen({ ln: a.ln, rechnungNr: a.rechnungNr, datum: a.datum, mengen: gelesen.mengen });
  }
  for (const [i, a] of alle.entries()) {
    if (a.rechnungBrutto != null) await repo.aendern(ID, lnFeldPatch(LOS_ID, i, "rechnungBrutto", a.rechnungBrutto), GF);
    if (a.bezahltAm) await repo.aendern(ID, lnFeldPatch(LOS_ID, i, "bezahltAm", a.bezahltAm), GF);
  }
}
/** Le NT-Antrag du modèle (NachtragModellPanel#uebernehmen) : erfassen, puis Prüfung → eingereicht avec les prix figés. */
async function antragUebernehmen(eingaben) {
  const p = await projekt(); const alle = await nachtraege(); const s = await stand();
  const los = p.lose[0]; const a = ntAntrag({ projekt: p, los, ...ntAntragEingang(los, s.lose[0], s.param), eingaben, heute: HEUTE });
  const neu = ntAntragZuNachtrag({ projektId: p.id, los, rang: 0, antrag: a, nachtraege: alle });
  const { ntNr, ...eintrag } = neu;
  let n = await repo.nachtragErfassen({ ...eintrag, clientRequestId: "antrag-" + ntNr }, GF);
  for (const schritt of modellSchritte(n.status).find((g) => g.nach === MODELL_STATUS.BEANTRAGT).schritte)
    n = await repo.nachtragStatus(n.id, schritt, GF, "", { istGf: true, ...(schritt === "eingereicht" ? { preiseFix: preiseFixFuer(n, los) } : {}) });
  return { n, ntNr, antrag: a };
}
/** Toutes les positions à 0 (= refusées) sauf celles nommées : seules celles-ci partent au registre. */
const nur = (mengen) => ({ ...Object.fromEntries(bueroProjekt().lose[0].positionen.map((q) => [q.nr, "0"])), ...mengen });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(SCHALTER)) delete SCHALTER[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ drole: "chefin", name: GF });
  SCHALTER[NACHTRAG_MODELL_SCHALTER] = "an"; SCHALTER["projekte:nachtrag_tracker"] = "an";   // la prod du 04.12
  await sSet(PROJEKTE_KEY, [bueroProjekt()]);   // le projet tel que posé en prod : un Los, 17 positions, aucun LN, sans la case
});
afterEach(() => { setVerlaufAkteur(null); });

describe("① la case « Nachtrag-Modell für dieses Projekt » : AN", () => {
  it("le projet posé n'a pas la case ; la Leitung la coche par la porte aendern ; le projet devient « du modèle »", async () => {
    expect(modellProjekt(await projekt())).toBe(false);
    await repo.aendern(ID, { nachtragModell: true }, GF);
    const p = await projekt();
    expect(p.nachtragModell).toBe(true);
    expect(modellProjekt(p)).toBe(true);
    expect(p.lose[0].positionen).toHaveLength(17);          // rien d'autre n'a bougé
    expect(p.ln_modus).toBe("infrago_buero");
  });
});

describe("② les LN libérés saisis dans le Los : la consommation arrive juste", () => {
  beforeEach(async () => { await repo.aendern(ID, { nachtragModell: true }, GF); await vierLnErfassen(); });
  it("les 4 lignes sont dans le Los, quantités décimales comprises (« 62,5 » → 62.5), dans l'ordre de saisie", async () => {
    const l = (await projekt()).lose[0];
    expect(l.abrufe.map((a) => a.ln)).toEqual(["X-2026-0001", "X-2027-0001", "X-2027-0002", "X-2027-0003"]);
    expect(l.abrufe[1].mengen).toEqual(LN.zwei().mengen);
    expect(l.abrufe[0]).toMatchObject({ rechnungNr: "RE-E-001", rechnungBrutto: 22662.36, bezahltAm: "2027-01-15", datum: "2026-12-20" });
  });
  it("le modèle : payé 54 712,90 €, reste 54 270,60 €, 4 alarmes, 1 Achtung — comme le calcul à la main", async () => {
    const L = (await stand()).lose[0];
    expect(L.ln.map((x) => x.status)).toEqual([LN_STATUS.BEZAHLT, LN_STATUS.BEZAHLT, LN_STATUS.RE_OFFEN, LN_STATUS.RE_FEHLT]);
    expect(L.kpi).toMatchObject({ budgetCt: LV_NETTO_CT, bezahltCt: 5471290, restCt: 5427060, reOffenCt: 870000, posAlarm: 4, posAchtung: 1 });
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeBezahlt: 70, rest: -10, status: STATUS.ERSCHOEPFT, handlung: HANDLUNG.JETZT });
    expect(pos(L, "01.01.0050")).toMatchObject({ mengeBezahlt: 62.5, rest: 0, status: STATUS.ERSCHOEPFT });
  });
  it("« bezahlt am » retiré → la ligne redevient « RE offen » et rend ses quantités (aucune transition imposée)", async () => {
    await repo.aendern(ID, lnFeldPatch(LOS_ID, 1, "bezahltAm", ""), GF);
    const L = (await stand()).lose[0];
    expect(L.ln[1].status).toBe(LN_STATUS.RE_OFFEN);
    expect(L.kpi).toMatchObject({ bezahltCt: 1904400, posAlarm: 0 });
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeBezahlt: 0, inOffenenRE: 70, status: STATUS.OK });
  });
  it("Rechnungs-Nr. posée après coup sur ④ + Rechnung brutto : « RE fehlt » → « RE offen »", async () => {
    await repo.aendern(ID, (p) => ({ lose: p.lose.map((l) => ({ ...l, abrufe: l.abrufe.map((x, j) => (j === 3 ? { ...x, rechnungNr: "RE-E-004" } : x)) })) }), GF);   // LnRechnungNrFeld
    await repo.aendern(ID, lnFeldPatch(LOS_ID, 3, "rechnungBrutto", 1844.5), GF);
    const L = (await stand()).lose[0];
    expect(L.ln[3]).toMatchObject({ status: LN_STATUS.RE_OFFEN, abweichungCt: 0 });
    expect(pos(L, "01.01.0010").inOffenenRE).toBe(150);
  });
  it("sous rechnung:bezahlt_1130 (AN en prod) : le paiement se LIT dans la Zuordnung du LN-Management, pas dans le Los", async () => {
    SCHALTER["rechnung:bezahlt_1130"] = "an";
    const ohne = (await stand({})).lose[0];
    expect(ohne.ln.map((x) => x.status)).toEqual([LN_STATUS.RE_OFFEN, LN_STATUS.RE_OFFEN, LN_STATUS.RE_OFFEN, LN_STATUS.RE_FEHLT]);   // le « bezahlt am » du Los est inerte
    expect(ohne.kpi).toMatchObject({ bezahltCt: 0, posAlarm: 0 });
    const zuordnung = { k1: { nr: "re-e-001", bestaetigt: true, bezahltAm: "2027-01-15" }, k2: { nr: "RE-E-002", bestaetigt: true, bezahltAm: "2027-02-20" },
      k3: { nr: "RE-E-003", bestaetigt: false, bezahltAm: "2027-03-01" } };   // non confirmée : ne compte pas
    const mit = (await stand(zuordnung)).lose[0];
    expect(mit.ln.map((x) => x.status)).toEqual([LN_STATUS.BEZAHLT, LN_STATUS.BEZAHLT, LN_STATUS.RE_OFFEN, LN_STATUS.RE_FEHLT]);
    expect(mit.kpi).toMatchObject({ bezahltCt: 5471290, posAlarm: 4 });
  });
});

describe("③ Bestell-Nr. et budget du Los (Parameter)", () => {
  beforeEach(async () => { await repo.aendern(ID, { nachtragModell: true }, GF); await vierLnErfassen(); });
  const eingaben = (los) => ({ alarm: "", warn: "", mwst: "", ziel: "", toleranzEur: "", beginn: "", ende: "", auftraggeber: "Auftraggeber AG (erfunden)", vergabeNr: "99TST00001",
    massnahme: "Maßnahme Nordkai (erfunden)", lose: { [LOS_ID]: { kurz: "Los 010", bestellNr: "", budgetNetto: "", ntManuellNetto: "", farbe: "", ...los } } });
  it("la Bestell-Nr. se saisit par Los et se relit sur le Los du modèle (D16) ; vidée, elle disparaît", async () => {
    await repo.aendern(ID, parameterPatch(eingabenLesen(eingaben({ bestellNr: " 0099/TST/00000011 " }))), GF);
    expect((await projekt()).lose[0].bestellNr).toBe("0099/TST/00000011");
    expect((await stand()).lose[0].bestellNr).toBe("0099/TST/00000011");
    await repo.aendern(ID, parameterPatch(eingabenLesen(eingaben({ bestellNr: "" }))), GF);
    expect("bestellNr" in (await projekt()).lose[0]).toBe(false);
    expect((await stand()).lose[0].bestellNr).toBe("");
  });
  it("le budget commandé « 100.000,00 » se lit 100 000 € : INFORMATION sous le modèle (écart −8 983,50 €), le reste ne bouge pas", async () => {
    await repo.aendern(ID, parameterPatch(eingabenLesen(eingaben({ bestellNr: "0099/TST/00000010", budgetNetto: "100.000,00" }))), GF);
    expect((await projekt()).lose[0].budgetNetto).toBe(100000);
    const L = (await stand()).lose[0];
    expect(L.kpi).toMatchObject({ budgetCt: LV_NETTO_CT, budgetDbCt: 10000000, budgetDbAbweichungCt: -898350, restCt: 5427060 });
  });
  it("case AUS (écran d'hier, Tracker T51) : le même budget commandé REMPLACE le LV netto — reste 45 287,10 €", async () => {
    await repo.aendern(ID, parameterPatch(eingabenLesen(eingaben({ budgetNetto: "100000" }))), GF);
    const t = trackerStand(await projekt(), { reg: [], zuordnung: {}, nachtraege: [] }, { heute: HEUTE }).lose[0];
    expect(t.kpi.budget).toBe(100000);
    expect(Math.round(t.kpi.restNetto * 100)).toBe(4528710);   // 100 000,00 − 54 712,90
  });
  it("un budget négatif ou illisible est refusé avant toute écriture", () => {
    expect(eingabenLesen(eingaben({ budgetNetto: "-5" })).fehler).toBeTruthy();
    expect(eingabenLesen(eingaben({ budgetNetto: "abc" })).fehler).toBeTruthy();
  });
});

describe("④ dépassement → NT-Antrag → registre → Genehmigt", () => {
  beforeEach(async () => { await repo.aendern(ID, { nachtragModell: true }, GF); await vierLnErfassen(); });
  it("le NT-Antrag propose max(seuil, besoin) par position ; l'en-tête porte Bestell-Nr., Projekt-Nr., Zeitraum du Los", async () => {
    const p = await projekt(); const s = await stand();
    const a = ntAntrag({ projekt: p, los: p.lose[0], ...ntAntragEingang(p.lose[0], s.lose[0], s.param), eingaben: {}, heute: HEUTE });
    expect(a.zeilen).toHaveLength(17);
    expect(a.kopf).toMatchObject({ bestellNr: "0099/TST/00000010", projektNr: "E990000010", auftraggeber: "Auftraggeber AG (erfunden)", vergabeNr: "99TST00001",
      zeitraum: { von: "2026-12-01", bis: "2027-12-31" } });
    expect(a.zeilen.find((z) => z.nr === "03.01.0030")).toMatchObject({ rest: -10, vorschlag: 344, status: STATUS.ERSCHOEPFT });   // max(40, 344)
    expect(a.budget).toMatchObject({ bisher: 108983.5, rest: 54270.6 });
  });
  it("« Ins Register übernehmen » : UN Nachtrag « NT-010-001 », Beantragt, prix figés, « NT läuft – nachfassen »", async () => {
    const { n, ntNr, antrag } = await antragUebernehmen(nur({ "03.01.0030": "40", "01.01.0050": "32" }));
    expect(ntNr).toBe("NT-010-001");
    expect(antrag.summen).toMatchObject({ netto: 1072, mwst: 203.68, brutto: 1275.68 });   // 40 × 2,00 + 32 × 31,00
    expect(n).toMatchObject({ status: "eingereicht", ref: `lv:${LOS_ID}`, betrag: 1072, betreff: "NT-010-001 · Mengenermittlung Los 010" });
    expect(n.positionen.map((q) => [q.nr, q.preis, q.menge])).toEqual([["01.01.0050", 31, 32], ["03.01.0030", 2, 40]]);
    const s = await stand(); const L = s.lose[0];
    expect(s.register.map((r) => [r.ntNr, r.position, r.status, r.preisFix, r.betragBeantragtCt])).toEqual([
      ["NT-010-001", "01.01.0050", "Beantragt", true, 99200], ["NT-010-001", "03.01.0030", "Beantragt", true, 8000]]);
    expect(L.kpi).toMatchObject({ beantragtOffen: 1, beantragtOffenCt: 107200, budgetCt: LV_NETTO_CT });
    expect(pos(L, "03.01.0030")).toMatchObject({ ntBeantragt: 40, handlung: HANDLUNG.NACHFASSEN, status: STATUS.ERSCHOEPFT });
    expect(pos(L, "01.02.0040").handlung).toBe(HANDLUNG.JETZT);   // pas dans ce Nachtrag : toujours à demander
  });
  it("le prix du LV change APRÈS le « Beantragt » : le montant du Nachtrag ne bouge pas (D11, Prüfung M11 point 3)", async () => {
    await antragUebernehmen(nur({ "03.01.0030": "40" }));
    await repo.aendern(ID, lvZellePatch(LOS_ID, "03.01.0030", "preis", 3), GF);
    const s = await stand();
    expect(s.register[0]).toMatchObject({ preis: 2, preisFix: true, betragBeantragtCt: 8000 });
    expect(s.lose[0].kpi.budgetCt).toBe(LV_NETTO_CT + 6000);   // seul le LV : 60 × (3,00 − 2,00)
  });
  it("Genehmigt avec Menge genehmigt (préremplie = demandée) : Menge et budget du Los montent, l'alarme tombe", async () => {
    const { n } = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    const mg = mengenFuerEntscheid(n, undefined);
    expect(mg).toEqual({ "03.01.0030": "80" });
    await repo.nachtragStatus(n.id, "genehmigt", GF, "", { istGf: true, mengenGenehmigt: mg });
    const L = (await stand()).lose[0];
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeNT: 80, gesamt: 140, rest: 70, status: STATUS.OK, ntBeantragt: 0 });
    expect(L.kpi).toMatchObject({ genehmigt: 1, genehmigtCt: 16000, budgetCt: LV_NETTO_CT + 16000, posAlarm: 3, beantragtOffen: 0 });
  });
  it("la décision est réservée : sans istGf, « genehmigt » est refusé et rien ne change", async () => {
    const { n } = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    await expect(repo.nachtragStatus(n.id, "genehmigt", "Projektmanager (erfunden)", "", { istGf: false, mengenGenehmigt: { "03.01.0030": "80" } })).rejects.toThrow();
    expect((await nachtraege())[0].status).toBe("eingereicht");
    expect((await stand()).lose[0].kpi.genehmigt).toBe(0);
  });
  it("Abgelehnt (le motif n'est pas exigé par la spec — D13 ne l'exige que pour « Storniert ») : compté « abgelehnt », sans effet", async () => {
    const { n } = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    await repo.nachtragStatus(n.id, "abgelehnt", GF, "Auftraggeber lehnt ab (erfunden)", { istGf: true });
    const L = (await stand()).lose[0];
    expect(L.kpi).toMatchObject({ abgelehnt: 1, genehmigt: 0, budgetCt: LV_NETTO_CT });
    expect(pos(L, "03.01.0030").handlung).toBe(HANDLUNG.JETZT);
  });
  it("deuxième Nachtrag du même Los : « NT-010-002 » ; les deux numérotations (écran et moteur) concordent", async () => {
    await antragUebernehmen(nur({ "03.01.0030": "40" }));
    const { ntNr } = await antragUebernehmen(nur({ "01.02.0040": "60" }));
    expect(ntNr).toBe("NT-010-002");
    const alle = await nachtraege();
    expect(modellNachtraege(await projekt(), alle).map((e) => e.ntNr)).toEqual(["NT-010-001", "NT-010-002"]);
    expect([...new Set((await stand()).register.map((r) => r.ntNr))]).toEqual(["NT-010-001", "NT-010-002"]);
  });
});

describe("⑤ la case : AUS — l'écran d'hier revient, les données restent", () => {
  it("décochée : le drapeau tombe, LN, Nachträge, Bestell-Nr. et LV sont intacts ; recochée : le modèle retrouve tout", async () => {
    await repo.aendern(ID, { nachtragModell: true }, GF); await vierLnErfassen();
    const { n } = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    await repo.nachtragStatus(n.id, "genehmigt", GF, "", { istGf: true, mengenGenehmigt: { "03.01.0030": "80" } });
    const vorherNt = JSON.stringify(await nachtraege()); const vorherLos = JSON.stringify((await projekt()).lose);
    const vorherKpi = (await stand()).lose[0].kpi;

    await repo.aendern(ID, { nachtragModell: false }, GF);
    const p = await projekt();
    expect(p.nachtragModell).toBe(false);
    expect(modellProjekt(p)).toBe(false);                       // LvLosePanel rend l'écran d'hier
    expect(JSON.stringify(await nachtraege())).toBe(vorherNt);  // state:nachtraege inchangé, aucun NT perdu
    expect(JSON.stringify(p.lose)).toBe(vorherLos);
    // l'écran d'hier (Tracker T51, AN en prod) lit les mêmes LN et le même Nachtrag genehmigt
    const t = trackerStand(p, { reg: [], zuordnung: {}, nachtraege: await nachtraege() }, { heute: HEUTE }).lose[0];
    expect(t.positionen.find((z) => z.nr === "03.01.0030")).toMatchObject({ mengeNT: 80, gesamt: 140, mengeBezahlt: 70, rest: 70 });
    expect(t.kpi.lnBezahlt).toBe(2);

    await repo.aendern(ID, { nachtragModell: true }, GF);
    expect((await stand()).lose[0].kpi).toEqual(vorherKpi);
  });
  it("clé globale AUS (projekte:nachtrag_modell_1203) : la case cochée ne fait rien — le calcul d'hier, données intactes", async () => {
    await repo.aendern(ID, { nachtragModell: true }, GF); await vierLnErfassen();
    delete SCHALTER[NACHTRAG_MODELL_SCHALTER];
    const p = await projekt();
    expect(p.nachtragModell).toBe(true);
    expect(p.lose[0].abrufe).toHaveLength(4);
    const t = trackerStand(p, { reg: [], zuordnung: {}, nachtraege: [] }, { heute: HEUTE }).lose[0];
    expect(t.kpi.posAlarm).toBe(4);
  });
});
