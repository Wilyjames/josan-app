// S2-HANDELN 23.12.2026 (COORD2 21:22 : 18 × « Niemand zuständig ») : keine Sorte ohne Profil. Alles ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { stoerungenModell, besitzerVon, EREIGNIS, ALARM_ARTEN } from "../stoerungen.js";
import { zwillingZimmer } from "../zimmer.js";
import { zwillingMotor } from "../../../../lesen/innen/modell1222/zwillingMotor.js";
import * as EN from "../../../../../../lib/entscheidungen.js";
import { DROLE_LABEL } from "../../../../../../lib/roles.js";

const JETZT = Date.parse("2030-01-09T10:00:00Z"), S = (f, o = {}) => stoerungenModell({ fakten: [{ id: "f1", quelle: "kompass", offen: true, schwere: "orange", titel: "Probe", erste_am: "2030-01-08T08:00:00Z", daten: {}, ...f }], gelesenAm: "2030-01-09T09:00:00Z" }, { jetzt: JETZT, profilNamen: DROLE_LABEL, namen: true, ...o });
const wer = (f, o) => { const m = S(f, o); return [...m.da, ...m.voraus][0].verantwortlich; };
const REGELN = [...new Set(Object.values(EN).filter(Array.isArray).flat().filter((r) => r && typeof r === "object" && typeof r.regel === "string").map((r) => r.regel))].sort();
const ZIEL = "src/modules/planspiel1215/host/plan1222/motor/besitzer.gen.js", SOLL = `// GÉNÉRÉ : règle → profil qui agit (\`besitzer\` du catalogue, lib/entscheidungen.js). Refaire : BESITZER_BAUEN=1 npx vitest run motor-zustaendig-1223\nexport const REGEL_BESITZER = Object.freeze({\n${REGELN.map((r) => `  ${r}: ${JSON.stringify((EN.regelVon(r) || {}).besitzer || null)},`).join("\n")}\n});\n`;
if (process.env.BESITZER_BAUEN === "1") fs.writeFileSync(ZIEL, SOLL);

describe("wer handelt", () => {
  it("die Sorten der Produktion, ohne Empfänger in der Zeile : das Profil des Katalogs", () => {
    expect(["rechnung_fehlt", "stunden_ohne_lv", "traeger_ohne_recht", "schicht_unbestaetigt", "beleg_fehlt"].map((regel) => wer({ regel })[0])).toEqual([DROLE_LABEL.lnb, DROLE_LABEL.projektmanager, "Administrator", "Einsatzleitung", "Kraftstoff"]);
    expect(wer({ regel: "dokument_auffaelligkeit" })).toEqual([DROLE_LABEL[besitzerVon("dokument_auffaelligkeit")]]);
  });
  it("JEDE Regel des Katalogs nennt ein Profil, das es gibt", () => {
    expect(REGELN.length).toBeGreaterThan(40);
    expect(REGELN.filter((regel) => !wer({ regel }).length)).toEqual([]);
  });
  it("die Tabelle der Tafel = der Katalog von heute, jede Regel mit einem Profil", () => { expect(fs.readFileSync(ZIEL, "utf8")).toBe(SOLL); expect(SOLL).not.toMatch(/: null,/); });
  it("jedes Ereignis nennt ein Profil", () => { expect(Object.keys(EREIGNIS).filter((h) => !ALARM_ARTEN.includes(h) && !wer({ quelle: "ereignis", herkunft: h, regel: null }).length)).toEqual([]); });
  it("was die Zeile selbst sagt, geht vor ; eine lange Liste sagt nur, wer es sieht", () => {
    expect(wer({ regel: "rechnung_fehlt", daten: { handelt: "chefin" } })).toEqual(["Geschäftsführung"]); expect(wer({ regel: "rechnung_fehlt", inhaber: ["verwaltung"] })).toEqual(["Verwaltung"]);
    expect(wer({ regel: "rechnung_fehlt", inhaber: ["chefin", "master", "statistiker", "lnb"] })).toEqual([DROLE_LABEL.lnb]); expect(wer({ regel: "rechnung_fehlt", inhaber: ["gibt_es_nicht"] })).toEqual([DROLE_LABEL.lnb]);
    expect(wer({ regel: "unbekannt_xyz" })).toEqual([]);   // nichts erfunden
  });
  it("eine Vorwarnung nennt das Profil ihrer Regel", () => { expect(wer({ herkunft: "vorausblick", regel: "vorausblick", frist: "2030-01-12", daten: { quelle_regel: "rechnung_fehlt" } })).toEqual([DROLE_LABEL.lnb]); });
});
describe("der Motor selbst", () => {
  const lauf = { letzter: { ueberfaellig: true, vor: "3 Std." }, satz: "Probe", gebremst: [{ id: "b1", titel: "Probe", warum: "w", wort: "x" }], schlaegtVor: [] };
  const m = { stoerungen: { gelesen: true, da: [], voraus: [] }, lauf, autopilot: {}, autonomie: {}, organe: {}, anschluesse: { zeilen: [] } };
  it("Durchgang überfällig und gebremst : der Administrator", () => { expect(zwillingZimmer(m).objekte.filter((o) => o.stufe === "regler").map((o) => o.verantwortlich)).toEqual(["Administrator", "Administrator"]); });
  it("Einspruch vorbei und nicht ausgeführt : der Administrator ; solange er läuft, wartet niemand", () => {
    const r = zwillingMotor({ modell: { lauf: { einspruch: [{ id: "a", titel: "A", rest: "2 Std." }], vorbei: [{ id: "b", titel: "B" }] } }, zimmer: { objekte: [] } }, false, new Set(["haende"]));
    expect(r.objekte.map((o) => o.verantwortlich)).toEqual([null, "Administrator"]);
  });
});
