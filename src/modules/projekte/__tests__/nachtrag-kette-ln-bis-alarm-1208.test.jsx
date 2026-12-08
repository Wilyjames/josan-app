// ============================================================
//  M3 · 08.12.2026 — LA CHAÎNE DU NACHTRAG, DE BOUT EN BOUT (demande de la propriétaire).
//  Modèle nt_v12 (bus travail/M3/NACHTRAG-MODELL-1203.md, §2 + D1/D7/D10/D11) : les quantités LN saisies au Los,
//  valorisées au prix LV DU Los, SANS majoration (D7 du classeur = MwSt, net → brut seulement), donnent :
//   ① la position en Alarm et la proposition NT (R = ROUNDUP(gesamt × 50 % − Rest)) dans l'Alarm-Zentrale ;
//   ② le NT-Antrag (ntAntragEingang → ntAntrag) = Σ prix LV × quantité, brut = net × 1,19 ;
//   ③ le Nachtrag du registre (ntAntragZuNachtrag → nachtragErfassen → pruefung → eingereicht, prix figé) :
//      NT-010-001, même montant, et l'Alarm-Zentrale passe à « NT läuft – nachfassen » ;
//   ④ « genehmigt » : Menge NT, budget du Los (+ prix × Menge genehmigt, au centime), l'alarme tombe ;
//   ⑤ les écrans NachtragModellPanel (Alarm-Zentrale, Nachträge) disent les mêmes nombres.
//  Les attendus sont recalculés ICI par les formules du classeur (pas relus du moteur). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { modellStand, ntAntragZuNachtrag, preiseFixFuer, NACHTRAG_MODELL_SCHALTER, MODELL_STATUS } from "../nachtragModell.js";
import { HANDLUNG } from "../alarmZentrale.js";
import { ntAntrag, ntAntragEingang } from "../ntAntrag.js";
import { fuerSchirm } from "../nachtragModellSchirm.js";
import { projekteRepository } from "../repository.js";
import NachtragModellPanel from "../components/NachtragModellPanel.jsx";

const HEUTE = "2027-03-01";
// Trois positions d'un Los ; prix volontairement « difficiles » (4,20 ; 8,95) pour l'arrondi au centime.
const LV = [
  { nr: "01.01.0010.", kurztext: "[h] Einsatz Sicherungsaufsicht", einheit: "h", preis: 26, mengeLV: 1000 },
  { nr: "01.01.0030.", kurztext: "[h] Zulage Sicherungsaufsicht, Nachtarbeit", einheit: "h", preis: 4.2, mengeLV: 400 },
  { nr: "01.01.0040.", kurztext: "[h] Zulage Sicherungsaufsicht, Sonntag", einheit: "h", preis: 8.95, mengeLV: 137 },
];
const A = "01.01.0010", B = "01.01.0030", C = "01.01.0040";
// LN payés : A 800 h + C 120 h (le LN de janvier), B 100 h (février). Facture = valeur LN × 1,19 (la facture fait foi pour le payé).
const ln = (n, mengen, datum, bezahltAm) => {
  const netto = Object.entries(mengen).reduce((s, [k, m]) => s + LV.find((p) => p.nr.startsWith(k)).preis * m, 0);
  return { ln: `LN ${n}`, datum, rechnungNr: `RE-${n}`, rechnungBrutto: Math.round(netto * 1.19 * 100) / 100, bezahltAm, mengen };
};
const projekt = () => ({
  id: "p-kette", titel: "Kette (erfunden)", nachtragModell: true,
  zeitraum: { von: "2026-12-01", bis: HEUTE },   // Ende = heute : le besoin prévisionnel W vaut 0, la proposition est le seuil R (§2.8), calculable à la main
  vertrag: { auftraggeber: "AG (erfunden)", vergabeNr: "V-1", massnahme: "M-1" },
  lose: [{ id: "l010", kurz: "Los 010", titel: "Projekt 010 (erfunden)", projektNr: "X000010", positionen: LV.map((p) => ({ ...p })),
    abrufe: [ln(1, { "01.01.0010.": 800, "01.01.0040": 120 }, "2027-01-31", "2027-02-10"), ln(2, { "01.01.0030.": 100 }, "2027-02-15", "2027-02-20")] }],
});
const pos = (s, nr) => s.lose[0].positionen.find((p) => p.nr === nr);
const zeile = (s, nr) => s.lose[0].alarm.zeilen.find((z) => z.nr === nr);
const lesen = async () => projekteRepository.nachtraege();
const stand = async () => modellStand(projekt(), { nachtraege: await lesen() }, { heute: HEUTE });
const panel = (ansicht, nachtraege) => {
  queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><NachtragModellPanel projekt={projekt()} darf darfNachtrag ansichtStart={ansicht} /></QueryClientProvider>);
};
// Les attendus, par les formules du classeur (§2.4, §2.6, §2.8) — en centimes entiers.
const R = (gesamt, rest) => Math.max(0, Math.ceil(gesamt * 0.5 - rest - 1e-9));
const cents = (preis, menge) => Math.round(preis * menge * 100);

