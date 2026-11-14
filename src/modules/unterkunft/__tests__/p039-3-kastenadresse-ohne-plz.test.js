// P039-3 (MAJEUR, parcours 039) : Unterkunft › Bedarf disait « ? Adresse fehlt —
// prüfen · fehlt: PLZ/Ort der Baustelle » alors que les Baustellen-Adressen du
// même module portaient l'adresse complète. Cause : l'adresse libre du Kasten
// (« Güterbahnhof Karlsruhe », sans PLZ) passait DEVANT le registre dès
// qu'elle n'était pas vide. Règle (registre : « Eine Adresse je Baustelle, für
// die ganze App ») : Kasten COMPLET d'abord ; sinon registre complet ; sinon ce
// qu'on a. Les trois lecteurs du module la portent : Bedarf (ukBedarf), Woche
// (kwBelegung), Entscheidung (faelleAusPlan).
// Banc de COMPORTEMENT (cas ukBedarf repris du banc rouge du parcours). DONNÉES ERFUNDEN.
import { describe, it, expect } from "vitest";
import { ukBedarf } from "../ukBedarf.js";
import { kwBelegung, einsatzAdresse } from "../kwBelegung.js";
import { faelleAusPlan } from "../pruefung.js";

const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen, addr, tage = [0, 1]) => ({ addr, titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n, abgerechnet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
const KW46 = { jahr: 2026, kw: 46 };
const wochen = (addr) => [{ tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [block("Probe Gbf", ["Pia Probe"], addr)] }];
const MA = [{ id: "p1", name: "Pia Probe", start: "Fernstr. 2, 10115 Berlin" }];
const REGISTER = { "Probe Gbf": "Beispielweg 2, 76137 Karlsruhe" };
const person = (addr, register = REGISTER) => ukBedarf({ kw: KW46, weeks: wochen(addr), unterkuenfte: [], mitarbeiter: MA, baustellenAdr: register }).personen[0];

describe("P039-3 · la règle : Kasten complet, sinon registre complet, sinon ce qu'on a", () => {
  it("einsatzAdresse", () => {
    expect(einsatzAdresse("Güterbahnhof Karlsruhe", REGISTER, "Probe Gbf")).toBe("Beispielweg 2, 76137 Karlsruhe");
    expect(einsatzAdresse("Gleisweg 9, 76185 Karlsruhe", REGISTER, "Probe Gbf")).toBe("Gleisweg 9, 76185 Karlsruhe");
    expect(einsatzAdresse("Güterbahnhof Karlsruhe", {}, "Probe Gbf")).toBe("Güterbahnhof Karlsruhe");
    expect(einsatzAdresse("Güterbahnhof Karlsruhe", { "Probe Gbf": "Am Gleis" }, "Probe Gbf")).toBe("Güterbahnhof Karlsruhe");
    expect(einsatzAdresse("", { "Probe Gbf": "Am Gleis" }, "Probe Gbf")).toBe("Am Gleis");
    expect(einsatzAdresse("", {}, "Probe Gbf")).toBe("");
    expect(einsatzAdresse(null, null, "")).toBe("");
  });
});

describe("P039-3 · Bedarf : l'adresse complète du registre ne se perd pas derrière un Treffpunkt", () => {
  it("Kasten « Güterbahnhof Karlsruhe » (sans PLZ) + registre complet → l'adresse du registre, rien ne manque", () => {
    const p = person("Güterbahnhof Karlsruhe");
    expect(p.fehlt).not.toContain("PLZ/Ort der Baustelle");
    expect(p).toMatchObject({ plz: "76137", ort: "Karlsruhe" });
    expect(p.status).not.toBe("pruefen");
  });
  it("témoin : une adresse de Kasten COMPLÈTE garde la priorité", () => {
    expect(person("Gleisweg 9, 76185 Karlsruhe")).toMatchObject({ baustellenAdresse: "Gleisweg 9, 76185 Karlsruhe", plz: "76185" });
  });
  it("témoin : sans registre, l'adresse du Kasten reste ce qu'on a (et le manque se dit)", () => {
    const p = person("Güterbahnhof Karlsruhe", {});
    expect(p.baustellenAdresse).toBe("Güterbahnhof Karlsruhe");
    expect(p.fehlt).toContain("PLZ/Ort der Baustelle");
  });
});

describe("P039-3 · Woche (kwBelegung) : même règle", () => {
  const bedarf = (addr, register = REGISTER) => kwBelegung({ kw: KW46, weeks: wochen(addr), unterkuenfte: [], mitarbeiter: MA, baustellenAdr: register }).bedarf[0];
  it("Kasten sans PLZ + registre complet → l'adresse du registre ; l'homme n'est plus « prüfen »", () => {
    const b = bedarf("Güterbahnhof Karlsruhe");
    expect(b.adresse).toBe("Beispielweg 2, 76137 Karlsruhe");
    expect(b.pruefen).toEqual([]);
  });
  it("témoins : Kasten complet d'abord ; sans registre, le Kasten reste", () => {
    expect(bedarf("Gleisweg 9, 76185 Karlsruhe").adresse).toBe("Gleisweg 9, 76185 Karlsruhe");
    expect(bedarf("Güterbahnhof Karlsruhe", {}).adresse).toBe("Güterbahnhof Karlsruhe");
  });
});

describe("P039-3 · Entscheidung (faelleAusPlan) : même règle", () => {
  const fall = (addr, register = REGISTER) => faelleAusPlan({ weeks: wochen(addr), mitarbeiter: MA, baustellenAdr: register, unterkuenfte: [], heute: "2026-11-09" })
    .find((f) => f.mitarbeiterName === "Pia Probe");
  it("Kasten sans PLZ + registre complet → la mesure part vers l'adresse du registre", () => {
    expect(fall("Güterbahnhof Karlsruhe")._ziel).toBe("Beispielweg 2, 76137 Karlsruhe");
  });
  it("témoins : Kasten complet d'abord ; sans registre, le Kasten reste", () => {
    expect(fall("Gleisweg 9, 76185 Karlsruhe")._ziel).toBe("Gleisweg 9, 76185 Karlsruhe");
    expect(fall("Güterbahnhof Karlsruhe", {})._ziel).toBe("Güterbahnhof Karlsruhe");
  });
});
