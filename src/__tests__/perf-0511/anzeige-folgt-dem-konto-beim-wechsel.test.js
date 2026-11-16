// ============================================================
//  PERF 05.11 · S2, DÉFAUT (c) — DÉCONNEXION PUIS RECONNEXION DANS LE MÊME
//  ONGLET : LE COMPTE B VOYAIT LE THÈME ET LA TAILLE DU COMPTE A.
//
//  `applyUi` (App.jsx) pose `data-theme`, `data-fs`, puis `schriftAnwenden`
//  (`--fs-*`, `--s-*`, `--jf`, `data-fs-prozent`, `data-schrift`) sur <html>.
//  Au départ de A rien ne les retire — et c'est voulu : « à la porte, on
//  n'éteint pas la lumière » (lib/geraete-konto.js). Mais à l'arrivée de B,
//  la première pose attendait `vorab.ui()`, un aller-retour réseau plus loin :
//  pendant ce temps B voyait l'écran de A.
//
//  Ce banc joue le VRAI geste des deux fichiers, pas une copie : le corps
//  d'`applyUi` est lu dans App.jsx, et l'instruction de l'arrivée d'une
//  session est lue dans AuthGate.jsx (`onAuthStateChange`), puis exécutés
//  sur une fausse racine. Sans jsdom.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const APP = readFileSync(join(RACINE, "src", "legacy", "App.jsx"), "utf8");
const GATE = readFileSync(join(RACINE, "src", "AuthGate.jsx"), "utf8");

// Le corps d'`applyUi`, tel qu'App.jsx l'écrit.
const APPLY_SRC = (APP.match(/function applyUi\(u\)\{[\s\S]*?schriftAnwenden\(r,u\);\}/) || [])[0];
// L'instruction de l'arrivée d'une session, telle qu'AuthGate.jsx l'écrit
// (la ligne de `kontoMelden(kontoVonSitzung(s))`, commentaire retiré).
const ANKUNFT_SRC = ((GATE.split("\n").find((l) => l.includes("kontoMelden(kontoVonSitzung(s));")) || "")
  .split("   //")[0]).trim();

function magasin() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    brut: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
  };
}
function fausseRacine() {
  const props = {};
  return { dataset: {}, style: { props, setProperty: (k, v) => { props[k] = v; } } };
}

let ui, racine, konto, LOCAL, applyUi, ankunft, mm;
beforeEach(async () => {
  vi.resetModules();
  LOCAL = magasin(); konto = null; racine = fausseRacine();
  // Le seuil téléphone (max-width:640px), avec son écoute, rejouable à la main.
  mm = { matches: false, hoerer: [] };
  const mq = { get matches() { return mm.matches; }, addEventListener: (_t, f) => { mm.hoerer.push(f); } };
  vi.stubGlobal("matchMedia", () => mq);
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("window", { localStorage: LOCAL, storage: { kontoId: () => konto } });
  vi.stubGlobal("document", { documentElement: racine });
  ui = await import("../../lib/ui-schrift.js");
  applyUi = new Function("document", "schriftAnwenden", `${APPLY_SRC}\nreturn applyUi;`)(globalThis.document, ui.schriftAnwenden);
  // App.jsx déclare son geste de pose à son chargement (quand il le fait).
  if (/anzeigeAnwenderMelden\(applyUi\)/.test(APP) && ui.anzeigeAnwenderMelden) ui.anzeigeAnwenderMelden(applyUi);
  const noop = () => {};
  ankunft = (s) => new Function("s", "kontoMelden", "cacheIdentitaet", "kontoVonSitzung", "anzeigeBeiKontowechsel", ANKUNFT_SRC)(
    s, noop, noop, (x) => (x && x.user && x.user.id) || null, ui.anzeigeBeiKontowechsel || noop);
});
afterEach(() => { vi.unstubAllGlobals(); });

// A se connecte, choisit sombre / 140 % / une autre police, l'app le pose.
function aSombreGrand(std = {}) {
  konto = "konto-a";
  ui.lokaleAnzeigeSchreiben({ theme: "dunkel", fsProzent: 140, schrift: "serif" });
  applyUi(ui.mitLokalerAnzeige({ standard: std }));
  expect(racine.dataset.theme).toBe("dark");
  expect(racine.dataset.fs).toBe("big");
  expect(racine.dataset.fsProzent).toBe("140");
}
const abmelden = () => { konto = null; ankunft(null); };
const anmelden = (id) => { konto = id; ankunft({ user: { id } }); };

