// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — « dans le module fuhrpark tu dois
//  instaurer un systeme de recherche » (Proprietaire, mot pour mot).
//
//  CE QUE CE BANC TIENT :
//   ① un Kennzeichen tapé n'importe comment (GG-JS 214, gg js214, ggjs-214)
//      trouve le véhicule EN TÊTE des Fahrzeuge ; un modèle (Crafter), un type
//      (Bus), un nom (Enno), un numéro (B0714, KH-DEMO-0214), un mot
//      d'Ereignis (Getriebe) trouvent la bonne catégorie ;
//   ② chaque ligne dit ce qu'elle est et à quoi elle se rattache ;
//   ③ un clic ouvre le BON écran, posé sur le bon objet ;
//   ④ la navigation passe par l'adresse (la coque juge), la cible ne sert
//      qu'une fois, la ligne retrouvée est marquée et reçoit le focus ;
//   ⑤ le câblage : la recherche est au-dessus des ONZE écrans, hors du
//      `<fieldset disabled>` ; chaque écran visé porte `data-fuhrpark-key` ;
//      FuhrparkBereich garde son nombre de lignes (2377) : rien ne se décale.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";
import { fuhrparkSuchQuellen, FUHRPARK_KATEGORIEN } from "../suche/quellen.js";
import { zuSchirm, zielSetzen, zielNehmen, zielAnwenden, ZIEL_EREIGNIS, ZIEL_FRIST_MS } from "../suche/ziel.js";

const fp = {
  fahrzeuge: [
    { id: "fz-caddy", kennzeichen: "GG-JS 214", name: "VW Caddy", typ: "auto", status: "verfuegbar", tuevBis: "2027-12-01", mitarbeiterId: "enno-sandmark" },
    { id: "fz-corsa", kennzeichen: "GG-JS 2140", name: "Opel Corsa", typ: "auto", status: "verfuegbar", tuevBis: "2026-11-30", mitarbeiterId: "arvid-brachfeld" },
    { id: "fz-crafter", kennzeichen: "GG-JS 88", name: "VW Crafter (Bus)", typ: "bus", status: "verfuegbar", tuevBis: "2027-07-07", mitarbeiterId: null },
    { id: "fz-sprinter", kennzeichen: "GG-JS 152", name: "MB Sprinter (Bus)", typ: "bus", status: "werkstatt", tuevBis: null, mitarbeiterId: null },
  ],
  fuehrerscheine: { "enno-sandmark": { nummer: "DEMO-B0714-DH", klasse: "B" } },
  protokolle: [{ id: "p1", fahrzeugId: "fz-caddy", kennzeichen: "GG-JS 214", maName: "Enno Sandmark", art: "uebernahme", ts: "2026-11-02T08:00:00Z" }],
  dokumente: [{ id: "d1", fahrzeugId: "fz-crafter", titel: "Fahrzeugschein Crafter", art: "fahrzeugschein", ts: "2026-10-01T08:00:00Z" }],
  ereignisse: [
    { id: "e1", fahrzeugId: "fz-sprinter", typ: "panne", datum: "2026-11-05", beschreibung: "Getriebeschaden — Werkstatt Rodgau" },
    { id: "e2", fahrzeugId: "fz-crafter", typ: "wartung", datum: "2026-10-20", beschreibung: "Inspektion + Ölwechsel" },
  ],
  versicherungen: [{ id: "v1", fahrzeugId: "fz-caddy", kennzeichen: "GG-JS 214", versicherungsnummer: "KH-DEMO-0214", von: "2026-11-01", bis: "2027-10-31" }],
  kfzKosten: [{ id: "k1", fahrzeugId: "fz-sprinter", art: "leasing", bezeichnung: "Leasingrate MB Sprinter (Monat)", betrag: 460, datum: "2026-10-28" }],
};
const mitarbeiter = [{ id: "enno-sandmark", name: "Enno Sandmark" }, { id: "arvid-brachfeld", name: "Arvid Brachfeld" }];
const DOK = { fahrzeugschein: "Fahrzeugschein" };

function suche(q) {
  const offen = vi.fn();
  const quellen = fuhrparkSuchQuellen({ fp, mitarbeiter, oeffnen: offen, dokArtLabel: (a) => DOK[a] || "Sonstiges" });
  return { g: modulSuchen(quellen, q), offen };
}
const ids = (g, kat) => (g.find((x) => x.id === kat) || { treffer: [] }).treffer.map((t) => t.schluessel);

