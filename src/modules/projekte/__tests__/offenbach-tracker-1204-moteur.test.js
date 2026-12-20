// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — LE CALCUL sur un projet à la forme
//  d'un projet Offenbach : UN Los, 17 positions, LN libérés saisis dans le Los, budget par Los, Bestell-Nr.,
//  dépassement → Nachtrag. Sources : docs/NACHTRAG-TRACKER-SPEC.md (§3, §4) et bus travail/M3/NACHTRAG-MODELL-1203.md
//  (§2, §3, §7 décisions D1–D17). Chaque nombre attendu est CALCULÉ À LA MAIN (en commentaire), pas relu du moteur.
//  DONNÉES INVENTÉES (fixtures/offenbach-tracker-1204.js). Aucun code applicatif touché par ce lot.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachtragModell, modellStand, modellProjekt, brutto, losCode, naechsteNtNr, STATUS, LN_STATUS } from "../nachtragModell.js";
import { HANDLUNG } from "../alarmZentrale.js";
import { bueroProjekt, bueroProjektMitLn, LN, OZ, LV_NETTO_CT, LV_BRUTTO_CT, BESTELL_NR, ZEITRAUM, LOS_ID, HEUTE, leereDaten } from "./fixtures/offenbach-tracker-1204.js";

const stand = (projekt, nachtraege = [], heute = HEUTE) => modellStand(projekt, { ...leereDaten(), nachtraege }, { heute });
const pos = (L, nr) => L.positionen.find((z) => z.nr === nr);
const NT = (status, positionen, extra = {}) => ({ id: "nt-1", projektId: "erfunden-e990000010", nr: "N-001", ref: `lv:${LOS_ID}`, typ: "budget", betreff: "NT (erfunden)", betrag: 0, status, positionen, verlauf: [], ...extra });

describe("① un Los de 17 positions : le LV, le budget du Los, la Bestell-Nr.", () => {
  const s = stand(bueroProjekt());
  const L = s.lose[0];
  it("UN Los, 17 positions dans l'ordre du LV, clé = OZ sans point final", () => {
    expect(s.lose).toHaveLength(1);
    expect(L.positionen.map((z) => z.nr)).toEqual(OZ);
    expect(L.positionen).toHaveLength(17);
  });
  it("budget du Los = Σ prix × Menge LV = 108 983,50 € netto ; 129 690,37 € brutto (D1, D3)", () => {
    expect(L.kpi.lvNettoCt).toBe(LV_NETTO_CT);
    expect(L.kpi.budgetCt).toBe(LV_NETTO_CT);
    expect(brutto(L.kpi.lvNettoCt, s.param.mwst)).toBe(LV_BRUTTO_CT);
    expect(s.cockpit.budgetCt).toBe(LV_NETTO_CT);
  });
  it("sans LN : rien n'est consommé, toutes les positions « OK », aucune proposition de Nachtrag", () => {
    expect(L.kpi).toMatchObject({ bezahltCt: 0, restCt: LV_NETTO_CT, restAnteil: 1, status: STATUS.OK, posAlarm: 0, posAchtung: 0, ntVorschlagCt: 0, lnBezahlt: 0 });
    expect(L.positionen.every((z) => z.status === STATUS.OK && z.rest === z.mengeLV && z.handlung === HANDLUNG.NICHTS)).toBe(true);
    expect(L.kachel).toBe("OK");
  });
  it("le Los porte SA Bestell-Nr. et SA période (D16) ; code « 010 » → NT-010-001 (D10)", () => {
    expect(L.bestellNr).toBe(BESTELL_NR);
    expect(L.zeitraum).toEqual(ZEITRAUM);
    expect(L.code).toBe("010");
    expect(naechsteNtNr(bueroProjekt().lose[0], 0, [])).toBe("NT-010-001");
    // un Kurzname sans chiffre (la Leitung l'a renommé) : le code vient des 3 derniers chiffres de la Projekt-Nr.
    expect(losCode({ kurz: "Nordkai", projektNr: "E990000012" }, 0)).toBe("012");
  });
  it("paramètres par défaut du classeur : 25 % / 40 % / 50 % / 19 % ; dates = Zeitraum du projet ; 13 mois de courbe", () => {
    expect(s.param).toMatchObject({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19, beginn: "2026-12-01", ende: "2027-12-31", nachfassenTage: 14 });
    expect(s.monate.map((m) => m.monat)).toEqual(["2026-12-01", "2027-01-01", "2027-02-01", "2027-03-01", "2027-04-01", "2027-05-01", "2027-06-01",
      "2027-07-01", "2027-08-01", "2027-09-01", "2027-10-01", "2027-11-01", "2027-12-01"]);
  });
  it("la case : sans drapeau le projet n'est PAS du modèle ; avec nachtragModell === true il l'est", () => {
    expect(modellProjekt(bueroProjekt())).toBe(false);
    expect(modellProjekt(bueroProjekt("010", { nachtragModell: false }))).toBe(false);
    expect(modellProjekt(bueroProjekt("010", { nachtragModell: true }))).toBe(true);
    expect(modellProjekt({ nachtragModell: true, lose: [] })).toBe(false);   // sans Los : pas de modèle
  });
});

