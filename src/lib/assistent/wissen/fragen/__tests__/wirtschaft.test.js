// S1-FRAGEN · Wirtschaft : Baustelle, A-Nummer, Kunde, Monat ; nie der Lohn einer Person. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";
import { wirtschaftBild } from "../../../../../modules/planspiel1215/host/wirtschaftModell1222.js";
import { jahre } from "./welt-wirtschaft.js";
const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => (e.refus ? e.refus.text : [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n"));
/** Die Welt mit einer anderen Quelle. */
const mit = (name, wert) => { const w = welt(), alt = w.fragen; return { ...w, fragen: new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === name ? { wert, stand: "2026-12-16T09:59:50Z" } : alt[k]) }) }; };

describe("S1-FRAGEN · Wirtschaft", () => {
  it("wi-f1: Marge einer Baustelle, einer A-Nummer, der ganzen Firma", () => {
    const e = frag("Wie ist die Marge von Gleis Beispiel?"); expect(e.antwort.kopf).toBe("Gleis Beispiel macht 1.000,00 € Minus, -12,5 % vom Erlös."); expect(text(e)).toContain("Kosten: 9.000,00 €");
    expect(text(frag("Wie ist die Marge von A-9001?"))).toContain("Bahnhof Muster macht 4.000,00 € Plus, 40 % vom Erlös.");
    expect(frag("Wie ist die Marge eines Auftrags?").antwort.kopf).toBe("1 Baustelle macht Minus: Gleis Beispiel mit 1.000,00 €. Bei 2 von 3 ist die Marge bekannt.");
  });
  it("wi-f1: ohne hinterlegte Summe der Arbeit keine Marge, und das wird gesagt", () => {
    const J = jahre(); J[0].zeilen[1].arbeitFehlt = true;
    const b = wirtschaftBild({ projekte: [], jahre: J, forderungen: [], registerGelesen: true, heute: "2026-12-16", weeks: [], nachtraege: [], entscheidungen: [], kataloge: {} });
    const e = frag("Wie ist die Marge von Gleis Beispiel?", mit("wirtschaftBild", { baustellen: b.baustellen, jahre: b.jahre, wochenFehlen: 0, quellen: b.quellen }));
    expect(e.antwort.kopf).toBe("Gleis Beispiel: Die Marge lässt sich noch nicht sagen, es fehlen Angaben."); expect(e.antwort.grenze).toContain("Arbeitskosten 2026 nicht hinterlegt"); expect(text(e)).not.toMatch(/Minus|Plus/);
  });
  it("wi-f1: ein Profil ohne Beträge bekommt keine", () => {
    const e = frag("Wie ist die Marge von Gleis Beispiel?", mit("wirtschaftBild", { verborgen: true, hinweis: "" })); expect(e.refus.code).toBe("kein_recht"); expect(e.refus.nur).toEqual(["master", "statistiker", "qm"]); expect(text(e)).not.toContain("€");
  });
  it("wi-f2: woher das Minus kommt ; Arbeit nur in der Summe ; verglichen mit demselben Kunden, wie der Schirm", () => {
    const e = frag("Warum verdienen wir auf Gleis Beispiel so wenig?"); expect(e.antwort.kopf).toContain("Am meisten zieht Kraftstoff nach unten: 2.000,00 €"); expect(text(e)).not.toMatch(/Lohn:/); expect(e.antwort.grenze).toContain("nur in der Summe");
    expect(frag("Warum ist die Marge von A-9001 so schlecht?").antwort.rueckfrage).toBe(true);
  });
  it("wi-f3: zwei genannte Monate, sonst dieser gegen den letzten", () => {
    const e = frag("Vergleiche November mit Oktober beim Kraftstoff."); expect(e.antwort.kopf).toBe("November 2026 kostet 500,00 € mehr als Oktober 2026: 900,00 € gegen 400,00 €."); expect(e.antwort.zeilen.length).toBe(1);
    expect(frag("Vergleiche die Kosten von November mit Oktober.").antwort.kopf).toBe("November 2026 kostet 680,00 € mehr als Oktober 2026: 1.200,00 € gegen 520,00 €.");
    expect(frag("Vergleiche zwei Monate bei einer Kostenart.").antwort.grenze).toContain("Dezember 2026 ist noch nicht vorbei.");
  });
  it("wi-f4: was keiner Baustelle zugeordnet ist, auch im genannten Monat", () => {
    expect(text(frag("Welche Kosten sind keiner Baustelle zugeordnet?"))).toContain("Muster-Kabel, 300,00 €, 12.11.2026, Material");
    expect(frag("Welche Kosten sind im Oktober nicht zugeordnet?").antwort.kopf).toBe("Oktober 2026: Alle Kosten sind zugeordnet.");
  });
  it("wi-f5: auffällig gegen die sechs Monate, zu wenig Monate wird gesagt", () => {
    expect(text(frag("Welche Kosten sind auffällig?"))).toContain("900,00 €, üblich sind 402,50 €"); expect(frag("Welche Kosten sind im Oktober auffällig?").antwort.kopf).toContain("Keine Kostenart fällt auf");
    const w = mit("wirtschaftKosten", { positionen: [{ id: "a", kategorie: "material", betrag: 5, datum: "2026-11-02" }], zuordnungen: {}, einstellungen: null }); expect(frag("Welche Kosten sind auffällig?", w).antwort.leer).toBe(true); expect(frag("Welche Kosten sind auffällig?", w).antwort.kopf).toContain("lässt sich noch nicht sagen");
    expect(text(frag("Welche Kosten sind keiner Baustelle zugeordnet?"))).not.toMatch(/\[[a-z_]+\]/);
  });
  it("wi-f6: Stunden eines Kunden in Woche und Monat", () => {
    expect(frag("Stunden für Muster AG in KW 50").antwort.kopf).toContain("bisher 37,5 h bekommen"); expect(frag("Wie viele Stunden haben wir für die Muster AG geleistet?").antwort.kopf).toContain("bisher 82,5 h bekommen. Geplant sind noch 45 h.");
  });
  it("wi-f7: was verschwunden ist, nie ein geschützter Fall ; kein Recht ist keine Null", () => {
    const e = frag("Was hat Wily letzte Woche verhindert?"); expect(e.antwort.kopf).toContain("KW 50"); expect(text(e)).toContain("TÜV Muster-Fahrzeug fällig"); expect(text(e)).toContain("nicht gemessen"); expect(JSON.stringify(e)).not.toContain("GEHEIM");
    // WILY-1224 : der Name allein ist keine Person, die « nicht gefunden » wird
    for (const n of ["Wily", "Willy", "Josan"]) expect(frag(`Was hat ${n} verhindert?`).antwort.kopf, n).not.toContain("finde ich nicht");
    expect(frag("Was hat Wily in dieser Woche verhindert?", mit("wirtschaftBilanz", { keinRecht: true, wer: ["master", "chefin", "teamleiter", "qm"] })).antwort).toMatchObject({ gemessen: false, recht: true, kopf: "Die Bilanz von Wily ist für dein Profil nicht freigegeben.", grenze: "Sehen können es: Teamleiter oder Qualitätsmanagement." });
  });
});
