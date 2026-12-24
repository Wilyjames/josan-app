import { describe, it, expect } from "vitest";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { wahlLesen } from "../../../planspielFassung/geste/vertrag.js";
import { entscheidungen, entschieden, nachricht, NICHT, lueckenVon } from "../modell.js";
import { FAELLE, ENTSCHIEDEN, JETZT, WOCHE } from "./beispiel.js";
const alle = (o = {}) => entscheidungen({ FAELLE, jetzt: JETZT, profil: "einsatzleiter", minuteVon: berlinMinuten, ...o });
const fall = (i) => alle().offen.find((e) => e.id === ["posten-nordhafen", "abgesagt-lindenweg"][i]);
const opt = { wochenTag: WOCHE, stand: new Date(JETZT).toISOString(), ruf: "t1" };

describe("Entscheidungen : le même objet que dans le Planspiel", () => {
  it("seulement les Fälle avec un choix ; ce qui coûte une Schicht d'abord, puis l'échéance la plus proche, même sans Weg", () => {
    expect(alle().offen.map((e) => e.id)).toEqual(["posten-nordhafen", "abgesagt-lindenweg", "tuev-bjo789"]);   // une Schicht en jeu passe devant une échéance plus proche
    const W = { schritte: [{}] }, tage = { faelle: [{ id: "a", sorte: "Antrag offen", titel: "ohne Uhr", fristIso: "2026-12-24", optionen: [W] }, { id: "b", sorte: "Antrag offen", titel: "früher", fristIso: "2026-12-24T07:00", optionen: [W] }, { id: "c", sorte: "Antrag offen", titel: "ohne Frist", optionen: [W] }, { id: "d", sorte: "Tankbeleg fehlt", optionen: [{ titel: "An den Tankbeleg erinnern", ziel: "/?x" }], ohneOption: { text: "nicht gelesen" } }] };
    expect(alle({ FAELLE: tage }).offen.map((e) => e.id)).toEqual(["b", "a", "c"]);
  });
  it("le jour de l'échéance n'est pas dit deux fois ; pas lu n'est pas « kein Weg »", () => {
    const e = (x) => alle({ FAELLE: { faelle: [{ id: "a", sorte: "TÜV abgelaufen", titel: "Ein Helfer fehlt am 24.12.2026", frist: "24.12.2026, 07:00 Uhr", fristIso: "2026-12-24T07:00", ...x }] } }).offen[0];
    expect(e({ ohneOption: { text: "nicht gelesen", gruende: [] } })).toMatchObject({ titel: "Ein Helfer fehlt", ohneWeg: { text: "Die Wege sind nicht gelesen." } });
    expect(e({ frist: "25.12.2026", ohneOption: { text: "Kein Vorschlag", gruende: ["Kein Fahrzeug frei"] } })).toMatchObject({ titel: "Ein Helfer fehlt am 24.12.2026", ohneWeg: { gruende: ["Kein Fahrzeug frei"] } });
  });
  it("TÜV : avec un autre véhicule possible, le premier bouton va l'inscrire ; sans, il reste celui de l'app", () => {
    const W = { titel: "1 Fahrzeug wechselt", gerettet: 8, schritte: [{ objekt: "schicht:3-3", bis: 9e9, text: "Fahrzeug", fahrzeug: "B-JO 456", fahrzeugId: "f2" }] }, f = (optionen) => alle({ FAELLE: { faelle: [{ id: "a", sorte: "TÜV abgelaufen", titel: "x", optionen, gesten: [{ name: "Neues TÜV-Datum eintragen", ziel: "/?ort=y" }] }] } }).offen[0];
    expect([f([W]).ziele[0].name, f([]).ziele[0].name, f([W]).wege[0].titel]).toEqual(["Anderes Fahrzeug zuordnen", "Neues TÜV-Datum eintragen", "B-JO 456 nehmen"]);
  });
  it("cas de véhicule : un Weg sans véhicule nommé n'est pas une solution ; « nicht gelesen » seulement si le parc n'est pas lu", () => {
    const f = (x) => alle({ FAELLE: { faelle: [{ id: "a", sorte: "TÜV abgelaufen", titel: "x", gesten: [{ name: "Neues TÜV-Datum eintragen", ziel: "/?ort=y" }], optionen: [{ titel: "1 Person springt ein", gerettet: 8, schritte: [{ schichtId: "a|1|1", bis: 9e9, text: "Mia Muster als Helfer einteilen", person: "Mia Muster", personId: "m" }], ...x }] }] } }).offen[0];
    expect(f({ fahrzeugeBis: "28.12.2026" })).toMatchObject({ wege: [], ohneWeg: { text: "Kein freies Fahrzeug bis 28.12.2026." }, ziele: [{ name: "Neues TÜV-Datum eintragen" }] });
    expect(f({ fahrzeugeBis: null }).ohneWeg.text).toBe("Fahrzeug nicht gelesen."); expect(f({ titel: "B-JO 456 zuordnen" }).wege[0].titel).toBe("B-JO 456 zuordnen");
  });
  it("Vertretung pas lue : dit, jamais un autre décideur affirmé", () => { const e = (offen) => alle({ dran: new Map([["tuev-bjo789", { profil: "fuhrpark", fuer: null, offen }]]) }).offen.find((x) => x.id === "tuev-bjo789").profilName; expect([e("Abwesenheit für dieses Profil nicht sichtbar"), e("Vertretung nicht gelesen"), e(null)]).toEqual(["Fuhrpark (Vertretung nicht gelesen)", "Fuhrpark (Vertretung nicht gelesen)", "Fuhrpark"]); });
  it("un Weg sans obstacle passe avant un Weg sans lit, même s'il sauve moins", () => {
    const S = (n, extra) => ({ titel: "Neu einteilen", gerettet: n, schritte: [{ schichtId: "a|1|1", von: 1, bis: 9e9, text: "x", personen: [{ person: `P${n}`, personId: `p${n}`, sicher: true, fahrt: "10 min", unterkunft: "Bett frei", ...extra }] }] });
    const e = alle({ FAELLE: { faelle: [{ id: "a", sorte: "Stelle unbesetzt", titel: "x", optionen: [S(45, { unterkunft: "kein Bett frei: Unterkunft suchen" }), S(30, { sicher: false }), S(8, {})] }] } }).offen[0];
    expect(e.wege.map((w) => [w.gerettet, w.bedingung])).toEqual([[8, ""], [30, "Noch zu klären: Zusage."], [45, "Nur, wenn ein Bett gefunden wird."]]);
  });
  it("une Vertretung est dite", () => { const e = alle({ profil: "material", dran: new Map([["tuev-bjo789", { profil: "material", fuer: "fuhrpark" }]]) }).offen.find((x) => x.id === "tuev-bjo789"); expect([e.profilName, e.meine]).toEqual(["Material (vertritt Fuhrpark)", true]); });
  it("un Weg impossible n'est pas offert, sa raison est dite", () => {
    const e = fall(0);
    expect(e.wege.map((w) => w.personen[0].name)).toEqual(["Tom Beispiel", "Mia Muster"]);
    expect(e.raus.map((r) => r.grund)).toEqual(["Udo Gesperrt darf hier nicht arbeiten.", "Es wird keine Stunde gerettet."]);
  });
  it("une Schicht passée ferme tous ses Wege", () => {
    const e = alle({ jetzt: berlinMinuten("2026-12-24", "15:30") * 60000 }).offen.find((x) => x.id === "posten-nordhafen");
    expect(e.wege).toEqual([]); expect(e.ohneWeg.gruende.join()).toMatch(/schon vorbei/); expect(e.vorbei).toBe(true);
  });
  it("« nicht gelesen », jamais 0 ; ce qui manque avant le choix est nommé", () => {
    const [a, b] = fall(0).wege;
    expect([a.fahrzeug, a.fahrt, a.bett, a.kosten]).toEqual(["B-JO 123, fährt Tom Beispiel", "eigene Anreise, 35 Min.", "kein Bett nötig", NICHT]);
    expect([b.fahrt, b.personen[0].offen]).toEqual([NICHT, ["Nachweis Bahnerdung"]]);
    expect(fall(1).wege[0].bett).toBe(NICHT);
  });
  it("la suite si rien n'est fait est celle qui se perd, pas « betroffen »", () => { expect(fall(0).folge.text).toMatch(/Team nicht vollständig$/); });
  it("FAELLE pas lu : null", () => { expect(alle({ FAELLE: null })).toBeNull(); expect(entschieden({ wahlen: null })).toBeNull(); });
});
describe("le choix passe par le même contrat que la page", () => {
  it.each([0, 1])("forme %i lisible par l'app", (i) => {
    const e = fall(i), r = wahlLesen(nachricht(e, e.wege[0], opt));
    expect(r.ok).toBe(true); expect(r.wahl.schichten).toHaveLength(1);
    expect(r.wahl.schichten[0]).toMatchObject([{ id: `${WOCHE}|3|3`, bau: "Nordhafen", personen: [{ name: "Tom Beispiel", id: "p1", funktion: "Bahnerder" }], fahrzeug: { name: "B-JO 123", fahrerId: "p1" } }, { id: `${WOCHE}|5|4`, bau: "Lindenweg", personen: [{ name: "Jan Probe", id: "p3", funktion: "Sicherungsposten" }], fahrzeug: { name: "B-JO 456", fahrer: "Jan Probe" } }][i]);
    if (i === 1) expect(r.wahl.faelltAus).toEqual([{ name: "Eva Probe", id: "p7", von: "2026-12-25", bis: "2026-12-25" }]);
  });
  it("un lit qui manque est marqué « avant l'envoi »", () => {
    const e = fall(0), r = wahlLesen(nachricht(e, e.wege[1], opt));
    expect(r.wahl.offen.find((x) => x.profil === "unterkunft")).toMatchObject({ z: "f", vorSenden: true, ids: [`${WOCHE}|3|3`] });
  });
  it("une Schicht d'une autre semaine garde son propre identifiant", () => { const e = fall(0), w = { ...e.wege[0], schichten: [{ ...e.wege[0].schichten[0], objekt: null, id: "28.12-03.01.27|2|1" }] }; expect(wahlLesen(nachricht(e, w, opt)).wahl.schichten[0]).toMatchObject({ weekTag: "28.12-03.01.27", block: 2, tag: 1 }); });
  it("Schicht introuvable : pas de bouton", () => { const e = fall(0), w = { ...e.wege[0], schichten: [{ ...e.wege[0].schichten[0], objekt: null }] }; expect(nachricht(e, w, opt)).toBeNull(); });
});
it("l'issue observée est dite, sinon « noch nicht gemessen »", () => {
  const l = entschieden(ENTSCHIEDEN); expect(l[0].ausgang).toMatch(/8 Std\. weniger/); expect(l[1].ausgang).toBe("noch nicht gemessen"); expect(l[1].grund).toBe("Grund geschützt (Betrag oder Lohn)");
});
it("was bei « Entschieden » nicht gelesen ist, steht mit seinem Grund da", () => {
  expect(lueckenVon(null)).toEqual([]); expect(lueckenVon({ wahlen: [], nichtGelesen: [] })).toEqual([]);
  expect(lueckenVon({ nichtGelesen: [{ was: "A", weil: "für dein Profil nur zum Teil sichtbar" }, { was: "B", weil: "nicht gelesen" }, { was: "C", weil: "für dein Profil nur zum Teil sichtbar" }, { was: "A", weil: "für dein Profil nur zum Teil sichtbar" }] })).toEqual(["A, C: für dein Profil nur zum Teil sichtbar", "B: nicht gelesen"]);
});
