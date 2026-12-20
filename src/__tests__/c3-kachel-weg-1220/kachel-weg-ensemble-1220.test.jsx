// ============================================================
//  C3 · concept §4.4 l.280 : « La présence d'une tuile cliquable ne garantit pas la transmission du dossier, de la période et du
//  retour à la liste. Ces trois points restent à tester. » — UN banc qui prouve les TROIS ENSEMBLE, dans le même parcours
//  (warum/kachelWeg.js, clé concept:v2_warum_1218). BANC SEUL : aucune ligne d'app, aucun hôte touché, aucune clé neuve.
//  Fenêtre factice (environnement node) : adresse, historique, popstate, focus, défilement, curseur de semaine. Données INVENTÉES.
//  Parcours : liste « /zwilling » avec le dossier (?v2fall=) et un paramètre étranger ; curseur sur « Vorwoche » ; clic sur la tuile
//  (avec sa chose ouverte) → le module s'ouvre ; Retour → la liste.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_WARUM } from "../../modules/v2/ansicht/warum/schalter.js";
import { fallLink } from "../../modules/v2/ansicht/warum/modell.js";
import { fallAusSuche } from "../../modules/v2/ansicht/warum/adresse.js";
import { adresseLesen, idZurEmpreinte } from "../../lib/navigation/adresse.js";
import { kachelGehZu, kachelRueckZeitraum, _kachelPunkt, _kachelLeeren } from "../../modules/v2/ansicht/warum/kachelWeg.js";

afterEach(() => { schalterLeserSetzen(null); _kachelLeeren(); vi.restoreAllMocks(); });
const karte = (w) => schalterLeserSetzen(() => (w === undefined ? {} : { [V2_WARUM]: w }));

const FALL = { id: "v-17", zustand: "zu_bestaetigen", baustelle: "Baustelle A", tag: "2026-12-16" };   // invention : un cas de la liste
const START = `/zwilling?v2fall=${encodeURIComponent(fallLink(FALL))}&v2tag=2026-12-16&fremd=1`;

/** Fenêtre factice : adresse, historique (pushState / zurueck), popstate, focus, défilement, curseur .zqz[data-versatz]. */
function fenster(start, versatz) {
  const hoerer = new Map(); const stapel = [start]; let fokus = null; let pushes = 0;
  const kacheln = [
    { title: "Öffnet das Modul für den Schritt „Durchführung“", getAttribute(k) { return k === "title" ? this.title : k === "data-geste" ? "kachel-oeffnen" : null; }, focus() { fokus = this; } },
    { title: "Zeigt die 2 offenen Blockaden", getAttribute(k) { return k === "title" ? this.title : k === "data-geste" ? "kachel-oeffnen" : null; }, focus() { fokus = this; } },
  ];
  const curseur = { getAttribute: (k) => (k === "data-versatz" ? String(versatz) : null) };
  const f = {
    location: { pathname: "", search: "" }, scrollY: 640, gescrollt: null,
    history: { state: null, pushState(_s, _t, url) { pushes += 1; stapel.push(url); f._setze(url); } },
    addEventListener(t, fn) { if (!hoerer.has(t)) hoerer.set(t, new Set()); hoerer.get(t).add(fn); },
    removeEventListener(t, fn) { if (hoerer.has(t)) hoerer.get(t).delete(fn); },
    dispatchEvent(e) { for (const fn of [...(hoerer.get(e.type) || [])]) fn(e); return true; },
    PopStateEvent: class { constructor(type) { this.type = type; } },
    requestAnimationFrame: (fn) => fn(),
    scrollTo({ top }) { f.gescrollt = top; },
    document: {
      activeElement: kacheln[0],
      querySelectorAll: (sel) => (sel === '[data-geste="kachel-oeffnen"]' ? kacheln : []),
      querySelector: (sel) => (sel === ".zqz[data-versatz]" && versatz != null ? curseur : null),
    },
    _setze(url) { const [p, q = ""] = String(url).split("?"); f.location.pathname = p; f.location.search = q ? `?${q}` : ""; },
    zurueck() { stapel.pop(); f._setze(stapel[stapel.length - 1]); f.dispatchEvent(new f.PopStateEvent("popstate")); },
    hoererZahl: (t) => (hoerer.get(t) || new Set()).size,
    fokus: () => fokus, pushes: () => pushes, kacheln,
  };
  f._setze(start);
  return f;
}

