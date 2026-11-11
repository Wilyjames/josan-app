// l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111, l6-planmerge-perday-tag-verrutscht.rouge.test.js).
// M1.r24 · lot 6 — src/lib/planMerge.js:414 (personenFusion → listeFusion sur perDay)
// Les sept cases `perDay` d'une ligne de personnel sont des POSITIONS FIXES
// (lundi…dimanche), comme `days` (planMerge.js:424-427). La fusion les aligne
// pourtant par CONTENU (`ausrichten`), sans identité : deux planificateurs qui
// touchent deux JOURS DIFFÉRENTS de la même ligne voient une entrée glisser
// sur un autre jour, sans conflit.
import { describe, it, expect } from "vitest";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { unpackWeek, packWeek } from "../../lib/woche.js";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const mann = (name) => ({ funktion: "SIPO", gemeldet: name, abgerechnet: name, auto: "" });

function woche(perDay) {
  const tag = "KW 47";
  const days = Array.from({ length: 7 }, (_, d) => ({
    uhrzeit: d < 6 ? "07:00-15:00" : "", kunde: "Kunde A", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
    tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "s_fest_" + d,
  }));
  return unpackWeek(packWeek({ tag, monday: "2026-11-16T00:00:00.000Z",
    blocks: [{ addr: "Baustelle Nord", rechnr: "", titles: Array(7).fill(""), days, pers: [{ perDay }], mat: [] }] }));
}
const namen = (w) => w.blocks[0].pers[0].perDay.map((x) => x.gemeldet || "");

describe("planMerge · perDay ist eine feste Position (Mo…So), kein Inhalt zum Ausrichten", () => {
  it("A nimmt Person A am Dienstag heraus, B trägt Person B am Sonntag ein: Person B bleibt am SONNTAG", () => {
    const basis = woche([mann("Person A"), mann("Person A"), leer(), leer(), leer(), leer(), leer()]);
    const meins = woche([mann("Person A"), leer(), leer(), leer(), leer(), leer(), leer()]);
    const server = woche([mann("Person A"), mann("Person A"), leer(), leer(), leer(), leer(), mann("Person B")]);
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(namen(r.ergebnis)).toEqual(["Person A", "", "", "", "", "", "Person B"]);
  });

  it("die zusammengeführte Zeile hat immer genau sieben Tage", () => {
    const basis = woche([mann("Person A"), mann("Person B"), leer(), leer(), leer(), leer(), leer()]);
    // A schiebt Person B von Dienstag auf Mittwoch ; B ändert die Funktion von Person B am Dienstag.
    const meins = woche([mann("Person A"), leer(), mann("Person B"), leer(), leer(), leer(), leer()]);
    const server = woche([mann("Person A"), { ...mann("Person B"), funktion: "SAKRA" }, leer(), leer(), leer(), leer(), leer()]);
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.ergebnis.blocks[0].pers[0].perDay).toHaveLength(7);
  });
});
