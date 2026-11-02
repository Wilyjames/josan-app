// n°113 — la RECONNAISSANCE : qui peut covoiturer (zone + chantier + heures).
import { describe, it, expect } from "vitest";
import { planVorschlaege } from "../logic.js";
import { unterkunftImpakt } from "../../unterkunft/logic.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const DATUM = "2026-08-10";
const tagFelder = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const woche = (bloecke) => ({ tag: "10.08-16.08.26", monday: MONTAG, blocks: bloecke });
const block = (titel, von, personen) => ({
  addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: [{ ...tagFelder, uhrzeit: `${von}-15:00` }, ...Array(6).fill({ ...tagFelder, uhrzeit: "" })],
  pers: personen.map((n) => ({ perDay: [{ funktion: "100 SI", gemeldet: n, abgerechnet: "", auto: "" },
    ...Array(6).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] })),
  mat: [],
});

const mitarbeiter = [
  { id: "m1", name: "Anna", start: "Hauptstr. 1, 67346 Speyer" },
  { id: "m2", name: "Bilal", start: "Ringweg 9, 67346 Speyer" },
  { id: "m3", name: "Carlo", start: "Fernstr. 2, 10115 Berlin" },
];

// AUDIT G04 — règle 7 : conducteur = permis valide LE JOUR du trajet. Ces
// essais parlent de grappes et de zones, pas de permis : chacun a le sien.
const SCHEINE = { m1: { nummer: "FS-1", gueltigBis: "2033-12-31" },
  m2: { nummer: "FS-2", gueltigBis: "2033-12-31" },
  m3: { nummer: "FS-3", gueltigBis: "2033-12-31" } };

describe("planVorschlaege — la machine reconnaît", () => {
  it("même Baustelle + mêmes heures + même PLZ → UNE suggestion, zone verte, Privatauto proposé", () => {
    const v = planVorschlaege({ weeks: [woche([block("Hbf Speyer", "07:00", ["Anna", "Bilal"])])],
      datumIso: DATUM, mitarbeiter,
      fuehrerscheine: { ...SCHEINE, m2: { ...SCHEINE.m2, privatAuto: true } },
      zuordnungen: [], baustellenAdr: {}, fahrten: [] });
    expect(v).toHaveLength(1);
    expect(v[0].mitglieder.map((p) => p.name)).toEqual(["Anna", "Bilal"]);
    expect(v[0].gleicheZone).toBe(true);
    expect(v[0].fahrerKandidaten).toHaveLength(1);
    expect(v[0].fahrerKandidaten[0]).toMatchObject({ name: "Bilal", art: "privat", fahrzeugId: "privat" });
  });

  it("heures trop éloignées (> 60 min) → pas de grappe commune", () => {
    const w = woche([block("Hbf Speyer", "07:00", ["Anna"]), block("Hbf Speyer", "10:30", ["Bilal"])]);
    const v = planVorschlaege({ weeks: [w], datumIso: DATUM, mitarbeiter,
      fuehrerscheine: SCHEINE, zuordnungen: [], baustellenAdr: {}, fahrten: [] });
    expect(v).toHaveLength(0); // deux grappes d'UNE personne = rien à suggérer
  });

  it("Baustellen PROCHES (adresses même région) fusionnent en une suggestion", () => {
    const w = woche([block("Hbf Speyer", "07:00", ["Anna"]), block("Gleis Nord", "07:30", ["Bilal"])]);
    const v = planVorschlaege({ weeks: [w], datumIso: DATUM, mitarbeiter,
      fuehrerscheine: SCHEINE, zuordnungen: [{ id: "z1", mitarbeiterId: "m1", fahrzeugId: "fz-7", von: "2026-01-01", bis: null }],
      baustellenAdr: { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer", "Gleis Nord": "Nordweg 3, 67346 Speyer" },
      fahrten: [] });
    expect(v).toHaveLength(1);
    expect(v[0].baustellen.sort()).toEqual(["Gleis Nord", "Hbf Speyer"]);
    expect(v[0].fahrerKandidaten[0]).toMatchObject({ name: "Anna", art: "dienst", fahrzeugId: "fz-7" });
  });

  it("une Fahrt déjà créée ce jour vers la Baustelle → plus de suggestion (pas de doublon)", () => {
    const v = planVorschlaege({ weeks: [woche([block("Hbf Speyer", "07:00", ["Anna", "Bilal"])])],
      datumIso: DATUM, mitarbeiter, fuehrerscheine: SCHEINE, zuordnungen: [], baustellenAdr: {},
      fahrten: [{ datum: DATUM, baustelle: "hbf speyer" }] });
    expect(v).toHaveLength(0);
  });

  it("celui qui habite LOIN reste listé — sans le badge zone", () => {
    const v = planVorschlaege({ weeks: [woche([block("Hbf Speyer", "07:00", ["Anna", "Carlo"])])],
      datumIso: DATUM, mitarbeiter, fuehrerscheine: SCHEINE, zuordnungen: [], baustellenAdr: {}, fahrten: [] });
    expect(v).toHaveLength(1);
    expect(v[0].gleicheZone).toBe(false);
    expect(v[0].mitglieder.find((p) => p.name === "Carlo").zone).toBe("fern");
  });
});

describe("unterkunftImpakt — l'optimisation chiffrée (n°113)", () => {
  const HEUTE = "2026-08-10";
  it("loyer total, Leer-Kosten, Ø je Kopf, auslaufend & abgelaufen", () => {
    const i = unterkunftImpakt([
      { id: "u1", name: "WG Speyer", kostenMonat: 900,
        belegungen: [{ id: "b1", name: "Anna", von: "2026-08-01", bis: "" }] },
      { id: "u2", name: "Leer-Haus", kostenMonat: 600, belegungen: [] },
      { id: "u3", name: "Bald-Ende", kostenMonat: 500, vertragsEnde: "2026-08-20",
        belegungen: [{ id: "b2", name: "Bilal", von: "2026-08-01", bis: "" }] },
      { id: "u4", name: "Vorbei", kostenMonat: 400, vertragsEnde: "2026-07-31", belegungen: [] },
    ], HEUTE);
    expect(i.gesamtMiete).toBe(2000);            // u4 abgelaufen ne compte plus
    expect(i.leerKosten).toBe(600);              // le Leer-Haus coûte pour rien
    expect(i.koepfe).toBe(2);
    expect(i.jeKopf).toBe(1000);
    expect(i.auslaufend).toHaveLength(1);
    expect(i.auslaufend[0].tage).toBe(10);
    expect(i.abgelaufen[0].name).toBe("Vorbei");
  });
});
