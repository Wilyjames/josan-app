// ============================================================
//  05.09.2026 · S70 — « Ein Türke, ein Pole, ein Rumäne » : LE SCÉNARIO EST
//  TOMBÉ DERRIÈRE LA PORTE D'ENTRÉE.
//
//  Rendu du mesureur (`docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/70.json`) :
//  « mot de passe lu (29 caractères), champs remplis, soumission déclenchée
//  et confirmée — MAIS l'écran reste ensuite sur le formulaire jusqu'à 50 s
//  après ». Aucune session, et surtout AUCUNE PHRASE. Les trois hommes du
//  récit ne sont jamais entrés : douze cellules du tableau d'impact sont
//  restées illisibles à cause d'un `await` sans filet.
//
//  La cause avancée par le mesureur (« un résidu du 403 sur le logout
//  global ») est réfutée ailleurs (`src/lib/sitzungsmagazin.js` : auth-js
//  range 403 parmi les statuts qu'il ignore avant de retirer la session).
//  Ce banc mesure ce qui reste, sur le CLIENT RÉEL du dépôt : la porte
//  d'entrée a deux sorties que l'écran ne savait pas franchir, et dans les
//  deux cas l'homme se retrouve devant un formulaire vivant qui ne prend
//  plus rien.
//
//  Aucun DOM n'est monté (ce dépôt n'a ni jsdom ni testing-library) : ce
//  qui est mesuré l'est sur la bibliothèque, sur la règle du veilleur
//  (`lib/anmelde-stille.js`) et sur le traducteur de refus — jamais sur du
//  JSX rejoué de tête. Même banc d'essai que son voisin
//  `agenten-nachspiel-abmeldung-die-nicht-stattfand`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import { anmeldeWartefrist, anmeldeStilleAusgang, anmeldeStilleFehler } from "../anmelde-stille.js";
import { anmeldeFehlerText } from "../sessionMeldungen.js";

const GATE = readFileSync(path.join(process.cwd(), "src", "AuthGate.jsx"), "utf8");
const LOGIN = GATE.slice(GATE.indexOf("const login = async (e) => {"), GATE.indexOf("const signOut = async () => {"));

// ------------------------------------------------------------
//  Le banc d'essai : le vrai client du dépôt, dont on ne remplace que les
//  deux organes qui touchent le monde — le réseau et le magasin de session.
// ------------------------------------------------------------
const KORPUS = {
  access_token: "at", token_type: "bearer", expires_in: 3600, refresh_token: "rt",
  user: { id: "u1", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {},
    email: "p-rolle-mitarbeiter@josan-test.invalid", created_at: new Date().toISOString() },
};

function klient(magazin, netz) {
  return createClient("https://s70.example.co", "anon-key", {
    auth: { storage: magazin, storageKey: "sb-s70", persistSession: true,
      autoRefreshToken: false, detectSessionInUrl: false, lock: (n, t, f) => f() },
    global: { fetch: netz },
  });
}

/** Un serveur qui dit OUI — la connexion elle-même n'est jamais en cause
 *  dans ce banc : c'est ce qui vient APRÈS qui enferme. */
const netzSagtJa = async () => new Response(JSON.stringify(KORPUS), { status: 200, headers: { "Content-Type": "application/json" } });
/** Un tunnel ouvert et muet : la connexion TCP tient, personne ne répond.
 *  C'est le portail captif d'hôtel, et le chantier sous couverture faible. */
const netzSchweigt = () => new Promise(() => {});

