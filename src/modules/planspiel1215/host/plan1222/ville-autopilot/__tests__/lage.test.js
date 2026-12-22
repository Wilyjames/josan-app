//  PLANSPIEL 1222 · K7 — arrêt expliqué (AU-6.9), quatre nombres (AU-3.5), preuve et relance (AU-5.14), cinq niveaux (AU-9.8).
import { describe, it, expect, vi } from "vitest";
import { probe, JETZT, vor } from "./_probe.js";
import { autopilotModell } from "../modell.js";
import { autopilotOrt } from "../schalter.js";
import { fehlerFolgen, istAlt } from "../wache.js";
import { zahlenAus, ZAHLEN, artVon } from "../zahlen.js";
import { naechsteErinnerung, plusWerktage } from "../gerade.js";
import { stufenKarten } from "../stufenKarte.js";
import { treppeModell } from "../treppe.js";
import { bereichSetzen } from "../lesen.js";

const M = (q, o = {}) => autopilotModell(q, { jetzt: JETZT, ort: autopilotOrt("ap.netz"), gelesenAm: JETZT, ...o });
describe("AU-6.9 · darf er weitermachen", () => {
  it("rien à dire : oui, seulement si tout est lu", () => { const w = M(probe()).wache; expect(w.karten).toEqual([]); expect(w.gut).toBe(true); expect(M({ ...probe(), seite: null }).wache.gut).toBe(false); });
  it("deux échecs de suite : dit ; une réussite après : plus rien", () => {
    const f = (zeit, art) => ({ von: "netz", ablauf: "x", was: "w", schritt: null, art, zeit, grund: "g" });
    expect(fehlerFolgen([f(3, "steckt"), f(2, "fehler"), f(1, "getan")])[0].folge).toHaveLength(2); expect(fehlerFolgen([f(3, "getan"), f(2, "steckt"), f(1, "steckt")])).toEqual([]); expect(fehlerFolgen([f(3, "steckt"), f(2, "getan"), f(1, "steckt")])).toEqual([]);
    const k = M(probe({ folge: true })).wache.karten; expect(k).toHaveLength(1); expect(k[0]).toMatchObject({ art: "fehler", bereich: "ablaeufe" }); expect(k[0].titel).toMatch(/3-mal hintereinander/);
  });
  it("le moteur n'est plus passé, les nombres vieillissent, un Bereich est arrêté", () => {
    const q = probe(); q.leitung = { ...q.leitung, letzter_lauf: vor(200) }; expect(M(q).wache.karten[0].art).toBe("steht");
    expect(istAlt(JETZT - 59 * 60000, JETZT)).toBe(false); expect(M(probe(), { gelesenAm: JETZT - 60 * 60000 }).wache).toMatchObject({ alt: true, gut: false });
    const s = probe(); s.seite.bereiche[0] = { bereich: "ablaeufe", stufe: 1, wirksam: 1 }; expect(M(s).wache.gestoppt).toEqual([{ bereich: "ablaeufe", name: "Abläufe & Netz" }]);
  });
  it("arrêter : le geste existant, droit d'abord ; Geld et Lohn jamais", async () => {
    const setzen = vi.fn(async () => ({ vorher: 3 })), porten = { setzen };
    for (const bereich of ["geld", "lohn"]) expect((await bereichSetzen({ bereich, stufe: 1 }, { profil: "chefin", darf: true, porten })).ok).toBe(false);
    expect((await bereichSetzen({ bereich: "ablaeufe", stufe: 1 }, { profil: "chefin", darf: false, porten })).ok).toBe(false); expect((await bereichSetzen({ bereich: "ablaeufe", stufe: 1 }, { profil: "master", darf: true, porten })).ok).toBe(false); expect(setzen).not.toHaveBeenCalled();
    expect(await bereichSetzen({ bereich: "ablaeufe", stufe: 1 }, { profil: "chefin", darf: true, porten })).toEqual({ ok: true, vorher: 3 }); expect(setzen).toHaveBeenCalledWith({ stufe: 1, bereich: "ablaeufe" });
  });
});
describe("AU-3.5 · quatre nombres", () => {
  it("chaque action dans un seul nombre ; rien ne se perd", () => {
    const q = probe(), z = zahlenAus(q, { jetzt: JETZT }), alle = M(q, { ort: autopilotOrt("org.haende") }).S.spuren.filter((s) => s.art !== "hinfaellig"); expect(alle.every(artVon)).toBe(true);
    expect(z.zahlen.map((x) => x.k)).toEqual(ZAHLEN.map((x) => x.k)); expect(z.zahlen.reduce((n, x) => n + x.anzahl, 0)).toBe(alle.length); expect(JSON.stringify(z)).not.toMatch(/GEHEIM|Lohnprüfung/); expect(z.ausnahmen.join(" ")).toMatch(/zum Lohn sind nicht dabei/);
  });
  it("non lu : null ; lu en partie et rien trouvé : null aussi", () => { expect(zahlenAus({}, { jetzt: JETZT }).zahlen.every((x) => x.anzahl === null)).toBe(true); const t = zahlenAus({ ...probe(), netzVerlauf: null, leitung: null }, { jetzt: JETZT, bereich: "ablaeufe" }); expect(t.teil).toBe(true); expect(t.zahlen.every((x) => x.anzahl === null)).toBe(true); });
});
describe("AU-5.14 · la preuve et la relance", () => {
  const V = probe().netzVerlauf, v = { id: "neu", ablauf_id: "ln_anforderung", nr: 2, frist: "2026-12-23" }, e = (o) => ({ aktion: "erinnern", vorgang_id: "neu", palier: 1, zustand: "ausgefuehrt", ...o }), R = (x, w = V, o = {}) => naechsteErinnerung({ ...v, ...x }, w, { heute: "2026-12-22", ...o }).text;
  it("jours ouvrés : ni samedi, ni dimanche, ni férié", () => { expect(plusWerktage("2026-12-18", 1)).toBe("2026-12-21"); expect(plusWerktage("2026-12-24", 1, ["2026-12-25"])).toBe("2026-12-28"); });
  it("la règle du serveur, palier par palier", () => {
    expect(R({})).toBe("zuständige Person, frühestens am 24.12.2026"); expect(R({}, { ...V, aktionen: [e({})] })).toBe("Vertretung, frühestens am 28.12.2026"); expect(R({ frist: "2026-12-10" })).toMatch(/beim nächsten Durchgang/); expect(R({ frist: "2026-12-10" }, V, { steht: true })).toMatch(/sobald der Motor wieder läuft/);
    expect(R({}, { ...V, aktionen: [e({ zustand: "eingespruch" })] })).toMatch(/widersprochen/); expect(R({}, { ...V, aktionen: [e({ palier: 4 })] })).toMatch(/alle wurden erinnert/); expect(R({ frist: null })).toMatch(/keine Frist/); expect(R({}, { ...V, einstellungen: null })).toBe("nicht gelesen");
    expect(R({}, { ...V, eskalation: { "ln_anforderung#2": [{ palier: "leitung", nach_werktagen: 2 }] } })).toBe("Leitung, frühestens am 28.12.2026");
  });
  it("le destinataire est la fonction de l'étape", () => { const g = M(probe()).gerade; expect(g.nachweis.length).toBeGreaterThan(0); expect(g.nachweis[0].von).toBe("LN und Ausgangsrechnung"); expect(g.gleich.length).toBeGreaterThan(0); });
});
it("AU-9.8 · les cinq niveaux : phrase, exemples réels, délai lu, limites, erreur, corrections, arrêt, décision", () => {
  const q = probe(), S = M(q).S, k = stufenKarten(treppeModell(q.autonomie), S, q); expect(k.map((x) => x.n)).toEqual([1, 2, 3, 4, 5]); for (const x of k) { expect(x.satz.length).toBeGreaterThan(5); expect(x.zeilen.map((z) => z[0])).toEqual(["Zeit zum Widersprechen", "Grenzen", "Letzter Fehler", "Korrekturen", "Anhalten", "Höher stellen"]); }
  expect(k[3].zeilen[0][1]).toBe("24 Stunden"); expect(k[1].beispiele).toMatch(/Leistungsnachweis anfordern/); expect(stufenKarten(treppeModell(null), { spuren: null, nichtGelesen: [{ name: "x" }] }, {})[3].zeilen.slice(0, 4).map((z) => z[1])).toEqual(["nicht gelesen", expect.any(String), "nicht gelesen", "nicht gelesen"]);
});
