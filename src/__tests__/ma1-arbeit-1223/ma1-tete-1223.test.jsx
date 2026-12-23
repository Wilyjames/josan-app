// MA-1 · 23.12.2026 — constats de MA-RECETTE et décisions de COORD4, après la réunion c4/ma-tete-1223. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { letzteMitfahrerAntwort, mitfahrerZurueckId } from "../../modules/notifications/mitfahrerZurueck.js";
import { wocheMoSo } from "../../modules/maHeute/logic.js";
import { offeneAndereWochen } from "../../modules/maDesign2/plan/andereWochen.js";
import { setBestaetigungsTor } from "../../lib/woche.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { ZEIT_BERLIN_MA } from "../../lib/zeitBerlinMa1218.js";
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const leer = () => Array.from({ length: 7 }, () => ({}));
const woche = (tag, monday, tage) => ({ tag, monday, blocks: [{ titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? "Baustelle Nord" : "")),
  days: leer().map((x, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", kunde: "Kunde Erfunden" } : x)),
  pers: [{ perDay: leer().map((x, d) => (tage.includes(d) ? { gemeldet: "Anna Probe", maId: "a", funktion: "100 SI" } : x)) }] }] });

describe("la dernière réponse d'un passager compte", () => {
  const ja = { id: "fg-empfang:f1:b", zusage: "2026-12-23T08:00:00.000Z" }, nein = { id: mitfahrerZurueckId("f1", "b", "2026-12-23T09:00:00.000Z") };
  it("retirée après : « kommt mit » ne se lit plus ; redonnée après : elle se relit ; un autre passager reste", () => {
    expect(letzteMitfahrerAntwort([ja, nein])).toEqual([nein]);
    const wieder = { ...ja, zusage: "2026-12-23T10:00:00.000Z" }; expect(letzteMitfahrerAntwort([wieder, nein])).toEqual([wieder, nein]);
    const andere = { id: "fg-empfang:f1:c", zusage: "2026-12-23T08:00:00.000Z" }, andereFahrt = { id: "fg-empfang:f2:b", zusage: "2026-12-23T08:00:00.000Z" };
    expect(letzteMitfahrerAntwort([ja, andere, andereFahrt, nein])).toEqual([andere, andereFahrt, nein]);
  });
  it("sans retrait : la même liste, telle quelle", () => { const l = [ja]; expect(letzteMitfahrerAntwort(l)).toBe(l); expect(letzteMitfahrerAntwort([])).toEqual([]); });
  it("les deux gestes (retirer, se désister) l'écrivent chez le conducteur", () => {
    expect(lies("../../modules/fahrgemeinschaft/repository.js").match(/zurueck: \{ wer, name: clean\(name\) \|\| wer/g)).toHaveLength(2);
  });
});

describe("Heute et Plan comptent la semaine pareil", () => {
  it("une Schicht passée jamais confirmée ne compte pas ; elle reste montrée à son jour", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const t = wocheMoSo({ weeks: [woche("21.12-27.12.26", "2026-12-21T00:00:00.000Z", [1, 3])], stammdaten: { mitarbeiter: [{ id: "a", name: "Anna Probe" }] } }, "Anna Probe", new Date(2026, 11, 23, 8, 0), "a").flatMap((x) => x.schichten);
      expect(t).toHaveLength(2); expect(t.filter((x) => x.zaehlt !== false)).toHaveLength(1);
    } finally { setBestaetigungsTor(null); }
  });
  it("le même jour, après la fin : elle ne compte plus — l'heure vraie, pas midi (clé Berlin AN)", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" }); schalterLeserSetzen(() => ({ [ZEIT_BERLIN_MA]: "an" }));
    const n = (iso) => wocheMoSo({ weeks: [woche("21.12-27.12.26", "2026-12-21T00:00:00.000Z", [2, 3])], stammdaten: { mitarbeiter: [{ id: "a", name: "Anna Probe" }] } }, "Anna Probe", new Date(iso), "a").flatMap((x) => x.schichten).filter((x) => x.zaehlt !== false).length;
    try { expect(n("2026-12-23T10:00:00+01:00")).toBe(2); expect(n("2026-12-23T17:00:00+01:00")).toBe(1); } finally { setBestaetigungsTor(null); schalterLeserSetzen(null); }
  });
});

describe("la pastille du Plan et ses lignes « KW n »", () => {
  const D = { weeks: ["21.12-27.12.26", "28.12-03.01.27", "04.01-10.01.27"].map((t, i) => woche(t, new Date(Date.UTC(2026, 11, 21 + 7 * i)).toISOString(), [3])), stammdaten: { mitarbeiter: [{ id: "a", name: "Anna Probe" }] } };
  it("toutes les semaines d'après ; ni une semaine pas publiée, ni un jour d'absence", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const f = (m) => offeneAndereWochen({ data: D, name: "Anna Probe", maId: "a", wi: 0, jetzt: new Date("2026-12-23T08:00:00.000Z"), ...m }).map((w) => w.kw);
      expect(f({})).toEqual([53, 1]); expect(f({ freigegeben: (w) => w.tag.startsWith("28.12") })).toEqual([53]);
      expect(f({ ausser: (e) => e.weekTag.startsWith("28.12") })).toEqual([1]);
    } finally { setBestaetigungsTor(null); }
    expect(lies("../../modules/maHeute/components/TabBadges.jsx")).toContain("offen + rest +");
  });
});

it("« Kann nicht » n'est plus offert sur une Schicht finie", () => {
  expect(lies("../../modules/maDesign2/plan/Plan.jsx")).toContain('{geplant && !weg && !schichtZuEnde(e, week) && <button className="ma-kann-nicht"');
});
