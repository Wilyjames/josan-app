// ============================================================
//  24.09.2026 · « ABMELDEN » FERME L'APPAREIL COURANT, PAS LE COMPTE.
//
//  DÉCISION DE PROPRIETAIRE (24.09, question « Abmelden ») : « Appareil courant ».
//
//  LE FAIT. `AuthGate.signOut` appelait `supabase.auth.signOut()` SANS
//  argument, et `@supabase/auth-js` 2.110.2 prend alors la portée `global` :
//  `POST /logout?scope=global`, le serveur révoque toutes les sessions du
//  compte sur tous les appareils. C'est ce qui a fait tomber la session
//  master de la campagne du bloc BE en plein tour.
//
//  CE QUE CE BANC TIENT, en trois étages :
//    A. le VRAI AuthGate, monté sur le moteur de crochets du banc
//       `agenten-widerlegt-r23-anmeldung` : chaque porte de départ de la
//       personne passe `{ scope: "local" }`, la sortie du nouveau mot de
//       passe garde `{ scope: "global" }`, et `SIGNED_OUT` purge les mêmes
//       mémoires de l'appareil qu'avant ;
//    B. le VRAI client `@supabase/auth-js` du dépôt, réseau et magasin
//       feints : en portée `local`, la clé `sb-…-auth-token` part et
//       `SIGNED_OUT` est émis EXACTEMENT comme en `global` ; seule l'adresse
//       de la requête change. `others` seul n'émet rien ;
//    C. l'inventaire de `src/` : chaque `auth.signOut(` écrit sa portée, et
//       la liste des appels est celle que la décision a classée.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import { tt } from "../i18n.js";
import { LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY } from "../lib/geraete-schluessel.js";
import { sitzungsSchluessel } from "../lib/sitzungsmagazin.js";

// ------------------------------------------------------------
//  Le moteur de crochets (repris du banc voisin, sans rien y ajouter) :
//  un état par appel, des `ref` qui traversent les rendus, des effets
//  rejoués quand leurs dépendances bougent.
// ------------------------------------------------------------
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
// Le filet du S70 (`sitzungOertlichSchliessen`) touche le magasin du
// navigateur : ici on COMPTE ses appels, pour vérifier qu'il reste armé.
const SCHLIESSEN = [];
vi.mock("../supabase.js", () => ({
  supabase: new Proxy({}, { get: (_c, p) => SUPA[p] }),
  sitzungOertlichSchliessen: (...a) => { SCHLIESSEN.push(a); return []; },
}));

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

function fenetre(hash = "") {
  globalThis.window = {
    location: { hash, pathname: "/", origin: "https://josan-cockpit.de" },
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

/** Le bouton dont le texte est `libelle` (traduit par le même `tt` que l'écran). */
const bouton = (arbre, libelle) =>
  cherche(arbre, (p) => typeof p.onClick === "function" && textes(p.children).join("") === tt(libelle));

const SITZUNG = { user: { id: "u1" }, access_token: "jwt" };
const PROFIL = { id: "u1", role: "dispo", drole: "verwaltung", mitarbeiter_id: "m1", email: "a@b.de", aktiv: true };
const ABGELAUFEN = "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.";

/**
 * Le client Supabase feint, au CONTRAT que l'étage B mesure sur la vraie
 * bibliothèque : `local` et `global` retirent la session et émettent
 * `SIGNED_OUT` avant de rendre ; `others` ne retire rien. Chaque appel est
 * noté AVEC ses arguments bruts : un appel sans argument se voit.
 */
function supabaseFeint({ profil = PROFIL, profilFehler = null, abmeldung = null } = {}) {
  const etat = { rappel: null, sitzung: SITZUNG, abmeldungen: [] };
  SUPA = {
    auth: {
      getSession: async () => ({ data: { session: etat.sitzung } }),
      onAuthStateChange: (cb) => { etat.rappel = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      signOut: async (...args) => {
        etat.abmeldungen.push(args);
        if (abmeldung) return abmeldung(etat);
        const scope = (args[0] && args[0].scope) || "global";
        if (scope !== "others") { etat.sitzung = null; await etat.rappel("SIGNED_OUT", null); }
        return { error: null };
      },
      updateUser: async () => ({ data: { user: SITZUNG.user }, error: null }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (profilFehler
        ? { data: null, error: profilFehler, status: 500 }
        : { data: profil, error: null, status: 200 }) }) }),
    }),
  };
  return etat;
}

/** Trois rendus : pas de session, session, profil lu (ou refusé). */
async function jusquAuBout(rendre) {
  rendre(); await souffle();
  rendre(); await souffle();
  return rendre();
}

