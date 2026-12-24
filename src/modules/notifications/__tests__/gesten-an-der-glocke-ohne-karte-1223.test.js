// app_config tombé à l'ouverture : « gelesen », la Quittung, le refus et le retrait partaient dans state:notifstatus / state:notifv2, que la production (« tables ») ne lit pas.
// Ils attendent maintenant sur l'appareil et passent avec la carte. Le vrai repository, la vraie file, un faux serveur qui tient les lignes de la table. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const S = vi.hoisted(() => ({ karte: null, uid: "u1", netz: true, zeilen: new Map(), rpc: [], kv: new Map(), schreiben: [], verlauf: [] }));
const weg = { data: null, error: { message: "Failed to fetch" } };
const anfrage = (tab) => {
  const f = []; let patch = null;
  const lauf = () => {
    if (!S.netz) return weg;
    const l = [...S.zeilen.values()].filter((z) => !z.weg && f.every((g) => g(z))); if (patch) for (const z of l) Object.assign(z, patch);
    return { data: l.map((z) => ({ ...z })), error: null };
  };
  const q = { select: () => q, neq: () => q, limit: () => q, order: () => q, range: (von) => { if (von > 0) f.push(() => false); return q; }, update: (p) => { patch = p; return q; }, eq: (s, w) => { f.push((z) => String(z[s]) === String(w)); return q; }, is: (s, w) => { f.push((z) => (z[s] == null) === (w == null)); return q; },
    in: (s, w) => { if (tab === "app_config") return Promise.resolve(S.karte ? { data: [{ key: "read_from", value: S.karte }], error: null, status: 200 } : { data: null, error: { message: "Störung" }, status: 503 }); f.push((z) => w.map(String).includes(String(z[s]))); return q; }, then: (a, b) => Promise.resolve().then(lauf).then(a, b) };
  return q;
};
vi.mock("../../../supabase.js", () => ({ supabase: {
  from: anfrage, auth: { getSession: async () => ({ data: { session: S.uid ? { user: { id: S.uid } } : null } }), onAuthStateChange: () => ({ data: { subscription: {} } }) },
  rpc: async (name, arg) => {
    if (!S.netz) return weg; S.rpc.push(name);
    if (name === "glocke_lesestand") { const aus = []; for (const id of arg.p_quelle_ids || []) { const z = S.zeilen.get(id); if (!z || z.weg) continue; const g = !!z.gelesen_am !== arg.p_gelesen; z.gelesen_am = arg.p_gelesen ? z.gelesen_am || new Date().toISOString() : null; aus.push({ quelle_id: id, geaendert: g }); } return { data: aus, error: null }; }
    if (name === "glocke_zurueckziehen") { let n = 0; for (const id of arg.p_ids) if (S.zeilen.has(id)) { S.zeilen.get(id).weg = true; n++; } return { data: n, error: null }; }
    if (name === "glocke_senden") { for (const n of arg.p_liste) S.zeilen.set(n.id, { ...zeile(n.id), titel: n.titel, created_at: new Date().toISOString() }); return { data: { geschrieben: 1, empfaenger: 1 }, error: null }; }
    return { data: null, error: { code: "PGRST202", message: "fehlt" } };
  },
} }));
vi.mock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), verlaufEintrag: async (e) => { S.verlauf.push(e); }, logEreignis: async (e) => { S.verlauf.push(e); }, spur: async (e) => { S.verlauf.push(e); }, verlaufListe: async () => S.verlauf }));
const zeile = (id, o = {}) => ({ quelle_id: id, an: "dispo:qm", typ: "aufgabe_zugewiesen", titel: "Muster " + id, created_at: "2026-12-23T06:00:00.000Z", gelesen_am: null, bestaetigt_am: null, abgelehnt_am: null, ablehnung_grund: null, ...o });
const TABELLEN = { notifications: "tables", "notifications:kv": "aus" }, WER = { art: "dispo", drole: "qm" }, T0 = "2026-12-23T07:00:00.000Z";
let speicher, app;
const ruhe = async (ms) => { await vi.advanceTimersByTimeAsync(ms); };
async function seite() {
  vi.resetModules(); (await import("../../../lib/storage.js")).setDemo(false);
  const R = await import("../repository.js"), F = await import("../../../data/backendFlag.js"); F.schalterAn("x"); await ruhe(4100);
  const tun = async (g, ...a) => { const p = R.notificationsRepository[g](...a).then((r) => ({ r }), (e) => ({ e: e.message })); await ruhe(4100); return p; };
  return { R, F, tun, karte: async (k = TABELLEN) => { S.karte = k; F.karteNachholen(); await ruhe(4000); F.karteNachholen(); await ruhe(500); } };
}
const gesten = () => JSON.parse(speicher.get("josan.glocke.gesten") || "[]");
const altesMagazin = () => S.schreiben.filter((k) => /notifstatus|notifv2/.test(k));
beforeEach(async () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date(T0)); Object.assign(S, { karte: null, uid: "u1", netz: true, rpc: [], schreiben: [], verlauf: [] }); S.kv.clear(); S.zeilen.clear(); for (const id of ["a", "b", "c"]) S.zeilen.set(id, zeile(id));
  S.kv.set("state:notifv2", JSON.stringify(["a", "b"].map((id) => ({ id, ...zeile(id) })))); speicher = new Map();
  const ls = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k), key: () => null, length: 0 };
  const magazin = { get: async (k) => (S.kv.has(k) ? { key: k, value: S.kv.get(k), version: 1 } : null), set: async (k, v) => { S.schreiben.push(k); S.kv.set(k, v); return { version: 1 }; }, subscribe: () => () => {} };
  vi.stubGlobal("localStorage", ls); vi.stubGlobal("window", { localStorage: ls, storage: magazin, addEventListener() {}, removeEventListener() {}, atob: globalThis.atob, btoa: globalThis.btoa });
  vi.spyOn(console, "warn").mockImplementation(() => {}); app = await seite();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Gesten an der Glocke ohne Schalterkarte", () => {
  it("die Quittung wartet auf dem Gerät und kommt mit der Karte an, mit der Zeit des Tippens ; die Person sieht sie sofort", async () => {
    const vor = Date.now(); expect(await app.tun("bestaetigen", WER, "a")).toEqual({ r: undefined }); const nach = Date.now(); expect(S.zeilen.get("a").bestaetigt_am).toBe(null); expect(altesMagazin()).toEqual([]);
    expect((await app.tun("list", WER)).r.find((n) => n.id === "a").bestaetigt_am).toBeTruthy(); await ruhe(20 * 60_000);
    await app.karte(); const z = S.zeilen.get("a"), t = new Date(z.bestaetigt_am).getTime(); expect(t).toBeGreaterThanOrEqual(vor); expect(t).toBeLessThanOrEqual(nach); expect(z.gelesen_am).toBeTruthy(); expect(gesten()).toEqual([]); expect(altesMagazin()).toEqual([]);
  });
  it("die Ablehnung : mit ihrem Grund ; ein zweites Ablehnen sagt « Bereits bestätigt »", async () => {
    await app.tun("ablehnen", WER, "a", "Termin passt nicht"); expect((await app.tun("ablehnen", WER, "a", "x")).e).toBe("Bereits bestätigt"); await app.karte();
    expect(S.zeilen.get("a")).toMatchObject({ ablehnung_grund: "Termin passt nicht" }); expect(S.zeilen.get("a").abgelehnt_am).toBeTruthy(); expect(gesten()).toEqual([]);
  });
  it("gelesen, und « alle gelesen » nur für das, was zu sehen war", async () => {
    await app.tun("markGelesen", WER, "c"); await app.tun("markAlleGelesen", WER); S.zeilen.set("neu", zeile("neu")); await app.karte();
    expect(["a", "b", "c", "neu"].map((id) => !!S.zeilen.get(id).gelesen_am)).toEqual([true, true, true, false]);
  });
  it("der Rückzug : die Glocke eines erledigten Vorgangs erlischt mit der Karte ; danach neu gesendet, bleibt sie", async () => {
    await app.tun("zurueckziehen", "a"); await app.tun("zurueckziehenAlle", ["b", "c"]); expect((await app.tun("list", WER)).r).toEqual([]);
    await app.tun("sende", { id: "b", an: "dispo:qm", typ: "aufgabe_zugewiesen", titel: "wieder offen", text: "x", ziel: { view: "todo", id: "b" } }); await app.karte();
    expect(["a", "b", "c"].map((id) => !!S.zeilen.get(id).weg)).toEqual([true, false, true]); expect(altesMagazin()).toEqual([]);
  });
  it("die Quittung zurückgenommen, bevor die Karte da ist : die Reihenfolge des Tippens gilt", async () => {
    await app.tun("bestaetigen", WER, "a"); expect((await app.tun("quittungZuruecknehmen", WER, "a", {})).e).toMatch(/Begründung/); expect((await app.tun("quittungZuruecknehmen", WER, "a", { grund: "vertippt" })).r).toEqual({ ok: true }); await app.karte(); expect(S.zeilen.get("a").bestaetigt_am).toBe(null);
    expect(gesten()).toEqual([]);
  });
  it("nach dem Neuladen, und drei Tage später : sie kommt an ; ein anderes Konto sendet sie nicht", async () => {
    await app.tun("bestaetigen", WER, "a"); vi.setSystemTime(new Date("2026-12-26T07:00:00.000Z")); S.uid = "u2"; const fremd = await seite(); await fremd.karte(); await fremd.R.glockenNachholen(); await ruhe(200); expect(S.zeilen.get("a").bestaetigt_am).toBe(null); expect(gesten()).toHaveLength(1);
    S.uid = "u1"; const wieder = await seite(); await wieder.R.glockenNachholen(); await ruhe(200); expect(S.zeilen.get("a").bestaetigt_am.slice(0, 10)).toBe("2026-12-23"); expect(gesten()).toEqual([]);
  });
  it("die Meldung wurde inzwischen neu gesendet : die alte Quittung deckt sie nicht", async () => {
    await app.tun("bestaetigen", WER, "a"); await ruhe(3600_000); S.zeilen.set("a", zeile("a", { created_at: new Date().toISOString(), text: "geändert" })); await app.karte(); expect(S.zeilen.get("a").bestaetigt_am).toBe(null); expect(gesten()).toEqual([]);
  });
  it("die Karte ist da, das Netz fällt beim Nachspielen aus : die Geste bleibt und kommt beim nächsten Mal an", async () => {
    await app.tun("bestaetigen", WER, "a"); S.netz = false; await app.karte(); expect(gesten()).toHaveLength(1); S.netz = true; await app.R.glockenNachholen(); await ruhe(200); expect(S.zeilen.get("a").bestaetigt_am).toBeTruthy(); expect(gesten()).toEqual([]);
  });
  it("ohne Speicher des Geräts : ein Fehler, den die Person sieht", async () => {
    globalThis.localStorage.setItem = () => { throw new Error("voll"); }; expect((await app.tun("bestaetigen", WER, "a")).e).toMatch(/nicht gespeichert/);
  });
  it("mit gelesener Karte ändert sich nichts : sofort am Server, nichts auf dem Gerät", async () => {
    S.karte = TABELLEN; const s = await seite(); await s.tun("bestaetigen", WER, "a"); await s.tun("zurueckziehen", "b"); expect(S.zeilen.get("a").bestaetigt_am).toBeTruthy(); expect(S.zeilen.get("b").weg).toBe(true); expect(speicher.has("josan.glocke.gesten")).toBe(false);
  });
  it("die Karte nennt das alte Magazin : die Geste geht dorthin", async () => {
    await app.tun("bestaetigen", WER, "a"); await app.karte({ andere: "an" }); await ruhe(1000); expect(S.zeilen.get("a").bestaetigt_am).toBe(null); expect(altesMagazin()).toContain("state:notifstatus"); expect(gesten()).toEqual([]);
  });
});

