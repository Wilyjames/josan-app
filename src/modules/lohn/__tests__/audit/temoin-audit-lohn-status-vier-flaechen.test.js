// AUDIT (adverse, 06.11.2026) — volet azk-statuts. TÉMOIN (vert attendu) : la même Schicht,
// selon son statut, dit la même chose à la paie (berechneLohnMonat), au Nachweis (nachweisMonat),
// au DATEV du module (datevZeilen). Lohn-Monat (App.jsx LohnMonatView) appelle berechneLohnMonat
// avec la statusMap du module depuis AUD-D16-G5-012 : même chiffre que la paie.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";
import { berechneLohnMonat, datevZeilen } from "../../logic.js";

const NAME = "P-Sta";
const SD = normSd({ mitarbeiter: [{ id: "p-sta", name: NAME, vertrag: "vollzeit_168", personalnr: "77" }], loehne: { "p-sta": { std: 20 } } });
const montag = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const schicht = (status, wirk) => { const d = new Date(2026, 9, 6); return { id: "s-" + status, name: NAME, monday: montag(d), tag: (d.getDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status, wirk: wirk || statusWirkung(status) }; };
const NB = { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false, label: "Nicht bestätigt" };   // = woche.js:112
const FAELLE = [["", 160], ["Storniert", 0], ["Ausfallschicht nicht bezahlt", 0], ["Ausfallschicht", 0], ["Ausfallschicht bezahlt", 160], ["nicht bestätigt", 0]];

describe("statuts de Schicht : paie = Nachweis = DATEV", () => {
  for (const [st, soll] of FAELLE) {
    it(`« ${st || "normal"} » → ${soll} €`, () => {
      const e = st === "nicht bestätigt" ? schicht("", NB) : schicht(st);
      const lm = berechneLohnMonat({ einsaetze: [e], sd: SD, konfig: {}, monat: "2026-10" });
      const grundPaie = lm.rows.reduce((s, r) => s + r.grund, 0);
      const nw = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: [e] });
      const dv = datevZeilen(lm, SD).filter((z) => String(z.lohnart) === "1000" || String(z.lohnart) === "1001").reduce((s, z) => s + (+z.betrag || 0), 0);
      expect(grundPaie).toBe(soll);
      expect(nw.lohnkosten.grundlohn.summe).toBe(soll);
      expect(dv).toBe(soll);
    });
  }
});
