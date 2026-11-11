// c-antraege 1111 · L1 (lenteur / serveur) — LE RETRAIT DES CLOCHES D'UN ANTRAG : UN SEUL APPEL.
//
// Mesuré à la source (11.11.2026) : chaque geste retirait ses cloches UNE PAR UNE
// (`notificationsRepository.zurueckziehen(id)` dans une boucle `for … await`), et chaque
// retrait est un aller-retour serveur (RPC `glocke_zurueckziehen`). Depuis Q-144 la cloche
// pend sous une clef PAR PROFIL (15 profils) :
//   décision (genehmigt/abgelehnt) ........ 15 appels à la suite
//   « im Plan eintragen » ................. 15
//   accord repris ......................... 30
//   demande tombée (entfallen) ............ 63
//   suppression (corbeille) ............... 64
// La maison a déjà la porte en lot (`zurueckziehenAlle(ids)`, un seul RPC) : hors démo,
// le magasin passe maintenant par elle — UN appel par geste, les MÊMES clefs.
import { describe, it, expect, beforeEach, vi } from "vitest";

const EINZELN = [], LOSE = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n,
    zurueckziehen: async (id) => { EINZELN.push(id); return { entfernt: 0 }; },
    zurueckziehenAlle: async (ids) => { LOSE.push([...ids]); return { entfernt: 0 }; } } };
});
// Hors démo, sans réseau : le magasin en mémoire, DEMO = false pour qui l'importe.
const LAGER = {};
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, DEMO: false,
    sGet: async (k, d) => (Object.prototype.hasOwnProperty.call(LAGER, k) ? LAGER[k] : d),
    sSet: async (k, v) => { LAGER[k] = v; return v; } };
});
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: async () => null, ohneWarten: async (x) => x };
});

const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const L = await import("../logic.js");

beforeEach(() => { EINZELN.length = 0; LOSE.length = 0; for (const k of Object.keys(LAGER)) delete LAGER[k]; });

describe("L1 — hors démo, les cloches d'un Antrag partent en UN appel", () => {
  it("une décision retire les 15 clefs « Neuer …-Antrag » en un seul appel", async () => {
    const v = await repo.antragStellen({ id: "v1", mitarbeiterId: "anna", name: "Anna", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    EINZELN.length = 0; LOSE.length = 0;
    await repo.antragBearbeiten({ id: v.id, status: "abgelehnt", notiz: "zu früh im Monat", bearbeitetVon: "chefin" });
    expect(EINZELN, "plus aucun retrait clef par clef").toEqual([]);
    expect(LOSE.length, "un seul appel serveur").toBe(1);
    expect([...LOSE[0]].sort()).toEqual([...L.antragGlockenIds(v.id)].sort());
  });

  it("la suppression retire tout le cycle (64 clefs) en un seul appel", async () => {
    const v = await repo.antragStellen({ id: "v2", mitarbeiterId: "anna", name: "Anna", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    EINZELN.length = 0; LOSE.length = 0;
    await repo.antragLoeschen(v.id, "doppelt gestellt");
    expect(EINZELN).toEqual([]);
    expect(LOSE.length).toBe(1);
    expect(LOSE[0].length).toBe(64);
    for (const id of [...L.antragGlockenIds(v.id), "antrag-entscheid:" + v.id, "tausch-anfrage:" + v.id, "antrag-rueckfrage:" + v.id])
      expect(LOSE[0], id).toContain(id);
  });

  it("une demande tombée (Mitarbeiter retiré) retire ses 63 clefs en un seul appel", async () => {
    const v = await repo.antragStellen({ id: "v3", mitarbeiterId: "anna", name: "Anna", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    EINZELN.length = 0; LOSE.length = 0;
    await repo.mitarbeiterEntfernt("anna", "verwaltung");
    expect(EINZELN).toEqual([]);
    expect(LOSE.length).toBe(1);
    expect(LOSE[0].length).toBe(63);
    expect(LOSE[0]).toContain("antrag:" + v.id + ":gf");
  });

  it("une panne du retrait ne fait pas échouer la décision (best-effort, comme avant)", async () => {
    const v = await repo.antragStellen({ id: "v4", mitarbeiterId: "anna", name: "Anna", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    const { notificationsRepository: n } = await import("../../notifications/repository.js");
    const echt = n.zurueckziehenAlle;
    n.zurueckziehenAlle = async () => { throw new Error("glocke_zurueckziehen: offline"); };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const r = await repo.antragBearbeiten({ id: v.id, status: "abgelehnt", notiz: "nein", bearbeitetVon: "chefin" });
      expect(r.status).toBe("abgelehnt");
    } finally { n.zurueckziehenAlle = echt; warn.mockRestore(); }
  });
});
