// K7 · 24.12.2026 — `glocke:kopien_zusammen_1224` en mode table (la production) : « Bestätigen », « Ablehnen » et « Erinnern » de
// l'Administrator valent pour toutes SES copies du même avis. Le vrai repository ; un faux serveur qui tient les lignes et la règle
// « chacun ses lignes » (empfaenger_id = le compte). Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const S = vi.hoisted(() => ({ an: true, zeilen: [], verlauf: [], lesen: 0, kaputt: new Set(), listeKaputt: false }));
const KEY = "glocke:kopien_zusammen_1224";
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => S.an && k === "glocke:kopien_zusammen_1224" }));
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications", karteFehlt: () => false, konfigBereit: () => null }));
vi.mock("../../../supabase.js", () => {
  const from = () => {
    const f = [(z) => z.empfaenger_id === "ich"]; let patch = null, seite = false, id = null;
    const lauf = () => {
      if (seite) { S.lesen++; if (S.listeKaputt) return { data: null, error: { message: "Failed to fetch" } }; }
      if (patch && S.kaputt.has(id)) return { data: null, error: { message: "Failed to fetch" } };
      const l = S.zeilen.filter((z) => f.every((g) => g(z))); if (patch) for (const z of l) Object.assign(z, patch);
      return { data: l.map((z) => ({ ...z })), error: null, count: l.length };
    };
    const q = { select: () => q, limit: () => q, order: () => q, gt: () => q, gte: () => q, or: () => q, neq: () => q, range: (a) => { seite = true; if (a > 0) f.push(() => false); return q; }, update: (p) => { patch = p; return q; },
      eq: (s, w) => { if (s === "quelle_id") id = w; f.push((z) => String(z[s]) === String(w)); return q; }, is: (s) => { f.push((z) => z[s] == null); return q; },
      in: (s, w) => { f.push((z) => w.includes(z[s])); return q; }, then: (a, b) => Promise.resolve().then(lauf).then(a, b) };
    return q;
  };
  return { supabase: { from, auth: { getSession: async () => ({ data: { session: { user: { id: "ich" } } } }), onAuthStateChange: () => ({ data: { subscription: {} } }) },
    rpc: async (name, arg) => {
      if (name !== "glocke_lesestand") return { data: null, error: { code: "PGRST202", message: "fehlt" } };
      const l = S.zeilen.filter((z) => z.empfaenger_id === "ich" && arg.p_quelle_ids.includes(z.quelle_id));
      for (const z of l) { z.gelesen_am = arg.p_gelesen ? z.gelesen_am || new Date().toISOString() : null; z.notification_gelesen = z.gelesen_am ? [{ profil: arg.p_profil, gelesen_am: z.gelesen_am }] : []; }
      return { data: l.map((z) => ({ quelle_id: z.quelle_id, geaendert: true })), error: null };
    } } };
});
vi.mock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async (e) => { S.verlauf.push(e); }, ohneWarten: async (p) => p, verlaufListe: async () => [] }));
import { setDemo } from "../../../lib/storage.js";
import { notificationsRepository as repo, _lesestandZuruecksetzen } from "../repository.js";
import { zaehleUngelesen } from "../logic.js";
import { glockeZeilen } from "../glockeZeilen.js";

