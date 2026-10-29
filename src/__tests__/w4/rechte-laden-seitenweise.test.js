// 27.10.2026 (R3.2, Staging-Rundgang) — role_permissions a 1833 lignes en 3.2 ; PostgREST
// rend au plus 1000 lignes par requête (max-rows). rechteLaden lisait une seule fois : les
// lignes au-delà de 1000 manquaient, des menus disparaissaient (qm 30 au lieu de 68) et
// hatRecht retombait sur le standard du code. Ici, un faux client qui coupe à 1000 comme
// le serveur : la table entière doit arriver.
import { describe, it, expect, vi } from "vitest";
import { rechteLaden, starteRechte, rollenMitRecht } from "../../lib/rechte.js";

function fauxClient(zeilen, { maxRows = 1000, session = null } = {}) {
  const appels = [];
  const from = (table) => {
    const q = { table, von: 0, bis: Infinity };
    const api = {
      select: () => api,
      order: () => api,
      range: (a, b) => { q.von = a; q.bis = b; return api; },
      then: (res, rej) => {
        appels.push({ ...q });
        const bis = Math.min(q.bis, q.von + maxRows - 1);
        return Promise.resolve({ data: zeilen.slice(q.von, bis + 1), error: null }).then(res, rej);
      },
    };
    return api;
  };
  return {
    appels,
    from,
    auth: { onAuthStateChange: vi.fn(), getSession: () => Promise.resolve({ data: { session } }) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
  };
}

const rp = (c) => c.appels.filter((a) => a.table === "role_permissions").length;   // K3-D2 29.10 : rechteLaden liest auch rechte_katalog — gezählt werden die Seiten von role_permissions
const ZEILEN = Array.from({ length: 1833 }, (_, i) => ({ rolle: i < 1832 ? "verwaltung" : "qualitaetsmanagement", permission: `test.recht_${String(i).padStart(4, "0")}` }));

describe("R3.2 · rechteLaden liest role_permissions seitenweise (max-rows 1000)", () => {
  it("① die ganze Tabelle kommt an, auch die Zeile 1833", async () => {
    const c = fauxClient(ZEILEN);
    await rechteLaden(c);
    expect(rp(c)).toBe(2);
    expect(rollenMitRecht("test.recht_1832").length).toBeGreaterThan(0);
    expect(rollenMitRecht("test.recht_0000").length).toBeGreaterThan(0);
  });
  it("② genau 1000 Zeilen: eine dritte, leere Seite beendet sauber", async () => {
    const c = fauxClient(ZEILEN.slice(0, 1000));
    await rechteLaden(c);
    expect(rp(c)).toBe(2);
  });
  it("③ ohne Sitzung liest starteRechte nicht als anon (kein 401 vor dem Login)", async () => {
    const c = fauxClient(ZEILEN, { session: null });
    starteRechte(c);
    await new Promise((r) => setTimeout(r, 10));
    expect(c.appels.length).toBe(0);
  });
});
