// ============================================================
//  A15 (QUELLEN, 19.12.2026) — la version d'une Bestätigung, lue côté client. Clé fix:bestaetigung_version_1219 (AUS).
//  ① clé AUS → null (rien affiché, app d'avant) ; ② les 4 stands depuis des statuts ; ③ jamais de motif ni de valeur ;
//  ④ (chaîne réelle) vit HORS de src/modules/v2 : src/__tests__/quellen-a15/bestaetigung-version-kette-1219.test.js —
//     règle COORD : rien sous v2/** n'importe bestaetigung/logic.js ; ⑤ « nicht gelesen » plutôt que 0.
// ============================================================
import { describe, it, expect } from "vitest";
import { bestaetigungVersionen, versionStand, aelterZahl, BESTAETIGUNG_VERSION_SCHLUESSEL } from "../bestaetigungVersion.js";

const AN = { [BESTAETIGUNG_VERSION_SCHLUESSEL]: "an" };
describe("A15 · Version der Bestätigung (client)", () => {
  it("① clé AUS, absente ou illisible → null : rien n'est dit", () => {
    const m = new Map([["x", { st: "geaendert", v: "a", snap: {} }]]);
    expect(bestaetigungVersionen(m)).toBe(null);
    expect(bestaetigungVersionen(m, { readFrom: {} })).toBe(null);
    expect(bestaetigungVersionen(m, { readFrom: { [BESTAETIGUNG_VERSION_SCHLUESSEL]: "aus" } })).toBe(null);
    expect(bestaetigungVersionen(m, { readFrom: "an" })).toBe(null);
  });

  it("② les stands : aktuell, älter (bestätigt / abgelehnt dépassé), keine Antwort, nicht gelesen", () => {
    expect(versionStand({ st: "bestaetigt", v: "fp", snap: { u: "07:00-15:00" } }).stand).toBe("aktuell");
    expect(versionStand({ st: "bestaetigt", v: "fp", snap: { u: "07:00-15:00" }, uhrzeitAlt: "07:00-15:00" }).text)
      .toBe("Version der Bestätigung: aktuell · Uhrzeit geändert (bestätigt bleibt gültig)");
    const g = versionStand({ st: "geaendert", v: "fp", snap: {}, aenderungen: [{ feld: "Datum", alt: "a", neu: "b" }, { feld: "Baustelle", alt: "c", neu: "d" }] });
    expect(g).toEqual({ stand: "aelter", felder: ["Datum", "Baustelle"],
      text: "Version der Bestätigung: älter · Bestätigt auf eine frühere Fassung · geändert: Datum, Baustelle · die aktuelle Anfrage bleibt offen" });
    expect(versionStand({ st: "offen", neueVersion: true, vorher: "abgelehnt", aenderungen: [{ feld: "Uhrzeit" }] }).text)
      .toBe("Version der Bestätigung: älter · Abgelehnt auf eine frühere Fassung · geändert: Uhrzeit · die aktuelle Anfrage bleibt offen");
    expect(versionStand({ st: "offen", ts: null }).stand).toBe("offen");
    expect(versionStand({ st: "bestaetigt", ts: "2026-12-19", v: null, snap: null }).stand).toBe("nicht gelesen");
    expect(versionStand(null).text).toBe("Version der Bestätigung: nicht gelesen");
    expect(versionStand({ st: 3 }).stand).toBe("nicht gelesen");
  });

  it("③ jamais un motif ni une valeur avant/après (un lieu peut nommer une ville)", () => {
    const s = versionStand({ st: "offen", neueVersion: true, vorher: "abgelehnt", vorherGrund: "krank",
      aenderungen: [{ feld: "Baustelle", alt: "Kaiserslautern Hbf", neu: "Worms Hbf" }] });
    expect(JSON.stringify(s)).not.toMatch(/krank|Kaiserslautern|Worms/);
  });

  it("⑤ « nicht gelesen » plutôt que 0 quand rien n'est lu ; une Map vide → Map vide", () => {
    expect(aelterZahl(null)).toBe("nicht gelesen");
    expect(bestaetigungVersionen(null, { readFrom: AN }).size).toBe(0);
  });
});

import { bestaetigungVersionTorSetzen, _bestaetigungVersionTorLeeren, jeEngagement, versionFuerEngagement, engagementIdVon } from "../bestaetigungVersion.js";

describe("A15 ② · la porte et la Schicht", () => {
  const G = { st: "geaendert", v: "a", snap: {}, aenderungen: [{ feld: "Baustelle", alt: "Kaiserslautern", neu: "Worms" }] };
  const A = { st: "bestaetigt", v: "a", snap: { u: "07:00-15:00" } };
  it("⑥ engagementId = tag|bloc|jour (format de wocheLesen.js) ; plusieurs personnes → une ligne, sans nom ni valeur", () => {
    expect(engagementIdVon({ weekTag: "21.12-27.12.26", block: 0, tag: 1 })).toBe("21.12-27.12.26|0|1");
    expect(engagementIdVon({ weekTag: "x", block: "0", tag: 1 })).toBe(null);
    const m = jeEngagement([{ weekTag: "W", block: 0, tag: 1, eintrag: G }, { weekTag: "W", block: 0, tag: 1, eintrag: A }, { weekTag: "W", block: 1, tag: 2, eintrag: A }]);
    expect(m.get("W|0|1").text).toBe("Version der Bestätigung: 1 Antwort auf eine frühere Fassung · geändert: Baustelle · die aktuelle Anfrage bleibt offen");
    expect(m.get("W|1|2").text).toBe("Version der Bestätigung: aktuell");
    expect(JSON.stringify([...m])).not.toMatch(/Kaiserslautern|Worms/);
  });
  it("⑦ porte : AUS, non posée, inconnue ou qui lève → null", () => {
    _bestaetigungVersionTorLeeren();
    expect(versionFuerEngagement("W|0|1", { readFrom: AN })).toBe(null);
    bestaetigungVersionTorSetzen(() => [{ weekTag: "W", block: 0, tag: 1, eintrag: G }]);
    expect(versionFuerEngagement("W|0|1")).toBe(null);
    expect(versionFuerEngagement("W|0|1", { readFrom: AN }).stand).toBe("aelter");
    expect(versionFuerEngagement("W|9|9", { readFrom: AN })).toBe(null);
    bestaetigungVersionTorSetzen(() => { throw new Error("x"); });
    expect(versionFuerEngagement("W|0|1", { readFrom: AN })).toBe(null);
    _bestaetigungVersionTorLeeren();
  });
});
