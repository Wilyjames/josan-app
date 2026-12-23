// A1-WOCHENPLAN · 23.12.2026 — deuxième lot, DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { emptyBlock } from "../../../lib/woche.js";
import { SAKRA_GSMR_AUTO, gsmrAutoAbgleich } from "../../../lib/sakraGsmr.js";
import { leereZeile } from "../logic.js";
import { vorschlagZeilen } from "../vorschlagZeilen.js";
import { nachGsmrAbgleich, kastenForm } from "../../rueckgaengig/gsmrGleich.js";
import { bogenZuEscape } from "../bogenEscape1223.js";

const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");

describe("« Rückgängig » après une duplication avec Sakra", () => {
  beforeEach(() => F._readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" }));
  afterEach(() => F._readFromFuerBank({}));
  const kasten = (...tage) => { const b = emptyBlock(); const z = leereZeile();
    for (const d of tage) z.perDay[d] = { ...z.perDay[d], funktion: "150 Sakra", gemeldet: "Anna Muster" }; b.pers = [z]; b.mat = []; return b; };
  it("la ligne GSM-R que l'app ajoute seule est attendue ; toute autre saisie reste un écart", () => {
    const vorher = kasten(4), nachher = kasten(4, 5);
    const jetzt = { ...nachher, mat: gsmrAutoAbgleich(nachher, 5) };
    expect(jetzt.mat).toHaveLength(1);
    expect(nachGsmrAbgleich(vorher, nachher)).toEqual(jetzt);   // le vendredi, inchangé, n'est pas rapproché
    expect(nachGsmrAbgleich(vorher, nachher)).not.toEqual({ ...jetzt, mat: [...jetzt.mat, { tag: 5, name: "Lampe", menge: 2 }] });
    expect(nachGsmrAbgleich(vorher, nachher)).not.toEqual({ ...jetzt, mat: [{ ...jetzt.mat[0], menge: 2 }] });
  });
  it("la date du dernier changement ne compte pas comme un changement ; l'heure, si", () => {
    const W = { tag: "21.12-27.12.26", monday: "2026-12-21" }, k = kasten(4); const mit = (x) => ({ ...k, days: k.days.map((D, d) => (d === 4 ? { ...D, ...x } : D)) });
    expect(kastenForm(W, mit({ stand: { am: "2026-12-23T09:00:00.000Z", von: "P" } }))).toBe(kastenForm(W, k));
    expect(kastenForm(W, mit({ uhrzeit: "07:00-15:00" }))).not.toBe(kastenForm(W, k));
  });
  it("clé éteinte, ou Sakra inchangés : le Kasten du geste, tel quel", () => {
    const n = kasten(4, 5); expect(nachGsmrAbgleich(n, n)).toBe(n);
    F._readFromFuerBank({}); expect(nachGsmrAbgleich(kasten(4), n)).toBe(n);
  });
  it("dupRueckgaengig s'en sert avant de refuser", () => {
    const g = APP.slice(APP.indexOf("const dupRueckgaengig="), APP.indexOf("const spurenOeffnen="));
    expect(g).toContain("nachGsmrAbgleich(e.vorher,e.nachher,planMat.inventar)");
  });
});

describe("Planungsassistent : le journal ne retient que ce qui est posé", () => {
  const v = { bi: 0, d: 0, daten: { namen: ["Anna A", "Bert B"], funktion: "100 SI" }, aenderungen: [
    { pi: 0, feld: "gemeldet", wert: "Anna A" },
    { pi: null, neueZeile: true, zeileRef: "b", feld: "funktion", wert: "100 SI" }, { pi: null, neueZeile: true, zeileRef: "b", feld: "gemeldet", wert: "Bert B" }] };
  const p = vorschlagZeilen([leereZeile()], 0, v.aenderungen);
  it("tout posé : la proposition telle quelle ; un refus : seulement les noms posés ; personne : rien", () => {
    expect(p.gelungen(v, [true, true, true])).toBe(v);
    expect(p.gelungen(v, [true, true, false]).daten).toEqual({ namen: ["Anna A"], funktion: "100 SI" });
    expect(p.gelungen(v, [false, true, false])).toBe(null);
  });
  it("sans personne dans la proposition, une écriture passée suffit", () => {
    const f = { aenderungen: [{ pi: 0, feld: "funktion", wert: "100 SI" }] }; const q = vorschlagZeilen([leereZeile()], 0, f.aenderungen);
    expect(q.gelungen(f, [true])).toBe(f); expect(q.gelungen(f, [false])).toBe(null);
  });
});

describe("Échap sur les feuilles d'un Kasten", () => {
  const voile = { querySelector: () => null, contains: (x) => x === voile, compareDocumentPosition: () => 4 };
  const doc = (...modal) => ({ querySelector: (sel) => (sel === '[data-anker="b"]' ? voile : null), querySelectorAll: () => modal });
  const esc = (tagName) => ({ key: "Escape", target: { tagName, type: "number" } });
  const zu = (stand, e = esc("BUTTON"), d = doc()) => (bogenZuEscape(e, [["a", null], ["b", stand]], d) || [null])[0];
  it("ferme la feuille ouverte ; pas depuis un champ, pas pendant l'écriture, pas sous une question ouverte", () => {
    expect(zu({ bi: 0 })).toBe("b");
    expect(zu(null)).toBe(null);
    expect(zu({ bi: 0 }, esc("INPUT"))).toBe(null);
    expect(zu({ bi: 0, laeuft: true })).toBe(null);
    expect(zu({ bi: 0 }, esc("BUTTON"), doc({ className: "frage-bg" }))).toBe(null);
  });
  it("les quatre feuilles sont branchées sur une ancre qui existe", () => {
    const liste = /useBogenEscape\(\[(.*?)\]\);/.exec(APP)[1]; const anker = [...liste.matchAll(/\["([^"]+)"/g)].map((m) => m[1]);
    expect(anker).toHaveLength(4); for (const a of anker) expect(APP).toContain(`<div className="modal-bg" data-anker="${a}"`);
  });
});
