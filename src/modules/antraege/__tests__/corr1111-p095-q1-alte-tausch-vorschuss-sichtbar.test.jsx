// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — P095-Q1 (parcours 095, Administrator) :
//  D'ANCIENS « tausch » / « vorschuss » DANS state:antraege N'APPARAISSAIENT NULLE PART.
//
//  Du premier commit (12.07.2026) au module Tausch/Vorschuss (18.07.2026), le
//  formulaire du Mitarbeiter écrivait ces deux types dans state:antraege ; la
//  démo en porte encore (demo3, demo4). Depuis, la liste héritée les exclut
//  (`siehtAltAntrag`) et la section Tausch/Vorschuss ne lit que
//  state:sonstige_antraege : la demande existe, personne au bureau ne la voit.
//  TRANCHÉ (choix prudent) : on les MONTRE, en lecture seule — rien n'est
//  écrit, migré ni supprimé ; même règle de visibilité que les cartes vivantes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { altTauschVorschuss, siehtAltAntrag, sichtbarTyp, vorschussBetragSichtbar } from "../logic.js";
import { altTauschVorschussLesen } from "../repository.js";
import { AltTauschVorschussListe } from "../components/SonstigeAntraegeBereich.jsx";

const ALT = [
  { id: "alt-u", typ: "urlaub", name: "Uwe Urlaub", status: "genehmigt", erstellt: "2026-07-13T08:00:00.000Z", von: "2026-07-20", bis: "2026-07-24" },
  { id: "alt-t", typ: "tausch", name: "Tilo Tausch", status: "eingereicht", erstellt: "2026-07-14T08:00:00.000Z", detail: "Tausch: Familientermin" },
  { id: "alt-v", typ: "vorschuss", name: "Vera Vorschuss", status: "genehmigt", erstellt: "2026-07-15T08:00:00.000Z", betrag: 300, detail: "Vorschuss" },
  { id: "alt-x", typ: "vorschuss", name: "Xenia Archiv", status: "abgelehnt", erstellt: "2026-07-16T08:00:00.000Z", betrag: 50, deletedAt: "2026-08-01T00:00:00.000Z" },
  null, { typ: "tausch" },
];

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("P095-Q1 · les anciens Tausch/Vorschuss de state:antraege se voient", () => {
  it("témoin : la liste héritée les exclut pour TOUS les profils", () => {
    for (const d of ["master", "chefin", "lohn", "einsatzleiter", "verwaltung"]) {
      expect(siehtAltAntrag(d, "tausch"), d).toBe(false);
      expect(siehtAltAntrag(d, "vorschuss"), d).toBe(false);
    }
  });
  it("① la règle : tausch et vorschuss seulement, non archivés, avec identifiant, le plus récent d'abord", () => {
    expect(altTauschVorschuss(ALT, "master").map((a) => a.id)).toEqual(["alt-v", "alt-t"]);
    expect(altTauschVorschuss(null, "master")).toEqual([]);
    expect(altTauschVorschuss(ALT, "")).toEqual([]);
  });
  it("② la visibilité est celle des cartes vivantes (sichtbarTyp), par type", () => {
    for (const d of ["master", "chefin", "lohn", "einsatzleiter", "teamleiter", "verwaltung", "mitarbeiter"]) {
      const typen = altTauschVorschuss(ALT, d).map((a) => a.typ).sort();
      expect(typen, d).toEqual(["tausch", "vorschuss"].filter((t) => sichtbarTyp(d, t)));
    }
  });
  it("③ le magasin les lit SANS rien écrire", async () => {
    await sSet("state:antraege", ALT);
    const vorher = JSON.stringify(MEM);
    expect((await altTauschVorschussLesen("master")).map((a) => a.id)).toEqual(["alt-v", "alt-t"]);
    expect(JSON.stringify(MEM)).toBe(vorher);
  });
  it("④ clef absente ou illisible : liste vide, jamais d'exception", async () => {
    expect(await altTauschVorschussLesen("master")).toEqual([]);
    await sSet("state:antraege", { kaputt: true });
    expect(await altTauschVorschussLesen("master")).toEqual([]);
  });
});

describe("P095-Q1 · l'affichage est en lecture seule", () => {
  const liste = altTauschVorschuss(ALT, "master");
  const html = (drole) => renderToStaticMarkup(createElement(AltTauschVorschussListe, { liste, drole }));
  it("⑤ le bureau lit qui, quoi, quand, quel état — et qu'on ne décide pas ici", () => {
    const h = html("master");
    expect(h).toContain("Vera Vorschuss");
    expect(h).toContain("Tilo Tausch");
    expect(h).toContain("Tausch: Familientermin");
    expect(h).toContain("genehmigt");
    expect(h).toContain("Nur zur Ansicht");
    expect(h).toContain("(2)");
  });
  it("⑥ aucun bouton, aucun champ : rien à cliquer, rien à écrire", () => {
    expect(html("master")).not.toMatch(/<button|<input|<select|<textarea/);
  });
  it("⑦ le montant du Vorschuss suit vorschussBetragSichtbar (l'Einsatzleitung ne le lit pas)", () => {
    expect(vorschussBetragSichtbar("einsatzleiter"), "témoin").toBe(false);
    expect(html("master")).toMatch(/300,00/);
    expect(html("einsatzleiter")).not.toMatch(/300/);
  });
  it("⑧ liste vide : la section n'existe pas", () => {
    expect(renderToStaticMarkup(createElement(AltTauschVorschussListe, { liste: [], drole: "master" }))).toBe("");
  });
});
