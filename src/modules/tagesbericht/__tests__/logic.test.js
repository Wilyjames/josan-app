// Banc du lot A2 : la logique pure du Tagesbericht (contrat §3, §5). Données inventées.
import { describe, it, expect } from "vitest";
import {
  themenAmTag, tagErfasst, tagStunden, zeitVorschlag, zeitFuerTag, ersteZuordnung, sollTage,
  monatsKennzahlen, periodenKennzahlen, teamKennzahlen, jahresUebersicht, monatsGitter,
  kwVon, kwLabel, kwUebersicht, tagStatusKlasse, stundenText, zeitRaster, feiertageRP, istWochenende, tagIso,
  inZuordnung,
} from "../logic.js";
import { STANDARDZEIT, STATUS_KEYS } from "../konstanten.js";

// ---------- données de démo (inventées) ----------
const F_DISPO = "f-dispo", F_BUCH = "f-buch", F_EMPF = "f-empf";
const tag = (datum, extra = {}) => ({ datum, status: null, von: null, bis: null, version: 1, nachgetragen: false,
  geaendert_am: `${datum}T18:00:00Z`, eintraege: [], ...extra });
const text = (thema_id, erledigt = "Angebot verschickt", geplant = null, zielbezug = null) => ({ thema_id, erledigt, geplant, zielbezug });

function bericht(extra = {}) {
  return {
    profil_id: "p-anna",
    standard: { von: "08:00", bis: "16:00" },
    person: null,
    funktionen: [
      { id: F_BUCH, name: "Buchhaltung", position: 2 },
      { id: F_DISPO, name: "Disposition", position: 1 },
      { id: F_EMPF, name: "Empfang", position: 3 },
    ],
    zuordnungen: [
      { funktion_id: F_DISPO, art: "haupt", gueltig_ab: "2026-11-01", gueltig_bis: null },
      { funktion_id: F_BUCH, art: "haupt", gueltig_ab: "2026-11-01", gueltig_bis: "2026-11-15" },
      { funktion_id: F_EMPF, art: "vertretung", gueltig_ab: "2026-11-01", gueltig_bis: null },
    ],
    themen: [
      { id: "t-d2", funktion_id: F_DISPO, titel: "Tourenplan", position: 2, gueltig_ab: "2026-11-01", gueltig_bis: null },
      { id: "t-d1", funktion_id: F_DISPO, titel: "Anfragen", position: 1, gueltig_ab: "2026-11-01", gueltig_bis: null },
      { id: "t-d3", funktion_id: F_DISPO, titel: "Sonderaktion", position: 3, gueltig_ab: "2026-11-20", gueltig_bis: "2026-11-22" },
      { id: "t-b1", funktion_id: F_BUCH, titel: "Belege", position: 1, gueltig_ab: "2026-11-01", gueltig_bis: null },
      { id: "t-e1", funktion_id: F_EMPF, titel: "Telefon", position: 1, gueltig_ab: "2026-11-01", gueltig_bis: null },
    ],
    tage: [],
    vertretung_aktiv: [{ funktion_id: F_EMPF, datum: "2026-11-18" }],
    ...extra,
  };
}
const ids = (gruppen) => gruppen.map((g) => [g.funktion.id, g.themen.map((t) => t.id), g.vertretung]);

// ---------- saisi ----------
describe("tagErfasst", () => {
  it("un texte suffit, dans n'importe quel champ", () => {
    expect(tagErfasst(tag("2026-11-02", { eintraege: [text("t-d1")] }))).toBe(true);
    expect(tagErfasst(tag("2026-11-02", { eintraege: [text("t-d1", null, "Morgen anrufen")] }))).toBe(true);
    expect(tagErfasst(tag("2026-11-02", { eintraege: [text("t-d1", null, null, "Ziel Q4")] }))).toBe(true);
  });
  it("un statut seul ne suffit pas", () => {
    // train11 (demande de la propriétaire, 27.11.2026) : « Schulung » est sortie de cette liste — le statut suffit
    for (const s of ["buero", "einsatz", "homeoffice", "feiertag"]) {
      expect(tagErfasst(tag("2026-11-02", { status: s, von: "09:00", bis: "17:30" }))).toBe(false);
    }
  });
  it("urlaub / krank / frei (train11 : + schulung) = saisi sans texte", () => {
    for (const s of ["urlaub", "krank", "frei", "schulung"]) expect(tagErfasst(tag("2026-11-02", { status: s }))).toBe(true);
  });
  it("textes vides ou blancs, jour absent = pas saisi", () => {
    expect(tagErfasst(tag("2026-11-02", { eintraege: [text("t-d1", "   ", "", null)] }))).toBe(false);
    expect(tagErfasst(null)).toBe(false);
    expect(tagErfasst(undefined)).toBe(false);
  });
  it("forme Team : les comptes", () => {
    expect(tagErfasst({ datum: "2026-11-02", status: "buero", n_erledigt: 0, n_geplant: 1, n_ziel: 0 })).toBe(true);
    expect(tagErfasst({ datum: "2026-11-02", status: "buero", n_erledigt: 0, n_geplant: 0, n_ziel: 0 })).toBe(false);
  });
});

