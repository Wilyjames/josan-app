// ============================================================
//  SIM5 · X14-ACCOUNT — L'APPAREIL PARTAGÉ : CE QUI PART AVEC LA PERSONNE,
//  ET CE QUI RESTE À L'APPAREIL.
//
//  MESURÉ À L'ÉCRAN DU STAGING par la ligne S5 le 21.10.2026
//  (RUN/ist/formes-X12-X14.json, niveau BROWSER_STAGING) : après
//  « Abmelden » puis la connexion d'un AUTRE compte dans le même
//  navigateur, 181 clefs du stockage local du premier compte sont
//  toujours là. Trois seulement partent : `josan:anmelde-welt`,
//  `josan_profil_offline` et le jeton `sb-<ref>-auth-token`. Parmi les
//  survivantes : `spiegel:app:stammdaten` (le miroir des données de
//  personnel), neuf `spiegel:plan:week:*` et 97 `spiegelstand:*`.
//
//  CE BANC REPRODUIT LE FAIT SANS NAVIGATEUR, sur le VRAI `AuthGate`, avec
//  le moteur de crochets du banc voisin `abmelden-nur-dieses-geraet` : il
//  pose un stockage de départ, joue le « Abmelden » de l'app
//  (`App.onSignOut`), et relit les clefs.
//
//  TROIS NATURES, TROIS RÉPONSES — c'est la question que ce banc tient :
//    · le MIROIR du serveur (`spiegel:*`, et `spiegelstand:*` qui le date)
//      est une COPIE de ce que CE compte-ci a lu. Le serveur en garde
//      l'original ; il doit partir avec son lecteur. Et il ne coûte rien :
//      après un départ VOULU, `josan_profil_offline` est déjà effacé, donc
//      le démarrage hors ligne (AuthGate, `profilNotausgang`) ne peut de
//      toute façon plus avoir lieu — le miroir ne sert plus personne. Un
//      simple RECHARGEMENT, lui, ne passe pas par ici : la session, le
//      profil hors ligne et le miroir y restent tous les trois.
//    · la FILE des écritures non parties (`ausstand:*`) RESTE — doctrine B,
//      et elle porte déjà son compte (`storage.js`, `kontoAngleichen` :
//      ce qui est à un autre est GARÉ, jamais envoyé, jamais jeté).
//    · les DÉCISIONS de l'appareil (`josan:anzeige` — thème, taille,
//      police, langue ; `josan_login_lang`) RESTENT : Wortlaut 207 et 208.
//      Les effacer reprendrait à quelqu'un un choix que rien d'autre ne
//      garde. Que ce choix doive au contraire suivre la PERSONNE est une
//      question ouverte, rendue en SOLL_TO_DECIDE (ABW-X12-PERSIST-01 et
//      ABW-X14-ACCOUNT-02) : ce banc mesure l'état d'aujourd'hui, il ne le
//      tranche pas.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY, ANMELDE_WELT_KEY } from "../lib/geraete-schluessel.js";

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
vi.mock("../supabase.js", () => ({
  supabase: new Proxy({}, { get: (_c, p) => SUPA[p] }),
  sitzungOertlichSchliessen: () => [],
}));

vi.mock("../legacy/App.jsx", () => ({ default: function AppFeint() { return null; } }));

const { default: AuthGate } = await import("../AuthGate.jsx");

/** Un magasin `Storage` minimal : length / key / getItem / setItem / removeItem. */
function magasin(depart = {}) {
  const m = new Map(Object.entries(depart));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    cles: () => [...m.keys()].sort(),
  };
}

function fenetre() {
  globalThis.window = {
    location: { hash: "", pathname: "/", origin: "https://josan-app-staging.josan-cockpit.workers.dev" },
    history: { replaceState() {} },
    addEventListener() {},
    removeEventListener() {},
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

const souffle = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };

const SITZUNG = { user: { id: "u-unterkunft" }, access_token: "jwt" };
const PROFIL = { id: "u-unterkunft", role: "dispo", drole: "unterkunft",
  mitarbeiter_id: null, email: "p-rolle-unterkunft@josan-test.invalid", aktiv: true };

function supabaseFeint() {
  const etat = { rappel: null, sitzung: SITZUNG };
  SUPA = {
    auth: {
      getSession: async () => ({ data: { session: etat.sitzung } }),
      onAuthStateChange: (cb) => { etat.rappel = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      signOut: async () => { etat.sitzung = null; await etat.rappel("SIGNED_OUT", null); return { error: null }; },
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: PROFIL, error: null, status: 200 }) }) }),
    }),
  };
  return etat;
}

