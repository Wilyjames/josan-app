// REPRIS DU PARCOURS 091 (rev-smart, vert) : « Lage › Heute im Einsatz » dit « Heute ist niemand eingeplant. » à 00:13 alors que
// la Nacht de la veille (Di 20:00-04:30) est EN COURS : des gens sont sur la voie et l'accueil de
// l'Einsatzsteuerung n'en montre aucun jusqu'à 04:30.
// — à verdir par la correction dans src/lib/smart/startTag.js:59-60 (dispoHeute : ajouter les Schichten
//   de la VEILLE dont l'Uhrzeit passe minuit et dont la fin est après `jetzt` ; la Nacht reste rangée
//   au jour où elle commence — Wortlaut 455 — elle est seulement AUSSI montrée comme en cours).
//   Mineur, à arbitrer par le propriétaire (« Heute » = jour calendaire, ou « maintenant en service »).
//
// PARCOURS 091 (Administrator, téléphone 390×844), mercredi 11.11.2026 00:13 : Lage lue au navigateur,
// plan KW 46 avec « Karlsruhe Gbf · Di 20:00-04:30 · SI » (bis Mi 04:30).
import { describe, it, expect } from "vitest";
import { dispoHeute } from "../../lib/smart/startTag.js";
import { emptyBlock } from "../../lib/woche.js";

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("Karlsruhe Gbf");
  b.days[1] = { ...b.days[1], uhrzeit: "20:00-04:30", kunde: "Kunde Bank", anr: "A-0001", status: "" };   // Dienstag, Nacht
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 1 ? { funktion: "SI", gemeldet: "Person Bank Eins", abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}

describe("PARCOURS 091 · Lage — la Nacht en cours compte dans « Heute im Einsatz »", () => {
  it("témoin : mardi 21:00, la Nacht est là", () => {
    const h = dispoHeute({ weeks: [woche()], jetzt: new Date(2026, 10, 10, 21, 0) });
    expect(h.schichten).toBe(1);
  });

  it("mercredi 00:13 (Nacht jusqu'à 04:30) : la personne en service est montrée", () => {
    const h = dispoHeute({ weeks: [woche()], jetzt: new Date(2026, 10, 11, 0, 13) });
    expect(h.schichten, "« Heute ist niemand eingeplant » pendant une Nacht en cours").toBeGreaterThan(0);
    expect(h.baustellen.map((x) => x.name)).toContain("Karlsruhe Gbf");
  });

  it("témoin : mercredi 05:00, la Nacht est finie — rien", () => {
    const h = dispoHeute({ weeks: [woche()], jetzt: new Date(2026, 10, 11, 5, 0) });
    expect(h.schichten).toBe(0);
  });
});
