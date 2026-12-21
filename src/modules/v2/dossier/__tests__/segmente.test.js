// V2 · T-A · Segments communs aux alertes : ch. 6.3, 6.7, essai 4 (3.3), 9.4, R10, R44, R45, R22. Données fictives.
import { describe, it, expect } from "vitest";
import { schichtSegment, berlinMinuten } from "../../kern/zeit.js";
import { exposition, gewinn, bereitMinuten, expositionZusammenfassung } from "../segmente.js";
import { vorfaelleBuendeln, vorfallStunden } from "../vorfall.js";

const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");        // lundi 22 Std. → mardi 6 Std., Berlin
const um = (tag, uhr) => berlinMinuten(tag, uhr);
const seg = (a, b) => ({ von: a, bis: b });
const H = 60;

const fraktion = [{ id: "P1", engagementId: "E", segment: NACHT, teilbar: true }];
const ganz = [{ id: "P1", engagementId: "E", segment: NACHT, teilbar: false, team: null }];

describe("6.7 · tableau des heures distinctes (poste de 8 Std. fractionnable)", () => {
  it("deux signalements de logement sur les mêmes 8 Std. → 8 Std. distinctes, gain 8 Std. en levant le logement", () => {
    const s = [{ id: "u1", ursache: "unterkunft", postenId: "P1", segment: NACHT }, { id: "u2", ursache: "unterkunft", postenId: "P1", segment: NACHT }];
    const e = exposition(fraktion, s);
    expect(e.direktMinuten).toBe(8 * H);
    expect(e.jeUrsache).toEqual({ unterkunft: 8 * H });
    expect(gewinn(fraktion, s, { ohneUrsachen: ["unterkunft"] }).gewinn).toBe(8 * H);
  });
  it("deux causes couvrent tout le poste → 8 Std., lever le logement rend 0 Std.", () => {
    const s = [{ id: "u", ursache: "unterkunft", postenId: "P1", segment: NACHT }, { id: "m", ursache: "material", postenId: "P1", segment: NACHT }];
    const e = exposition(fraktion, s);
    expect(e.direktMinuten).toBe(8 * H);
    expect(e.jeUrsache).toEqual({ unterkunft: 8 * H, material: 8 * H });
    expect(gewinn(fraktion, s, { ohneUrsachen: ["unterkunft"] }).gewinn).toBe(0);
  });
  it("logement 22–2, matériel 0–6 → 4 + 6 − 2 = 8 Std., lever le logement rend 2 Std.", () => {
    const s = [{ id: "u", ursache: "unterkunft", postenId: "P1", segment: seg(um("2026-12-14", "22:00"), um("2026-12-15", "02:00")) },
      { id: "m", ursache: "material", postenId: "P1", segment: seg(um("2026-12-15", "00:00"), um("2026-12-15", "06:00")) }];
    const e = exposition(fraktion, s);
    expect(e.jeUrsache).toEqual({ unterkunft: 4 * H, material: 6 * H });
    expect(e.direktMinuten).toBe(8 * H);
    const st = e.jePosten.P1.stuecke;
    expect(st.map((x) => [x.segment.bis - x.segment.von, x.ursachen])).toEqual([[2 * H, ["unterkunft"]], [2 * H, ["material", "unterkunft"]], [4 * H, ["material"]]]);
    expect(gewinn(fraktion, s, { ohneUrsachen: ["unterkunft"] }).gewinn).toBe(2 * H);
  });
  it("affichage : « 8 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind »", () => {
    const s = [{ id: "u", ursache: "unterkunft", postenId: "P1", segment: NACHT }, { id: "m", ursache: "material", postenId: "P1", segment: NACHT }];
    expect(expositionZusammenfassung(ganz, s).text).toBe("8 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind");
  });
});

