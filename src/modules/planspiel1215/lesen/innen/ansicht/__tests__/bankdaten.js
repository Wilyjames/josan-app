// PLANSPIEL-3 · 18.12.2026 — LOT 11 : données de banc des vues spéciales (KW 51/2026, données inventées).
// Les vues reçoivent la SORTIE des lecteurs purs ; ce module la calcule à partir de sources factices.
// Pièges posés exprès (la vue ne doit jamais les montrer) : motif d'absence, lieu d'Unterkunft, prix, paie, Vorschuss.
import { lesenInnenBaustelle } from "../../baustelle.js";
import { lesenInnenMitarbeiter } from "../../mitarbeiter.js";
import { lesenInnenWochenplan } from "../../wochenplan.js";
import { wocheKw51 } from "../../__tests__/_domaenen-hilfe.js";
import { PROFIL_INNEN } from "../../profil/index.js";

// Profils : dossiers de la KW 51 (même forme que le banc profil-innen), dont un Ablauf de paie (jamais nommé à l'écran)
const kette = (id, modell, schritte, lage) => ({ kette: { id, kontext: { folge: { modell, schritte } } }, lage });
export const QUELLEN_PROFIL = {
  dossiers: { ketten: [
    kette("k1", { id: "d1_app_woche_anlegen", name: "Woche anlegen" }, [{ nr: 1, profil: "einsatzleiter" }, { nr: 2, profil: "chefin" }],
      [{ nr: 1, titel: "Woche anlegen", stand: "offen", aufgabe: { deadline: "2026-12-17" } }, { nr: 2, titel: "Freigeben", stand: "spaeter" }]),
    kette("k2", { id: "d1_app_plan_versand", name: "Plan versenden" }, [{ nr: 1, profil: "einsatzleiter" }, { nr: 2, profil: "chefin" }],
      [{ nr: 1, titel: "Plan senden", stand: "erledigt", aufgabe: { erledigtAm: "2026-12-15T09:00:00Z" } }, { nr: 2, titel: "Rückläufe prüfen", stand: "offen", aufgabe: { deadline: "2026-12-18" } }]),
    kette("k3", { id: "personal_lohn_monat", name: "Lohn Monat" }, [{ nr: 1, profil: "chefin" }], [{ nr: 1, titel: "Lohn prüfen", stand: "offen", aufgabe: { deadline: "2026-12-16" } }]),
  ] },
  schalter: {},
  ansichtenVon: (p) => (p === "einsatzleiter" ? ["plan", "lage", "koord"] : p === "chefin" ? ["lage", "cockpit", "finanzen", "plan"] : []),
};

export const HEUTE = "2026-12-16";
export const PIEGES = ["Krankheit", "Pension Adler", "Kassel", "99", "Vorschuss", "500", "Lohn"];

const MA = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }, { id: "m3", name: "Cem Celik" }];
const S = (datum, von, bis, kasten, ma, extra = {}) => ({ baustelle: "b1", datum, von, bis, kasten, ma, ...extra });

