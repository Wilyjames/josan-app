// ============================================================
//  paie (10.11.2026) — LE BANC DE BOUT EN BOUT : UN MOIS, TROIS PERSONNES,
//  ET CHAQUE SURFACE QUI MONTRE UN MÊME CHIFFRE REND LE MÊME CHIFFRE.
//
//  LA CHAÎNE : Schicht planifiée → heures payables (pause, nuit à cheval sur
//  minuit et sur la fin de mois, dimanche, jour férié) → Zuschläge → absences
//  payées (Urlaub, Krank) → AZK (Aufbau retenu, compte versé, correction
//  manuelle) → Brutto → VMA → Vorschuss coupé → Auszahlung → exports.
//
//  MONDE INVENTÉ ET ANONYME :
//   · « P-K-VZ »    Vollzeit 168 h, 15,00 €/h — nuit du 30.09 au 01.10, dimanche
//                   de nuit, jour férié maison le jeudi 15.10, nuit du 31.10 au
//                   01.11, Urlaub 19.–21.10., Krank 12.–13.10., Vorschuss de
//                   200,00 € coupé sur octobre ;
//   · « P-K-TZ »    Teilzeit 80 h, 14,00 €/h — 88 h en octobre (8 h d'Aufbau),
//                   40 h en novembre, correction AZK de −3 h en octobre ;
//   · « P-K-BUERO » Büro, Fixgehalt 2 400,00 €, entrée le 16.10.2026.
//
//  LES SURFACES (doublons de lecture du même chiffre) :
//   ① Lohn-Monat de l'écran ........ lohnMonatRechner + mitAbzuegen
//   ② sous-vue « Lohn-Monat » ...... lohnMonatEinheitlich (carte legacy)
//   ③ Stundenzettel / Sammel-PDF ... nachweisBaustelleFuer
//   ④ CSV du mois .................. csvMonat
//   ⑤ DATEV ........................ datevZeilen
//   ⑥ Mitarbeiter-Verlauf .......... maVerlauf (vue Monat) + csvVerlauf
//   ⑦ livre « Lohn » (Dokumentation) lohnbuch
//   ⑧ coût par Baustelle (Statistik) lohnkostenJeBaustelle
//   ⑨ Büro ......................... bueroLohnMonat (Fixgehalt au prorata)
//  Là où deux surfaces NE DOIVENT PAS dire le même nombre, le banc le dit
//  (le VMA exonéré hors Brutto ; le coût par Baustelle sans le AZK-Geld).
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, csvMonat, datevZeilen, maVerlauf, csvVerlauf, mitAbzuegen, abzuegeJeMitarbeiter, lohnkostenJeBaustelle } from "../logic.js";
import { lohnMonatRechner, lohnMonatZeileRechner, geldMonateVon } from "../lohnMonatRezept.js";
import { lohnMonatEinheitlich, lohnDivergenz } from "../einheit.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { kategorienVerlauf } from "../nachweis.js";
import { nachweisBaustelleFuer } from "../monatsende.js";
import { bueroLohnMonat, bueroFixAnteil } from "../buero.js";
import { lohnbuch } from "../../dokumentation/buecher/lohn.js";
import { statusWirkung, ZUSCHLAG_DEF, netMinutes, normSd, geldLinie } from "../../../lib/lohn.js";
import { namensSchluessel } from "../../../lib/format.js";

