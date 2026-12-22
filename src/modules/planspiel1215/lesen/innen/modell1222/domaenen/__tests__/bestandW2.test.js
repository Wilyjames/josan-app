// C2-PS-INNEN-W2 · 22.12.2026 — « compléter, ne pas changer » : tout ce que l'intérieur d'hier montrait se retrouve, une seule fois.
import { describe, it, expect } from "vitest";
import { mitBestand } from "../_bestandW2.js";
import * as fuhrpark from "../fuhrpark.js";
import * as kraftstoff from "../kraftstoff.js";
import * as fahrgemeinschaft from "../fahrgemeinschaft.js";
import * as unterkunft from "../unterkunft.js";
import * as material from "../material.js";
import { lesenInnenFuhrpark } from "../../../fuhrpark.js";
import { lesenInnenKraftstoff } from "../../../kraftstoff.js";
import { lesenInnenFahrgemeinschaft } from "../../../fahrgemeinschaft.js";
import { lesenInnenUnterkunft } from "../../../unterkunft.js";
import { lesenInnenMaterial } from "../../../material.js";
import { haeltVertrag, reineQuelle } from "./_vertragW2.js";

const T = "2026-12-21T08:00:00Z", ALT = "2026-10-02T08:00:00Z";
const Q = {
  baustellen: [{ id: "bs1", name: "BS Nord" }], mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }], schichten: [], bedarf: [],
  fahrzeuge: [{ id: "f1", kennzeichen: "X-AB 1", status: "verfuegbar" }, { id: "f2", kennzeichen: "X-AB 2", status: "verfuegbar" }],
  leitstand: { anfragen: [
    { id: "a1", maId: "m1", status: "eingereicht", fahrzeugId: "f1", schichtInfo: { datum: "2026-12-23", baustelle: "BS Nord" }, createdAt: T },
    { id: "a2", maId: "m2", status: "bestaetigt", betragFreigegeben: 40, schichtInfo: { datum: "2026-10-01" }, createdAt: ALT },
    { id: "a3", maId: "m1", status: "abgelehnt", schichtInfo: { datum: "2026-10-01" }, createdAt: ALT }, { id: "a4", maId: "m1", status: "zurueckgezogen", createdAt: ALT }],
  rueckzahlungen: [{ id: "r1", anfrageId: "a2", status: "offen", createdAt: ALT }, { id: "r2", anfrageId: "weg", status: "erledigt", createdAt: ALT }], belegverluste: [], tankbelegPapierkorb: [{ id: "p1", deletedAt: T }] },
  fahrgemeinschaften: [{ id: "g1", datum: "2026-12-23", baustelle: "BS Nord", status: "Bestätigt", fahrer: { maId: "m1", name: "Anna Muster" }, mitfahrer: [{ maId: "m2" }], plaetze: 3 }],
  vorschlaege: [{ id: "g2", datum: "2026-12-24", baustelle: "BS Nord", status: "Vorschlag", fahrer: { maId: "m2" }, mitfahrer: [] }], fahrten: [],
  probleme: [{ id: "p1", fgId: "g1", typ: "fahrgemeinschaft_sonstiges", status: "offen", ts: T }, { id: "p2", fgId: "g1", status: "geklaert", ts: T }],
  unterkuenfte: [{ id: "u1", name: "Haus Eins", baustelle: "BS Nord", plaetze: 2, belegungen: [{ id: "b1", maId: "m1", bett: "B1", von: "2026-12-20" }, { id: "b2", maId: "m2", von: "2026-12-21", bis: "2026-12-24" }] }, { id: "u2", name: "Haus Zwei", status: "Beendet", belegungen: [] }],
  zuordnungen: [], vertraege: [],
};
const FUHR = { uebersicht: { fahrzeuge: [{ id: "f1", kennzeichen: "X-AB 1", mitarbeiterId: "m1", tuevBis: "2027-09-01" }, { id: "f2", kennzeichen: "X-AB 2", status: "stillgelegt" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-12-01" }, { id: "z2", fahrzeugId: "weg", mitarbeiterId: "m2", von: "2026-12-01", bis: "2026-12-31" }],
  ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f1", createdAt: T }, { id: "e2", typ: "panne", panneStatus: "erledigt", fahrzeugId: "f1", createdAt: ALT }, { id: "e3", typ: "unfall", fahrzeugId: "weg", createdAt: ALT }],
  fahrzeugAnfragen: [{ id: "q1", maId: "m2", status: "offen", createdAt: T }, { id: "q2", maId: "m2", status: "erledigt", createdAt: ALT }], protokolle: [{ id: "k1", fahrzeugId: "f1", maId: "m1", ts: T }], versicherungen: [{ id: "v1", fahrzeugId: "f2", von: "2026-01-01", status: "aktiv" }],
  kfzKosten: [{ id: "c1", fahrzeugId: "f1", art: "reparatur", betrag: 1, datum: "2026-11-01" }, { id: "c2", art: "reparatur", datum: "2026-11-01" }], dokumente: [{ id: "d1", fahrzeugId: "f1", art: "schein", ts: ALT }], fuehrerscheine: {} } };
const MAT = { uebersicht: { inventar: [{ id: "a1", name: "Lampe", bestand: 9, mindest: 2 }, { id: "a2", name: "Kegel", bestand: 1, mindest: 5 }],
  bewegungen: [{ id: "x1", typ: "ausgabe", artikelId: "a1", menge: 1, uebergabeArt: "depot", empfaengerId: "m1", ts: T }, { id: "x2", typ: "ausgabe", artikelId: "a1", menge: 1, annahme: "voll", einheitNr: 4, empfaengerId: "m2", ts: ALT }, { id: "x3", typ: "verlust", artikelId: "weg", menge: 1, empfaengerId: "m1", ts: ALT }, { id: "x4", typ: "schaden", artikelId: "a2", menge: 1, zustand: "defekt", ts: ALT }],
  rueckgaben: [{ id: "r1", artikelId: "a1", menge: 1, maId: "m1", status: "pruefung", createdAt: T }, { id: "r2", artikelId: "weg", maId: "m1", status: "akzeptiert", createdAt: ALT }], nichtErhalten: [{ id: "n1", artikelId: "a1", gemeldetAm: T, maId: "m1" }, { id: "n2", artikelId: "weg", zurueckgezogen: true, zurueckAm: ALT, maId: "m1" }],
  verbrauch: [{ id: "v1", artikelId: "weg", name: "Farbe", menge: 2, maId: "m1", ts: ALT }], miete: [], verlustMeldungenMa: [], verlustMeldungenMaEntscheid: [] },
  verwaltung: { psaArtikel: [{ id: "h1", name: "Helm", bestand: 9, mindest: 2 }, { id: "h2", name: "Weste", bestand: 1, mindest: 2 }], psaBestellungen: [{ id: "o1", artikelId: "h1", status: "geliefert" }, { id: "o2", artikelId: "h2", status: "bestellt" }, { id: "o3", artikelId: "weg", status: "geliefert" }] } };
const FAELLE = [[fuhrpark, lesenInnenFuhrpark, { ...Q, ...FUHR }], [kraftstoff, lesenInnenKraftstoff, Q], [fahrgemeinschaft, lesenInnenFahrgemeinschaft, Q], [unterkunft, lesenInnenUnterkunft, Q], [material, lesenInnenMaterial, { ...Q, ...MAT }]];

describe("Bestand — les contenus d'hier dans les pièces du chemin", () => {
  for (const [neu, alt, gelesen] of FAELLE) it(`${neu.DOMAENE} : chaque objet d'hier est retrouvé, une seule fois`, () => {
    for (const [profil, selbst] of [["chefin", null], ["mitarbeiter", "m1"], ["mitarbeiter", "fremd"], [null, null]]) {
      const o = { profil, selbst, heute: "2026-12-22", kw: null, rechte: [...neu.ANSICHTEN] }, m = neu.modell({ gelesen, ...o }), A = alt(gelesen, o), vorher = A.objekte.map((x) => x.id).sort();
      haeltVertrag(m); if (profil === "chefin") { expect(vorher.length).toBeGreaterThan(3); expect(m.achse.art).toBe("fluss"); }
      expect(m.objekte.flatMap((x) => x.enthaelt).sort(), `${profil}/${selbst}`).toEqual(vorher);
      const I = (k) => m.inhalte.filter((x) => x.art === k).map((x) => x.id).sort(), alteI = { ablauf: A.ablaeufe.map((a) => `ablauf:${a.ablaufId}`), signal: A.signale.map((x) => `signal:${x.code}`), geste: A.gesten.map((x) => `geste:${x.gesteId}`) };
      for (const k of Object.keys(alteI)) expect(I(k), k).toEqual(alteI[k].sort());
      if (process.env.W2_ZAHLEN && profil === "chefin") { const n = m.objekte.flatMap((x) => x.enthaelt).length + m.inhalte.length; process.stdout.write(`${neu.DOMAENE}: vorher ${vorher.length + A.ablaeufe.length + A.signale.length + A.gesten.length}, gefunden ${n}; Räume je Ablauf ${JSON.stringify(m.inhalte.filter((x) => x.art !== "geste").map((x) => `${x.id}→${x.stufe}`))}\n`); }
      for (const x of m.objekte) for (const t of x.teile) { expect(x.enthaelt).toContain(t.id); expect(`${t.name} ${t.grund} ${t.stand}`).not.toMatch(/undefined|\d{4}-\d\d-\d\d|nicht gelesen/); }
      if (profil !== "chefin") expect(JSON.stringify(m)).not.toMatch(/Bert B/);
    }
  });
  it("sans lecteur d'hier (rien lu) : rien d'ajouté ; ce qui a un porteur va chez lui", () => {
    reineQuelle("_bestandW2.js");
    expect(mitBestand([], null, { raeume: {} })).toEqual([]);
    const m = fuhrpark.modell({ gelesen: { ...Q, ...FUHR }, profil: "chefin", heute: "2026-12-22", rechte: ["fzliste"] });
    expect(m.objekte.find((o) => o.id === "fahrzeug:f1").teile.map((t) => t.id).sort()).toEqual(["dokument:d1", "ereignis:e2", "kfzkosten:c1", "protokoll:k1", "zuordnung:z1"]);
    expect(m.objekte.find((o) => o.id === "bestand:unfall")).toMatchObject({ stufe: "werkstatt", name: "1 Unfall", zustand: "ohne" });
  });
});
