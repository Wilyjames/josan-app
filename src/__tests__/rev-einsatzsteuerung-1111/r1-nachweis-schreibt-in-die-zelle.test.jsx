// ============================================================
//  REVUE einsatzsteuerung 11.11 · R1/R2 — LE NACHWEIS DU SCHICHT-DETAIL
//  ÉCRIT DANS LA CELLULE, IL NE LA REMPLACE PAS.
//
//  R1 : « Sakra wählen », la quantité gemeldet et la Bemerkung passaient
//  `lnw` là où les setters attendent la cellule `z` : le Schicht-Detail
//  recevait `{ ...lnw, lnw: {…} }` et remplaçait TOUTE la cellule — les
//  Kontakte, Hinweise et l'Einweisung partaient sans un mot.
//  R2 : vider la lettre LNW envoyait la ligne d'écran sans `lnwBuchstabe`,
//  et l'hôte (Object.assign) gardait l'ancienne lettre en y ajoutant les
//  champs d'écran (index, id, name, personalnummer).
//
//  Sans jsdom : les crochets React sont remplacés, les composants appelés
//  comme des fonctions, et le VRAI gestionnaire est déclenché. Monde inventé.
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("react", async (orig) => {
  const vrai = await orig();
  return { ...vrai, useState: (a) => [typeof a === "function" ? a() : a, () => {}],
    useEffect: () => {}, useLayoutEffect: () => {}, useRef: (v) => ({ current: v }),
    useMemo: (f) => f(), useCallback: (f) => f, useId: () => "id" };
});

const { default: SchichtDetail } = await import("../../modules/einsatzsteuerung/components/SchichtDetail.jsx");
const { default: NachweisPanel } = await import("../../modules/einsatzsteuerung/components/NachweisPanel.jsx");
const zs = await import("../../modules/einsatzsteuerung/zusatz.js");

function finden(el, anker, tiefe = 0) {
  if (el == null || typeof el !== "object" || tiefe > 200) return null;
  if (Array.isArray(el)) { for (const c of el) { const r = finden(c, anker, tiefe + 1); if (r) return r; } return null; }
  if (el.props && el.props["data-anker"] === anker) return el;
  if (typeof el.type === "function") {
    let out; try { out = el.type(el.props); } catch { return null; }
    return finden(out, anker, tiefe + 1);
  }
  return el.props ? finden(el.props.children, anker, tiefe + 1) : null;
}

function zelleMitZusatz() {
  let z = zs.kontaktSetzen(null, null, { art: zs.KONTAKT_ARTEN[0], name: "Polier Testmann", tel: "0170 000" });
  z = zs.hinweisSetzen(z, { id: "h1", text: "Gleis 3 gesperrt", kategorie: zs.HINWEIS_KATEGORIEN[0] });
  return { ...z, lnw: { bemerkung: "alt" } };
}

describe("R1 · Sakra wählen garde la cellule", () => {
  it("Kontakte et Hinweise restent, la Bemerkung reste dans lnw, la Sakra s'ajoute", () => {
    const z = zelleMitZusatz();
    let neu = "NIE";
    const tree = SchichtDetail({ z, tag: 0, personen: [{ id: "p1", name: "Anna Test", funktion: "SAKRA", index: 0 }],
      onAendern: (x) => { neu = x; }, onNachweisAendern: () => {}, datum: "2026-11-10" });
    const knopf = finden(tree, "nw-sakra-0");
    expect(knopf).toBeTruthy();
    knopf.props.onClick();
    expect(neu.kontakte).toEqual(z.kontakte);
    expect(neu.hinweise).toEqual(z.hinweise);
    expect(neu.lnw).toEqual({ sakra: "p1", bemerkung: "alt" });
    expect(neu.bemerkung).toBeUndefined();
    expect(neu.sakra).toBeUndefined();
  });

  it("retirer la Sakra d'un lnw qui n'a qu'elle retire lnw, pas la cellule", () => {
    const z = { ...zelleMitZusatz(), lnw: { sakra: "p1" } };
    let neu = "NIE";
    const tree = SchichtDetail({ z, tag: 0, personen: [{ id: "p1", name: "Anna Test", funktion: "SAKRA", index: 0 }],
      onAendern: (x) => { neu = x; }, onNachweisAendern: () => {}, datum: "2026-11-10" });
    finden(tree, "nw-sakra-0").props.onClick();
    expect(neu.lnw).toBeUndefined();
    expect(neu.kontakte).toEqual(z.kontakte);
  });
});

describe("R2 · la lettre LNW se vide, et rien d'autre n'entre dans la cellule du plan", () => {
  const p = { index: 0, id: "ma-1", name: "Anna Test", funktion: "SAKRA", personalnummer: "9999", lnwBuchstabe: "S" };
  const spielen = (wert) => {
    let payload = null;
    const tree = NachweisPanel({ personen: [p], onPersonAendern: (_pi, x) => { payload = x; }, onNachweisAendern: () => {} });
    finden(tree, "nw-buchstabe-0").props.onChange({ target: { value: wert } });
    const zelle = { gemeldet: "Anna Test", funktion: "SAKRA", lnwBuchstabe: "S" };
    Object.assign(zelle, payload);   // = App.jsx setPersonLnw
    return zelle;
  };
  it("vider → la lettre est effacée", () => {
    const zelle = spielen("");
    expect(zelle.lnwBuchstabe || "").toBe("");
    expect(Object.keys(zelle).sort()).toEqual(["funktion", "gemeldet", "lnwBuchstabe"]);
  });
  it("poser « t » → « T », sans champ d'écran dans la cellule", () => {
    const zelle = spielen("t");
    expect(zelle.lnwBuchstabe).toBe("T");
    expect(zelle.personalnummer).toBeUndefined();
    expect(zelle.index).toBeUndefined();
  });
});
