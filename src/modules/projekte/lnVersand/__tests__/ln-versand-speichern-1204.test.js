// ============================================================
//  M10-C5 (04.12.2026) — D-C2-4 sous la clé client ln:versand_speichern_1204 : comment l'écran écrit un réglage du LN-Versand.
//  AUS = l'upsert d'hier (même appel) ; AN = update sans projekt_key, insert si la ligne n'existe pas. La preuve SQL (42501 de
//  l'upsert, update permis) est dans offenbach-mail-1204-c5-antworten-pglite.test.js. Client Supabase simulé, données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const R = vi.hoisted(() => ({ rufe: [], zeilen: { "*": true } }));
vi.mock("../../../../supabase.js", () => {
  const tabelle = () => {
    const q = { art: null, werte: null, eq: null, opt: null };
    const b = {
      upsert: (w, o) => { q.art = "upsert"; q.werte = w; q.opt = o; return b; },
      update: (w) => { q.art = "update"; q.werte = w; return b; },
      insert: (w) => { q.art = "insert"; q.werte = w; return b; },
      eq: (k, v) => { q.eq = [k, v]; return b; },
      select: () => b,
      then: (ok) => { R.rufe.push({ ...q }); const key = q.eq ? q.eq[1] : q.werte.projekt_key;
        if (q.art === "update") return Promise.resolve({ data: R.zeilen[key] ? [{ projekt_key: key }] : [], error: null }).then(ok);
        if (q.art === "insert") { R.zeilen[key] = true; return Promise.resolve({ data: [{ projekt_key: key }], error: null }).then(ok); }
        return Promise.resolve({ data: [{ projekt_key: key }], error: null }).then(ok); },
    };
    return b;
  };
  return { supabase: { from: () => tabelle() } };
});
const { einstellungenSpeichern } = await import("../lnVersandDaten.js");

afterEach(() => { _readFromFuerBank(null); R.rufe.length = 0; R.zeilen = { "*": true }; });

describe("ln:versand_speichern_1204 — D-C2-4", () => {
  it("AUS (absente, « aus ») : l'upsert d'hier, projekt_key compris", async () => {
    for (const w of [undefined, "aus"]) {
      _readFromFuerBank(w === undefined ? {} : { "ln:versand_speichern_1204": w });
      await einstellungenSpeichern("erfunden-e990000010", { zustaendig: "z1@example.com" });
      expect(R.rufe.pop()).toEqual({ art: "upsert", werte: { projekt_key: "erfunden-e990000010", zustaendig: "z1@example.com" }, eq: null, opt: { onConflict: "projekt_key" } });
    }
  });
  it("AN, ligne existante : un update SANS projekt_key, rien d'autre", async () => {
    _readFromFuerBank({ "ln:versand_speichern_1204": "an" });
    expect(await einstellungenSpeichern("*", { an: ["standard@example.com"] })).toEqual([{ projekt_key: "*" }]);
    expect(R.rufe).toEqual([{ art: "update", werte: { an: ["standard@example.com"] }, eq: ["projekt_key", "*"], opt: null }]);
  });
  it("AN, ligne absente : update (0 ligne) puis insert avec projekt_key", async () => {
    _readFromFuerBank({ "ln:versand_speichern_1204": "an" });
    await einstellungenSpeichern("erfunden-e990000010", { zustaendig: "z1@example.com", projekt_key: "autre" });
    expect(R.rufe.map((r) => [r.art, r.werte])).toEqual([["update", { zustaendig: "z1@example.com" }],
      ["insert", { projekt_key: "erfunden-e990000010", zustaendig: "z1@example.com" }]]);
  });
});
