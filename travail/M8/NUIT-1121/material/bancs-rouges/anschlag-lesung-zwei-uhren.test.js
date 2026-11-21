// ============================================================
//  NUIT 21.11.2026 (M8.material) — DÉFAUT NON CORRIGÉ, BANC ROUGE (magasin de démonstration, vitest seul).
//  SCHWARZES BRETT : « gelesen & verstanden ✓ » NE PREND PAS quand l'appareil du Mitarbeiter retarde
//  sur celui du bureau.
//  La signature vaut si son instant est APRÈS le dernier changement de fond (logic.js `lesungGueltig` :
//  String(wann) > String(inhaltGeaendertAm)). Les deux instants viennent de DEUX horloges d'appareils :
//  `inhaltGeaendertAm` de celui qui corrige (repository.js `aendern`, new Date()), `wann` de celui qui
//  signe (repository.js `alsGelesen`, new Date()). Bureau en avance de 3 min (ou téléphone en retard) :
//  pendant 3 min, chaque « gelesen & verstanden ✓ » est écrit, n'est pas compté, le bouton revient,
//  aucun mot — et la cloche « Anschlag geändert » est déjà retirée (hooks.js `alsGelesen`).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { setDemo, MEM } from "../../lib/storage.js";
import { anschlaegeRepository } from "../../modules/anschlaege/repository.js";
import { hatGueltigGelesen } from "../../modules/anschlaege/logic.js";

const BUERO = { von: "P-Bank Leitung", vonRolle: "einsatzleiter" };
const T0 = Date.parse("2026-11-23T08:00:00.000Z");
const stand = async (id) => ({ a: ((await anschlaegeRepository.list()).items || []).find((x) => x.id === id), les: await anschlaegeRepository.lesungen() });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); setDemo(false); });

describe("NUIT 21.11 · Brett — la signature et le changement se datent à deux horloges", () => {
  it("témoin : horloges d'accord, la signature posée 1 min après la correction compte", async () => {
    vi.setSystemTime(T0);
    const { anschlag } = await anschlaegeRepository.erstellen({ titel: "P-Bank Treffpunkt", text: "Tor 1", zielgruppe: "alle", ...BUERO });
    vi.setSystemTime(T0 + 10 * 60000);
    await anschlaegeRepository.aendern({ id: anschlag.id, text: "Tor 2", grund: "Tor geändert", ...BUERO });
    vi.setSystemTime(T0 + 11 * 60000);
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "m-anna" });
    const s = await stand(anschlag.id);
    expect(hatGueltigGelesen(s.a, s.les, "m-anna")).toBe(true);
  });
  it("ROUGE : le PC du bureau avance de 3 min — le Mitarbeiter lit le NOUVEAU texte 1 min après et signe : sa signature doit compter", async () => {
    vi.setSystemTime(T0);
    const { anschlag } = await anschlaegeRepository.erstellen({ titel: "P-Bank Treffpunkt", text: "Tor 1", zielgruppe: "alle", ...BUERO });
    vi.setSystemTime(T0 + 10 * 60000 + 3 * 60000);          // l'horloge du bureau : 08:13 pour 08:10 vraies
    await anschlaegeRepository.aendern({ id: anschlag.id, text: "Tor 2", grund: "Tor geändert", ...BUERO });
    vi.setSystemTime(T0 + 11 * 60000);                       // l'horloge (juste) du téléphone : 08:11
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "m-anna" });
    const s = await stand(anschlag.id);
    expect(s.a.text).toBe("Tor 2");
    expect(s.les[anschlag.id]["m-anna"], "la signature EST écrite").toBeTruthy();
    expect(hatGueltigGelesen(s.a, s.les, "m-anna"), "écrite, mais pas comptée : le bouton revient, sans un mot").toBe(true);
  });
});
