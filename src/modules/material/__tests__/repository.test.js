// Tests du repository Materialwirtschaft (backend kv sur la mémoire — même
// code que la démo/recette) : CRUD de l'inventaire du Lager, édition rapide
// d'un champ, et le seed démo (13 articles, 2 sous le seuil → radar rouge).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, materialBackend, seedeDemoMaterial, MATERIAL_KEY } from "../repository.js";
import { lagerInventar, inventarRadar } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(materialBackend()).toBe("kv");
  });
});

describe("inventaire — CRUD", () => {
  it("ajoute un article, valide, édite, supprime", async () => {
    const a = await materialRepository.inventarSpeichern({ name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 20, mindest: 40, preis: 14 });
    expect(a.id).toBeTruthy();
    expect(a.bestand).toBe(20);
    expect(a.einheit).toBe("Stück"); // défaut
    await expect(materialRepository.inventarSpeichern({ name: "", bestand: 5 })).rejects.toThrow(/Name/);
    await expect(materialRepository.inventarSpeichern({ name: "X", bestand: -1 })).rejects.toThrow(/negativ/);
    const a2 = await materialRepository.inventarSpeichern({ id: a.id, name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 45, mindest: 40, preis: 14 });
    expect(a2.bestand).toBe(45);
    let u = await materialRepository.uebersicht();
    expect(u.inventar).toHaveLength(1);
    await materialRepository.inventarLoeschen(a.id);
    u = await materialRepository.uebersicht();
    expect(u.inventar).toHaveLength(0);
  });

  it("édition rapide d'un champ (bestand/mindest/preis)", async () => {
    const a = await materialRepository.inventarSpeichern({ name: "Signalhorn", bestand: 6, mindest: 4, preis: 65 });
    const b = await materialRepository.inventarFeld(a.id, "bestand", "2");
    expect(b.bestand).toBe(2);
    await expect(materialRepository.inventarFeld(a.id, "bestand", "-3")).rejects.toThrow(/negativ/);
    await expect(materialRepository.inventarFeld(a.id, "foo", "1")).rejects.toThrow(/Unbekanntes Feld/);
    await expect(materialRepository.inventarFeld("nix", "bestand", "1")).rejects.toThrow(/nicht gefunden/);
  });
});

describe("seed démo — le banc de recette", () => {
  it("seede ~13 articles et écrit la clé sidecar state:material", async () => {
    seedeDemoMaterial();
    expect(MEM[MATERIAL_KEY]).toBeTruthy();
    const u = await materialRepository.uebersicht();
    expect(u.inventar.length).toBeGreaterThanOrEqual(12);
  });

  it("au moins 2 articles sous le seuil → Nachbestell-Radar rouge (sans mouvement)", async () => {
    seedeDemoMaterial();
    const u = await materialRepository.uebersicht();
    // Sans Verlauf : verfügbar = bestand ; le radar ne remonte que les
    // articles dont le bestand est déjà sous le Mindestbestand.
    const inv = lagerInventar(u.inventar, [], {});
    const radar = inventarRadar(inv);
    expect(radar.length).toBeGreaterThanOrEqual(2);
    expect(radar.every((a) => a.fehlt > 0)).toBe(true);
  });
});