// ---------- heures ----------
describe("heures", () => {
  it("09:00–17:30 = 8.5", () => {
    expect(tagStunden({ von: "09:00", bis: "17:30" })).toBe(8.5);
    expect(tagStunden({ von: "07:45", bis: "16:00" })).toBe(8.25);
  });
  it("heure manquante ou invalide = null", () => {
    expect(tagStunden({ von: "09:00", bis: null })).toBeNull();
    expect(tagStunden({ von: null, bis: null })).toBeNull();
    expect(tagStunden({ von: "18:00", bis: "09:00" })).toBeNull();
    expect(tagStunden(null)).toBeNull();
  });
  it("proposition : personne › standard › STANDARDZEIT", () => {
    expect(zeitVorschlag(bericht({ person: { std_von: "07:30", std_bis: "16:00", farbe: "saphir" } }))).toEqual({ von: "07:30", bis: "16:00" });
    expect(zeitVorschlag(bericht({ person: { std_von: null, std_bis: null, farbe: "saphir" } }))).toEqual({ von: "08:00", bis: "16:00" });
    expect(zeitVorschlag(bericht({ standard: null }))).toEqual(STANDARDZEIT);
    expect(zeitVorschlag(null)).toEqual({ von: "09:00", bis: "17:30" });
  });
  it("zeitFuerTag : seulement dès qu'il y a un contenu", () => {
    const b = bericht();
    expect(zeitFuerTag(b, tag("2026-11-02"))).toBeNull();
    expect(zeitFuerTag(b, tag("2026-11-02", { eintraege: [text("t-d1")] }))).toEqual({ von: "08:00", bis: "16:00" });
    expect(zeitFuerTag(b, tag("2026-11-02", { status: "buero" }))).toEqual({ von: "08:00", bis: "16:00" });
    expect(zeitFuerTag(b, tag("2026-11-02", { status: "urlaub" }))).toBeNull();
    expect(zeitFuerTag(b, tag("2026-11-02", { von: "10:00", bis: "12:00" }))).toEqual({ von: "10:00", bis: "12:00" });
  });
  it("stundenText", () => {
    expect(stundenText(8.5)).toBe("8,5 Std.");
    expect(stundenText(8)).toBe("8 Std.");
    expect(stundenText(7.75)).toBe("7,75 Std.");
    expect(stundenText(0)).toBe("0 Std.");
    expect(stundenText(null)).toBe("—");
    expect(stundenText(NaN)).toBe("—");
  });
  it("zeitRaster : 05:00…23:00 au quart d'heure", () => {
    const r = zeitRaster();
    expect(r).toHaveLength(73);
    expect(r[0]).toBe("05:00");
    expect(r[1]).toBe("05:15");
    expect(r[72]).toBe("23:00");
    expect(r).toContain("09:00");
    expect(r).toContain("17:30");
  });
});