describe("S70 · la porte d'entrée qui ne répond ni oui ni non", () => {
  // ----------------------------------------------------------
  //  ① PREMIÈRE SORTIE : elle REJETTE.
  //  Magasin de session refusé (Safari privé, quota, stockage bloqué — ce
  //  même écran entoure déjà `sessionStorage` d'un try/catch pour cette
  //  raison) : le refus tombe dans `_saveSession`, APRÈS que le serveur a
  //  dit oui. Ce n'est pas une `AuthError`, donc auth-js la relance.
  // ----------------------------------------------------------
  it("DÉFAUT MESURÉ ① — magasin refusé : signInWithPassword REJETTE, le `await` de l'écran s'arrête là", async () => {
    const m = {};
    const magazin = {
      getItem: (k) => m[k] ?? null,
      setItem: () => { throw new Error("SecurityError: storage access denied"); },
      removeItem: (k) => { delete m[k]; },
    };
    const c = klient(magazin, netzSagtJa);
    let jete = null, rendu = null;
    try { rendu = await c.auth.signInWithPassword({ email: KORPUS.user.email, password: "x" }); }
    catch (e) { jete = e; }
    expect(jete, "la porte JETTE — sans try/catch, `setBusy(false)` n'est jamais atteint").toBeTruthy();
    expect(rendu, "et rien n'est rendu : il n'y a AUCUN { error } à lire").toBeNull();
  });

  // ----------------------------------------------------------
  //  ② SECONDE SORTIE : elle ne rend JAMAIS RIEN.
  //  auth-js n'arme aucune échéance sur son `fetch`. Ni réponse, ni rejet,
  //  ni exception — exactement les 50 s muettes du mesureur.
  // ----------------------------------------------------------
  it("DÉFAUT MESURÉ ② — tunnel ouvert et muet : ni réponse, ni refus, ni exception", async () => {
    const m = {};
    const magazin = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: (k) => { delete m[k]; } };
    const c = klient(magazin, netzSchweigt);
    const tuer = c.auth.signInWithPassword({ email: KORPUS.user.email, password: "x" })
      .then(() => "geantwortet").catch(() => "abgelehnt");
    const wer = await Promise.race([tuer, new Promise((r) => setTimeout(() => r("stille"), 400))]);
    expect(wer, "la bibliothèque n'arme aucune échéance : le silence est sans fond").toBe("stille");
  });

  // ----------------------------------------------------------
  //  ③ LA RÈGLE DU VEILLEUR — elle ne coupe rien, elle rend le formulaire.
  // ----------------------------------------------------------
  it("RÉPARÉ ③ — le veilleur attend la bibliothèque avant de parler, et se tait quand elle a répondu", () => {
    // La bibliothèque reprend son `fetch` ~25 s avant de rendre son
    // `AuthRetryableFetchError` (mesure du 03.09 sur `signOut`) : le
    // veilleur passe APRÈS elle, sa phrase à elle étant la meilleure.
    expect(anmeldeWartefrist({ online: true })).toBeGreaterThan(25000);
    // Hors ligne, on n'enferme personne 30 s devant une porte fermée.
    expect(anmeldeWartefrist({ online: false })).toBeLessThan(anmeldeWartefrist({ online: true }));
    // Un navigateur sans l'information patiente comme en ligne, jamais l'inverse.
    expect(anmeldeWartefrist({ online: undefined })).toBe(anmeldeWartefrist({ online: true }));
    // Et il ne parle QUE sur le silence : une réponse fait foi.
    expect(anmeldeStilleAusgang({ antwortDa: false })).toBe("freigeben");
    expect(anmeldeStilleAusgang({ antwortDa: true })).toBe("nichts");
  });

  it("RÉPARÉ ④ — le silence se dit sans un mot neuf, et n'accuse ni le compte ni le mot de passe", () => {
    const phrase = anmeldeFehlerText(anmeldeStilleFehler());
    expect(phrase, "ce n'est pas l'accusation par défaut").not.toBe("E-Mail oder Passwort falsch.");
    expect(phrase, "c'est le fait : le serveur n'a rien dit").toMatch(/Verbindung|connexion|connection|bağlant|połącz|conexiun/i);
    // `status: 0` est le fait, pas une convention : il n'y a eu AUCUNE réponse HTTP.
    expect(anmeldeStilleFehler().status).toBe(0);
  });

  // ----------------------------------------------------------
  //  ⑤ ET L'ÉCRAN, LUI, A MAINTENANT UN FILET. Le corps de `login` est lu
  //  ici parce que c'est le seul endroit où le geste vit (aucun DOM
  //  montable dans ce dépôt) — même lecture que le banc voisin fait déjà
  //  sur `signOut`.
  // ----------------------------------------------------------
  it("RÉPARÉ ⑤ — `login` attrape le rejet, arme le veilleur et l'éteint sur la réponse", () => {
    expect(LOGIN, "la mesure est réelle : le corps de `login` a bien été retrouvé").toContain("signInWithPassword");
    expect(LOGIN, "l'appel est sous try/catch — le rejet ne sort plus de la fonction")
      .toMatch(/try\s*\{[\s\S]*signInWithPassword\([\s\S]*catch/);
    expect(LOGIN, "le { error } rendu est lu, pas jeté à la poubelle").toMatch(/r\s*&&\s*r\.error/);
    expect(LOGIN, "le veilleur est armé sur l'échéance de la maison").toMatch(/setTimeout\([\s\S]*anmeldeWartefrist\(/);
    expect(LOGIN, "et il consulte la règle avant de parler").toMatch(/anmeldeStilleAusgang\(/);
    expect(LOGIN, "il s'éteint dès que la porte a répondu").toMatch(/antwortDa\s*=\s*true[\s\S]*clearTimeout/);
    // Le formulaire est rendu dans TOUS les cas — c'est le fait dénoncé.
    expect((LOGIN.match(/setBusy\(false\)/g) || []).length,
      "rendu sur la réponse ET sur le silence").toBeGreaterThanOrEqual(2);
  });
});
