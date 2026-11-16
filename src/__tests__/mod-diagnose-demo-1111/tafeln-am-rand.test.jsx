// ============================================================
//  AUDIT diagnose-demo (11.11.2026) — DEUX TABLEAUX DE LA DIAGNOSE, AU BORD.
//
//  ① SEITEN-ABDECKUNG : le détail d'une fonction lisait `c.beweis.statut`
//     pour une suite en FAIL. Une suite FAIL SANS preuve (ligne de registre
//     incomplète) levait au rendu dès qu'on cliquait la ligne — alors que
//     la cellule voisine (`gespieltText`) garde ce cas depuis toujours.
//  ② WARTESCHLANGE & PAPIERKORB : l'heure d'une entrée s'écrivait dans le
//     fuseau du NAVIGATEUR (règle de la maison : l'heure de Berlin), et un
//     ts hors bornes s'écrivait « Invalid Date ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SeitenAbdeckung } from "../../modules/diagnose/components/GateSweepTafel.jsx";
import WarteschlangeTafel from "../../modules/diagnose/components/WarteschlangeTafel.jsx";
import { setDemo } from "../../lib/storage.js";

describe("① le détail d'une fonction se rend même quand une suite FAIL n'a pas de preuve", () => {
  const zeile = (folgen) => ({ anker: "f1", funktion: "Schicht setzen", profil: "Disposition", result: "FAIL", pdf: 12,
    banc: { stand: "nicht gespielt" }, ecran: { stand: "nicht gespielt" }, folgen });
  const abdeckung = (z) => ({ erzeugtAm: "2026-11-01T08:00:00Z", regel: "", zeilen: [z],
    summe: { seiten: 1, funktionen: 1, pass: 0, quote: 0, nichtGespielt: 1 } });
  it("FAIL sans `beweis` : « Status fehlt », pas d'exception", () => {
    const a = abdeckung(zeile({ verlauf: { banc: { stand: "FAIL" }, ecran: { stand: "nicht gespielt" } } }));
    let html = "";
    expect(() => { html = renderToStaticMarkup(createElement(SeitenAbdeckung, { abdeckung: a, start: { detail: "f1" } })); }).not.toThrow();
    expect(html).toContain('data-folge="verlauf"');
    expect(html).toContain("Status fehlt");
    expect(html).not.toMatch(/undefined|Status fehlt · </);
  });
  it("FAIL avec sa preuve : le statut et « fichier:ligne » comme avant", () => {
    const a = abdeckung(zeile({ verlauf: { banc: { stand: "FAIL", beweis: { statut: "kein Eintrag", tor: "plan.setzen", kontrolle: "AUDIT", geste: "g1", datei: "x.jsonl", zeile: 4 } } } }));
    const html = renderToStaticMarkup(createElement(SeitenAbdeckung, { abdeckung: a, start: { detail: "f1" } }));
    expect(html).toContain("kein Eintrag · plan.setzen · AUDIT · g1 · x.jsonl:4");
  });
});

describe("② Warteschlange & Papierkorb : l'heure de Berlin, jamais « Invalid Date »", () => {
  const echtLS = globalThis.localStorage;
  const platte = new Map();
  beforeEach(() => {
    platte.clear();
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
      getItem: (k) => (platte.has(k) ? platte.get(k) : null), setItem: (k, v) => { platte.set(k, String(v)); }, removeItem: (k) => { platte.delete(k); },
    } });
    setDemo(true);
  });
  afterEach(() => { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: echtLS }); });
  const rendu = (ts) => {
    platte.set("ausstand:schreiben", JSON.stringify({ "state:fuhrpark": { json: "{}", ts, grund: "netz" } }));
    return renderToStaticMarkup(createElement(WarteschlangeTafel));
  };
  it("15.01.2026 23:30 UTC est le 16.01. à 00:30 à Berlin", () => {
    const html = rendu(Date.UTC(2026, 0, 15, 23, 30, 0));
    expect(html).toContain("16.1.2026, 00:30:00");
    expect(html).not.toContain("15.1.2026");
  });
  it("heure d'été : 30.06.2026 22:15 UTC est le 01.07. à 00:15", () => {
    expect(rendu(Date.UTC(2026, 5, 30, 22, 15, 0))).toContain("1.7.2026, 00:15:00");
  });
  it("un ts hors bornes : le tiret", () => {
    const html = rendu(9e15);
    expect(html).not.toContain("Invalid Date");
    expect(html).toMatch(/<td>—<\/td>/);
  });
});