beforeAll(() => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an" });
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(HEUTE + "T09:00:00Z"));
  queryClient.clear();
});
afterAll(() => { vi.useRealTimers(); _readFromFuerBank({}); setDemo(false); setVerlaufAkteur(null); queryClient.clear(); });

describe("la chaîne LN → Alarm-Zentrale → NT-Antrag → registre → genehmigt (nt_v12, sans majoration)", () => {
  let nachtragId = null, antragNetto = 0;

  it("① les LN : quantités payées par clé ; A à 20 % → Alarm, R = 300 h ; C à 12,4 % → Alarm, R = 52 h ; B à 75 % → OK", async () => {
    const s = await stand();
    expect(pos(s, A)).toMatchObject({ mengeBezahlt: 800, rest: 200, gesamt: 1000, ntBedarf: 0 });
    expect(pos(s, C)).toMatchObject({ mengeBezahlt: 120, rest: 17, gesamt: 137 });
    expect(pos(s, B)).toMatchObject({ mengeBezahlt: 100, rest: 300, status: "OK", ntVorschlag: 0 });
    expect(pos(s, A).status).toMatch(/Alarm/); expect(pos(s, C).status).toMatch(/Alarm/);
    expect(pos(s, A).ntVorschlag).toBe(R(1000, 200)); expect(R(1000, 200)).toBe(300);
    expect(pos(s, C).ntVorschlag).toBe(R(137, 17)); expect(R(137, 17)).toBe(52);
    // le prix du Nachtrag = le prix LV du Los, pur : 300 × 26,00 + 52 × 8,95 ; la MwSt n'y entre pas
    expect(pos(s, A).ntVorschlagCt).toBe(cents(26, 300));
    expect(pos(s, C).ntVorschlagCt).toBe(cents(8.95, 52));
    expect(s.lose[0].kpi.ntVorschlagCt).toBe(cents(26, 300) + cents(8.95, 52));
    // l'Alarm-Zentrale : A et C en tête (plus petit % Rest d'abord), « ➜ NT jetzt beantragen »
    const z = s.lose[0].alarm.zeilen;
    expect(z.map((x) => x.nr)).toEqual([C, A, B]);
    expect(zeile(s, A).handlung).toBe(HANDLUNG.JETZT); expect(zeile(s, C).handlung).toBe(HANDLUNG.JETZT);
    expect(s.lose[0].alarm.handlungsbedarf.positionen[0].badge).toBe("NT beantragen");
  });

  it("② le NT-Antrag : Menge = la proposition, Betrag = prix LV × Menge, brut = net × 1,19", async () => {
    const s = fuerSchirm(await stand());
    const p = projekt();
    const a = ntAntrag({ projekt: p, los: p.lose[0], ...ntAntragEingang(p.lose[0], s.lose[0], s.param), heute: HEUTE });
    const za = a.zeilen.find((x) => x.nr === "01.01.0010."), zc = a.zeilen.find((x) => x.nr === "01.01.0040.");
    expect(za).toMatchObject({ vorschlag: 300, antrag: 300, preis: 26, betrag: 7800 });
    expect(zc).toMatchObject({ vorschlag: 52, antrag: 52, preis: 8.95, betrag: 465.4 });
    expect(a.zeilen.find((x) => x.nr === "01.01.0030.").beantragt).toBe(false);
    antragNetto = 7800 + 465.4;
    expect(a.summen).toMatchObject({ netto: antragNetto, mwst: 1570.43, brutto: 9835.83 });
    expect(a.budget.neu).toBe(Math.round((s.lose[0].kpi.budget + antragNetto) * 100) / 100);
    // → le Nachtrag du registre (D10) : n° NT-010-001, mêmes positions, même montant
    const neu = ntAntragZuNachtrag({ projektId: p.id, los: p.lose[0], rang: 0, antrag: a, nachtraege: [] });
    expect(neu).toMatchObject({ ntNr: "NT-010-001", ref: "lv:l010", betrag: antragNetto });
    expect(neu.positionen).toEqual([
      { nr: "01.01.0010.", kurztext: LV[0].kurztext, einheit: "h", preis: 26, menge: 300 },
      { nr: "01.01.0040.", kurztext: LV[2].kurztext, einheit: "h", preis: 8.95, menge: 52 }]);
    // le geste de l'écran (NachtragModellPanel#uebernehmen) : erfasst → pruefung → eingereicht, prix figé
    setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
    const { ntNr, ...eintrag } = neu; void ntNr;
    const n = await projekteRepository.nachtragErfassen(eintrag, "PM (erfunden)");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM (erfunden)");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM (erfunden)", "", { preiseFix: preiseFixFuer(n, p.lose[0]) });
    nachtragId = n.id;
  });

  it("③ le registre : NT-010-001 « Beantragt », montant = Σ prix LV × Menge ; l'Alarm-Zentrale : « NT läuft – nachfassen »", async () => {
    const s = await stand();
    const reg = s.register.filter((r) => r.nachtragId === nachtragId);
    expect(reg.map((r) => [r.ntNr, r.status, r.position, r.preisCt, r.mengeBeantragt, r.betragBeantragtCt])).toEqual([
      ["NT-010-001", MODELL_STATUS.BEANTRAGT, A, 2600, 300, cents(26, 300)],
      ["NT-010-001", MODELL_STATUS.BEANTRAGT, C, 895, 52, cents(8.95, 52)]]);
    expect(reg.every((r) => r.preisFix)).toBe(true);
    expect(s.lose[0].kpi.beantragtOffenCt).toBe(Math.round(antragNetto * 100));
    expect((await lesen()).find((x) => x.id === nachtragId).betrag).toBe(antragNetto);
    expect(zeile(s, A)).toMatchObject({ ntBeantragt: 300, handlung: HANDLUNG.NACHFASSEN });
    expect(zeile(s, C)).toMatchObject({ ntBeantragt: 52, handlung: HANDLUNG.NACHFASSEN });
    // budget inchangé tant que rien n'est accordé
    expect(s.lose[0].kpi.budgetCt).toBe(LV.reduce((x, p) => x + cents(p.preis, p.mengeLV), 0));
  });

  it("④ « genehmigt » (GF) : Menge NT + budget au centime, l'alarme tombe", async () => {
    setVerlaufAkteur({ drole: "chefin", name: "GF (erfunden)" });
    await projekteRepository.nachtragStatus(nachtragId, "genehmigt", "GF (erfunden)", "", { istGf: true, mengenGenehmigt: { "01.01.0010.": 300, "01.01.0040.": 52 } });
    const s = await stand();
    expect(pos(s, A)).toMatchObject({ mengeNT: 300, gesamt: 1300, rest: 500 });
    expect(pos(s, C)).toMatchObject({ mengeNT: 52, gesamt: 189, rest: 69 });
    expect(pos(s, A).status).not.toMatch(/Alarm|Erschöpft/); expect(pos(s, C).status).not.toMatch(/Alarm|Erschöpft/);
    expect(zeile(s, A).handlung).not.toBe(HANDLUNG.JETZT); expect(zeile(s, A).handlung).not.toBe(HANDLUNG.NACHFASSEN);
    const lvCt = LV.reduce((x, p) => x + cents(p.preis, p.mengeLV), 0);
    expect(s.lose[0].kpi.genehmigtCt).toBe(Math.round(antragNetto * 100));
    expect(s.lose[0].kpi.budgetCt).toBe(lvCt + Math.round(antragNetto * 100));
    expect(s.lose[0].kpi.posAlarm).toBe(0);
    expect((await lesen()).find((x) => x.id === nachtragId)).toMatchObject({ status: "genehmigt", betrag: antragNetto });
  });

  it("⑤ les écrans : l'Alarm-Zentrale et le registre du NachtragModellPanel disent les mêmes nombres", async () => {
    const alle = await lesen();
    const alarm = panel("alarm", alle);
    expect(alarm).toContain("01.01.0010");
    const reg = panel("nachtraege", alle);
    expect(reg).toContain("NT-010-001");
    expect(reg).toMatch(/8\.265,40/);   // 7 800,00 + 465,40 = 8 265,40 € netto, sans majoration
    // avant la décision (registre vidé de la décision) : l'Alarm-Zentrale dit « nachfassen »
    const vorher = alle.map((n) => (n.id === nachtragId ? { ...n, status: "eingereicht", verlauf: (n.verlauf || []).slice(0, -1), positionen: n.positionen.map(({ mengeGenehmigt, ...q }) => q) } : n));   // eslint-disable-line no-unused-vars
    expect(panel("alarm", vorher)).toContain("NT läuft – nachfassen");
    expect(panel("alarm", [])).toContain("NT jetzt beantragen");
  });
});
