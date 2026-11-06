// ============================================================
//  SEPTEMBRE VIDÉ — la forme pure (wocheLeeren). 06.11 : le plan à blanc sur
//  la prod (28.09, --tage=0,1,2) a été REFUSÉ par le garde ausserhalbGleich :
//  un Kasten qui ne porte son titre qu'au lundi perdait son titre EFFECTIF
//  sur les jours gardés sans Schicht. Le titre effectif d'un jour gardé ne
//  doit jamais changer. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { packWeek, unpackWeek } from "../../woche.js";
import { wocheLeeren, ausserhalbGleich } from "../wocheLeeren.js";

const TAG = "28.09-04.10.26";
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const zelle = (n) => ({ funktion: n ? "HIBA" : "", gemeldet: n || "", abgerechnet: n || "", auto: "" });
const kasten = (titles, aktivAn, personAn) => ({ addr: "", rechnr: "", titles,
  days: Array.from({ length: 7 }, (_, d) => (aktivAn.includes(d) ? { ...leer(), uhrzeit: "07:00-15:00", kunde: "K", sid: `s-${d}` } : leer())),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => zelle(personAn.includes(d) ? "Zora Erfunden" : "")) }], mat: [] });
const woche = (...blocks) => packWeek({ tag: TAG, monday: "2026-09-28", blocks });

describe("wocheLeeren : la forme vidée", () => {
  it("titre seulement au lundi : les jours gardés, actifs ou non, gardent leur titre effectif", () => {
    const alt = woche(kasten(["Nord", "", "", "", "", "", ""], [0, 3], [0, 3, 5]));
    const neu = wocheLeeren(alt, [0, 1, 2]);
    expect(ausserhalbGleich(alt, neu, [0, 1, 2])).toEqual([]);
    const b = unpackWeek(neu).blocks[0];
    expect(b.days[0].uhrzeit).toBe("");
    expect(b.pers[0].perDay[0].gemeldet).toBe("");
    expect(b.days[3].uhrzeit).toBe("07:00-15:00");
    expect(b.pers[0].perDay[5].gemeldet).toBe("Zora Erfunden");
  });

  it("les jours vidés n'ont plus de titre propre ; la semaine entière n'a plus de Kasten", () => {
    const alt = woche(kasten(["Nord", "Nord", "", "", "", "", ""], [0, 1, 3], [0]));
    expect(unpackWeek(wocheLeeren(alt, [0, 1])).blocks[0].titles.slice(0, 2)).toEqual(["", ""]);
    expect(unpackWeek(wocheLeeren(alt)).blocks).toEqual([]);
  });

  it("un Kasten sans aucun titre reste sans titre", () => {
    const alt = woche(kasten(["", "", "", "", "", "", ""], [], [4]));
    const neu = wocheLeeren(alt, [0]);
    expect(unpackWeek(neu).blocks[0].titles).toEqual(["", "", "", "", "", "", ""]);
    expect(ausserhalbGleich(alt, neu, [0])).toEqual([]);
  });

  it("06.11, plan prod du 28.09 : un Kasten qui n'existe que les jours vidés n'est pas un écart sur les jours gardés (titre de repli sur des jours vides)", () => {
    const alt = woche(kasten(["Sued", "", "", "", "", "", ""], [1], [1]), kasten(["Nord", "", "", "", "", "", ""], [0, 4], [4]));
    const neu = wocheLeeren(alt, [0, 1, 2]);
    expect(ausserhalbGleich(alt, neu, [0, 1, 2])).toEqual([]);
  });

  it("mais un jour gardé qui porte une personne sans Schicht garde son titre effectif, et un écart reste un écart", () => {
    const alt = woche(kasten(["Nord", "", "", "", "", "", ""], [0], [0, 5]));
    const neu = wocheLeeren(alt, [0]);
    expect(ausserhalbGleich(alt, neu, [0])).toEqual([]);
    expect(unpackWeek(neu).blocks[0].titles[5]).toBe("Nord");
    const faux = unpackWeek(neu); faux.blocks[0].pers[0].perDay[5].gemeldet = "Yann Probe";
    expect(ausserhalbGleich(alt, packWeek(faux), [0])).toEqual(["Kasten 0 jour 5 a changé"]);
    const titre = unpackWeek(neu); titre.blocks[0].titles[5] = "Sued";
    expect(ausserhalbGleich(alt, packWeek(titre), [0])).toEqual(["Kasten 0 jour 5 a changé"]);
  });
});
