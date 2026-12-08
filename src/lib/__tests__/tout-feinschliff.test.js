// TOUT-FEINSCHLIFF (#36 6499222536, hinweise a et b de PRÜFER-13) :
//  a) canal `tabellen_rt` vivant → le filet de 2 min n'invalide plus chat,
//     chat-unread, notifications ; canal coupé → il les invalide de nouveau ;
//  b) environ toutes les 30 min, un tour COMPLET (horloges en retard > 10 min).
// MOTIF ALLUMAGE 08.12.2026 (M3) : `perf:sichtbar_ruhe` (A2) est AN en prod — ce banc pose la clé AN et décrit le retour
// au premier plan tel qu'il est désormais : moins de 60 s après la dernière salve, rien n'est relu ; au-delà, tout est relu.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { versionsTout, VERSIONS_TOUT_VOLL_MS, SICHTBAR_RUHE_MS } from "../versionsTout.js";
import { aenderungsAbgleich } from "../echtzeitAbgleich.js";

const ECHTZEIT = ["chat", "chat-unread", "notifications"];

function welt({ status = "SUBSCRIBED", ruhe = true } = {}) {
  const zeilen = [{ key: "state:dokumente", version: 7, updated_at: "2026-10-29T10:00:00Z" }];
  const w = { status, uhr: Date.parse("2026-10-29T10:00:00Z"), voll: 0, inv: [] };
  w.tick = versionsTout({
    storage: { aenderungenSeit: async () => zeilen.map((z) => ({ ...z })) },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => { if (!c || !c.key) w.voll++; },
    invalidieren: (r) => w.inv.push(r),
    echtzeitVerbunden: () => w.status === "SUBSCRIBED",
    jetztMs: () => w.uhr,
    sichtbarRuhe: () => ruhe,   // perf:sichtbar_ruhe, AN en prod depuis le 08.12
  });
  return w;
}

describe("TOUT-FEINSCHLIFF a · chat/chat-unread/notifications hors du filet tant que leur temps réel vit", () => {
  it("temps réel vivant → 0 invalidation de ces racines au tour de 2 min, les autres racines restent", async () => {
    const w = welt();
    await w.tick(); w.inv.length = 0;
    await w.tick();
    for (const r of ECHTZEIT) expect(w.inv).not.toContain(r);
    for (const r of ["bestaetigung", "kraftstoff", "fuhrpark"]) expect(w.inv).toContain(r);
  });
  it("temps réel coupé (ou inconnu) → elles sont de nouveau relues", async () => {
    for (const status of ["CHANNEL_ERROR", "CLOSED", null]) {
      const w = welt({ status });
      await w.tick(); w.inv.length = 0;
      await w.tick();
      for (const r of ECHTZEIT) expect(w.inv).toContain(r);
    }
  });
  it("retour au premier plan (clé AN) : moins de 60 s après la dernière salve, rien n'est relu ; après 60 s, tout est relu même canal vivant", async () => {
    const w = welt();
    await w.tick(); w.inv.length = 0;
    w.uhr += SICHTBAR_RUHE_MS - 1000;
    await w.tick({ sichtbar: true });
    for (const r of [...ECHTZEIT, "bestaetigung", "kraftstoff", "fuhrpark"]) expect(w.inv).not.toContain(r);
    w.uhr += 1000;
    await w.tick({ sichtbar: true });
    for (const r of ECHTZEIT) expect(w.inv).toContain(r);
  });
  it("par défaut, le filet lit l'état du canal tabellen_rt", () => {
    const src = readFileSync(new URL("../versionsTout.js", import.meta.url), "utf8");
    expect(src).toMatch(/kanalZustand\("tabellen_rt"\)/);
  });
});

describe("TOUT-FEINSCHLIFF b · un tour complet toutes les 30 min", () => {
  it("30 min de tours de 2 min après la référence → exactement un tour complet", async () => {
    expect(VERSIONS_TOUT_VOLL_MS).toBe(30 * 60 * 1000);
    const w = welt();
    await w.tick(); w.voll = 0;               // tour de référence
    for (let i = 0; i < 15; i++) { w.uhr += 120_000; await w.tick(); }
    expect(w.voll).toBe(1);
  });
  it("avant 30 min → aucun tour complet", async () => {
    const w = welt();
    await w.tick(); w.voll = 0;
    for (let i = 0; i < 14; i++) { w.uhr += 120_000; await w.tick(); }
    expect(w.voll).toBe(0);
  });
  it("App.jsx : le retour au premier plan se signale au filet", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/!document\.hidden\)toutTick\(\{sichtbar:true\}\);/);
  });
});
