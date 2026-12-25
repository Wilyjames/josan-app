// A4 (25.12.2026) — « Material bereitstellen » : beim Speichern eines Sicherungsplans steht der Bedarf als Aufgabe bei der Materialwirtschaft. Plan, Orte und Mengen erfunden.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { emptyBlock } from "../../../lib/woche.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { dossierAnlegen } from "../dossier.js";
import { materialAufgabe, materialAufgabeAbgleichen, MATERIAL_REF } from "../materialAufgabe1225.js";
import { projektierungRepository } from "../repository.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";

const HEUTE = "2026-03-09", P = (n, menge, einheit = "Stück") => [n, "sonstiges", n, n, einheit, menge];
const woche = (montag, tage, ort = "Musterstadt Nord", status = "") => { const b = emptyBlock(); b.titles = Array(7).fill(ort); for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00", status, z: { sipla: "SiPla XX9-26-00001" } }; return { tag: montag, monday: new Date(`${montag}T00:00:00`), blocks: [b] }; };
const E = (mehr = {}) => ({ id: "d1", nummer: "XX9-26-00001", zustand: "entwurf", geltung: { von: "2026-03-01", bis: "2026-12-31" }, betriebsstelle: "Musterheim", bedarf: { p: [P("Prüfscheibe", 6), P("Prüfzaun", 12.5, "Meter")], b: null }, ...mehr }), weeks = [woche(HEUTE, [0, 2])];
const alle = async () => (await koordinationRepository.uebersicht()).todos.filter((t) => t.refTabelle === MATERIAL_REF);
let an; beforeEach(() => { an = true; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; MEM["state:koordination"] = { todos: [], ziele: [], berichte: [] }; schalterLeserSetzen(() => ({ "zwilling:loest_alles_1224": an ? "an" : "aus" })); }); afterEach(() => schalterLeserSetzen(null));

describe("was in der Aufgabe steht", () => {
  it("was, wie viel, welcher Tag, welcher Ort ; fällig am Tag davor, nie in der Vergangenheit", () => {
    const a = materialAufgabe({ eintrag: E(), weeks: [woche(HEUTE, [2, 3])], heute: HEUTE }); expect(a.titel).toBe("Material bereitstellen: Musterstadt Nord, 11.03.2026, Sicherungsplan XX9-26-00001"); expect(a.deadline).toBe("2026-03-10");
    expect(a.beschreibung).toBe("Wo und wann: Musterstadt Nord, 11.03.2026, 12.03.2026.\nStand des Plans: noch nicht geprüft, die Mengen können sich ändern.\n\nMaterial: 6 Stück Prüfscheibe,\n12,5 Meter Prüfzaun."); expect(materialAufgabe({ eintrag: E(), weeks, heute: HEUTE }).deadline).toBe(HEUTE);
    expect(materialAufgabe({ eintrag: E({ zustand: "geprueft" }), weeks, heute: HEUTE }).beschreibung).toContain("Stand des Plans: geprüft.\n");
  });
  it("noch kein Tag, abgesagt oder Wochenplan nicht geladen : der Satz sagt es ; ohne Bedarf oder abgelaufen : keine Aufgabe", () => {
    for (const w of [[], [woche(HEUTE, [2], "Musterstadt Nord", "Storniert")]]) expect(materialAufgabe({ eintrag: E(), weeks: w, heute: HEUTE })).toMatchObject({ deadline: "2026-03-16", beschreibung: expect.stringContaining("Wo: Musterheim.\nWann: Im Wochenplan steht noch kein Tag. Der Plan gilt vom 01.03.2026 bis 31.12.2026.") });
    expect(materialAufgabe({ eintrag: E(), weeks: null, heute: HEUTE }).beschreibung).toContain("Den Tag zeigt der Wochenplan."); expect(materialAufgabe({ eintrag: E({ bedarf: null }), weeks, heute: HEUTE })).toBe(null); expect(materialAufgabe({ eintrag: E({ geltung: { von: "2026-01-01", bis: "2026-02-01" } }), weeks, heute: HEUTE })).toBe(null);
  });
});

describe("eine Aufgabe je Plan", () => {
  const ab = (e, mehr = {}) => materialAufgabeAbgleichen({ eintrag: e, weeks, rolle: "chefin", heute: HEUTE, ...mehr });
  it("angelegt, geändert statt verdoppelt, erledigt bleibt erledigt, neue Mengen rufen wieder", async () => {
    expect(await ab(E())).toMatchObject({ neu: true }); expect(await ab(E())).toEqual({ unveraendert: true }); await ab(E({ bedarf: { p: [P("Prüfscheibe", 8)] } })); let l = await alle(); expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ besitzerRolle: "material", zugewiesenVon: "chefin", quelle: "zugewiesen", status: "offen" }); expect(l[0].beschreibung).toContain("8 Stück Prüfscheibe");
    await koordinationRepository.todoSpeichern({ id: l[0].id, status: "erledigt" }); expect(await ab(E({ bedarf: { p: [P("Prüfscheibe", 8)] }, zustand: "geprueft" }))).toEqual({ unveraendert: true }); expect(await ab(E())).toMatchObject({ neu: true }); expect(await alle()).toHaveLength(2);
  });
  it("gelöscht oder ohne Bedarf : storniert ; Schalter aus, Beispiel : nichts ; Aufgaben nicht gelesen : ein Fehler, nie ein Wurf", async () => {
    await ab(E()); expect(await ab(E(), { weg: true })).toMatchObject({ storniert: true }); expect((await alle())[0].status).toBe("storniert"); expect(await ab(E())).toMatchObject({ neu: true });
    expect(await ab(E({ beispiel: true }))).toEqual({ unveraendert: true }); an = false; expect(await ab(E({ bedarf: null }))).toEqual({ unveraendert: true }); an = true;
    expect(await materialAufgabeAbgleichen({ eintrag: E(), weeks, heute: HEUTE }, { koordination: async () => ({ uebersicht: async () => ({ leseFehler: true, todos: [] }) }) })).toEqual({ fehler: true });
  });
});

