// ============================================================
//  30.10.2026 · K4-HOTFIX-WARTET (Leitstand K4 ; Koordinator #43 6519558194,
//  Auftrag des Inhabers, zum x-ten Mal) : die Meldung « 1 Änderung wartet » /
//  « N Änderungen warten » im Fuß des Menüs (unter « Profil wechseln /
//  Abmelden ») muss weg.
//
//  Die Bank SPIELT den Menü-Fuß so, wie App.jsx ihn schreibt : der Körper von
//  `WarteschlangeFuss` wird aus der Quelle geschnitten, mit vite (Oxc) aus JSX
//  übersetzt und mit einer Warteschlange als Double gerendert — ONLINE, zwei
//  wartende Schreibungen, davon eine verweigert (wartet auf Bestätigung).
//
//  Fälle :
//   ① online, offen = 2 → kein « Änderung(en) warten », kein `.fuss-warte`,
//     kein « verweigert — wartet auf dein OK » im Fuß ;
//   ② die verweigerte Eingabe bleibt sichtbar : ihre Zeile `.fuss-halt` mit
//     « Verwerfen » (S97) — der Ausweg für den Nutzer bleibt ;
//   ③ die Warteschlange läuft weiter : der Fuß liest sie weiter, und die
//     Frage beim Abmelden nennt weiterhin, was wartet ;
//   ④ Diagnose › SystemLupe (Warteschlange) zählt die wartenden Schreibungen ;
//   ⑤ OfflineLeiste bleibt online still (nur hors ligne spricht sie).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { transformWithOxc } from "vite";
import { tt } from "../../i18n.js";
import { haltZeile, schluesselText, zeitText } from "../../lib/kollisionsText.js";
import { Warteschlange } from "../../modules/diagnose/components/SystemLupe.jsx";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const LEISTE = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const KOPF = "function WarteschlangeFuss({onHome,toast}){";

const WARTEND = [
  { key: "app:stammdaten", grund: "netz", ts: Date.parse("2026-10-30T08:00:00Z") },
  { key: "plan:week:26.10-01.11.26", grund: "sitzung", wartetAufBestaetigung: true, ts: Date.parse("2026-10-30T08:05:00Z") },
];

let Fuss;          // der Fuß, wie App.jsx ihn schreibt
let spur;          // was die Doubles gesehen haben

/** Hooks als Double : Zustand je Aufrufreihenfolge, Effekte werden gesammelt
 *  und von Hand gespielt (renderToStaticMarkup spielt keine Effekte). */
function hookBuehne() {
  const speicher = []; let i = 0; const effekte = [];
  return {
    neu() { i = 0; effekte.length = 0; },
    useState(init) { const k = i++; if (!(k in speicher)) speicher[k] = typeof init === "function" ? init() : init;
      return [speicher[k], (v) => { speicher[k] = typeof v === "function" ? v(speicher[k]) : v; }]; },
    useEffect(fn) { effekte.push(fn); },
    effekte,
  };
}

beforeAll(async () => {
  const a = APP.indexOf(KOPF);
  expect(a, "WarteschlangeFuss nicht in App.jsx gefunden").toBeGreaterThan(-1);
  const z = APP.indexOf("\n}\n", a);
  const quelle = APP.slice(a, z + 2);
  const { code } = await transformWithOxc(`(${quelle})`, "fuss.jsx",
    { lang: "jsx", jsx: { runtime: "classic", pragma: "React.createElement", pragmaFrag: "React.Fragment" } });
  const buehne = hookBuehne();
  spur = { gelesen: 0, frei: new Set() };
  const umgebung = {
    React, tt, haltZeile, schluesselText, zeitText,
    useState: (x) => buehne.useState(x), useEffect: (f) => buehne.useEffect(f),
    ausstehendeSchreibungen: () => { spur.gelesen++; return WARTEND.map((x) => ({ ...x })); },
    ausstehendeFremdeKonten: () => [], verworfeneSchreibungen: () => [],
    aufSchreiben: () => () => {}, verlaufAkteur: () => null,
    SitzungsWache: () => null, I: new Proxy({}, { get: () => null }),
  };
  const scope = new Proxy(umgebung, {
    has: () => true,
    get: (t, k) => {
      if (k === Symbol.unscopables) return undefined;
      if (k in t) return t[k];
      if (k in globalThis) return globalThis[k];
      spur.frei.add(String(k)); return () => null;
    },
  });
  const roh = new Function("scope", `with(scope){ return ${code.trim().replace(/;$/, "")}; }`)(scope);
  // Erster Durchgang : Effekte spielen (zaehlen), dann aufräumen (Intervall).
  buehne.neu(); roh({ onHome: () => {}, toast: () => {} });
  const aufraeumen = buehne.effekte.map((f) => f()).filter((f) => typeof f === "function");
  aufraeumen.forEach((f) => f());
  Fuss = (p) => { buehne.neu(); return roh(p); };
});

