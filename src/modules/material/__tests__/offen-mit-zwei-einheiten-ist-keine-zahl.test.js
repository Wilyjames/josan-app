// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — LA DOCTRINE S169-6 N'AVAIT
//  ÉTÉ APPLIQUÉE QU'À LA MOITIÉ DES NOMBRES DE `schichtBilanz`.
//
//  BUGS-947 · S169-6 a tranché, et le banc `bewegung-jour-et-nombres` l'écrit
//  mot pour mot : « des unités MÉLANGÉES ne font pas un nombre ». Le
//  correctif a rendu `bestaetigterVerbrauch` à `null` dès que la ligne porte
//  deux unités — « inconnu se dit, il ne se chiffre pas » — et a laissé la
//  somme brute (`benutzt`) lisible pour qui enquête, sans la PRÉSENTER comme
//  un fait.
//
//  LA FAUTE : `offen` est calculé sur les MÊMES sommes
//  (`max(ausgegeben, angekommen) − benutzt − zurueck − verloren`) et n'a
//  jamais reçu la garde. Mesuré le 11.11 sur 5 m sortis et 2 Stück rendus :
//
//      einheitKonflikt: true   einheit: null   offen: 3
//
//  et `offen` n'est pas une somme brute rangée dans un coin : c'est le nombre
//  que `MaterialLageVerbrauch` IMPRIME (« ce qui est encore dehors sans
//  réponse », l. 315 et 352) — avec `z.einheit`, donc sans unité du tout,
//  suivi de la phrase de la règle de Verbrauch comme s'il était mesuré. Et
//  `repository.js:118` le désigne comme l'endroit « où le solde par Schicht
//  se lit exact ». Un Materialwirt court après « 3 » de quelque chose.
//
//  CE QUE LE CORRECTIF FAIT : la même chose que S169-6, au même endroit de
//  la même fonction — `offen` vaut `null` quand la ligne porte deux unités.
//  Les cinq nombres bruts (`ausgegeben`, `zurueck`…) ne bougent PAS :
//  l'enquête garde sa matière. L'écran, lui, ne dit plus « nicht gemessen »
//  (ce serait faux : c'est mesuré, mais pas en une seule unité) — il nomme
//  les deux unités, parce que `einheitKonflikt` était déjà posé sur la ligne
//  et que personne ne le lisait là.
//
//  Aucun droit touché, aucun fichier à jeton touché. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bewegungenLesen, schichtBilanz, istWert } from "../bewegung.js";
import MaterialLageVerbrauch from "../components/MaterialLageVerbrauch.jsx";

const SCHICHT = { sid: "s1", baustelle: "Bahnhof Nord", tag: "2026-10-05" };
const ART = { id: "a1", name: "Kabel", einheit: "m" };
const lies = (roh) => bewegungenLesen(roh).bewegungen;
const zeile = (roh, opt = {}) => schichtBilanz({ bewegungen: lies(roh), schicht: SCHICHT,
  inventar: [ART], ...opt }).zeilen[0];
const b = (x) => ({ artikelId: "a1", schicht: SCHICHT, ...x });