const VZ = { id: "p-k-vz", name: "P-K-VZ", vertrag: "vollzeit_168" };
const TZ = { id: "p-k-tz", name: "P-K-TZ", vertrag: "teilzeit_80" };
const BU = { id: "p-k-bu", name: "P-K-BUERO", vertrag: "vollzeit_168", einsatzbereich: "buero", eintritt: "2026-10-16" };
const SD = normSd({ mitarbeiter: [VZ, TZ, BU], loehne: { [VZ.id]: { std: 15 }, [TZ.id]: { std: 14 }, [BU.id]: { std: 20 } }, funktionsZusaetze: {},
  zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-10-15"] }, vertragStunden: {} });
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const schicht = (ma, iso, von = "07:00", bis = "15:30", baustelle = "BV-K1") => ({ id: "k-" + (++lauf), name: ma.name, funktion: "100 SI", ...lundi(iso), date: iso, von, bis, uhrzeit: `${von}-${bis}`,
  net: netMinutes(von, bis, iso), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle });
const E = [
  schicht(VZ, "2026-09-30", "22:00", "06:00"),                  // nuit à cheval sur la fin de septembre : elle appartient à SEPTEMBRE
  schicht(VZ, "2026-10-01"),                                    // 8 h de jour
  schicht(VZ, "2026-10-04", "20:00", "05:45", "BV-K2"),         // dimanche soir → lundi matin
  schicht(VZ, "2026-10-15", "06:00", "16:00"),                  // jour férié (maison), 10 h de plage
  schicht(VZ, "2026-10-31", "22:00", "06:00", "BV-K2"),         // nuit à cheval sur la fin d'octobre : elle appartient à OCTOBRE
  ...["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "16"].map((t) => schicht(TZ, `2026-10-${t}`)),
  ...["02", "03", "04", "05", "06"].map((t) => schicht(TZ, `2026-11-${t}`)),
];
const ANTRAEGE = [
  { id: "k-u1", typ: "urlaub", status: "genehmigt", name: VZ.name, von: "2026-10-19", bis: "2026-10-21" },
  { id: "k-k1", typ: "krank", status: "genehmigt", name: VZ.name, von: "2026-10-12", bis: "2026-10-13" },
];
const VORSCHUSS = [{ id: "k-v1", typ: "vorschuss", name: VZ.name, mitarbeiterId: VZ.id, betrag: 200, status: "abgezogen", abzuege: [{ monat: "2026-10", betrag: 200, grund: "Vorschuss vom 05.10." }] }];
const AZK_KORREKTUR = [{ id: "k-azk1", maId: TZ.id, name: TZ.name, bereich: "baustelle", monat: "2026-10", stunden: -3, grund: "Doppelt erfasste Stunden", akteur: "P-K Lohn", ts: "2026-10-28T10:00:00Z", zurueckgenommen: null }];
const BUERO_KONFIG = { [BU.id]: { modus: "fix", fixgehalt: 2400 } };
const KONFIG = { nurBestaetigt: false };
const LAGER = { ist: {}, anwesen: {}, durchfuehrung: {}, antraege: ANTRAEGE, conf2: {}, zeitbefunde: null, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: AZK_KORREKTUR, abschluesse: {} };
const QUELLEN = { antraege: ANTRAEGE, verwaltung: {}, buero: [], merk: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR };
const MONATE = ["2026-09", "2026-10", "2026-11"];
const LEUTE = [VZ, TZ];

// ---------- les surfaces ----------
const rechne = lohnMonatRechner({ einsaetze: E, sd: SD, konfig: KONFIG, statusMap: null, lager: LAGER });
const abz = (monat) => abzuegeJeMitarbeiter({ antraege: VORSCHUSS, kraftstoff: [], monat });
const s1 = (monat) => mitAbzuegen(rechne(monat), abz(monat));
const zeile = (res, ma) => (res.rows || []).find((r) => r.name === ma.name) || null;
const s2 = (monat) => {
  const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E });
  const azk = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR, merk: {} });
  return lohnMonatEinheitlich(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk }));
};
const s3 = (monat, ma) => nachweisBaustelleFuer({ ma, monat, sd: SD, einsaetze: E, ist: {}, quellen: QUELLEN });
const csvZeilen = (csv) => { const [kopf, ...z] = csv.trim().split(/\r?\n/).filter((l) => !l.startsWith('"Hinweis')).map((l) => l.split(";")); return z.map((l) => Object.fromEntries(kopf.map((k, i) => [k, String(l[i] ?? "").replace(/^"|"$/g, "")]))); };
const zahl = (s) => Number(String(s).replace(",", "."));
const s6 = (ma, periode = "monat") => {
  const kategorien = kategorienVerlauf({ ma, antraege: ANTRAEGE, schulungen: [], feiertage: SD.zuschlaege.feiertage, einsaetze: E, sd: SD });
  const jeKey = (key, name) => (name === VZ.name && (key === "2026-10" || key === "2026") ? 200 : 0);
  return maVerlauf({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, name: ma.name, periode, abzuegeJeKey: jeKey, abzugMonate: ["2026-10"], kategorien,
    monatsZeile: lohnMonatZeileRechner({ ma, einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, antraege: ANTRAEGE, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: AZK_KORREKTUR }),
    geldMonate: geldMonateVon({ einsaetze: E, kategorien, name: ma.name, bis: "2026-11" }) });
};
const cents = (x) => Math.round((+x || 0) * 100);

