// ============================================================
//  L7 v2 · 30.11.2026 (C48) — SIGNER L'AUSHANG AU BRETT RÉPOND À L'ANFORDERUNG LIÉE.
//  Clé anschlaege:anforderung_schliessen_1130 (AUS par défaut). AUS : rien n'est lu ni écrit. EIN : chaque
//  Anforderung ouverte « aushang_lesebestaetigung » dont bezug.nachricht est CET Aushang reçoit { ja: true } ;
//  une autre source, un autre Aushang, un autre type : intouchés. Un échec ne remonte jamais.
//  Le câblage : le geste du Mitarbeiter (useAnschlaege().alsGelesen) l'appelle en tâche de fond.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { aushangAnforderungSchliessen, zuBeantworten, AUSHANG_ANFORDERUNG_SCHALTER } from "../../modules/anschlaege/anforderungSchliessen.js";

const OFFEN = [
  { id: "anf-1", typ: "aushang_lesebestaetigung", details: { bezug: { konv: "brett", nachricht: "an-1" } } },
  { id: "anf-2", typ: "aushang_lesebestaetigung", details: { bezug: { konv: "brett", nachricht: "an-2" } } },
  { id: "anf-3", typ: "aushang_lesebestaetigung", details: { bezug: { konv: "alle", nachricht: "an-1" } } },
  { id: "anf-4", typ: "ln_anfordern", details: { bezug: { konv: "brett", nachricht: "an-1" } } },
  { id: "anf-5", typ: "aushang_lesebestaetigung", details: {} },
];
function wege(an, { kaputt = false } = {}) {
  const log = [];
  return { log, schalterAn: (k) => an && k === AUSHANG_ANFORDERUNG_SCHALTER,
    lesen: async () => { if (kaputt) throw new Error("netz"); return { offen: OFFEN }; },
    antworten: async (id, a) => { log.push([id, a]); } };
}

describe("L7 v2 · C48 · l'Anforderung liée à l'Aushang se ferme à la signature", () => {
  it("AUS : rien n'est lu ni répondu", async () => {
    const w = wege(false);
    expect(await aushangAnforderungSchliessen({ anschlagId: "an-1" }, w)).toEqual([]);
    expect(w.log).toEqual([]);
  });
  it("EIN : seule l'Anforderung du Brett qui nomme CET Aushang reçoit { ja: true }", async () => {
    const w = wege(true);
    expect(await aushangAnforderungSchliessen({ anschlagId: "an-1" }, w)).toEqual(["anf-1"]);
    expect(w.log).toEqual([["anf-1", { ja: true }]]);
    expect(zuBeantworten(OFFEN, "")).toEqual([]);
  });
  it("EIN : une lecture qui échoue ne remonte pas (la signature est déjà écrite)", async () => {
    expect(await aushangAnforderungSchliessen({ anschlagId: "an-1" }, wege(true, { kaputt: true }))).toEqual([]);
  });
  it("le geste du Mitarbeiter l'appelle, en tâche de fond, après la signature et hors Dispo", () => {
    const s = readFileSync(new URL("../../modules/anschlaege/hooks.js", import.meta.url), "utf8");
    const geste = s.slice(s.indexOf("alsGelesen: async (id) => {"), s.indexOf("await refetch();", s.indexOf("alsGelesen: async (id) => {")));
    expect(geste.indexOf("await anschlaegeRepository.alsGelesen(")).toBeGreaterThan(-1);
    const ruf = geste.indexOf('glockeImHintergrund("[anschlaege] Anforderung", () => aushangAnforderungSchliessen({ anschlagId: id }))');
    expect(ruf).toBeGreaterThan(geste.indexOf("await anschlaegeRepository.alsGelesen("));
    expect(ruf).toBeGreaterThan(geste.indexOf("if (!(L && L.istDispo)) {"));
  });
});
