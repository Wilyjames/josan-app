// ============================================================
//  M3 c3ox (29.11.2026) — LE « HEUTE » DES DÉMOS DU TAGESBERICHT EST LE JOUR DE BERLIN.
//  Données inventées. Les quatre démos prenaient le jour UTC (`new Date().toISOString().slice(0, 10)`) :
//  entre 00:00 et 01:00 (hiver) ou 02:00 (été) à Berlin, elles rendaient la VEILLE.
//   · uebergabe.js:149            — `lesen()` de la démo D4, champ `heute`
//   · repository.js:438           — lernenRepository.annehmen, `gueltig_ab` par défaut
//   · uebergabeQuittung.js:165    — quittungen() / rueckgabeLesen(), champ `heute`
//   · zielgespraechRepository.js:49 — lesen() / uebersicht(), champ `heute`
//  Rouge sur 3cfd9a20df, vert sur la pointe.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const Z = vi.hoisted(() => ({ demo: true }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; } }));

import { uebergabeRepository, _demoUebergabeZuruecksetzen } from "../uebergabe.js";
import { quittungRepository, rueckgabeRepository, _demoQuittungZuruecksetzen } from "../uebergabeQuittung.js";
import { zielgespraechRepository, _demoZielgespraechZuruecksetzen } from "../zielgespraechRepository.js";
import { lernenRepository, _demoLernenZuruecksetzen } from "../repository.js";

// [instant UTC posé sur l'horloge, jour attendu à Berlin]
const FAELLE = [
  ["hiver, 00:30 à Berlin (23:30Z la veille)", "2026-11-29T23:30:00Z", "2026-11-30"],
  ["été, 01:30 à Berlin (23:30Z la veille)", "2026-07-14T23:30:00Z", "2026-07-15"],
  ["bascule du 25.10, 00:30 CEST (22:30Z la veille)", "2026-10-24T22:30:00Z", "2026-10-25"],
  ["bascule du 25.10, 23:30 CET (22:30Z le même jour)", "2026-10-25T22:30:00Z", "2026-10-25"],
  ["témoin, midi à Berlin", "2026-11-29T11:00:00Z", "2026-11-29"],
];

let n = 0;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  _demoUebergabeZuruecksetzen(); _demoQuittungZuruecksetzen(); _demoZielgespraechZuruecksetzen(); _demoLernenZuruecksetzen();
});
afterEach(() => { vi.useRealTimers(); });

describe.each(FAELLE)("%s", (_name, instant, tag) => {
  beforeEach(() => { vi.setSystemTime(new Date(instant)); });

  it("uebergabe.js : la démo lesen() rend heute = le jour de Berlin", async () => {
    const r = await uebergabeRepository.lesen();
    expect(r.heute).toBe(tag);
  });

  it("uebergabeQuittung.js : quittungen() et rueckgabeLesen() rendent heute = le jour de Berlin", async () => {
    expect((await quittungRepository.lesen()).heute).toBe(tag);
    expect((await rueckgabeRepository.lesen()).heute).toBe(tag);
  });

  it("zielgespraechRepository.js : lesen() et uebersicht() rendent heute = le jour de Berlin", async () => {
    expect((await zielgespraechRepository.lesen()).heute).toBe(tag);
    expect((await zielgespraechRepository.uebersicht()).heute).toBe(tag);
  });

  it("repository.js : un thème accepté sans date est gültig ab le jour de Berlin", async () => {
    n += 1;
    const r = await lernenRepository.annehmen({ funktion_id: "disposition", schluessel: "k" + n, titel: "Rückrufe bündeln" });
    expect(r.fehler).toBeUndefined();
    expect(r.gueltig_ab).toBe(tag);
  });
});

describe("repository.js : un jour donné reste ce jour", () => {
  it("gueltig_ab « 2026-12-01 » passé à 00:30 Berlin reste le 01.12", async () => {
    vi.setSystemTime(new Date("2026-11-29T23:30:00Z"));
    const r = await lernenRepository.annehmen({ funktion_id: "disposition", schluessel: "tagx", titel: "Ablage prüfen", gueltig_ab: "2026-12-01" });
    expect(r.fehler).toBeUndefined();
    expect(r.gueltig_ab).toBe("2026-12-01");
  });
});
