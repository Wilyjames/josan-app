// ============================================================
//  11.11.2026 · REVUE c-material §17.18 — LE RÉCAPITULATIF DE LA SEMAINE
//  (§15, le MIEN) PORTAIT LA MÊME FAUTE QUE LES ÉCRANS QUE JE VENAIS DE
//  CORRIGER, ET UNE DE PLUS : IL COMPARAIT DES SOMMES MÉLANGÉES.
//
//  BUGS-947 · S169-4/6 : « des unités mélangées ne font pas un nombre ».
//  `materialWochenBericht` additionne tous les articles d'un chantier ; ce
//  rapport-ci additionne encore, sur tous les chantiers. Trois tuiles de tête,
//  un tableau par chantier, un tableau de tendance et un CSV montraient
//  « 70 ausgegeben » pour 20 Kegel (Stück) et 50 Meter de câble.
//
//  ET PIRE : L'ANOMALIE « draussen_waechst » demandait
//  `nochDraussen > celui de la semaine d'avant`. Le cas mesuré ci-dessous (④)
//  est celui qui m'a décidé : 50 Meter dehors la semaine du 02.11 ; la semaine
//  du 09.11, 20 Stück sortent et 30 Meter rentrent — total 40 < 50, donc
//  AUCUNE alerte, alors que les pièces sont passées de 0 à 20 et qu'elles sont
//  dehors. Une comparaison de sommes mélangées est fausse dans les deux sens.
//
//  LA RÈGLE : les sommes brutes RESTENT (tri, seuils, colonnes machine du CSV,
//  bancs) ; ce qui est PRÉSENTÉ et ce qui est COMPARÉ se fait par famille
//  d'unité, avec le juge du module (`mengenJeEinheit`) et le mot des écrans
//  (`einheitenWort`) — une seule autorité pour chacun.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { materialWocheRecap, materialWocheAnomalien, materialWocheTrend, materialWocheCsv,
  einheitenSumme, einheitenEcart, WOCHE_ANOMALIE } from "../materialWoche.js";
import MaterialWocheRecap from "../components/MaterialWocheRecap.jsx";

const BS = "WOCHE-Baustelle 17.18";
const MONTAG = "2026-11-09";
const VORMONTAG = "2026-11-02";
const HEUTE = "2026-11-15";
const INVENTAR = [
  { id: "w18-kegel", name: "Kegel W18", kategorie: "signalmittel", einheit: "Stück", bestand: 100, mindest: 0, preis: 12 },
  { id: "w18-kabel", name: "Kabel W18", kategorie: "elektro", einheit: "Meter", bestand: 500, mindest: 0, preis: 3 },
];
//  semaine du 02.11 : 50 Meter sortent · semaine du 09.11 : 20 Stück sortent,
//  30 Meter rentrent. Encore dehors à la fin du 09.11 : 20 Meter ET 20 Stück.
const BEWEGUNGEN = [
  { id: "w18-1", artikelId: "w18-kabel", typ: "ausgabe", menge: 50, baustelle: BS, wer: "Lager", ts: "2026-11-03T09:00:00Z" },
  { id: "w18-2", artikelId: "w18-kegel", typ: "ausgabe", menge: 20, baustelle: BS, wer: "Lager", ts: "2026-11-10T09:00:00Z" },
  { id: "w18-3", artikelId: "w18-kabel", typ: "rueckgabe", menge: 30, baustelle: BS, wer: "Bertil", ts: "2026-11-11T09:00:00Z" },
];
const recap = (montag = MONTAG) => materialWocheRecap({ inventar: INVENTAR, bewegungen: BEWEGUNGEN,
  miete: [], weeks: [], montag, heute: HEUTE });
const paare = (l) => (l || []).map((x) => [x.einheit, x.menge]);

describe("§17.18 ① einheitenSumme — fondre par FAMILLE, jamais en un nombre", () => {
  it("deux listes se fondent famille par famille", () => {
    expect(paare(einheitenSumme([[{ familie: "stk", einheit: "Stück", menge: 20 }],
      [{ familie: "stk", einheit: "Stück", menge: 5 }, { familie: "m", einheit: "Meter", menge: 50 }]])))
      .toEqual([["Meter", 50], ["Stück", 25]]);
  });
  it("une famille qui retombe à zéro ne s'écrit pas", () => {
    expect(einheitenSumme([[{ familie: "m", einheit: "Meter", menge: 10 }],
      [{ familie: "m", einheit: "Meter", menge: -10 }]])).toEqual([]);
    expect(einheitenSumme([])).toEqual([]);
    expect(einheitenSumme(null)).toEqual([]);
  });
});

