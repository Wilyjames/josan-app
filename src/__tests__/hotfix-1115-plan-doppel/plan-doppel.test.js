// ============================================================
//  HOTFIX 15.11 « Plan-Woche nicht übernommen » (M4 gkor, 05:48Z) — planung.js
//  Un SEUL client envoie DEUX écritures de la même semaine à 42 ms d'écart ;
//  les deux partent avec les MÊMES empreintes lues (`_gelesen`) ; le serveur
//  (compare-and-swap par Kasten) accepte la 1re et refuse la 2e
//  `kasten_geaendert` — « von jemand anderem geändert », alors que c'est lui.
//  ROUGE avant : la 2e écriture est refusée. VERT après : une seule écriture
//  EN VOL par semaine ; la suivante attend et part sur les empreintes NOUVELLES
//  rendues par la première. Le serveur ici est un double : CAS par empreinte ;
//  il répond kv:"server" comme la prod (schreib_zeile.plan_week = ein) : pas de kvKopie.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const srv = vi.hoisted(() => ({ aufrufe: [], woche: null, hash: "h0", n: 0, imFlug: 0, maxImFlug: 0, beimErsten: null }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      srv.aufrufe.push({ nom, args });
      if (nom === "plan_woche_lesen") return { data: { woche: srv.woche, gelesen: { struktur: "s1", bloecke: [srv.hash] }, version: srv.n }, error: null };
      if (nom === "plan_woche_schreiben" || nom === "plan_woche_schreiben_zeile") {
        srv.imFlug++; srv.maxImFlug = Math.max(srv.maxImFlug, srv.imFlug);
        if (srv.beimErsten) { const f = srv.beimErsten; srv.beimErsten = null; f(); }   // la 2e part PENDANT que la 1re vole (les 42 ms de la prod)
        await new Promise((r) => setTimeout(r, 30));   // le réseau : les deux écritures se chevauchent
        srv.imFlug--;
        const gelesen = args.p_gelesen && args.p_gelesen.bloecke ? args.p_gelesen.bloecke[0] : null;
        const neu = JSON.stringify(args.p_woche);
        if (neu === JSON.stringify(srv.woche)) return { data: { ok: true, kv: "server", version: srv.n, geschrieben: [], woche: srv.woche, gelesen: { struktur: "s1", bloecke: [srv.hash] } }, error: null };
        if (gelesen !== srv.hash) return { data: { ok: false, code: "kasten_geaendert", kaesten: [0], gelesen: { struktur: "s1", bloecke: [srv.hash] } }, error: null };
        srv.n++; srv.woche = args.p_woche; srv.hash = "h" + srv.n;
        return { data: { ok: true, kv: "server", version: srv.n, geschrieben: [0], woche: srv.woche, gelesen: { struktur: "s1", bloecke: [srv.hash] } }, error: null };
      }
      return { data: null, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY } from "../../data/repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";
import { planZusammenfuehren } from "../../lib/planMerge.js";

const TAG = "09.11-15.11.26";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 15:00", kunde: "DB Netz" }));
  return { tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  srv.aufrufe = []; srv.woche = packWeek(woche()); srv.hash = "h0"; srv.n = 0; srv.imFlug = 0; srv.maxImFlug = 0; srv.beimErsten = null;
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

// Deux écritures : la 1re part, la 2e part quand la 1re est AU SERVEUR (en vol). NB : deux import()
// SIMULTANÉS d'un module simulé rendent le VRAI module à vitest (mesuré : « window is not defined ») ;
// partir pendant le vol est la situation de la prod ET évite cet artefact de l'outil.
function zweimal(erste, zweite) {
  let p2 = null;
  srv.beimErsten = () => { p2 = zweite(); };
  const p1 = erste();
  const fertig = p1.catch(() => {}).then(() => (p2 ? p2.catch(() => {}) : null));
  return fertig.then(() => Promise.allSettled([p1, p2 || Promise.reject(new Error("2e jamais partie"))]));
}
const schreibAufrufe = () => srv.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom));

