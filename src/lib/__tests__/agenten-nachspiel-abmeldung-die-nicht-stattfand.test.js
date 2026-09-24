// ============================================================
//  03.09.2026 — REJEU DES REFUS « app » (nicht-app-lib).
//
//  Deux cas de l'écran d'accueil avaient été écartés SANS être joués : le
//  premier par une lecture de `@supabase/auth-js` (« la bibliothèque retire
//  quand même la session locale »), le second faute de navigateur. Ce banc
//  ouvre la porte RÉELLE : le vrai client du dépôt, avec son vrai `fetch`
//  coupé et son vrai magasin de session — puis la vraie règle du n°338
//  (`lib/profil-laden.js#abmeldungAnzeige`), qui n'est pas recopiée ici.
//
//  Aucun DOM n'est monté (ce dépôt n'a ni jsdom ni testing-library) : ce qui
//  est mesuré l'est sur la bibliothèque et sur la règle, jamais sur du JSX
//  rejoué de tête.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import { abmeldungAnzeige } from "../profil-laden.js";

const GATE = readFileSync(path.join(process.cwd(), "src", "AuthGate.jsx"), "utf8");

// ------------------------------------------------------------
//  Le banc d'essai : un client Supabase RÉEL, dont on ne remplace que les
//  deux organes qui touchent le monde — le réseau et le magasin de session.
//  Tout le reste (GoTrueClient, ses verrous, ses reprises, son bus
//  d'événements) est le code livré.
// ------------------------------------------------------------
const sitzung = (restSek) => ({
  access_token: "at", token_type: "bearer", expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + restSek, refresh_token: "rt",
  user: { id: "u1", aud: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() },
});

function klient(magazin, netz) {
  return createClient("https://nachspiel.example.co", "anon-key", {
    auth: { storage: magazin, storageKey: "sb-nachspiel", persistSession: true,
      autoRefreshToken: false, detectSessionInUrl: false, lock: (n, t, f) => f() },
    global: { fetch: netz },
  });
}

const tunnelWeg = async () => { throw new TypeError("Failed to fetch"); };

/** Le geste de l'écran, tel qu'il est écrit dans `signOut` — l'armement du
 *  drapeau du n°338 PUIS l'appel de la porte — et rien de plus. La règle
 *  (`abmeldungAnzeige`) et la consommation par `SIGNED_OUT` sont celles de
 *  la maison ; le banc ne décide de rien à leur place. */
async function abmelden(c) {
  const drapeau = { gewollt: false, sitzungWarDa: true };
  const ereignisse = [];
  const { data: sub } = c.auth.onAuthStateChange((e) => {
    ereignisse.push(e);
    // Le gestionnaire du n°338, mot pour mot : il consomme les deux drapeaux.
    if (e === "SIGNED_OUT") { drapeau.gewollt = false; drapeau.sitzungWarDa = false; }
  });
  await new Promise((r) => setTimeout(r, 60));
  ereignisse.length = 0;                       // l'INITIAL_SESSION du montage
  drapeau.gewollt = true;                      // « Abmelden » cliqué
  let fehler = null, jete = null;
  // 24.09.2026 — l'écran passe la portée de l'appareil courant : le banc la passe aussi.
  try { const r = await c.auth.signOut({ scope: "local" }); fehler = (r && r.error) || null; }
  catch (e) { jete = e; }
  sub.subscription.unsubscribe();
  return { drapeau, ereignisse, fehler, jete };
}

