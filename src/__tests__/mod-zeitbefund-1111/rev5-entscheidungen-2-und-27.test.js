// ============================================================
//  rev-zeitbefund 1111 · ⑤ — DÉCISIONS n° 2 et n° 27 (coordinateur, sur ordre
//  de le propriétaire, 11.11).
//   n° 2  seuil de vraisemblance 14 h : au-delà l'app DEMANDE, elle ne bloque
//         pas ; le même seuil pour la vue du Sakra (et la porte ne refuse
//         jamais la saisie du Sakra / Mitarbeiter : elle reste « offen ») ;
//   D1    le nom d'équipe se compare sans casse (porte alignée sur l'écran) ;
//   D3    le Sakra ne remet pas « noch offen » une présence que l'Einsatzleitung
//         a qualifiée ; sa propre Meldung, il peut la reprendre.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { sakraFehler, SAKRA_FREMDES_TEAM, SAKRA_HEBT_QUALIFIZIERUNG_NICHT_AUF, IST_PLAUSIBEL_MAX_MINUTEN } from "../../modules/zeitbefund/logic.js";
import { istRueckfrage } from "../../modules/zeitbefund/zeiterfassung.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const WOCHE = "05.10-11.10.26", TAG = "2026-10-05";
const ORT = { weekTag: WOCHE, bi: 0, d: 0, pi: 0 };
const K = eKey(WOCHE, 0, 0, 0);
const PERSON = { name: "Rolf Erfunden" };
const melden = (status, team = "Nord Baustelle") => zeitbefundRepository.melden({ sid: "sid-rev5", tag: TAG, person: PERSON, ort: ORT,
  status, melderTeam: team, schichtTeam: "Nord Baustelle", heute: TAG, melder: "Sakra Erfunden", rolle: "mitarbeiter" });
const qualifizieren = (status, grund) => zeitbefundRepository.qualifizieren({ sid: "sid-rev5", tag: TAG, person: PERSON, ort: ORT,
  status, grund, akteur: "Einsatzleitung Erfunden", rolle: "einsatzleiter" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => n);
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); });

describe("D1 — l'équipe se compare sans casse", () => {
  it("« köln hbf » et « Köln Hbf » sont la même équipe ; une autre équipe reste refusée", () => {
    expect(sakraFehler({ melderTeam: "köln hbf", schichtTeam: "Köln Hbf" })).toBe("");
    expect(sakraFehler({ melderTeam: "Köln Hbf", schichtTeam: "Köln Süd" })).toBe(SAKRA_FREMDES_TEAM);
  });
  it("la porte laisse passer la Meldung du Sakra écrite en minuscules", async () => {
    await melden("abwesend", "nord baustelle");
    expect((await sGet("state:anwesen", {}))[K]).toMatchObject({ st: "abwesend" });
  });
});

describe("D3 — le Sakra ne rouvre pas une qualification de l'Einsatzleitung", () => {
  it("abwesend · krank (Einsatzleitung) → Sakra « offen » : refusé, le motif reste", async () => {
    await qualifizieren("abwesend", "krank");
    await expect(melden("offen")).rejects.toThrow(SAKRA_HEBT_QUALIFIZIERUNG_NICHT_AUF);
    expect((await sGet("state:anwesen", {}))[K]).toMatchObject({ st: "abwesend", grund: "krank" });
  });
  it("anwesend (Einsatzleitung, sans motif) → Sakra « offen » : refusé aussi", async () => {
    await qualifizieren("anwesend", "");
    await expect(melden("offen")).rejects.toThrow(SAKRA_HEBT_QUALIFIZIERUNG_NICHT_AUF);
    expect((await sGet("state:anwesen", {}))[K]).toMatchObject({ st: "anwesend" });
  });
  it("contre-épreuve : sa PROPRE Meldung, le Sakra la reprend", async () => {
    await melden("abwesend");
    await melden("offen");
    expect((await sGet("state:anwesen", {}))[K]).toBeUndefined();
  });
});

describe("n° 2 — 14 h : l'app demande, elle ne bloque pas, pour toutes les vues", () => {
  it("le seuil est 14 h, une constante", () => { expect(IST_PLAUSIBEL_MAX_MINUTEN).toBe(840); });
  it("la question ne dépend ni du profil ni de la vue : le geste la pose aussi chez le Sakra", () => {
    expect(istRueckfrage({ von: "07:00", bis: "15:00" }, "06:00", "21:00")).toMatch(/mehr als 14 Std/);
    const src = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    const geste = src.slice(src.indexOf("const istSetzen = (z, von, bis)"), src.indexOf("const istFreigeben"));
    expect(geste.indexOf("istRueckfrage(z.plan, von, bis)")).toBeLessThan(geste.indexOf('sicht === "sakra"'));
  });
  it("la porte ne refuse pas la saisie longue du Mitarbeiter : elle reste « offen », non payée", async () => {
    setVerlaufAkteur({ name: "Rolf Erfunden", drole: "mitarbeiter" });
    const r = await zeitbefundRepository.istSetzen({ sid: "sid-rev5", tag: TAG, person: PERSON, ort: ORT,
      von: "06:00", bis: "21:00", abgleich: "offen", planNetto: 450, akteur: "Rolf Erfunden", rolle: "mitarbeiter", kanal: "sakra" }).catch((e) => e);
    // sans semaine posée, la porte du Mitarbeiter refuse pour une autre raison (case non à lui) — jamais pour le seuil
    expect(String((r && r.message) || "")).not.toMatch(/14 Std/);
  });
});
