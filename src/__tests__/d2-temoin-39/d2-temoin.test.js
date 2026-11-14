// 13.11.2026 · train 39 · D2 (audit paie, « ouverts restants ») — BANC TÉMOIN, aucun code d'app.
// Les trois points de D2 sont déjà dans la base depuis les trains 24/25 :
//   L-M17 Schlussauszahlung 2367aa068 (train 25) · L-M7/L-M12 Statistik = paie 40b00d81a + e360fbebc (train 24)
//   · L-B2 Wartezeit EFZG §3 Abs. 3 (Büro) f624d86e3 (train 25).
// Ce banc les ÉPINGLE en un seul fichier : qui retire l'un d'eux voit rouge. Monde inventé (« P-D2-… »),
// aucune donnée réelle, aucun réseau. La Wartezeit au CHANTIER relève de D1, pas d'ici.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung, netMinutes } from "../../lib/lohn.js";
import { mitarbeiterEntfernen, mitStandardStammdaten } from "../../lib/stammdaten.js";
import { buildGeld } from "../../lib/geld.js";
import { emptyBlock } from "../../lib/woche.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { zaehltMit } from "../../modules/lohn/logic.js";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../modules/lohn/buero.js";

describe("D2 · L-M17 : le solde AZK bezahlbar se paie le mois de la sortie", () => {
  const NAME = "P-D2-Schluss";
  const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const ein = (iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "d2q" + i, name: NAME, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P-D2", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
  const tage = []; for (let t = 1; t <= 31 && tage.length < 10; t++) { const d = new Date(Date.UTC(2026, 9, t)); if (d.getUTCDay() % 6) tage.push(d.toISOString().slice(0, 10)); }
  const OKT = tage.map((d, i) => ein(d, i));
  const SD = normSd({ mitarbeiter: [{ id: "d2-s", name: NAME, vertrag: "werkstudent_80" }], loehne: { "d2-s": { std: 15 } } });
  const okt = (sd, bezahlbar) => nachweisMonat({ monat: "2026-10", name: NAME, sd, einsaetze: OKT, azkVormonat: 30, azkBezahlbar: bezahlbar });
  it("sortie le 15.10, 30 h bezahlbar → Schlussauszahlung 30 h, compte à 0, +450 €", () => {
    const n = okt(mitarbeiterEntfernen(SD, 0, "2026-10-15"), 30);
    expect(n.azk.schlussauszahlung && n.azk.schlussauszahlung.stunden).toBe(30);
    expect(n.azk.neu).toBe(0);
    expect(n.azk.abbauEuro).toBe(450);
  });
  it("témoin sans sortie : le solde reste au compte", () => {
    const n = okt(SD, 30);
    expect(n.azk.schlussauszahlung).toBeUndefined();
    expect(n.azk.neu).toBe(30);
  });
});

describe("D2 · L-M7 / L-M12 : la Statistik (buildGeld) suit la paie", () => {
  const NAME = "P-D2-Stat";
  const SD = { mitarbeiter: [{ id: "d2a", name: NAME, vertrag: "vollzeit_168" }], loehne: { d2a: { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } };
  const block = (jours) => { const b = emptyBlock(); b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    jours.forEach((d) => { b.titles[d] = "B-D2"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "K", anr: "A-D2" }; b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" }; });
    return { stammdaten: mitStandardStammdaten({ ...SD }), weeks: [{ tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] }] }; };
  const summe = (g) => Math.round(g.all.reduce((s, e) => s + (g.lohnBy[e.id] || 0), 0) * 100) / 100;
  it("L-M7 : une Schicht non bestätigt ne coûte rien au chantier (porte lohnZaehlt)", () => {
    const data = block([0, 1]);
    const ohne = buildGeld(data, {}, {}); const ids = ohne.all.map((e) => e.id);
    expect(summe(ohne)).toBe(300);
    const st = new Map([[ids[0], { st: "bestaetigt" }], [ids[1], { st: "offen" }]]);
    expect(summe(buildGeld(data, {}, { lohnZaehlt: (e) => zaehltMit(e, {}, st) }))).toBe(150);
  });
  it("L-M12 : le décompte du Lohn-Manager (carte befund) commande le coût", () => {
    const data = block([1]);
    expect(summe(buildGeld(data, {}, {}))).toBe(150);
    const karte = { istFuer: () => ({ von: "07:00", bis: "15:00", abrechnung: { minuten: 360 } }) };
    expect(summe(buildGeld(data, {}, { befund: karte }))).toBe(120);
  });
  it("les écrans de coût passent la porte de la paie (FinanzenView, GF-Cockpit, Statistik, Firmenergebnis)", () => {
    const lit = (p) => readFileSync(p, "utf8");
    expect(lit("src/legacy/App.jsx")).toMatch(/const lohnZaehlt=useLohnPforte\(data\)/);
    expect(lit("src/modules/koordination/components/GfCockpit.jsx")).toMatch(/useLohnPforte\(data\)/);
    expect(lit("src/modules/statistik/components/StatistikBereich.jsx")).toMatch(/useLohnPforte\(data\)/);
    expect(lit("src/modules/statistik/useFirmenErgebnisse.js")).toMatch(/useLohnPforte\(data\)/);
  });
});

describe("D2 · L-B2 : Krank Büro payé (EFZG), sauf Wartezeit de 4 semaines", () => {
  const KRANK = [{ id: "d2k", typ: "krank", status: "genehmigt", name: "P-D2-Buero", von: "2026-10-20", bis: "2026-10-21" }];
  const lohn = (eintritt) => {
    const MA = { id: "d2b", name: "P-D2-Buero", einsatzbereich: "buero", einsatzbereichAb: eintritt, eintritt, vertrag: "teilzeit_80" };
    const sd = { mitarbeiter: [MA], loehne: { d2b: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: { teilzeit_80: { krank: false, urlaub: false } } };
    const konfig = { d2b: { modus: "stunden", stundenWoche: 20 } };
    return bueroAbwesenheitDazu(bueroLohnMonat([], sd, "2026-10", konfig), sd, "2026-10", bueroKategorienJeMa({ sd, monat: "2026-10", antraege: KRANK, konfig })).d2b;
  };
  it("témoin : entrée le 01.01 → 2 jours Krank payés, 160 €", () => {
    const r = lohn("2026-01-01");
    expect(r ? r.betrag : 0).toBe(160);
  });
  it("entrée le 01.10, Krank 20-21.10 (Wartezeit) → 0 € de Krank", () => {
    const r = lohn("2026-10-01");
    expect(r && r.abwesenheit ? r.abwesenheit.betrag : 0).toBe(0);
    expect(r ? r.betrag : 0).toBe(0);
  });
});
