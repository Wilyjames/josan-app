// ============================================================
//  TB C2 · 26.11.2026 — le hook des sources (useC2Quellen) et le patch de la coque (docs/tagesbericht/C2-APP-PATCH.md).
//   ① toutes clés AUS : le MÊME objet gelé vide à chaque rendu, aucune requête lancée (fetch jamais appelé)
//   ② clé AN : la source arrive (rechnung_fehlt, sans requête : la semaine ouverte) ; les autres clés restent muettes
//   ③ le patch : trois lignes remplacées, chaque « après » n'ajoute que le texte nommé à son « avant » ;
//      POSÉ (m3/tb-app2, jeton M8, 26.11) : chaque « après » = la ligne vivante, App.jsx garde ses 22520 lignes
//      (le montage lui-même se joue dans app2-c2-montage.test.jsx)
//   ⑤ (réserve m3/tb-app2) seules les requêtes allumées sont montées : clé AUS → 0 requête, 0 observer dans le cache
// ============================================================
import { PLANEN_KOMPLEMENTE_APP } from "../../modules/planenSmart/__tests__/_komplemente.js";
const HINWEISE = PLANEN_KOMPLEMENTE_APP.find(([neu]) => neu.startsWith("if(view===\"plan\")wochenHinweiseMelden("))[0];   // l.4577 : complément d'un autre lot, retiré avant de lire
import { ohneStart } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // Z4 23.12 : compléments nommés du calcul au démarrage (perf:app_start_spaeter_1223), retirés avant de lire
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as F from "../../data/backendFlag.js";
import { useC2Quellen, C2_LEER, c2An, c2Abfragen } from "../../hooks/useC2Quellen.js";
import { istProfil } from "../roles.js";
import { C2_SCHALTER } from "../entscheidungen.js";

afterEach(() => { F._readFromFuerBank({}); vi.restoreAllMocks(); });
const WEEK = { tag: "48", monday: "2026-11-23", blocks: [{ titles: ["Nord"], days: [{ uhrzeit: "07:00" }] }] };
function lauf(props) {
  const qc = new QueryClient();
  const raus = [];
  function Sonde() { raus.push(useC2Quellen(props)); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /><Sonde /></QueryClientProvider>);
  return { raus, qc };
}

describe("① toutes clés C2 AUS = hier", () => {
  it("C2_LEER, le même objet à chaque rendu ; aucune requête", () => {
    F._readFromFuerBank({});
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { raus, qc } = lauf({ drole: "chefin", week: WEEK, data: { stammdaten: { mitarbeiter: [] } } });
    expect(raus[0]).toBe(C2_LEER);
    expect(raus[1]).toBe(C2_LEER);
    expect(Object.keys(C2_LEER)).toEqual([]);
    expect(Object.isFrozen(C2_LEER)).toBe(true);
    expect(c2An()).toEqual({});
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(qc.getQueryCache().getAll().every((q) => q.state.fetchStatus === "idle" && q.state.data === undefined)).toBe(true);
  });
  it("une valeur autre que « an » = AUS ; profil inconnu = rien même AN", () => {
    F._readFromFuerBank(Object.fromEntries(Object.values(C2_SCHALTER).map((k) => [k, "aus"])));
    expect(lauf({ drole: "chefin", week: WEEK }).raus[0]).toBe(C2_LEER);
    F._readFromFuerBank({ [C2_SCHALTER.rechnung_fehlt]: "an" });
    expect(lauf({ drole: "niemand", week: WEEK }).raus[0]).toBe(C2_LEER);
  });
});

describe("② une clé AN", () => {
  it("rechnung_fehlt : la source de la semaine ouverte, rien d'autre", () => {
    F._readFromFuerBank({ [C2_SCHALTER.rechnung_fehlt]: "an" });
    const w = lauf({ drole: "lnb", week: WEEK }).raus[0];
    expect(w).toMatchObject({ rechnungFehlt: [{ id: "48|0", baustelle: "Nord", tag: "2026-11-23", woche: "KW 48" }] }); expect(Object.keys(w)).toEqual(["rechnungFehlt"]);
    expect(lauf({ drole: "lnb", week: null }).raus[0]).toBe(C2_LEER);
  });
  it("toutes les semaines : un profil sans LN ne mesure pas sa part (6 au lieu de 79), avec ou sans file commune (C2-UEBUNG M4)", () => {
    const k = { [C2_SCHALTER.rechnung_fehlt]: "an", "business:rechnung_fehlt_alle_wochen_1213": "an" };
    for (const z of [{}, { "zwilling:ein_zustand_1213": "an" }]) { F._readFromFuerBank({ ...k, ...z }); expect((lauf({ drole: "unterkunft", week: WEEK }).raus[0] || {}).rechnungFehlt).toBe(undefined); }
  });
  it("une source pas encore lue (requête) reste absente du monde : la règle se tait", () => {
    F._readFromFuerBank({ [C2_SCHALTER.bestand_niedrig]: "an", [C2_SCHALTER.tausch_offen]: "an" });
    expect(lauf({ drole: "chefin", week: WEEK }).raus[0]).toEqual({ wirdGelesen: ["tauschOffen", "bestandNiedrig"] });   // P1 23.12 : aucune source ; la bande sait que ça se lit
  });
});

