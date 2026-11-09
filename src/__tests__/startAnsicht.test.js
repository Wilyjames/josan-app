// 05.11.2026 — Banc « la première vue est l'accueil » (Inhaber : « une
// reconnexion après une déconnexion … doit toujours erstmal mener à l'accueil »,
// « sinon ça peut tourner indéfiniment et créer des loop »). lib/startAnsicht.js.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { istStartseite, startseiteZiel, zurStartseite, startWaechter } from "../lib/startAnsicht.js";
import { sollNeuLaden, NEULADUNG_SPERRE_MS } from "../lib/neuladung.js";
import { adresseLesen } from "../lib/navigation/adresse.js";

/** Un faux onglet : l'historique, ses écritures et ses rechargements comptés. */
function onglet(start = "/") {
  const u = new URL(start, "https://app.test");
  const t = { pfad: u.pathname, search: u.search, hash: u.hash, eintraege: 1, replace: 0, push: 0, reloads: 0, session: new Map() };
  t.location = { get pathname() { return t.pfad; }, get search() { return t.search; }, get hash() { return t.hash; }, reload() { t.reloads++; } };
  const setzen = (url) => { const v = new URL(url, "https://app.test"); t.pfad = v.pathname; t.search = v.search; t.hash = v.hash; };
  t.history = { state: null, replaceState(_s, _t, url) { t.replace++; setzen(url); }, pushState(_s, _t, url) { t.push++; t.eintraege++; setzen(url); } };
  return t;
}

/** La coque Dispo, réduite à ce qui compte : au montage elle ouvre l'écran du
 *  chemin (sinon sa vue d'accueil), puis l'utilisateur va ailleurs. */
function appMontieren(t, { geheZu = null, startView = "lage" } = {}) {
  const a = adresseLesen(t.location.pathname);
  const ansicht = a ? a.view : startView;
  if (geheZu) t.history.pushState({ josanOrt: geheZu }, "", geheZu + t.location.search);
  return ansicht;
}

describe("startAnsicht · logique pure", () => {
  it("l'accueil : « / » et le plan du Mitarbeiter", () => {
    expect(istStartseite("/")).toBe(true);
    expect(istStartseite("")).toBe(true);
    expect(istStartseite("/ma/plan")).toBe(true);
    expect(istStartseite("/ma/plan/")).toBe(true);
    expect(istStartseite("/plan/kw45-2026")).toBe(false);
    expect(istStartseite("/ma/heute")).toBe(false);
  });
  it("un chemin de vue redevient l'accueil, query et hash gardés", () => {
    expect(startseiteZiel({ pfad: "/plan/kw45-2026/kasten-3" })).toBe("/");
    expect(startseiteZiel({ pfad: "/bilanz/kw45-2026", search: "?dev=dispo" })).toBe("/?dev=dispo");
    expect(startseiteZiel({ pfad: "/plan", search: "?notif=8842", hash: "#x" })).toBe("/?notif=8842#x");
    expect(startseiteZiel({ pfad: "/" , search: "?dev=dispo" })).toBe(null);
  });
  it("exception : lien d'invitation / de réinitialisation — rien ne bouge", () => {
    expect(startseiteZiel({ pfad: "/plan/kw45-2026", hash: "#type=recovery", art: "recovery" })).toBe(null);
    expect(startseiteZiel({ pfad: "/plan", art: "invite" })).toBe(null);
    const t = onglet("/plan/kw45-2026#access_token=x&type=recovery");
    expect(zurStartseite({ fenster: t, art: "recovery" })).toBe(false);
    expect(t.pfad).toBe("/plan/kw45-2026");
  });
  it("replaceState seul : jamais d'entrée d'historique, jamais de rechargement", () => {
    const t = onglet("/plan/kw45-2026");
    expect(zurStartseite({ fenster: t, art: null })).toBe(true);
    expect(t.pfad).toBe("/");
    expect([t.replace, t.push, t.reloads, t.eintraege]).toEqual([1, 0, 0, 1]);
    expect(zurStartseite({ fenster: t, art: null })).toBe(false);   // déjà à l'accueil : rien
    expect(t.replace).toBe(1);
  });
});

describe("startAnsicht · gardes : une seule redirection par démarrage et par connexion", () => {
  it("démarrage : une fois, même appelé plusieurs fois (montages répétés)", () => {
    const t = onglet("/plan/kw45-2026");
    const w = startWaechter();
    expect(w.beimStart({ fenster: t, art: null })).toBe(true);
    t.history.pushState(null, "", "/bilanz/kw45-2026");             // l'utilisateur navigue
    for (let i = 0; i < 5; i++) expect(w.beimStart({ fenster: t, art: null })).toBe(false);
    expect(t.pfad).toBe("/bilanz/kw45-2026");                         // sa navigation reste
  });
  it("connexion : un renouvellement de jeton (même compte) ne renvoie pas à l'accueil", () => {
    const t = onglet("/");
    const w = startWaechter();
    expect(w.beiAnmeldung("u1", { fenster: t, art: null })).toBe(false); // déjà à l'accueil
    t.history.pushState(null, "", "/plan/kw45-2026");
    for (let i = 0; i < 10; i++) expect(w.beiAnmeldung("u1", { fenster: t, art: null })).toBe(false);
    expect(t.pfad).toBe("/plan/kw45-2026");
  });
  it("Abmelden → reconnexion : accueil ; un autre compte : accueil", () => {
    const t = onglet("/");
    const w = startWaechter();
    w.beiAnmeldung("u1", { fenster: t, art: null });
    t.history.pushState(null, "", "/plan/kw45-2026");
    expect(w.beiAbmeldung({ fenster: t, art: null })).toBe(true);
    expect(t.pfad).toBe("/");
    expect(w.beiAnmeldung("u1", { fenster: t, art: null })).toBe(false);   // déjà fait à la sortie
    t.history.pushState(null, "", "/wa/kw45-2026");
    expect(w.beiAnmeldung("u2", { fenster: t, art: null })).toBe(true);
    expect(t.pfad).toBe("/");
  });
  it("une sortie dont l'URL est réécrite après coup reste rattrapée à la connexion", () => {
    const t = onglet("/");
    const w = startWaechter();
    w.beiAnmeldung("u1", { fenster: t, art: null });
    w.beiAbmeldung({ fenster: t, art: null });
    t.history.replaceState(null, "", "/plan/kw45-2026");             // un dernier rendu de la coque
    expect(w.beiAnmeldung("u1", { fenster: t, art: null })).toBe(true);
    expect(t.pfad).toBe("/");
  });
});