describe("deux unités sur une ligne ne font pas un « encore dehors »", () => {
  it("LE CAS MESURÉ : 5 m sortis, 2 Stück rendus — « offen » ne vaut pas 3", () => {
    const z = zeile([
      b({ id: "b1", typ: "ausgabe", menge: 5, einheit: "m", akteur: "Nadja Lager", ts: "2026-10-05T07:00:00Z" }),
      b({ id: "b2", typ: "rueckgabe", menge: 2, einheit: "Stück", akteur: "T. Leiter", ts: "2026-10-05T16:00:00Z" }),
    ]);
    expect(z.einheitKonflikt).toBe(true);
    expect(z.einheit).toBe(null);
    expect(z.offen, "5 m − 2 Stück n'est pas 3").toBe(null);
    // la matière de l'enquête ne bouge pas
    expect(z.ausgegeben).toBe(5);
    expect(z.zurueck).toBe(2);
  });

  it("UNE SEULE unité : le solde se chiffre comme avant", () => {
    const z = zeile([
      b({ id: "b1", typ: "ausgabe", menge: 5, einheit: "m", akteur: "Nadja Lager", ts: "2026-10-05T07:00:00Z" }),
      b({ id: "b2", typ: "rueckgabe", menge: 2, einheit: "m", akteur: "T. Leiter", ts: "2026-10-05T16:00:00Z" }),
    ]);
    expect(z.einheitKonflikt).toBe(false);
    expect(z.offen).toBe(3);
  });

  it("aucune unité écrite nulle part : le solde se chiffre (rien n'est mélangé)", () => {
    const z = zeile([
      b({ id: "b1", typ: "ausgabe", menge: 5, akteur: "Nadja Lager", ts: "2026-10-05T07:00:00Z" }),
      b({ id: "b2", typ: "rueckgabe", menge: 2, akteur: "T. Leiter", ts: "2026-10-05T16:00:00Z" }),
    ]);
    expect(z.offen).toBe(3);
  });

  it("le conflit peut venir du PLAN contre le geste, et il compte aussi", () => {
    const z = schichtBilanz({
      bedarf: [{ schluessel: "a:a1", artikelId: "a1", name: "Kabel", menge: 60, einheit: "Stück" }],
      bewegungen: lies([b({ id: "b1", typ: "ausgabe", menge: 5, einheit: "m",
        akteur: "Nadja Lager", ts: "2026-10-05T07:00:00Z" })]),
      schicht: SCHICHT, inventar: [ART],
    }).zeilen[0];
    expect(z.einheitKonflikt).toBe(true);
    expect(z.offen).toBe(null);
  });

  it("rien dehors reste « null » comme avant — les deux cas ne se confondent pas à l'écran", () => {
    const z = zeile([b({ id: "b1", typ: "verbrauch", menge: 2, einheit: "m",
      akteur: "T. Leiter", ts: "2026-10-05T07:00:00Z" })]);
    expect(z.offen).toBe(null);
    expect(z.einheitKonflikt).toBe(false);
  });

  it("S169-6 n'a pas changé de place : le Verbrauch mélangé reste inconnu", () => {
    const z = zeile([
      b({ id: "v1", typ: "verbrauch", menge: 4, einheit: "m", akteur: "T. Leiter", ts: "2026-10-05T07:00:00Z" }),
      b({ id: "v2", typ: "verbrauch", menge: 3, einheit: "Stück", akteur: "T. Leiter", ts: "2026-10-05T09:00:00Z" }),
    ]);
    expect(z.bestaetigterVerbrauch).toBe(null);
    expect(istWert(z).bestaetigt).toBe(false);
    expect(z.benutzt, "la somme brute reste lisible pour qui enquête").toBe(7);
  });
});

describe("l'écran ne dit pas « nicht gemessen » pour du mesuré en deux unités", () => {
  const ecran = (roh, bedarf = []) => renderToStaticMarkup(createElement(MaterialLageVerbrauch, {
    bedarf, bewegungen: lies(roh), schicht: SCHICHT, inventar: [ART], rolle: "material",
  }));

  it("il NOMME les deux unités au lieu de taire le fait", () => {
    const h = ecran([
      b({ id: "b1", typ: "ausgabe", menge: 5, einheit: "m", akteur: "Nadja Lager", ts: "2026-10-05T07:00:00Z" }),
      b({ id: "b2", typ: "rueckgabe", menge: 2, einheit: "Stück", akteur: "T. Leiter", ts: "2026-10-05T16:00:00Z" }),
    ]);
    expect(h).toContain("m/Stück");
    expect(h).not.toMatch(/>3</);
  });

  it("une seule unité : l'écran imprime le solde avec son unité, comme avant", () => {
    const h = ecran([
      b({ id: "b1", typ: "ausgabe", menge: 5, einheit: "m", akteur: "Nadja Lager", ts: "2026-10-05T07:00:00Z" }),
      b({ id: "b2", typ: "rueckgabe", menge: 2, einheit: "m", akteur: "T. Leiter", ts: "2026-10-05T16:00:00Z" }),
    ]);
    expect(h).toContain("3 m");
  });
});