// ---------- Soll ----------
describe("sollTage", () => {
  it("sans week-end", () => {
    // semaine du lundi 2026-11-16 au dimanche 2026-11-22
    expect(sollTage("2026-11-16", "2026-11-22", { heute: "2026-11-30" }))
      .toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]);
  });
  it("sans fériés RP : 2026-12-25, Karfreitag 2027-03-26, Allerheiligen 2027-11-01", () => {
    expect(sollTage("2026-12-21", "2026-12-27", { heute: "2027-01-31" })).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24"]);
    expect(sollTage("2027-03-22", "2027-03-28", { heute: "2027-12-31" })).not.toContain("2027-03-26");
    expect(sollTage("2027-03-29", "2027-03-29", { heute: "2027-12-31" })).toEqual([]);   // Ostermontag
    expect(sollTage("2027-11-01", "2027-11-05", { heute: "2027-12-31" })).toEqual(["2027-11-02", "2027-11-03", "2027-11-04", "2027-11-05"]);
    expect(feiertageRP(2027).has("2027-11-01")).toBe(true);
    expect(feiertageRP(2027).has("2027-10-31")).toBe(false);   // Reformationstag : pas en RP
  });
  it("jusqu'à aujourd'hui inclus, sans les jours avant la première affectation", () => {
    expect(sollTage("2026-11-01", "2026-11-30", { heute: "2026-11-04" })).toEqual(["2026-11-02", "2026-11-03", "2026-11-04"]);
    expect(sollTage("2026-11-01", "2026-11-30", { heute: "2026-11-06", ab: "2026-11-05" })).toEqual(["2026-11-05", "2026-11-06"]);
  });
  it("un jour au statut feiertag sort du Soll", () => {
    expect(sollTage("2026-11-02", "2026-11-04", { heute: "2026-11-30", tage: [tag("2026-11-03", { status: "feiertag" })] }))
      .toEqual(["2026-11-02", "2026-11-04"]);
  });
  it("bornes inversées ou illisibles = []", () => {
    expect(sollTage("2026-11-10", "2026-11-01", { heute: "2026-11-30" })).toEqual([]);
    expect(sollTage("x", "2026-11-01")).toEqual([]);
  });
  it("ersteZuordnung", () => {
    expect(ersteZuordnung(bericht().zuordnungen)).toBe("2026-11-01");
    expect(ersteZuordnung([{ gueltig_ab: "2026-03-04" }, { gueltig_ab: "2025-12-01" }])).toBe("2025-12-01");
    expect(ersteZuordnung([])).toBeNull();
  });
});

