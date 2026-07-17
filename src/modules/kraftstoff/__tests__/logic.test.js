// Tests de la logique pure Kraftstoff (P3) : calculs km/€ (miroir de la
// formule serveur, arrondis au centime), validation du Stepper (Umweg-Grund
// obligatoire, Besonderheit-Grund obligatoire), mapping des statuts,
// heuristique OCR (Vorschlag) et saldo dérivé des bewegungen.
import { describe, it, expect } from "vitest";
import {
  gesamtKm, umwegKmSumme, umwegMehrKm, betragVorschlag, verbrauchFuer,
  schrittFehler, ersteOffeneStufe, umwegGueltig, statusInfo, belegFehlt,
  saldoAus, belegDifferenz, ocrBetragAusText, routenPunkte, rund2,
} from "../logic.js";

describe("gesamtKm — miroir exact de la RPC (km_einfach × 2 + Umwege)", () => {
  it("aller-retour : trajet simple doublé, Umwege comptés UNE fois", () => {
    expect(gesamtKm({ kmEinfach: 78.2, hinRueck: true, umwege: [{ km: 9.4 }] })).toBe(165.8);
  });
  it("aller simple : pas de doublement", () => {
    expect(gesamtKm({ kmEinfach: 78.2, hinRueck: false, umwege: [] })).toBe(78.2);
  });
  it("hors-ligne (kmEinfach null) → null (« Berechnung folgt »)", () => {
    expect(gesamtKm({ kmEinfach: null, hinRueck: true, umwege: [{ km: 5 }] })).toBe(null);
  });
  it("Umwege sans km (non géocodés) comptent 0 — le serveur recalcule", () => {
    expect(umwegKmSumme([{ km: 3.2 }, { km: null }, {}])).toBe(3.2);
    expect(gesamtKm({ kmEinfach: 10, hinRueck: true, umwege: [{ km: null }] })).toBe(20);
  });
});

describe("umwegMehrKm — détour = (start→umweg)+(umweg→ziel)−direct, jamais négatif", () => {
  it("cas normal", () => expect(umwegMehrKm(12.5, 8.3, 15.1)).toBe(5.7));
  it("détour « sur le chemin » → 0, pas de km négatifs", () => {
    expect(umwegMehrKm(5, 5, 12)).toBe(0);
  });
  it("distance manquante → null", () => expect(umwegMehrKm(null, 5, 12)).toBe(null));
});

describe("betragVorschlag — km × l/100km × €/l, arrondi AU CENTIME", () => {
  it("colle à la formule SQL round(km*verbrauch/100*preis, 2)", () => {
    expect(betragVorschlag(165.8, 7.5, 2)).toBe(24.87);
  });
  it("arrondi bancaire simple au centime (pas de flottant qui traîne)", () => {
    expect(betragVorschlag(100.1, 8, 1.999)).toBe(rund2(100.1 * 8 / 100 * 1.999));
    expect(String(betragVorschlag(33.3, 7.7, 1.87))).not.toMatch(/\.\d{3,}/);
  });
  it("données manquantes → null (jamais 0 € trompeur)", () => {
    expect(betragVorschlag(null, 8, 2)).toBe(null);
    expect(betragVorschlag(100, 0, 2)).toBe(null);
    expect(betragVorschlag(100, 8, 0)).toBe(null);
  });
});

describe("verbrauchFuer — fiche véhicule > config (Bus programmable) > défauts", () => {
  it("le verbrauch du fahrzeug prime", () => {
    expect(verbrauchFuer("auto", { verbrauch: 6.8 }, { auto: 8 })).toBe(6.8);
  });
  it("Bus : config programmable, sinon 12 (défaut serveur)", () => {
    expect(verbrauchFuer("bus", null, { bus: 11.5 })).toBe(11.5);
    expect(verbrauchFuer("bus", null, {})).toBe(12);
  });
  it("Auto : config (sd.verbrauch v1), sinon 8", () => {
    expect(verbrauchFuer("auto", null, { auto: 8.5 })).toBe(8.5);
    expect(verbrauchFuer("auto", null, {})).toBe(8);
  });
});

