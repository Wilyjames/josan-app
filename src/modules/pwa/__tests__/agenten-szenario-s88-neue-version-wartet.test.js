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
  beobachteEingaben,
  eingabeBeginnt,
  eingabeEndet,
  eingabeImDom,
  eingabeLaeuft,
  eingabenVergessen,
  saisieLaeuftIrgendwo,
} from "../neue-version.js";
import { installiereChunkNeuladung } from "../../../lib/neuladung.js";

// `public/sw.js` se lit relativement à CE fichier (import.meta) : ni
// `__dirname` ni `process` n'existent dans le monde « browser » d'ESLint.
const SW_DATEI = new URL("../../../../public/sw.js", import.meta.url);
const APP_DATEI = new URL("../../../legacy/App.jsx", import.meta.url);

beforeEach(() => eingabenVergessen());
afterEach(() => eingabenVergessen());

describe("Décision du 06.09 · la mise à jour prend la main automatiquement", () => {
  it("public/sw.js active le nouveau worker dès son installation", () => {
    const src = fs.readFileSync(SW_DATEI, "utf8");
    const install = src.slice(src.indexOf('addEventListener("install"'));
    const fin = install.indexOf('addEventListener("activate"');
    expect(fin).toBeGreaterThan(0);
    expect(install.slice(0, fin)).toContain("await self.skipWaiting();");
  });

  it("l'activation PRÉVIENT les fenêtres ouvertes (pas une première installation) ; la page se recharge après la saisie — 14.10.2026", () => {
    const src = fs.readFileSync(SW_DATEI, "utf8");
    expect(src).toContain('const istUpdate = !!self.registration.active;');
    expect(src).toContain('await c.put(UPDATE_MARKER, new Response(istUpdate ? "1" : "0"));');
    expect(src).toContain('if (istUpdate) {');
    // 14.10.2026, le propriétaire : « quand on fait un update pendant que quelqu'un travaille, ça le déconnecte ».
    expect(src, "le worker ne recharge plus personne sous les doigts").not.toContain("client.navigate(");
    expect(src).toContain('client.postMessage({ typ: "neue-version", build: BUILD })');
    const main = fs.readFileSync(new URL("../../../main.jsx", import.meta.url), "utf8");
    expect(main, "la page écoute l'annonce").toContain('e.data.typ !== "neue-version"');
    expect(main, "et se recharge seulement après la saisie").toContain("nachDerEingabe(() => saisieLaeuftIrgendwo(), () => window.location.reload())");
  });

  it("l'application ne monte plus de bannière ni de bouton de confirmation", () => {
    const src = fs.readFileSync(APP_DATEI, "utf8");
    expect(src).not.toContain("NeueVersionBanner");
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
    // R3.4 · 27.10.2026 (U6) : l'erreur N'EST PLUS empêchée pendant la saisie.
    // L'empêcher ne protégeait rien : Vite résout alors l'import à `undefined`
    // et l'écran tombait sans être reconnu (r34-u6-chunk-nach-deploy). L'erreur
    // vraie passe à la barrière, qui attend la fin de la saisie pour recharger.
    expect(stop).not.toHaveBeenCalled();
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
