// 23.12.2026 · K11 — après un rechargement, la saisie gardée ne s'oublie qu'une fois PARTIE ou DITE (fix:plan_funkloch_1223).
// Le vrai dépôt (planung.js), la vraie fusion, le vrai bandeau ; seul Supabase est joué. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const faux = vi.hoisted(() => ({ rpc: {}, an: true, schreibt: [], ausstehend: false }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (nom, args) => { if (/schreiben/.test(nom)) faux.schreibt.push(args); const a = faux.rpc[nom], r = typeof a === "function" ? a(args) : a; return r && r.__error ? { data: null, error: r.__error, status: r.status } : { data: r, error: null }; } } }));
vi.mock("../backendFlag.js", async (echt) => ({ ...(await echt()), schalterAn: (k) => k === "fix:plan_funkloch_1223" && faux.an, konfigAusstehend: () => faux.ausstehend }));
import * as P from "../repositories/planung.js";
import { funklochNachholen } from "../../lib/planFunkloch.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "26.10-01.11.26", FACH = "v2:planung:funkloch", gelesen = { struktur: "s", bloecke: ["h"] };
const woche = (zeit, tp = "Tor Eins") => { const b = emptyBlock(); b.titles = Array(7).fill("Musterhalle"); b.days = b.days.map((d, i) => ({ ...d, sid: "s" + i, uhrzeit: "07:00-15:00", tp: "Tor Eins" })); b.days[3] = { ...b.days[3], uhrzeit: zeit, tp }; return packWeek(unpackWeek(packWeek({ tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] }))); };
let store, server;
const lege = (alter = 1000, fach = "|x|1", meins = woche("09:00-17:00")) => { const o = JSON.parse(store[FACH] || "{}"); o[fach] = { tag: TAG, konto: null, am: Date.now() - alter, basis: woche("07:00-15:00"), meins }; store[FACH] = JSON.stringify(o); };
const liegt = () => Object.keys(JSON.parse(store[FACH] || "{}")).length, band = () => P.planRejeuOffen().map((x) => x.text).join(" ");
beforeEach(() => {
  store = {}; faux.an = true; faux.schreibt = []; server = woche("07:00-15:00");
  globalThis.localStorage = { getItem: (k) => (k === P.FLAG_KEY ? "tables" : store[k] ?? null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
  faux.rpc = { plan_woche_lesen: () => ({ woche: server, gelesen }), plan_woche_schreiben: (a) => { server = a.p_woche; return { ok: true, woche: server, gelesen }; } };
  P.planRejeuVerstanden(TAG); vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const zelle = () => unpackWeek(server).blocks[0].days[3];

describe("Funkloch · nach dem Neuladen", () => {
  it("part, garde le collègue, puis s'oublie", async () => {
    server = woche("07:00-15:00", "Tor Zwei"); lege(); expect(await funklochNachholen(TAG)).toBe("gesendet");
    expect(zelle()).toMatchObject({ uhrzeit: "09:00-17:00", tp: "Tor Zwei" }); expect(liegt()).toBe(0); expect(band()).toBe("");
  });
  it("(a) semaine illisible : rien ne part, la saisie reste, le bandeau le dit ; elle part à la lecture suivante et le bandeau se vide", async () => {
    const gut = server; server = null; faux.rpc.plan_woche_lesen = () => (server ? { woche: server, gelesen } : null); lege();
    expect(await funklochNachholen(TAG)).toBe("wartet"); expect(faux.schreibt).toHaveLength(0); expect(liegt()).toBe(1); expect(band()).toContain("noch nicht gespeichert (Musterhalle, Do, Uhrzeit: „09:00-17:00“)");
    server = gut; expect(await funklochNachholen(TAG)).toBe("gesendet"); expect(zelle().uhrzeit).toBe("09:00-17:00"); expect(liegt()).toBe(0); expect(band()).toBe("");
  });
  it("(b) erreur 5xx du serveur : gardée et réessayée, jamais effacée", async () => {
    const gut = faux.rpc.plan_woche_schreiben; faux.rpc.plan_woche_schreiben = { __error: { message: "Internal Server Error", code: "XX000" }, status: 500 }; lege();
    expect(await funklochNachholen(TAG)).toBe("wartet"); expect(await funklochNachholen(TAG)).toBe("wartet"); expect(liegt()).toBe(1); expect(P.planRejeuOffen()).toHaveLength(1);
    faux.rpc.plan_woche_schreiben = gut; expect(await funklochNachholen(TAG)).toBe("gesendet"); expect(liegt()).toBe(0); expect(band()).toBe("");
  });
  it("(b) 5xx après le rechargement : la saisie repart D'ELLE-MÊME, sans nouvelle lecture ; pendant la panne, la porte garde le statut du serveur", async () => {
    vi.useFakeTimers(); try {
      const gut = faux.rpc.plan_woche_schreiben; faux.rpc.plan_woche_schreiben = { __error: { message: "Service Unavailable" }, status: 503 }; lege();
      expect(await funklochNachholen(TAG)).toBe("wartet"); expect(band()).toContain("wird von selbst gesendet, sobald der Server wieder antwortet"); await vi.advanceTimersByTimeAsync(5100); expect(liegt()).toBe(1);
      faux.rpc.plan_woche_schreiben = gut; await vi.advanceTimersByTimeAsync(61000); expect(zelle().uhrzeit).toBe("09:00-17:00"); expect(liegt()).toBe(0); expect(band()).toBe("");
      faux.rpc.plan_woche_lesen = { __error: { message: "Bad Gateway" }, status: 502 }; await expect(P.planungRepository.readWeek(TAG)).rejects.toMatchObject({ status: 502 });
    } finally { vi.useRealTimers(); }
  });
  it("(b) refus définitif (droit, mois clos) : la valeur et le motif au bandeau, et seulement alors oubliée", async () => {
    for (const [antwort, wort] of [[{ __error: { message: "Keine Berechtigung, den Wochenplan zu schreiben", code: "42501" }, status: 403 }, "Keine Berechtigung"], [{ __error: { message: "permission denied for function plan_woche_schreiben", code: "42501" }, status: 403 }, "Keine Berechtigung"], [{ __error: { message: "monat_geschlossen", code: "PMZ01" }, status: 400 }, "abgeschlossen"], [{ ok: false, code: "monat_geschlossen", meldung: "Der Monat Oktober 2026 ist abgeschlossen.", gelesen }, "Oktober 2026 ist abgeschlossen"]]) {
      P.planRejeuVerstanden(TAG); faux.rpc.plan_woche_schreiben = antwort; lege(); expect(await funklochNachholen(TAG)).toBe("abgelehnt");
      expect(liegt()).toBe(0); expect(band()).toContain("„09:00-17:00“"); expect(band()).toContain(wort); expect(P.planRejeuOffen()[0].erneut).toBe(false); expect(zelle().uhrzeit).toBe("07:00-15:00");
    }
  });
  it("(c) plus de 24 h : dit au bandeau avec la valeur, pas envoyé", async () => {
    lege(25 * 3600 * 1000); expect(await funklochNachholen(TAG)).toBe("alt"); expect(faux.schreibt).toHaveLength(0); expect(liegt()).toBe(0); expect(band()).toMatch(/„09:00-17:00“.*älter als 24 Stunden/);
    vi.stubGlobal("navigator", { onLine: true }); vi.stubGlobal("window", { storage: {}, addEventListener() {}, removeEventListener() {} });
    const html = renderToStaticMarkup(createElement((await import("../../components/OfflineLeiste.jsx")).default)); expect(html).toContain("älter als 24 Stunden"); expect(html).toMatch(/Verstanden/); expect(html).not.toMatch(/Erneut versuchen/);
  });
  it("même champ des deux côtés, page tuée SANS dernier souffle : les deux valeurs au bandeau, la valeur enregistrée reste", async () => {
    server = woche("08:00-16:00"); lege(); expect(await funklochNachholen(TAG)).toBe("strittig"); expect(zelle().uhrzeit).toBe("08:00-16:00"); expect(liegt()).toBe(0); expect(band()).toMatch(/„09:00-17:00“.*„08:00-16:00“/);
  });
  it("deux pages ont laissé chacune leur saisie : les deux partent, dans l'ordre", async () => {
    lege(5000, "|x|1"); lege(1000, "|x|2", woche("07:00-15:00", "Tor Drei")); expect(await funklochNachholen(TAG)).toBe("gesendet"); expect(zelle()).toMatchObject({ uhrzeit: "09:00-17:00", tp: "Tor Drei" }); expect(liegt()).toBe(0);
  });
  it("plan lu avant les clés : gardée, puis partie seule quand la carte arrive ; clé éteinte : plus aucun essai", async () => {
    vi.useFakeTimers(); try {
      faux.an = false; faux.ausstehend = true; lege(); expect(await funklochNachholen(TAG)).toBe(null); await vi.advanceTimersByTimeAsync(9000); expect(liegt()).toBe(1); expect(faux.schreibt).toHaveLength(0); expect(vi.getTimerCount()).toBe(1);
      faux.an = true; faux.ausstehend = false; await vi.advanceTimersByTimeAsync(3100); expect(zelle().uhrzeit).toBe("09:00-17:00"); expect(liegt()).toBe(0);
      await vi.advanceTimersByTimeAsync(5000); faux.schreibt = []; faux.an = false; faux.ausstehend = true; lege(); await funklochNachholen(TAG); faux.ausstehend = false; await vi.advanceTimersByTimeAsync(3100); expect(vi.getTimerCount()).toBe(0); expect(faux.schreibt).toHaveLength(0); expect(liegt()).toBe(1);
    } finally { vi.useRealTimers(); faux.ausstehend = false; }
  });
  it("la même saisie refusée peu avant par le chemin d'hier : une fois arrivée, « NICHT gespeichert » s'en va", async () => {
    const gut = faux.rpc.plan_woche_schreiben; faux.rpc.plan_woche_schreiben = { ok: false, code: "kasten_geaendert" }; await P.rejeuInDieTabellen("plan:week:" + TAG, woche("09:00-17:00")); expect(band()).not.toBe("");
    faux.rpc.plan_woche_schreiben = gut; lege(); expect(await funklochNachholen(TAG)).toBe("gesendet"); expect(band()).toBe("");
  });
  it("clé AUS : rien n'est touché", async () => { faux.an = false; lege(); expect(await funklochNachholen(TAG)).toBe(null); await P.planungRepository.readWeek(TAG); expect(liegt()).toBe(1); expect(faux.schreibt).toHaveLength(0); });
});