// K7 · 24.12.2026 : die wartende Geste des Administrators, nachgespielt unter `glocke:kopien_zusammen_1224`.
describe("nachgespielt mit allen Kopien (glocke:kopien_zusammen_1224)", () => {
  const AN = { ...TABELLEN, "glocke:kopien_zusammen_1224": "an" }, ADMIN = { art: "dispo", drole: "master" };
  const kopie = (r, o = {}) => zeile("k:" + r, { id: "z" + r, empfaenger_id: "u1", an: "dispo:" + r, titel: "Muster", text: "", ...o });
  it("alle Kopien, mit der Zeit des Tippens ; eine später gesendete Kopie bleibt offen", async () => {
    for (const r of ["qm", "lohn"]) S.zeilen.set("k:" + r, kopie(r)); await app.tun("bestaetigen", ADMIN, "k:qm"); await ruhe(3600_000);
    S.zeilen.set("k:fuhrpark", kopie("fuhrpark", { created_at: new Date().toISOString() })); await app.karte(AN); await ruhe(500);
    expect(S.zeilen.get("k:qm").bestaetigt_am).toBeTruthy(); expect(S.zeilen.get("k:lohn").bestaetigt_am).toBe(S.zeilen.get("k:qm").bestaetigt_am); expect(S.zeilen.get("k:qm").bestaetigt_am.slice(0, 13)).toBe("2026-12-23T07"); expect(S.zeilen.get("k:fuhrpark").bestaetigt_am).toBe(null); expect(gesten()).toEqual([]);
  });
  it("auch mit netz:signal_einmal_1204 (so steht die Produktion) : die später gesendete Kopie bleibt offen", async () => {
    for (const r of ["qm", "lohn"]) S.zeilen.set("k:" + r, kopie(r)); await app.tun("bestaetigen", ADMIN, "k:qm"); await ruhe(3600_000);
    S.zeilen.set("k:fuhrpark", kopie("fuhrpark", { created_at: new Date().toISOString() })); await app.karte({ ...AN, "netz:signal_einmal_1204": "an" }); await ruhe(500);
    expect(["qm", "lohn", "fuhrpark"].map((r) => !!S.zeilen.get("k:" + r).bestaetigt_am)).toEqual([true, true, false]); expect(gesten()).toEqual([]);
  });
});

