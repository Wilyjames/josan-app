// AUDIT 1111 · aup-uk-05 — Zuordnung.aendern (unterkunft/repository.js) n'a pas la
// garde zuordnungDoppel que Zuordnung.anlegen a (AUD-D12-002) : un crayon fait
// d'une ligne la copie d'une autre (même maison, Baustelle, von, bis), et
// zuordnungenOhneDoppel la fait ensuite disparaître des comptes.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftZuordnungRepository, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";
import { zuordnungDoppel } from "../../modules/unterkunft/logic.js";

beforeEach(() => {
  setDemo(true);
  MEM[UNTERKUNFT_KEY] = { unterkuenfte: [{ id: "h", name: "Haus Test", plaetze: 6, belegungen: [], zahlungen: [] }] };
  MEM[UNTERKUNFT_ZUORDNUNG_KEY] = { zuordnungen: [
    { id: "z1", unterkunftId: "h", baustelle: "Baustelle Test", von: "2026-11-01", bis: "2026-11-15", geplant: 2, quelle: "einsatzplanung" },
    { id: "z2", unterkunftId: "h", baustelle: "Baustelle Test", von: "2026-11-01", bis: "2026-11-20", geplant: 3, quelle: "einsatzplanung" }] };
});

describe("aup-uk-05 · changer une Zuordnung ne crée pas de copie", () => {
  it("z2 ramenée au 15.11 = copie de z1 : refusée comme à la création", async () => {
    let refus = null;
    try { await unterkunftZuordnungRepository.aendern("z2", { bis: "2026-11-15" }, "Test"); } catch (e) { refus = e; }
    const liste = MEM[UNTERKUNFT_ZUORDNUNG_KEY].zuordnungen;
    expect(refus, "accepté sans un mot").not.toBe(null);
    expect(zuordnungDoppel(liste)).toEqual([]);
  });
});
