// ============================================================
//  04.11.2026 · LN-ABGLEICH — DER AZK-AUFBAU ÜBERSTEIGT NIE DIE BEZAHLTEN STUNDEN.
//
//  Befund der Koordination (prod, Oktober 2026, Vorher/Nachher-Tafel) : eine Person mit 151 h AZK-Aufbau bei
//  136 h gearbeitet, eine andere mit 35,25 h Aufbau bei 24,5 h — und der Einbehalt fraß das Brutto.
//  Nach den Lohnnachweisen : Aufbau = max(0, Ist − Soll), Ist = Arbeit + Abwesenheiten, Soll fest je Vertrag
//  (Vollzeit 168, Minijob 40/36) ; bewertet zum GRUNDLOHN allein ; Einbehalt gedeckelt am Brutto.
//
//  URSACHE : die Tafel (lnAbgleichVergleich, scripts/ln-abgleich-vergleich.mjs) läuft ohne die
//  Bestätigungs-Tür der App (setBestaetigungsTor). Der Lohn prüft « nur bestätigt » selbst (statusMap) ;
//  das AZK las die ROHEN Einsätze : jede geplante, UNBESTÄTIGTE Schicht zählte ins Ist und ihr « Aufbau »
//  wurde vom Lohn der bestätigten Stunden einbehalten. Jetzt sieht das AZK dieselben Schichten wie der Lohn.
//  Dazu : ohne bekanntes Soll (0 / negativ / keine Zahl) gibt es keinen Aufbau mehr (vorher : Aufbau = Ist).
//
//  MONDE INVENTÉ : « P-Vera » (Vollzeit 168, 16,50 €), « P-Nino » (Minijob 40, 16,50 €), « P-Tom » (Vollzeit,
//  Schicht-Satz 21 € auf « 100 SI », Grundlohn 16,50 €, eine Sonntagsnacht).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { normSd, statusWirkung, netMinutes, geldLinie } from "../../../lib/lohn.js";
import { namensSchluessel } from "../../../lib/format.js";
import { lnAbgleichVergleich } from "../lnAbgleichVergleich.js";
import { nachweisMonat } from "../nachweis.js";
import { azkEinbehaltGedeckelt } from "../azkFolgemonat.js";

const VERA = { id: "p-vera", name: "P-Vera", vertrag: "vollzeit_168" };
const NINO = { id: "p-nino", name: "P-Nino", vertrag: "geringfuegig_40" };
const TOM = { id: "p-tom", name: "P-Tom", vertrag: "vollzeit_168" };
const ALLE = [VERA, NINO, TOM];
const LOEHNE = { [VERA.id]: { std: 16.5 }, [NINO.id]: { std: 16.5 }, [TOM.id]: { std: 16.5, "100 SI": 21 } };

// Schichten : [ma, iso, uhrzeit, bestätigt]
const S = [];
const tage = (ma, isos, u, best) => { for (const iso of isos) S.push([ma, iso, u, best]); };
const okt = (...d) => d.map((x) => `2026-10-${String(x).padStart(2, "0")}`);
// P-Vera : 17 bestätigte Tage × 8 h = 136 h ; 183 h geplant, NICHT bestätigt (14 × 11 h + 10,5 + 10 + 8,5)
tage(VERA, okt(1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23), "07:00-15:30", true);
tage(VERA, okt(26, 27, 28, 29, 30, 3, 4, 10, 11, 17, 18, 24, 25, 31), "06:00-18:00", false);
tage(VERA, okt(1), "06:00-17:30", false); tage(VERA, okt(2), "06:00-17:00", false); tage(VERA, okt(5), "07:00-16:00", false);
// P-Nino : 8 + 8 + 8,5 = 24,5 h bestätigt ; 5 × 8,5 + 8,25 = 50,75 h NICHT bestätigt
tage(NINO, okt(5, 6), "07:00-15:30", true); tage(NINO, okt(7), "07:00-16:00", true);
tage(NINO, okt(12, 13, 14, 15, 16), "07:00-16:00", false); tage(NINO, okt(17), "07:00-15:45", false);
// P-Tom : 21 Werktage × 8,5 h + Sonntagsnacht 20:00–06:00 (9 h), alles bestätigt
tage(TOM, okt(1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23, 26, 27, 28, 29), "07:00-16:00", true);
tage(TOM, okt(11), "20:00-06:00", true);