// ---------- Kennzahlen ----------
describe("periodenKennzahlen / monatsKennzahlen", () => {
  const tage = [
    tag("2026-11-02", { status: "buero", von: "09:00", bis: "17:30", eintraege: [text("t-d1", "A", "B", "C"), text("t-d2", "D")] }),
    tag("2026-11-03", { status: "einsatz", eintraege: [text("t-d1")] }),          // saisi sans heure
    tag("2026-11-04", { status: "buero", von: "08:00", bis: "16:00" }),             // statut + heure seuls : pas saisi
    tag("2026-11-05", { status: "urlaub" }),                                        // saisi, pas d'heure attendue
    tag("2026-11-07", { status: "buero", von: "10:00", bis: "12:00", eintraege: [text("t-d1")], nachgetragen: true }),   // samedi
    tag("2026-11-06", { status: "krank" }),
  ];
  const k = periodenKennzahlen(tage, "2026-11-01", "2026-11-30", { heute: "2026-11-10", ab: "2026-11-01" });

  it("toutes les clés du contrat", () => {
    for (const key of ["erfasst", "soll", "offen", "wochenende", "stunden", "tageMitZeit", "ohneZeit", "schnitt", "quote",
      "einsatz", "status", "themen", "geplant", "ziel", "nachgetragen"]) expect(k).toHaveProperty(key);
    expect(Object.keys(k.status).sort()).toEqual([...STATUS_KEYS].sort());
  });
  it("Soll, saisi, offen, week-end à part", () => {
    // 02–06 et 09–10 = 7 jours ouvrés jusqu'au 10
    expect(k.soll).toBe(7);
    expect(k.erfasst).toBe(4);            // 02, 03, 05, 06
    expect(k.offen).toBe(3);              // 04, 09, 10
    expect(k.offeneTage).toEqual(["2026-11-04", "2026-11-09", "2026-11-10"]);
    expect(k.wochenende).toBe(1);
    expect(k.quote).toBeCloseTo(4 / 7, 10);
  });
  it("heures : week-end compris, heure manquante hors moyenne", () => {
    expect(k.stunden).toBe(8.5 + 8 + 2);
    expect(k.tageMitZeit).toBe(3);
    expect(k.ohneZeit).toBe(1);           // le 03 ; urlaub/krank ne comptent pas
    expect(k.schnitt).toBe(6.17);
  });
  it("statuts, entrées, nachgetragen", () => {
    expect(k.status.buero).toBe(3);
    expect(k.status.einsatz).toBe(1);
    expect(k.einsatz).toBe(1);
    expect(k.status.urlaub).toBe(1);
    expect(k.status.krank).toBe(1);
    expect(k.themen).toBe(4);
    expect(k.geplant).toBe(1);
    expect(k.ziel).toBe(1);
    expect(k.nachgetragen).toBe(1);
  });
  it("quote bornée à 1, null sans Soll", () => {
    const voll = periodenKennzahlen([tag("2026-11-02", { eintraege: [text("t-d1")] })], "2026-11-02", "2026-11-02", { heute: "2026-11-02" });
    expect(voll.quote).toBe(1);
    const nur = periodenKennzahlen([tag("2026-11-07", { eintraege: [text("t-d1")] })], "2026-11-07", "2026-11-08", { heute: "2026-11-30" });
    expect(nur.soll).toBe(0);
    expect(nur.quote).toBeNull();
    expect(nur.wochenende).toBe(1);
    expect(nur.schnitt).toBeNull();
    // un Soll vide de jours mais avec un saisi hors Soll ne dépasse jamais 1
    const mehr = periodenKennzahlen([tag("2026-11-02", { eintraege: [text("t")] }), tag("2026-11-03", { eintraege: [text("t")] })],
      "2026-11-01", "2026-11-30", { heute: "2026-11-02" });
    expect(mehr.quote).toBe(1);
    expect(mehr.sonstige).toBe(1);        // le 03, après heute
  });
  it("un férié travaillé n'entre ni dans le Soll ni dans erfasst", () => {
    const f = periodenKennzahlen([tag("2026-12-25", { von: "09:00", bis: "11:00", eintraege: [text("t")] })], "2026-12-21", "2026-12-27", { heute: "2026-12-31" });
    expect(f.soll).toBe(4);
    expect(f.erfasst).toBe(0);
    expect(f.sonstige).toBe(1);
    expect(f.stunden).toBe(2);
  });
  it("statut feiertag : hors Soll", () => {
    const f = periodenKennzahlen([tag("2026-11-02", { status: "feiertag" })], "2026-11-02", "2026-11-03", { heute: "2026-11-30" });
    expect(f.soll).toBe(1);
    expect(f.offen).toBe(1);
    expect(f.ohneZeit).toBe(0);
  });
  it("monatsKennzahlen : la première affectation borne le Soll", () => {
    const b = bericht({ zuordnungen: [{ funktion_id: F_DISPO, art: "haupt", gueltig_ab: "2026-11-16", gueltig_bis: null }],
      tage: [tag("2026-11-16", { eintraege: [text("t-d1")] })] });
    const m = monatsKennzahlen(b, 2026, 11, "2026-11-20");
    expect(m.soll).toBe(5);               // 16–20
    expect(m.erfasst).toBe(1);
    expect(m.offen).toBe(4);
    expect(m.quote).toBeCloseTo(0.2, 10);
  });
  it("jahresUebersicht : 12 mois", () => {
    const j = jahresUebersicht(bericht({ tage }), 2026, "2026-11-10");
    expect(j).toHaveLength(12);
    expect(j[0]).toMatchObject({ monat: 1, von: "2026-01-01", bis: "2026-01-31", soll: 0 });
    expect(j[1].bis).toBe("2026-02-28");
    expect(j[10]).toMatchObject({ monat: 11, soll: 7, erfasst: 4 });
    expect(j[11].soll).toBe(0);
  });
});