async function jusquAuBout(rendre) {
  rendre(); await souffle();
  rendre(); await souffle();
  return rendre();
}

// Le stockage tel que la mesure du staging l'a relevé, en miniature : le
// miroir du serveur, sa date, la file, et les décisions de l'appareil.
const MIROIR = ["spiegel:app:stammdaten", "spiegel:plan:week:19.10-25.10.26", "spiegel:state:abschluss"];
const DATES_DU_MIROIR = ["spiegelstand:app:stammdaten", "spiegelstand:plan:week:19.10-25.10.26"];
const FILE = "ausstand:schreiben";
const ANZEIGE = "josan:anzeige";

let LOCAL = null;
let SESSION = null;
beforeEach(() => {
  fenetre();
  LOCAL = magasin({
    [LOGIN_SPRACHE_KEY]: "de",
    [ANMELDE_WELT_KEY]: JSON.stringify({ email: PROFIL.email, welt: "dispo" }),
    [ANZEIGE]: JSON.stringify({ lang: "ro", theme: "dark" }),
    [FILE]: JSON.stringify({ "app:ui": { json: "{}", konto: "u-unterkunft", ts: 1 } }),
    ...Object.fromEntries(MIROIR.map((k) => [k, "{}"])),
    ...Object.fromEntries(DATES_DU_MIROIR.map((k) => [k, JSON.stringify({ da: true, v: 7 })])),
  });
  SESSION = magasin();
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("sessionStorage", SESSION);
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("X14-ACCOUNT · le miroir du serveur ne change pas de propriétaire avec son lecteur", () => {
  it("① le miroir `spiegel:*` du premier compte part avec lui", async () => {
    supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    expect(typeof app.props.onSignOut, "l'écran a monté App").toBe("function");
    for (const k of MIROIR) expect(LOCAL.getItem(k), `${k} est bien là avant le départ`).not.toBeNull();

    await app.props.onSignOut();

    expect(LOCAL.cles().filter((k) => k.startsWith("spiegel:")),
      "le miroir des données lues par le premier compte ne reste pas pour le suivant").toEqual([]);
  });

  it("② la date du miroir `spiegelstand:*` part avec le miroir qu'elle date", async () => {
    supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    await app.props.onSignOut();

    expect(LOCAL.cles().filter((k) => k.startsWith("spiegelstand:")),
      "une date sans son miroir daterait un état que plus personne n'a").toEqual([]);
  });

  it("③ et rien d'autre ne part : la file des écritures non envoyées RESTE (doctrine B)", async () => {
    supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    await app.props.onSignOut();

    expect(LOCAL.getItem(FILE),
      "une signature que le serveur n'a pas vue ne se jette pas à la déconnexion").not.toBeNull();
  });

  it("④ les décisions de l'appareil restent : Wortlaut 207 et 208 (thème, taille, police, langue)", async () => {
    supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    await app.props.onSignOut();

    expect(LOCAL.getItem(ANZEIGE),
      "effacer `josan:anzeige` reprendrait un choix que rien d'autre ne garde").not.toBeNull();
    expect(LOCAL.getItem(LOGIN_SPRACHE_KEY), "la langue de la porte reste à l'appareil").toBe("de");
  });

  it("⑤ les trois clefs qui partaient déjà partent toujours", async () => {
    supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    expect(LOCAL.getItem(PROFIL_OFFLINE_KEY), "le profil a bien été retenu au chargement (S57)").toBeTruthy();

    await app.props.onSignOut();

    expect(LOCAL.getItem(PROFIL_OFFLINE_KEY), "S57 : la mémoire hors ligne part avec la session").toBeNull();
    expect(LOCAL.getItem(ANMELDE_WELT_KEY), "14.10 : le monde choisi à la porte part aussi").toBeNull();
  });
});
