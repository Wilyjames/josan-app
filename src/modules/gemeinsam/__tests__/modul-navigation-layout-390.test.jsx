// ============================================================
//  INHABER-AUFTRAG 30.10.2026 — LA FORME DE LA NAVIGATION COMMUNE.
//
//  Les quatre modules (Material, Leistungsnachweis, Unterkunft, Kraftstoff)
//  posent la même tête ; ce banc tient sa FORME, sans DOM vivant :
//   · seulement des classes qui existent dans la feuille (la loi de
//     design.klassen-existieren), aucune liste native (`<select>`, clause 459) ;
//   · au bureau : la recherche, les filtres en chips, le regroupement, la KW
//     et le compteur sont visibles d'un coup d'œil ;
//   · à 390 px : la tête tient sur UNE ligne (champ + « Filter » + ×), les
//     filtres passent dans un Sheet (role=dialog) qui s'ouvre au toucher ;
//     la règle qui garde la ligne existe dans la feuille sous 560 px ;
//   · le leerzustand, les nombres et les dates en allemand.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../../styles.js";
import ModulNavigation, { ModulGruppe } from "../ModulNavigation.jsx";
import { navStart } from "../modulNavigation.js";

const QUELLE = fs.readFileSync(path.resolve(process.cwd(), "src/modules/gemeinsam/ModulNavigation.jsx"), "utf8");

/** Un `nav` comme le rend useModulNavigation, sans React. */
function navAttrappe(teil = {}) {
  const z = { ...navStart({ gruppe: "baustelle" }), kw: { jahr: 2026, kw: 44 }, ...teil };
  const leer = () => {};
  return { modulId: "probe", ...z, schmal: !!teil.schmal, aktiveFilter: Object.values(z.filter).filter((v) => (Array.isArray(v) ? v.length : v)).length,
    setSuche: leer, setFilter: leer, filterLeeren: leer, setGruppe: leer, setKw: leer, kwSchritt: leer, kwHeute: leer,
    setSheetOffen: leer, zuruecksetzen: leer };
}
const PROPS = {
  suche: "Artikel, Baustelle, Mitarbeiter suchen",
  filter: [{ id: "art", label: "Buchung", optionen: [{ wert: "Ausgabe", label: "Ausgabe", anzahl: 1234 }, "Rückgabe"] }],
  gruppen: [{ id: "baustelle", label: "Baustelle" }, { id: "kw", label: "KW" }],
  kw: true,
  zaehler: { treffer: 12, gesamt: 1200, einheit: "Buchungen" },
  leer: "Nichts gefunden.",
};
const html = (nav, props = PROPS) => renderToStaticMarkup(<ModulNavigation nav={nav} {...props} />);
const klassenIn = (h) => [...new Set([...h.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean))];
const zaehle = (h, re) => (h.match(re) || []).length;

