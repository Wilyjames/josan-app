// REPRIS DU PARCOURS 071 (rev-smart, vert) : à 01:30 la nuit, la Lage dit « Heute ist niemand eingeplant » alors qu'une Nachtschicht de la veille (20:00-04:30) court encore — à verdir par la correction dans src/lib/smart/startTag.js:59-60 (dispoHeute)
//
// Parcours 071 (QM, 11.11.2026), mesuré dans l'app locale (horloge 14.10.2026 01:30) :
// Lage › Heute im Einsatz « Heute ist niemand eingeplant. » ; le Wochenplan montre
// au même instant la Schicht de Enno Sandmark « 20:00-04:30 … bis Mi 04:30 ».
// Cause : startTag.js:60 ne garde que `e.tag === idx` (le jour civil de maintenant).
// Correction proposée (startTag.js, dans dispoHeute) : ajouter aux Schichten du jour
// celles de la VEILLE (tag idx-1, ou le dimanche de la semaine d'avant quand idx = 0)
// dont l'heure de fin est avant l'heure de début (passage de minuit) et dont la fin
// n'est pas encore passée (`hm(bis) > maintenant HH:MM`), marquées `nacht: true`
// pour que la ligne puisse dire « seit gestern ». Le nombre « Schichten » les compte.
import { describe, it, expect } from "vitest";
import { dispoHeute } from "../../lib/smart/startTag.js";
import { kw42 } from "./_woche.js";
// Les heures de la nuit (05:00, 00:30, 01:00) sont des heures de Berlin. Aucun calcul touché. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

describe("Parcours 071 · Lage « Heute im Einsatz » après minuit", () => {
  it("mardi 22:00 : la Nachtschicht de Dorian est comptée (déjà vrai)", () => {
    const h = dispoHeute({ weeks: [kw42()], jetzt: new Date("2026-10-13T22:00:00+02:00") });
    expect(h.leute).toBe(1);
  });
  it("mercredi 01:30 : la même Nachtschicht court encore — elle doit apparaître", () => {
    const h = dispoHeute({ weeks: [kw42()], jetzt: new Date("2026-10-14T01:30:00+02:00") });
    expect(h.leute).toBe(1);
    expect(h.baustellen.flatMap((b) => b.namen)).toContain("Enno Sandmark");
  });
  it("mercredi 05:00 : elle est finie — on ne la montre plus", () => {
    const h = dispoHeute({ weeks: [kw42()], jetzt: new Date("2026-10-14T05:00:00+02:00") });
    expect(h.baustellen.flatMap((b) => b.namen)).not.toContain("Enno Sandmark");
  });
});
