// AUDIT A1 (30.11.2026) — même défaut que TeamFil l.166/168, sur l'ancien fil (MaChatSchichten · ChatFil l.820) :
// après un envoi tombé, la NOUVELLE pièce jointe choisie ne part pas ; l'ANCIENNE (déjà téléversée, gardée
// dans anhangRef) part sous son ancien nom, avec l'ancienne clé d'envoi.
// Harnais : un React minimal (useState/useRef en tableau d'emplacements), le geste réel appelé sur l'arbre rendu.
// Données inventées.
import { describe, it, expect, vi } from "vitest";

const H = { slots: [], i: 0 };
vi.mock("react", () => {
  const useState = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }]; };
  const useRef = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = { current: init }; return H.slots[i]; };
  const noop = () => {};
  return { default: {}, useState, useRef, useEffect: noop, useLayoutEffect: noop, useMemo: (f) => f(), useCallback: (f) => f, memo: (c) => c };
});
const gesendet = [], schluessel = []; let fehlerBeimNaechsten = true;
vi.mock("../hooks.js", () => ({
  useKonversation: () => ({ list: [], senden: async (m) => { schluessel.push(m.sendeSchluessel);
    if (fehlerBeimNaechsten) { fehlerBeimNaechsten = false; throw new Error("Failed to fetch"); }
    gesendet.push(m); return { ok: true }; } }),
  useMaBaustellen: () => [], useMaSchichten: () => [], useSchichtUnread: () => ({}), useMeineAbteilungsFaeden: () => [],
}));
vi.mock("../repository.js", () => ({ chatRepository: { alsGelesen: async () => {} } }));
vi.mock("../useReaktionen.js", () => ({ useReaktionen: () => ({ gesten: () => ({}) }) }));
vi.mock("../useFadenStatus.js", () => ({ useFadenStatus: () => () => null }));
vi.mock("../useUmfragen.js", () => ({ useUmfragen: () => ({}) }));
vi.mock("../useTermine.js", () => ({ useTermine: () => ({}) }));
vi.mock("../useTabbarHoehe.js", () => ({ useTabbarHoehe: () => () => {}, fadenEndeZeigen: () => {} }));
vi.mock("../components/Reaktionen.jsx", () => ({ default: () => null }));
vi.mock("../components/ChatAnhang.jsx", () => ({ default: () => null }));
vi.mock("../components/ChatSprache.jsx", () => ({ default: () => null, SpracheBlase: () => null }));
vi.mock("../components/ChatStatus.jsx", () => ({ default: () => null, StatusPuce: () => null }));
vi.mock("../components/ChatTermin.jsx", () => ({ TerminKarte: () => null, TerminErstellen: () => null }));
vi.mock("../components/ChatUmfrage.jsx", () => ({ UmfrageKarte: () => null, UmfrageErstellen: () => null }));
vi.mock("../maKanaele/MaTodoKarten.jsx", () => ({ default: () => null }));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));
const hochgeladen = [];
vi.mock("../../../lib/files.js", async (orig) => ({ ...(await orig()), prepFile: async (f) => ({ name: f.name }), saveFile: async (id, pf) => { hochgeladen.push(pf.name); } }));

const { ChatFil } = await import("../components/MaChatSchichten.jsx");
const AKTIV = { art: "abteilung", konvId: "a_lohn_ma-27", abteilung: { id: "lohn", label: "Lohn" }, schicht: null, archiviert: false };
const render = () => { H.i = 0; return ChatFil({ aktiv: AKTIV, data: { weeks: [] }, name: "Ich", michId: "ma-27", tt: (s) => s, onZurueck: () => {} }); };
function finde(knoten, pred, out = []) {
  if (!knoten || typeof knoten !== "object") return out;
  if (Array.isArray(knoten)) { knoten.forEach((k) => finde(k, pred, out)); return out; }
  if (knoten.props) { if (pred(knoten)) out.push(knoten); finde(knoten.props.children, pred, out); }
  return out;
}
const dateiWaehlen = (baum, name) => { const inp = finde(baum, (k) => k.type === "input" && k.props.type === "file")[0];
  inp.props.onChange({ target: { files: [{ name }], value: "x" } }); };
const sendenKnopf = (baum) => finde(baum, (k) => k.type === "button" && /\bsendbtn\b/.test(k.props.className || ""))[0];

describe("AUDIT A1 · ChatFil (MaChatSchichten) : pièce jointe changée après un envoi tombé", () => {
  it("la pièce choisie EN DERNIER est celle qui part, sous une clé d'envoi neuve", async () => {
    dateiWaehlen(render(), "Lieferschein-1.pdf");
    await sendenKnopf(render()).props.onClick();          // téléverse 1, puis l'envoi tombe (réseau)
    expect(hochgeladen).toEqual(["Lieferschein-1.pdf"]); expect(gesendet).toHaveLength(0);
    dateiWaehlen(render(), "Lieferschein-2.pdf");          // une AUTRE pièce, sans « × »
    await sendenKnopf(render()).props.onClick();
    expect(gesendet).toHaveLength(1);
    expect(gesendet[0].dateiName).toBe("Lieferschein-2.pdf");
    expect(hochgeladen).toContain("Lieferschein-2.pdf");
    expect(schluessel).toHaveLength(2);
    expect(schluessel[1]).not.toBe(schluessel[0]);         // une autre pièce = une autre rédaction : pas de rejeu sur l'ancien message
  });
});
