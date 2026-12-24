// MA-3 24.12.2026 (J1) — sans réseau, le bandeau ne dit jamais « gesendet » pour ce qui est encore sur le téléphone.
import { describe, it, expect, vi, beforeEach } from "vitest";
const S = vi.hoisted(() => ({ an: true, wartet: true }));
vi.mock("../../../lib/schalterKarte.js", () => ({ schalterAn: () => S.an }));
vi.mock("../../../lib/storage.js", () => ({ ausstehendeSchreibungen: () => (S.wartet ? [{ key: "state:fuelreq" }] : []) }));
vi.mock("../../../i18n.js", () => ({ tt: (t) => t }));
const { mitVorbehalt } = await import("../offlineVorbehalt.js");

describe("bandeau du Tankbeleg sans réseau", () => {
  beforeEach(() => { S.an = true; S.wartet = true; });
  it("dit que le Beleg est encore sur le téléphone", () => {
    for (const t of ["Beleg gesendet — danke!", "Beleg nachgereicht — danke!"])
      expect(mitVorbehalt(t)).toBe("Dein Beleg ist noch auf deinem Telefon. Er geht raus, sobald du Netz hast. Eine Ablehnung siehst du dann hier.");
  });
  it("garde la différence d'argent", () => {
    const r = mitVorbehalt("Beleg gesendet — Differenz -5,00 € wird deinem Konto belastet");
    expect(r).toContain("Differenz -5,00 € wird deinem Konto belastet."); expect(r).not.toContain("gesendet");
    expect(mitVorbehalt("Beleg nachgereicht — danke! · Konto +3,00 €")).toContain("Konto +3,00 €.");
  });
  it("ne dit pas que la Disposition voit déjà la correction", () => {
    for (const t of ["Anfrage korrigiert — die Disposition sieht die neue Fassung", "Anfrage korrigiert", "Anfrage zurückgezogen"])
      expect(mitVorbehalt(t)).toBe("Noch auf deinem Telefon. Geht raus, sobald du Netz hast. Eine Ablehnung siehst du dann hier.");
  });
  it("arrivé, ou clé éteinte : la phrase d'avant, telle quelle", () => {
    S.wartet = false; expect(mitVorbehalt("Beleg gesendet — danke!")).toBe("Beleg gesendet — danke!");
    S.wartet = true; S.an = false; expect(mitVorbehalt("Beleg gesendet — danke!")).toBe("Beleg gesendet — danke!");
  });
});
