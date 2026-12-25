// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — `app_config.kv_spiegel` arrive dans la
//  MÊME lecture que `read_from` : une requête, pas deux, et le registre
//  (abgleichBeimLesen) suit ce qu'elle rend.
//   ① une seule requête app_config, les deux clés ; read_from inchangé ;
//   ② la production (lohnsaetze/stammdaten = an) coupe le rapprochement
//     lohn/verwaltung ; Staging (absent ou « aus ») le laisse comme avant ;
//   ③ une erreur de lecture : 'kv' et rapprochement d'aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { BETRIEBSWERT_KEYS } from "../../lib/betriebswerte1225.js";   // REGLER-100 (25.12) : les délais de l'entreprise, même lecture
import { describe, it, expect, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ zeilen: [], fehler: null, anfragen: [] }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => ({
      select: (cols) => ({
        in: async (spalte, werte) => {
          faux.anfragen.push({ t, cols, spalte, werte });
          return faux.fehler ? { data: null, error: faux.fehler, status: 500 }
            : { data: faux.zeilen.filter((z) => werte.includes(z.key)), error: null, status: 200 };
        },
      }),
    }),
  },
}));

async function frisch() {
  vi.resetModules();
  globalThis.window = { storage: {} };
  const flag = await import("../backendFlag.js");
  const reg = await import("../quellenRegister.js");
  flag.backendFuer("planung");                       // déclenche la lecture
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
  return { flag, reg };
}

afterEach(() => { delete globalThis.window; faux.zeilen = []; faux.fehler = null; faux.anfragen = []; });

describe("R3.3 P2 · read_from et kv_spiegel en une lecture", () => {
  it("① une requête, deux clés ; read_from se lit comme avant", async () => {
    faux.zeilen = [{ key: "read_from", value: { lohn: "tables", verwaltung: "tables", planung: "kv" } },
      { key: "kv_spiegel", value: { lohnsaetze: "an", stammdaten: "an" } }];
    const { flag } = await frisch();
    expect(faux.anfragen).toEqual([{ t: "app_config", cols: "key,value", spalte: "key", werte: ["read_from", "kv_spiegel", "kollision_spur", "schreib_quittung", ...BETRIEBSWERT_KEYS] }]);   // 29.10 : + Schalter der Kollisions-Spur, toujours UNE requête ; 30.10 K3-GPT-S03 : + Schalter der Schreib-Quittung
    expect([flag.backendFuer("lohn"), flag.backendFuer("verwaltung"), flag.backendFuer("planung")]).toEqual(["tables", "tables", "kv"]);
    expect(faux.anfragen, "le cache sert la suite").toHaveLength(1);
  });

  it("② production : lohn/verwaltung se taisent ; Staging : comme avant", async () => {
    faux.zeilen = [{ key: "read_from", value: { lohn: "tables" } }, { key: "kv_spiegel", value: { lohnsaetze: "an", stammdaten: "an" } }];
    let { reg } = await frisch();
    expect(["lohn", "verwaltung", "planung"].map(reg.abgleichBeimLesen)).toEqual([false, false, false]);   // R3.4 : planung coupé, aucune lecture n écrit
    faux.zeilen = [{ key: "read_from", value: { lohn: "tables" } }, { key: "kv_spiegel", value: { lohnsaetze: "aus" } }];
    ({ reg } = await frisch());
    expect(["lohn", "verwaltung", "planung"].map(reg.abgleichBeimLesen)).toEqual([false, false, false]);   // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen (avant : [true, true, false])
    faux.zeilen = [{ key: "read_from", value: { lohn: "tables" } }];
    ({ reg } = await frisch());
    expect(["lohn", "verwaltung", "planung"].map(reg.abgleichBeimLesen)).toEqual([false, false, false]);   // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen (avant : [true, true, false])
  });

  it("③ lecture en erreur : 'kv', rapprochement d'aujourd'hui", async () => {
    faux.fehler = { code: "XX000", message: "kaputt" };
    const { flag, reg } = await frisch();
    expect(flag.backendFuer("lohn")).toBe("kv");
    expect(reg.abgleichBeimLesen("lohn")).toBe(false);   // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen (avant : true)
  });
});
