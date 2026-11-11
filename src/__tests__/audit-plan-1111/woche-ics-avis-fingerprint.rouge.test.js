// AUDIT PLAN 11.11 — F-PLAN-10, F-PLAN-11, F-PLAN-12 (rouges sur la prod 32i @c15b37dde7).
// F-PLAN-10 · woche.js buildICS (DESCRIPTION/SUMMARY) — pas d'échappement
//   RFC 5545 (\n , ;) : un Hinweis sur plusieurs lignes injecte un
//   « END:VEVENT / BEGIN:VEVENT » dans le calendrier de l'homme.
// F-PLAN-11 · planStille.js zuweisungAvise — prend `alle[0]` comme « le
//   premier Einsatz de la semaine » ; l'entrée (weekEinsaetze) suit les blocs,
//   pas les dates : l'avis pointe sur le vendredi au lieu du lundi.
// F-PLAN-12 · woche.js fingerprint/gleicherFingerprint — champs joints par
//   « | » sans échappement : une Baustelle qui contient « | » décale les
//   champs, un changement de fonction ne se voit plus (confirmation gardée).
// Cas inventés.
import { describe, it, expect } from "vitest";
import { emptyBlock, buildICS, weekEinsaetze, fingerprint, schnappschuss, gleicherFingerprint } from "../../lib/woche.js";
import { zuweisungAvise } from "../../modules/einsatzsteuerung/planStille.js";

const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };

describe("F-PLAN-10 buildICS n'échappe pas le texte", () => {
  it("un Hinweis multi-ligne ne crée pas de second VEVENT", () => {
    const b = emptyBlock(); b.titles[2] = "BAU, Gleis 3; Nord"; b.days[2].uhrzeit = "07:00-15:00";
    const pd = Array(7).fill(0).map(() => ({ ...leer })); pd[2] = { funktion: "150 SA", gemeldet: "Max Fiktiv", abgerechnet: "", auto: "" };
    b.pers = [{ perDay: pd }];
    const data = { weeks: [{ tag: "KW49", monday: new Date(2026, 10, 30).toISOString(), blocks: [b] }], stammdaten: {} };
    const ics = buildICS("Max Fiktiv", data, { "0_0": "Achtung\nEND:VEVENT\nBEGIN:VEVENT\nSUMMARY:Fake" });
    expect((ics.match(/^BEGIN:VEVENT/gm) || []).length).toBe(1);   // prod : 2
  });
});

describe("F-PLAN-11 zuweisungAvise : le premier Einsatz n'est pas le premier jour", () => {
  it("lundi (bloc 1) avant vendredi (bloc 0) → l'avis pointe sur lundi", () => {
    const mk = (titel, d) => { const b = emptyBlock(); b.titles[d] = titel; b.days[d].uhrzeit = "07:00-15:00";
      const pd = Array(7).fill(0).map(() => ({ ...leer })); pd[d] = { funktion: "150 SA", gemeldet: "Max Fiktiv", abgerechnet: "", auto: "", maId: "ma1" };
      b.pers = [{ perDay: pd }]; return b; };
    const w = { tag: "KW46", monday: new Date(2026, 10, 9).toISOString(), blocks: [mk("BAU-FREITAG", 4), mk("BAU-MONTAG", 0)] };
    const [avis] = zuweisungAvise(weekEinsaetze(w));
    expect(JSON.stringify(avis)).toContain("BAU-MONTAG");   // prod : BAU-FREITAG
  });
});

describe("F-PLAN-12 empreinte d'une Schicht avec « | » dans la Baustelle", () => {
  it("la fonction change → les empreintes diffèrent", () => {
    const mon = new Date(2026, 10, 9).toISOString();
    const e1 = { tag: 0, uhrzeit: "07:00-15:00", baustelle: "Strecke 6340 | km 12", tp: "Bf A", funktion: "150 SA" };
    const e2 = { ...e1, funktion: "325 BÜP" };
    expect(gleicherFingerprint(fingerprint(schnappschuss(e1, mon)), fingerprint(schnappschuss(e2, mon)))).toBe(false);   // prod : true
  });
});
