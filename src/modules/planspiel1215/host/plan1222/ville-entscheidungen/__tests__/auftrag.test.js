// K10 · « Einen Auftrag annehmen » : en plus de la semaine, personne compté deux fois, réponse, date, conditions.
import { describe, it, expect, vi } from "vitest";
import { stand, gelesen } from "./_woche.js";
import { funktionenDerWoche, teamVorschlag, starttage, startPruefen, antwortAn, weltMitNachweis, basisRechnen } from "../auftrag.js";
import { auftragGang } from "../auftragGang.js";
import { auftragBlock } from "../malenAuftrag.js";

const KANN = { "100 SI": [0, 1], "150 SA": [2, 3] };
const NORD = ["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]];
const E = (o = {}) => ({ uhr: "07:00-15:00", posten: { 100: 1, 150: 1 }, tage: 1, fest: null, fahrzeug: false, unterkunft: false, frist: null, ...o });
function rechne(s, eingabe) {
  const h = gelesen(s), welt = weltMitNachweis(h.w.l.welt), basis = basisRechnen(welt), tage = eingabe.fest ? [eingabe.fest] : starttage(h.w, { tage: eingabe.tage, uhr: eingabe.uhr, jetzt: h.jetzt });
  return { h, S: tage.map((d) => startPruefen(h, welt, basis, eingabe, d)) };
}

describe("le calcul", () => {
  it("propose l'équipe habituelle et les fonctions de la semaine", () => {
    const h = gelesen(stand([NORD, ["West", 2, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]]], KANN));
    expect(teamVorschlag(h.w.l)).toEqual({ 100: 1, 150: 1 }); expect(funktionenDerWoche(h.w.l).map((f) => [f.code, f.anzahl])).toEqual([["100", 2], ["150", 2]]);
  });
  it("en plus : la personne déjà promise le même jour n'est pas reprise", () => {
    const { S } = rechne(stand([NORD], KANN), E({ fest: "2026-12-22" })), wer = S[0].team[0].posten.map((p) => p.wer);
    expect(S[0].zustand).not.toBe("nicht_moeglich"); expect(wer).toHaveLength(2); expect(wer).not.toContain("Alba Probe"); expect(wer).not.toContain("Cleo Probe"); expect(new Set(wer).size).toBe(2);
  });
  it("impossible : dit la fonction qui manque, la condition nomme le renfort", () => {
    const { h, S } = rechne(stand([NORD], KANN), E({ fest: "2026-12-22", posten: { 100: 2 } })), r = antwortAn(S, E({ fest: "2026-12-22", posten: { 100: 2 } }), h);
    expect(r.art).toBe("nein"); expect(r.wort).toBe("So nicht zusagen"); expect(S[0].fehlt).toHaveLength(1); expect(r.bedingungen[0]).toMatch(/^Verstärkung: .*Di 22\.12\.2026/); expect(r.satz).toContain("Di 22.12.2026");
  });
  it("sans titre enregistré, personne n'est promis", () => {
    const { S } = rechne(stand([NORD], { "100 SI": [0], "150 SA": [2, 3] }), E({ fest: "2026-12-22" }));
    expect(S[0].zustand).toBe("nicht_moeglich"); expect(S[0].team[0].posten.find((p) => p.code === "100").wer).toBeNull();
  });
  it("les jours passés et les séjours qui débordent ne sont pas proposés", () => {
    const h = gelesen(stand([NORD], KANN)); expect(starttage(h.w, { tage: 5, uhr: "07:00-15:00", jetzt: h.jetzt })).toEqual(["2026-12-21", "2026-12-22", "2026-12-23"]);
    expect(starttage(h.w, { tage: 5, uhr: "07:00-15:00", jetzt: h.jetzt + 600 })).toEqual(["2026-12-22", "2026-12-23"]);
  });
  it("véhicule non lu, logement et date deviennent des conditions ; jamais un oui sec", () => {
    const e = E({ fahrzeug: true, unterkunft: true, frist: "2026-12-22", fest: "2026-12-24", tage: 2 }), { h, S } = rechne(stand([NORD], KANN), e), r = antwortAn(S, e, h);
    expect(r.art).toBe("bedingt"); expect(r.bedingungen.join("|")).toMatch(/Fahrzeug: nicht gelesen/); expect(r.bedingungen.join("|")).toMatch(/Unterkunft für 2 Personen und 2 Nächte/); expect(r.frist).toContain("Antwort an den Kunden bis Di 22.12.2026"); expect(r.gewissheit.wort).not.toBe("");
  });
});
describe("le déroulé", () => {
  const gang = (s = stand([NORD], KANN)) => { const L = [], h = gelesen(s), neu = vi.fn(), g = auftragGang({ holen: () => h, spaeter: (f) => L.push(f), neu }); const alles = () => { let n = 0; while (L.length && n++ < 60) L.shift()(); return n; }; return { g, h, L, neu, alles }; };
  it("un départ par tour ; le résultat suit la saisie ; rien n'est modifié", () => {
    const s = stand([NORD], KANN), avant = JSON.stringify(s), { g, h, L, alles } = gang(s);
    expect(auftragBlock(g.sicht(h), new Set())).toContain("Durchrechnen"); g.tat(["rechnen"]); expect(L).toHaveLength(1); expect(alles()).toBe(7);
    const html = auftragBlock(g.sicht(h), new Set()); expect(html).toContain("Antwort an den Kunden"); expect(html).toContain("Es ist nichts gebucht"); expect(html).not.toMatch(/undefined|NaN|\[object|ma-\d/);
    g.tat(["mehr", "100"]); expect(g.A.antwort).toBeNull(); alles(); expect(g.A.eingabe.posten[100]).toBe(2); expect(g.A.antwort).not.toBeNull(); expect(JSON.stringify(s)).toBe(avant);
  });
  it("une saisie changée pendant le calcul annule l'ancien ; une équipe vide ne se calcule pas", () => {
    const { g, h, L, alles } = gang(); g.sicht(h); g.tat(["rechnen"]); g.tat(["uhr", "2200-0600"]); expect(g.A.eingabe.uhr).toBe("22:00-06:00"); alles(); expect(g.A.antwort).toBeNull();
    g.tat(["weniger", "100"]); g.tat(["weniger", "150"]); g.tat(["rechnen"]); expect(L).toHaveLength(0); expect(auftragBlock(g.sicht(h), new Set())).toContain("mindestens eine Person");
  });
});