describe("validation du Stepper (cahier §1)", () => {
  it("① Schicht obligatoire hors Besonderheit", () => {
    expect(schrittFehler(1, { besonderheit: false, schichtId: null })).toBeTruthy();
    expect(schrittFehler(1, { besonderheit: false, schichtId: "x_0_0_0" })).toBe(null);
  });
  it("① Besonderheit : grund OBLIGATOIRE (espaces = vide)", () => {
    expect(schrittFehler(1, { besonderheit: true, besonderheitGrund: "  " })).toBeTruthy();
    expect(schrittFehler(1, { besonderheit: true, besonderheitGrund: "Materialfahrt" })).toBe(null);
  });
  it("② Startadresse obligatoire", () => {
    expect(schrittFehler(2, { startAdresse: "" })).toBeTruthy();
    expect(schrittFehler(2, { startAdresse: "Langgasse 27, Messel" })).toBe(null);
  });
  it("③ chaque Umweg : adresse ET grund obligatoires", () => {
    expect(umwegGueltig({ adresse: "Lager Rodgau", grund: "" })).toBe(false);
    expect(umwegGueltig({ adresse: "", grund: "Material" })).toBe(false);
    expect(umwegGueltig({ adresse: "Lager Rodgau", grund: "Material holen" })).toBe(true);
    expect(schrittFehler(3, { umwege: [{ adresse: "Lager", grund: "Material" }, { adresse: "X", grund: " " }] })).toBeTruthy();
    expect(schrittFehler(3, { umwege: [] })).toBe(null);
  });
  it("④ typ auto/bus", () => {
    expect(schrittFehler(4, { fahrzeugTyp: "auto" })).toBe(null);
    expect(schrittFehler(4, { fahrzeugTyp: "bus" })).toBe(null);
    expect(schrittFehler(4, { fahrzeugTyp: "" })).toBeTruthy();
  });
  it("ersteOffeneStufe reprend le brouillon au bon endroit", () => {
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "" })).toBe(1);
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "x", startAdresse: "" })).toBe(2);
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "x", startAdresse: "A 1",
      umwege: [], fahrzeugTyp: "auto" })).toBe(5);
  });
});

describe("mapping des statuts (chips MA)", () => {
  it("eingereicht orange / angenommen vert / abgelehnt rouge", () => {
    expect(statusInfo("eingereicht")).toEqual({ farbe: "orange", label: "eingereicht" });
    expect(statusInfo("angenommen").farbe).toBe("gruen");
    expect(statusInfo("abgelehnt").farbe).toBe("rot");
  });
  it("cycle Beleg : ausgezahlt vert, beleg_erhalten bleu, abgeschlossen gris", () => {
    expect(statusInfo("ausgezahlt").farbe).toBe("gruen");
    expect(statusInfo("beleg_erhalten").farbe).toBe("blau");
    expect(statusInfo("abgeschlossen").farbe).toBe("grau");
  });
  it("belegFehlt : transaction sans Beleg (ou Beleg 'fehlt') → badge rouge", () => {
    expect(belegFehlt({ transaktion: { id: "t" }, beleg: null })).toBe(true);
    expect(belegFehlt({ transaktion: { id: "t" }, beleg: { status: "fehlt" } })).toBe(true);
    expect(belegFehlt({ transaktion: { id: "t" }, beleg: { status: "eingereicht" } })).toBe(false);
    expect(belegFehlt({ transaktion: null, beleg: null })).toBe(false); // pas encore accepté
  });
});

describe("saldo & différence Tankbeleg (cahier §15)", () => {
  it("saldo = somme exacte des bewegungen, au centime", () => {
    expect(saldoAus([{ betrag: -12.4 }])).toBe(-12.4);
    expect(saldoAus([{ betrag: -12.4 }, { betrag: 12.4 }])).toBe(0);
    expect(saldoAus([{ betrag: -0.1 }, { betrag: -0.2 }])).toBe(-0.3); // pas de 0.30000000000000004
  });
  it("differenz = beleg − gesendet (négatif = réclamable au MA)", () => {
    expect(belegDifferenz(18.6, 31)).toBe(-12.4);
    expect(belegDifferenz(35, 31)).toBe(4);
  });
});

describe("OCR — lecture du montant (Vorschlag, jamais appliqué seul)", () => {
  it("préfère la ligne à mot-clé (Summe/Total/Betrag …)", () => {
    const text = "ARAL Tankstelle\nSuperE10 32,45 l\n1,899 EUR/l\nSumme 61,63\nMwSt 9,84";
    expect(ocrBetragAusText(text)).toBe(61.63);
  });
  it("repli : plus grand montant plausible du ticket", () => {
    expect(ocrBetragAusText("Shell\n45,20\n12,10\nDanke")).toBe(45.2);
  });
  it("borne de plausibilité 0,50–500 € (les litres/prix au litre ne gagnent pas)", () => {
    expect(ocrBetragAusText("0,05\n999,99")).toBe(null);
  });
  it("texte vide / illisible → null (silencieux)", () => {
    expect(ocrBetragAusText("")).toBe(null);
    expect(ocrBetragAusText(null)).toBe(null);
    expect(ocrBetragAusText("Danke fuer Ihren Einkauf")).toBe(null);
  });
});

describe("routenPunkte — récapitulatif itinéraire", () => {
  it("start → umwege (motivés) → ziel, les Umwege invalides n'apparaissent pas", () => {
    const pts = routenPunkte({
      startAdresse: "A 1", zielAdresse: "Z 9",
      umwege: [{ adresse: "U 5", grund: "Material" }, { adresse: "", grund: "x" }],
    });
    expect(pts.map((p) => p.art)).toEqual(["start", "umweg", "ziel"]);
    expect(pts[1].grund).toBe("Material");
  });
});
