// ============================================================
//  R3.3 Einsatzsteuerung — « ART DER ARBEIT » NAHM KEIN LEERZEICHEN AN.
//
//  Die vier Textfelder des Schicht-Details (Art der Arbeit, SiPla,
//  Unterlagen, Betra) waren gesteuerte Inputs, deren onChange bei JEDER Taste
//  `textFeldSetzen` rief — und das trimmt. « Gleis » + Leertaste wurde sofort
//  wieder « Gleis », die naechste Taste klebte daran: « Gleis3 ». Mehrwortige
//  Angaben liessen sich nur per Einfuegen erfassen.
//
//  Ohne jsdom: `useState` wird ersetzt, die Komponente als Funktion gerufen,
//  das Feld im Elementbaum gesucht und die Tastenfolge gespielt, so wie der
//  Browser sie liefert (gesteuertes Feld: neuer Wert = angezeigter Wert +
//  Zeichen). Fixtures erfunden.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { tippfolge } from "../../../lib/geduldigesFeld.js";

vi.mock("react", async (orig) => {
  const vrai = await orig();
  return { ...vrai, useState: (a) => [typeof a === "function" ? a() : a, () => {}] };
});

const { default: SchichtDetail } = await import("../components/SchichtDetail.jsx");

const istEl = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function finden(el, pred) {
  if (Array.isArray(el)) { for (const k of el) { const r = finden(k, pred); if (r) return r; } return null; }
  if (!istEl(el)) return null;
  if (pred(el)) return el;
  return finden(el.props.children, pred);
}

function tippen(label, wort) {
  let z = {};
  const render = () => SchichtDetail({ z, tag: 1, onAendern: (neu) => { z = neu; } });
  const feld = () => finden(render(), (e) => e.props && e.props["aria-label"] === label);
  const f0 = feld();
  expect(f0, `Feld ${label}`).toBeTruthy();
  if (typeof f0.type === "string") {
    for (const ch of wort) {
      const f = feld();
      f.props.onChange({ target: { value: String(f.props.value || "") + ch } });
    }
  } else {
    const { zustand } = tippfolge(String(f0.props.value || ""), wort, { abschluss: "verlassen" });
    if (zustand.extern !== String(f0.props.value || "")) f0.props.onCommit(zustand.extern);
  }
  return z;
}

describe("R3.3 · Schicht-Detail: Text mit Leerzeichen", () => {
  for (const [feld, label] of [["artDerArbeit", "Art der Arbeit"], ["sipla", "SiPla"],
    ["unterlagen", "Unterlagen zum Mitnehmen"], ["betra", "Betra"]]) {
    it(`${label}: « Gleis 3 sperren » kommt ganz an`, () => {
      expect(tippen(label, "Gleis 3 sperren")[feld]).toBe("Gleis 3 sperren");
    });
  }
});
