// ============================================================
//  HF4 (16.11.2026, DIAG, décision M6 7pxp) — ZahlFeld : une frappe ILLISIBLE
//  ne laisse plus le parent sur le préfixe lisible tapé en chemin.
//  LE DÉFAUT (p068-azk, rouge au gel) : « 7:30 » dans un champ vide → « 7 » est
//  lisible et part au parent ; « 7: », « 7:3 », « 7:30 » sont illisibles et le
//  champ GARDE « 7 » ; au blur, ba-10 (aa3a5c12ad) dit onGueltig(true) en
//  croyant rétablir « la valeur du magasin » — qui vaut déjà « 7 ». Le bouton se
//  rouvre et l'AZK-Korrektur buche +7 h.
//  LE GESTE, derrière read_from["zahlfeld:illisible_zurueck"] = "an" (AUS par
//  défaut) : au blur d'une frappe illisible, le parent revient à la valeur AU
//  FOCUS (vorher), PUIS onGueltig(true) — comme le cas hors bornes de ba-10.
//  AUS : exactement le comportement d'aujourd'hui (épinglé ci-dessous).
// ============================================================
import { describe, it, expect, vi, afterAll } from "vitest";
//  Des hooks qui GARDENT leur état d'un rendu à l'autre (le banc ba-10 les fige).
const H = { slots: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const slot = (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = init; return k; };
  return { ...R, default: R,
    useState: (v) => { const k = slot(v); return [H.slots[k], (n) => { H.slots[k] = typeof n === "function" ? n(H.slots[k]) : n; }]; },
    useRef: (v) => { const k = slot({ current: v }); return H.slots[k]; },
    useEffect: () => {} };
});
import ZahlFeld from "../ZahlFeld.jsx";
import { _readFromFuerBank } from "../../data/backendFlag.js";
afterAll(() => _readFromFuerBank({}));

/** Un parent minimal : il garde `wert`, reçoit onChange / onGueltig, et re-rend le champ. */
function spiel(tasten, { start = "", karte = {} } = {}) {
  _readFromFuerBank(karte);
  H.slots = []; const P = { wert: start, gueltig: [], blur: [] };
  const render = () => { H.i = 0; const baum = ZahlFeld({ value: P.wert, punktIstDezimal: true,
    onChange: (e) => { P.wert = e.target.value; }, onGueltig: (g) => P.gueltig.push(g), onBlur: (e) => P.blur.push(e.target.value) });
    return [].concat(baum.props.children).find((k) => k && k.type === "input").props; };
  const ev = (v) => ({ target: { value: v, name: "stunden" } });
  render().onFocus(ev(start));
  for (const t of tasten) render().onChange(ev(t));
  const vorBlur = P.wert;
  render().onBlur(ev(tasten.at(-1)));
  return { vorBlur, nachBlur: P.wert, gueltig: P.gueltig.at(-1), feld: render().value, blur: P.blur.at(-1) };
}
const AN = { "zahlfeld:illisible_zurueck": "an" };

describe("HF4 · ZahlFeld, frappe illisible au blur", () => {
  it("AUS (aujourd'hui, épinglé) : « 7:30 » laisse le parent sur « 7 » et dit valide", () => {
    const r = spiel(["7", "7:", "7:3", "7:30"]);
    expect([r.vorBlur, r.nachBlur, r.gueltig]).toEqual(["7", "7", true]);
  });
  it("AN : « 7:30 » dans un champ vide → le parent revient à « » (la valeur au focus), puis valide", () => {
    const r = spiel(["7", "7:", "7:3", "7:30"], { karte: AN });
    expect(r.vorBlur).toBe("7");
    expect(r.nachBlur).toBe("");
    expect(r.gueltig).toBe(true);
    expect(r.feld).toBe("");
    expect(r.blur).toBe("");
  });
  it("AN : valeur 3 au focus, « 37:30 » → le parent revient à 3 (pas 37)", () => {
    const r = spiel(["37", "37:", "37:30"], { start: "3", karte: AN });
    expect([r.vorBlur, r.nachBlur, r.gueltig]).toEqual(["37", "3", true]);
  });
  it("AN : une frappe LISIBLE ne bouge pas (« 7,5 » → 7.5)", () => {
    const r = spiel(["7", "7,", "7,5"], { karte: AN });
    expect([r.nachBlur, r.gueltig]).toEqual(["7.5", true]);
  });
  it("AN : la carte V5 seule n'allume rien (la clé est neuve, AUS)", () => {
    const r = spiel(["7", "7:30"], { karte: { "ma:heute_karte": "an" } });
    expect(r.nachBlur).toBe("7");
  });
  it("« ein » n'allume pas (la clé se lit « an »)", () => {
    const r = spiel(["7", "7:30"], { karte: { "zahlfeld:illisible_zurueck": "ein" } });
    expect(r.nachBlur).toBe("7");
  });
});