describe("die drei Punkte im selben Parcours : Dossier + Periode + Rückweg zur Liste", () => {
  it("Klick → das Modul trägt das Dossier UND die gelesene Woche; Zurück → Liste, Periode, Position, Fokus, Dossier", () => {
    karte("an");
    const f = fenster(START, -1);              // Leitstand-Cursor auf « Vorwoche », Heute = Mittwoch 16.12.2026
    const alt = vi.fn();
    let beimRueckkehr = "nicht gelesen";
    // ---- Klick auf die Kachel (die geöffnete Sache : das Dossier des Falls)
    kachelGehZu(alt, { heute: "2026-12-16" }, f)({ view: "plan", objekt: { art: "dossier", id: FALL.id } });
    expect(alt).not.toHaveBeenCalled();
    // 1 · DOSSIER : der Fall (v2fall + v2tag) folgt, der fremde Parameter nicht; das geöffnete Dossier steht im Pfad
    const adr = adresseLesen(f.location.pathname);
    expect(adr).toMatchObject({ view: "plan", kw: "kw50-2026", objekt: { art: "dossier" } });
    expect(idZurEmpreinte([FALL.id, "v-18"], adr.objekt.empreinte)).toBe(FALL.id);   // das Dossier ist aus der Adresse wiederzufinden
    const such = new URLSearchParams(f.location.search);
    expect([...such.keys()].sort()).toEqual(["v2fall", "v2tag"]);
    expect(such.get("v2tag")).toBe("2026-12-16");
    expect(fallAusSuche(f.location.search)).toMatchObject({ id: "v-17", zustand: "zu_bestaetigen" });
    // 2 · PERIODE : Vorwoche = Montag 07.12.2026 = KW 50 (nicht die Woche von heute, KW 51), gemerkt als « vorwoche »
    expect(f.location.pathname).not.toContain("kw51");
    expect(_kachelPunkt()).toMatchObject({ von: START, zeitraum: "vorwoche", scrollY: 640, titel: f.kacheln[0].title });
    expect(f.pushes()).toBe(1);
    // 3 · RÜCKWEG : die Schale (= ein popstate-Hörer) baut den Leitstand neu und liest die Periode im selben Zug
    f.addEventListener("popstate", () => { beimRueckkehr = kachelRueckZeitraum(f); });
    f.scrollY = 0;
    f.zurueck();
    expect(f.location.pathname + f.location.search).toBe(START);   // dieselbe Liste, dasselbe Dossier, derselbe fremde Parameter
    expect(beimRueckkehr).toBe("vorwoche");
    expect(f.gescrollt).toBe(640);
    expect(f.fokus()).toBe(f.kacheln[0]);
    expect(fallAusSuche(f.location.search)).toMatchObject({ id: "v-17" });   // das Dossier bleibt nach dem Zurück erhalten
    expect(f.hoererZahl("popstate")).toBe(1);   // nur der Hörer der Schale bleibt; unserer ist weg
  });
  it("die Periode wird nur beim Wiederaufbau NACH dem Zurück gelesen : nach 5 Sekunden und beim nächsten Besuch « nicht gelesen » (null)", () => {
    karte("an");
    const f = fenster(START, 1);               // « Nächste Woche »
    kachelGehZu(vi.fn(), { heute: "2026-12-16" }, f)({ view: "plan" });
    expect(f.location.pathname).toBe("/plan/kw52-2026");
    expect(_kachelPunkt().zeitraum).toBe("naechste");
    expect(kachelRueckZeitraum(f)).toBe(null);                 // noch nicht zurück
    f.zurueck();
    expect(kachelRueckZeitraum(f)).toBe("naechste");
    const t = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(t + 6000);
    expect(kachelRueckZeitraum(f)).toBe(null);                 // spätere Besuche : die Periode von gestern, nichts erfunden
  });
  it("zwei Kacheln nacheinander : nur der letzte Rückweg wartet (die erste Periode wird nicht an die zweite geklebt)", () => {
    karte("an");
    const f = fenster(START, -1);
    kachelGehZu(vi.fn(), { heute: "2026-12-16" }, f)({ view: "plan" });
    f.zurueck();
    f.document.activeElement = f.kacheln[1];
    f.document.querySelector = () => ({ getAttribute: (k) => (k === "data-versatz" ? "0" : null) });
    kachelGehZu(vi.fn(), { heute: "2026-12-16" }, f)({ view: "plan" });
    expect(f.location.pathname).toBe("/plan/kw51-2026");
    expect(_kachelPunkt()).toMatchObject({ zeitraum: "woche", titel: f.kacheln[1].title });
    f.zurueck();
    expect(kachelRueckZeitraum(f)).toBe("woche");
    expect(f.fokus()).toBe(f.kacheln[1]);
  });
});

describe("Schlüssel AUS = die Tür von gestern, nichts gemerkt (Identität, zur Laufzeit berechnet)", () => {
  it("absent, « aus », fremder Wert, Leser der wirft : kachelGehZu gibt DIESELBE Funktion zurück; kein pushState, nichts gemerkt", () => {
    const tuer = () => "von gestern";
    for (const w of [undefined, "aus", "ja", ""]) {
      karte(w);
      const f = fenster(START, -1);
      const r = kachelGehZu(tuer, { heute: "2026-12-16" }, f);
      expect(r).toBe(tuer);
      r({ view: "plan", objekt: { art: "dossier", id: FALL.id } });
      expect(f.pushes()).toBe(0);
      expect(f.location.pathname + f.location.search).toBe(START);
      expect(_kachelPunkt()).toBe(null);
      expect(kachelRueckZeitraum(f)).toBe(null);
      expect(f.hoererZahl("popstate")).toBe(0);
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    const tuer2 = () => 1;
    expect(kachelGehZu(tuer2, {}, fenster(START, 0))).toBe(tuer2);
    expect(kachelRueckZeitraum(fenster(START, 0))).toBe(null);
  });
  it("AN mit einer Ansicht, die sich nicht lesen lässt : die Tür von gestern wird gerufen, nichts gemerkt", () => {
    karte("an");
    const f = fenster(START, -1); const alt = vi.fn();
    kachelGehZu(alt, { heute: "2026-12-16" }, f)({ view: "gibt-es-nicht" });
    expect(alt).toHaveBeenCalledTimes(1);
    expect(f.pushes()).toBe(0);
    expect(_kachelPunkt()).toBe(null);
  });
});
