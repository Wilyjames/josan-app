// ============================================================
//  audit2 restes R1 (10.11.2026) — LA VIRGULE DES CHAMPS DE LA PAIE.
//
//  Mesuré au navigateur (Chromium 156, `<input type="number" step="0.5">`,
//  frappe « 2,5 ») : dès que la langue du NAVIGATEUR n'est pas une langue à
//  virgule (téléphone réglé en anglais…), `value` = « 25 » — sans un mot,
//  `validity.badInput` = false. Avec un navigateur en allemand : « 2.5 ».
//  La langue de la PAGE (`lang`, locale du contexte) n'y change rien. Une
//  AZK-Korrektur de +2,5 h partait donc à +25 h selon l'appareil.
//
//  Le banc : ① la chaîne RÉELLE champ → gestionnaire (le composant est appelé,
//  sa frappe « 2,5 » arrive « 2.5 » chez l'écran) ; ② l'inventaire : plus un
//  seul champ décimal du Lohn en type=number — les champs ENTIERS restants
//  sont nommés un par un.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

vi.mock("react", async (orig) => {
  const R = await orig();
  // Un rendu à la main : l'état est une case, l'effet ne joue pas — assez pour appeler les gestionnaires.
  return { ...R, useState: (i) => { const z = { v: typeof i === "function" ? i() : i }; return [z.v, (n) => { z.v = n; }]; }, useRef: (v) => ({ current: v }), useEffect: () => {} };
});

const { default: ZahlFeld } = await import("../../../components/ZahlFeld.jsx");
const { UezSchwelle } = await import("../components/ZuschlagRegelZusatz.jsx");

/** Le premier élément d'un type donné dans un arbre React (sans le monter). */
function finde(el, typ) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const k of el) { const f = finde(k, typ); if (f) return f; } return null; }
  if (el.type === typ) return el;
  return finde(el.props && el.props.children, typ);
}
const tippe = (zahlFeldProps, text) => {
  const input = finde(ZahlFeld(zahlFeldProps), "input");
  input.props.onChange({ target: { value: text, name: "" } });
  return input;
};

describe("R1 ① — « 2,5 » arrive 2,5 chez l'écran, jamais 25", () => {
  it("le champ rendu est un champ texte à clavier décimal (plus de type=number, plus de step)", () => {
    const input = finde(ZahlFeld({ className: "inp w-menge", punktIstDezimal: true, value: "", type: "number", step: "0.5", "data-anker": "lohn-nachweis-azk" }), "input");
    expect(input.props.type).toBe("text");
    expect(input.props.inputMode).toBe("decimal");
    expect(input.props.step).toBeUndefined();
    expect(input.props.className).toBe("inp w-menge");
    expect(input.props["data-anker"]).toBe("lohn-nachweis-azk");
  });

  it.each([["2,5", "2.5"], ["2.5", "2.5"], ["-2,5", "-2.5"], ["0,25", "0.25"], ["38", "38"], ["", ""]])("AZK-Korrektur : « %s » → « %s »", (text, soll) => {
    const onChange = vi.fn();
    tippe({ punktIstDezimal: true, value: "", onChange }, text);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target.value).toBe(soll);
  });

  it("une frappe en cours (« 2, », « - ») n'émet rien ; une frappe illisible non plus", () => {
    for (const text of ["2,", "-", "abc", "2,5,1"]) {
      const onChange = vi.fn();
      tippe({ punktIstDezimal: true, value: "", onChange }, text);
      expect(onChange, text).not.toHaveBeenCalled();
    }
  });

  it("Überstunden-Schwelle (écran réel) : « 7,5 » → onReferenz(7.5) ; vide → \"\"", () => {
    const onReferenz = vi.fn();
    const feld = finde(UezSchwelle({ r: { referenzStunden: 8 }, onReferenz }), ZahlFeld);
    expect(feld, "le champ de la Schwelle est un ZahlFeld").toBeTruthy();
    expect(feld.props["aria-label"]).toBeTruthy();
    expect(feld.props.placeholder).toBe("8");
    tippe(feld.props, "7,5");
    tippe(feld.props, "");
    expect(onReferenz.mock.calls).toEqual([[7.5], [""]]);
  });

  it("Fixgehalt (€, sans punktIstDezimal) : « 2.500,50 » → 2500.5 ; « 2500,50 » → 2500.5", () => {
    for (const text of ["2.500,50", "2500,50"]) {
      const onChange = vi.fn();
      tippe({ value: "", onChange }, text);
      expect(onChange.mock.calls[0][0].target.value).toBe("2500.5");
    }
  });
});

