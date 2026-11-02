// ============================================================
//  r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT : KEIN ERZWUNGENES LAYOUT JE FELD.
//
//  Deploy-Profil 01:29Z (Staging 5640c48a4, CPU×4) : der größte Teil der Zeit
//  auf master/Stammdaten (28,4 s), Plan und Material ist « (program) » —
//  Layout und Stil, erzwungen durch Messungen im Render-Takt :
//  feldPassung.js:34 (kanteSetzen) und :90 (platzhalterPasst),
//  sichtbarWurzel.js:13, getBoundingClientRect 1,3 s ; dazu DatumFeld.jsx:63
//  1,0 s (ein neues Intl-Format je Aufruf).
//
//  Ohne Browser (Node, wie die Nachbarbank r34-sichtbar-wurzel-fenster) wird
//  gezählt, was ein Layout erzwingt : eine DOM-Schreibung vor einer Lesung.
//   ① platzhalterPasst hängt kein <span> mehr an <body> (Basis : 1 je Aufruf)
//     und urteilt gleich (passt ⇔ Breite ≤ Innenbreite + 1) ;
//   ② kanteSetzen schreibt in Ruhelage keine Höhe (Basis : 1 je Aufruf) ;
//     wo es kürzt, kürzt es auf dieselbe Höhe ;
//   ③ sichtbarWurzel : 100 Blöcke unter demselben Elternteil lesen die
//     Ahnenkette EINMAL (Basis : 100 ×) ; nach der Mikroaufgabe wieder live ;
//   ④ DatumFeld : 300 Felder mit 10 Tagen rufen toLocaleDateString höchstens
//     10× (Basis : 600×) und zeigen denselben Text.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** Ein Element-Ersatz : Stil mit gezählten Schreibungen von maxHeight. */
function element(extra = {}) {
  const z = { schreib: 0 };
  let mh = "";
  const style = {};
  Object.defineProperty(style, "maxHeight", { get: () => mh, set: (v) => { z.schreib += 1; mh = v; }, enumerable: true });
  return Object.assign({ style, __z: z, setAttribute() {}, remove() {}, getBoundingClientRect: () => ({ top: 0, bottom: 0, height: 0, width: 0 }) }, extra);
}

