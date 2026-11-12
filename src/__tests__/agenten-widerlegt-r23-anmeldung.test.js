// ============================================================
//  R23 · LES DEUX « RÉFUTÉS » DU 02.09 REJOUÉS PAR LA PORTE, PAS PAR LA LECTURE.
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de le propriétaire). La campagne du
//  02-03.09 a écarté deux graves de R23 en LISANT le code :
//   · « Un "Abmelden" qui échoue désarme le n°338 pour le reste de la
//     journée » — réfuté au motif que la bibliothèque installée
//     (@supabase/auth-js) émet TOUJOURS `SIGNED_OUT`, même quand la requête
//     de déconnexion échoue ;
//   · « Une valeur de drole inconnue ouvre une session master » — réfuté au
//     motif que la règle était déjà connue et déjà épinglée ailleurs.
//  Un verdict rendu à la lecture ne vaut plus. Chaque cas est REJOUÉ ici en
//  tentant de PRODUIRE l'état dénoncé par les portes réelles.
//
//  LA PORTE, POUR L'ÉCRAN. `src/AuthGate.jsx` est un composant : il n'y a ni
//  jsdom ni testing-library dans ce dépôt. On monte donc le VRAI composant
//  (aucune copie de son code) sur un moteur de crochets minimal — `useState`,
//  `useRef`, `useEffect` réels dans leur ordre réel — et l'on presse le
//  bouton que l'app presse : `onSignOut`, la fonction que l'écran passe à
//  `App`. Supabase est feint au niveau de son CONTRAT (getSession /
//  onAuthStateChange / from().select().eq().maybeSingle() / signOut) ; tout
//  le reste — l'ordre des instructions, les deux drapeaux, la règle
//  `abmeldungAnzeige` — est le code livré, exécuté.
//
//  LA PORTE, POUR LE RÔLE. `droleListe` de `src/lib/roles.js`, appelée avec
//  les comptes que la base produit, puis la SÉLECTION du rôle de départ
//  rejouée telle que `src/legacy/App.jsx` l.452-455 l'écrit — et le droit
//  qui en découle, mesuré par `ansichtenVon` / `istAdmin`.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { abmeldungAnzeige } from "../lib/profil-laden.js";
import { droleListe, ansichtenVon, istAdmin, KEIN_PROFIL, DISPO_ALLOW } from "../lib/roles.js";

// ------------------------------------------------------------
//  Le moteur de crochets. Il ne simule PAS React : il l'imite juste assez
//  pour que le composant livré s'exécute — un état par appel, des `ref`
//  qui traversent les rendus, des effets rejoués quand leurs deps bougent.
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

// `App` est remplacé par une coquille : ce qui nous intéresse est la
// PROP `onSignOut` que l'écran lui confie — la porte réelle du bouton.
vi.mock("../legacy/App.jsx", () => ({ default: function AppFeint() { return null; } }));

// Le client Supabase du test — posé par chaque cas avant de monter l'écran.
let SUPA = null;
// 05.09.2026, S70 — `sitzungOertlichSchliessen` est le geste que l'écran fait
// LUI-MÊME quand `signOut()` échoue sans rien retirer (`lib/sitzungsmagazin.js`).
// Il touche le magasin du navigateur, que ce banc n'a pas : la coquille est
// muette ici, et ce que le banc mesure ne bouge pas — la PORTE, pas le magasin.
vi.mock("../supabase.js", () => ({
  supabase: new Proxy({}, { get: (_c, p) => SUPA[p] }),
  sitzungOertlichSchliessen: () => [],
}));

const { default: AuthGate } = await import("../AuthGate.jsx");

/** Ce que le navigateur fournit et que Node n'a pas. */
function fenetre(hash = "") {
  const ecouteurs = new Map();
  globalThis.window = {
    location: { hash, pathname: "/", origin: "https://josan-cockpit.de" },
    history: { replaceState() {} },
    addEventListener: (n, f) => ecouteurs.set(n, f),
    removeEventListener: (n) => ecouteurs.delete(n),
  };
  return ecouteurs;
}

/** Monte le VRAI AuthGate et rend de quoi le faire vivre. */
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

/** Tous les textes portés par un arbre d'éléments — ce que l'écran DIT. */
function textes(n, out = []) {
  if (n == null || typeof n === "boolean") return out;
  if (typeof n === "string" || typeof n === "number") { out.push(String(n)); return out; }
  if (Array.isArray(n)) { for (const k of n) textes(k, out); return out; }
  if (n.props) textes(n.props.children, out);
  return out;
}

/** Le premier nœud de l'arbre rendu dont les props satisfont `quoi`. */
function cherche(n, quoi) {
  if (n == null || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const k of n) { const t = cherche(k, quoi); if (t) return t; } return null; }
  if (n.props && quoi(n.props)) return n;
  return n.props ? cherche(n.props.children, quoi) : null;
}

