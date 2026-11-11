// ============================================================
//  PARCOURS 088-1, part dépôt (11.11.2026) — UNE LECTURE TOMBÉE PENDANT LA
//  FABRICATION NE DEVIENT PLUS UNE PIÈCE VIDE « gültig … keine Vorgänge ».
//
//  entrée → avant → après :
//   · pendant `zusammenstellen`, une lecture tombe (réseau qui répond mal,
//     navigateur « en ligne » ; lib/leseFehler.js la note)
//       AVANT : la pièce se bâtit, vide, et se dit valable
//       APRÈS : refus « Nicht gelesen: <clé> — ohne diese Daten wird keine Dokumentation erstellt. »
//   · témoin : sans lecture tombée, la même pièce se bâtit
//   · une lecture tombée AVANT la fabrication (ancienne, sans rapport) ne bloque pas
//  Le banc au navigateur du parcours (src/__tests__/parcours-088-1111) reste sur sa branche.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";

// La lecture du Verlauf est le premier acte de `zusammenstellen` : c'est là qu'on fait tomber une lecture,
// exactement comme `sGet` la note (lib/storage.js : `leseFehlerMelden(key, e)` puis la valeur de repli).
const faellt = { key: null };
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const m = await orig();
  return { ...m, verlaufListe: async (...a) => { if (faellt.key) leseFehlerMelden(faellt.key, Object.assign(new Error("Failed to fetch"), { status: 0 })); return m.verlaufListe(...a); } };
});
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { isoDay } from "../../../lib/dates.js";
import { dokumentationRepository } from "../repository.js";

const aufruf = () => dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum: isoDay(new Date()), drole: "chefin", akteur: "P-088 Bank" });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null); _leseFehlerVergessen(); faellt.key = null; });

describe("parcours 088-1 · zusammenstellen regarde les lectures tombées", () => {
  it("témoin sain : la pièce se bâtit", async () => {
    const r = await aufruf();
    expect(r && r.dok).toBeTruthy();
  });
  it("une lecture tombée PENDANT la fabrication : refus nommé, aucune pièce", async () => {
    faellt.key = "state:monatsabschluss";
    let meldung = null, r = null;
    try { r = await aufruf(); } catch (e) { meldung = String(e && e.message); }
    expect(r, "aucune pièce").toBeNull();
    expect(meldung).toBe("Nicht gelesen: state:monatsabschluss — ohne diese Daten wird keine Dokumentation erstellt.");
  });
  it("une lecture tombée AVANT (ancienne) ne bloque pas la pièce d'aujourd'hui", async () => {
    const spion = vi.spyOn(Date, "now").mockReturnValue(Date.now() - 60000);
    leseFehlerMelden("state:irgendwas", new Error("alt"));
    spion.mockRestore();
    const r = await aufruf();
    expect(r && r.dok).toBeTruthy();
  });
});
