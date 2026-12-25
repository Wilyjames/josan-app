// ============================================================
//  r363.2 · K3-MA-START-PLAN (Punkt 21) — der Mitarbeiter öffnet seine App auf dem Plan.
//  ① Kaltstart « / » und nach dem Login : das gelesene Profil « mitarbeiter »
//     stellt die Adresse auf /ma/plan (App.jsx l.19556 liest sie im ersten Rendu) ;
//  ② der zuletzt gewählte Reiter (/ma/stunden) weicht beim Start ebenfalls dem Plan ;
//  ③ steht die MA-Oberfläche schon (Token-Refresh mitten in der Arbeit) : nichts ;
//  ④ Deep-Link (andere Route, ?Suche, #Anker) und andere Rollen : nichts ;
//  ⑤ heute nach Europe/Berlin, nicht nach der Uhr des Geräts ;
//  ⑥ Baustelle des Tages : die heutige Karte, sonst die nächste der Woche ;
//  ⑦ sobald der Plan steht : die Karte oben im Blick und aufgeblitzt, einmal ;
//  ⑧ eine Geste des Mitarbeiters davor beendet die Wache (nie gegen den Finger).
//  Ohne DOM-Bibliothek : ein kleines Schein-Fenster.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { maStartVorladen, _maStartVergessen } from "../lib/maStartVorladen.js";

const plan = () => import("../lib/maStartPlan.js");

function scheinFenster(pfad, { search = "", hash = "", maSteht = false } = {}) {
  const hoerer = {}; const beobachter = [];
  const karten = []; const elemente = {};
  const doc = {
    body: {},
    querySelector: (s) => (s === '[data-anker="ma-tabbar"]' && (maSteht || doc._ma) ? {} : null),
    querySelectorAll: (s) => (s.split(",").includes(".mdays .mcard[id]") && s.includes('.mx-pl-days [id^="mcard-"]') ? karten : []),
    getElementById: (id) => elemente[id] || null,
  };
  const win = {
    document: doc,
    location: { pathname: pfad, search, hash },
    history: { state: null, replaceState(_s, _t, url) { win.location.pathname = url; win._ersetzt = (win._ersetzt || 0) + 1; } },
    addEventListener: (g, f) => { hoerer[g] = f; },
    removeEventListener: (g) => { delete hoerer[g]; },
    MutationObserver: class { constructor(f) { this.f = f; beobachter.push(this); } observe() { this.an = true; } disconnect() { this.an = false; } },
  };
  win._geste = (g) => hoerer[g] && hoerer[g]();
  win._planZeigen = (ids) => {
    doc._ma = true;
    for (const id of ids) {
      const tag = { gerollt: null, scrollIntoView(o) { this.gerollt = o; } };
      const k = { id, klassen: new Set(), classList: { add: (c) => k.klassen.add(c), remove: (c) => k.klassen.delete(c) }, closest: () => tag, tag };
      karten.push(k); elemente[id] = k;
    }
    for (const b of beobachter) if (b.an) b.f();
  };
  win._karte = (id) => elemente[id];
  return win;
}

afterEach(async () => { (await plan())._maStartPlanVergessen(); _maStartVergessen(); delete globalThis.window; });

