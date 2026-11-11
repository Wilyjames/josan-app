// AUDIT-1111 Lohn · L16 (MAJEURE) — src/modules/lohn/nachweisVorlage.js:188-189 et nachweisPdf.js:302-316 : le PDF
// signé n'a aucune ligne pour l'AZK-Geld « Folgemonat » (Vormonat ausgezahlt / Aufbau einbehalten). Gesamt 1 240 €,
// lignes 640 €. L'écran (NachweisTab.jsx:448) a ces lignes. ATTENDU : les lignes refont le Gesamt. DONNÉES INVENTÉES.
import "../../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import process from "node:process";
import { normSd, statusWirkung } from "../../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L16 .rouge · lignes du PDF = Gesamt", () => {
  it("Minijob, Aufbau sept. payé en oct. : les lignes expliquent le Gesamt", () => {
    const MA = { id: "x-1", name: "Ma Test", vertrag: "geringfuegig_36" };
    const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
    const tage = (mo) => Array.from({ length: 5 }, (_, tag) => { const d = new Date(mo + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
      return { id: mo + tag, name: MA.name, monday: new Date(mo + "T00:00:00.000Z").toISOString(), tag, date: d, funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, baustelle: "B", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; });
    const E = [...tage("2026-09-07"), ...tage("2026-09-14"), ...tage("2026-10-05")];
    const k = azkVormonatAuto({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E, maId: MA.id, mitAufbau: true });
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E, kategorien: [], azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar });
    const d = nachweisVorlageDaten(n);
    const azk = d.lohnkosten.zeilen.filter((z) => /^AZK/.test(z.label)).reduce((s, z) => s + (+z.summe || 0), 0);
    expect(d.lohnkosten.stdUndZulagen + (d.lohnkosten.mindest || 0) + d.lohnkosten.vma + azk).toBe(d.lohnkosten.gesamt);   // prod : 640 ≠ 1240
  });
});
