// ============================================================
//  R3.3 · PERF P1 (27.10.2026) — LA VAGUE DES ÉTATS DU DÉMARRAGE.
//   ① même liste, même ordre, mêmes replis que les vingt-cinq `sGet` d'avant
//     (la liste d'avant est recopiée ici, de App.jsx @ daa79a2ca) ;
//   ② UNE lecture groupée au lieu de vingt-cinq — et clef par clef ce que
//     `sGet(clef, repli)` rendait : valeur, repli copié, version retenue ;
//   ③ l'hôte lance la vague AVEC les semaines (bootVorab) et l'attend à sa
//     place ; la déstructuration a autant de noms que la liste ;
//   ④ les parts (kvEigen) partent ensemble dans la lecture groupée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { BOOT_ZUSTAND, bootZustandLesen, bootVorab } from "../ladeplan.js";
import { ZEITBEFUND_KEY } from "../../modules/zeitbefund/logic.js";

const lies = (p) => readFileSync(new URL("../../../" + p, import.meta.url), "utf8");

// App.jsx @ daa79a2ca, la vague `await Promise.all([ sGet(…) … ])`, dans l'ordre.
const VORHER = [
  ["state:antraege", []], ["state:hinweise", {}], ["state:conf", {}], ["state:conf2", {}],
  ["state:wa", {}], ["state:msgs", []], ["state:lohn", []], ["state:finanzen", null],
  ["state:fuelwk", {}], ["state:lohnabschluss", {}], ["state:abschluss", {}], ["state:qualis", null],
  ["state:rechnreg", { stand: "", rows: [] }], ["state:ln", {}], ["state:ist", {}], ["state:verf", {}],
  ["state:brett", []], ["state:brettack", {}], ["state:psaq", {}], ["state:anwesen", {}],
  ["state:dispoprofiles", {}], ["state:dispomsgs", []], ["state:showroom", []], ["state:durchfuehrung", {}],
  [ZEITBEFUND_KEY, {}],
];

function speicher(daten) {
  const z = { get: 0, viele: 0 };
  return { z, storage: {
    VIELE_MAX: 60,
    async get(k) { z.get++; const r = daten.get(k); return r ? { ...r, da: true } : null; },
    async getViele(keys) { z.viele++; const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { ...daten.get(k), da: true }; return o; },
    async set() { return {}; },
  } };
}

describe("R3.3 P1 · la vague des états", () => {
  it("① même liste, même ordre, mêmes replis", () => {
    expect(BOOT_ZUSTAND.map(([k, fb]) => [k, fb])).toEqual(VORHER);
  });

  it("② une lecture au lieu de vingt-cinq ; chaque clef comme sGet(clef, repli)", async () => {
    const daten = new Map([
      ["state:msgs", { value: JSON.stringify([{ id: "m1" }]), version: 7 }],
      ["state:qualis", { value: JSON.stringify([{ id: "q1" }]), version: 2 }],
      ["state:finanzen", { value: "null", version: 3 }],
    ]);
    const alterWindow = globalThis.window;
    try {
      // AVANT : vingt-cinq sGet
      const a = speicher(daten);
      globalThis.window = { storage: a.storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
      vi.resetModules();
      let st = await import("../storage.js"); st.setDemo(false);
      const einzeln = await Promise.all(VORHER.map(([k, fb]) => st.sGet(k, fb)));
      const vVorher = VORHER.map(([k]) => st.gelesenVersion(k));
      expect(a.z.get).toBe(25);
      // NACHHER : la vague groupée
      const b = speicher(daten);
      globalThis.window = { storage: b.storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
      vi.resetModules();
      st = await import("../storage.js"); st.setDemo(false);
      const lad = await import("../ladeplan.js");
      const gruppe = await lad.bootZustandLesen(st.sGetViele);
      expect(b.z.viele, "une seule lecture groupée").toBe(1);
      expect(b.z.get, "aucune lecture une par une").toBe(0);
      expect(gruppe).toEqual(einzeln);
      expect(VORHER.map(([k]) => st.gelesenVersion(k)), "la version retenue (CAS) est la même").toEqual(vVorher);
      // un repli est une COPIE : deux lectures ne partagent pas l'objet
      const autre = await lad.bootZustandLesen(st.sGetViele);
      expect(autre[0]).toEqual([]); expect(autre[0]).not.toBe(gruppe[0]);
      expect(gruppe[12]).toEqual({ stand: "", rows: [] }); expect(gruppe[12]).not.toBe(BOOT_ZUSTAND[12][1]);
    } finally { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; }
  });

  it("② un échec de la lecture groupée remonte à l'attente (bootVorab), sans rejet orphelin", async () => {
    const v = bootVorab({ zust: () => bootZustandLesen(async () => { throw new Error("tombé"); }) });
    await expect(v.zust()).rejects.toThrow("tombé");
  });

  it("③ l'hôte lance la vague avec les semaines et l'attend à sa place", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/const vorab=bootVorab\(\{sd:[^\n]*zust:\(\)=>bootZustandLesen\(sGetViele\)\}\)/);
    const m = /const \[([^\]]+)\]=await vorab\.zust\(\);/.exec(app);
    expect(m, "la vague attend vorab.zust()").toBeTruthy();
    expect(m[1].split(",").length).toBe(BOOT_ZUSTAND.length);
    expect(m[1].split(",")[0]).toBe("vAntraege");
    expect(m[1].split(",").at(-1)).toBe("vZeitbefunde");
    // la vague d'avant n'est plus là
    expect(app).not.toContain('sGet("state:antraege",[]),sGet("state:hinweise",{})');
    // le drapeau de lecture part avec le drapeau de démo
    // 28.10.2026 · R3.5.5 EXT-27 H3 — Anker angepasst : read_from startet weiter mit der Flagge,
    // die Flagge jetzt zusammen mit dem Index (lib/ladeplan.js#flaggeUndIndex).
    expect(app).toContain("planungBackendBereit().catch(()=>null);const idxVorab=flaggeUndIndex({flagge:globalDemoStatus,");
  });

  it("④ les parts des clefs cachées partent ensemble", () => {
    const sb = lies("src/supabase.js");
    // 28.10.2026 · R3.5.5 EXT-27 H4 — Anker angepasst : die Parts gehen weiter ZUSAMMEN, jetzt in EINEM Aufruf
    // (kvEigen.js#eigenVieleLesen, Banc r355-eigen-viele-client) ; die serielle Form bleibt verboten (unten).
    expect(sb).toContain("const offen = liste.filter((k) => !aus[k] && eigenSchluessel(k)); const teile = await eigenVieleLesen(supabase, offen,");
    expect(sb).not.toContain("for (const k of liste) if (!aus[k] && eigenSchluessel(k)) { const t = await eigenTeil(k, sig);");
  });
});