describe("② les LN libérés saisis dans le Los : consommation par position", () => {
  const s = stand(bueroProjektMitLn());
  const L = s.lose[0];
  it("statut de chaque LN : payé, payé, facture ouverte, facture manquante", () => {
    expect(L.ln.map((x) => [x.ln, x.status])).toEqual([["X-2026-0001", LN_STATUS.BEZAHLT], ["X-2027-0001", LN_STATUS.BEZAHLT],
      ["X-2027-0002", LN_STATUS.RE_OFFEN], ["X-2027-0003", LN_STATUS.RE_FEHLT]]);
  });
  it("valeur de chaque LN = Σ quantité × prix du Los : 19 044,00 · 35 668,90 · 8 700,00 · 1 550,00 € netto ; écart facture − LN = 0", () => {
    expect(L.ln.map((x) => x.wertNettoCt)).toEqual([1904400, 3566890, 870000, 155000]);
    expect(L.ln.map((x) => x.wertBruttoCt)).toEqual([2266236, 4244599, 1035300, 184450]);
    expect(L.ln.slice(0, 3).map((x) => x.abweichungCt)).toEqual([0, 0, 0]);
  });
  // gesamt (= Menge LV, aucun NT), bezahlt = Σ des LN PAYÉS seulement, rest, statut (seuils 25 % / 40 %).
  const ERWARTET = [
    ["01.01.0010", 1000, 500, 500, STATUS.OK],                  // 200 + 300 ; ③ (100) est « offen », ④ (50) ne compte nulle part
    ["01.01.0020", 100, 20, 80, STATUS.OK],
    ["01.01.0030", 400, 80, 320, STATUS.OK],
    ["01.01.0040", 120, 72, 48, STATUS.ACHTUNG],                // 48 / 120 = 40,0 % : la borne « Achtung » incluse
    ["01.01.0050", 62.5, 62.5, 0, STATUS.ERSCHOEPFT],           // reste 0 : épuisé
    ["01.02.0010", 2000, 1100, 900, STATUS.OK],                 // 400 + 700 → 45 %
    ["01.02.0020", 200, 40, 160, STATUS.OK],
    ["01.02.0030", 800, 160, 640, STATUS.OK],
    ["01.02.0040", 240, 180, 60, STATUS.ALARM],                 // 60 / 240 = 25,0 % : la borne « Alarm » incluse
    ["01.02.0050", 125.5, 100.5, 25, STATUS.ALARM],             // 25 / 125,5 = 19,9 %
    ["03.01.0010", 40, 10, 30, STATUS.OK],
    ["03.01.0020", 300, 60, 240, STATUS.OK],
    ["03.01.0030", 60, 70, -10, STATUS.ERSCHOEPFT],             // DÉPASSEMENT : 70 payés pour 60 au LV
    ["03.01.0040", 40, 0, 40, STATUS.OK],
    ["03.02.0010", 150, 0, 150, STATUS.OK],
    ["03.02.0020", 150, 0, 150, STATUS.OK],
    ["03.02.0030", 150, 0, 150, STATUS.OK],
  ];
  it.each(ERWARTET)("position %s : gesamt %d · payé %d · reste %d · %s", (nr, gesamt, bezahlt, rest, status) => {
    const z = pos(L, nr);
    expect(z.gesamt).toBe(gesamt); expect(z.mengeBezahlt).toBe(bezahlt); expect(z.rest).toBe(rest); expect(z.status).toBe(status);
  });
  it("les 17 positions sont toutes jugées, aucune quantité sur une position inconnue", () => {
    expect(ERWARTET.map((e) => e[0])).toEqual(OZ);
    expect(L.ln.every((x) => x.unbekannt.length === 0)).toBe(true);
  });
  it("facture ouverte ③ : ses quantités sont « in offenen RE », pas déduites ; ④ (sans facture) ne compte nulle part", () => {
    expect(pos(L, "01.01.0010")).toMatchObject({ inOffenenRE: 100, restNachOffenenRE: 400 });
    expect(pos(L, "01.02.0010")).toMatchObject({ inOffenenRE: 200, restNachOffenenRE: 700 });
  });
  it("budget du Los : payé 54 712,90 € · reste 54 270,60 € (49,8 %) · RE offen 8 700,00 € · reste après RE 45 570,60 €", () => {
    expect(L.kpi).toMatchObject({ budgetCt: LV_NETTO_CT, bezahltCt: 5471290, restCt: 5427060, reOffenCt: 870000, restNachOffenenRECt: 4557060,
      lnBezahlt: 2, reOffenAnzahl: 1, status: STATUS.OK, letzterBezahlterLN: "2027-01-31" });
    expect(L.kpi.restAnteil).toBeCloseTo(5427060 / 10898350, 12);
    expect(L.kpi.lnWertAbweichungCt).toBe(0);   // Σ LN × prix = Σ factures nettes : les deux bases concordent
  });
  it("4 positions en alarme (2 épuisées, 2 ≤ 25 %), 1 « Achtung » ; la tuile dit « 4 Alarme »", () => {
    expect(L.kpi).toMatchObject({ posAlarm: 4, posAchtung: 1 });
    expect(L.kachel).toBe("4 Alarme");
    expect(s.cockpit).toMatchObject({ posAlarm: 4, loseMitAlarm: 1, lnBezahlt: 2, reOffenAnzahl: 1 });
  });
  it("courbe : payé au mois du PAIEMENT (janvier 19 044,00 · février 35 668,90), reste fin février = 54 270,60 €", () => {
    const m = (iso) => s.monate.find((x) => x.monat === iso).lose[0];
    expect(m("2026-12-01")).toMatchObject({ bezahltCt: 0, restEndeCt: LV_NETTO_CT });
    expect(m("2027-01-01")).toMatchObject({ bezahltCt: 1904400, restEndeCt: 8993950 });
    expect(m("2027-02-01")).toMatchObject({ bezahltCt: 3566890, restEndeCt: 5427060 });
    expect(m("2027-12-01").restEndeCt).toBe(5427060);
  });
});

