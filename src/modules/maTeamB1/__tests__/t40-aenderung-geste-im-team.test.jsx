// ============================================================
//  TRAIN 40 · AJOUT (M4, 14.11) — « Änderung beantragen » ATTEIGNABLE par le MA.
//  Constat (captures nav37, s38-38 RENDU-p1) : le geste T06 (MaUrlaubAenderung)
//  n'était monté que dans MaAntraege (onglet « antr ») et dans l'ancien Team.
//  Le Team actuel renvoie « antr » vers « Gesendet » (chatsZeilen.js), et la
//  feuille du détail (GesendetBlatt) n'avait pas le geste : un Urlaub accordé
//  ne pouvait pas être modifié depuis l'écran du MA.
//  Ici : la feuille Gesendet monte le MÊME geste, pour CET Antrag (retrouvé
//  par son id dans les antraege de l'hôte). Toutes ses gardes restent celles
//  de MaUrlaubAenderung : interrupteur abwesenheit:aenderung_nach_genehmigung
//  (AUS = rien, l'app d'aujourd'hui), jamais en vue empruntée, seulement un
//  Urlaub genehmigt.
//  Et la liste du bureau : plus de « · » orphelin en tête de « Genehmigt: … ».
//  DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GesendetBlatt from "../GesendetBlatt.jsx";
import UrlaubAenderungen from "../../abwesenheit/components/UrlaubAenderungen.jsx";

const U = { id: "u-t40", typ: "urlaub", name: "Probe Mann", von: "2026-12-14", bis: "2026-12-18", status: "genehmigt" };
const K = { id: "u-t40", titel: "Urlaubsantrag", zeile: "14.12.2026 – 18.12.2026", schritte: ["Gesendet", "In Bearbeitung", "Genehmigt"], st: 2 };
const blatt = (p) => renderToStaticMarkup(h(GesendetBlatt, { eintrag: K, onClose: () => {}, ...p }));
const KNOPF = 'data-anker="ma-urlaub-aenderung-knopf"';

describe("T40 · Gesendet : le détail d'un Urlaub accordé porte « Änderung beantragen »", () => {
  it("EIN : le bouton est dans la feuille, pour CET Antrag", () => {
    expect(blatt({ antrag: U, name: "Probe Mann", schalter: true })).toContain(KNOPF);
  });
  it("EIN : le geste est sur une ligne .mx-sub de la carte (marge comme l'entrée, pas collé au bord)", () => {
    const h = blatt({ antrag: U, name: "Probe Mann", schalter: true });
    expect(h).toContain('<div class="mx-sub mx-sub-aenderung">');
    expect(h).toMatch(/<div class="mx-sub mx-sub-aenderung">[^]*?ma-urlaub-aenderung-knopf/);
  });
  it("AUS : la feuille est celle d'aujourd'hui (aucun bouton)", () => {
    expect(blatt({ antrag: U, name: "Probe Mann" })).not.toContain("ma-urlaub-aenderung");
    expect(blatt({ antrag: U, name: "Probe Mann" })).toBe(blatt({}));
  });
  it("EIN : rien en vue empruntée, rien sur un Krank ou un Urlaub pas encore accordé, rien sans Antrag", () => {
    expect(blatt({ antrag: U, name: "Probe Mann", schalter: true, nurLesen: true })).not.toContain("ma-urlaub-aenderung");
    expect(blatt({ antrag: { ...U, typ: "krank" }, name: "Probe Mann", schalter: true })).not.toContain("ma-urlaub-aenderung");
    expect(blatt({ antrag: { ...U, status: "eingereicht" }, name: "Probe Mann", schalter: true })).not.toContain("ma-urlaub-aenderung");
    expect(blatt({ name: "Probe Mann", schalter: true })).not.toContain("ma-urlaub-aenderung");
  });
  it("Team : la feuille reçoit l'Antrag de l'hôte par l'id de l'entrée, avec le nom, le toast et nurLesen", () => {
    const B1 = readFileSync(new URL("../TeamMaB1.jsx", import.meta.url), "utf8");
    expect(B1).toContain("<GesendetBlatt eintrag={gesendetDetail} antrag={gesendetAntrag} name={name} toast={toast} nurLesen={nurLesen}");
    expect(B1).toMatch(/const gesendetAntrag=gesendetDetail&&Array\.isArray\(hostAntraege\)\?hostAntraege\.find\(\(a\)=>a&&a\.id===gesendetDetail\.id\)\|\|null:null;/);
  });
});

describe("T40 · bureau : « Genehmigt: … » sans « · » orphelin", () => {
  it("le nom et la période ne sont plus séparés par un point qui part en tête de ligne", () => {
    const L = [{ ...U, aenderung: { art: "storno", grund: "Familie", status: "offen" } }];
    const s = renderToStaticMarkup(h(UrlaubAenderungen, { antraege: L, schalter: true }));
    expect(s).toContain("Genehmigt");
    expect(s).not.toMatch(/<\/b>\s*·/);
    expect(s).not.toMatch(/·\s*Genehmigt/);
  });
});
