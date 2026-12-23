// ------------------------------------------------------------
//  RETEST P0 (22.08) · DÉFAUT n°339 — LA SESSION ÉTAIT MORTE, ET
//  L'APPLICATION CONTINUAIT DE S'AFFICHER EN PROMETTANT LE CONTRAIRE.
//
//  MESURÉ EN PRODUCTION le 22.08 sur `index-adsIxyjg.js`, profil
//  « 👑 Administrator », par une perturbation réversible de bord client
//  (un seul levier : jeton de renouvellement rendu invalide) :
//
//    +9,4 s   `POST /auth/v1/token` → 400, du VRAI serveur.
//    +25,2 s  premier 401 sur `/rest/v1/app_state`.
//    +70,5 s  la bibliothèque retire la session, l'écran de connexion vient.
//
//  Entre les deux : 232 × 401 en 46 s, cockpit complet toujours à l'écran,
//  et le bandeau qui AFFIRME « De nouveau en ligne · 1 Le changement attend
//  — rien n'est perdu, ils sont envoyés automatiquement ». Une personne en
//  pleine saisie lit un écran normal dont plus aucune lecture n'aboutit :
//  elle décide sur le MIROIR périmé et croit enregistrer.
//
//  FAMILLE (ii), UNE VALEUR QUE PERSONNE NE LIT — et c'est vérifié, pas
//  supposé : `window.storage.get` JETTE (`supabase.js` l.79) et les trois
//  seuls attrapeurs de l'app jetaient l'objet (`sGet` `catch{}` sans même le
//  recevoir, `sSet` interrogé sur la seule collision, `ausstandSenden`
//  `catch{}` en boucle). Un balayage `401|Unauthorized|PGRST301|jwt expired`
//  sur tout `src/` ne rendait AUCUN lecteur. Sa face visible est (iii) : la
//  règle du n°338 existait, elle était juste, et rien ne l'appelait.
//
//  CE QUE CE BANC N'INVENTE PAS. Aucune valeur attendue n'est copiée de
//  l'implémentation : la forme du 401 est celle que le SERVEUR a rendue le
//  22.08, et la destination (« écran de connexion + session expirée ») est
//  celle que l'application avait déjà tranchée au n°338.
//
//  DEUX ÉTAGES.
//    UNIT  — la règle par sa surface exportée, sans DOM ni Supabase.
//    KETTE — les DEUX sens, avec les VRAIS voisins : `storage.js` appelle
//            bien la règle sur ses trois chemins (lecture, écriture, file),
//            et les consommateurs réels (`supabase.js`, `AuthGate.jsx`,
//            `backendFlag.js`) sont câblés à sa sortie. Seule l'E/S
//            (`window.storage`, `localStorage`) est doublée.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// ⚠ LA LEÇON DE CE BANC, ET ELLE A ÉTÉ PAYÉE EN PRODUCTION.
//
// Premier relevé, avec un jeton volontairement MALFORMÉ :
//   401 { code: "PGRST301", message: "Expected 3 parts in JWT; got 1" }
// J'en ai DÉDUIT la règle. Le correctif bâti dessus est parti en production
// et n'a RIEN fait : 128 × 401 de plus, écran toujours menteur.
//
// Second relevé, celui de la VRAIE session morte (corps lu sur la réponse
// elle-même, 22.08) — `supabase-js` n'envoie plus le jeton du tout et
// retombe sur le rôle `anon`, qui n'a aucun droit :
//   401 { code: "42501", message: "permission denied for table app_state",
//         hint: "GRANT SELECT ON public.app_state TO anon;" }
// Le serveur ne parle JAMAIS de JWT. Il parle de permissions. Seul le
// STATUT sépare cela d'un vrai refus de droits (403), et `supabase.js` le
// jetait. Aucune valeur attendue ici n'est déduite : toutes sont relevées.
const ERR_MALFORME = { code: "PGRST301", details: null, hint: null, message: "Expected 3 parts in JWT; got 1", status: 401 };
const ERR_ABGELAUFEN = {
  code: "42501", details: null,
  hint: "Grant the required privileges to the current role with: GRANT SELECT ON public.app_state TO anon;",
  message: "permission denied for table app_state", status: 401,
};