describe("③ dépassement → Nachtrag : proposition, Alarm-Zentrale", () => {
  const s = stand(bueroProjektMitLn());
  const L = s.lose[0];
  it("proposition au seuil (ramener le reste à 50 %) : ceil(gesamt × 0,5 − rest)", () => {
    expect(pos(L, "03.01.0030").ntSchwelle).toBe(40);    // 60 × 0,5 − (−10) = 40
    expect(pos(L, "01.01.0050").ntSchwelle).toBe(32);    // 62,5 × 0,5 − 0 = 31,25 → 32
    expect(pos(L, "01.02.0040").ntSchwelle).toBe(60);    // 240 × 0,5 − 60 = 60
    expect(pos(L, "01.02.0050").ntSchwelle).toBe(38);    // 125,5 × 0,5 − 25 = 37,75 → 38
    expect(pos(L, "01.01.0040").ntSchwelle).toBe(0);     // « Achtung » : pas de proposition au seuil
    expect(pos(L, "01.01.0010").ntSchwelle).toBe(0);
  });
  it("besoin prévisionnel (D8, depuis heute) : 01.01.0010 → 1 886 h ; proposition = max(seuil, besoin) (D7)", () => {
    // dernier LN payé 31.01.2027 → 61 jours depuis le 01.12.2026 = 2,0041 mois ; 500 h payées → 249,49 h / mois ;
    // du 15.03.2027 au 31.12.2027 : 291 jours = 9,5606 mois → 2 385,25 h − 500 h de reste = 1 885,25 → 1 886.
    const z = pos(L, "01.01.0010");
    expect(z.verbrauch).toBeCloseTo(500 / (61 / 30.4375), 9);
    expect(z.ntBedarf).toBe(1886);
    expect(z.ntVorschlag).toBe(1886);
    expect(z.handlung).toBe(HANDLUNG.EINPLANEN);
    expect(pos(L, "03.01.0040")).toMatchObject({ verbrauch: 0, ntBedarf: 0, ntVorschlag: 0, handlung: HANDLUNG.NICHTS });   // jamais consommée
  });
  it("Handlung : les 4 positions en alarme disent « ➜ NT jetzt beantragen »", () => {
    for (const nr of ["03.01.0030", "01.01.0050", "01.02.0040", "01.02.0050"]) expect(pos(L, nr).handlung).toBe(HANDLUNG.JETZT);
  });
  it("Alarm-Zentrale : les 17 positions classées par % Rest croissant, égalité → ordre du LV", () => {
    expect(L.alarm.zeilen.map((z) => z.nr)).toEqual(["03.01.0030", "01.01.0050", "01.02.0050", "01.02.0040", "01.01.0040", "01.02.0010", "01.01.0010", "03.01.0010",
      "01.01.0020", "01.01.0030", "01.02.0020", "01.02.0030", "03.01.0020", "03.01.0040", "03.02.0010", "03.02.0020", "03.02.0030"]);
  });
  it("Handlungsbedarf : les 3 plus critiques « NT beantragen » + la 1re facture ouverte « Zahlung prüfen »", () => {
    const h = L.alarm.handlungsbedarf;
    expect(h.positionen.map((x) => [x.nr, x.badge])).toEqual([["03.01.0030", "NT beantragen"], ["01.01.0050", "NT beantragen"], ["01.02.0050", "NT beantragen"]]);
    expect(h.rechnung.zeile1).toBe("Rechnung RE-E-003 (X-2027-0002)");
    expect(h.rechnung.badge).toBe("Zahlung prüfen");
  });
});

