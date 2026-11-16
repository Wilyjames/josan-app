// ============================================================
//  MOD-COMPONENTS 2 (11.11.2026) — DIE FRAGE NIMMT DEN FOKUS NUR EINMAL.
//  Der Fehler : der Effekt, der beim Öffnen den Fokus auf « Abbrechen » setzt,
//  hing an der IDENTITÄT von `onAbbrechen`. Jeder Wirt reicht dort eine neue
//  Funktion je Rendern (FrageHost, der Wochenplan) : zeichnete sich der Wirt
//  neu — eine zweite Frage reiht sich ein, der Plan bekommt einen Echtzeit-
//  Stoß —, sprang der Fokus mitten im Tippen des Bestätigungsworts oder des
//  Pflichtgrunds zurück auf « Abbrechen » ; die nächste Leertaste brach ab.
//  Jetzt : EIN Fokus beim Öffnen ; Escape ruft trotzdem die NEUESTE Funktion.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { hakenLauf, finde } from "./hakenLauf.js";
// REV-COMPONENTS (fusion) : Échap est écouté en capture et marqué par preventDefault (rev 4) — l'événement du banc le porte ;
// devant un secret, un écouteur EXISTE (il avale Échap pour la fenêtre d'en dessous) mais n'appelle jamais onAbbrechen.
const esc = () => { const e = { key: "Escape", defaultPrevented: false, preventDefault() { e.defaultPrevented = true; } }; return e; };

const lauf = { jetzt: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});

let tasten;
beforeEach(() => {
  tasten = new Set();
  vi.stubGlobal("window", { addEventListener: (t, f) => { if (t === "keydown") tasten.add(f); }, removeEventListener: (t, f) => tasten.delete(f) });
  lauf.jetzt = hakenLauf();
});
afterEach(() => vi.unstubAllGlobals());

const knopf = (baum, klasse) => finde(baum, (e) => e.type === "button" && e.props.className === klasse);

async function oeffnen() {
  const { default: Bestaetigen } = await import("../../components/Bestaetigen.jsx");
  const fokus = vi.fn();
  // Der Ref des Fokus-Knopfs ist die erste useRef-Zelle des Bauteils : wir setzen
  // ihn wie React es beim Einhängen täte, VOR den Effekten des ersten Renderns.
  const B = (p) => { const baum = Bestaetigen(p); const k = knopf(baum, p.geheimnis ? "btn-prim" : "btn-ghost"); if (k && k.props.ref) k.props.ref.current = { focus: fokus }; return baum; };
  // Erstes Rendern in zwei Schritten : Baum bauen (Ref setzen), dann Effekte.
  const rendern = (p) => lauf.jetzt.rendern(B, p);
  // Vor dem allerersten Effekt muss der Ref stehen : ein Probelauf ohne Effekte gibt ihn uns.
  return { rendern, fokus };
}

it("ein Wirt, der sich neu zeichnet, reißt den Fokus nicht aus dem Feld", async () => {
  const { rendern, fokus } = await oeffnen();
  const eins = vi.fn(), zwei = vi.fn();
  rendern({ titel: "Löschen?", wort: "LÖSCHEN", onAbbrechen: eins, onOk: () => {} });
  rendern({ titel: "Löschen?", wort: "LÖSCHEN", onAbbrechen: () => eins(), onOk: () => {} });
  rendern({ titel: "Löschen?", wort: "LÖSCHEN", onAbbrechen: zwei, onOk: () => {} });
  expect(fokus.mock.calls.length, "der Fokus wird beim Öffnen gesetzt, danach nie wieder").toBe(1);
  expect(tasten.size, "genau EIN Escape-Horcher").toBe(1);
  for (const f of tasten) f(esc());
  expect(zwei, "Escape ruft die neueste Funktion").toHaveBeenCalledTimes(1);
  expect(eins).not.toHaveBeenCalled();
});

it("vor einem Geheimnis : kein Escape, und ein neues Objekt je Rendern nimmt den Fokus nicht erneut", async () => {
  const { rendern, fokus } = await oeffnen();
  const ab = vi.fn();
  rendern({ titel: "Passwort", geheimnis: { wert: "abc" }, onAbbrechen: ab, onOk: () => {} });
  const n = fokus.mock.calls.length;
  rendern({ titel: "Passwort", geheimnis: { wert: "abc" }, onAbbrechen: () => ab(), onOk: () => {} });
  expect(fokus.mock.calls.length).toBe(n);
  expect(tasten.size, "un seul écouteur, pas un de plus par rendu").toBe(1);
  const e = esc(); for (const f of tasten) f(e);
  expect(ab, "Échap ne ferme jamais un secret").not.toHaveBeenCalled();
  expect(e.defaultPrevented, "et la fenêtre d'en dessous ne se ferme pas non plus").toBe(true);
});

it("beim Aushängen geht der Escape-Horcher", async () => {
  const { rendern } = await oeffnen();
  rendern({ titel: "x", onAbbrechen: () => {}, onOk: () => {} });
  expect(tasten.size).toBe(1);
  lauf.jetzt.aushaengen();
  expect(tasten.size).toBe(0);
});
