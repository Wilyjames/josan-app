// OPTIMUM T6 + M.6 — la prévision par gare, contre le réel : des séries dont l'erreur se calcule de tête.
import { describe, it, expect } from "vitest";
import { prognoseJeGare, vorhersagen } from "../prognose.js";
import { plusTage } from "../../../../../v2/kern/zeit.js";

const HEUTE = "2026-12-22", DIESER = "2026-12-21";
const reihe = (nr, werte) => werte.map((stunden, i) => ({ montag: plusTage(DIESER, -7 * (werte.length - i)), glied: nr, stunden }));
const gare = (zeilen, nr) => prognoseJeGare(zeilen, { heute: HEUTE }).gares[nr - 1];

describe("prognose par gare", () => {
  it("série constante : juste, erreur 0, fourchette fermée", () => {
    const g = gare(reihe(2, Array(8).fill(100)), 2);
    expect(g.letzte).toEqual({ montag: "2026-12-14", prognose: 100, ist: 100, fehler: 0, gestern: 100 });
    expect(g.horizonte[0]).toMatchObject({ wert: 100, basis: 8, fehler: 0, geprueft: 7, spanne: { von: 100, bis: 100, geprueft: true }, besser: null });
    expect(g.horizonte[1]).toMatchObject({ wert: 400, wochen: 4, geprueft: 4 });
  });
  it("calculé à la main : 10, 20, 30, 40 → prévu 20, arrivé 40, 20 de plus", () => {
    const g = gare(reihe(3, [10, 20, 30, 40]), 3);
    expect(g.letzte).toMatchObject({ prognose: 20, ist: 40, fehler: 20, gestern: 30 });
    expect(g.horizonte[0]).toMatchObject({ wert: 25, basis: 4, geprueft: 3, fehler: 15, verzerrung: 15, fehlerEinfach: 10, besser: false });   // 10 → 20, 15 → 30, 20 → 40 : 10, 15, 20 daneben   // la règle simple fait mieux : c'est dit
    expect(g.horizonte[0].spanne).toEqual({ von: 10, bis: 40, geprueft: false });
    expect(g.satz).toBe("Gemessen seit 23.11.2026, 4 Wochen. Woche ab 14.12.2026: 20 Std. vorhergesagt, 40 Std. eingetroffen, 20 Std. mehr.");
  });
  it("aucun regard vers l'avenir : changer la fin ne change pas la prévision d'avant", () => {
    const a = gare(reihe(2, [10, 20, 30, 40, 50]), 2), b = gare(reihe(2, [10, 20, 30, 40, 9999]), 2);
    expect(b.letzte.prognose).toBe(a.letzte.prognose);
  });
  it("AU-6.6 : une semaine écrite après coup est masquée dans la relecture, pas dans la prévision d'aujourd'hui", () => {
    const z = reihe(3, [400, 410, 420, 430, 440]).map((x) => ({ ...x, geschrieben_am: `${plusTage(x.montag, 7)}T08:00:00Z` })), spaet = z.map((x) => (x.montag === "2026-12-07" ? { ...x, geschrieben_am: "2026-12-22T09:00:00Z" } : x));
    expect(gare(z, 3).letzte.prognose).toBe(415); expect(gare(spaet, 3).letzte).toMatchObject({ prognose: 410, gestern: 420, ist: 440 });   // 400, 410, 420 : le 07.12 n'était pas encore écrit
    expect(gare(spaet, 3)).toMatchObject({ nachgetragen: 1, eingang: true }); expect(gare(spaet, 3).horizonte[0].wert).toBe(gare(z, 3).horizonte[0].wert); expect(gare(reihe(3, [1, 2, 3]), 3).eingang).toBe(false);
  });
  it("90 jours avec 12 semaines : jamais vérifiable, et la date du premier contrôle est juste", () => {
    const h = gare(reihe(4, Array(12).fill(50)), 4).horizonte[2];
    expect(h).toMatchObject({ key: "90t", wert: 650, geprueft: 0, fehler: null, spanne: { von: 650, bis: 650, geprueft: false } });
    // émise après la 1re semaine lue ; 13 semaines plus tard, elles sont toutes closes
    expect(h.ersterVergleich).toBe(plusTage(plusTage(DIESER, -7 * 11), 7 * 13));
    const spaeter = prognoseJeGare(Array.from({ length: 16 }, (_, i) => ({ montag: plusTage(DIESER, -84 + 7 * i), glied: 4, stunden: 50 })), { heute: h.ersterVergleich });
    expect(spaeter.gares[3].horizonte[2].geprueft).toBe(1);
    const tagVorher = prognoseJeGare(Array.from({ length: 16 }, (_, i) => ({ montag: plusTage(DIESER, -84 + 7 * i), glied: 4, stunden: 50 })), { heute: plusTage(h.ersterVergleich, -1) });
    expect(tagVorher.gares[3].horizonte[2].geprueft).toBe(0);
  });
  it("un trou reste un trou, jamais 0 ; la semaine en cours ne juge rien ; une gare non lue le dit", () => {
    const z = [...reihe(2, [100, null, 100, 100, 100]), { montag: DIESER, glied: 2, stunden: 3 }], r = prognoseJeGare(z, { heute: HEUTE });
    expect(r.gares[1]).toMatchObject({ wochen: 4, letzte: { prognose: 100, ist: 100 } });
    expect(r.gares[4]).toMatchObject({ nr: 5, wochen: 0, horizonte: [], satz: "Verlauf dieses Bahnhofs: nicht gelesen." });
    expect(r.gares[1].horizonte[0].spanne.von).toBe(100);
  });
  it("dès la première semaine : une prévision, sur combien de semaines, et pas de fourchette avant la deuxième", () => {
    const [h7, h30] = gare(reihe(2, [5]), 2).horizonte;
    expect(h7).toMatchObject({ wert: 5, basis: 1, spanne: null, geprueft: 0, satz: "5 Std. erwartet, gestützt auf 1 Woche, noch ohne Spanne. Noch nie prüfbar; erster Vergleich ab 28.12.2026." });
    expect(h30).toMatchObject({ wert: 20, basis: 1, spanne: null }); expect(gare(reihe(2, [5]), 2).letzte).toMatchObject({ prognose: null, ist: 5 });
    expect(gare(reihe(2, [4, 8]), 2).horizonte[0]).toMatchObject({ wert: 6, basis: 2, spanne: { von: 4, bis: 8, geprueft: false }, geprueft: 1, satz: "6 Std. erwartet, gestützt auf 2 Wochen, Spanne 4 bis 8 Std. 1 Mal nachgerechnet, im Mittel 4 Std. daneben; für eine geprüfte Spanne noch zu wenig." });
    expect(gare(reihe(2, Array(12).fill(5)), 2).horizonte[0].basis).toBe(8);
  });
  it("rien, pas lu : deux réponses différentes, jamais une prévision inventée", () => {
    expect(prognoseJeGare([], { heute: HEUTE }).grund).toMatch(/Noch keine abgeschlossene Woche/);
    expect(prognoseJeGare(null, { heute: HEUTE }).grund).toMatch(/nicht gelesen/);
    expect(vorhersagen([])).toBe(null); expect(vorhersagen([null, null])).toBe(null); expect(vorhersagen([null, 7])).toBe(7);
  });
  it("une semaine folle ne tire pas la prévision", () => { expect(gare(reihe(2, [100, 100, 100, 100, 900, 100, 100]), 2).horizonte[0].wert).toBe(100); });
});
