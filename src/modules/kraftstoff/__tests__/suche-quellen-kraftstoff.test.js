// 09.11.2026 · SUCHE-MODULE L3 — banc des sources de recherche du Kraftstoff-Leitstand (lire / champs / ouvrir).
import { describe, it, expect } from "vitest";
import { kraftstoffSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const anfragen = [
  { id: "kfa-1", name: "Dorian Hellmann", status: "eingereicht", schichtInfo: { baustelle: "Kaiserslautern Hbf" }, fahrzeugId: "fz-caddy", betragVorschlag: 24.87, createdAt: "2026-11-03T08:00:00Z" },
  { id: "kfa-2", name: "Fabian Nack", status: "abgelehnt", besonderheitGrund: "Materialfahrt", baustellen: [{ baustelle: "Bahnhof Bruchsal" }] },
  { id: "kfa-3", name: "Weg Gelöscht", status: "eingereicht", deletedAt: "2026-11-01" },
];
const fahrzeuge = [{ id: "fz-caddy", kennzeichen: "GG-JS 214", name: "VW Caddy" }];
const geoeffnet = [];
const q = kraftstoffSuchQuellen({ anfragen, fahrzeuge, oeffnen: (seg, k) => geoeffnet.push([seg, k]) });

describe("SUCHE-MODULE L3 · sources Kraftstoff", () => {
  it("lire : les demandes vivantes", () => {
    expect(q[0].lesen().map((a) => a.id)).toEqual(["kfa-1", "kfa-2"]);
  });
  it("champs : personne, Baustelle (de la Schicht ou de la liste), Kennzeichen, statut, motif", () => {
    expect(modulSuchen(q, "kaiserslautern")[0].treffer[0].schluessel).toBe("anfrage:kfa-1");
    expect(modulSuchen(q, "ggjs214")[0].treffer[0].schluessel).toBe("anfrage:kfa-1");
    expect(modulSuchen(q, "bruchsal")[0].treffer[0].schluessel).toBe("anfrage:kfa-2");
    expect(modulSuchen(q, "abgelehnt")[0].gesamt).toBe(1);
    expect(modulSuchen(q, "materialfahrt")[0].treffer[0].schluessel).toBe("anfrage:kfa-2");
    expect(modulSuchen(q, "gelöscht")).toEqual([]);
  });
  it("ligne et ouverture : statut en pastille, Baustelle · date · montant ; onglet Anfragen", () => {
    const t = modulSuchen(q, "hellmann")[0].treffer[0];
    expect(t).toMatchObject({ titel: "Dorian Hellmann", art: "eingereicht", bezug: "Kaiserslautern Hbf · 03.11.2026 · 24,87 €" });
    t.quelle.oeffnen(t.objekt);
    expect(geoeffnet).toEqual([["anfragen", "anfrage:kfa-1"]]);
  });
});
