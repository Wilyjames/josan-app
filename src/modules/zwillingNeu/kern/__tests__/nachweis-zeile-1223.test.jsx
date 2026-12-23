// MA-RECETTE, 23.12.2026 : vier gleiche Zeilen « Nachweis läuft vor einer geplanten Schicht ab », ohne Person, ohne Dokument, und « Warum » sagte « liegt nicht vor ». DONNÉES INVENTÉES.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ALLE_PROFILE } from "../../../../lib/roles.js";
import { BEISPIEL_JETZT as jetzt } from "../beispiel.js";
import { ZnGrosseKarte, ZnListe } from "../Karten.jsx";
import { wasLiegtBei } from "../liste.js";

const LESEN = ["master", "chefin", "verwaltung"], WEG = "Der Nachweis liegt nicht vor. Kein Sperrgrund: für diesen Nachweis und diese Funktion ist keine Sperre eingeschaltet.";
const f = (i, person, dok, r = {}) => ({ id: `nachweis_laeuft_ab:${i}`, regel: "nachweis_laeuft_ab", schwere: "orange", text: "T", ursache: WEG, person, objekte: [dok], baustelle: "Musterstadt Gbf", tag: "2030-01-09", frist: "2030-01-09", stand: "fehlt", ...r });
const karten = (profil, faelle, FAELLE) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle } }, ...(FAELLE ? { FAELLE } : {}) } }).karten;
const zeilen = (k) => renderToStaticMarkup(<ZnListe eintraege={k} oeffnen={() => {}} />).replace(/<[^>]+>/g, "|");

describe("ein Nachweis fehlt oder läuft ab", () => {
  const VIER = [f(1, "Alba Test", "Prüfungsschein A"), f(2, "Alba Test", "Aufenthaltstitel"), f(3, "Zoe Muster", "Prüfungsschein A"), f(4, "Zoe Muster", "Bahnarzt-Untersuchung")];
  it("Verwaltung: vier Zeilen, jede mit Person, Dokument und Ort ; « Warum » sagt dasselbe", () => {
    const k = karten("verwaltung", VIER), z = zeilen(k);
    expect(k.map((e) => `${e.kurz} · ${e.wer}`).sort()).toEqual(["Fehlt: Aufenthaltstitel · Alba Test", "Fehlt: Bahnarzt-Untersuchung · Zoe Muster", "Fehlt: Prüfungsschein A · Alba Test", "Fehlt: Prüfungsschein A · Zoe Muster"]);
    for (const e of k) { expect(z).toContain(e.kurz); expect(z).toContain(`${e.wer} · Musterstadt Gbf`); expect(e.warum).toMatch(/liegt nicht vor/); expect(`${e.was} ${e.folge}`).not.toMatch(/läuft|Ab dann/); const b = renderToStaticMarkup(<ZnGrosseKarte eintrag={e} tun={() => {}} />); expect(b).toContain(e.kurz); expect(b).toContain(e.wer); expect(b).toContain("Musterstadt Gbf"); }
    expect(z).toContain("Musterstadt Gbf");
  });
  it("alle Profile: nur der Name der Untersuchung ist verdeckt, die Person und die anderen Dokumente bleiben", () => {
    const alle = (p, faelle) => { const r = wasLiegtBei({ profil: p, jetzt, teile: { FILES: { [p]: { faelle } } } }); return [...r.eintraege, ...r.danach]; };
    for (const p of ALLE_PROFILE.filter((x) => x !== "mitarbeiter")) { const l = alle(p, VIER); expect([p, JSON.stringify(l).includes("Bahnarzt")]).toEqual([p, LESEN.includes(p)]); expect([p, l.map((e) => `${e.wer}, ${e.kurz}`).filter((k) => /Zoe|Aufenthaltstitel/.test(k)).sort()]).toEqual([p, ["Alba Test, Fehlt: Aufenthaltstitel", LESEN.includes(p) ? "Zoe Muster, Fehlt: Bahnarzt-Untersuchung" : "Zoe Muster, Nachweis fehlt", "Zoe Muster, Fehlt: Prüfungsschein A"].sort()]); }
  });
  it("läuft ab, abgelaufen, unbekannt, ohne Dokumentnamen: jedes mit seinem Wort", () => {
    const eins = (r, d = "Schein A") => karten("verwaltung", [f(1, "Alba Test", d, r)])[0];
    const pf = (r) => eins({ id: "pflicht_vor_einsatz:9", regel: "pflicht_vor_einsatz", stand: "abgelaufen", ...r }).kurz; expect(pf()).toBe("Läuft ab: Schein A"); expect(pf({ frist: "2030-01-01" })).toBe("Abgelaufen: Schein A");
    expect(eins({ stand: "abgelaufen" }).kurz).toBe("Läuft ab: Schein A"); expect(eins({ stand: "abgelaufen", frist: "2030-01-01" })).toMatchObject({ kurz: "Abgelaufen: Schein A", was: "Ein Nachweis ist abgelaufen, eine Schicht ist geplant" });
    expect(eins({ stand: "unbekannt" }).kurz).toBe("Gültigkeit unbekannt: Schein A"); expect(eins({}, "Alba Test")).toMatchObject({ kurz: "Nachweis fehlt", wer: "Alba Test" });
  });
  it("der berechnete Fall nennt auch die Person", () => {
    const F = [{ id: "nachweis-1", sorte: "Nachweis abgelaufen", titel: "Abgelaufen: Schein B", was: "Seit gestern.", person: "Alba Test", baustelle: "Musterstadt Gbf", fristIso: "2030-01-09T07:00", zustaendig: "verwaltung", zustand: "offen", gesten: [] }];
    expect(karten("verwaltung", [], F).map((e) => [e.was, e.wer])).toEqual([["Abgelaufen: Schein B", "Alba Test"]]);
  });
});
