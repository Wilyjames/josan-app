// S6-PLANEN lot 1 — le juge du brouillon, sur la semaine inventée du moteur (simkern/__tests__/_woche.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { voll, bloecke, kasten, KARTE, TAG, MI, FUHRPARK } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { distanzSchluessel, MATRIX_ART } from "../../../einsatzsteuerung/logic.js";
import { richterBauen, URTEIL, HINDERNIS } from "../richter.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });

const BAU = "Südstraße 1, Musterstadt";
const heim = (id) => `Heimweg ${id}, Musterdorf`;
const matrix = (km) => Object.fromEntries(Object.entries(km).map(([id, n]) => [distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: heim(id), nach: BAU }), { km: n, lage: "berechnet", quelle: "Banc" }]));
/** Süd (mercredi) : p3 tient SIPO (il conduit F1), la place SAKRA est ouverte. */
function welt({ sued = [["SIPO", "p3"], ["SAKRA", null]], ...extra } = {}) {
  const b = bloecke(); b[1] = { ...kasten("Süd", [[2, "06:00-14:00"]], sued), addr: BAU };
  const s = voll({ blocks: b, ...extra });
  s.sd = { ...s.sd, mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, start: heim(m.id) })) };
  return s;
}
const posten = (pi = 1, funktion = "SAKRA") => ({ bi: 1, pi, d: 2, funktion, adresse: BAU, baustelle: "Süd", datum: MI });
const urteil = (s, name, { km = {}, p = posten(), jetzt = null } = {}) => richterBauen({ stand: s, matrix: matrix(km), jetzt })(s.weeks[0]).pruefen(p, name);