const ADMIN = { art: "dispo", drole: "master" }, TITEL = "Erfundenes Ereignis";
const zeile = (rolle, o = {}) => ({ id: "z-" + rolle + (o.empfaenger_id || ""), empfaenger_id: "ich", quelle_id: "krit-erf:" + rolle, an: "dispo:" + rolle, typ: "audit_erfunden", prioritaet: "kritisch", titel: TITEL, text: "Testfall", ziel: { view: "home" },
  deadline: "2026-12-24T10:00:00.000Z", daten: null, created_at: "2026-12-24T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null, abgelehnt_am: null, ablehnung_grund: null, zurueckgezogen_am: null, notification_gelesen: [], ...o });
const von = (id, wer = "ich") => S.zeilen.find((z) => z.quelle_id === id && z.empfaenger_id === wer);
const L = "krit-erf:lohn", E = "krit-erf:einsatzleiter", Q = "krit-erf:qm";
const offen = async () => { glockeZeilen.vergessen(); return zaehleUngelesen((await repo.list(ADMIN)).filter((n) => n.typ === "audit_erfunden")); };
const akte = (a) => S.verlauf.filter((e) => e.aktion === a).map((e) => e.ref).sort();
beforeEach(() => {
  setDemo(false); Object.assign(S, { an: true, verlauf: [], lesen: 0, listeKaputt: false }); S.kaputt.clear(); _lesestandZuruecksetzen(); glockeZeilen.vergessen();
  S.zeilen = [zeile("lohn"), zeile("einsatzleiter"), zeile("qm"), zeile("lohn", { empfaenger_id: "andere" })];
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe(KEY + " AN", () => {
  it("bestaetigen : alle eigenen Kopien, je eine Zeile im Verlauf ; die Kopie einer anderen Person bleibt offen", async () => {
    expect(await offen()).toBe(1); await repo.bestaetigen(ADMIN, L);
    for (const id of [L, E, Q]) { expect(von(id).bestaetigt_am).toBeTruthy(); expect(von(id).gelesen_am).toBeTruthy(); }
    expect(von(L, "andere")).toMatchObject({ bestaetigt_am: null, gelesen_am: null }); expect(akte("notification_bestaetigt")).toEqual([E, L, Q]); expect(await offen()).toBe(0);
  });
  it("ablehnen : derselbe Grund auf jeder Kopie", async () => {
    await repo.ablehnen(ADMIN, E, "Termin passt nicht");
    for (const id of [L, E, Q]) expect(von(id)).toMatchObject({ ablehnung_grund: "Termin passt nicht" }); expect(von(L, "andere").abgelehnt_am).toBe(null); expect(await offen()).toBe(0);
  });
  it("erinnern : jede Kopie bekommt die neue Frist, die Antwort ist die der gezeigten", async () => {
    const r = await repo.erinnern(ADMIN, L, 24); expect(r.ok).toBe(true); for (const id of [L, E, Q]) expect(new Date(von(id).deadline).getTime()).toBeGreaterThan(Date.now() + 23 * 3600000);
    expect(von(L, "andere").deadline).toBe("2026-12-24T10:00:00.000Z"); expect(akte("notification_erinnerung")).toEqual([E, L, Q]);
  });
  it("anderer Text, anderes Ziel, anderer Vorrang, anderer Vorgang : unberührt", async () => {
    S.zeilen = [zeile("lohn"), zeile("einsatzleiter", { text: "Anderer Fall" }), zeile("qm", { ziel: { view: "home", id: "2" } }), zeile("verwaltung", { prioritaet: "wichtig" }), zeile("fuhrpark", { quelle_id: "krit-zwei:fuhrpark" })];
    await repo.bestaetigen(ADMIN, L); expect(S.zeilen.map((z) => !!z.bestaetigt_am)).toEqual([true, false, false, false, false]);
  });
  it("eine schon entschiedene Kopie behält ihren Stand", async () => {
    Object.assign(von(E), { bestaetigt_am: "2026-12-24T09:00:00.000Z", gelesen_am: "2026-12-24T09:00:00.000Z" }); await repo.ablehnen(ADMIN, L, "nein");
    expect(von(E)).toMatchObject({ bestaetigt_am: "2026-12-24T09:00:00.000Z", abgelehnt_am: null }); expect(von(Q).ablehnung_grund).toBe("nein");
  });
  for (const [geste, wert] of [["bestaetigen"], ["ablehnen", "nein"], ["erinnern", 3]]) it(geste + " : eine Kopie scheitert → ein Fehler, sie bleibt offen, die übrigen sind gespeichert ; der zweite Versuch schließt sie", async () => {
    S.kaputt.add(E); await expect(repo[geste](ADMIN, L, wert)).rejects.toThrow("Nicht für alle Kopien dieser Meldung gespeichert");
    const fertig = (id) => (geste === "erinnern" ? von(id).deadline !== "2026-12-24T10:00:00.000Z" : !!von(id).bestaetigt_am); expect([L, E, Q].map(fertig)).toEqual([true, false, true]); expect(await offen()).toBe(1);
    if (geste !== "erinnern") { glockeZeilen.vergessen(); expect((await repo.list(ADMIN)).find((n) => n.typ === "audit_erfunden").id).toBe(E); }
    S.kaputt.clear(); await repo[geste](ADMIN, E, wert); expect([L, E, Q].map(fertig)).toEqual([true, true, true]);
  });
  it("die gezeigte Meldung scheitert : ihr Fehler, keine Kopie wird berührt", async () => {
    S.kaputt.add(L); await expect(repo.bestaetigen(ADMIN, L)).rejects.toThrow("Failed to fetch"); expect(S.zeilen.some((z) => z.bestaetigt_am)).toBe(false);
  });
  it("die Liste ist nicht lesbar : die gezeigte ist gespeichert, der Fehler sagt, dass Kopien offen sein können", async () => {
    S.listeKaputt = true; await expect(repo.bestaetigen(ADMIN, L)).rejects.toThrow("Nicht für alle Kopien"); expect(von(L).bestaetigt_am).toBeTruthy(); expect(von(E).bestaetigt_am).toBe(null);
  });
  it("Doppelklick : jede Kopie einmal entschieden, einmal im Verlauf", async () => {
    await Promise.all([repo.bestaetigen(ADMIN, L), repo.bestaetigen(ADMIN, L)]); expect(akte("notification_bestaetigt")).toEqual([E, L, Q]);
  });
  it("Doppelklick auf « Ablehnen » : der zweite sagt « Bereits bestätigt », nichts doppelt", async () => {
    const r = await Promise.allSettled([repo.ablehnen(ADMIN, L, "nein"), repo.ablehnen(ADMIN, L, "nein")]); expect(r.map((x) => x.status)).toEqual(["fulfilled", "rejected"]); expect(r[1].reason.message).toBe("Bereits bestätigt"); expect(akte("notification_abgelehnt")).toEqual([E, L, Q]);
  });
  it("ein anderes Profil : nur die eigene Meldung, keine Lesung mehr", async () => {
    await repo.bestaetigen({ art: "dispo", drole: "lohn" }, L); expect([L, E, Q].map((id) => !!von(id).bestaetigt_am)).toEqual([true, false, false]); expect(S.lesen).toBe(0);
  });
});

describe(KEY + " AUS : wie heute", () => {
  for (const [geste, wert] of [["bestaetigen"], ["ablehnen", "nein"], ["erinnern", 3]]) it(geste + " : nur die gezeigte Meldung, keine Lesung der Liste", async () => {
    S.an = false; const vor = JSON.stringify([von(E), von(Q)]); await repo[geste](ADMIN, L, wert); expect(JSON.stringify([von(E), von(Q)])).toBe(vor); expect(S.lesen).toBe(0); expect(S.verlauf.map((e) => e.ref)).toEqual([L]); expect(await offen()).toBe(1);
  });
});