describe("Essai 4 (3.3) et R44", () => {
  const s2 = [{ id: "u", ursache: "unterkunft", dienst: "Unterkunft", postenId: "P1", segment: NACHT }, { id: "m", ursache: "material", dienst: "Materialwirtschaft", postenId: "P1", segment: NACHT }];
  it("logement et matériel absents : 8 Std. distinctes, 2 blocages, 8 Std. pour chacun des métiers ; un blocage levé laisse 8 Std. exposées", () => {
    const e = exposition(ganz, s2);
    expect(e.direktMinuten).toBe(8 * H);
    expect(e.ursachen).toHaveLength(2);
    expect(e.jeDienst).toEqual({ Unterkunft: 8 * H, Materialwirtschaft: 8 * H });
    expect(exposition(ganz, s2, { ohneUrsachen: ["unterkunft"] }).direktMinuten).toBe(8 * H);
    expect(gewinn(ganz, s2, { ohneUrsachen: ["material"] }).gewinn).toBe(0);
  });
  it("R44 : deux remontées identiques du logement seul → toujours 8 Std., 1 cause", () => {
    const s = [{ id: "u", ursache: "unterkunft", postenId: "P1", segment: NACHT }, { id: "u", ursache: "unterkunft", postenId: "P1", segment: NACHT }, { id: "u-bis", ursache: "unterkunft", postenId: "P1", segment: NACHT }];
    const e = exposition(ganz, s);
    expect(e.direktMinuten).toBe(8 * H);
    expect(e.ursachen).toEqual(["unterkunft"]);
  });
});

describe("R45 · fractionnable puis indivisible", () => {
  const s = [{ id: "a", ursache: "a", postenId: "P1", segment: seg(um("2026-12-14", "22:00"), um("2026-12-15", "02:00")) },
    { id: "b", ursache: "b", postenId: "P1", segment: seg(um("2026-12-15", "00:00"), um("2026-12-15", "06:00")) }];
  it("8 Std. menacées ; lever le premier rend 2 Std. si fractionnable, 0 Std. de service prêt si indivisible", () => {
    expect(exposition(fraktion, s).direktMinuten).toBe(8 * H);
    expect(gewinn(fraktion, s, { ohneUrsachen: ["a"] }).gewinn).toBe(2 * H);
    expect(gewinn(ganz, s, { ohneUrsachen: ["a"] }).gewinn).toBe(0);
    expect(gewinn(ganz, s, { ohneUrsachen: ["a", "b"] }).gewinn).toBe(8 * H);
  });
});

describe("R10 et 6.3 · équipe de 16 Std. (2 postes indivisibles), lit et matériel absents", () => {
  const team = [{ id: "C|R|1", engagementId: "C", team: "C", segment: NACHT }, { id: "C|SI|1", engagementId: "C", team: "C", segment: NACHT }];
  const s = [{ id: "bett", ursache: "bett", team: "C", segment: NACHT }, { id: "funk", ursache: "material", team: "C", segment: NACHT }];
  it("16 Std. exposées ; gain du lit seul 0, du matériel seul 0, des deux 16 Std.", () => {
    expect(exposition(team, s).direktMinuten).toBe(16 * H);
    expect(gewinn(team, s, { ohneUrsachen: ["bett"] })).toEqual({ vorher: 0, nachher: 0, gewinn: 0 });
    expect(gewinn(team, s, { ohneUrsachen: ["material"] })).toEqual({ vorher: 0, nachher: 0, gewinn: 0 });
    expect(gewinn(team, s, { ohneUrsachen: ["bett", "material"] })).toEqual({ vorher: 0, nachher: 16 * H, gewinn: 16 * H });
  });
  it("9.4 : le second lit et un équipement manquent sur C → exposition unique de 16 Std. ; corriger le seul lit ne rend pas l'équipe prête", () => {
    const e = expositionZusammenfassung(team, s);
    expect(e.exposition.direktMinuten).toBe(16 * H);
    expect(e.bestEinzeln).toBe(0);
  });
  it("impact direct et étendu séparés : un signal sur le seul SI étend le blocage à R (équipe indivisible)", () => {
    const e = exposition(team, [{ id: "x", ursache: "si_fehlt", postenId: "C|SI|1", segment: NACHT }]);
    expect(e.direktMinuten).toBe(8 * H);
    expect(e.erweitertMinuten).toBe(16 * H);
    expect(e.jePosten["C|R|1"].nurErweitert).toHaveLength(1);
    expect(bereitMinuten(team, e)).toBe(0);
  });
  it("deux personnes distinctes aux mêmes heures restent deux contributions", () => {
    const e = exposition(team, [{ id: "1", ursache: "u", postenId: "C|R|1", segment: NACHT }, { id: "2", ursache: "u", postenId: "C|SI|1", segment: NACHT }]);
    expect(e.direktMinuten).toBe(16 * H);
  });
});

