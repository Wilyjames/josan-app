// ============================================================
//  K3-BOOT-DOKU · 29.10.2026 (Koordinator #36 6501695719 / 6501709449) —
//  LE STAND DES TÊTES N'EST PAS RETÉLÉCHARGÉ QUAND LA LIGNE N'A PAS BOUGÉ.
//
//  Staging r358, master : `rpc/dokumente_koepfe_stand_lesen` 1× 3,88 Mo au
//  démarrage et ENCORE 1× 3,88 Mo au repos, sans écriture de
//  state:dokumente. Trace (boot-zeit, RTT 150) : deux relectures du stand
//  sans écriture entre elles. Cause : `koepfe.js#lesen` appelle
//  `kopfStandLesen` sans `version` ; chaque invalidation de ["dokumente"]
//  relançait la porte. Correctif : lib/dokument/kopfStand.js (`sKopf` d'abord).
//   ① trois relectures du menu sans écriture : 0 RPC de plus (ROUGE AVANT : 3) ;
//   ② repos : trois invalidations de ["dokumente"] (QueryClient réel, une
//     requête des têtes abonnée) : 0 RPC de plus (ROUGE AVANT : 3) ;
//   ③ démarrage : badge, menu, planFolger, puis trois invalidations : 1 RPC ;
//   Gegenproben :
//   ④ l'écriture d'un autre (temps réel : version neuve) relit ;
//   ⑤ même version, heure changée (upsert sans version) : relit ;
//   ⑥ une écriture de cet onglet relit ;
//   ⑦ tête inconnue (hôte sans `kopf`) : relit, comme avant ;
//   ⑧ changement de compte, même version : relit, et B ne reçoit pas la
//     réponse de A.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";