let LOCAL = null;
let SESSION = null;
beforeEach(() => {
  fenetre();
  SCHLIESSEN.length = 0;
  // La langue de la porte est fixée par SA clé d'appareil : le banc ne
  // dépend pas de `navigator.language`, et l'on vérifie que la clé survit.
  LOCAL = magasin({ [LOGIN_SPRACHE_KEY]: "de" });
  SESSION = magasin();
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("sessionStorage", SESSION);
});
afterEach(() => { vi.unstubAllGlobals(); });

// ============================================================
//  A. LE VRAI ÉCRAN : QUI PASSE QUELLE PORTÉE.
// ============================================================
describe("A · chaque départ de la personne ferme l'appareil courant", () => {
  it("① « Abmelden » de l'app (onSignOut) passe { scope: \"local\" }, et rien d'autre", async () => {
    const etat = supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    expect(typeof app.props.onSignOut, "l'écran a monté App").toBe("function");
    await app.props.onSignOut();
    expect(etat.abmeldungen, "un seul appel, portée locale écrite").toEqual([[{ scope: "local" }]]);
  });

  it("② l'écran « Konto noch nicht freigeschaltet » (sans rôle) : son « Abmelden » est local", async () => {
    const etat = supabaseFeint({ profil: null });
    const { rendre } = monte();
    const ecran = await jusquAuBout(rendre);
    expect(textes(ecran).join(" | ")).toContain(tt("Konto noch nicht freigeschaltet"));
    await bouton(ecran, "Abmelden").props.onClick();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
  });

  it("②bis le compte DÉSACTIVÉ (aktiv:false) montre l'écran-porte, avec SON texte (M1.ba-08, 31 #10), et le même départ local", async () => {
    // Le compte désactivé n'a pas de déconnexion automatique côté écran :
    // c'est la personne qui clique. La révocation d'un compte désactivé
    // n'appartient pas à ce bouton (voir `admin-accounts`, action setActive).
    const etat = supabaseFeint({ profil: { ...PROFIL, aktiv: false } });
    const { rendre } = monte();
    const ecran = await jusquAuBout(rendre);
    // M1.ba-08 11.11 (Audit K4 31 #10) : « noch nicht freigeschaltet … keiner Rolle zugeordnet » était FAUX pour un compte désactivé.
    expect(textes(ecran).join(" | ")).toContain(tt("Dieses Konto wurde deaktiviert"));
    expect(textes(ecran).join(" | ")).not.toContain(tt("keiner Rolle zugeordnet"));
    await bouton(ecran, "Abmelden").props.onClick();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
  });

  it("③ l'écran réseau (« Keine Verbindung zum Server ») : son « Abmelden » est local", async () => {
    const etat = supabaseFeint({ profilFehler: { message: "upstream timeout" } });
    const { rendre } = monte();
    const ecran = await jusquAuBout(rendre);
    expect(textes(ecran).join(" | ")).toContain(tt("Keine Verbindung zum Server"));
    await bouton(ecran, "Abmelden").props.onClick();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
  });

  it("④ « Abbrechen » du formulaire « Neues Passwort » est un départ de la personne : local", async () => {
    fenetre("#type=recovery");
    const etat = supabaseFeint();
    const { rendre } = monte();
    rendre(); await souffle();
    const ecran = rendre();
    expect(cherche(ecran, (p) => typeof p.onSubmit === "function"), "formulaire monté").toBeTruthy();
    await bouton(ecran, "Abbrechen").props.onClick();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
  });

  it("⑤ la SEULE sortie globale : le nouveau mot de passe enregistré (sécurité, voulue)", async () => {
    fenetre("#type=recovery");
    const etat = supabaseFeint();
    const { rendre } = monte();
    rendre(); await souffle();
    const ecran = rendre();
    const champ = cherche(ecran, (p) => typeof p.onChange === "function" && "value" in p);
    champ.props.onChange({ target: { value: "MeinNeuesPasswort1" } });
    // M1.ba-08 (11.11, Audit K4 31 #14) : l'écran demande la répétition — même saisie dans le second champ.
    const wiederholen = cherche(rendre(), (p) => p["aria-label"] === "Passwort wiederholen");
    wiederholen.props.onChange({ target: { value: "MeinNeuesPasswort1" } });
    const form = cherche(rendre(), (p) => typeof p.onSubmit === "function");
    await form.props.onSubmit({ preventDefault() {} });
    expect(etat.abmeldungen, "le changement de mot de passe ferme toutes les sessions du compte")
      .toEqual([[{ scope: "global" }]]);
  });
});