const SITZUNG = { user: { id: "u1" }, access_token: "jwt" };
const PROFIL = { id: "u1", role: "dispo", drole: "verwaltung", mitarbeiter_id: "m1", email: "a@b.de", aktiv: true };
const ABGELAUFEN = "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.";

/**
 * Le client Supabase feint, au CONTRAT.
 * @param signOutImpl ce que fait la déconnexion — la seule variable du cas.
 */
function supabaseFeint(signOutImpl) {
  const etat = { rappel: null, sitzung: SITZUNG };
  SUPA = {
    auth: {
      getSession: async () => ({ data: { session: etat.sitzung } }),
      onAuthStateChange: (cb) => { etat.rappel = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      signOut: () => signOutImpl(etat),
      updateUser: async () => ({ data: { user: SITZUNG.user }, error: null }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: PROFIL, error: null, status: 200 }) }) }),
    }),
  };
  return etat;
}

/** Amène l'écran là où l'app vit : session ouverte, profil lu, App montée. */
async function jusquAlApp(rendre) {
  rendre();                 // 1er rendu : aucune session encore
  await souffle();
  rendre();                 // la session est là → le profil se charge
  await souffle();
  const arbre = rendre();   // profil lu → <App account=… onSignOut=… />
  expect(typeof arbre.props.onSignOut, "l'écran a bien monté App").toBe("function");
  return arbre;
}

beforeEach(() => { fenetre(); });

// ============================================================
//  CAS 1 — « Un "Abmelden" qui échoue désarme le n°338 pour le reste de
//  la journée ». Réfuté le 02.09 à la lecture de la bibliothèque.
//
//  CE QUE LE REJEU MESURE. Le drapeau `abmeldungGewollt` est armé AVANT
//  l'appel réseau et n'est consommé QUE par un `SIGNED_OUT`. La question
//  n'est donc pas « la bibliothèque émet-elle SIGNED_OUT quand la requête
//  HTTP échoue » (elle le fait) mais « existe-t-il un échec de `signOut()`
//  SANS SIGNED_OUT ». Il y en a : `signOut()` REJETTE — verrou de
//  navigateur non obtenu (`NavigatorLockAcquireTimeoutError`, un onglet qui
//  tient le verrou), `initializePromise` rejetée, stockage indisponible.
//  Le `await` du composant jette alors, la suite de la fonction n'existe
//  pas, et rien au monde ne rabaisse le drapeau.
// ============================================================
describe("R23 · le départ VOULU qui échoue, rejoué par la porte de l'écran", () => {
  it("① la règle du n°338 n'est pas en cause — elle est juste, et c'est ce qui rend le drapeau dangereux", () => {
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true })).toBe("abgelaufen");
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: true })).toBe("nichts");
  });

  it("② RÉPARÉ — un « Abmelden » qui REJETTE ne fait plus taire l'expiration d'une heure plus tard", async () => {
    // 03.09.2026 — le scénario, joué de bout en bout par les portes réelles.
    const etat = supabaseFeint(async () => { throw new Error("NavigatorLockAcquireTimeoutError"); });
    const { rendre } = monte();
    const app = await jusquAlApp(rendre);

    // 1) Le Sakra clique « Abmelden » : c'est CETTE fonction que l'app appelle.
    await expect(app.props.onSignOut()).resolves.toBeUndefined();

    // 2) Aucun SIGNED_OUT n'est venu — la porte a rejeté avant de toucher la session.
    //    Le drapeau ne doit PAS être resté armé.
    // 3) Cinquante minutes plus tard, le jeton ne se renouvelle pas : la
    //    bibliothèque émet SIGNED_OUT toute seule. La personne DOIT être prévenue.
    etat.sitzung = null;
    etat.rappel("SIGNED_OUT", null);
    const ecran = rendre();
    expect(textes(ecran).join(" | "),
      "l'expiration SUBIE doit se dire, même après un « Abmelden » qui a échoué")
      .toContain(ABGELAUFEN);
  });

  it("②bis RÉPARÉ — le SECOND départ voulu (nouveau mot de passe) avait le même trou, sans même un filet", async () => {
    // 03.09.2026 — le drapeau s'arme en DEUX endroits. Le premier rejeu n'avait
    // fermé que le bouton « Abmelden » ; ici on presse l'autre porte, celle du
    // formulaire « Neues Passwort », avec la même déconnexion qui rejette.
    fenetre("#type=recovery");                 // le lien reçu par courriel
    const etat = supabaseFeint(async () => { throw new Error("NavigatorLockAcquireTimeoutError"); });
    const { rendre } = monte();
    rendre(); await souffle();
    const ecran = rendre();                    // session + recovery → le formulaire
    expect(cherche(ecran, (p) => typeof p.onSubmit === "function"),
      "l'écran « Neues Passwort » est bien monté").toBeTruthy();
    const champ = cherche(ecran, (p) => typeof p.onChange === "function" && "value" in p);
    champ.props.onChange({ target: { value: "MeinNeuesPasswort1" } });
    const saisi = rendre();                    // la frappe rend l'écran à nouveau
    const form = cherche(saisi, (p) => typeof p.onSubmit === "function");

    // La personne enregistre : updateUser passe, puis la déconnexion REJETTE.
    await expect(form.props.onSubmit({ preventDefault() {} })).resolves.toBeUndefined();
    // Avant la réparation, le rejet sortait de la fonction : l'appel ci-dessus
    // REJETAIT (promesse non gérée dans le gestionnaire de formulaire), le mot
    // de passe était pourtant changé, et le drapeau restait levé.
    // Une heure plus tard, l'expiration SUBIE doit se dire.
    etat.sitzung = null;
    etat.rappel("SIGNED_OUT", null);
    expect(textes(rendre()).join(" | "),
      "le drapeau du second départ voulu ne doit pas non plus survivre à l'échec")
      .toContain(ABGELAUFEN);
  });

  it("③ SAIN — un « Abmelden » qui RÉUSSIT reste silencieux : la personne sait déjà qu'elle part", async () => {
    supabaseFeint(async (e) => {
      // La bibliothèque : elle retire la session PUIS notifie, avant de rendre.
      e.sitzung = null;
      await e.rappel("SIGNED_OUT", null);
      return { error: null };
    });
    const { rendre } = monte();
    const app = await jusquAlApp(rendre);
    await app.props.onSignOut();
    const ecran = rendre();
    expect(textes(ecran).join(" | "),
      "un départ demandé ne s'annonce pas — c'est tout le n°338")
      .not.toContain(ABGELAUFEN);
  });

  it("④ SAIN — une expiration SANS aucun « Abmelden » se dit, comme le n°338 l'exige", async () => {
    const etat = supabaseFeint(async () => ({ error: null }));
    const { rendre } = monte();
    await jusquAlApp(rendre);
    etat.sitzung = null;
    etat.rappel("SIGNED_OUT", null);
    expect(textes(rendre()).join(" | ")).toContain(ABGELAUFEN);
  });

  it("⑤ SAIN — un visiteur qui n'a JAMAIS eu de session ne s'entend pas dire qu'elle a expiré", async () => {
    const etat = supabaseFeint(async () => ({ error: null }));
    etat.sitzung = null;                 // personne n'est connecté ici
    const { rendre } = monte();
    rendre(); await souffle(); rendre();
    etat.rappel("SIGNED_OUT", null);
    expect(textes(rendre()).join(" | ")).not.toContain(ABGELAUFEN);
  });
});

