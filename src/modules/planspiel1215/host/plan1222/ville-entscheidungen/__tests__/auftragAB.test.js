// K10 · AU-6.20 : la même commande dans les deux sens. Données inventées.
import { describe, it, expect, vi } from "vitest";
import { stand, gelesen, PERSONEN } from "./_woche.js";
import { weltMitNachweis, basisRechnen, starttage } from "../auftrag.js";
import { teamKandidaten, teamStart, teamVoll, teamAnTag, antwortA, antwortB, rahmenVon } from "../auftragAB.js";
import { auftragGang } from "../auftragGang.js";
import { auftragBlock } from "../malenAuftrag.js";

const KANN = { "100 SI": [0, 1], "150 SA": [2, 3] }, NORD = ["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]], ID = (i) => PERSONEN[i].id;
const SA = ["Süd", 6, "07:00-15:00", [["150 SA", 3]]];   // les titres 150 ne sont lus que si la fonction est planifiée dans la semaine
const E = (o = {}) => ({ uhr: "07:00-15:00", posten: { 100: 1, 150: 1 }, tage: 1, fest: "2026-12-22", fahrzeug: false, unterkunft: false, ...o });
const TEAM = { 100: [ID(0)], 150: [ID(2)] };
function lage(s, e = E(), team = TEAM) { const h = gelesen(s), welt = weltMitNachweis(h.w.l.welt), basis = basisRechnen(welt); return { h, welt, basis, a: () => antwortA(starttage(h.w, { tage: e.tage, uhr: e.uhr, jetzt: h.jetzt }).map((d) => teamAnTag(h, welt, basis, e, team, d)), e.fest), b: () => antwortB(h, welt, basis, e, e.fest) }; }

describe("A garde l'équipe et cherche les dates", () => {
  it("le jour voulu est pris : première contrainte nommée, date la plus proche, équipe inchangée", () => {
    const a = lage(stand([NORD], KANN)).a(); expect(a.sperre).toMatch(/^Alba Probe \(100 SI\) am Di 22\.12\.2026: arbeitet da schon für einen versprochenen Einsatz \(Nord\)$/); expect(a.termine).not.toContain("Di 22.12.2026"); expect(a.termine).toHaveLength(6);
    expect(a.kleinste).toBe("Beginn Mo 21.12.2026 statt Di 22.12.2026. Das Team bleibt gleich."); expect(a.auchTausch).toContain("Alba Probe durch Bruno Probe ersetzen");
  });
  it("le service déjà promis n'est jamais rouvert ; le repos de 11 Std. bloque aussi", () => {
    const { h, welt, basis } = lage(stand([["Nord", 1, "14:00-22:00", [["100 SI", 0]]], SA], KANN)), x = teamAnTag(h, welt, basis, E(), TEAM, "2026-12-23"); expect(x.geht).toBe(false); expect(x.sperre).toContain("weniger als 11 Std. Ruhe"); expect(x.tausch).toEqual(["Alba Probe durch Bruno Probe ersetzen"]);
  });
  it("aucune date : le plus petit échange qui suffit", () => {
    const L = [...[0, 1, 2, 3, 4, 5, 6].map((t) => [`B${t}`, t, "07:00-15:00", [["100 SI", 0]]]), SA], a = lage(stand(L, KANN)).a(); expect(a.art).toBe("nein"); expect(a.termine).toEqual([]); expect(a.kleinste).toBe("Alba Probe durch Bruno Probe ersetzen, dann geht es am Di 22.12.2026.");
  });
});
describe("B garde la date et cherche les moyens", () => {
  it("d'autres personnes de la maison suffisent : aucun renfort", () => { const b = lage(stand([NORD], KANN)).b(); expect(b.mittel).toEqual([]); expect(b.art).toBe("ja"); expect(b.team[0].posten.map((p) => p.wer).sort()).toEqual(["Bruno Probe", "Dario Probe"]); });
  it("un poste sans personne : la contrainte, un seul renfort, équipe recalculée", () => {
    const b = lage(stand([NORD], { "100 SI": [0], "150 SA": [2, 3] })).b(); expect(b.sperre).toBe("100 SI am Di 22.12.2026: niemand mehr frei"); expect(b.mittel).toEqual(["1 × 100 SI als Verstärkung"]); expect(b.art).toBe("bedingt"); expect(b.team[0].posten.map((p) => p.wer)).toContain("Verstärkung von außen");
  });
  it("le véhicule manque : dit et ajouté", () => {
    const { h, welt: w0 } = lage(stand([NORD], KANN)), welt = { ...w0, fahrzeug: { fahrzeuge: [], belegt: [], quellen: {} } }, b = antwortB(h, welt, basisRechnen(welt), E({ fahrzeug: true }), "2026-12-22"); expect(b.sperre).toContain("Fahrzeug mit Fahrer"); expect(b.mittel).toEqual(["1 Fahrzeug mit Fahrer mieten"]);
  });
});
describe("nature, priorité, statut ; équipe de départ", () => {
  it("vide = nicht hinterlegt ; une commande ferme commence par B, une demande par A ; un lot livré est questionné", () => {
    expect(rahmenVon({}).punkte.join("|").match(/nicht hinterlegt/g)).toHaveLength(3); expect(rahmenVon({ art: "fest" }).zuerst).toBe("B"); expect(rahmenVon({ art: "angefragt" }).zuerst).toBe("A"); expect(rahmenVon({ art: "angefragt", prio: "1" }).zuerst).toBe("B"); expect(rahmenVon({ los: "geliefert" }).punkte[2]).toContain("Nacharbeit");
  });
  it("chacun une seule fois, la fonction rare d'abord", () => { const { h, welt } = lage(stand([NORD], { "100 SI": [0, 1], "150 SA": [0] })), K = teamKandidaten(h, welt, { 100: 1, 150: 1 }), T = teamStart(K, { 100: 1, 150: 1 }); expect(teamVoll(T, { 100: 1, 150: 1 })).toBe(true); expect(teamVoll({ 100: ["x"], 150: ["x"] }, { 100: 1, 150: 1 })).toBe(false); });
});
describe("dans la fiche", () => {
  it("fonction non planifiée cette semaine : titres non lus, dit, jamais « niemand »", () => { const h = gelesen(stand([["Nord", 1, "07:00-15:00", [["100 SI", 0]]]], KANN)), Q = [], g = auftragGang({ holen: () => h, spaeter: (f) => Q.push(f), neu: vi.fn() }); g.sicht(h); g.tat(["mehr", "150"]); g.tat(["rechnen"]); expect(Q).toHaveLength(0); expect(auftragBlock(g.sicht(h), new Set())).toContain("Nachweise dafür nicht gelesen"); });
  it("même commande pour A et B ; changer l'équipe efface le résultat ; rien n'est modifié", () => {
    const s = stand([NORD], KANN), avant = JSON.stringify(s), h = gelesen(s), Q = [], g = auftragGang({ holen: () => h, spaeter: (f) => Q.push(f), neu: vi.fn() }), alles = () => { let n = 0; while (Q.length && n++ < 90) Q.shift()(); };
    g.sicht(h); g.tat(["fest", "2026-12-22"]); g.tat(["art", "fest"]); g.tat(["rechnen"]); alles(); let html = auftragBlock(g.sicht(h), new Set()); expect(html).toContain("Beide Wege rechnen"); expect(html).toContain("Fang mit B an");
    g.tat(["ab"]); alles(); html = auftragBlock(g.sicht(h), new Set()); expect(html).toContain('data-weg="A"'); expect(html).toContain('data-weg="B"'); expect(html).toContain("Wunschtermin Di 22.12.2026"); expect(html).toContain("Das blockiert zuerst"); expect(html).not.toMatch(/undefined|NaN|\[object|probe-ma/); expect(g.A.ab.laeuft).toBe(false);
    const c = Object.keys(g.A.kandidaten)[0], i = g.A.kandidaten[c].findIndex((p) => !g.A.team[c].includes(p.id)); g.tat(["team", c, String(i)]); expect(g.A.ab).toBeNull(); expect(g.A.team[c]).toEqual([g.A.kandidaten[c][i].id]); expect(JSON.stringify(s)).toBe(avant);
  });
});
