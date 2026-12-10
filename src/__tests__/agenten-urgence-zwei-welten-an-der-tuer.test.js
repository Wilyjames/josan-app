// ============================================================
//  14.10.2026 · URGENCE (Proprietaire, Wortlaut 550) — DEUX PORTES, DEUX MONDES.
//
//  « les comptes Mitarbeiter doivent être bien séparés des comptes
//  Disposition, même à l'Anmeldung… il faut choisir obligatoirement
//  Mitarbeiter pour se connecter au compte Mitarbeiter, il faut choisir
//  Disposition pour se connecter sur le compte Disposition. Now tout est
//  mélangé et ça peut créer des conflits. »
//
//  Puis, le même jour : « Attention n'enlève pas ma bannière jaune » et « oui
//  quand on choisit Dispo on doit aussi voir que le choix est sur
//  Disposition » — l'onglet en or reste, et il SUIT le choix.
//
//  LE FAIT D'AVANT. L'onglet Mitarbeiter / Disposition de la porte était
//  cosmétique (« aucun blocage selon l'onglet choisi ») ; un compte
//  Disposition relié à une fiche voyait ses deux
//  mondes sur « Profil wählen » et passait de l'un à l'autre par « Profil
//  wechseln » (13.10, la double casquette).
//
//  CE QUE CE BANC TIENT, en trois étages :
//    A. la règle pure (lib/profil-laden.js), lisible sans DOM ;
//    B. le VRAI AuthGate, monté sur le moteur de crochets des bancs
//       `abmelden-nur-dieses-geraet` et `agenten-widerlegt-r23-anmeldung` :
//       la bannière jaune qui suit le choix, l'onglet allumé qui lie, refus du compte qui n'est pas de ce
//       monde AVANT que l'application ne soit montée, départ local par la
//       seule porte « Abmelden », motif dit, monde oublié au départ ;
//    C. App.jsx câblé sur la règle : la fiche n'existe que dans le monde
//       Mitarbeiter, aucun passage d'un monde à l'autre.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { tt } from "../i18n.js";
import { ANMELDE_WELT_KEY, LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY, wirdVomCacheGeleert } from "../lib/geraete-schluessel.js";
import { WELT_MA, WELT_DISPO, weltGueltig, sitzungsWelt, weltZugang, maWeltEinstieg,
  merkbareWelt, gemerkteWelt, profilEinstieg } from "../lib/profil-laden.js";
import { KEIN_PROFIL } from "../lib/roles.js";

