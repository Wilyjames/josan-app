// LENTEUR ACCUEIL (20.12.2026) — fix:gf_cockpit_schnell_1220 : l'année du GF-Cockpit (firmenErgebnis) dans son propre useMemo.
// ① AN = AUS : le résultat de useGfZahlen et l'écran GfCockpit (chefin, master) sont ÉGAUX, sur des mondes inventés
//    (une année, sans semaines, sans données, monde qui fait tomber le calcul), en UTC comme en Berlin (lancer avec TZ=…).
//    Sous vitest la paie est bouchonnée (paieBouchonVite) : firmenErgebnis est remplacé par un FAUX déterministe qui
//    note ses arguments — AN doit lui passer EXACTEMENT les mêmes entrées que AUS. Le vrai calcul : mesure de l'app (fiche).
//    On ne compare que des empreintes (sha256) : aucun chiffre n'apparaît, même en échec.
// ② les dépendances du useMemo neuf couvrent TOUT ce que l'appel lit (une dépendance oubliée = chiffre périmé).
// ③ AUS : la clé absente, illisible ou autre que « an » laisse le calcul dans le grand useMemo (jahrVorab = null).
// ④ v2 : une source de l'année encore en lecture (Statistik, Firmenquellen, Lohnkosten, Erlös je Schicht) → AN : aucun
//    calcul, rien de chiffré, aucune panne déclarée (l'état « pas encore de plan ») ; les sources lues → l'année.
// ⑤ v3 : les vues qui ne montrent pas l'année (entscheidungen, berichte : seul `zahlen.welt` y est lu) → AN : aucun
//    calcul de l'année, écran ÉGAL à AUS ; la vue gfcockpit calcule toujours.
import { createElement } from "react";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KO = {
  laedt: false, gelesen: true, todos: [], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [],
  refresh: () => {}, todoSpeichern: async () => {}, entscheidungSchliessen: async () => {}, fadenEroeffnen: async () => {},
};
vi.mock("../hooks.js", async (orig) => ({ ...(await orig()), useKoordination: () => KO }));
const karte = { wert: undefined, wirft: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => {
  if (d !== "fix:gf_cockpit_schnell_1220") return false;
  if (karte.wirft) throw new Error("karte illisible");
  return karte.wert === "an";
} }));

vi.mock("../../../lib/weekEinsaetzeCache.js", async (orig) => ({ ...(await orig()), weekEinsaetzeGemerkt: () => [] }));   // woche.js est bouchonné (paie) : les semaines inventées n'ont pas d'Einsatz
const appels = [];
vi.mock("../../statistik/firmenkosten.js", async (orig) => ({ ...(await orig()), firmenErgebnis: (a) => {
  appels.push(JSON.stringify(a, (_k, v) => v instanceof Date ? "D" + v.toISOString() : v instanceof Set ? [...v] : typeof v === "function" ? "ƒ" : v));
  const w = (a.data && a.data.weeks) || [];
  if (w.some((x) => x && x.kaputt)) throw new Error("monde cassé (inventé)");
  const n = w.length + (a.lohnAgregate ? 1 : 0) + Object.keys(a.fin || {}).length;
  return { lohnFehlt: false, geld: { fuelModus: { tag: 1 }, valid: [{ date: "2026-10-05", name: "Person A", net: 480 + n }, { date: "2025-01-02", name: "Person B", net: 60 }] },
    res: { summe: { erloes: 1000 + n, lohn: 400, kraftstoff: 50, kfz: 30, kosten: 600, zuKassieren: 7 }, zeilen: [{ marge: 3 }, { defizit: true }, { erloesFehlt: true }] } };
} }));
const quellen = { laedt: false };
vi.mock("../../statistik/firmenQuellen.js", async (orig) => { const o = await orig(); return { ...o, useFirmenQuellen: () => { const q = o.useFirmenQuellen(); return quellen.laedt ? { ...q, data: undefined, isLoading: true } : q; } }; });
const { default: GfCockpit, useGfZahlen } = await import("../components/GfCockpit.jsx");
const { gfCockpitSchnellAn, GF_COCKPIT_SCHNELL_SCHALTER } = await import("../gfCockpitSchnell1220.js");

// Les lectures restent au repos (enabled: false → isLoading faux, aucune donnée) : sinon, au rendu serveur, chaque requête
// est « en lecture » et la clé AN attendrait ses sources (c'est le ④ qui prouve l'attente, avec une source forcée en lecture).
const qc = () => new QueryClient({ defaultOptions: { queries: { enabled: false, retry: false } } });
const ersetzer = (_k, v) => v instanceof Map ? { __map: [...v.entries()] } : v instanceof Set ? { __set: [...v] } : typeof v === "function" ? "ƒ" : v;
const abdruck = (x) => createHash("sha256").update(JSON.stringify(x, ersetzer)).digest("hex");

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z")); });
afterAll(() => vi.useRealTimers());

