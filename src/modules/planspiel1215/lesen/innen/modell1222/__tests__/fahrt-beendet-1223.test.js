// K9 · 23.12.2026 — une Fahrgemeinschaft « Beendet » compte pour une Schicht PASSÉE (le trajet reste dans l'histoire), jamais pour une Schicht
// en cours ou à venir (plus personne ne roule), ni quand elle n'était qu'un Vorschlag. « Heute » = mercredi 16.12.2026.
import { describe, expect, it } from "vitest";
import { objektVon } from "../einsatzWoche.js";
import { fahrtRegel } from "../fahrtRegel1223.js";
import { modell, QUELLEN } from "./_szene.js";
import { planVorschlaege, fgAnalyse, fgAktualitaet } from "../../../../../fahrgemeinschaft/logic.js";

const g = (status, x = {}) => ["2026-12-14", "2026-12-16", "2026-12-17"].map((datum) => ({ id: `g-${datum}`, datum, baustelle: "Bahnhof Musterstadt", fahrer: { maId: "m1" }, mitfahrer: [{ maId: "m2" }], fahrzeugId: "f4", status, ...x }));
const lesen = async (fahrgemeinschaft) => { const M = await modell({ quellen: { ...QUELLEN, fahrgemeinschaft: { fahrten: [], ...fahrgemeinschaft } } }); return [0, 2, 3].map((d) => objektVon(M, `schicht:0-${d}`).bedingungen.find((b) => b.key === "fahrt").zustand); };

describe("Fahrgemeinschaft « Beendet »", () => {
  it("passée : comptée ; en cours et à venir : non", async () => {
    expect(await lesen({ fahrgemeinschaften: g("Beendet"), vorschlaege: [] })).toEqual(["ja", "kein", "kein"]);
  });
  it("« Bestätigt » compte partout, « Abgelehnt » nulle part", async () => {
    expect(await lesen({ fahrgemeinschaften: g("Bestätigt"), vorschlaege: [] })).toEqual(["ja", "ja", "ja"]);
    expect(await lesen({ fahrgemeinschaften: g("Abgelehnt"), vorschlaege: [] })).toEqual(["kein", "kein", "kein"]);
  });
  it("un Vorschlag terminé n'a jamais roulé ; d'autres personnes : pas cette Schicht ; un autre chantier, passée : à vérifier", async () => {
    expect(await lesen({ fahrgemeinschaften: [], vorschlaege: g("Beendet") })).toEqual(["kein", "kein", "kein"]);
    expect(await lesen({ fahrgemeinschaften: g("Beendet", { baustelle: "Brücke Testtal" }), vorschlaege: [] })).toEqual(["offen", "kein", "kein"]);
    expect(await lesen({ fahrgemeinschaften: g("Beendet", { fahrer: { maId: "m8" }, mitfahrer: [] }), vorschlaege: [] })).toEqual(["kein", "kein", "kein"]);
  });
  it("la règle commune des deux maisons : terminée, elle ne compte que pour une Schicht passée de la même Baustelle ; « Auto » reste", () => {
    const r = fahrtRegel({ fahrgemeinschaften: g("Beendet"), fahrten: [], autos: [{ ma: "m1", datum: "2026-12-17" }] }), wo = "Bahnhof Musterstadt";
    expect([r("m1", "2026-12-14", { vorbei: true, baustelle: wo }), r("m1", "2026-12-14", { vorbei: true, baustelle: "Brücke Testtal" }), r("m1", "2026-12-16", { vorbei: false, baustelle: wo }), r("m1", "2026-12-17", { vorbei: false, baustelle: wo })]).toEqual(["fahrt", "pruefen", null, "auto"]);
  });
});

// K3 · une Fahrt est écrite, mais sa Baustelle n'est pas celle de la Schicht : ni réglé, ni « ohne Fahrt ».
describe("« Fahrt da, Baustelle prüfen »", () => {
  const wo = "Bahnhof Musterstadt", T = "2026-12-14", r = (status, baustelle, vorbei = true, x = {}) => fahrtRegel({ fahrgemeinschaften: status ? [{ id: "g", datum: T, baustelle, status, fahrer: { maId: "m1" }, mitfahrer: [] }] : [], fahrten: [], ...x })("m1", T, { vorbei, baustelle: wo });
  it("terminée, même nom à la casse et aux espaces près : comptée", () => { for (const b of [wo, "bahnhof  musterstadt", " BAHNHOF Musterstadt "]) expect(r("Beendet", b), b).toBe("fahrt"); });
  it("terminée, Baustelle vide ou écrite autrement : prüfen ; avant la fin de la Schicht : rien", () => {
    for (const b of ["Musterstadt Bf", "Bahnhof Musterstadt, Gleis 3", "Bahnhof-Musterstadt", "Musterstadt Bahnhof", "", null]) expect([b, r("Beendet", b), r("Beendet", b, false)]).toEqual([b, "pruefen", null]);
  });
  it("confirmée vers une autre Baustelle, ou sans Baustelle : prüfen, passée ou à venir ; « Problem » : rien", () => {
    for (const v of [true, false]) expect([r("Bestätigt", wo, v), r("Bestätigt", "Brücke Testtal", v), r("Bestätigt", "", v), r("Problem", wo, v), r("Problem", "Brücke Testtal", v)]).toEqual(["fahrt", "pruefen", "pruefen", null, null]);
  });
  it("écrite à la main : la même règle ; la bonne Fahrt l'emporte, « Auto » passe avant le doute et reste sans Baustelle", () => {
    const h = (baustelle) => ({ id: "h", datum: T, baustelle, fahrerId: "m1", mitfahrer: [] }), autos = [{ ma: "m1", datum: T }];
    expect([r(null, null, false, { fahrten: [h("Brücke Testtal")] }), r("Bestätigt", "Brücke Testtal", false, { fahrten: [h(wo)] }), r("Bestätigt", "Brücke Testtal", false, { autos }), r("Bestätigt", wo, false, { autos })]).toEqual(["pruefen", "fahrt", "auto", "fahrt"]);
  });
});