describe("startAnsicht · ANTI-BOUCLE (chargements et montages successifs)", () => {
  it("50 cycles démarrage → montage → navigation → rechargement : toujours l'accueil, 0 rechargement provoqué", () => {
    const t = onglet("/plan/kw45-2026/kasten-3");
    const vues = [];
    for (let i = 0; i < 50; i++) {
      const w = startWaechter();                          // une page neuve
      const avant = t.replace;
      w.beimStart({ fenster: t, art: null });
      w.beiAnmeldung("u1", { fenster: t, art: null });   // la session reprise
      expect(t.replace - avant).toBeLessThanOrEqual(1);   // au plus UNE redirection par chargement
      vues.push(appMontieren(t, { geheZu: "/bilanz/kw45-2026" }));
      // l'utilisateur (ou la Versionswache) recharge : nouveau tour
    }
    expect(new Set(vues)).toEqual(new Set(["lage"]));
    expect(t.reloads).toBe(0);
    expect(t.replace).toBe(50);
  });
  it("login → vue → Abmelden → login, 20 fois : accueil à chaque connexion, aucune boucle", () => {
    const t = onglet("/");
    const w = startWaechter();
    w.beimStart({ fenster: t, art: null });
    for (let i = 0; i < 20; i++) {
      w.beiAnmeldung("u1", { fenster: t, art: null });
      expect(appMontieren(t, { geheZu: "/plan/kw45-2026" })).toBe("lage");
      // App montée plusieurs fois dans la même connexion (Schale, remontage) : la vue reste
      for (let k = 0; k < 3; k++) { w.beiAnmeldung("u1", { fenster: t, art: null }); expect(t.pfad).toBe("/plan/kw45-2026"); }
      w.beiAbmeldung({ fenster: t, art: null });
      expect(t.pfad).toBe("/");
    }
    expect(t.reloads).toBe(0);
    expect(t.push).toBe(20);                              // seuls les gestes de l'utilisateur écrivent l'historique
  });
  it("avec la Versionswache et neuladung : au plus un rechargement par minute, chaque page sur l'accueil", () => {
    // Pire cas : chaque page trouve le serveur « plus neuf » (cache têtu) et
    // demande à recharger. La marque d'onglet (sessionStorage) borne à 1/min ;
    // startAnsicht n'ajoute RIEN au compte (il ne recharge jamais).
    const t = onglet("/plan/kw45-2026");
    let jetzt = 1_000_000; let reloads = 0;
    for (let i = 0; i < 200; i++) {
      const w = startWaechter();
      w.beimStart({ fenster: t, art: null });
      w.beiAnmeldung("u1", { fenster: t, art: null });
      expect(appMontieren(t)).toBe("lage");
      const letzte = +(t.session.get("josan-versionswache") || 0);
      if (sollNeuLaden(letzte, jetzt)) { t.session.set("josan-versionswache", String(jetzt)); reloads++; }
      jetzt += 1000;                                      // une page par seconde
    }
    expect(reloads).toBeLessThanOrEqual(Math.ceil((200 * 1000) / NEULADUNG_SPERRE_MS) + 1);
    expect(t.reloads).toBe(0);
  });
});

describe("startAnsicht · branchements (le texte des portes)", () => {
  const lire = (p) => readFileSync(resolve(new URL(".", import.meta.url).pathname, "..", p), "utf8");
  it("main.jsx : le démarrage passe par la garde, avant le premier rendu", () => {
    const m = lire("main.jsx");
    expect(m).toMatch(/import \{ startseiteBeimStart \} from "\.\/lib\/startAnsicht\.js"/);
    // ④ (A ak5u, 09.11.2026) : le premier rendu passe par eineWurzel (une seule racine, même sous HMR)
    expect(m.indexOf("eineWurzel(document")).toBeGreaterThan(-1);
    expect(m.indexOf("startseiteBeimStart();")).toBeLessThan(m.indexOf("eineWurzel(document"));
  });
  it("AuthGate : une connexion avant le montage de l'app, trois sorties", () => {
    const a = lire("AuthGate.jsx");
    expect(a).toMatch(/startseiteBeiAnmeldung\(profile\.id\);[^\n]*const Einstieg =/);
    expect((a.match(/startseiteBeiAbmeldung\(\);/g) || []).length).toBe(4);   // SIGNED_OUT, session tombée, Abmelden, garde de démarrage (lib/startWache.js)
  });
  it("le module ne recharge jamais et n'écrit jamais d'historique neuf", () => {
    const s = lire("lib/startAnsicht.js").replace(/\/\/.*$/gm, "");
    expect(s).not.toMatch(/reload\s*\(|pushState|location\.(href|assign|replace)\s*[=(]|useEffect/);
  });
});
