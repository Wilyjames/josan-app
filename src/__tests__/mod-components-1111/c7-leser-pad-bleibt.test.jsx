// ============================================================
//  MOD-COMPONENTS 7 (11.11.2026) — DAS PAD ÜBERLEBT DIE ANKUNFT DES BLATTS.
//  Der Fehler : die Sakra tippt « Bauüberwacher unterschreiben lassen », BEVOR
//  die Vorschau gemalt ist. Der Leser öffnet ohne Seiten, mit dem Pad ; der
//  Bauüberwacher schreibt seinen Namen, beginnt zu unterschreiben — dann
//  kommen die Seiten. Im leeren Leser hing das Pad als 3. Kind direkt am
//  Rahmen, im vollen als 2. Kind von `.dle-mitte` : React hängte es aus und
//  neu ein. Das Namensfeld verlor den Fokus (Tastatur zu), die Zeichenfläche
//  war leer — der Wirt hielt aber noch das alte Bild, « Fertig » blieb offen
//  und sandte einen Strich, den niemand mehr sah.
//  Die Bank misst, was React misst : den PLATZ des Pads im Baum (Index und
//  Typ jeder Stufe vom Rahmen bis zur Pad-Kiste). Gleicher Platz = dasselbe
//  Bauteil bleibt, mit seinem Zustand.
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";
import { hakenLauf, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useCallback: durch("useCallback"), useEffect: () => {}, useLayoutEffect: () => {} };
});
beforeEach(() => { lauf.jetzt = hakenLauf(); });

/** Der Weg zu `ziel` : je Stufe [Platz unter den Kindern, Typ, Schlüssel]. */
function weg(el, ziel, bisher = []) {
  if (el === ziel) return bisher;
  if (el == null || typeof el !== "object") return null;
  const kinder = el.props ? el.props.children : null;
  const liste = Array.isArray(kinder) ? kinder : [kinder];
  for (let i = 0; i < liste.length; i++) {
    const k = liste[i];
    if (k == null || typeof k !== "object") continue;
    const r = weg(k, ziel, [...bisher, [i, typeof k.type === "string" ? k.type : "(Bauteil)", k.key ?? null]]);
    if (r) return r;
  }
  return null;
}
const SEITE = { nr: 1, bild: "data:image/png;base64,AAAA", pdfBreite: 595, pdfHoehe: 842 };
const Pad = () => null;

it("leer → mit Seiten : die Pad-Kiste sitzt am selben Platz (React behält Name und Strich)", async () => {
  const { default: DokumentLeser } = await import("../../components/DokumentLeser.jsx");
  const pad = { $$typeof: Symbol.for("react.transitional.element"), type: Pad, props: {}, key: null };
  const r = (seiten) => lauf.jetzt.rendern(DokumentLeser, { seiten, pad, onSchliessen: () => {}, t: (x) => x });
  const platz = (b) => {
    const rahmen = finde(b, (e) => typeof e.props?.className === "string" && e.props.className.startsWith("dle-rahmen"));
    const kiste = finde(rahmen, (e) => e.props && e.props["data-anker"] === "dokument.leser-pad");
    expect(kiste, "die Pad-Kiste ist da").toBeTruthy();
    expect(kiste.props.children).toBe(pad);
    return weg(rahmen, kiste);
  };
  const leer = r([]);
  const wegLeer = platz(leer);
  expect(finde(leer, (e) => e.props && e.props["data-anker"] === "dokument.leser-ohne-original"), "ohne Seite sagt der Leser es weiterhin").toBeTruthy();
  const wegVoll = platz(r([SEITE]));
  expect(wegLeer).toEqual(wegVoll);
});

it("ohne Pad bleibt der leere Leser, wie er war : der Satz direkt im Rahmen", async () => {
  const { default: DokumentLeser } = await import("../../components/DokumentLeser.jsx");
  const b = lauf.jetzt.rendern(DokumentLeser, { seiten: [], onSchliessen: () => {}, t: (x) => x });
  const rahmen = finde(b, (e) => typeof e.props?.className === "string" && e.props.className.startsWith("dle-rahmen"));
  const satz = finde(rahmen, (e) => e.props && e.props["data-anker"] === "dokument.leser-ohne-original");
  expect(weg(rahmen, satz)).toEqual([[1, "p", null]]);
  expect(finde(rahmen, (e) => e.props && e.props.className === "dle-mitte")).toBeNull();
});
