// ============================================================
//  ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01 · 23.10.2026 (lot C)
//
//  CE QUE LA LIGNE DE MESURE A VU (créneau Material 03 h 53, candidat de
//  `9e400aad8`, reproduit sur deux connexions fraîches) : le Lager-Abgleich
//  n'agrège pas la demande GMSR de Musterstadt E à la ligne partagée avec
//  Musterstadt D. La ligne GMSR ne liste QUE Musterstadt D (FEHLT 5 STÜCK) ;
//  la position Mi/GMSR/2 de Musterstadt E n'apparaît NULLE PART — ni la
//  ligne, ni « nicht im Lagerbestand », ni « vereinheitlichen » — alors
//  qu'elle est persistée au Wochenplan. FA Normal (A+B), lui, s'agrège.
//
//  LA CAUSE, ET ELLE N'EST PAS DANS LE LAGER. `materialVerlauf`
//  (logic.js:303) attribuait TOUTES les lignes de matériel d'un bloc au
//  PREMIER titre non vide du bloc :
//
//      const title = (b.titles || []).find(Boolean) || …
//
//  Or `titles` est un titre PAR JOUR — `emptyBlock()` le crée en
//  `Array(7).fill("")` (`lib/woche.js:654`), et l'idiome de la maison lit
//  celui du jour D'ABORD : `b.titles[d] || b.titles.find(Boolean)`
//  (`lib/woche.js:819`). Un bloc qui porte Musterstadt D lundi-mardi et
//  Musterstadt E mercredi-jeudi voyait donc TOUT son matériel compté sur
//  Musterstadt D. Le Lager, lui, groupe correctement par (article,
//  Baustelle) : il n'a jamais reçu la ligne de E.
//
//  POURQUOI LE CHIFFRE NE BOUGEAIT PAS, ET C'EST CE QUI RENDAIT L'ÉCART
//  INVISIBLE. La règle « Vorhaltung » garde le PLUS GROS JOUR, pas la
//  somme : D (Mo 3, Di 5) plus la ligne volée de E (Mi 2) font toujours
//  max(3, 5, 2) = 5. L'écran affichait donc le même « FEHLT 5 STÜCK »
//  qu'avec les seules positions de D — aucun total faux, aucune alerte :
//  une Baustelle entière manquait en silence.
//
//  ET L'ÉCART EST PLUS LARGE QUE SON NOM : la position Do/SH2 Scheibe/4
//  de Musterstadt E était elle aussi comptée sur Musterstadt D. Sa ligne
//  existait (FEHLT 4), donc rien ne sautait aux yeux — avec le mauvais
//  chantier à côté. CE banc tient les deux.
// ============================================================
import { describe, it, expect } from "vitest";
import { materialVerlauf } from "../logic.js";
import { lagerPositionen, lagerVerteilen, lagerUebersicht } from "../lagerBedarf.js";

//  Le semis du créneau, tel qu'il a été posé : UN bloc, deux Baustellen,
//  un titre par jour. D : Mo GMSR 3 + Di GMSR 5 ; E : Mi GMSR 2 + Do SH2 4.
const bloc = () => ({
  addr: "", rechnr: "",
  titles: ["Musterstadt D", "Musterstadt D", "Musterstadt E", "Musterstadt E", "", "", ""],
  days: Array(7).fill(null).map(() => ({ status: "", uhrzeit: "07:00" })),
  pers: [],
  mat: [
    { tag: 0, name: "GMSR", menge: 3, einheit: "" },
    { tag: 1, name: "GMSR", menge: 5, einheit: "" },
    { tag: 2, name: "GMSR", menge: 2, einheit: "" },
    { tag: 3, name: "SH2 Scheibe", menge: 4, einheit: "" },
  ],
});
const WEEKS = () => [{ tag: "19.10-25.10.26", monday: "2026-10-19T00:00:00.000Z", blocks: [bloc()] }];
const INVENTAR = [
  { id: "a-gmsr", name: "GMSR", einheit: "Stück" },
  { id: "a-sh2", name: "SH2 Scheibe", einheit: "Stück" },
];
const NOW = new Date("2026-10-15T00:00:00Z");

