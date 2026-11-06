// ============================================================
//  06.11.2026 · DISPO-TEAM, relecture P2C — MJ4 et mn4 : la cloche ne montre
//  RIEN avant l'heure, sur les backends RÉELS (`tables`, `kv`), pas seulement
//  en démo. Les mutants M2c (filtre retiré en tables) et M2d (en kv) meurent ici.
//  Une ligne écrite par notify (`daten` vide, colonne `sichtbar_ab` seule) aussi.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ backend: "tables", tabelle: [], selects: [], ohneSpalte: false }));
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? faux.backend : "kv"), kvAus: () => false };
});
function anfrage() {
  const schritte = [];
  const b = new Proxy({}, { get(_, p) {
    if (p === "then") {
      const bereich = schritte.find((x) => x[0] === "range");
      // 06.11 (relecture finale m1) : le mock RESPECTE les colonnes du select — un champ non demandé ne revient pas ;
      // `ohneSpalte` : un serveur sans 20261106140000 répond 42703 à « sichtbar_ab ».
      const sel = schritte.find((x) => x[0] === "select"); faux.selects.push(sel && sel[1]);
      if (faux.ohneSpalte && sel && /sichtbar_ab/.test(String(sel[1]))) return (ok) => Promise.resolve({ data: null, error: { code: "42703", message: "column notifications.sichtbar_ab does not exist" } }).then(ok);
      const cols = sel ? String(sel[1]).split(",").map((c) => c.trim()).filter((c) => /^[a-z_]+$/.test(c)) : null;
      const roh = bereich ? faux.tabelle.slice(bereich[1], bereich[2] + 1) : faux.tabelle;
      const data = cols ? roh.map((z) => Object.fromEntries(cols.filter((c) => c in z).map((c) => [c, z[c]]))) : roh;
      return (ok) => Promise.resolve({ data, error: null }).then(ok);
    }
    return (...args) => { schritte.push([p, ...args]); return b; };
  } });
  return b;
}
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-eva" } } } }) },
    from: () => anfrage(),
    rpc: async () => ({ data: null, error: null }),
  },
}));

import { notificationsRepository, _gesendetVergessen, KV_NOTIF_V2_KEY } from "../repository.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { glockeZeilen } from "../glockeZeilen.js";

const WHO = { art: "dispo", drole: "einsatzleiter", kontoId: "u-eva" };
const morgen = new Date(Date.now() + 864e5).toISOString();
const gestern = new Date(Date.now() - 864e5).toISOString();
const zeile = (quelle_id, extra = {}) => ({ id: "r-" + quelle_id, quelle_id, an: "konto:u-eva", typ: "dispo_nachricht", prioritaet: "wichtig",
  titel: "Erinnerung von Tom Leiter", text: "", ziel: null, deadline: null, daten: {}, created_at: gestern, gelesen_am: null, bestaetigt_am: null, ...extra });

let store;
beforeEach(() => {
  faux.ohneSpalte = false;
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  if (_gesendetVergessen) _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; setDemo(true); });

describe("MJ4 · tables : nicht vor der Zeit", () => {
  it("daten.sichtbarAb in der Zukunft : unsichtbar ; vorbei : sichtbar", async () => {
    faux.backend = "tables";
    faux.tabelle = [zeile("dm:p1:konto:u-eva", { daten: { sichtbarAb: morgen } }), zeile("dm:p2:konto:u-eva", { daten: { sichtbarAb: gestern } })];
    const ids = (await notificationsRepository.list(WHO)).map((n) => n.id);
    expect(ids).not.toContain("dm:p1:konto:u-eva");
    expect(ids).toContain("dm:p2:konto:u-eva");
  });
  it("mn4 · nur die Spalte sichtbar_ab (Weg notify, daten leer) : ebenfalls unsichtbar", async () => {
    faux.backend = "tables";
    faux.tabelle = [zeile("dm:p3:konto:u-eva", { daten: null, sichtbar_ab: morgen })];
    // m1 : la LECTURE COMPLÈTE aussi (mémoire incrémentale vidée : pas d'héritage du test d'avant).
    glockeZeilen.vergessen(); faux.selects.length = 0;
    expect((await notificationsRepository.list(WHO)).map((n) => n.id)).not.toContain("dm:p3:konto:u-eva");
    expect(faux.selects.some((x) => /sichtbar_ab/.test(String(x))), "la lecture complète demande sichtbar_ab").toBe(true);
  });
  it("m1/m6 · serveur SANS 20261106140000 (42703 sur sichtbar_ab) : la lecture complète se replie, pas d'erreur", async () => {
    faux.backend = "tables"; faux.ohneSpalte = true;
    faux.tabelle = [zeile("dm:p4:konto:u-eva", { daten: { sichtbarAb: morgen } }), zeile("dm:p5:konto:u-eva")];
    glockeZeilen.vergessen(); faux.selects.length = 0;
    try {
      const ids = (await notificationsRepository.list(WHO)).map((n) => n.id);
      expect(ids).toContain("dm:p5:konto:u-eva");
      expect(ids).not.toContain("dm:p4:konto:u-eva");   // daten.sichtbarAb tient toujours
    } finally { faux.ohneSpalte = false; }
  });
});

describe("MJ4 · kv : nicht vor der Zeit", () => {
  it("state:notifv2 mit sichtbarAb in der Zukunft : unsichtbar ; vorbei : sichtbar", async () => {
    faux.backend = "kv";
    store[KV_NOTIF_V2_KEY] = JSON.stringify([
      { id: "dm:k1:konto:u-eva", an: "konto:u-eva", typ: "dispo_nachricht", titel: "Erinnerung", sichtbarAb: morgen, created_at: gestern },
      { id: "dm:k2:konto:u-eva", an: "konto:u-eva", typ: "dispo_nachricht", titel: "Erinnerung", sichtbarAb: gestern, created_at: gestern },
    ]);
    const ids = (await notificationsRepository.list(WHO)).map((n) => n.id);
    expect(ids).not.toContain("dm:k1:konto:u-eva");
    expect(ids).toContain("dm:k2:konto:u-eva");
  });
});
