// S1-FRAGEN · « le catalogue du §4 EST la grammaire » (V5 §6) : chaque question, six langues, trois tournures. Une phrase non comprise est un rouge.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { SMART_KATALOG } from "../../../../smart/katalog.js";
import { erkennen, musterFehler } from "../erkennen.js";
import { MUSTER } from "../begriffe.js";
import { KORPUS } from "./korpus-buero.js";
import { ALLTAG } from "./korpus-alltag.js";
import { KORPUS_REST } from "./korpus-rest.js";

const DIR = path.resolve(process.cwd(), "scripts/smart");
const SPRACHEN = Object.assign({}, ...fs.readdirSync(DIR).filter((n) => /^katalog-sprachen-\d+\.json$/.test(n)).map((n) => JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8"))));
const ALLE = { ...KORPUS, ...KORPUS_REST };
const WOERTER = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], kunden: ["Muster AG"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"], fahrzeuge: ["Sprinter", "MU-ST 1"], artikel: ["Warnbake", "GSM-R 7"], haeuser: ["Haus Muster"] };
const lesen = (text, id) => erkennen(text, { woerter: WOERTER, jetzt: "2026-12-16T10:00:00", ma: id.startsWith("ma-") });
const fragen = SMART_KATALOG.filter((e) => e.art === "frage");

describe("S1-FRAGEN · verstehen", () => {
  it("jede Idee einer Regel gibt es", () => expect(musterFehler()).toEqual([]));
  it("jede Frage des Katalogs hat eine Regel und einen Wortlaut in sechs Sprachen", () => {
    for (const e of fragen) { expect(MUSTER[e.id], e.id).toBeTruthy(); expect(Object.keys(ALLE[e.id] || {}), e.id).toEqual(["de", "fr", "en", "tr", "pl", "ro"]); }
  });
  for (const sprache of ["de", "fr", "en", "tr", "pl", "ro"]) {
    it(`${sprache}: jede Frage in drei Fassungen`, () => {
      const falsch = [];
      for (const [id, s] of Object.entries(ALLE)) {
        const e = SMART_KATALOG.find((x) => x.id === id);
        const satz = !e ? null : sprache === "de" ? e.satz : (SPRACHEN[e.satz] || {})[sprache];
        for (const t of [satz, ...s[sprache]].filter(Boolean)) { const r = lesen(t, id); if (!r || r.id !== id) falsch.push(`${id} ← ${t} → ${r ? r.id : "—"}`); }
      }
      expect(falsch).toEqual([]);
    });
  }
  it("Alltag: verstanden, und nie eine falsche Frage", () => {
    expect(ALLTAG.map(([id, t]) => [id, t, (lesen(t, id) || { id: "-" }).id]).filter(([id, , r]) => id !== r)).toEqual([]);
  });
  it("Fortsetzung: « und am Samstag? » behält die Frage und wechselt nur den Tag", () => {
    const a = erkennen("Wer ist am Freitag im Einsatz?", { woerter: WOERTER, jetzt: "2026-12-16T10:00:00" });
    const b = erkennen("und am Samstag?", { woerter: WOERTER, jetzt: "2026-12-16T10:00:00", vorher: a });
    expect([a.id, a.zeit.tag, b.id, b.zeit.tag, b.suite]).toEqual(["plan-f1", "2026-12-18", "plan-f1", "2026-12-19", true]);
  });
  it("zwei mögliche Personen: gefragt wird, nicht geraten", () => {
    const r = erkennen("Wie viele Nächte hat Muster im Dezember?", { woerter: { personen: ["Max Muster", "Eva Muster"] }, jetzt: "2026-12-16T10:00:00" });
    expect(r.person).toBe(null); expect(r.offen.namen).toEqual(["Eva Muster", "Max Muster"]);
  });
});
