// ============================================================
//  LOT M (11.11.2026) — TAPER DANS UN FIL NE REDESSINE PAS LES BULLES.
//  Mesuré au téléphone (scripts/lot-m/ma-onglets-messen.mjs --faden 300, CPU ×4) : chaque frappe redessinait les
//  300 bulles du fil (132 ms par lettre). Le banc joue le VRAI TeamFil deux fois (avant / après une frappe, par le
//  onChange de SA saisie) et demande à React ce qu'il ferait de chaque bulle : une bulle est un composant `memo`,
//  et React la garde si sa comparaison rend vrai.
//   ① une frappe : les 300 bulles sont gardées ;
//   ② un message qui change, une réaction qui arrive, la barre de réactions qui s'ouvre : CETTE bulle se redessine,
//      les autres non ;
//   ③ la langue change : toutes se redessinent (le texte « Gelöscht », « Mehr anzeigen » suit la langue).
//  Pas de DOM : un petit moteur de hooks (comme perf-0311/brouillon-et-minute) joue le composant vrai.
//  Rouge avant la correction : aucune bulle n'était un composant gardé (0 sur 300).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import NachrichtFeld from "../NachrichtFeld.jsx";   // 26.12 : das Schreibfeld der Fäden

const rt = { hooks: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const zelle = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { v: typeof init === "function" ? init() : init }; return rt.hooks[i]; };
  // comme React : le setter garde son identité d'un rendu à l'autre
  const useState = (init) => { const h = zelle(init); if (!h.set) h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; return [h.v, h.set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const useEffect = () => { rt.i++; };
  return { ...R, default: R, useState, useRef, useEffect };
});

const WELT = { list: [], karte: new Map(), um: new Map(), offen: null, sprache: "de-DE" };
const LEER = Object.freeze([]);
const waehlen = () => {}; const gestenFn = () => ({}); const setOffen = () => {};
vi.mock("../../chat/hooks.js", () => ({ useKonversation: () => ({ list: WELT.list, senden: async () => ({}) }) }));
// comme le vrai useReaktionen : un objet NEUF à chaque rendu, des gestes stables, `von` lié à la carte DE CE RENDU
vi.mock("../../chat/useReaktionen.js", () => ({ useReaktionen: () => { const karte = WELT.karte; return { von: (id) => karte.get(id) || LEER, offen: WELT.offen, setOffen, waehlen, gesten: gestenFn, aus: false }; } }));
// A5 (23.12) : les cartes Umfrage / Termin du fil — comme les vrais crochets, `von` rend la même carte tant que le serveur n'a rien dit
vi.mock("../../chat/useUmfragen.js", () => ({ useUmfragen: () => ({ von: (id) => WELT.um.get(id) || null, waehlen: () => {}, schliessen: () => {} }) }));
vi.mock("../../chat/useTermine.js", () => ({ useTermine: () => ({ von: () => null, zusagen: () => {}, absagen: () => {} }) }));
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), activeLocale: () => WELT.sprache }));
const { default: TeamFil } = await import("../TeamFil.jsx");

const AKTIV = { art: "abteilung", konvId: "a_lohn_ma-13", abteilung: { id: "lohn", label: "Lohn" } };
const MEMO = Symbol.for("react.memo");
/** Tous les éléments de l'arbre rendu (sans descendre dans les composants : React ne l'a pas encore fait). */
function elemente(k, aus = []) {
  if (Array.isArray(k)) { for (const x of k) elemente(x, aus); return aus; }
  if (!k || typeof k !== "object" || !k.props) return aus;
  aus.push(k); elemente(k.props.children, aus); return aus;
}
const tt = (x) => x;   // comme en production : App.jsx passe le `tt` du module i18n, toujours le même
function rendern() { rt.i = 0; return elemente(TeamFil({ aktiv: AKTIV, name: "Ich", michId: "ma-13", tt })); }
const bullen = (baum) => baum.filter((e) => e.type && e.type.$$typeof === MEMO);
const saisie = (baum) => baum.find((e) => e.type === NachrichtFeld && e.props["aria-label"] === "Nachricht");
/** Ce que React fait d'une bulle entre deux rendus : vrai = gardée (aucun rendu). */
const gehalten = (vor, nach) => vor.map((b, i) => b.type === nach[i].type && b.type.compare(b.props, nach[i].props) === true);

