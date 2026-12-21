// NACHTRAG-MODELL-1203 (M11) — bancs du moteur pur nachtragModell.js : chaque formule du classeur (§2–§5) avec les
// décisions M3 (§7, D1–D17). Données FICTIVES (le LV générique du gabarit, aucun LN réel, aucun nom).
import { describe, it, expect } from "vitest";
import {
  nachtragModell, modellLn, modellRegister, modellSchritte, ntAntragZuNachtrag, naechsteNtNr, modellProjekt, modellStatus,
  modellParameter, losCode, ct, ctMal, brutto, nettoAusBrutto, MODELL_STATUS, STATUS, LN_STATUS, modellStand, betragCt, preiseFixFuer,
} from "../nachtragModell.js";
import { HANDLUNG } from "../alarmZentrale.js";

// Le LV du gabarit (§5) : 17 positions, identique pour les 4 Lose → 732 600,00 € net par Los.
const LV = [
  ["01.01.0010.", "[h] Einsatz Sicherungsaufsicht", 26, 13750], ["01.01.0020.", "[ZSS] Zulage Sicherungsaufsicht, Nebenkosten", 30, 1375],
  ["01.01.0030.", "[h] Zulage Sicherungsaufsicht, Nachtarbeit", 4.2, 4250], ["01.01.0040.", "[h] Zulage Sicherungsaufsicht, Sonntag", 8.95, 1375],
  ["01.01.0050.", "[h] Zulage Sicherungsaufsicht, gesetzlicher Feiertag", 26, 687.5], ["01.02.0010.", "[h] Einsatz Sicherungspersonal", 25, 8750],
  ["01.02.0020.", "[ZSS] Zulage Sicherungspersonal, Nebenkosten", 30, 875], ["01.02.0030.", "[h] Zulage Sicherungspersonal, Nachtarbeit", 4.2, 2500],
  ["01.02.0040.", "[h] Zulage Sicherungspersonal, Sonntag", 8.95, 875], ["01.02.0050.", "[h] Zulage Sicherungspersonal, Feiertag", 25, 437.5],
  ["03.01.0010.", "[St] Schutzhaltsignal (Sh2), auf- und abbauen", 10, 50], ["03.01.0020.", "[d] Schutzhaltsignal (Sh 2), vorhalten und betreiben", 1, 500],
  ["03.01.0030.", "[St] Schutzhaltsignal (Sh 2), umsetzen", 1, 100], ["03.01.0040.", "[St] Schutzhaltsignal (Sh 2), außer/in Betrieb setzen", 4, 50],
  ["03.02.0010.", "[ZSS] Zulage Bahnerdungsberechtigter", 20, 250], ["03.02.0020.", "[d] Erdungsvorrichtung", 15, 250],
  ["03.02.0030.", "[d] zusätzliches Erdungsseil einsetzen", 6, 250],
].map(([nr, kurztext, preis, mengeLV]) => ({ nr, kurztext, preis, mengeLV }));
const los = (code, extra = {}) => ({ id: `l${code}`, kurz: `Los ${code}`, titel: `Projekt ${code}`, projektNr: `X000${code}`, positionen: LV.map((p) => ({ ...p })), abrufe: [], ...extra });
const PARAM = { beginn: "2026-12-01", ende: "2027-12-31" };
const HEUTE = "2027-03-01";
const P1 = "01.01.0010";   // clé sans point final (D17)
const pos = (r, l, nr = P1) => r.lose[l].positionen.find((p) => p.nr === nr);
// Un LN payé (brut = valeur LN × 1,19, exacte au centime).
const lnBezahlt = (n, mengen, { datum = "2027-01-31", bezahltAm = "2027-02-10", re = `RE-${n}`, preise = { [P1]: 26 } } = {}) => {
  const nettoCt = Object.entries(mengen).reduce((s, [k, m]) => s + ctMal(ct(preise[k.replace(/\.$/, "")] ?? 26), m), 0);
  return { ln: `LN ${n}`, datum, rechnungNr: re, rechnungBrutto: brutto(nettoCt, 0.19) / 100, bezahltAm, mengen };
};
const nt = (id, losId, status, positionen, extra = {}) => ({ id, ref: `lv:${losId}`, status, positionen, verlauf: [], ...extra });

describe("D1 — centimes entiers", () => {
  it("ct / ctMal / brutto / nettoAusBrutto sans l'erreur binaire", () => {
    expect(ct(270.465)).toBe(27047); expect(ct(4.2)).toBe(420); expect(ct(-1.005)).toBe(-101); expect(ct("12,5")).toBe(1250); expect(ct("x")).toBe(0);
    expect(ctMal(420, 4250)).toBe(1785000); expect(ctMal(2600, 687.5)).toBe(1787500); expect(ctMal(895, 1375)).toBe(1230625);
    expect(brutto(73260000, 0.19)).toBe(87179400);   // LV brutto 871 794,00 €
    expect(nettoAusBrutto(87179400, 0.19)).toBe(73260000);
  });
});

