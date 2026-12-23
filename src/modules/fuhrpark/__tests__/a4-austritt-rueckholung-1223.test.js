// A4 (23.12.2026) — un Mitarbeiter part avec une voiture : le Fuhrpark l'apprend, et la demande tombe quand la voiture est revenue. Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { berlinTag, berlinTagPlus, berlinDatum } from "../../../lib/dates.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { FAHRGN_KEY } from "../../fahrgemeinschaft/repository.js";
import { fahrzeugVorschlaege } from "../planBedarf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { rueckholMeldung, rueckholId, wagenBeiPerson, rueckholungOffen } from "../austrittRueckholung1223.js";

const tag = (n) => berlinTagPlus(berlinTag(new Date()), n);
const FZ = [{ id: "F1", kennzeichen: "XX-UE 1", typ: "auto", status: "verfuegbar", tuevBis: tag(300), mitarbeiterId: "weg" }, { id: "F2", kennzeichen: "XX-UE 2", typ: "auto", status: "verfuegbar", tuevBis: tag(300), mitarbeiterId: "da" }];
const Z = [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "weg", mitarbeiterName: "Anna Übung", von: `${tag(-9)}T08:00:00.000Z`, bis: null }];
const fahrt = (id, n, fz = "F1") => ({ id, datum: tag(n), baustelle: `Übungsbau ${id}`, status: "Bestätigt", fahrzeugId: fz, fahrer: { maId: "weg", name: "Anna Übung" }, mitfahrer: [] });
const glocken = async () => (await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" })).filter((n) => String(n.id).startsWith("fz-austritt:"));
const warte = async (f) => { for (let i = 0; i < 60; i++) { if (await f()) return; await new Promise((r) => setTimeout(r, 20)); } };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); await notificationsRepository.zurueckziehenAlle([rueckholId("F1", "weg")]);
  await sSet(FUHRPARK_KEY, { fahrzeuge: FZ, zuordnungen: Z, ereignisse: [], protokolle: [], fuehrerscheine: { da: { nummer: "FS", klasse: "B", gueltigBis: tag(500) } } });
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [fahrt("alt", -1), fahrt("bald", 2), fahrt("spaeter", 5), fahrt("fremd", 1, "F2")] });
});
const geht = () => fuhrparkRepository.mitarbeiterEntfernt("weg", "Verwaltung", "Anna Übung");

