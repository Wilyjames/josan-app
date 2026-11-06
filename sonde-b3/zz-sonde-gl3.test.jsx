// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » — LE BOUTON PAR LA VRAIE REQUÊTE DE
//  LA CLOCHE (M1 de PREUVE-B, puis n1/n2/n3-K3 de PREUVE-B2).
//
//  La clé du Melder vit sous un Symbol (anrufMa.js). Le partage structurel de
//  TanStack (`replaceEqualDeep`) recopiait un avis changé avec `Object.keys`
//  seulement : le Symbol tombait. Tour 2 : `structuralSharing: false` (le
//  Symbol tient, mais chaque relecture identique notifiait les abonnés).
//  Tour 3 : `glockeTeilen` garde le partage ET le Symbol, et il est posé en
//  défaut de la racine ["notifications"] pour un autre lecteur de la clé.
//
//  Le banc passe par le vrai `queryClient` de l'app, `glockeAbfrage`, un
//  QueryObserver abonné (ce que `useQuery` monte) et un rendu `useQuery` :
//   ① Notfall qui arrive en tête, cloche chargée ; ② puis `gelesen_am` ;
//   les 7 scénarios de PREUVE-B2 : a refetchQueries, b invalidateQueries,
//   c retour de focus, d 2ᵉ Notfall d'un autre Melder, e glockeVorab (lu
//   optimiste), f autre lecteur aux options par défaut, g 2ᵉ lecteur par
//   glockeAbfrage ; ⑧ 50 relectures identiques : 0 notification aux abonnés.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider, QueryObserver, useQuery, focusManager } from "@tanstack/react-query";

const lesen = vi.hoisted(() => ({ zeilen: [], n: 0 }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.notificationsRepository);
  repo.list = async () => { lesen.n += 1; return lesen.zeilen.map((z) => echt.zeileAlsMeldung(z)); };
  return { ...echt, notificationsRepository: repo };
});

const { glockeAbfrage, glockeVorab, glockeTeilen } = await import("../../modules/notifications/hooks.js");
const { notifKey, zeileAlsMeldung } = await import("../../modules/notifications/repository.js");
const { queryClient: qc } = await import("../../data/queryClient.js");
const { default: NotificationCenter } = await import("../../modules/notifications/components/NotificationCenter.jsx");
const { AnrufStammdaten } = await import("../../modules/notifications/anrufKontext.js");
const { ANRUFEN_MA } = await import("../../modules/notifications/anrufMa.js");

const WHO = { art: "dispo", rolle: "einsatzleiter" };
const KEY = ["notifications", notifKey(WHO)];
const SD = { mitarbeiter: [
  { id: "ma-a01", name: "Erster Melder", tel: "0170 1234567" },
  { id: "ma-a02", name: "Zweiter Melder", tel: "0171 7654321" },
] };
const jetzt = Date.now();
const INFO = { id: "r-info", quelle_id: "info-1", an: "dispo", typ: "nachricht", prioritaet: "info",
  titel: "Eine Info", text: "x", ziel: null, created_at: new Date(jetzt - 60000).toISOString(), daten: null };
const notfall = (gelesen = null, { q = "ma-meldung:m1:dispo:einsatzleiter", ma = "ma-a01", dt = 0 } = {}) => ({
  id: "r-" + q, quelle_id: q, an: "dispo:einsatzleiter", typ: "ma_notfall", prioritaet: "kritisch",
  titel: "🚨 Notfall-Standort", text: "Standort", ziel: { view: "msgs" },
  created_at: new Date(jetzt + dt).toISOString(), gelesen_am: gelesen, daten: { anrufen_ma: ma } });
const NF2 = (g = null) => notfall(g, { q: "ma-meldung:m2:dispo:einsatzleiter", ma: "ma-a02", dt: 5000 });

const ab = [];
afterEach(() => { while (ab.length) ab.pop()(); qc.clear(); lesen.n = 0; focusManager.setFocused(undefined); });

const anzeige = (liste) => renderToStaticMarkup(
  <AnrufStammdaten.Provider value={SD}>
    <NotificationCenter list={liste || []} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
  </AnrufStammdaten.Provider>);
