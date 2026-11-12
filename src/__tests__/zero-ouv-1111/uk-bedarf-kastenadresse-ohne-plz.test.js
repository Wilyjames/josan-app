// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Unterkunft › Bedarf dit « ? Adresse fehlt — prüfen · fehlt: PLZ/Ort der Baustelle » alors que les Baustellen-Adressen du même module portent l'adresse complète — à verdir par la correction dans src/modules/unterkunft/ukBedarf.js:127
//
//  Parcours 039 (Disposition · profil Unterkunft, téléphone 390×844), monde de banc :
//  Unterkunft › 📍 Baustellen-Adressen : « Karlsruhe Gbf · Beispielweg 2 · 76137 ·
//  Karlsruhe » (et « 4/5 Adressen vollständig »). Unterkunft › 🛏 Bedarf, KW 46 :
//  « 📍 Güterbahnhof Karlsruhe … Dorian Hellmann … ? Adresse fehlt — prüfen · fehlt:
//  PLZ/Ort der Baustelle », pour les trois personnes du chantier.
//  Cause : l'adresse libre du Kasten (« Güterbahnhof Karlsruhe », sans PLZ) passe
//  DEVANT l'adresse du registre dès qu'elle n'est pas vide, même incomplète :
//  `adresseLage(p.kastenAdr || baustellenAdresse(...))`. Le registre dit pourtant
//  de lui-même : « Eine Adresse je Baustelle, für die ganze App: Unterkunft … lesen
//  sie hier. » Attendu : une adresse de Kasten COMPLÈTE garde la priorité ; sinon
//  le registre complet ; sinon ce qu'on a.
//  Banc de COMPORTEMENT : la vraie fonction `ukBedarf`. DONNÉES ERFUNDEN.
import { describe, it, expect } from "vitest";
import { ukBedarf } from "../../modules/unterkunft/ukBedarf.js";

const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen, addr, tage = [0, 1]) => ({ addr, titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
const KW46 = { jahr: 2026, kw: 46 };
const wochen = (addr) => [{ tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [block("Probe Gbf", ["Pia Probe"], addr)] }];
const MA = [{ id: "p1", name: "Pia Probe", start: "Fernstr. 2, 10115 Berlin" }];
const REGISTER = { "Probe Gbf": "Beispielweg 2, 76137 Karlsruhe" };
const person = (addr, register = REGISTER) => ukBedarf({ kw: KW46, weeks: wochen(addr), unterkuenfte: [], mitarbeiter: MA, baustellenAdr: register }).personen[0];

describe("parcours 039 · Unterkunft-Bedarf : l'adresse complète du registre ne se perd pas derrière un Treffpunkt", () => {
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
