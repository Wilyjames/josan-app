// josan:motor_namen_1225 — les neuf moteurs par leur nom : compris, expliqués, ouverts ; une question d'argent reste une question d'argent.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MOTOREN, MOTOR_NAMEN_SCHALTER, motorFrage, motorAntwort } from "../motorNamen1225.js";
import { motorSagt } from "../kopf.js";
import { zielRein } from "../post.js";
import { stadtAntwort } from "../../josanStadt/antworten.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const schalterKarteSetzen = (k) => schalterLeserSetzen(() => k);
const AN = { "josan:zwilling_eins_1223": "an", "planspiel:fassung_1223": "an", [MOTOR_NAMEN_SCHALTER]: "an" };
beforeEach(() => schalterKarteSetzen(AN)); afterEach(() => schalterLeserSetzen(null));

describe("la phrase", () => {
  it("chaque nom s'ouvre ; celui d'avant aussi, et il s'explique", () => {
    expect(MOTOREN.map((m) => m.name)).toEqual(["Ziel", "Machbarkeit", "Wirkung", "Empfehlung", "Absicherung", "Fristen", "Mehrkosten", "Erfahrung", "Autopilot"]);
    for (const m of MOTOREN) for (const s of [`öffne ${m.name}`, `Öffne ${m.der.toLowerCase()} ${m.name}`, `Zeig mir die Ansicht ${m.name}`, `Zeig ${m.name} im Zwilling`]) expect(motorFrage(s), s).toEqual({ nr: m.nr, art: "auf" });
    for (const [nr, alt] of ["Wochenziel", "Machbarkeit", "Auswirkungen", "Planempfehlung", "Ausfallsicherheit", "Fristenvorschau", "Mehrkosten", "Erfahrungswerte", "Autopilot-Freigaben"].entries()) {
      for (const s of [`Öffne ${alt}`, `Kannst du mir die ${alt} öffnen?`, `Zeig mir die ${alt} im Zwilling`]) expect(motorFrage(s), s).toEqual({ nr, art: "auf" });
      for (const s of [`Was heißt ${alt}?`, `Was bedeutet ${alt}`, `Was ist mit ${alt} gemeint?`, `Was zeigt der Motor ${alt}?`]) expect(motorFrage(s), s).toEqual({ nr, art: "was" });
    }
  });
  it("les anciens noms : ceux de tous les jours seulement quand le Zwilling est nommé", () => {
    for (const [s, nr] of [["Öffne die Ansicht Ziel", 0], ["Öffne Machbar im Zwilling", 1], ["Öffne den Motor Folgen", 2], ["Zeig mir den besten Plan im Zwilling", 3], ["Öffne Belastung in der Stadt", 4], ["Öffne die Ansicht Was kommt", 5], ["Öffne Kosten im Zwilling", 6], ["Öffne Gelernt im Zwilling", 7], ["Öffne den Autopiloten", 8]]) expect(motorFrage(s), s).toMatchObject({ nr, art: "auf" });
    for (const s of ["Öffne die Kosten", "Zeig mir den besten Plan", "Was kommt?", "Was ist das Ziel?", "Was sind die Folgen?", "Zeig mir das Ziel", "Was sagt das Ziel?", "Was brennt?"]) expect(motorFrage(s), s).toBeNull();
  });
  it("les mots courts de la barre (25.12.) : avec « öffne », « zeig », « Ansicht » ou « im Zwilling » ; sinon un mot de tous les jours", () => {
    for (const [w, nr] of [["Ziel", 0], ["Woche", 0], ["Prüfung", 1], ["Machbarkeit", 1], ["Wirkung", 2], ["Bestplan", 3], ["Empfehlung", 3], ["Absicherung", 4], ["Reserve", 4], ["Fristen", 5], ["Mehrkosten", 6], ["Erfahrung", 7], ["Autopilot", 8]]) for (const s of [`Öffne ${w}`, `Öffne die Ansicht ${w}`, `Zeig mir ${w} im Zwilling`]) expect(motorFrage(s), s).toEqual({ nr, art: "auf" });
    expect(motorFrage("Zeig mir die Fristen")).toEqual({ nr: 5, art: "auf" });
    for (const s of ["Zeig mir die Woche", "Welche Fristen laufen?", "Wann ist die Prüfung?", "Reserve", "Wer hat Erfahrung?", "Was ist die Woche?", "Empfehlung", "Fristen", "Zeig mir die Woche 52", "Öffne die Prüfung von Bus 5"]) expect(motorFrage(s), s).toBeNull();
  });
  it("Mehrkosten d'un projet : une question d'argent, jamais la vue", () => {
    for (const s of ["Wie hoch sind die Mehrkosten von Projekt Übung?", "Zeig mir die Mehrkosten von Projekt Übung", "Öffne die Mehrkosten von Baustelle Übung", "Mehrkosten Projekt Übung", "Was sind die Mehrkosten?", "Mehrkosten", "Mehrkosten eintragen"]) expect(motorFrage(s), s).toBeNull();
  });
});

