// Les sept réponses d'une carte (INFO-STANDARD) : ce que la liste sait, rien d'inventé, rien de protégé. Monde inventé (kern/beispiel.js).
import { describe, it, expect } from "vitest";
import { wasLiegtBei } from "../liste.js";
import { punktVon } from "../info.js";
import { antworten } from "../../../gemeinsam/info/info.js";
import { BEISPIEL_JETZT as jetzt, BEISPIEL_TEILE as T } from "../beispiel.js";

const f = (regel, o = {}) => ({ id: `${regel}:x`, regel, schwere: "orange", text: "Titel", ...o }), eins = (x, profil = "fuhrpark") => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle: [x] } } } }).eintraege[0], heute = new Date(jetzt).toISOString().slice(0, 10), tag = (n) => new Date(Date.parse(`${heute}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), de = (t) => t.split("-").reverse().join(".");
describe("les sept réponses", () => {
  it("TÜV : dépassé « ist abgelaufen », seit … ; à venir « läuft bald ab » ; sans date « ist fällig »", () => {
    const alt = eins(f("fahrzeug_tuev_laeuft_ab", { frist: tag(-6), person: null, baustelle: "XX-UE 101", ursache: "Der Termin ist vorbei.", beleg: { zeit: `${tag(-5)}T08:00:00Z` } })), p = punktVon(alt, jetzt);
    expect(alt.was).toBe("Der TÜV eines Fahrzeugs ist abgelaufen"); expect(p).toMatchObject({ gruppe: "jetzt", wen: "XX-UE 101", seit: de(tag(-6)), warum: "Der Termin ist vorbei.", tun: { dran: "Fuhrpark" } }); expect(p.woher).toMatch(/^aus der gemeinsamen Lage, zuerst gemeldet am \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/);
    expect(eins(f("fahrzeug_tuev_laeuft_ab", { frist: tag(3) })).was).toBe("Der TÜV eines Fahrzeugs läuft bald ab"); expect(eins(f("fahrzeug_tuev_laeuft_ab")).was).toBe("Der TÜV eines Fahrzeugs ist fällig");
  });
  it("un sujet protégé ne donne ni nom ni raison", () => { const p = punktVon(eins(f("abwesenheit_offen", { person: "P-1 Probe", ursache: "krank seit gestern" }), "verwaltung"), jetzt); expect(JSON.stringify(p)).not.toMatch(/P-1|krank/); expect(antworten(p).fehlt).toContain("warum"); });
  it("toute la liste de l'exemple : jamais « undefined », jamais une date ISO, jamais un code de profil", () => {
    for (const profil of ["einsatzleiter", "fuhrpark", "chefin", "lohn"]) for (const e of wasLiegtBei({ profil, jetzt, teile: T }).eintraege) { const t = antworten(punktVon(e, jetzt)).antworten.map((a) => a.text).join(" | "); expect(t).not.toMatch(/undefined|null|NaN|\d{4}-\d{2}-\d{2}|\b(einsatzleiter|teamleiter|chefin)\b/); }
  });
});
