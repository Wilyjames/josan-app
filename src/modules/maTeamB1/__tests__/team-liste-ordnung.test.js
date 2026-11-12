// 09.11.2026 · FIX-TEAM · ORDRE DE LE PROPRIÉTAIRE (A 00:12Z) — la liste Team MA :
//  ① d'abord le chat de SON chantier : les fils Baustelle en tête, même plus anciens qu'un autre fil ;
//  ② puis ses autres conversations qui ont des messages, par dernier message ;
//  ③ ENSUITE l'annuaire « Abteilungen » : la Disposition puis TOUTES les Abteilungen (même sans message), dans l'ordre des services.
//  MUTANT : l'ancien tri (équipe puis Stellen dans l'ordre de la maquette) → ① ROUGE ; annuaire sans les fils vides → ③ ROUGE.
import { describe, it, expect } from "vitest";
import { chatsZeilen, verzeichnisZeilen } from "../chatsZeilen.js";

const abt = (id, label, ts = null) => ({ konvId: "a_" + id, abteilungId: id, abteilung: { id, label }, letzteTs: ts, letzterText: ts ? "x" : "", ungelesen: 0 });
const z = chatsZeilen({
  baustellen: [{ id: "b_1", baustelle: "Kaiserslautern Hbf" }],
  letzte: { b_1: { von: "Fabian", text: "Wetter", ts: "2026-11-08T20:00:00Z" } },
  alle: { nachrichten: [{ id: "n", text: "Sperrpause", am: "2026-11-09T06:00:00Z", gelesen: true }] },
  abtFaeden: [abt("kraftstoff", "Kraftstoff", "2026-11-09T07:00:00Z"), abt("ln", "LN-Management"), abt("einsatzleitung", "Einsatzleitung")],
  dispo: { maId: "m", msgs: [{ maId: "m", from: "dispo", text: "KW 48", ts: "2026-11-09T05:00:00Z", rm: true }] },
  jetzt: new Date("2026-11-09T08:00:00Z"),
});
const gezeigt = z.filter((r) => !r.archiviert && !r.leer).map((r) => r.titel);

describe("Team MA · ordre de la liste (le propriétaire)", () => {
  it("① le chantier en tête, même s'il est plus ancien", () => { expect(gezeigt[0]).toBe("Kaiserslautern Hbf"); });
  it("② puis les conversations par dernier message ; les fils vides ne sont pas des conversations", () => {
    expect(gezeigt).toEqual(["Kaiserslautern Hbf", "Kraftstoff", "Alle Mitarbeiter", "Disposition"]);
  });
  it("③ annuaire : Disposition puis toutes les Abteilungen, même sans message, dans l'ordre des services", () => {
    expect(verzeichnisZeilen(z).map((r) => r.titel)).toEqual(["Disposition", "LN-Management", "Kraftstoff", "Einsatzleitung"]);
  });
});
