// SIMKERN 1222 — UNE DEUXIÈME SEMAINE, inventée par une autre fenêtre (C2-PS-WENN-EINS, _wennEinsWelt.js, recopiée ici sans les noms) :
// Di 15.12. 22:00–06:00 Nord (SI1+SA1), Süd (SI2+SA2, véhicule F1, maison U1), Ost (SI3) ; Do 08:00–16:00 West (SI3+SA3).
// 15 + 15 + 7,5 + 15 = 52,5 Std. (sans la Pause) Les 3 SI sont pris la nuit du 15 ; SA3 est libre cette nuit-là. Les réponses se calculent de tête.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../../../fahrgemeinschaft/logic.js";
import { rechnen } from "../index.js";

const H = "2026-12-15", K = ["SI1", "SI2", "SI3", "SA1", "SA2", "SA3"], F = { SI: "SIPO", SA: "SAKRA" };
const kasten = (titel, tag, uhr, leute) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === tag ? titel : "")), days: Array.from({ length: 7 }, (_, i) => (i === tag ? { uhrzeit: uhr } : {})),
  soll: [...new Set(leute.map((k) => k.slice(0, 2)))].map((f) => ({ funktion: F[f], anzahl: 1 })),
  pers: leute.map((k) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { gemeldet: k, maId: k, funktion: F[k.slice(0, 2)] } : {})) })),
});
const stand = () => ({
  weeks: [{ tag: "KW51-2026", monday: "2026-12-13T23:00:00.000Z", blocks: [kasten("Nord", 1, "22:00-06:00", ["SI1", "SA1"]), kasten("Süd", 1, "22:00-06:00", ["SI2", "SA2"]), kasten("Ost", 1, "22:00-06:00", ["SI3"]), kasten("West", 3, "08:00-16:00", ["SI3", "SA3"])] }], week: null,
  sd: { mitarbeiter: K.map((k) => ({ id: k, name: k, kuerzel: k, gesperrteFunktionen: [k.startsWith("SI") ? "150" : "100"] })) },
  verf: Object.fromEntries(K.map((k) => [k, Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`2026-12-${14 + i}`, "ja"]))])), antraege: [],
  qualis: K.map((k) => ({ maId: k, name: `Prüfungsschein ${F[k.slice(0, 2)]}`, ablauf: "2027-06-30" })),
  fuhrpark: { fahrzeuge: ["F1", "F2"].map((id) => ({ id, kennzeichen: id, status: "verfuegbar", sitze: 5 })), zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "SI2", von: "2026-12-15", bis: "2026-12-16" }] },
  unterkuenfte: [{ id: "U1", name: "Haus Süd", baustelle: "Süd", status: "Aktiv", plaetze: 2, belegungen: ["SI2", "SA2"].map((maId, i) => ({ id: `b${i}`, maId, von: "2026-12-14", bis: "2026-12-18" })) }],
});
const R = (...e) => rechnen({ stand: stand(), heute: H }, e), k = (r) => r.kette.map((g) => g.minuten);
beforeAll(() => { _readFromFuerBank({ "plan.sperre_serveur": "ein" }); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });

describe("la semaine de l'autre fenêtre", () => {
  it("52,5 Std., rien d'ouvert", () => expect(R().lage.vorher).toMatchObject({ minutenGefordert: 3150, minutenOffen: 0 }));
  it("SI2 malade : Süd perdu (900) et personne ne peut : les 3 SI sont pris cette nuit", () => {
    const r = R({ art: "krank", personId: "SI2", von: H, bis: H });
    expect([k(r), r.optionen, r.suche.vollstaendig]).toEqual([[0, 0, 900, 0, 0, 0, 0], [], true]);
  });
  it("SA1 malade : SA3 prend Nord et garde West (26 Std. plus tard) : 900 sauvées", () => {
    const r = R({ art: "krank", personId: "SA1", von: H, bis: H });
    expect([k(r)[2], r.optionen.length, r.optionen[0].schritte[0].personId, r.optionen[0].minutenGerettet]).toEqual([900, 1, "SA3", 900]);
  });
  it("SA1 et SA2 malades : une seule des deux Schichten est sauvée (SA3 n'est pas à deux endroits)", () => {
    const r = R(...["SA1", "SA2"].map((personId) => ({ art: "krank", personId, von: H, bis: H })));
    expect([k(r)[2], r.optionen[0].minutenGerettet, r.optionen[0].minutenOffen]).toEqual([1800, 900, 900]);
  });
  it("SI2 malade et la Baustelle Ost finit : SI3 est libre et sauve Süd", () => {
    const r = R({ art: "krank", personId: "SI2", von: H, bis: H }, { art: "baustelle_ende", baustelle: "Ost", ab: H });
    expect([k(r), r.optionen[0].schritte[0].personId, r.optionen[0].minutenGerettet]).toEqual([[450, 0, 900, 0, 0, 0, 0], "SI3", 900]);
  });
  it("F1 en panne : F2 sauve Süd ; U1 fermée : à chercher, jamais « sicher »", () => {
    const p = R({ art: "panne", fahrzeugId: "F1" }), u = R({ art: "unterkunft_weg", hausId: "U1" });
    expect([k(p)[3], p.optionen[0].minutenGerettet, p.optionen[0].schritte[0].fahrzeugId]).toEqual([900, 900, "F2"]);
    expect([k(u)[3], u.optionen[0].minutenSicher]).toEqual([900, 0]);
  });
});