describe("§2.1 / vide — le gabarit sans saisie", () => {
  const r = nachtragModell({ lose: ["010", "011", "012", "013"].map((c) => los(c)) }, { param: PARAM, heute: HEUTE });
  it("LV netto = budget = 732 600,00 € par Los, 2 930 400,00 € au total, tout OK", () => {
    r.lose.forEach((l) => { expect(l.kpi.lvNettoCt).toBe(73260000); expect(l.kpi.budgetCt).toBe(73260000); expect(l.kpi.status).toBe("OK"); expect(l.kachel).toBe("OK"); });
    expect(r.cockpit.budgetCt).toBe(293040000); expect(r.cockpit.restAnteil).toBe(1); expect(r.cockpit.status).toBe("OK");
    expect(r.cockpit.posAlarm).toBe(0); expect(r.cockpit.ntVorschlagCt).toBe(0); expect(r.cockpit.loseMitAlarm).toBe(0);
  });
  it("positions : 100 % Rest, OK, aucune proposition, Handlung « – » ; prévision « – »", () => {
    const p = pos(r, 0);
    expect(p).toMatchObject({ gesamt: 13750, mengeBezahlt: 0, rest: 13750, restAnteil: 1, status: "OK", ntSchwelle: 0, ntBedarf: 0, ntVorschlag: 0, verbrauch: 0, reichweite: null, erschoepftAm: null, handlung: HANDLUNG.NICHTS });
    expect(r.lose[0].kpi.letzterBezahlterLN).toBe(null); expect(r.lose[0].kpi.monateAbStart).toBe(0);
  });
  it("Handlungsbedarf : « Keine kritischen Positionen » + « Keine offenen Rechnungen »", () => {
    const h = r.lose[0].alarm.handlungsbedarf;
    expect(h.positionen).toEqual([{ zeile1: "Keine kritischen Positionen", badge: "OK", zeile2: "Alle Positionen über der Warn-Schwelle, Prognose gedeckt" }]);
    expect(h.rechnung.zeile1).toBe("Keine offenen Rechnungen");
  });
  it("vue mensuelle : déc. 2026 → déc. 2027 = 13 mois (D12 : dynamique), 100 %", () => {
    expect(r.monate.map((m) => m.monat)).toEqual(["2026-12-01", "2027-01-01", "2027-02-01", "2027-03-01", "2027-04-01", "2027-05-01", "2027-06-01", "2027-07-01", "2027-08-01", "2027-09-01", "2027-10-01", "2027-11-01", "2027-12-01"]);
    expect(r.monate.every((m) => m.restAnteilGesamt === 1)).toBe(true);
    expect(r.monate[0].lose[0].alarmGrenze).toBe(183150);   // 25 % × 732 600
  });
  it("D12 : 30 mois si l'Ende est plus loin ; sans Beginn : aucune courbe ; sans Ende : jusqu'au mois de heute", () => {
    expect(nachtragModell({ lose: [los("010")] }, { param: { beginn: "2026-12-01", ende: "2029-05-31" }, heute: HEUTE }).monate.length).toBe(30);
    expect(nachtragModell({ lose: [los("010")] }, { param: { ende: "2027-12-31" }, heute: HEUTE }).monate).toEqual([]);
    expect(nachtragModell({ lose: [los("010")] }, { param: { beginn: "2026-12-01" }, heute: HEUTE }).monate.length).toBe(4);
  });
});

describe("§2.6 — seuils (bornes incluses) et statut", () => {
  const avec = (bezahlt) => nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: bezahlt })] })] }, { param: PARAM, heute: HEUTE });
  it("Rest 60 % → Achtung ; 40 % pile → Achtung ; 40,01 % → OK", () => {
    expect(pos(avec(13750 * 0.6), 0).status).toBe("Achtung");
    expect(pos(avec(8250.0), 0).status).toBe("Achtung");      // rest 5500 / 13750 = 0,40
    expect(pos(avec(8248.625), 0).status).toBe("OK");         // 0,4001
  });
  it("25 % pile → Alarm (comparaison ≤) ; 0 → Erschöpft ; < 0 → Erschöpft", () => {
    expect(pos(avec(10312.5), 0).status).toBe(STATUS.ALARM);
    expect(pos(avec(13750), 0).status).toBe(STATUS.ERSCHOEPFT);
    expect(pos(avec(14000), 0).status).toBe(STATUS.ERSCHOEPFT);
  });
});

describe("Alarm — §2.8 R, §3.3 Handlung, §4.5 Handlungsbedarf", () => {
  // 80 % de 01.01.0010 payés fin janvier : Rest 20 % → Alarm.
  const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 11000 })] })] }, { param: PARAM, heute: HEUTE });
  const p = pos(r, 0);
  it("Rest 2 750 / 13 750 = 20 % → Alarm, R = ROUNDUP(13 750 × 50 % − 2 750) = 4 125", () => {
    expect(p.rest).toBe(2750); expect(p.restAnteil).toBe(0.2); expect(p.status).toBe(STATUS.ALARM); expect(p.ntSchwelle).toBe(4125);
  });
  it("KPI : payé = facture brute ÷ 1,19 (revue M3 M1) = 286 000,00 € ici, Rest, POS. ALARM 1, tuile « 1 Alarm »", () => {
    expect(r.lose[0].kpi.bezahltCt).toBe(28600000); expect(r.lose[0].kpi.restCt).toBe(73260000 - 28600000);
    expect(r.lose[0].kpi.posAlarm).toBe(1); expect(r.lose[0].kachel).toBe("1 Alarm"); expect(r.lose[0].kpi.lnBezahlt).toBe(1);
    expect(r.lose[0].kpi.lnWertAbweichungCt).toBe(0);
  });
  it("Handlung « ➜ NT jetzt beantragen » ; Handlungsbedarf prio 4 en tête", () => {
    expect(p.handlung).toBe(HANDLUNG.JETZT);
    const h = r.lose[0].alarm.handlungsbedarf.positionen[0];
    expect(h.badge).toBe("NT beantragen"); expect(h.zeile1).toBe("01.01.0010 [h] Einsatz Sicherungsaufsicht"); expect(h.zeile2).toMatch(/^Rest 20,0 %/);
  });
  it("Alarm-Zentrale : tri par % Rest croissant, l'alarme en rang 1", () => {
    expect(r.lose[0].alarm.zeilen[0].nr).toBe(P1);
    expect(r.lose[0].alarm.zeilen.map((z) => z.restQuote)).toEqual([...r.lose[0].alarm.zeilen.map((z) => z.restQuote)].sort((a, b) => a - b));
  });
});

