// ============================================================
//  D-1 (A.l-revue-d → A.l-f19, 11.11) — planung.js `vormerkenWeek`.
//  Une écriture fusionnée est EN VOL : `sSet` a déjà déposé dans la file, avant
//  le réseau, la semaine FUSIONNÉE (la mienne + celle du collègue). Le dernier
//  souffle redonne la semaine de l'écran (NON fusionnée) : déposée par-dessus,
//  `ausstandErledigt(key, json)` ne la retire plus à la réponse (json différent)
//  et une copie non fusionnée resterait en file, rejouée au démarrage suivant.
//  ROUGE avant : ① la file porte la semaine de l'écran. VERT après : ① le dépôt
//  fusionné reste ; ② avant le dépôt de sSet (relecture en cours) le dernier
//  souffle dépose bien ; ③ une saisie PLUS NEUVE que celle en vol se dépose.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const TAG = "07.09-13.09.26";
const KEY = "plan:week:" + TAG;

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BS-TEST";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "Kunde A" };
  const zeile = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  b.pers = [zeile()];
  return { tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
}

let ls, lager, getSperre, gesendet;
async function seite() {
  vi.resetModules();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", ls);
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  window.storage = {
    kontoId() { return "u-banc"; },
    async get(k) { if (getSperre) await getSperre; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    set(k, v) { gesendet.push({ k, v }); return new Promise(() => {}); },   // EN VOL, pour toujours
    subscribe() { return () => {}; },
  };
  const P = await import("../../data/repositories/planung.js");
  return { S, P };
}
const fileJson = () => { const o = JSON.parse(ls.getItem("ausstand:schreiben") || "{}"); return o[KEY] ? o[KEY].json : null; };
const ticks = async (n = 20) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };

beforeEach(() => {
  ls = stubLocalStorage(); ls.setItem("v2:read_from", "kv"); lager = new Map(); getSperre = null; gesendet = [];   // FLAG_KEY : le mode KV (la file de sSet)
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function vorbereitet() {
  const basis = woche();
  lager.set(KEY, JSON.stringify(packWeek(basis)));
  const ctx = await seite();
  await ctx.P.planungRepository.readWeek(TAG);              // la base de confiance
  const kollege = woche(); kollege.blocks[0].days[0].kunde = "Kunde B";   // le collègue a changé le client
  lager.set(KEY, JSON.stringify(packWeek(kollege)));
  const meine = woche(); meine.blocks[0].pers[0].perDay[0].gemeldet = "MA-ZEUGE";   // moi : la cellule
  return { ...ctx, meine };
}

describe("D-1 · le dernier souffle ne dépose pas par-dessus le dépôt de sSet en vol", () => {
  it("① dépôt fusionné déjà fait : vormerkenWeek(semaine de l'écran) le laisse tel quel", async () => {
    const { P, meine } = await vorbereitet();
    P.planungRepository.writeWeekZusammengefuehrt(TAG, meine).catch(() => {});
    await ticks();
    expect(gesendet.length, "l'écriture est partie").toBe(1);
    const vorab = fileJson();
    expect(vorab, "sSet a déposé avant le réseau").toBe(gesendet[0].v);
    expect(vorab).toContain("Kunde B");
    expect(P.planungRepository.vormerkenWeek(TAG, meine)).toBe(true);
    expect(fileJson(), "la copie fusionnée reste en file").toBe(vorab);
  });

  it("② relecture encore en cours (sSet n'a rien déposé) : le dernier souffle dépose la saisie", async () => {
    const { P, meine } = await vorbereitet();
    let los; getSperre = new Promise((r) => { los = r; });
    P.planungRepository.writeWeekZusammengefuehrt(TAG, meine).catch(() => {});
    await ticks();
    expect(gesendet.length).toBe(0);
    expect(P.planungRepository.vormerkenWeek(TAG, meine)).toBe(true);
    expect(fileJson()).toContain("MA-ZEUGE");
    los();
  });

  it("③ une saisie plus neuve que celle en vol se dépose (elle n'est partie nulle part)", async () => {
    const { P, meine } = await vorbereitet();
    P.planungRepository.writeWeekZusammengefuehrt(TAG, meine).catch(() => {});
    await ticks();
    const neuer = JSON.parse(JSON.stringify(meine)); neuer.blocks[0].days[0].uhrzeit = "06:00 - 14:00";
    expect(P.planungRepository.vormerkenWeek(TAG, neuer)).toBe(true);
    expect(fileJson()).toContain("06:00 - 14:00");
  });
});
