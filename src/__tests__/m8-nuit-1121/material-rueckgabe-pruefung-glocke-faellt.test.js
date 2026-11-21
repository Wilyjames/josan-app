// ============================================================
//  NUIT 21.11.2026 (M8.material) — « MATERIAL-RÜCKGABE PRÜFEN » RESTAIT AU BUREAU APRÈS LA DÉCISION.
//
//  Le Mitarbeiter dépose une Rückgabe avec photo : cloche « Material-Rückgabe prüfen … Foto prüfen und
//  freigeben » à dispo:material, SANS id. Le Lager décide (Freigabe ou Ablehnung) : rien ne retirait la
//  demande. Chaque collègue du Lager la gardait « à faire », pour une Rückgabe déjà tranchée.
//  Clé NEUVE `material:rueckgabe_pruefung_glocke_1121`, AUS par défaut (le lot RETIRE une cloche visible) :
//   · AUS : l'app d'aujourd'hui — cloche sans id propre, jamais retirée ;
//   · AN  : la cloche porte l'id de SA Rückgabe (mat-rg-pruefung:<id>) et la décision la retire, sans
//           jamais l'attendre (règle du train n°1 : porte muette, porte qui lève).
//  Backend KV réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { notificationsRepository, _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const KLE = "material:rueckgabe_pruefung_glocke_1121";
const LAGER = { art: "dispo", drole: "material", name: "Lager-Bank" };
const BS = "P-Bank-Stadt";
const ETAT = () => ({
  inventar: [{ id: "art-kegel", name: "P-Bank-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 20, mindest: 1 }],
  bewegungen: [{ id: "b-1", artikelId: "art-kegel", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Lager-Bank",
    empfaenger: "P-Bank-Ali", empfaengerId: "M1", uebergabeArt: "direkt", ts: "2026-11-20T08:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});
const still = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => { setImmediate(r); }); };
const einreichen = (menge = 2) => materialRepository.rueckgabeEinreichen({ artikelId: "art-kegel", baustelle: BS, menge, maId: "M1", maName: "P-Bank-Ali", fotoId: "foto-" + menge });
const entscheiden = (id, status) => materialRepository.rueckgabeEntscheiden({ id, status, wer: "Lager-Bank", notiz: status === "abgelehnt" ? "Foto unscharf" : null, rolle: "material" });
const pruefen = async () => (await _kvBackend.list(LAGER)).filter((n) => n.typ === "material_rueckgabe_pruefung");
const status = async (id) => ((await sGet(MATERIAL_KEY, null)).rueckgaben.find((r) => r.id === id) || {}).status;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager-Bank", rolle: "material", drole: "material" });
  await sSet(MATERIAL_KEY, ETAT());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("NUIT 21.11 · Material — la demande « Rückgabe prüfen » tombe à la décision", () => {
  it("clé AUS : l'app d'aujourd'hui — la cloche n'a pas d'id propre et reste après la décision", async () => {
    _readFromFuerBank(null);
    const r = await einreichen(); await still();
    const vor = await pruefen();
    expect(vor).toHaveLength(1);
    expect(String(vor[0].id)).toMatch(/^nx-/);
    await entscheiden(r.id, "akzeptiert"); await still();
    expect(await pruefen()).toHaveLength(1);
  });
  it.each([["absente", null], ["vide", { [KLE]: "" }], ["« aus »", { [KLE]: "aus" }], ["« ein »", { [KLE]: "ein" }], ["true (booléen)", { [KLE]: true }], ["« AN » en majuscules", { [KLE]: "AN" }]])(
    "témoin des cartes — clé %s : AUS (pas d'id, rien n'est retiré)", async (_nom, karte) => {
      _readFromFuerBank(karte);
      const r = await einreichen(); await still();
      expect(String((await pruefen())[0].id)).toMatch(/^nx-/);
      await entscheiden(r.id, "akzeptiert"); await still();
      expect(await pruefen()).toHaveLength(1);
    });
  it("témoin des cartes — seule la valeur « an » allume", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = await einreichen(); await still();
    expect((await pruefen())[0].id).toBe(`mat-rg-pruefung:${r.id}`);
  });
  it("clé AN : la cloche porte l'id de sa Rückgabe ; la Freigabe la retire, l'autre demande reste", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const a = await einreichen(1); await still();
    const b = await einreichen(2); await still();
    expect((await pruefen()).map((n) => n.id).sort()).toEqual([`mat-rg-pruefung:${a.id}`, `mat-rg-pruefung:${b.id}`].sort());
    expect((await pruefen())[0]).toMatchObject({ titel: "Material-Rückgabe prüfen", prioritaet: "wichtig" });
    await entscheiden(a.id, "akzeptiert"); await still();
    expect((await pruefen()).map((n) => n.id)).toEqual([`mat-rg-pruefung:${b.id}`]);
  });
  it("clé AN : l'Ablehnung la retire aussi", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const a = await einreichen(); await still();
    await entscheiden(a.id, "abgelehnt"); await still();
    expect(await pruefen()).toHaveLength(0);
  });
  it("clé AN, porte muette puis porte qui lève : la décision n'attend pas le retrait et reste écrite", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const a = await einreichen(1); await still();
    const b = await einreichen(2); await still();
    const weg = vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementationOnce(() => new Promise(() => {}))
      .mockImplementationOnce(() => Promise.reject(new Error("42501")));
    const r = await Promise.race([entscheiden(a.id, "akzeptiert"), new Promise((x) => { setTimeout(() => x("FIGÉ"), 1500); })]);
    expect(r).not.toBe("FIGÉ");
    expect(await status(a.id)).toBe("akzeptiert");
    await entscheiden(b.id, "abgelehnt"); await still();
    expect(await status(b.id)).toBe("abgelehnt");
    expect(weg.mock.calls.map(([id]) => id)).toEqual([`mat-rg-pruefung:${a.id}`, `mat-rg-pruefung:${b.id}`]);
  });
});
