// ============================================================
//  LOT G DU 455 . LES SCENARIOS A A D (OPTIMIERUNG §4.2) ET L INDICATEUR PAR
//  SCHICHT (FAHRGEMEINSCHAFT §20), AU BANC.
//
//  Le sol est le meme que celui de R14 : une distance deterministe par code
//  postal (0,1 km par centaine). Les detours sont calcules a la main plus bas.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  szenarienHinRueck, szenarienFuer, stufenRegeln, SZENARIO_STUFEN, SZENARIO_BUCHSTABEN,
  rueckEintraege, szenarioFakten,
} from "../szenarien.js";
import { schichtFgIndikator, INDIKATOR_ZUSTAND } from "../indikator.js";
import { FG_REGELN_STANDARD } from "../logic.js";

const TAG = "2026-09-07";
const ZIEL = "Worms Hbf";
const ZIEL_ADR = "Bahnhofstr. 1, 67547 Worms";
const PLZ = (a) => { const m = String(a || "").match(/\b(\d{5})\b/); return m ? +m[1] : null; };
const dist = (a, b) => {
  const x = PLZ(a), y = PLZ(b);
  if (x == null || y == null) return null;
  return Math.round(Math.abs(x - y) / 100) / 10;
};
const SCHEIN = { nummer: "B", klasse: "B", gueltigBis: "2030-01-01", privatAuto: true, privatAutoSitze: 5 };

// Le but est a 67547. Anna conduit depuis 40000 (27,5 km du but). Bernd, 36000 : il habite
// au-dela d Anna, detour de 8,0 km (au-dela du reglage strict de 5 km, dans la regle de 15).
// Carlo, 30000 : detour de 20,0 km (au-dela de la regle de 15 km, dans la marche « locker »).
const MA = [
  { id: "ma-anna", name: "Anna", start: "Musterweg 3, 40000 Dortmund" },
  { id: "ma-bernd", name: "Bernd", start: "Hinterhof 9, 36000 Hamm" },
  { id: "ma-carlo", name: "Carlo", start: "Feldweg 1, 30000 Hannover" },
];
const PLAN = (bis = {}) => ([
  { name: "Anna", baustelle: ZIEL, von: "07:00", bis: bis.Anna ?? "16:00", status: "" },
  { name: "Bernd", baustelle: ZIEL, von: "07:00", bis: bis.Bernd ?? "16:00", status: "" },
  { name: "Carlo", baustelle: ZIEL, von: "07:00", bis: bis.Carlo ?? "16:00", status: "" },
]);
const EINGABE = (eintraege = PLAN()) => ({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
  eintraege, mitarbeiter: MA, fuehrerscheine: { "ma-anna": SCHEIN }, dist });

describe("les quatre reglages sont ceux de la maison, multiplies", () => {
  it("le facteur s applique aux seuils REGLES, pas a des chiffres fixes", () => {
    const strikt = stufenRegeln({ umwegMaxKm: 30 }, SZENARIO_STUFEN[0]);
    expect(strikt.umwegMaxKm).toBe(10);
    const gross = stufenRegeln({ umwegMaxKm: 30 }, SZENARIO_STUFEN[3]);
    expect(gross.umwegMaxKm).toBe(120);
    expect(stufenRegeln(null, SZENARIO_STUFEN[1]).umwegMaxKm).toBe(FG_REGELN_STANDARD.umwegMaxKm);
    expect(SZENARIO_BUCHSTABEN).toEqual(["A", "B", "C", "D"]);
  });
});