describe("REJEU · R23 — « un Abmelden qui échoue désarme le n°338 »", () => {
  // ----------------------------------------------------------
  //  SAIN — la moitié VRAIE de la réfutation du 02.09. Session vivante,
  //  tunnel coupé : la bibliothèque retire bien la session locale et émet
  //  `SIGNED_OUT`, donc le drapeau est consommé par son propre gestionnaire.
  // ----------------------------------------------------------
  it("SAIN — session vivante + tunnel coupé : SIGNED_OUT part quand même, le drapeau est consommé", async () => {
    const m = { "sb-nachspiel": JSON.stringify(sitzung(3600)) };
    const magazin = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: (k) => { delete m[k]; } };
    const r = await abmelden(klient(magazin, tunnelWeg));
    expect(r.fehler && r.fehler.name, "le réseau a bien échoué").toBe("AuthRetryableFetchError");
    expect(r.ereignisse, "la session locale part quand même").toContain("SIGNED_OUT");
    expect(r.drapeau.gewollt, "consommé par le gestionnaire du n°338").toBe(false);
    expect(m["sb-nachspiel"], "et le magasin est vidé").toBeUndefined();
    // Conséquence : la prochaine expiration RÉELLE se dit.
    expect(abmeldungAnzeige({ gewollt: r.drapeau.gewollt, sitzungWarDa: true })).toBe("abgelaufen");
  });

  // ----------------------------------------------------------
  //  DÉFAUT — la moitié que la lecture du 02.09 n'a pas vue : quand le
  //  magasin de session est refusé (Safari privé, quota, stockage bloqué —
  //  ce même écran entoure déjà `sessionStorage` d'un `try/catch` pour
  //  cette raison), `signOut()` REJETTE. Aucun `SIGNED_OUT`, session
  //  gardée, et le drapeau reste armé pour la vie de la page.
  //  Réparé dans `signOut` (AuthGate.jsx) : l'échec rabaisse le drapeau.
  // ----------------------------------------------------------
  it("DÉFAUT MESURÉ — magasin refusé : signOut REJETTE, aucun SIGNED_OUT, la session reste", async () => {
    const m = { "sb-nachspiel": JSON.stringify(sitzung(3600)) };
    let kaputt = false;
    const magazin = {
      getItem: (k) => { if (kaputt) throw new Error("SecurityError: storage access denied"); return m[k] ?? null; },
      setItem: (k, v) => { m[k] = v; }, removeItem: (k) => { delete m[k]; },
    };
    const c = klient(magazin, tunnelWeg);
    const ereignisse = [];
    const { data: sub } = c.auth.onAuthStateChange((e) => ereignisse.push(e));
    await new Promise((r) => setTimeout(r, 60));
    ereignisse.length = 0;
    kaputt = true;
    let jete = null;
    try { await c.auth.signOut({ scope: "local" }); } catch (e) { jete = e; }
    sub.subscription.unsubscribe();
    expect(jete, "la porte JETTE — le `await` de signOut s'arrête là").toBeTruthy();
    expect(ereignisse, "et personne n'apprend un départ").toEqual([]);
    expect(m["sb-nachspiel"], "la session est toujours là").toBeTruthy();
  });

  it("RÉPARÉ — un drapeau laissé armé rendrait la prochaine expiration RÉELLE muette (n°338 ressuscité)", () => {
    // La règle de la maison, non recopiée : avec le drapeau resté levé, une
    // vraie expiration se tait ; rabaissé, elle se dit.
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: true }),
      "voilà l'état dénoncé : la session a expiré et l'écran ne dit rien").toBe("nichts");
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true })).toBe("abgelaufen");
  });

  it("RÉPARÉ — signOut lit MAINTENANT les deux formes de l'échec : le rejet ET le { error } rendu", () => {
    const corps = GATE.slice(GATE.indexOf("const signOut = async () => {"), GATE.indexOf("const forgot = async () => {"));
    // 1) l'échec JETÉ (verrou d'un autre onglet, magasin refusé) ;
    expect(corps, "l'appel est sous try/catch").toMatch(/try\s*\{[\s\S]*supabase\.auth\.signOut\(\{ scope: "local" \}\)/);
    // 2) l'échec RENDU sans exception (jeton périmé + tunnel : mesuré
    //    ci-dessous — aucune exception, aucun SIGNED_OUT, session gardée) ;
    expect(corps, "le { error } rendu est lu, pas jeté à la poubelle").toMatch(/r\s*&&\s*r\.error/);
    // 3) et, dans les deux cas, le drapeau redescend — en direct, ou par le
    //    point commun `absichtFallenLassen` (AuthGate l.151), par lequel un
    //    agent voisin a fait passer les DEUX sorties de l'écran le 03.09.
    //    Les deux écritures disent le même fait ; on vérifie donc aussi que
    //    le point commun rabaisse VRAIMENT, pour ne pas signer un nom.
    expect(corps, "le drapeau redescend quand la porte n'a pas répondu")
      .toMatch(/abmeldungGewollt\.current\s*=\s*false|absichtFallenLassen\(\s*abmeldungGewollt\s*\)/);
    if (/absichtFallenLassen/.test(corps)) {
      expect(GATE, "et le point commun rabaisse pour de bon")
        .toMatch(/const absichtFallenLassen\s*=[^\n]*current\s*=\s*false/);
    }
  });

  // ----------------------------------------------------------
  //  La TROISIÈME forme, mesurée hors banc parce qu'elle coûte 25 secondes
  //  de reprises à la bibliothèque (au-dessus du délai de la suite, 20 s) :
  //  jeton PÉRIMÉ + tunnel coupé →
  //      `signOut()` rend { error: AuthRetryableFetchError } en 25,3 s,
  //      événements émis : [] (aucun SIGNED_OUT), session GARDÉE.
  //  C'est elle qui exige le point 2 ci-dessus : un échec SANS exception.
  //  Ce qu'il faudrait pour la jouer ici : un moyen d'abréger la boucle de
  //  reprise de `_callRefreshToken` (AUTO_REFRESH_TICK), que la bibliothèque
  //  n'expose pas — ou un délai de banc porté au-delà de 30 s pour ce seul
  //  fichier. On ne fabrique pas la mesure : on la nomme.
  // ----------------------------------------------------------
});