const SUPA = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
const GATE = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
const FLAG = readFileSync(new URL("../../data/backendFlag.js", import.meta.url), "utf8");

/** Un magasin d'équipe qu'on pilote : il rend, ou il jette ce qu'on veut. */
function stubWelt() {
  const lager = new Map();
  const appels = { get: 0, set: 0, beendet: 0 };
  // 04.09.2026, ronde ABC — on retient DESORMAIS *quelles* clefs sont tentees,
  // pas seulement combien. Depuis que la coupure du rejeu laisse sa ligne de
  // Verlauf, un compte global melerait la saisie rejouee et le journal qui la
  // raconte : le banc ⑬ ci-dessous distingue les deux, et devient plus precis
  // qu'avant — il nomme la clef sur laquelle on ne martele pas.
  const setKeys = [];
  let wirft = null;
  const teamSpeicher = {
    async get(k) { appels.get++; if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { appels.set++; setKeys.push(k); if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() { appels.beendet++; },
    subscribe() { return () => {}; },
  };
  return { lager, appels, setKeys, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), _m: m };
}

describe("n°339 — UNIT : reconnaître une session morte, et rien d'autre", () => {
  let S;
  beforeEach(async () => { vi.resetModules(); S = await import("../sitzung-tot.js"); });

  it("① la VRAIE session morte est reconnue — celle qui parle de permissions", () => {
    // C'est ce cas-ci, et lui seul, qui se produit en vrai. Le premier
    // correctif ne le reconnaissait pas : il est parti inerte.
    expect(S.istSitzungTot(ERR_ABGELAUFEN)).toBe(true);
    expect(S.istSitzungTot(ERR_MALFORME)).toBe(true);
  });

  it("② le statut suffit, même quand l'appelant le tient encore à part", () => {
    // `{ data, error, status }` : l'erreur ne porte rien, le statut tout.
    const nu = { code: "42501", message: "permission denied for table profiles" };
    expect(S.istSitzungTot(nu, 401)).toBe(true);
    expect(S.istSitzungTot({ name: "AuthApiError", status: 401, message: "Invalid Refresh Token" })).toBe(true);
  });

  it("③ une VRAIE coupure réseau n'est PAS une session morte", () => {
    // C'est le défaut qu'on refuse de fabriquer en réparant l'autre :
    // déconnecter quelqu'un qui entre dans un tunnel.
    expect(S.istSitzungTot(new TypeError("Failed to fetch"))).toBe(false);
    expect(S.istSitzungTot({ message: "NetworkError when attempting to fetch resource." })).toBe(false);
  });

  it("④ ni une collision, ni une absence de ligne", () => {
    const kollision = new Error("Kollision: state:lohn"); kollision.kollision = true;
    expect(S.istSitzungTot(kollision)).toBe(false);
    expect(S.istSitzungTot({ code: "PGRST116", message: "Results contain 0 rows" })).toBe(false);
  });

  it("④bis LE MÊME CODE, DEUX SENS OPPOSÉS — c'est le statut qui tranche", () => {
    // `42501` en 403 : le serveur SAIT qui est cette personne et lui refuse
    // une table. Son compte est vivant, sa session aussi. La déconnecter
    // fabriquerait le défaut symétrique de celui qu'on répare.
    const droits = { code: "42501", message: "permission denied for table lohn", status: 403 };
    expect(S.istSitzungTot(droits), "un refus de droits n'est pas une expiration").toBe(false);
    expect(S.istSitzungTot({ ...droits, status: 401 }), "le même corps en 401, si").toBe(true);
    // et une règle RLS qui refuse une écriture ne porte pas de statut d'auth
    expect(S.istSitzungTot({ code: "42501", message: "new row violates row-level security policy", status: 403 })).toBe(false);
  });

  it("⑤ sans rien lui donner, elle n'accuse personne", () => {
    expect(S.istSitzungTot(null)).toBe(false);
    expect(S.istSitzungTot(undefined)).toBe(false);
    expect(S.istSitzungTot("401")).toBe(false);
    expect(S.istSitzungTot({})).toBe(false);
  });

  it("⑥ NO-REENTRY : 232 lectures cassées ne font qu'UNE déconnexion", () => {
    // Le chiffre est celui de la mesure du 22.08. Sans garde, c'est 232
    // appels à `signOut` — la commande rejouée doit rendre le MÊME effet.
    let beendet = 0;
    vi.stubGlobal("window", { storage: { sitzungBeenden: () => { beendet++; } } });
    expect(S.sitzungTotMelden(), "le premier signalement est celui qui agit").toBe(true);
    for (let i = 0; i < 231; i++) expect(S.sitzungTotMelden()).toBe(false);
    expect(beendet, "une session ne meurt qu'une fois").toBe(1);
    expect(S.sitzungTotSchonGemeldet()).toBe(true);
    vi.unstubAllGlobals();
  });

  it("⑦ la session revient : la prochaine mort pourra se dire à son tour", () => {
    let beendet = 0;
    vi.stubGlobal("window", { storage: { sitzungBeenden: () => { beendet++; } } });
    S.sitzungTotMelden();
    S.sitzungWiederDa();
    expect(S.sitzungTotSchonGemeldet()).toBe(false);
    expect(S.sitzungTotMelden()).toBe(true);
    expect(beendet).toBe(2);
    vi.unstubAllGlobals();
  });

  it("⑧ sans porte de sortie installée, le signalement ne casse pas la lecture", () => {
    // `storage.js` a payé le n°98 pour avoir dépendu de l'ordre des chunks :
    // la porte peut ne pas être encore posée, cela ne doit rien faire tomber.
    vi.stubGlobal("window", {});
    expect(() => S.sitzungTotMelden()).not.toThrow();
    vi.unstubAllGlobals();
  });
});

describe("n°339 — KETTE (sens 1) : storage.js LIT le fait, sur ses trois chemins", () => {
  let welt, ls;
  beforeEach(() => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("⑨ LECTURE — le 401 que `sGet` avalait déclenche enfin la sortie", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    welt.lager.set("state:lohn", JSON.stringify({ summe: 1234 }));
    await S.sGet("state:lohn", null);            // une lecture saine d'abord
    expect(welt.appels.beendet).toBe(0);

    welt.wirf(ERR_ABGELAUFEN);
    const rendu = await S.sGet("state:lohn", { summe: 0 });

    expect(welt.appels.beendet, "la session morte a été DITE").toBe(1);
    // Et le miroir sert toujours : on ne casse pas l'écran, on cesse de mentir.
    expect(rendu).toEqual({ summe: 1234 });
  });

  it("⑩ 232 lectures cassées d'affilée → toujours UNE seule sortie", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    welt.wirf(ERR_ABGELAUFEN);
    for (let i = 0; i < 232; i++) await S.sGet("state:material", null);
    expect(welt.appels.get).toBe(232);
    expect(welt.appels.beendet, "c'est exactement le défaut mesuré : 232 refus, une seule mort").toBe(1);
  });

  it("⑪ ÉCRITURE — la file garde la saisie, mais ne ment plus sur la cause", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    welt.wirf(ERR_ABGELAUFEN);

    await S.sSet("app:ui", { lang: "fr" });

    expect(welt.appels.beendet, "l'écriture refusée dit la session morte").toBe(1);
    // RIEN N'EST PERDU : c'est la promesse du P8, et elle reste tenue.
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toContain("app:ui");
    // MAIS le motif annoncé n'est plus « hors ligne » — le réseau était là.
    const dits = warn.mock.calls.map((c) => String(c[0]));
    expect(dits.some((d) => /Sitzung abgelaufen/.test(d)), "la cause est nommée").toBe(true);
    expect(dits.some((d) => /hors ligne/.test(d)), "le tunnel n'a rien à voir ici").toBe(false);
  });

  it("⑫ ÉCRITURE — un vrai tunnel, lui, reste un tunnel", async () => {
    // Le symétrique : hors ligne, la file et son message d'origine sont justes.
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    welt.wirf(new TypeError("Failed to fetch"));

    await S.sSet("state:tankbeleg", { liter: 42 });

    expect(welt.appels.beendet, "personne n'est déconnecté pour un tunnel").toBe(0);
    expect(warn.mock.calls.map((c) => String(c[0])).some((d) => /hors ligne/.test(d))).toBe(true);
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toContain("state:tankbeleg");
  });

  it("⑬ FILE — on cesse de marteler une session morte, sans rien jeter", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    welt.wirf(new TypeError("Failed to fetch"));
    await S.sSet("state:a", { x: 1 });
    await S.sSet("state:b", { x: 2 });
    expect(S.ausstehendeSchreibungen()).toHaveLength(2);

    welt.appels.set = 0;
    welt.setKeys.length = 0;
    welt.wirf(ERR_ABGELAUFEN);
    const r = await S.ausstandSenden();

    // La clause tient, et elle porte maintenant le NOM des clefs : sur les DEUX
    // saisies de la file, une seule est tentée — on s'arrête au premier refus.
    expect(welt.setKeys.filter((k) => k === "state:a" || k === "state:b"),
      "on s'arrête au premier refus, on ne boucle pas").toHaveLength(1);
    expect(welt.appels.beendet).toBe(1);
    expect(r.gesendet).toBe(0);
    expect(r.offen, "la file reste ENTIÈRE — la saisie repartira après reconnexion").toBe(2);
    // 04.09.2026, ronde ABC — LA COUPURE LAISSE SA LIGNE, ET CETTE LIGNE NE
    // NOURRIT PAS LA FILE. Le journal est tenté UNE fois, après la boucle ; il
    // n'entre pas dans la file qu'on vide, sinon chaque rejeu la ferait grossir.
    expect(welt.setKeys.filter((k) => k === "state:eventlog"),
      "la ligne de la coupure est écrite une fois — jamais en boucle").toHaveLength(1);
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "le journal de la coupure ne rejoint JAMAIS la file").not.toContain("state:eventlog");
  });

  it("⑭ la session revenue, la file repart — y compris ce qu'une session morte a refusé (14.10.2026)", async () => {
    // n°404 (K-0169, K-0227) : ce banc assertait le CONTRAIRE du commentaire qu'il
    // gardait vert — une saisie faite pendant un vrai 401 repartait seule à la
    // reconnexion. Mesuré en production le 28.08 : Grundlohn std 17 → 18, appliqué
    // sans que personne ne le revoie. Le message disait « nicht gesendet » ; la
    // file ne peut pas dire le contraire.
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:c", { x: 3 });
    expect(welt.appels.beendet).toBe(1);
    expect(S.ausstehendeSchreibungen().find((x) => x.key === "state:c").grund, "la file porte la cause").toBe("sitzung");
    expect(S.ausstehendeSchreibungen().find((x) => x.key === "state:c").wartetAufBestaetigung, "14.10 : sans OK").toBe(false);

    welt.heile();
    const r = await S.ausstandSenden();
    expect(r.gesendet, "la session revenue, elle part seule").toBe(1);
    expect(r.zurueckgehalten).toBe(0);
    expect(r.offen, "et rien n'est perdu").toBe(0);
    expect(S.ausstandBestaetigen("state:c"), "rien à confirmer").toBe(false);
    const r2 = await S.ausstandSenden();
    expect(r2.gesendet).toBe(0);
    expect(r2.offen).toBe(0);
    // et une nouvelle mort saura se dire, parce qu'une écriture a repassé
    const ST = await import("../sitzung-tot.js");
    expect(ST.sitzungTotSchonGemeldet()).toBe(false);
  });
});