// K7 · 24.12.2026 : mit netz:signal_einmal_1204 (in Produktion an) trug die nachgespielte Quittung die Zeit des Nachspielens.
describe("die Zeit des Tippens gilt auch mit netz:signal_einmal_1204", () => {
  const AN = { ...TABELLEN, "netz:signal_einmal_1204": "an" }, FP = { art: "dispo", drole: "fuhrpark" };
  const tuev = (id, o = {}) => S.zeilen.set(id, zeile(id, { id: "z" + id, empfaenger_id: "u1", an: "dispo:fuhrpark", typ: "fz_tuev", titel: "TÜV-Termin planen", text: "Muster", prioritaet: "wichtig", ...o }));
  const E30 = "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark", E14 = "fz-tuev:fz-t3-1:2027-01-31:14:dispo:fuhrpark", E7 = "fz-tuev:fz-t3-1:2027-01-31:7:dispo:fuhrpark";
  for (const [geste, spur] of [["bestaetigen", "notification_bestaetigt"], ["ablehnen", "notification_abgelehnt"]]) it(`${geste} : Zeile und Verlauf nennen die Zeit des Tippens`, async () => {
    await app.tun(geste, WER, "a", "Grund"); await ruhe(3600_000); await app.karte(AN); await ruhe(500);
    const z = S.zeilen.get("a"); expect(z.bestaetigt_am.slice(0, 13)).toBe("2026-12-23T07"); expect(S.verlauf.find((x) => x.aktion === spur)).toMatchObject({ nachher: z.bestaetigt_am }); expect(gesten()).toEqual([]);
  });
  it("die Meldungen desselben Sachverhalts : dieselbe Zeit ; was erst danach gesendet wurde, bleibt offen", async () => {
    tuev(E30); tuev(E14); await app.tun("bestaetigen", FP, E30); await ruhe(3600_000); tuev(E7, { created_at: new Date().toISOString() });
    await app.karte(AN); await ruhe(500); const t = S.zeilen.get(E30).bestaetigt_am;
    expect(t.slice(0, 13)).toBe("2026-12-23T07"); expect(S.zeilen.get(E14).bestaetigt_am).toBe(t); expect(S.zeilen.get(E7).bestaetigt_am).toBe(null); expect(gesten()).toEqual([]);
  });
  it("mit Netz und Karte bleibt es die Zeit jetzt, auch für die Geschwister", async () => {
    S.karte = AN; const s = await seite(); tuev(E30); tuev(E14); await ruhe(3600_000); await s.tun("bestaetigen", FP, E30);
    expect(S.zeilen.get(E30).bestaetigt_am.slice(0, 13)).toBe("2026-12-23T08"); expect(S.zeilen.get(E14).bestaetigt_am.slice(0, 13)).toBe("2026-12-23T08");
  });
});