describe("Erschöpft", () => {
  const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 14000 })] })] }, { param: PARAM, heute: HEUTE });
  it("Rest −250 → Erschöpft – NT ; R = ROUNDUP(6 875 + 250) = 7 125 ; compté en POS. ALARM", () => {
    const p = pos(r, 0);
    expect(p.status).toBe(STATUS.ERSCHOEPFT); expect(p.ntSchwelle).toBe(7125); expect(r.lose[0].kpi.posAlarm).toBe(1);
    expect(p.erschoepftAm <= HEUTE).toBe(true);   // reste négatif : déjà épuisé
  });
});

describe("§2.5 / D4 — statut des LN, doublons dans le MÊME Los, 2ᵉ occurrence seule", () => {
  const abrufe = [
    {},                                                                                   // vide → ""
    { rechnungNr: "R0", rechnungBrutto: 10, mengen: { [P1]: 1 } },                         // LN fehlt
    lnBezahlt(1, { [P1]: 10 }, { re: "R1" }),                                             // Bezahlt
    lnBezahlt(2, { [P1]: 10 }, { re: "R1" }),                                             // même RE → ⚠ Doppelt (2ᵉ)
    lnBezahlt(1, { [P1]: 10 }, { re: "R9" }),                                             // même LN-Nr. → ⚠ Doppelt
    { ln: "LN 3", rechnungNr: "", mengen: { [P1]: 5 } },                                  // RE fehlt
    { ln: "LN 4", rechnungNr: "R4", rechnungBrutto: 0, mengen: { [P1]: 5 } },             // RE fehlt (brut ≤ 0)
    { ln: "LN 5", rechnungNr: "R5", rechnungBrutto: 30.94, mengen: { [P1]: 1 } },         // RE offen (sans date)
    { ln: "LN 6", rechnungNr: "R6", rechnungBrutto: 30.94, bezahltAm: "2027-04-01", mengen: { [P1]: 1 } },   // date future → Bezahlt + ⚠ (revue M3, 5)
    { ln: "LN 7", rechnungNr: "r1 ", rechnungBrutto: 30.94, mengen: { [P1]: 1 } },        // casse/espaces : même RE → Doppelt
  ];
  const ln = modellLn({ id: "l", positionen: LV, abrufe }, PARAM, HEUTE);
  it("statuts dans l'ordre", () => {
    expect(ln.map((x) => x.status)).toEqual(["", "LN fehlt", "Bezahlt", "⚠ Doppelt", "⚠ Doppelt", "RE fehlt", "RE fehlt", "RE offen", "Bezahlt", "⚠ Doppelt"]);
    expect(ln[8].bezahltZukunft).toBe(true); expect(ln[2].bezahltZukunft).toBe(false);
  });
  it("la 1re occurrence compte (payée), les doublons nulle part", () => {
    const r = nachtragModell({ lose: [los("010", { abrufe })] }, { param: PARAM, heute: HEUTE });
    expect(pos(r, 0).mengeBezahlt).toBe(11); expect(pos(r, 0).inOffenenRE).toBe(1); expect(r.lose[0].kpi.reOffenAnzahl).toBe(1); expect(r.lose[0].kpi.bezahltZukunft).toBe(1);
  });
  it("même Rechnungs-Nr. dans DEUX Lose : pas un doublon (D4)", () => {
    const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 10 }, { re: "R1" })] }), los("011", { abrufe: [lnBezahlt(1, { [P1]: 10 }, { re: "R1" })] })] }, { param: PARAM, heute: HEUTE });
    expect(r.lose.map((l) => l.ln[0].status)).toEqual(["Bezahlt", "Bezahlt"]);
  });
  it("valeur LN brute et écart RE – LN (signal > 1 €)", () => {
    const [a, b] = modellLn({ id: "l", positionen: LV, abrufe: [
      { ln: "A", rechnungNr: "A", rechnungBrutto: 30.94, mengen: { [P1]: 1 } },
      { ln: "B", rechnungNr: "B", rechnungBrutto: 32.5, mengen: { [P1]: 1 } }] }, PARAM, HEUTE);
    expect(a.wertBruttoCt).toBe(3094); expect(a.abweichungCt).toBe(0); expect(a.abweichungSignal).toBe(false);
    expect(b.abweichungCt).toBe(156); expect(b.abweichungSignal).toBe(true);
  });
  it("D17 : quantités par CLÉ (avec ou sans point final), jamais par ordre ; clé inconnue signalée", () => {
    const [x] = modellLn({ id: "l", positionen: LV, abrufe: [{ ln: "A", rechnungNr: "A", rechnungBrutto: 1, mengen: { "03.02.0030.": 2, "03.02.0030": 1, "99.99": 4 } }] }, PARAM, HEUTE);
    expect(x.mengen["03.02.0030"]).toBe(3); expect(x.unbekannt).toEqual(["99.99"]); expect(x.wertNettoCt).toBe(1800);
  });
});