describe("la hinfahrt : plus on regroupe, moins de voitures, plus de detour", () => {
  const erg = szenarienFuer(EINGABE(), null);

  it("trois decoupages distincts, ranges du plus de voitures (A) au moins (C)", () => {
    expect(erg.szenarien.map((s) => s.id)).toEqual(["A", "B", "C"]);
    expect(erg.szenarien.map((s) => s.fahrzeuge)).toEqual([3, 2, 1]);
    // strictement decroissant : A porte le plus de voitures
    const f = erg.szenarien.map((s) => s.fahrzeuge);
    expect([...f].sort((a, b) => b - a)).toEqual(f);
  });

  it("deux reglages qui donnent le meme decoupage ne font qu un scenario", () => {
    const C = erg.szenarien.find((s) => s.id === "C");
    expect(C.stufen).toEqual(["locker", "gross"]);
  });

  it("le detour grandit avec le regroupement, et il est ESTIME (50 km/h)", () => {
    const [A, B, C] = erg.szenarien;
    expect(A.umwegMaxKm, "personne n est regroupe : pas de detour a dire").toBe(null);
    expect(B.umwegMaxKm).toBe(8);
    expect(C.umwegMaxKm).toBeGreaterThan(B.umwegMaxKm);
    expect(B.umwegMaxMin).toBe(Math.round(8 / 50 * 60));
  });

  it("les kilometres economises viennent de la fonction du module, jamais d une somme devinee", () => {
    const [A, B, C] = erg.szenarien;
    expect(A.kmErsparnis, "sans groupe : pas d economie chiffree").toBe(null);
    expect(B.kmErsparnis).not.toBe(null);
    expect(C.kmErsparnis).not.toBe(null);
    expect(B.kmErsparnis, "118 km chacun seul, 71 km en une voiture").toBe(47);
    expect(B.betrag).toBeGreaterThan(0);
  });

  it("la recommandation est le meilleur dans la regle de la maison ; C la depasse", () => {
    const [A, B, C] = erg.szenarien;
    expect(A.innerhalbRegel).toBe(true);
    expect(B.innerhalbRegel).toBe(true);
    expect(C.innerhalbRegel, "20 km depasse les 15 km regles").toBe(false);
    expect(erg.empfohlen).toBe("B");
    expect(erg.empfehlungGrund).toBe("ok");
  });

  it("chaque scenario nomme ses groupes : qui conduit, qui monte", () => {
    const B = erg.szenarien.find((s) => s.id === "B");
    expect(B.gruppenListe).toEqual([{ fahrer: "Anna", mitfahrer: ["Bernd"], kennzeichen: null, treffpunkt: "" }]);
    expect(B.einzeln, "Carlo n a aucun conducteur possible : il reste seul").toBe(1);
    expect(B.personen).toBe(3);
  });
});

describe("sans distance, on ne recommande pas et on ne somme pas", () => {
  it("un groupe dont UNE distance manque : le scenario rend null, pas une somme partielle", () => {
    const gruppe = (km) => ({ fahrer: { name: "A" }, mitfahrer: [{ name: "B" }], plaetze: 4,
      kmErsparnis: km, liter: km, betrag: km, umwegGesamt: km == null ? null : 3 });
    const voll = szenarioFakten({ vorschlaege: [gruppe(10), gruppe(20)], alleine: [], ohneFahrer: [] });
    expect(voll.kmErsparnis).toBe(30);
    const luecke = szenarioFakten({ vorschlaege: [gruppe(10), gruppe(null)], alleine: [], ohneFahrer: [] });
    expect(luecke.kmErsparnis, "10 km + inconnu n est pas 10 km").toBe(null);
    expect(luecke.umwegMaxKm).toBe(null);
  });

  it("sans aucune economie connue, aucune recommandation", () => {
    const ma = MA.map((m) => (m.id === "ma-anna" ? m : { ...m, start: "Hinterhof 9, Irgendwo" }));
    const erg = szenarienFuer({ ...EINGABE(), mitarbeiter: ma }, null);
    for (const s of erg.szenarien) if (s.gruppen > 0) expect(s.kmErsparnis, s.id).toBe(null);
    expect(erg.empfohlen).toBe(null);
  });

  it("personne a regrouper : on le dit au lieu de comparer", () => {
    const erg = szenarienFuer({ ...EINGABE([{ name: "Anna", baustelle: ZIEL, von: "07:00", status: "" }]) }, null);
    expect(erg.empfehlungGrund).toBe("keine_gruppe");
    expect(erg.empfohlen).toBe(null);
  });
});

describe("aller et retour separes : sur un fait que l on SAIT", () => {
  it("fins identiques : le retour suit l aller", () => {
    const r = szenarienHinRueck(EINGABE(), null);
    expect(r.getrennt).toBe(false);
    expect(r.rueck).toBe(null);
    expect(r.grund).toBe("enden_gleich");
  });

  it("fins qui s ecartent de plus que la tolerance : le retour se calcule a part", () => {
    const r = szenarienHinRueck(EINGABE(PLAN({ Bernd: "18:30" })), null);
    expect(r.getrennt).toBe(true);
    expect(r.grund).toBe("enden_verschieden");
    expect(r.spanneMin).toBe(150);
    expect(r.rueck.szenarien.length).toBeGreaterThan(0);
    // Bernd ne rentre plus avec Anna a 16:00 : plus aucun groupe contenant les deux
    const gruppen = r.rueck.szenarien.flatMap((s) => s.gruppenListe);
    expect(gruppen.some((g) => g.fahrer === "Anna" && g.mitfahrer.includes("Bernd"))).toBe(false);
  });

  it("un homme sans heure de fin est nomme, pas devine", () => {
    const eint = PLAN({ Bernd: "18:30" }).map((e) => (e.name === "Carlo" ? { ...e, bis: "" } : e));
    const r = szenarienHinRueck(EINGABE(eint), null);
    expect(r.ohneEnde).toEqual(["Carlo"]);
    expect(rueckEintraege(eint).eintraege.map((e) => e.name)).toEqual(["Anna", "Bernd"]);
  });

  it("aucune heure de fin : le retour n est pas evalue", () => {
    const eint = PLAN().map((e) => ({ ...e, bis: "" }));
    const r = szenarienHinRueck(EINGABE(eint), null);
    expect(r.grund).toBe("ende_unbekannt");
    expect(r.getrennt).toBe(false);
  });

  it("ce qu on ne peut pas lire est dit non evalue : autre Baustelle, retour Lager, autre passager", () => {
    const r = szenarienHinRueck(EINGABE(), null);
    expect(r.nichtGeprueft).toEqual(["andere Baustelle", "Rückfahrt zum Lager", "anderer Passagier"]);
  });
});

