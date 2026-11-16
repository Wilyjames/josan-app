// ============================================================
//  §12.3 VERLAUF · §12.1/§12.2 DOKUMENTE · §9.4 FORECAST
//  Konzept Optimierung 08.08.
//
//  Trois modules, une même exigence : dire ce qui est ACQUIS et ce qui ne
//  l'est pas. Un journal qui cache une correction, un doublon qu'on ne
//  rapproche pas, un Nachtrag compté avant le oui du client — trois
//  façons de se raconter une histoire plus jolie que les faits.
// ============================================================
import { describe, it, expect } from "vitest";
import { konsequenzen, korrekturEintrag, mitKorrekturen, verlaufSuchen, istKorrektur } from "../lib/konsequenzen.js";
import {
  dubletten, qualitaet, vollstaendigkeit, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH,
} from "../modules/dateien/qualitaet.js";
import { forecast } from "../modules/projekte/nachtrag.js";

// ─────────────────────────── §12.3 ───────────────────────────
describe("§12.3 — le Verlauf dit ce que ça a ENTRAÎNÉ", () => {
  it("l'exemple du concept, mot pour mot", () => {
    const k = konsequenzen({ bestaetigungenZurueck: 6, fahrgemeinschaft: true,
      kraftstoffCt: 4250 });
    expect(k.text).toBe("6 Bestätigung(en) zurückgesetzt, Fahrgemeinschaft muss neu geprüft werden, Kraftstoff neu berechnet (42,50 €)");
  });
  it("les gens d'abord — ce sont eux qui appellent le lendemain", () => {
    const k = konsequenzen({ bestaetigungenZurueck: 2, betroffene: ["Anna", "Bernd"] });
    expect(k.langtext).toContain("2 Mitarbeiter betroffen (Anna, Bernd)");
  });
  it("ce qui n'a pas bougé ne dit rien", () => {
    expect(konsequenzen({}).text).toBe("keine weiteren Auswirkungen");
    expect(konsequenzen({ kraftstoffCt: 0, material: 0 }).punkte).toEqual([]);
  });
  it("des heures en moins se lisent comme des heures en moins", () => {
    expect(konsequenzen({ lohnStunden: -8 }).text).toContain("-8 h im Lohn");
    expect(konsequenzen({ lohnStunden: 3 }).text).toContain("+3 h im Lohn");
  });

  it("UN ÉVÉNEMENT NE SE MODIFIE PAS — corriger, c'est écrire une entrée de plus", () => {
    const k = korrekturEintrag({ original: { id: "e1", aktion: "uhrzeit_geaendert", ts: "2026-08-01" },
      akteur: "einsatzleiter", grund: "falsche Schicht erwischt" });
    expect(k.fehler).toBe(null);
    expect(k.eintrag.art).toBe("korrektur");
    expect(k.eintrag.korrigiert).toBe("e1");
    expect(k.eintrag.vorher.aktion, "ce que disait l'original, figé").toBe("uhrzeit_geaendert");
  });
  it("une correction sans motif n'explique rien : refusée", () => {
    expect(korrekturEintrag({ original: { id: "e1" }, akteur: "gf", grund: "" }).fehler)
      .toMatch(/Grund/);
    expect(korrekturEintrag({ original: {}, akteur: "gf", grund: "x" }).fehler)
      .toMatch(/Ereignis fehlt/);
  });
  it("l'entrée corrigée reste lisible, avec son renvoi", () => {
    const liste = mitKorrekturen([
      { id: "e1", aktion: "a" },
      { id: "k1", art: "korrektur", korrigiert: "e1", grund: "Tippfehler" }]);
    expect(liste[0].ueberholt).toBe(true);
    expect(liste[0].korrigiertDurch[0].grund).toBe("Tippfehler");
    expect(liste[0].aktion, "l'original n'a pas été réécrit").toBe("a");
  });
  it("la marque se lit AUSSI sous `details` — c'est là que le journal l'écrit", () => {
    // DÉFAUT TROUVÉ À L'ÉCRAN : `logEreignis` range ce qu'on lui passe sous
    // `details`. Un lecteur qui ne regarde que la racine ne voit aucune
    // correction — et le journal ment par omission.
    const liste = mitKorrekturen([
      { id: "e1", aktion: "a" },
      { id: "k1", grund: "Tippfehler", details: { art: "korrektur", korrigiert: "e1" } }]);
    expect(liste[0].ueberholt).toBe(true);
    expect(istKorrektur(liste[1]).korrektur).toBe(true);
    expect(istKorrektur({ id: "x" }).korrektur, "une entrée ordinaire n'est pas une correction").toBe(false);
  });

  it("la recherche répond aux quatre vraies questions", () => {
    const l = [
      { id: "1", akteur: "anna", bereich: "lohn", ts: "2026-08-01", text: "Stunden korrigiert", betroffene: ["Cem"] },
      { id: "2", akteur: "bernd", bereich: "material", ts: "2026-08-10", text: "Ausgabe" },
    ];
    expect(verlaufSuchen(l, { akteur: "Anna" }).map((x) => x.id)).toEqual(["1"]);
    expect(verlaufSuchen(l, { bereich: "material" }).map((x) => x.id)).toEqual(["2"]);
    expect(verlaufSuchen(l, { von: "2026-08-05" }).map((x) => x.id)).toEqual(["2"]);
    expect(verlaufSuchen(l, { text: "stunden" }).map((x) => x.id)).toEqual(["1"]);
    expect(verlaufSuchen(l, { betrifft: "cem" }).map((x) => x.id)).toEqual(["1"]);
    expect(verlaufSuchen(l, {}).length, "sans critère, tout").toBe(2);
  });
});

