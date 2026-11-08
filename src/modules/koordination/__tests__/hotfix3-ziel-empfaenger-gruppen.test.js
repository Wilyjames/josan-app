// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43), NACHTRÄGE 1 + 2 DES INHABERS —
//  DIE EMPFÄNGER EINES ZIELS : einzelne MA, mehrere MA, eine oder mehrere
//  Abteilungen, « Alle Abteilungen », « Alle Mitarbeiter », « Gesamtes
//  Dispo-Personal ». Jeder Empfänger erhält das Ziel GENAU EINMAL — auch wenn
//  ein MA zweimal gewählt ist oder mehrere Gruppen sich überschneiden.
//
//  Gelesen wird wie in der App : die Glocke über `notificationsRepository.list`
//  (die Lese-Regel `passtZuWho` : `ma:<id>`, `ma:*`, `dispo`, `dispo:<rolle>`),
//  die Kachel über `zieleMeinerAbteilung`. Das Dispo-Personal ist keine Liste
//  im Code : es ist jede Sitzung `art: "dispo"`, gleich welches Profil.
//  Kein Recht wird vergeben oder entzogen : die Bank liest die Matrix.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import * as logic from "../logic.js";
import { zieleMeinerAbteilung } from "../components/MeineZiele.jsx";

const { KOORD_ROLLEN } = logic;
const TAG = "2026-10-30";
const ANKER = "2026-10-30T09:00:00.000Z";
const MA = ["ma-1", "ma-2", "ma-3"];
const ALLE_ABT = KOORD_ROLLEN.filter((r) => r !== "chefin" && r !== "master");

const als = (drole) => setVerlaufAkteur({ name: "Test " + drole, rolle: drole, drole });
const ziele = async () => (await koordinationRepository.uebersicht()).ziele || [];
const zielGlocken = (liste, zielIds) => liste.filter((n) => n.typ === "ziel_zugewiesen"
  && zielIds.some((id) => String(n.id).startsWith(`ziel:${id}:`)));
const glockeMa = async (id, zielIds) =>
  zielGlocken(await notificationsRepository.list({ art: "ma", id }), zielIds);
const glockeDispo = async (drole, zielIds) =>
  zielGlocken(await notificationsRepository.list({ art: "dispo", drole }), zielIds);
let nr = 0;
const senden = (empfaenger, extra = {}) => koordinationRepository.zielSpeichern({
  periode: "woche", datum: TAG, titel: "Gruppenziel", gesetztVon: "chefin",
  rolle: null, empfaenger, clientRequestId: "r-gruppe-" + (++nr), ...extra });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  als("chefin");
});

describe("einzelner MA", () => {
  it("genau ein Ziel an ma:<id>, genau eine Glocke bei diesem MA, keine bei anderen", async () => {
    await senden({ ma: ["ma-1"], maNamen: { "ma-1": "Max Muster" } });
    const z = await ziele();
    expect(z).toHaveLength(1);
    expect(z[0].an).toBe("ma:ma-1");
    expect(z[0].anName).toBe("Max Muster");
    const ids = z.map((x) => x.id);
    expect(await glockeMa("ma-1", ids)).toHaveLength(1);
    expect(await glockeMa("ma-2", ids)).toHaveLength(0);
    for (const r of KOORD_ROLLEN) expect(await glockeDispo(r, ids), r).toHaveLength(0);
  });
});

describe("mehrere MA", () => {
  it("doppelt gewählter MA erhält es trotzdem genau einmal", async () => {
    await senden({ ma: ["ma-1", "ma-2", "ma-1", " ma-2 "] });
    const z = await ziele();
    expect(z.map((x) => x.an).sort()).toEqual(["ma:ma-1", "ma:ma-2"]);
    const ids = z.map((x) => x.id);
    expect(await glockeMa("ma-1", ids)).toHaveLength(1);
    expect(await glockeMa("ma-2", ids)).toHaveLength(1);
    expect(await glockeMa("ma-3", ids)).toHaveLength(0);
  });
});

describe("eine oder mehrere Abteilungen", () => {
  it("zwei Abteilungen (eine doppelt) : je ein Ziel, je eine Glocke, je eine Kachel", async () => {
    await senden({ rollen: ["lohn", "material", "lohn"] });
    const z = await ziele();
    expect(z.map((x) => x.rolle).sort()).toEqual(["lohn", "material"]);
    const ids = z.map((x) => x.id);
    for (const r of ["lohn", "material"]) {
      expect(await glockeDispo(r, ids), r).toHaveLength(1);
      expect(zieleMeinerAbteilung(z, "woche", r, ANKER), r).toHaveLength(1);
    }
    expect(await glockeDispo("fuhrpark", ids)).toHaveLength(0);
  });

  it("eine unbekannte Abteilung wird abgewiesen, nichts geschrieben", async () => {
    await expect(senden({ rollen: ["lohn", "gibtsnicht"] })).rejects.toThrow(/Unbekannte Abteilung/);
    expect(await ziele()).toHaveLength(0);
  });
});