describe("Signal sans poste certain : compté à part, jamais ajouté", () => {
  it("1 alerte en attente de rapprochement, estimation séparée", () => {
    const e = exposition(fraktion, [{ id: "z", ursache: "u", segment: NACHT }]);
    expect(e.direktMinuten).toBe(0);
    expect(e.offen).toMatchObject({ anzahl: 1, minutenGeschaetzt: 8 * H, geschaetzt: true });
  });
});

describe("R22 · un même incident → un dossier commun, un seul geste par résultat attendu", () => {
  const ereignisse = [
    { id: "f1", quelle: "fakt", vorfallId: "V7", objekte: ["fahrzeug:V-R"], ursache: "fahrer_fehlt", erwartet: "Fahrer bestätigt" },
    { id: "k1", quelle: "kette", vorfallId: "V7", objekte: ["schicht:S1"], ursache: "fahrer_fehlt", erwartet: "Fahrer bestätigt" },
    { id: "r1", quelle: "erinnerung", objekte: ["schicht:S1"], ursache: "fahrer_fehlt", erwartet: "Fahrer bestätigt" },
    { id: "r1", quelle: "erinnerung", objekte: ["schicht:S1"], ursache: "fahrer_fehlt", erwartet: "Fahrer bestätigt" },
  ];
  it("un dossier, trois événements distincts, un geste, deux doublons notés", () => {
    const { dossiers } = vorfaelleBuendeln(ereignisse);
    expect(dossiers).toHaveLength(1);
    expect(dossiers[0].ereignisse.sort()).toEqual(["f1", "k1", "r1"]);
    expect(dossiers[0].quellen).toEqual(["erinnerung", "fakt", "kette"]);
    expect(dossiers[0].gesten).toHaveLength(1);
    expect(dossiers[0].doppelt).toHaveLength(2);
    expect(dossiers[0].zuordnung.find((z) => z.ereignis === "r1").art).toBe("ids_gleich");
  });
  it("même dossier dans l'autre ordre de réception (id stable)", () => {
    const a = vorfaelleBuendeln(ereignisse).dossiers[0].id;
    const b = vorfaelleBuendeln([...ereignisse].reverse()).dossiers[0].id;
    expect(a).toBe(b);
  });
  it("un texte semblable seul ne rattache pas : « zu bestätigen »", () => {
    const r = vorfaelleBuendeln([
      { id: "c1", quelle: "chat", objekte: ["schicht:S1"], ursache: "bett", text: "Bett fehlt in der Unterkunft Nordhaus" },
      { id: "c2", quelle: "formular", objekte: ["schicht:S9"], ursache: "material", text: "Bett fehlt in der Unterkunft Nordhaus" },
    ]);
    expect(r.dossiers).toHaveLength(2);
    expect(r.zuBestaetigen).toHaveLength(1);
  });
  it("deux incidents distincts sur la même vacation gardent deux causes ; heures sur leur union", () => {
    const st = vorfallStunden(ganz, [
      { id: "a", ursache: "bett", vorfall: "V1", postenId: "P1", segment: NACHT },
      { id: "b", ursache: "material", vorfall: "V2", postenId: "P1", segment: seg(um("2026-12-15", "00:00"), um("2026-12-15", "06:00")) },
    ]);
    expect(st.gemeinsamMinuten).toBe(8 * H);
    expect(st.jeVorfall).toEqual({ V1: 8 * H, V2: 6 * H });
    expect(st.ursachen).toEqual(["bett", "material"]);
  });
});
