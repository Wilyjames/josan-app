// ============================================================
//  S88 — « Der Service Worker wechselt den Boden unter der Hand ».
//
//  Ce que le scénario exige, mot pour mot :
//   · « Le Service Worker en installe la version, mais ne prend pas la
//     main tant qu'une saisie est en cours » ;
//   · « le bandeau "Nouvelle version disponible" apparaît » à 16:03 ;
//   · « il termine, envoie le LN, PUIS accepte la mise à jour » ;
//   · signature d'échec n°1 : « la saisie d'Andrei effacée par le
//     rechargement (3 champs perdus) ».
//
//  Ce banc mesure les quatre. Il lit AUSSI `public/sw.js` : le défaut
//  mesuré le 04.09 était une ligne de ce fichier-là (`skipWaiting()` dans
//  `install`), et un banc qui ne regarde que le module JavaScript
//  laisserait cette ligne revenir sans un mot.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import {
  UEBERNAHME_WORT,
  bannerZustand,
  beobachteEingaben,
  beobachteNeueVersion,
  darfUebernehmen,
  eingabeBeginnt,
  eingabeEndet,
  eingabeImDom,
  eingabeLaeuft,
  eingabenVergessen,
  saisieLaeuftIrgendwo,
  uebernahmeAusloesen,
  versionWartet,
} from "../neue-version.js";
import { installiereChunkNeuladung } from "../../../lib/neuladung.js";

// `public/sw.js` se lit relativement à CE fichier (import.meta) : ni
// `__dirname` ni `process` n'existent dans le monde « browser » d'ESLint.
const SW_DATEI = new URL("../../../../public/sw.js", import.meta.url);

beforeEach(() => eingabenVergessen());
afterEach(() => eingabenVergessen());

describe("S88 · le Service Worker ne prend pas la main sous les doigts", () => {
  it("public/sw.js n'appelle plus skipWaiting() dans install", () => {
    const src = fs.readFileSync(SW_DATEI, "utf8");
    const install = src.slice(src.indexOf('addEventListener("install"'));
    const fin = install.indexOf('addEventListener("activate"');
    expect(fin).toBeGreaterThan(0);
    expect(install.slice(0, fin)).not.toMatch(/skipWaiting/);
  });

  it("public/sw.js n'accepte la bascule QUE sur le mot du bandeau", () => {
    const src = fs.readFileSync(SW_DATEI, "utf8");
    // Un seul APPEL dans tout le fichier — les lignes de commentaire sont
    // retirées d'abord : c'est le code qui se compte, pas la prose qui
    // raconte le défaut réparé.
    const code = src.split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(code.match(/self\.skipWaiting\(\)/g) || []).toHaveLength(1);
    expect(src).toMatch(new RegExp(`e\\.data === "${UEBERNAHME_WORT}"[^\\n]*skipWaiting`));
  });

  it("darfUebernehmen : jamais pendant une saisie, jamais sans le mot", () => {
    expect(darfUebernehmen({ wartend: true, angenommen: true, eingabe: false })).toBe(true);
    expect(darfUebernehmen({ wartend: true, angenommen: true, eingabe: true })).toBe(false);
    expect(darfUebernehmen({ wartend: true, angenommen: false, eingabe: false })).toBe(false);
    expect(darfUebernehmen({ wartend: false, angenommen: true, eingabe: false })).toBe(false);
    expect(darfUebernehmen()).toBe(false);
  });
});

describe("S88 · le bandeau dit les trois états, et pas un de plus", () => {
  it("rien tant qu'aucune version n'attend", () => {
    expect(bannerZustand({ wartend: false })).toBe("");
  });
  it("16:03 — il s'annonce pendant la saisie, sans rien toucher", () => {
    expect(bannerZustand({ wartend: true, eingabe: true })).toBe("angeboten");
  });
  it("accepté PENDANT la saisie : vorgemerkt, il attend et il le dit", () => {
    expect(bannerZustand({ wartend: true, angenommen: true, eingabe: true })).toBe("vorgemerkt");
  });
  it("16:05 — la saisie finie, la bascule part toute seule", () => {
    expect(bannerZustand({ wartend: true, angenommen: true, eingabe: false })).toBe("uebernimmt");
  });
  it("« Später » le retire sans annuler la version", () => {
    expect(bannerZustand({ wartend: true, verworfen: true })).toBe("");
  });
});

