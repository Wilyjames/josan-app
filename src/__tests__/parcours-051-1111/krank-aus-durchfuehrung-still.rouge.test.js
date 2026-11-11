// ROUGE VOULU : la Lohnbuchhaltung pose « nicht durchgeführt — Krank gemeldet » ; la Krankmeldung automatique est REFUSÉE (403 « state:antraege gehört nicht zum eigenen Schreibbereich ») et l'écran ne le dit pas — à verdir par la correction dans src/modules/durchfuehrung/repository.js (l.352, résultat de krankAusDurchfuehrung jeté) puis DurchfuehrungBoard.jsx (toast)
//
// PARCOURS 051 (11.11.2026) · profil Lohnbuchhaltung. Mesuré (build local, monde de banc) :
// Durchführung › « ✗ Nicht durchgeführt » › Grund « Krank gemeldet » › « Nicht durchgeführt
// festhalten ». Le constat s'écrit (state:durchfuehrung), puis krankAusDurchfuehrung tente
// abwesenheitTor.erfassen : le compte lohn lit state:antraege EN PART (spec « ohne » :
// recht personal.gesundheit_lesen qu'il n'a pas), donc il écrit par la porte eigen
// (app_state_eigen_schreiben_eintrag), qui refuse en 42501 une entrée d'un autre homme.
// Repli prévu : la cloche « Bitte die Krankmeldung erfassen » part chez la Verwaltung — mais
// `durchfuehrungRepository.setzen` jette le `{ angelegt:false }` rendu, aucun toast ne dit à
// la Lohnbuchhaltung que la Krankmeldung N'EXISTE PAS (ni compte, ni Lohnfortzahlung).
import { describe, it, expect, beforeEach, vi } from "vitest";

const appel = vi.hoisted(() => ({ n: 0 }));
vi.mock("../../modules/abwesenheit/ausDurchfuehrung.js", () => ({
  krankAusDurchfuehrung: async () => { appel.n++; return { angelegt: false, antrag: null }; },
}));

import { MEM, setDemo } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); appel.n = 0; });

describe("PARCOURS 051 · Durchführung « Krank gemeldet » — l'échec de la Krankmeldung se dit", () => {
  it("setzen rend à l'appelant que la Krankmeldung n'a PAS été créée", async () => {
    const r = await durchfuehrungRepository.setzen({
      tag: "09.11-15.11.26", name: "P051 Person", maId: "p051", schichtKey: "b0:t0:p1",
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "", akteur: "P-Rolle-Lohn", rolle: "lohn",
      baustelle: "BS-P051", datumLabel: "Mo 09.11.26", schichtDatum: "2026-11-09" });
    expect(appel.n, "le constat Krank doit tenter la Krankmeldung").toBe(1);
    expect(r && r.st).toBe("nicht_durchgefuehrt");
    // Aujourd'hui : le résultat de krankAusDurchfuehrung est jeté (repository.js:352).
    expect(r && r.krankmeldung, "l'appelant ne sait pas que la Krankmeldung manque").toEqual(
      expect.objectContaining({ angelegt: false }));
  });
});
