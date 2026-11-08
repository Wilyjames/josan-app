// B.notif · AUDIT-2 S6 (C.aud-notif, recette) — en mode tables, une cloche
// d'affectation retirée AILLEURS (pas par ce client) restait dans le mémo
// d'envoi : la replanification identique qui suit était avalée (1 seul
// glocke_senden au lieu de 2). DONNÉES INVENTÉES. Montage : perf-wp1.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ lesungen: 0, tabelle: [], uid: "u-wp1", getUser: 0, warten: null, rpc: [], rpcAntwort: null }));

vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv") };
});

function anfrage() {
  const schritte = [];
  const b = new Proxy({}, {
    get(_, p) {
      if (p === "then") {
        const istUpdate = schritte.some((s) => s[0] === "update");
        const bereich = schritte.find((s) => s[0] === "range");
        if (!istUpdate) faux.lesungen += 1;
        const gelesen = bereich ? faux.tabelle.slice(bereich[1], bereich[2] + 1) : faux.tabelle;
        const r = { data: istUpdate ? faux.tabelle.map((z) => ({ quelle_id: z.quelle_id })) : gelesen, error: null };
        // `warten` ne retient que les LECTURES : une écriture passe et se termine.
        return (ok) => ((!istUpdate && faux.warten) || Promise.resolve()).then(() => r).then(ok);
      }
      return (...args) => { schritte.push([p, ...args]); return b; };
    },
  });
  return b;
}
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: faux.uid ? { user: { id: faux.uid } } : null } }),
      getUser: async () => { faux.getUser += 1; throw new Error("getUser ist ein Netzwerkaufruf"); },
    },
    from: () => anfrage(),
    rpc: async (nom, args) => { faux.rpc.push({ nom, args }); return { data: faux.rpcAntwort, error: null }; },
  },
}));

import { notificationsRepository, schichtGlockenErledigen, _gesendetVergessen } from "../../modules/notifications/repository.js";
import { schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.lesungen = 0; faux.tabelle = []; faux.uid = "u-s6"; faux.getUser = 0; faux.warten = null;
  faux.rpc = []; faux.rpcAntwort = null; _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

const ZIEL = { wi: 0, weekTag: "2026-KW45", block: 0, tag: 2 };
const sendungen = () => faux.rpc.filter((r) => r.nom === "glocke_senden").length;

describe("S6 · après un retrait ailleurs, la même affectation sonne de nouveau", () => {
  it("sende X → retrait ailleurs → Schicht soldée → sende X : deux glocke_senden", async () => {
    const x = schichtZuweisungNotif("ma-test-1", "Baustelle Test", ZIEL);
    expect(x.id).toBeTruthy();
    await notificationsRepository.sende(x);
    expect(sendungen()).toBe(1);
    // retrait fait ailleurs (autre appareil, serveur) : la table ne l'a plus,
    // et ce client ne l'a pas vu partir.
    faux.tabelle = [];
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockResolvedValue([]);
    await schichtGlockenErledigen("ma-test-1", ZIEL);
    await notificationsRepository.sende(schichtZuweisungNotif("ma-test-1", "Baustelle Test", ZIEL));
    expect(sendungen()).toBe(2);
  });
  it("témoin : sans solde de la Schicht, la réémission identique reste absorbée (WP1b)", async () => {
    const x = schichtZuweisungNotif("ma-test-1", "Baustelle Test", ZIEL);
    await notificationsRepository.sende(x);
    await notificationsRepository.sende(schichtZuweisungNotif("ma-test-1", "Baustelle Test", ZIEL));
    expect(sendungen()).toBe(1);
  });
});