describe("Bezahlt — seules les LN payées réduisent ; RE offen à part", () => {
  const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 100 }), { ln: "LN 2", rechnungNr: "R2", rechnungBrutto: 3094, mengen: { [P1]: 100 } }] })] }, { param: PARAM, heute: HEUTE });
  it("payé 100 h, ouvert 100 h, Rest nach offenen RE", () => {
    const p = pos(r, 0);
    expect(p.mengeBezahlt).toBe(100); expect(p.inOffenenRE).toBe(100); expect(p.restNachOffenenRE).toBe(13550);
    expect(r.lose[0].kpi.reOffenCt).toBe(260000); expect(r.lose[0].kpi.restNachOffenenRECt).toBe(73260000 - 260000 - 260000);
    expect(r.lose[0].kpi.jeBezahltemLN ?? p.jeBezahltemLN).toBe(100);
  });
  it("Handlungsbedarf : 1re facture RE offen", () => {
    expect(r.lose[0].alarm.handlungsbedarf.rechnung).toMatchObject({ zeile1: "Rechnung R2 (LN 2)", badge: "Zahlung prüfen" });
  });
});

describe("Prévision — D8 depuis HEUTE, §2.8 W, D7 max(R, W)", () => {
  // LN payé daté du 31.01.2027 (2,0041 mois depuis le 01.12.2026) : 1 000 h → 499 h/mois.
  const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 1000 })] })] }, { param: PARAM, heute: HEUTE });
  const p = pos(r, 0);
  const monate = (Date.UTC(2027, 0, 31) - Date.UTC(2026, 11, 1)) / 86400000 / 30.4375;
  it("Ø Verbrauch, Reichweite, erschöpft am = heute + Reichweite × 30,4375 j", () => {
    expect(r.lose[0].kpi.letzterBezahlterLN).toBe("2027-01-31"); expect(r.lose[0].kpi.monateAbStart).toBeCloseTo(monate, 12);
    expect(p.verbrauch).toBeCloseTo(1000 / monate, 9); expect(p.reichweite).toBeCloseTo(12750 / (1000 / monate), 9);
    const tage = Math.floor((12750 / (1000 / monate)) * 30.4375 + 1e-9);
    expect(p.erschoepftAm).toBe(new Date(Date.UTC(2027, 2, 1) + tage * 86400000).toISOString().slice(0, 10));
  });
  it("W = ROUNDUP(Verbrauch × (Ende − heute)/30,4375 − Rest) ; R = 0 (OK) ; Vorschlag = max = W ; Handlung « einplanen »", () => {
    const w = Math.max(0, Math.ceil((1000 / monate) * ((Date.UTC(2027, 11, 31) - Date.UTC(2027, 2, 1)) / 86400000 / 30.4375) - 12750 - 1e-9));
    expect(p.ntBedarf).toBe(w); expect(p.ntSchwelle).toBe(0); expect(p.ntVorschlag).toBe(Math.max(0, w));
    expect(p.handlung).toBe(w > 0 ? HANDLUNG.EINPLANEN : HANDLUNG.NICHTS);
  });
  it("forte consommation : W > R → NT-Vorschlag = W partout (D7 : KPI € = Σ prix × max)", () => {
    const r2 = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 11000 })] })] }, { param: PARAM, heute: HEUTE });
    const q = pos(r2, 0);
    expect(q.ntBedarf).toBeGreaterThan(q.ntSchwelle); expect(q.ntVorschlag).toBe(q.ntBedarf);
    expect(r2.lose[0].kpi.ntVorschlagCt).toBe(r2.lose[0].positionen.reduce((s, x) => s + ctMal(x.preisCt, x.ntVorschlag), 0));
    expect(q.erschoepftVorEnde).toBe(true);
  });
  it("le calcul ne lit pas l'horloge : même entrée, même sortie ; autre heute, autre date", () => {
    const a = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 1000 })] })] }, { param: PARAM, heute: HEUTE });
    expect(a).toEqual(r);
    const b = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 1000 })] })] }, { param: PARAM, heute: "2027-04-01" });
    expect(pos(b, 0).erschoepftAm).not.toBe(p.erschoepftAm);
  });
});

