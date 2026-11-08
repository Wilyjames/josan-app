// ============================================================
//  r363.7.1 (K1-BAU-U3L, 31.10.2026) — Deploy-Review U3, LOW (4)
//  (#43 6543585902) : eine VERWORFENE Präsenz (fluechtig, nachsenden →
//  { verworfen: true }) setzte ZEILE_STAND auf den nie geschriebenen Wert
//  (zeilenTuerNachsenden → zeileGeschrieben). Die nächste Geste ohne neue
//  Lesung rechnete gegen eine falsche Basis (endete am CAS als Konflikt).
//  FIX : storage.js zeilenTuerNachsenden — verworfen = aus der Schlange, die
//  Basis bleibt der zuletzt GELESENE Wert (KERN v2h).
//  Szenario wie praesenz-schreib-zeile (h2). Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { H, q, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, messNeu } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const TAG = "26.10-01.11.2026";
const PK = "plan:praesenz:" + TAG;
const EIN = { "schreib_zeile.praesenz": "ein" };
const laden = () => import("../../data/repositories/planung.js");

beforeAll(async () => {
  H.familie = (k) => String(k) === PK;
  await aufbauen({ spiegel: { praesenz: "an" } });
  await q("insert into public.app_state (key, value, version) values ($1, '{}', 1)", [PK]);
});
afterAll(abbauen);

describe("r363.7.1 · Deploy LOW (4) · praesenz", () => {
  it("(4) eine verworfene Pastille verlässt die Schlange, wird aber NICHT zur Basis (ZEILE_STAND = zuletzt gelesen)", async () => {
    H.mess = messNeu(); H.antworten.length = 0; H.netzAus = false; H.vorRpc = null;
    await serverKarte({});
    const A = await geraet(0, {}, { laden, lesen: [[PK, {}]] });
    H.netzAus = true;
    await imGeraet(A, () => A.M.planungRepository.praesenzSetzen(TAG, "5|5"));
    H.netzAus = false;
    const vorher = await imGeraet(A, () => A.S.ausstehendeSchreibungen().map((x) => x.key));
    expect(vorher, "AUS offline : sie wartet, wie heute").toContain(PK);
    await serverKarte(EIN);
    const A2 = await geraet(0, EIN, { laden });   // Neuladen : dasselbe Gerät, dieselbe Ablage
    for (const [k, v] of A.ctx.ls) A2.ctx.ls.set(k, v);
    expect(typeof A2.S._zeileStandFuerBank, "Bank-Zugang (nur lesend)").toBe("function");
    const verworfen = JSON.parse(A2.ctx.ls.get("josan-ausstand") || "{}")[PK]?.json ?? (await imGeraet(A2, () => A2.S.ausstehendeSchreibungen().find((x) => x.key === PK)?.json));
    await imGeraet(A2, () => A2.S.ausstandSenden());
    const nachher = await imGeraet(A2, () => A2.S.ausstehendeSchreibungen());
    expect(nachher.filter((x) => x.key === PK), "verworfen, nicht gehalten").toEqual([]);
    expect(await serverWert(PK), "die alte Pastille kommt nicht an").toEqual({});
    const basis = await imGeraet(A2, () => (A2.S._zeileStandFuerBank ? A2.S._zeileStandFuerBank(PK) : undefined));
    const server = JSON.stringify(await serverWert(PK));
    expect(basis === undefined || basis === server, `die Basis ist NICHT der verworfene Wert (Basis ${basis}, verworfen ${verworfen}, Server ${server})`).toBe(true);
    await imGeraet(A2, () => A2.S.sGet(PK, {}));
    expect(await imGeraet(A2, () => A2.S._zeileStandFuerBank(PK)), "die nächste Lesung setzt die Basis").toBe(server);
  });
});
