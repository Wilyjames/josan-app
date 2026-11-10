// ============================================================
//  MOD-RECHTE-1111 · ④ « Module je Profil » : die Vorschau nennt nur, was
//  sich WIRKLICH ändert.
//
//  Fehler : zwei Module teilen einen Schreib-Bereich (Datencenter und
//  Postfach : schreiben.dateien). Teamleiter : Datencenter « Lesen +
//  Schreiben » → « Kein Zugriff », dann Postfach « Lesen » → « Lesen +
//  Schreiben ». Die Vorschau zeigte « schreiben.dateien weg » UND
//  « schreiben.dateien dazu », der Server bekam beide Zeilen (das Journal
//  schrieb einen Entzug, den es nie gab), der Toast zählte beide.
//  Soll : ein Recht, das am Ende steht wie vorher, erscheint nicht ; ein
//  Recht erscheint höchstens einmal.
//  Kein Rechtewert der App wird gesetzt : erfundener Server im Speicher.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("./spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("./spiel.js")).josanWahlSpiel());

const { default: ModuleJeProfil } = await import("../../modules/rechte/ModuleJeProfil.jsx");
const { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { rollenMitRecht, rechteLaden } = await import("../../lib/rechte.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { modulListe, modusVon, modiFuer, rechteVonRolle, vorschauBerechnen } = await import("../../lib/rechteModule.js");
const { rendern, anker, text, neuesSpiel, serverSpiel } = await import("./spiel.js");

let server, props, toasts, fall;
const spiel = () => rendern(ModuleJeProfil, props);
const waehle = (ansicht, modus) => anker(spiel(), `module.${ansicht}.${fall.rolle}`).props.onChange({ target: { value: modus } });
const vorschauZeilen = (k) => { const v = anker(k, "module.vorschau"); const aus = []; rendernListe(v, aus); return aus; };
function rendernListe(el, aus) {
  if (Array.isArray(el)) { el.forEach((x) => rendernListe(x, aus)); return; }
  if (!el || typeof el !== "object" || !el.props) return;
  if (el.type === "li") { aus.push(text(el).trim()); return; }
  rendernListe(el.props.children, aus);
}

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(async () => {
  neuesSpiel(); toasts = [];
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  server = serverSpiel(zeilen, rechteKatalog().map((e) => ({ ...e })));
  server.sofort = true;
  expect(await rechteLaden(server.supabase)).toBe(true);
  // der Fall, gesucht in den Standards des Codes : Profil r, Modul x verliert das Schreiben, Modul y bekommt es,
  // beide teilen einen Schreib-Bereich, den das Profil hat — die Rechnung der Bibliothek nennt ihn zweimal.
  fall = null;
  for (const r of Object.keys(DROLE_ZU_ROLLE)) {
    if (r === "master" || fall) continue;
    const hat = rechteVonRolle(r), ml = modulListe();
    for (const x of ml) for (const y of ml) {
      if (fall || x === y || !x.schreibt.some((b) => y.schreibt.includes(b))) continue;
      if (modusVon(x.ansicht, hat) !== "beides" || modusVon(y.ansicht, hat) !== "lesen") continue;
      if (!modiFuer(r, x).includes("kein") || !modiFuer(r, y).includes("beides")) continue;
      const v = vorschauBerechnen(r, { [x.ansicht]: "kein", [y.ansicht]: "beides" }, hat);
      const doppelt = v.aenderungen.map((a) => a.recht).filter((n, i, l) => l.indexOf(n) !== i);
      if (doppelt.length) fall = { rolle: r, x: x.ansicht, y: y.ansicht, doppelt, hat, roh: v.aenderungen };
    }
  }
  expect(fall, "ein Profil mit zwei Modulen, die einen Schreib-Bereich teilen").toBeTruthy();
  props = { supabase: server.supabase, rolleStart: fall.rolle, toast: (m, a) => toasts.push([m, a]) };
});
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("MOD-RECHTE-1111 ④ die Vorschau ist netto", () => {
  it("ein Recht, das am Ende steht wie vorher, steht nicht in der Vorschau", () => {
    spiel(); waehle(fall.x, "kein"); waehle(fall.y, "beides");
    const zeilen = vorschauZeilen(spiel());
    expect(zeilen.length).toBeGreaterThan(0);
    for (const d of fall.doppelt) expect(zeilen.filter((z) => z.startsWith(d + " ")), d).toEqual([]);
    const namen = zeilen.map((z) => z.split(" ")[0]);
    expect(new Set(namen).size, "jedes Recht höchstens einmal").toBe(namen.length);
  });

  it("Speichern schickt genau die Vorschau : kein Entzug, den es nicht gibt ; der Toast zählt dasselbe", async () => {
    spiel(); waehle(fall.x, "kein"); waehle(fall.y, "beides");
    let k = spiel();
    const zeilen = vorschauZeilen(k);
    await anker(k, "module.speichern").props.onClick();
    expect(server.rufe.length).toBe(1);
    const geschickt = server.rufe[0].aenderungen;
    expect(geschickt.map((a) => `${a.recht} ${a.an ? "dazu" : "weg"}`)).toEqual(zeilen);
    for (const d of fall.doppelt) expect(geschickt.filter((a) => a.recht === d), d).toEqual([]);
    expect(toasts.length).toBe(1);
    expect(toasts[0][0]).toContain(` ${geschickt.length} `);
    // der Stand danach ist der, den die Bibliothek für die ganze Auswahl rechnet (nichts geht verloren)
    const soll = vorschauBerechnen(fall.rolle, { [fall.x]: "kein", [fall.y]: "beides" }, fall.hat).danach;
    expect([...rechteVonRolle(fall.rolle)].sort()).toEqual([...soll].sort());
    k = spiel();
    expect(vorschauZeilen(k), "nach dem Speichern : keine offene Änderung").toEqual([]);
    expect(anker(k, "module.speichern").props.disabled).toBe(true);
  });

  it("die umgekehrte Reihenfolge (erst geben, dann nehmen) gibt dieselbe Vorschau", () => {
    spiel(); waehle(fall.x, "kein"); waehle(fall.y, "beides");
    const a = vorschauZeilen(spiel()).slice().sort();
    neuesSpiel();
    spiel(); waehle(fall.y, "beides"); waehle(fall.x, "kein");
    expect(vorschauZeilen(spiel()).slice().sort()).toEqual(a);
  });

  it("ein Fehler beim Speichern behält die Auswahl (nichts neu wählen)", async () => {
    server.sofort = false;
    spiel(); waehle(fall.x, "kein");
    let k = spiel();
    const vorher = vorschauZeilen(k);
    const p = anker(k, "module.speichern").props.onClick();
    expect(anker(spiel(), "module.speichern").props.disabled, "läuft : gesperrt").toBe(true);
    server.rufe[0].antworten("Die letzte Rolle eines Rechts lässt sich nicht entfernen (x)."); await p;
    k = spiel();
    expect(toasts[0][1]).toBe("err");
    expect(anker(k, `module.${fall.x}.${fall.rolle}`).props.value).toBe("kein");
    expect(vorschauZeilen(k)).toEqual(vorher);
    expect(anker(k, "module.speichern").props.disabled).toBe(false);
  });
});