// ---------- décision du coordinateur : le Soll suit l'UNION des affectations ----------
describe("Soll et affectations (départ, trou)", () => {
  const z = (art, ab, bis = null, funktion_id = F_DISPO) => ({ funktion_id, art, gueltig_ab: ab, gueltig_bis: bis });
  // haupt du 02 au 06.11, puis rien, puis vertretung à partir du 16.11 jusqu'au 18.11
  const luecke = [z("haupt", "2026-11-02", "2026-11-06"), z("vertretung", "2026-11-16", "2026-11-18", F_EMPF)];

  it("inZuordnung : haupt ou vertretung, bornes incluses", () => {
    expect(inZuordnung("2026-11-02", luecke)).toBe(true);
    expect(inZuordnung("2026-11-06", luecke)).toBe(true);
    expect(inZuordnung("2026-11-09", luecke)).toBe(false);
    expect(inZuordnung("2026-11-16", luecke)).toBe(true);
    expect(inZuordnung("2026-11-19", luecke)).toBe(false);
    expect(inZuordnung("2026-11-19", [z("haupt", "2026-11-01")])).toBe(true);   // ouverte (∞)
    expect(inZuordnung("2026-11-19", [])).toBe(false);
  });
  it("trou entre deux affectations : pas dû", () => {
    expect(sollTage("2026-11-01", "2026-11-30", { heute: "2026-11-30", zuordnungen: luecke })).toEqual([
      "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-16", "2026-11-17", "2026-11-18",
    ]);
  });
  it("affectations qui se chevauchent : un jour compte une fois", () => {
    const zz = [z("haupt", "2026-11-02", "2026-11-04"), z("vertretung", "2026-11-03", "2026-11-05", F_EMPF)];
    expect(sollTage("2026-11-02", "2026-11-08", { heute: "2026-11-30", zuordnungen: zz })).toEqual(["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05"]);
  });
  it("zuordnungen null = pas de filtre, tableau vide = rien de dû ; ab reste combinable", () => {
    expect(sollTage("2026-11-02", "2026-11-03", { heute: "2026-11-30", zuordnungen: null })).toHaveLength(2);
    expect(sollTage("2026-11-02", "2026-11-03", { heute: "2026-11-30", zuordnungen: [] })).toEqual([]);
    expect(sollTage("2026-11-01", "2026-11-30", { heute: "2026-11-30", ab: "2026-11-05", zuordnungen: luecke }))
      .toEqual(["2026-11-05", "2026-11-06", "2026-11-16", "2026-11-17", "2026-11-18"]);
  });
  it("départ en cours de mois : les jours d'après ne sont pas dus, un saisi devient « sonstige »", () => {
    const b = bericht({
      zuordnungen: [z("haupt", "2026-11-01", "2026-11-13")],
      tage: [tag("2026-11-12", { eintraege: [text("t-d1")] }), tag("2026-11-17", { von: "09:00", bis: "12:00", eintraege: [text("t-d1")] })],
    });
    const m = monatsKennzahlen(b, 2026, 11, "2026-11-30");
    expect(m.soll).toBe(10);              // 02–06, 09–13
    expect(m.erfasst).toBe(1);
    expect(m.offen).toBe(9);
    expect(m.offeneTage).not.toContain("2026-11-16");
    expect(m.sonstige).toBe(1);           // le 17, hors affectation
    expect(m.stunden).toBe(3);            // ses heures comptent
    expect(jahresUebersicht(b, 2026, "2026-11-30")[11].soll).toBe(0);
  });
  it("trou dans le mois : monatsKennzahlen", () => {
    const m = monatsKennzahlen(bericht({ zuordnungen: luecke, tage: [] }), 2026, 11, "2026-11-30");
    expect(m.soll).toBe(8);
    expect(m.offen).toBe(8);
    expect(m.quote).toBe(0);
  });
  it("tagStatusKlasse : 'leer' hors affectation, 'offen' dedans", () => {
    const H = "2026-11-24";
    expect(tagStatusKlasse(null, "2026-11-10", null, H, { zuordnungen: luecke })).toBe("leer");
    expect(tagStatusKlasse(null, "2026-11-17", null, H, { zuordnungen: luecke })).toBe("offen");
    expect(tagStatusKlasse(tag("2026-11-10", { eintraege: [text("t")] }), "2026-11-10", null, H, { zuordnungen: luecke })).toBe("erfasst");
    expect(tagStatusKlasse(null, "2026-11-10", null, H, { zuordnungen: [] })).toBe("leer");
  });
  it("kwUebersicht suit les affectations du Bericht", () => {
    const b = bericht({ zuordnungen: [z("haupt", "2026-11-01", "2026-11-18")], tage: [] });
    const u = kwUebersicht(b, "2026-11-16", "2026-11-23");
    expect(u.tage.map((t) => t.klasse)).toEqual(["offen", "offen", "offen", "leer", "leer", "we", "we"]);
    expect(u.kennzahlen.soll).toBe(3);
  });
  it("teamKennzahlen : une personne partie en cours de période", () => {
    const team = { personen: [{ profil_id: "p-cleo", email: "cleo@example.test", person: null,
      funktionen: [{ funktion_id: F_BUCH, art: "haupt", gueltig_ab: "2026-10-01", gueltig_bis: "2026-11-04" }],
      tage: [{ datum: "2026-11-02", status: "buero", von: null, bis: null, nachgetragen: false, n_erledigt: 1, n_geplant: 0, n_ziel: 0 }] }] };
    const t = teamKennzahlen(team, "2026-11-02", "2026-11-06", "2026-11-06");
    expect(t.personen[0]).toMatchObject({ soll: 3, erfasst: 1, offen: 2, ohneZeit: 1 });
    expect(t.total.soll).toBe(3);
  });
});

