// P-INNEN-NUR-BILD · 20.12.2026 — les cas des bancs « nur Bild » (clé fix:planspiel_innen_nur_bild_1220) : les 14 domaines de
// _faelle2.js, plus Kraftstoff, Mitarbeiter, Baustelle et Projekte, chacun lu par son LECTEUR RÉEL.
// DONNÉES INVENTÉES ET NEUTRES : aucun nom de personne (les Mitarbeiter n'ont qu'un id), aucune donnée de paie, aucun motif
// d'absence, aucun montant de paie.
import { FAELLE, HEUTE } from "./_faelle2.js";
import { lesenInnenKraftstoff } from "../../../kraftstoff.js";
import { lesenInnenMitarbeiter } from "../../../mitarbeiter.js";
import { lesenInnenBaustelle } from "../../../baustelle.js";
import { lesenInnenProjekte } from "../../../projekte.js";
import { lesenInnenSignale } from "../../../signale.js";
import MitarbeiterAnsicht from "../../mitarbeiter.jsx";
import BaustelleAnsicht from "../../baustelle.jsx";

export { HEUTE };

const kraftstoff = {
  domaene: "kraftstoff", titel: "Kraftstoff",
  lesen: (q) => lesenInnenKraftstoff(q, { profil: "kraftstoff", heute: HEUTE, rechte: ["fuel"] }),
  voll: () => ({
    leitstand: {
      anfragen: [
        { id: "a1", maId: "m1", status: "eingereicht", fahrzeugId: "fz-1", kmBerechnet: 40, schichtInfo: { datum: "2026-12-17" }, beleg: null },
        { id: "a2", maId: "m2", status: "angenommen", schichtInfo: { datum: "2026-12-15" }, transaktion: { id: "t2" }, beleg: { status: "fehlt" } },
        { id: "a3", maId: "m1", status: "angenommen", schichtInfo: { datum: "2026-12-22" }, transaktion: { id: "t3" }, beleg: null },
        { id: "a4", maId: "m3", status: "beleg_erhalten", schichtInfo: { datum: "2026-12-10" }, transaktion: { id: "t4" }, beleg: { status: "eingereicht" } },
      ],
      rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [{ id: "b9", deletedAt: "2026-12-16T10:00:00Z" }],
    },
    fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-YY 1", typ: "auto", status: "verfuegbar" }],
    signale: [{ code: "kraftstoff_offen", anfrageId: "a1" }], baustellen: [], mitarbeiter: [],
  }),
};

const mitarbeiter = {
  domaene: "mitarbeiter", titel: "Mitarbeiter", Ansicht: MitarbeiterAnsicht,
  lesen: (q) => lesenInnenMitarbeiter(q, { profil: "chefin", heute: HEUTE, rechte: null }),
  voll: () => ({
    mitarbeiter: [{ id: "m1" }, { id: "m2" }],
    schichten: [{ ma: "m1", datum: "2026-12-16", baustelle: "b1", baustelleName: "Teststelle" }],
    antraege: [
      { ma: "m1", art: "material", status: "offen", datum: "2026-12-15" },
      { ma: "m1", art: "schichttausch", status: "genehmigt", datum: "2026-12-17" },
      { ma: "m2", art: "kleidung", status: "offen", datum: "2026-12-16" },
    ],
    tankanfragen: [{ ma: "m1", datum: "2026-12-16", status: "eingereicht" }, { ma: "m2", datum: "2026-12-17", status: "angenommen" }],
    tagesberichte: [], ln: [], unterkunft: [], fahrgemeinschaft: [], nachrichten: [], dossiers: { ketten: [] },
  }),
};

const baustelle = {
  domaene: "baustelle", titel: "Baustelle", Ansicht: BaustelleAnsicht,
  lesen: (q) => lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b1" }),
  voll: () => ({
    baustellen: [{ id: "b1", name: "Baustelle Muster A", adresse: "Teststraße 1" }],
    mitarbeiter: [{ id: "m1" }, { id: "m2" }],
    schichten: [
      { baustelle: "b1", datum: "2026-12-14", von: "07:00", bis: "15:00", kasten: 1, ma: "m1" },
      { baustelle: "b1", datum: "2026-12-15", kasten: 1, ma: "m2", abwesend: true },
      { baustelle: "b1", datum: "2026-12-16", von: "07:00", bis: "15:00", kasten: 2, ma: "" },
    ],
    material: [], lager: [], fahrzeuge: [],
    unterkunft: [{ ma: "m1", baustelle: "b1", von: "2026-12-13", bis: "2026-12-19" }],
    tagesberichte: [{ baustelle: "b1", datum: "2026-12-15", status: "eingereicht" }],
    ln: [{ baustelle: "b1", datum: "2026-12-16", status: "geprueft" }],
    signale: [], dossiers: { ketten: [] },
  }),
};

// Projekte : seulement les sources que lit déjà lesen/innen/projekte.js (projekte, nachtraege, weeks, baustellen, signale)
export const PROJEKTE = {
  domaene: "projekte", titel: "Projekte",
  lesen: (q) => lesenInnenProjekte(q, { profil: "projektmanager", heute: HEUTE, rechte: ["projekte"] }),
  voll: () => ({
    projekte: [
      { id: "p1", titel: "Gleisbau Nord", anrs: ["A-100"], zeitraum: { von: "2026-10-01", bis: "2027-02-01" } },
      { id: "p2", titel: "Weichen Süd", anrs: ["A-200"], zeitraum: { von: "2026-12-01", bis: "2026-12-31" }, archiviert: true },
    ],
    nachtraege: [
      { id: "n1", projektId: "p1", nr: "NT-1", typ: "stunden", status: "eingereicht", updatedAt: "2026-12-16T08:00:00Z" },
      { id: "n2", projektId: "p1", nr: "NT-2", typ: "material", status: "abgelehnt", updatedAt: "2026-12-15T08:00:00Z" },
    ],
    weeks: [], baustellen: [], signale: [],
  }),
};

// Signale avec plus de 12 Signalarten lues (le « +N weitere » du quartier) : la même source que _faelle2.js, la file entière
export const SIGNALE_VIELE = {
  domaene: "signale", titel: "Signale",
  lesen: (q) => lesenInnenSignale(q, { profil: "chefin", heute: HEUTE, rechte: ["lage", "msgs"] }),
  voll: () => FAELLE.find((f) => f.domaene === "signale").voll(),
};

export const ALLE = [kraftstoff, mitarbeiter, baustelle, ...FAELLE];