// ─────────────────────────── §12.1 ───────────────────────────
describe("§12.1 — les doublons, et la qualité", () => {
  it("le même octet : certain", () => {
    const d = dubletten([
      { id: "1", name: "Rechnung.pdf", hash: "abc" },
      { id: "2", name: "Rechnung(1).pdf", hash: "abc" },
      { id: "3", name: "Autre.pdf", hash: "xyz" }]);
    expect(d).toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
    expect(d[0].anzahl).toBe(2);
  });
  it("la même facture photographiée puis scannée : jamais le même octet, toujours le même argent", () => {
    const d = dubletten([
      { id: "1", name: "foto.jpg", lieferant: "Shell", referenz: "RE-2291", betragCt: 8240 },
      { id: "2", name: "scan.pdf", lieferant: "SHELL", referenz: "re-2291", betragCt: 8240 }]);
    expect(d).toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(d[0].text).toContain("82,40 €");
  });
  it("sans référence : fournisseur, montant et jour identiques", () => {
    const d = dubletten([
      { id: "1", name: "a", lieferant: "Aral", betragCt: 5000, datum: "2026-08-03" },
      { id: "2", name: "b", lieferant: "Aral", betragCt: 5000, datum: "2026-08-03" },
      { id: "3", name: "c", lieferant: "Aral", betragCt: 5000, datum: "2026-08-04" }]);
    expect(d[0].anzahl, "le troisième est un autre jour").toBe(2);
  });
  it("le cas ordinaire du Datencenter : même nom, même dossier, même jour", () => {
    const d = dubletten([
      { id: "1", name: "LN_Speyer.pdf", referenz: "Speyer Bf", datum: "2026-08-03" },
      { id: "2", name: "ln_speyer.pdf", referenz: "Speyer Bf", datum: "2026-08-03" },
      { id: "3", name: "LN_Speyer.pdf", referenz: "Speyer Bf", datum: "2026-08-10" }]);
    expect(d).toHaveLength(1);
    expect(d[0].anzahl, "le troisième est un autre jour").toBe(2);
  });
  it("deux documents sans rien de commun ne sont pas rapprochés", () => {
    expect(dubletten([{ id: "1", name: "a" }, { id: "2", name: "b" }])).toEqual([]);
  });
  it("le certain avant le probable", () => {
    const d = dubletten([
      { id: "1", lieferant: "X", referenz: "R1", betragCt: 900000, name: "gros" },
      { id: "2", lieferant: "X", referenz: "R1", betragCt: 900000, name: "gros2" },
      { id: "3", hash: "h", name: "petit" }, { id: "4", hash: "h", name: "petit2" }]);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
  });

  it("les six défauts du concept", () => {
    expect(qualitaet({ lesbar: false }).maengel[0].art).toBe("unlesbar");
    expect(qualitaet({ seiten: 2, seitenErwartet: 5 }).maengel[0].text).toBe("2 von 5 Seiten");
    expect(qualitaet({ unterschriftNoetig: true, unterschriftGefunden: false }).maengel[0].art)
      .toBe("unterschrift_fehlt");
    expect(qualitaet({ ocrSicherheit: 0.4 }).maengel[0].text).toContain("40 % sicher");
    expect(qualitaet({ drehung: 90 }).maengel[0].art).toBe("gedreht");
  });
  it("un document tourné reste exploitable ; une page manquante non", () => {
    expect(qualitaet({ drehung: 90 }).brauchbar).toBe(true);
    expect(qualitaet({ drehung: 90 }).stufe).toBe("brauchbar");
    expect(qualitaet({ seiten: 1, seitenErwartet: 3 }).stufe).toBe("schlecht");
  });
  it("CE QUI N'EST PAS MESURÉ N'EST PAS REPROCHÉ", () => {
    const q = qualitaet({});
    expect(q.geprueft).toBe(false);
    expect(q.stufe).toBe("ungeprueft");
    expect(q.text).toBe("nicht geprüft");
  });
  it("un document propre le dit", () => {
    expect(qualitaet({ lesbar: true, seiten: 3, seitenErwartet: 3, ocrSicherheit: 0.98 }).stufe)
      .toBe("gut");
  });
  it("le seuil OCR se règle", () => {
    expect(qualitaet({ ocrSicherheit: 0.6 }, { ocrMindestSicherheit: 0.5 }).maengel).toEqual([]);
  });
});