describe("K3-MA-START-PLAN · Start auf dem Plan", () => {
  it("① Kaltstart « / » : Profil mitarbeiter → /ma/plan, vor dem ersten Rendu", () => {
    globalThis.window = scheinFenster("/");
    maStartVorladen("mitarbeiter", async () => ({}));
    expect(window.location.pathname).toBe("/ma/plan");   // 03.11. (Inhaber) : wieder der Plan
  });
  it("① nach dem Login (zweiter Login derselben Seite) : wieder /ma/plan", () => {
    globalThis.window = scheinFenster("/");
    maStartVorladen("mitarbeiter", async () => ({}));
    window.location.pathname = "/ma";   // abgemeldet, neu angemeldet : keine MA-Oberfläche dazwischen
    maStartVorladen("mitarbeiter", async () => ({}));
    expect(window.location.pathname).toBe("/ma/plan");   // 03.11. (Inhaber) : wieder der Plan
  });
  it("② der zuletzt gewählte Reiter weicht beim Start dem Plan", () => {
    for (const p of ["/ma", "/ma/", "/ma/heute", "/ma/stunden", "/ma/profil"]) {
      globalThis.window = scheinFenster(p);
      maStartVorladen("mitarbeiter", async () => ({}));
      expect(window.location.pathname, p).toBe("/ma/plan");
      _maStartVergessen();
    }
  });
  it("③ MA-Oberfläche steht schon (Token-Refresh) : die Adresse bleibt", () => {
    globalThis.window = scheinFenster("/ma/stunden", { maSteht: true });
    maStartVorladen("mitarbeiter", async () => ({}));
    expect(window.location.pathname).toBe("/ma/stunden");
  });
  it("④ Deep-Link und andere Rollen : nichts", async () => {
    const { maStartPlan } = await plan();
    for (const [p, o] of [["/akte/x", {}], ["/", { search: "?a=1" }], ["/", { hash: "#x" }]]) {
      const w = scheinFenster(p, o);
      expect(maStartPlan("mitarbeiter", { win: w })).toBe(false);
      expect(w.location.pathname).toBe(p);
    }
    for (const r of ["disposition", "", null, undefined]) {
      const w = scheinFenster("/");
      expect(maStartPlan(r, { win: w })).toBe(false);
      expect(w.location.pathname).toBe("/");
    }
  });
  it("⑤ heute nach Europe/Berlin", async () => {
    const { berlinWochentag } = await plan();
    expect(berlinWochentag(new Date("2026-10-30T10:00:00Z"))).toBe(4);   // Freitag
    expect(berlinWochentag(new Date("2026-11-01T23:30:00Z"))).toBe(0);   // in Berlin schon Montag 00:30
    expect(berlinWochentag(new Date("2026-11-01T22:30:00Z"))).toBe(6);   // in Berlin noch Sonntag 23:30
  });
  it("⑥ die heutige Karte, sonst die nächste dieser Woche, sonst keine", async () => {
    const { fokusKarte } = await plan();
    expect(fokusKarte(["mcard-0-1", "mcard-2-4", "mcard-1-4", "mcard-0-5"], 4)).toBe("mcard-2-4");
    expect(fokusKarte(["mcard-0-1", "mcard-0-5", "mcard-3-6"], 4)).toBe("mcard-0-5");
    expect(fokusKarte(["mcard-0-1", "mcard-0-2"], 4)).toBe(null);
    expect(fokusKarte(["x", "mcard-a-b"], 0)).toBe(null);
  });
  it("⑦ der Plan steht : die Baustelle des Tages oben, aufgeblitzt, einmal", async () => {
    const { maStartPlan } = await plan();
    const w = scheinFenster("/");
    const heute = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", weekday: "short" }).format(new Date()));
    expect(maStartPlan("mitarbeiter", { win: w })).toBe(true);
    const ids = [0, 1, 2, 3, 4, 5, 6].map((t) => `mcard-0-${t}`);
    w._planZeigen(ids);
    const k = w._karte(`mcard-0-${heute}`);
    expect(k.tag.gerollt).toEqual({ block: "start", behavior: "instant" });
    expect(k.klassen.has("mcard-flash")).toBe(true);
    for (const id of ids) if (id !== k.id) expect(w._karte(id).tag.gerollt).toBe(null);
  });
  it("⑧ eine Geste vor dem Plan beendet die Wache", async () => {
    const { maStartPlan } = await plan();
    const w = scheinFenster("/");
    maStartPlan("mitarbeiter", { win: w });
    w._geste("touchstart");
    w._planZeigen(["mcard-0-0", "mcard-0-1", "mcard-0-2", "mcard-0-3", "mcard-0-4", "mcard-0-5", "mcard-0-6"]);
    for (const t of [0, 1, 2, 3, 4, 5, 6]) expect(w._karte(`mcard-0-${t}`).tag.gerollt).toBe(null);
  });
});
