import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  30.10.2026 · K1-LOHN-AZK-CSS — INHABER-AUFTRAG 21:30 Paris (Foto 2), wörtlich :
//  « le azk aufbau ou abbau doit prendre en compte le grundlohn du mitarbeiter ».
//   ① AZK Aufbau (−) trägt neben den Stunden den Betrag : Stunden × Grundlohn
//     (grundlohnAm, dieselbe Funktion wie die Lohnzeile « Grundlohn »), ohne
//     Zuschläge — 5 h × 15,20 € = 76,00 € ;
//   ② AZK Abbau (+) ebenso ; der Betrag ist eine BEWERTUNG und geht NICHT in
//     Lohnkosten-Gesamt (n°282 : AZK Auf/Ab sind Bewegungen des Kontos) ;
//   ③ « Kein Vertrag hinterlegt » : mit Grundlohn, ohne Vertragsart rechnet das
//     AZK mit der Standard-Referenz (8 h × 5 Tage, Monat = Woche × 52 ÷ 12) ;
//     ohne Grundlohn bleibt es beim heutigen Schweigen ;
//   ④ Einzel-PDF (nachweisVorlageDaten) und Sammel-PDF (nachweisBaustelleFuer)
//     tragen denselben Betrag wie die Karte ;
//   ⑤ die Karte (NachweisTab) zeigt den Betrag und den neuen Hinweis.
//  Auf b697875a9 rot (kein Betrag, kein Soll ohne Vertrag), hier grün.
//  DATEN ERFUNDEN : « P-K1-GRUNDLOHN ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { nachweisBaustelleFuer } from "../monatsende.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const NAME = "P-K1-GRUNDLOHN", MA_ID = "m-k1-grundlohn";
const sdMit = (vertrag, std = 15.2) => normSd({ mitarbeiter: [{ id: MA_ID, name: NAME, ...(vertrag ? { vertrag } : {}) }],
  loehne: std ? { [MA_ID]: { std } } : {}, zuschlaege: { regeln: [], feiertage: [] } });
const tag = (id, mondayIso, t, von = "06:00", bis = "14:30", net = 480) => {
  const d = new Date(mondayIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + t);
  return { id, name: NAME, monday: new Date(mondayIso + "T00:00:00.000Z").toISOString(), tag: t, funktion: "225 ARB W",
    von, bis, net, baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`, date: d };
};
// 5 × 8 h + 1 × 5 h = 45 h gegen « Geringfügig 40 h » : Aufbau 5 h
const AUF = [0, 1, 2, 3, 4].map((t) => tag("g-" + t, "2026-10-05", t)).concat([tag("g-5", "2026-10-12", 0, "06:00", "11:00", 300)]);
// 1 × 8 h gegen « Vollzeit 168 h » : Abbau 160 h
const AB = [tag("v-0", "2026-10-05", 0)];
const nw = (sd, einsaetze) => nachweisMonat({ monat: "2026-10", name: NAME, sd, einsaetze });

describe("K1-LOHN-AZK-CSS · AZK Aufbau/Abbau mit dem Grundlohn", () => {
  it("① Aufbau 5 h × 15,20 € = 76,00 € (Grundlohn ohne Zuschläge)", () => {
    const n = nw(sdMit("geringfuegig_40"), AUF);
    expect(n.azk).toMatchObject({ soll: 40, aufbau: 5, abbau: 0 });
    expect(n.azk.grundlohn, "der Satz der Lohnzeile Grundlohn").toBe(n.lohnkosten.grundlohn.satz);
    expect(n.azk.grundlohn).toBe(15.2);
    expect(n.azk.aufbauEuro).toBe(76);
    expect(n.azk.abbauEuro).toBe(0);
  });

  it("② Abbau 160 h × 15,20 € = 2.432,00 € — eine Bewertung, nicht in Lohnkosten-Gesamt", () => {
    const n = nw(sdMit("vollzeit_168"), AB);
    expect(n.azk).toMatchObject({ soll: 168, abbau: 160, abbauEuro: 2432, aufbauEuro: 0 });
    expect(n.lohnkosten.gesamt, "Lohnkosten-Gesamt bleibt Std.+Zulagen + Mindest + VMA")
      .toBe(Math.round((n.lohnkosten.stdUndZulagen + (n.lohnkosten.mindest || 0) + n.lohnkosten.vmaAusgezahlt) * 100) / 100);
    expect(n.lohnkosten.gesamt).toBeLessThan(2432);
    expect(n.kontrollen.azkKette).toBe(true);
  });

  it("③ ohne Vertragsart, mit Grundlohn : Standard-Referenz 8 h × 5 Tage = 173,33 h ; ohne Grundlohn wie heute", () => {
    const n = nw(sdMit(null), AB);
    expect(n.azk.ohneVertrag, "es rechnet — kein Schweigen mehr").toBeFalsy();
    expect(n.azk).toMatchObject({ soll: 173.33, ist: 8, abbau: 165.33, neu: -165.33, sollQuelle: "standard-referenz" });
    expect(n.azk.standardReferenz).toMatchObject({ tagesreferenz: 8, arbeitstage: 5, wochenstunden: 40, sollMonat: 173.33 });
    expect(n.azk.abbauEuro).toBe(2513.02);   // 165,33 × 15,20
    expect(n.kopf.standArbeitsvertrag).toBe("Vertragsart fehlt · Standard-Referenz 173,33 h");
    expect(n.kontrollen.azkKette).toBe(true);
    const leer = nw(sdMit(null, 0), AB);
    expect(leer.azk).toMatchObject({ soll: 0, aufbau: 0, abbau: 0, neu: 0, ohneVertrag: true });
    expect(leer.azk.aufbauEuro).toBeUndefined();
    expect(leer.kopf.standArbeitsvertrag).toBe("—");
  });

  it("④ Einzel- und Sammel-PDF : derselbe Betrag wie die Karte, Summe bleibt leer", () => {
    const sd = sdMit("geringfuegig_40");
    const n = nw(sd, AUF);
    const d = nachweisVorlageDaten(n);
    const auf = d.lohnkosten.zeilen.find((z) => z.label === "AZK Auf");
    const ab = d.lohnkosten.zeilen.find((z) => z.label === "AZK Ab");
    expect(auf).toMatchObject({ total: 5, menge: 15.2, bewertung: 76, summe: null });
    expect(ab).toMatchObject({ total: 0, menge: 15.2, bewertung: 0, summe: null });
    const sammel = nachweisBaustelleFuer({ ma: sd.mitarbeiter[0], monat: "2026-10", sd, einsaetze: AUF, quellen: {} });
    expect(sammel.azk).toMatchObject({ aufbau: 5, aufbauEuro: 76, grundlohn: 15.2 });
    expect(lies("../nachweisPdf.js"), "das PDF druckt die Bewertung in Klammern").toMatch(/z\.bewertung \? `\(\$\{eu\(z\.bewertung\)\}\)`/);
  });

  it("⑤ die Karte : Betrag neben den Stunden, Hinweis « Vertragsart fehlt » mit der Referenz", () => {
    const src = lies("../components/NachweisTab.jsx");
    expect(src).toContain("n.azk.aufbauEuro");
    expect(src).toContain("n.azk.abbauEuro");
    expect(src).toContain("Vertragsart fehlt — gerechnet mit der Standard-Referenz");
    expect(src).toContain("bitte Vertrag setzen");
    expect(src).toContain("Kein Vertrag hinterlegt — das AZK rechnet erst, wenn die Vertragsart (Konditionen/Stundenlöhne) gesetzt ist.");
  });
});