describe("§17.18 ② einheitenEcart — la seule soustraction qui ait un sens", () => {
  const jetzt = [{ familie: "stk", einheit: "Stück", menge: 20 }, { familie: "m", einheit: "Meter", menge: 20 }];
  const vorher = [{ familie: "m", einheit: "Meter", menge: 50 }];
  it("ce qui monte, ce qui descend, chacun dans son unité", () => {
    const e = einheitenEcart(jetzt, vorher);
    expect(e.find((x) => x.einheit === "Stück")).toMatchObject({ menge: 20, vorher: 0, zuwachs: 20 });
    expect(e.find((x) => x.einheit === "Meter")).toMatchObject({ menge: 20, vorher: 50, zuwachs: -30 });
  });
  it("une famille DISPARUE a baissé, elle n'est pas oubliée", () => {
    const e = einheitenEcart([], vorher);
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ einheit: "Meter", menge: 0, vorher: 50, zuwachs: -50 });
  });
});

describe("§17.18 ③ le récapitulatif garde ses sommes ET dit ses unités", () => {
  it("les sommes brutes sont inchangées — rien n'est jeté", () => {
    const r = recap();
    expect([r.summe.ausgegeben, r.summe.zurueck, r.summe.nochDraussen]).toEqual([20, 30, 40]);
  });
  it("et à côté, chaque unité pour elle", () => {
    const r = recap();
    expect(paare(r.summe.einheiten.ausgegeben)).toEqual([["Stück", 20]]);
    expect(paare(r.summe.einheiten.zurueck)).toEqual([["Meter", 30]]);
    expect(paare(r.summe.einheiten.nochDraussen)).toEqual([["Meter", 20], ["Stück", 20]]);
    expect(paare(r.zeilen[0].einheiten.nochDraussen)).toEqual([["Meter", 20], ["Stück", 20]]);
  });
});

describe("§17.18 ④ LE CAS QUI M'A DÉCIDÉ : la somme baisse, une unité monte", () => {
  const anomalien = () => materialWocheAnomalien({ inventar: INVENTAR, bewegungen: BEWEGUNGEN,
    miete: [], weeks: [], montag: MONTAG, heute: HEUTE });

  it("la somme brute BAISSE (50 → 40) : l'ancienne règle se taisait", () => {
    expect(recap(VORMONTAG).summe.nochDraussen).toBe(50);
    expect(recap(MONTAG).summe.nochDraussen).toBe(40);
    expect(recap(MONTAG).summe.nochDraussen).toBeLessThan(recap(VORMONTAG).summe.nochDraussen);
  });

  it("et pourtant les PIÈCES sont passées de 0 à 20 : l'alerte part, et elle le dit", () => {
    const a = anomalien().filter((x) => x.art === WOCHE_ANOMALIE.DRAUSSEN_WAECHST);
    expect(a, "une unité qui monte sous une somme qui baisse doit se dire").toHaveLength(1);
    expect(a[0].baustelle).toBe(BS);
    expect(a[0].gewachsen.map((g) => [g.einheit, g.zuwachs])).toEqual([["Stück", 20]]);
    // les chiffres bruts restent dans le message, pour qui veut les lire
    expect(a[0].nochDraussen).toBe(40);
    expect(a[0].vorher).toBe(50);
  });

  it("témoin — LE CAS ORDINAIRE n'a pas changé : une seule unité qui monte alerte toujours", () => {
    // 10 Meter de plus la semaine du 09.11, rien d'autre : la somme monte, et
    // la famille aussi — l'alerte part comme avant le correctif.
    const bew = [{ id: "o-1", artikelId: "w18-kabel", typ: "ausgabe", menge: 50, baustelle: BS, wer: "Lager", ts: "2026-11-03T09:00:00Z" },
      { id: "o-2", artikelId: "w18-kabel", typ: "ausgabe", menge: 10, baustelle: BS, wer: "Lager", ts: "2026-11-10T09:00:00Z" }];
    const a = materialWocheAnomalien({ inventar: INVENTAR, bewegungen: bew, miete: [], weeks: [],
      montag: MONTAG, heute: HEUTE }).filter((x) => x.art === WOCHE_ANOMALIE.DRAUSSEN_WAECHST);
    expect(a).toHaveLength(1);
    expect(a[0].gewachsen.map((g) => [g.einheit, g.zuwachs])).toEqual([["Meter", 10]]);
    expect(a[0].nochDraussen).toBe(60);
  });

  it("témoin : une semaine où RIEN ne monte ne déclenche rien", () => {
    // les 20 Stück sortis le 10.11 et rendus le 12.11 : aucune famille ne monte
    const bew = [...BEWEGUNGEN,
      { id: "w18-4", artikelId: "w18-kegel", typ: "rueckgabe", menge: 20, baustelle: BS, wer: "Bertil", ts: "2026-11-12T09:00:00Z" }];
    const a = materialWocheAnomalien({ inventar: INVENTAR, bewegungen: bew, miete: [], weeks: [],
      montag: MONTAG, heute: HEUTE }).filter((x) => x.art === WOCHE_ANOMALIE.DRAUSSEN_WAECHST);
    expect(a).toEqual([]);
  });
});

