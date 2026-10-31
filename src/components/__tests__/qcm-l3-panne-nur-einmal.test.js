// ============================================================
//  QCM L3 — « Panne affichée deux fois : oui, le bandeau se tait. »
//  Inhaber-Entscheid vom 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md.
//
//  DER BEFUND, an der Quelle gemessen. `AuthGate.sitzungStilleScreen` ist
//  der Schirm, den jemand sieht, dessen Sitzung sich nicht laden ließ. Er
//  sagt die Störung in ganzer Schirmhöhe: 📡, « Keine Verbindung zum
//  Server », die Zeile « Bitte Internet prüfen und erneut versuchen » und
//  den Knopf « Erneut versuchen ». Darüber stand bisher ZUSÄTZLICH das
//  Band `NetzBand` mit « Kein Netz » — dieselbe Panne, zweimal gesagt.
//
//  WAS HIER GEMESSEN WIRD, und nur das:
//   ① das Band schweigt, wenn es `schonGesagt` bekommt (hors ligne wie
//      en ligne) — die Regel lebt im Bauteil, nicht im Aufrufer;
//   ② das Band spricht weiter, wo niemand sonst die Panne sagt;
//   ③ die VERKABELUNG der Coquille an der Quelle: genau der Schirm, der
//      die Störung selbst nennt, setzt `schonGesagt` — und die beiden
//      anderen Stellen (« Lädt … » und die Anmeldetür) setzen es NICHT.
//      `AuthGate.jsx` montiert niemand ohne Supabase; die Quelle ist hier
//      das Messinstrument, wie schon im Banc S85.
//
//  WARUM DAS BAND SCHWEIGT UND NICHT DER SCHIRM: der Schirm nennt die
//  Ursache genauer (der Server, nicht das Kabel) und trägt den Weg hinaus
//  (« Erneut versuchen »). Das Band trägt nur einen Satz. Von zwei
//  Stimmen schweigt die ärmere.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const AUTH = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
const NetzBand = (await import("../NetzBand.jsx")).default;

function netz(onLine) {
  vi.stubGlobal("navigator", onLine === undefined ? {} : { onLine });
}
afterEach(() => { vi.unstubAllGlobals(); });

/** Die eine Zeile der Coquille, an ihrem Namen erkannt (ein Schirm, der auf
 *  EINER Zeile steht — so steht `sitzungStilleScreen` dort). */
function zeileMit(name) {
  const z = AUTH.split("\n").filter((l) => l.includes(name) && l.includes("NetzBand"));
  return z.join("\n");
}

/** Der Block eines Schirms, der über mehrere Zeilen geht: von seiner
 *  Erklärung bis zur nächsten Erklärung auf derselben Höhe. `loadingScreen`
 *  ist so gebaut, und deshalb findet ihn `zeileMit` nicht. */
function blockMit(name) {
  const zeilen = AUTH.split("\n");
  const von = zeilen.findIndex((l) => l.includes("const " + name));
  if (von < 0) return "";
  const rest = zeilen.slice(von + 1);
  const bis = rest.findIndex((l) => /^\s{0,2}const \w/.test(l));
  return zeilen.slice(von, von + 1 + (bis < 0 ? 8 : bis)).join("\n");
}

describe("① Das Band schweigt, wenn die Panne schon gesagt ist", () => {
  it("hors ligne mit schonGesagt: kein Band, kein Wort", () => {
    netz(false);
    const html = renderToStaticMarkup(createElement(NetzBand, { schonGesagt: true }));
    expect(html).toBe("");
  });

  it("hors ligne OHNE schonGesagt: das Band sagt die beiden Hälften", () => {
    netz(false);
    const html = renderToStaticMarkup(createElement(NetzBand));
    expect(html).toContain("Kein Netz");
    expect(html).toContain("Du siehst zuletzt geladene Daten.");
  });

  it("en ligne bleibt stumm, mit und ohne schonGesagt — das Band ist kein Dauerband", () => {
    netz(true);
    expect(renderToStaticMarkup(createElement(NetzBand))).toBe("");
    expect(renderToStaticMarkup(createElement(NetzBand, { schonGesagt: true }))).toBe("");
  });

  it("ein Browser ohne Auskunft beschuldigt das Kabel nicht", () => {
    netz(undefined);
    expect(renderToStaticMarkup(createElement(NetzBand))).toBe("");
  });

  it("schonGesagt ist voreingestellt aus: wer nichts sagt, bekommt sein Band", () => {
    netz(false);
    expect(renderToStaticMarkup(createElement(NetzBand, {}))).toContain("Kein Netz");
  });
});

describe("② Die Verkabelung der Coquille, an der Quelle gelesen", () => {
  it("der Schirm, der die Störung selbst nennt, setzt schonGesagt", () => {
    const zeile = zeileMit("sitzungStilleScreen");
    expect(zeile).not.toBe("");
    // Derselbe Schirm trägt den Satz, der die Panne nennt …
    expect(zeile).toContain("Keine Verbindung zum Server");
    // … und genau darum schweigt sein Band.
    expect(zeile).toMatch(/<NetzBand\s+schonGesagt/);
  });

  it("« Lädt … » behält sein Band: dort sagt niemand sonst, dass das Kabel fehlt", () => {
    const block = blockMit("loadingScreen");
    expect(block).not.toBe("");
    expect(block).toMatch(/<NetzBand\s*\/>/);
    expect(block).not.toContain("schonGesagt");
    // Der Schirm sagt nur « Lädt … » — er nennt die Störung nicht selbst.
    expect(block).not.toContain("Keine Verbindung zum Server");
  });

  it("die Panne wird nirgends mehr doppelt gesagt: jede NetzBand-Stelle neben dem Störungssatz schweigt", () => {
    const doppelt = AUTH.split("\n").filter((l) =>
      l.includes("NetzBand") && l.includes("Keine Verbindung zum Server") && !l.includes("schonGesagt"));
    expect(doppelt).toEqual([]);
  });

  it("die Anmeldetür behält ihr Band (S85 wird nicht zurückgenommen)", () => {
    // Die Tür rendert <NetzBand /> ohne Störungssatz in derselben Zeile.
    const alle = AUTH.split("\n").filter((l) => l.includes("<NetzBand"));
    const stumm = alle.filter((l) => l.includes("schonGesagt"));
    expect(alle.length).toBeGreaterThanOrEqual(3);
    // Genau EINE Stelle schweigt — die, die die Störung selbst nennt.
    expect(stumm.length).toBe(1);
  });
});
