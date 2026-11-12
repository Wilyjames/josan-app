// BANC (vert sur la prod 145305cc56, la faute est corrigée) : « Planzeiten übernehmen » écrit une Ist-Zeit pour une Schicht À VENIR — à verdir par la correction dans src/modules/zeitbefund/repository.js (`kastenNachPlan`, l. 1129-1131)
// ============================================================
//  PARCOURS 022 (11.11.2026) · Einsatzleiter · Leistungsnachweise et heures.
//
//  GESTE JOUÉ (build de prod local, monde de banc PGlite, Playwright,
//  1366×768, horloge du poste : mercredi 11.11.2026, 02:19 Berlin) :
//  Kommunikation › Durchführung › 🕐 Zeiterfassung › KW 46 › Karlsruhe Gbf,
//  kasten « 15.11.2026 » (dimanche, dans 4 jours) › « Planzeiten übernehmen »
//  › « Übernehmen » → « Übernommen: 1 » ; `state:ist` porte 06:00–14:00 pour
//  une personne (erfunden) qui n'a pas encore travaillé.
//
//  La porte de la saisie à la main refuse ce jour (`istPlausibelPruefen`,
//  IST_IN_DER_ZUKUNFT, P092-1 — « eine Ist-Zeit wird erst ab dem Schichttag
//  erfasst ») ; la reprise en masse du plan passe à côté de cette garde
//  (elle ne vérifie que le mois clos et « schon erfasst »).
//  ATTENDU : la ligne future est SAUTÉE avec son motif (comme « schon
//  erfasst »), rien n'est écrit ; l'écran le dit déjà (« Übersprungen: … »).
//
//  CORRECTION PROPOSÉE (repository.js, nombre de lignes inchangé) :
//   l. 1129 `const v = clean(z.von), b = clean(z.bis);` →
//     `const v = clean(z.von), b = clean(z.bis); const zt = String(z.tag || "").slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(zt) && zt > heuteIso()) { uebersprungen.push({ name: clean(z.person && z.person.name), grund: tt(IST_IN_DER_ZUKUNFT) }); continue; }`
//   (`heuteIso`, `tt` et IST_IN_DER_ZUKUNFT sont déjà importés l. 61).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const WOCHE = "09.11-15.11.26";
const eintrag = (tag, d) => ({ sid: "sid-p022-np-" + tag, tag, person: { name: "Muster, Erika (erfunden)" },
  ort: { weekTag: WOCHE, bi: 0, d, pi: 0 }, von: "06:00", bis: "14:00", planNetto: 450 });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-11T01:19:00.000Z"));   // mercredi 11.11.2026, 02:19 à Berlin
});
afterEach(() => { vi.useRealTimers(); });

const nachPlan = (e) => zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege: [e],
  akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });

describe("PARCOURS 022 · P022-3 · pas de « nach Plan » pour un jour à venir", () => {
  it("dimanche 15.11, vu du mercredi 11.11 : sautée avec motif, rien dans state:ist", async () => {
    const r = await nachPlan(eintrag("2026-11-15", 6));
    expect(r.anzahl, "aucune Ist-Zeit future posée").toBe(0);
    expect((r.uebersprungen || []).map((u) => u.grund).join(" "), "le saut est nommé").toMatch(/noch nicht/i);
    expect((await sGet("state:ist", {}))[eKey(WOCHE, 0, 6, 0)]).toBeUndefined();
  });

  it("témoin : le lundi 09.11 (passé) se reprend du plan", async () => {
    const r = await nachPlan(eintrag("2026-11-09", 0));
    expect(r.anzahl).toBe(1);
    expect((await sGet("state:ist", {}))[eKey(WOCHE, 0, 0, 0)]).toMatchObject({ von: "06:00", bis: "14:00" });
  });
});
