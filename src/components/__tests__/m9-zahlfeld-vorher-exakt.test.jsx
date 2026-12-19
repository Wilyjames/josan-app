// ============================================================
//  M9 (01.12.2026) · Nachbesserung 2 · R2 (réserve M3, urlaub:nicht_negativ_1201) — ZahlFeld `vorherExakt`.
//  Un refus (frappe HORS BORNES, ou blur d'une frappe illisible sous zahlfeld:illisible_zurueck) rend au parent la
//  valeur d'avant la saisie. Hier : la valeur AFFICHÉE relue (six décimales : -0.1234567 → « -0.123457 »), réécrite
//  au brouillon puis à l'enregistrement. Avec `vorherExakt` (passé par les seules cases Urlaub, sous la clé) : la valeur
//  stockée EXACTE. Sans la prop (tous les autres appelants) : à l'identique d'hier — ce banc l'épingle.
//  Valeurs inventées.
// ============================================================
import { describe, it, expect, vi, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
//  Des hooks qui GARDENT leur état d'un rendu à l'autre (comme le banc hf4-zahlfeld-illisible-zurueck).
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

const basis = { value: "-0.1234567", min: "-0.123457", nachkomma: 6, punktIstDezimal: true };
/** Un parent minimal (value contrôlée, onChange → brouillon) : focus, les frappes, blur. Rend le journal onChange. */
function spiel(props, tasten = ["-", "-9"], karte = {}) {
  _readFromFuerBank(karte);
  H.slots = []; const P = { wert: props.value, journal: [] };
  const render = () => { H.i = 0; const baum = ZahlFeld({ ...props, value: P.wert, onChange: (e) => { P.journal.push(e.target.value); P.wert = e.target.value; } });
    return [].concat(baum.props.children).find((k) => k && k.type === "input").props; };
  const ev = (v) => ({ target: { value: v, name: "anspruch" } });
  render().onFocus(ev(""));
  for (const t of tasten) render().onChange(ev(t));
  render().onBlur(ev(tasten.at(-1)));
  return P.journal;
}
const feld = (props) => { H.slots = []; H.i = 0; return [].concat(ZahlFeld(props).props.children).find((k) => k && k.type === "input").props; };

describe("R2 · ZahlFeld vorherExakt — un refus ne réémet jamais une valeur arrondie", () => {
  it("avec vorherExakt : seule la valeur stockée exacte part", () => {
    expect(spiel({ ...basis, vorherExakt: true })).toEqual(["-0.1234567"]);
    expect(spiel({ ...basis, value: -0.1234567, vorherExakt: true })).toEqual(["-0.1234567"]);   // valeur numérique
  });
  it("sans la prop (ou false) : à l'identique d'hier — la valeur affichée relue", () => {
    expect(spiel(basis)).toEqual(["-0.123457"]);
    expect(spiel({ ...basis, vorherExakt: false })).toEqual(["-0.123457"]);
    expect(spiel({ ...basis, value: "12", min: "0", vorherExakt: true })).toEqual(["12"]);   // une valeur qui tient dans l'affichage : la même chose
  });
  it("vorherExakt n'arrive pas dans le DOM, n'ouvre aucune autre émission", () => {
    expect(feld({ ...basis, vorherExakt: true }).vorherExakt).toBeUndefined();
    expect(spiel({ ...basis, vorherExakt: true }, ["-0,05"])).toEqual(["-0.05"]);   // une frappe valide part telle quelle, comme hier
  });
  it("blur d'une frappe illisible sous zahlfeld:illisible_zurueck : la valeur exacte avec vorherExakt, l'affichée sans", () => {
    const AN = { "zahlfeld:illisible_zurueck": "an" };
    expect(spiel({ ...basis, vorherExakt: true }, ["x"], AN)).toEqual(["-0.1234567"]);
    expect(spiel(basis, ["x"], AN)).toEqual(["-0.123457"]);
    expect(spiel(basis, ["x"], {})).toEqual([]);   // sans zahlfeld:illisible_zurueck : rien ne part, comme hier
    expect(spiel({ ...basis, vorherExakt: true }, ["x"], {})).toEqual([]);
  });
  it("aucun autre appelant de ZahlFeld ne passe vorherExakt (src/, hors bancs) : seules les deux cases Urlaub", () => {
    const treffer = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const f = path.join(d, n); if (statSync(f).isDirectory()) { if (n !== "__tests__" && n !== "legacy") lauf(f); } else if (/\.jsx?$/.test(n) && !/\.test\./.test(n)) { const s = readFileSync(f, "utf8"); const k = s.split("vorherExakt=").length - 1; if (k) treffer.push(`${f}:${k}`); } } };
    lauf("src");
    expect(treffer).toEqual([path.join("src", "modules", "verwaltung", "components", "VerwaltungBereich.jsx") + ":2"]);
  });
});

// M9 (01.12) ef-4 (réserve M3 sur ef-3) : une valeur STOCKÉE que zahlAusWert ne lit pas (« abc », « −3 ») — vorherExakt réémet « »,
// mais l'affichée l'est aussi (lokal = zahlAnzeige(value), qui passe par zahlAusWert) : le chemin sans la prop émet la même chose.
// Constat épinglé ici, AUCUN code changé : la réserve n'a pas d'effet observable (une case dont la valeur stockée est illisible
// s'affiche vide et se vide au refus, avec ou sans vorherExakt, comme hier).
describe("ef-4 · vorherExakt sur une valeur stockée illisible : exactement comme sans la prop (constat, aucun code changé)", () => {
  it("refus hors bornes et blur illisible : la même émission qu'hier sans vorherExakt", () => {
    const AN = { "zahlfeld:illisible_zurueck": "an" };
    for (const krumm of [{ ...basis, value: "abc" }, { ...basis, value: "\u22123", min: "-1" }]) for (const [tasten, karte] of [[["-", "-9"], {}], [["x"], AN]]) {
      const mit = spiel({ ...krumm, vorherExakt: true }, tasten, karte);
      expect(mit, tasten.join()).toEqual(spiel(krumm, tasten, karte));
    }
  });
});
