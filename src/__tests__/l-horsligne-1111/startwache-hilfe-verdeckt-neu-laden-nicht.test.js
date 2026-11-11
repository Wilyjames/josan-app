// ============================================================
//  11.11.2026 (poste A.l-horsligne, revue de lib/startWache.js) — mesuré au
//  navigateur local, téléphone 390×667 et 360×560 : le bandeau d'aide de la
//  garde (« Der Start hängt? … Abmelden », fixé en bas, 135 px de haut)
//  RECOUVRE le bouton « Neu laden » de l'écran de démarrage (boîte 373–536,
//  bandeau à partir de 516). Le seul bouton encore visible est « Abmelden » :
//  on pousse l'utilisateur dehors alors que « Neu laden » aurait suffi.
//  À 820 et 1440 : pas de recouvrement.
//
//  LA RÈGLE : le bandeau ne couvre jamais un bouton de l'écran de démarrage.
//  S'il en touche un, il monte en haut de l'écran (il n'y couvre que le logo).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { hilfeVerdeckt, hilfeZeigen } from "../../lib/startWache.js";

afterEach(() => { vi.useRealTimers(); });

describe("règle pure : le bandeau touche-t-il un bouton ?", () => {
  const banner = { left: 16, right: 374, top: 516, bottom: 651 };
  it("mesure du téléphone 390×667 : « Neu laden » (492–536) est sous le bandeau", () => {
    expect(hilfeVerdeckt(banner, [{ left: 139, right: 251, top: 492, bottom: 536 }])).toBe(true);
  });
  it("tablette / bureau : le bouton est au-dessus, rien n'est couvert", () => {
    expect(hilfeVerdeckt({ left: 200, right: 620, top: 1052, bottom: 1165 }, [{ left: 350, right: 470, top: 749, bottom: 793 }])).toBe(false);
  });
  it("aucun bouton, mesures absentes ou vides (élément caché) : rien n'est couvert", () => {
    expect(hilfeVerdeckt(banner, [])).toBe(false);
    expect(hilfeVerdeckt(null, [banner])).toBe(false);
    expect(hilfeVerdeckt(banner, [null, { left: 0, right: 0, top: 0, bottom: 0 }])).toBe(false);
  });
});

function doc({ knopf }) {
  const el = (rect) => ({ attrs: {}, kinder: [], parentNode: null, style: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {}, appendChild(c) { this.kinder.push(c); c.parentNode = this; }, removeChild(c) { this.kinder = this.kinder.filter((x) => x !== c); c.parentNode = null; }, getBoundingClientRect: () => rect() });
  const d = { boot: true, bootKnopf: knopf };
  let box = null;
  d.createElement = () => {
    const e = el(() => (e.attrs["data-anker"] === "start.wache" ? (e.style.top ? { left: 16, right: 374, top: 16, bottom: 151 } : { left: 16, right: 374, top: 516, bottom: 651 }) : { left: 0, right: 0, top: 0, bottom: 0 }));
    return e;
  };
  d.body = el(() => ({}));
  const anhaengen = d.body.appendChild.bind(d.body);
  d.body.appendChild = (c) => { box = c; anhaengen(c); };
  d.querySelector = (s) => (s.includes("start.wache") ? (box && box.parentNode ? box : null) : d.boot ? {} : null);
  d.querySelectorAll = () => (d.bootKnopf ? [{ getBoundingClientRect: () => d.bootKnopf }] : []);
  d.box = () => box;
  return d;
}

describe("hilfeZeigen : le bandeau s'écarte du bouton de l'écran de démarrage", () => {
  it("le bouton est déjà là, sous le bandeau : le bandeau est posé en haut", () => {
    const d = doc({ knopf: { left: 139, right: 251, top: 492, bottom: 536 } });
    const weg = hilfeZeigen(d, {});
    expect(d.box().style.top).toBe("16px");
    expect(d.box().style.bottom).toBe("auto");
    weg();
  });
  it("le bouton arrive APRÈS le bandeau (« Das Laden dauert zu lange » à +10 s) : il s'écarte au battement suivant", () => {
    vi.useFakeTimers();
    const d = doc({ knopf: null });
    const weg = hilfeZeigen(d, {});
    expect(d.box().style.top || "").toBe("");
    d.bootKnopf = { left: 139, right: 251, top: 492, bottom: 536 };
    vi.advanceTimersByTime(1100);
    expect(d.box().style.top).toBe("16px");
    weg();
  });
  it("rien n'est couvert : le bandeau reste en bas", () => {
    const d = doc({ knopf: { left: 350, right: 470, top: 100, bottom: 144 } });
    const weg = hilfeZeigen(d, {});
    expect(d.box().style.top || "").toBe("");
    weg();
  });
});