describe("④ le registre : Entwurf, Beantragt, Genehmigt — Menge et budget du Los", () => {
  const P = [{ nr: "03.01.0030", kurztext: "[St] Schutzhaltsignal (Sh 2), umsetzen", einheit: "St", preis: 2, menge: 40 }];
  it("Entwurf (erfasst) : aucun effet, compté dans « Entwürfe » seulement (D6)", () => {
    const L = stand(bueroProjektMitLn(), [NT("erfasst", P)]).lose[0];
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeNT: 0, ntBeantragt: 0, handlung: HANDLUNG.JETZT });
    expect(L.kpi).toMatchObject({ entwuerfe: 1, beantragtOffen: 0, genehmigt: 0, budgetCt: LV_NETTO_CT });
  });
  it("Beantragt (eingereicht) : « NT läuft – nachfassen », montant 80,00 € ouvert, rien au budget", () => {
    const n = NT("eingereicht", P, { verlauf: [{ von: "pruefung", nach: "eingereicht", ts: "2027-03-01T10:00:00.000Z" }] });
    const L = stand(bueroProjektMitLn(), [n]).lose[0];
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeNT: 0, ntBeantragt: 40, handlung: HANDLUNG.NACHFASSEN, ntUeberfaellig: false });
    expect(L.kpi).toMatchObject({ beantragtOffen: 1, beantragtOffenCt: 8000, genehmigtCt: 0, budgetCt: LV_NETTO_CT, ueberfaellig: 0 });
    expect(L.register[0]).toMatchObject({ ntNr: "NT-010-001", status: "Beantragt", beantragtAm: "2027-03-01", alterTage: 14 });
  });
  it("D5 : sans décision depuis PLUS de 14 jours → « nachfassen » (14 jours : pas encore ; 15 : oui)", () => {
    const n = NT("eingereicht", P, { verlauf: [{ von: "pruefung", nach: "eingereicht", ts: "2027-03-01T10:00:00.000Z" }] });
    expect(stand(bueroProjektMitLn(), [n], "2027-03-15").lose[0].kpi.ueberfaellig).toBe(0);
    const L = stand(bueroProjektMitLn(), [n], "2027-03-16").lose[0];
    expect(L.kpi.ueberfaellig).toBe(1);
    expect(L.register[0]).toMatchObject({ alterTage: 15, ueberfaellig: true });
  });
  it("Genehmigt + Menge genehmigt 30 (sur 40 demandés) : Menge +30, budget +60,00 €, la position reste en alarme à 22,2 %", () => {
    const n = NT("genehmigt", [{ ...P[0], mengeGenehmigt: 30 }], { verlauf: [{ von: "eingereicht", nach: "genehmigt", ts: "2027-03-10T10:00:00.000Z" }] });
    const L = stand(bueroProjektMitLn(), [n]).lose[0];
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeNT: 30, gesamt: 90, rest: 20, status: STATUS.ALARM });   // 20 / 90 = 22,2 %
    expect(L.kpi).toMatchObject({ genehmigt: 1, genehmigtCt: 6000, budgetCt: LV_NETTO_CT + 6000, genehmigtBruttoCt: 7140, posAlarm: 4 });
  });
  it("Genehmigt + 80 : la position sort de l'alarme (70 / 140 = 50 % → « OK »), 3 alarmes restent", () => {
    const n = NT("genehmigt", [{ ...P[0], menge: 80, mengeGenehmigt: 80 }]);
    const L = stand(bueroProjektMitLn(), [n]).lose[0];
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeNT: 80, gesamt: 140, rest: 70, status: STATUS.OK });   // 70 / 140 = 50 %
    expect(L.kpi.posAlarm).toBe(3);
  });
  it("D11 : le prix d'un Nachtrag Beantragt/Genehmigt est FIGÉ — un prix du LV changé après ne bouge pas son montant", () => {
    const p = bueroProjektMitLn(); p.lose[0].positionen.find((q) => q.nr === "03.01.0030").preis = 3;   // 2,00 → 3,00 € au LV
    const n = NT("genehmigt", [{ ...P[0], mengeGenehmigt: 30 }]);
    const L = stand(p, [n]).lose[0];
    expect(L.register[0]).toMatchObject({ preis: 2, preisFix: true, betragGenehmigtCt: 6000 });
    expect(L.kpi.budgetCt).toBe(LV_NETTO_CT + 6000 + 6000);   // le LV : 60 × 3,00 (+60,00 €) ; le Nachtrag : 30 × 2,00 figé
  });
  it("Abgelehnt, Storniert : comptés (ou ignorés), sans effet sur Menge ni budget", () => {
    for (const st of ["abgelehnt", "storniert"]) {
      const L = stand(bueroProjektMitLn(), [NT(st, [{ ...P[0], mengeGenehmigt: 30 }])]).lose[0];
      expect(pos(L, "03.01.0030").mengeNT).toBe(0); expect(L.kpi.budgetCt).toBe(LV_NETTO_CT); expect(L.kpi.beantragtOffen).toBe(0);
    }
  });
});

