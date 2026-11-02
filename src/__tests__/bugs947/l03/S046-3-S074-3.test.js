// BUGS-947 / L03 — S046-3 (checkliste.js) et S074-3 (lohn.js)
//
// S046-3 : UNE SCHICHT ANNULEE METTAIT QUAND MEME SON HOMME DANS L EQUIPE.
//   `postfachTeam` (dateien/logic.js) ne filtre que par Kasten, et la liste
//   qu'on lui passait portait encore les Einsaetze STORNIERT. La boucle juste
//   au-dessus les ecarte des `einsaetze` — mais pas de `team`. La checkliste
//   d'un chantier nommait donc un homme qui n'y a jamais mis les pieds, sur
//   un document qui part au client.
//
// S074-3 : ZERO EST UNE VALEUR, PAS UNE ABSENCE.
//   `(sd.istToleranz) || 15` transformait une tolerance deliberement posee a
//   zero — « tout ecart se voit » — en quinze minutes. La meme faute sur
//   `zielStunden: 0` (un contrat sur appel) fabriquait un deficit de 40 h, et
//   sur `urlaubTage: 0` vingt-cinq jours de conge offerts.
import { describe, it, expect } from "vitest";
import { postfachDerGruppe } from "../../../lib/checkliste.js";
import { normSd } from "../../../lib/lohn.js";
import { emptyBlock } from "../../../lib/woche.js";

const MO = 0, DI = 1;
const LEER = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const ligne = (cellules) => {
  const perDay = Array.from({ length: 7 }, LEER);
  for (const [d, c] of Object.entries(cellules)) perDay[Number(d)] = { ...LEER(), ...c };
  return { perDay };
};
/** Un Kasten de deux jours ; `statusDi` marque le mardi (« Storniert »). */
function wochen(statusDi = "") {
  const b = emptyBlock();
  [MO, DI].forEach((d) => {
    b.titles[d] = "P-BAU-S046";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "P-Musterkunde", anr: "A-046" };
  });
  if (statusDi) b.days[DI].status = statusDi;
  b.pers = [
    // P-Max travaille les deux jours : il est de l equipe quoi qu il arrive.
    ligne({ [MO]: { funktion: "100 SI", gemeldet: "P-Max Muster" },
      [DI]: { funktion: "100 SI", gemeldet: "P-Max Muster" } }),
    // P-Nur Dienstag n a QUE le mardi — le jour qu on annule.
    ligne({ [DI]: { funktion: "200 ARB", gemeldet: "P-Nur Dienstag" } }),
  ];
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const GRUPPE = { baustelle: "P-BAU-S046", anrs: ["A-046"] };
const equipe = (w) => postfachDerGruppe(w, GRUPPE).team.map((p) => p.name);

describe("S046-3 — l equipe de la checkliste ne nomme que ceux qui y etaient", () => {
  it("sans annulation, les deux hommes sont de l equipe", () => {
    // Le point de depart : la mesure ne vaut que si l homme Y EST d abord.
    expect(equipe(wochen())).toEqual(["P-Max Muster", "P-Nur Dienstag"]);
  });

  it("le mardi annule, celui qui n avait que le mardi sort de l equipe", () => {
    const w = wochen("Storniert");
    // AVANT : team valait encore [« P-Max Muster », « P-Nur Dienstag » ] — un
    // homme nomme sur un document qui part au client, pour une journee qui
    // n a pas eu lieu.
    expect(equipe(w)).toEqual(["P-Max Muster"]);
    // Et la coherence du document : les Einsaetze l ecartaient DEJA.
    const p = postfachDerGruppe(w, GRUPPE);
    expect(p.einsaetze.map((e) => e.name)).toEqual(["P-Max Muster"]);
    // Les deux listes disent desormais la meme chose.
    expect([...new Set(p.einsaetze.map((e) => e.name))]).toEqual(p.team.map((x) => x.name));
  });

  it("celui qui travaille AUSSI un autre jour reste de l equipe", () => {
    // Le controle : le filtre ote la JOURNEE annulee, pas l homme.
    const w = wochen("Storniert");
    w[0].blocks[0].pers[1].perDay[MO] = { ...LEER(), funktion: "200 ARB", gemeldet: "P-Nur Dienstag" };
    expect(equipe(w)).toEqual(["P-Max Muster", "P-Nur Dienstag"]);
  });
});

describe("S074-3 — un zero pose expres reste un zero", () => {
  it("une tolerance de zero minute n est plus remontee a quinze", () => {
    // AVANT : `(sd.istToleranz) || 15` — « aucune tolerance, tout ecart se
    // voit » devenait un quart d heure d ecarts invisibles.
    expect(normSd({ istToleranz: 0 }).istToleranz).toBe(0);
  });

  it("un contrat sur appel a zero heure cible ne fabrique plus 40 h de deficit", () => {
    expect(normSd({ zielStunden: 0 }).zielStunden).toBe(0);
  });

  it("zero jour de conge reste zero, et non vingt-cinq", () => {
    expect(normSd({ urlaubTage: 0 }).urlaubTage).toBe(0);
  });

  it("l absence, elle, prend toujours le reglage de la maison", () => {
    // Le controle : `??` ne doit pas avoir efface les valeurs par defaut.
    const vide = normSd({});
    expect(vide.istToleranz).toBe(15);
    expect(vide.zielStunden).toBe(40);
    expect(vide.urlaubTage).toBe(25);
    // Et une valeur posee reste celle qui est posee.
    const pose = normSd({ istToleranz: 5, zielStunden: 37.5, urlaubTage: 30 });
    expect([pose.istToleranz, pose.zielStunden, pose.urlaubTage]).toEqual([5, 37.5, 30]);
  });
});
