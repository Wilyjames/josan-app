// ROUGE VOULU : un Mietvorgang ouvert en « Bearbeiten » dans un 2e onglet (ou par une 2e personne) écrase en silence
// la modification faite entre-temps (prix 600 → 700 → de nouveau 600, toast « Mietvorgang gespeichert ») — à verdir
// par la correction dans src/modules/material/repository.js (mieteSpeichern, l. 3198-3234 : `{ ...alt, ...n }` sans
// contrôle de version) et src/modules/material/mieteGesten.js (entwurfAus, l. 26-36 : le brouillon ne porte pas
// l'état lu `geaendertAm`).
// ============================================================
//  PARCOURS 064 (11.11.2026) · P064-02 — DEUX FENÊTRES, UN LOYER.
//  Mesuré à l'écran (Geschäftsführung, 1366 × 768, vrai build, monde PGlite) :
//  onglet 2 « ✎ Bearbeiten » sur « Minibagger » (600 €/Woche) ; onglet 1 même
//  geste, prix 700, « Speichern » ; onglet 2 tape une Notiz, « Speichern » →
//  « Mietvorgang gespeichert », magasin : preis 600, notiz posée, Verlauf
//  « geaendert, geaendert ». Le loyer décidé dans l'onglet 1 a disparu sans
//  qu'aucun des deux écrans ne le dise. Même chemin pour deux personnes.
//  Le juge est la porte du repository (magasin DÉMO, sans réseau). Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { entwurfAus } from "../../modules/material/mieteGesten.js";

const RECHT = { rolle: "chefin", schreibRechte: null };
const daten = (x = {}) => ({ bezeichnung: "Minibagger 1,7 t", menge: "1", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-11-02", rueckgabeGeplant: "2026-11-20", preisArt: "woche", preis: "600", nebenkosten: [], ...x });
const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
const speichern = (entwurf) => materialRepository.mieteSpeichern({ daten: entwurf, wer: "Erfunden Chefin", ...RECHT });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T09:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Erfunden Chefin", rolle: "Geschäftsführung", drole: "chefin" });
});
afterEach(() => { vi.useRealTimers(); });

describe("P064-02 · un brouillon périmé n'efface pas la modification d'un autre", () => {
  it("onglet 2 (ouvert avant) enregistre sa Notiz : le prix 700 de l'onglet 1 reste — ou l'onglet 2 est refusé", async () => {
    const a = await speichern(daten());
    const fenster2 = entwurfAus(await lesen(a.id));                       // onglet 2 ouvre « Bearbeiten »
    vi.setSystemTime(new Date("2026-11-11T09:01:00Z"));
    await speichern({ ...entwurfAus(await lesen(a.id)), preis: "700" });   // onglet 1 : nouveau loyer
    vi.setSystemTime(new Date("2026-11-11T09:02:00Z"));
    let refus = null;
    try { await speichern({ ...fenster2, notiz: "Fahrer informiert" }); } catch (e) { refus = e; }
    const m = await lesen(a.id);
    // Attendu : soit la porte refuse (« inzwischen geändert — neu öffnen »), soit elle garde le prix d'un autre.
    expect({ preis: m.preis, verloren: !refus && m.preis !== 700 }).toEqual({ preis: 700, verloren: false });
  });
  it("témoin : un seul onglet modifie deux fois de suite, les deux passent", async () => {
    const a = await speichern(daten());
    await speichern({ ...entwurfAus(await lesen(a.id)), preis: "700" });
    vi.setSystemTime(new Date("2026-11-11T09:05:00Z"));
    await speichern({ ...entwurfAus(await lesen(a.id)), notiz: "Fahrer informiert" });
    expect(await lesen(a.id)).toMatchObject({ preis: 700, notiz: "Fahrer informiert" });
  });
});