describe("Registre — D2, D6, D10, D11, §3.1", () => {
  const lose = [los("010"), los("011")];
  const nachtraege = [
    nt("a", "l010", "erfasst", [{ nr: "01.01.0010.", menge: 100, preis: 99 }]),                                      // Entwurf : prix LV vivant (26)
    nt("b", "l010", "eingereicht", [{ nr: "01.01.0010.", menge: 200, preis: 20 }], { antragDatum: "2027-02-01" }),   // Beantragt : prix figé 20
    nt("c", "l011", "genehmigt", [{ nr: "01.01.0010.", menge: 300, mengeGenehmigt: 250, preis: 24 }], { verlauf: [{ von: "eingereicht", nach: "genehmigt", ts: "2027-02-15T10:00:00Z" }] }),
    nt("d", "l010", "abgelehnt", [{ nr: "01.01.0020.", menge: 5, preis: 30 }]),
    nt("e", "l010", "storniert", [{ nr: "01.01.0010.", menge: 7, preis: 26 }]),
    nt("f", "l010", "genehmigt", [{ nr: "01.01.0030.", menge: 10, mengeGenehmigt: null, preis: 4.2 }]),             // Menge genehmigt vide → 0 + signal
    nt("g", "andere", "eingereicht", [{ nr: "01.01.0010.", menge: 1, preis: 1 }]),                                  // hors projet : ignoré
    { id: "h", ref: "frei", status: "genehmigt", positionen: [{ nr: P1, menge: 5 }] },                               // pas lv: → ignoré
  ];
  const reg = modellRegister(lose, nachtraege, PARAM, HEUTE);
  it("n° NT-<Los>-NNN par Los, ordre d'ajout (D10)", () => {
    expect(reg.map((z) => [z.nachtragId, z.ntNr, z.status])).toEqual([["a", "NT-010-001", "Entwurf"], ["b", "NT-010-002", "Beantragt"], ["c", "NT-011-001", "Genehmigt"],
      ["d", "NT-010-003", "Abgelehnt"], ["e", "NT-010-004", "Storniert"], ["f", "NT-010-005", "Genehmigt"]]);
    expect(naechsteNtNr(lose[0], 0, nachtraege)).toBe("NT-010-006"); expect(naechsteNtNr(lose[1], 1, nachtraege)).toBe("NT-011-002");
  });
  it("D11 : Entwurf au prix LV, Beantragt/Genehmigt au prix figé", () => {
    expect(reg[0]).toMatchObject({ preisCt: 2600, preisFix: false, betragBeantragtCt: 260000 });
    expect(reg[1]).toMatchObject({ preisCt: 2000, preisFix: true, betragBeantragtCt: 400000, beantragtAm: "2027-02-01", alterTage: 28, ueberfaellig: true });
    expect(reg[2]).toMatchObject({ preisCt: 2400, mengeGenehmigt: 250, betragGenehmigtCt: 600000, bruttoCt: 714000, genehmigtAm: "2027-02-15" });
    expect(reg[5]).toMatchObject({ mengeGenehmigt: null, mengeFehlt: true, betragGenehmigtCt: 0 });
  });
  it("effets : Genehmigt ↑ Menge et budget (au prix figé), Beantragt → NT beantragt, Entwurf/Abgelehnt/Storniert sans effet (D2, D6)", () => {
    const r = nachtragModell({ lose }, { nachtraege, param: PARAM, heute: HEUTE });
    expect(pos(r, 1)).toMatchObject({ mengeNT: 250, gesamt: 14000, betragGesamtCt: 35750000 + 600000 });
    expect(r.lose[1].kpi.budgetCt).toBe(73260000 + 600000); expect(r.lose[1].kpi.genehmigtCt).toBe(600000); expect(r.lose[1].kpi.genehmigtBruttoCt).toBe(714000);
    expect(pos(r, 0)).toMatchObject({ mengeNT: 0, gesamt: 13750, ntBeantragt: 200, ntUeberfaellig: true });
    expect(r.lose[0].kpi).toMatchObject({ entwuerfe: 1, beantragtOffen: 1, genehmigt: 1, abgelehnt: 1, beantragtOffenCt: 400000, budgetCt: 73260000, ueberfaellig: 1 });
    expect(r.cockpit).toMatchObject({ entwuerfe: 1, beantragtOffen: 1, genehmigt: 2, abgelehnt: 1 });
  });
  it("D11 : un changement de prix au LV ne change pas un NT demandé/approuvé, mais change un Entwurf", () => {
    const lose2 = [los("010", { positionen: LV.map((p) => (p.nr === "01.01.0010." ? { ...p, preis: 30 } : p)) }), los("011", { positionen: LV.map((p) => (p.nr === "01.01.0010." ? { ...p, preis: 30 } : p)) })];
    const reg2 = modellRegister(lose2, nachtraege, PARAM, HEUTE);
    expect(reg2[0].preisCt).toBe(3000); expect(reg2[1].preisCt).toBe(2000); expect(reg2[2].preisCt).toBe(2400);
  });
  it("D2 : la Menge NT manuelle du LV et le NT manuel € sont ignorés", () => {
    const r = nachtragModell({ lose: [los("010", { budgetNetto: 700000, ntManuellNetto: 5000, positionen: LV.map((p) => ({ ...p, mengeNT: 99, mengeNTManuell: 99 })) })] }, { param: PARAM, heute: HEUTE });
    expect(pos(r, 0).mengeNT).toBe(0); expect(r.lose[0].kpi.budgetCt).toBe(73260000);
    // D3 : le budget DB saisi = information, écart signalé
    expect(r.lose[0].kpi.budgetDbCt).toBe(70000000); expect(r.lose[0].kpi.budgetDbAbweichungCt).toBe(70000000 - 73260000);
  });
  it("statuts de l'app → mots du modèle", () => {
    expect(["erfasst", "pruefung", "eingereicht", "genehmigt", "abgerechnet", "abgelehnt", "storniert", "x"].map(modellStatus))
      .toEqual(["Entwurf", "Entwurf", "Beantragt", "Genehmigt", "Genehmigt", "Abgelehnt", "Storniert", null]);
  });
});