beforeEach(() => {
  rt.hooks = []; rt.i = 0;
  WELT.list = Array.from({ length: 300 }, (_, i) => ({ id: "m" + i, vonId: i % 3 ? "kai" : "ma-13", vonName: "Kai", text: "Zufahrt *Ost* " + i, ts: "2026-11-09T08:00:00Z" }));
  WELT.karte = new Map(); WELT.um = new Map(); WELT.offen = null; WELT.sprache = "de-DE";
});

describe("Team MA · fil ouvert : une frappe ne redessine pas les bulles", () => {
  it("① 300 messages, une lettre tapée : les 300 bulles sont gardées, la saisie porte la lettre", () => {
    const a = rendern(); const vor = bullen(a);
    expect(vor.length).toBe(300);
    saisie(a).props.onChange({ target: { value: "H" } });
    const b = rendern(); const nach = bullen(b);
    expect(saisie(b).props.value).toBe("H");
    expect(gehalten(vor, nach).filter(Boolean).length).toBe(300);
  });
  it("② le message, ses réactions ou sa barre changent : cette bulle seule se redessine", () => {
    const vor = bullen(rendern());
    WELT.list = WELT.list.map((m, i) => (i === 7 ? { ...m, text: "korrigiert" } : m));
    let g = gehalten(vor, bullen(rendern()));
    expect(g[7]).toBe(false); expect(g.filter(Boolean).length).toBe(299);

    const vor2 = bullen(rendern());
    WELT.karte = new Map([["m12", [{ emoji: "👍", anzahl: 1, namen: ["Kai"], meine: false }]]]);
    g = gehalten(vor2, bullen(rendern()));
    expect(g[12]).toBe(false); expect(g.filter(Boolean).length).toBe(299);

    const vor3 = bullen(rendern());
    WELT.offen = "m40";
    g = gehalten(vor3, bullen(rendern()));
    expect(g[40]).toBe(false); expect(g.filter(Boolean).length).toBe(299);
    const vor4 = bullen(rendern());
    WELT.offen = "m41";   // la barre passe d'une bulle à l'autre : les deux, et elles seules
    g = gehalten(vor4, bullen(rendern()));
    expect([g[40], g[41]]).toEqual([false, false]); expect(g.filter(Boolean).length).toBe(298);
  });
  it("③ la langue change : toutes les bulles se redessinent", () => {
    const vor = bullen(rendern());
    WELT.sprache = "pl-PL";
    expect(gehalten(vor, bullen(rendern())).filter(Boolean).length).toBe(0);
  });
  it("④ la bulle gardée est la bulle d'avant : ancre, classe « me », nom de l'auteur, gestes", () => {
    const b = bullen(rendern());
    const el = b[1].type.type(b[1].props);   // la bulle de m1 (Kai), jouée
    expect(el.props["data-anker"]).toBe("ma-team-b1.nachricht.m1");
    expect(el.props.className).toBe("mx-bm");
    const ich = b[0].type.type(b[0].props);
    expect(ich.props.className).toBe("mx-bm me");
    expect(b[0].key).toBe("m0");
  });
  it("⑤ A5 : une voix arrive, seule la bulle de cette Umfrage se redessine", () => {
    const u = { id: "umf-1", frage: "Wann?", optionen: ["6", "7"], stimmen: [0, 0], meine: [], namen: [[], []], waehler: 0 };
    WELT.list[5] = { ...WELT.list[5], umfrageId: "umf-1" }; WELT.um = new Map([["umf-1", u]]);
    const vor = bullen(rendern()); expect(vor[5].props.um).toBe(u);
    WELT.um = new Map([["umf-1", { ...u, stimmen: [1, 0], waehler: 1 }]]);
    const g = gehalten(vor, bullen(rendern()));
    expect(g[5]).toBe(false); expect(g.filter(Boolean).length).toBe(299);
  });
});
