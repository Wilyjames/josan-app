// ============================================================
//  L-REFUS-2 (11.11.2026, M2.zero-authgate) — `profiles` LU AVEC UNE SESSION MORTE.
//
//  Prod : 1 refus 42501 sur `profiles` en 24 h. `profiles` n'a aucun GRANT
//  pour `anon`. AuthGate lisait le profil avec la session de l'ÉTAT React ;
//  quand le CLIENT supabase l'a déjà perdue (refresh refusé → SIGNED_OUT pas
//  encore rendu), la requête part avec la clé anon → 42501.
//
//  Ce banc monte le VRAI AuthGate (moteur de crochets du banc
//  `sim5-x14-der-spiegel-wechselt-nicht-den-besitzer`) : le premier
//  `getSession` rend une session (elle entre dans l'état), le client la perd
//  ensuite (`getSession` → null). On attend :
//    ① 0 appel à `from("profiles")` ;
//    ② un départ propre : la voie du 401 (sitzungTotMelden → sitzungBeenden),
//       session et profil vidés, la porte avec « Sitzung abgelaufen » ;
//    ③ pas de boucle : un seul départ, aucune lecture relancée.
//  Témoin : session vivante dans le client → la lecture part, l'app monte.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ANMELDE_WELT_KEY } from "../../lib/geraete-schluessel.js";

let H = null;

vi.mock("react", async (importOriginal) => {
  const reel = await importOriginal();
  return {
    ...reel,
    useState: (init) => {
      const i = H.si++;
      if (!(i in H.etats)) H.etats[i] = typeof init === "function" ? init() : init;
      return [H.etats[i], (v) => { H.etats[i] = typeof v === "function" ? v(H.etats[i]) : v; }];
    },
    useRef: (init) => {
      const i = H.ri++;
      if (!(i in H.refs)) H.refs[i] = { current: init };
      return H.refs[i];
    },
    useEffect: (fn, deps) => { H.effets[H.ei++] = { fn, deps }; },
  };
});

let SUPA = null;
vi.mock("../../supabase.js", () => ({
  supabase: new Proxy({}, { get: (_c, p) => SUPA[p] }),
  sitzungOertlichSchliessen: () => [],
}));
vi.mock("../../legacy/App.jsx", () => ({ default: function AppFeint() { return null; } }));

const { default: AuthGate } = await import("../../AuthGate.jsx");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

function magasin() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

let ECOUTE = null; let BEENDEN = 0;
function fenetre() {
  ECOUTE = new Map(); BEENDEN = 0;
  globalThis.window = {
    location: { hash: "", pathname: "/", origin: "https://josan-app-staging.josan-cockpit.workers.dev" },
    history: { replaceState() {} },
    addEventListener: (t, f) => { ECOUTE.set(t, f); },
    removeEventListener: (t) => { ECOUTE.delete(t); },
    // supabase.js#sitzungBeenden, réduit : le refresh est refusé → départ local + « josan:sitzung-tot »
    storage: { sitzungBeenden: async () => { BEENDEN += 1; const f = ECOUTE.get("josan:sitzung-tot"); if (f) f(); return true; } },
  };
}

function monte() {
  H = { etats: [], refs: [], effets: [], deps: [], menage: [], si: 0, ri: 0, ei: 0 };
  const rendre = () => {
    H.si = 0; H.ri = 0; H.ei = 0;
    const arbre = AuthGate();
    for (let i = 0; i < H.effets.length; i++) {
      const e = H.effets[i];
      const avant = H.deps[i];
      const bouge = !avant || !e.deps || e.deps.some((d, k) => !Object.is(d, avant[k]));
      if (!bouge) continue;
      if (H.menage[i]) H.menage[i]();
      H.deps[i] = e.deps;
      H.menage[i] = e.fn() || null;
    }
    return arbre;
  };
  return { rendre };
}

const souffle = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };

const SITZUNG = { user: { id: "u-fiktiv-1" }, access_token: "jwt" };
const PROFIL = { id: "u-fiktiv-1", role: "dispo", drole: null, mitarbeiter_id: null,
  email: "fiktiv-1@josan-test.invalid", aktiv: true, droles: null };

/** `verliert` : après le premier getSession, le client n'a plus de session. */
function supabaseFeint({ verliert }) {
  const etat = { appelsProfiles: 0, getSession: 0 };
  SUPA = {
    auth: {
      getSession: async () => { etat.getSession += 1; return { data: { session: verliert && etat.getSession > 1 ? null : SITZUNG } }; },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => ({ error: null }),
    },
    from: (table) => {
      if (table === "profiles") etat.appelsProfiles += 1;
      // ce que ferait la prod avec la clé anon
      const rep = verliert ? { data: null, error: { code: "42501", message: "permission denied for table profiles" }, status: 403 }
        : { data: PROFIL, error: null, status: 200 };
      return { select: () => ({ eq: () => ({ maybeSingle: async () => rep }) }) };
    },
  };
  return etat;
}

async function tours(rendre, n = 5) { let a = null; for (let i = 0; i < n; i++) { a = rendre(); await souffle(); } return a; }
const texte = (n) => (n == null || typeof n === "boolean" ? "" : typeof n !== "object" ? String(n)
  : Array.isArray(n) ? n.map(texte).join(" ") : texte(n.props && n.props.children));

beforeEach(() => {
  fenetre(); sitzungWiederDa();
  const lokal = magasin(); lokal.setItem(ANMELDE_WELT_KEY, JSON.stringify({ email: PROFIL.email, welt: "dispo" }));
  vi.stubGlobal("localStorage", lokal);
  vi.stubGlobal("sessionStorage", magasin());
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("L-REFUS-2 · AuthGate ne lit pas `profiles` sans session dans le client", () => {
  it("① session dans l'état, getSession → null : 0 appel à from(\"profiles\")", async () => {
    const etat = supabaseFeint({ verliert: true });
    const { rendre } = monte();
    await tours(rendre);
    expect(etat.appelsProfiles, "la lecture partirait en anon → 42501").toBe(0);
  });

  it("② départ propre : la voie du 401, session et profil vidés, la porte dit l'expiration", async () => {
    supabaseFeint({ verliert: true });
    const { rendre } = monte();
    const arbre = await tours(rendre);
    expect(BEENDEN, "sitzungTotMelden → sitzungBeenden").toBe(1);
    expect(H.etats.some((v) => v === SITZUNG), "plus aucune session dans l'état").toBe(false);
    expect(typeof (arbre && arbre.props && arbre.props.onSignOut), "App n'est pas montée").not.toBe("function");
    expect(texte(arbre)).toMatch(/Sitzung ist abgelaufen/);
  });

  it("③ pas de boucle : rendus supplémentaires, toujours un seul départ et 0 lecture", async () => {
    const etat = supabaseFeint({ verliert: true });
    const { rendre } = monte();
    await tours(rendre, 12);
    expect(BEENDEN).toBe(1);
    expect(etat.appelsProfiles).toBe(0);
  });

  it("témoin : session vivante dans le client → une lecture, l'app monte", async () => {
    const etat = supabaseFeint({ verliert: false });
    const { rendre } = monte();
    const arbre = await tours(rendre);
    expect(etat.appelsProfiles).toBe(1);
    expect(BEENDEN).toBe(0);
    expect(typeof arbre.props.onSignOut).toBe("function");
  });
});
