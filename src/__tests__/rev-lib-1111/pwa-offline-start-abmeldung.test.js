// Repris du parcours 010 (P010-1), vert depuis rev-lib 11.11.
// ROUGE VOULU : la PWA ouverte SANS RÉSEAU (nouvel onglet / app relancée sur le chantier) déconnecte le
// Mitarbeiter au bout de 8 s — jeton valide effacé, profil hors ligne oublié, écran « Deine Sitzung ist
// abgelaufen » / formulaire de connexion, qu'il ne peut pas remplir sans réseau — à verdir par la correction
// dans src/lib/startWache.js (startWacheEntscheid l.41-43) et src/components/StartWache.jsx (l.20).
//
// PARCOURS 010 (Mitarbeiter · hors ligne / PWA), 11.11.2026. Joué dans l'app locale (build de prod, service
// worker AUTORISÉ, monde PGlite, Playwright 390×844) : connexion en ligne, 15 s de repos (SW et miroir
// remplis), réseau coupé, nouvel onglet. Mesuré : coquille servie par le SW (+10 ms), bandeau « Kein Netz · Du
// siehst zuletzt geladene Daten », puis à +9,7 s `sb-…-auth-token` disparaît du stockage SANS aucune requête
// /auth (jeton valable encore 30 jours), à +9,97 s `josan:sitzung-tot`, et l'écran de connexion. Cause : le
// veilleur S57 entre « par la mémoire de l'appareil » (le profil ne se lit pas hors ligne → durchNotausgang),
// l'écran de démarrage attend ses lectures réseau, et `startWacheEntscheid` rend « anmelden » → AuthGate
// l.344 `onZurAnmeldung` → `sitzungOertlichSchliessen()` + `profilVergessen()`.
// La règle du 05.11 visait une session MORTE en ligne ; hors ligne, une session incertaine n'est pas morte.
// Attendu : hors ligne (navigator.onLine === false) et jeton non échu, la garde n'efface RIEN.
// Banc de COMPORTEMENT : le crochet réel `useStartWache`, horloge simulée, document où l'écran de démarrage
// reste affiché, navigateur hors ligne. Témoin vert : EN LIGNE, la règle du 05.11 reste (la porte).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = vi.hoisted(() => ({ refs: [], i: 0, effekte: [] }));
vi.mock("react", () => ({
  useRef: (init) => { const k = H.i++; if (!(k in H.refs)) H.refs[k] = { current: init }; return H.refs[k]; },
  useEffect: (fn) => { H.effekte.push(fn()); },
}));
const { useStartWache } = await import("../../components/StartWache.jsx");
const { START_WACHE_MS, startWacheEntscheid } = await import("../../lib/startWache.js");

const JETZT = Date.UTC(2026, 10, 11, 6, 30);
const SESSION = { access_token: "jeton-valide", expires_at: Math.floor(JETZT / 1000) + 30 * 86400 };
function welt({ online }) {
  const body = { kinder: [], appendChild(c) { this.kinder.push(c); c.parentNode = this; return c; }, removeChild(c) { this.kinder = this.kinder.filter((x) => x !== c); } };
  const el = () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, appendChild() {}, addEventListener() {}, textContent: "" });
  vi.stubGlobal("document", { body, createElement: el, querySelector: (s) => (s === ".boot[data-boot='app']" ? {} : s === "#boot0" ? null : null) });
  vi.stubGlobal("navigator", { onLine: online });
}
function useStarten() {   // un « use… » : le crochet réel y est appelé (crochets React simulés)
  H.i = 0;
  const zurAnmeldung = vi.fn();
  useStartWache({ session: SESSION, aktiv: true, notausgang: { current: true }, onZurAnmeldung: zurAnmeldung, onAbmelden: vi.fn() });
  vi.advanceTimersByTime(START_WACHE_MS * 3);
  return zurAnmeldung;
}

beforeEach(() => { H.refs = []; H.effekte = []; vi.useFakeTimers(); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Parcours 010 · PWA hors ligne : le Mitarbeiter reste connecté", () => {
  it("hors ligne, jeton valide, démarrage lent : la garde n'efface PAS la session (aujourd'hui : formulaire de connexion)", () => {
    welt({ online: false });
    const zurAnmeldung = useStarten();
    expect(zurAnmeldung, "hors ligne, aucune session locale effacée").not.toHaveBeenCalled();
  });

  it("la décision pure connaît le hors-ligne : « anmelden » n'est jamais rendu sans réseau quand le jeton vit", () => {
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, abgelaufen: false, offline: true })).not.toBe("anmelden");
  });

  it("témoin vert : EN LIGNE, la règle du 05.11 reste — session incertaine → la porte", () => {
    welt({ online: true });
    expect(useStarten()).toHaveBeenCalledTimes(1);
  });
});
