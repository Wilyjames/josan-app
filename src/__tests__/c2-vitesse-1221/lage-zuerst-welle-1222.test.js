// C2-VITESSE P1a — ersteWelle.js EXÉCUTÉE (dépôts doublés) : ordre des lectures, akteurErwarten d'abord, une seule vague.
import { describe, it, expect, vi, beforeEach } from "vitest";
const h = vi.hoisted(() => ({ spur: [], auth: [], index: null }));
vi.mock("../../lib/verlauf.js", () => ({ akteurErwarten: () => { h.spur.push("akteurErwarten"); } }));
vi.mock("../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: (f) => { h.auth.push(f); } } } }));
vi.mock("../../modules/demo/global.js", () => ({ globalDemoStatus: async () => { h.spur.push("flagge"); return { aktiv: false }; } }));
vi.mock("../../lib/storage.js", () => ({ DEMO: false, setGlobalDemo: () => { h.spur.push("setGlobalDemo"); }, istGlobalDemo: () => false,
  sGet: async (k, fb) => { h.spur.push("sGet:" + k); return fb; }, sGetViele: async () => { h.spur.push("sGetViele"); return {}; } }));
vi.mock("../../lib/lohnsaetze.js", () => ({ stammdatenLesen: async () => { h.spur.push("sd"); return { s: 1 }; } }));
vi.mock("../../modules/lohn/repository.js", () => ({ LOHN_KONFIG_KEY: "lk", LOHN_KONDITIONEN_KEY: "lkd" }));
vi.mock("../../lib/ui-schrift.js", () => ({ mitLokalerAnzeige: (u) => ({ u }) }));
vi.mock("../../data/repositories/planung.js", () => ({
  planungBackendBereit: async () => { h.spur.push("bereit"); },
  planungRepository: { listWeeks: async () => { h.spur.push("listWeeks"); if (h.index instanceof Error) throw h.index; return h.index; } },
  wochenLesen: async (t) => { h.spur.push("wochen"); return t.map((tag) => ({ tag })); } }));
import { ersteWelleStarten, ersteWelleVergessen } from "../../lib/lageZuerst1222/ersteWelle.js";
import { lz1222, welleZahlen, _uebergabeLeeren } from "../../lib/lageZuerst1222/uebergabe.js";
import { wochenFenster } from "../../lib/ladeplan.js";

const ruhe = () => new Promise((r) => setTimeout(r, 5));
beforeEach(() => { ersteWelleVergessen(); _uebergabeLeeren(); h.spur.length = 0; h.index = []; globalThis.window = globalThis.window || {}; globalThis.window.storage = { kontoId: () => "k1" }; });

describe("perf:lage_zuerst_1222 — la vague exécutée", () => {
  it("AUS (défaut) ou sans compte : aucune lecture", async () => {
    expect(ersteWelleStarten({ konto: "k1" })).toBe(null); expect(ersteWelleStarten({ konto: null, an: true })).toBe(null);
    await ruhe(); expect(h.spur).toEqual([]);
  });
  it("akteurErwarten AVANT toute lecture ; chaque lecture une fois ; App reprend tout sans rien relire", async () => {
    ersteWelleStarten({ konto: "k1", an: true }); await ruhe();
    expect(h.spur[0]).toBe("akteurErwarten");
    const lectures = h.spur.slice().sort();
    expect(lectures).toEqual(["akteurErwarten", "bereit", "flagge", "listWeeks", "sGet:app:ui", "sGet:lk", "sGet:lkd", "sGetViele", "sd", "setGlobalDemo", "wochen"].sort());
    const selbst = []; const nimm = (k, o) => lz1222(k, () => { selbst.push(k); return null; }, o);
    for (const k of ["bereit", "idx", "sd", "lohn", "ui", "zust"]) await nimm(k);
    await nimm("wochen", { pruef: wochenFenster([]).sofort });
    expect(selbst).toEqual([]); expect(welleZahlen()).toMatchObject({ genommen: 7, offen: [] });
  });
  it("deux appels pour le même compte : une vague ; déconnexion : effacée, le compte suivant a la sienne", async () => {
    ersteWelleStarten({ konto: "k1", an: true }); expect(ersteWelleStarten({ konto: "k1", an: true })).toBe(null);
    await ruhe(); h.auth.forEach((f) => f("SIGNED_OUT"));
    expect(lz1222("sd", () => "selbst")).toBe("selbst"); h.auth.forEach((f) => f("SIGNED_OUT"));
    expect(ersteWelleStarten({ konto: "k2", an: true })).toBe(true); await ruhe();
    globalThis.window = globalThis.window || {}; globalThis.window.storage = { kontoId: () => "k2" }; expect(await lz1222("sd", () => "selbst")).toEqual({ s: 1 });
  });
  it("déconnexion PENDANT que l'index est en vol : la vague morte ne lit plus et ne dépose rien chez le suivant", async () => {
    ersteWelleStarten({ konto: "k1", an: true }); ersteWelleVergessen(); await ruhe();
    expect(h.spur).not.toContain("sd"); expect(welleZahlen().offen).toEqual([]);
  });
  it("index tombé : App reçoit le même rejet ; le reste n'est pas lu", async () => {
    h.index = new Error("netz"); ersteWelleStarten({ konto: "k1", an: true }); await ruhe();
    await expect(lz1222("idx", () => null)).rejects.toThrow("netz"); expect(h.spur).not.toContain("wochen");
  });
});