describe("r3638 TEMPO-MAT · Layout-Last", () => {
  it("① platzhalterPasst : kein <span> an <body>, dasselbe Urteil", async () => {
    const angehaengt = { n: 0 };
    const body = { appendChild: () => { angehaengt.n += 1; } };
    vi.stubGlobal("document", { body, createElement: () => element({ getBoundingClientRect: () => ({ width: 7 * 30 }) }) });
    vi.stubGlobal("getComputedStyle", () => ({ paddingLeft: "8px", paddingRight: "8px", font: "14px X", fontSize: "14px", fontFamily: "X", fontWeight: "400", fontStyle: "normal", letterSpacing: "normal" }));
    vi.stubGlobal("OffscreenCanvas", class { getContext() { return { font: "", measureText: (t) => ({ width: 7 * t.length }) }; } });
    const { platzhalterPasst } = await import("../../lib/feldPassung.js");
    const feld = { clientWidth: 200 };   // Innenbreite 184
    const urteile = [];
    for (let i = 0; i < 50; i++) {
      urteile.push(platzhalterPasst(feld, "x".repeat(26)));   // 182 ≤ 185
      urteile.push(platzhalterPasst(feld, "x".repeat(27)));   // 189 > 185
    }
    console.log(`[r3638 TEMPO-MAT ①] <span> an <body>: ${angehaengt.n} bei 100 Messungen`);
    expect(angehaengt.n).toBe(0);
    expect(urteile.filter((u, i) => u === (i % 2 === 0)).length).toBe(100);
    expect(platzhalterPasst({ clientWidth: 0 }, "lang")).toBe(true);   // ohne messbare Breite : ja
  });

  it("② kanteSetzen : in Ruhelage keine Schreibung, gekürzt auf dieselbe Höhe", async () => {
    vi.stubGlobal("getComputedStyle", (el) => ({ maxHeight: el.style.maxHeight || "400px", overflowY: "auto", boxSizing: "border-box", borderTopWidth: "1px", borderBottomWidth: "1px" }));
    const { kanteSetzen } = await import("../../lib/feldPassung.js");
    const ruhig = element({ clientHeight: 300, scrollHeight: 300, clientTop: 0, scrollTop: 0, querySelectorAll: () => [] });
    for (let i = 0; i < 20; i++) expect(kanteSetzen(ruhig)).toBe(null);
    console.log(`[r3638 TEMPO-MAT ②] Schreibungen von maxHeight in Ruhelage: ${ruhig.__z.schreib} bei 20 Läufen`);
    expect(ruhig.__z.schreib).toBe(0);
    const knopf = { getBoundingClientRect: () => ({ top: 380, bottom: 420, height: 40, width: 80 }) };
    const lang = element({ clientHeight: 400, scrollHeight: 900, clientTop: 0, scrollTop: 0, querySelectorAll: () => [knopf], getBoundingClientRect: () => ({ top: 0 }) });
    expect(kanteSetzen(lang)).toBe(374);
    expect(lang.style.maxHeight).toBe("376px");
  });

  it("③ sichtbarWurzel : die Ahnenkette einmal je synchronem Durchgang, danach wieder live", async () => {
    const knoten = (name, parent, oy = "visible", sh = 100, ch = 100) => ({ name, parentElement: parent, __oy: oy, scrollHeight: sh, clientHeight: ch });
    const html = knoten("html", null, "auto", 28084, 1000);
    const body = knoten("body", html);
    let p = knoten("main", body);
    for (let i = 0; i < 6; i++) p = knoten(`div${i}`, p);
    const wrap = knoten("wrap", p);
    const liste = knoten("liste", wrap);
    const gelesen = { n: 0 };
    vi.stubGlobal("document", { documentElement: html, body, scrollingElement: html });
    vi.stubGlobal("getComputedStyle", (el) => { gelesen.n += 1; return { overflowY: el.__oy }; });
    const { sichtbarWurzel } = await import("../../components/sichtbarWurzel.js");
    for (let i = 0; i < 100; i++) expect(sichtbarWurzel(liste)).toBe(null);   // SichtbarBlock : Start = el.parentElement, für alle Blöcke dasselbe
    console.log(`[r3638 TEMPO-MAT ③] getComputedStyle: ${gelesen.n} für 100 Blöcke (Tiefe 9)`);
    expect(gelesen.n).toBeLessThanOrEqual(9);
    await Promise.resolve();
    wrap.__oy = "auto"; wrap.scrollHeight = 2000; wrap.clientHeight = 600;   // der Kasten rollt jetzt
    expect(sichtbarWurzel(liste)).toBe(wrap);
  });

  it("④ DatumFeld : der Anzeigetext je (Sprache, Tag) einmal, derselbe Text", async () => {
    const orig = Date.prototype.toLocaleDateString;
    const aufrufe = { n: 0 };
    vi.spyOn(Date.prototype, "toLocaleDateString").mockImplementation(function (...a) { aufrufe.n += 1; return orig.apply(this, a); });
    const { default: DatumFeld } = await import("../../components/DatumFeld.jsx");
    const tage = Array.from({ length: 10 }, (_, i) => `2026-11-${String(i + 1).padStart(2, "0")}`);
    const html = renderToStaticMarkup(<div>{Array.from({ length: 300 }, (_, i) => <DatumFeld key={i} value={tage[i % 10]} onChange={() => {}} />)}</div>);
    console.log(`[r3638 TEMPO-MAT ④] toLocaleDateString: ${aufrufe.n} für 300 Felder mit 10 Tagen`);
    expect(aufrufe.n).toBeLessThanOrEqual(10);
    vi.restoreAllMocks();
    const { activeLocale } = await import("../../i18n.js");
    const erwartet = new Date(2026, 10, 3).toLocaleDateString(activeLocale(), { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
    expect(html).toContain(`title="${erwartet}"`);
    expect(html.split(erwartet).length - 1).toBe(60);   // 30 Felder × (title + Calque)
  });
});
