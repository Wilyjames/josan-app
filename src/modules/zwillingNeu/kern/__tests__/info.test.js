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
    expect(alt.was).toBe("Der TÜV eines Fahrzeugs ist abgelaufen"); expect(p).toMatchObject({ gruppe: "heute", wen: "XX-UE 101", seit: de(tag(-6)), warum: "Der Termin ist vorbei.", tun: { dran: "Fuhrpark" } }); expect(p.woher).toMatch(/^aus der gemeinsamen Lage, zuerst gemeldet am \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/);
    expect(eins(f("fahrzeug_tuev_laeuft_ab", { frist: tag(3) })).was).toBe("Der TÜV eines Fahrzeugs läuft bald ab"); expect(eins(f("fahrzeug_tuev_laeuft_ab")).was).toBe("Der TÜV eines Fahrzeugs ist fällig");
  });
  it("un sujet protégé ne donne ni nom ni raison", () => { const p = punktVon(eins(f("abwesenheit_offen", { person: "P-1 Probe", ursache: "krank seit gestern" }), "verwaltung"), jetzt); expect(JSON.stringify(p)).not.toMatch(/P-1|krank/); expect(antworten(p).fehlt).toContain("warum"); });
  it("toute la liste de l'exemple : jamais « undefined », jamais une date ISO, jamais un code de profil", () => {
    for (const profil of ["einsatzleiter", "fuhrpark", "chefin", "lohn"]) for (const e of wasLiegtBei({ profil, jetzt, teile: T }).eintraege) { const t = antworten(punktVon(e, jetzt)).antworten.map((a) => a.text).join(" | "); expect(t).not.toMatch(/undefined|null|NaN|\d{4}-\d{2}-\d{2}|\b(einsatzleiter|teamleiter|chefin)\b/); }
  });
  it("les réponses du Planspiel (`lage`) passent d'abord ; ce qu'il dit manquer reste vide, jamais une valeur", () => {
    const e = { id: "a", was: "Stelle unbesetzt", dran: "einsatzleiter", geste: "Wochenplan öffnen", ziel: { view: "plan" }, bis: "heute", warum: "alt", anzahl: 1, quelle: "Planspiel" };
    const p = punktVon({ ...e, lage: { seit: "heute, 05:12 Uhr", bis: "heute, 18:00 Uhr: dann beginnt die Schicht", folge: "8 Std. fallen aus.", quelle: "Wochenplan", jetzt: true } }, jetzt);
    expect(p).toMatchObject({ gruppe: "jetzt", seit: "heute, 05:12 Uhr", bis: "heute, 18:00 Uhr: dann beginnt die Schicht", warum: "alt", folge: "8 Std. fallen aus.", woher: "Wochenplan" });
    const F = { stand: jetzt, faelle: [{ id: "c1", sorte: "Stelle unbesetzt", titel: "Stelle offen", zustand: "offen", zustaendig: "einsatzleiter", fristIso: `${tag(0)}T23:00`, lage: { seit: "Beginn nicht eingetragen", bis: "bis heute, 23:00 Uhr: dann beginnt die Schicht", fehlt: [{ frage: "seit", was: "Beginn" }] } }] };
    const c = wasLiegtBei({ profil: "einsatzleiter", jetzt, teile: { ...T, FAELLE: F } }).eintraege.find((x) => x.ids.includes("c1"));
    expect(c.lage).toMatchObject({ seit: "", bis: "heute, 23:00 Uhr: dann beginnt die Schicht" }); expect(antworten(punktVon(c, jetzt)).fehlt).toContain("seit");
  });
  it("un préavis réuni avec sa chose ne fait pas une deuxième chose : carte et thème disent le même nombre", () => {
    const n = [1, 2, 3], faelle = [...n.map((i) => f("pflicht_vor_einsatz", { id: `pflicht_vor_einsatz:${i}`, baustelle: `Probe ${i}`, tag: tag(0) })), ...n.slice(0, 2).map((i) => f("frist_droht", { id: `frist_droht:${i}`, text: "Frist heute: x", frist: tag(0), quelle: { regel: "pflicht_vor_einsatz", id: `pflicht_vor_einsatz:${i}` } }))];
    const l = wasLiegtBei({ profil: "chefin", jetzt, teile: { FILES: { chefin: { faelle } } } }), k = l.karten.find((e) => /Nachweise fehlen/.test(e.was));
    const g = (e) => punktVon({ id: "x", was: "x", ...e }, jetzt).gruppe; expect([g({ tag: tag(-3) }), g({}), g({ dringend: true }), g({ tag: tag(2) }), g({ tag: tag(20) })]).toEqual(["heute", "spaeter", "heute", "woche", "spaeter"]);
    expect(l.zahlen.offen).toBe(5); expect(k.was).toBe("3 Nachweise fehlen für heute"); expect(l.gruppen.find((g) => g.regel === "pflicht_vor_einsatz").anzahl).toBe(3); expect(punktVon(k, jetzt)).toMatchObject({ anzahl: 3 });
  });
});
