// ============================================================
//  07.11.2026 · LAUF 4 · MA-2 — Profil : « 🎓 Ersteinrichtung ansehen »
//  (maquette v22, Profil) ouvre le tutoriel de l'en-tête. Banc de RENDU :
//  ① le vrai MA sur /ma/profil (montage de train-r35) : avec onTutorial le
//    bouton est là ; en vue empruntée (viewAs) il n'y est pas ;
//  ② le vrai MaProfil (exporté sur place, jeton A L21562), rendu par une
//    sonde (ses hooks tournent) : le onClick du bouton appelle l'espion.
//  Pas de DOM de test dans le dépôt : la sonde garde l'arbre rendu.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

const NAME = "Anna Muster";
const STAMM = { mitarbeiter: [{ id: "m-1", name: NAME, geburtstag: "1990-01-01", funktionen: ["150"] }], baustellen: [] };
const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const noop = () => {};
let MA, MaProfil, h, prerenderToNodeStream, QueryClient, QueryClientProvider, unpackWeek, normSd;

const maProps = (extra) => ({
  data: { weeks: [unpackWeek({ tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [] })], stammdaten: normSd(STAMM) },
  name: NAME, wi: 0, hinweise: {}, conf: {}, lohn: [], qualis: [], ist: {}, verf: {}, ui: {}, waState: {},
  antraege: [], msgs: [], anwesen: {}, psaq: {}, lnState: {},
  toast: noop, setWi: noop, updateWeek: noop, setAntraege: noop, setConf: noop, setMsgs: noop, setStammdaten: noop,
  onHome: noop, setQualis: noop, setLnState: noop, setIst: noop, setPsaq: noop, setAnwesen: noop,
  mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop, setWaState: noop, ...extra });

async function html(el) {
  const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: new QueryClient() }, el));
  let s = ""; for await (const t of prelude) s += t; return s;
}
const finde = (el, anker, tiefe = 0) => {
  if (!el || typeof el !== "object" || tiefe > 80) return null;
  if (Array.isArray(el)) { for (const x of el) { const r = finde(x, anker, tiefe + 1); if (r) return r; } return null; }
  if (el.props && el.props["data-anker"] === anker) return el;
  return el.props ? finde(el.props.children, anker, tiefe + 1) : null;
};

beforeAll(async () => {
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
  ({ MA, MaProfil } = await import("../../../legacy/App.jsx"));
  ({ unpackWeek } = await import("../../../lib/woche.js"));
  ({ normSd } = await import("../../../lib/lohn.js"));
}, 600000);
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Profil · Ersteinrichtung ansehen", () => {
  it("① MA sur /ma/profil avec onTutorial : le bouton est rendu", async () => {
    const s = await html(h(MA, maProps({ onTutorial: vi.fn() })));
    expect(s).toContain('data-anker="ma-profil-tutorial"');
    // MA-3 (23.12.2026) : le bouton ouvre l'explication de la page, pas l'accueil du premier jour ; son nom le dit maintenant.
    expect(s).toContain("Diese Seite erklären"); expect(s).not.toContain("Ersteinrichtung ansehen");
  }, 120000);
  it("② MaProfil : le onClick du bouton appelle l'espion ; viewAs ou sans porte : pas de bouton", async () => {
    const me = normSd(STAMM).mitarbeiter[0];
    const basis = { me, data: { weeks: [], stammdaten: normSd(STAMM) }, lohn: [], setStammdaten: noop, toast: noop, qualis: [], setQualis: noop,
      verf: {}, setVerf: noop, antraege: [], ui: {}, setUi: noop, setUiWieImHaus: noop };
    const sonde = async (props) => { let baum = null; const Sonde = () => { baum = MaProfil(props); return baum; }; const s = await html(h(Sonde)); return { s, knopf: finde(baum, "ma-profil-tutorial") }; };
    const spion = vi.fn();
    const mit = await sonde({ ...basis, onTutorial: spion });
    expect(mit.s).toContain('data-anker="ma-profil-tutorial"');
    expect(mit.knopf).toBeTruthy();
    mit.knopf.props.onClick();
    expect(spion).toHaveBeenCalledTimes(1);
    const geliehen = await sonde({ ...basis, onTutorial: vi.fn(), viewAs: { name: NAME } });
    expect(geliehen.s).not.toContain("ma-profil-tutorial");
    expect(geliehen.knopf).toBeNull();
    expect((await sonde(basis)).s).not.toContain("ma-profil-tutorial");
  }, 120000);
});
