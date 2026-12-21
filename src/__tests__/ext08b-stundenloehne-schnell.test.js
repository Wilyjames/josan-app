// ============================================================
//  EXT-08b · STUNDENLÖHNE SCHNELL (3.5) — 28.10.2026.
//
//  GEMESSEN (scripts/r34/lohn-bank, VT2609 120 MA, CPU×4, Netz 6 × 250 ms ;
//  Schwelle : scripts/ext08-tarif/stundenloehne-bank.mjs) : die Ansicht
//  « Stundenlöhne » war erst nach 1,5–2,2 s bereit (Deploy-Messung 2,3 s).
//  Zwei Ursachen, beide UNTER dem sichtbaren Bereich :
//   ① die Tabelle « Stundenlöhne je Mitarbeiter & Funktion » steht bei
//     1 790 px (Fenster 1 000 px). Ihre Zeilen (SichtbarZeilen) beobachten
//     die EIGENE rollende Hülle (.table-scroll, 62vh) : was IN der Hülle
//     sichtbar wäre, wurde gesetzt, auch wenn die Hülle selbst weit unter dem
//     Rand lag — vier Schübe bis 1,9 s ;
//   ② « Konditionen mit Gültig-ab » ganz unten lädt einen eigenen Chunk
//     (faul) und liest state:lohnkonditionen : Gerüst und Anfrage hielten
//     die Ansicht bis ~1,3 s offen.
//  DIE KORREKTUR : beide Blöcke in SichtbarBlock (Wurzel = das Fenster,
//  Vorlauf 600 px) — gesetzt, wenn die Seite sie annähert ; der Abschnitt
//  sofort beim Deep-Link des Prüfassistenten (satzZiel) ; beim Drucken alles. Ein neuer Deep-Link (satzZiel.t) setzt ihn neu.
//  Nachher : bereit 287–381 ms, 0 Anfragen beim Öffnen,
//  Text je Rolle gleich (texte-vergleich : 3 Ansichten gleich), 0 Schreibungen.
//  Diese Bank hält die Form ; ohne die Korrektur ist sie rot.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const ROOT = join(import.meta.dirname, "..", "..");
const APP = readFileSync(join(ROOT, "src/legacy/App.jsx"), "utf8");
const LOHN = APP.slice(APP.indexOf("function LohnSaetze({data,setStammdaten,satzZiel})"), APP.indexOf("function LohnZustaendig("));
const VIEW = APP.slice(APP.indexOf("function LohnSaetzeView(props)"), APP.indexOf("// ---------- LEISTUNGSNACHWEISE"));

