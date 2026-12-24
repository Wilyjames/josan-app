import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { zeitenAufgaben, zeitenNachSchichtAn, ZEITEN_NACH_SCHICHT } from "../zeitenNachSchicht1223.js";
import { maKette } from "../maKette.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { alsBerlin } from "../../../lib/dates.js";   // alsBerlin : l'heure écrite ici est celle de Berlin (h125), quelle que soit l'horloge de la machine

const s = { id: "w_0_3_3", dd: new Date(2026, 11, 24), von: "07:00", bis: "15:00", baustelle: "Musterstadt Gbf" };
const um = (h, m = 0) => alsBerlin(new Date(2026, 11, 24, h, m));

describe("ma:zeiten_nach_schicht_1223", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("avant et pendant la Schicht : rien", () => {
    for (const z of [um(6, 30), um(12), um(14, 59)]) expect(zeitenAufgaben({ heute: [s], ist: {}, zeit: z }).zeilen).toEqual([]);
  });
  it("la Schicht finie sans heure : une ligne qui ouvre la saisie", () => {
    const zu = []; const r = zeitenAufgaben({ heute: [s], ist: {}, zeit: um(15, 4), onSchicht: (x) => zu.push(x) });
    expect(r.zeilen).toHaveLength(1);
    expect(r.zeilen[0]).toMatchObject({ verb: "Zeiten erfassen", sub: "07:00 – 15:00 · Musterstadt Gbf", g: 1 });
    r.zeilen[0].tuer(); expect(zu[0]).toMatchObject({ id: s.id, abschnitt: "ist" });
  });
  it("heure saisie : faite ; refusée : à refaire ; pas lue : rien n'est affirmé", () => {
    expect(zeitenAufgaben({ heute: [s], ist: { [s.id]: { st: "offen" } }, zeit: um(16) })).toEqual({ zeilen: [], erledigt: 1 });
    expect(zeitenAufgaben({ heute: [s], ist: { [s.id]: { st: "abgelehnt" } }, zeit: um(16) }).zeilen[0].verb).toBe("Zeiten neu erfassen");
    expect(zeitenAufgaben({ heute: [s], ist: null, zeit: um(16) })).toEqual({ zeilen: [], erledigt: 0 });
  });
  it("éteinte par défaut, « an » seul l'allume", () => {
    expect(zeitenNachSchichtAn()).toBe(false);
    schalterLeserSetzen(() => ({ [ZEITEN_NACH_SCHICHT]: "an" })); expect(zeitenNachSchichtAn()).toBe(true);
  });
  it("la Schicht d'aujourd'hui finie : « keine weitere », jamais « keine » sous « Schicht beendet »", () => {
    expect(maKette({ schicht: null, heuteFertig: true }).glieder[0].wert).toBe("Keine weitere Schicht geplant");
    expect(maKette({ schicht: null }).glieder[0].wert).toBe("Keine Schicht geplant");
  });
});

// Deux défauts vus le même jour, lus dans la source (pas de DOM dans vitest) ; rejoués à l'écran par scripts/neuer-ma-1223.mjs.
describe("parcours du nouveau Mitarbeiter : la porte et la chaîne", () => {
  const lies = (f) => readFileSync(new URL("../../../" + f, import.meta.url), "utf8");
  it("une connexion réussie vide le mot de passe ; la fermeture pour inactivité dit pourquoi", () => {
    const q = lies("AuthGate.jsx");
    expect(q).toMatch(/if \(anmeldeFehler\) setErr\([^\n]*\); else setPw\(""\);/);
    expect(q).toMatch(/if \(inaktiv\) setInfo\(tt\("Deine Sitzung ist abgelaufen/);
  });
  it("la pièce qui expire nomme le jour de la Schicht, jamais « am  weg »", () => {
    const w = maKette({ schicht: null, dokumente: { ablauf: [{ name: "Schein", bis: "2027-01-01", schichtTage: ["2027-01-04", "2027-01-05"], sperrt: true }] }, heute: "2026-12-24" });
    expect(JSON.stringify(maKette({ schicht: null, dokumente: { ablauf: [{ name: "Schein", bis: "2027-01-01", schichtTage: ["2027-01-04"], sperrt: false }] }, heute: "2026-12-24" }))).toContain("deine Schicht bleibt geplant");   // ohne Sperre (Chef, 23.12.): nur eine Erinnerung
    expect(JSON.stringify(w)).toContain("sonst fällt deine Schicht am Mo 04.01. weg (und 1 weitere Schicht)");
    expect(lies("modules/maHeute/components/DeinStand.jsx")).toContain("? x.tag : x.datum instanceof Date ? isoDay(x.datum)");
  });
});
