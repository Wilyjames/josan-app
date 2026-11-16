// REPRIS (rev-fuhrpark 11.11.2026, vert) — à l origine banc rouge du parcours 099
// ROUGE VOULU : « GG-JS 123 » puis « GG-JS123 » (la même plaque, sans l'espace) donnent DEUX véhicules au parc — à verdir par la correction dans src/modules/fuhrpark/logic.js:315
//
// Parcours 099 (Administrator, 390×844, 11.11.2026) : Fuhrpark › Fahrzeugliste › « ＋ Fahrzeug hinzufügen »,
// « GG-JS 123 · VW Caddy » enregistré ; puis « gg-js123 » → « ✓ » et « FUHRPARK — FAHRZEUGE (2) ».
// Le second véhicule se voit offert partout (Auto ↔ Mitarbeiter, Neue Fahrt : « GG-JS 123 ; GG-JS123 »),
// les coûts et les Fahrten se partagent entre deux fiches d'une seule voiture.
// L'espace d'une plaque allemande sépare les lettres des chiffres : il ne distingue rien.
// (Le trait d'union, lui, distingue : « G-GJ 123 » ≠ « GG-J 123 » — il reste compté.)
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { fahrzeugFehler } from "../../modules/fuhrpark/logic.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";

const DA = [{ id: "fz-1", kennzeichen: "GG-JS 123", typ: "auto" }];

describe("parcours 099 · Fuhrpark — une plaque, un véhicule", () => {
  it("la porte pure refuse la même plaque écrite sans espace", () => {
    expect(fahrzeugFehler({ kennzeichen: "gg-js123", typ: "auto" }, DA)).toBe("Kennzeichen bereits vergeben");
    expect(fahrzeugFehler({ kennzeichen: "GG-JS  123", typ: "auto" }, DA)).toBe("Kennzeichen bereits vergeben");
  });
  it("le trait d'union reste distinctif (pas de faux doublon)", () => {
    expect(fahrzeugFehler({ kennzeichen: "G-GJS 123", typ: "auto" }, DA)).toBe(null);
  });

  describe("par le dépôt réel (magasin en mémoire)", () => {
    beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
      await sSet(FUHRPARK_KEY, { fahrzeuge: [], zuordnungen: [], einstellungen: {}, fuehrerscheine: {} }); });
    it("le second enregistrement est refusé, le parc garde un seul véhicule", async () => {
      await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 123", name: "VW Caddy", typ: "auto", status: "verfuegbar", rolle: "master" });
      await expect(fuhrparkRepository.speichern({ kennzeichen: "gg-js123", typ: "auto", status: "verfuegbar", rolle: "master" }))
        .rejects.toThrow(/Kennzeichen bereits vergeben/);
      expect(await fuhrparkRepository.liste()).toHaveLength(1);
    });
  });
});

// REV-FUHRPARK 18 — garde de la revue : deux fiches ANCIENNES « AB-C 12 » et « AB-C12 » restent éditables
// (la plaque inchangée n'est pas re-jugée) ; changer l'une vers l'autre graphie de sa voisine est refusé.
describe("REV-FUHRPARK 18 · données anciennes", () => {
  const ALT = [{ id: "a", kennzeichen: "AB-C 12", typ: "auto" }, { id: "b", kennzeichen: "AB-C12", typ: "auto" }];
  it("éditer « AB-C12 » sans toucher la plaque → permis", () => {
    expect(fahrzeugFehler({ id: "b", kennzeichen: "AB-C12", typ: "auto", name: "neu" }, ALT)).toBe(null);
  });
  it("renommer un troisième véhicule en « ab-c 12 » → refusé", () => {
    expect(fahrzeugFehler({ id: "c", kennzeichen: "ab-c 12", typ: "auto" }, [...ALT, { id: "c", kennzeichen: "XY-Z 1", typ: "auto" }])).toBe("Kennzeichen bereits vergeben");
  });
});
