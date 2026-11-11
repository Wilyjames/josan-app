// FAUTE StabilesFeld (A.chef-lib l0ui, constat A.l-revue-b ③ ; sœur de PR-dispo-c-13) — deux planificateurs sur le même
// Kasten : la valeur d'un collègue arrivée PENDANT la frappe remplaçait, à la sortie du champ, le texte tapé SANS UN MOT.
// Wortlaut l. 5569-5572 ② : la collision « se voit ». Rouge avant (aucun mot), vert après. La règle S01 reste : le
// refus de la porte (le magasin ne bouge pas / revient à l'avant-focus) et notre propre écho n'ont aucun avertissement.
// Harnais : crochets minimaux (le dépôt n'a pas de jsdom), sur le modèle du banc du parcours 009.
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: (fn, deps) => { const k = H.i++; const alt = H.vals[k];
    if (!alt || !deps || deps.some((d, j) => d !== alt.deps[j])) { if (alt && typeof alt.weg === "function") alt.weg(); H.vals[k] = { deps: deps || [], weg: fn() }; } },
}));
const { default: StabilesFeld } = await import("../StabilesFeld.jsx");

let emis;
const feld = (value) => { H.i = 0; return StabilesFeld({ value, onChange: (e) => emis.push(e.target.value) }); };
const input = (r) => (r && r.props && r.props.children ? r.props.children[0] : r);
const hinweis = (r) => (r && r.props && Array.isArray(r.props.children) ? r.props.children[1] : null);
const text = (n) => (n == null ? "" : typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(text).join("") : n.props ? text(n.props.children) : "");

beforeEach(() => { H.vals = []; H.i = 0; emis = []; });

describe("StabilesFeld · la valeur d'un collègue pendant la frappe se dit", () => {
  it("collègue pendant la frappe : la valeur du magasin est adoptée ET le champ nomme le texte perdu", () => {
    let r = feld("BS-NORD");
    input(r).props.onFocus({});
    r = feld("BS-NORD"); input(r).props.onChange({ target: { value: "BS-NORD Gleis 3" } });
    feld("BS-NORD Gleis 3");                           // notre écho
    r = feld("BS-NORD Bahnhof");                       // le collègue écrit le MÊME Kasten
    input(r).props.onBlur({});
    r = feld("BS-NORD Bahnhof");
    expect(input(r).props.value, "S01 : la vérité est celle du magasin").toBe("BS-NORD Bahnhof");
    const h = hinweis(r);
    expect(h, "la collision se voit").toBeTruthy();
    expect(text(h)).toContain("Inzwischen von jemand anderem geändert.");
    expect(text(h)).toContain("BS-NORD Gleis 3");
    // « Meinen Text behalten » réécrit le texte perdu
    const knopf = h.props.children.find((c) => c && c.type === "button");
    knopf.props.onClick();
    expect(emis.at(-1)).toBe("BS-NORD Gleis 3");
    r = feld("BS-NORD Gleis 3");
    expect(input(r).props.value).toBe("BS-NORD Gleis 3");
    expect(hinweis(r)).toBeNull();
  });
  it("témoin : refus de la porte (le magasin ne bouge pas) — retour silencieux à la vérité (S01)", () => {
    let r = feld("BS-NORD");
    input(r).props.onFocus({});
    r = feld("BS-NORD"); input(r).props.onChange({ target: { value: "BS-NORD X" } });
    r = feld("BS-NORD");
    input(r).props.onBlur({});
    r = feld("BS-NORD");
    expect(input(r).props.value).toBe("BS-NORD");
    expect(hinweis(r)).toBeNull();
  });
  it("témoin : notre propre écho tardif ou normalisé n'est pas un collègue", () => {
    let r = feld("");
    input(r).props.onFocus({});
    for (const t of ["B", "BS", "BS "]) { r = feld(emis.at(-1) ?? ""); input(r).props.onChange({ target: { value: t } }); }
    feld("B");                                         // écho en retard
    r = feld("BS");                                    // écho normalisé (espace final retiré)
    input(r).props.onBlur({});
    r = feld("BS");
    expect(hinweis(r)).toBeNull();
  });
});