// ============================================================
describe("KETTE ⓪ — le socle se vérifie de tête", () => {
  it("Teilzeit : 11 × 8 h = 88 h en octobre, 5 × 8 h = 40 h en novembre, à 14,00 €", () => {
    expect([zeile(s1("2026-10"), TZ).netMin / 60, zeile(s1("2026-10"), TZ).grund]).toEqual([88, 1232]);
    expect([zeile(s1("2026-11"), TZ).netMin / 60, zeile(s1("2026-11"), TZ).grund]).toEqual([40, 560]);
  });
  it("Vollzeit, octobre : 4 Schichten ; Urlaub 3 j + Krank 2 j = 40 h payées au Grundlohn nu (600,00 €)", () => {
    const A = zeile(s1("2026-10"), VZ);
    expect(A.count).toBe(4);
    expect([A.katStunden, A.katBetrag]).toEqual([40, 600]);
    expect(Object.fromEntries(Object.entries(A.katJe).map(([k, v]) => [k, [v.stunden, v.summe]]))).toEqual({ krank: [16, 240], urlaub: [24, 360] });
    expect(A.grund, "le Grundlohn est les minutes exactes × 15,00 € (décision 32)").toBe(geldLinie(A.netMin / 60 * 15));
  });
  it("la nuit appartient au mois de sa DATE (décision e35) : 30.09. → septembre, 31.10. → octobre, rien en novembre pour le Vollzeit", () => {
    expect(zeile(s1("2026-09"), VZ).count).toBe(1);
    expect(zeile(s1("2026-09"), VZ).rows[0].date).toBe("2026-09-30");
    expect(zeile(s1("2026-10"), VZ).rows.map((r) => r.date)).toContain("2026-10-31");
    expect(zeile(s1("2026-11"), VZ)).toBeNull();
    // chaque minute payée l'est une fois : Σ des mois = Σ des Schichten
    const minuten = MONATE.reduce((s, m) => s + ((zeile(s1(m), VZ) || {}).netMin || 0), 0);
    expect(minuten).toBe(E.filter((e) => e.name === VZ.name).reduce((s, e) => s + e.net, 0));
  });
  it("Zuschläge du Vollzeit en octobre : nuit, dimanche, jour férié — chacun une ligne arrondie UNE fois, leur somme est le total", () => {
    const A = zeile(s1("2026-10"), VZ);
    const namen = Object.keys(A.zuschlaege);
    expect(namen).toEqual(expect.arrayContaining(["Nachtzuschlag", "Sonntagszuschlag", "Feiertagszuschlag"]));
    for (const z of Object.values(A.zuschlaege)) expect(cents(z.eur) / 100).toBe(z.eur);
    expect(A.zuschlagSum).toBe(geldLinie(Object.values(A.zuschlaege).reduce((s, z) => s + z.eur, 0)));
    // jour férié travaillé : toutes les heures nettes de la Schicht du 15.10 à 100 % du Grundlohn (règle de la maison, LN-ABGLEICH)
    const fei = A.rows.find((r) => r.date === "2026-10-15");
    expect(A.zuschlaege.Feiertagszuschlag.eur).toBe(geldLinie(fei.L.netMin / 60 * 15));
  });
});

describe("KETTE ① = ② = ③ — heures et Brutto : écran, sous-vue, Stundenzettel", () => {
  it.each(MONATE.flatMap((m) => LEUTE.map((ma) => [m, ma])))("%s · %o", (monat, ma) => {
    const A = zeile(s1(monat), ma);
    const K = s2(monat).karte[namensSchluessel(ma.name)] || null;
    const N = s3(monat, ma);
    if (!A) { expect(K).toBeNull(); return; }
    expect(K.netMin, "sous-vue : minutes").toBe(A.netMin);
    expect(K.brutto, "sous-vue : Brutto").toBe(A.brutto);
    expect(K.zuschlagSum, "sous-vue : Zuschläge").toBe(A.zuschlagSum);
    // le Stundenzettel : « Std. und Zulagen » + plancher 8 h + AZK-Geld est le Brutto ; « Gesamt » y ajoute le VMA versé
    const nwBrutto = geldLinie(N.lohnkosten.stdUndZulagen + (N.lohnkosten.mindest || 0) + (N.azk.auszahlung.betrag || 0));
    expect(nwBrutto, "Stundenzettel : Brutto").toBe(A.brutto);
    expect(N.lohnkosten.gesamt, "Stundenzettel : Gesamt = Brutto + VMA").toBe(geldLinie(A.brutto + (A.vma || 0)));
    expect(N.lohnkosten.vmaAusgezahlt || 0, "Stundenzettel : VMA").toBe(A.vma || 0);
    expect(N.azk.auszahlung.betrag || 0, "Stundenzettel : AZK-Geld").toBe(A.azkAuszahlung || 0);
    const zu = Object.values(N.lohnkosten.zuschlaege).reduce((s, z) => s + z.summe, 0);
    expect(geldLinie(zu), "Stundenzettel : Zuschläge").toBe(A.zuschlagSum);
    expect(lohnDivergenz([{ quelle: "Lohn-Monat", wert: A.brutto }, { quelle: "Lohn-Monat (sous-vue)", wert: K.brutto }, { quelle: "Nachweis", wert: nwBrutto }]).stand).toBe("einig");
  });
});