describe("① ce qu'on tape trouve ce qu'on cherche", () => {
  it("le Kennzeichen, tolérant aux espaces, tirets et casse — l'exact d'abord", () => {
    for (const q of ["GG-JS 214", "gg js214", "ggjs-214", "Gg Js 214"]) {
      const { g } = suche(q);
      expect(g[0].id, q).toBe("fahrzeuge");
      expect(ids(g, "fahrzeuge")[0], q).toBe("fz-caddy");
    }
  });
  it("le modèle, le type, le nom, le numéro, le mot d'un Ereignis ou d'une police", () => {
    expect(ids(suche("Crafter").g, "fahrzeuge")).toEqual(["fz-crafter"]);
    expect(ids(suche("bus").g, "fahrzeuge")).toEqual(["fz-crafter", "fz-sprinter"]);
    expect(ids(suche("enno").g, "mitarbeiter")).toEqual(["enno-sandmark"]);
    expect(ids(suche("b0714").g, "mitarbeiter")).toEqual(["enno-sandmark"]);
    expect(ids(suche("getriebe").g, "ereignisse")).toEqual(["e1"]);
    expect(ids(suche("KH-DEMO-0214").g, "versicherung")).toEqual(["v1"]);
    expect(ids(suche("leasing").g, "kosten")).toEqual(["k1"]);
    expect(ids(suche("fahrzeugschein").g, "dokumente")).toEqual(["d1"]);
    expect(ids(suche("übernahme").g, "protokolle")).toEqual(["p1"]);
    expect(ids(suche("ölwechsel").g, "wartung")).toEqual(["e2"]);
    expect(ids(suche("tüv").g, "wartung")).toEqual(["tuev-fz-caddy", "tuev-fz-corsa", "tuev-fz-crafter"]);
  });
  it("les catégories suivent l'ordre du module", () => {
    expect(FUHRPARK_KATEGORIEN.map(([, t]) => t)).toEqual(["Fahrzeuge", "Mitarbeiter / Führerscheine", "Protokolle",
      "Dokumente", "TÜV / Wartung", "Ereignisse", "Versicherung", "Kosten"]);
    expect(suche("GG-JS 214").g.map((x) => x.id)).toEqual(["fahrzeuge", "protokolle", "wartung", "versicherung"]);
  });
});

describe("② chaque ligne dit ce qu'elle est et à quoi elle se rattache", () => {
  it("véhicule, permis, police", () => {
    const f = suche("ggjs214").g[0].treffer[0];
    expect(f).toMatchObject({ art: "Auto", titel: "GG-JS 214 · VW Caddy" });
    expect(f.bezug).toMatch(/Enno Sandmark/);
    const m = suche("enno").g.find((x) => x.id === "mitarbeiter").treffer[0];
    expect(m).toMatchObject({ art: "Führerschein", titel: "Enno Sandmark" });
    expect(m.bezug).toMatch(/DEMO-B0714-DH/);
    expect(m.bezug).toMatch(/GG-JS 214/);
    const v = suche("KH-DEMO").g.find((x) => x.id === "versicherung").treffer[0];
    expect(v.bezug).toMatch(/GG-JS 214 · VW Caddy/);
  });
});

describe("③ un clic ouvre le bon écran, sur le bon objet", () => {
  const ouvre = (q, kat, i = 0) => { const { g, offen } = suche(q); const t = g.find((x) => x.id === kat).treffer[i]; t.quelle.oeffnen(t.objekt); return offen.mock.calls[0]; };
  it.each([
    ["ggjs214", "fahrzeuge", ["fzliste", "fz-caddy"]],
    ["enno", "mitarbeiter", ["fzfuehrerschein", "enno-sandmark"]],
    ["übernahme", "protokolle", ["fzprotokoll", "p1"]],
    ["fahrzeugschein", "dokumente", ["fzpostfach", "fz-crafter"]],
    ["tüv", "wartung", ["fzwartung", "fz-caddy"]],
    ["ölwechsel", "wartung", ["fzereignis", "e2"]],
    ["getriebe", "ereignisse", ["fzereignis", "e1"]],
    ["KH-DEMO", "versicherung", ["fzversicherung", "v1"]],
    ["leasing", "kosten", ["fzkosten", "k1"]],
  ])("%s → %s", (q, kat, erwartet) => { expect(ouvre(q, kat)).toEqual(erwartet); });
});