describe("beim Speichern des Plans", () => {
  const modell = siplaModell(schulfall({ ngl1: { massnahme: 4 }, ngl2: { massnahme: 2 }, tabellen: { vzul: { agl1: 120, ngl1: 110, ngl2: 80 }, v: { agl1: 0, ngl1: 110, ngl2: 80 }, fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden", ngl2: "Ja, aus beiden" } } })), akteur = { id: "u", name: "A. Planer" };
  const speichern = () => projektierungRepository.speichern({ dossier: dossierAnlegen({ id: "d-1", modell: { ...modell, kopf: { ...modell.kopf, ausserKraft: { datum: "31.12.2099", uhrzeit: "23:59" } } }, datei: { name: "plan.pdf", sha256: "abc" }, akteur, zeit: "2026-03-01T10:00:00.000Z" }).dossier, akteur, rolle: "chefin", weeks: [] });
  it("steht die Aufgabe da, und mit dem Plan geht sie", async () => {
    const r = await speichern(); expect(r.fehler).toBeUndefined(); expect(r.materialFehlt).toBeUndefined(); const l = await alle(); expect(l).toHaveLength(1); expect(l[0].beschreibung).toMatch(/\n\nMaterial: \d/u);
    expect((await projektierungRepository.loeschen({ id: "d-1", stand: r.stand, grund: "Probe", akteur, rolle: "chefin" })).fehler).toBeUndefined(); expect((await alle())[0].status).toBe("storniert");
  });
  it("Schalter aus : wie gestern, keine Aufgabe", async () => { an = false; expect((await speichern()).fehler).toBeUndefined(); expect(await alle()).toEqual([]); });
});
