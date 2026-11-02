// ============================================================
//  BUGS-947 · L08 · S103-7 — LE SELECTEUR DE DOCUMENT OUVRAIT LA PAIE
//  ET LA SANTE A N'IMPORTE QUEL PROFIL.
//
//  CONSTAT (rapport d'audit, 76b259d1c) :
//  `DokumentWaehler.jsx` l.27 appelait `useDatencenter(weeks || [])` SANS
//  le profil, puis listait `dz.alle` (l.33) — la liste BRUTE du centre, celle
//  qui precede le voile `nurSichtbareKategorien` (n°468). Les trois categories
//  confidentielles (`lohn`, `au`, `ma_dokument` — VERTRAULICH, logic.js)
//  s'affichaient donc en entier a tout profil capable d'ouvrir la boite, y
//  compris depuis le Baustellen-Postfach d'un chantier.
//
//  CE QUE CE BANC MESURE, et pourquoi il ROUGIT sur le code d'avant :
//  on seme au centre une Lohnabrechnung, une Krankmeldung et une piece du
//  personnel a cote d'un LN ordinaire, puis on OUVRE LE SELECTEUR avec un
//  profil sans droit sur elles. Avant la correction, les trois noms etaient
//  dans le HTML rendu ; apres, aucun des trois — et le LN, lui, reste la
//  (sans quoi le banc serait vert devant un ecran vide, ce qui ne prouverait
//  rien).
//
//  PORTE REELLE : le composant lui-meme, rendu par `renderToStaticMarkup`
//  au-dessus du vrai `queryClient`, sur le magasin en memoire (MEM/DEMO).
//  Aucune fonction mockee. Ce depot n'a ni jsdom ni testing-library.
//
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { datencenterRepository, DATENCENTER_QK } from "../../../modules/datencenter/repository.js";
import { QUELLEN_QK } from "../../../modules/datencenter/hooks.js";
import { sichtbareKategorien } from "../../../modules/datencenter/logic.js";
import DokumentWaehler from "../../../modules/datencenter/components/DokumentWaehler.jsx";

// Les noms des pieces semees — ce sont EUX qu'on cherche dans le HTML.
const LOHN_NAME = "Lohnabrechnung Mustermann 2026-05.pdf";
const AU_NAME = "Krankmeldung Musterfrau.pdf";
const MA_NAME = "Arbeitsvertrag Musterfrau.pdf";
const LN_NAME = "LN Musterbaustelle KW23.pdf";

const saat = () => {
  // (9) Lohnabrechnungen — state:lohn.
  MEM["state:lohn"] = [{ id: "L-1", fileId: "file:lohn-1", fname: LOHN_NAME, monat: "2026-05" }];
  // (7) Krank-/Urlaubsnachweise — state:antraege.
  MEM["state:antraege"] = [{ id: "A-1", fileId: "file:au-1", fname: AU_NAME, typ: "krank", art: "Krankmeldung" }];
  // (8) Qualifikationen/Nachweise — state:qualis, categorie `ma_dokument`.
  MEM["state:qualis"] = [{ id: "Q-1", fileId: "file:ma-1", fname: MA_NAME, name: MA_NAME }];
  // (1) Leistungsnachweise — state:ln, la piece ORDINAIRE, temoin du banc.
  MEM["state:ln"] = { "KW23|0|1": { fileId: "file:ln-1", fname: LN_NAME, wer: "Ida", ts: "2026-06-02T08:00:00.000Z" } };
};

/** Le selecteur, rendu pour un profil donne. On remplit d'abord le cache des
 *  requetes : un rendu statique n'attend aucune promesse, donc sans cela
 *  `quellenQ.data` serait vide et l'ecran ne porterait AUCUNE piece — un banc
 *  vert sans objet. */
const rendre = async (drole) => {
  await queryClient.prefetchQuery({ queryKey: DATENCENTER_QK, queryFn: () => datencenterRepository.einstellungen() });
  await queryClient.prefetchQuery({ queryKey: QUELLEN_QK, queryFn: () => datencenterRepository.quellen() });
  await queryClient.prefetchQuery({ queryKey: ["dateien", "status"], queryFn: () => datencenterRepository.bearbStatusList() });
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(DokumentWaehler, { weeks: [], drole, onWaehlen: () => {}, onSchliessen: () => {} })));
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  queryClient.clear();
  saat();
});
afterEach(() => { queryClient.clear(); });

describe("S103-7 · le selecteur du Datencenter juge ce qu'il montre par le profil", () => {
  // Premisse du banc : si un jour la matrice change et que « material » obtient
  // la paie ou la sante, ce banc perdrait son sens — on le dit avant tout.
  it("premisse : « material » n'a droit ni a la paie ni a la sante ni aux pieces du personnel", () => {
    const erlaubt = sichtbareKategorien("material");
    expect(erlaubt).not.toContain("lohn");
    expect(erlaubt).not.toContain("au");
    expect(erlaubt).not.toContain("ma_dokument");
    expect(erlaubt, "et il voit bien les LN, sinon le temoin du banc serait faux").toContain("ln");
  });

  it("un profil sans droit ouvre la boite et n'y trouve AUCUNE piece confidentielle", async () => {
    const html = await rendre("material");
    expect(html, "le selecteur doit s'ouvrir").toBeTruthy();
    expect(html, "une Lohnabrechnung ne s'affiche pas a la Materialwirtschaft").not.toContain(LOHN_NAME);
    expect(html, "une Krankmeldung ne s'affiche pas a la Materialwirtschaft").not.toContain(AU_NAME);
    expect(html, "une piece du personnel ne s'affiche pas a la Materialwirtschaft").not.toContain(MA_NAME);
  });

  it("et la boite n'est pas vide pour autant : le LN ordinaire reste la", async () => {
    const html = await rendre("material");
    expect(html, "Wortlaut 24.07 (21) : la boite importe TOUT le centre visible").toContain(LN_NAME);
  });

  it("le choix des categories ne nomme pas non plus ce qu'il cache", async () => {
    const html = await rendre("material");
    expect(html).not.toContain("Lohnabrechnungen");
    expect(html).not.toContain("Krank- &amp; Urlaubsnachweise");
    expect(html).not.toContain("Mitarbeiter-Dokumente");
    expect(html, "les categories permises restent proposees").toContain("Leistungsnachweise");
  });

  it("le voile n'est pas un rideau : le service de la paie voit SA piece", async () => {
    const html = await rendre("lohn");
    expect(html, "la paie voit la paie").toContain(LOHN_NAME);
    expect(html, "mais pas la sante, qui appartient a la Verwaltung").not.toContain(AU_NAME);
  });

  it("un regard global voit tout — c'est la regle ALLES_ROLLEN, elle ne bouge pas", async () => {
    const html = await rendre("master");
    expect(html).toContain(LOHN_NAME);
    expect(html).toContain(AU_NAME);
    expect(html).toContain(MA_NAME);
  });

  it("un appelant MUET tombe sur le repli le plus etroit, jamais sur la liste brute", async () => {
    // C'est exactement l'etat d'avant (`useDatencenter(weeks)`, drole absent) :
    // il doit desormais etre le plus pauvre, pas le plus riche.
    const html = await rendre(undefined);
    expect(html).not.toContain(LOHN_NAME);
    expect(html).not.toContain(AU_NAME);
    expect(html).not.toContain(MA_NAME);
  });
});
