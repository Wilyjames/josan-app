// MA-1 · 24.12.2026 — l'app rouverte SANS réseau, et l'index des fichiers refusé au retour du serveur (vus au banc, téléphone 360).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, papierkorbListen } from "../lib/storage.js";
import { saveFile, dateiAblageVergessen } from "../lib/files.js";
import { _leseFehlerVergessen } from "../lib/leseFehler.js";
import { schalterMerken } from "../data/backendFlag.js";
import { offlineWartendAn, wartendeMarkieren, OFFLINE_SCHALTER } from "../modules/kraftstoff/offlineWartend.js";
import { belegAusgangAn, BELEG_AUSGANG } from "../modules/kraftstoff/belegAusgang.js";
import { tankUebersicht } from "../modules/kraftstoff/tankHeld.js";

const platte = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };

describe("Tank, app rouverte sans réseau : la carte des clés n'est pas lue", () => {
  beforeEach(() => vi.stubGlobal("localStorage", platte())); afterEach(() => vi.unstubAllGlobals());
  it("la dernière valeur lue au serveur répond : la demande dit qu'elle attend", () => {
    schalterMerken({ [OFFLINE_SCHALTER]: "ein", [BELEG_AUSGANG]: "an" });
    expect(offlineWartendAn()).toBe(true); expect(belegAusgangAn()).toBe(true);
    expect(wartendeMarkieren([{ id: "1", clientRequestId: "c" }], "c")[0].offlineWartend).toBe(true);
  });
  it("éteinte au serveur, ou jamais lue ici : éteinte", () => {
    expect(offlineWartendAn()).toBe(false); expect(belegAusgangAn()).toBe(false);
    schalterMerken({ [OFFLINE_SCHALTER]: "ein" }); schalterMerken({ [OFFLINE_SCHALTER]: "aus" });
    expect(offlineWartendAn()).toBe(false);
  });
  it("« in Prüfung » ne compte pas ce qui est encore sur le téléphone", () => {
    expect(tankUebersicht({ anfragen: [{ status: "eingereicht", offlineWartend: true }, { status: "eingereicht" }] }).inPruefung).toBe(1);
  });
});

describe("l'index des fichiers : une pièce rattachée entre la lecture et l'écriture", () => {
  const PF = { name: "ln.pdf", type: "application/pdf", data: "data:application/pdf;base64,QUJD" }; let echt, server, sicht, refus, immer;
  beforeEach(() => {
    vi.stubGlobal("localStorage", platte()); for (const k of Object.keys(MEM)) delete MEM[k];
    _leseFehlerVergessen(); dateiAblageVergessen(); setDemo(false); globalThis.window = globalThis.window || {}; echt = globalThis.window.storage;
    server = ["ln1", "alt"]; sicht = ["alt"]; refus = 0; immer = false; let v = 5000; const rest = new Map();
    globalThis.window.storage = {
      async get(k) { if (k === "state:fileindex") return { key: k, value: JSON.stringify(sicht), version: v }; const r = rest.get(k); return r ? { key: k, value: r, version: 1 } : null; },
      async set(k, json) { if (k !== "state:fileindex") { rest.set(k, json); return { key: k, version: 1 }; }
        sicht = [...server];   // le LN vient d'arriver : « ln1 » est maintenant visible, la lecture d'avant ne l'avait pas
        const neu = JSON.parse(json); if (immer || server.some((x) => !neu.includes(x))) { refus++; throw Object.assign(new Error("bestehende Einträge werden nicht entfernt"), { code: "42501", status: 403 }); }
        server = neu; return { key: k, version: ++v }; },
    };
  });
  afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); dateiAblageVergessen(); vi.unstubAllGlobals(); });
  it("refusée une fois, relue, ajoutée ; rien dans le Papierkorb, rien en file", async () => {
    await saveFile("beleg1", PF);
    expect(refus).toBe(1); expect(server).toEqual(["ln1", "alt", "beleg1"]);
    expect(papierkorbListen()["state:fileindex"]).toBeUndefined(); expect(String(localStorage.getItem("ausstand:schreiben"))).not.toMatch(/fileindex/);
  });
  it("un vrai refus de droit remonte après trois essais", async () => {
    immer = true; await expect(saveFile("beleg1", PF)).rejects.toThrow(/nicht entfernt|Berechtigung/); expect(refus).toBe(3);
  });
});