const welten = () => ({
  jahr: { data: { weeks: [{ id: "w1" }, { id: "w2" }], stammdaten: {} }, mitarbeiter: [{ id: "m1", name: "Person A" }] },
  ohneWochen: { data: { weeks: [], stammdaten: {} }, mitarbeiter: [] },
  ohneDaten: { data: null, mitarbeiter: [] },
  kaputt: { data: { weeks: [{ kaputt: true, einsaetze: 7 }], stammdaten: {} }, mitarbeiter: [] },   // le calcul de l'année tombe → geldFehler, déclaré
});
const zahlen = (w) => {
  let r = null;
  const Probe = () => { r = useGfZahlen({ data: w.data, fin: {}, fuelwk: {}, week: null, lnState: {}, waState: {}, mitarbeiter: w.mitarbeiter }); return null; };
  renderToStaticMarkup(createElement(QueryClientProvider, { client: qc() }, createElement(Probe)));
  return r;
};
const schirm = (w, akteur) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc() },
  createElement(GfCockpit, { view: "gfcockpit", akteur, toast: () => {}, mitarbeiter: w.mitarbeiter, data: w.data, fin: {}, fuelwk: {}, week: null, lnState: {}, waState: {} })));
const mit = (wert, f) => { const alt = karte.wert; karte.wert = wert; try { return f(); } finally { karte.wert = alt; } };

describe("① AN = AUS : chiffres et écran égaux (empreintes seulement)", () => {
  for (const name of ["jahr", "ohneWochen", "ohneDaten", "kaputt"]) {
    it(`${name} : useGfZahlen égal`, () => {
      const w = welten()[name];
      mit(undefined, () => zahlen(w));   // chauffe des caches de module
      appels.length = 0; const aus = mit(undefined, () => zahlen(w)); const vorher = appels.splice(0);
      const an = mit("an", () => zahlen(w)); const nachher = appels.splice(0);
      expect(nachher.length, "nombre d'appels").toBe(vorher.length);
      expect(nachher.map((x) => createHash("sha256").update(x).digest("hex")), "arguments AN ≠ AUS").toEqual(vorher.map((x) => createHash("sha256").update(x).digest("hex")));
      if (name === "jahr" || name === "kaputt") expect(nachher.length).toBe(1);
      expect(abdruck(an), "useGfZahlen AN ≠ AUS").toBe(abdruck(aus));
      expect(an.geldFehler, "geldFehler").toBe(aus.geldFehler);
      if (name === "kaputt") {   // la panne reste DÉCLARÉE avec sa vraie cause (BUGS-947 S140-6), pas une erreur de suite
        expect(an.geldFehler).toBe(true);
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        try { mit("an", () => zahlen(w)); expect(warn.mock.calls.map((c) => c[1] && c[1].message)).toEqual(["monde cassé (inventé)"]); } finally { warn.mockRestore(); }
      }
      if (name === "jahr") expect(an.geldFehler).toBe(false);
    });
    for (const akteur of ["chefin", "master"]) it(`${name} · ${akteur} : écran GfCockpit égal`, () => {
      const w = welten()[name];
      mit(undefined, () => schirm(w, akteur));
      const aus = mit(undefined, () => schirm(w, akteur));
      expect(aus.length).toBeGreaterThan(500);
      expect(abdruck(mit("an", () => schirm(w, akteur))), "écran AN ≠ AUS").toBe(abdruck(aus));
    });
  }
  it("le monde « jahr » passe vraiment par l'année (sinon l'égalité ne prouverait rien)", () => {
    const z = mit("an", () => zahlen(welten().jahr));
    expect([...z.stundenJeName.keys()]).toEqual(["Person A"]);   // seule la ligne de l'année en cours compte (GF-04)
    expect(z.kennzahlen.zuKassieren).toBe(7);
    expect(z.digest.baustellenMinus).toBe(1);
  });
});

