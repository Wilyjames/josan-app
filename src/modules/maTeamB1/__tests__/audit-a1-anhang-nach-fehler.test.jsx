// AUDIT A1 (30.11.2026) — BANC ROUGE : après un envoi tombé, la NOUVELLE pièce jointe choisie ne part pas ;
// c'est l'ANCIENNE (déjà téléversée, gardée dans anhangRef) qui part, sous son ancien nom.
// TeamFil.jsx l.166/168 : `if (f) setAnhang(f)` ne remet pas `anhangRef.current` à null (seul « × » l.162 le fait).
// Harnais : un React minimal (useState/useRef en tableau d'emplacements), le geste réel appelé sur l'arbre rendu.
import { describe, it, expect, vi } from "vitest";

const H = { slots: [], i: 0 };
vi.mock("react", () => {
  const useState = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }]; };
  const useRef = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = { current: init }; return H.slots[i]; };
  const noop = () => {};
  return { default: {}, useState, useRef, useEffect: noop, useLayoutEffect: noop, useMemo: (f) => f(), useCallback: (f) => f, memo: (c) => c };
});
const gesendet = []; let fehlerBeimNaechsten = true;
vi.mock("../../chat/hooks.js", () => ({ useKonversation: () => ({ list: [], senden: async (m) => {
  if (fehlerBeimNaechsten) { fehlerBeimNaechsten = false; throw new Error("Failed to fetch"); }
  gesendet.push(m); return { ok: true }; } }) }));
vi.mock("../../chat/useReaktionen.js", () => ({ useReaktionen: () => ({ gesten: () => ({}) }) }));
vi.mock("../../chat/components/Reaktionen.jsx", () => ({ default: () => null }));
vi.mock("../../chat/components/ChatAnhang.jsx", () => ({ default: () => null }));
vi.mock("../../chat/components/ChatSprache.jsx", () => ({ default: () => null }));
vi.mock("../../chat/components/WaEmoji.jsx", () => ({ default: () => null }));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));
vi.mock("../teamEntwurf.js", () => ({ useTeamEntwurf: (fil, anfang) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = anfang || "";
  return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }]; } }));
const hochgeladen = [];
vi.mock("../../../lib/files.js", () => ({ prepFile: async (f) => ({ name: f.name }), saveFile: async (id, pf) => { hochgeladen.push(pf.name); } }));

const { default: TeamFil } = await import("../TeamFil.jsx");
const AKTIV = { art: "abteilung", konvId: "a_lohn_ma-13", abteilung: { id: "lohn", label: "Lohn" } };
const render = () => { H.i = 0; return TeamFil({ aktiv: AKTIV, name: "Ich", michId: "ma-13" }); };
function finde(knoten, pred, out = []) {
  if (!knoten || typeof knoten !== "object") return out;
  if (Array.isArray(knoten)) { knoten.forEach((k) => finde(k, pred, out)); return out; }
  if (knoten.props) { if (pred(knoten)) out.push(knoten); finde(knoten.props.children, pred, out); }
  return out;
}
const dateiWaehlen = (baum, name) => { const inp = finde(baum, (k) => k.type === "input" && k.props.type === "file" && !k.props.capture)[0];
  inp.props.onChange({ target: { files: [{ name }], value: "x" } }); };
const sendenKnopf = (baum) => finde(baum, (k) => k.type === "button" && k.props["data-a"] === "w-senden")[0];

describe("AUDIT A1 · TeamFil : pièce jointe changée après un envoi tombé", () => {
  it("la pièce choisie EN DERNIER est celle qui part", async () => {
    dateiWaehlen(render(), "A.jpg");
    await sendenKnopf(render()).props.onClick();          // téléverse A, puis l'envoi tombe (réseau)
    expect(hochgeladen).toEqual(["A.jpg"]); expect(gesendet).toHaveLength(0);
    dateiWaehlen(render(), "B.jpg");                       // le Mitarbeiter choisit une AUTRE photo (sans « × »)
    const baum = render();
    expect(finde(baum, (k) => k.type === "span" && k.props.children === "B.jpg")).toHaveLength(1);   // l'écran montre B
    await sendenKnopf(baum).props.onClick();
    expect(gesendet).toHaveLength(1);
    expect(gesendet[0].dateiName).toBe("B.jpg");           // ROUGE aujourd'hui : « A.jpg » part
    expect(hochgeladen).toContain("B.jpg");                // ROUGE aujourd'hui : B n'est jamais téléversée
  });
});
