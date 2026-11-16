// rev-mab3 11.11 · Übergabe mit Foto : schlägt die Bestätigung fehl (Netz) und tippt man noch einmal, wurde das Foto unter einer NEUEN
// Id gespeichert — die erste Datei blieb verwaist im Speicher. Erwartet : dasselbe Foto → dieselbe Id bei jedem Versuch (wie der Tankbeleg) ;
// ein anderes Foto → eine neue Id. Ohne DOM : der Rendu wird als Funktion gerufen, der Zustand vorgegeben.
import { describe, it, expect, vi } from "vitest";
import { Children, isValidElement } from "react";

let STATE = [];
vi.mock("react", async (orig) => {
  const R = await orig(); let i = 0; const refs = [];
  return { ...R, __reset: () => { i = 0; }, useState: (init) => { const k = i++; return [k in STATE ? STATE[k] : init, () => {}]; },
    useRef: (v) => { const k = i++; return refs[k] || (refs[k] = { current: v }); } };
});
const gespeichert = [];
vi.mock("../../../lib/files.js", () => ({ prepFile: async (f) => f, saveFile: async (id) => { gespeichert.push(id); } }));
import * as React from "react";
import MaterialBlattUebergabe from "../MaterialBlattUebergabe.jsx";

const alle = (el, out = []) => { if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out; out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out; };
const rendu = (foto, onBestaetigen) => { React.__reset(); STATE = ["", "", "einsatzbereit", "", foto, false];   // erhalten, grund, zustand, maengel, foto, busy
  return MaterialBlattUebergabe({ art: "voll", b: { id: "u1", menge: 2, artikelId: "x" }, draussen: 2, maName: "MA", onBestaetigen, toast: () => {}, onClose: () => {} }); };
const senden = (baum) => alle(baum).find((e) => e.props["data-a"] === "uebSenden").props.onClick();

describe("rev-mab3 · Übergabe : Foto-Id über Versuche hinweg", () => {
  it("1. Versuch scheitert, 2. gelingt : beide speichern unter DERSELBEN Id und melden sie ; neues Foto → neue Id", async () => {
    const fotoA = { name: "a.jpg" }, fotoB = { name: "b.jpg" };
    const gesendet = []; let mal = 0;
    const onB = async (_id, _ma, x) => { gesendet.push(x.fotoId); if (mal++ === 0) throw new Error("offline"); };
    await senden(rendu(fotoA, onB));
    await senden(rendu(fotoA, onB));
    expect(gespeichert).toHaveLength(2);
    expect(gespeichert[1]).toBe(gespeichert[0]);
    expect(gesendet).toEqual([gespeichert[0], gespeichert[0]]);
    await senden(rendu(fotoB, onB));
    expect(gespeichert[2]).not.toBe(gespeichert[0]);
  });
});
