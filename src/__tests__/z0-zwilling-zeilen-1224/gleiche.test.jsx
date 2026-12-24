// Z0 · 24.12.2026 (trouvé par JUMEAU-2) — Einsatzleitung : « Nachweis fehlt · Do 24.12. · <Person> · <Baustelle> » deux fois, mot pour mot : deux pièces médicales
//  dont le nom est caché à ce profil. Une ligne, « 2 Nachweise fehlen », la personne ; les deux faits restent dedans. DONNÉES INVENTÉES.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BEISPIEL_JETZT as jetzt } from "../../modules/zwillingNeu/kern/beispiel.js";
import { ZnListe } from "../../modules/zwillingNeu/kern/Karten.jsx";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";

const f = (i, person, dok, r = {}) => ({ id: `nachweis_laeuft_ab:${i}`, regel: "nachweis_laeuft_ab", schwere: "orange", text: "T", ursache: "Der Nachweis liegt nicht vor.", person, objekte: [dok], baustelle: "Musterstadt Gbf", tag: "2030-01-09", frist: "2030-01-09", stand: "fehlt", ...r });
const alle = (profil, faelle) => { const r = wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle } } } }); return [...r.karten, ...r.danach.filter((e) => !r.karten.includes(e))]; };
const zeilen = (k) => renderToStaticMarkup(<ZnListe eintraege={k} oeffnen={() => {}} />).replace(/<[^>]+>/g, "|");
const ZWEI = [f(1, "Alba Test", "Bahnarzt-Untersuchung"), f(2, "Alba Test", "Psychologische Eignung"), f(3, "Zoe Muster", "Bahnarzt-Untersuchung"), f(4, "Alba Test", "Prüfungsschein A")];

describe("deux lignes mot pour mot identiques deviennent une ligne avec le nombre", () => {
  it("Einsatzleitung : « 2 Nachweise fehlen » pour la personne, les deux faits dedans ; l'autre personne et la pièce nommée restent à part", () => {
    const k = alle("einsatzleiter", ZWEI), kurz = k.map((e) => `${e.kurz} · ${e.wer}`).sort();
    expect(kurz).toEqual(["2 Nachweise fehlen · Alba Test", "Fehlt: Prüfungsschein A · Alba Test", "Nachweis fehlt · Zoe Muster"]);
    const zwei = k.find((e) => e.kurz === "2 Nachweise fehlen");
    expect(zwei.ids.length).toBe(2); expect(zwei.anzahl).toBe(2);
    const z = zeilen(k); expect(z).toContain("2 Nachweise fehlen"); expect(z).not.toMatch(/Bahnarzt|Psycholog/);
    expect(new Set(k.map((e) => `${e.kurz}|${e.wer}|${e.wo}|${e.tag}`)).size).toBe(k.length);   // plus aucune ligne dite deux fois
  });
  it("Verwaltung (elle lit les noms) : chaque pièce garde sa ligne et son nom", () => {
    expect(alle("verwaltung", ZWEI).map((e) => e.kurz).sort()).toEqual(["Fehlt: Bahnarzt-Untersuchung", "Fehlt: Bahnarzt-Untersuchung", "Fehlt: Prüfungsschein A", "Fehlt: Psychologische Eignung"]);
  });
  it("un autre jour ou un autre endroit : pas réuni", () => {
    const k = alle("einsatzleiter", [f(1, "Alba Test", "Bahnarzt-Untersuchung"), f(2, "Alba Test", "Psychologische Eignung", { tag: "2030-01-10", frist: "2030-01-10" }), f(3, "Alba Test", "Sehtest", { baustelle: "Probeheim Strecke" })]);
    expect(k.map((e) => e.kurz)).toEqual(["Nachweis fehlt", "Nachweis fehlt", "Nachweis fehlt"]);
  });
});