// ============================================================
//  A. LA RÈGLE.
// ============================================================
describe("A · la règle des deux mondes (lib/profil-laden.js)", () => {
  it("① deux mondes, et rien d'autre ne passe pour un choix", () => {
    expect(weltGueltig("mitarbeiter")).toBe(WELT_MA);
    expect(weltGueltig("disposition")).toBe(WELT_DISPO);
    for (const x of [null, undefined, "", "dispo", "ma", "Mitarbeiter", "master", 1, {}]) expect(weltGueltig(x)).toBeNull();
  });

  it("② une session SANS choix rangé (ouverte avant la règle) reçoit le monde de son rôle, jamais l'autre", () => {
    expect(sitzungsWelt({ role: "disposition" })).toBe(WELT_DISPO);
    expect(sitzungsWelt({ role: " Disposition " })).toBe(WELT_DISPO);
    expect(sitzungsWelt({ role: "mitarbeiter" })).toBe(WELT_MA);
    expect(sitzungsWelt({ role: "" })).toBe(WELT_MA);   // un rôle inconnu n'ouvre jamais la Disposition
    // Un choix valable l'emporte sur le rôle : c'est la porte qui lie.
    expect(sitzungsWelt({ welt: WELT_MA, role: "disposition" })).toBe(WELT_MA);
    expect(sitzungsWelt({ welt: WELT_DISPO, role: "mitarbeiter" })).toBe(WELT_DISPO);
  });

  it("③ « Disposition » n'ouvre que la Disposition : tout compte qui n'en est pas est refusé", () => {
    expect(weltZugang({ welt: WELT_DISPO, role: "disposition" })).toEqual({ ok: true });
    expect(weltZugang({ welt: WELT_DISPO, role: "mitarbeiter" })).toEqual({ ok: false, grund: "kein_dispo" });
    expect(weltZugang({ welt: WELT_DISPO, role: "" })).toEqual({ ok: false, grund: "kein_dispo" });
    // « Mitarbeiter » : le compte Mitarbeiter passe ; le compte Disposition
    // passe la PORTE — sa fiche se juge dans l'app, qui seule la connaît.
    expect(weltZugang({ welt: WELT_MA, role: "mitarbeiter" })).toEqual({ ok: true });
    expect(weltZugang({ welt: WELT_MA, role: "disposition" })).toEqual({ ok: true });
    // Sans choix : le monde du rôle, donc toujours admis.
    expect(weltZugang({ role: "mitarbeiter" })).toEqual({ ok: true });
    expect(weltZugang({ role: "disposition" })).toEqual({ ok: true });
  });

  it("④ un compte Disposition entré par « Mitarbeiter » : SA fiche, sinon refus — jamais la Disposition", () => {
    const FICHES = [{ id: "p-zw-1", name: "P-ZW Dimitri", email: "p-zw-dimitri@josan-test.invalid" }];
    expect(maWeltEinstieg({ mitarbeiterId: "p-zw-1", mitarbeiter: null })).toEqual({ ziel: "warten" });
    expect(maWeltEinstieg({ mitarbeiterId: "p-zw-1", mitarbeiter: FICHES })).toEqual({ ziel: "ma", name: "P-ZW Dimitri" });
    expect(maWeltEinstieg({ email: "P-ZW-Dimitri@josan-test.invalid ", mitarbeiter: FICHES })).toEqual({ ziel: "ma", name: "P-ZW Dimitri" });
    expect(maWeltEinstieg({ mitarbeiterId: "p-zw-9", email: "nix@josan-test.invalid", mitarbeiter: FICHES }))
      .toEqual({ ziel: "verweigert", grund: "keine_akte" });
  });

  it("⑤ le choix rangé est lié à l'adresse saisie, et ne s'ouvre pour aucun autre compte", () => {
    const roh = merkbareWelt(" P-ZW@Josan-Test.invalid ", WELT_DISPO);
    expect(roh).toEqual({ email: "p-zw@josan-test.invalid", welt: WELT_DISPO });
    expect(gemerkteWelt(roh, "p-zw@josan-test.invalid")).toBe(WELT_DISPO);
    expect(gemerkteWelt(roh, "P-ZW@JOSAN-TEST.INVALID")).toBe(WELT_DISPO);
    expect(gemerkteWelt(roh, "autre@josan-test.invalid"), "le téléphone prêté").toBeNull();
    expect(gemerkteWelt({ email: "p-zw@josan-test.invalid", welt: "master" }, "p-zw@josan-test.invalid")).toBeNull();
    expect(gemerkteWelt(null, "p-zw@josan-test.invalid")).toBeNull();
    expect(merkbareWelt("", WELT_MA)).toBeNull();
    expect(merkbareWelt("p-zw@josan-test.invalid", "dispo")).toBeNull();
  });

  it("⑥ dans la Disposition, la fiche n'est plus un monde : `profilEinstieg` sans fiche ne rend jamais « ma »", () => {
    // App.jsx passe `eigeneFiche` = null hors du monde Mitarbeiter : un choix
    // « ma fiche » resté dans l'onglet ne rouvre plus la vue salarié.
    expect(profilEinstieg({ droleList: ["einsatzleiter"], akte: null, gemerkt: "eigene_akte", kontoDrole: "einsatzleiter", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "dispo", drole: "einsatzleiter" });
    expect(profilEinstieg({ droleList: [KEIN_PROFIL], akte: null, keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "dispo", drole: KEIN_PROFIL });
  });

  it("⑦ la clé de l'appareil est un VERROU : vider le cache ne change pas de monde", () => {
    expect(ANMELDE_WELT_KEY).toBe("josan:anmelde-welt");
    expect(wirdVomCacheGeleert(ANMELDE_WELT_KEY)).toBe(false);
  });
});

// ============================================================
//  B. LE VRAI ÉCRAN DE CONNEXION.
//  Le moteur de crochets est celui des bancs voisins, sans rien y ajouter :
//  un état par appel, des `ref` qui traversent les rendus, des effets
//  rejoués quand leurs dépendances bougent.
// ============================================================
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

vi.mock("../legacy/App.jsx", () => ({ default: function AppFeint() { return null; } }));

let SUPA = null;
const SCHLIESSEN = [];
vi.mock("../supabase.js", () => ({
  supabase: new Proxy({}, { get: (_c, p) => SUPA[p] }),
  sitzungOertlichSchliessen: (...a) => { SCHLIESSEN.push(a); return []; },
}));

const { default: AuthGate } = await import("../AuthGate.jsx");

function magasin(depart = {}) {
  const m = new Map(Object.entries(depart));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

function fenetre() {
  globalThis.window = {
    location: { hash: "", pathname: "/", origin: "https://josan-cockpit.de" },
    history: { replaceState() {} },
    addEventListener() {},
    removeEventListener() {},
  };
}

function monte() {
  H = { etats: [], refs: [], effets: [], deps: [], menage: [], si: 0, ri: 0, ei: 0 };
  return () => {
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
}

const souffle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

function textes(n, out = []) {
  if (n == null || typeof n === "boolean") return out;
  if (typeof n === "string" || typeof n === "number") { out.push(String(n)); return out; }
  if (Array.isArray(n)) { for (const k of n) textes(k, out); return out; }
  if (n.props) textes(n.props.children, out);
  return out;
}

function cherche(n, quoi) {
  if (n == null || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const k of n) { const t = cherche(k, quoi); if (t) return t; } return null; }
  if (n.props && quoi(n.props)) return n;
  return n.props ? cherche(n.props.children, quoi) : null;
}

const EMAIL = "p-zw-konto@josan-test.invalid";
const KEIN_DISPO = "Dieses Konto hat keinen Zugang zur Disposition. Bitte „Mitarbeiter“ wählen und erneut anmelden.";
const KEINE_AKTE = "Dieses Konto ist mit keiner Mitarbeiter-Akte verknüpft. Bitte „Disposition“ wählen und erneut anmelden.";
const OHNE_WAHL = "Bitte zuerst „Mitarbeiter“ oder „Disposition“ wählen.";

/** Le client feint, au contrat des bancs voisins : `local` retire la session
 *  et émet `SIGNED_OUT` avant de rendre. Ici, il sait aussi CONNECTER. */
function supabaseFeint({ role, sitzungDa = false, email = EMAIL } = {}) {
  const sitzung = { user: { id: "u-zw", email }, access_token: "jwt" };
  const etat = { rappel: null, sitzung: sitzungDa ? sitzung : null, anmeldungen: [], abmeldungen: [] };
  SUPA = {
    auth: {
      getSession: async () => ({ data: { session: etat.sitzung } }),
      onAuthStateChange: (cb) => { etat.rappel = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      signInWithPassword: async (args) => {
        etat.anmeldungen.push(args);
        etat.sitzung = sitzung;
        await etat.rappel("SIGNED_IN", sitzung);
        return { data: { session: sitzung }, error: null };
      },
      signOut: async (...args) => {
        etat.abmeldungen.push(args);
        etat.sitzung = null;
        await etat.rappel("SIGNED_OUT", null);
        return { error: null };
      },
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: { id: "u-zw", role, drole: role === "disposition" ? "einsatzleiter" : null, mitarbeiter_id: null, email, aktiv: true },
        error: null, status: 200 }) }) }),
    }),
  };
  return etat;
}

