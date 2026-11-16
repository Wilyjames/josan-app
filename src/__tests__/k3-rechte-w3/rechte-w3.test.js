// ============================================================
//  K3-FIX-W1M-RECHTE · 30.10.2026 — Audit 20, Welle 3 (fix/k3-rechte-w3).
//
//  ① 20-M5 · l'Endabnahme se défait par un DROIT (sonder.pruefung_aufheben),
//    plus par le nom « teamleiter » : sans table, comme avant ; la table décide ;
//  ② 20-M5 · un type d'Antrag inconnu demande sonder.antrag_sonstige (standard
//    = l'ancienne liste fixe master/teamleiter/chefin) ;
//  ③ 20-K4 · la table lue en dernier est gardée pour CE compte ; hors ligne
//    (lecture en échec), elle revient à la place du standard du code ;
//  ④ 20-K4 · jamais pour un autre compte ; jamais à la place d'une lecture
//    réussie.
//  ROUGE SANS LE FIX : ① ② ③.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const SPEICHER = new Map();
beforeEach(() => { SPEICHER.clear(); globalThis.localStorage = { getItem: (k) => (SPEICHER.has(k) ? SPEICHER.get(k) : null), setItem: (k, v) => SPEICHER.set(k, String(v)), removeItem: (k) => SPEICHER.delete(k) }; });
afterEach(() => { vi.useRealTimers(); delete globalThis.localStorage; });

describe("20-M5 · plus de rôle fixe", () => {
  it("① Endabnahme aufheben : sans table comme avant, puis la table décide", async () => {
    vi.resetModules();
    const RS = await import("../../lib/rechteSpeicher.js");
    const { darfPruefungAufheben } = await import("../../modules/koordination/logic.js");
    const t = { geprueftVon: "einsatzleiter" };
    for (const [d, soll] of [["teamleiter", true], ["chefin", true], ["master", true], ["lnb", false], ["einsatzleiter", true], ["lohn", false]])
      expect(darfPruefungAufheben(t, d), d + " sans table").toBe(soll);
    RS.setRechteKatalog(["sonder.pruefung_aufheben", "sonder.koordination_ueber"]);
    RS.setRechteZeilen([{ rolle: "administrator", permission: "sonder.pruefung_aufheben" }, { rolle: "ln_manager", permission: "sonder.pruefung_aufheben" },
      { rolle: "administrator", permission: "sonder.koordination_ueber" }, { rolle: "geschaeftsfuehrung", permission: "sonder.koordination_ueber" }]);
    expect(darfPruefungAufheben(t, "teamleiter"), "le Teamleiter sans le droit").toBe(false);
    expect(darfPruefungAufheben(t, "lnb"), "le droit donné au LN-Manager").toBe(true);
    expect(darfPruefungAufheben(t, "chefin")).toBe(true);
    expect(darfPruefungAufheben(t, "einsatzleiter"), "celui qui a posé l'Endabnahme").toBe(true);
  });
  it("② type d'Antrag inconnu → sonder.antrag_sonstige", async () => {
    vi.resetModules();
    const RS = await import("../../lib/rechteSpeicher.js");
    const { kannBearbeiten } = await import("../../modules/antraege/logic.js");
    for (const [d, soll] of [["master", true], ["teamleiter", true], ["chefin", true], ["einsatzleiter", true], ["lohn", false]])
      expect(kannBearbeiten(d, "neuartig"), d + " sans table").toBe(soll);
    RS.setRechteZeilen([{ rolle: "verwaltung", permission: "sonder.antrag_sonstige" }]);
    expect(kannBearbeiten("teamleiter", "neuartig")).toBe(false);
    expect(kannBearbeiten("master", "neuartig")).toBe(false);
    expect(kannBearbeiten("verwaltung", "neuartig")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "neuartig"), "zustaendigFuer, comme avant").toBe(true);
  });
});

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
function faux(session, { offline = false, zeilen = [{ rolle: "qualitaetsmanagement", permission: "ansicht.lage" }] } = {}) {
  const f = { lesungen: 0, sitzung: session };
  const lesung = (t) => async (ab) => { await flush(); if (offline) return { data: null, error: { message: "Failed to fetch" } };
    if (t === "role_permissions" && ab === 0) f.lesungen++; return { data: t === "role_permissions" && ab === 0 ? zeilen : (t === "rechte_katalog" && ab === 0 ? [{ recht: "ansicht.lage" }, { recht: "ansicht.postfach" }] : []), error: null }; };
  f.supabase = {
    from: (t) => ({ select: () => ({ order: () => ({ order: () => ({ range: lesung(t) }), range: lesung(t) }) }) }),
    auth: { onAuthStateChange: () => {}, getSession: async () => ({ data: { session: f.sitzung } }) },
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
  };
  return f;
}
async function boot(f) {
  vi.resetModules();
  const R = await import("../../lib/rechte.js");
  const RS = await import("../../lib/rechteSpeicher.js");
  R.starteRechte(f.supabase, { entprellen: 0 });
  await vi.advanceTimersByTimeAsync(20);
  return RS;
}

describe("20-K4 · hors ligne : la table lue en dernier, pas le standard du code", () => {
  it("③ lue en ligne, gardée ; hors ligne, elle revient", async () => {
    vi.useFakeTimers();
    const ich = { user: { id: "k1", email: "dispo@example.test" } };
    let RS = await boot(faux(ich));
    expect(RS.liveRollen("ansicht.lage")).toEqual(["qm"]);
    expect(RS.liveRollen("ansicht.postfach"), "au catalogue, sans ligne : personne").toEqual([]);
    RS = await boot(faux(ich, { offline: true }));
    expect(RS.rechteGeladen(), "hors ligne : la table gardée").toBe(true);
    expect(RS.liveRollen("ansicht.lage")).toEqual(["qm"]);
    expect(RS.liveRollen("ansicht.postfach"), "le catalogue gardé aussi").toEqual([]);
  });
  it("④ un autre compte ne la reçoit pas ; une lecture réussie l'emporte", async () => {
    vi.useFakeTimers();
    await boot(faux({ user: { id: "k1", email: "a@example.test" } }));
    let RS = await boot(faux({ user: { id: "k2", email: "b@example.test" } }, { offline: true }));
    expect(RS.rechteGeladen(), "autre compte : standard du code, comme avant").toBe(false);
    RS = await boot(faux({ user: { id: "k1", email: "a@example.test" } }, { zeilen: [{ rolle: "lohn", permission: "ansicht.lage" }] }));
    expect(RS.liveRollen("ansicht.lage")).toEqual(["lohn"]);
  });
});
