// ROUGE VOULU : la liste « Abgelegte Abrechnungen » se groupe et se FILTRE par l'identifiant du
// Mitarbeiter (`l.maId || l.name`) : l'en-tête montre « bertil-bornemann » (mis en capitales par la
// CSS) et la recherche « Bertil Bornemann » (nom complet, avec l'espace) cache sa fiche de paie —
// la carte dit « (1) » et n'affiche rien. À verdir par la correction : une fonction pure
// `lohnabrechnungenGruppen(lohn, mitarbeiter, suche)` dans src/modules/lohn/lohnabrechnungen.js
// (fichier NEUF), appelée par src/legacy/App.jsx l.13926 (remplacement une ligne pour une, au lieu de
// `Object.entries(grouped).filter(([name])=>passt(name))`) ; la clé reste maId, le titre et le
// filtre lisent le NOM de la fiche Stammdaten (repli : `l.name`).
//
// Parcours 098 (Administrator · Lohnabrechnungen), au navigateur : dépôt d'un PDF pour Bertil
// Bornemann → en-tête « BERTIL-BORNEMANN » ; recherche « Bertil » → visible ; « Bertil Bornemann »
// → liste vide.
import { describe, it, expect } from "vitest";

const MAS = [{ id: "bertil-bornemann", name: "Bertil Bornemann" }, { id: "ma-7f3a", name: "Timon Neuber" }];
const LOHN = [
  { id: "l1", maId: "bertil-bornemann", name: "Bertil Bornemann", monat: "2026-11", fname: "nov.pdf" },
  { id: "l2", maId: "ma-7f3a", name: "Timon Neuber", monat: "2026-10", fname: "okt.pdf" },
  { id: "l3", maId: "ma-7f3a", name: "Timon Neuber", monat: "2026-11", fname: "nov.pdf" },
];

const laden = async () => (await import("../../modules/lohn/lohnabrechnungen.js")).lohnabrechnungenGruppen;

describe("parcours 098 · Lohnabrechnungen — l'en-tête et la recherche parlent du NOM", () => {
  it("l'en-tête d'un groupe est le nom du Mitarbeiter, jamais son identifiant", async () => {
    const g = (await laden())(LOHN, MAS, "");
    expect(g.map((x) => x.titel)).toEqual(["Bertil Bornemann", "Timon Neuber"]);
    expect(g.find((x) => x.titel === "Timon Neuber").liste.map((l) => l.monat)).toEqual(["2026-11", "2026-10"]);
  });
  it("la recherche par nom complet trouve la fiche", async () => {
    const g = (await laden())(LOHN, MAS, "Bertil Bornemann");
    expect(g.map((x) => x.titel)).toEqual(["Bertil Bornemann"]);
  });
  it("une recherche par fragment, insensible à la casse, trouve aussi", async () => {
    expect((await laden())(LOHN, MAS, "neuber").map((x) => x.titel)).toEqual(["Timon Neuber"]);
  });
  it("un Mitarbeiter qui n'est plus aux Stammdaten garde le nom porté par la fiche", async () => {
    expect((await laden())([{ id: "l9", maId: "weg-1", name: "Erfundene Person", monat: "2026-01" }], MAS, "").map((x) => x.titel)).toEqual(["Erfundene Person"]);
  });
});
