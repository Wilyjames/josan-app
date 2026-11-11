// F4 (§4) — refuser puis lever le refus confirmait une SIMULATION. F5 (§12) — le refus gardait les adresses privées.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY } from "../../modules/fahrgemeinschaft/repository.js";
import { leeren, vorschlag } from "./_welt.js";
beforeEach(leeren);
describe("F4 · une Simulation ne se confirme par aucune porte", () => {
  it("« Ablehnung aufheben » refuse la proposition faite de Schichten non confirmées", async () => {
    await expect(fahrgemeinschaftenRepository.bestaetigen(vorschlag({ id: "fgv:x", simulation: true }), "EL")).rejects.toThrow(/unbestätigte Schichten/);
    const ab = await fahrgemeinschaftenRepository.ablehnen(vorschlag({ id: "fgv:x", simulation: true }), "nein", "EL");
    await expect(fahrgemeinschaftenRepository.ablehnungAufheben(ab.id, "doch", "EL")).rejects.toThrow(/Simulation/);
    expect((await fahrgemeinschaftenRepository.liste())[0].status).toBe("Abgelehnt");
  });
  it("un refus ordinaire se lève toujours", async () => {
    const ab = await fahrgemeinschaftenRepository.ablehnen(vorschlag({ id: "fgv:y" }), "nein", "EL");
    expect((await fahrgemeinschaftenRepository.ablehnungAufheben(ab.id, "doch", "EL")).status).toBe("Bestätigt");
  });
});
describe("F5 · aucune adresse privée dans le magasin des Fahrgemeinschaften", () => {
  const adressen = (fg) => [fg.fahrer, ...(fg.mitfahrer || [])].map((p) => p.start).filter(Boolean);
  it("la pièce refusée ne porte pas `start`", async () => {
    const ab = await fahrgemeinschaftenRepository.ablehnen(vorschlag({ id: "fgv:z" }), "nein", "EL");
    expect(adressen(ab)).toEqual([]);
    expect(ab.fahrer.name).toBe("Anton Beispiel");
    expect(JSON.stringify((await fahrgemeinschaftenRepository.liste()))).not.toMatch(/Musterweg|Probegasse/);
  });
  it("une pièce refusée AVANT le correctif perd ses adresses quand le refus est levé", async () => {
    MEM[FAHRGN_KEY] = { fahrgemeinschaften: [{ ...vorschlag(), id: "alt-1", status: "Abgelehnt", ablehnGrund: "nein" }] };
    const neu = await fahrgemeinschaftenRepository.ablehnungAufheben("alt-1", "doch", "EL");
    expect(neu.status).toBe("Bestätigt");
    expect(adressen(neu)).toEqual([]);
  });
});
