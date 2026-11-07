// AUDIT-KOSTEN K17 — unterkunftVertragRepository.aendern (unterkunft/repository.js:1451-1466) laisse
// passer `status: "Storniert"` : vertragPatchMonate (monatsTore.js:183-198) ne demande le verrou que
// pour « Beendet ». Le loyer d'un mois CLOS (sollKostenMonat → 0 pour un contrat storniert) disparaît.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../lib/storage.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../modules/unterkunft/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { sollKostenMonat } from "../modules/unterkunft/logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
afterEach(() => vi.restoreAllMocks());

describe("K17 Vertrag storniert par le crayon", () => {
  it("passer un bail à « Storniert » par aendern est refusé quand un mois couvert est clos", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Test", ort: "Speyer", plaetze: 4 }, "Dispo");
    const uid = (u && u.id) || u;
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: uid, partner: "Vermieter X", von: "2026-01-01", bis: "2026-12-31", betrag: 900, nebenkosten: 0 }, "Dispo");
    const vid = (v && v.id) || v;
    const haus = (await unterkunftRepository.liste()).find((x) => x.id === uid);
    const vorher = sollKostenMonat(haus, await unterkunftVertragRepository.liste(), "2026-01");
    expect(vorher, "témoin : janvier porte 900 €").toBe(900);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-01");
    vi.spyOn(abschlussRepository, "list").mockImplementation(async () => ({ "2026-01": { abgerechnet: true } }));
    let refus = null;
    try { await unterkunftVertragRepository.aendern(vid, { status: "Storniert" }, "Dispo"); } catch (e) { refus = e.message; }
    const nachher = sollKostenMonat(haus, await unterkunftVertragRepository.liste(), "2026-01");
    expect(nachher, `ROUGE : janvier clos passe de 900 € à ${nachher} € (refus : ${refus})`).toBe(900);
  });
});