describe("le départ sonne au Fuhrpark", () => {
  it("une cloche, au Fuhrpark seul : qui, quelle voiture, où, qui la récupère, jusqu'à quand", async () => {
    await geht(); await warte(async () => (await glocken()).length);
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ id: rueckholId("F1", "weg"), an: "dispo:fuhrpark", titel: "Fahrzeug und Schlüssel zurückholen: XX-UE 1" });
    for (const s of ["Anna Übung", "Wo es steht, ist nicht eingetragen", `${berlinDatum(tag(-1))}, Übungsbau alt`, "Wer es holt, ist noch offen", `${berlinDatum(tag(2))}, Übungsbau bald`]) expect(g[0].text).toContain(s);
    expect(g[0].text).not.toContain("fremd"); expect(g[0].text).not.toMatch(/undefined|null/);
  });
  it("sans voiture : aucune cloche", async () => {
    await fuhrparkRepository.mitarbeiterEntfernt("niemand", "Verwaltung", "Ben"); await new Promise((r) => setTimeout(r, 80));
    expect(await glocken()).toHaveLength(0);
  });
  it("une période future n'est pas une voiture en main", () => {
    const f = [{ id: "F3", kennzeichen: "XX-UE 3", mitarbeiterId: null }], jetzt = new Date().toISOString();
    expect(wagenBeiPerson({ fahrzeuge: f, zuordnungen: [{ fahrzeugId: "F3", mitarbeiterId: "weg", von: `${tag(3)}T08:00:00.000Z`, bis: null }] }, "weg", jetzt)).toEqual([]);
  });
  it("Fahrten pas lues ≠ aucune Fahrt", () => {
    const m = (fahrten) => rueckholMeldung({ fahrzeug: FZ[0], zuordnung: Z[0], maId: "weg", fahrten }).text;
    expect(m(null)).toContain("Fahrten nicht gelesen"); expect(m([])).toContain("keine weitere Fahrgemeinschaft damit geplant");
  });
});
describe("la demande tombe", () => {
  it("quand la Rückgabe est signée", async () => {
    await geht(); await warte(async () => (await glocken()).length); expect(await glocken()).toHaveLength(1);
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maName: "Anna Übung", art: "rueckgabe", km: 1400, tank: "1/2", zustand: "gut", unterschriftId: "s", wer: "Fuhrpark" });
    await warte(async () => !(await glocken()).length);
    expect(await glocken()).toHaveLength(0);
  });
  it("quand quelqu'un d'autre reçoit la voiture ; pas quand c'est une autre voiture", async () => {
    await geht(); await warte(async () => (await glocken()).length);
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F2", maId: "da", maName: "Ben", art: "rueckgabe", km: 5, tank: "voll", zustand: "gut", unterschriftId: "s", wer: "Ben" });
    await new Promise((r) => setTimeout(r, 80)); expect(await glocken()).toHaveLength(1);
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "da", mitarbeiterName: "Ben", akteur: "Fuhrpark" });
    await warte(async () => !(await glocken()).length); expect(await glocken()).toHaveLength(0);
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge[0].mitarbeiterId).toBe("da");
  });
  it("rueckholungOffen : ouverte après le départ, close après la Rückgabe ; une période close normalement n'en est pas une", async () => {
    expect(rueckholungOffen({ zuordnungen: Z, fahrzeuge: FZ }, "F1")).toBe(null);
    await geht(); const S = await sGet(FUHRPARK_KEY, null);
    expect(rueckholungOffen(S, "F1")).toMatchObject({ mitarbeiterName: "Anna Übung" }); expect(rueckholungOffen(S, "F2")).toBe(null);
    const p = (ts, w) => ({ ...S, protokolle: [{ fahrzeugId: "F1", art: "rueckgabe", ts, widerrufen: w }] });
    expect(rueckholungOffen(p("2099-01-01T00:00:00.000Z"), "F1")).toBe(null); expect(rueckholungOffen(p("2099-01-01T00:00:00.000Z", true), "F1")).not.toBe(null); expect(rueckholungOffen(p("2020-01-01T00:00:00.000Z"), "F1")).not.toBe(null);
  });
});
describe("une voiture pas encore revenue n'est pas « frei »", () => {
  it("la proposition la met en dernier et le dit ; revenue, elle redevient une voiture comme les autres", async () => {
    await geht(); const S = await sGet(FUHRPARK_KEY, null), F3 = { ...FZ[1], id: "F3", kennzeichen: "XX-UE 3", mitarbeiterId: null };
    const v = (protokolle) => fahrzeugVorschlaege({ bedarf: { von: tag(1), bis: tag(1), plaetzeNoetig: 1, maId: "x" }, fahrzeuge: [...S.fahrzeuge, F3], zuordnungen: S.zuordnungen, protokolle }).filter((x) => x.kennzeichen !== "XX-UE 2");
    expect(v([]).map((x) => [x.kennzeichen, x.gruende[0]])).toEqual([["XX-UE 3", "frei im Zeitraum"], ["XX-UE 1", "noch nicht zurück von Anna Übung"]]);
    expect(v([{ fahrzeugId: "F1", art: "rueckgabe", ts: "2099-01-01T00:00:00.000Z" }]).every((x) => x.gruende[0] === "frei im Zeitraum")).toBe(true);
  });
});
describe("une voiture au nom de la personne, sans période enregistrée", () => {
  const ohne = async () => { await sSet(FUHRPARK_KEY, { fahrzeuge: FZ, zuordnungen: [], ereignisse: [], protokolle: [], fuehrerscheine: {} }); await geht(); await warte(async () => (await glocken()).length); };
  it("elle est attendue comme les autres, et la cloche tombe à la Rückgabe signée", async () => {
    await ohne(); expect(await glocken()).toHaveLength(1);
    expect(rueckholungOffen(await sGet(FUHRPARK_KEY, null), "F1")).toMatchObject({ mitarbeiterName: "Anna Übung" });
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maName: "Anna Übung", art: "rueckgabe", km: 1400, tank: "1/2", zustand: "gut", unterschriftId: "s", wer: "Fuhrpark" });
    await warte(async () => !(await glocken()).length); expect(await glocken()).toHaveLength(0);
  });
  it("« ist zurück » dit par le Fuhrpark : cloche et mention tombent, le fait reste ; un profil sans droit est refusé ; deux fois = une fois", async () => {
    await ohne(); await expect(fuhrparkRepository.rueckholungZurueck({ fahrzeugId: "F1", rolle: "lohn" })).rejects.toThrow(); expect(await glocken()).toHaveLength(1);
    expect(await fuhrparkRepository.rueckholungZurueck({ fahrzeugId: "F1", rolle: "fuhrpark", akteur: "Fuhrpark" })).toEqual({ schon: false });
    await warte(async () => !(await glocken()).length); expect(await glocken()).toHaveLength(0);
    const S = await sGet(FUHRPARK_KEY, null); expect(rueckholungOffen(S, "F1")).toBe(null); expect(S.fahrzeuge[0].rueckholung).toMatchObject({ mitarbeiterId: "weg", zurueckVon: "Fuhrpark" });
    expect(await fuhrparkRepository.rueckholungZurueck({ fahrzeugId: "F1", rolle: "fuhrpark" })).toEqual({ schon: true });
  });
  it("avec une période aussi", async () => {
    await geht(); await warte(async () => (await glocken()).length); await fuhrparkRepository.rueckholungZurueck({ fahrzeugId: "F1", rolle: "fuhrpark", akteur: "Fuhrpark" });
    await warte(async () => !(await glocken()).length); expect(await glocken()).toHaveLength(0); const S = await sGet(FUHRPARK_KEY, null);
    expect(S.zuordnungen.filter((z) => z.zurueckAm)).toHaveLength(1); expect(S.fahrzeuge[0].rueckholung).toBeUndefined();
  });
});
