// ============================================================
//  FEHLER 20 · 30.10.2026 — Auflage K4-PRÜFER-RS (#43 6525688016) zu
//  `fix/rechte-schirm` : Mutation M2 « Auswahl nicht ans Profil gebunden »
//  blieb in `k4-rechte-schirm-pglite` grün. Diese Bank deckt sie ab.
//
//  Module je Profil, gespielt wie ein Klick (Muster
//  sim5-adresse-uebernehmen-klick : React-Hooks als Zustandstabelle,
//  JosanWahl als schlichtes <select>, kein DOM, keine Datenbank) :
//   ① Profil A wählt für ein Modul einen anderen Modus → A's Vorschau nennt
//     die Änderung.
//   ② Wechsel auf Profil B → B zeigt seinen eigenen Stand, die Vorschau sagt
//     « Keine Änderung », Speichern ist gesperrt : A's Auswahl wird nie auf B
//     gespeichert.
//  Kein Rechtewert wird gesetzt : die Tabelle sind die Standards des Codes.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

const krochen = vi.hoisted(() => ({ zustaende: [], effekte: [], i: 0, k: 0 }));
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return {
    ...vrai,
    useState: (anfang) => {
      const i = krochen.i++;
      if (!(i in krochen.zustaende)) krochen.zustaende[i] = typeof anfang === "function" ? anfang() : anfang;
      return [krochen.zustaende[i], (v) => { krochen.zustaende[i] = typeof v === "function" ? v(krochen.zustaende[i]) : v; }];
    },
    useEffect: (f, deps) => {
      const k = krochen.k++;
      const alt = krochen.effekte[k];
      const gleich = alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, n) => Object.is(d, alt.deps[n]));
      if (gleich) return;
      if (alt && typeof alt.weg === "function") alt.weg();
      krochen.effekte[k] = { deps, weg: f() };
    },
    useMemo: (f) => f(),
    useCallback: (f) => f,
  };
});
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: ({ children, ...p }) => createElement("select", p, children) };
});

const { default: ModuleJeProfil } = await import("../../modules/rechte/ModuleJeProfil.jsx");
const { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { rollenMitRecht } = await import("../../lib/rechte.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { modulListe, modusVon, modiFuer, rechteVonRolle, vorschauBerechnen } = await import("../../lib/rechteModule.js");

const A = "fuhrpark", B = "kraftstoff";
const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function baum(el, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") { baum(el.type(el.props || {}), aus); return; }
  aus.push(el);
  if (el.props && el.props.children !== undefined) baum(el.props.children, aus);
}
function rendern() {
  krochen.i = 0; krochen.k = 0;
  const aus = [];
  baum(ModuleJeProfil({ rolleStart: A, supabase: {} }), aus);
  return aus;
}
const anker = (k, a) => k.find((x) => x.props && x.props["data-anker"] === a);
const aenderungen = (k) => k.filter((x) => x.type === "code").length;

let modul, ist, ziel;
beforeAll(() => {
  // die Tabelle = die Standards des Codes (live, damit der Schirm Änderungen zulässt)
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  setRechteKatalog(rechteKatalog().map((e) => e.recht));
  expect(setRechteZeilen(zeilen)).toBe(true);
  // ein Modul, das A und B gleich haben, mit einem Zielmodus, der für BEIDE eine Änderung wäre
  const hatA = rechteVonRolle(A), hatB = rechteVonRolle(B);
  for (const m of modulListe()) {
    const x = modusVon(m.ansicht, hatA);
    if (x !== modusVon(m.ansicht, hatB)) continue;
    const y = modiFuer(A, m).find((z) => z !== x && modiFuer(B, m).includes(z));
    if (!y) continue;
    try {
      if (!vorschauBerechnen(A, { [m.ansicht]: y }, hatA).aenderungen.length) continue;
      if (!vorschauBerechnen(B, { [m.ansicht]: y }, hatB).aenderungen.length) continue;
    } catch { continue; }
    modul = m; ist = x; ziel = y; break;
  }
  expect(modul, "ein Modul, an dem M2 sichtbar wird").toBeTruthy();
});
beforeEach(() => { krochen.zustaende = []; krochen.effekte = []; });
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("FEHLER 20 · M2 · die offene Auswahl gehört EINEM Profil", () => {
  it("① Profil A : die Auswahl erscheint in A's Vorschau", () => {
    let k = rendern();
    anker(k, `module.${modul.ansicht}.${A}`).props.onChange({ target: { value: ziel } });
    k = rendern();
    expect(anker(k, `module.${modul.ansicht}.${A}`).props.value).toBe(ziel);
    expect(aenderungen(k)).toBeGreaterThan(0);
    expect(anker(k, "module.speichern").props.disabled).toBe(false);
  });

  it("② Wechsel auf Profil B : B's Stand, « Keine Änderung », Speichern gesperrt", () => {
    let k = rendern();
    anker(k, `module.${modul.ansicht}.${A}`).props.onChange({ target: { value: ziel } });
    k = rendern();
    anker(k, "module.rolle").props.onChange({ target: { value: B } });
    k = rendern();
    expect(anker(k, `module.${modul.ansicht}.${B}`).props.value, "B zeigt seinen eigenen Modus").toBe(ist);
    expect(aenderungen(k), "keine Änderung aus A's Auswahl in B's Vorschau").toBe(0);
    expect(anker(k, "module.speichern").props.disabled, "Speichern gesperrt").toBe(true);
  });
});
