// 18.11.2026 · LENTEUR (M3.lent) — le retour au premier plan ne relance pas la salve des tables s'il vient d'y en avoir une
// (lib/versionsTout.js, clé perf:sichtbar_ruhe). ROUGE avant (= clé éteinte) : chaque retour invalide toutes les racines.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { versionsTout, SCHALTER_SICHTBAR_RUHE, SICHTBAR_RUHE_MS } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
import { TABELLEN_WURZELN } from "../../data/realtimeTabellenKarte.js";

function welt({ an }) {
  const w = { uhr: Date.parse("2026-11-18T07:00:00Z"), alles: 0, gezielt: [], invalidiert: [], relevés: 0 };
  w.tick = versionsTout({
    storage: { aenderungenSeit: async () => { w.relevés++; return []; } },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => { if (c && c.key) w.gezielt.push(c.key); else w.alles++; },
    invalidieren: (r) => w.invalidiert.push(r),
    bekannt: () => ({ da: true, v: 1 }), gefallen: () => false, echtzeitVerbunden: () => false,
    jetztMs: () => w.uhr, gezielt: () => true, sichtbarRuhe: () => an,
  });
  w.nimm = () => w.invalidiert.splice(0).length;
  return w;
}
const N = TABELLEN_WURZELN.length;

describe("lenteur-1118 · le frein du retour au premier plan (perf:sichtbar_ruhe)", () => {
  it("① éteint (Standard) : trois retours en 10 secondes = trois salves complètes", async () => {
    const w = welt({ an: false });
    await w.tick({ sichtbar: true }); w.uhr += 5000; await w.tick({ sichtbar: true }); w.uhr += 5000; await w.tick({ sichtbar: true });
    expect(N).toBeGreaterThan(5);
    expect(w.nimm()).toBe(3 * N);
  });
  it("② allumé : trois retours en 10 secondes = UNE salve ; le relevé des versions part quand même à chaque retour", async () => {
    const w = welt({ an: true });
    await w.tick({ sichtbar: true }); w.uhr += 5000; await w.tick({ sichtbar: true }); w.uhr += 5000; await w.tick({ sichtbar: true });
    expect(w.nimm()).toBe(N);
    expect(w.relevés).toBe(3);
  });
  it("③ allumé : passé 60 secondes, le retour relit les tables", async () => {
    const w = welt({ an: true });
    await w.tick({ sichtbar: true }); w.nimm();
    w.uhr += SICHTBAR_RUHE_MS - 1; await w.tick({ sichtbar: true }); expect(w.nimm()).toBe(0);
    w.uhr += 2; await w.tick({ sichtbar: true }); expect(w.nimm()).toBe(N);
  });
  it("④ allumé : le filet de deux minutes n'est jamais freiné", async () => {
    const w = welt({ an: true });
    await w.tick({ sichtbar: true }); w.nimm();
    w.uhr += 10_000; await w.tick(); expect(w.nimm()).toBe(N);
  });
  it("⑤ allumé : un retour juste après un tour du filet ne relance rien (les tables viennent d'être relues)", async () => {
    const w = welt({ an: true });
    await w.tick(); w.nimm();
    w.uhr += 20_000; await w.tick({ sichtbar: true }); expect(w.nimm()).toBe(0);
  });
  it("⑥ allumé : une clé d'app_state changée ailleurs est relue au retour, frein ou pas", async () => {
    const uhr0 = Date.parse("2026-11-18T07:00:00Z");
    const zeilen = [{ key: "state:conf2", version: 9, updated_at: new Date(uhr0 + 5000).toISOString() }];
    // on rejoue avec un monde dont le relevé porte la clé
    const v = { uhr: uhr0, gezielt: [], invalidiert: [] };
    let tour = 0;
    const t = versionsTout({ storage: { aenderungenSeit: async () => (tour++ === 0 ? [] : zeilen) }, abgleich: aenderungsAbgleich({ jetztMs: () => v.uhr }),
      planifie: (c) => { if (c && c.key) v.gezielt.push(c.key); }, invalidieren: (r) => v.invalidiert.push(r), bekannt: () => ({ da: true, v: 1 }),
      gefallen: () => false, echtzeitVerbunden: () => false, jetztMs: () => v.uhr, gezielt: () => true, sichtbarRuhe: () => true });
    await t({ sichtbar: true }); v.invalidiert.length = 0; v.uhr += 5000;
    await t({ sichtbar: true });
    expect(v.gezielt).toContain("state:conf2");
    expect(v.invalidiert.length).toBe(0);
  });
  it("⑦ la clé a sa fiche", () => {
    expect(SCHALTER_SICHTBAR_RUHE).toBe("perf:sichtbar_ruhe");
    expect(fs.existsSync("docs/schalter/perf-sichtbar-ruhe.md")).toBe(true);
  });
});
