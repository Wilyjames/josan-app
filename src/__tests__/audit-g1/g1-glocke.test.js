// ============================================================
//  AUDIT 04.11.2026 · lot g1 — AUD-D19-G1-012 / AUD-D02-G1-001 : LA CLOCHE
//  EN RAFALE. Mesuré : glocke_meldungen ×4 à l'ouverture de Stammdaten
//  (5,3–5,4 s chacune), glocke_unveraendert_lesen ×2 en rafale.
//   ① quatre lectures du même tour → UNE requête (union des types), et
//     chacun reçoit SES types ;
//   ② une lecture « tout » dans le lot → p_typen null, chacun filtré ;
//   ③ deux mêmes questions « unverändert » en vol → UNE requête ;
//   ④ une écriture locale entre deux → deux requêtes (jamais une réponse
//     d'avant l'écriture à un appelant d'après).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, aus: true }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications" && faux.aus };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-g1" } } } }) },
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      await new Promise((r) => setTimeout(r, 5));
      const v = faux.rpc[nom];
      return { data: typeof v === "function" ? v(args) : (v ?? null), error: null };
    },
  },
}));

import { notificationsRepository, _tablesBackend } from "../../modules/notifications/repository.js";

const zeile = (q, typ) => ({ id: "r-" + q, quelle_id: q, an: "dispo:verwaltung", typ, prioritaet: "info", titel: "T", text: "",
  ziel: null, deadline: null, daten: {}, created_at: "2026-11-04T08:00:00.000Z" });
const ZEILEN = [zeile("a1", "dokument_ablauf"), zeile("b1", "nicht_planbar"), zeile("c1", "chat_nachricht"), zeile("d1", "material_ausgegeben")];

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aufrufe = []; faux.aus = true;
  faux.rpc = { glocke_meldungen: (args) => (args.p_typen ? ZEILEN.filter((z) => args.p_typen.includes(z.typ)) : ZEILEN),
    glocke_unveraendert_lesen: { x: true } };
});
afterEach(() => { delete globalThis.localStorage; });

const lesungen = () => faux.aufrufe.filter((a) => a.nom === "glocke_meldungen");

describe("AUD-D19-G1-012 · glocke_meldungen", () => {
  it("① vier Lesungen im selben Takt → eine Anfrage, jede bekommt ihre Typen", async () => {
    const [a, b, c, d] = await Promise.all([
      notificationsRepository.meldungenVomTyp(["dokument_ablauf"]),
      notificationsRepository.meldungenVomTyp(["nicht_planbar"]),
      notificationsRepository.meldungenVomTyp(["chat_nachricht"]),
      notificationsRepository.meldungenVomTyp(["material_ausgegeben", "dokument_ablauf"]),
    ]);
    expect(lesungen()).toHaveLength(1);
    expect([...lesungen()[0].args.p_typen].sort()).toEqual(["chat_nachricht", "dokument_ablauf", "material_ausgegeben", "nicht_planbar"]);
    expect(a.map((m) => m.id)).toEqual(["a1"]);
    expect(b.map((m) => m.id)).toEqual(["b1"]);
    expect(c.map((m) => m.id)).toEqual(["c1"]);
    expect(d.map((m) => m.id).sort()).toEqual(["a1", "d1"]);
  });
  it("② « alles » im Lot → p_typen null, die anderen gefiltert", async () => {
    const [alle, nur] = await Promise.all([notificationsRepository.meldungenVomTyp(), notificationsRepository.meldungenVomTyp(["chat_nachricht"])]);
    expect(lesungen()).toHaveLength(1);
    expect(lesungen()[0].args.p_typen).toBe(null);
    expect(alle).toHaveLength(4);
    expect(nur.map((m) => m.id)).toEqual(["c1"]);
  });
  it("④ nacheinander (nicht im selben Takt) : zwei Anfragen", async () => {
    await notificationsRepository.meldungenVomTyp(["chat_nachricht"]);
    await notificationsRepository.meldungenVomTyp(["chat_nachricht"]);
    expect(lesungen()).toHaveLength(2);
  });
});

describe("AUD-D19-G1-012 · glocke_unveraendert_lesen", () => {
  it("③ dieselbe Frage zweimal in der Luft → eine Anfrage", async () => {
    const lot = [{ id: "x", an: "ma:m01", typ: "t" }];
    const [p, q] = await Promise.all([_tablesBackend.tabelleUnveraendert(lot), _tablesBackend.tabelleUnveraendert(lot)]);
    expect(faux.aufrufe.filter((a) => a.nom === "glocke_unveraendert_lesen")).toHaveLength(1);
    expect(p).toEqual({ x: true });
    expect(q).toEqual({ x: true });
  });
});