describe("PERF 05.11 · S2 (c) — l'affichage suit le compte qui arrive, dès son arrivée", () => {
  it("le banc lit bien les deux gestes réels", () => {
    expect(APPLY_SRC, "applyUi introuvable dans App.jsx").toBeTruthy();
    expect(ANKUNFT_SRC, "arrivée de session introuvable dans AuthGate.jsx").toContain("kontoMelden(kontoVonSitzung(s));");
  });

  it("① A sombre/140 % → départ → B (rien choisi) : <html> n'a plus rien de A dès la connexion", () => {
    aSombreGrand();
    const avantB = { ...racine.style.props };
    abmelden();
    // À la porte : la lumière reste (geraete-konto.js) — rien n'est retiré.
    expect(racine.dataset.theme).toBe("dark");
    anmelden("konto-b");
    // Avant tout aller-retour réseau (`vorab.ui()` n'a pas encore répondu) :
    expect(racine.dataset.theme).toBe("light");
    expect(racine.dataset.fs).toBe("norm");
    expect(racine.dataset.fsProzent).toBe("100");
    expect(racine.dataset.schrift).toBe("standard");
    expect(racine.style.props["--fs-md"]).not.toBe(avantB["--fs-md"]);
    expect(racine.style.props["--jf"]).not.toBe(avantB["--jf"]);
  });

  it("② B retrouve SON choix garé sur ce poste ; celui de A reste garé sous A, rien n'est mélangé", () => {
    konto = "konto-b";
    ui.lokaleAnzeigeSchreiben({ theme: "hell", fsProzent: 90 });
    konto = "konto-a";
    aSombreGrand();
    abmelden();
    anmelden("konto-b");
    expect(racine.dataset.theme).toBe("light");
    expect(racine.dataset.fsProzent).toBe("90");
    const brut = LOCAL.brut("josan:anzeige");
    expect(brut["#konto"]).toBe("konto-b");
    expect(brut.theme).toBe("hell");
    expect(brut["#konten"]["konto-a"]).toMatchObject({ theme: "dunkel", fsProzent: 140 });
  });

  it("③ aucun standard n'est repris de A (il pouvait n'être pas enregistré) ; `vorab.ui()` apporte l'enregistré", () => {
    aSombreGrand({ fsProzent: 160 });   // l'administrateur A vient de poser 160 % sans l'avoir enregistré
    abmelden();
    anmelden("konto-b");
    expect(racine.dataset.theme).toBe("light");
    expect(racine.dataset.fsProzent).toBe("100");
    // Puis la première pose d'App.jsx (l.1635) avec le standard ENREGISTRÉ :
    applyUi(ui.mitLokalerAnzeige({ standard: { fsProzent: 110 } }));
    expect(racine.dataset.fsProzent).toBe("110");
  });

  it("④ le même compte qui revient, un jeton rafraîchi, un départ : rien ne bouge", () => {
    aSombreGrand();
    abmelden();
    anmelden("konto-a");
    anmelden("konto-a");
    expect(racine.dataset.theme).toBe("dark");
    expect(racine.dataset.fsProzent).toBe("140");
    expect(ui.anzeigeBeiKontowechsel("konto-a")).toBe(false);
  });

  it("⑤ la fenêtre franchit 640 px sur l'écran de connexion (entre départ et arrivée) : B ne voit pas A", () => {
    aSombreGrand();
    abmelden();
    expect(mm.hoerer.length, "l'écoute du seuil téléphone est posée").toBe(1);
    mm.matches = true; mm.hoerer.forEach((f) => f());   // passage sous 640 px, aucun compte connecté
    mm.matches = false; mm.hoerer.forEach((f) => f());  // et retour
    expect(racine.dataset.fsProzent).toBe("140");        // l'écoute repose le même réglage : la lumière reste
    anmelden("konto-b");
    expect(racine.dataset.theme).toBe("light");
    expect(racine.dataset.fsProzent).toBe("100");
    expect(racine.dataset.schrift).toBe("standard");
  });

  it("⑥ une pose faite sans compte n'efface pas le propriétaire de l'affichage", () => {
    aSombreGrand();
    abmelden();
    ui.schriftAnwenden(racine, ui.mitLokalerAnzeige({}));   // kontoAktuell() vaut null ici
    anmelden("konto-b");
    expect(racine.dataset.theme).toBe("light");
    expect(racine.dataset.fsProzent).toBe("100");
  });

  it("⑦ MA-App (App.jsx préchargé, <html> sans affichage posé) : un changement de compte ne pose rien", () => {
    konto = "konto-a"; ankunft({ user: { id: "konto-a" } });
    konto = "konto-b";
    ui.lokaleAnzeigeSchreiben({ theme: "dunkel", fsProzent: 140 });
    abmelden();
    anmelden("konto-b");
    expect(racine.dataset.theme).toBeUndefined();
    expect(racine.dataset.fsProzent).toBeUndefined();
    expect(Object.keys(racine.style.props)).toHaveLength(0);
  });

  it("⑧ rafraîchissement de jeton de B après sa pose : rien ne repeint", () => {
    aSombreGrand();
    abmelden();
    anmelden("konto-b");
    const vu = applyUi;
    let poses = 0;
    ui.anzeigeAnwenderMelden((u) => { poses++; vu(u); });
    anmelden("konto-b");   // TOKEN_REFRESHED : même compte
    expect(poses).toBe(0);
    expect(racine.dataset.theme).toBe("light");
  });

  it("⑨ un localStorage qui lève ne coûte pas l'arrivée, et B ne voit pas A (défaut de la maison)", () => {
    aSombreGrand();
    abmelden();
    const panne = { get length() { throw new Error("bloqué"); }, key() { throw new Error("bloqué"); },
      getItem() { throw new Error("bloqué"); }, setItem() { throw new Error("bloqué"); }, removeItem() { throw new Error("bloqué"); } };
    vi.stubGlobal("localStorage", panne);
    window.localStorage = panne;
    expect(() => anmelden("konto-b")).not.toThrow();
    expect(racine.dataset.theme).toBe("light");
    expect(racine.dataset.fsProzent).toBe("100");
  });
});
