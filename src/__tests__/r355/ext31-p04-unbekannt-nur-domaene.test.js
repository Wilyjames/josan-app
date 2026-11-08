// EXT-31 · 3.5.5 · Audit 26.10 P04 (Entscheid Koordinator #38, 28.10 19:49Z) —
// une clé temps réel INCONNUE n'invalide plus toutes les requêtes : seulement
// les lecteurs de sa famille (« domaine »), ou rien, et elle est nommée au log.
// Le filet de 120 s et le retour au premier plan (`tout`) relisent tout, comme avant.
import { describe, it, expect, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { invalidierungFuer, unbekannteSchluessel, ECHTZEIT_ZIELE, ECHTZEIT_PRAEFIX_ZIELE } from "../../lib/echtzeitAbgleich.js";
import { ECHTZEIT_KARTE, ECHTZEIT_KARTE_PRAEFIX } from "../../lib/echtzeitKarte.js";

// Un QueryClient réel avec une requête par racine connue : n requêtes.
function welt() {
  const roots = new Map();
  for (const m of [ECHTZEIT_ZIELE, ECHTZEIT_PRAEFIX_ZIELE, ECHTZEIT_KARTE, ECHTZEIT_KARTE_PRAEFIX])
    for (const zs of Object.values(m)) for (const z of zs) roots.set(JSON.stringify(z), z);
  const qc = new QueryClient();
  for (const z of roots.values()) qc.setQueryData(z, 1);
  const anwenden = (inv) => {
    if (inv.alle) qc.invalidateQueries();
    else for (const qk of inv.queryKeys) qc.invalidateQueries({ queryKey: qk });
    return qc.getQueryCache().getAll().filter((q) => q.state.isInvalidated).length;
  };
  return { n: roots.size, anwenden };
}

describe("P04 — une clé inconnue : sa famille, ou rien ; jamais tout", () => {
  it("clé inconnue d'une famille connue (state:eventlog_*) : n requêtes → 1", () => {
    const w = welt();
    expect(w.n).toBeGreaterThan(20);
    const inv = invalidierungFuer({ tout: false, keys: ["state:eventlog_r355_neu"] });
    expect(inv.alle).toBe(false);
    expect(w.anwenden(inv)).toBe(1);
  });

  it("clé inconnue sans famille : rien n'est relu, et la clé est nommée au log", () => {
    const w = welt();
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const inv = invalidierungFuer({ tout: false, keys: ["state:r355_nirgends_genannt"] });
    expect(inv.alle).toBe(false);
    expect(w.anwenden(inv)).toBe(0);
    expect(unbekannteSchluessel()).toContain("state:r355_nirgends_genannt");
    expect(info.mock.calls.some((c) => c.join(" ").includes("state:r355_nirgends_genannt"))).toBe(true);
    info.mockRestore();
  });

  it("à côté d'une clé connue : seuls ses lecteurs ; `tout` relit encore tout", () => {
    const w = welt();
    expect(invalidierungFuer({ tout: false, keys: ["state:eventlog", "state:r355_x"] })).toEqual({ alle: false, queryKeys: [["eventlog"]] });
    expect(w.anwenden(invalidierungFuer({ tout: true, keys: [] }))).toBe(w.n);
  });
});
