// ============================================================
//  H6 · LE DÉMARRAGE DU SALARIÉ — PERF, train 41 (14.11.2026).
//  W2-k 01-B1 c (audit 30.10.2026) : les trois chunks de « Heute » et les têtes
//  de son catalogue partaient au milieu du démarrage, alors que le démarrage EST
//  le plan depuis le point 21. Sous EIN ils attendent que le salarié soit debout.
//  Interrupteur `perf:ma_heute_wartet`, AUS par défaut : sous AUS, tout part
//  comme avant. Pas de DOM ici : on pose un `window` et un `document` de banc.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { wennMaSteht, MA_HEUTE_SCHALTER } from "../../lib/maStartPlan.js";
import { perfStartLeserSetzen, perfSchalterAn } from "../../lib/imLeerlauf.js";

const tick = () => new Promise((r) => setTimeout(r, 0));
let urWindow, urDocument;

/** Un document de banc : les onglets MA debout ou non, un écran de démarrage ou non. */
function buehne({ tabbar = false, boot = false } = {}) {
  const beobachter = [];
  const doc = {
    _tabbar: tabbar, _boot: boot,
    querySelector: (s) => {
      if (s === '[data-anker="ma-tabbar"]') return doc._tabbar ? {} : null;
      if (s === ".boot") return doc._boot ? {} : null;
      return null;
    },
    querySelectorAll: () => [],   // `planFokusScharf` cherche les cartes du plan : aucune ici
    body: {}, documentElement: {},
  };
  globalThis.document = doc;
  // `planFokusScharf` (lib/maStartPlan.js) écoute aussi les gestes : sans ces deux
  // fonctions, il lève — trouvé en écrivant les cas ⑨ et ⑩.
  const gesten = [];
  globalThis.window = {
    document: doc,
    addEventListener: (n2, cb) => gesten.push([n2, cb]),
    removeEventListener: () => {},
    MutationObserver: class { constructor(cb) { beobachter.push(cb); } observe() {} disconnect() { this.aus = true; } },
  };
  return { doc, gesten, ruehren: () => { for (const cb of beobachter) cb(); } };
}

beforeEach(() => { urWindow = globalThis.window; urDocument = globalThis.document; perfStartLeserSetzen(null); });
afterEach(() => { globalThis.window = urWindow; globalThis.document = urDocument; perfStartLeserSetzen(null); vi.useRealTimers(); });

describe("H6 · wennMaSteht", () => {
  it("① les onglets sont déjà debout : l'appel part tout de suite, sans observateur", () => {
    buehne({ tabbar: true });
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: globalThis.window }), "rien à attendre").toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("② les onglets ne sont pas là : rien ne part ; ils arrivent → l'appel suit", async () => {
    const { doc, ruehren } = buehne({ tabbar: false });
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: globalThis.window })).toBe(true);
    await tick();
    expect(fn, "tant que le salarié n'est pas debout, rien").not.toHaveBeenCalled();
    doc._tabbar = true; ruehren();
    await tick();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("③ les onglets sont là MAIS un écran de démarrage reste : on attend encore", async () => {
    const { doc, ruehren } = buehne({ tabbar: true, boot: true });
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: globalThis.window })).toBe(true);
    await tick();
    expect(fn, "l'écran de démarrage est encore là").not.toHaveBeenCalled();
    doc._boot = false; ruehren();
    await tick();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("④ une seule fois, même si le document remue plusieurs fois", async () => {
    const { doc, ruehren } = buehne({ tabbar: false });
    const fn = vi.fn();
    wennMaSteht(fn, { win: globalThis.window });
    doc._tabbar = true; ruehren(); ruehren(); ruehren();
    await tick();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("⑤ si le salarié ne se lève jamais, l'appel part quand même au plus tard (30 s)", async () => {
    vi.useFakeTimers();
    buehne({ tabbar: false });
    const fn = vi.fn();
    wennMaSteht(fn, { win: globalThis.window, spaetestens: 30000 });
    vi.advanceTimersByTime(29999);
    expect(fn, "avant la limite, rien").not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    await vi.runAllTimersAsync();
    expect(fn, "la limite est une sécurité : le travail n'est jamais perdu").toHaveBeenCalledTimes(1);
  });

  it("⑥ sans MutationObserver (ou hors navigateur), l'appel part tout de suite", () => {
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: null })).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
    const fn2 = vi.fn();
    expect(wennMaSteht(fn2, { win: { document: { querySelector: () => null } } })).toBe(false);
    expect(fn2).toHaveBeenCalledTimes(1);
  });
});

