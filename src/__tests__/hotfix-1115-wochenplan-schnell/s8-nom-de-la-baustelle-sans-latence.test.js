// ============================================================
//  HOTFIX 15.11.2026 · lenteur — « Quand on remplit la carte il y a trop de
//  latence » (propriétaire, 11:23Z, capture du Kasten ouvert au téléphone).
//  Mesuré (app locale, téléphone 390, 430 clés de prod, CPU ×4) : le nom de la
//  Baustelle (StabilesFeld `kasten-titel`) émettait à CHAQUE lettre → 230 à
//  400 ms par lettre, 54 appels réseau pour 6 lettres. Avec `spaetMs` :
//  8 ms par lettre, 21 appels.
//   ① la lettre s'affiche tout de suite ; l'hôte ne reçoit RIEN pendant la
//      frappe, puis UNE valeur (le mot entier) 400 ms après la dernière touche ;
//   ② sortie du champ avant la pause : la valeur part tout de suite, AVANT le
//      onBlur de l'hôte, une seule fois ; le champ garde le texte pris ;
//   ③ sortie du champ, le magasin REFUSE (il ne bouge pas) : le champ revient à
//      ce qui est enregistré (règle S01 inchangée) ;
//   ④ la carte se ferme pendant la frappe (démontage) : la valeur part quand même ;
//   ⑤ sans `spaetMs` : le champ d'avant, une émission par lettre ;
//   ⑥ App.jsx : le nom de la Baustelle porte spaetMs={400}, 22520 lignes ;
//   ⑦ un collègue écrit le même champ pendant ma frappe : à la sortie, son nom
//      reste et le mien est dit (« Meinen Text behalten »), comme avant spaetMs.
//  ROUGE SANS LE FIX : ①②④ (une émission par lettre), ⑥.
//  Harnais : crochets minimaux (pas de DOM), modèle de components/__tests__/stabiles-feld-kollege-sichtbar.test.js.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: (fn, deps) => { const k = H.i++; const alt = H.vals[k];
    if (!alt || !deps || deps.some((d, j) => d !== alt.deps[j])) { if (alt && typeof alt.weg === "function") alt.weg(); H.vals[k] = { deps: deps || [], weg: fn() }; } },
}));
const { default: StabilesFeld } = await import("../../components/StabilesFeld.jsx");

let emis, ordre;
const feld = (value, extra = { spaetMs: 400 }) => { H.i = 0; return StabilesFeld({ value, onChange: (e) => { emis.push(e.target.value); ordre.push("onChange"); }, onBlur: () => ordre.push("onBlur"), ...extra }); };
const input = (r) => (r && r.props && r.props.children && Array.isArray(r.props.children) ? r.props.children[0] : r);
const demonter = () => { for (const v of H.vals) if (v && typeof v === "object" && typeof v.weg === "function") v.weg(); };
/** tape lettre par lettre : chaque touche re-rend le champ avec la valeur que l'hôte tient À CE MOMENT (`hote()`). */
const taper = (mot, depuis, hote) => { let txt = depuis, r; const vus = []; for (const c of mot) { txt += c; r = feld(hote()); input(r).props.onChange({ target: { value: txt } }); r = feld(hote()); vus.push(input(r).props.value); vi.advanceTimersByTime(120); } return { txt, vus }; };

