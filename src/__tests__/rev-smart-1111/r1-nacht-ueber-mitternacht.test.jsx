// ============================================================
//  REVUE smart · 11.11.2026 — la Schicht de nuit à cheval sur minuit (monde INVENTÉ).
//   ① Dispo (P071-2) : le lundi 01:30, la nuit du DIMANCHE (semaine d'avant) court encore ;
//     même si la semaine neuve n'a pas de plan ; la ligne de la nuit (et elle seule) dit « Nachtschicht seit gestern », sous le nom (pas dans la colonne d'heure : déborde à 360 px) ;
//     « erster Beginn » reste celui d'aujourd'hui, pas 20:00 d'hier.
//   ②/③ (D1, D2) : r3-d1-d2-naechste.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../../modules/smart/components/Lage.jsx";
import { lageFuer } from "../../lib/smart/lage.js";
import { dispoHeute } from "../../lib/smart/startTag.js";

const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const woche = (tag, monday, plan) => ({ tag, monday, blocks: [{
  titles: tage((d) => (plan[d] ? plan[d].ort : "")),
  days: tage((d) => (plan[d] ? { uhrzeit: plan[d].uhrzeit } : {})),
  pers: [{ perDay: tage((d) => (plan[d] ? { gemeldet: plan[d].wer } : {})) }],
}] });
// KW 45 (02.11–08.11) : dimanche 08.11 nuit 20:00–04:30. KW 46 (09.11–15.11) : lundi 07:00–15:00.
const KW45 = woche("02.11-08.11.26", new Date("2026-11-02T00:00:00"), { 6: { ort: "Nacht Bf (erfunden)", uhrzeit: "20:00-04:30", wer: "Erika Muster" } });
const KW46 = woche("09.11-15.11.26", new Date("2026-11-09T00:00:00"), { 0: { ort: "Tag Hbf (erfunden)", uhrzeit: "07:00-15:00", wer: "Max Muster" } });

describe("① Dispo · Heute im Einsatz après minuit, à travers la semaine", () => {
  it("lundi 01:30 : la nuit de dimanche (semaine d'avant) compte, d'abord, marquée nacht", () => {
    const h = dispoHeute({ weeks: [KW45, KW46], jetzt: new Date("2026-11-09T01:30:00") });
    expect(h.plan).toBe(true);
    expect(h.leute).toBe(2);
    expect(h.baustellen.map((b) => [b.name, !!b.nacht])).toEqual([["Nacht Bf (erfunden)", true], ["Tag Hbf (erfunden)", false]]);
    expect(h.beginn).toBe("07:00");
  });
  it("lundi 01:30 sans plan pour la semaine neuve : la nuit qui court se voit quand même", () => {
    const h = dispoHeute({ weeks: [KW45], jetzt: new Date("2026-11-09T01:30:00") });
    expect(h.plan).toBe(true);
    expect(h.baustellen.flatMap((b) => b.namen)).toEqual(["Erika Muster"]);
  });
  it("lundi 04:30 pile : finie", () => {
    const h = dispoHeute({ weeks: [KW45, KW46], jetzt: new Date("2026-11-09T04:30:00") });
    expect(h.baustellen.flatMap((b) => b.namen)).toEqual(["Max Muster"]);
  });
  it("une Schicht de jour d'hier n'est jamais reprise", () => {
    const h = dispoHeute({ weeks: [KW46], jetzt: new Date("2026-11-10T01:00:00") });
    expect(h.schichten).toBe(0);
  });
  it("la ligne de la nuit (et elle seule) dit « Nachtschicht seit gestern », sous le nom (pas dans la colonne d'heure : déborde à 360 px)", () => {
    const jetzt = new Date("2026-11-09T01:30:00");
    const heute = dispoHeute({ weeks: [KW45, KW46], jetzt });
    const html = renderToStaticMarkup(createElement(Lage, { lage: lageFuer("teamleiter", {}, { jetzt }), drole: "teamleiter", name: "Bank", jetzt, heute }));
    const nacht = html.match(/data-anker="start.heute.nacht">([^<]*)</g) || [];
    expect(nacht).toEqual(['data-anker="start.heute.nacht">Nachtschicht seit gestern<']);   // une seule ligne : la nuit, pas Tag Hbf
    expect(html.indexOf("Nacht Bf (erfunden)")).toBeLessThan(html.indexOf("Nachtschicht seit gestern"));
  });
});
