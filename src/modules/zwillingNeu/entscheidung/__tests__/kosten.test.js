// Les Mehrkosten d'un Weg : la règle de la page du Planspiel, comptée à la main ici. Données inventées.
import { describe, it, expect } from "vitest";
import { rechnerNeu } from "../kosten.js";
import { entscheidungAus } from "../modell.js";
const WELT = { sicht: true, km: [["p1", "Nordhafen", 35], ["p2", "Nordhafen", 45], ["p4", "Fernort", 420]], kmMatrix: [["p3", "Lindenweg", 10]], nacht: [["Fernort", 60, "", null]], tarif: { regel: "tankgeld", verbrauch: 7, preis: 1.8, toleranz: 10, kmSatz: null } };
const REGEL = { km: 400, min: 180, fahrMinuten: (km) => Math.round(km / 50 * 60) };
const s = (id, baustelle, fahrzeug = null) => ({ baustelle, personen: [{ id, name: id }], fahrzeug }), r = (l, w = {}, g = REGEL) => rechnerNeu({ ...WELT, ...w }, g)(l);
describe("Mehrkosten", () => {
  it("un trajet par Schicht, aller et retour, au tarif de l'app", () => { expect(r([s("p1", "Nordhafen"), s("p1", "nordhafen ")])).toMatchObject({ eur: 19.4, unvoll: false, dazu: "2 Fahrten, 140 km · ohne Lohn" }); });   // 70 km × 1,1 × 7/100 × 1,80 = 9,70
  it("loin : un seul trajet et des nuits au dernier prix payé", () => { expect(r([s("p4", "Fernort"), s("p4", "Fernort")])).toMatchObject({ eur: 236.42, dazu: "1 Fahrt, 840 km, 2 Nächte · ohne Lohn" }); });   // 116,42 + 2 × 60
  it("sans trajet connu : la médiane des collègues, dite « geschätzt » ; sans rien, nommé et jamais 0 €", () => {
    expect(r([s("p9", "Nordhafen")]).dazu).toMatch(/80 km geschätzt/);
    expect(r([s("p9", "Lindenweg")])).toMatchObject({ zahl: "nicht gelesen", unvoll: true, dazu: "1 Fahrt · es fehlt: Entfernung für 1 Fahrt · ohne Lohn" });
    expect(r([s("p1", "Nordhafen", { id: "f1", name: "B" })]).zahl).toMatch(/^mindestens 9,70/);
    expect(r([s("p1", "Nordhafen")], { tarif: { ...WELT.tarif, preis: null } })).toMatchObject({ zahl: "nicht gelesen", dazu: "1 Fahrt, 70 km · es fehlt: Kraftstoffpreis · ohne Lohn" });
  });
  it("km-Satz : le montant par kilomètre de l'app", () => { expect(r([s("p3", "Lindenweg")], { tarif: { regel: "km_satz", kmSatz: 0.3 } }).eur).toBe(6); });
  it("sans le droit, ou sans les réglages : pas de calcul", () => { expect(rechnerNeu({ ...WELT, sicht: false }, REGEL)).toBeNull(); expect(rechnerNeu(WELT, null)).toBeNull(); });
  it("le trajet d'un Weg : les mêmes distances ; estimé, c'est dit ; inconnu, jamais 0 km", () => {
    const f = (l) => rechnerNeu(WELT, REGEL).fahrt(l);
    expect(f([s("p1", "Nordhafen"), s("p1", "Nordhafen")])).toBe("35 km, etwa 42 Min.");
    expect(f([s("p9", "Nordhafen")])).toBe("40 km, etwa 48 Min. (geschätzt nach den Kollegen)");
    expect(f([s("p1", "Nordhafen"), s("p9", "Lindenweg")])).toBe("p1: 35 km, etwa 42 Min.; p9: Entfernung nicht bekannt");
    expect(f([s("p9", "Lindenweg")])).toBe("Entfernung nicht bekannt"); expect(f([])).toBe("");
  });
  it("dans le Weg : la distance remplace « nicht gelesen », reste à vérifier ; sans le droit aux montants, rien ne change", () => {
    const o = { titel: "x", gerettet: 7.5, schritte: [{ schichtId: "a", baustelle: "Nordhafen", von: 100, bis: 200, personen: [{ person: "Person A", personId: "p1", funktion: "100 SI", sicher: true, fahrt: "fährt im Teamfahrzeug mit, Fahrzeit nicht gelesen", unterkunft: "kein Bett nötig" }] }] };
    const weg = (kosten) => entscheidungAus({ id: "f", sorte: "Stelle unbesetzt", titel: "t", optionen: [o] }, { jetzt: 0, kosten }).wege[0];
    expect(weg(rechnerNeu(WELT, REGEL))).toMatchObject({ fahrt: "fährt im Teamfahrzeug mit, 35 km, etwa 42 Min.", fahrtOffen: true });
    expect(weg("für dein Profil nicht sichtbar")).toMatchObject({ fahrt: "fährt im Teamfahrzeug mit, Fahrzeit nicht gelesen", fahrtOffen: true });
  });
});