const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { rpcLog.aufrufe.push(fn); const a = rpcLog.antwort; return typeof a === "function" ? a(fn) : a; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const EIN = "dokumente_koepfe_stand_lesen";
const KEY = "state:dokumente";
let W;
function welt() {
  const lager = new Map();
  const n = { get: [], set: [], kopf: 0 };
  let uhr = 0;
  const stempel = () => new Date(Date.UTC(2026, 9, 29, 12, 0, ++uhr)).toISOString();
  const W0 = {
    konto: "konto-a", mitKopf: true, n, lager,
    legen(k, w, { gleicheVersion = false } = {}) {
      const alt = lager.get(k);
      lager.set(k, { value: JSON.stringify(w), version: gleicheVersion && alt ? alt.version : (alt ? alt.version : 0) + 1, am: stempel() });
    },
  };
  W0.st = {
    kontoId() { return W0.konto; },
    async get(k) { n.get.push(k); const z = lager.get(k); return z ? { value: z.value, version: z.version, da: true } : null; },
    async set(k, v) { n.set.push(k); const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1, am: stempel() }); return { version: lager.get(k).version }; },
    subscribe() { return () => {}; },
    async kopf(k) {
      if (!W0.mitKopf) throw new Error("kein kopf");
      n.kopf += 1; const z = lager.get(k);
      return z ? { version: z.version, am: z.am, da: true } : { version: null, am: null, da: false };
    },
  };
  return W0;
}
async function aufbauen() {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  const A = await import("../../lib/dokument/ablage.js");
  const K = await import("../../lib/dokument/koepfe.js");
  const { offenePflicht } = await import("../../lib/dokument/objekt.js");
  const zaehle = () => A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("offenePflicht", (d) => offenePflicht(d).length > 0);
  W.legen(KEY, KATALOG);
  rpcLog.antwort = server();
  return { S, A, K, zaehle };
}
const KATALOG = [
  { id: "a", vorlage: "V", felder: { anr: "A" }, zuErgaenzen: [{ feld: "k", pflicht: true }] },
  { id: "b", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: false }] },
];
/** La porte unique, pour la ligne courante — ce que voit le compte qui demande. */
const server = () => (fn) => {
  if (fn !== EIN) return { data: null, error: { code: "unerwartet" } };
  const z = W.lager.get(KEY);
  return { data: { liste: [{ id: "a", vorlage: "V", felder: { anr: W.konto } }, { id: "b", vorlage: "V" }], n: 1, version: z.version, am: z.am }, error: null };
};
const ein = () => rpcLog.aufrufe.filter((x) => x === EIN).length;
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("K3-BOOT-DOKU · le stand des têtes, une fois tant que la ligne ne bouge pas", () => {
  it("① trois relectures du menu sans écriture : aucun RPC de plus (avant : 3)", async () => {
    const { K } = await aufbauen();
    await K.dokumenteKoepfe();
    expect(ein()).toBe(1);
    for (let i = 0; i < 3; i++) expect((await K.dokumenteKoepfe()).map((d) => d.id)).toEqual(["a", "b"]);
    expect(ein()).toBe(1);
    expect(W.n.get.filter((k) => k === KEY)).toHaveLength(0);   // et jamais le catalogue
  });

  it("② repos : trois invalidations de [\"dokumente\"] : aucun RPC de plus (avant : 3)", async () => {
    const { K } = await aufbauen();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const obs = new QueryObserver(qc, { queryKey: ["dokumente", "koepfe"], queryFn: () => K.dokumenteKoepfe() });
    const weg = obs.subscribe(() => {});
    await vi.waitFor(() => expect(obs.getCurrentResult().status).toBe("success"));
    expect(ein()).toBe(1);
    for (let i = 0; i < 3; i++) await qc.invalidateQueries({ queryKey: ["dokumente"] });
    expect(obs.getCurrentResult().data.map((d) => d.id)).toEqual(["a", "b"]);
    expect(ein()).toBe(1);
    weg();
  });

  it("③ démarrage : badge, menu, planFolger, puis trois invalidations : un seul RPC", async () => {
    const { K, zaehle } = await aufbauen();
    await Promise.all([zaehle(), K.dokumenteKoepfe(), K.koepfeFuerPlanFolger()]);
    for (let i = 0; i < 3; i++) { await K.dokumenteKoepfe(); await zaehle(); }
    expect(ein()).toBe(1);
  });

  it("④ Gegenprobe : l'écriture d'un autre (version neuve, temps réel) relit", async () => {
    const { K } = await aufbauen();
    await K.dokumenteKoepfe(); await K.dokumenteKoepfe();
    const n0 = ein();
    W.legen(KEY, [...KATALOG, { id: "c", vorlage: "V" }]);
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑤ Gegenprobe : même version, heure changée (upsert sans version) : relit", async () => {
    const { K } = await aufbauen();
    await K.dokumenteKoepfe(); await K.dokumenteKoepfe();
    const n0 = ein();
    W.legen(KEY, KATALOG, { gleicheVersion: true });
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑥ Gegenprobe : une écriture de cet onglet relit", async () => {
    const { S, K } = await aufbauen();
    await K.dokumenteKoepfe(); await K.dokumenteKoepfe();
    const n0 = ein();
    await S.sSet(KEY, KATALOG);
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑦ Gegenprobe : tête inconnue (hôte sans kopf) : relit comme avant", async () => {
    const { K } = await aufbauen();
    await K.dokumenteKoepfe(); await K.dokumenteKoepfe();
    const n0 = ein();
    W.mitKopf = false;
    await K.dokumenteKoepfe(); await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 2);
  });

  it("⑧ Gegenprobe : changement de compte, même version : relit, B ne reçoit pas la réponse de A", async () => {
    const { K, zaehle } = await aufbauen();
    expect((await K.dokumenteKoepfe())[0].felder).toEqual({ anr: "konto-a" });
    const v = W.lager.get(KEY).version;
    W.konto = "konto-b";
    expect(W.lager.get(KEY).version).toBe(v);
    expect((await K.dokumenteKoepfe())[0].felder).toEqual({ anr: "konto-b" });
    const n0 = ein();
    W.konto = "konto-a";
    await zaehle();   // le badge connaît la version : la réponse de B n'est pas la sienne (ROUGE AVANT : reprise)
    expect(ein()).toBe(n0 + 1);
  });
});