describe("A · SIGNED_OUT purge les mêmes mémoires de l'appareil qu'avant", () => {
  it("⑥ profil hors ligne et choix de profil de l'onglet partent ; la langue de l'appareil reste ; l'écran se tait", async () => {
    const etat = supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    expect(LOCAL.getItem(PROFIL_OFFLINE_KEY), "le profil a bien été retenu au chargement (S57)").toBeTruthy();
    SESSION.setItem("josan_drole:a@b.de", "verwaltung");   // le profil choisi (multi-profils)
    SESSION.setItem("fremd", "1");                          // une clé qui n'est pas de la maison

    await app.props.onSignOut();
    const ecran = rendre();

    expect(LOCAL.getItem(PROFIL_OFFLINE_KEY), "S57 : la mémoire hors ligne part avec la session").toBeNull();
    expect(LOCAL.getItem(LOGIN_SPRACHE_KEY), "réglage de l'appareil : il reste").toBe("de");
    expect(SESSION.cles(), "le choix de profil part, le reste ne regarde pas l'écran").toEqual(["fremd"]);
    expect(cherche(ecran, (p) => typeof p.onSubmit === "function"), "retour au formulaire").toBeTruthy();
    expect(textes(ecran).join(" | "), "n°338 : un départ voulu ne s'annonce pas").not.toContain(ABGELAUFEN);
    expect(SCHLIESSEN, "la porte a répondu : le filet du S70 dort").toEqual([]);
    // En DERNIER, exprès : sur l ancien code (appel sans portée), toutes les
    // lignes de purge ci-dessus passent, seule celle-ci rougit. La purge ne
    // dépend pas de la portée ; seule la portée a changé.
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
  });

  it("⑦ le drapeau du n°338 est consommé par ce SIGNED_OUT : l'expiration suivante se dit", async () => {
    const etat = supabaseFeint();
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    await app.props.onSignOut();
    rendre();
    // Il se reconnecte, travaille, et une heure plus tard le jeton ne se renouvelle pas.
    etat.sitzung = SITZUNG;
    etat.rappel("SIGNED_IN", SITZUNG);
    rendre(); await souffle(); rendre();
    etat.sitzung = null;
    etat.rappel("SIGNED_OUT", null);
    expect(textes(rendre()).join(" | ")).toContain(ABGELAUFEN);
  });

  it("⑧ la porte locale qui ÉCHOUE sans SIGNED_OUT : les filets du S70 et du R23 restent armés", async () => {
    const etat = supabaseFeint({ abmeldung: async () => ({ error: new Error("AuthRetryableFetchError") }) });
    const { rendre } = monte();
    const app = await jusquAuBout(rendre);
    await app.props.onSignOut();
    const ecran = rendre();
    expect(etat.abmeldungen).toEqual([[{ scope: "local" }]]);
    expect(SCHLIESSEN.length, "S70 : l'écran retire lui-même la session").toBe(1);
    expect(cherche(ecran, (p) => typeof p.onSubmit === "function"), "et rend le formulaire").toBeTruthy();
    // R23 : l'intention que la porte n'a pas honorée est tombée ; le
    // SIGNED_OUT qui arrive plus tard est une expiration subie, et se dit
    // (même attente que `agenten-widerlegt-r23-anmeldung` ②).
    etat.rappel("SIGNED_OUT", null);
    expect(textes(rendre()).join(" | ")).toContain(ABGELAUFEN);
  });
});

// ============================================================
//  B. LA VRAIE BIBLIOTHÈQUE : LOCAL RETIRE ET ANNONCE COMME GLOBAL.
// ============================================================
const PROJEKT = "https://abmelden.example.co";
const SCHLUESSEL = sitzungsSchluessel(PROJEKT);   // « sb-abmelden-auth-token », dérivé comme supabase-js

const sitzung = () => ({
  access_token: "at", token_type: "bearer", expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "rt",
  user: { id: "u1", aud: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() },
});

