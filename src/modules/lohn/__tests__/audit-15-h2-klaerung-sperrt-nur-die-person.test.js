// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 15-H2 — EIN KLÄRUNGSFALL SPERRT NUR SEINE
//  PERSON, NICHT DEN GANZEN MONAT.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/15-lohn-baustelle.md, H2) :
//  `klaerungSperre({ monat })` fragte nur den Monat. Ein Streitfall bei EINEM
//  Mitarbeiter hielt die Freigabe — und damit DATEV, CSV, PDF und Excel — für
//  ALLE zurück.
//
//  Die Regel jetzt : ein Fall mit Person sperrt nur deren Freigabe (Abgleich
//  über `gleicherName`, wie überall im Lohn). Ein Fall ohne Person sperrt den
//  ganzen Monat. Kennt die Frage die Person nicht, sperrt jeder offene Fall —
//  im Zweifel geht kein Geld raus.
//
//  À BLANC : magasin en mémoire, cloches interceptées, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { lohnRepository, FREIGEGEBEN } from "../repository.js";
import { lohnKlaerungRepository, offeneFaelleFuerPerson, LOHN_KLAERUNG_KEY } from "../klaerung.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const MONAT = "2026-08";
const LILI = "P-15H2-LILI";
const MAREK = "P-15H2-MAREK";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

const frei = (mitarbeiterId, name) => lohnRepository.freigeben({
  monat: MONAT, mitarbeiterId, name, akteur: "Irina", drole: "lohn" });

const fallFuer = (name) => lohnKlaerungRepository.anlegen(
  { name, monat: MONAT, schicht: "BS-15H2 · Di", grund: "Ausfall strittig" }, "Lohnbüro");

describe("15-H2 · ein Fall sperrt nur seine Person", () => {
  it("Fall bei Lili : Marek wird freigegeben, Lili nicht", async () => {
    await fallFuer(LILI);
    expect((await frei("ma-marek", MAREK)).status).toBe(FREIGEGEBEN);
    await expect(frei("ma-lili", LILI)).rejects.toThrow(/Klärung/);
  });

  it("die Sperre nennt nur die Fälle der Person", async () => {
    await fallFuer(LILI);
    await fallFuer(MAREK);
    const s = await lohnRepository.klaerungSperre({ monat: MONAT, name: LILI });
    expect(s).toContain(LILI);
    expect(s).not.toContain(MAREK);
  });

  it("der Name wird wie überall verglichen (Groß/klein, Leerzeichen)", async () => {
    await fallFuer(LILI);
    expect(await lohnRepository.klaerungSperre({ monat: MONAT, name: `  ${LILI.toLowerCase()} ` }))
      .toContain(LILI);
  });

  it("ein Fall OHNE Person sperrt weiter den ganzen Monat", async () => {
    const alt = await sGet(LOHN_KLAERUNG_KEY, []);
    await sSet(LOHN_KLAERUNG_KEY, [...alt, { id: "f-ohne", name: "", monat: MONAT,
      grund: "Zuschlagsregel unklar", status: "Klärung erforderlich" }]);
    await expect(frei("ma-marek", MAREK)).rejects.toThrow(/Klärung/);
  });

  it("ohne Person in der Frage sperrt jeder offene Fall (im Zweifel kein Geld)", async () => {
    await fallFuer(LILI);
    expect(await lohnRepository.klaerungSperre({ monat: MONAT })).toContain(LILI);
  });

  it("`offeneFaelleFuerPerson` : reine Funktion, eine Autorität", () => {
    const l = [
      { name: LILI, monat: MONAT, status: "Klärung erforderlich" },
      { name: MAREK, monat: MONAT, status: "Klärung erforderlich" },
      { name: "", monat: MONAT, status: "Klärung erforderlich" },
      { name: LILI, monat: "2026-07", status: "Klärung erforderlich" },
      { name: LILI, monat: MONAT, status: "für Lohn freigegeben" },
    ];
    expect(offeneFaelleFuerPerson(l, MONAT, LILI).map((f) => f.name)).toEqual([LILI, ""]);
    expect(offeneFaelleFuerPerson(l, MONAT, null)).toHaveLength(3);
  });
});
