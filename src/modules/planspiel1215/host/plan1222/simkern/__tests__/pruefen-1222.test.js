// SIMKERN 1222 — la vérification finale commune (audit §6 ; AU-2.3, 6.2, 6.17–6.19, 6.23, 7.3), sur des semaines comptées à la main. Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze } from "../../../../../fuhrpark/logic.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { endpruefung, platzPruefen } from "../pruefen.js";
import { voll, stand, bloecke, kasten, KARTE, TAG, MO, DI, MI, DO, FR, SUED, WEST, materialWerkzeuge } from "./_woche.js";

const AN = { ...KARTE, "fix:v2_fahrer_echt_1219": "an" };
beforeAll(() => { _readFromFuerBank(AN); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const E = (s = voll(), tag = MO, uhr = "05:00") => ({ stand: s, heute: tag, jetzt: berlinMinuten(tag, uhr) });
const SI = [{ funktion: "SIPO", anzahl: 1 }];
const neu = (baustelle, mehr = {}) => ({ baustelle, tage: [FR], von: "08:00", bis: "16:00", posten: SI, personIds: ["p5"], fahrzeug: false, naechte: false, material: false, ...mehr });

describe("deux chantiers, une seule personne ou une seule voiture (6.2)", () => {
  it("chacun seul : possible ; ensemble : refusés tous les deux, avec le nom de l'autre", () => {
    expect([endpruefung(E(), { neu: [neu("A")] }).stand, endpruefung(E(), { neu: [neu("B")] }).stand]).toEqual(["moeglich", "moeglich"]);
    const r = endpruefung(E(), { neu: [neu("A"), neu("B")] });
    expect([r.stand, r.konflikte.map((k) => [k.art, k.id]), r.je.map((x) => x.stand)]).toEqual(["keine", [["person", "p5"]], ["keine", "keine"]]);
    expect(r.je[0].hindernis).toBe("Eine Person ist zur gleichen Zeit auch für „B“ vorgesehen.");
  });
  it("deux personnes différentes : possible ; pas le même jour : possible ; moins de 11 Std. de repos : refusé", () => {
    expect(endpruefung(E(), { neu: [neu("A"), neu("B", { personIds: ["p7"] })] }).stand).toBe("moeglich");
    expect(endpruefung(E(), { neu: [neu("A"), neu("B", { tage: [DO] })] }).stand).toBe("moeglich");
    expect(endpruefung(E(), { neu: [neu("A"), neu("B", { von: "20:00", bis: "23:00" })] }).je[0].hindernis).toMatch(/Ruhezeit von 11 Std/);
  });
  it("un jour déjà passé n'est pas une solution : dit, avec la date", () => {
    const r = endpruefung(E(voll(), DO), { neu: [neu("A", { tage: [MI] })] });
    expect([r.stand, r.satz]).toEqual(["keine", "So geht es nicht: 1 von 1 Schicht hält nicht. Zuerst: „A“, Der 23.12.2026 ist schon vorbei: bitte einen späteren Tag wählen."]);
  });
  it("la même voiture : seules possibles, ensemble refusées ; deux voitures : possible", () => {
    const a = neu("A", { fahrzeug: undefined, fahrzeugId: "F2", fahrerId: "p5" }), b = neu("B", { personIds: ["p3"], fahrzeug: undefined, fahrzeugId: "F2", fahrerId: "p3" });
    expect([endpruefung(E(), { neu: [a] }).stand, endpruefung(E(), { neu: [b] }).stand]).toEqual(["moeglich", "moeglich"]);
    const r = endpruefung(E(), { neu: [a, b] });
    expect([r.stand, r.konflikte.map((k) => [k.art, k.id])]).toEqual(["keine", [["fahrzeug", "F2"]]]);
    expect(endpruefung(E(), { neu: [a, { ...b, fahrzeugId: "F1" }] }).stand).toBe("moeglich");
  });
  it("la voiture que l'équipe d'une Schicht du plan tient déjà n'est pas libre (Süd, F1, mercredi)", () => {
    const r = endpruefung(E(), { neu: [neu("A", { tage: [MI], fahrzeug: undefined, fahrzeugId: "F1", fahrerId: "p5" })] });
    expect([r.stand, r.konflikte.map((k) => [k.art, k.schichtIds.includes(SUED)])]).toEqual(["keine", [["fahrzeug", true]]]);
  });
  it("une personne déjà au plan ce jour-là : refusée, et la Schicht existante est nommée", () => {
    const r = endpruefung(E(), { neu: [neu("A", { tage: [DO], von: "06:00", bis: "14:00", personIds: ["p1"] })] });
    expect([r.stand, r.konflikte[0].schichtIds.includes(WEST)]).toEqual(["keine", true]);
  });
});
describe("un besoin non saisi est à vérifier, jamais « nicht nötig » (6.23)", () => {
  it("fahrzeug, lit et matériel non dits : possible sous réserve, les trois nommés ; dits inutiles : possible", () => {
    const r = endpruefung(E(), { neu: [neu("A", { fahrzeug: undefined, naechte: undefined, material: undefined })] });
    expect([r.stand, r.je[0].bedingungen]).toEqual(["vorbehalt", ["Fahrzeug: kein Bedarf eingetragen, bitte prüfen", "Unterkunft: kein Bedarf eingetragen, bitte prüfen", "Material: kein Bedarf eingetragen, bitte prüfen"]]);
  });
  it("source non lue : « nicht gelesen », pas « kein Bedarf »", () => {
    const r = endpruefung(E(stand()), { neu: [neu("A", { fahrzeug: true, naechte: undefined, material: undefined })] });
    expect(r.je[0].bedingungen.join("|")).toMatch(/Fahrzeug nicht gelesen.*Unterkunft nicht gelesen.*Material nicht gelesen/); expect(r.stand).not.toBe("moeglich");
  });
  it("commande incomplète : « Angabe fehlt », ce qui manque est nommé", () => {
    const r = endpruefung(E(), { neu: [{ baustelle: "A", tage: [FR], personIds: ["p5"] }] });
    expect([r.stand, r.satz]).toEqual(["angabe", "Es fehlt: Uhrzeit, Funktionen und Anzahl."]);
  });
  it("un renfort supposé tient la place mais reste une condition", () => {
    const s = voll({ blocks: [...bloecke(), kasten("Ost", [[4, "08:00-16:00"]], [["SIPO", null]], SI)] });
    const r = endpruefung(E(s), { besetzung: [{ schichtId: `${TAG}|3|4`, personId: "extern:x:100:0", funktion: "100" }] });
    expect([r.stand, r.je[0].bedingungen[0]]).toEqual(["vorbehalt", "1 Verstärkung ist nur angenommen, noch niemand hat zugesagt"]);
  });
  it("sans titre pour la fonction, malade, ou place sans personne : refusé avec la raison", () => {
    const s = voll({ blocks: [...bloecke(), kasten("Ost", [[4, "08:00-16:00"]], [["SIPO", null]], SI)] }), auf = (personId, mehr = {}) => endpruefung(E(s), { besetzung: [{ schichtId: `${TAG}|3|4`, personId, funktion: "SIPO" }], ...mehr });
    expect([auf("p5").stand, auf("p6").stand, auf("p5", { ereignisse: [{ art: "krank", personId: "p5", von: FR, bis: FR }] }).stand]).toEqual(["vorbehalt", "keine", "keine"]);
    expect(endpruefung(E(), { neu: [neu("A", { personIds: [] })] }).je[0].hindernis).toMatch(/1 × 100 SI nicht besetzt/);
  });
  it("l'état reçu n'est pas touché, et deux vérifications de suite donnent la même chose", () => {
    const e = E(), t = JSON.stringify(e), v = { neu: [neu("A", { fahrzeugId: "F1", fahrerId: "p5" }), neu("B")] }, a = JSON.stringify(endpruefung(e, v));
    endpruefung(e, { neu: [neu("C", { tage: [MI], fahrzeugId: "F1" })] });
    expect([JSON.stringify(e) === t, JSON.stringify(endpruefung(e, v)) === a]).toEqual([true, true]);
  });
});
it("essayer une voiture sur une Schicht du plan ne la lui laisse pas : la vérification d'après repart du plan lu", () => {
  const e = E(voll({ blocks: [...bloecke(), kasten("Ost", [[4, "08:00-16:00"]], [["SIPO", null]], SI)] })), v = { besetzung: [{ schichtId: `${TAG}|3|4`, personId: "p5", funktion: "100" }] }, vor = JSON.stringify(endpruefung(e, v));
  expect(vor).toMatch(/Fahrzeug: kein Bedarf eingetragen/);
  endpruefung(e, { ...v, fahrzeuge: [{ schichtId: `${TAG}|3|4`, fahrzeugId: "F2", fahrerId: "p5" }] });
  expect(JSON.stringify(endpruefung(e, v))).toBe(vor);
});
describe("la place vide (2.3, 7.3, 6.19)", () => {
  const OST = `${TAG}|3|4`, mit = (mehr = {}) => voll({ blocks: [...bloecke(), kasten("Ost", [[4, "08:00-16:00"]], [["SIPO", null]], SI)], ...mehr });
  const weg = (l) => l.map((id) => ({ id, typ: "urlaub", status: "genehmigt", mitarbeiterId: id, maId: id, von: MO, bis: "2026-12-27" }));
  it("quelqu'un peut : possible sous réserve, avec ce qu'il faut clarifier ; les candidats disent pourquoi oui et pourquoi non", () => {
    const r = platzPruefen(E(mit()), OST);
    expect([r.stand, r.wort, r.kandidaten.length]).toEqual(["vorbehalt", "möglich unter Vorbehalt", 7]);
    const je = Object.fromEntries(r.kandidaten.map((k) => [k.personId, k]));
    expect([je.p5.stand !== "ausgeschlossen", je.p6.stand, je.p6.gruende.length > 0, je.p5.gruende.length > 0]).toEqual([true, "ausgeschlossen", true, true]);
  });
  it("personne : « keine Lösung », avec la raison ; recherche coupée : « Suche abgebrochen », jamais « keine »", () => {
    const niemand = mit({ antraege: weg(["p1", "p3", "p5", "p7"]) });
    expect([platzPruefen(E(niemand), OST).stand, platzPruefen(E(mit()), OST, { grenzeKnoten: 1 }).stand]).toEqual(["keine", "abgebrochen"]);
    expect(platzPruefen(E(niemand), OST).satz).toMatch(/Niemand in der Firma/);
  });
  it("ce qui manque est dit : case inconnue, Stammdaten non lues, place déjà tenue, Schicht finie", () => {
    const f = (e, id) => { const r = platzPruefen(e, id); return [r.stand, r.satz]; };
    expect(f(E(mit()), "KW99-2026|0|0")).toEqual(["angabe", "Diese Schicht steht nicht im gelesenen Plan."]);
    expect(f(E({ ...mit(), sd: null }), OST)[0]).toBe("angabe");
    expect(f(E(mit()), SUED)[0]).toBe("besetzt");
    expect(f(E(mit(), "2026-12-26"), OST)).toEqual(["keine", "Diese Schicht ist schon vorbei."]);
    expect(f({ stand: null, heute: MO }, OST)).toEqual(["angabe", "Der Wochenplan ist nicht gelesen."]);
  });
  it("joignable, libre selon le plan, a promis, affecté : quatre faits séparés", () => {
    const s = mit(); s.sd = { mitarbeiter: s.sd.mitarbeiter.map((m) => (m.id === "p5" ? { ...m, tel: "0000" } : m)) };
    const k = Object.fromEntries(platzPruefen(E(s), OST).kandidaten.map((x) => [x.personId, [x.erreichbar, x.frei, x.gemeldet, x.zugesagt, x.eingeteilt]]));
    expect([k.p5, k.p7]).toEqual([[true, true, true, false, false], [false, true, true, false, false]]);
    const d = mit(); d.weeks[0].blocks.push(kasten("Extra", [[4, "10:00-18:00"]], [["SIPO", "p7"]], SI));
    expect(platzPruefen(E(d), OST).kandidaten.find((x) => x.personId === "p7")).toMatchObject({ frei: false, stand: "ausgeschlossen" });
  });
});
void DI;
