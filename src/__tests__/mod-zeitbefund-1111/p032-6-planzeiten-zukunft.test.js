// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : « Planzeiten übernehmen » pose la Ist-Zeit d'une Schicht qui n'a pas encore eu lieu — à verdir par la correction dans src/modules/zeitbefund/repository.js (kastenNachPlan, l.1131-1136)
// ============================================================
//  PARCOURS 032 · Disposition (LN-Management) · 11.11.2026.
//
//  Geste joué (build local, monde de banc, mercredi 11.11.2026) :
//  Leistungsnachweise › Abrechnung & Belege › Präsenz › Zeiterfassung ›
//  BÜ Wiesloch, vendredi 13.11.2026 › « Planzeiten übernehmen » › « Übernehmen ».
//  Toast « Übernommen: 1 » ; `state:ist` porte 22:00–06:00 pour une Schicht
//  dans deux jours (« ±0:00 », Vorschlag 7 h 30). Si la Schicht est ensuite
//  annulée ou changée, la case reste « schon erfasst » et bloque la reprise.
//
//  Même règle que P092-1 (`istSetzen` doit refuser un jour futur) et que
//  « Situation bestätigen » (`NOCH_NICHT_BEGONNEN`) : MAIS `kastenNachPlan`
//  est une AUTRE porte (repository.js:1115) qui n'appelle pas `istSetzen`.
//  La correction de P092-1 seule laisserait ce chemin ouvert.
//
//  Témoin : la veille (10.11) la reprise passe. Fixtures inventées, mémoire.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { emptyBlock } from "../../lib/woche.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "09.11-15.11.26";
const MONTAG_D = new Date(2026, 10, 9).toISOString();
function woche() {
  const b = emptyBlock();
  b.titles[1] = "P032-Baustelle"; b.titles[4] = "P032-Baustelle";
  for (const d of [1, 4]) b.days[d] = { ...b.days[d], uhrzeit: "22:00-06:00", kunde: "Fwd", anr: "A-P032" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ([1, 4].includes(d)
    ? { funktion: "325 BÜP", gemeldet: "P-Ria Probe", abgerechnet: "", auto: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const W = woche();
const eintrag = (d, iso) => ({ sid: W.blocks[0].days[d].sid, tag: iso, ort: { weekTag: TAG, bi: 0, d, pi: 0 },
  person: { name: "P-Ria Probe" }, von: "22:00", bis: "06:00", planNetto: 450 });
const nachPlan = (d, iso) => zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege: [eintrag(d, iso)],
  akteur: "P-LN-Management (erfunden)", rolle: "lnb" });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-11T10:00:00+01:00"));   // mercredi 11.11.2026, Berlin
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "P-LN-Management (erfunden)", drole: "lnb" }); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, W);
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("P032-6 — « Planzeiten übernehmen » ne pose rien pour une Schicht à venir", () => {
  it("témoin : mardi 10.11 (passé) → la reprise passe", async () => {
    const r = await nachPlan(1, "2026-11-10");
    expect(r.anzahl).toBe(1);
    expect((await sGet("state:ist", {}))[eKey(TAG, 0, 1, 0)]).toMatchObject({ von: "22:00", bis: "06:00" });
  });

  it("vendredi 13.11 (dans deux jours) → rien n'est écrit, le saut est nommé", async () => {
    let r = null, fehler = null;
    try { r = await nachPlan(4, "2026-11-13"); } catch (e) { fehler = e; }
    const I = (await sGet("state:ist", {})) || {};
    expect(I[eKey(TAG, 0, 4, 0)], "Ist posée pour une Schicht qui n'a pas eu lieu").toBeUndefined();
    if (!fehler) {
      expect(r.anzahl).toBe(0);
      expect(r.uebersprungen.map((u) => u.grund).join(" ")).toMatch(/noch nicht/i);
    }
  });
});
