// ============================================================
//  M3 · 10.12.2026 — glocke:union_nur_offen_1210 : la cloche FERMÉE ne lit plus le Postfach général (≈ 1,5 Mo).
//  Kein DOM (Hausbrauch, cf. EXT-04) : `usePostfach` avec React réduit à ses hooks ; on relève l'option `enabled`
//  passée à useQuery, et ce que la cloche fermée rend (liste null, boîte eigene) — inchangé.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const ADMIN = { art: "dispo", drole: "master" };
const TL = { art: "dispo", drole: "teamleiter" };

async function postfach({ who = ADMIN, offen, schalter }) {
  vi.resetModules();
  let optionen = null;
  vi.doMock("react", async (orig) => ({ ...(await orig()), useState: (init) => [typeof init === "function" ? init() : init, vi.fn()] }));
  vi.doMock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
    useQuery: (o) => { optionen = o; return { data: undefined, isLoading: !!o.enabled }; } }));
  const { usePostfach, GLOCKE_UNION_NUR_OFFEN_SCHALTER } = await import("../postfach.js");
  // après l'import : backendFlag (importé par postfach) pose son lecteur ; le banc pose le sien ensuite
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => ({ ...(schalter || {}) }));
  const pf = usePostfach(who, offen === undefined ? undefined : { offen });
  return { pf, optionen, KEY: GLOCKE_UNION_NUR_OFFEN_SCHALTER };
}

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("@tanstack/react-query"); });

describe("glocke:union_nur_offen_1210", () => {
  it("le nom de la clé", async () => {
    const { KEY } = await postfach({ offen: true });
    expect(KEY).toBe("glocke:union_nur_offen_1210");
  });
  it("AUS : l'Administrator lit l'union cloche fermée (comme avant)", async () => {
    const { optionen } = await postfach({ offen: false, schalter: {} });
    expect(optionen.enabled).toBe(true);
  });
  it("AN : cloche fermée → aucune lecture de l'union", async () => {
    const { optionen, pf } = await postfach({ offen: false, schalter: { "glocke:union_nur_offen_1210": "an" } });
    expect(optionen.enabled).toBe(false);
    expect(pf.liste).toBe(null);
    expect(pf.fremd).toBe(false);
    expect(pf.box).toBe("dispo:master");
  });
  it("AN : cloche ouverte → l'union est lue (choix de boîte inchangé)", async () => {
    const { optionen } = await postfach({ offen: true, schalter: { "glocke:union_nur_offen_1210": "an" } });
    expect(optionen.enabled).toBe(true);
  });
  it("AN : sans `offen` (anciens appelants) → lu comme ouvert", async () => {
    const { optionen } = await postfach({ schalter: { "glocke:union_nur_offen_1210": "an" } });
    expect(optionen.enabled).toBe(true);
  });
  it("hors Administrator : jamais lue, clé AN ou AUS", async () => {
    for (const schalter of [{}, { "glocke:union_nur_offen_1210": "an" }]) {
      const { optionen } = await postfach({ who: TL, offen: true, schalter });
      expect(optionen.enabled).toBe(false);
    }
  });
});
