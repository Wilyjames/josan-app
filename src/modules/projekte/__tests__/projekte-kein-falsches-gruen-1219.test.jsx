// ============================================================
//  fix:projekte_kein_falsches_gruen_1219 (DOSSIER, 19.12.2026, lot D de la chasse aux faux verts, prod 42dc6dfa54).
//  Clé à part, AUS : le Chef l'allume lui-même (Projekte exclus du « tout automatique »).
//   ① LV & Lose : registre LV non lu (ou en lecture) → « nicht gelesen », jamais le Soll entier en « Rest » ni des Lose
//      sans facture ; contre-épreuve : la prod 42dc6dfa54 montrait « Rest » et les Lose.
//   ② Dokumentation : Hinweise / LN / Bautagebuch non lus → l'avis, « Dokumentation erzeugen » fermé ; contre-épreuve.
//   ③ clé AUS (absente, « aus », « AN », « true », vide) : HTML = celui de 42dc6dfa54 (git show), non lu et lu ;
//      AN et tout lu : HTML = 42dc6dfa54.
//   ④ chaque fichier : même nombre de lignes que 42dc6dfa54, chaque ligne changée porte la clé ou sa valeur
//     (P1-PROJEKTE, 23.12.2026 : ou l'un des mots de sa correction nommée dans P1 — zones de signature, lecture tombée, date du Betreff).
//  Données inventées. Aucun fichier de paie ouvert ni importé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteKeinFalschesGruenAn, PROJEKTE_KEIN_FALSCHES_GRUEN_SCHALTER } from "../../../lib/projekteKeinFalschesGruen1219.js";
import { PROJEKT_DOKU_QK } from "../projektDokuRepository.js";
import { PROJEKT_DOKU_SCHALTER } from "../projektDoku1214.js";
import LvLosePanel from "../components/LvLosePanel.jsx"; import { C2_LV_ERFASSEN } from "./_c2LvErfassen1223.js";
import ProjektDokumentation from "../components/ProjektDokumentation.jsx";
import { basisOrdner } from "../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../..");
const PROD = "42dc6dfa54";
const KLAR = "fix:projekte_kein_falsches_gruen_1219";
const LV = "src/modules/projekte/components/LvLosePanel.jsx";
const DOKU = "src/modules/projekte/components/ProjektDokumentation.jsx";
const P1 = /zoneDazu|zoneOhneFunktion|!dq\.isLoading && !dq\.isError|betreffAnzeige|SchrittZumPlan/;   // DOKU seulement
const B = basisOrdner(WURZEL);
const tmp = (d) => path.join(path.dirname(d), "." + path.basename(d, ".jsx") + "-prod-1219.tmp.jsx");
const ausProd = (d) => execFileSync("git", ["show", `${PROD}:${d}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const karte = (w) => _readFromFuerBank({ [PROJEKT_DOKU_SCHALTER]: "an", ...(w === undefined ? {} : { [KLAR]: w }) });

const los = { id: "los_M-1", projektNr: "M-1", titel: "Los 1 (erfunden)", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
  abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01.01.0010": 80 } }], rechnungsSchluessel: [] };
const PJ = { id: "p", titel: "Projekt (erfunden)", lose: [los], vertrag: { vergabeNr: "V-1" } };
const LV_GELESEN = { reg: [{ nr: "R-1", anr: "M-1", netto: 800, von: "2026-12-01" }], zuordnung: { k: { nr: "R-1", bestaetigt: true } }, nachtraege: [] };
const DPJ = { id: "pj-of", titel: "Offenbach (erfunden)", kunde: "Auftraggeber (erfunden)", pnr: "", anrs: [], lose: [{ id: "l1", projektNr: "OF-101", titel: "Nord" }] };
const mit = (el) => r(h(QueryClientProvider, { client: queryClient }, el));
const lv = (C) => mit(h(C, { projekt: PJ, darf: true, darfNachtrag: true }));
const doku = (C) => mit(h(C, { projekt: DPJ, weeks: [], nachtraege: [], drole: "chefin", toast: () => {} }));
const lvLesen = () => queryClient.setQueryData(["projekte", "lv-rechnungen"], LV_GELESEN);
const dokuLesen = () => { queryClient.setQueryData([...PROJEKT_DOKU_QK, DPJ.id], []); queryClient.setQueryData(["projekte", "doku-1214-hinweise"], {}); queryClient.setQueryData(["projekte", "doku-1214-ln"], {});
  for (const q of queryClient.getQueryCache().findAll({ queryKey: ["projekte", "doku-1214-btb"] })) queryClient.setQueryData(q.queryKey, []); };

let alt = {};
beforeAll(async () => {
  for (const d of [LV, DOKU]) alt[d] = (await import(/* @vite-ignore */ B.datei(tmp(d), ausProd(d)))).default;
});
afterAll(() => { B.weg(); _readFromFuerBank(null); });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => _readFromFuerBank(null));

describe("lecteur", () => {
  it("seul « an » allume", () => {
    expect(PROJEKTE_KEIN_FALSCHES_GRUEN_SCHALTER).toBe(KLAR);
    for (const w of AUS_WERTE) { karte(w); expect(projekteKeinFalschesGruenAn(), String(w)).toBe(false); }
    karte("an"); expect(projekteKeinFalschesGruenAn()).toBe(true);
  });
});

describe("① LV & Lose", () => {
  it("AN, registre en lecture : « nicht gelesen », ni Rest ni Lose ; la prod montrait Rest et Lose", () => {
    karte("an");
    const html = lv(LvLosePanel);
    expect(html).toContain('data-testid="lv-nicht-gelesen"');
    expect(html).toContain("LV-Abrechnung wird gelesen");
    expect(html).toContain(">nicht gelesen</span>");
    expect(html).not.toContain('data-testid="lv-projekt-summe"');
    expect(html).not.toContain('data-testid="lv-los-M-1"');
    const prod = lv(alt[LV]);
    expect(prod).toContain('data-testid="lv-projekt-summe"');
    expect(prod).toContain('data-testid="lv-los-M-1"');
  });
  it("AN, registre en erreur : « nicht gelesen — Rest und Alarm nicht berechnet »", async () => {
    karte("an");
    queryClient.setQueryDefaults(["projekte", "lv-rechnungen"], { retryOnMount: false });   // l'état d'erreur tel qu'après les essais
    await queryClient.fetchQuery({ queryKey: ["projekte", "lv-rechnungen"], queryFn: () => { throw new Error("Lesefehler (erfunden)"); }, retry: false }).catch(() => null);
    expect(lv(LvLosePanel)).toContain("LV-Abrechnung nicht gelesen — Rest und Alarm nicht berechnet");
    queryClient.setQueryDefaults(["projekte", "lv-rechnungen"], {});
  });
});

describe("② Dokumentation", () => {
  it("AN, Hinweise / LN / Bautagebuch en lecture : l'avis, « erzeugen » fermé ; la prod l'ouvrait", () => {
    karte("an");
    queryClient.setQueryData([...PROJEKT_DOKU_QK, DPJ.id], []);
    const html = doku(ProjektDokumentation);
    expect(html).toContain('data-testid="pd-quellen-ungelesen"');
    expect(html).toMatch(/data-testid="pd-erzeugen" disabled=""/);
    const prod = doku(alt[DOKU]);
    expect(prod).not.toContain("pd-quellen-ungelesen");
    expect(prod).toMatch(/data-testid="pd-erzeugen"(?! disabled)/);
  });
  it("sicher() : sous la clé, l'erreur remonte ; sous AUS, la valeur de repli d'hier", () => {
    const s = fs.readFileSync(path.join(WURZEL, DOKU), "utf8");
    expect(s).toContain("catch (e) { if (projekteKeinFalschesGruenAn()) throw e; return ersatz; } };");
  });
});

describe("③ clé AUS = 42dc6dfa54 ; AN et tout lu = 42dc6dfa54", () => {
  it("LV et Dokumentation, non lus et lus", () => {
    for (const w of AUS_WERTE) {
      karte(w);
      queryClient.clear(); expect(lv(LvLosePanel), "lv non lu " + w).toBe(lv(alt[LV]));
      lvLesen(); expect(lv(LvLosePanel), "lv lu " + w).toBe(lv(alt[LV]));
      queryClient.clear(); queryClient.setQueryData([...PROJEKT_DOKU_QK, DPJ.id], []); expect(doku(ProjektDokumentation), "doku non lu " + w).toBe(doku(alt[DOKU]));
    }
    karte("an");
    queryClient.clear(); lvLesen(); expect(lv(LvLosePanel)).toBe(lv(alt[LV]));
    queryClient.clear(); doku(ProjektDokumentation); dokuLesen(); expect(doku(ProjektDokumentation)).toBe(doku(alt[DOKU]));
  });
});

describe("④ ligne à ligne contre 42dc6dfa54", () => {
  for (const d of [LV, DOKU]) it(d, () => {
    const a = ausProd(d).split("\n"), n = fs.readFileSync(path.join(WURZEL, d), "utf8").split("\n");
    expect(n.length).toBe(a.length);
    const anders = n.map((l, i) => [i + 1, l, a[i]]).filter(([, l, x]) => l !== x);
    expect(anders.length).toBeGreaterThan(0);
    for (const [k, l] of anders) expect(/projekteKeinFalschesGruen|lvUngelesen|quellenUngelesen/.test(l) || (d === DOKU && P1.test(l)) || C2_LV_ERFASSEN.includes(l) || (d === LV && l.includes("nicht als LV gelesen")), `${d}:${k}`).toBe(true);
  });
});
