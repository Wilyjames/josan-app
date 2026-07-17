// Tests du repository fuhrpark (backend kv sur la mémoire — même code que
// la démo/recette) : CRUD véhicule, Zuordnung historisée (miroir du trigger
// fahrzeug_zuordnung_sync), Einstellungen Verbrauch Auto & Bus, seed démo
// cohérent avec les Anfragen Kraftstoff, et intégration : le Stepper ④ /
// Leitstand lisent la MÊME liste via kraftstoffRepository.fahrzeuge().
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository, fuhrparkBackend, seedeDemoFuhrpark, FUHRPARK_KEY } from "../repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { tuevInfo } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(fuhrparkBackend()).toBe("kv");
  });
});

describe("speichern — ajout & édition", () => {
  it("ajoute un véhicule, Kennzeichen normalisé en MAJUSCULES", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: " gg-js 42 ", typ: "auto", verbrauch: "7.2" });
    expect(f.kennzeichen).toBe("GG-JS 42");
    expect(f.verbrauch).toBe(7.2);
    expect(f.status).toBe("verfuegbar");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge).toHaveLength(1);
  });

  it("refuse un Kennzeichen déjà pris (insensible casse), soi-même exclu", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto" });
    await expect(fuhrparkRepository.speichern({ kennzeichen: "gg-js  42", typ: "bus" }))
      .rejects.toThrow(/bereits vergeben/);
    // édition de soi-même : ok, et la Zuordnung existante est conservée
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "M1" });
    const f2 = await fuhrparkRepository.speichern({ id: f.id, kennzeichen: "GG-JS 42", typ: "auto", name: "Caddy" });
    expect(f2.name).toBe("Caddy");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("m1");
  });

  it("Verbrauch vide = null (le véhicule suit Einstellung/Standard)", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "B 1", typ: "bus", verbrauch: "" });
    expect(f.verbrauch).toBe(null);
  });
});

describe("zuordnen — Zuordnung HISTORISÉE (miroir du trigger serveur)", () => {
  it("assigne, réassigne (période close + nouvelle ouverte), libère", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 7", typ: "auto" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "Daniel" });
    let u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("m1");
    expect(u.zuordnungen).toHaveLength(1);
    expect(u.zuordnungen[0].bis).toBe(null);

    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m2", mitarbeiterName: "Teddy" });
    u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen).toHaveLength(2);
    expect(u.zuordnungen.find((z) => z.mitarbeiterId === "m1").bis).not.toBe(null);
    expect(u.zuordnungen.find((z) => z.mitarbeiterId === "m2").bis).toBe(null);

    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: null });
    u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
    expect(u.zuordnungen.every((z) => z.bis)).toBe(true); // tout est clos
  });

  it("même MA → no-op (comme le trigger) ; véhicule inconnu → erreur", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 8", typ: "auto" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen).toHaveLength(1);
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "nix", mitarbeiterId: "m1" }))
      .rejects.toThrow(/nicht gefunden/);
  });
});

describe("einstellungen — Verbrauch Auto & Bus programmables (Wortlaut 17.07)", () => {
  it("enregistre et relit ; null = Standard", async () => {
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 7.9, verbrauchBus: 12.5 });
    expect(await fuhrparkRepository.einstellungen()).toEqual({ verbrauchAuto: 7.9, verbrauchBus: 12.5 });
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: null, verbrauchBus: 12.5 });
    expect((await fuhrparkRepository.einstellungen()).verbrauchAuto).toBe(null);
  });

  it("0 ou négatif refusé", async () => {
    await expect(fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 0 }))
      .rejects.toThrow(/größer 0/);
  });

  it("la liste d'Anfrage reflète l'Einstellung pour les véhicules sans valeur propre", async () => {
    await fuhrparkRepository.speichern({ kennzeichen: "B 9", typ: "bus" });
    await fuhrparkRepository.speichern({ kennzeichen: "A 9", typ: "auto" });
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 7.5, verbrauchBus: 11.8 });
    const l = await fuhrparkRepository.liste();
    expect(l.find((f) => f.typ === "bus").verbrauch).toBe(11.8);
    expect(l.find((f) => f.typ === "auto").verbrauch).toBe(7.5);
  });
});

describe("compat — ancien seed en tableau nu (étapes 1-3)", () => {
  it("un tableau nu est normalisé, rien ne casse", async () => {
    MEM[FUHRPARK_KEY] = [{ id: "alt", kennzeichen: "GG-JS 1", typ: "auto", verbrauch: 6.8, mitarbeiterId: null }];
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge).toHaveLength(1);
    expect(u.zuordnungen).toEqual([]);
    const l = await fuhrparkRepository.liste();
    expect(l[0].verbrauch).toBe(6.8);
  });
});

describe("seed démo — le banc de recette", () => {
  it("4 véhicules (2 Autos, 2 Busse), 1 TÜV proche (orange), 1 Werkstatt", async () => {
    seedeDemoFuhrpark();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge).toHaveLength(4);
    expect(u.fahrzeuge.filter((f) => f.typ === "auto")).toHaveLength(2);
    expect(u.fahrzeuge.filter((f) => f.typ === "bus")).toHaveLength(2);
    const corsa = u.fahrzeuge.find((f) => f.id === "fz-corsa");
    expect(tuevInfo(corsa.tuevBis)).toMatchObject({ stufe: "bald", farbe: "orange" });
    const sprinter = u.fahrzeuge.find((f) => f.id === "fz-sprinter");
    expect(sprinter.status).toBe("werkstatt");
    expect(sprinter.notiz).toMatch(/Werkstatt/);
  });

  it("Zuordnungen historisées : 3 ouvertes + 1 close (la Corsa était chez Mesut)", async () => {
    seedeDemoFuhrpark();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.filter((z) => !z.bis)).toHaveLength(3);
    const alt = u.zuordnungen.find((z) => z.bis);
    expect(alt).toMatchObject({ fahrzeugId: "fz-corsa", mitarbeiterId: "mesut-akbas" });
  });

  it("le Crafter (Bus SANS Verbrauch propre) lit l'Einstellung 12,5 l/100 km", async () => {
    seedeDemoFuhrpark();
    const l = await fuhrparkRepository.liste();
    const crafter = l.find((f) => f.id === "fz-crafter");
    expect(crafter.verbrauch).toBe(12.5);
    expect(crafter.verbrauchQuelle).toBe("einstellung");
  });

  it("INTÉGRATION : Stepper ④ / Leitstand (kraftstoffRepository.fahrzeuge) lisent la même liste", async () => {
    seedeDemoFuhrpark();
    const l = await kraftstoffRepository.fahrzeuge();
    // les fahrzeug_id des Anfragen seedées des étapes 2-3 existent tous
    for (const id of ["fz-caddy", "fz-corsa", "fz-crafter"])
      expect(l.some((f) => f.id === id)).toBe(true);
    // le véhicule zugeordnet du MA démo est proposé d'office au Stepper
    expect(l.find((f) => f.id === "fz-caddy").mitarbeiterId).toBe("daniel-hebinger");
    // la liste est identique à celle du repository fuhrpark
    expect(l).toEqual(await fuhrparkRepository.liste());
  });
});