describe("D5 — vieillissement « Beantragt » > 14 jours → nachfassen", () => {
  const mit = (antragDatum) => nachtragModell({ lose: [los("010")] }, { nachtraege: [nt("b", "l010", "eingereicht", [{ nr: P1, menge: 10, preis: 26 }], { antragDatum })], param: PARAM, heute: HEUTE });
  it("15 jours : position OK mais Handlung « nachfassen » (prio 3 au Handlungsbedarf)", () => {
    const r = mit("2027-02-14");
    expect(pos(r, 0).handlung).toBe(HANDLUNG.NACHFASSEN);
    expect(r.lose[0].alarm.handlungsbedarf.positionen[0].badge).toBe("NT nachfassen");
  });
  it("14 jours pile : pas encore", () => { expect(pos(mit("2027-02-15"), 0).handlung).toBe(HANDLUNG.NICHTS); });
  it("date tirée du verlauf si pas d'antragDatum ; seuil paramétrable", () => {
    const r = nachtragModell({ lose: [los("010")] }, { nachtraege: [nt("b", "l010", "eingereicht", [{ nr: P1, menge: 10, preis: 26 }], { verlauf: [{ von: "pruefung", nach: "eingereicht", ts: "2027-02-25T08:00:00Z" }] })],
      param: { ...PARAM, nachfassenTage: 3 }, heute: HEUTE });
    expect(r.register[0].alterTage).toBe(4); expect(pos(r, 0).handlung).toBe(HANDLUNG.NACHFASSEN);
  });
  it("en Alarm avec NT Beantragt (récent) → « NT läuft – nachfassen »", () => {
    const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 11000 })] })] }, { nachtraege: [nt("b", "l010", "eingereicht", [{ nr: P1, menge: 10, preis: 26 }], { antragDatum: "2027-02-28" })], param: PARAM, heute: HEUTE });
    expect(pos(r, 0).handlung).toBe(HANDLUNG.NACHFASSEN);
  });
});

describe("D9 — quantité totale 0 : « – », hors classement", () => {
  const r = nachtragModell({ lose: [los("010", { positionen: [...LV.slice(0, 2), { nr: "09.09.0001.", kurztext: "[St] leer", preis: 5, mengeLV: 0 }] })] }, { param: PARAM, heute: HEUTE });
  it("statut « – », exclue de l'Alarm-Zentrale, pas d'alarme", () => {
    expect(pos(r, 0, "09.09.0001").status).toBe(STATUS.LEER);
    expect(r.lose[0].alarm.zeilen.map((z) => z.nr)).not.toContain("09.09.0001"); expect(r.lose[0].alarm.ohneMenge).toEqual(["09.09.0001"]);
    expect(r.lose[0].kpi.posAlarm).toBe(0);
  });
});

describe("D14 — courbe : mois de paiement, budget du mois historisé", () => {
  const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 1000 }, { bezahltAm: "2027-02-10" })] })] }, {
    nachtraege: [nt("c", "l010", "genehmigt", [{ nr: P1, menge: 100, mengeGenehmigt: 100, preis: 26 }], { verlauf: [{ von: "eingereicht", nach: "genehmigt", ts: "2027-03-05T09:00:00Z" }] })],
    param: PARAM, heute: HEUTE });
  const m = (iso) => r.monate.find((x) => x.monat === iso).lose[0];
  it("payé compté au mois du paiement (février), pas du LN (janvier)", () => {
    expect(m("2027-01-01").bezahltCt).toBe(0); expect(m("2027-02-01").bezahltCt).toBe(2600000);
  });
  it("budget de février sans le NT de mars ; de mars avec", () => {
    expect(m("2027-02-01").budgetCt).toBe(73260000); expect(m("2027-03-01").budgetCt).toBe(73260000 + 260000);
    expect(m("2027-02-01").restEndeCt).toBe(73260000 - 2600000); expect(m("2027-02-01").restAnteil).toBeCloseTo((73260000 - 2600000) / 73260000, 12);
    expect(r.lose[0].kpi.budgetCt).toBe(73260000 + 260000);
  });
});

describe("D13 — transitions contrôlées (sur le circuit de l'app)", () => {
  it("Entwurf → Beantragt ; Beantragt → Genehmigt | Abgelehnt (décision) ; Genehmigt → Storniert seulement si le chemin existe", () => {
    expect(modellSchritte("erfasst")).toEqual([{ nach: "Beantragt", schritte: ["pruefung", "eingereicht"], entscheiden: false, motif: false }]);
    expect(modellSchritte("pruefung")[0].schritte).toEqual(["eingereicht"]);
    expect(modellSchritte("eingereicht").map((s) => [s.nach, s.entscheiden, s.motif])).toEqual([["Genehmigt", true, false], ["Abgelehnt", true, true]]);
    expect(modellSchritte("genehmigt")).toEqual([]);
    expect(modellSchritte("genehmigt", { stornoAn: true })).toEqual([{ nach: "Storniert", schritte: ["storniert"], entscheiden: true, motif: true }]);
    expect(modellSchritte("abgelehnt")).toEqual([]); expect(modellSchritte("abgerechnet")).toEqual([]); expect(modellSchritte("storniert")).toEqual([]);
  });
});

