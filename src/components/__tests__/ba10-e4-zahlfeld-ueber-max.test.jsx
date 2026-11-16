// ============================================================
//  M1.ba-10 (11.11.2026) — E4 (M2.audit-material, material.md:72) : au-dessus
//  de `max`, ZahlFeld laissait le parent sur le dernier préfixe lisible
//  (« 15 » avec max 10 → le parent garde « 1 ») : un chiffre FAUX saisi sur le
//  terrain (BaustellenQr.jsx:146, MaterialMaBereich.jsx:259). Après : une
//  frappe hors bornes rend au parent la valeur d'avant la saisie — celle que
//  le blur affiche déjà (« Wert unverändert ») ; une frappe en cours (« 7, »)
//  n'émet toujours rien ; après ce blur, `onGueltig` repasse à vrai
//  (transverse.md:66, point ouvert).
// ============================================================
import { describe, it, expect, vi } from "vitest";
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useRef: (v) => ({ current: v }), useState: (v) => [v, () => {}], useEffect: () => {} };
});
import ZahlFeld from "../ZahlFeld.jsx";

const feld = (props) => {
  const baum = ZahlFeld(props);
  return [].concat(baum.props.children).find((k) => k && k.type === "input").props;
};
const ev = (v) => ({ target: { value: v, name: "menge" } });

describe("ba-10 · E4 · ZahlFeld au-dessus de max", () => {
  it("« 1 » puis « 15 » (max 10) : le parent revient à la valeur d'avant la saisie, pas à « 1 »", () => {
    const werte = [];
    const p = feld({ value: 3, max: 10, nachkomma: 0, onChange: (e) => werte.push(e.target.value) });
    p.onFocus(ev("3"));
    p.onChange(ev("1"));
    p.onChange(ev("15"));
    expect(werte).toEqual(["1", "3"]);
  });
  it("valeur vide d'origine : une frappe hors bornes rend le champ vide au parent", () => {
    const werte = [];
    const p = feld({ value: "", max: 10, nachkomma: 0, onChange: (e) => werte.push(e.target.value) });
    p.onFocus(ev(""));
    p.onChange(ev("1"));
    p.onChange(ev("15"));
    expect(werte.at(-1)).toBe("");
  });
  it("une frappe en cours (« 7, ») n'émet rien", () => {
    const werte = [];
    const p = feld({ value: 3, max: 10, onChange: (e) => werte.push(e.target.value) });
    p.onFocus(ev("3"));
    p.onChange(ev("7,"));
    expect(werte).toEqual([]);
  });
  it("dans les bornes : inchangé", () => {
    const werte = [];
    const p = feld({ value: 3, max: 10, nachkomma: 0, onChange: (e) => werte.push(e.target.value) });
    p.onFocus(ev("3"));
    p.onChange(ev("9"));
    expect(werte).toEqual(["9"]);
  });
  it("blur sur une valeur illisible : onGueltig repasse à vrai (la valeur du magasin est rétablie)", () => {
    const g = [];
    // `lokal` vaut « 15 » au rendu (frappe hors bornes non encore corrigée)
    const p = feld({ defaultValue: "15", max: 10, nachkomma: 0, onGueltig: (b) => g.push(b) });
    p.onBlur(ev("15"));
    expect(g.at(-1)).toBe(true);
  });
});