const montagVon = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function backup() {
  const keys = { "plan:index": [] }; const conf2 = {}; const wochen = new Map();
  for (const [ma, iso, u, best] of S) {
    const mo = montagVon(iso); const tag = "P-" + mo;
    if (!wochen.has(tag)) { wochen.set(tag, { tag, monday: mo + "T00:00:00.000Z", blocks: [] }); keys["plan:index"].push(tag); }
    const w = wochen.get(tag); const t = (new Date(iso + "T00:00:00.000Z").getUTCDay() + 6) % 7;
    // ein Block je Schicht (die Uhrzeit gehört dem Block-Tag)
    const b = { ...emptyBlock(), titles: Array(7).fill("P Bahnhof") };
    b.days[t].uhrzeit = u; b.days[t].status = "Erfolgreich";
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === t ? { funktion: "100 SI", gemeldet: ma.name, abgerechnet: "", auto: "", maId: ma.id } : leer())) }];
    const bi = w.blocks.length; w.blocks.push(b);
    if (best) { const k = `${tag}_${namensSchluessel(ma.name)}`; (conf2[k] = conf2[k] || { schichten: {} }).schichten[`b${bi}:t${t}:p0`] = { st: "bestaetigt", ts: "2026-11-01T10:00:00Z" }; }
  }
  for (const [tag, w] of wochen) keys["plan:week:" + tag] = w;
  keys["app:stammdaten"] = { mitarbeiter: ALLE };
  keys["state:lohnsaetze"] = { loehne: LOEHNE };
  keys["state:conf2"] = conf2;   // « nur bestätigt » : der Standard der Konditionen (state:lohnkonfig leer)
  return keys;
}
const ERG = lnAbgleichVergleich({ keys: backup(), monate: ["2026-10"], bezahltAlt: [] });
const zeile = (ma) => ERG.zeilen.find((z) => z.monat === "2026-10" && z.name === ma.name);

// Die Einsätze in der Form der Paie (für den direkten Blick ins Nachweis-AZK)
const SD = normSd({ mitarbeiter: ALLE, loehne: LOEHNE });
const einsatz = ([ma, iso, u, best], i) => {
  const d = new Date(iso + "T00:00:00.000Z"); const tag = (d.getUTCDay() + 6) % 7; const [von, bis] = u.split("-");
  return { id: `e${i}`, name: ma.name, maId: ma.id, monday: montagVon(iso) + "T00:00:00.000Z", tag, date: d, funktion: "100 SI", von, bis, uhrzeit: u,
    net: netMinutes(von, bis, d), baustelle: "P Bahnhof", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), best };
};
const ROH = S.map(einsatz);
const BESTAETIGT = ROH.filter((e) => e.best);
const azkVon = (ma, einsaetze) => nachweisMonat({ monat: "2026-10", name: ma.name, sd: SD, einsaetze }).azk;

describe("AZK-Aufbau > gearbeitet — die Form des Befunds (Daten erfunden)", () => {
  it("VORHER : mit den rohen (auch unbestätigten) Schichten — 151 h Aufbau bei 136 h, 35,25 h bei 24,5 h", () => {
    const v = azkVon(VERA, ROH), n = azkVon(NINO, ROH);
    expect(v.soll).toBe(168); expect(v.ist).toBe(319); expect(v.aufbau).toBe(151);
    expect(n.soll).toBe(40); expect(n.ist).toBe(75.25); expect(n.aufbau).toBe(35.25);
  });
  it("NACHHER : dieselben Schichten wie der Lohn — Aufbau = max(0, Ist − Soll) = 0", () => {
    const v = azkVon(VERA, BESTAETIGT), n = azkVon(NINO, BESTAETIGT);
    expect(v.ist).toBe(136); expect(v.aufbau).toBe(0);
    expect(n.ist).toBe(24.5); expect(n.aufbau).toBe(0);
  });
  it("die Tafel : Stunden = bestätigt, kein Einbehalt, Brutto = Grundlohn + Zuschläge (vorher : Brutto 0)", () => {
    const v = zeile(VERA), n = zeile(NINO);
    expect(v.stundenNeu).toBe(136); expect(v.azkNeu).toBe(0); expect(v.bruttoNeu).toBe(geldLinie(136 * 16.5));
    expect(n.stundenNeu).toBe(24.5); expect(n.azkNeu).toBe(0); expect(n.bruttoNeu).toBe(geldLinie(n.grundlohnNeu + n.zuschlaegeNeu));
    expect(n.bruttoNeu).toBeGreaterThan(400);
  });
});