describe("teamKennzahlen", () => {
  const team = {
    standard: { von: "09:00", bis: "17:30" },
    personen: [
      { profil_id: "p-anna", email: "anna@example.test", person: null,
        funktionen: [{ funktion_id: F_DISPO, art: "haupt", gueltig_ab: "2026-11-01", gueltig_bis: null }],
        tage: [
          { datum: "2026-11-02", status: "buero", von: "09:00", bis: "17:30", nachgetragen: false, n_erledigt: 2, n_geplant: 1, n_ziel: 0 },
          { datum: "2026-11-03", status: "buero", von: "09:00", bis: "17:30", nachgetragen: true, n_erledigt: 0, n_geplant: 0, n_ziel: 0 },
        ] },
      { profil_id: "p-ben", email: "ben@example.test", person: null,
        funktionen: [{ funktion_id: F_BUCH, art: "haupt", gueltig_ab: "2026-11-03", gueltig_bis: null }],
        tage: [
          { datum: "2026-11-03", status: "urlaub", von: null, bis: null, nachgetragen: false, n_erledigt: 0, n_geplant: 0, n_ziel: 0 },
          { datum: "2026-11-04", status: "einsatz", von: "07:00", bis: "15:00", nachgetragen: false, n_erledigt: 1, n_geplant: 0, n_ziel: 1 },
        ] },
    ],
  };
  const t = teamKennzahlen(team, "2026-11-02", "2026-11-04", "2026-11-04");
  it("par personne", () => {
    expect(t.personen.map((p) => p.profil_id)).toEqual(["p-anna", "p-ben"]);
    expect(t.personen[0]).toMatchObject({ email: "anna@example.test", soll: 3, erfasst: 1, offen: 2, stunden: 17, themen: 2, geplant: 1, nachgetragen: 1 });
    expect(t.personen[1]).toMatchObject({ soll: 2, erfasst: 2, offen: 0, stunden: 8, quote: 1, einsatz: 1, ziel: 1 });
  });
  it("total : sommes, Ø et quote sur la somme", () => {
    expect(t.gesamt).toBe(t.total);
    expect(t.total).toMatchObject({ soll: 5, erfasst: 3, offen: 2, stunden: 25, tageMitZeit: 3, themen: 3, nachgetragen: 1 });
    expect(t.total.schnitt).toBe(8.33);
    expect(t.total.quote).toBeCloseTo(0.6, 10);
    expect(t.total.status.buero).toBe(2);
    expect(t.total.status.urlaub).toBe(1);
  });
  it("équipe vide", () => {
    expect(teamKennzahlen(null, "2026-11-01", "2026-11-30", "2026-11-30").personen).toEqual([]);
  });
});

