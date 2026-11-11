// REVUE 11.11.2026 · ma-einreichen R1 — le montant du Vorschuss (antragWerte → MaC2Antrag → onSubmit d'App).
// Avant : « 12,345 » partait comme 12,345 € ; « 100,999 » sans arrondi au centime ; « 1e5 » → 100 000 € ; « Infinity » passait ;
// « 300,- » (écriture courante) était refusé. Après : seuls des euros et au plus deux décimales passent ; sinon « Bitte Betrag angeben. ».
// Le banc joue le VRAI MaC2Antrag (crochets de React remplacés par un petit moteur, pas de DOM dans ce dépôt) : il appelle onSenden
// avec un faux formulaire et regarde ce qui atteint onSubmit.
import { describe, it, expect, vi } from "vitest";

vi.mock("react", async (orig) => {
  const echt = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  const useRef = (v) => ({ current: v });
  const useEffect = () => {};
  return { ...echt, default: { ...echt, useState, useRef, useEffect }, useState, useRef, useEffect };
});
const { default: MaC2Antrag } = await import("../MaC2Antrag.jsx");
const { antragWerte, betragText } = await import("../ma-c2-verdrahtung.js");

const formulaire = (werte) => ({ querySelector: (sel) => (sel === "#wf-file" ? { files: [] } : (sel.slice(1) in werte ? { value: werte[sel.slice(1)] } : null)) });
async function senden(betrag) {
  const onSubmit = vi.fn(async () => {});
  const el = MaC2Antrag({ typ: "vorschuss", onClose: () => {}, onSubmit });
  const sicht = el.props.children;                       // <Sicht onSenden=… /> dans l'hôte ma-c2-hote
  await sicht.props.onSenden(formulaire({ "wf-betrag": betrag, "wf-grund": "Kaution" }));
  return onSubmit.mock.calls.length ? onSubmit.mock.calls[0][1].betrag : null;
}

describe("R1 · Vorschuss : seul un montant en euros et centimes part", () => {
  it("écritures allemandes acceptées → le bon montant atteint onSubmit", async () => {
    for (const [ein, aus] of [["300", 300], ["300,5", 300.5], ["300,50", 300.5], ["300.50", 300.5], ["1.200", 1200], ["1.200,50 €", 1200.5],
      ["300,-", 300], ["300,–", 300], ["€ 300", 300], ["1 200,50", 1200.5], ["2.000.000", 2000000], ["0,01", 0.01]]) expect(await senden(ein), ein).toBe(aus);
  });
  it("montants faux refusés (onSubmit n'est pas appelé)", async () => {
    for (const ein of ["12,345", "100,999", "1e5", "Infinity", "-50", "0", "0,00", "", "abc", "300,5,5", "1,200.50", "1.20.0", "0x10", "12,", ",5"]) expect(await senden(ein), ein).toBeNull();
  });
  it("antragWerte rend le texte normalisé (format inchangé pour App : « 1200.50 »), vide si refusé", () => {
    expect(antragWerte("vorschuss", formulaire({ "wf-betrag": "1.200,50 €" })).betrag).toBe("1200.50");
    expect(antragWerte("vorschuss", formulaire({ "wf-betrag": "12,345" })).betrag).toBe("");
    expect(antragWerte("krank", formulaire({ "wf-von": "2026-11-09" })).betrag).toBe("");
    expect(betragText(null)).toBe("");
    expect(betragText(" 300 €")).toBe("300");
  });
});
