// 05.11.2026 — LAUF 4, Gate Sweep (kraftstoffRepository.ablehnen#AUDIT) : le
// refus d'une Kraftstoff-Anfrage écrit sa ligne `anfrage_abgelehnt`, mais son
// motif OBLIGATOIRE ne vivait que dans `details.grund`. Le contrat du journal
// (src/lib/verlauf.js:22) porte le motif dans `grund`, et l'ancien/nouveau
// statut dans `vorher`/`nachher` : c'est ce que le Verlauf affiche et filtre
// (verlauf/repository.js:130). Un refus dont le motif n'est pas à sa place ne
// se retrouve pas par son motif.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, seedeDemoKraftstoff } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo(); seedeDemoKraftstoff([]);
});

describe("ablehnen — le motif du refus est au journal, à sa place", () => {
  it("anfrage_abgelehnt porte grund, vorher et nachher au premier niveau", async () => {
    await kraftstoffRepository.ablehnen({ anfrageId: "kfa-demo-5", grund: "Keine dienstliche Fahrt", bearbeiter: "Hakan Öz" });
    await new Promise((r) => setTimeout(r, 20));
    const liste = await verlaufListe("kraftstoff");
    const e = (liste || []).find((x) => x.aktion === "anfrage_abgelehnt" && x.ref === "kfa-demo-5");
    expect(e).toBeTruthy();
    expect(e.grund).toBe("Keine dienstliche Fahrt");
    expect(e.vorher).toBe("eingereicht");
    expect(e.nachher).toBe("abgelehnt");
    expect(e.details && e.details.grund).toBe("Keine dienstliche Fahrt");
  });
});