describe("⑤ règles de saisie du modèle sur un Los Offenbach", () => {
  it("D17 : une quantité saisie sous « 01.01.0010. » (point final) va à la position « 01.01.0010 »", () => {
    const p = bueroProjekt(); p.lose[0].abrufe = [{ ...LN.eins(), mengen: { "01.01.0010.": 200 } }];
    expect(pos(stand(p).lose[0], "01.01.0010").mengeBezahlt).toBe(200);
  });
  it("D4 : le même LN-Nr. saisi deux fois dans le Los — la 1re ligne compte, la 2e est « ⚠ Doppelt » et exclue", () => {
    const p = bueroProjekt(); p.lose[0].abrufe = [LN.eins(), { ...LN.eins(), rechnungNr: "RE-E-009" }];
    const L = stand(p).lose[0];
    expect(L.ln.map((x) => x.status)).toEqual([LN_STATUS.BEZAHLT, LN_STATUS.DOPPELT]);
    expect(pos(L, "01.01.0010").mengeBezahlt).toBe(200);
  });
  it("une date de paiement dans le futur compte comme payée, avec le signal ⚠ (revue M3 5)", () => {
    const p = bueroProjekt(); p.lose[0].abrufe = [{ ...LN.eins(), bezahltAm: "2027-06-01" }];
    const L = stand(p).lose[0];
    expect(L.ln[0]).toMatchObject({ status: LN_STATUS.BEZAHLT, bezahltZukunft: true });
    expect(L.kpi.bezahltZukunft).toBe(1);
  });
  it("écart facture − LN > 1 € : signalé sur la ligne (tolérance du Parameter)", () => {
    const p = bueroProjekt(); p.lose[0].abrufe = [{ ...LN.eins(), rechnungBrutto: 22664 }];   // + 1,64 €
    expect(stand(p).lose[0].ln[0]).toMatchObject({ abweichungCt: 164, abweichungSignal: true });
    const q = bueroProjekt(); q.lose[0].abrufe = [{ ...LN.eins(), rechnungBrutto: 22663.36 }];   // + 1,00 € : dans la tolérance
    expect(stand(q).lose[0].ln[0]).toMatchObject({ abweichungCt: 100, abweichungSignal: false });
  });
  it("le « Budget netto (bestellt) » du Los est une INFORMATION comparée (D3) : le budget du modèle ne bouge pas", () => {
    const p = bueroProjektMitLn(); p.lose[0].budgetNetto = 100000;
    const L = stand(p).lose[0];
    expect(L.kpi).toMatchObject({ budgetCt: LV_NETTO_CT, budgetDbCt: 10000000, budgetDbAbweichungCt: -898350, restCt: 5427060 });
  });
  it("D2 : ni la Menge NT manuelle du LV ni le « NT manuell € » ne comptent — le registre seul", () => {
    const p = bueroProjektMitLn(); p.lose[0].ntManuellNetto = 5000; p.lose[0].positionen[12].mengeNTManuell = 500;
    const L = stand(p).lose[0];
    expect(pos(L, "03.01.0030")).toMatchObject({ mengeNT: 0, gesamt: 60 });
    expect(L.kpi.budgetCt).toBe(LV_NETTO_CT);
  });
});

describe("⑥ le moteur pur, sans le pont de l'app : mêmes nombres (nachtragModell)", () => {
  it("la forme neutre donne le même Los", () => {
    const p = bueroProjektMitLn();
    const s = nachtragModell({ ...p, lose: p.lose.map((l) => ({ ...l })) }, { nachtraege: [], param: { beginn: "2026-12-01", ende: "2027-12-31" }, heute: HEUTE });
    expect(s.lose[0].kpi).toMatchObject({ budgetCt: LV_NETTO_CT, bezahltCt: 5471290, posAlarm: 4, posAchtung: 1 });
  });
});