describe("la réponse", () => {
  const wer = { drole: "chefin" };
  it("« öffne » ouvre la vue ; « was heißt » laisse le bouton à la personne", () => {
    const auf = []; const f = motorSagt("Öffne die Fristenvorschau", wer, (z) => auf.push(z)); expect(auf).toEqual([{ motor: 5 }]); expect(f.saetze[0].text).toMatch(/^Fristen: /);
    const g = motorSagt("Was heißt Ausfallsicherheit?", wer, (z) => auf.push(z)); expect(auf).toHaveLength(1); expect(g.gesten).toEqual([expect.objectContaining({ ziel: { motor: 4 }, text: "Absicherung öffnen" })]);
    expect(zielRein(g.gesten[0].ziel)).toEqual({ motor: 4 }); expect(zielRein({ motor: 9 })).toBeNull(); expect(zielRein({ motor: "1" })).toBeNull();
  });
  it("sans la ville : la phrase, pas de bouton, rien ne s'ouvre ; clé éteinte ou Mitarbeiter : rien", () => {
    expect(motorAntwort({ nr: 4 }, { stadt: false })).toMatchObject({ gesten: [], saetze: [{ kopf: true }, { grenze: true }] });
    schalterKarteSetzen({ ...AN, "planspiel:fassung_1223": "aus" }); const auf = []; expect(motorSagt("Öffne die Fristenvorschau", wer, (z) => auf.push(z)).gesten).toEqual([]); expect(auf).toEqual([]);
    schalterKarteSetzen({ ...AN, [MOTOR_NAMEN_SCHALTER]: "aus" }); expect(motorSagt("Öffne die Fristenvorschau", wer)).toBeNull();
    schalterKarteSetzen(AN); expect(motorSagt("Öffne die Fristenvorschau", { person: "m1" })).toBeNull();
  });
  it("dans la ville : elle y va d'elle-même", async () => {
    expect(await stadtAntwort({ text: "Öffne die Planempfehlung" }, null, null)).toMatchObject({ zeig: { motor: 3 }, knoepfe: [{ text: "Empfehlung öffnen", ziel: { motor: 3 } }] });
    expect((await stadtAntwort({ text: "Was heißt Planempfehlung?" }, null, null)).zeig).toBeUndefined();
  });
});
describe('die neun Namen mit « zeig mir », « öffne », « was sagt » (COORD, 25.12.)', () => {
  const NAMEN = ['Machbarkeit', 'Wirkung', 'Empfehlung', 'Absicherung', 'Fristen', 'Mehrkosten', 'Erfahrung', 'Autopilot'], art = (n) => (n === 'Autopilot' ? ['den', 'der'] : ['die', 'die'])
  it.each(NAMEN)('%s', (n) => {
    const [wen, wer] = art(n), nr = MOTOREN.findIndex((m) => m.name === n)
    for (const q of [`Zeig mir ${wen} ${n}`, `Öffne ${wen} ${n}`, `Wo finde ich ${wen} ${n}?`]) expect(motorFrage(q), q).toEqual({ nr, art: 'auf' })
    for (const q of [`Was sagt ${wer} ${n}?`, `Was sagen ${wer} ${n}?`, `Was heißt ${n}?`]) expect(motorFrage(q), q).toEqual({ nr, art: 'was' })
  })
  it('die Woche bleibt der Plan, ein Projekt und eine Person bleiben bei ihrem Leser', () => {
    expect(motorFrage('Öffne die Woche')).toEqual({ nr: 0, art: 'auf' }); for (const q of ['Zeig mir die Woche', 'Was sagt die Woche?', 'Zeig mir die Mehrkosten von Projekt Übung', 'Was sagt die Erfahrung von Max Muster?', 'Zeig mir die Fristen von Max Muster']) expect(motorFrage(q), q).toBe(null)
  })
})