describe("n°339 — KETTE (sens 2) : les vrais consommateurs sont câblés à la sortie", () => {
  it("⑮ `supabase.js` installe la porte de sortie sur le magasin partagé", () => {
    expect(SUPA, "sitzungBeenden absent de window.storage").toMatch(/sitzungBeenden\s*\(\s*\)\s*\{/);
    expect(SUPA).toMatch(/signOut\(\{\s*scope:\s*["']local["']\s*\}\)/);
  });

  it("⑮ter la porte ne se CONTENTE PAS de `signOut` — il ne ferme rien ici", () => {
    // Mesuré : `signOut({scope:'local'})` appelé, terminé, sans erreur, et
    // la session toujours en magasin. `auth-js` tente d'abord un
    // rafraîchissement (`_useSession`) et sort AVANT `_removeSession()`
    // quand il échoue — c'est-à-dire exactement quand on en a besoin.
    const bloc = (SUPA.match(/async sitzungBeenden\(\) \{[\s\S]*?\n {2}\},/) || [""])[0];
    expect(bloc, "sitzungBeenden est introuvable").not.toBe("");
    expect(bloc, "la porte ne dit rien à l'écran : elle redevient inerte")
      .toMatch(/dispatchEvent\(new CustomEvent\("josan:sitzung-tot"\)\)/);
  });

  it("⑯ter `AuthGate.jsx` écoute l'annonce et consulte la règle du n°338", () => {
    expect(GATE).toMatch(/addEventListener\("josan:sitzung-tot", beiSitzungTot\)/);
    expect(GATE).toMatch(/removeEventListener\("josan:sitzung-tot", beiSitzungTot\)/);
    const bloc = (GATE.match(/const beiSitzungTot = \(\) => \{[\s\S]*?\n {4}\};/) || [""])[0];
    expect(bloc, "l'écouteur est introuvable").not.toBe("");
    // La règle est CONSULTÉE, jamais refaite à la main — motif du n°338.
    expect(bloc).toMatch(/abmeldungAnzeige\(\{[^}]*gewollt[^}]*sitzungWarDa[^}]*\}\)/);
    expect(bloc).toMatch(/setSession\(null\)/);
    expect(bloc).toMatch(/sagen === "abgelaufen"/);
  });

  it("⑮bis `supabase.js` ne jette plus le STATUT — sans lui, tout ceci est inerte", () => {
    // C'est la ligne exacte qui a rendu le premier correctif sans effet :
    // `throw error` ne portait que le CORPS, et le corps d'une session morte
    // dit « permission denied », mot pour mot celui d'un refus de droits.
    expect(SUPA, "le helper de statut a disparu").toMatch(/const mitStatus = \(error, status\)/);
    expect([...SUPA.matchAll(/throw error;/g)].length,
      "un `throw error` nu est revenu : il perd le statut en route").toBe(0);
    expect([...SUPA.matchAll(/throw mitStatus\(error, status\)/g)].length,
      // 08.10.2026, clause 480 : `getPraefix` (lecture des tranches de jour
      // du journal archivé) est la sixième porte de window.storage qui jette,
      // et elle jette avec son statut comme les cinq autres.
      // 10.10.2026, clause 531 : `aenderungenSeit` (le relevé des clés écrites
      // quand le canal temps réel est mort) est la septième, et elle aussi
      // jette avec son statut. Le compte suit les portes, la règle ne bouge pas.
      // 23.10.2026, SIM5 OPT-01 : `getBereich` (la lecture BORNÉE de la même
      // famille de tranches, pour ne plus relire l'année afin de montrer un
      // mois) est la huitième, et elle jette avec son statut comme les sept
      // autres — c'est `getPraefix` mot pour mot sur ce point. CETTE CLAUSE NE
      // GARDE PAS LE NOMBRE DE PORTES, elle garde que CHACUNE porte son
      // statut : le `throw error;` nu reste à zéro juste au-dessus, et c'est
      // lui qui est la règle.
      // 26.10.2026, PERF WP3 : `getViele` (plusieurs clefs nommées en un
      // aller-retour, les portraits) jette avec son statut sur ses deux
      // chemins (avec et sans colonne `version`), comme `get` : 8 → 10.
      // 26.10.2026, W2 P05/P09 : `kopf` (la version d'une clef sans sa
      // valeur, pour ne plus relire 6 Mo ou un binaire afin de savoir s'il a
      // bougé) jette avec son statut comme les autres : 10 → 11.
      // 26.10.2026, W2 P16 : `seiteLesen` (la page de reprise après le plafond
      // max_rows, et la lecture ciblée `getPraefixMit`) jette avec son statut : 11 → 12.
      // 27.10.2026, R3.2 : `getPraefixMit` par les marques (RPC app_state_praefix_marken,
      // fin du fichier) jette avec son statut : 12 → 13.
      // 27.10.2026, R3.3 P3/P5a : `setTeil` (dokument_setzen) et la relecture
      // « seulement si la version a changé » (fin du fichier) jettent avec leur statut : 13 → 15.
      // 28.10.2026, EXT-19 (3.5.2) : `entfernen` (RPC dokumente_entfernen, la geste de
      // suppression de state:dokumente) et `dokSetzen` (le rejeu de la file, fiche par fiche)
      // jettent avec leur statut : 15 → 17.
      // 28.10.2026, EXT-19 (3.5.4, Listen-Wache) : `setMitEntfernen` (RPC app_state_setzen_mit_entfernen,
      // l'écriture entière d'une clé gardée qui annonce ses retraits) jette avec son statut : 17 → 18.
      // 28.10.2026, EXT-33 (3.5.5, S03) : `quittung` (RPC schreib_quittung, « l'intention est-elle
      // arrivée ? ») jette avec son statut : 18 → 19.
      // 28.10.2026, EXT-32 (3.5.5, audit P08/P10/P11) : `dateiMeta` (RPC app_state_datei_meta) et
      // `chatBilanz` (RPC chat_faden_bilanz), fin du fichier, jettent avec leur statut : 19 → 21.
      // 29.10.2026, Kollisions-Spur (20261031090000) : `kollisionZaehlen` (RPC kollision_zaehlen,
      // le compte des collisions, fin du fichier) jette avec son statut : 21 → 22.
      // 29.10.2026, EXT Domänen E (K3-DOMAENEN, Punkt 2) : `set` des clés E par entrée
      // (RPC kv_eintraege_setzen, fin du fichier) jette avec son statut : 22 → 23 (K3-TRAIN r356, les deux portes réunies ; Koordinator #36 6494694112).
      // 30.11.2026, CLIENT-FEHLER-ZÄHLER (016386a208) : l'envoi du compteur anonyme des refus (RPC client_fehler_zaehlen,
      // fin du fichier) jette avec son statut : 27 → 28 (M13, 03.12 : le compte n'avait pas suivi ; `throw error;` nu reste à 0).
      "chaque jet de window.storage doit porter son statut").toBe(28);   // 11.11.2026, l-supakv 10 (S-INDEX-16, 2c6713707a) : `schluesselPraefix` (RPC app_state_praefix_schluessel, les clés seules d'un préfixe, fin du fichier) jette avec son statut hors du repli « porte absente » : 26 → 27   // 03.11.2026, PERF lectures (préfixe RPC, lectures conditionnelles, CAS sans upsert aveugle) : trois portes de plus, chacune avec son statut : 23 → 26
  });

  it("⑯ `AuthGate.jsx` lit le 401 AVANT d'accuser le câble", () => {
    expect(GATE).toMatch(/import \{[^}]*istSitzungTot[^}]*\} from "\.\/lib\/sitzung-tot\.js"/);
    const i401 = GATE.indexOf("istSitzungTot(error, status)");
    const iRegel = GATE.indexOf("profilLadeErgebnis({ error, data })");
    expect(i401, "le 401 n'est pas lu dans le chargement du profil").toBeGreaterThan(-1);
    expect(i401, "il est lu APRÈS coup : l'écran aura déjà dit « Verbindung fehlt »").toBeLessThan(iRegel);
  });

  it("⑰ et il n'ouvre AUCUNE troisième sortie dans cet écran — garde du n°338", () => {
    // Le n°338 compte les `signOut()` de ce fichier et exige que chacun arme
    // son drapeau. On ne contourne pas ce compte par la forme à arguments :
    // la sortie du n°339 passe par `window.storage`, pas par `supabase.auth`.
    expect([...GATE.matchAll(/supabase\.auth\.signOut\(/g)].length,
      "un signOut est apparu dans AuthGate : l'armer, ou passer par sitzungBeenden").toBe(2);
  });

  it("⑱ `backendFlag.js` reçoit enfin l'erreur qu'il ne destructurait pas", () => {
    expect(FLAG).toMatch(/const \{ data, error, status \} = await mitFrist\(supabase\.from\("app_config"\)/);   // K5 (23.12) : la lecture muette est abandonnée après son délai
    expect(FLAG).toMatch(/istSitzungTot\(error, status\)/);
  });

  it("⑲ aucun attrapeur de `window.storage` ne jette plus le fait en silence", () => {
    // Le balayage de famille, gardé : les trois attrapeurs sont dans ce
    // fichier et un quatrième devrait lire le fait, lui aussi.
    const ST = readFileSync(new URL("../storage.js", import.meta.url), "utf8");
    const attrapeurs = [...ST.matchAll(/window\.storage\.(get|set)\(/g)];
    // 22.10.2026 : trois appels de plus, ceux du règlement automatique d'une
    // collision (`serverStandHolen` et `zusammenfuehrenUndSenden`, fin du
    // fichier). Ils n'attrapent RIEN du fait (seule la collision est lue sur
    // place) : leur erreur remonte au rejeu, qui lit le fait par
    // `istSitzungTot(f)` avant toute autre chose.
    // 28.10.2026, EXT-19 (3.5.2) : `dokumenteNachspielen` (le rejeu de state:dokumente fiche par
    // fiche) relit la clé ; il n'attrape rien, son erreur remonte au rejeu (`istSitzungTot(e)` d'abord).
    // 04.11.2026, AUD-X-003 : `rohBuendel` (lectures groupées) porte l'appel
    // seul `einzeln:(k)=>…window.storage.get(k,…)` — il n'attrape rien : son
    // erreur remonte au `try` de `sGet`, qui lit le fait comme avant.
    // 06.11.2026, H2-ter · 4 (h2-mineurs-reprise) : `teilFusion` (fin du fichier) relit la clé
    // avant la fusion à trois voies d'une part. Il n'attrape rien : il n'est appelé QUE dans le
    // `try` du rejeu (TEIL_FUSION), dont le `catch(e)` lit `istSitzungTot(e)` avant tout autre motif.
    // 23.12.2026, MA-TELEFON (144ea19eeb9) : `teilOhneStandSenden` (fin du fichier) relit la clé puis envoie la réunion : un get, un set.
    // Son `catch(f)` ne garde que la collision, pour recommencer ; tout le reste repart (`throw f`). Il n'est appelé QUE dans le `try` du
    // rejeu, dont le `catch(e)` lit `istSitzungTot(e)` d'abord.
    expect(attrapeurs.length, "un nouvel appel à window.storage est apparu").toBe(11);
    const ohneStand = ST.slice(ST.indexOf("async function teilOhneStandSenden(key,e){"), ST.indexOf("export function zeileWartet("));
    expect([...ohneStand.matchAll(/window\.storage\.(get|set)\(/g)].map((m) => m[1]), "teilOhneStandSenden : une lecture, un envoi").toEqual(["get", "set"]);
    expect([...ohneStand.matchAll(/catch\(/g)].length, "…un seul attrapeur").toBe(1);
    expect(ohneStand, "…qui rend tout sauf la collision").toContain("catch(f){if(istKollision(f)&&n<2)continue;throw f;}");
    expect([...ST.matchAll(/await teilOhneStandSenden\(/g)].length, "…et un seul appelant").toBe(1);
    expect(ST, "…l'envoi du rejeu").toContain("const r=await seriellSchreiben(key,async()=>{await teilVorlesen(key);const jetzt=ausstandLesen()[key];if(!jetzt||jetzt.json!==gesendetJson)return UEBERHOLT;{const t=teilUmfangPruefen(key,false);if(t)return t;}/* H2-ter · 4 */if(teilOhneStand(key,jetzt)&&await teilOhneStandSenden(key,jetzt))return TEIL_VEREINT;");
    expect(ST).toContain("einzeln:(k)=>mitLeseFrist((signal)=>window.storage.get(k,true,{signal}),k)");
    expect(ST, "teilFusion relit sans rien attraper").toContain('const e=ausstandLesen()[key];if(!e)return"offen";\n  const g=await window.storage.get(key);');
    expect([...ST.matchAll(/await teilFusion\(/g)].length, "teilFusion n'a qu'un appelant : le try du rejeu").toBe(1);
    expect(ST, "…celui du rejeu").toContain('if(r===TEIL_FUSION){if((await teilFusion(key))==="gesendet")gesendet++;else zurueckgehalten++;continue;}');
    // 26.10.2026, PERF WP3 : `sGetViele` (lecture groupée) est un quatrième
    // attrapeur, et il lit le fait comme les trois autres avant de retomber
    // sur `sGet` clef par clef.
    // 31.10.2026, FEHLER 125 : la porte des lignes du KERN (U1 c52, `zeilenTuerInDerSchlange`,
    // GRÜN R13 #43 6543001384) attrape l'erreur de `t.schreiben` et lit le fait, elle aussi :
    // un cinquième chemin, et il est tenu mot pour mot ci-dessous.
    // 14.11.2026, I3 : `sGetPraefix` (lecture d'une FAMILLE de clefs, clause
    // 480) attrape desormais sa lecture tombee pour la DIRE
    // (`leseFehlerMelden`, clef « <prefixe>* ») — et il lit le fait d'abord,
    // comme les cinq autres : une session morte n'est pas un Lesefehler.
    // Sixieme chemin, et le compte reste EXACT : un septieme qui n'y lirait
    // pas le fait ferait rougir ce banc.
    expect([...ST.matchAll(/istSitzungTot\(e\)/g)].length,
      "chacun des six chemins doit lire le fait").toBe(6);
    expect(ST, "…et le sixieme est bien celui de sGetPraefix")
      .toContain('catch(e){if(istSitzungTot(e))sitzungTotMelden();else leseFehlerMelden(praefix+"*",e);throw e;}');
    expect(ST, "la porte des lignes lit le fait avant le refus")
      .toContain('if(istSitzungTot(e)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");throw e;}\n    ausstandGrundSetzen(key,"verweigert");throw e;');
    expect(ST, "le rejeu lit le fait pour le règlement automatique")
      .toContain('catch(f){if(istSitzungTot(f)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");abbruch={grund:"sitzung_tot",key};break;}');
  });
});
