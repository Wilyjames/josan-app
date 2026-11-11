// ============================================================
//  11.11.2026 · AUDIT maTabbar — AU CLAVIER, LE MENU DU BUREAU NE REVENAIT PLUS DANS TEAM.
//  Le hotfix du 09.11 retient le menu retiré après un clic (data-ruhig) « jusqu'à ce que la souris le quitte ».
//  Mesuré au navigateur (1280 px, sans souris) : Tab jusqu'à « Team », Entrée → data-ruhig posé, menu à x = −228 ;
//  Tab, Maj+Tab : le focus (visible) court sur des boutons HORS de l'écran, data-ruhig ne tombe jamais (aucune
//  souris ne « quitte » le menu) — la promesse de la feuille (« il revient … au clavier ») était fausse.
//  Correction : le focus qui ARRIVE sur un bouton du menu lève la retenue (le clic, lui, ne déplace pas le focus :
//  « Team » ne retient toujours pas le menu ouvert).
//  Le dépôt n'a pas de DOM : on rend MaNav avec un useState tenu par le banc, et on appelle les VRAIS gestes
//  (onClick, onFocus, onMouseLeave) de l'arbre rendu. Mutant tué : sans onFocus, ② et ③ rougissent.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const etat = { faecher: [], i: 0 };
vi.mock("react", async (echt) => {
  const r = await echt();
  const useState = (anfang) => {
    const k = etat.i++;
    if (!(k in etat.faecher)) etat.faecher[k] = typeof anfang === "function" ? anfang() : anfang;
    return [etat.faecher[k], (v) => { etat.faecher[k] = typeof v === "function" ? v(etat.faecher[k]) : v; }];
  };
  return { ...r, default: { ...r.default, useState }, useState, useEffect: () => {} };
});

const { default: MaNav } = await import("../MaNav.jsx");

const tabs = [];
const zeichne = (tab = "plan") => { etat.i = 0; return MaNav({ tab, setTab: (id) => tabs.push(id), breit: true }); };
const kinder = (el) => [].concat(el.props.children).flat(Infinity).filter(Boolean);
const knoepfe = (aside) => kinder(kinder(aside).find((k) => k.type === "nav"));
const knopf = (aside, id) => knoepfe(aside).find((b) => b.props["data-anker"] === "ma-tab-" + id);
const ruhig = (aside) => aside.props["data-ruhig"] === "";

beforeEach(() => { etat.faecher = []; tabs.length = 0; });

describe("MaNav · bureau, dans Team : la retenue du menu (data-ruhig)", () => {
  it("① le clic (ou Entrée) sur « Team » change d'onglet et RETIENT le menu retiré — décision du 09.11, inchangée", () => {
    let a = zeichne("plan");
    expect(ruhig(a)).toBe(false);
    knopf(a, "chat").props.onClick();
    a = zeichne("chat");
    expect(tabs).toEqual(["chat"]);
    expect(ruhig(a)).toBe(true);
  });

  it("② après Entrée sur « Team », Tab vers l'onglet suivant : le focus arrive dans le menu → la retenue tombe, le menu revient", () => {
    let a = zeichne("plan");
    knopf(a, "chat").props.onClick();               // Entrée sur « Team » : aucun déplacement du focus
    a = zeichne("chat");
    expect(ruhig(a)).toBe(true);
    expect(typeof a.props.onFocus).toBe("function"); // React : onFocus remonte (focusin) depuis les boutons
    a.props.onFocus({ target: {} });                 // Tab → « Tank »
    a = zeichne("chat");
    expect(ruhig(a)).toBe(false);
  });

  it("③ sans souris du tout, on quitte Team au clavier : Entrée (retenu) → Tab (revenu) → Entrée sur « Plan »", () => {
    let a = zeichne("heute");
    knopf(a, "chat").props.onClick();
    a = zeichne("chat");
    a.props.onFocus({ target: {} });
    a = zeichne("chat");
    expect(ruhig(a)).toBe(false);
    knopf(a, "plan").props.onClick();
    expect(tabs).toEqual(["chat", "plan"]);
  });

  it("④ la souris qui quitte le menu lève toujours la retenue (hotfix du 09.11)", () => {
    let a = zeichne("plan");
    knopf(a, "chat").props.onClick();
    a = zeichne("chat");
    a.props.onMouseLeave();
    a = zeichne("chat");
    expect(ruhig(a)).toBe(false);
  });

  it("⑤ l'ordre réel d'un clic de souris (focus PUIS clic) laisse la retenue posée", () => {
    let a = zeichne("plan");
    a.props.onFocus({ target: {} });                 // mousedown : le bouton prend le focus
    knopf(a, "chat").props.onClick();                // puis le clic
    a = zeichne("chat");
    expect(ruhig(a)).toBe(true);
  });

  it("⑥ au téléphone, la barre du bas ne porte ni retenue ni geste de focus", () => {
    etat.i = 0;
    const nav = MaNav({ tab: "heute", setTab: () => {}, breit: false });
    expect(nav.type).toBe("nav");
    expect(nav.props["data-ruhig"]).toBeUndefined();
    expect(nav.props.onFocus).toBeUndefined();
  });
});
