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
const anfragen = [];   // une entrée par requête au serveur : 1 par readWeek seul, 1 par lot de wochenLesen (lot J, 11.11.2026)
const TAGS = [];
vi.mock("../../data/repositories/planung.js", async (orig) => {
  const m = await orig();
  const woche = (tag) => { gelesen.push(tag); const t = TAGS.find((x) => x.tag === tag); return t ? { tag, monday: t.monday, blocks: [] } : null; };
  return { ...m, planungRepository: { ...m.planungRepository,
    listWeeks: async () => TAGS.map((t) => t.tag),
    readWeek: async (tag) => { anfragen.push(1); return woche(tag); } },
    // La porte groupée (planung.js#wochenLesen) est doublée aussi : sinon ses lectures passent par le
    // planungRepository interne du module et le banc compte 0 (faux vert des it.fails, train 32b).
    wochenLesen: async (tags) => { anfragen.push((tags || []).length); return (tags || []).map(woche); } };
});

import { MEM, setDemo } from "../../lib/storage.js";
import { weekTagFor } from "../../lib/dates.js";
import { dokumentationRepository } from "../../modules/dokumentation/repository.js";

const WOCHEN = 104;   // deux ans de plan
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gelesen.length = 0; anfragen.length = 0; TAGS.length = 0;
  const start = new Date(2024, 10, 18);   // un lundi
  for (let i = 0; i < WOCHEN; i++) { const m = new Date(start); m.setDate(m.getDate() + i * 7); TAGS.push({ tag: weekTagFor(m), monday: m.toISOString() }); }
});
const zaehlen = () => ({ lectures: gelesen.length, semaines: new Set(gelesen).size, requetes: anfragen.length });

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
  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné en CONSTAT DÉCLARÉ. Décision du propriétaire (M2, 12.11
  // 13:48Z, bus …msoo, passation/A/DECISIONS.md) : le Wirtschaftsbuch GARDE la lecture de toutes les semaines, comme
  // l'écran Kosten & Erlöse (repository.js, LESER.statistik) — borner à la période changerait ses chiffres. Même
  // valeur, l'assertion reste ; la lecture groupée par lots de 60 (test « PR-verw-l-02 » plus bas) en borne le coût.
  it("S-CHANTIER pd-08 (a), constat déclaré (décision M2 du 12.11) : le livre statistik d'une semaine lit tout l'index du plan, PAS moins de la moitié", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "woche", datum: "2026-11-02", drole: "statistiker", akteur: "Erfundener Stat", jetzt: new Date("2026-11-11T08:00:00") });
    expect(zaehlen().semaines).not.toBeLessThan(WOCHEN / 2);
  }, 120000);
  it("S-CHANTIER pd-08 / PR-verw-l-02 (lot J, 11.11.2026) : plus une requête par semaine — lots de 60 au plus (planung.js#wochenLesen)", async () => {
    const jetzt = new Date("2026-11-11T08:00:00");
    await dokumentationRepository.zusammenstellen({ abteilungId: "einsatzleitung", art: "woche", datum: "2026-11-02", drole: "einsatzleiter", akteur: "Erfundener EL", jetzt });
    const el = zaehlen(); gelesen.length = 0; anfragen.length = 0;
    expect(el.requetes, `einsatzleitung : ${JSON.stringify(el)}`).toBeLessThanOrEqual(Math.ceil(el.semaines / 60));
    await dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "woche", datum: "2026-11-02", drole: "statistiker", akteur: "Erfundener Stat", jetzt });
    const st = zaehlen(); gelesen.length = 0; anfragen.length = 0;
    expect(st.requetes, `statistik : ${JSON.stringify(st)}`).toBeLessThanOrEqual(Math.ceil(WOCHEN / 60));
    await dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "woche", datum: "2026-11-02", drole: "master", akteur: "Erfundener Master", jetzt });
    const un = zaehlen();
    expect(un.requetes, `unternehmen : ${JSON.stringify(un)}`).toBeLessThan(un.semaines / 10);
  }, 120000);
  // zéro rouge ④ (12.11, M1.ba-13) : constat RÉÉCRIT, déclaré (verdict M2 15:05Z, …lh3g). Mesure d'AVANT (prod @ed7fbec01e) :
  // lectures > semaines (les mêmes semaines relues Abteilung après Abteilung). Le correctif (dokumentation/repository.js,
  // fin : mitWochenMerk) lit chaque semaine une fois pendant la composition ; l'assertion reste, avec la valeur d'après.
  it("constat : le Unternehmensbuch d'UNE semaine — lectures totales ÉGALES aux semaines distinctes (avant S-CHANTIER pd-08 b : relues par Abteilung)", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "woche", datum: "2026-11-02", drole: "master", akteur: "Erfundener Master", jetzt: new Date("2026-11-11T08:00:00") });
    const r = zaehlen();
    console.log("[pd-08] unternehmen, 1 semaine :", JSON.stringify(r), "rapport ×" + (r.lectures / Math.max(1, r.semaines)).toFixed(1));
    expect(r.lectures).toBe(r.semaines);
  }, 120000);
  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné — le correctif est là (même nom, même assertion).
  it("S-CHANTIER pd-08 : le Unternehmensbuch lit chaque semaine du plan une seule fois", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "unternehmen", art: "woche", datum: "2026-11-02", drole: "master", akteur: "Erfundener Master", jetzt: new Date("2026-11-11T08:00:00") });
    const r = zaehlen();
    expect(r.lectures).toBe(r.semaines);
  }, 120000);
});
