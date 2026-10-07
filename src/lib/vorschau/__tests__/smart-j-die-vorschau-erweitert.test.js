// ============================================================
//  SMART v2 · LOT J, PARTIE 1 (clause 385) — LA VORSCHAU ÉTENDUE.
//  Quatre sources de la file unique, chacune par son producteur pur, et
//  chacune passée par la VRAIE file (`entscheidungen`) : un producteur juste
//  dont la règle ne lit pas la forme ne prouverait rien.
//
//  CE BANC TIENT, pour chaque source :
//   · `null` quand la donnée n'est pas lue (la file dit « nicht gemessen ») ;
//   · une liste vide quand rien n'arrive (un fait mesuré) ;
//   · TÉMOIN POSITIF : le cas qui doit monter monte, avec son état et sa
//     phrase ; le cas voisin qui ne doit pas monter ne monte pas.
//  Données inventées (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrzeugTuevQuelle, fuehrerscheinQuelle } from "../fuhrpark.js";
import { materialRueckgabeQuelle } from "../material.js";
import { monatAbschlussQuelle } from "../lohn.js";
import { entscheidungen, NICHT_GEMESSEN } from "../../entscheidungen.js";
import { ABSCHLUSS_BEDINGUNG } from "../../kompass.js";

const JETZT = new Date("2026-10-07T08:00:00");
const plus = (n) => { const d = new Date("2026-10-07T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const fakten = (welt, regel) => entscheidungen({ jetzt: JETZT.toISOString(), ...welt }).filter((e) => e.regel === regel);

describe("Vorschau J · TÜV d'un véhicule", () => {
  const FZ = [
    { id: "f1", kennzeichen: "LU-MU 1", tuevBis: plus(10) },
    { id: "f2", kennzeichen: "LU-MU 2", tuevBis: plus(-3) },
    { id: "f3", kennzeichen: "LU-MU 3", tuevBis: plus(90) },
    { id: "f4", kennzeichen: "LU-MU 4", tuevBis: plus(-30), status: "stillgelegt" },
    { id: "f5", kennzeichen: "LU-MU 5" },
  ];
  it("non lu : null ; dans l'horizon, dépassé et sans date montent ; loin et stillgelegt non", () => {
    expect(fahrzeugTuevQuelle({ fahrzeuge: null })).toBeNull();
    const q = fahrzeugTuevQuelle({ fahrzeuge: FZ, jetzt: JETZT });
    expect(q.map((x) => [x.name, x.stand])).toEqual([
      ["LU-MU 1", "dringend"], ["LU-MU 2", "abgelaufen"], ["LU-MU 5", "unbekannt"]]);
  });
  it("TÉMOIN : la file en fait trois faits, et la date manquante a sa phrase", () => {
    const f = fakten({ fahrzeugTuevLaeuftAb: fahrzeugTuevQuelle({ fahrzeuge: FZ, jetzt: JETZT }) }, "fahrzeug_tuev_laeuft_ab");
    expect(f).toHaveLength(3);
    expect(f.find((e) => e.text.includes("fehlt"))).toBeTruthy();
    expect(fakten({}, "fahrzeug_tuev_laeuft_ab")[0].text).toContain(NICHT_GEMESSEN);
  });
});

describe("Vorschau J · permis d'un conducteur planifié", () => {
  const LUNDI = new Date("2026-10-05T00:00:00");
  const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
  // Une Schicht le vendredi 09.10 (tag 4) pour Otto Muster.
  const WEEKS = [{ tag: "2026-W41", monday: LUNDI, blocks: [{
    titles: tage((d) => (d === 4 ? "Musterstadt Hbf" : "")),
    days: tage((d) => (d === 4 ? { uhrzeit: "07:00-15:00" } : {})),
    pers: [{ perDay: tage((d) => (d === 4 ? { gemeldet: "Otto Muster", funktion: "100 SI" } : {})) }] }] }];
  const MA = [{ id: "m1", name: "Otto Muster" }];
  const ZUORD = [{ mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-10-01" }];
  const q = (fs, zuord = ZUORD) => fuehrerscheinQuelle({ weeks: WEEKS, mitarbeiter: MA,
    fuehrerscheine: fs, zuordnungen: zuord, jetzt: JETZT });
  it("TÉMOIN : un permis expiré le jour de la Schicht monte, avec la Schicht nommée", () => {
    const r = q({ m1: { nummer: "B-1", gueltigBis: "2026-10-08" } });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ person: "Otto Muster", stand: "abgelaufen" });
    expect(r[0].betroffen).toEqual([{ baustelle: "Musterstadt Hbf", tag: "2026-10-09", sid: expect.any(String) }]);
    expect(fakten({ fuehrerscheinLaeuftAb: r }, "fuehrerschein_laeuft_ab")).toHaveLength(1);
  });
  it("un permis absent monte avec sa phrase « fehlt »", () => {
    const r = q({});
    expect(r[0].stand).toBe("fehlt");
    expect(fakten({ fuehrerscheinLaeuftAb: r }, "fuehrerschein_laeuft_ab")[0].text).toMatch(/fehlt/);
  });
  it("valable ce jour-là, ou sans véhicule ce jour-là : rien", () => {
    expect(q({ m1: { nummer: "B-1", gueltigBis: "2027-01-01" } })).toEqual([]);
    expect(q({ m1: { nummer: "B-1", gueltigBis: "2026-10-08" } }, [])).toEqual([]);
  });
  it("non lu : null", () => {
    expect(fuehrerscheinQuelle({ weeks: WEEKS, mitarbeiter: MA, fuehrerscheine: {}, zuordnungen: null })).toBeNull();
  });
});

describe("Vorschau J · retour de matériel dépassé", () => {
  const INV = [{ id: "a1", name: "Absperrbake", bestand: 10 }];
  const AUS = (ts) => [{ artikelId: "a1", typ: "ausgabe", baustelle: "Musterstadt Hbf", menge: 2, ts }];
  it("TÉMOIN : sorti depuis trop longtemps, il monte ; sorti hier, non", () => {
    const alt = materialRueckgabeQuelle({ inventar: INV, bewegungen: AUS("2026-09-20T08:00:00.000Z"), weeks: [], jetzt: JETZT });
    expect(alt).toEqual([{ id: "a1|Musterstadt Hbf", name: "Absperrbake", baustelle: "Musterstadt Hbf", stand: "alter", frist: "" }]);
    expect(fakten({ materialRueckgabeUeberfaellig: alt }, "material_rueckgabe_ueberfaellig")).toHaveLength(1);
    expect(materialRueckgabeQuelle({ inventar: INV, bewegungen: AUS("2026-10-06T08:00:00.000Z"), weeks: [], jetzt: JETZT })).toEqual([]);
  });
  it("non lu : null", () => {
    expect(materialRueckgabeQuelle({ inventar: null, bewegungen: [] })).toBeNull();
  });
});

describe("Vorschau J · le mois qui ne pourra pas être clos", () => {
  const PRUEF = { punkte: [{ id: "bestaetigt", label: "Alle Stunden bestätigt", offen: 3 },
    { id: "belege", label: "Tankbelege eingereicht", offen: 0 }] };
  const AM26 = new Date("2026-10-26T09:00:00");
  it("avant le 25 : rien ; un mois clos : rien ; sans Prüfung lue : null", () => {
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung: PRUEF, jetzt: JETZT })).toEqual([]);
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung: PRUEF, geschlossen: true, jetzt: AM26 })).toEqual([]);
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung: null, jetzt: AM26 })).toBeNull();
  });
  it("TÉMOIN : le 26, UN fait pour le mois, et les points qui bloquent nommés et comptés", () => {
    const r = monatAbschlussQuelle({ monat: "2026-10", pruefung: PRUEF, jetzt: AM26 });
    expect(r).toEqual([{ id: "monat|2026-10", name: "2026-10", stand: "offen",
      betroffen: [{ id: "bestaetigt", label: "Alle Stunden bestätigt", anzahl: 3 }] }]);
    expect(fakten({ monatNichtAbschliessbar: r }, "monat_nicht_abschliessbar")).toHaveLength(1);
    expect(monatAbschlussQuelle({ monat: "2026-10", pruefung: { punkte: [{ id: "x", offen: 0 }] }, jetzt: AM26 })).toEqual([]);
  });
});

describe("Vorschau J · chaque règle a sa condition de clôture", () => {
  it("les quatre phrases existent", () => {
    for (const r of ["fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab",
      "material_rueckgabe_ueberfaellig", "monat_nicht_abschliessbar"]) {
      expect(String(ABSCHLUSS_BEDINGUNG[r] || "").length, r).toBeGreaterThan(20);
    }
  });
});
