// ROUGE VOULU : une location dont la Rückgabe est déjà bestätigt se laisse « stornieren » (onglet périmé) — à verdir par la correction dans
// src/modules/material/repository.js (mieteArchivieren, l. 3283-3289).
// ============================================================
//  PARCOURS 084 (11.11.2026) · P084-02 — LE STORNO QUI ARRIVE APRÈS LE RETOUR.
//  Mesuré au navigateur (profil Material / Lager, 1366 × 768, deux onglets) :
//  onglet A « Rückgabe bestätigen » (Minibagger, 12 Tage, 540 €) ; onglet B,
//  pas rechargé, voit encore la location ouverte et fait « Stornieren »,
//  Grund « Falsch erfasst » → toast « Mietvorgang storniert ». Le magasin
//  porte alors `status: zurueckgegeben` ET `archiv.art: storniert` : une
//  location qui a réellement couru (540 € dus au loueur) est rangée comme
//  « jamais eue » et sort de la Buchhaltung, sans que B l'apprenne.
//  L'écran ne propose « Stornieren » qu'aux locations ouvertes
//  (MaterialMiete.jsx, `offen ? "storniert" : "archiviert"`) ; la porte ne
//  le vérifie pas. Attendu : refus « Die Rückgabe ist schon bestätigt »
//  (MIETE_FEHLER.schonZurueck, déjà là), rien n'est écrit. « Archivieren »
//  d'une location rendue reste permis.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const miete = () => ({ id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Mietpark Erfunden", kontakt: null },
  baustelle: "BS Nord", beginn: "2026-10-31", rueckgabeGeplant: "2026-11-12", preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz" });
const welt = () => ({ inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], audit: [], miete: [miete()] });
const ROLLE = { wer: "Lager Erfunden", rolle: "material", schreibRechte: null };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager Erfunden", rolle: "Materialwirtschaft" });
  await sSet("state:material", welt());
});

describe("P084-02 · on ne storniert pas une location déjà rendue", () => {
  it("Rückgabe bestätigt, puis Stornieren (onglet périmé) : refusé, rien n'est écrit", async () => {
    await materialRepository.mieteRueckgabeBestaetigen({ id: "mi-1", datum: "2026-11-05", notiz: "", ...ROLLE });
    const vorher = ((await sGet("state:material", null)) || {}).miete.find((m) => m.id === "mi-1");
    expect(vorher.rueckgabeIst).toBe("2026-11-05");
    let fehler = null;
    try { await materialRepository.mieteArchivieren({ id: "mi-1", art: "storniert", grund: "Falsch erfasst", ...ROLLE }); } catch (e) { fehler = e; }
    const nachher = ((await sGet("state:material", null)) || {}).miete.find((m) => m.id === "mi-1");
    expect(fehler && fehler.message).toBe("Die Rückgabe ist schon bestätigt");
    expect(nachher.archiv || null).toBe(null);
  });
  it("témoin : « Archivieren » d'une location rendue reste permis", async () => {
    await materialRepository.mieteRueckgabeBestaetigen({ id: "mi-1", datum: "2026-11-05", notiz: "", ...ROLLE });
    await materialRepository.mieteArchivieren({ id: "mi-1", art: "archiviert", grund: "Abgerechnet", ...ROLLE });
    const nachher = ((await sGet("state:material", null)) || {}).miete.find((m) => m.id === "mi-1");
    expect(nachher.archiv.art).toBe("archiviert");
  });
});
