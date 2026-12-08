// ============================================================
//  M3 · 08.12.2026 — correctifs de la lecture complète d'App.jsx, tranche 16900-22520
//  (rapport AUDIT-COMPLET-1208/app-16900-22520.md). Clé read_from["app:fix_tranche4_1208"]
//  (AUS par défaut ; fiche docs/schalter/app-fix-tranche4-1208.md).
//
//  BANC DE RENDU : la VRAIE app du Mitarbeiter (MA, exportée par App.jsx), rendue côté serveur
//  sur chacune de ses adresses (/ma/heute … /ma/profil), plus ZertPflege.
//   ① AUS (clé absente, ou « aus ») : le HTML de chaque écran ne bouge pas d'un octet entre
//      absente et « aus » ; son md5 est imprimé. Avec APP_FIX4_BASIS=<module> (copie locale
//      d'App.jsx d'avant, jamais versionnée), le même rendu est fait sur l'app d'avant et les
//      md5 doivent être ÉGAUX : c'est la preuve « AUS = l'app d'avant, octet pour octet ».
//   ② AN (état livré, règle d'allumage 08.12) : tous les écrans se rendent, sans faux « nicht geladen ».
//   Les gestes AN se prouvent au banc de source (app-tranche4-quelle.test.js) : ils vivent dans des
//   handlers et des effets, que le rendu serveur ne joue pas.
//  DONNÉES INVENTÉES (…Muster, Beispiel).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createHash } from "node:crypto";
import process from "node:process";

const KARTE = vi.hoisted(() => ({}));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));

const SCHALTER = "app:fix_tranche4_1208";
const NAME = "Anna Muster";
const HEUTE = new Date("2026-12-09T09:00:00Z");   // mercredi
const STAMM = { mitarbeiter: [
  { id: "m-1", name: "Anna Muster", geburtstag: "1990-01-01", funktionen: ["150"], setupOk: true, tel: "0171 1234567" },
  { id: "m-9", name: "Anna Muster ", geburtstag: "1985-05-05", funktionen: ["300"], setupOk: true },   // l'homonyme (espace final : gleicherName les confond)
  { id: "m-2", name: "Bert Beispiel", geburtstag: "1991-02-02", funktionen: ["300"], setupOk: true }],
  baustellen: [{ id: "bs1", name: "Nord" }] };
const tagPers = (name, maId) => ({ name, maId, perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? { gemeldet: name, maId, von: "07:00", bis: "15:00" } : {})) });
const WOCHE = { tag: "KW49", monday: "2026-11-30T00:00:00.000Z", blocks: [{ titles: ["Nord", "Nord", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => (d < 2 ? { uhrzeit: "07:00-15:00", kunde: "Kunde Muster", anr: "A1" } : {})),
  pers: [tagPers("Anna Muster", "m-1"), tagPers("Anna Muster", "m-9")] }] };

let MA, MaProfil, ZertPflege, h, prerenderToNodeStream, QueryClient, QueryClientProvider, unpackWeek, normSd, BASIS = null;
const noop = () => {};
const md5 = (s) => createHash("md5").update(s).digest("hex");
async function html(el) {
  const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: new QueryClient() }, el));
  let out = "";
  for await (const t of prelude) out += t;
  return out;
}
const props = () => ({
  data: { weeks: [unpackWeek(WOCHE)], stammdaten: normSd(STAMM) }, name: NAME, maId: "m-1", wi: 0, hinweise: {}, conf: {}, lohn: [], qualis: [],
  ist: {}, verf: {}, ui: {}, waState: {}, antraege: [], msgs: [], anwesen: {}, psaq: {}, lnState: {},
  toast: noop, setWi: noop, updateWeek: noop, setAntraege: noop, setConf: noop, setMsgs: noop, setStammdaten: noop,
  onHome: noop, onTutorial: noop, setQualis: noop, setLnState: noop, setIst: noop, setPsaq: noop, setAnwesen: noop,
  mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop, setWaState: noop });