const rendern = () => renderToStaticMarkup(createElement(Fuss, { onHome: () => {}, toast: () => {} }));

describe("① online, zwei Schreibungen warten : der Menü-Fuß sagt NICHT « Änderung(en) warten »", () => {
  it("kein « Änderung wartet » / « Änderungen warten » im gerenderten Fuß", () => {
    const html = rendern();
    expect(spur.gelesen, "der Fuß hat die Warteschlange gelesen").toBeGreaterThan(0);
    expect(html).not.toMatch(/Änderung wartet|Änderungen warten/);
  });
  it("kein `.fuss-warte`-Kasten, kein « verweigert — wartet auf dein OK »", () => {
    const html = rendern();
    expect(html).not.toContain("fuss-warte");
    expect(html).not.toContain("verweigert — wartet auf dein OK");
  });
});

describe("② die verweigerte Eingabe bleibt sichtbar und lösbar (S97)", () => {
  it("ihre Zeile `.fuss-halt` steht da, benannt, mit « Verwerfen »", () => {
    const html = rendern();
    const z = haltZeile(WARTEND[1]);
    expect(html).toContain('class="fuss-halt');
    expect(html).toContain(z.was);
    expect(html).toContain("Verwerfen");
    expect(html).not.toContain("plan:week:26.10-01.11.26</span>");
  });
  it("der Abmelden-Knopf bleibt", () => {
    expect(rendern()).toContain("side-out");
  });
});

describe("③ die Warteschlange läuft unverändert weiter", () => {
  it("der Fuß zählt weiter (setOffen) und fragt beim Abmelden, wenn etwas wartet", () => {
    const a = APP.indexOf(KOPF);
    const quelle = APP.slice(a, APP.indexOf("\n}\n", a));
    expect(quelle).toContain("setOffen(l.length)");
    expect(quelle).toContain("if(offen>0){");
    expect(quelle).toContain('tt("Abmelden, obwohl noch etwas wartet?")');
  });
  it("keine unbekannten Namen im geschnittenen Körper (die Bank spielt den echten Fuß)", () => {
    rendern();
    expect([...spur.frei]).toEqual([]);
  });
});

describe("④ Diagnose › SystemLupe zeigt die wartenden Schreibungen weiter", () => {
  it("Wartend 2, davon 1 wartet auf Bestätigung", () => {
    const html = renderToStaticMarkup(createElement(Warteschlange, { wartend: WARTEND, fremd: [], verworfen: [] }));
    expect(html).toMatch(/Wartend: <b>2<\/b>/);
    expect(html).toMatch(/Wartet auf Bestätigung: <b>1<\/b>/);
    expect(html).not.toContain("Warteschlange leer");
  });
});

describe("⑤ OfflineLeiste bleibt online still", () => {
  it("online kehrt sie vor dem Text « Änderung(en) warten » zurück", () => {
    const still = LEISTE.indexOf("if (online) return null;");
    expect(still).toBeGreaterThan(-1);
    expect(LEISTE.indexOf('tt("Änderung wartet")')).toBeGreaterThan(still);
  });
});