// ------------------------------------------------------------
//  CAS « la langue de l'écran de connexion et celle de l'app ne se parlent
//  pas ». NICHT SPIELBAR ici, et le banc dit exactement pourquoi et ce
//  qu'il faudrait — mais il MESURE quand même le fait qui est mesurable :
//  la clé du pont n'est écrite ni lue par personne d'autre que cet écran.
// ------------------------------------------------------------
describe("REJEU · la langue de l'écran de connexion", () => {
  it("MESURÉ — `josan_login_lang` n'est écrite ni lue nulle part ailleurs : les deux langues sont deux magasins", () => {
    const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    const GERAET = readFileSync(path.join(process.cwd(), "src", "lib", "geraete-schluessel.js"), "utf8");
    // 13.09.2026 — LE NOM A DÉMÉNAGÉ, L'USAGE N'A PAS BOUGÉ. Les trois clés de
    // l'appareil se nommaient chacune à deux ou trois endroits ; la liste des
    // préfixes de la diagnose en a ignoré une (`josan:anzeige`) pendant cinq
    // semaines et l'a dénoncée comme une intruse à l'écran. Le nom se dit donc
    // une seule fois désormais, dans `lib/geraete-schluessel.js`.
    // CE QUE CE BANC GARDE N'A PAS CHANGÉ : l'app ne connaît toujours pas cette
    // clé — ni écrite en toutes lettres, ni sous le nom de la constante. Sans
    // cette seconde ligne, le contrôle serait devenu aveugle au lendemain du
    // déménagement. (L'app appelle bien `wirdVomCacheGeleert`, qui NOMME cette
    // clé pour l'ÉPARGNER au vidage du cache : épargner n'est pas lire.)
    expect(GERAET, "le nom se dit une fois, dans le module des clés de l'appareil")
      .toContain("josan_login_lang");
    expect(GATE, "et l'écran d'accueil reste le seul à s'en servir").toMatch(/LOGIN_SPRACHE_KEY/);
    expect(APP, "l'application ne la connaît pas").not.toContain("josan_login_lang");
    expect(APP, "pas davantage sous le nom de la constante").not.toMatch(/LOGIN_SPRACHE_KEY/);
    // Symétriquement : l'écran d'accueil ne lit aucune langue de l'app.
    const langue = GATE.slice(GATE.indexOf("function langueInitiale()"), GATE.indexOf("const CSS ="));
    expect(langue, "il ne lit que son propre magasin et le navigateur").toMatch(/localStorage\.getItem\(CLE_LANGUE\)/);
    expect(langue).toMatch(/navigator\.language/);
    expect(langue, "aucune clé de l'app n'est consultée").not.toMatch(/state:ui|ui\.lang|sprache/);
  });

  it("NICHT SPIELBAR — ce qu'il faudrait pour le jouer, et la décision qui manque", () => {
    // Jouer le pont demande : (1) un navigateur — `langueInitiale` lit
    // `localStorage` et `navigator.language`, et n'est pas exportée ; (2) le
    // rendu de `AuthGate` (React + DOM), que ce dépôt ne peut pas monter (ni
    // jsdom ni testing-library dans package.json) ; (3) une session, puisque
    // `app:ui.lang` et la `sprache` du dossier Mitarbeiter n'existent pas
    // avant elle.
    // Et surtout : QUELLE langue gagne — l'appareil ou l'homme ? Le poser
    // d'office choisirait à la place de Wilfrid. Ce test épingle l'état
    // actuel pour qu'il ne bouge pas en silence le jour où il sera tranché.
    expect(GATE, "l'écran garde sa langue à part, et le dit").toMatch(/cet écran garde donc la sienne à part/);
  });
});