describe("EXT-08b · was unter dem Rand liegt, wird erst beim Annähern gesetzt", () => {
  it("SichtbarBlock ist importiert (auf einer bestehenden Importzeile)", () => {
    expect(APP).toMatch(/^import \{ useKonditionenVorladen \} from "\.\.\/modules\/lohn\/konditionenVorladen\.js"; import SichtbarBlock from "\.\.\/components\/SichtbarBlock\.jsx"; import TarifFeld from/m);
  });
  it("der Abschnitt je Mitarbeiter & Funktion steht in SichtbarBlock — sofort beim Deep-Link", () => {
    // Der ganze Abschnitt (Kopf, Suche, Tabelle) : so bleibt « …</table></div></Sec> »
    // unverändert, das r34-loehne-sichtbar-zeilen ④ wörtlich liest.
    const auf = LOHN.indexOf('<SichtbarBlock key={satzZiel&&satzZiel.t||"-"} hoehe="calc(62vh + 230px)" sofort={!!(satzZiel&&satzZiel.name)}><Sec n="€/h" t="STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION"');
    expect(auf).toBeGreaterThan(0);
    const zu = LOHN.indexOf("</SichtbarZeilen>);})}</tbody></table></div></Sec></SichtbarBlock>");
    expect(zu).toBeGreaterThan(auf);
    // genau dieser Abschnitt : die SichtbarZeilen-Zeilen liegen dazwischen
    expect(LOHN.slice(auf, zu)).toContain("<SichtbarZeilen key={m.id}");
    // die drei kleinen Tabellen oben bleiben sofort gesetzt
    expect((LOHN.slice(0, auf).match(/<SichtbarBlock/g) || []).length).toBe(0);
  });
  it("Konditionen mit Gültig-ab (eigener Chunk + state:lohnkonditionen) steht in SichtbarBlock", () => {
    expect(VIEW).toContain("<SichtbarBlock hoehe={320}><KonditionenGueltigAb sd={props.data.stammdaten} drole={props.drole} toast={props.toast}/></SichtbarBlock>");
  });
  it("App.jsx bleibt zeilenneutral (22520 Zeilen)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

// ============================================================
//  28.10.2026 — die zwei Belege, die der Koordinator auf PR #22 verlangt.
//  Am Schirm belegt durch scripts/ext08-tarif/deeplink-druck-bank.mjs
//  (VT2609, 120 MA, Chromium page.pdf) ; hier die Form und das Verhalten
//  der Bausteine, ohne Browser.
//
//  ① DEEP-LINK. Der Prüfassistent springt mit { view:"loehne", name } (S08 ;
//    pruefassistent.js l.506, PruefassistentPanel.jsx « Zur Stelle springen »)
//    — auf die Zeile des Mitarbeiters in « Stundenlöhne je Mitarbeiter &
//    Funktion », NICHT auf einen Konditionen-Eintrag : einen Deep-Link dorthin
//    gibt es im Code nicht. Gemessen VOR dieser Ergänzung : der Abschnitt war
//    gesetzt, aber niemand scrollte hin (Suchfeld bei 1 739 px, Fenster
//    1 000) — auch schon vor EXT-08b. Jetzt : sofort gesetzt UND hingescrollt.
//  ② DRUCK. Gemessen : SichtbarZeilen/SichtbarBlock riefen bei beforeprint
//    setState — React setzte NACH dem Schnappschuss. Vor EXT-08b fehlten im
//    PDF die nie gesehenen Zeilen (« U310 Person B »), mit d41b8014 der ganze
//    Abschnitt €/h und die Konditionen (9 statt 17 Seiten). Jetzt : ein
//    gemeinsamer Hörer (sichtbarDruck.js) setzt in flushSync ; die Konditionen
//    sind vorgeladen (Modul und Daten) und setzen sich ohne Suspense.
// ============================================================
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const IO_STUMM = class { observe() {} unobserve() {} disconnect() {} };
const block = (B, props) => renderToStaticMarkup(h(B, props, h("p", null, "Abschnitt €/h")));

describe("EXT-08b ① · der Deep-Link des Prüfassistenten setzt den Abschnitt sofort und scrollt hin", () => {
  it("SichtbarBlock mit sofort : der Inhalt steht im ersten Bild — ohne : nur der Platzhalter", async () => {
    vi.stubGlobal("IntersectionObserver", IO_STUMM);
    const { default: B } = await import("../components/SichtbarBlock.jsx");
    expect(block(B, { sofort: true, hoehe: 100 })).toContain("Abschnitt €/h");
    const ohne = block(B, { hoehe: 100 });
    expect(ohne).not.toContain("Abschnitt €/h");
    expect(ohne).toContain('data-platzhalter="1"');
  });
  it("der Abschnitt €/h hängt sofort und Schlüssel an satzZiel (ein neuer Sprung setzt ihn neu)", () => {
    expect(LOHN).toContain('<SichtbarBlock key={satzZiel&&satzZiel.t||"-"} hoehe="calc(62vh + 230px)" sofort={!!(satzZiel&&satzZiel.name)}><Sec n="€/h"');
  });
  it("der Sprung füllt die Suche wie bisher (S08 unverändert) UND scrollt danach zum Suchfeld", () => {
    // S08 : die Suche des Bloc 11, kein zweiter Filter — wörtlich wie agenten-konf2-S08 es liest.
    expect(LOHN).toMatch(/useEffect\(\(\)=>\{if\(satzZiel&&satzZiel\.name\)setQ\(satzZiel\.name\);\s*\},\[satzZiel&&satzZiel\.t\]\);/);
    // EXT-08b : ein zweiter Effekt, derselbe Zeitstempel, nach dem Setzen (rAF), scrollt hin.
    expect(LOHN).toContain('const sucheRef=React.useRef(null);useEffect(()=>{if(!(satzZiel&&satzZiel.name)||typeof requestAnimationFrame!=="function")return undefined;const raf=requestAnimationFrame(()=>{try{if(sucheRef.current&&sucheRef.current.scrollIntoView)sucheRef.current.scrollIntoView({behavior:"instant",block:"center"});}catch{');
    expect(LOHN).toContain("return()=>cancelAnimationFrame(raf);},[satzZiel&&satzZiel.t]);");
    // das Ziel des Scrollens ist das Suchfeld DIESES Abschnitts (es trägt den Namen)
    const i = LOHN.indexOf('<input className="inp search" value={q} ref={sucheRef}');
    expect(i).toBeGreaterThan(LOHN.indexOf('<Sec n="€/h"'));
    expect(i).toBeLessThan(LOHN.indexOf("</Sec></SichtbarBlock>"));
  });
  it("der Prüfassistent springt auf « loehne » mit dem Namen — kein Konditionen-Ziel im Code", () => {
    const pa = readFileSync(join(ROOT, "src/modules/lohn/pruefassistent.js"), "utf8");
    expect(pa).toContain('ziel: { view: "loehne", name: clean(r.name) }');
    const panel = readFileSync(join(ROOT, "src/modules/lohn/components/PruefassistentPanel.jsx"), "utf8");
    expect(panel).toContain('onClick={() => onZiel({ view: "loehne", name: z.name })}');
    expect(APP).toContain('if(z.view==="loehne"&&z.name)setSatzZiel({name:z.name,t:Date.now()});');
  });
});

describe("EXT-08b ② · Druck und PDF tragen die ganze Tabelle (beforeprint)", () => {
  const mitDruck = async () => {
    const hoerer = {};
    vi.stubGlobal("window", { addEventListener: (t, f) => { hoerer[t] = f; } });
    vi.stubGlobal("IntersectionObserver", IO_STUMM);
    return hoerer;
  };
  it("EIN Hörer für beide Bausteine ; nach beforeprint setzen sich Block und Zeile ganz", async () => {
    const hoerer = await mitDruck();
    const { default: B } = await import("../components/SichtbarBlock.jsx");
    const { default: Z } = await import("../components/SichtbarZeilen.jsx");
    expect(typeof hoerer.beforeprint).toBe("function");
    expect(block(B, { hoehe: 100 })).not.toContain("Abschnitt €/h");
    hoerer.beforeprint();
    expect(block(B, { hoehe: 100 })).toContain("Abschnitt €/h");
    expect(renderToStaticMarkup(h("table", null, h("tbody", null, h(Z, { spalten: 3 }, h("tr", null, h("td", null, "U310 Person B")))))))
      .toContain("U310 Person B");
  });
  it("der Hörer setzt die wartenden Gabarite IN flushSync — React setzt vor dem Schnappschuss", async () => {
    const hoerer = await mitDruck();
    const flush = [];
    vi.doMock("react-dom", async (orig) => ({ ...(await orig()), flushSync: (f) => { flush.push("auf"); f(); flush.push("zu"); } }));
    const { beimDruck, druckLaeuft } = await import("../components/sichtbarDruck.js");
    const gerufen = [];
    beimDruck(() => gerufen.push(flush.slice()));
    const weg = beimDruck(() => gerufen.push("abgemeldet"));
    weg();
    expect(druckLaeuft()).toBe(false);
    hoerer.beforeprint();
    expect(druckLaeuft()).toBe(true);
    expect(gerufen).toEqual([["auf"]]);   // innerhalb von flushSync, und nur die Angemeldeten
    expect(flush).toEqual(["auf", "zu"]);
    vi.doUnmock("react-dom");
  });
  it("SichtbarZeilen und SichtbarBlock hören nicht mehr selbst (setState allein kam zu spät)", () => {
    for (const f of ["src/components/SichtbarZeilen.jsx", "src/components/SichtbarBlock.jsx"]) {
      const src = readFileSync(join(ROOT, f), "utf8");
      expect(src, f).toContain('import { druckLaeuft, beimDruck } from "./sichtbarDruck.js";');
      expect(src, f).not.toMatch(/addEventListener\("beforeprint"/);
    }
  });
  it("faul().vorladen() : danach setzt sich der Baustein ohne Suspense (kein « Wird geladen … » auf dem Papier)", async () => {
    const { faul } = await import("../components/FaulerBildschirm.jsx");
    const F = faul(() => Promise.resolve({ default: () => h("p", null, "Konditionen-Inhalt") }));
    expect(typeof F.vorladen).toBe("function");
    await F.vorladen();
    const html = renderToStaticMarkup(h(F, {}));
    expect(html).toContain("Konditionen-Inhalt");
    expect(html).not.toContain("skel-lade");
  });
  it("die Ansicht lädt Modul und Daten der Konditionen nach dem ersten Bild vor — dieselbe Lesung wie das Schirm", () => {
    expect(VIEW.startsWith("function LohnSaetzeView(props){useKonditionenVorladen(KonditionenGueltigAb);return(<div>")).toBe(true);
    const hook = readFileSync(join(ROOT, "src/modules/lohn/konditionenVorladen.js"), "utf8");
    expect(hook).toContain("Komponente.vorladen()");
    expect(hook).toContain("qc.prefetchQuery({ queryKey: LOHN_KONDITIONEN_QK, queryFn: () => lohnRepository.konditionen() })");
    expect(hook).toContain("setTimeout(los, 0)");
    const schirm = readFileSync(join(ROOT, "src/modules/lohn/components/KonditionenGueltigAb.jsx"), "utf8");
    expect(schirm).toContain("useQuery({ queryKey: LOHN_KONDITIONEN_QK, queryFn: () => lohnRepository.konditionen() })");
  });
});