// ---------- tâches d'un jour ----------
describe("themenAmTag", () => {
  it("haupt en vigueur, ordre fonction puis tâche", () => {
    expect(ids(themenAmTag(bericht(), "2026-11-10"))).toEqual([
      [F_DISPO, ["t-d1", "t-d2"], false],
      [F_BUCH, ["t-b1"], false],
    ]);
  });
  it("tâche datée : visible seulement dans sa période", () => {
    expect(ids(themenAmTag(bericht(), "2026-11-21"))[0]).toEqual([F_DISPO, ["t-d1", "t-d2", "t-d3"], false]);
    expect(ids(themenAmTag(bericht(), "2026-11-23"))[0]).toEqual([F_DISPO, ["t-d1", "t-d2"], false]);
  });
  it("affectation haupt close : la fonction disparaît", () => {
    expect(ids(themenAmTag(bericht(), "2026-11-16"))).toEqual([[F_DISPO, ["t-d1", "t-d2"], false]]);
  });
  it("vertretung seulement les jours de vertretung_aktiv", () => {
    expect(ids(themenAmTag(bericht(), "2026-11-17")).map((g) => g[0])).not.toContain(F_EMPF);
    expect(ids(themenAmTag(bericht(), "2026-11-18"))).toEqual([
      [F_DISPO, ["t-d1", "t-d2"], false],
      [F_EMPF, ["t-e1"], true],
    ]);
  });
  it("une tâche passée mais avec une entrée ce jour reste visible", () => {
    const b = bericht({
      themen: [...bericht().themen, { id: "t-alt", funktion_id: F_DISPO, titel: "Altes Thema", position: 0, gueltig_ab: "2026-10-01", gueltig_bis: "2026-10-31" }],
      tage: [tag("2026-11-17", { eintraege: [text("t-alt"), text("t-b1")] })],
    });
    expect(ids(themenAmTag(b, "2026-11-17"))).toEqual([
      [F_DISPO, ["t-alt", "t-d1", "t-d2"], false],
      [F_BUCH, ["t-b1"], false],                      // Buchhaltung close au 15, mais une entrée le 17
    ]);
    expect(ids(themenAmTag(b, "2026-11-19")).flatMap((g) => g[1])).not.toContain("t-alt");
  });
  it("entrée sur une fonction de remplacement hors jour actif : groupe vertretung", () => {
    const b = bericht({ tage: [tag("2026-11-19", { eintraege: [text("t-e1")] })] });
    expect(ids(themenAmTag(b, "2026-11-19"))).toContainEqual([F_EMPF, ["t-e1"], true]);
  });
  it("haupt et vertretung sur la même fonction : haupt l'emporte", () => {
    const b = bericht({ zuordnungen: [...bericht().zuordnungen, { funktion_id: F_EMPF, art: "haupt", gueltig_ab: "2026-11-18", gueltig_bis: "2026-11-18" }] });
    expect(ids(themenAmTag(b, "2026-11-18"))).toContainEqual([F_EMPF, ["t-e1"], false]);
  });
  it("avant la première affectation, rien", () => {
    expect(themenAmTag(bericht(), "2026-10-30")).toEqual([]);
    expect(themenAmTag(null, "2026-11-10")).toEqual([]);
  });
});

// ---------- calendrier ----------
describe("monatsGitter", () => {
  it("commence lundi, finit dimanche, débordements marqués", () => {
    const g = monatsGitter(2026, 12);
    expect(g[0][0]).toMatchObject({ datum: "2026-11-30", imMonat: false, wochenende: false, kw: 49 });
    expect(g[0][1]).toMatchObject({ datum: "2026-12-01", imMonat: true });
    for (const w of g) {
      expect(w).toHaveLength(7);
      expect(new Date(w[0].datum + "T12:00:00Z").getUTCDay()).toBe(1);
      expect(w[5].wochenende && w[6].wochenende).toBe(true);
    }
    const last = g[g.length - 1];
    expect(last[6].datum).toBe("2027-01-03");
    expect(g.flat().find((d) => d.datum === "2026-12-25").feiertag).toBe(true);
    expect(g.flat().filter((d) => d.imMonat)).toHaveLength(31);
  });
  it("un mois qui commence lundi n'a pas de débordement avant", () => {
    const g = monatsGitter(2027, 3);   // 2027-03-01 est un lundi
    expect(g[0][0]).toMatchObject({ datum: "2027-03-01", imMonat: true });
    expect(g.flat().find((d) => d.datum === "2027-03-26").feiertag).toBe(true);
  });
  it("février 2027 : 4 semaines pile", () => {
    expect(monatsGitter(2027, 2)).toHaveLength(4);
    expect(monatsGitter(2027, 13)).toEqual([]);
  });
});

