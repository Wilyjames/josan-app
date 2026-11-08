// 06.11.2026 · lot lohn-buero (L-M17, réserve C.aud-lohn) — à la sortie, le solde AZK BEZAHLBAR se paie avec
// le dernier salaire (Schlussauszahlung). Wortlaut muet ; décision de l'auditeur par l'esprit : une heure
// travaillée se paie. Les heures déjà payées (avant le Stichtag) ne se paient pas deux fois. Données inventées.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../../lib/stammdaten.js";
import { nachweisMonat } from "../../nachweis.js";
import { azkAuszahlungJeMa } from "../../azkAuszahlungMonat.js";

const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (name, iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "q" + i, name, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const werktage = (j, m) => { const out = []; const n = new Date(Date.UTC(j, m, 0)).getUTCDate(); for (let t = 1; t <= n; t++) { const d = new Date(Date.UTC(j, m - 1, t)); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); } return out; };
const NAME = "P-Schluss";
const SD = normSd({ mitarbeiter: [{ id: "p-sch", name: NAME, vertrag: "werkstudent_80" }], loehne: { "p-sch": { std: 15 } } });
const OKT = werktage(2026, 10).slice(0, 10).map((d, i) => ein(NAME, d, "o" + i));   // 80 h = Soll
const VMA = 10 * 8;   // 10 jours × 8 € (le même dans les deux calculs)
const okt = (sd, extra) => nachweisMonat({ monat: "2026-10", name: NAME, sd, einsaetze: OKT, azkVormonat: 30, ...extra });

describe("L-M17 : le solde AZK se paie le mois de la sortie", () => {
  const weg = mitarbeiterEntfernen(SD, 0, "2026-10-15");
  it("solde 30 h bezahlbar, sortie le 15.10 → +30 h × 15 € = 450 € avec le dernier salaire, compte à 0", () => {
    const n = okt(weg, { azkBezahlbar: 30 });
    expect(n.azk.schlussauszahlung && n.azk.schlussauszahlung.stunden).toBe(30);
    expect(n.azk.neu).toBe(0);
    expect(n.lohnkosten.gesamt).toBe(80 * 15 + 450 + VMA);
    expect(n.azk.abbauEuro, "la ligne AZK Ab imprimée dit les 450 €").toBe(450);
  });
  it("le solde venu d'avant le Stichtag (déjà payé) ne se paie pas une 2e fois", () => {
    const n = okt(weg, { azkBezahlbar: 0 });
    expect(n.azk.schlussauszahlung).toBeUndefined();
    expect(n.lohnkosten.gesamt).toBe(80 * 15 + VMA);
  });
  it("témoin : sans sortie, le même solde reste au compte", () => {
    const n = okt(SD, { azkBezahlbar: 30 });
    expect(n.azk.schlussauszahlung).toBeUndefined();
    expect(n.azk.neu).toBe(30);
    expect(n.lohnkosten.gesamt).toBe(80 * 15 + VMA);
  });
  it("Lohn-Monat / DATEV : la sortie sans mouvement du mois paie le solde (Startsaldo saisi)", () => {
    const sd = { ...weg, azkEinstellungen: undefined };
    const START = [{ id: "s1", ziel: "p-sch", ab: "2026-10", werte: { startSaldo: 30 }, akteur: "Lora Lohn", ts: "2026-10-02T00:00:00Z", zurueckgenommen: null }];   // forme de k1-azk-einstellungen ④
    const a = [...azkAuszahlungJeMa({ monat: "2026-10", sd, einsaetze: OKT, azkEinstellungen: START }).values()][0];
    expect(a && a.betrag, "Startsaldo 30 h × 15 €").toBe(450);
  });
});
