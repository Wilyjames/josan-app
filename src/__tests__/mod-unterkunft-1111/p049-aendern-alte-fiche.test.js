// P049-F1 — la garde de dates de `unterkunftFehler`, à la porte « ändern » :
// une fiche ANCIENNE déjà inversée reste modifiable sur ses autres champs ;
// une correction qui touche les dates et les laisse inversées est refusée.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { unterkunftRepository, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
const ALT = { id: "uk-alt", name: "Haus Alt", plaetze: 2, kostenMonat: "", vertragsBeginn: "2099-11-20", vertragsEnde: "2099-11-10",
  belegungen: [], zahlungen: [], notiz: "" };

describe("P049-F1 · porte ändern", () => {
  it("fiche ancienne inversée : la Notiz se corrige", async () => {
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [ALT] });
    await unterkunftRepository.aendern("uk-alt", { notiz: "Schlüssel beim Nachbarn" }, "banc");
    expect((await unterkunftRepository.liste())[0].notiz).toBe("Schlüssel beim Nachbarn");
  });
  it("fiche ancienne inversée : corriger la fin la rend juste", async () => {
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [ALT] });
    await unterkunftRepository.aendern("uk-alt", { vertragsEnde: "2099-12-31" }, "banc");
    expect((await unterkunftRepository.liste())[0].vertragsEnde).toBe("2099-12-31");
  });
  it("une correction qui laisse les dates inversées est refusée, rien d'écrit", async () => {
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [{ ...ALT, vertragsEnde: "2099-12-31" }] });
    await expect(unterkunftRepository.aendern("uk-alt", { vertragsEnde: "2099-11-01" }, "banc")).rejects.toThrow("Vertragsende liegt vor dem Beginn");
    expect((await unterkunftRepository.liste())[0].vertragsEnde).toBe("2099-12-31");
  });
});