const TABS = ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"];
async function alleSchirme(mod) {
  const out = {};
  for (const t of TABS) { window.location.pathname = "/ma/" + t; window.location.href = "http://localhost/ma/" + t; out["MA/" + t] = await html(h(mod.MA, props())); }
  const p = props();
  out.ZertPflege = await html(h(mod.ZertPflege, { sd: p.data.stammdaten, qualis: [{ id: "q1", maId: "m-1", name: "Sehtest", ablauf: "2027-01-01" }], setQualis: noop, toast: noop }));
  return out;
}
const setze = (w) => { for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, w); };

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE);
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("window", { addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    location: { pathname: "/ma/profil", search: "", hostname: "localhost", href: "http://localhost/ma/profil" },
    history: { pushState: noop, replaceState: noop }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(noop);
  vi.spyOn(console, "error").mockImplementation(noop);
  ({ createElement: h } = await import("react"));
  ({ prerenderToNodeStream } = await import("react-dom/static"));
  ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
  ({ MA, MaProfil, ZertPflege } = await import("../../legacy/App.jsx"));
  ({ unpackWeek } = await import("../../lib/woche.js"));
  ({ normSd } = await import("../../lib/lohn.js"));
  if (process.env.APP_FIX4_BASIS) BASIS = await import(/* @vite-ignore */ process.env.APP_FIX4_BASIS);
}, 600000);
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); setze({}); });

describe("app:fix_tranche4_1208 · rendu de l'app MA", () => {
  it("① AUS : absente = « aus », octet pour octet ; md5 imprimés (et = l'app d'avant si APP_FIX4_BASIS)", async () => {
    setze({}); await alleSchirme({ MA, MaProfil, ZertPflege });   // M3 train-1208c : un tour à blanc, pour que les chunks lazy et les lectures soient chauds dans les deux rendus comparés
    const a = await alleSchirme({ MA, MaProfil, ZertPflege });
    setze({ [SCHALTER]: "aus" });
    const b = await alleSchirme({ MA, MaProfil, ZertPflege });
    expect(Object.keys(a).length).toBe(TABS.length + 1);
    const ohneRand = (s) => String(s).replace(/<!--\/?\$\??-->/g, ""); for (const k of Object.keys(a)) expect(ohneRand(b[k]), k).toBe(ohneRand(a[k]));   // M3 train-1208c : les marques Suspense (<!--$-->) dépendent du premier chargement lazy, pas de la clé
    expect(a["MA/profil"]).toContain("MEINE FAHRGEMEINSCHAFT");   // ProfilMaquette (MQ_PROFIL=true)
    for (const k of Object.keys(a)) expect(a[k].length, k).toBeGreaterThan(200);
    const gesamt = md5(Object.keys(a).sort().map((k) => k + "\n" + a[k]).join("\n\n"));
    console.info(`[fix4] md5 AUS gesamt ${gesamt} · ` + Object.keys(a).sort().map((k) => `${k}=${md5(a[k]).slice(0, 8)}`).join(" "));
    if (BASIS) {
      setze({});
      const alt = await alleSchirme({ MA: BASIS.MA, MaProfil: BASIS.MaProfil, ZertPflege: BASIS.ZertPflege });
      for (const k of Object.keys(a)) expect(md5(a[k]), "AUS ≠ avant : " + k).toBe(md5(alt[k]));
      console.info(`[fix4] md5 AVANT gesamt ${md5(Object.keys(alt).sort().map((k) => k + "\n" + alt[k]).join("\n\n"))}`);
    }
  }, 600000);

  it("② AN (l'état livré) : chaque écran se rend sans erreur ; sans panne de lecture, rien d'inventé à l'écran", async () => {
    setze({});
    const aus = await alleSchirme({ MA, MaProfil, ZertPflege });
    setze({ [SCHALTER]: "an" });
    const an = await alleSchirme({ MA, MaProfil, ZertPflege });
    for (const k of Object.keys(aus)) {
      expect(an[k].length, k).toBeGreaterThan(200);
      expect(an[k], k).not.toContain("konnten nicht geladen werden");   // aucun faux Lesefehler sous AN
    }
    expect(an["MA/profil"]).toContain("MEINE FAHRGEMEINSCHAFT");
    console.info(`[fix4] md5 AN gesamt ${md5(Object.keys(an).sort().map((k) => k + "\n" + an[k]).join("\n\n"))}`);
  }, 600000);
});