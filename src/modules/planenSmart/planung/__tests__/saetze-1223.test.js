// S6-PLANEN lot 3 — les phrases du concept (§7.4.4, §7.4.6), sur la semaine inventée _welt.js.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { KARTE } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { amStueck } from "../../../../lib/planung/inRuhe.js";
import { wochenVorschlag, zuBestaetigen } from "../../../../lib/planung/wochenVorschlag.js";
import { planWelt } from "./_welt.js";
import { richterBauen } from "../richter.js";
import { freiLauf } from "../useFreiUrteile.js";
import { satzLesen, ART, FRAGE, BEISPIELE, kastenMehrereTage, tauschLauf, tauschGrundText, entfernung, naechstePersonen, warumZeilen, stellenVon, tageIm, datumIm, kwVon, tauschGeht } from "../saetze.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const W = planWelt(), S = (t) => satzLesen(t, { week: W.week, stammdaten: W.sd });

describe("lire", () => {
  it.each([
    ["Fülle die offenen Posten der KW 52", { art: ART.FUELLEN, tage: null, kaesten: null }],
    ["Fülle die offenen Posten am Mittwoch", { art: ART.FUELLEN, tage: [2] }],
    ["Bitte fülle Beispielhausen", { art: ART.FUELLEN, kaesten: [1], baustelle: "Beispielhausen Süd" }],
    ["Such einen Ersatz für Malik am Mittwoch", { art: ART.ERSATZ, person: { name: "Malik Beispiel", id: "ma4" }, tage: [2] }],
    ["Tausche Paula und Malik am Freitag", { art: ART.TAUSCH, a: { name: "Paula Muster" }, b: { name: "Malik Beispiel" }, d: 4 }],
    ["Dupliziere Musterdorf Donnerstag auf Freitag", { art: ART.DUPLIZIEREN, bi: 2, von: 3, nach: [4] }],
    ["Dupliziere Musterdorf Donnerstag auf Freitag und Samstag", { nach: [4, 5] }],
    ["Dupliziere Musterstadt Nord Dienstag auf Mittwoch bis Freitag", { von: 1, nach: [2, 3, 4] }],
    ["Kopiere die Woche 52 auf 53", { art: ART.WOCHE_KOPIEREN }], ["Kopiere die Woche auf die nächste", { art: ART.WOCHE_KOPIEREN }],
    ["Wie weit ist Adel von Beispielhausen?", { art: ART.ENTFERNUNG, person: { id: "ma1" } }],
    ["Wer wohnt am nächsten an Musterdorf?", { art: ART.NAECHSTE, baustelle: { titel: "Musterdorf Ost" } }],
    ["Welche Strecken sind nicht berechnet?", { art: ART.STRECKEN }],
    ["Zurück auf Ausgewogen", { art: ART.STRATEGIE, strategie: "ausgewogen" }], ["Bevorzuge die günstigsten", { strategie: "guenstig" }],
    ["Warum Adel und nicht Stefan?", { art: ART.WARUM, a: { id: "ma1" }, b: { id: "ma2" } }],
    ["Was wäre, wenn Adel nächste Woche krank ist?", { art: ART.WENN, person: { id: "ma1" } }],
  ])("%s", (t, soll) => expect(S(t)).toMatchObject(soll));
  it.each([
    ["Fülle die offenen Posten der KW 42", FRAGE.ANDERE_WOCHE], ["Kopiere die Woche 41 auf 42", FRAGE.ANDERE_WOCHE], ["Kopiere die Woche 52 auf 2", FRAGE.NUR_FOLGEWOCHE],
    ["Such einen Ersatz", FRAGE.PERSON], ["Tausche Adel und Stefan", FRAGE.TAG], ["Tausche Adel am Freitag", FRAGE.ZWEI_PERSONEN], ["Dupliziere Hanau Dienstag auf Mittwoch", FRAGE.BAUSTELLE], ["Dupliziere Musterdorf", FRAGE.ZWEI_TAGE],
  ])("%s → on demande, on ne devine pas", (t, frage) => expect(S(t)).toMatchObject({ art: ART.RUECKFRAGE, frage }));
  it("un nom porté par plusieurs personnes : la liste, pas un choix", () => expect(S("Such einen Ersatz für Muster")).toMatchObject({ art: ART.RUECKFRAGE, auswahl: ["Adel Muster", "Ion Muster", "Paula Muster"] }));
  it("une phrase d'un seul jour reste au lecteur d'hier ; une phrase étrangère n'est pas d'ici", () => { expect(S("Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI")).toBeNull(); expect(S("Guten Morgen")).toBeNull(); });
  it("chaque exemple montré est compris (avec ses noms)", () => {
    const sd = { mitarbeiter: [{ id: "1", name: "Adel Muster" }, { id: "2", name: "Stefan Beispiel" }] }, week = { tag: "KW52-2026", monday: new Date(2026, 11, 21), blocks: [{ titles: ["Hanau", "Hanau", "", "", "", "", ""], addr: "Weg 1", days: [], pers: [] }] };
    for (const b of BEISPIELE) { const r = satzLesen(b, { week, stammdaten: sd }); expect(r, b).toBeTruthy(); expect(r.art, b).not.toBe(ART.RUECKFRAGE); }
  });
  it("une date écrite décide ; une date d'une autre semaine se dit ; le numéro de semaine vient du lundi", () => {
    const week = { tag: "21.12. – 27.12.", monday: "2026-12-21", blocks: [] }, sd = { mitarbeiter: [{ id: "1", name: "Adel Muster" }] };
    expect(kwVon(week)).toBe(52); expect(datumIm("am 24.12.2026", week)).toEqual({ d: 3 }); expect(datumIm("am 24.12.", week)).toEqual({ d: 3 }); expect(datumIm("am Freitag", week)).toBeNull();
    const L = (t) => satzLesen(t, { week, stammdaten: sd });
    expect(L("Such einen Ersatz für Adel am 24.12.2026")).toMatchObject({ art: ART.ERSATZ, tage: [3] });
    expect(L("Such einen Ersatz für Adel am 30.12.2026")).toMatchObject({ art: ART.RUECKFRAGE, frage: FRAGE.ANDERE_WOCHE });
    expect(L("Fülle die KW 52")).toMatchObject({ art: ART.FUELLEN, tage: null }); expect(L("Fülle die offenen Posten")).toMatchObject({ art: ART.FUELLEN, tage: null });
  });
  it("un échange que le juge n'a pas pu juger n'a pas de oui", () => {
    const seiten = [{ ok: true }, { ok: true }];
    expect(tauschGeht({ seiten })).toBe(true); expect(tauschGeht({ seiten, ungeprueft: true })).toBe(false); expect(tauschGeht({ seiten: [{ ok: true }, { ok: false }] })).toBe(false); expect(tauschGeht({ fehlt: "A" })).toBe(false);
  });
  it("les jours", () => { expect(tageIm("Montag bis Freitag")).toEqual([0, 1, 2, 3, 4]); expect(tageIm("Montag, Mittwoch und Freitag")).toEqual([0, 2, 4]); expect(tageIm("Freitag bis Montag")).toEqual([]); });
});
describe("planifier plusieurs jours", () => {
  it("cinq jours, une ligne, l'heure et les postes", () => {
    const r = S("Plane Hanau Nord Montag bis Freitag, 22 bis 6, eine SA und zwei SI"), k = kastenMehrereTage(r);
    expect(r.satz.fehlend).toEqual([]);
    expect(k.titles.slice(0, 6)).toEqual(["Hanau Nord", "Hanau Nord", "Hanau Nord", "Hanau Nord", "Hanau Nord", ""]);
    expect(k.days.map((d) => d.uhrzeit || "").filter(Boolean)).toEqual(Array(5).fill("22:00-06:00"));
    expect(k.pers.map((p) => p.perDay.filter((z) => z.funktion).length)).toEqual([5, 5, 5]);
  });
  it("« Nachtschicht » sans heures : l'heure manque, rien n'est inventé", () => { const r = S("Plane Hanau Montag bis Freitag, Nachtschicht, eine SA"); expect(r.satz.fehlend).toEqual(["uhrzeit"]); expect(kastenMehrereTage(r)).toBeNull(); });
});
describe("« Frei geworden » par le juge", () => {
  it("un poste loin sans lit reste offert ; un poste où la personne est déjà prise ne s'offre plus, avec sa raison", () => {
    const w = planWelt({ betten: 0 }), l = [{ name: "Adel Muster", von: { bi: 0, d: 2 }, vorschlaege: [{ bi: 1, pi: 2, d: 2, funktion: "100 SI", adresse: w.week.blocks[1].addr }, { bi: 0, pi: 0, d: 1, funktion: "100 SI", adresse: w.week.blocks[0].addr }] }];
    const [f] = amStueck(freiLauf(richterBauen({ stand: w.stand, matrix: w.matrix })(w.week), l));
    expect(f.vorschlaege.map((v) => v.bi)).toEqual([1, 0]);
    const d = planWelt(), m = [{ name: "Malik Beispiel", von: { bi: 0, d: 2 }, vorschlaege: [{ bi: 1, pi: 2, d: 2, funktion: "100 SI", adresse: d.week.blocks[1].addr }] }];
    const [g] = amStueck(freiLauf(richterBauen({ stand: d.stand, matrix: d.matrix })(d.week), m)); expect(g.vorschlaege).toEqual([]); expect(g.nicht[0].urteil.gruende[0].text).toBeTruthy();
  });
});
describe("répondre", () => {
  it("la distance, sa source ; absente : dite, jamais 0", () => {
    const B = S("Wie weit ist Adel von Beispielhausen?").baustelle;
    expect(entfernung(W.matrix, { id: "ma1" }, B, W.sd)).toMatchObject({ km: 470, quelle: "Straßenroute", geschaetzt: false });
    expect(entfernung(W.matrix, { id: "ma7" }, B, W.sd)).toEqual({ km: null, grund: "Diese Strecke ist noch nicht berechnet." });
    expect(entfernung(null, { id: "ma1" }, B, W.sd).km).toBeNull();
    expect(naechstePersonen(W.matrix, B, W.sd, 2)).toMatchObject({ liste: [{ name: "Malik Beispiel", km: 430 }, { name: "Stefan Beispiel", km: 455 }], ohne: 1 });
  });
  it("warum l'un et pas l'autre : lu dans le brouillon", () => {
    const v = wochenVorschlag({ week: W.week, ctxFuer: W.ctxFuer, richter: richterBauen({ stand: W.stand, matrix: W.matrix }) }), erste = v.zeilen[0];
    const [z] = warumZeilen(v, { a: { name: erste.vorschlag }, b: { name: erste.alternativen[0].name }, d: 1 });
    expect(z.a.join(" ")).toMatch(/km bis zur Baustelle/); expect(z.b).toMatchObject({ art: "danach", platz: 2 });
  });
  it("la personne remplacée travaille encore le lendemain : sa place de demain reste prise, le remplaçant est jugé ici", () => {
    const w = planWelt(), o = w.week.blocks[1];
    o.titles[3] = "Beispielhausen Süd"; o.days[3] = { uhrzeit: "08:00-16:00", kunde: "Musterbahn" }; o.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Malik Beispiel", maId: "ma4", abgerechnet: "" };
    const kopie = structuredClone(w.week); Object.assign(kopie.blocks[1].pers[0].perDay[2], { gemeldet: "", maId: "" });
    const u = richterBauen({ stand: w.stand, matrix: w.matrix })(kopie).pruefen({ bi: 1, pi: 0, d: 2, funktion: "100 SI", adresse: o.addr }, "Adel Muster");
    expect(u.stand).not.toBe("nicht_moeglich"); expect(u.unterkunft).toBeTruthy();
  });
  it("tausch : chaque côté jugé dans la semaine d'après ; un côté impossible se dit", () => {
    const w = planWelt(), richter = richterBauen({ stand: w.stand, matrix: w.matrix });
    // mercredi : Malik au Süd ; on met Adel au Nord le même jour, à la même heure
    const n = w.week.blocks[0]; n.titles[2] = "Musterstadt Nord"; n.days[2] = { uhrzeit: "08:00-16:00", kunde: "Musterbahn" }; n.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Adel Muster", maId: "ma1", abgerechnet: "" };
    expect(stellenVon(w.week, "Adel Muster", [2])).toHaveLength(1);
    const r = amStueck(tauschLauf({ week: w.week, a: "Adel Muster", b: "Malik Beispiel", d: 2, ctxFuer: w.ctxFuer, stammdaten: w.sd, richter }));
    expect(r.seiten.map((s) => [s.kommt, s.stelle.baustelle, s.ok])).toEqual([["Malik Beispiel", "Musterstadt Nord", true], ["Adel Muster", "Beispielhausen Süd", true]]);
    expect(r.ungeprueft).toBeUndefined(); expect(tauschGeht(r)).toBe(true);
    const blind = amStueck(tauschLauf({ week: w.week, a: "Adel Muster", b: "Malik Beispiel", d: 2, ctxFuer: w.ctxFuer, stammdaten: w.sd, richter: () => null })); expect(blind.ungeprueft).toBe(true); expect(tauschGeht(blind)).toBe(false);   // l'état du plan n'est pas lu
    const eng = planWelt({ betten: 0 }); eng.week.blocks[0] = n; eng.stand.unterkuenfte = [];
    const r2 = amStueck(tauschLauf({ week: eng.week, a: "Adel Muster", b: "Malik Beispiel", d: 2, ctxFuer: eng.ctxFuer, stammdaten: eng.sd, richter: richterBauen({ stand: eng.stand, matrix: eng.matrix }) }));
    expect(r2.seiten[1].ok).toBe(true); expect(zuBestaetigen(r2.seiten[1].fakten)).toContain("Bett noch buchen (470 km)");
    const weg = planWelt(); weg.week.blocks[0] = n; weg.stand.verf.ma1 = { ...weg.stand.verf.ma1, "2026-12-23": "nein" };
    const r3 = amStueck(tauschLauf({ week: weg.week, a: "Adel Muster", b: "Malik Beispiel", d: 2, ctxFuer: weg.ctxFuer, stammdaten: weg.sd, richter: richterBauen({ stand: weg.stand, matrix: weg.matrix }) }));
    expect(r3.seiten[1].ok).toBe(false); expect(tauschGrundText(r3.seiten[1])).toBeTruthy();
    // deux postes de la MÊME Schicht : la personne jugée n'est pas « partie » de la Schicht où elle entre
    const g = planWelt(), sued = g.week.blocks[1].pers[1].perDay[2]; sued.gemeldet = "Paula Muster"; sued.maId = "ma6"; g.week.blocks[1].pers[0].perDay[2].funktion = "150 SA"; g.week.blocks[1].pers[1].perDay[2].funktion = "100 SI";
    const r4 = amStueck(tauschLauf({ week: g.week, a: "Malik Beispiel", b: "Paula Muster", d: 2, ctxFuer: g.ctxFuer, stammdaten: g.sd, richter: richterBauen({ stand: g.stand, matrix: g.matrix }) }));
    expect(r4.seiten.map((s) => [s.kommt, s.ok])).toEqual([["Paula Muster", true], ["Malik Beispiel", true]]); expect(tauschGeht(r4)).toBe(true);
    expect(amStueck(tauschLauf({ week: w.week, a: "Ion Muster", b: "Malik Beispiel", d: 2, ctxFuer: w.ctxFuer, stammdaten: w.sd }))).toEqual({ fehlt: "Ion Muster" });
  });
});
