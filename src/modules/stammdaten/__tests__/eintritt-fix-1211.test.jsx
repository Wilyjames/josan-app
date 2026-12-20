// ============================================================
//  11.12.2026 · HOTFIX — « Eintritt » ne se saisit pas au clavier (Stammdaten, table MITARBEITER).
//  Cause mesurée au navigateur : le champ est contrôlé par la valeur RANGÉE et la garde de frappe
//  (eintrittInFrappe) rend la main sans rien ranger ; au premier chiffre de l'année React remet
//  l'input à la valeur rangée (vide) et efface la saisie. Clé read_from["stammdaten:eintritt_fix_1211"].
//  AUS : la cellule d'avant, octet pour octet. AN : brouillon local (EintrittFeld.jsx) —
//  l'année en frappe n'écrit rien et n'est plus effacée, la date entière s'écrit UNE fois,
//  la date choisie d'un coup s'écrit, +1 an est refusé avec le toast, rien n'est écrit.
// ============================================================
import { describe, it, expect, vi, afterAll } from "vitest";
import { readFileSync } from "node:fs";
//  Des hooks qui GARDENT leur état d'un rendu à l'autre (comme hf4-zahlfeld-illisible-zurueck).
const H = { slots: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const slot = (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = init; return k; };
  return { ...R, default: R,
    useState: (v) => { const k = slot(v); return [H.slots[k], (n) => { H.slots[k] = typeof n === "function" ? n(H.slots[k]) : n; }]; },
    useRef: (v) => { const k = slot({ current: v }); return H.slots[k]; },
    useEffect: () => {} };
});
import EintrittFeld from "../EintrittFeld.jsx";
import { EINTRITT_FIX_1211, EINTRITT_ZU_SPAET, eintrittFixAn, eintrittMax } from "../eintritt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
afterAll(() => schalterLeserSetzen(null));

const HEUTE = "2026-12-11";
const SCHIRM = readFileSync(new URL("../StammdatenSchirm.jsx", import.meta.url), "utf8");
const ALT_ZELLE = '<td data-lbl={tt("Eintritt")} data-anker="stamm.ma-eintritt"><DatumFeld className="inp cell" disabled={!maDarf} value={m.eintritt||""} max={eintrittMax(heuteIso())} onChange={e=>{const v=e.target.value;if(eintrittInFrappe(v))return;const fe=eintrittFehler(v,heuteIso());if(fe){toast(tt(fe),"err");return;}upd(m.id,"eintritt",v);}}/></td>';

/** Un parent minimal : la valeur rangée, les écritures, les toasts ; chaque geste re-rend le champ. */
function spiel(gesten, start = "") {
  H.slots = []; const P = { wert: start, writes: [], toasts: [], gezeigt: [] };
  const render = () => { H.i = 0; return EintrittFeld({ wert: P.wert, heute: HEUTE, disabled: false, className: "inp cell",
    schreiben: (v) => { P.writes.push(v); P.wert = v; }, melden: (t) => P.toasts.push(t) }).props; };
  for (const g of gesten) {
    if (g === "blur") render().onBlur({});
    else render().onChange({ target: { value: g } });
    P.gezeigt.push(render().value);
  }
  return P;
}

describe("Eintritt fix 1211 · la clé", () => {
  it("AUS par défaut (carte vide, « aus », illisible) ; AN seulement sur « an »", () => {
    schalterLeserSetzen(null); expect(eintrittFixAn()).toBe(false);
    schalterLeserSetzen(() => ({ [EINTRITT_FIX_1211]: "aus" })); expect(eintrittFixAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(eintrittFixAn()).toBe(false);
    schalterLeserSetzen(() => ({ [EINTRITT_FIX_1211]: "an" })); expect(eintrittFixAn()).toBe(true);
    expect(EINTRITT_FIX_1211).toBe("stammdaten:eintritt_fix_1211");
  });
  it("AUS : la cellule d'avant est là, octet pour octet, dans la branche de repli ; AN : EintrittFeld par upd", () => {
    expect(SCHIRM.split(ALT_ZELLE).length - 1).toBe(1);
    expect(SCHIRM).toContain('{eintrittFixAn()?<td data-lbl={tt("Eintritt")} data-anker="stamm.ma-eintritt"><EintrittFeld className="inp cell" disabled={!maDarf} wert={m.eintritt} heute={heuteIso()} melden={fe=>toast(tt(fe),"err")} schreiben={v=>upd(m.id,"eintritt",v)}/></td>');
    expect(SCHIRM).toContain(":" + ALT_ZELLE + "}");
  });
});

describe("Eintritt fix 1211 · AN — le champ", () => {
  it("frappe au clavier, champ vide : l'année tapée chiffre par chiffre n'écrit rien et RESTE affichée ; la date entière s'écrit une fois", () => {
    const P = spiel(["", "", "0002-03-15", "0020-03-15", "0202-03-15", "2025-03-15", "blur"]);
    expect(P.writes).toEqual(["2025-03-15"]);
    expect(P.toasts).toEqual([]);
    expect(P.gezeigt).toEqual(["", "", "0002-03-15", "0020-03-15", "0202-03-15", "2025-03-15", "2025-03-15"]);
  });
  it("frappe de l'année par-dessus une date rangée : rien d'intermédiaire, une écriture", () => {
    const P = spiel(["0002-04-01", "0020-04-01", "0201-04-01", "2019-04-01", "blur"], "2024-04-01");
    expect(P.writes).toEqual(["2019-04-01"]);
    expect(P.gezeigt.at(-1)).toBe("2019-04-01");
  });
  it("la date choisie d'un coup (sélecteur) s'écrit", () => {
    const P = spiel(["2025-03-15"]);
    expect(P.writes).toEqual(["2025-03-15"]);
    expect(P.gezeigt).toEqual(["2025-03-15"]);
  });
  it("plus d'un an dans le futur : refusé, le toast, rien d'écrit ; à la sortie, la valeur rangée revient", () => {
    const P = spiel(["0002-01-01", "0020-01-01", "0202-01-01", "2029-01-01", "blur"], "2020-05-01");
    expect(P.writes).toEqual([]);
    expect(P.toasts).toEqual([EINTRITT_ZU_SPAET]);
    expect(P.gezeigt.at(-2)).toBe("2029-01-01");
    expect(P.gezeigt.at(-1)).toBe("2020-05-01");
    const Q = spiel([eintrittMax(HEUTE)]);
    expect(Q.writes).toEqual([eintrittMax(HEUTE)]);
  });
  it("le champ vidé en route n'écrit qu'à la sortie (effacer reste permis), une seule fois", () => {
    const P = spiel(["", "blur"], "2020-05-01");
    expect(P.writes).toEqual([""]);
    const Q = spiel(["", "2021-05-01", "blur"], "2020-05-01");
    expect(Q.writes).toEqual(["2021-05-01"]);
  });
  it("le max du champ reste aujourd'hui + 1 an", () => {
    H.slots = []; H.i = 0;
    const p = EintrittFeld({ wert: "", heute: HEUTE, schreiben() {}, melden() {} }).props;
    expect(p.max).toBe(eintrittMax(HEUTE));
    expect(p.max).toBe("2027-12-12");
  });
});
