// ============================================================
//  02.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « l update de l app doit se faire
//  automatiquement.. ce n est pas nécessaire que quelqu un l accepte ».
//
//  Les deux cas qui attendaient encore un clic se font seuls : la saisie fait
//  ATTENDRE la mise à jour, elle ne la bloque plus ; un rechargement récent se
//  rattrape UNE fois, jamais en boucle. Un banc n est pas un navigateur : les
//  horloges et la fenêtre sont des doublures.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachDerEingabe } from "../updateOhneKlick.js";
import { installiereChunkNeuladung } from "../neuladung.js";

function uhr() {
  const jobs = new Map(); let n = 0;
  return {
    takt: (fn) => { n += 1; jobs.set(n, fn); return n; },
    stopp: (id) => { jobs.delete(id); },
    tick: () => { for (const fn of [...jobs.values()]) fn(); },
    offen: () => jobs.size,
  };
}

describe("la mise à jour attend la fin de la saisie, puis part seule", () => {
  it("rien ne part tant qu on tape, et UNE fois quand on a fini", () => {
    const u = uhr(); let tippt = true; let fait = 0;
    nachDerEingabe(() => tippt, () => { fait += 1; }, u);
    u.tick(); u.tick();
    expect(fait).toBe(0);
    tippt = false;
    u.tick(); u.tick();
    expect(fait).toBe(1);
    expect(u.offen(), "l attente s arrête d elle-même").toBe(0);
  });

  it("une attente annulée ne part jamais", () => {
    const u = uhr(); let fait = 0;
    const stop = nachDerEingabe(() => false, () => { fait += 1; }, u);
    stop(); u.tick();
    expect(fait).toBe(0);
  });
});

describe("le rechargement après un déploiement ne demande plus de clic", () => {
  function fenster() {
    const lauscher = {}; const jobs = new Map(); let n = 0; let neu = 0;
    return {
      addEventListener: (t, fn) => { lauscher[t] = fn; },
      setInterval: (fn) => { n += 1; jobs.set(n, fn); return n; },
      clearInterval: (id) => jobs.delete(id),
      location: { reload: () => { neu += 1; } },
      feuern: (t) => lauscher[t] && lauscher[t]({ preventDefault() {} }),
      tick: () => { for (const fn of [...jobs.values()]) fn(); },
      neu: () => neu,
    };
  }
  const speicher = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };

  it("pendant une saisie, il attend ; la saisie finie, il recharge SEUL", () => {
    const f = fenster(); let tippt = true;
    installiereChunkNeuladung({ fenster: f, speicher: speicher(), laeuftEingabe: () => tippt });
    f.feuern("vite:preloadError");
    expect(f.neu(), "la saisie passe avant").toBe(0);
    f.tick();
    expect(f.neu()).toBe(0);
    tippt = false;
    f.tick();
    expect(f.neu(), "personne n a cliqué").toBe(1);
  });

  it("deux erreurs pendant la même saisie n ouvrent qu UNE attente", () => {
    const f = fenster(); let tippt = true;
    installiereChunkNeuladung({ fenster: f, speicher: speicher(), laeuftEingabe: () => tippt });
    f.feuern("vite:preloadError"); f.feuern("vite:preloadError");
    tippt = false; f.tick(); f.tick();
    expect(f.neu()).toBe(1);
  });

  it("sans saisie, il recharge tout de suite, comme avant", () => {
    const f = fenster();
    installiereChunkNeuladung({ fenster: f, speicher: speicher(), laeuftEingabe: () => false });
    f.feuern("vite:preloadError");
    expect(f.neu()).toBe(1);
  });
});

describe("une attente ouverte ne recharge pas une seconde fois", () => {
  it("la saisie finie, une nouvelle erreur recharge UNE fois et ferme l attente", () => {
    const lauscher = {}; const jobs = new Map(); let n = 0; let neu = 0; let tippt = true;
    const m = {};
    const f = {
      addEventListener: (t, fn) => { lauscher[t] = fn; },
      setInterval: (fn) => { n += 1; jobs.set(n, fn); return n; },
      clearInterval: (id) => jobs.delete(id),
      location: { reload: () => { neu += 1; } },
    };
    installiereChunkNeuladung({ fenster: f, speicher: { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } },
      laeuftEingabe: () => tippt });
    lauscher["vite:preloadError"]({ preventDefault() {} });
    tippt = false;
    lauscher["vite:preloadError"]({ preventDefault() {} });
    expect(neu).toBe(1);
    expect(jobs.size, "l attente est fermée").toBe(0);
  });
});
