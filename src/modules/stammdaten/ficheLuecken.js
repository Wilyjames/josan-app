// ============================================================
//  AUD-D02-G1-003 (05.11.2026, Business-Audit, lot E1) — LA FICHE
//  INCOMPLÈTE SE DIT.
//
//  Constat (g1, SQL lecture seule) : sur 137 fiches Mitarbeiter actives,
//  20 sans Funktion, 120 sans DATEV-PNr., 127 sans Eintritt — et aucun
//  écran ne le disait. Attendu (PROMPT §5.4.6 / §5.5.3) : une fiche active
//  porte Funktion (planification, taux), DATEV-PNr. (export Lohn) et
//  Eintritt (Urlaub au prorata, Lohn) ; à défaut Stammdaten le signale en
//  NOMMANT les champs manquants.
//
//  Lecture seule : rien n'est écrit, aucun droit n'est donné ni ôté — la
//  liste est rendue dans la vue `stamm`, déjà réservée à ses profils.
//  La Funktion se lit par `bestaetigteFunktionen` (Zuordnung de la
//  Verwaltung d'abord, fiche ensuite) : la même autorité que la liste
//  « Mitarbeiter nach Funktion einordnen » juste dessous ; la DATEV-PNr.
//  par `datevPnr` (le format valide, comme l'export).
// ============================================================
import { clean } from "../../lib/format.js";
import { bestaetigteFunktionen } from "../../lib/funktionsliste.js";
import { datevPnr } from "../../lib/datevPersonalnr.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Les champs obligatoires, dans l'ordre d'affichage, avec l'endroit où l'on
 *  les complète (l'écran le dit : une alerte sans chemin ne sert à rien). */
export const FICHE_PFLICHT = Object.freeze([
  { feld: "funktion", label: "Funktion", wo: "Stammdaten › Mitarbeiter nach Funktion einordnen" },
  { feld: "datevPnr", label: "DATEV-PNr.", wo: "Lohn › Stundenlöhne (Spalte DATEV-PNr.)" },
  { feld: "eintritt", label: "Eintritt", wo: "Spalte « Eintritt » dieser Tabelle oder Stammdaten-Import" },   // 05.11.2026 · lot E2 : le champ se saisit sur la ligne
]);

/** Une fiche est-elle active à la date `heute` ? (désactivée ou sortie : non) */
export function ficheAktiv(ma, heute) {
  if (!ma || ma.aktiv === false) return false;
  const aus = String(ma.austritt || "");
  return !(ISO.test(aus) && heute && aus < heute);
}

/** Les libellés des champs obligatoires qui manquent à UNE fiche. */
export function ficheLuecken(ma, maFunktionen = null) {
  const fehlt = [];
  if (!bestaetigteFunktionen(ma, maFunktionen).codes.length) fehlt.push("Funktion");
  if (!datevPnr(ma)) fehlt.push("DATEV-PNr.");
  if (!ISO.test(String((ma && ma.eintritt) || ""))) fehlt.push("Eintritt");
  return fehlt;
}

/** Toutes les fiches actives incomplètes : [{ id, name, fehlt: [...] }] et le
 *  compte par champ. */
export function ficheLueckenListe(sd, maFunktionen = null, heute = "") {
  const liste = [];
  const jeFeld = { Funktion: 0, "DATEV-PNr.": 0, Eintritt: 0 };
  let aktiv = 0;
  for (const m of (sd && sd.mitarbeiter) || []) {
    if (!ficheAktiv(m, heute)) continue;
    aktiv++;
    const fehlt = ficheLuecken(m, maFunktionen);
    if (!fehlt.length) continue;
    for (const f of fehlt) jeFeld[f]++;
    liste.push({ id: m.id || "", name: clean(m.name) || "—", fehlt });
  }
  return { aktiv, liste, jeFeld };
}
