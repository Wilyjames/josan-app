// ============================================================
//  AUDIT plan-schicht · PS-06 (06.11.2026, banc ROUGE sur a1f95e4a4)
//  « Personenzeile löschen » (legacy/App.jsx:9448-9491, delPersonenZeile) fait un
//  SPLICE de la rangée, puis ne renumérote que state:conf2 (zeileEntfernt) et
//  state:durchfuehrung. Les magasins POSITIONNELS de terrain — state:ist (clé
//  `<tag>_<bi>_<d>_<pi>` = e.id, lue par la paie via zeitbefund/adapter.js),
//  state:anwesen, state:psaq — ne bougent pas (la cascade Baustelle, elle, les
//  remappe : baustelleCascade.js:1840). L'homme de la rangée suivante remonte
//  et HÉRITE des Ist-Zeiten de l'homme effacé ; les siennes restent orphelines.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { nachZeilenLoeschungReindexieren } from "../../lib/schichtSpeicher.js";

const mkPers = (name) => {
  const r = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  r.perDay[0] = { funktion: "SIPO", gemeldet: name, abgerechnet: "", auto: "" };
  return r;
};
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Probe-Baustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Probe" };
  b.pers.push(mkPers("Hans Probe"), mkPers("Udo Probe"));
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const IST = { "02.11-08.11.26_0_0_0": { von: "06:00", bis: "18:00" },   // Hans : 12 h
  "02.11-08.11.26_0_0_1": { von: "06:00", bis: "10:00" } };             // Udo : 4 h

describe("PS-06 · rangée effacée : les Ist-Zeiten changent de propriétaire", () => {
  it("témoin : avant l'effacement, Udo lit SES 4 h", () => {
    const udo = weekEinsaetze(mkWeek()).find((e) => e.name === "Udo Probe");
    expect(IST[udo.id]).toEqual({ von: "06:00", bis: "10:00" });
  });

  it("① après le splice de la rangée de Hans (geste réel : pers.splice(pi,1)), Udo garde SES 4 h", () => {
    const w = mkWeek();
    w.blocks[0].pers.splice(0, 1);                                   // App.jsx:9473
    const r = nachZeilenLoeschungReindexieren({ weekTag: w.tag, speicher: { "state:ist": IST } }, 0, 0);
    const ist = r.speicher["state:ist"];                              // ce que la renumérotation rendrait
    const udo = weekEinsaetze(w).find((e) => e.name === "Udo Probe");
    expect(ist[udo.id]).toEqual({ von: "06:00", bis: "10:00" });      // ROUGE : il lit les 12 h de Hans
  });

  it("② delPersonenZeile renumérote state:ist / anwesen / psaq comme la cascade Baustelle", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const a = app.indexOf("const delPersonenZeile=");
    const corps = app.slice(a, app.indexOf("const addP=", a));
    expect(corps).toMatch(/state:ist/);
  });
});
