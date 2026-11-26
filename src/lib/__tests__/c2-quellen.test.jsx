// ============================================================
//  TB C2 · 26.11.2026 — le hook des sources (useC2Quellen) et le patch de la coque (docs/tagesbericht/C2-APP-PATCH.md).
//   ① toutes clés AUS : le MÊME objet gelé vide à chaque rendu, aucune requête lancée (fetch jamais appelé)
//   ② clé AN : la source arrive (rechnung_fehlt, sans requête : la semaine ouverte) ; les autres clés restent muettes
//   ③ le patch : trois lignes remplacées, chaque « après » n'ajoute que le texte nommé à son « avant » ;
//      POSÉ (m3/tb-app2, jeton M8, 26.11) : chaque « après » = la ligne vivante, App.jsx garde ses 22520 lignes
//      (le montage lui-même se joue dans app2-c2-montage.test.jsx)
// ============================================================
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
    expect(w).toEqual({ rechnungFehlt: [{ id: "48|0", baustelle: "Nord", tag: "2026-11-23" }] });
    expect(lauf({ drole: "lnb", week: null }).raus[0]).toBe(C2_LEER);
  });
  it("une source pas encore lue (requête) reste absente du monde : la règle se tait", () => {
    F._readFromFuerBank({ [C2_SCHALTER.bestand_niedrig]: "an", [C2_SCHALTER.tausch_offen]: "an" });
    expect(lauf({ drole: "chefin", week: WEEK }).raus[0]).toBe(C2_LEER);
  });
});

describe("③ le patch de la coque", () => {
  const ROOT = process.cwd();
  const app = fs.readFileSync(path.join(ROOT, "src", "legacy", "App.jsx"), "utf8").split("\n");
  const doc = fs.readFileSync(path.join(ROOT, "docs", "tagesbericht", "C2-APP-PATCH.md"), "utf8");
  const re = /^## Ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/gm;
  const bl = [...doc.matchAll(re)].map((m) => ({ n: +m[1], vor: m[2], nach: m[3] }));
  const ZUSATZ = { 200: 'import { useC2Quellen } from "../hooks/useC2Quellen.js";', 4524: "const c2Menue=useC2Quellen({drole,week,data});...c2Menue,", 4577: ",c2Menue" };
  it("trois blocs, lignes 200, 4524, 4577 ; posé (jeton M8), App.jsx garde ses 22520 lignes", () => {
    expect(bl.map((b) => b.n)).toEqual([200, 4524, 4577]);
    expect((doc.match(/^#### avant$/gm) || []).length).toBe(3);
    expect(app.length - (app[app.length - 1] === "" ? 1 : 0)).toBe(22520);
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
    expect(src).toMatch(/sonstigeAntraegeRepository\.uebersicht\(\), enabled: ab\.tausch \}/);
  });
});