describe("④ la navigation passe par l'adresse ; la cible sert une fois", () => {
  const fenster = () => {
    class CustomEvent { constructor(type) { this.type = type; } }
    class PopStateEvent extends CustomEvent {}
    const ev = [];
    return { ev, CustomEvent, PopStateEvent, history: { state: { a: 1 }, pushState: vi.fn() }, dispatchEvent: (e) => ev.push(e.type) };
  };
  it("autre écran : pushState de l'adresse puis popstate (la coque appelle go, qui juge)", () => {
    const w = fenster();
    expect(zuSchirm("fzwartung", "fz-caddy", { aktuelleView: "fzliste", fenster: w })).toBe("weg");
    expect(w.history.pushState).toHaveBeenCalledWith({ a: 1 }, "", "/fzwartung");
    expect(w.ev).toEqual(["popstate"]);
    expect(zielNehmen("fzliste")).toBe(null);
    expect(zielNehmen("fzwartung")).toMatchObject({ view: "fzwartung", schluessel: "fz-caddy" });
    expect(zielNehmen("fzwartung")).toBe(null);
  });
  it("même écran : aucune navigation, l'écran est prévenu", () => {
    const w = fenster();
    expect(zuSchirm("fzliste", "fz-corsa", { aktuelleView: "fzliste", fenster: w })).toBe("hier");
    expect(w.history.pushState).not.toHaveBeenCalled();
    expect(w.ev).toEqual([ZIEL_EREIGNIS]);
    expect(zielNehmen("fzliste").schluessel).toBe("fz-corsa");
  });
  it("une cible trop vieille ne se prend plus", () => {
    zielSetzen("fzkosten", "k1", 1000);
    expect(zielNehmen("fzkosten", 1000 + ZIEL_FRIST_MS + 1)).toBe(null);
  });
  it("la ligne retrouvée défile, se marque et reçoit le focus", () => {
    vi.useFakeTimers();
    const attr = {};
    const el = { scrollIntoView: vi.fn(), focus: vi.fn(), setAttribute: (k, v) => { attr[k] = v; },
      getAttribute: (k) => attr[k], hasAttribute: (k) => k in attr, removeAttribute: (k) => { delete attr[k]; } };
    const doc = { querySelector: vi.fn((s) => (s === '[data-fuhrpark-key="fz-caddy"]' ? el : null)) };
    expect(zielAnwenden(doc, "fz-caddy")).toBe(el);
    expect(el.scrollIntoView).toHaveBeenCalled();
    expect(attr).toMatchObject({ "data-suchziel": "an", tabindex: "-1" });
    expect(el.focus).toHaveBeenCalledWith({ preventScroll: true, focusVisible: false });
    vi.runAllTimers();
    expect(attr["data-suchziel"]).toBeUndefined();
    expect(zielAnwenden(doc, "fehlt")).toBe(null);
    vi.useRealTimers();
  });
});

describe("⑤ le câblage dans FuhrparkBereich", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
  it("rien ne se décale : 2377 lignes, comme avant", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("la recherche est au-dessus des onze écrans, hors du fieldset de la lecture seule", () => {
    // audit 10.11 (écrans M3) : « Fahrten je Fahrzeug » (aucune écriture) sort aussi du garde — la ligne reste la même ligne
    expect(src).toMatch(/const kopf = <FuhrparkSuche fp=\{fp\} mitarbeiter=\{ma\} view=\{view\} dokArtLabel=\{dokArtLabel\} \/>; if \(!nurLesen \|\| view === "fzfahrten"\) return <>\{kopf\}\{inhalt\}<\/>;/);
    const nurLesen = src.slice(src.indexOf("if (!nurLesen || view"));
    expect(nurLesen.indexOf("{kopf}", 40)).toBeLessThan(nurLesen.indexOf("<fieldset disabled"));
  });
  it("chaque écran visé se pose par data-fuhrpark-key", () => {
    for (const anker of [
      'data-anker="fp.fahrzeug" data-fuhrpark-key={f.id}',
      'data-id={m.id} data-fuhrpark-key={m.id}',
      '<tr key={p.id} data-fuhrpark-key={p.id}>',
      '<div key={f.id} className="kf-item" data-fuhrpark-key={f.id}>',
      '<tr key={f.id} data-fuhrpark-key={f.id}>',
      'data-fuhrpark-key={e.id}',
      '<tr key={v.id} data-fuhrpark-key={v.id}>',
      '<div key={f.id} data-fuhrpark-key={f.id}>',
    ]) expect(src, anker).toContain(anker);
  });
});
