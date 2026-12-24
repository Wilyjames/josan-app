// ============================================================
//  m3/tb-app2 (26.11.2026, jeton M8) — LE MONTAGE C2 DANS LA COQUE (docs/tagesbericht/C2-APP-PATCH.md, posé).
//   ① la ligne est là : App.jsx l.200, 4524, 4577 = les « après » du doc mot pour mot ; 22520 lignes ; le hook n'est
//     appelé qu'une fois, au niveau du composant Dispo, avant le useMemo de menueWelt, et c2Menue ferme la liste des deps
//   ② clés C2 AUS (absentes, « aus », « true », « AN », ou d'autres clés allumées) : RIEN de monté — le texte VIVANT
//     de la ligne 4524 rend le même monde qu'hier (mêmes clés, mêmes valeurs), c2Menue est C2_LEER au 1er et au 2e
//     rendu (la dep du useMemo ne bouge pas), aucune requête, aucun fetch
//   ③ clé AN (rechnung_fehlt, profil lnb) : la source entre dans le monde par le texte vivant de la ligne 4524, la file
//     la montre (Entscheidungsfeld), le compteur du menu ne bouge pas (pastille: false)
//  Le texte exécuté est CELUI d'App.jsx (lu sur le disque), pas une copie : un mutant de la ligne rougit ici.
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
import { useC2Quellen, C2_LEER } from "../../hooks/useC2Quellen.js";
import { C2_SCHALTER, entscheidungenFuer, zaehlerFuerMenue } from "../entscheidungen.js";
import { weltFuerKoordination } from "../../modules/koordination/sichten.js";