describe("D10 — NT-Antrag → registre", () => {
  it("positions L > 0 au prix LV, n° suivant du Los, montant au centime", () => {
    const antrag = { zeilen: [{ nr: "01.01.0010.", kurztext: "a", einheit: "h", preis: 26, antrag: 4125, beantragt: true },
      { nr: "01.01.0030.", kurztext: "b", einheit: "h", preis: 4.2, antrag: 3, beantragt: true }, { nr: "x", preis: 1, antrag: 0, beantragt: false }, { nr: "y", preis: 1, antrag: 2, beantragt: true, fehler: "f" }] };
    const n = ntAntragZuNachtrag({ projektId: "p", los: los("010"), rang: 0, antrag, nachtraege: [nt("a", "l010", "erfasst", [])] });
    expect(n).toMatchObject({ projektId: "p", ref: "lv:l010", ntNr: "NT-010-002", betrag: 107262.6, menge: 0, betreff: "NT-010-002 · Mengenermittlung Los 010" });
    expect(n.positionen.map((p) => p.nr)).toEqual(["01.01.0010.", "01.01.0030."]);
    expect(ntAntragZuNachtrag({ projektId: "p", los: los("010"), antrag: { zeilen: [] } })).toBe(null);
  });
});

describe("périmètre, paramètres, pont", () => {
  it("modellProjekt : drapeau explicite + au moins un Los", () => {
    expect(modellProjekt({ nachtragModell: true, lose: [los("010")] })).toBe(true);
    expect(modellProjekt({ nachtragModell: true, lose: [] })).toBe(false);
    expect(modellProjekt({ lose: [los("010")] })).toBe(false); expect(modellProjekt(null)).toBe(false);
  });
  it("modellParameter : défauts du classeur, valeurs invalides → défaut", () => {
    expect(modellParameter({})).toMatchObject({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19, nachfassenTage: 14, beginn: "", ende: "" });
    expect(modellParameter({ alarm: "x", warn: -1, beginn: "2027-02-30" })).toMatchObject({ alarm: 0.25, warn: 0.4, beginn: "" });
  });
  it("losCode : chiffres de kurz, sinon Projekt-Nr., sinon rang", () => {
    expect(losCode({ kurz: "Los 012" })).toBe("012"); expect(losCode({ projektNr: "ABC013" })).toBe("013"); expect(losCode({}, 3)).toBe("004");
  });
  it("modellStand : pont de l'app (Zeitraum → dates, factures du Rechnungsausgang, NT manuel ignoré)", () => {
    const projekt = { id: "p", nachtragModell: true, zeitraum: { von: "2026-12-01", bis: "2027-12-31" }, vertrag: { auftraggeber: "AG" },
      lose: [{ id: "l010", kurz: "Los 010", positionen: LV.map((p) => ({ ...p, mengeNTManuell: 5 })), abrufe: [{ ln: "LN 1", datum: "2027-01-31", rechnungNr: "R1", bezahltAm: "2027-02-10", mengen: { "01.01.0010.": 100 } }] }] };
    const s = modellStand(projekt, { reg: [{ nr: "R1", netto: 2600 }], zuordnung: {}, nachtraege: [] }, { heute: HEUTE });
    expect(s.modell).toBe(true); expect(s.param.beginn).toBe("2026-12-01"); expect(s.param.auftraggeber).toBe("AG");
    expect(s.lose[0].ln[0].status).toBe(LN_STATUS.BEZAHLT); expect(s.lose[0].ln[0].rechnungBruttoCt).toBe(309400);
    expect(pos(s, 0).mengeBezahlt).toBe(100); expect(pos(s, 0).mengeNT).toBe(0); expect(s.monate.length).toBe(13);
  });
  it("aucun reste de NaN dans une sortie complète", () => {
    const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 11000 }), { ln: "z", mengen: { [P1]: "abc" } }] })] }, { param: PARAM, heute: HEUTE });
    expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
  });
  it("MODELL_STATUS figé", () => { expect(Object.isFrozen(MODELL_STATUS)).toBe(true); });
});