describe("AZK-Aufbau — Bewertung zum Grundlohn allein, nie zum Satz der Schicht", () => {
  it("P-Tom : 187,5 h gegen 168 h → 19,5 h × 16,50 € = 321,75 € einbehalten (nicht 21 € + Zuschläge)", () => {
    const a = azkVon(TOM, BESTAETIGT);
    expect(a.ist).toBe(187.5); expect(a.aufbau).toBe(19.5);
    expect(a.auszahlung.grundlohn).toBe(16.5);
    expect(a.auszahlung.aufbauStunden).toBe(19.5);
    expect(a.auszahlung.aufbauEuro).toBe(321.75);   // zum Schicht-Satz wären es 409,50 € (19,5 × 21) zzgl. Zuschläge
    expect(zeile(TOM).azkNeu).toBe(-321.75);
  });
  it("jede Zeile der Tafel : Einbehalt ≤ Aufbau-Stunden × Grundlohn, und Aufbau ≤ max(0, bestätigtes Ist − Soll)", () => {
    for (const ma of ALLE) {
      const a = azkVon(ma, BESTAETIGT);
      expect(a.aufbau).toBe(Math.max(0, Math.round((a.ist - a.soll) * 100) / 100));
      expect(-zeile(ma).azkNeu).toBeLessThanOrEqual(geldLinie(a.aufbau * 16.5));
    }
  });
  it("der Deckel bleibt : nie mehr Einbehalt als das Brutto des Monats", () => {
    expect(azkEinbehaltGedeckelt(35.25, 16.5, 100)).toBe(6.06);
    expect(geldLinie(6.06 * 16.5)).toBeLessThanOrEqual(100);
  });
});

describe("Ohne bekanntes Soll : kein Aufbau (sicherer Standard)", () => {
  it("eine AZK-Einstellung, die ein Soll ≤ 0 ergibt (Arbeitstage −2, unvalidiert gespeichert) : kein Aufbau, `ohneSoll`", () => {
    const ein = [{ id: "x", ziel: VERA.id, ab: "2026-10", werte: { arbeitstage: -2 }, ts: "2026-10-01T00:00:00Z" }];
    const a = nachweisMonat({ monat: "2026-10", name: VERA.name, sd: SD, einsaetze: BESTAETIGT, azkEinstellungen: ein }).azk;
    expect(a.soll).toBeLessThan(0);
    expect(a.aufbau).toBe(0); expect(a.abbau).toBe(0); expect(a.ohneSoll).toBe(true);
    expect(a.auszahlung ? a.auszahlung.aufbauEuro : 0).toBe(0);
  });
  it("ohne Vertragsart (Feld `vertrag` fehlt) : Standard-Referenz 8 h × 5 × 52 ÷ 12 = 173,33 h — 24,5 h ergeben keinen Aufbau", () => {
    const sd = normSd({ mitarbeiter: [{ id: NINO.id, name: NINO.name }], loehne: LOEHNE });
    const a = nachweisMonat({ monat: "2026-10", name: NINO.name, sd, einsaetze: BESTAETIGT }).azk;
    expect(a.sollQuelle).toBe("standard-referenz"); expect(a.soll).toBe(173.33);
    expect(a.aufbau).toBe(0);
  });
});
