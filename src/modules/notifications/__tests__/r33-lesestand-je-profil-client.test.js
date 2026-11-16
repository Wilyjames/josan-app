// ============================================================
//  r33 · Inhaber-Entscheid — DER LESESTAND GILT JE PROFIL (Client, Tabellen-
//  Modus). Der Server-Teil (Migration 20261029130200) ist im PGlite-Banc
//  src/__tests__/w2/r33-lesestand-je-profil-pglite.test.js gemessen. Hier :
//  die Liste liest den Stand des AKTIVEN Profils, die Gesten schreiben nur
//  ihn, und ohne die Migration fällt der Client auf gelesen_am zurück.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], tabelle: [], rpc: {}, rpcFehler: {}, leseFehler: null }));

vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv") };
});
function anfrage(tabelle) {
  const kette = { tabelle, schritte: [] };
  const b = new Proxy({}, {
    get(_, p) {
      if (p === "then") {
        faux.aufrufe.push({ art: "from", ...kette });
        const sel = (kette.schritte.find((s) => s[0] === "select") || [])[1] || "";
        if (faux.leseFehler && sel.includes("notification_gelesen"))
          return (ok) => Promise.resolve({ data: null, error: faux.leseFehler }).then(ok);
        const bereich = kette.schritte.find((s) => s[0] === "range");
        const istUpdate = kette.schritte.some((s) => s[0] === "update");
        const zeilen = (bereich ? faux.tabelle.slice(bereich[1], bereich[2] + 1) : faux.tabelle)
          .map((z) => (sel.includes("notification_gelesen") ? z : Object.fromEntries(Object.entries(z).filter(([k]) => k !== "notification_gelesen"))));
        return (ok) => Promise.resolve({ data: istUpdate ? faux.tabelle.map((z) => ({ quelle_id: z.quelle_id })) : zeilen, error: null }).then(ok);
      }
      return (...args) => { kette.schritte.push([p, ...args]); return b; };
    },
  });
  return b;
}
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-r33" } } } }) },
    from: (t) => anfrage(t),
    rpc: async (nom, args) => {
      faux.aufrufe.push({ art: "rpc", nom, args });
      if (faux.rpcFehler[nom]) return { data: null, error: faux.rpcFehler[nom] };
      return { data: faux.rpc[nom] ?? null, error: null };
    },
  },
}));
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, verlaufListe: async () => faux.verlauf || [],
    logEreignis: async (e) => { faux.spuren.push(e); }, ohneWarten: async (p) => p };
});

import { notificationsRepository, _lesestandZuruecksetzen, zeileAlsMeldung } from "../repository.js";
import { glockeZeilen } from "../glockeZeilen.js";

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aufrufe = []; faux.tabelle = []; faux.rpc = {}; faux.rpcFehler = {}; faux.leseFehler = null; faux.verlauf = []; faux.spuren = [];
  _lesestandZuruecksetzen();
  glockeZeilen.vergessen();
});
afterEach(() => { delete globalThis.localStorage; });

const LOHN = { art: "dispo", drole: "lohn" };
const VERW = { art: "dispo", drole: "verwaltung" };
const ZEILE = { id: "r1", quelle_id: "q-dispo", an: "dispo", typ: "info", prioritaet: "info", titel: "An alle Büros",
  text: "", ziel: null, deadline: null, daten: null, created_at: "2026-10-27T08:00:00.000Z",
  gelesen_am: "2026-10-27T09:00:00.000Z", bestaetigt_am: null, abgelehnt_am: null, ablehnung_grund: null,
  notification_gelesen: [{ profil: "dispo:lohn", gelesen_am: "2026-10-27T09:00:00.000Z" }] };

