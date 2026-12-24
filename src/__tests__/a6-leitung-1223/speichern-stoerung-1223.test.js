// A6 23.12.2026 — AUSFÜLLEN UND SPEICHERN (Material, Unterkunft, QM), der Server antwortet 5xx.
// ROUGE AVANT ① : la donnée partait dans la file, mais la trace (Verlauf) levait « verlauf_anhaengen : … » : le formulaire
// restait ouvert avec un texte technique, comme si rien n'était gardé. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const w = vi.hoisted(() => ({ antwort: null, rufe: 0 }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => { w.rufe++; return w.antwort; } }, istTeamModus: () => true }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), istTeamModus: () => true, DEMO: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: () => "tables", konfigAusstehend: () => false }));
vi.mock("../../lib/verlaufTabelle.js", async (orig) => ({ ...(await orig()), verlaufModus: () => "tables", verlaufNurEinfuegen: () => true }));

function speicher() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; }
let ls, V; const offen = () => JSON.parse(ls.getItem("verlauf:offen") || "[]");
beforeEach(async () => { vi.resetModules(); w.rufe = 0; ls = speicher(); vi.stubGlobal("localStorage", ls); vi.stubGlobal("navigator", { onLine: true }); vi.spyOn(console, "warn").mockImplementation(() => {}); V = await import("../../lib/verlauf.js"); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const geste = () => V.logEreignis({ aktion: "unterkunft_angelegt", akteur: "Bank Person", rolle: "unterkunft", domaene: "unterkunft", ref: "u1" });

describe("ein Server, der nicht antwortet (5xx), ist keine Absage", () => {
  it("① 503 : der Vorgang gelingt, die Spur wartet auf dem Gerät", async () => {
    w.antwort = { data: null, error: { message: "Service Unavailable" }, status: 503 };
    expect((await geste()).aktion).toBe("unterkunft_angelegt");
    expect(w.rufe).toBe(1); expect(offen()).toHaveLength(1);
  });
  it("② danach geht die Spur einmal hinaus", async () => {
    w.antwort = { data: null, error: { message: "Service Unavailable" }, status: 503 }; await geste();
    w.antwort = { data: { neu: 1 }, error: null, status: 200 };
    expect(await V.verlaufNachholen()).toBe(1); expect(offen()).toHaveLength(0);
  });
  it("③ Gegenprobe : eine Absage (403) bleibt eine Absage", async () => {
    w.antwort = { data: null, error: { code: "42501", message: "permission denied" }, status: 403 };
    await expect(geste()).rejects.toThrow(/permission denied/);
  });
});

describe("die Tages-Nachricht im Material", () => {
  const app = readFileSync("src/legacy/App.jsx", "utf8"); const s = app.slice(app.indexOf("function MatTeamMsg("), app.indexOf("function MatVerfolgungStandalone("));
  it("wartet auf das Urteil : abgelehnt → Text zurück, keine Glocke, kein « gesendet »", () => {
    const urteil = s.indexOf("===false){setTxt(x=>x||t);return;}");
    expect(urteil).toBeGreaterThan(0);
    expect(s.indexOf("notificationsRepository.sendeAlle(")).toBeGreaterThan(urteil);
    expect(s.indexOf("Material-Mitteilung gesendet")).toBeGreaterThan(urteil);
  });
});

describe("die Leiste nennt, was abgelehnt wurde", () => {
  it.each([["state:nichtkonformitaeten", "Abweichungen"], ["state:auditmappen", "Audit-Mappe"], ["state:unterkunft_zuordnungen", "Unterkunft · Zuordnungen"],
    ["state:unterkunft_vertraege", "Unterkunft · Verträge"], ["state:unterkunft_zahlungen", "Unterkunft · Zahlungen"], ["state:unterkunft_entscheidungen", "Unterkunft · Entscheidungen"]])("%s → %s", async (k, name) => {
    const { anzeigeText } = await import("../../lib/kollisionsText.js"); expect(anzeigeText(k)).toBe(name);
  });
});
