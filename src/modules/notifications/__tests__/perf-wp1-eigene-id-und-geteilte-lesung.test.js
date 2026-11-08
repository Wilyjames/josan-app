// ============================================================
//  26.10.2026 (perf WP1) — LA CLOCHE EN MODE « tables » : L'ID SANS RÉSEAU,
//  ET UNE LECTURE PARTAGÉE LE TEMPS D'UNE REQUÊTE.
//
//  Mesure staging (240 s de repos, Admin) : 139 GET /auth/v1/user (un par
//  `list()`, `eigeneId` → `auth.getUser()`), 418 GET notifications.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ lesungen: 0, tabelle: [], uid: "u-wp1", getUser: 0, warten: null, rpc: [], rpcAntwort: null }));

vi.mock("../../../data/backendFlag.js", async (orig) => {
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
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: faux.uid ? { user: { id: faux.uid } } : null } }),
      getUser: async () => { faux.getUser += 1; throw new Error("getUser ist ein Netzwerkaufruf"); },
    },
    from: () => anfrage(),
    rpc: async (nom, args) => { faux.rpc.push({ nom, args }); return { data: faux.rpcAntwort, error: null }; },
  },
}));

import { notificationsRepository, _gesendetVergessen } from "../repository.js";
import { queryClient } from "../../../data/queryClient.js";