describe("HOTFIX 15.11 plan-doppel · un client, deux écritures de la même semaine", () => {
  it("① deux writeWeek en parallèle (2e = 1re + une frappe de plus) : les deux passent, le serveur garde la dernière", async () => {
    const gelesen = await planungRepository.readWeek(TAG);
    const w1 = JSON.parse(JSON.stringify(gelesen)); w1.blocks[0].days[0].uhrzeit = "06:00 - 14:00";
    const w2 = JSON.parse(JSON.stringify(w1)); w2.blocks[0].days[1].uhrzeit = "06:00 - 14:00";
    const r = await zweimal(() => planungRepository.writeWeek(TAG, w1), () => planungRepository.writeWeek(TAG, w2));
    expect(r.map((x) => (x.status === "rejected" ? x.reason && x.reason.code : x.status))).toEqual(["fulfilled", "fulfilled"]);
    const w = unpackWeek(srv.woche);
    expect(w.blocks[0].days[0].uhrzeit).toBe("06:00 - 14:00");
    expect(w.blocks[0].days[1].uhrzeit).toBe("06:00 - 14:00");
  });
  it("② jamais deux écritures de la même semaine EN VOL en même temps", async () => {
    const gelesen = await planungRepository.readWeek(TAG);
    const w1 = JSON.parse(JSON.stringify(gelesen)); w1.blocks[0].days[0].kunde = "Treffpunkt Nord";
    const w2 = JSON.parse(JSON.stringify(w1)); w2.blocks[0].days[1].kunde = "Treffpunkt Nord";
    await zweimal(() => planungRepository.writeWeek(TAG, w1), () => planungRepository.writeWeek(TAG, w2));
    expect(schreibAufrufe().length).toBeGreaterThanOrEqual(2);
    expect(srv.maxImFlug).toBe(1);
  });
  it("③ même valeur deux fois (double départ identique) : aucune erreur, une seule écriture effective", async () => {
    const gelesen = await planungRepository.readWeek(TAG);
    const w1 = JSON.parse(JSON.stringify(gelesen)); w1.blocks[0].days[2].kunde = "Treffpunkt Süd";
    const r = await zweimal(() => planungRepository.writeWeek(TAG, w1), () => planungRepository.writeWeek(TAG, JSON.parse(JSON.stringify(w1))));
    expect(r.map((x) => x.status)).toEqual(["fulfilled", "fulfilled"]);
    expect(srv.n).toBe(1);
  });
  it("④ l'écriture fusionnée de la file ET un writeWeek direct en même temps : aucune n'est refusée", async () => {
    const gelesen = await planungRepository.readWeek(TAG);
    const w1 = JSON.parse(JSON.stringify(gelesen)); w1.blocks[0].days[3].uhrzeit = "05:00 - 13:00";
    const w2 = JSON.parse(JSON.stringify(w1)); w2.blocks[0].days[4].uhrzeit = "05:00 - 13:00";
    const r = await zweimal(() => planungRepository.writeWeekZusammengefuehrt(TAG, w1), () => planungRepository.writeWeek(TAG, w2));
    expect(r.map((x) => x.status)).toEqual(["fulfilled", "fulfilled"]);
    const w = unpackWeek(srv.woche);
    expect(w.blocks[0].days[4].uhrzeit).toBe("05:00 - 13:00");
  });
  it("⑤ la fusion : un champ mis à la MÊME valeur des deux côtés n'est pas un conflit (planMerge.js werteFusion)", () => {
    const basis = woche();
    const meins = JSON.parse(JSON.stringify(basis)); meins.blocks[0].days[0].kunde = "Treffpunkt Nord"; meins.blocks[0].days[1].uhrzeit = "06:00 - 14:00";
    const server = JSON.parse(JSON.stringify(basis)); server.blocks[0].days[0].kunde = "Treffpunkt Nord";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].days[0].kunde).toBe("Treffpunkt Nord");
    expect(r.ergebnis.blocks[0].days[1].uhrzeit).toBe("06:00 - 14:00");
  });
});