describe("③ le patch de la coque", () => {
  const ROOT = process.cwd();
  const app = ohneStart(fs.readFileSync(path.join(ROOT, "src", "legacy", "App.jsx"), "utf8"), "src/legacy/App.jsx").replace(HINWEISE, "").split("\n");
  const doc = fs.readFileSync(path.join(ROOT, "docs", "tagesbericht", "C2-APP-PATCH.md"), "utf8");
  const re = /^## Ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/gm;
  const bl = [...doc.matchAll(re)].map((m) => ({ n: +m[1], vor: m[2], nach: m[3] }));
  const ZUSATZ = { 200: 'import { useC2Quellen } from "../hooks/useC2Quellen.js";', 4524: "const c2Menue=useC2Quellen({drole,week,data});...c2Menue,", 4577: ",c2Menue" };
  it("trois blocs, lignes 200, 4524, 4577 ; posé (jeton M8), App.jsx garde ses 22520 lignes", () => {
    expect(bl.map((b) => b.n)).toEqual([200, 4524, 4577]);
    expect((doc.match(/^#### avant$/gm) || []).length).toBe(3);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app.map((z, i) => (/useC2Quellen|c2Menue/.test(z) ? i + 1 : null)).filter(Boolean)).toEqual([200, 4524, 4577]);
  });
  for (const n of [200, 4524, 4577]) {
    it(`ligne ${n} : « après » = la ligne vivante (posé) ; « après » = « avant » + le seul ajout nommé`, () => {
      const b = bl.find((x) => x.n === n);
      expect(app[n - 1]).toBe(b.nach);
      expect(b.nach.length - b.vor.length).toBe(ZUSATZ[n].length);
      let rest = b.nach; for (const teil of ZUSATZ[n].split("...c2Menue,").length > 1 ? [ZUSATZ[n].replace("...c2Menue,", ""), "...c2Menue,"] : [ZUSATZ[n]]) rest = rest.replace(teil, "");
      expect(rest).toBe(b.vor);
    });
  }
});

describe("④ k97p R4 — tausch_offen AN : le magasin des Anträge (Vorschuss compris) n'est lu QUE par qui décide un Tausch", () => {
  it("lohn / verwaltung (profils Dispo, pas décideurs du Tausch) : aucune lecture ; einsatzleiter, chefin : lecture", () => {
    for (const r of ["lohn", "verwaltung"]) {
      expect(istProfil(r)).toBe(true);
      expect(c2Abfragen({ tausch_offen: true }, r).tausch).toBe(false);
    }
    for (const r of ["einsatzleiter", "chefin"]) expect(c2Abfragen({ tausch_offen: true }, r).tausch).toBe(true);
  });
  it("clé AUS : jamais de lecture, même pour le décideur", () => {
    expect(c2Abfragen({}, "chefin").tausch).toBe(false);
  });
  it("le hook passe par c2Abfragen pour activer la lecture des Anträge", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src", "hooks", "useC2Quellen.js"), "utf8");
    expect(src).toMatch(/ab\.tausch && \{ name: "tausch", queryKey: \["sonstige_antraege", "uebersicht"\], queryFn: \(\) => sonstigeAntraegeRepository\.uebersicht\(\) \}/);
  });
});

// Réserve m3/tb-app2 (bus n1ik) : une clé AUS ne monte AUCUNE requête — ni observer ni entrée de cache sur les clés partagées
// avec les modules (material, fuhrpark, sonstige_antraege, LV) ; seule la requête allumée est montée.
describe("⑤ seules les requêtes allumées sont montées (useQueries, tableau filtré)", () => {
  const KEYS = [["c2", "anforderungen"], ["sonstige_antraege", "uebersicht"], ["material", "inventar"], ["fuhrpark", "uebersicht"]];
  const zahl = (qc) => qc.getQueryCache().getAll().reduce((n, q) => n + q.getObserversCount(), 0);
  it("toutes clés AUS (décideur, droit projekte compris) : 0 requête dans le cache, 0 observer", () => {
    F._readFromFuerBank({});
    const { qc } = lauf({ drole: "chefin", week: WEEK, data: { stammdaten: { mitarbeiter: [] } } });
    expect(qc.getQueryCache().getAll()).toEqual([]);
    expect(zahl(qc)).toBe(0);
    for (const k of KEYS) expect(qc.getQueryCache().find({ queryKey: k }), k.join("/")).toBeUndefined();
  });
  it("clés AN mais profil sans droit (tausch pour lohn) : 0 requête", () => {
    F._readFromFuerBank({ [C2_SCHALTER.tausch_offen]: "an" });
    expect(lauf({ drole: "lohn", week: WEEK }).qc.getQueryCache().getAll()).toEqual([]);
  });
  it("une clé AN (bestand_niedrig) : la seule requête material/inventar ; les autres clés de cache restent absentes", () => {
    F._readFromFuerBank({ [C2_SCHALTER.bestand_niedrig]: "an" });
    const { qc } = lauf({ drole: "chefin", week: WEEK });
    expect(qc.getQueryCache().getAll().map((q) => q.queryKey)).toEqual([["material", "inventar"]]);
    for (const k of KEYS.filter((k) => k[0] !== "material")) expect(qc.getQueryCache().find({ queryKey: k }), k.join("/")).toBeUndefined();
  });
});
