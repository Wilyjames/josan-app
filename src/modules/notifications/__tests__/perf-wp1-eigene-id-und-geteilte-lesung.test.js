// ============================================================
//  26.10.2026 (perf WP1) — LA CLOCHE EN MODE « tables » : L'ID SANS RÉSEAU,
//  ET UNE LECTURE PARTAGÉE LE TEMPS D'UNE REQUÊTE.
//
//  Mesure staging (240 s de repos, Admin) : 139 GET /auth/v1/user (un par
//  `list()`, `eigeneId` → `auth.getUser()`), 418 GET notifications.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ lesungen: 0, tabelle: [], uid: "u-wp1", getUser: 0, warten: null }));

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
    rpc: async () => ({ data: null, error: null }),
  },
}));

import { notificationsRepository } from "../repository.js";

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
});
afterEach(() => { delete globalThis.localStorage; });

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
