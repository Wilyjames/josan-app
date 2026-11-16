// ============================================================
//  QCM C8 · Inhaber 30.10.2026 — « Qui peut supprimer un chantier partout ? »
//  a) « Droit séparé, donné aux mêmes profils qu'aujourd'hui, puis vous ajustez ».
//  ROT AUF DER BASIS : darfKaskade fragt istAdmin (sonder.vollzugriff) — kein
//  eigenes Recht, `KASKADE_RECHT` fehlt, eine Tabellen-Zeile wirkt nicht.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { darfKaskade, KASKADE_RECHT } from "../../lib/baustelleCascade.js";
import { istAdmin } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";

const SAAT = [
  { rolle: "administrator", permission: "sonder.vollzugriff" }, { rolle: "geschaeftsfuehrung", permission: "sonder.vollzugriff" },
  { rolle: "administrator", permission: "sonder.baustelle_ueberall_loeschen" }, { rolle: "geschaeftsfuehrung", permission: "sonder.baustelle_ueberall_loeschen" },
];
afterEach(() => setRechteZeilen([]));

describe("C8 · Baustelle überall löschen = eigenes Recht", () => {
  it("das Recht hat einen Namen und steht im Katalog, Standard = heute (master, chefin)", () => {
    expect(KASKADE_RECHT).toBe("sonder.baustelle_ueberall_loeschen");
    expect(standardRollen(KASKADE_RECHT)).toEqual(["master", "chefin"]);
  });
  it("Standard : dieselben Profile wie heute", () => {
    for (const r of ["master", "chefin"]) expect(darfKaskade(r).ok, r).toBe(true);
    for (const r of ["einsatzleiter", "teamleiter", "qm", "lohn"]) expect(darfKaskade(r).ok, r).toBe(false);
  });
  it("einstellbar : dem Teamleiter gegeben, darf er — ohne voller Zugriff", () => {
    setRechteZeilen([...SAAT, { rolle: "teamleiter", permission: KASKADE_RECHT }]);
    expect(istAdmin("teamleiter")).toBe(false);
    expect(darfKaskade("teamleiter")).toEqual({ ok: true, geprueft: true, grund: null });
  });
  it("getrennt : der GF entzogen, behält sie voller Zugriff, löscht aber nicht mehr überall", () => {
    setRechteZeilen(SAAT.filter((z) => !(z.rolle === "geschaeftsfuehrung" && z.permission === KASKADE_RECHT)));
    expect(istAdmin("chefin")).toBe(true);
    expect(darfKaskade("chefin").ok).toBe(false);
  });
  // HOTFIX 06.11.2026 (audit prod, H1.1) : un rôle inconnu n'est plus un passe-droit — refus, nommé.
  //  La cascade juge l'appelant muet sur le rôle de la SESSION (lib/baustelleCascade.js, `kaskadeRolle`).
  it("ein nicht erklärtes Profil wird abgelehnt (benannt) — Hotfix 06.11.2026, H1.1", () => {
    expect(darfKaskade(null)).toEqual({ ok: false, geprueft: false, grund: "rolle_nicht_erklaert" });
  });
});
