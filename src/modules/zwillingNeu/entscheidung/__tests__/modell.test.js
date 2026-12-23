import { describe, it, expect } from "vitest";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { wahlLesen } from "../../../planspielFassung/geste/vertrag.js";
import { entscheidungen, entschieden, nachricht, NICHT } from "../modell.js";
import { FAELLE, ENTSCHIEDEN, JETZT, WOCHE } from "./beispiel.js";
const alle = (o = {}) => entscheidungen({ FAELLE, jetzt: JETZT, profil: "einsatzleiter", minuteVon: berlinMinuten, ...o });
const opt = { wochenTag: WOCHE, stand: new Date(JETZT).toISOString(), ruf: "t1" };

describe("Entscheidungen : le même objet que dans le Planspiel", () => {
  it("seulement les Fälle avec un choix ; les miens d'abord", () => {
    expect(alle().offen.map((e) => e.id)).toEqual(["posten-nordhafen", "abgesagt-lindenweg", "tuev-bjo789"]);
    expect(alle({ profil: "fuhrpark" }).offen[0].id).toBe("tuev-bjo789");
  });
  it("un Weg impossible n'est pas offert, sa raison est dite", () => {
    const e = alle().offen[0];
    expect(e.wege.map((w) => w.personen[0].name)).toEqual(["Tom Beispiel", "Mia Muster"]);
    expect(e.raus.map((r) => r.grund)).toEqual(["Udo Gesperrt darf hier nicht arbeiten.", "Es wird keine Stunde gerettet."]);
  });
  it("une Schicht passée ferme tous ses Wege", () => {
    const e = alle({ jetzt: berlinMinuten("2026-12-24", "15:30") * 60000 }).offen.find((x) => x.id === "posten-nordhafen");
    expect(e.wege).toEqual([]); expect(e.ohneWeg.gruende.join()).toMatch(/schon vorbei/); expect(e.vorbei).toBe(true);
  });
  it("« nicht gelesen », jamais 0 ; ce qui manque avant le choix est nommé", () => {
    const [a, b] = alle().offen[0].wege;
    expect([a.fahrzeug, a.fahrt, a.bett, a.kosten]).toEqual(["B-JO 123, fährt Tom Beispiel", "eigene Anreise, 35 Min.", "kein Bett nötig", NICHT]);
    expect([b.fahrt, b.personen[0].offen]).toEqual([NICHT, ["Nachweis Bahnerdung"]]);
    expect(alle().offen[1].wege[0].bett).toBe(NICHT);
  });
  it("la suite si rien n'est fait est celle qui se perd, pas « betroffen »", () => { expect(alle().offen[0].folge.text).toBe("Ohne Ersatz arbeitet das Team nicht vollständig."); });
  it("FAELLE pas lu : null", () => { expect(alle({ FAELLE: null })).toBeNull(); expect(entschieden({ wahlen: null })).toBeNull(); });
});
describe("le choix passe par le même contrat que la page", () => {
  it.each([0, 1])("forme %i lisible par l'app", (i) => {
    const e = alle().offen[i], r = wahlLesen(nachricht(e, e.wege[0], opt));
    expect(r.ok).toBe(true); expect(r.wahl.schichten).toHaveLength(1);
    expect(r.wahl.schichten[0]).toMatchObject([{ id: `${WOCHE}|3|3`, bau: "Nordhafen", personen: [{ name: "Tom Beispiel", id: "p1", funktion: "Bahnerder" }], fahrzeug: { name: "B-JO 123", fahrerId: "p1" } }, { id: `${WOCHE}|5|4`, bau: "Lindenweg", personen: [{ name: "Jan Probe", id: "p3", funktion: "Sicherungsposten" }], fahrzeug: { name: "B-JO 456", fahrer: "Jan Probe" } }][i]);
    if (i === 1) expect(r.wahl.faelltAus).toEqual([{ name: "Eva Probe", id: "p7", von: "2026-12-25", bis: "2026-12-25" }]);
  });
  it("un lit qui manque retient l'envoi du plan", () => {
    const e = alle().offen[0], r = wahlLesen(nachricht(e, e.wege[1], opt));
    expect(r.wahl.offen.find((x) => x.profil === "unterkunft")).toMatchObject({ z: "f", sperrt: true, ids: [`${WOCHE}|3|3`] });
  });
  it("Schicht introuvable : pas de bouton", () => { const e = alle().offen[0], w = { ...e.wege[0], schichten: [{ ...e.wege[0].schichten[0], objekt: null }] }; expect(nachricht(e, w, opt)).toBeNull(); });
});
it("l'issue observée est dite, sinon « noch nicht gemessen »", () => {
  const l = entschieden(ENTSCHIEDEN); expect(l[0].ausgang).toMatch(/8 Std\. weniger/); expect(l[1].ausgang).toBe("noch nicht gemessen"); expect(l[1].grund).toBe("Grund geschützt (Betrag oder Lohn)");
});
