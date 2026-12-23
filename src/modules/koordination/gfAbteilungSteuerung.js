// ============================================================
//  gfAbteilungSteuerung — T45.5 (19.11.2026, M6.a2-droits).
//
//  Phrase du propriétaire (16.11, ~17:44Z, DECISIONS-PROPRIETAIRE l.1290) :
//  il voulait que CHAQUE menu de la Geschäftsführung donne des outils de
//  pilotage par Abteilung, pour toutes les Abteilungen sauf Disposition et
//  Kommunikation — PAS qu'on retire les menus.
//
//  Donc : le menu ne change pas (NAVG, la ligne NAV d'App.jsx, les droits :
//  rien n'est touché). Quand la Geschäftsführung (chefin) ouvre un écran d'un
//  groupe de menu qui appartient à une Abteilung, une « Steuerungsleiste » de
//  CETTE Abteilung se pose en tête de l'écran : sa Lage (Ampel, chiffres,
//  alarmes ⚠ — la tuile du Zahlen-Cockpit, mêmes calculs), ses Aufgaben
//  (offen / überfällig / blockiert), ses Ziele (offen / gemeldet = zu prüfen),
//  ses Berichte neufs, et les gestes qui y mènent (écrans existants, déjà dans
//  l'allow de la GF). Lecture seule : aucune écriture, aucun droit, aucune
//  migration.
//
//  Disposition = PLANUNG (Material et Kraftstoff y vivent, même ligne de NAVG)
//  + MATERIAL + KRAFTSTOFF + UNTERKUNFT & FAHRTEN (PLAN gf38 l.18) ;
//  Kommunikation = KOMMUNIKATION. Ces groupes ne reçoivent rien.
//
//  Clé NEUVE `gf:abteilung_steuerung_1119`, valeur "an" seule allume ; absente
//  ou autre valeur : AUS = l'écran d'aujourd'hui, rien n'est monté. Les trois
//  clés GF refusées par le propriétaire (16.11 17:46Z) ne sont ni lues ni
//  réutilisées ici.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { abteilungsAmpel, AMPEL_TEXT, NICHT_GEMESSEN } from "./gfKontrolle.js";
import { istUeberfaellig, berichtStatus } from "./logic.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

export const GF_ABTEILUNG_SCHALTER = "gf:abteilung_steuerung_1119";
/** "an" seul allume ; absent ou autre valeur : AUS. */
export const gfAbteilungSteuerungAn = () => { try { return schalterAn(GF_ABTEILUNG_SCHALTER) === true; } catch { return false; } };

/** Qui reçoit les outils : un DROIT de role_permissions (catalogue : sonder.gf_abteilung_steuerung,
 *  standard la Geschäftsführung), pas un nom de rôle (Rechte-Regel ③, banc rollen-inventar-wache). */
export const GF_STEUERUNG_RECHT = "sonder.gf_abteilung_steuerung";
export const darfGfSteuerung = (drole) => rechtOderStandard("sonder.gf_abteilung_steuerung", String(drole == null ? "" : drole), ["chefin"]);
/** Le groupe dont l écran lit en plus les Nichtkonformitäten (tuile QM). */
export const GF_STEUERUNG_NK_GRUPPE = "QUALITÄT";

/** Groupe de menu (NAVG) → Abteilung (rolle des tuiles du Zahlen-Cockpit). */
export const GF_STEUERUNG_GRUPPEN = Object.freeze({
  "KOORDINATION": "teamleiter",
  "STATISTIK": "statistiker",
  "FUHRPARK": "fuhrpark",
  "PERSONAL & KOSTEN": "verwaltung",
  "LOHN": "lohn",
  "VERWALTUNG": "verwaltung",
  "PROJEKTMANAGEMENT": "projektmanager",
  "QUALITÄT": "qm",
});

/** Les Abteilungen dont la tuile ne lit aucun chiffre de l'année (firmenErgebnis) ; banc gf-leiste-ohne-jahr-1223. */
export const GF_STEUERUNG_OHNE_JAHR = Object.freeze(["teamleiter", "projektmanager", "qm"]);

/** Disposition et Kommunikation : jamais d'outil (ordre du propriétaire). */
export const GF_STEUERUNG_OHNE = Object.freeze(["PLANUNG", "MATERIAL", "KRAFTSTOFF", "UNTERKUNFT & FAHRTEN", "KOMMUNIKATION"]);