function Glocke() { return anzeigeEl(useQuery(glockeAbfrage(WHO)).data); }
const anzeigeEl = (liste) => (
  <AnrufStammdaten.Provider value={SD}>
    <NotificationCenter list={liste || []} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
  </AnrufStammdaten.Provider>);
const perUseQuery = () => renderToStaticMarkup(<QueryClientProvider client={qc}><Glocke /></QueryClientProvider>);
const KNOPF1 = "📞 Erster Melder anrufen";
const KNOPF2 = "📞 Zweiter Melder anrufen";

function beobachter(extra = {}) {
  const obs = new QueryObserver(qc, { ...glockeAbfrage(WHO), notifyOnChangeProps: ["data", "isLoading", "error"], ...extra });
  let mal = 0;
  ab.push(obs.subscribe(() => { mal += 1; }));
  return { obs, mal: () => mal, daten: () => obs.getCurrentResult().data };
}
async function geladen(extra) {
  lesen.zeilen = [INFO];
  const b = beobachter(extra);
  await b.obs.refetch();
  return b;
}
const bouton = (liste, k = KNOPF1) => { expect(liste.find((n) => n.typ === "ma_notfall")).toBeTruthy(); expect(anzeige(liste)).toContain(k); };
const { replaceEqualDeep } = await import("@tanstack/react-query");
const { cacheIdentitaet } = await import("../../data/queryClient.js");
const { ZAEHL_STICHTAG } = await import("../../modules/notifications/stichtag.js");
const BAS = "2026-10-20T10:00:00.000Z";
describe("sonde B3", () => {
  it("s1 qc.clear()/cacheIdentitaet garde le défaut", async () => {
    cacheIdentitaet("u1"); cacheIdentitaet("u2"); qc.clear();
    expect(qc.getQueryDefaults(KEY).structuralSharing).toBe(glockeTeilen);
    const b = await geladen(); lesen.zeilen = [notfall(), INFO];
    await qc.fetchQuery({ queryKey: KEY, queryFn: () => lesen.zeilen.map((z) => zeileAlsMeldung(z)), staleTime: 0 });
    bouton(b.daten());
  });
  it("s2 Melder retiré par le serveur (mêmes clés) : plus de bouton", async () => {
    const b = await geladen(); lesen.zeilen = [notfall(), INFO]; await b.obs.refetch(); bouton(b.daten());
    lesen.zeilen = [{ ...notfall(), daten: null }, INFO]; await b.obs.refetch();
    expect(b.daten()[0][ANRUFEN_MA]).toBeUndefined(); expect(anzeige(b.daten())).not.toContain(KNOPF1);
  });
  it("s3 Melder changé, tout le reste égal", async () => {
    const b = await geladen(); lesen.zeilen = [notfall(), INFO]; await b.obs.refetch();
    lesen.zeilen = [{ ...notfall(), daten: { anrufen_ma: "ma-a02" } }, INFO]; await b.obs.refetch();
    expect(anzeige(b.daten())).toContain(KNOPF2); expect(anzeige(b.daten())).not.toContain(KNOPF1);
  });
  it("s4 Notfall d'avant le stichtag (select étale) : 50 relectures, 0 notif, bouton", async () => {
    const vieux = { ...notfall(), created_at: BAS };
    lesen.zeilen = [vieux, INFO]; const b = beobachter(); await b.obs.refetch();
    expect(b.daten()[0].vorStichtag).toBe(true); expect(b.daten()[0][ANRUFEN_MA]).toBe("ma-a01"); require("fs").appendFileSync("/tmp/claude-0/-home-user-josan-app/907bb0ca-8658-56f2-b834-ffb24801a227/scratchpad/sonde.log", "S4 bouton vieux " + anzeige(b.daten()).includes(KNOPF1) + "\n");
    const ref = b.daten(), vor = b.mal();
    for (let i = 0; i < 50; i++) await b.obs.refetch();
    expect(b.mal() - vor).toBe(0); expect(b.daten()).toBe(ref); expect(b.daten()[0][ANRUFEN_MA]).toBe("ma-a01");
    lesen.zeilen = [{ ...vieux, daten: { anrufen_ma: "ma-a02" } }, INFO]; await b.obs.refetch();
    expect(anzeige(b.daten())).toContain(KNOPF2);
  });
  it("s5 lecteur nu (QueryObserver, queryKey+queryFn seuls)", async () => {
    const b = await geladen(); lesen.zeilen = [notfall(), INFO];
    const o = new QueryObserver(qc, { queryKey: KEY, queryFn: () => lesen.zeilen.map((z) => zeileAlsMeldung(z)), staleTime: 0 });
    ab.push(o.subscribe(() => {})); await o.refetch();
    expect(o.getCurrentResult().data[0][ANRUFEN_MA]).toBe("ma-a01"); bouton(b.daten());
    lesen.zeilen = [notfall(new Date(jetzt + 9).toISOString()), INFO]; await o.refetch(); bouton(b.daten());
  });
  it("s6 réordonnancement : un avis neuf en tête pousse la Notfall", async () => {
    const b = await geladen(); lesen.zeilen = [notfall(), INFO]; await b.obs.refetch();
    lesen.zeilen = [{ ...INFO, id: "r-x", quelle_id: "x", created_at: new Date(jetzt + 9e3).toISOString() }, notfall(), INFO]; await b.obs.refetch();
    expect(b.daten()[1][ANRUFEN_MA]).toBe("ma-a01"); expect(anzeige(b.daten())).toContain(KNOPF1);
    lesen.zeilen = [notfall(), INFO]; await b.obs.refetch(); expect(anzeige(b.daten())).toContain(KNOPF1);
  });
  it("s7 lecteur explicite structuralSharing:true (n2 résiduel, documentaire)", async () => {
    const b = await geladen(); lesen.zeilen = [notfall(), INFO];
    await qc.fetchQuery({ queryKey: KEY, queryFn: () => lesen.zeilen.map((z) => zeileAlsMeldung(z)), staleTime: 0, structuralSharing: true });
    require("fs").appendFileSync("/tmp/claude-0/-home-user-josan-app/907bb0ca-8658-56f2-b834-ffb24801a227/scratchpad/sonde.log", "S7 " + anzeige(b.daten()).includes(KNOPF1) + "\n");
  });
  it("s8 coût 200 lignes", async () => {
    const mk = (i) => ({ ...notfall(null, { q: "q" + i, ma: i % 2 ? "ma-a01" : "ma-a02", dt: -i * 1000 }), typ: i % 3 ? "nachricht" : "ma_notfall" });
    const zeilen = Array.from({ length: 200 }, (_, i) => mk(i));
    const res = {};
    for (const [nom, ss] of [["w1", true], ["w2", glockeTeilen], ["true", true], ["false", false], ["glockeTeilen", glockeTeilen], ["false2", false], ["glockeTeilen2", glockeTeilen]]) {
      qc.clear(); lesen.zeilen = zeilen;
      const b = beobachter({ structuralSharing: ss }); await b.obs.refetch();
      const vor = b.mal(); const ref = b.daten(); const t0 = performance.now();
      for (let i = 0; i < 50; i++) await b.obs.refetch();
      const t = (performance.now() - t0) / 50;
      // fonction seule, à froid
      const A = zeilen.map((z) => zeileAlsMeldung(z)); const B = zeilen.map((z) => zeileAlsMeldung(z));
      const f = ss === glockeTeilen ? glockeTeilen : ss === true ? replaceEqualDeep : (a, b2) => b2;
      const t1 = performance.now(); for (let i = 0; i < 1000; i++) f(A, B); const tf = (performance.now() - t1) / 1000;
      // 1 ligne changée sur 200
      const C = B.slice(); C[5] = zeileAlsMeldung({ ...zeilen[5], gelesen_am: new Date().toISOString() });
      const r = f(A, C);
      res[nom] = { notif: b.mal() - vor, memeRef: b.daten() === ref, msParRelecture: +t.toFixed(3), msFonction: +tf.toFixed(4), unChange_garde199: r.filter((x, i) => x === A[i]).length, symbolLigne5: r[5][ANRUFEN_MA] ?? null, symbolsTous: r.filter((x, i) => x[ANRUFEN_MA] === B[i][ANRUFEN_MA]).length };
      ab.pop()();
    }
    require("fs").appendFileSync("/tmp/claude-0/-home-user-josan-app/907bb0ca-8658-56f2-b834-ffb24801a227/scratchpad/sonde.log", "S8 " + JSON.stringify(res) + "\n");
    expect(res.glockeTeilen.notif).toBe(0);
  });
});