describe("die Liste liest den Stand des aktiven Profils", () => {
  it("Profil A (Lohn) hat gelesen, Profil B (Verwaltung) sieht dieselbe Zeile ungelesen", async () => {
    faux.tabelle = [ZEILE];
    const a = (await notificationsRepository.list(LOHN)).find((n) => n.id === "q-dispo");
    const b = (await notificationsRepository.list(VERW)).find((n) => n.id === "q-dispo");
    expect(a.gelesen_am).toBe("2026-10-27T09:00:00.000Z");
    expect(b.gelesen_am).toBeNull();
    const sel = faux.aufrufe.find((x) => x.art === "from" && x.schritte.some((s) => s[0] === "range"));
    expect(sel.schritte.find((s) => s[0] === "select")[1]).toContain("notification_gelesen(profil,gelesen_am)");
  });

  it("ohne Einbettung (älterer Stand, andere Leser) gilt das gelesen_am der Zeile", () => {
    const ohne = Object.fromEntries(Object.entries(ZEILE).filter(([k]) => k !== "notification_gelesen"));
    expect(zeileAlsMeldung(ohne, "dispo:verwaltung").gelesen_am).toBe(ZEILE.gelesen_am);
    expect(zeileAlsMeldung(ZEILE).gelesen_am, "ohne Profil : die Zeile").toBe(ZEILE.gelesen_am);
  });

  it("Server ohne Migration 130200 : einmal ohne Einbettung neu lesen, mit dem gelesen_am der Zeile", async () => {
    faux.tabelle = [ZEILE];
    faux.leseFehler = { code: "PGRST200", message: "Could not find a relationship between 'notifications' and 'notification_gelesen'" };
    const b = (await notificationsRepository.list(VERW)).find((n) => n.id === "q-dispo");
    expect(b.gelesen_am).toBe(ZEILE.gelesen_am);
  });
});

describe("die Gesten schreiben nur das aktive Profil", () => {
  it("„Alle als gelesen“ : glocke_lesestand mit den Adressen des Profils ; im Lot nur, was sich änderte", async () => {
    faux.rpc.glocke_lesestand = [{ quelle_id: "q-dispo", geaendert: false }, { quelle_id: "q-verw", geaendert: true }];
    await notificationsRepository.markAlleGelesen(VERW);
    const r = faux.aufrufe.find((x) => x.art === "rpc" && x.nom === "glocke_lesestand");
    expect(r.args).toEqual({ p_profil: "dispo:verwaltung", p_quelle_ids: null, p_gelesen: true, p_an: ["dispo", "dispo:verwaltung"] });
    expect(faux.aufrufe.some((x) => x.art === "from" && x.schritte.some((s) => s[0] === "update")),
      "keine Zeile des Kontos wird für alle Profile gesetzt").toBe(false);
    const lot = faux.spuren.find((e) => e.aktion === "notifications_alle_gelesen");
    expect(lot.details.ids).toEqual(["q-verw"]);
  });

  it("„ungelesen“ mit Grund : nur dieses Profil", async () => {
    faux.tabelle = [ZEILE];
    faux.rpc.glocke_lesestand = [{ quelle_id: "q-dispo", geaendert: true }];
    const r = await notificationsRepository.markUngelesen(LOHN, "q-dispo", { grund: "nochmal ansehen" });
    expect(r.ok).toBe(true);
    const l = faux.aufrufe.find((x) => x.art === "rpc" && x.nom === "glocke_lesestand");
    expect(l.args).toEqual({ p_profil: "dispo:lohn", p_quelle_ids: ["q-dispo"], p_gelesen: false, p_an: null });
  });

  it("„ungelesen“ auf einer fremden/unbekannten Zeile bleibt « nicht gefunden »", async () => {
    faux.rpc.glocke_lesestand = [];
    await expect(notificationsRepository.markUngelesen(LOHN, "q-fremd", { grund: "x" })).rejects.toThrow("Meldung nicht gefunden");
  });

  it("ein Fehler der RPC (z. B. fremdes Profil, 42501) JETTET — kein stiller Rückfall", async () => {
    faux.rpcFehler.glocke_lesestand = { code: "42501", message: "Profil gehört nicht zu diesem Konto" };
    await expect(notificationsRepository.markGelesen(LOHN, "q-dispo")).rejects.toThrow(/Profil gehört nicht/);
    expect(faux.aufrufe.some((x) => x.art === "from" && x.schritte.some((s) => s[0] === "update"))).toBe(false);
  });
});
