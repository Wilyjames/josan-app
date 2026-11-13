// FAUTE-A2-partiels-17 (audit 13.11, mineure ; décision M1 07:48Z) — « noch nicht zurück » compte tout le non-rendu,
// avec « davon N aus früheren KW ». Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ausgabeRueckgabe } from "../../modules/gemeinsam/ordnung.js";
import AusgabeRueckgabe from "../../modules/gemeinsam/AusgabeRueckgabe.jsx";

const KW44 = { jahr: 2026, kw: 44 };
const AUSGABE = [
  { id: "a1", baustelle: "Teststadt", datum: "2026-10-27", offen: true },    // KW 44, pas rendu
  { id: "a2", baustelle: "Teststadt", datum: "2026-10-28", offen: false },   // KW 44, rendu
  { id: "a3", baustelle: "Teststadt", datum: "2026-10-14", offen: true },    // KW 42, pas rendu
  { id: "a4", baustelle: "Autreville", datum: "2026-10-20", offen: true },   // KW 43, autre Baustelle
  { id: "a5", baustelle: "Teststadt", datum: "2026-11-04", offen: true },    // KW 45 (après) : pas compté
];

describe("FAUTE-A2-partiels-17 · le non-rendu des KW passées reste compté", () => {
  it("KW 44 : 1 de la KW, + 2 d'avant (toutes Baustellen) ; la KW suivante ne compte pas", () => {
    const ar = ausgabeRueckgabe({ ausgabe: AUSGABE, rueckgabe: [] }, { kw: KW44 });
    expect(ar.ausgabe.offen).toBe(1);
    expect(ar.ausgabe.offenFrueher).toBe(2);
  });
  it("le filtre de Baustelle s'applique aussi au passé", () => {
    const ar = ausgabeRueckgabe({ ausgabe: AUSGABE, rueckgabe: [] }, { kw: KW44, baustelle: "teststadt" });
    expect(ar.ausgabe.offenFrueher).toBe(1);
  });
  it("l'écran dit « 3 noch nicht zurück · davon 2 aus früheren KW »", () => {
    const ar = ausgabeRueckgabe({ ausgabe: AUSGABE, rueckgabe: [] }, { kw: KW44 });
    const nav = { kw: KW44, filter: {}, setKw: () => {}, setFilter: () => {} };
    const html = renderToStaticMarkup(createElement(AusgabeRueckgabe, { nav, ausgabe: AUSGABE, rueckgabe: [], ar }));
    expect(html).toContain("noch nicht zurück · davon 2 aus früheren KW");
  });
  it("témoin : sans KW choisie, rien « d'avant »", () => {
    expect(ausgabeRueckgabe({ ausgabe: AUSGABE, rueckgabe: [] }, {}).ausgabe.offenFrueher).toBe(0);
  });
});