/** Le nom lisible d'une Abteilung (le titre de sa tuile, ou celui-ci si elle n'en a pas). */
export const GF_STEUERUNG_TITEL = Object.freeze({
  teamleiter: "Koordination", statistiker: "Statistik", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung",
  lohn: "Lohnbuchhaltung", projektmanager: "Projektmanagement", qm: "Qualitätsmanagement",
});

/** Le groupe de menu d'une vue, lu dans le menu MONTRÉ (`nav` = [[grp, [[view, label, ic]…]]…]). */
export function gruppeVon(view, nav) {
  for (const g of Array.isArray(nav) ? nav : []) {
    if (g && Array.isArray(g[1]) && g[1].some((e) => e && e[0] === view)) return g[0];
  }
  return null;
}

/** L'Abteilung à piloter pour (profil, vue) — null quand rien ne doit se monter :
 *  AUS, autre profil que la GF, vue hors menu, groupe sans Abteilung, Disposition, Kommunikation. */
export function gfSteuerungZiel(drole, view, nav, an = gfAbteilungSteuerungAn) {
  if (!darfGfSteuerung(drole)) return null;
  if (an() !== true) return null;
  const gruppe = gruppeVon(view, nav);
  if (!gruppe || GF_STEUERUNG_OHNE.includes(gruppe)) return null;
  const rolle = GF_STEUERUNG_GRUPPEN[gruppe] || null;
  return rolle ? { gruppe, rolle } : null;
}

const TODO_FERTIG = new Set(["erledigt", "geprueft", "storniert", "verworfen"]);
const ZIEL_FERTIG = new Set(["erreicht", "verfehlt"]);

/** Les outils d'UNE Abteilung, en données (pur).
 *  `kachel`   : la tuile de l'Abteilung (gfAbteilungsKontrolle / abteilungsKacheln), ou null ;
 *  `todos`, `ziele`, `berichte` : les listes de useKoordination, ou null si NON LUES
 *  (on ne dit jamais « 0 » pour ce qui n'a pas été lu). */
export function gfAbteilungWerkzeuge({ rolle, kachel = null, todos = null, ziele = null, berichte = null, jetzt = new Date() } = {}) {
  const ampel = kachel ? abteilungsAmpel(kachel, null) : "";
  const offeneTodos = Array.isArray(todos) ? todos.filter((t) => t && t.besitzerRolle === rolle && !TODO_FERTIG.has(t.status)) : null;
  const offeneZiele = Array.isArray(ziele) ? ziele.filter((z) => z && z.rolle === rolle && !ZIEL_FERTIG.has(z.status)) : null;
  const neueBerichte = Array.isArray(berichte) ? berichte.filter((b) => b && b.abteilung === rolle && berichtStatus(b) === "neu") : null;
  const n = (l) => (l ? l.length : null);
  return {
    rolle,
    titel: (kachel && kachel.titel) || GF_STEUERUNG_TITEL[rolle] || rolle,
    ic: (kachel && kachel.ic) || "•",
    ampel, ampelText: AMPEL_TEXT[ampel],
    haupt: kachel ? kachel.haupt : NICHT_GEMESSEN,
    metriken: kachel && Array.isArray(kachel.metriken) ? kachel.metriken : [],
    aufgaben: {
      offen: n(offeneTodos),
      ueberfaellig: offeneTodos ? offeneTodos.filter((t) => istUeberfaellig(t, jetzt)).length : null,
      blockiert: offeneTodos ? offeneTodos.filter((t) => t.status === "blockiert").length : null,
    },
    ziele: {
      offen: n(offeneZiele),
      zuPruefen: offeneZiele ? offeneZiele.filter((z) => z.status === "gemeldet").length : null,
    },
    berichte: { neu: n(neueBerichte) },
    // Les gestes : des écrans EXISTANTS, ouverts seulement si l'allow de la GF les porte (istErreichbar).
    gesten: [
      ["todosall", "Aufgaben ansehen"],
      ["ziele", "Ziele ansehen"],
      ["berichte", "Berichte lesen"],
      ["entscheidungen", "Entscheidungen"],
    ],
  };
}