describe("ModulNavigation · Klassen und Struktur", () => {
  it("nur Klassen der Hausfeuille, keine native Auswahlliste", () => {
    const alle = [...klassenIn(html(navAttrappe())), ...klassenIn(html(navAttrappe({ schmal: true, sheetOffen: true }))),
      ...klassenIn(renderToStaticMarkup(<ModulGruppe schluessel="a" titel="Erfurt Hbf" anzahl={2} einheit="Buchungen"><p>x</p></ModulGruppe>))];
    const fehlend = alle.filter((k) => k !== "modnav" && !new RegExp(`\\.${k}(?![a-z0-9-])`).test(css));
    expect(fehlend, "Klassen ohne Regel in styles.js").toEqual([]);
    expect(QUELLE).not.toMatch(/<select[\s>]/);
  });
  it("Bureau (1440 px): Suche, Filter-Chips, Gruppierung, KW-Schalter und Zähler sind sofort sichtbar", () => {
    const h = html(navAttrappe());
    expect(zaehle(h, /class="fsearch-bar"/g)).toBe(1);
    expect(h).toMatch(/<input[^>]*type="search"[^>]*placeholder="Artikel, Baustelle, Mitarbeiter suchen"/);
    expect(h).not.toContain("fsearch-fbtn");                 // kein Sheet-Knopf am Bureau
    expect(h).not.toContain("fsearch-facets");
    expect(zaehle(h, /class="chip-pick( on)?"/g)).toBe(5);   // Alle, Ausgabe, Rückgabe · Baustelle, KW
    expect(h).toContain('aria-pressed="true"');
    expect(h).toContain(">1.234<");                          // deutsche Zahl im Chip-Zähler
    expect(h).toMatch(/aria-label="Vorige Woche"[\s\S]*class="wm-kw">KW 44<[\s\S]*aria-label="Nächste Woche"[\s\S]*>Heute</);
    expect(h).toContain("26.10.–01.11.2026");
    expect(h).toContain("12 von 1.200 Buchungen");
    expect(h).toMatch(/role="search"/);
  });
  it("390 px: die Kopfzeile ist EINE Zeile (Suche + Filter-Knopf + ×), die Filter wohnen im Sheet", () => {
    const zu = html(navAttrappe({ schmal: true, suche: "bohr", filter: { art: "Ausgabe" } }));
    const bar = zu.match(/<div class="fsearch-bar"[^>]*>([\s\S]*?)<\/div>/)[1];
    expect(bar).toMatch(/<input[^>]*type="search"/);
    expect(bar).toMatch(/class="fsearch-fbtn on"[^>]*aria-expanded="false"/);
    expect(bar).toContain("· 1");
    expect(bar).toMatch(/class="fsearch-x"/);
    expect(zu).not.toContain("chip-pick");
    expect(zu).not.toContain("fsearch-facets");
    // geöffnet: ein Dialog mit Chips und « Fertig »
    const auf = html(navAttrappe({ schmal: true, sheetOffen: true }));
    expect(auf).toMatch(/class="fsearch-facets"[^>]*role="dialog"[^>]*aria-modal="true"/);
    expect(auf).toMatch(/aria-expanded="true"[^>]*aria-controls="modnav-probe-filter"/);
    expect(auf).toMatch(/id="modnav-probe-filter"/);
    expect(zaehle(auf, /class="chip-pick( on)?"/g)).toBe(5);
    expect(auf).toMatch(/>Fertig</);
    // KW-Schalter bleibt draußen sichtbar, auch zu
    expect(zu).toMatch(/class="wm-kw">KW 44</);
  });
  it("die Feuille hält die Zeile unter 560 px zusammen und gibt Daumenhöhe", () => {
    expect(css).toMatch(/@media\(max-width:560px\)\{\s*\.fsearch-bar\{flex-wrap:nowrap\}\s*\.fsearch-bar input\{flex:1 1 auto;order:0;min-width:0\}/);
    // A 08.11 : B.css-mobile (79f1dd2572) étend la même règle au téléphone COUCHÉ (pointeur grossier, moins de
    // 500 px de haut) — la Daumenhöhe vaut sous 820 px ET couché ; la forme est citée exactement.
    expect(css).toMatch(/@media\(max-width:820px\),\(pointer:coarse\) and \(max-height:500px\)\{\s*button,\[role=button\]/);
    expect(css).toMatch(/\.fsearch-facets\{display:flex/);
  });
  it("Leerzustand: Text, Grund und „Filter zurücksetzen“ nur, wenn etwas aktiv ist", () => {
    const ohne = html(navAttrappe(), { ...PROPS, zaehler: { treffer: 0, gesamt: 3, einheit: "Buchungen" } });
    expect(ohne).toMatch(/class="empty"[^>]*role="status"/);
    expect(ohne).toContain("Nichts gefunden.");
    expect(ohne).not.toContain("Filter zurücksetzen");
    const mit = html(navAttrappe({ suche: "x" }), { ...PROPS, zaehler: { treffer: 0, gesamt: 3, einheit: "Buchungen" } });
    expect(mit).toContain("Filter zurücksetzen");
    expect(mit).toContain("empty-grund");
  });
  it("ohne kw, gruppen, filter bleibt nur die Suche — ein Modul nimmt, was es braucht", () => {
    const h = html(navAttrappe(), { suche: true });
    expect(h).toContain("fsearch-bar");
    expect(h).not.toContain("wm-kw");
    expect(h).not.toContain("chip-pick");
    expect(h).toMatch(/placeholder="Suchen …"/);
  });
  it("ModulGruppe: Kopf mit Name und deutschem Zähler, Einzahl richtig", () => {
    const h = renderToStaticMarkup(<ModulGruppe schluessel="Erfurt Hbf" titel="Erfurt Hbf" anzahl={1} einheit={["Buchung", "Buchungen"]}><p>x</p></ModulGruppe>);
    expect(h).toMatch(/<section class="card ze-gruppe" data-gruppe="Erfurt Hbf"/);
    expect(h).toContain('class="ze-gruppe-name">Erfurt Hbf<');
    expect(h).toContain(">1 Buchung<");
    expect(renderToStaticMarkup(<ModulGruppe titel="X" anzahl={1200} einheit={["Buchung", "Buchungen"]} />)).toContain(">1.200 Buchungen<");
  });
});
