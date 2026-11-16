// B3 · les 4 feuilles : données réelles, aucun texte de démo de la maquette.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TankBlattKonto from "../TankBlattKonto.jsx";
import TankBlattDetail from "../TankBlattDetail.jsx";
import MaterialBlattBs from "../MaterialBlattBs.jsx";
import MaterialBlattPr from "../MaterialBlattPr.jsx";

describe("feuilles B3", () => {
  it("Konto : solde et ligne de l'historique", () => {
    const h = renderToStaticMarkup(<TankBlattKonto saldo={-3.2} bewegungen={[{ id: "b1", grund: "lohnabzug", betrag: -3.2, createdAt: "2026-11-02T08:00:00Z" }]} />);
    expect(h).toContain("Vom Lohn abgezogen");
    expect(h).not.toContain("KA-118");
  });
  it("Détail : titre réel, pas de bloc « Beleg fehlt » sans transaction", () => {
    const h = renderToStaticMarkup(<TankBlattDetail anfrage={{ id: "a1", status: "eingereicht", schichtInfo: { baustelle: "BS-9" }, createdAt: "2026-11-02T08:00:00Z" }} />);
    expect(h).toContain("BS-9");
    expect(h).not.toContain("Tankbeleg fehlt");
    expect(h).not.toContain("Hafenblock");
  });
  it("Baustellen : groupé par chantier", () => {
    const h = renderToStaticMarkup(<MaterialBlattBs mein={[{ artikelId: "x", baustelle: "BS-1", name: "Lampe", menge: 2 }, { artikelId: "y", baustelle: "BS-2", name: "Horn", menge: 1 }]} />);
    expect(h).toContain("2 Positionen · 2 Baustellen");
    expect(h).toContain("Lampe · 2 Stück");
    expect(h).not.toContain("Nordring");
  });
  it("Prüfung : vide → message", () => {
    const h = renderToStaticMarkup(<MaterialBlattPr />);
    expect(h).toContain("Gerade ist keine Rückgabe in Prüfung.");
    expect(h).not.toContain("Kabeltrommel");
  });
});

describe("feuille Détail : champs réels", () => {
  it("véhicule, motif de Freigabe, Besonderheit — jamais « Inspektion »", () => {
    const h = renderToStaticMarkup(<TankBlattDetail fahrzeug={{ kennzeichen: "XX-JB 107", name: "VW Crafter" }}
      anfrage={{ id: "a1", status: "angenommen", besonderheit: true, besonderheitGrund: "Werkstatt", betragFreigegeben: 42, bearbeitungNotiz: "ok, freigegeben", createdAt: "2026-11-02T08:00:00Z" }} />);
    expect(h).toContain("XX-JB 107 · VW Crafter");
    expect(h).toContain("Besonderheit");
    expect(h).toContain("Werkstatt");
    expect(h).toContain("ok, freigegeben");
    expect(h).not.toContain("Inspektion");
  });
});
