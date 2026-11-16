// ============================================================
//  EXT-04 · PF2 — DIE ABWEICHUNGEN FEHLTEN IM BAUSTELLEN-POSTFACH (28.10.2026).
//
//  Écran-Test Staging (Bericht 4): Die „Ereignisse“ des Baustellen-Postfachs
//  zeigten den Status der Einsatztage und die Stellungnahmen — nie eine
//  Nichtkonformität (NK, Abweichung), obwohl sie unter genau dieser Baustelle
//  im Register liegt (`ziel: { art: "baustelle", id: <Titel> }`).
//
//  ① `postfachEreignisse` nimmt die NK auf, chronologisch mit den anderen;
//     offen → „warn“, geschlossen / wirksam geprüft → „ok“;
//  ② `postfachNks` wählt die NK DIESER Baustelle, und nur die, die das Profil
//     im Register sehen darf (`nkSichtbarFuer`): ein Profil ohne NK-Recht
//     sieht nur, was es selbst gemeldet hat.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { postfachEreignisse, postfachNks } from "../logic.js";

const WEEK = { monday: "2026-10-26", blocks: [{ days: [] }] };
const NK = (id, titel, baustelle, extra = {}) => ({ id, titel, erfasstAm: "2026-10-27T10:00:00Z",
  erfasstVon: "Paul Prüfer", status: "erfasst", ziel: { art: "baustelle", id: baustelle }, ...extra });
const ALLE = [
  NK("nk-1", "Absperrung fehlte", "BAB A7 Hittfeld"),
  NK("nk-2", "Schild verdreht", "BAB A7 Hittfeld", { status: "geschlossen", abschluss: { am: "2026-10-28T08:00:00Z" },
    erfasstAm: "2026-10-26T07:00:00Z", erfasstVon: "Anna Muster" }),
  NK("nk-3", "Anderer Chantier", "B75 Lübeck"),
];

describe("EXT-04 · PF2 · Abweichungen in den Ereignissen des Baustellen-Postfachs", () => {
  it("① die NK der Baustelle erscheinen, chronologisch, offen = warn, erledigt = ok", () => {
    const e = postfachEreignisse(WEEK, 0, [], ALLE.slice(0, 2));
    expect(e.map((x) => x.text), "keine Abweichung in den Ereignissen").toEqual([
      "Abweichung: Absperrung fehlte · offen", "Abweichung: Schild verdreht · erledigt"]);
    expect(e.map((x) => x.art)).toEqual(["warn", "ok"]);
  });

  it("① ohne NK bleibt alles wie vorher (alte Aufrufer)", () => {
    expect(postfachEreignisse(WEEK, 0, [])).toEqual([]);
  });

  it("② ein Profil mit NK-Recht sieht die NK dieser Baustelle, keine fremde", () => {
    const ids = postfachNks(ALLE, { titel: "BAB A7 Hittfeld", drole: "master", person: "Max Meister" }).map((n) => n.id);
    expect(ids.sort()).toEqual(["nk-1", "nk-2"]);
  });

  it("② ein Profil ohne NK-Recht sieht nur seine eigene Meldung", () => {
    const ids = postfachNks(ALLE, { titel: "BAB A7 Hittfeld", drole: "mitarbeiter", person: "Anna Muster" }).map((n) => n.id);
    expect(ids).toEqual(["nk-2"]);
    expect(postfachNks(ALLE, { titel: "BAB A7 Hittfeld", drole: "mitarbeiter", person: null })).toEqual([]);
  });
});
