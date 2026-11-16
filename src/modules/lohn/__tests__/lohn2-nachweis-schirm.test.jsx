// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2) — L'ÉCRAN « STUNDENZETTEL »
//  (NachweisTab.jsx) et ses règles pures (components/nachweis/schirmRegeln.js).
//
//   N-1  LECTURE ≠ VIDE. Avant la première lecture RÉUSSIE des sept sources
//        (Anträge, Schulungen, mémoire/corrections/réglages AZK, Büro), l'écran
//        rendait le document avec des vides, proposait PDF, impression et PDF
//        groupé, et laissait ouvert le champ « AZK Vormonat » — dont l'écriture
//        relit-modifie-réécrit tout `state:nachweis` (hors ligne, collisions).
//   N-2  Le journal AZK titrait « Korrektur (Hand) » deux mouvements
//        AUTOMATIQUES (« auszahlung », « ausgleich »).
//   N-3  Les dates du journal et des corrections sortaient en clef ISO.
//   N-0  Ce fichier est cité par numéro de ligne (VT2609) : la revue n'en
//        décale AUCUNE.
//
//  Aucun calcul de paie n'est touché ; données fictives.
// ============================================================
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import NachweisTab from "../components/NachweisTab.jsx";
import { nachweisQuellenStand, NACHWEIS_QUELLEN_TEXT, journalArtText, journalDatum } from "../components/nachweis/schirmRegeln.js";

const PFAD = "src/modules/lohn/components/NachweisTab.jsx";
const QUELLE = readFileSync(PFAD, "utf8");
const SD = { mitarbeiter: [{ id: "L2-M01", name: "LOHN2-MA-A", aktiv: true }], zuschlaege: {} };
const QK = ["nachweis", "quellen"];
const LEER = { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {}, azkKorrekturen: [], azkEinstellungen: [] };

const frisch = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
const rendre = (qc) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
  createElement(NachweisTab, { einsaetze: [], sd: SD, ist: {}, toast: null, suche: "" })));
/** La balise ouvrante qui porte `attr`. */
const balise = (m, attr) => { const i = m.indexOf(attr); return i < 0 ? "" : m.slice(m.lastIndexOf("<", i), m.indexOf(">", i) + 1); };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => { setDemo(false); });