describe("§17.18 ⑤ la tendance compare par unité", () => {
  it("l'écart par famille est là, et il porte le signe de chaque unité", () => {
    const tr = materialWocheTrend({ inventar: INVENTAR, bewegungen: BEWEGUNGEN, miete: [], weeks: [],
      montag: MONTAG, anzahl: 2, heute: HEUTE });
    expect(tr).toHaveLength(2);
    const d = tr[1].einheitenEcart.nochDraussen;
    expect(d.find((x) => x.einheit === "Stück").zuwachs).toBe(20);
    expect(d.find((x) => x.einheit === "Meter").zuwachs).toBe(-30);
    // l'écart brut existe toujours pour les lecteurs de nombres, et il BAISSE
    expect(tr[1].ecart.nochDraussen).toBe(-10);
  });
});

describe("§17.18 ⑥ le CSV : les colonnes de nombres à leur place, les unités à la fin", () => {
  const csv = () => materialWocheCsv(recap(), { geld: true }).split("\r\n");
  it("l'en-tête garde ses quinze colonnes et en gagne quatre, nommées", () => {
    const kopf = csv()[0].split(";").map((f) => f.replace(/^"|"$/g, ""));
    expect(kopf).toHaveLength(19);
    expect(kopf.slice(0, 8)).toEqual(["Woche ab", "Woche bis", "Baustelle", "ausgegeben", "zurückgegeben",
      "Verlust", "Wert des Verlusts", "noch draußen"]);
    expect(kopf.slice(15)).toEqual(["ausgegeben je Einheit", "zurückgegeben je Einheit",
      "Verlust je Einheit", "noch draußen je Einheit"]);
  });
  it("et la ligne du chantier dit ses unités là où elle disait une somme", () => {
    const zeile = csv()[1].split(";").map((f) => f.replace(/^"|"$/g, ""));
    expect(zeile[7]).toBe("40");                       // la somme brute, inchangée
    expect(zeile[18]).toBe("20 Meter · 20 Stück");     // ce qu'elle vaut vraiment
    expect(zeile[15]).toBe("20");                      // une seule unité, et c'est la pièce : nombre nu
  });
});

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("§17.18 ⑦ ce que l'ÉCRAN montre, mesuré sur le rendu", () => {
  const html = () => renderToStaticMarkup(createElement(MaterialWocheRecap, {
    mat: { laedt: false, inventar: INVENTAR, bewegungen: BEWEGUNGEN, miete: [], refresh: () => {} },
    weeks: [], geld: true, jetzt: new Date("2026-11-13T09:00:00Z"), drole: "master" }));

  it("la tuile « noch draußen » dit deux unités, et jamais leur somme", () => {
    const h = html();
    expect(h).toContain("20 Meter · 20 Stück");
    expect(h).not.toMatch(/>40<\/b>/);
  });

  it("le tableau par chantier aussi", () => {
    const h = html();
    expect(h).toContain(BS);
    expect(h).toMatch(/data-l="noch draußen">20 Meter · 20 Stück/);
  });
});
