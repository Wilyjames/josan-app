// Les événements que le serveur écrit lui-même, et les « Später » là où le Kompass les garde.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
const auf = vi.hoisted(() => ({ liste: "[]" }));
vi.mock("../../../smart/speicher.js", () => ({ geraeteSpeicher: () => ({ getItem: (k) => (k === "josan:smart:aufschuebe" ? auf.liste : null), setItem() {} }) }));
import { listeAusApp } from "../teile.js";
import { WORTE } from "../worte.js";
import { aufschubNeu } from "../../../../lib/smart/aufschub.js";
import { ZUSTAND_SCHALTER, zustandSetzen, _zustandZuruecksetzen } from "../../../zwillingZustand/zustand.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const jetzt = Date.parse("2030-01-09T09:00:00Z"), SQL = "supabase/migrations/";
const fakt = (o) => ({ quelle: "ereignis", schwere: "rot", daten: {}, ...o });
const setzen = (fakten) => zustandSetzen({ fakten, ich: ["einsatzleiter"], gelesenAm: "2030-01-09T08:59:00Z" });

describe("Ereignisse des Servers", () => {
  beforeAll(() => { _readFromFuerBank({ [ZUSTAND_SCHALTER]: "an" }); });
  afterAll(() => { _readFromFuerBank({}); _zustandZuruecksetzen(); });

  it("jedes Ereignis, dem das Laufwerk einen Titel gibt, hat hier seine Worte", () => {
    const datei = readdirSync(SQL).sort().filter((f) => /create or replace function public\.zwilling_ereignis_titel/i.test(readFileSync(SQL + f, "utf8"))).pop(), t = readFileSync(SQL + datei, "utf8");
    const arten = [...t.slice(t.search(/function public\.zwilling_ereignis_titel/i)).split("end;")[0].matchAll(/when '([a-z_]+)'/g)].map((m) => m[1]);
    expect(arten.length).toBeGreaterThan(8); for (const a of arten) { expect(WORTE[a], a).toBeTruthy(); expect(WORTE[a].folge, a).toBeTruthy(); expect(WORTE[a].geste, a).not.toBe("Öffnen"); }
  });
  it("Schicht ohne Besetzung heute: vor der Unterschrift und der Rechnung, Datum einmal, mit Folge und Knopf", () => {
    setzen([fakt({ id: "kompass:rechnung_fehlt:1", quelle: "kompass", regel: "rechnung_fehlt", titel: "R", daten: { tag: "2030-01-09" } }), fakt({ id: "ereignis:ausfall:1", regel: "ausfall", titel: "Schicht ohne Besetzung · 09.01.2030", daten: { tag: "2030-01-09", ziel: "plan" } }), fakt({ id: "kompass:einweisung_fehlt:1", quelle: "kompass", regel: "einweisung_fehlt", titel: "E", daten: { tag: "2030-01-09" } })]);
    const [a] = listeAusApp("einsatzleiter", { jetzt }).vorn;
    expect(a.regel).toBe("ausfall"); expect(a.was).toBe("Eine Schicht hat keine Besetzung"); expect(a.wann).toContain("09.01.2030"); expect(a.folge).toBeTruthy(); expect(a.geste).toBe("Schicht besetzen"); expect(a.ziel.view).toBe("plan");
  });
  it("« Später » kommt aus dem Speicher des Kontos, ohne dass der Bildschirm etwas angibt", () => {
    setzen([fakt({ id: "ereignis:panne:1", regel: "panne", titel: "P" })]); auf.liste = "[]"; const [e] = listeAusApp("einsatzleiter", { jetzt }).eintraege; expect(e.regel).toBe("panne");
    auf.liste = JSON.stringify(e.spaeter.map((a) => aufschubNeu({ aufgabe: a, art: "vertagt", grund: "Später", bis: "2030-01-10T05:00:00Z", jetzt: "2030-01-09T08:00:00Z" })));
    const r = listeAusApp("einsatzleiter", { jetzt }); expect(r.eintraege).toEqual([]); expect(r.vertagt.map((x) => x.id)).toEqual(["ereignis:panne:1"]);
  });
});