// ─────────────────────────── §12.2 ───────────────────────────
describe("§12.2 — la complétude par Baustelle", () => {
  const ERWARTET = [{ typ: "Leistungsnachweis" }, { typ: "Sicherungsplan" }, { typ: "Betra" }];

  it("ce qui manque se voit d'abord", () => {
    const v = vollstaendigkeit({ baustelle: "Speyer Bf", erwartet: ERWARTET,
      vorhanden: [{ typ: "Leistungsnachweis" }], heute: "2026-08-20" });
    expect(v.vorhanden).toBe(1);
    expect(v.fehlt).toBe(2);
    expect(v.vollstaendig).toBe(false);
    expect(v.quote).toBe(33);
    expect(v.text).toContain("1/3");
  });
  it("les cinq états du concept", () => {
    const v = vollstaendigkeit({ erwartet: [{ typ: "A" }, { typ: "B" }, { typ: "C" }, { typ: "D" }],
      vorhanden: [{ typ: "A" }, { typ: "B", gueltigBis: "2026-01-01" },
        { typ: "C", status: "abgelehnt" }, { typ: "D", status: "pruefung" }],
      heute: "2026-08-20" });
    expect(v.zeilen.map((z) => z.zustand)).toEqual(["vorhanden", "abgelaufen", "abgelehnt", "pruefung"]);
  });
  it("un document refusé PUIS remplacé n'est pas un document refusé", () => {
    const v = vollstaendigkeit({ erwartet: [{ typ: "A" }],
      vorhanden: [{ typ: "A", status: "abgelehnt" }, { typ: "A" }], heute: "2026-08-20" });
    expect(v.zeilen[0].zustand).toBe("vorhanden");
  });
  it("tout est là : on ne réclame rien", () => {
    const v = vollstaendigkeit({ erwartet: [{ typ: "A" }], vorhanden: [{ typ: "A" }] });
    expect(v.vollstaendig).toBe(true);
    expect(v.offen).toEqual([]);
    expect(v.text).toBe("1/1 vollständig");
  });
});

// ─────────────────────────── §9.4 ───────────────────────────
describe("§9.4 — le Forecast sépare l'acquis de l'espoir", () => {
  it("marge sûre et marge possible ne se confondent pas", () => {
    const f = forecast({ budgetCt: 10000000, istKostenCt: 4000000, restKostenCt: 2000000,
      erloesGesichertCt: 7000000, erloesOffenCt: 1500000 });
    expect(f.kostenGesamtCt).toBe(6000000);
    expect(f.margeSicherCt).toBe(1000000);
    expect(f.margeMoeglichCt).toBe(2500000);
    expect(f.text).toContain("10.000,00 € Restbudget");   // PN-09 : vorher « Marge gesichert »
    expect(f.text).toContain("bis 25.000,00 €");
  });
  it("UN NACHTRAG NON ACCORDÉ N'EST PAS DE LA RECETTE", () => {
    const f = forecast({ erloesGesichertCt: 100000, nachtraege: [
      { status: "genehmigt", betragCt: 50000 },
      { status: "eingereicht", betragCt: 300000 },
      { status: "abgelehnt", betragCt: 900000 }] });
    expect(f.nachtragGenehmigtCt).toBe(50000);
    expect(f.nachtragOffenCt, "le refusé ne compte nulle part").toBe(300000);
    expect(f.erloesSicherCt, "seul le genehmigt rejoint l'acquis").toBe(150000);
    expect(f.hinweis).toContain("erst mit dem Ja des Kunden");
  });
  it("un dépassement de budget est dit en euros", () => {
    const f = forecast({ budgetCt: 500000, istKostenCt: 600000 });
    expect(f.ueberBudget).toBe(true);
    expect(f.budgetQuote).toBe(120);
    expect(f.text).toContain("Budget um 1.000,00 € überschritten");
  });
  it("sans budget, on ne juge pas d'un dépassement", () => {
    const f = forecast({ istKostenCt: 600000 });
    expect(f.ueberBudget).toBe(false);
    expect(f.budgetQuote).toBe(null);
    expect(f.budgetRestCt).toBe(null);
  });
  it("sans rien, aucune promesse", () => {
    expect(forecast({}).hinweis).toBe("");
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