const verlauf = () => materialVerlauf(WEEKS(), { inventar: INVENTAR });
const uebersicht = () => {
  const pos = lagerPositionen(verlauf(), INVENTAR, { weeks: WEEKS(), now: NOW });
  return lagerUebersicht(lagerVerteilen(pos, { stand: () => ({ imLager: 0, jeBaustelle: {} }) }),
    { stand: () => ({ imLager: 0 }) });
};
const zeileVon = (u, name) => u.zeilen.find((z) => z.name === name) || null;

describe("ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01", () => {
  it("① chaque ligne de matériel porte la Baustelle DE SON JOUR, pas celle du premier jour du bloc", () => {
    const parJour = {};
    for (const z of verlauf()) parJour[z.dtag] = z.baustelle;
    expect(parJour[0], "lundi : Musterstadt D").toBe("Musterstadt D");
    expect(parJour[1], "mardi : Musterstadt D").toBe("Musterstadt D");
    expect(parJour[2], "mercredi : Musterstadt E — la ligne volée de l'écart").toBe("Musterstadt E");
    expect(parJour[3], "jeudi : Musterstadt E — l'écart était plus large que son nom").toBe("Musterstadt E");
  });

  it("② le Lager-Abgleich agrège les DEUX Baustellen sur la ligne GMSR", () => {
    const g = zeileVon(uebersicht(), "GMSR");
    expect(g, "la ligne GMSR existe").not.toBe(null);
    const noms = g.baustellen.map((b) => b.baustelle).sort();
    expect(noms, "D et E, la ligne est partagée").toEqual(["Musterstadt D", "Musterstadt E"]);
  });

  it("③ chaque Baustelle porte SON besoin, par la règle Vorhaltung (le plus gros jour)", () => {
    const g = zeileVon(uebersicht(), "GMSR");
    const par = {};
    for (const b of g.baustellen) par[b.baustelle] = b.benoetigt;
    expect(par["Musterstadt D"], "Mo 3 et Di 5 → le plus gros jour").toBe(5);
    expect(par["Musterstadt E"], "Mi 2 — ce chiffre n'existait nulle part avant").toBe(2);
  });

  it("④ le TOTAL de la ligne ne mentait pas, et c'est ce qui cachait l'écart : 5 avant, 7 maintenant", () => {
    const g = zeileVon(uebersicht(), "GMSR");
    expect(g.benoetigt, "5 (D) + 2 (E) : le besoin complet").toBe(7);
    expect(g.fehlt, "rien au Lager : tout manque").toBe(7);
  });

  it("⑤ la position de jeudi est comptée sur Musterstadt E, pas sur D", () => {
    const s = zeileVon(uebersicht(), "SH2 Scheibe");
    expect(s, "la ligne SH2 existe").not.toBe(null);
    expect(s.baustellen.map((b) => b.baustelle), "E, et elle seule").toEqual(["Musterstadt E"]);
    expect(s.fehlt, "4 Stück manquent, comme l'écran le disait déjà").toBe(4);
  });

  it("⑥ rien ne tombe dans « nicht im Lagerbestand » : les deux articles sont rattachés", () => {
    expect(uebersicht().ohneArtikel.length).toBe(0);
  });

  it("⑦ un bloc à UN SEUL titre ne change pas de sens (le secours du premier titre tient)", () => {
    //  `setTitle` pose légitimement le nom dans `titles[0]` quand aucun jour
    //  n'est planifié (woche.js:701-702) : une ligne d'un autre jour doit
    //  alors retomber sur ce titre-là, et non sur « Baustelle 1 ».
    const w = WEEKS();
    w[0].blocks[0].titles = ["Musterstadt D", "", "", "", "", "", ""];
    const z = materialVerlauf(w, { inventar: INVENTAR });
    expect([...new Set(z.map((x) => x.baustelle))], "toutes sur D").toEqual(["Musterstadt D"]);
  });

  it("⑧ un bloc sans aucun titre garde son nom de secours", () => {
    const w = WEEKS();
    w[0].blocks[0].titles = ["", "", "", "", "", "", ""];
    const z = materialVerlauf(w, { inventar: INVENTAR });
    expect([...new Set(z.map((x) => x.baustelle))]).toEqual(["Baustelle 1"]);
  });
});
