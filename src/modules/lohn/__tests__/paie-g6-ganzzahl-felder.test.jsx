// globals node : déclarés par eslint.config.js (train 31)
// ============================================================
//  paie G6 (10.11.2026) — TROIS CHAMPS « ENTIERS » DE LA PAIE SOUFFRAIENT
//  DE LA MÊME FAUTE QUE LES DÉCIMAUX (audit2 restes R1).
//
//  `<input type="number">`, navigateur dans une langue sans virgule décimale :
//  « 5,5 » rend `value` = « 55 », sans un mot. Cas chiffrés :
//   · Urlaubsanspruch (Tage/Jahr), Büro-Personal : « 5,5 » → 55 jours, ACCEPTÉ
//     (la porte laisse 0–60 ; elle lit elle-même la virgule : la demi-journée
//     est donc voulue) ;
//   · Ziel-Wochenstunden : « 7,5 » → 75 h accepté ; « 38,5 » → 385, refusé —
//     38,5 h ne pouvait pas se saisir sur cet appareil ;
//   · Pause (Min.) : « 22,5 » → 225 minutes de pause retranchées par Schicht.
//  Après : « 5,5 » = 5,5 ; « 38,5 » = 38,5 ; « 22,5 » min est REFUSÉ avec son
//  motif (« Bitte eine ganze Zahl eingeben »), rien n'est écrit.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { zahlUrteil, zahlWert } from "../../../lib/eingabeUrteil.js";
import { zahlEingabeLesen } from "../../../lib/zahlEingabe.js";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (i) => { const z = { v: typeof i === "function" ? i() : i }; return [z.v, (n) => { z.v = n; }]; }, useRef: (v) => ({ current: v }), useEffect: () => {} };
});
const { default: ZahlFeld } = await import("../../../components/ZahlFeld.jsx");

function finde(el, typ) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const k of el) { const f = finde(k, typ); if (f) return f; } return null; }
  if (el.type === typ) return el;
  return finde(el.props && el.props.children, typ);
}
const tippe = (props, text) => {
  const onChange = vi.fn();
  finde(ZahlFeld({ ...props, value: "", onChange }), "input").props.onChange({ target: { value: text, name: "" } });
  return onChange;
};
const DIR = join(__dirname, "..", "components");
/** La balise de l'écran RÉEL qui porte cette ancre (de son « < » à son « /> »). */
const balise = (datei, nadel) => {
  const s = readFileSync(join(DIR, datei), "utf8");
  const i = s.indexOf(nadel);
  expect(i, nadel).toBeGreaterThan(-1);
  return s.slice(s.lastIndexOf("<", i), s.indexOf("/>", i) + 2);
};
/** Les props littérales d'une balise ZahlFeld de l'écran (nachkomma, min, max). */
const zahlProps = (b) => ({
  nachkomma: +(/nachkomma=\{(\d+)\}/.exec(b) || [])[1],
  ...(/min="([^"]*)"/.test(b) ? { min: /min="([^"]*)"/.exec(b)[1] } : {}),
  ...(/max="([^"]*)"/.test(b) ? { max: /max="([^"]*)"/.exec(b)[1] } : {}),
});

describe("paie G6 — Urlaubsanspruch (Tage/Jahr)", () => {
  const b = balise("BueroPersonal.jsx", 'onChange={set("urlaubTage")}');
  it("le champ de l'écran est un ZahlFeld à une décimale, bornes 0–60 (celles de la porte)", () => {
    expect(b.startsWith("<ZahlFeld")).toBe(true);
    expect(zahlProps(b)).toEqual({ nachkomma: 1, min: "0", max: "60" });
    expect(b).not.toContain('type="number"');
  });
  it("« 5,5 » arrive 5.5 (hier : 55) ; « 30 » reste 30 ; « 61 » et « 5,55 » n'émettent rien", () => {
    const p = zahlProps(b);
    expect(tippe(p, "5,5").mock.calls[0][0].target.value).toBe("5.5");
    expect(tippe(p, "30").mock.calls[0][0].target.value).toBe("30");
    expect(tippe(p, "61")).not.toHaveBeenCalled();
    expect(tippe(p, "5,55")).not.toHaveBeenCalled();
  });
});

describe("paie G6 — Pause (Min.)", () => {
  const b = balise("LohnBereich.jsx", "{...spur(`p|${i}|min`");
  it("le champ de l'écran est un ZahlFeld entier, jamais négatif", () => {
    expect(b.startsWith("<ZahlFeld")).toBe(true);
    expect(zahlProps(b)).toEqual({ nachkomma: 0, min: "0" });
    expect(b).not.toContain('type="number"');
  });
  it("« 45 » arrive 45 ; « 22,5 » n'émet rien (hier : 225 minutes) et porte son motif", () => {
    const p = zahlProps(b);
    expect(tippe(p, "45").mock.calls[0][0].target.value).toBe("45");
    expect(tippe(p, "22,5")).not.toHaveBeenCalled();
    expect(zahlEingabeLesen("22,5", { nachkomma: 0 })).toEqual({ wert: null, fehler: "Bitte eine ganze Zahl eingeben" });
    expect(tippe(p, "-5")).not.toHaveBeenCalled();
  });
});

describe("paie G6 — Ziel-Wochenstunden", () => {
  const b = balise("LohnBereich.jsx", 'ankerName="lohn-ziel-wochenstunden"');
  it("le champ patient est un champ texte à clavier décimal — la porte (0–168) n'a pas bougé", () => {
    expect(b.startsWith("<GeduldigesFeld")).toBe(true);
    expect(b).toContain('type="text" inputMode="decimal"');
    expect(b).not.toContain('type="number"');
    expect(b).toContain("zahlUrteil(v, { min: 0, max: 168,");
  });
  it("« 38,5 » passe la porte et se pose 38.5 ; « 385 » et « abc » restent refusés ; vide reste vide", () => {
    const opt = { min: 0, max: 168, motiv: "x" };
    expect(zahlUrteil("38,5", opt)).toBe("");
    expect(zahlWert("38,5")).toBe(38.5);
    expect(zahlUrteil("385", opt)).toBe("x");
    expect(zahlUrteil("abc", opt)).toBe("x");
    expect(zahlWert("")).toBe("");
  });
});