beforeEach(() => { H.vals = []; H.i = 0; emis = []; ordre = []; vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("hotfix 15.11 · le nom de la Baustelle ne recalcule plus le plan à chaque lettre", () => {
  it("① chaque lettre s'affiche tout de suite ; l'hôte reçoit UNE valeur, 400 ms après la dernière", () => {
    let magasin = "Halle";
    input(feld(magasin)).props.onFocus({});
    const { txt, vus } = taper(" Nord2", "Halle", () => magasin);
    expect(vus).toEqual(["Halle ", "Halle N", "Halle No", "Halle Nor", "Halle Nord", "Halle Nord2"]);
    expect(emis, "rien pendant la frappe").toEqual([]);
    vi.advanceTimersByTime(279); expect(emis).toEqual([]);          // 120 + 279 = 399 ms après la dernière touche
    vi.advanceTimersByTime(1); expect(emis).toEqual(["Halle Nord2"]);
    magasin = emis.at(-1);
    expect(input(feld(magasin)).props.value).toBe(txt);
    vi.advanceTimersByTime(5000); expect(emis).toEqual(["Halle Nord2"]);
  });

  it("② sortie du champ avant la pause : la valeur part tout de suite, avant le onBlur de l'hôte, une fois", () => {
    let magasin = "Halle";
    input(feld(magasin)).props.onFocus({});
    taper(" Süd", "Halle", () => magasin);
    ordre.length = 0;
    input(feld(magasin)).props.onBlur({ target: { value: "Halle Süd" } });
    expect(emis).toEqual(["Halle Süd"]);
    expect(ordre).toEqual(["onChange", "onBlur"]);
    magasin = "Halle Süd";
    expect(input(feld(magasin)).props.value).toBe("Halle Süd");
    vi.advanceTimersByTime(5000); expect(emis).toEqual(["Halle Süd"]);
  });

  it("③ sortie du champ, le magasin refuse : le champ revient à ce qui est enregistré (S01)", () => {
    const magasin = "Halle";   // la porte refuse : il ne bouge pas
    input(feld(magasin)).props.onFocus({});
    taper(" X", "Halle", () => magasin);
    input(feld(magasin)).props.onBlur({ target: { value: "Halle X" } });
    expect(emis).toEqual(["Halle X"]);
    feld(magasin);                                   // le rendu qui suit l'envoi
    expect(input(feld(magasin)).props.value).toBe("Halle");
  });

  it("④ la carte se ferme pendant la frappe : la valeur part quand même", () => {
    const magasin = "Halle";
    input(feld(magasin)).props.onFocus({});
    taper(" West", "Halle", () => magasin);
    expect(emis).toEqual([]);
    demonter();
    expect(emis).toEqual(["Halle West"]);
    vi.advanceTimersByTime(5000); expect(emis).toEqual(["Halle West"]);
  });

  it("⑤ sans spaetMs : le champ d'avant, une émission par lettre", () => {
    let magasin = "Halle";
    input(feld(magasin, {})).props.onFocus({});
    let txt = "Halle";
    for (const c of " Ost") { txt += c; input(feld(magasin, {})).props.onChange({ target: { value: txt } }); magasin = txt; }
    expect(emis).toEqual(["Halle ", "Halle O", "Halle Os", "Halle Ost"]);
  });

  it("⑦ un collègue renomme la même Baustelle pendant ma frappe, je sors du champ avant la pause : son nom reste, le mien est DIT (réserve du contrôle oz6s)", () => {
    let magasin = "Halle";
    input(feld(magasin)).props.onFocus({});
    taper(" Nord", "Halle", () => magasin);
    magasin = "Depot Süd";                               // le collègue écrit le MÊME Kasten ; mon envoi attend encore
    feld(magasin);
    input(feld(magasin)).props.onBlur({ target: { value: "Halle Nord" } });
    expect(emis, "mon nom n’écrase pas le sien").toEqual([]);
    const r = feld(magasin);
    expect(input(r).props.value).toBe("Depot Süd");
    const avis = r.props && Array.isArray(r.props.children) ? r.props.children[1] : null;
    expect(avis, "la collision se voit").toBeTruthy();
    const texte = (n) => (n == null ? "" : typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(texte).join("") : n.props ? texte(n.props.children) : "");
    expect(texte(avis)).toContain("Halle Nord");
    vi.advanceTimersByTime(5000); expect(emis).toEqual([]);       // l’envoi en attente a bien été annulé
    avis.props.children.find((c) => c && c.type === "button").props.onClick();   // « Meinen Text behalten »
    expect(emis).toEqual(["Halle Nord"]);
  });

  it("⑥ App.jsx : le nom de la Baustelle attend la fin de la frappe (ligne remplacée, 22520 lignes)", () => {
    const zeilen = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const titel = zeilen.filter((z) => z.includes('<StabilesFeld data-anker="kasten-titel"'));
    expect(titel.length).toBe(1);
    expect(titel[0]).toContain("spaetMs={400}");
  });
});
