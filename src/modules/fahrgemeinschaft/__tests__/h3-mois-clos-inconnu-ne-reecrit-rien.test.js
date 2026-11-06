// ============================================================
//  H3 (fahrgemeinschaft) — LE VERROU DU MOIS CLOS ÉTAIT OUVERT DEVANT
//  L'INCONNU, ET LES ÉCRIVAINS AUTOMATIQUES RÉÉCRIVAIENT TOUTE LA CLÉ.
//
//  `monatGeschlossen` rendait `false` quand `abschlussRepository
//  .istGeschlossen` levait. Or deux chemins écrivent SANS geste humain :
//  `aktualitaetPruefen` (lancé par un useEffect à l'ouverture de l'écran
//  FG) et `stornoKaskade` (lancé par l'annulation d'une Schicht). Un magasin
//  de clôture muet suffisait pour qu'une FG d'un mois payé change de statut
//  et que `state:fahrgemeinschaften` soit réécrite en entier.
//
//  Attendu (fail-closed) : pour ces écrivains de fond, un mois INCONNU
//  (lecture levée, ou lecture de `state:monatsabschluss` tombée) vaut un
//  mois clos — on n'écrit rien, la FG reste telle quelle. De même, une
//  lecture tombée de `state:fahrgemeinschaften` elle-même n'autorise aucune
//  réécriture de la clé entière.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY } from "../repository.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";

const TAG = "2026-08-10", BS = "Frankfurt West";
const FG = () => ({
  datum: TAG, baustelle: BS, uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno" }, { maId: "ma-c", name: "Carlo" }],
});
const planOhneFahrer = [{ name: "Bruno" }, { name: "Carlo" }];
const stornoPlan = ["Anton", "Bruno", "Carlo"].map((name) => ({ name, baustelle: BS,
  status: name === "Anton" ? "Storniert" : "Geplant" }));
const status = async () => (await sGet(FAHRGN_KEY, {})).fahrgemeinschaften[0].status;

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _leseFehlerVergessen(); });

describe("H3 — le mois inconnu vaut un mois clos pour les écrivains de fond", () => {
  it("aktualitaetPruefen : istGeschlossen lève → la FG reste « Bestätigt », la clé n'est pas réécrite", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    const avant = JSON.stringify(MEM[FAHRGN_KEY]);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValue(new Error("Magasin muet"));
    const befunde = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG,
      eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    expect(befunde).toEqual([]);
    expect(await status()).toBe("Bestätigt");
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(avant);
  });

  it("stornoKaskade : istGeschlossen lève → rien n'est écrit", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    const avant = JSON.stringify(MEM[FAHRGN_KEY]);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValue(new Error("Magasin muet"));
    const w = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: stornoPlan }, "EL");
    expect(w).toEqual([]);
    expect(await status()).toBe("Bestätigt");
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(avant);
  });

  it("la lecture de la clôture est tombée (repli {} → « offen ») : aucun des deux n'écrit", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    const avant = JSON.stringify(MEM[FAHRGN_KEY]);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(false);
    leseFehlerMelden(ABSCHLUSS_KEY, Object.assign(new Error("timeout"), { status: 408 }));
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG,
      eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: stornoPlan }, "EL");
    expect(await status()).toBe("Bestätigt");
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(avant);
  });

  it("la lecture de state:fahrgemeinschaften est tombée : pas de réécriture de la clé entière", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    const avant = JSON.stringify(MEM[FAHRGN_KEY]);
    leseFehlerMelden(FAHRGN_KEY, Object.assign(new Error("timeout"), { status: 408 }));
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG,
      eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: stornoPlan }, "EL");
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(avant);
  });

  it("témoin : mois connu ouvert, lectures saines → le constat écrit comme avant", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    const befunde = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG,
      eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    expect(befunde.length).toBe(1);
    expect(await status()).toBe("Problem");
  });

  it("témoin : un geste humain n'est pas refusé par l'inconnu (la porte reste celle d'avant)", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValue(new Error("Magasin muet"));
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Beendet", "EL", "Schicht vorbei");
    expect(await status()).toBe("Beendet");
  });
});
