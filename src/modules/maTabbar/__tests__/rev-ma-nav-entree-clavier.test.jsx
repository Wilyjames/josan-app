// ============================================================
//  11.11.2026 · REVUE maTabbar — ENTRÉE AU CLAVIER SUR UN ONGLET NE CACHE PLUS LE MENU QUI A LE FOCUS.
//  Le hotfix du 09.11 retient le menu retiré après un CLIC (data-ruhig) ; la feuille promet qu'il revient
//  « au clavier (focus visible) ». L'audit (ffb3186567) lève la retenue quand le focus ARRIVE dans le menu (Tab),
//  mais Entrée sur « Team » déclenche aussi onClick (detail = 0) sans déplacer le focus : data-ruhig était posé
//  et le bouton qui garde le focus visible partait hors de l'écran (x = −228) jusqu'au Tab suivant.
//  Entrée (event.detail === 0, clic synthétique du clavier) → obtenu : retenu → attendu : non retenu.
//  Un vrai clic de souris (detail ≥ 1) retient toujours le menu (décision du 09.11, inchangée).
//  Mutant tué : `setRuhig(true)` sans condition → ① rougit.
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
const knopf = (aside, id) => kinder(kinder(aside).find((k) => k.type === "nav")).find((b) => b.props["data-anker"] === "ma-tab-" + id);
const ruhig = (aside) => aside.props["data-ruhig"] === "";

beforeEach(() => { etat.faecher = []; tabs.length = 0; });

describe("MaNav · bureau : Entrée au clavier contre clic de souris", () => {
  it("① Entrée sur « Team » (clic synthétique, detail 0) change d'onglet et NE retient PAS le menu", () => {
    let a = zeichne("plan");
    knopf(a, "chat").props.onClick({ detail: 0 });
    a = zeichne("chat");
    expect(tabs).toEqual(["chat"]);
    expect(ruhig(a)).toBe(false);
  });
  it("② un clic de souris (detail 1) retient le menu — hotfix du 09.11", () => {
    let a = zeichne("plan");
    a.props.onFocus({ target: {} });
    knopf(a, "chat").props.onClick({ detail: 1 });
    a = zeichne("chat");
    expect(tabs).toEqual(["chat"]);
    expect(ruhig(a)).toBe(true);
  });
  it("③ un appel sans événement (appelant programmatique) garde l'ancien geste : retenu", () => {
    let a = zeichne("plan");
    knopf(a, "chat").props.onClick();
    a = zeichne("chat");
    expect(ruhig(a)).toBe(true);
  });
});
