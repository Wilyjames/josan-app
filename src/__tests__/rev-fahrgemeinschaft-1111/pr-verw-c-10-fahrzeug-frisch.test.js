// ============================================================
//  PR-verw-c-10 — repris du banc rouge de m2/p-verw-c-1111 @728102bc87, assertions inchangées ; VERT après parcFrisch (repository.js).
//  Collision : la garde « le véhicule doit pouvoir rouler AU MOMENT de valider » juge la liste de l'ÉCRAN.
//
//  ① L'écran de A charge le parc : fz-a « verfuegbar ».
//  ② Le Fuhrpark (B) passe fz-a en « werkstatt » (state:fuhrpark relu par tous).
//  ③ A confirme la Fahrgemeinschaft avec fz-a, `daten.fahrzeuge` = sa liste d'avant ②.
//  Obtenu : « Bestätigt ». Attendu : refus « Fahrzeug ist in der Werkstatt — … » (le refus que A reçoit
//  s'il recharge l'écran : témoin ci-dessous).
//
//  Cause : src/modules/fahrgemeinschaft/repository.js:789 (`fahrzeugPruefen(fg.fahrzeugId, daten.fahrzeuge)`)
//  et :80-86 — la liste de l'appelant, jamais `state:fuhrpark` relu dans la section.
//  À verdir : dans `bestaetigen`, relire le véhicule par `sGet(FUHRPARK_KEY)` (ou `frischGelesen`) et juger
//  `fahrzeugEinsatzFehler` sur la fiche relue ; la liste de l'écran ne sert plus qu'à l'affichage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

function stubWelt() {
  const lager = new Map(); const ver = new Map();
  const teamSpeicher = { kontoId: () => "k1", sitzungBeenden() {},
    async get(k) { return lager.has(k) ? { value: lager.get(k), version: ver.get(k) || 1, da: true } : null; },
    async set(k, v, erw) {
      if (erw && erw.v != null && lager.has(k) && erw.v !== (ver.get(k) || 1)) { const f = new Error("Kollision"); f.kollision = true; throw f; }
      lager.set(k, v); ver.set(k, (ver.get(k) || 1) + 1); return { version: ver.get(k) }; },
    subscribe() { return () => {}; } };
  return { lager, ver, teamSpeicher };
}
function stubLS() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; }
const FZ = (status) => ({ id: "fz-a", kennzeichen: "DA-AB 1", typ: "PKW", status, sitzplaetze: 5 });
const FG = (o = {}) => ({ datum: "2026-08-10", baustelle: "Frankfurt West", uhrzeit: "07:00",
  fahrer: { maId: "ma-a", name: "Anton" }, fahrzeugId: "fz-a", fahrzeugArt: "dienst", kennzeichen: "DA-AB 1", plaetze: 4,
  mitfahrer: [{ maId: "ma-b", name: "Bruno", umweg: 4 }], kmReferenz: 264, kmFahrgemeinschaft: 92, kmErsparnis: 172, liter: 14.6, betrag: 26.32,
  score: { summe: 50, stufe: "Gut geeignet", punkte: [] }, ...o });

describe("PR-verw-c-10 · Fahrgemeinschaft validée sur la liste de véhicules de l'écran", () => {
  let welt, S, repo, FUHRPARK_KEY;
  beforeEach(async () => {
    welt = stubWelt(); vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLS()); vi.resetModules();
    S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = welt.teamSpeicher;
    repo = await import("../../modules/fahrgemeinschaft/repository.js");
    ({ FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js"));
    for (const n of ["warn", "info", "error"]) vi.spyOn(console, n).mockImplementation(() => {});
    welt.lager.set(repo.FAHRGN_KEY, JSON.stringify({ fahrgemeinschaften: [] }));
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("témoin : avec la liste à jour, la Werkstatt est refusée", async () => {
    welt.lager.set(FUHRPARK_KEY, JSON.stringify({ fahrzeuge: [FZ("werkstatt")] }));
    await expect(repo.fahrgemeinschaftenRepository.bestaetigen({ ...FG(), fahrzeuge: [FZ("werkstatt")] }, "EL-A")).rejects.toThrow(/Werkstatt/);
  });

  it("liste de l'écran périmée : le véhicule passé en Werkstatt entre-temps est refusé", async () => {
    const listeEcran = [FZ("verfuegbar")];                                                     // ①
    welt.lager.set(FUHRPARK_KEY, JSON.stringify({ fahrzeuge: [FZ("werkstatt")] }));            // ②
    let erg = null, fehler = null;
    try { erg = await repo.fahrgemeinschaftenRepository.bestaetigen({ ...FG(), fahrzeuge: listeEcran }, "EL-A"); } catch (e) { fehler = e; } // ③
    const gespeichert = JSON.parse(welt.lager.get(repo.FAHRGN_KEY)).fahrgemeinschaften.filter((x) => x.status === "Bestätigt").length;
    expect({ status: erg && erg.status, gespeichert, fehler: fehler ? String(fehler.message).slice(0, 60) : null },
      "mesuré aujourd'hui : status « Bestätigt », 1 FG enregistrée, aucun refus")
      .toEqual({ status: null, gespeichert: 0, fehler: expect.stringMatching(/Werkstatt/) });
  });
});
