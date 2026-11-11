// ============================================================
//  M1.r24 · lot 3 — src/lib/geraete-konto.js:184-187
//  Un poste qui passe de main en main (téléphone de chantier, bureau) : huit
//  réglages sont garés (MAX_GEPARKTE_KONTEN), un neuvième compte est en place.
//  Le plus ancien des huit REVIENT. La promesse de l'en-tête : « Le réglage de
//  celui qui s'en va n'est pas effacé : il est GARÉ sous son nom, et il lui
//  revient dès qu'il revient » ; « Le compte qui revient repasse en tête ».
//  Aujourd'hui : on gare d'abord le partant (9 cases), on coupe la plus
//  ancienne — celle du REVENANT — puis on lui rend… rien.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { anzeigeStand, anzeigeSchreiben, KONTEN_FELD, MAX_GEPARKTE_KONTEN } from "../../lib/geraete-konto.js";
import { UI_LOKAL_KEY } from "../../lib/geraete-schluessel.js";

function magasin(depart = {}) {
  const m = new Map(Object.entries(depart));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    brut: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
  };
}

beforeEach(() => { vi.unstubAllGlobals(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("geraete-konto · le compte garé qui revient retrouve SON réglage", () => {
  it("huit garés + un en place : le plus ancien des garés revient et retrouve sa langue", () => {
    const sp = magasin({ "sb-test-auth-token": "{}" });
    let konto = null;
    vi.stubGlobal("localStorage", sp);
    vi.stubGlobal("window", { localStorage: sp, storage: { kontoId: () => konto } });

    // neuf comptes se relaient, chacun pose SON réglage
    const n = MAX_GEPARKTE_KONTEN + 1;
    for (let i = 1; i <= n; i++) {
      konto = "konto-" + i;
      anzeigeStand(sp);
      anzeigeSchreiben(sp, (alt) => ({ ...alt, sprache: "sprache-" + i }));
    }
    // état : konto-9 en place, konto-1 … konto-8 garés (8 = la borne, rien n'a été coupé)
    const vorher = sp.brut(UI_LOKAL_KEY);
    expect(Object.keys(vorher[KONTEN_FELD])).toHaveLength(MAX_GEPARKTE_KONTEN);
    expect(vorher[KONTEN_FELD]["konto-1"]).toEqual({ sprache: "sprache-1" });

    // konto-1 revient : son réglage EST garé sur ce poste
    konto = "konto-1";
    expect(anzeigeStand(sp), "le réglage garé de konto-1 lui revient").toEqual({ sprache: "sprache-1" });
  });
});
