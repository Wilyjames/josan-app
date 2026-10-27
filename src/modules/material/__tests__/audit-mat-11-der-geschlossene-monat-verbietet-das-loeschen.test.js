// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°11 — LES DEUX SUPPRESSIONS DU JOURNAL
//  IGNORAIENT LE MOIS CLOS.
//
//  LE SCÉNARIO : une Ausgabe de septembre ; septembre est clos et payé. Un
//  administrateur retire la ligne (`bewegungLoeschen`) ou vide tout le
//  journal (`bewegungenLeeren`) : les deux portes écrivaient sans demander,
//  et la valeur du stock d'un mois déjà payé changeait en silence.
//  `inventarLoeschen` refuse depuis R1-14 pour chaque mois touché ; toutes
//  les portes de correction lisent `monatSperrePruefen`. Ces deux-là, non.
//
//  LA RÈGLE : même verrou, même phrase (« Monat … ist geschlossen »), pour
//  CHAQUE mois que la suppression touche.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-MONAT";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});
afterEach(() => { vi.restoreAllMocks(); });

async function sol() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Kabeltrommel",
    kategorie: "werkzeug", einheit: "Stück", bestand: 5, mindest: 0, preis: 89 });
  return materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 1,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
}

describe("Audit n°11 · un mois clos ne se réécrit pas par une suppression", () => {
  it("bewegungLoeschen refuse dans un mois clos, et la ligne reste", async () => {
    const b = await sol();
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.bewegungLoeschen(b.id, "Nadja Lager", "Tippfehler"))
      .rejects.toThrow(/ist geschlossen/);
    expect((await materialRepository.uebersicht()).bewegungen.map((x) => x.id)).toContain(b.id);
  });

  it("bewegungenLeeren refuse dans un mois clos, et le journal reste", async () => {
    await sol();
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.bewegungenLeeren("Nadja Lager", "Neustart"))
      .rejects.toThrow(/ist geschlossen/);
    expect((await materialRepository.uebersicht()).bewegungen).toHaveLength(1);
  });

  it("témoin : mois ouvert, les deux suppressions passent comme avant", async () => {
    const b = await sol();
    await materialRepository.bewegungLoeschen(b.id, "Nadja Lager", "Tippfehler");
    expect((await materialRepository.uebersicht()).bewegungen).toHaveLength(0);
    await sol();
    expect((await materialRepository.bewegungenLeeren("Nadja Lager", "Neustart")).anzahl).toBe(1);
  });
});