// ============================================================
//  CAS 2 — « Une valeur de drole inconnue ouvre une session master ».
//  Réfuté le 02.09 comme « règle de fond déjà documentée ». Rejoué ici par
//  la porte : le compte que la base rend, la liste que `droleListe` en
//  fait, la sélection du rôle de départ telle que App.jsx l'écrit, et le
//  DROIT qui en sort.
// ============================================================
describe("R23 · le compte dont le rôle n'existe plus, rejoué jusqu'au droit", () => {
  /** La sélection du rôle de départ, mot pour mot (App.jsx l.452-455). */
  const roleDeDepart = (compte) => {
    const liste = droleListe(compte);
    let start = compte.drole || liste[0] || "master";
    if (!liste.includes(start)) start = liste[0] || "master";
    return start;
  };

  it("⑥ SAIN — un drole renommé/supprimé ne rend plus « master » : il rend le profil VIDE", () => {
    for (const compte of [
      { drole: "chef_atelier" },            // profil supprimé de la matrice
      { drole: "unterkunft " },             // une espace collée depuis un tableau
      { drole: "" },                        // profil vidé
      { drole: null, droles: [] },          // multi-profils vide
      { drole: "toString" },                // R06 : le prototype d'Object
      { drole: "constructor" },
    ]) {
      const start = roleDeDepart(compte);
      expect(start, "compte " + JSON.stringify(compte)).not.toBe("master");
      expect(start).toBe(KEIN_PROFIL);
      expect(ansichtenVon(start), "aucune vue").toEqual([]);
      expect(istAdmin(start), "aucun pouvoir d'administration").toBe(false);
      expect(Object.prototype.hasOwnProperty.call(DISPO_ALLOW, start),
        "le repli n'est pas un métier de la matrice").toBe(false);
    }
  });

  it("⑦ SAIN — le compte dont le rôle EXISTE part bien sur le sien, master compris", () => {
    expect(roleDeDepart({ drole: "verwaltung" })).toBe("verwaltung");
    expect(roleDeDepart({ drole: "master" })).toBe("master");
    expect(roleDeDepart({ drole: "chef_atelier", droles: ["lohn", "material"] })).toBe("lohn");
  });
});
