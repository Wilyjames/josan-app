// 25.12.2026 — UNE NACHRICHT EN ROUTE N'EST PAS RENVOYÉE. LOTS-VILLE : « LV fast verbraucht » partait deux fois, deux fois sur quatre, quand
// la ville était ouverte. La mémoire d'envoi ne se remplit qu'à la réponse du serveur : deux tours rapprochés passaient tous les deux.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ gesendet: [], fehler: 0, tor: null }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications" }));
vi.mock("../../../supabase.js", () => ({ supabase: {
  auth: { getSession: async () => ({ data: { session: { user: { id: "u-1" } } } }) },
  rpc: async (nom, args) => {
    if (nom !== "glocke_senden") return { data: nom === "glocke_meldungen" ? [] : null, error: null };
    faux.gesendet.push(args.p_liste.map((n) => n.id));
    if (faux.tor) await faux.tor;
    if (faux.fehler > 0) { faux.fehler -= 1; return { data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } }; }
    return { data: { geschrieben: args.p_liste.length, empfaenger: 1, unveraendert: 0 }, error: null };
  } } }));

import { notificationsRepository, _gesendetVergessen } from "../repository.js";
import { waechterTor } from "../waechterTor.js";
import { verbrauchLauf } from "../../projekte/lvVerbrauchLauf1213.js";

const G = (id, titel = "T") => ({ id, an: "dispo:lnb", typ: "test", titel });
let auf;
const langsam = () => { faux.tor = new Promise((ok) => { auf = () => { faux.tor = null; ok(); }; }); };
const bisGesendet = async (n) => { for (let i = 0; i < 200 && faux.gesendet.length < n; i++) await new Promise((r) => setTimeout(r, 2)); };
beforeEach(() => { const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }; faux.gesendet = []; faux.fehler = 0; faux.tor = null; _gesendetVergessen(); });
afterEach(() => { delete globalThis.localStorage; });

describe("une Nachricht de fond en route", () => {
  it("deux lots identiques rapprochés : un seul envoi, les deux appelants ont leur réponse", async () => {
    langsam();
    const a = notificationsRepository.sendeAlle([G("x1")]); await bisGesendet(1);
    const b = notificationsRepository.sendeAlle([G("x1"), G("x2")]);
    await new Promise((r) => setTimeout(r, 20)); auf();
    expect((await a).map((n) => n.id)).toEqual(["x1"]); expect((await b).map((n) => n.id)).toEqual(["x1", "x2"]);
    expect(faux.gesendet).toEqual([["x1"], ["x2"]]);
  });
  it("`sende` pendant un lot, et l'inverse : un seul envoi", async () => {
    langsam();
    const a = notificationsRepository.sendeAlle([G("y1")]); await bisGesendet(1); const b = notificationsRepository.sende(G("y1"));
    await new Promise((r) => setTimeout(r, 20)); auf(); await a; expect((await b).id).toBe("y1");
    expect(faux.gesendet).toEqual([["y1"]]);
  });
  it("un texte CHANGÉ part tout de suite", async () => {
    langsam();
    const a = notificationsRepository.sendeAlle([G("z1", "alt")]); await bisGesendet(1); const b = notificationsRepository.sendeAlle([G("z1", "neu")]);
    await bisGesendet(2); expect(faux.gesendet).toHaveLength(2); auf(); await a; await b;
  });
  it("le premier échoue : le jumeau part lui-même, rien n'est perdu", async () => {
    langsam(); faux.fehler = 1;
    const a = notificationsRepository.sendeAlle([G("f1")]).catch((e) => e); await bisGesendet(1); const b = notificationsRepository.sendeAlle([G("f1")]);
    await new Promise((r) => setTimeout(r, 20)); auf(); await a; expect((await b)[0].id).toBe("f1");
    expect(faux.gesendet.length).toBeGreaterThanOrEqual(2);
  });
  it("retirée pendant l'envoi puis reposée : elle repart", async () => {
    langsam();
    const a = notificationsRepository.sendeAlle([G("r1")]); await bisGesendet(1); await notificationsRepository.zurueckziehenAlle(["r1"]);
    const b = notificationsRepository.sendeAlle([G("r1")]); await bisGesendet(2); expect(faux.gesendet).toHaveLength(2); auf(); await a; await b;
  });
});

describe("« LV fast verbraucht » : le gardien passe par sa porte", () => {
  const d = { projekte: [{ id: "pj1", titel: "Muster", lose: [{ id: "A", projektNr: "M-1", zeitraum: { von: "2026-12-01", bis: "2027-12-31" }, positionen: [{ nr: "01", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }], abrufe: [{ ln: "LN 1", mengen: { "01": 95 } }], rechnungsSchluessel: [] }] }], nachtraege: [] };
  it("la source relue pendant l'envoi : chaque avis part une fois", async () => {
    const tor = waechterTor(), schon = new Set(), lot = vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async (l) => { await new Promise((r) => setTimeout(r, 10)); return l; });
    vi.spyOn(notificationsRepository, "raeumeAuf").mockResolvedValue({ entfernt: 0, ids: [] });
    const [a, b] = await Promise.all([verbrauchLauf(d, schon, { tor }), verbrauchLauf({ ...d }, schon, { tor })]);
    expect(a.soll).toBeGreaterThan(0); expect(lot).toHaveBeenCalledTimes(1); expect(a.gesendet + b.gesendet).toBe(a.gesendet);
    vi.restoreAllMocks();
  });
});