describe("S88 · le registre des saisies", () => {
  it("déclarer, relâcher, et prévenir les abonnés", () => {
    const vu = [];
    const ab = beobachteEingaben((x) => vu.push(x));
    expect(eingabeLaeuft()).toBe(false);
    const fertig = eingabeBeginnt("ln:sakra:P-MA-03");
    expect(eingabeLaeuft()).toBe(true);
    fertig();
    expect(eingabeLaeuft()).toBe(false);
    expect(vu).toEqual([true, false]);
    ab();
  });

  it("deux écrans qui saisissent : le premier qui finit ne libère pas le second", () => {
    eingabeBeginnt("a");
    eingabeBeginnt("b");
    eingabeEndet("a");
    expect(eingabeLaeuft()).toBe(true);
    eingabeEndet("b");
    expect(eingabeLaeuft()).toBe(false);
  });

  it("un abonné qui lève n'entraîne pas les autres", () => {
    const vu = [];
    const ab1 = beobachteEingaben(() => { throw new Error("tombe"); });
    const ab2 = beobachteEingaben((x) => vu.push(x));
    eingabeBeginnt("c");
    expect(vu).toEqual([true]);
    ab1(); ab2();
  });

  it("eingabeImDom : un champ au focus qui porte du texte EST une saisie", () => {
    const champ = { tagName: "INPUT", type: "text", value: "40,30" };
    expect(eingabeImDom({ activeElement: champ })).toBe(true);
    expect(eingabeImDom({ activeElement: { tagName: "INPUT", type: "text", value: "  " } })).toBe(false);
    // Une case cochée ne se retape pas : elle ne bloque pas un déploiement.
    expect(eingabeImDom({ activeElement: { tagName: "INPUT", type: "checkbox", value: "on" } })).toBe(false);
    expect(eingabeImDom({ activeElement: { tagName: "BUTTON", value: "x" } })).toBe(false);
    expect(eingabeImDom({ activeElement: null })).toBe(false);
    expect(eingabeImDom({})).toBe(false);
  });

  it("saisieLaeuftIrgendwo réunit les deux sources", () => {
    const vide = { activeElement: null };
    expect(saisieLaeuftIrgendwo(vide)).toBe(false);
    const fertig = eingabeBeginnt("d");
    expect(saisieLaeuftIrgendwo(vide)).toBe(true);
    fertig();
    expect(saisieLaeuftIrgendwo({ activeElement: { tagName: "TEXTAREA", value: "Ist-Zeit 10.09 fehlt" } })).toBe(true);
  });
});

describe("S88 · la plomberie du Service Worker", () => {
  it("versionWartet ne voit qu'un worker réellement en attente", () => {
    expect(versionWartet(null)).toBe(null);
    expect(versionWartet({})).toBe(null);
    const w = { postMessage: () => {} };
    expect(versionWartet({ waiting: w })).toBe(w);
  });

  it("uebernahmeAusloesen envoie le mot et ne recharge QU'APRÈS controllerchange", () => {
    const posts = [];
    const reg = { waiting: { postMessage: (m) => posts.push(m) } };
    let ausloeser = null;
    const nav = { serviceWorker: { addEventListener: (typ, fn) => { if (typ === "controllerchange") ausloeser = fn; } } };
    const reloads = [];
    const fenster = { location: { reload: () => reloads.push(1) } };

    expect(uebernahmeAusloesen({ registrierung: reg, nav, fenster })).toBe(true);
    expect(posts).toEqual([UEBERNAHME_WORT]);
    expect(reloads).toHaveLength(0);        // pas avant que le worker ait pris la main
    ausloeser();
    ausloeser();                            // deux fois : un seul rechargement
    expect(reloads).toHaveLength(1);
  });

  it("sans version en attente, rien ne part", () => {
    expect(uebernahmeAusloesen({ registrierung: {}, nav: {}, fenster: {} })).toBe(false);
  });

  it("beobachteNeueVersion prévient quand une version attend déjà", async () => {
    const reg = { waiting: { postMessage: () => {} }, addEventListener: () => {} };
    const nav = { serviceWorker: { getRegistration: () => Promise.resolve(reg) } };
    const vu = [];
    const stop = beobachteNeueVersion({ nav, aufWartend: (r) => vu.push(r) });
    await Promise.resolve(); await Promise.resolve();
    expect(vu).toEqual([reg]);
    stop();
  });

  it("sans Service Worker, le bandeau ne s'annonce jamais", () => {
    const vu = [];
    const stop = beobachteNeueVersion({ nav: {}, aufWartend: (r) => vu.push(r) });
    expect(vu).toHaveLength(0);
    expect(typeof stop).toBe("function");
    stop();
  });
});

describe("S88 · le rechargement automatique n'efface plus la saisie", () => {
  function fenster() {
    let hoerer = null;
    const reloads = [];
    return {
      addEventListener: (typ, fn) => { if (typ === "vite:preloadError") hoerer = fn; },
      location: { reload: () => reloads.push(1) },
      feuere: (e) => hoerer && hoerer(e),
      reloads,
    };
  }
  const lager = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

  it("hors saisie : il recharge, comme avant (n°361)", () => {
    const f = fenster();
    installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => false });
    f.feuere({ preventDefault: vi.fn() });
    expect(f.reloads).toHaveLength(1);
  });

  it("pendant la saisie : AUCUN rechargement — les 3 champs d'Andrei restent", () => {
    const f = fenster();
    const stop = vi.fn();
    installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => true });
    f.feuere({ preventDefault: stop });
    expect(f.reloads).toHaveLength(0);
    // L'erreur est tout de même empêchée de casser le rendu en cours.
    expect(stop).toHaveBeenCalled();
  });

  it("la saisie refusée ne consomme pas la fenêtre : le rechargement reste possible ensuite", () => {
    const f = fenster();
    let besetzt = true;
    installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => besetzt });
    f.feuere({ preventDefault: vi.fn() });
    expect(f.reloads).toHaveLength(0);
    besetzt = false;
    f.feuere({ preventDefault: vi.fn() });
    expect(f.reloads).toHaveLength(1);
  });
});
