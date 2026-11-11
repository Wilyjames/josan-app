// HOTFIX-FLOTTE 11.11 (complément 2, point 4) — récapitulatif de la semaine Material.
// Données fictives, aucun nom de personne.
import { describe, it, expect } from "vitest";
import { materialWochenRueckblick, planBedarfWoche, wochenMontag, tagPlus } from "../wochenRueckblick.js";

const inventar = [{ id: "a1", name: "Absperrbake" }, { id: "a2", name: "Warnleuchte" }];
const B = (o) => ({ id: Math.random().toString(36).slice(2), quelle: "hand", ...o });
const bewegungen = [
  B({ typ: "ausgabe", artikelId: "a1", menge: 10, baustelle: "BS Nord", ts: "2026-11-09T07:00:00Z" }),
  B({ typ: "rueckgabe", artikelId: "a1", menge: 6, baustelle: "BS Nord", ts: "2026-11-12T15:00:00Z" }),
  B({ typ: "ausgabe", artikelId: "a2", menge: 4, baustelle: "BS Nord", ts: "2026-11-10T07:00:00Z" }),
  B({ typ: "rueckgabe", artikelId: "a2", menge: 4, baustelle: "BS Nord", ts: "2026-11-13T07:00:00Z" }),
  B({ typ: "verlust", artikelId: "a2", menge: 1, baustelle: "BS Süd", ts: "2026-11-11T09:00:00Z" }),
  B({ typ: "ausgabe", artikelId: "a1", menge: 3, baustelle: "BS Süd", ts: "2026-11-11T09:00:00Z", storniert: true }),
  B({ typ: "ausgabe", artikelId: "a1", menge: 99, baustelle: "BS Nord", ts: "2026-11-02T09:00:00Z" }),   // semaine d'avant
];
const miete = [
  { id: "m1", bezeichnung: "Stromaggregat", menge: 2, baustelle: "BS Nord", beginn: "2026-11-05", preisArt: "tag", preis: 10,
    nebenkosten: [{ art: "lieferung", betrag: 50 }, { art: "kaution", betrag: 500 }] },
  { id: "m2", bezeichnung: "Lichtmast", menge: 1, baustelle: "BS Süd", beginn: "2026-11-10", rueckgabeIst: "2026-11-11", preisArt: "pauschal", preis: 120,
    nebenkosten: [{ art: "lieferung", betrag: 30 }] },
  { id: "m3", bezeichnung: "Alt", menge: 1, baustelle: "BS Süd", beginn: "2026-10-01", rueckgabeIst: "2026-10-03", preisArt: "tag", preis: 5 },
];
const weeks = [{ tag: "w", monday: "16.11.2026", blocks: [{ titles: ["BS Nord"], days: [], mat: [{ name: "Absperrbake", menge: "20", einheit: "Stück", tag: 0 }] }, null] }];

describe("Wochenrückblick Material", () => {
  const r = materialWochenRueckblick({ bewegungen, miete, inventar, weeks, montag: "2026-11-11", heute: "2026-11-15", geld: true });
  const nord = r.zeilen.find((z) => z.baustelle === "BS Nord"), sued = r.zeilen.find((z) => z.baustelle === "BS Süd");
  it("la semaine va du lundi au dimanche", () => { expect([r.von, r.bis]).toEqual(["2026-11-09", "2026-11-15"]); });
  it("sorti / rendu / manquant par Baustelle, sans storno ni autre semaine", () => {
    expect([nord.ausgegeben, nord.zurueck, nord.fehlend]).toEqual([14, 10, 4]);
    expect(nord.offenArtikel).toEqual([{ titel: "Absperrbake", menge: 4 }]);
    expect([sued.ausgegeben, sued.fehlend, sued.verlust]).toEqual([0, 1, 1]);
  });
  it("loué : coût de la semaine seulement, Kaution hors coût", () => {
    expect(nord.mietKosten).toBe(140);   // 7 jours × 10 € × 2 ; frais de la semaine du début (05.11) hors semaine
    expect(sued.mietKosten).toBe(150);   // forfait + livraison, la semaine du début
    expect(sued.mietPositionen.map((p) => p.bezeichnung)).toEqual(["Lichtmast"]);
    expect(r.summe.mietKosten).toBe(290);
  });
  it("sans droit aux montants : aucun montant rendu", () => {
    const o = materialWochenRueckblick({ bewegungen, miete, inventar, weeks, montag: "2026-11-11", heute: "2026-11-15", geld: false });
    expect(o.summe.mietKosten).toBeNull();
    expect(o.zeilen.every((z) => z.mietKosten === null && z.mietPositionen.every((p) => p.kosten === null))).toBe(true);
  });
  it("la semaine suivante : le besoin que le plan annonce", () => {
    expect(r.naechsteWoche.geplant).toBe(true);
    expect(r.naechsteWoche.zeilen).toEqual([{ baustelle: "BS Nord", positionen: [{ name: "Absperrbake", menge: "20", einheit: "Stück" }] }]);
    expect(planBedarfWoche(weeks, "2026-11-23").geplant).toBe(false);
  });
  it("outils de date", () => {
    expect(wochenMontag("2026-11-15")).toBe("2026-11-09");
    expect(tagPlus("2026-12-28", 7)).toBe("2027-01-04");
    expect(materialWochenRueckblick({ montag: "kaputt" })).toBeNull();
  });
});
