// AUDIT (adverse, 06.11.2026) — volet azk-statuts. Données inventées (« P-Ost »).
// Austritt au chantier = `mitarbeiterEntfernen` (lib/stammdaten.js:225) : la fiche quitte
// sd.mitarbeiter, le registre `sd.austritte` garde contrat et taux « pour payer une dernière fois ».
// Or l'argent AZK du Lohn-Monat / DATEV (azkAuszahlungMonat.js:113, boucle sur sd.mitarbeiter) et
// le Nachweis (nachweis.js:255, maByName → { name } sans contrat ni taux) ne lisent PAS le registre :
// les 40 h de septembre RETENUES (− 600 €, « payées le mois suivant ») ne sont jamais versées
// en octobre, mois de la sortie. Aucune Schlussauszahlung du solde AZK n'existe.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../../lib/stammdaten.js";
import { nachweisMonat } from "../../nachweis.js";
import { azkAuszahlungJeMa } from "../../azkAuszahlungMonat.js";
import { berechneLohnMonat } from "../../logic.js";

const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (name, iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "a" + i, name, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const werktage = (j, m) => { const out = []; const n = new Date(Date.UTC(j, m, 0)).getUTCDate(); for (let t = 1; t <= n; t++) { const d = new Date(Date.UTC(j, m - 1, t)); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); } return out; };
const NAME = "P-Ost";
const SEP = werktage(2026, 9).slice(0, 15).map((d, i) => ein(NAME, d, "s" + i));   // 120 h > Soll 80
const OKT = werktage(2026, 10).slice(0, 10).map((d, i) => ein(NAME, d, "o" + i));   // 80 h = Soll, sortie le 14.10
const ALLE = [...SEP, ...OKT];
const SD = normSd({ mitarbeiter: [{ id: "p-ost", name: NAME, vertrag: "werkstudent_80" }], loehne: { "p-ost": { std: 15 } } });
const azkOkt = (sd) => { const m = azkAuszahlungJeMa({ monat: "2026-10", sd, einsaetze: ALLE }); const a = [...m.values()][0]; return a ? a.betrag : 0; };

describe("AZK : la sortie ne fait pas disparaître le Grundlohn retenu le mois d'avant", () => {
  it("témoin : septembre retient 40 h × 15 € = 600 €", () => {
    expect(nachweisMonat({ monat: "2026-09", name: NAME, sd: SD, einsaetze: ALLE }).azk.einbehalten).toBe(40);
  });
  it("témoin : fiche encore là, octobre verse les 600 € (Lohn-Monat / DATEV)", () => {
    expect(azkOkt(SD)).toBe(600);
  });
  it("fiche retirée (Austritt 14.10) : le Lohn-Monat d'octobre verse quand même les 600 € retenus", () => {
    const weg = mitarbeiterEntfernen(SD, 0, "2026-10-14");
    expect(weg.austritte["p-ost"].satz).toEqual({ std: 15 });   // le registre garde le taux…
    const m = azkAuszahlungJeMa({ monat: "2026-10", sd: weg, einsaetze: ALLE });
    const lm = berechneLohnMonat({ einsaetze: OKT, sd: weg, konfig: {}, monat: "2026-10", azkAuszahlungJeMa: m });
    const zeile = Object.values(lm.rows || lm.zeilen || lm).find((r) => r && r.name === NAME) || {};
    // mesuré : aucune ligne AZK (Map vide) — brutto 1200 € + VMA au lieu de 1800 € + VMA
    expect(azkOkt(weg)).toBe(600);
    expect(zeile.azkAuszahlung || 0).toBe(600);
  });
});