// Un Mitarbeiter : sa liste ne lit que la table (pas de `state:hinweise`), le
// compte des lectures est donc celui de la table seule.
const WHO = { art: "ma", id: "m1" };
const ZEILE = { id: "r1", quelle_id: "q-1", an: "ma:m1", typ: "info", prioritaet: "info", titel: "T", text: "t",
  ziel: null, deadline: null, daten: {}, created_at: "2026-10-26T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null };

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.lesungen = 0; faux.tabelle = [ZEILE]; faux.uid = "u-wp1"; faux.getUser = 0; faux.warten = null;
  faux.rpc = []; faux.rpcAntwort = null; _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

describe("WP1 · eigeneId lit la session locale", () => {
  it("list() ne touche jamais auth.getUser()", async () => {
    const l = await notificationsRepository.list(WHO);
    expect(l.map((n) => n.id)).toEqual(["q-1"]);
    expect(faux.getUser).toBe(0);
  });
  it("sans session : liste vide, sans lecture", async () => {
    faux.uid = null;
    expect(await notificationsRepository.list(WHO)).toEqual([]);
    expect(faux.lesungen).toBe(0);
  });
});

describe("WP1 · list() simultanés : une lecture en cours, partagée", () => {
  it("trois appels simultanés = une seule lecture de la table (1 page + la page vide)", async () => {
    const [a, b, c] = await Promise.all([notificationsRepository.list(WHO), notificationsRepository.list(WHO),
      notificationsRepository.list({ art: "ma", id: "m2" })]);
    expect(faux.lesungen).toBe(2);
    expect(a.map((n) => n.id)).toEqual(["q-1"]);
    expect(a).toEqual(b);
    expect(a[0], "chaque appelant reçoit ses propres objets").not.toBe(b[0]);
    expect(c, "le filtre du destinataire reste appliqué par appelant").toEqual([]);
  });
  it("un résultat TERMINÉ ne se partage pas : l'appel suivant relit", async () => {
    await notificationsRepository.list(WHO);
    await notificationsRepository.list(WHO);
    expect(faux.lesungen).toBe(4);
  });
  it("une écriture TERMINÉE entre deux : la lecture partie AVANT n'est pas rendue à l'appel venu APRÈS", async () => {
    let los;
    faux.warten = new Promise((r) => { los = r; });
    const vorher = notificationsRepository.list(WHO);          // retenue en vol
    await notificationsRepository.markAlleGelesen(WHO);        // écrite et terminée
    const nachher = notificationsRepository.list(WHO);
    los();
    await Promise.all([vorher, nachher]);
    // vorher : 2 pages ; nachher : sa PROPRE lecture (2 pages) ; l'update ne compte pas.
    expect(faux.lesungen).toBe(4);
  });
});

// 26.10.2026 (perf WP1b) — la réémission identique ne repart pas.
// 27.10.2026 (R3.4 P2) : avant d'envoyer, le client LIT glocke_unveraendert_lesen
// (glocke_senden à blanc). Ces cas comptent les ENVOIS — d'où `gs()`, les seuls
// glocke_senden ; la lecture a son propre banc (r34-glocke-ouverture-client).
const gs = () => faux.rpc.filter((x) => x.nom === "glocke_senden");
describe("WP1b · sende/sendeAlle en mode tables : seul le neuf ou le changé part", () => {
  const AVIS = { id: "wp1b-tuev:k1", an: "dispo:fuhrpark", typ: "tuev", prioritaet: "wichtig", titel: "TÜV", text: "fällig 01.11." };
  it("identique : ni RPC, ni invalidation la seconde fois ; changé : repart", async () => {
    const inv = vi.spyOn(queryClient, "invalidateQueries");
    faux.rpcAntwort = { geschrieben: 1, empfaenger: 2, unveraendert: 0 };
    const r1 = await notificationsRepository.sende({ ...AVIS });
    expect(gs()).toHaveLength(1);
    const nachErstem = inv.mock.calls.length;
    expect(nachErstem).toBeGreaterThan(0);
    const kvVorher = store["state:notifv2"];
    const r2 = await notificationsRepository.sende({ ...AVIS });
    expect(gs(), "identique : pas de glocke_senden").toHaveLength(1);
    expect(inv.mock.calls.length, "identique : pas d'invalidation").toBe(nachErstem);
    expect(store["state:notifv2"], "identique : la copie KV n'est pas réécrite").toBe(kvVorher);
    expect(r2.id).toBe(r1.id);
    await notificationsRepository.sende({ ...AVIS, text: "fällig 08.11." });
    expect(gs(), "changé : repart").toHaveLength(2);
    expect(inv.mock.calls.length, "changé : la cloche se relit").toBeGreaterThan(nachErstem);
  });
  it("le lot n'envoie que ce qui a changé, et rend le résultat dans l'ordre du lot", async () => {
    faux.rpcAntwort = { geschrieben: 2 };
    const B = { ...AVIS, id: "wp1b-tuev:k2" };
    await notificationsRepository.sendeAlle([{ ...AVIS }, { ...B }]);
    expect(gs()).toHaveLength(1);
    const r = await notificationsRepository.sendeAlle([{ ...AVIS }, { ...B, text: "neu" }]);
    expect(gs()).toHaveLength(2);
    expect(gs()[1].args.p_liste.map((n) => n.id), "seul le changé part").toEqual(["wp1b-tuev:k2"]);
    expect(r.map((x) => x.id)).toEqual(["wp1b-tuev:k1", "wp1b-tuev:k2"]);
    await notificationsRepository.sendeAlle([{ ...AVIS }, { ...B, text: "neu" }]);
    expect(gs(), "tout identique : rien ne part").toHaveLength(2);
  });
  it("un retrait local efface la mémoire : la même cloche peut repartir", async () => {
    faux.rpcAntwort = { geschrieben: 1 };
    await notificationsRepository.sende({ ...AVIS });
    await notificationsRepository.zurueckziehenAlle([AVIS.id]);
    await notificationsRepository.sende({ ...AVIS });
    expect(faux.rpc.filter((x) => x.nom === "glocke_senden")).toHaveLength(2);
  });
  it("un envoi ÉCHOUÉ n'est pas retenu", async () => {
    const { supabase } = await import("../../../supabase.js");
    const echt = supabase.rpc;
    supabase.rpc = async () => ({ data: null, error: { message: "offline" } });
    await expect(notificationsRepository.sende({ ...AVIS })).rejects.toThrow(/offline/);
    supabase.rpc = echt;
    faux.rpcAntwort = { geschrieben: 1 };
    await notificationsRepository.sende({ ...AVIS });
    expect(gs()).toHaveLength(1);
  });
});

// 26.10.2026 (perf WP1c) — le serveur a tout absorbé : rien ne se copie.
describe("WP1c · sendeAlle en mode tables : le serveur dit « inchangé » → ni copie, ni Verlauf, ni invalidation", () => {
  const lot61 = () => Array.from({ length: 61 }, (_, i) => ({ id: "dok-ablauf:d" + i + ":2026-11-01:30",
    an: "dispo:verwaltung", typ: "dokument_ablauf", prioritaet: "wichtig", titel: "Dokument läuft ab", text: "X · T — bis 2026-11-01" }));
  for (const [name, antwort] of [
    ["RPC récent (unveraendert)", { geschrieben: 0, empfaenger: 0, unveraendert: 61, ohne_empfaenger: [] }],
    ["RPC d'origine (vus, aucune ligne écrite)", { geschrieben: 61, empfaenger: 0 }],
  ]) {
    it(name + " : 1 RPC, 0 écriture KV, 0 invalidation", async () => {
      const inv = vi.spyOn(queryClient, "invalidateQueries");
      faux.rpcAntwort = antwort;
      const r = await notificationsRepository.sendeAlle(lot61());
      expect(faux.rpc.filter((x) => x.nom === "glocke_senden")).toHaveLength(1);
      expect(store["state:notifv2"], "aucune copie KV").toBeUndefined();
      expect(store["state:eventlog"], "aucune ligne de Verlauf").toBeUndefined();
      expect(inv).not.toHaveBeenCalled();
      expect(r.map((x) => x.id)).toEqual(lot61().map((x) => x.id));
      inv.mockRestore();
    });
  }
  it("une réponse muette (data null) n'est PAS lue comme « inchangé » : la copie part", async () => {
    faux.rpcAntwort = null;
    await notificationsRepository.sendeAlle(lot61().slice(0, 2));
    expect(JSON.parse(store["state:notifv2"] || "[]").length).toBe(2);
  });
  it("un avis neuf dans le paquet (geschrieben > 0) : la copie et l'invalidation partent", async () => {
    const inv = vi.spyOn(queryClient, "invalidateQueries");
    faux.rpcAntwort = { geschrieben: 1, empfaenger: 3, unveraendert: 60, ohne_empfaenger: [] };
    await notificationsRepository.sendeAlle(lot61());
    expect(JSON.parse(store["state:notifv2"] || "[]").length).toBe(61);
    expect(inv).toHaveBeenCalled();
    inv.mockRestore();
  });
});