describe("revue M3 (03.12) — corrections avant la pose", () => {
  it("M1 : payé / reste / offen = factures brutes ÷ 1,19 ; consommation en quantités ; écart LN × prix − facture = information", () => {
    // LN payé : 100 h × 26 € = 2 600,00 € de valeur LN, mais facture brute 2 975,00 € → 2 500,00 € net ; RE offen 1 190,00 € brut → 1 000,00 €.
    const r = nachtragModell({ lose: [los("010", { abrufe: [
      { ln: "LN 1", datum: "2027-01-31", rechnungNr: "R1", rechnungBrutto: 2975, bezahltAm: "2027-02-10", mengen: { [P1]: 100 } },
      { ln: "LN 2", datum: "2027-02-28", rechnungNr: "R2", rechnungBrutto: 1190, mengen: { [P1]: 50 } }] })] }, { param: PARAM, heute: HEUTE });
    const k = r.lose[0].kpi;
    expect(k.bezahltCt).toBe(250000); expect(k.restCt).toBe(73260000 - 250000); expect(k.reOffenCt).toBe(100000);
    expect(k.lnWertBezahltCt).toBe(260000); expect(k.lnWertAbweichungCt).toBe(10000); expect(k.lnWertOffenCt).toBe(130000);
    expect(pos(r, 0).mengeBezahlt).toBe(100); expect(pos(r, 0).inOffenenRE).toBe(50);
    expect(r.lose[0].summe.betragBezahlt).toBe(2600);   // la ligne SUMME des positions reste en quantités × prix (§1.3 J28)
    const feb = r.monate.find((m) => m.monat === "2027-02-01").lose[0];
    expect(feb.bezahltCt).toBe(250000); expect(feb.restEndeCt).toBe(73260000 - 250000);
    expect(r.cockpit.bezahltCt).toBe(250000); expect(r.cockpit.lnWertAbweichungCt).toBe(10000);
  });
  it("(3) D4 : une ligne non valide (LN fehlt / RE fehlt) ne réserve pas son n° ; la ligne valide suivante compte", () => {
    const ln = modellLn({ id: "l", positionen: LV, abrufe: [
      { ln: "LN 1", rechnungNr: "", mengen: { [P1]: 1 } },                                    // RE fehlt (LN 1 non réservé)
      { rechnungNr: "R1", rechnungBrutto: 30.94, mengen: { [P1]: 1 } },                      // LN fehlt (R1 non réservé)
      { ln: "LN 1", rechnungNr: "R1", rechnungBrutto: 30.94, mengen: { [P1]: 1 } },          // valide → RE offen
      { ln: "LN 1", rechnungNr: "R9", rechnungBrutto: 30.94, mengen: { [P1]: 1 } }] }, PARAM, HEUTE);   // 2ᵉ occurrence valide → Doppelt
    expect(ln.map((x) => x.status)).toEqual(["RE fehlt", "LN fehlt", "RE offen", "⚠ Doppelt"]);
  });
  it("(5) date de paiement future = Bezahlt (comme le classeur) + ⚠ bezahltZukunft", () => {
    const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 10 }, { bezahltAm: "2027-06-01" })] })] }, { param: PARAM, heute: HEUTE });
    expect(r.lose[0].ln[0]).toMatchObject({ status: "Bezahlt", bezahltZukunft: true }); expect(pos(r, 0).mengeBezahlt).toBe(10);
    expect(r.cockpit.bezahltZukunft).toBe(1);
  });
  it("(6) montant au prix exact, un seul arrondi : 4,255 € × 3 = 12,765 → 1 277 ct (pas 426 × 3 = 1 278)", () => {
    expect(betragCt(4.255, 3)).toBe(1277); expect(ctMal(ct(4.255), 3)).toBe(1278);
    expect(betragCt(4.2, 4250)).toBe(1785000); expect(betragCt(26, 687.5)).toBe(1787500); expect(betragCt(-1.005, 1)).toBe(-101);
    const r = nachtragModell({ lose: [los("010", { positionen: [{ nr: "09.01.0001.", kurztext: "x", preis: 4.255, mengeLV: 3 }] })] }, { param: PARAM, heute: HEUTE });
    expect(r.lose[0].kpi.budgetCt).toBe(1277); expect(r.lose[0].positionen[0].preis).toBe(4.255);
  });
  it("(6) Alarm-Zentrale : tri stable (% Rest, puis ordre du LV) — égalités dans l'ordre du LV", () => {
    const r = nachtragModell({ lose: [los("010", { abrufe: [lnBezahlt(1, { [P1]: 11000, "01.02.0010": 7000 }, { preise: { [P1]: 26, "01.02.0010": 25 } })] })] }, { param: PARAM, heute: HEUTE });
    const z = r.lose[0].alarm.zeilen;
    expect(z.slice(0, 2).map((x) => x.nr)).toEqual([P1, "01.02.0010"]);   // 20 % = 20 % → ordre du LV
    const reste = z.slice(2).map((x) => x.zeile); expect(reste).toEqual([...reste].sort((a, b) => a - b));
    expect(z.every((x) => !("schluessel" in x) || x.schluessel === undefined)).toBe(true);
  });
  it("(7) un NT sans position : visible « ohne Position », compté à part, sans effet", () => {
    const r = nachtragModell({ lose: [los("010")] }, { nachtraege: [nt("x", "l010", "erfasst", [], { betreff: "Pauschale", betrag: 500 }), nt("y", "l010", "eingereicht", [{ nr: "", menge: 2 }])], param: PARAM, heute: HEUTE });
    expect(r.register.map((z) => [z.ntNr, z.ohnePosition, z.kurztext])).toEqual([["NT-010-001", true, "Pauschale"], ["NT-010-002", true, "?"]]);
    expect(r.lose[0].kpi).toMatchObject({ ohnePosition: 2, entwuerfe: 0, beantragtOffen: 0, budgetCt: 73260000 });
    expect(r.cockpit.ohnePosition).toBe(2); expect(pos(r, 0).ntBeantragt).toBe(0);
  });
  it("(4) D11 : les prix à figer au passage à « eingereicht » = le prix du LV maintenant (même pour un Entwurf de l'ancien circuit)", () => {
    const l = los("010", { positionen: LV.map((p) => (p.nr === "01.01.0010." ? { ...p, preis: 27.5 } : p)) });
    expect(preiseFixFuer({ positionen: [{ nr: "01.01.0010", menge: 5, preis: 20 }, { nr: "99.9", menge: 1, preis: 3 }] }, l)).toEqual({ "01.01.0010": 27.5 });
    expect(preiseFixFuer({ positionen: [] }, l)).toBe(null);
  });
});