describe("R1 ② — l'inventaire du Lohn", () => {
  const DIR = join(__dirname, "..", "components");
  const treffer = [];
  for (const n of readdirSync(DIR).filter((x) => /\.jsx$/.test(x))) {
    const L = readFileSync(join(DIR, n), "utf8").split("\n");
    L.forEach((l, i) => { if (/<(input|GeduldigesFeld)\b[^>]*type="number"/.test(l)) treffer.push({ n, l, umfeld: L.slice(Math.max(0, i - 1), i + 2).join(" ") }); });
  }
  // Les champs ENTIERS qui restent numériques : jours de congé, Lohnart (numéro), minutes de pause.
  const GANZZAHLIG = [
    ["BueroPersonal.jsx", 'onChange={set("urlaubTage")}'],
    ["LohnBereich.jsx", 'type="number" step="1" inputMode="numeric"'],
    ["LohnBereich.jsx", 'data-lbl={tt("Lohnart")}'],
    ["LohnBereich.jsx", 'data-lbl={tt("Pause (Min.)")}'],
  ];
  it("il ne reste que les quatre champs entiers, nommés", () => {
    expect(treffer.map((t) => t.n).sort()).toEqual(GANZZAHLIG.map((g) => g[0]).sort());
    for (const [n, nadel] of GANZZAHLIG) expect(treffer.some((t) => t.n === n && t.l.includes(nadel)), `${n} · ${nadel}`).toBe(true);
  });
  it("aucun type=number à step fractionnaire, à clavier décimal, ni près d'un € / % / Std.", () => {
    for (const t of treffer) {
      expect(t.l, t.n).not.toMatch(/step="\d*\.\d+"|step=\{|inputMode="decimal"/);
      expect(t.l, t.n).not.toMatch(/€|Prozent|Satz|Betrag|Std\.|Stunden|Soll/);
    }
  });
  it.each([
    ["NachweisTab.jsx", ['<ZahlFeld className="inp w-menge" punktIstDezimal data-anker="lohn-nachweis-azk"', '<ZahlFeld className="inp w-menge" punktIstDezimal value={stunden}']],
    ["BueroTab.jsx", ["value={kForm.fixgehalt}", "value={kForm.stundenTag}", "value={kForm.stundenWoche}", "value={kForm.stundenMonat}", "value={form.stunden}", "value={korrForm.stunden}"]],
    ["LohnBereich.jsx", ['data-anker="lohn.vma.satz"', 'data-anker="lohn.vma.schwelle"', 'value={p.h ?? ""}', 'value={r.proz ?? ""}', "value={satzWert(k)}"]],
    ["ZuschlagSaetze.jsx", ['data-testid="zs-wert"', 'data-testid="zs-referenz"', 'aria-label={tt("Schwelle")}']],
    ["VertragsWochenstunden.jsx", ['aria-label={tt("Vertragliche Wochenstunden")}']],
    ["AzkMonatsentscheid.jsx", ["data-testid={`${testid}-h`}"]],
    ["ZuschlagRegelZusatz.jsx", ['aria-label={tt("Schwelle in Stunden pro Tag")}']],
    ["AzkEinstellungen.jsx", ["value={werte[f]}"]],
    ["LohnabzuegeTab.jsx", ["value={teilBetrag}"]],
  ])("%s : chaque champ décimal est un ZahlFeld, ses ancres intactes", (n, nadeln) => {
    const s = readFileSync(join(DIR, n), "utf8");
    expect(s).toContain('import ZahlFeld from "../../../components/ZahlFeld.jsx"');
    for (const nadel of nadeln) {
      const i = s.indexOf(nadel);
      expect(i, nadel).toBeGreaterThan(-1);
      const auf = s.lastIndexOf("<", i);   // la balise qui porte cette ancre
      expect(s.slice(auf, auf + 9), nadel).toBe("<ZahlFeld");
    }
  });
});