const SRC = readFileSync(fileURLToPath(new URL("../components/GfCockpit.jsx", import.meta.url)), "utf8");
describe("② le useMemo neuf dépend de tout ce que l'appel lit", () => {
  it("chaque nom lu par jahrRechnen est dans les dépendances de jahrVorab", () => {
    const ruf = SRC.match(/const jahrRechnen = \(\) => jahrPlatz\(jahrSchluessel, \(\) => firmenErgebnis\(\{([^\n]*?)\}\)\); const jahrBereit/);
    const platz = SRC.match(/const jahrSchluessel = \[([^\n]*?)\]; const jahrRechnen/);   // 23.12 : la place partagée (geldGeteilt1223.js) est rangée par tout ce que l'appel lit
    expect(platz, "place partagée").toBeTruthy();
    const stueck = SRC.match(/\(\) => firmenErgebnisSchritte\(\{([^\n]*?)\}\)\); const jahrVorab/); expect(stueck && stueck[1], "en étapes : les mêmes entrées, au caractère près").toBe(ruf[1]);
    const deps = SRC.match(/const jahrVorab = useMemo\([\s\S]*?\}, \[([^\]]*)\]\);/);
    expect(ruf, "appel jahrRechnen").toBeTruthy(); expect(deps, "deps jahrVorab").toBeTruthy();
    const liste = deps[1].split(",").map((s) => s.trim());
    const gelesen = new Set();
    for (const teil of ruf[1].split(",")) {
      const t = teil.trim(); if (!t) continue;
      const wert = t.includes(":") ? t.slice(t.indexOf(":") + 1).trim() : t;
      if (wert.startsWith("...")) { for (const n of ["anker", "periode"]) gelesen.add(n); continue; }
      for (const m of wert.matchAll(/\b([a-zA-Z_]\w*(?:\.data)?)\b/g)) if (!["new", "Date", "schichtRechnungKarte", "jahr"].includes(m[1]) && !/^"/.test(m[1])) gelesen.add(m[1]);
    }
    gelesen.delete("st"); for (const f of ["st.alleKosten", "st.zuordnungen", "st.einstellungen", "st.echterKraftstoff"]) expect(liste, f).toContain(f);   // st : les mêmes champs que le grand useMemo
    expect(gelesen.size).toBeGreaterThan(10);
    for (const n of gelesen) expect(liste, `dépendance manquante : ${n}`).toContain(n);
    const teile = platz[1].split(",").map((x) => x.trim().replace(/^ankerTag\((.*)\)$/, "$1")); expect(platz[1]).toContain("...stTeile(st)");
    for (const n of gelesen) expect(teile, `clé de la place : ${n}`).toContain(n);
    expect(liste).toContain("schnell");
  });
  it("le grand useMemo dépend de jahrVorab", () => {
    expect(SRC).toMatch(/qualis, gfGefallen, jahrVorab\]\);/);
  });
});

describe("③ la clé", () => {
  it("lecteur strict : seul « an » allume", () => {
    expect(GF_COCKPIT_SCHNELL_SCHALTER).toBe("fix:gf_cockpit_schnell_1220");
    for (const w of [undefined, "aus", "AN", true, "1", ""]) expect(mit(w, () => gfCockpitSchnellAn()), String(w)).toBe(false);
    expect(mit("an", () => gfCockpitSchnellAn())).toBe(true);
    karte.wirft = true; try { expect(mit("an", () => gfCockpitSchnellAn())).toBe(false); } finally { karte.wirft = false; }
  });
});

describe("④ v2 : l'année seulement quand ses sources sont lues", () => {
  const W = () => ({ ...welten().jahr, fin: {}, fuelwk: {} });
  it("une source de l'année en lecture : AN n'appelle pas le calcul, ne chiffre rien et ne déclare aucune panne ; AUS calcule", () => {
    quellen.laedt = true;
    try {
      const w = W();
      appels.length = 0; const aus = mit(undefined, () => zahlen(w)); expect(appels.splice(0).length).toBe(1); expect(aus.geldFehler).toBe(false);
      const an = mit("an", () => zahlen(w)); expect(appels.splice(0).length).toBe(0);
      expect(an.geldFehler).toBe(false); expect(an.stundenJeName.size).toBe(0);
      const leer = mit("an", () => zahlen({ data: { weeks: [], stammdaten: {} }, mitarbeiter: w.mitarbeiter }));
      expect(abdruck(an.kennzahlen), "attente = l'état « pas encore de plan »").toBe(abdruck(leer.kennzahlen));
    } finally { quellen.laedt = false; }
    const fertig = mit("an", () => zahlen(W())); expect(fertig.stundenJeName.size).toBe(1);   // sources lues : l'année est là
  });
});

describe("⑤ v3 : pas d'année là où elle n'est pas affichée", () => {
  const ansicht = (view, akteur = "chefin") => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc() },
    createElement(GfCockpit, { view, akteur, toast: () => {}, mitarbeiter: welten().jahr.mitarbeiter, data: welten().jahr.data, fin: {}, fuelwk: {}, week: null, lnState: {}, waState: {} })));
  for (const view of ["entscheidungen", "berichte"]) for (const akteur of ["chefin", "master"]) it(`${view} · ${akteur} : AN sans calcul de l'année, écran égal`, () => {
    mit(undefined, () => ansicht(view, akteur));
    appels.length = 0; const aus = mit(undefined, () => ansicht(view, akteur)); expect(appels.splice(0).length).toBeGreaterThan(0);
    const an = mit("an", () => ansicht(view, akteur)); expect(appels.splice(0).length, "firmenErgebnis appelé").toBe(0);
    expect(aus.length).toBeGreaterThan(300);
    expect(abdruck(an), "écran AN ≠ AUS").toBe(abdruck(aus));
  });
  it("gfcockpit : AN calcule l'année", () => {
    appels.length = 0; mit("an", () => ansicht("gfcockpit")); expect(appels.splice(0).length).toBe(1);
  });
});
