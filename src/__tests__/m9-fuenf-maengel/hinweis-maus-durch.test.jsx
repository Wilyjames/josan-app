// ============================================================
//  M9 (01.12) · LOT g ③ — WirtschaftCockpit : la puce Status (<Hinweis>) et la ligne qui se déplie.
//  Depuis MOBIL-B, <Hinweis> arrête la propagation de TOUT clic : au bureau, le clic souris sur la puce ne dépliait
//  plus la ligne du pilotage. AN (`ui:fuenf_maengel_1201`) : le Cockpit pose `mausDurch` ; un clic SOURIS
//  (pointerType « mouse ») remonte à la ligne, sans bulle ; un TAP (pointerType « touch ») garde la bulle et
//  ne déplie pas. AUS : la puce d'hier (stopPropagation pour tout pointeur).
//  Sans DOM dans ce dépôt : le composant est appelé tel quel, ses hooks servis par un faux React, et le banc joue
//  pointerdown puis click sur l'élément rendu. ROUGE sans le correctif (le clic souris s'arrête). Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";

// Un faux React minimal : un seul composant, rendu à la main, état gardé entre deux « rendus ».
const H = vi.hoisted(() => ({ zustaende: [], refs: [], i: 0, r: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R,
    useState: (init) => { const k = H.i++; if (!(k in H.zustaende)) H.zustaende[k] = typeof init === "function" ? init() : init;
      return [H.zustaende[k], (v) => { H.zustaende[k] = typeof v === "function" ? v(H.zustaende[k]) : v; }]; },
    useRef: (init) => { const k = H.r++; if (!(k in H.refs)) H.refs[k] = { current: init }; return H.refs[k]; },
    useEffect: () => {}, useId: () => ":r1:" };
});
const { default: Hinweis } = await import("../../components/Hinweis.jsx");
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
const { fuenfMaengelAn } = await import("../../lib/fuenfMaengel.js");

function rendern(props) { H.i = 0; H.r = 0; return Hinweis({ title: "Marge unter Ziel · Kosten offen", children: "Gelb", ...props }); }
/** Joue un geste complet (pointerdown puis click) ; rend { gestoppt, offen }. La ligne se déplie ⇔ non gestoppt. */
function geste(props, pointerType) {
  let el = rendern(props);
  el.props.onPointerDown({ pointerType });
  el = rendern(props);
  let gestoppt = false;
  el.props.onClick({ pointerType, target: null, stopPropagation: () => { gestoppt = true; } });
  rendern(props);
  return { gestoppt, offen: H.zustaende[0].offen };
}
beforeEach(() => { H.zustaende = []; H.refs = []; });
afterEach(() => schalterLeserSetzen(null));

describe("M9 ③ · <Hinweis> au bureau et au doigt", () => {
  it("AUS (sans mausDurch) : clic souris ARRÊTÉ — la puce d'hier (MOBIL-B)", () => {
    expect(geste({}, "mouse").gestoppt).toBe(true);
  });
  it("AN : clic SOURIS → la ligne se déplie (non arrêté), pas de bulle", () => {
    const r = geste({ mausDurch: true }, "mouse");
    expect(r.gestoppt).toBe(false);
    expect(r.offen).toBe(false);
  });
  it("AN : TAP au doigt → arrêté, la bulle s'ouvre (rien de perdu)", () => {
    const r = geste({ mausDurch: true }, "touch");
    expect(r.gestoppt).toBe(true);
    expect(r.offen).toBe(true);
  });
  it("AN : stylet → comme le doigt", () => {
    expect(geste({ mausDurch: true }, "pen").gestoppt).toBe(true);
  });
  it("AN : un tap après un clic souris garde la bulle (le pointeur est relu à chaque geste)", () => {
    geste({ mausDurch: true }, "mouse");
    const r = geste({ mausDurch: true }, "touch");
    expect(r.gestoppt).toBe(true);
    expect(r.offen).toBe(true);
  });
  it("mausDurch n'atteint pas le DOM (prop retirée)", () => {
    expect("mausDurch" in rendern({ mausDurch: true }).props).toBe(false);
  });
});

describe("M9 ③ · WirtschaftCockpit pose mausDurch sous la clé", () => {
  const Q = readFileSync(new URL("../../modules/statistik/components/WirtschaftCockpit.jsx", import.meta.url), "utf8");
  it("la puce Status lit ui:fuenf_maengel_1201", () => {
    expect(Q).toMatch(/<Hinweis mausDurch=\{fuenfMaengelAn\(\)\} className=\{"wchip "/);
    const balise = Q.slice(Q.indexOf("<Hinweis mausDurch="), Q.indexOf(">", Q.indexOf('title={r.status.gruende')) + 1);   // M9 (01.12) : réserve M3 (2), la balise ouvrante entière (hier : seul son début était lu)
    expect(balise).toMatch(/^<Hinweis mausDurch=\{fuenfMaengelAn\(\)\} className=\{"wchip " \+ \(STATUS_CHIP\[r\.status\.stufe\] \|\| "slate"\)\}\s+title=\{r\.status\.gruende\.join\(" · "\)\}>$/);   // aucun commentaire `//` dans la balise
  });
  it("la clé : seule « an » allume", () => {
    expect(fuenfMaengelAn()).toBe(false);
    schalterLeserSetzen(() => ({ "ui:fuenf_maengel_1201": "ein" })); expect(fuenfMaengelAn()).toBe(false);
    schalterLeserSetzen(() => ({ "ui:fuenf_maengel_1201": "an" })); expect(fuenfMaengelAn()).toBe(true);
  });
});
