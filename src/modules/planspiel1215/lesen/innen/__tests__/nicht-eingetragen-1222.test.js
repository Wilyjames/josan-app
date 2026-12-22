// C2-NICHT-GELESEN P10 (22.12.2026) — fix:planspiel_nicht_eingetragen_1222 : une ligne lue au champ vide dit « nicht eingetragen » ;
// une source tombée, un champ absent ou illisible dit toujours « nicht gelesen ». Données inventées.
import { describe, it, expect } from "vitest";
import { leerWort, NICHT_EINGETRAGEN_SCHALTER as K, NICHT_EINGETRAGEN as NE, NICHT_GELESEN as NG } from "../_innen.js";
import { lesenInnenFuhrpark } from "../fuhrpark.js";
import { lesenInnenFinanzen } from "../finanzen.js";
import { lesenInnenMaterial } from "../material.js";
import { lesenInnenUnterkunft } from "../unterkunft.js";
import { lesenInnenQm } from "../qm.js";
import { lesenInnenProjekte } from "../projekte.js";
import { lesenInnenAntraege } from "../antraege.js";
import { lesenInnenKraftstoff } from "../kraftstoff.js";
import { lesenInnenFahrgemeinschaft } from "../fahrgemeinschaft.js";
import { lesenInnenWochenplan } from "../wochenplan.js";

const HEUTE = "2026-12-18";
const RECHTE = ["plan", "fzliste", "fzzuord", "fuel", "material", "unterkunft", "fahrgemeinschaft", "antraege", "projekte", "rechnreg", "finanzen", "qm", "verwaltung", "qmcockpit", "auditmappe", "schulungen", "antr", "msgs", "berichte", "stamm", "ln", "lager", "nachtrag"];
const O = { profil: "chefin", heute: HEUTE, rechte: RECHTE };
const leerTage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
/** [nom, lecteur, sources (champs vides), id de l'objet, champs attendus] */
const FAELLE = [
  ["Fuhrpark", lesenInnenFuhrpark, { uebersicht: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-1", typ: "", status: "", tuevBis: null, adac: null, adacBis: "" }] } }, "fahrzeug:f1", ["typ", "tuevBis", "tuev", "adac", "adacBis", "zustandText"]],
  ["Unterkunft", lesenInnenUnterkunft, { unterkuenfte: [{ id: "u1", name: "Haus 1", plaetze: null, status: "", belegungen: [] }] }, "haus:u1", ["plaetze", "zustandText"]],
  ["Projekte", lesenInnenProjekte, { projekte: [{ id: "p1", titel: "Projekt 1", kunde: "", pnr: null, anrs: [], zeitraum: { von: "2026-12-01", bis: "" } }] }, "projekt:p1", ["kunde", "pnr", "bis"]],
  ["Material", lesenInnenMaterial, { uebersicht: { inventar: [{ id: "a1", name: "Kabel", kategorie: "", bestand: null, mindest: "", einheit: "" }] } }, "artikel:a1", ["kategorie", "bestand", "mindest", "einheit", "zustandText"]],
  ["Kraftstoff", lesenInnenKraftstoff, { leitstand: { anfragen: [{ id: "t1", maId: "m1", status: "eingereicht", kmBerechnet: null, betragVorschlag: null, betragFreigegeben: null, schichtInfo: { datum: "" } }], rueckzahlungen: [] } }, "anfrage:t1", ["km", "betragVorschlag", "betragFreigegeben", "schichtTag"]],
  ["Fahrgemeinschaft", lesenInnenFahrgemeinschaft, { fahrgemeinschaften: [{ id: "g1", datum: HEUTE, plaetze: null, status: "Bestätigt", mitfahrer: [], fahrer: { maId: "m1" } }], vorschlaege: [], probleme: [] }, "fahrgemeinschaft:g1", ["plaetze"]],
  ["QM", lesenInnenQm, { auditmappen: [{ id: "x1", status: "", von: "2026-12-15", bis: "" }] }, "audit:x1", ["bis", "zustandText"]],
  ["Wochenplan", lesenInnenWochenplan, { weeks: [{ tag: "w51", monday: "2026-12-14", blocks: [{ titles: leerTage((d) => (d === 4 ? "BS Nord" : "")), days: leerTage(() => ({ uhrzeit: "" })), pers: [] }] }] }, "schicht:0-4", ["uhrzeit"]],
];
const rechnungen = { rechnreg: { rows: [{ nr: "R-1", status: "", datum: "2026-12-01", faellig: "", kunde: "", netto: null, brutto: "", eingB: null, offen: null }] } };
const obj = (r, id) => { const o = (r.objekte || []).find((x) => x.id === id); return o ? { ...o.werte, zustandText: o.zustandText } : null; };

describe("leerWort", () => {
  const an = leerWort({ karte: { [K]: "an" } });
  it("champ vide de la ligne lue → « nicht eingetragen » ; absent ou illisible → « nicht gelesen » ; valeur → elle-même", () => {
    expect(an("", { a: "" }, "a")).toBe(NE);
    expect(an(NG, { a: null }, "a")).toBe(NE);
    expect(an(null, { b: 1 }, "a")).toBe(NG);
    expect(an("", null, "a")).toBe(NG);
    expect(an(NG, { a: "abc" }, "a")).toBe(NG);
    expect(an(0, { a: 0 }, "a")).toBe(0);
  });
  it("la clé n'est « an » que strictement", () => {
    for (const v of [undefined, "ein", "aus", true, "AN"]) expect(leerWort({ karte: { [K]: v } })("", { a: "" }, "a")).toBe(NG);
    expect(leerWort(null)("", { a: "" }, "a")).toBe(NG);
  });
});

describe("les intérieurs de la ville", () => {
  it.each(FAELLE)("%s : AUS « nicht gelesen », AN « nicht eingetragen »", (_n, lesen, q, id, felder) => {
    const aus = obj(lesen(q, O), id), an = obj(lesen({ ...q, karte: { [K]: "an" } }, O), id);
    expect(aus, id).toBeTruthy();
    for (const f of felder) { expect(aus[f], `${f} aus`).toBe(NG); expect(an[f], `${f} an`).toBe(NE); }
    for (const f of Object.keys(aus)) if (!felder.includes(f)) expect(an[f], f).toEqual(aus[f]);
  });
  it("Finanzen", () => {
    const aus = lesenInnenFinanzen(rechnungen, O), an = lesenInnenFinanzen({ ...rechnungen, karte: { [K]: "an" } }, O);
    if (aus.verweigert || !aus.objekte.length) throw new Error("Finanzen: kein Objekt gelesen");
    const [a, b] = [obj(aus, "rechnung:R-1"), obj(an, "rechnung:R-1")];
    for (const f of ["faellig", "kunde", "netto", "brutto", "eingegangen", "offen"]) { expect(a[f]).toBe(NG); expect(b[f]).toBe(NE); }
  });
  it.each(FAELLE)("%s : source tombée → rien n'est dit « nicht eingetragen »", (_n, lesen) => {
    const r = lesen({ karte: { [K]: "an" } }, O);
    expect(JSON.stringify(r)).not.toContain(NE);
    expect(r.nichtGelesen.length).toBeGreaterThan(0);
  });
  it("Anträge : une date de création absente de la ligne reste « nicht gelesen »", () => {
    const q = { antraege: [{ id: "a1", typ: "Urlaub", status: "offen", mitarbeiterId: "m1", createdAt: "2026-12-16", updatedAt: "" }], karte: { [K]: "an" } };
    const r = lesenInnenAntraege(q, O);
    expect(JSON.stringify(r.objekte)).not.toContain(NE);
  });
});
