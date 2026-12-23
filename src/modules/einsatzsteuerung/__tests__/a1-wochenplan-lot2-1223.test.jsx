// A1-WOCHENPLAN · 23.12.2026 — deuxième lot, DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { wocheNeuVerankern } from "../../../lib/ladeplan.js";
import { emptyBlock } from "../../../lib/woche.js";
import { SAKRA_GSMR_AUTO, gsmrAutoAbgleich } from "../../../lib/sakraGsmr.js";
import { leereZeile } from "../logic.js";
import { vorschlagZeilen } from "../vorschlagZeilen.js";
import { nachGsmrAbgleich, kastenForm } from "../../rueckgaengig/gsmrGleich.js";
import { PLAN_WIRKUNG_SCHALTER, planWirkungMerken, planWirkungRueckgaengig, _planWirkungZuruecksetzen, nurAppMaterial } from "../../../lib/planung/planWirkung.js";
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
  it("le cadre `aria-modal` de la fenêtre elle-même ne la retient pas ; une autre fenêtre dans le voile, si", () => {
    const cadre = { querySelector: () => null, contains: (x) => x === cadre, compareDocumentPosition: () => 4 };
    const v = { querySelector: (s) => (s.startsWith(":scope") ? cadre : null), contains: () => true };
    const d = (...modal) => ({ querySelector: () => v, querySelectorAll: () => modal });
    expect(bogenZuEscape(esc("BUTTON"), [["b", {}]], d(cadre))).toBeTruthy();
    expect(bogenZuEscape(esc("BUTTON"), [["b", {}]], d(cadre, { className: "" }))).toBe(null);
  });
  it("les six fenêtres sont branchées sur une ancre qui existe", () => {
    const anker = [...APP.matchAll(/useBogenEscape\(\[(.*?)\]\);/g)].flatMap((l) => [...l[1].matchAll(/\["([^"]+)"/g)].map((m) => m[1]));
    expect(anker).toHaveLength(6); for (const a of anker) expect(APP).toMatch(new RegExp(`<div className="modal-bg( no-print)?" data-anker="${a}"`));
  });
});

describe("« + Woche » et « Woche kopieren » montrent la semaine créée", () => {
  const stueck = (von, bis) => { const a = APP.indexOf(von); expect(a).toBeGreaterThan(0); return APP.slice(a, APP.indexOf(bis, a) + bis.length); };
  const W = (tag, monday) => ({ tag, monday, blocks: [] });
  // Le vrai corps de `addWeek` et le vrai effet de ré-ancrage, sur un état en mémoire.
  function anlegen(weeks, wi, montag, tag) {
    const st = { data: { weeks, stammdaten: {} }, wi }; const verankerRef = { current: weeks };
    const setWi = (x) => { st.wi = typeof x === "function" ? x(st.wi) : x; };
    const umfeld = { wocheNichtGelesen: () => false, setData: (f) => { st.data = f(st.data); }, setWi, verankerRef, frisch: { current: { weeks } }, jahrFrei: { current: montag }, kastenKarte: () => ({}), JAHR_MIN: 2000, JAHR_MAX: 2099, wocheNichtGelesen: () => false, WOCHE_NICHT_GELADEN_TEXT: "",
      weekTagFor: () => tag, normSd: (x) => x, persistAll: async () => {}, toast: () => {}, tt: (x) => x };
    const koerper = stueck("const addWeek=(mondayStr)=>{", 'return created?"ok":"existiert";};');
    new Function(...Object.keys(umfeld), `${koerper} return addWeek(${JSON.stringify(montag)});`)(...Object.values(umfeld));
    const effekt = stueck("const nach=(data&&data.weeks)||null;const vor=verankerRef.current;", "setWi(i=>wocheNeuVerankern(vor,nach,i));");
    new Function("data", "verankerRef", "setWi", "wocheNeuVerankern", effekt)(st.data, verankerRef, setWi, wocheNeuVerankern);
    return st.data.weeks[st.wi].tag;
  }
  it("à la fin de la liste, comme entre deux semaines", () => {
    const a = W("A", "2026-12-14T00:00:00.000Z"), b = W("B", "2026-12-21T00:00:00.000Z"), d = W("D", "2027-01-04T00:00:00.000Z");
    expect(anlegen([a, b, d], 0, "2027-01-11", "E")).toBe("E");
    expect(anlegen([a, b, d], 0, "2026-12-28", "C")).toBe("C");
  });
  it("la copie passe par le même geste", () => {
    expect(stueck("const copyWeek=(", 'toast("Woche kopiert')).toContain("verankerRef.current=weeks;setWi(weeks.findIndex(x=>x.tag===tag));");
  });
});

describe("la bande « Wirkung dieser Änderung » après une duplication avec Sakra", () => {
  const doc = globalThis.document;
  beforeEach(() => { _planWirkungZuruecksetzen(); globalThis.document = { querySelector: () => ({}), createElement: () => ({ setAttribute() {} }) }; F._readFromFuerBank({ [PLAN_WIRKUNG_SCHALTER]: "an" }); });
  afterEach(() => { _planWirkungZuruecksetzen(); if (doc === undefined) delete globalThis.document; else globalThis.document = doc; F._readFromFuerBank({}); });
  const W = (name, mat, stand = null) => ({ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: ["B"], days: [{ uhrzeit: "07:00-15:00", stand }], pers: [{ perDay: [{ funktion: "150 Sakra", gemeldet: name }] }], mat }] });
  const auto = { tag: 0, name: "GSM-R", menge: 1, auto: "ma-a" };
  it("la ligne GSM-R de l'app rejoint le geste : un seul « Rückgängig » défait les deux", () => {
    const a = W("", []), b = W("Anna", []), c = W("Anna", [auto], { am: "x", von: "P" }); let jetzt = c;
    const zurueck = (_, mut) => { jetzt = JSON.parse(JSON.stringify(jetzt)); mut(jetzt); };
    planWirkungMerken({ i: 0, alt: a, neu: b, zurueck }); const s = planWirkungMerken({ i: 0, alt: b, neu: c, zurueck });
    expect(s.altWoche).toBe(a); expect(planWirkungRueckgaengig(s)).toBe(true);
    expect([jetzt.blocks[0].pers[0].perDay[0].gemeldet, jetzt.blocks[0].mat]).toEqual(["", []]);
  });
  it("une ligne tapée à la main, ou un autre champ, reste un geste à part", () => {
    expect(nurAppMaterial(W("Anna", []), W("Anna", [auto]))).toBe(true); expect(nurAppMaterial(W("Anna", [auto]), W("Anna", []))).toBe(true);
    expect(nurAppMaterial(W("Anna", []), W("Anna", [{ tag: 0, name: "GSM-R", menge: 1 }]))).toBe(false);
    expect(nurAppMaterial(W("Anna", []), W("Bernd", [auto]))).toBe(false); expect(nurAppMaterial(W("Anna", []), W("Anna", []))).toBe(false);
  });
});