describe("lohn2 · N-1 — pas de Stundenzettel avant la première lecture réussie de ses sources", () => {
  it("lecture en cours : l'écran le dit, ferme « AZK Vormonat » et ne propose pas le PDF groupé", () => {
    const m = rendre(frisch());
    expect(m).toContain('data-testid="nachweis-quellen-liest"');
    expect(m).toContain(NACHWEIS_QUELLEN_TEXT.liest);
    expect(m).not.toContain('data-testid="nachweis-sammel-pdf"');
    expect(balise(m, 'data-anker="lohn-nachweis-azk"')).toMatch(/\bdisabled\b/);
  });

  it("lecture tombée : dit en rouge (role=alert), toujours aucun PDF groupé", () => {
    const qc = frisch();
    qc.getQueryCache().build(qc, { queryKey: QK }).setState({ status: "error", error: new Error("offline"), fetchStatus: "idle" });
    const m = rendre(qc);
    expect(balise(m, 'data-testid="nachweis-quellen-fehler"')).toContain('role="alert"');
    expect(m).toContain(NACHWEIS_QUELLEN_TEXT.fehler);
    expect(m).not.toContain('data-testid="nachweis-sammel-pdf"');
  });

  it("témoin : sources LUES (même vides) → plus de bandeau, le PDF groupé revient", () => {
    const qc = frisch(); qc.setQueryData(QK, LEER);
    const m = rendre(qc);
    expect(m).not.toContain("nachweis-quellen-liest");
    expect(m).not.toContain("nachweis-quellen-fehler");
    expect(m).toContain('data-testid="nachweis-sammel-pdf"');
  });

  it("le document lui-même (`n`) n'existe qu'une fois les sources lues — tout ce qui s'imprime en dépend", () => {
    expect(QUELLE).toContain('const n = quellenStand !== "gelesen" ? null : aktiv === "buero" ? nBuero : nBaustelle;');
    expect(QUELLE).toContain('disabled={!ma || quellenStand !== "gelesen"}');
    // les quatre sorties du document sont toutes sous `n &&`
    for (const sortie of ['data-anker="lohn-nachweis-pdf"', 'data-testid="nachweis-buero-excel"', 'data-testid="nachweis-buero-pdf"', "window.print()"]) {
      const i = QUELLE.indexOf(sortie);
      expect(i, sortie).toBeGreaterThan(0);
      expect(QUELLE.slice(QUELLE.lastIndexOf("<button", i) - 40, i), sortie).toMatch(/\{n && (aktiv === "buero" && )?<button/);
    }
    expect(QUELLE).not.toContain("{q.isError && toast ? null : null}");
  });

  it("la règle pure", () => {
    expect(nachweisQuellenStand({ data: undefined, isError: false })).toBe("liest");
    expect(nachweisQuellenStand({ data: undefined, isError: true })).toBe("fehler");
    expect(nachweisQuellenStand({ data: LEER, isError: false })).toBe("gelesen");
    expect(nachweisQuellenStand({ data: LEER, isError: true })).toBe("gelesen");
  });
});

describe("lohn2 · N-2 — le journal AZK nomme chaque mouvement par ce qu'il est", () => {
  it("les sept natures du moteur ont leur mot ; seules les deux corrections de main disent « Hand »", () => {
    const moteur = readFileSync("src/modules/lohn/nachweis.js", "utf8");
    const arts = [...new Set([...moteur.matchAll(/out\.push\(\{[^}]*?\bart: "([a-z-]+)"/g)].map((x) => x[1]))].sort();
    expect(arts).toEqual(["abbau", "aufbau", "ausgleich", "auszahlung", "korrektur", "korrektur-zeile", "startsaldo"]);
    const hand = arts.filter((a) => journalArtText(a) === "Korrektur (Hand)");
    expect(hand).toEqual(["korrektur", "korrektur-zeile"]);
    for (const a of arts) expect(journalArtText(a), a).not.toBe("AZK-Bewegung");
    expect(journalArtText("auszahlung")).toBe("AZK Aufbau nicht ins Konto");
    expect(journalArtText("ausgleich")).toBe("AZK-Ausgleich (nie unter 0)");
    expect(journalArtText("unbekannt")).toBe("AZK-Bewegung");   // une nature future ne redevient pas « Hand »
  });
  it("l'écran lit la règle, il ne retombe plus sur « Korrektur (Hand) » par défaut", () => {
    expect(QUELLE).toContain("{tt(journalArtText(b.art))}");
    expect(QUELLE).not.toContain(': tt("Korrektur (Hand)")}');
  });
});

describe("lohn2 · N-3 — une date se lit, la clef reste dans les données", () => {
  it("jour → TT.MM.JJJJ, mois → son nom, vide → tiret", () => {
    expect(journalDatum("2026-11-03")).toBe("03.11.2026");
    expect(journalDatum("2026-11")).toBe("November 2026");
    expect(journalDatum("")).toBe("—");
    expect(journalDatum(null)).toBe("—");
    expect(journalDatum("irgendwas")).toBe("irgendwas");
  });
  it("le journal et le tableau des corrections passent par le formateur", () => {
    expect(QUELLE).toContain("{journalDatum(b.datum)}");
    expect(QUELLE).toContain('{journalDatum(String(k.ts || "").slice(0, 10))}');
  });
});

describe("lohn2 · N-0 — NachweisTab.jsx est cité par numéro de ligne : la revue n'en décale aucune", () => {
  it("même nombre de lignes qu'à la base du train, et l.309 porte toujours le champ AZK Vormonat", () => {
    const basis = execSync(`git show origin/coord/train-ecrans-5:${PFAD}`, { encoding: "utf8", maxBuffer: 1 << 24 });
    expect(QUELLE.split("\n").length).toBe(basis.split("\n").length);
    expect(QUELLE.split("\n")[308]).toContain('data-anker="lohn-nachweis-azk"');
  });
});