export const QUELLEN_BAUSTELLE = {
  baustellen: [{ id: "b1", name: "BS Nord – Gleis 4", adresse: "Bahnhofstraße 1" }],
  mitarbeiter: MA,
  schichten: [
    S("2026-12-14", "07:00", "15:30", 3, "m1"), S("2026-12-14", "07:00", "15:30", 3, "m2"),
    S("2026-12-15", "06:00", "14:30", 3, "m1"), S("2026-12-15", "06:00", "14:30", 3, "m2", { abwesend: true, grund: "Krankheit" }),
    S("2026-12-16", "22:00", "06:00", 4, "m3"), S("2026-12-16", "07:00", "15:30", 3, "m1"),
    S("2026-12-17", "07:00", "15:30", 3, "m1"), S("2026-12-18", "07:00", "12:00", 3, "m3"),
  ],
  material: [
    { baustelle: "b1", datum: "2026-12-15", kasten: 3, artikel: "a7", menge: 2, einheit: "t", preis: 99 },
    { baustelle: "b1", datum: "2026-12-15", kasten: 3, text: "Kabelbinder" },
    { baustelle: "b1", datum: "2026-12-16", kasten: 4, artikel: "a8", menge: 12, einheit: "Stk." },
  ],
  lager: [{ id: "a7", name: "Schotter 0/32" }, { id: "a8", name: "Warnleuchte" }],
  fahrzeuge: [{ baustelle: "b1", datum: "2026-12-15", kasten: 3, fahrzeug: "F-XY 12" }, { baustelle: "b1", datum: "2026-12-16", kasten: 4, fahrzeug: "KS-AB 7" }],
  unterkunft: [{ ma: "m1", baustelle: "b1", von: "2026-12-13", bis: "2026-12-19", ort: "Pension Adler in Kassel", preis: 99 },
    { ma: "m3", baustelle: "b1", von: "2026-12-15", bis: "2026-12-18", ort: "Pension Adler" }],
  tagesberichte: [{ baustelle: "b1", datum: "2026-12-15", status: "eingereicht" }],
  ln: [{ baustelle: "b1", datum: "2026-12-14", status: "geprueft" }],
  signale: [{ baustelle: "b1", id: "ln_fehlt", name: "LN fehlt", datum: "2026-12-16" }],
  dossiers: { ketten: [] },
};

export const QUELLEN_MITARBEITER = {
  mitarbeiter: MA,
  schichten: [
    { ma: "m1", datum: "2026-12-14", baustelle: "BS Nord – Gleis 4", von: "07:00", bis: "15:30", lohn: 99 },
    { ma: "m1", datum: "2026-12-15", baustelle: "BS Nord – Gleis 4", abwesend: true, grund: "Krankheit" },
    { ma: "m1", datum: "2026-12-16", baustelle: "BS Nord – Gleis 4" },
    { ma: "m1", datum: "2026-12-17", baustelle: "BS Süd" },
    { ma: "m1", datum: "2026-12-22", baustelle: "BS West" },
  ],
  antraege: [
    { ma: "m1", art: "Urlaub", status: "offen", von: "2026-12-21", bis: "2026-12-23", grund: "Familie" },
    { ma: "m1", art: "Vorschuss", status: "offen", datum: "2026-12-16", betrag: 500 },
    { ma: "m1", art: "Material", status: "genehmigt", datum: "2026-12-14" },
  ],
  unterkunft: [{ ma: "m1", von: "2026-12-13", bis: "2026-12-19", ort: "Pension Adler in Kassel", preis: 99 }],
  fahrgemeinschaft: [{ ma: "m1", datum: "2026-12-14", rolle: "fahrer" }, { ma: "m1", datum: "2026-12-16", rolle: "mitfahrer" }],
};

export const QUELLEN_WOCHENPLAN = {
  weeks: wocheKw51(),
  sperren: [{ maId: "m1", datum: "2026-12-14", grund: "Krankheit" }, { maId: "m3", datum: "2026-12-17", grund: "Krankheit" }],
  baustellen: [{ id: "bs1", name: "BS Nord" }, { id: "bs2", name: "BS Süd" }],
  mitarbeiter: MA,
  signale: [],
};

/** Sorties des lecteurs pour un profil donné (« chefin » = bureau, noms visibles). */
export function bank(profil = "chefin") {
  return {
    baustelle: lesenInnenBaustelle(QUELLEN_BAUSTELLE, { profil, heute: HEUTE, ziel: "b1" }),
    baustellen: lesenInnenBaustelle(QUELLEN_BAUSTELLE, { profil, heute: HEUTE }),   // sans ziel : l'aperçu de la KW
    mitarbeiter: lesenInnenMitarbeiter(QUELLEN_MITARBEITER, { profil, heute: HEUTE, ma: "m1" }),
    profilChefin: PROFIL_INNEN.chefin(QUELLEN_PROFIL, { profil, heute: HEUTE }),
    profilEinsatzleiter: PROFIL_INNEN.einsatzleiter(QUELLEN_PROFIL, { profil, heute: HEUTE }),
    wochenplan: lesenInnenWochenplan(QUELLEN_WOCHENPLAN, { profil, heute: HEUTE, rechte: ["plan"] }),
  };
}
