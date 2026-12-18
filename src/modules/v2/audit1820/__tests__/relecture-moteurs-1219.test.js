// V2 · AUDIT 18-20 — C2-RELECTURE-C2-MOTEURS (lot interne I25, 19.12.2026) : relecture indépendante des moteurs c2.
// Deux bugs d'arrondi CONFIRMÉS, prouvés ici par tirages à graine fixe (cas limites : centimes, 0, demi-unités, baisse
// et hausse de même taille). Clé concept:v2_audit_18_20_1219 inchangée (AUS : personne n'importe audit1820/).
// À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { naechteKosten } from "../naechtePreis.js";
import { bilanzKontext } from "../bilanzKontext.js";

// Tirage déterministe (mulberry32), graine fixe : aucune horloge, aucun Math.random.
function zufall(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const tag = (basis, n) => { const d = new Date(`${basis}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** « 1.234,56 € » ou « 1.234 € » → centimes ; null si le texte n'est pas un montant en euros. */
const cent = (s) => { const m = /^(\d{1,3}(?:\.\d{3})*)(?:,(\d{2}))? €$/.exec(s); return m ? Number(m[1].replace(/\./g, "")) * 100 + (m[2] ? Number(m[2]) : 0) : null; };

describe("concept 18.1 · R07 — naechtePreis : le total se compte en centimes et le texte ne ment pas", () => {
  it.fails("cas du rapport : 3 nuits à 12,34 € → « 3 Nächte × 12,34 € = 37,02 € », summe exacte au centime", () => {
    const r = naechteKosten({ anreise: "2027-01-04", abreise: "2027-01-07", preisJeNacht: 12.34 });
    expect(r.text).toBe("3 Nächte × 12,34 € = 37,02 € (simuliert, ganzer Zeitraum berechnet)");   // avant : « 3 Nächte × 12 € = 37 € »
    expect(r.summe).toBe(37.02);                                                                      // avant : 37.019999999999996
    const t = naechteKosten({ anreise: "2027-01-04", abreise: "2027-01-07", preisJeNacht: 0.1, berechnet: 1 });
    expect(t.teilsumme).toBe(0.1);
    expect(t.text).toBe("1 von 3 Nächten berechnet · Teilsumme 0,10 € · Summe unvollständig, kein Gesamtpreis");   // avant : « Teilsumme 0 € »
  });
  it.fails("propriété (graine 1219, 600 tirages, prix au centime, heure d'été comprise) : texte = prix × nuits, au centime", () => {
    const z = zufall(1219);
    for (let i = 0; i < 600; i += 1) {
      const naechte = 1 + Math.floor(z() * 120);
      const personen = 1 + Math.floor(z() * 4);
      const preisCent = i % 7 === 0 ? Math.floor(z() * 100) : Math.floor(z() * 50000);   // un tirage sur sept sous 1 €
      const preis = preisCent / 100;
      const anreise = tag("2027-03-01", Math.floor(z() * 300));
      const r = naechteKosten({ anreise, abreise: tag(anreise, naechte), personen, preisJeNacht: preis });
      const m = /^(\d+) Nächte × (.+) = (.+) \(simuliert/.exec(r.text);
      expect(m, r.text).not.toBeNull();
      expect(Number(m[1])).toBe(naechte * personen);
      expect(cent(m[2]), r.text).toBe(preisCent);
      expect(cent(m[3]), r.text).toBe(preisCent * naechte * personen);
      expect(Math.round(r.summe * 100)).toBe(preisCent * naechte * personen);
      expect(r.summe * 100, `summe ${r.summe} hors du centime`).toBe(Math.round(r.summe * 100));
    }
  });
  it("même sortie qu'avant pour les prix en euros entiers (cas du concept 90 × 50 € = 4.500 €)", () => {
    expect(naechteKosten({ anreise: "2027-01-04", abreise: "2027-04-04", preisJeNacht: 50 }).text).toBe("90 Nächte × 50 € = 4.500 € (simuliert, ganzer Zeitraum berechnet)");
    expect(naechteKosten({ anreise: "2027-01-04", abreise: "2027-04-04", preisJeNacht: 50, berechnet: 62 }).text).toBe("62 von 90 Nächten berechnet · Teilsumme 3.100 € · Summe unvollständig, kein Gesamtpreis");
    expect(naechteKosten({ anreise: "2027-01-04", abreise: "2027-01-04", preisJeNacht: 50 }).text).toBe("Keine Nacht angefragt · Summe nicht gemessen");
    expect(naechteKosten({ anreise: "2027-01-04", abreise: "2027-01-05", preisJeNacht: 0 }).text).toBe("1 Nächte × 0 € = 0 € (simuliert, ganzer Zeitraum berechnet)");
  });
});

describe("concept 18.6 · bilanzKontext : la variation affichée = valeur affichée après − valeur affichée avant", () => {
  const zeile = (key, r, a) => bilanzKontext({ referenz: { [key]: r }, aktuell: { [key]: a } }).zeilen.find((x) => x.key === key).text;
  it.fails("cas du rapport : jamais « −0 » ni « +0 », baisse et hausse de même taille arrondies pareil", () => {
    expect(zeile("datenqualitaet", 0.126, 0.124)).toBe("Datenqualität: 13 % → 12 % (−1 Prozentpunkte)");   // avant : « (−0 Prozentpunkte) »
    expect(zeile("auftragsvolumen", 10.25, 10)).toBe("Auftragsvolumen: 10,3 Std. → 10 Std. (−0,3 Std.)");   // avant : « (−0,2 Std.) »
    expect(zeile("auftragsvolumen", 10, 10.25)).toBe("Auftragsvolumen: 10 Std. → 10,3 Std. (+0,3 Std.)");
    expect(zeile("auftragsvolumen", 10, 10.04)).toBe("Auftragsvolumen: 10 Std. → 10 Std. (±0 Std.)");       // avant : « (+0 Std.) »
    expect(zeile("datenqualitaet", 0.5, 0.5)).toBe("Datenqualität: 50 % → 50 % (±0 Prozentpunkte)");
  });
  it.fails("propriété (graine 618, 900 tirages, demi-unités et égalités forcées) : différence affichée cohérente", () => {
    const z = zufall(618);
    const lies = (s) => Number(s.replace(",", "."));
    for (let i = 0; i < 900; i += 1) {
      const key = ["auftragsvolumen", "projektumfang", "datenqualitaet"][i % 3];
      const zieh = () => (key === "projektumfang" ? Math.floor(z() * 40) : key === "datenqualitaet" ? Math.floor(z() * 2001) / 2000 : Math.floor(z() * 4000) / 40);
      const r = zieh();
      const a = i % 5 === 0 ? r : zieh();
      const t = zeile(key, r, a);
      const m = /: (\d+(?:,\d+)?) [^→]+ → (\d+(?:,\d+)?) [^(]+ \(([+−±])(\d+(?:,\d+)?) /.exec(t);
      expect(m, t).not.toBeNull();
      const d = Math.round((lies(m[2]) - lies(m[1])) * 10) / 10;
      const zeichen = d > 0 ? "+" : d < 0 ? "−" : "±";
      expect(m[3], t).toBe(zeichen);
      expect(lies(m[4]), t).toBe(Math.abs(d));
    }
  });
  it("même sortie qu'avant sur les cas du banc audit-18-20 (variations nettes)", () => {
    const b = bilanzKontext({ referenz: { auftragsvolumen: 1200, projektumfang: 8, datenqualitaet: 0.6 }, aktuell: { auftragsvolumen: 1450.5, projektumfang: 10, datenqualitaet: 0.75 } });
    expect(b.zeilen.map((x) => x.text)).toEqual([
      "Auftragsvolumen: 1200 Std. → 1450,5 Std. (+250,5 Std.)",
      "Projektumfang: 8 Projekte → 10 Projekte (+2 Projekte)",
      "Datenqualität: 60 % → 75 % (+15 Prozentpunkte)",
    ]);
    expect(b.zeilen.map((x) => x.veraenderung)).toEqual([250.5, 2, 0.75 - 0.6]);
  });
});
