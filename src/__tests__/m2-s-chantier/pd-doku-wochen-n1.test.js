// ============================================================
//  M2.s-chantier (11.11.2026) — DOKUMENTATION, côté app : combien de semaines
//  du plan (une lecture serveur `plan:week:<tag>` chacune) un livre lit-il ?
//  Constat pd-08 : statistikLesen (repository.js:773-775) lit TOUTES les
//  semaines de l'index, une par une, quelle que soit la période ; le
//  Unternehmensbuch relit les mêmes semaines Abteilung après Abteilung.
//  Sans base : la porte du plan est doublée et COMPTE. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const gelesen = [];
const TAGS = [];
vi.mock("../../data/repositories/planung.js", async (orig) => {
  const m = await orig();
  return { ...m, planungRepository: { ...m.planungRepository,
    listWeeks: async () => TAGS.map((t) => t.tag),
    readWeek: async (tag) => { gelesen.push(tag); const t = TAGS.find((x) => x.tag === tag); return t ? { tag, monday: t.monday, blocks: [] } : null; } } };
});

import { MEM, setDemo } from "../../lib/storage.js";
import { weekTagFor } from "../../lib/dates.js";
import { dokumentationRepository } from "../../modules/dokumentation/repository.js";

const WOCHEN = 104;   // deux ans de plan
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gelesen.length = 0; TAGS.length = 0;
  const start = new Date(2024, 10, 18);   // un lundi
  for (let i = 0; i < WOCHEN; i++) { const m = new Date(start); m.setDate(m.getDate() + i * 7); TAGS.push({ tag: weekTagFor(m), monday: m.toISOString() }); }
});
const zaehlen = () => ({ lectures: gelesen.length, semaines: new Set(gelesen).size });

describe("pd-08 · lectures de semaines par livre (index de 104 semaines, livre d'UNE semaine)", () => {
  it("témoin : le Bautagebuch (einsatzleitung, une semaine) borne sa lecture par la période (wochenLesen)", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "einsatzleitung", art: "woche", datum: "2026-11-02", drole: "einsatzleiter", akteur: "Erfundener EL", jetzt: new Date("2026-11-11T08:00:00") });
    const r = zaehlen();
    console.log("[pd-08] einsatzleitung, 1 semaine :", JSON.stringify(r));
    expect(r.semaines).toBeLessThan(WOCHEN / 2);
  }, 120000);
  it("constat : le Wirtschaftsbuch (statistik) d'UNE semaine lit les 104 semaines de l'index, une lecture chacune", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "woche", datum: "2026-11-02", drole: "statistiker", akteur: "Erfundener Stat", jetzt: new Date("2026-11-11T08:00:00") });
    const r = zaehlen();
    console.log("[pd-08] statistik, 1 semaine :", JSON.stringify(r));
    expect(r.semaines).toBe(WOCHEN);
    expect(r.lectures).toBeGreaterThanOrEqual(WOCHEN);
  }, 120000);
  it.fails("S-CHANTIER pd-08 : un livre d'une semaine ne lit pas tout l'index du plan (statistik)", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "woche", datum: "2026-11-02", drole: "statistiker", akteur: "Erfundener Stat", jetzt: new Date("2026-11-11T08:00:00") });
    expect(zaehlen().semaines).toBeLessThan(WOCHEN / 2);
  }, 120000);
  it("constat : le Unternehmensbuch d'UNE semaine — lectures totales contre semaines distinctes (les mêmes semaines relues par Abteilung)", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "woche", datum: "2026-11-02", drole: "master", akteur: "Erfundener Master", jetzt: new Date("2026-11-11T08:00:00") });
    const r = zaehlen();
    console.log("[pd-08] unternehmen, 1 semaine :", JSON.stringify(r), "rapport ×" + (r.lectures / Math.max(1, r.semaines)).toFixed(1));
    expect(r.lectures).toBeGreaterThan(r.semaines);
  }, 120000);
  it.fails("S-CHANTIER pd-08 : le Unternehmensbuch lit chaque semaine du plan une seule fois", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "woche", datum: "2026-11-02", drole: "master", akteur: "Erfundener Master", jetzt: new Date("2026-11-11T08:00:00") });
    const r = zaehlen();
    expect(r.lectures).toBe(r.semaines);
  }, 120000);
});