describe("Alle Abteilungen (als Gruppe, mit überschneidender Einzelwahl)", () => {
  it("Alle Abteilungen + lohn : lohn erhält es trotzdem nur einmal", async () => {
    await senden({ alleAbteilungen: true, rollen: ["lohn"] });
    const z = await ziele();
    expect(z).toHaveLength(ALLE_ABT.length);
    const ids = z.map((x) => x.id);
    for (const r of ALLE_ABT) expect(await glockeDispo(r, ids), r).toHaveLength(1);
  });
});

describe("Alle Mitarbeiter", () => {
  it("ein Ziel an ma:* — jeder MA erhält genau eine Glocke, auch ein zusätzlich einzeln gewählter", async () => {
    await senden({ alleMitarbeiter: true, ma: ["ma-2"] });
    const z = await ziele();
    expect(z).toHaveLength(1);
    expect(z[0].an).toBe("ma:*");
    const ids = z.map((x) => x.id);
    for (const id of MA) expect(await glockeMa(id, ids), id).toHaveLength(1);
    for (const r of KOORD_ROLLEN) expect(await glockeDispo(r, ids), r).toHaveLength(0);
  });
});

describe("Gesamtes Dispo-Personal", () => {
  it("ein Ziel an « dispo » — jedes Dispo-Profil der Matrix erhält es genau einmal (Glocke und Kachel)", async () => {
    await senden({ dispoPersonal: true, rollen: ["lohn"], alleAbteilungen: true });
    const z = await ziele();
    expect(z).toHaveLength(1);
    expect(z[0].an).toBe("dispo");
    const ids = z.map((x) => x.id);
    // Abgeleitet aus der Matrix (DISPO_ALLOW), nicht aus einer Liste dieser Bank.
    const profile = Object.keys(DISPO_ALLOW);
    expect(profile.length).toBeGreaterThan(5);
    for (const r of profile) {
      expect(await glockeDispo(r, ids), r).toHaveLength(1);
      expect(zieleMeinerAbteilung(z, "woche", r, ANKER), r).toHaveLength(1);
    }
    for (const id of MA) expect(await glockeMa(id, ids), id).toHaveLength(0);
  });

  it("jedes Dispo-Profil kann die Rückmeldung geben (ein gemeinsames Ziel)", async () => {
    await senden({ dispoPersonal: true });
    const [z] = await ziele();
    expect(logic.darfZielMelden(z, "fuhrpark")).toBe(true);
    await koordinationRepository.zielRueckmelden({ id: z.id, wer: "fuhrpark", notiz: "ok" });
    expect((await ziele())[0].status).toBe("gemeldet");
  });
});

describe("Kombination, Replay, Rechte", () => {
  it("Abteilungen + MA + Alle Mitarbeiter in EINER Schreibung, EINER Verlaufszeile", async () => {
    await senden({ rollen: ["lohn", "material"], ma: ["ma-1"], alleMitarbeiter: true });
    const z = await ziele();
    expect(z.map((x) => x.rolle || x.an).sort()).toEqual(["lohn", "ma:*", "material"]);
    const zeilen = (await verlaufListe("koordination")).filter((e) => e.aktion === "ziel_angelegt");
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].details.ziele).toHaveLength(3);
  });

  it("Doppelklick (gleiche Clef, gleichzeitig) und späteres Replay : keine Duplikate", async () => {
    const e = { rollen: ["lohn"], ma: ["ma-1", "ma-2"], dispoPersonal: false };
    const extra = { clientRequestId: "r-gruppe-replay" };
    await Promise.all([senden(e, extra), senden(e, extra)]);
    await senden(e, extra);
    const z = await ziele();
    expect(z).toHaveLength(3);
    const ids = z.map((x) => x.id);
    expect(await glockeMa("ma-1", ids)).toHaveLength(1);
    expect(await glockeDispo("lohn", ids)).toHaveLength(1);
  });

  it("eine Rolle ohne Schreibrecht « ziele » kann keine Gruppe senden", async () => {
    als("material");
    await expect(senden({ alleMitarbeiter: true, dispoPersonal: true })).rejects.toThrow(/Keine Berechtigung/);
    expect(await ziele()).toHaveLength(0);
  });

  it("die Formular-Regel : eine einzelne Abteilung bleibt der alte Weg, mehr wird Gruppe", () => {
    expect(typeof logic.zielSendung).toBe("function");
    expect(logic.zielSendung({ rolle: "lohn" })).toEqual({ rolle: "lohn", empfaenger: undefined });
    expect(logic.zielSendung({ rolle: "" })).toEqual({ rolle: null, empfaenger: undefined });
    const g = logic.zielSendung({ rolle: "lohn", empfaenger: { ma: ["ma-1"] } });
    expect(g.rolle).toBeNull();
    expect(g.empfaenger.rollen).toEqual(["lohn"]);
    expect(g.empfaenger.ma).toEqual(["ma-1"]);
  });
});