// K3 · ce que l'app écrit elle-même : une seule Baustelle par trajet, même quand il en sert plusieurs. Les cas viennent des vraies fonctions du module.
describe("un trajet juste, dont la Baustelle écrite n'est pas celle de la Schicht", () => {
  const T = "2026-12-14", A = "Bahnhof Musterstadt", B = "Brücke Testtal", P = (ma, baustelle) => ({ ma, datum: T, baustelle }), hand = (x = {}) => ({ id: "h", datum: T, baustelle: A, zielOrt: A, fahrerId: "m1", mitfahrer: [{ maId: "m2" }], ...x });
  const r = ({ fg = [], fahrten = [], plan = [] }, ma, baustelle) => fahrtRegel({ fahrgemeinschaften: fg, fahrten, autos: [], plan })(ma, T, { baustelle });
  it("« Nicht optimiert » réunit deux Baustellen proches et n'écrit que la première : la Fahrt vaut pour tous à bord", () => {
    const weeks = [{ id: "w", monday: T, blocks: [["m1", "Alba Test", A], ["m2", "Bruno Test", B]].map(([maId, gemeldet, t]) => ({ titles: [t, "", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d ? "" : "07:00-15:00", status: "" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d ? {} : { maId, gemeldet, funktion: "100 SI" })) }] })) }];
    const v = planVorschlaege({ weeks, datumIso: T, fahrten: [], baustellenAdr: { [A]: "Teststraße 1, 12345 Musterstadt", [B]: "Teststraße 9, 12345 Musterstadt" }, mitarbeiter: [{ id: "m1", name: "Alba Test", start: "Weg 1, 12345 Musterstadt" }, { id: "m2", name: "Bruno Test", start: "Weg 2, 12345 Musterstadt" }] });
    expect(v.map((x) => x.baustellen)).toEqual([[A, B]]);
    const f = hand({ baustelle: v[0].baustellen[0] }), plan = [P("m1", A), P("m2", B)];   // comme fahrtAusVorschlag
    expect([r({ fahrten: [f], plan }, "m1", A), r({ fahrten: [f], plan }, "m2", B)]).toEqual(["fahrt", "fahrt"]);
  });
  it("le Ziel écrit à part dans « Neue Fahrt » compte comme la Baustelle", () => { expect(r({ fahrten: [hand({ baustelle: "Treffpunkt Nord", zielOrt: B })] }, "m1", B)).toBe("fahrt"); });
  it("deux Baustellen le même jour : l'app n'accorde qu'un trajet, il vaut pour les deux, à la main comme en Fahrgemeinschaft", () => {
    const g1 = { id: "g", datum: T, baustelle: A, status: "Bestätigt", fahrer: { maId: "m1" }, mitfahrer: [{ maId: "m2" }] }, plan = [P("m1", A), P("m1", B), P("m2", A)];
    expect([r({ fg: [g1], plan }, "m1", A), r({ fg: [g1], plan }, "m1", B), r({ fahrten: [hand()], plan }, "m1", B)]).toEqual(["fahrt", "fahrt", "fahrt"]);
    const e = fgAnalyse({ datum: T, baustelle: B, eintraege: [{ name: "Alba Test", baustelle: B, von: "12:00" }], mitarbeiter: [{ id: "m1", name: "Alba Test" }], fahrten: [hand()] }); expect(e.bereitsUnterwegs.map((x) => x.maId)).toEqual(["m1"]);
  });
  it("le doute reste : personne à bord n'est prévu à la Baustelle écrite ; ou une Fahrgemeinschaft, calculée pour une seule Baustelle, dont la personne a changé de Baustelle", () => {
    expect(r({ fahrten: [hand({ baustelle: "Halle Alt", zielOrt: "Halle Alt" })], plan: [P("m1", B), P("m2", B)] }, "m1", B)).toBe("pruefen");
    const g1 = { id: "g", datum: T, baustelle: A, status: "Bestätigt", fahrer: { maId: "m1", name: "Alba Test" }, mitfahrer: [{ maId: "m2", name: "Bruno Test" }] };
    expect(r({ fg: [g1], plan: [P("m1", A), P("m2", B)] }, "m2", B)).toBe("pruefen");
    expect(fgAktualitaet(g1, { eintraege: [{ maId: "m1", name: "Alba Test", baustelle: A }, { maId: "m2", name: "Bruno Test", baustelle: B }] }).map((x) => x.typ)).toEqual(["passagier_offen"]);   // l'app le dit aussi
  });
});
