// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 6) —
//  `app_config.read_from` WIRD BEIM BOOT EINMAL GELESEN, NICHT ZWEIMAL.
//
//  Audit 34 Nr. 6 (`planung.js:131` + `backendFlag.js:62`) : die Planung las
//  `app_config?key=eq.read_from` allein, `backendFlag` danach
//  `app_config?key=in.(read_from,kv_spiegel,kollision_spur)` — dieselbe Zeile
//  zweimal. Jetzt nimmt die Planung die gebündelte Lesung von `backendFlag`
//  (eine Anfrage, in der Welle der Planung) ; nur ohne sie (kein Team-Modus,
//  Lesung gescheitert) ihre eigene wie vorher.
//   ① Planung zuerst, dann backendFlag : 1 Anfrage (ROT VORHER : 2) ; beide
//     Entscheidungen wie vorher (planung = tables, lohn = tables) ;
//   ② Gegenprobe : die gebündelte Lesung scheitert → die Planung fragt selbst
//     (wie vorher), und ihre Entscheidung steht ;
//   ③ Gegenprobe : read_from ohne planung → derselbe Grund wie vorher ;
//   ④ R5 (K4-PRÜFER-W) : die Boot-Lesung dient nur der ERSTEN Lesung.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ zeilen: [], inFehler: null, anfragen: [] }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => ({
      select: (cols) => ({
        in: async (spalte, werte) => {
          faux.anfragen.push({ t, cols, werte });
          return faux.inFehler ? { data: null, error: faux.inFehler, status: 500 }
            : { data: faux.zeilen.filter((z) => werte.includes(z.key)), error: null, status: 200 };
        },
        eq: (spalte, wert) => ({
          maybeSingle: async () => {
            faux.anfragen.push({ t, cols, wert });
            return { data: faux.zeilen.find((z) => z.key === wert) ? { value: faux.zeilen.find((z) => z.key === wert).value } : null, error: null, status: 200 };
          },
        }),
      }),
    }),
  },
}));

async function frisch() {
  vi.resetModules();
  globalThis.window = { storage: {} };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  const P = await import("../repositories/planung.js");
  const F = await import("../backendFlag.js");
  return { P, F };
}
const ruhe = async () => { for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0)); };

afterEach(() => { delete globalThis.window; vi.restoreAllMocks(); faux.zeilen = []; faux.inFehler = null; faux.anfragen = []; });

describe("K4-WELLE · app_config einmal je Boot", () => {
  it("① Planung zuerst, dann backendFlag : eine Anfrage (vorher 2), gleiche Entscheidungen", async () => {
    faux.zeilen = [{ key: "read_from", value: { planung: "tables", lohn: "tables" } }, { key: "kv_spiegel", value: {} }];
    const { P, F } = await frisch();
    expect(await P.planungBackendBereit()).toBe("tables");
    F.backendFuer("lohn");
    await ruhe();
    expect(F.backendFuer("lohn")).toBe("tables");
    expect(faux.anfragen.filter((a) => a.t === "app_config")).toHaveLength(1);
  });

  it("② Gegenprobe : gebündelte Lesung scheitert → die Planung fragt selbst", async () => {
    faux.zeilen = [{ key: "read_from", value: { planung: "tables" } }];
    faux.inFehler = { code: "57014", message: "timeout" };
    const { P } = await frisch();
    expect(await P.planungBackendBereit()).toBe("tables");
    expect(faux.anfragen.some((a) => a.wert === "read_from")).toBe(true);
  });

  it("④ R5 : die Boot-Lesung dient EINMAL — ein späterer Versuch der Planung liest selbst (Schalter danach gesetzt)", async () => {
    faux.zeilen = [{ key: "read_from", value: { lohn: "tables" } }];
    const { P } = await frisch();
    await P.planungBackendBereit();
    expect(P.planungKonfigGrund()).toBe("read_from.planung nicht gesetzt");
    faux.zeilen = [{ key: "read_from", value: { planung: "tables" } }];
    expect(await P.planungBackendBereit(), "das spätere Schalten greift").toBe("tables");
    expect(faux.anfragen.some((a) => a.wert === "read_from"), "die Planung hat selbst gelesen").toBe(true);
  });

  it("③ Gegenprobe : read_from ohne planung → Grund wie vorher", async () => {
    faux.zeilen = [{ key: "read_from", value: { lohn: "tables" } }];
    const { P } = await frisch();
    await P.planungBackendBereit();
    expect(P.planungKonfigGrund()).toBe("read_from.planung nicht gesetzt");
  });
});