/** La porte telle qu'un homme la voit : onglet (ou pas), adresse, mot de passe, « Anmelden ». */
async function anmelden(rendre, { welt = null } = {}) {
  rendre(); await souffle();
  let ecran = rendre();
  if (welt) {
    cherche(ecran, (p) => p["data-welt"] === welt).props.onClick();
    ecran = rendre();
  }
  cherche(ecran, (p) => p.type === "email").props.onChange({ target: { value: EMAIL } });
  ecran = rendre();
  cherche(ecran, (p) => p.type === "password").props.onChange({ target: { value: "Geheim-1234" } });
  ecran = rendre();
  await cherche(ecran, (p) => typeof p.onSubmit === "function").props.onSubmit({ preventDefault() {} });
  for (let i = 0; i < 4; i++) { rendre(); await souffle(); }
  return rendre();
}

const istApp = (arbre) => !!(arbre && arbre.props && typeof arbre.props.onSignOut === "function" && "account" in arbre.props);

let LOCAL = null;
beforeEach(() => {
  fenetre();
  SCHLIESSEN.length = 0;
  LOCAL = magasin({ [LOGIN_SPRACHE_KEY]: "de" });
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("sessionStorage", magasin());
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("B · la porte : la bannière jaune suit le choix, et l'onglet allumé LIE la session", () => {
  it("① « Mitarbeiter » est allumé d'avance, en or ; cliquer « Disposition » allume « Disposition » et éteint l'autre", async () => {
    supabaseFeint({ role: "mitarbeiter" });
    const rendre = monte();
    rendre(); await souffle();
    let ecran = rendre();
    const onglet = (w) => cherche(ecran, (p) => p["data-welt"] === w);
    expect(onglet("mitarbeiter") && onglet("disposition"), "les deux onglets sont là").toBeTruthy();
    expect(onglet("mitarbeiter").props.className).toBe("jg-tab on");
    expect(onglet("mitarbeiter").props["aria-pressed"]).toBe(true);
    expect(onglet("disposition").props.className).toBe("jg-tab");
    expect(onglet("disposition").props["aria-pressed"]).toBe(false);
    onglet("disposition").props.onClick();
    ecran = rendre();
    expect(onglet("disposition").props.className, "le choix se VOIT : l'or passe sur Disposition").toBe("jg-tab on");
    expect(onglet("disposition").props["aria-pressed"]).toBe(true);
    expect(onglet("mitarbeiter").props.className).toBe("jg-tab");
    expect(onglet("mitarbeiter").props["aria-pressed"]).toBe(false);
  });

  it("② l'onglet laissé allumé LIE aussi : un compte Disposition qui ne touche à rien entre en Mitarbeiter, jamais en Disposition", async () => {
    supabaseFeint({ role: "disposition" });
    const rendre = monte();
    const app = await anmelden(rendre, { welt: null });
    expect(istApp(app)).toBe(true);
    expect(app.props.welt, "sans geste, le monde de l'onglet allumé").toBe(WELT_MA);
    expect(JSON.parse(LOCAL.getItem(ANMELDE_WELT_KEY))).toEqual({ email: EMAIL, welt: WELT_MA });
    // La garde du formulaire reste écrite pour un onglet qui ne vaudrait rien.
    expect(readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8"))
      .toContain(`if (!weltGueltig(mode)) { setInfo(""); setErr(tt("${OHNE_WAHL}")); return; }`);
  });

  it("③ compte Mitarbeiter + « Disposition » : refusé AVANT l'application, départ local, motif dit", async () => {
    const etat = supabaseFeint({ role: "mitarbeiter" });
    const rendre = monte();
    const ecran = await anmelden(rendre, { welt: "disposition" });
    expect(etat.anmeldungen.length, "l'Anmeldung est partie : le rôle ne se lit qu'après").toBe(1);
    expect(etat.abmeldungen, "un seul départ, sur CET appareil").toEqual([[{ scope: "local" }]]);
    expect(istApp(ecran), "l'application n'est pas montée").toBe(false);
    expect(cherche(ecran, (p) => typeof p.onSubmit === "function"), "retour au formulaire").toBeTruthy();
    expect(textes(ecran).join(" | ")).toContain(tt(KEIN_DISPO));
    expect(textes(ecran).join(" | "), "n°338 : un refus voulu n'annonce pas une expiration")
      .not.toContain(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an."));
    // L'onglet refusé reste allumé : on passe à l'autre DE LA MAIN. L'adresse reste saisie.
    expect(cherche(ecran, (p) => p["data-welt"] === "disposition").props["aria-pressed"]).toBe(true);
    expect(cherche(ecran, (p) => p.type === "email").props.value).toBe(EMAIL);
    // Rien de ce compte ne reste dans l'appareil.
    expect(LOCAL.getItem(ANMELDE_WELT_KEY)).toBeNull();
    expect(LOCAL.getItem(PROFIL_OFFLINE_KEY), "le profil refusé n'est jamais retenu").toBeNull();
  });

  it("④ compte Mitarbeiter + « Mitarbeiter » : l'application, dans le monde Mitarbeiter", async () => {
    const etat = supabaseFeint({ role: "mitarbeiter" });
    const rendre = monte();
    const app = await anmelden(rendre, { welt: "mitarbeiter" });
    expect(istApp(app)).toBe(true);
    expect(app.props.welt).toBe(WELT_MA);
    expect(typeof app.props.onWeltVerweigert).toBe("function");
    expect(etat.abmeldungen).toEqual([]);
    expect(JSON.parse(LOCAL.getItem(ANMELDE_WELT_KEY))).toEqual({ email: EMAIL, welt: WELT_MA });
  });

  it("⑤ compte Disposition + « Disposition » : l'application, dans le monde Disposition", async () => {
    supabaseFeint({ role: "disposition" });
    const rendre = monte();
    const app = await anmelden(rendre, { welt: "disposition" });
    expect(istApp(app)).toBe(true);
    expect(app.props.welt).toBe(WELT_DISPO);
  });

  it("⑥ compte Disposition + « Mitarbeiter » : la porte laisse passer, l'app reçoit le monde Mitarbeiter", async () => {
    supabaseFeint({ role: "disposition" });
    const rendre = monte();
    const app = await anmelden(rendre, { welt: "mitarbeiter" });
    expect(istApp(app)).toBe(true);
    expect(app.props.welt, "jamais la Disposition par l'onglet Mitarbeiter").toBe(WELT_MA);
  });

  it("⑦ …et sans fiche, l'app le renvoie par la même porte : départ local, motif dit", async () => {
    const etat = supabaseFeint({ role: "disposition" });
    const rendre = monte();
    const app = await anmelden(rendre, { welt: "mitarbeiter" });
    await app.props.onWeltVerweigert("keine_akte");
    const ecran = rendre();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
    expect(istApp(ecran)).toBe(false);
    expect(textes(ecran).join(" | ")).toContain(tt(KEINE_AKTE));
    expect(LOCAL.getItem(ANMELDE_WELT_KEY)).toBeNull();
  });

  it("⑧ le monde tient à travers un rechargement, et part avec « Abmelden »", async () => {
    LOCAL.setItem(ANMELDE_WELT_KEY, JSON.stringify({ email: EMAIL, welt: WELT_MA }));
    const etat = supabaseFeint({ role: "disposition", sitzungDa: true });
    const rendre = monte();
    rendre(); await souffle(); rendre(); await souffle();
    const app = rendre();
    expect(istApp(app)).toBe(true);
    expect(app.props.welt, "rechargé : toujours le monde choisi à la porte").toBe(WELT_MA);
    await app.props.onSignOut();
    rendre();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
    expect(LOCAL.getItem(ANMELDE_WELT_KEY), "le monde part avec la session").toBeNull();
  });

  it("⑨ un choix rangé pour un AUTRE compte ne vaut rien : la session reçoit le monde de son rôle", async () => {
    LOCAL.setItem(ANMELDE_WELT_KEY, JSON.stringify({ email: "autre@josan-test.invalid", welt: WELT_DISPO }));
    const etat = supabaseFeint({ role: "mitarbeiter", sitzungDa: true });
    const rendre = monte();
    rendre(); await souffle(); rendre(); await souffle();
    const app = rendre();
    expect(istApp(app)).toBe(true);
    expect(app.props.welt).toBe(WELT_MA);
    expect(etat.abmeldungen).toEqual([]);
  });
});

// ============================================================
//  C. App.jsx CÂBLÉ SUR LA RÈGLE.
// ============================================================
describe("C · l'application tient le monde de la session", () => {
  const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
  const GATE = readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8");

  it("① la porte ne se dit plus cosmétique ; la bannière jaune « Mitarbeiter » reste allumée d'avance", () => {
    expect(GATE).not.toMatch(/purement cosm[ée]tique/);
    expect(GATE).toContain('const [mode, setMode] = useState("mitarbeiter");');
    expect(GATE).toContain('className={"jg-tab" + (mode === "disposition" ? " on" : "")}');
  });

  it("② la fiche n'existe que dans le monde Mitarbeiter", () => {
    expect(APP).toContain("const kontoWelt=sitzungsWelt({welt,role:account&&account.role});");
    expect(APP).toContain("const eigeneFiche=kontoWelt===WELT_MA?akteDesKontos:null;");
  });

  it("③ un compte Disposition entré par « Mitarbeiter » passe par `maWeltEinstieg`, AVANT la règle des profils Disposition", () => {
    const i = APP.indexOf("if(kontoWelt===WELT_MA){const z=maWeltEinstieg(");
    const j = APP.indexOf("const ein=profilEinstieg(");
    expect(i, "la branche du monde Mitarbeiter existe").toBeGreaterThan(0);
    expect(i, "et elle sort avant `profilEinstieg`").toBeLessThan(j);
    expect(APP.slice(i, j)).toMatch(/onWeltVerweigert\(z\.grund\)/);
  });

  it("④ un compte Mitarbeiter n'entre jamais dans la Disposition, même si on le lui demande", () => {
    // 16.10.2026 · BUGS-947 · L01 — CETTE ANCRE CITAIT LE CORPS ENTIER DE LA
    // GARDE, DONC ELLE INTERDISAIT D'Y AJOUTER QUOI QUE CE SOIT. S013-6 y a
    // pose `routedRef.current=true;` : le refus de monde pouvait repartir a
    // chaque mise a jour parce que la marque de routage n'etait posee que sur
    // l'AUTRE chemin. Le FAIT garde — un compte Mitarbeiter n'entre jamais
    // dans la Disposition — est intact et ne depend pas de cet ajout. On le
    // derive en trois exigences sur la MEME garde : elle teste le monde, elle
    // nomme son motif, et elle SORT.
    const l = (APP.match(/^.*kontoWelt!==WELT_MA.*$/m) || [""])[0];
    expect(l, "la garde du monde a disparu").toMatch(/if\(kontoWelt!==WELT_MA\)\{/);
    expect(l, "le refus ne dit plus son motif").toMatch(/if\(onWeltVerweigert\)onWeltVerweigert\("kein_dispo"\)/);
    expect(l, "la garde ne sort plus : la Disposition s'ouvrirait quand meme").toMatch(/return;\}/);
  });

  it("⑤ la vue salarié n'offre aucun passage vers la Disposition ; Mein Konto ne compte plus la fiche comme un profil", () => {
    expect(APP).toMatch(/screen==="ma"&&data&&<MA \{\.\.\.shared\}(?:(?!\/>\})[\s\S]){0,600}?onProfilwahl=\{null/);   // 10.12 : 00452f902d (konto-fix 1208 G2) allonge `name=` (nom actuel de la fiche) — même montage (pas de `/>}` entre les deux), même fait
    expect(APP).toContain("const mehrProfile=mehrDispo;");
    expect(APP).toContain("abmelden und mit „Mitarbeiter“ anmelden.");
  });
});