describe("KETTE ④ ⑤ — CSV et DATEV : le total du fichier est le total de l'écran", () => {
  it.each(MONATE)("%s : chaque ligne du CSV se recalcule, et sa Summe est celle de l'écran", (monat) => {
    const res = s1(monat);
    const z = csvZeilen(csvMonat(res, SD, null));
    for (const l of z) {
      const teile = zahl(l.Grundlohn) + zahl(l.Zuschlaege) + zahl(l.AbwesenheitBezahlt) + zahl(l.Aufstockung8h || 0) + zahl(l.AZK || 0) + zahl(l.Ausgleich || 0);
      expect(cents(teile), `${l.Mitarbeiter} : les colonnes font le Brutto`).toBe(cents(zahl(l.Brutto)));
      expect(cents(zahl(l.Brutto) + zahl(l.VMA || 0) - zahl(l.Abzuege)), `${l.Mitarbeiter} : Brutto + VMA − Abzüge = Auszahlung`).toBe(cents(zahl(l.Auszahlung) - zahl(l.Rundung)));
    }
    const summe = z.find((l) => l.Mitarbeiter === "Summe");
    expect(cents(zahl(summe.Brutto))).toBe(cents(res.summe.brutto));
    expect(cents(zahl(summe.Auszahlung))).toBe(cents(res.summe.auszahlung));
    for (const ma of LEUTE) { const A = zeile(res, ma); if (A) expect(cents(zahl(z.find((l) => l.Mitarbeiter === ma.name).Brutto))).toBe(cents(A.brutto)); }
  });
  it.each(MONATE)("%s : Σ des lignes DATEV d'un homme = son Auszahlung (Brutto + VMA − Abzüge) ; les Lohnarten ont le bon signe", (monat) => {
    const res = s1(monat);
    const dz = datevZeilen(res, SD);
    for (const ma of LEUTE) {
      const A = zeile(res, ma); if (!A) continue;
      const meine = dz.filter((x) => x.name === ma.name);
      expect(cents(meine.reduce((s, x) => s + x.betrag, 0)), ma.name).toBe(cents(A.auszahlung));
      const brutto = meine.filter((x) => ![1005, 2000, 2001].includes(x.lohnart)).reduce((s, x) => s + x.betrag, 0);
      expect(cents(brutto), `${ma.name} : sans VMA (1005), Abzüge (2000), Rundung (2001) = Brutto`).toBe(cents(A.brutto));
      for (const x of meine) {
        expect(Number.isFinite(x.betrag) && cents(x.betrag) / 100 === x.betrag, `${ma.name} · ${x.lohnart} au centime`).toBe(true);
        if (x.lohnart === 2000) expect(x.betrag).toBeLessThan(0);          // une retenue est négative
        if (x.lohnart === 1009) expect(x.betrag).toBeLessThan(0);          // l'Aufbau retenu aussi
        if ([1000, 1002, 1003, 1005, 1007, 1008].includes(x.lohnart)) expect(x.betrag).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it("octobre, Vollzeit : le Vorschuss de 200,00 € est UNE ligne 2000 de −200,00 €, et l'Auszahlung le porte", () => {
    const res = s1("2026-10");
    const A = zeile(res, VZ);
    expect(A.abzuege).toBe(200);
    expect(A.auszahlung).toBe(geldLinie(A.brutto + A.vma - 200));
    expect(datevZeilen(res, SD).filter((x) => x.name === VZ.name && x.lohnart === 2000).map((x) => x.betrag)).toEqual([-200]);
    expect(zeile(s1("2026-11"), TZ).abzuege, "le Vorschuss d'un autre, d'un autre mois, ne déborde pas").toBe(0);
  });
  it("le fichier DATEV dit le nombre décimal à la virgule et ne laisse passer aucune formule", () => {
    const res = s1("2026-10");
    const csv = csvMonat(res, SD, null);
    expect(csv).toMatch(/;\d+,\d{2};/);
    expect(csv).not.toMatch(/;\d+\.\d{2};/);
    expect(csv.includes("\r\n")).toBe(true);
    const boese = { ...res, rows: [{ ...res.rows[0], name: "=HYPERLINK(\"x\")" }] };
    expect(csvMonat(boese, SD, null)).not.toMatch(/(^|;|")=HYPERLINK/m);
  });
});

describe("KETTE ⑥ — le Mitarbeiter-Verlauf (vue Monat) dit le Lohn-Monat", () => {
  it.each(MONATE.flatMap((m) => LEUTE.map((ma) => [m, ma])))("%s · %o", (monat, ma) => {
    const A = zeile(s1(monat), ma);
    const g = s6(ma).rows.find((x) => x.key === monat) || null;
    if (!A) { expect(g).toBeNull(); return; }
    expect(g.netMin, "minutes").toBe(A.netMin);
    expect(g.grund, "Grundlohn").toBe(A.grund);
    expect(g.zuschlagSum, "Zuschläge").toBe(A.zuschlagSum);
    expect(g.katBetrag || 0, "absences payées").toBe(A.katBetrag || 0);
    expect(g.azkAuszahlung || 0, "AZK-Geld").toBe(A.azkAuszahlung || 0);
    expect(g.brutto, "Brutto").toBe(A.brutto);
    expect(g.abzuege, "Abzüge").toBe(A.abzuege);
    expect(g.auszahlung, "Auszahlung").toBe(A.auszahlung);
  });
  it("et son CSV porte ces mêmes Brutto et Auszahlung", () => {
    const z = csvZeilen(csvVerlauf(s6(VZ)));
    const okt = z.find((l) => /Oktober 2026|2026-10/.test(l.Zeitraum));
    const A = zeile(s1("2026-10"), VZ);
    expect([cents(zahl(okt.Brutto)), cents(zahl(okt.Auszahlung))]).toEqual([cents(A.brutto), cents(A.auszahlung)]);
  });
});

describe("KETTE — AZK : le même solde et le même argent partout", () => {
  it("octobre, Teilzeit : 8 h au-dessus du Soll, correction −3 h → le compte finit à 5 h ; l'argent retenu est celui que dit le Stundenzettel", () => {
    const A = zeile(s1("2026-10"), TZ);
    const N = s3("2026-10", TZ);
    expect([N.azk.soll, N.azk.ist]).toEqual([80, 88]);
    expect(N.azk.neu, "solde fin octobre = 8 − 3").toBe(5);
    expect(A.azkAuszahlung, "Lohn-Monat = Stundenzettel").toBe(N.azk.auszahlung.betrag);
    expect(A.brutto).toBe(geldLinie(A.grund + A.azkAuszahlung));
  });
  it("novembre, Teilzeit : le solde payable est versé, le compte ne passe jamais sous zéro, et sur les deux mois rien n'est payé deux fois", () => {
    const N = s3("2026-11", TZ);
    const okt = zeile(s1("2026-10"), TZ), nov = zeile(s1("2026-11"), TZ);
    expect(N.azk.vormonat, "le solde de fin octobre est le Vormonat de novembre").toBe(s3("2026-10", TZ).azk.neu);
    expect(N.azk.neu).toBeGreaterThanOrEqual(0);
    expect(nov.azkAuszahlung).toBe(N.azk.auszahlung.betrag);
    // 128 h travaillées, −3 h de correction : au plus 128 h payées, au moins 125 h
    const bezahlt = okt.brutto + nov.brutto;
    expect(bezahlt).toBeLessThanOrEqual(128 * 14);
    expect(bezahlt).toBeGreaterThanOrEqual(125 * 14);
    const datev = [...datevZeilen(s1("2026-10"), SD), ...datevZeilen(s1("2026-11"), SD)].filter((x) => x.name === TZ.name).reduce((s, x) => s + x.betrag, 0);
    expect(cents(datev)).toBe(cents(bezahlt));
  });
});

describe("KETTE ⑦ — le livre « Lohn » de la Dokumentation", () => {
  it("octobre : le Brutto de chaque personne et la Kennzahl du livre sont ceux de l'écran", () => {
    const res = s1("2026-10");
    const welt = { monate: { "2026-10": res }, freigaben: {}, klaerung: [], abschluss: {}, bueroAbschluss: {}, buero: [], mitarbeiter: SD.mitarbeiter, sd: SD };
    const { buch } = lohnbuch(welt, { spanne: { art: "monat", von: "2026-10-01", bis: "2026-10-31" }, jetzt: new Date("2026-11-10T10:00:00") });
    const euro = (x) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x) + " €";
    for (const ma of LEUTE) {
      const posten = Object.fromEntries(buch.objekte.find((o) => o.art === "mitarbeiter" && o.titel === ma.name).bloecke.find((b) => /^Oktober 2026 — /.test(b.titel)).zeilen);
      expect(posten["Brutto"].replace(/\u00a0/g, " "), ma.name).toBe(euro(zeile(res, ma).brutto).replace(/\u00a0/g, " "));
    }
    const kz = Object.fromEntries(buch.kennzahlen.map((k) => [k.label, k.wert]));
    expect(String(kz["Brutto"]).replace(/\u00a0/g, " ")).toBe(euro(res.summe.brutto).replace(/\u00a0/g, " "));
    expect(buch.objekte.some((o) => o.titel === BU.name), "le personnel Büro n'est pas au Lohn de chantier").toBe(false);
  });
});

describe("KETTE ⑧ — le coût par Baustelle (Statistik) se referme sur la paie", () => {
  it("octobre : Σ Baustellen + absences payées = Σ (Grundlohn + Zuschläge + absences) du Lohn-Monat — le AZK-Geld n'a pas de chantier", () => {
    const res = s1("2026-10");
    const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E })("2026-10");
    const k = lohnkostenJeBaustelle({ einsaetze: E, sd: SD, konfig: KONFIG, vonMonat: "2026-10", bisMonat: "2026-10", kategorienJeMa: kat });
    const ohneAzk = res.rows.reduce((s, A) => s + A.grund + A.zuschlagSum + (A.katBetrag || 0) + (A.mindest || 0), 0);
    expect(cents(k.summe.gesamt)).toBe(cents(ohneAzk));
    expect(cents(k.summe.gesamt), "écart nommé : le AZK-Geld du mois").toBe(cents(res.summe.brutto - (res.summe.azkAuszahlung || 0)));
    expect(Object.keys(k.baustellen).sort()).toEqual(["BV-K1", "BV-K2"]);
    const minuten = Object.values(k.baustellen).reduce((s, b) => s + b.minuten, 0);
    expect(minuten).toBe(res.summe.netMin);
  });
});

describe("KETTE ⑨ — Büro : Fixgehalt au prorata du mois d'entrée, jamais au Lohn de chantier", () => {
  it("entrée le 16.10. : 16 jours sur 31 → 2 400,00 × 16/31 = 1 238,71 € ; novembre entier : 2 400,00 €", () => {
    expect(bueroFixAnteil(BU, "2026-10")).toBe(16 / 31);
    expect(bueroLohnMonat([], SD, "2026-10", BUERO_KONFIG)[BU.id]).toMatchObject({ betrag: 1238.71, fix: true });
    expect(bueroLohnMonat([], SD, "2026-11", BUERO_KONFIG)[BU.id].betrag).toBe(2400);
    expect(bueroLohnMonat([], SD, "2026-09", BUERO_KONFIG)[BU.id], "avant l'entrée : aucune ligne").toBeUndefined();
  });
  it("aucune ligne de chantier pour lui, dans aucun des trois mois", () => {
    for (const m of MONATE) expect(zeile(s1(m), BU)).toBeNull();
  });
});

describe("KETTE — le même calcul rejoué rend le même résultat (aucun état caché)", () => {
  it("deux tirages du mois : mêmes lignes, même fichier DATEV", () => {
    const a = berechneLohnMonat(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: "2026-10", kategorienJeMaFuer: kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E }) }));
    const b = berechneLohnMonat(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: "2026-10", kategorienJeMaFuer: kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E }) }));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(datevZeilen(s1("2026-10"), SD))).toBe(JSON.stringify(datevZeilen(s1("2026-10"), SD)));
  });
});