describe("S6 · le juge du Planspiel dans le brouillon", () => {
  it("près de la Baustelle, conducteur dans l'équipe : possible, avec les km", () => {
    const u = urteil(welt(), "Person p6", { km: { p6: 30 } });
    expect(u.gruende).toEqual([]);
    expect(u).toMatchObject({ stand: URTEIL.JA, km: 30, minuten: 36, unterkunft: { art: "nicht_noetig" } });
  });
  it("trop loin pour rentrer, et aucun lit enregistré : proposé quand même, en second, « Bett noch buchen »", () => {
    const u = urteil(welt({ unterkuenfte: [] }), "Person p6", { km: { p6: 500 } });
    expect(u).toMatchObject({ stand: URTEIL.OFFEN, nachrang: true, km: 500, gruende: [{ code: "BETT_BUCHEN", text: "Bett noch buchen", km: 500 }] });
  });
  it("trop loin, un lit libre dans la maison : à confirmer", () => {
    const h = [{ id: "H1", name: "Haus Süd", baustelle: "Süd", plaetze: 4, status: "Aktiv", belegungen: [] }];
    const u = urteil(welt({ unterkuenfte: h }), "Person p6", { km: { p6: 500 } });
    expect(u.stand).toBe(URTEIL.OFFEN);
    expect(u.unterkunft.art).toBe("frei");
  });
  it("trop loin, le lit est déjà à son nom : possible", () => {
    const h = [{ id: "H1", name: "Haus Süd", baustelle: "Süd", plaetze: 4, status: "Aktiv", belegungen: [{ maId: "p6", name: "Person p6", von: "2026-12-22", bis: "2026-12-24" }] }];
    expect(urteil(welt({ unterkuenfte: h }), "Person p6", { km: { p6: 500 } })).toMatchObject({ stand: URTEIL.JA, unterkunft: { art: "belegt" } });
  });
  it("tous les véhicules à l'atelier : à organiser, personne n'est exclu pour ça ; loin, le lit se dit aussi", () => {
    const f = { ...FUHRPARK, fahrzeuge: FUHRPARK.fahrzeuge.map((x) => ({ ...x, status: "werkstatt" })) };
    expect(urteil(welt({ fuhrpark: f }), "Person p6", { km: { p6: 30 } })).toMatchObject({ stand: URTEIL.OFFEN, nachrang: true, km: 30, gruende: [{ text: "Fahrzeug noch organisieren" }] });
    expect(urteil(welt({ fuhrpark: f, unterkuenfte: [] }), "Person p6", { km: { p6: 500 } }).gruende.map((g) => g.text)).toEqual(["Fahrzeug noch organisieren", "Bett noch buchen"]);
  });
  it("personne ne peut conduire : proposé en second, « Führerschein » dit ; avec permis, d'abord", () => {
    const s = welt(); s.fuehrerscheine = { ...s.fuehrerscheine, p3: s.fuehrerscheine.p1, p7: s.fuehrerscheine.p5 };
    expect(urteil(s, "Person p6", { km: { p6: 30 } })).toMatchObject({ stand: URTEIL.OFFEN, nachrang: true, gruende: [{ text: "Noch jemanden mit Führerschein einplanen" }] });
    expect(urteil(s, "Person p7", { km: { p7: 30 } }).stand).toBe(URTEIL.JA);
  });
  it("distance non lue, logements non lus : à confirmer, et c'est dit", () => {
    const u = urteil(welt({ unterkuenfte: null }), "Person p6");
    expect(u.stand).toBe(URTEIL.OFFEN);
    expect(u.gruende.map((g) => g.code)).toContain("WEG");
    expect(u.km).toBeNull();
  });
  it("une Schicht passée se complète encore ; une Schicht à venir compte l'arrivée", () => {
    const ende = Date.parse("2026-12-23T13:00:00Z") / 60000;
    expect(urteil(welt(), "Person p6", { km: { p6: 30 }, jetzt: ende + 600 }).stand).toBe(URTEIL.JA);
    expect(urteil(welt(), "Person p6", { km: { p6: 100 }, jetzt: ende - 30 })).toMatchObject({ stand: URTEIL.OFFEN, nachrang: true, gruende: [{ text: "Kommt erst nach dem Ende der Schicht an" }] });
  });
  it("le lit pris par la première personne ne l'est pas deux fois", () => {
    const h = [{ id: "H1", name: "Haus Süd", baustelle: "Süd", plaetze: 1, status: "Aktiv", belegungen: [] }];
    const s = welt({ sued: [["SIPO", null], ["SAKRA", null]], unterkuenfte: h });
    const sitz = richterBauen({ stand: s, matrix: matrix({ p5: 500, p6: 500 }) })(s.weeks[0]);
    const u1 = sitz.pruefen(posten(0, "SIPO"), "Person p5");
    expect(u1.stand).toBe(URTEIL.OFFEN);
    sitz.setzen(posten(0, "SIPO"), "Person p5", u1);
    expect(sitz.pruefen(posten(1, "SAKRA"), "Person p6")).toMatchObject({ stand: URTEIL.OFFEN, nachrang: true, gruende: [{ code: "BETT_BUCHEN" }] });
  });
  it("Ersatz du conducteur : son véhicule se remet, son lit compte après son départ ; sans permis, en second", () => {
    const h = [{ id: "H1", name: "Haus Süd", baustelle: "Süd", plaetze: 1, status: "Aktiv", belegungen: [{ maId: "p3", name: "Person p3", von: MI, bis: MI }] }];
    const s = welt({ sued: [["SIPO", "p3"]], unterkuenfte: h }), kopie = structuredClone(s.weeks[0]);
    kopie.blocks[1].soll = s.weeks[0].blocks[1].soll = [{ funktion: "SIPO", anzahl: 1 }];
    kopie.blocks[1].pers[0].perDay[2].gemeldet = ""; kopie.blocks[1].pers[0].perDay[2].maId = "";
    const sitz = richterBauen({ stand: s, matrix: matrix({ p5: 500, p7: 30 }) })(kopie), u = sitz.pruefen(posten(0, "SIPO"), "Person p5");
    expect(u).toMatchObject({ stand: URTEIL.OFFEN, fahrzeug: { id: "F1", art: "uebergabe" }, unterkunft: { art: "frei" } });
    expect(u.unterkunft.text).toMatch(/erst nach deren Abreise/);
    expect(sitz.pruefen(posten(0, "SIPO"), "Person p7")).toMatchObject({ stand: URTEIL.OFFEN, nachrang: true });
  });
  // MA-2, 24.12 : Tausch zwischen zwei vollen Häusern. p3 geht von Süd nach Nord, p5 kommt nach Süd ; das Bett von p3 in Süd wird frei.
  const tausch = ({ von = MI, bis = MI, ziel = "Nord", haus = "Süd" } = {}) => {
    const h = [{ id: "H1", name: "Haus Süd", baustelle: haus, plaetze: 1, status: "Aktiv", belegungen: [{ maId: "p3", name: "Person p3", von, bis }] }];
    const s = welt({ sued: [["SIPO", "p3"]], unterkuenfte: h }), start = s.weeks[0];
    start.blocks[1].soll = [{ funktion: "SIPO", anzahl: 1 }]; start.blocks[0] = { ...kasten(ziel, [[2, "06:00-14:00"]], [["SIPO", "p5"]]), addr: ziel === "Süd" ? BAU : "Nordstraße 1" };
    const nach = structuredClone(start), z = (b) => nach.blocks[b].pers[0].perDay[2];
    Object.assign(z(1), { gemeldet: "", maId: "" }); Object.assign(z(0), { gemeldet: "Person p3", maId: "p3" });
    const vorher = structuredClone(s); const u = richterBauen({ stand: s, matrix: matrix({ p5: 500 }) })(nach).pruefen(posten(0, "SIPO"), "Person p5"); expect(s).toEqual(vorher); return u;
  };
  it("Tausch zwischen zwei Baustellen : das Bett der Person, die wechselt, zählt, mit dem Schritt dazu", () => {
    const u = tausch(); expect(u.unterkunft).toMatchObject({ art: "frei" }); expect(u.gruende.map((g) => g.code)).not.toContain("BETT_BUCHEN");
    expect(u.gruende.find((g) => g.code === "BETT").text).toBe("Bett von Person p3 wird frei: Belegung noch umschreiben");
    expect(tausch({ von: "2026-12-20", bis: "2026-12-27" }).unterkunft, "nur diese Nacht").toMatchObject({ art: "frei" });
  });
  it("kein frei gezähltes Bett : ohne Ende der Belegung, oder wenn die Person auf derselben Baustelle bleibt", () => {
    expect(tausch({ bis: "" }).gruende.map((g) => g.code)).toContain("BETT_BUCHEN");
    expect(tausch({ ziel: "Süd" }).gruende.map((g) => g.code)).toContain("BETT_BUCHEN");
    expect(tausch({ haus: "" }).gruende.map((g) => g.code), "ein Haus für alle Baustellen : sie schläft weiter dort").toContain("BETT_BUCHEN");
  });
  it("réellement exclu : absent, déjà pris ailleurs — même tout près, même avec un lit", () => {
    const s = welt(); s.verf = { ...s.verf, p6: { ...(s.verf.p6 || {}), [MI]: "nein" } };
    expect(urteil(s, "Person p6", { km: { p6: 10 } })).toMatchObject({ stand: URTEIL.NEIN, hindernis: HINDERNIS.PERSONAL });
    const d = welt(); d.weeks[0].blocks[0] = { ...kasten("Nord", [[2, "06:00-14:00"]], [["SAKRA", "p6"]]), addr: "Nordstraße 1" }; expect(urteil(d, "Person p6", { km: { p6: 10 } }).stand, "déjà pris").toBe(URTEIL.NEIN);
  });
  it("l'état reçu n'est jamais modifié ; sans état, pas de juge", () => {
    const s = welt(), vor = JSON.stringify(s), sitz = richterBauen({ stand: s, matrix: matrix({ p6: 30 }) })(s.weeks[0]);
    sitz.setzen(posten(), "Person p6", sitz.pruefen(posten(), "Person p6"));
    expect(JSON.stringify(s)).toBe(vor);
    expect(richterBauen({ stand: null })(s.weeks[0])).toBeNull();
    expect(TAG).toBe(s.weeks[0].tag);
  });
});