/** Joue `signOut(...args)` sur un client réel ; rend ce que le monde a vu. */
async function spiele(...args) {
  const m = magasin({
    [SCHLUESSEL]: JSON.stringify(sitzung()),
    [SCHLUESSEL + "-code-verifier"]: "cv",
    [SCHLUESSEL + "-user"]: JSON.stringify({ user: sitzung().user }),
    [PROFIL_OFFLINE_KEY]: "{}",                    // une clé de la maison : pas l'affaire de auth-js
  });
  const anfragen = [];
  const netz = async (url, init) => { anfragen.push(`${(init && init.method) || "GET"} ${String(url)}`); return new Response(null, { status: 204 }); };
  const c = createClient(PROJEKT, "anon-key", {
    auth: { storage: m, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false, lock: (n, t, f) => f() },
    global: { fetch: netz },
  });
  const ereignisse = [];
  const { data: sub } = c.auth.onAuthStateChange((e) => ereignisse.push(e));
  await new Promise((r) => setTimeout(r, 60));
  ereignisse.length = 0;                           // l'INITIAL_SESSION du montage
  const r = await c.auth.signOut(...args);
  sub.subscription.unsubscribe();
  return { fehler: r && r.error, ereignisse, anfragen: anfragen.filter((a) => a.includes("/logout")), cles: m.cles() };
}

describe("B · @supabase/auth-js 2.110.2, joué : la portée ne change QUE la requête", () => {
  it("⑨ sans argument, la bibliothèque part en GLOBAL (la cause)", async () => {
    const r = await spiele();
    expect(r.anfragen).toEqual([`POST ${PROJEKT}/auth/v1/logout?scope=global`]);
  });

  it("⑩ local : requête scope=local, la session part, SIGNED_OUT est émis", async () => {
    const r = await spiele({ scope: "local" });
    expect(r.fehler).toBeNull();
    expect(r.anfragen, "le serveur révoque CETTE session").toEqual([`POST ${PROJEKT}/auth/v1/logout?scope=local`]);
    expect(r.ereignisse, "l'événement que l'écran écoute part bien").toEqual(["SIGNED_OUT"]);
    expect(r.cles, "sb-…-auth-token, -code-verifier et -user partis ; la maison reste").toEqual([PROFIL_OFFLINE_KEY]);
  });

  it("⑪ local et global laissent le MÊME monde local : mêmes événements, même magasin", async () => {
    const lokal = await spiele({ scope: "local" });
    const global = await spiele({ scope: "global" });
    expect(lokal.ereignisse).toEqual(global.ereignisse);
    expect(lokal.cles).toEqual(global.cles);
    expect(lokal.anfragen[0].replace("scope=local", "scope=global")).toBe(global.anfragen[0]);
  });

  it("⑫ others (jamais employé) n'émet RIEN et garde la session : ce n'est pas une déconnexion", async () => {
    const r = await spiele({ scope: "others" });
    expect(r.ereignisse).toEqual([]);
    expect(r.cles).toContain(SCHLUESSEL);
  });
});

// ============================================================
//  C. L'INVENTAIRE DE src/ : CHAQUE APPEL DIT SA PORTÉE.
// ============================================================
describe("C · inventaire des auth.signOut( de src/", () => {
  const RACINE = path.join(process.cwd(), "src");
  const fichiers = readdirSync(RACINE, { recursive: true })
    .map((f) => String(f))
    .filter((f) => /\.(m?js|jsx|tsx?)$/.test(f) && !/__tests__|\.test\./.test(f));

  const appels = [];
  for (const f of fichiers) {
    const texte = readFileSync(path.join(RACINE, f), "utf8");
    for (const m of texte.matchAll(/auth\.signOut\(([^)]*)\)/g)) {
      const portee = (m[1].match(/scope:\s*["'](\w+)["']/) || [])[1] || "(défaut de la bibliothèque)";
      appels.push(`${f.split(path.sep).join("/")} ${portee}`);
    }
  }

  it("⑬ trois appels, tous classés : deux départs locaux, un départ de sécurité global", () => {
    expect(appels.sort()).toEqual([
      "AuthGate.jsx global",   // setNewPassword : mot de passe changé
      "AuthGate.jsx local",    // signOut : « Abmelden », « Abbrechen », écrans réseau / sans rôle
      "supabase.js local",     // sitzungBeenden : session déjà refusée par le serveur (n°339)
    ]);
  });

  it("⑭ la porte locale vit dans `signOut`, la globale dans `setNewPassword`", () => {
    const GATE = readFileSync(path.join(RACINE, "AuthGate.jsx"), "utf8");
    const abmelden = GATE.slice(GATE.indexOf("const signOut = async () => {"), GATE.indexOf("const forgot = async () => {"));
    const passwort = GATE.slice(GATE.indexOf("const setNewPassword = async"), GATE.indexOf("const loadingScreen"));
    expect(abmelden).toContain('supabase.auth.signOut({ scope: "local" })');
    expect(abmelden).not.toContain('scope: "global"');
    expect(passwort).toContain('supabase.auth.signOut({ scope: "global" })');
    expect(passwort).not.toContain('scope: "local"');
  });
});
