// ============================================================
//  13.11.2026 · M3.vitesse — W2 (src/lib/lohn.js:738, isoDay par minute) pour
//  M1.ba-17 (porteur). LES MONTANTS NE BOUGENT PAS : `zuschlaegeFuer` est jouée
//  sur une GRILLE (chaque jour du 25.12.2025 au 02.01.2027 : fériés, Silvester,
//  heure d'été et d'hiver, Stichtag LN du 01.09 ; 7 formes de Schicht dont nuit
//  à cheval et 24 h ; net plein et réduit ; jour vécu 0 et +1 ; deux réglages,
//  dont un férié maison). Le JSON complet (listes, heures, euros exacts) est
//  haché ; le sha256 est ÉPINGLÉ sur a/train36-1112 @ee18deeb2c SANS le patch.
//  Le même banc doit rester vert AVEC le patch. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { zuschlaegeFuer, normSd, ZUSCHLAG_DEF, netMinutes } from "../../lib/lohn.js";

const SD = [
  normSd({ mitarbeiter: [], loehne: {}, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF }, vertragStunden: {} }),
  normSd({ mitarbeiter: [], loehne: {}, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-10-15", "2026-12-24"] }, vertragStunden: {} }),
];
const FORMEN = [["07:00", "15:30"], ["22:00", "06:00"], ["20:00", "05:45"], ["00:00", "23:59"], ["18:00", "04:00"], ["06:00", "16:00"], ["13:00", "21:30"]];
const tage = () => { const out = []; for (let t = Date.UTC(2025, 11, 25); t <= Date.UTC(2027, 0, 2); t += 86400000) out.push(new Date(t).toISOString().slice(0, 10)); return out; };

describe("W2 · zuschlaegeFuer : mêmes montants sur toute la grille", () => {
  it("sha256 de la grille = celui du 36 sans patch", () => {
    const h = createHash("sha256"); let n = 0, mitFeiertag = 0;
    for (const [si, sd] of SD.entries()) for (const iso of tage()) for (const [von, bis] of FORMEN) {
      const voll = netMinutes(von, bis, iso);
      for (const net of [voll, Math.max(1, voll - 45)]) for (const versatz of [0, 1]) {
        const r = zuschlaegeFuer(sd, { von, bis, net, istTagVersatz: versatz || undefined }, iso, 14.5);
        if (r.list.some((x) => /Feiertag/i.test(JSON.stringify(x)))) mitFeiertag++;
        h.update(JSON.stringify([si, iso, von, bis, net, versatz, r])); n++;
      }
    }
    expect(n).toBe(2 * 374 * 7 * 2 * 2);
    expect(mitFeiertag, "la grille touche bien des fériés").toBeGreaterThan(100);
    expect(h.digest("hex")).toBe(GOLDEN);
  }, 120000);
});
const GOLDEN = "24ae64e7abd67175f9e8cb0660524483386648b6c298f2096adc8d6b96dfa4ba";
