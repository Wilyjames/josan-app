// ============================================================
//  NUIT 21.11.2026 (M8.material) — LE STORNO D'UNE AUSGABE ATTENDAIT SA CLOCHE.
//
//  RÈGLE DU TRAIN n°1 : un geste n'attend jamais un appel annexe. `ausgabeStornieren`
//  écrit le stock, le journal, puis faisait `await materialMelden(…)` : la seule des
//  cloches du module à être ATTENDUE. `materialMelden` avale un refus, pas un silence :
//  quand le réseau ne répond pas (ni oui ni non), le Storno est ÉCRIT mais le geste ne
//  revient pas — le Lager regarde un bouton figé, et le relance.
//  « Porte muette » : la cloche ne répond jamais → le geste doit rendre quand même.
//  « Porte qui lève » : la cloche refuse → le geste rend, le Storno est écrit.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const BS = "P-Bank-Stadt";
const ETAT = () => ({
  inventar: [{ id: "art-kegel", name: "P-Bank-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 20, mindest: 1 }],
  bewegungen: [{ id: "b-1", artikelId: "art-kegel", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Lager-Bank",
    empfaenger: "P-Bank-Ali", empfaengerId: "M1", uebergabeArt: "direkt", ts: "2026-11-20T08:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});
const frist = (ms) => new Promise((r) => { setTimeout(() => r("FIGÉ"), ms); });
const storniert = async () => ((await sGet(MATERIAL_KEY, null)).bewegungen.find((b) => b.id === "b-1") || {}).storniert === true;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager-Bank", rolle: "material", drole: "material" });
  await sSet(MATERIAL_KEY, ETAT());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Material — le Storno n'attend pas sa cloche", () => {
  it("porte muette : la cloche ne répond jamais, le geste rend quand même", async () => {
    const sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([materialRepository.ausgabeStornieren("b-1", "Lager-Bank", "falsche Zeile", { rolle: "material" }), frist(1500)]);
    expect(await storniert(), "le Storno est écrit").toBe(true);
    expect(sende.mock.calls.some(([n]) => n && n.typ === "material_storno"), "la cloche est bien partie").toBe(true);
    expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    expect(r.storniert.storniert).toBe(true);
  });
  it("porte qui lève : la cloche refuse, le geste rend et le Storno reste écrit", async () => {
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => Promise.reject(new Error("42501")));
    const r = await materialRepository.ausgabeStornieren("b-1", "Lager-Bank", "falsche Zeile", { rolle: "material" });
    expect(r.storniert.storniert).toBe(true);
    expect(await storniert()).toBe(true);
  });
});