describe("KW", () => {
  it("à cheval sur deux mois", () => {
    expect(kwVon("2026-12-02")).toMatchObject({ kw: 49, jahr: 2026, von: "2026-11-30", bis: "2026-12-06" });
  });
  it("à cheval sur deux années : KW 53/2026 et KW 1/2026", () => {
    const w = kwVon("2027-01-01");
    expect(w).toMatchObject({ kw: 53, jahr: 2026, von: "2026-12-28", bis: "2027-01-03" });
    expect(w.tage).toHaveLength(7);
    expect(kwVon("2027-01-04")).toMatchObject({ kw: 1, jahr: 2027, von: "2027-01-04" });
    expect(kwVon("2025-12-31")).toMatchObject({ kw: 1, jahr: 2026, von: "2025-12-29", bis: "2026-01-04" });
  });
  it("kwLabel", () => {
    expect(kwLabel("2027-01-01")).toBe("KW 53 · 28.12.2026 – 03.01.2027");
    expect(kwLabel("2026-11-24")).toBe("KW 48 · 23.11.2026 – 29.11.2026");
    expect(kwLabel("kaputt")).toBe("");
  });
  it("heure d'été : la semaine du changement garde ses 7 jours", () => {
    expect(kwVon("2027-03-28").tage).toEqual(["2027-03-22", "2027-03-23", "2027-03-24", "2027-03-25", "2027-03-26", "2027-03-27", "2027-03-28"]);
    expect(kwVon("2026-10-25").von).toBe("2026-10-19");
  });
  it("kwUebersicht", () => {
    const b = bericht({ tage: [tag("2026-11-23", { von: "09:00", bis: "17:30", eintraege: [text("t-d1")] }), tag("2026-11-25", { status: "urlaub" })] });
    const u = kwUebersicht(b, "2026-11-26", "2026-11-24");
    expect(u).toMatchObject({ kw: 48, jahr: 2026, von: "2026-11-23", bis: "2026-11-29" });
    expect(u.label).toBe("KW 48 · 23.11.2026 – 29.11.2026");
    expect(u.tage.map((t) => t.klasse)).toEqual(["erfasst", "heute", "urlaub", "leer", "leer", "we", "we"]);
    expect(u.tage[0].stunden).toBe(8.5);
    expect(u.kennzahlen).toMatchObject({ soll: 2, erfasst: 1, offen: 1, stunden: 8.5 });
  });
});

describe("tagStatusKlasse", () => {
  const H = "2026-11-24";
  it("toutes les classes", () => {
    expect(tagStatusKlasse(tag("2026-11-20", { eintraege: [text("t")] }), "2026-11-20", null, H)).toBe("erfasst");
    expect(tagStatusKlasse(null, "2026-11-20", null, H)).toBe("offen");
    expect(tagStatusKlasse(tag("2026-11-20", { status: "buero" }), "2026-11-20", null, H)).toBe("offen");
    expect(tagStatusKlasse(null, H, null, H)).toBe("heute");
    expect(tagStatusKlasse(null, "2026-11-22", null, H)).toBe("we");
    expect(tagStatusKlasse(null, "2026-12-25", null, "2026-12-30")).toBe("feiertag");
    expect(tagStatusKlasse(tag("2026-11-19", { status: "feiertag" }), "2026-11-19", null, H)).toBe("feiertag");
    expect(tagStatusKlasse(tag("2026-11-19", { status: "urlaub" }), "2026-11-19", null, H)).toBe("urlaub");
    expect(tagStatusKlasse(tag("2026-11-19", { status: "krank" }), "2026-11-19", null, H)).toBe("krank");
    expect(tagStatusKlasse(tag("2026-11-19", { status: "frei" }), "2026-11-19", null, H)).toBe("frei");
    expect(tagStatusKlasse(null, "2026-11-26", null, H)).toBe("leer");
  });
  it("feiertage passés par l'appelant, et la première affectation", () => {
    expect(tagStatusKlasse(null, "2026-11-20", new Set(["2026-11-20"]), H)).toBe("feiertag");
    expect(tagStatusKlasse(null, "2026-12-25", [], "2026-12-30")).toBe("offen");
    expect(tagStatusKlasse(null, "2026-11-02", null, H, { ab: "2026-11-10" })).toBe("leer");
  });
  it("un jour saisi aujourd'hui reste « erfasst »", () => {
    expect(tagStatusKlasse(tag(H, { eintraege: [text("t")] }), H, null, H)).toBe("erfasst");
  });
});

describe("petits outils", () => {
  it("tagIso et istWochenende", () => {
    expect(tagIso("2026-11-24")).toBe("2026-11-24");
    expect(tagIso("2026-02-30")).toBe("");
    expect(tagIso(new Date(Date.UTC(2026, 2, 28, 23, 30)))).toBe("2026-03-29");   // déjà le 29 à Berlin
    expect(istWochenende("2026-11-28")).toBe(true);
    expect(istWochenende("2026-11-27")).toBe(false);
  });
  it("aucune horloge cachée : sans heute, le Soll n'est pas borné", () => {
    expect(sollTage("2030-01-07", "2030-01-08")).toEqual(["2030-01-07", "2030-01-08"]);
  });
});
