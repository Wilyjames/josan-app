// ROUGE VOULU : PR-verw-l-02 — Dokumentation « Einsatzleitung » lit TOUTES les semaines de plan:index, une par une et l'une après l'autre (readWeek dans une boucle for…await), même pour un document d'une seule semaine. À verdir dans src/modules/dokumentation/repository.js:131-138 (ne lire que les semaines de la période, ou d'un coup par planung.js#wochenLesen) ; propriétaire : M1.c-projekte.
// ============================================================
//  PROFILS-1111 · verw-l (M2.p-verw-l, 11.11.2026) — LENTEUR, N+1.
//
//  LE CODE (src/modules/dokumentation/repository.js) :
//      const tags = leer(await planungRepository.listWeeks());
//      for (const tag of tags) { … week = await planungRepository.readWeek(tag, { basis: false }); … }
//  puis seulement le tri par date (`imZeitraum(datum, spanne)`). En mode tables, readWeek fait
//  deux requêtes par semaine (rpc plan_woche_lesen + KV plan:week:<tag>, planung.js:891-).
//  Le monde du banc a 25 semaines : 25 lectures l'une après l'autre (50 requêtes) pour un
//  document d'une semaine ; à 150 ms d'aller-retour, ≈ 7,5 s d'attente de réseau pur.
//  La porte groupée existe : src/data/repositories/planung.js#wochenLesen (une requête).
//
//  CE BANC COMPTE DES APPELS, PAS DU TEMPS : 30 semaines dans l'index, un document d'UNE
//  semaine → au plus 3 lectures unitaires (la semaine et ses deux voisines). Aujourd'hui : 30.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const appels = { readWeek: [], wochenLesen: [] };
const pad = (n) => String(n).padStart(2, "0");
const tagVon = (m) => { const so = new Date(m.getTime() + 6 * 86400000); return `${pad(m.getDate())}.${pad(m.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`; };
const MONTAGE = Array.from({ length: 30 }, (_, i) => new Date(2026, 3, 20 + 7 * i));   // 20.04.2026 … 09.11.2026
const TAGS = MONTAGE.map(tagVon);
const woche = (tag) => ({ tag, monday: MONTAGE[TAGS.indexOf(tag)].toISOString(), blocks: [] });

vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: {
    listWeeks: async () => TAGS,
    readWeek: async (tag) => { appels.readWeek.push(tag); return woche(tag); },
  },
  wochenLesen: async (tags) => { appels.wochenLesen.push(tags); return tags.map(woche); },
}));

beforeEach(() => { appels.readWeek.length = 0; appels.wochenLesen.length = 0; });

describe("PR-verw-l-02 · Dokumentation Einsatzleitung : pas une lecture par semaine de tout l'index", () => {
  it("témoin : le collecteur répond pour une période d'une semaine (sections rendues)", async () => {
    const { faktenFuer } = await import("../../modules/dokumentation/repository.js");
    const r = await faktenFuer("einsatzleitung", { von: "2026-11-02", bis: "2026-11-08" });
    expect(Array.isArray(r) ? r.length : Object.keys(r || {}).length).toBeGreaterThan(0);
  });
  it("ROUGE : un document d'UNE semaine ne lit pas, une par une, les 30 semaines de l'index", async () => {
    const { faktenFuer } = await import("../../modules/dokumentation/repository.js");
    await faktenFuer("einsatzleitung", { von: "2026-11-02", bis: "2026-11-08" });
    expect(appels.readWeek.length, `readWeek appelé ${appels.readWeek.length} fois pour une période d'une semaine (index : ${TAGS.length} semaines)`).toBeLessThanOrEqual(3);
  });
});
