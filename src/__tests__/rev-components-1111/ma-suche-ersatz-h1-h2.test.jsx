// ============================================================
//  REV-COMPONENTS 10–11 (11.11.2026) — LA LOUPE DE REPLI DU MITARBEITER
//  (MaSearch, montée quand MQ_SUCHE.blatt est faux), signalées par l'audit
//  « suche » (a/mod-suche-1111, H1/H2) :
//   H2 · un Antrag `urlaub` / `in_pruefung` s'affichait « urlaub »,
//        « in_pruefung » — les codes de la base, pas des mots ;
//   H1·S1 · « ↓ » tapé AVANT les résultats posait l'option active à −1 :
//        les résultats arrivés, Entrée ne faisait rien ;
//   H1·S2 · pendant que le matériel se lit, la loupe disait
//        « Nichts gefunden. ».
//  Bancs de COMPORTEMENT : la fonction pure, et le composant appelé avec un
//  `useState` à mémoire.
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";

let slots = [], iS = 0;
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (v) => { const i = iS++; if (!(i in slots)) slots[i] = typeof v === "function" ? v() : v; return [slots[i], (x) => { slots[i] = typeof x === "function" ? x(slots[i]) : x; }]; },
    useEffect: () => {}, useRef: (v) => ({ current: v }), useMemo: (f) => f(), useSyncExternalStore: (_ab, lesen) => lesen() };
});
let MATERIAL;
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => MATERIAL }));
beforeEach(() => { slots = []; MATERIAL = { laedt: false, inventar: [], bewegungen: [] }; });

const finde = (el, pred) => {
  if (!el || typeof el !== "object") return null;
  if (el.props && pred(el)) return el;
  for (const c of [].concat((el.props && el.props.children) || [])) { const r = finde(c, pred); if (r) return r; }
  return null;
};
const text = (el) => (el == null || typeof el === "boolean" ? "" : typeof el !== "object" ? String(el) : [].concat(el.props && el.props.children).map(text).join(""));

it("H2 · un Antrag se lit en mots allemands, et se trouve aussi par eux", async () => {
  const { maSuchTreffer } = await import("../../components/MaSearch.jsx");
  const antraege = [{ id: "a1", name: "Person A", typ: "urlaub", status: "in_pruefung", detail: "Sommer" }];
  const [r] = maSuchTreffer({ q: "sommer", name: "Person A", antraege });
  expect(r.titel).toBe("Urlaubsantrag");   // P010-5 : le mot du Mitarbeiter (chat/gesendetAnsicht.js#TITEL)
  expect(r.sub).toBe("In Prüfung · Sommer");   // RÉÉCRIT ET DÉCLARÉ (T27 suite, OUI M2 13:00Z) : le mot vient de LA table statusWort (majuscule) ; toujours de l'allemand, jamais le code
  expect(maSuchTreffer({ q: "urlaubsantrag", name: "Person A", antraege })).toHaveLength(1);
  expect(maSuchTreffer({ q: "sommer", name: "Person A", antraege: [{ ...antraege[0], typ: "neuart", status: "x_y" }] })[0])
    .toMatchObject({ titel: "neuart", sub: "x_y · Sommer" });   // un code inconnu reste lisible tel quel, rien d'inventé
});

const rendern = async (props) => { const { default: MaSearch } = await import("../../components/MaSearch.jsx"); iS = 0; return MaSearch(props); };

it("H1·S1 · « ↓ » avant les résultats : Entrée ouvre quand même le premier", async () => {
  const onNavigate = vi.fn();
  const leer = { data: { weeks: [] }, name: "Person A", antraege: [], onNavigate, onClose: () => {} };
  slots[0] = "so";
  const baum = await rendern(leer);
  const feld = () => finde(baum, (e) => e.props.role === "combobox");
  feld().props.onKeyDown({ key: "ArrowDown", preventDefault() {} });
  const voll = { ...leer, antraege: [{ id: "a1", name: "Person A", typ: "urlaub", status: "eingereicht", detail: "Sommer" }] };
  const b2 = await rendern(voll);
  finde(b2, (e) => e.props.role === "combobox").props.onKeyDown({ key: "Enter", preventDefault() {} });
  expect(onNavigate).toHaveBeenCalledWith("antr", null);
});

it("H1·S2 · le matériel se lit encore : « Wird geladen … », pas « Nichts gefunden. »", async () => {
  MATERIAL = { laedt: true, inventar: [], bewegungen: [] };
  slots[0] = "warnweste";
  const t = text(await rendern({ data: { weeks: [] }, name: "Person A", antraege: [], onClose: () => {} }));
  expect(t).toContain("Wird geladen …");
  expect(t).not.toContain("Nichts gefunden.");
  MATERIAL = { laedt: false, inventar: [], bewegungen: [] };
  slots = []; slots[0] = "warnweste";
  expect(text(await rendern({ data: { weeks: [] }, name: "Person A", antraege: [], onClose: () => {} }))).toContain("Nichts gefunden.");
});
