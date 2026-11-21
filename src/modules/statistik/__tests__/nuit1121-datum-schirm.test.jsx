// ============================================================
//  NUIT 1121 · n°157 — UNE DATE ISO À L'ÉCRAN DE LA STATISTIK.
//
//  L'app écrit partout « 21.11.2026 » ; trois lignes montraient encore le
//  jour machine (« 2026-11-21 ») :
//    ① Wirtschaft, la carte d'un Befund : « Frist: 2026-… » ;
//    ② Wirtschaft-Cockpit, la carte d'une Entscheidung : « 📅 2026-… » ;
//    ③ Rentabilität, la Herkunft d'une cellule : « 2026-… · Hotel … ».
//  Les DONNÉES restent ISO : seul l'affichage change (`anzeigeTag`, le
//  formateur de la maison dans lib/dates.js).
//
//  ① est mesuré sur le RENDU. ② et ③ vivent derrière un état d'écran (une
//  ligne dépliée, une cellule ouverte) qu'un rendu serveur ne déplie pas :
//  ils sont mesurés sur la SOURCE de la ligne, comme les autres bancs de ces
//  deux écrans.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { anzeigeTag } from "../../../lib/dates.js";
import Wirtschaft from "../components/Wirtschaft.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const lies = (n) => readFileSync(join(ICI, "..", "components", n), "utf8");
const ISO = /\b\d{4}-\d{2}-\d{2}\b/;

const ZEILEN = [
  { baustelle: "P-N157-BAU", kunde: "P-N157-KUNDE", tage: 10, anzahl: 20,
    erloes: 9000, kosten: 20000, gewinn: -11000, marge: -122.2,
    defizit: true, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] },
];
const CTX = {
  rentab: { geld: { forderungen: [] }, res: { zeilen: ZEILEN, ankerKey: "2026-11", summe: {}, basis: {} } },
  toast: () => {}, drole: "statistiker", schreibRechte: null, periode: "monat",
  st: { alleKosten: [] },
};
const BEFUND = { id: "p-n157-b1", baustelle: "P-N157-BAU", titel: "P-N157-BEFUND", status: "offen",
  ursacheArt: "hypothese", besitzerRolle: "statistiker", frist: "2026-11-21", nachweis: "P-N157-NACHWEIS",
  monat: "2026-11", betrag: 100 };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "P-N157", rolle: "Statistiker", drole: "statistiker" });
  queryClient.clear();
});

describe("n°157 ① — Wirtschaft : la Frist d'un Befund", () => {
  it("« Frist: 21.11.2026 »", () => {
    queryClient.setQueryData(["statistik", "befunde"], [BEFUND]);
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}><Wirtschaft ctx={CTX} /></QueryClientProvider>);
    const i = html.indexOf('data-anker="wirtschaft.befund" data-id="p-n157-b1"');
    expect(i, "la carte du Befund n'est pas rendue").toBeGreaterThan(-1);
    const karte = html.slice(i, html.indexOf("</li>", i));
    expect(karte).toContain("Frist: 21.11.2026");
    expect(karte).not.toMatch(ISO);
  });
});

describe("n°157 ② ③ — Cockpit et Herkunft : la ligne passe par le formateur", () => {
  it("le formateur dit TT.MM.JJJJ et laisse passer ce qui n'est pas une date", () => {
    expect(anzeigeTag("2026-11-21")).toBe("21.11.2026");
    expect(anzeigeTag("")).toBe("");
    expect(anzeigeTag("sofort")).toBe("sofort");
  });
  it("Wirtschaft-Cockpit : « 📅 » ne montre plus `e.frist` brut", () => {
    const src = lies("WirtschaftCockpit.jsx");
    expect(src).not.toContain("📅 {e.frist}");
    expect(src).toContain("📅 {anzeigeTag(e.frist)}");
  });
  it("Rentabilität · Herkunft : le jour de la position ne sort plus brut", () => {
    const src = lies("StatistikBereich.jsx");
    const i = src.indexOf('data-anker="statistik.rentabilitaet.herkunft"');
    expect(i).toBeGreaterThan(-1);
    const bloc = src.slice(i, i + 900);
    expect(bloc).not.toContain("{h.datum || \"—\"}");
    expect(bloc).toContain("{anzeigeTag(h.datum) || \"—\"}");
  });
});
