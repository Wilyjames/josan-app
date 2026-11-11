// ROUGE VOULU : le Verlauf et le journal AZK nomment « Lohnbüro » quiconque corrige l'AZK, règle l'AZK ou pose un Sonderfall (la Geschäftsführung y compris) — à verdir par la correction dans src/modules/lohn/azk.js:55, src/modules/lohn/azkEinstellungen.js:36, src/modules/lohn/sonderfall.js:46
// ============================================================
//  PARCOURS 068 (11.11.2026) — Geschäftsführung, zone Lohn.
//  Geste joué à l'écran (build local, monde de banc) : Lohn (automatisch) ›
//  Nachweis › Bertil Bornemann › « AZK-Korrektur (Hand) » › Korrektur buchen.
//  Obtenu : la ligne dit « Autor: Lohnbüro », le Verlauf « akteur: Lohnbüro,
//  rolle: chefin ». Attendu : le nom de la session (« P-Rolle-Chefin »).
//  Cause : `akteurVon` lit `verlaufAkteur().person` ; or `setVerlaufAkteur`
//  (src/lib/verlauf.js:200) ne garde que { name, rolle, drole, droles, maId,
//  email } — `.person` n'existe jamais, le repli « Lohnbüro » gagne toujours,
//  et aucun écran (NachweisTab.jsx:585/600, AzkEinstellungen.jsx:57/69,
//  AzkMonatsentscheid.jsx:66) ne passe `akteur`.
//  Monde inventé : « Gerda Gfprobe », « P068-MA ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { azkKorrekturRepository } = await import("../../modules/lohn/azk.js");
const { azkEinstellungenRepository } = await import("../../modules/lohn/azkEinstellungen.js");
const { sonderfallRepository } = await import("../../modules/lohn/sonderfall.js");

const GF = { name: "Gerda Gfprobe", rolle: "Geschäftsführung", drole: "chefin" };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(GF);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("PARCOURS 068 · l'auteur d'un geste de paie est la personne de la session", () => {
  it("AZK-Korrektur (Hand), sans `akteur` comme l'écran l'appelle : la ligne nomme la Geschäftsführung", async () => {
    const r = await azkKorrekturRepository.korrigieren({ maId: "p068-ma", name: "P068-MA",
      monat: "2026-11", bereich: "baustelle", stunden: 7.5, grund: "Altkonto P068" });
    expect(r.akteur).toBe("Gerda Gfprobe");
    const z = await azkKorrekturRepository.zuruecknehmen({ id: r.id, grund: "doppelt P068" });
    const alle = await azkKorrekturRepository.alle();
    expect((alle[0].zurueckgenommen || {}).akteur, JSON.stringify(z)).toBe("Gerda Gfprobe");
  });

  it("AZK-Einstellungen, sans `akteur` comme l'écran l'appelle : la ligne nomme la Geschäftsführung", async () => {
    const r = await azkEinstellungenRepository.setzen({ ziel: "p068-ma", name: "P068-MA", ab: "2026-12",
      werte: { wochenstunden: 40 }, grund: "Vertrag P068" });
    expect(r.akteur).toBe("Gerda Gfprobe");
  });

  it("Sonderfall Lohn, sans `akteur` : la marque nomme la Geschäftsführung", async () => {
    const r = await sonderfallRepository.setzen({ name: "P068-MA", datum: "2026-12-02", grund: "Kurzschicht P068" });
    expect(r.akteur).toBe("Gerda Gfprobe");
  });
});