const ROOT = process.cwd();
const APP = ohneStart(fs.readFileSync(path.join(ROOT, "src", "legacy", "App.jsx"), "utf8"), "src/legacy/App.jsx").replace(HINWEISE, "");
const Z = APP.split("\n");
const DOC = fs.readFileSync(path.join(ROOT, "docs", "tagesbericht", "C2-APP-PATCH.md"), "utf8");
const BL = [...DOC.matchAll(/^## Ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/gm)]
  .map((m) => ({ n: +m[1], vor: m[2], nach: m[3] }));
const WEEK = { tag: "48", monday: "2026-11-23", blocks: [{ titles: ["Nord"], days: [{ uhrzeit: "07:00" }] }] };
const DATA = { stammdaten: { mitarbeiter: [] } };
const JETZT = "2026-11-26T10:00:00.000Z";

/** La ligne 4524 VIVANTE, jusqu'au commentaire, fermée par un monde d'hier minimal (deux clés). */
function bauer() {
  const z = Z.findIndex((x) => x.includes("const menueWeltBau=(jetztIso)=>weltFuerKoordination({"));
  const vorKommentar = Z[z].slice(0, Z[z].indexOf("/*"));
  const code = `${vorKommentar} jetzt:jetztIso, hier:"hier"});\nreturn { c2Menue, welt: menueWeltBau(${JSON.stringify(JETZT)}) };`;
  return new Function("useC2Quellen", "weltFuerKoordination", "drole", "week", "data", code);
}
function lauf({ drole, week = WEEK, data = DATA }) {
  const qc = new QueryClient();
  const raus = [];
  const bau = bauer();
  function Dispo() { raus.push(bau(useC2Quellen, weltFuerKoordination, drole, week, data)); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Dispo /><Dispo /></QueryClientProvider>);
  return { raus, qc };
}
const HIER = { jetzt: JETZT, hier: "hier" };

afterEach(() => { F._readFromFuerBank({}); vi.restoreAllMocks(); });

describe("① la ligne est là", () => {
  it("l.200, 4524, 4577 = les « après » du doc ; 22520 lignes ; aucune autre ligne ne nomme le hook", () => {
    expect(BL.map((b) => b.n)).toEqual([200, 4524, 4577]);
    for (const b of BL) expect(Z[b.n - 1], `ligne ${b.n}`).toBe(b.nach);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const wo = Z.map((x, i) => (/useC2Quellen|c2Menue/.test(x) ? i + 1 : null)).filter(Boolean);
    expect(wo).toEqual([200, 4524, 4577]);
    expect(APP.split("useC2Quellen(").length - 1).toBe(1);
  });
  it("le hook est au niveau du composant Dispo, avant le useMemo de menueWelt ; c2Menue ferme ses deps", () => {
    const dispo = Z.findIndex((x) => x.startsWith("function Dispo(props){"));
    expect(dispo).toBeGreaterThan(0);
    const naechste = Z.findIndex((x, i) => i > dispo && /^function [A-Z]/.test(x));
    expect(4524 - 1).toBeGreaterThan(dispo);
    expect(naechste).toBeGreaterThan(4577 - 1);
    expect(Z[4523].startsWith("  const c2Menue=useC2Quellen({drole,week,data});")).toBe(true);   // deux espaces : hors de tout bloc
    const memo = Z.findIndex((x) => x.includes("const menueWelt=useMemo(()=>menueWeltBau(),["));
    expect(memo).toBeGreaterThan(4523);
    expect(memo).toBeLessThan(4577);
    expect(Z[4576].trimEnd().endsWith(",minuteTick,c2Menue]);")).toBe(true);
    // l'étalement est EN TÊTE du monde : les clés d'hier, écrites après, gardent leur valeur
    expect(Z[4523]).toMatch(/weltFuerKoordination\(\{\.\.\.c2Menue,\s+\/\*/);
  });
});

describe("② clés C2 AUS : rien de monté", () => {
  const ALLE_AUS = Object.fromEntries(Object.values(C2_SCHALTER).map((k) => [k, "aus"]));
  it.each([
    ["sans carte", {}],
    ["les six « aus »", ALLE_AUS],
    ["« true » et « AN »", { [C2_SCHALTER.rechnung_fehlt]: "true", [C2_SCHALTER.tausch_offen]: "AN" }],
    ["d'autres clés allumées (tagesbericht:signale, tagesbericht:modul)", { "tagesbericht:signale": "an", "tagesbericht:modul": "an" }],
  ])("%s : le monde d'hier, C2_LEER aux deux rendus, aucune requête", (_n, karte) => {
    F._readFromFuerBank(karte);
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    for (const drole of ["chefin", "lnb", "einsatzleiter", "material", null]) {
      const { raus, qc } = lauf({ drole });
      expect(raus[0].c2Menue).toBe(C2_LEER);
      expect(raus[1].c2Menue).toBe(raus[0].c2Menue);   // la dep du useMemo ne change jamais
      expect(raus[0].welt).toEqual(HIER);
      expect(Object.keys(raus[0].welt)).toEqual(Object.keys(HIER));
      expect(qc.getQueryCache().getAll().every((q) => q.state.fetchStatus === "idle" && q.state.data === undefined)).toBe(true);
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("③ clé AN : monté", () => {
  it("rechnung_fehlt AN, profil lnb : la source entre dans le monde, la file la montre, aucune pastille de plus", () => {
    F._readFromFuerBank({ [C2_SCHALTER.rechnung_fehlt]: "an" });
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { raus } = lauf({ drole: "lnb" });
    expect(raus[0].c2Menue).not.toBe(C2_LEER);
    expect(raus[0].welt).toEqual({ rechnungFehlt: [{ id: "48|0", baustelle: "Nord", tag: "2026-11-23", woche: "KW 48", satz: expect.stringMatching(/^KW 48: /) }], ...HIER });
    const file = entscheidungenFuer("lnb", raus[0].welt);
    expect(file.some((e) => e && e.regel === "rechnung_fehlt")).toBe(true);
    expect(entscheidungenFuer("lnb", HIER).some((e) => e && e.regel === "rechnung_fehlt")).toBe(false);
    expect(zaehlerFuerMenue("lnb", raus[0].welt)).toEqual(zaehlerFuerMenue("lnb", HIER));
    expect(fetchSpy).not.toHaveBeenCalled();   // rechnung_fehlt lit la semaine ouverte, sans requête
  });
});