describe("H6 · l'interrupteur", () => {
  it("⑦ AUS par défaut, et seul « vrai » l'allume", () => {
    expect(MA_HEUTE_SCHALTER).toBe("perf:ma_heute_wartet");
    expect(perfSchalterAn(MA_HEUTE_SCHALTER)).toBe(false);
    perfStartLeserSetzen(() => "an");
    expect(perfSchalterAn(MA_HEUTE_SCHALTER), "une valeur de carte ne suffit pas").toBe(false);
    perfStartLeserSetzen(() => true);
    expect(perfSchalterAn(MA_HEUTE_SCHALTER)).toBe(true);
  });

  it("⑧ un seul lecteur sert tous les perf:* : il reçoit le nom demandé", () => {
    const leser = vi.fn(() => true);
    perfStartLeserSetzen(leser);
    perfSchalterAn(MA_HEUTE_SCHALTER);
    expect(leser).toHaveBeenCalledWith("perf:ma_heute_wartet");
  });
});

describe("H6 · maStartVorladen : AUS comme avant, EIN attend", () => {
  // Le module garde un drapeau « une seule fois » : on le recharge à chaque cas.
  // `vi.resetModules()` donne une copie NEUVE de tout le graphe, imLeerlauf.js
  // compris : un lecteur posé AVANT ne serait pas celui que le code lit. On pose
  // donc l'interrupteur sur la copie neuve. (Trouvé en écrivant le cas ⑩ : les
  // chunks partaient sous EIN parce que l'EIN était posé sur l'ancienne copie.)
  const frisch = async ({ ein = false } = {}) => {
    vi.resetModules();
    const plan = await import("../../lib/maStartPlan.js");
    plan._maStartPlanVergessen();   // la veille du plan est un état de module : on repart propre
    const leer = await import("../../lib/imLeerlauf.js");
    leer.perfStartLeserSetzen(ein ? () => true : null);
    return import("../../lib/maStartVorladen.js");
  };

  it("⑨ AUS : les chunks et le catalogue partent tout de suite, même sans onglets", async () => {
    buehne({ tabbar: false });
    globalThis.window.history = { state: null, replaceState: () => {} };
    globalThis.window.location = { pathname: "/ma/plan" };
    const { maStartVorladen } = await frisch();
    const lade = vi.fn(() => Promise.resolve({}));
    expect(maStartVorladen("mitarbeiter", lade)).toBe(true);
    await tick();
    expect(lade, "sous AUS, rien n'attend").toHaveBeenCalledTimes(3);
  });

  it("⑩ EIN et démarrage SUR LE PLAN : rien ne part avant que le salarié soit debout", async () => {
    const { doc, ruehren } = buehne({ tabbar: false });
    globalThis.window.history = { state: null, replaceState: () => {} };
    globalThis.window.location = { pathname: "/" };   // maStartPlan renvoie true : il mène au plan
    const { maStartVorladen } = await frisch({ ein: true });
    const lade = vi.fn(() => Promise.resolve({}));
    expect(maStartVorladen("mitarbeiter", lade)).toBe(true);
    await tick();
    expect(lade, "le démarrage est le plan : ces chunks attendent").not.toHaveBeenCalled();
    doc._tabbar = true; ruehren();
    await tick();
    expect(lade, "debout → ils suivent").toHaveBeenCalledTimes(3);
  });

  it("⑪ EIN mais lien profond (le salarié ne démarre PAS sur le plan) : rien n'attend", async () => {
    buehne({ tabbar: false });
    globalThis.window.history = { state: null, replaceState: () => {} };
    globalThis.window.location = { pathname: "/ma/profil/dokumente/tief" };   // route inconnue → maStartPlan false
    const { maStartVorladen } = await frisch({ ein: true });
    const lade = vi.fn(() => Promise.resolve({}));
    expect(maStartVorladen("mitarbeiter", lade)).toBe(true);
    await tick();
    expect(lade, "pas de plan, pas d'attente").toHaveBeenCalledTimes(3);
  });

  it("⑫ une autre rôle que « mitarbeiter » ne déclenche rien, AUS comme EIN", async () => {
    buehne({ tabbar: false });
    globalThis.window.history = { state: null, replaceState: () => {} };
    globalThis.window.location = { pathname: "/" };
    const { maStartVorladen } = await frisch({ ein: true });
    const lade = vi.fn(() => Promise.resolve({}));
    expect(maStartVorladen("dispo", lade)).toBe(false);
    await tick();
    expect(lade).not.toHaveBeenCalled();
  });
});