describe("l indicateur par Schicht : prevus, recommandes, potentiel", () => {
  const FG = (o = {}) => ({ datum: TAG, baustelle: ZIEL, status: "Bestätigt",
    fahrer: { name: "Anna" }, mitfahrer: [{ name: "Bernd" }], kmErsparnis: 40, ...o });
  const VS = (o = {}) => ({ datum: TAG, baustelle: ZIEL,
    fahrer: { name: "Carlo" }, mitfahrer: [{ name: "Dora" }, { name: "Egon" }], kmErsparnis: 60, ...o });
  const BASIS = { datumIso: TAG, baustelle: ZIEL, mitarbeiterZahl: 5,
    autoNamen: ["Anna", "Bernd", "Carlo", "Dora", "Egon"] };

  it("personne a la Schicht : pas d indicateur", () => {
    expect(schichtFgIndikator({ ...BASIS, mitarbeiterZahl: 0, fahrgemeinschaften: [], vorschlaege: [] }).zustand)
      .toBe(INDIKATOR_ZUSTAND.KEIN_PLAN);
  });

  it("listes non lues : « nicht gelesen », jamais zero", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: null, vorschlaege: [] });
    expect(i.zustand).toBe(INDIKATOR_ZUSTAND.NICHT_GELESEN);
    expect(i.empfohlen).toBe(null);
    expect(schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [], vorschlaege: null }).zustand)
      .toBe(INDIKATOR_ZUSTAND.NICHT_GELESEN);
  });

  it("lues mais aucun groupe : « noch nicht analysiert », pas « 0 recommandes »", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [], vorschlaege: [] });
    expect(i.zustand).toBe(INDIKATOR_ZUSTAND.KEINE_ANALYSE);
    expect(i.empfohlen).toBe(null);
    expect(i.potenzialKm).toBe(null);
  });

  it("un groupe propose : une voiture liberee par passager qui avait la sienne", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [], vorschlaege: [VS()] });
    expect(i.geplant).toBe(5);
    expect(i.freigesetzt).toBe(2);
    expect(i.empfohlen).toBe(3);
    expect(i.potenzialKm).toBe(60);
    expect(i.vorschlaege).toBe(1);
  });

  it("un passager SANS « mit Auto » ne libere rien", () => {
    const i = schichtFgIndikator({ ...BASIS, autoNamen: ["Carlo", "Dora"],
      fahrgemeinschaften: [], vorschlaege: [VS()] });
    expect(i.geplant).toBe(2);
    expect(i.freigesetzt).toBe(1);
    expect(i.empfohlen).toBe(1);
  });

  it("une distance inconnue rend le potentiel null, pas une somme partielle", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [],
      vorschlaege: [VS(), VS({ fahrer: { name: "Fritz" }, mitfahrer: [{ name: "Gerd" }], kmErsparnis: null })] });
    expect(i.potenzialKm).toBe(null);
    expect(i.potenzialGrund).toBe("distanz");
  });

  it("le confirme est acquis ; le potentiel ne compte que ce qui reste a decider", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [FG()], vorschlaege: [VS()] });
    expect(i.bestaetigt).toBe(1);
    expect(i.bereitsKm).toBe(40);
    expect(i.potenzialKm).toBe(60);
    expect(i.freigesetzt).toBe(3);
  });

  it("un autre jour, une autre Baustelle ou un trajet refuse ne comptent pas", () => {
    const i = schichtFgIndikator({ ...BASIS,
      fahrgemeinschaften: [FG({ datum: "2026-09-08" }), FG({ baustelle: "Speyer" }), FG({ status: "Abgelehnt" })],
      vorschlaege: [VS({ datum: "2026-09-08" })] });
    expect(i.zustand).toBe(INDIKATOR_ZUSTAND.KEINE_ANALYSE);
  });
});
