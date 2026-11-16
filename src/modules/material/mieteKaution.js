// ============================================================
//  11.11.2026 · MIETMATERIAL — LE REMBOURSEMENT DE LA KAUTION, selon la
//  DÉCISION adoptée (bus 20261111T034038Z-M1-A-sisj, point 2 ; complément
//  …035316Z-M1-A-qs4m) : « une Kaution non rendue est de l'argent perdu que
//  personne ne voit ». Par location avec Kaution : « offen / erstattet » +
//  date, saisi à « Rückgabe bestätigen » ou après ; liste « Kaution offen »
//  dans la Buchhaltung. HORS COÛTS (aucun total ne change). État ET montant
//  aux SEULS profils `mieteGeldSicht` — à l'écran ET à la porte.
//
//  LE STOCKAGE : un champ de la ligne, `kautionErstattet = { am, von, ts }`
//  ou null (offen). `mieteSpeichern` fusionne `{ ...alt, ...saisie }` : une
//  modification le garde. Sans migration (tiroir `miete` de state:material).
//  La porte est `mieteKautionSetzen` (repository.js, fin de fichier, même
//  file `seriellesRepository(MATERIAL_KEY)` et même garde que ses sœurs).
// ============================================================
import { kaution, mieteTag, tageZwischen, istArchiviert } from "./miete.js";

export const KAUTION_STATUS_WORT = Object.freeze({ offen: "Kaution offen", erstattet: "Kaution erstattet" });
export const KAUTION_FEHLER = Object.freeze({
  recht: "Die Kaution erfassen nur Profile, die die Beträge sehen",
  unbekannt: "Mietvorgang nicht gefunden",
  archiviert: "Der Mietvorgang ist archiviert — erst wiederherstellen",
  keine: "Für diesen Mietvorgang ist keine Kaution hinterlegt",
  datum: "Das Erstattungsdatum fehlt oder ist kein Datum",
  zukunft: "Eine Erstattung in der Zukunft lässt sich nicht erfassen",
  vorBeginn: "Das Erstattungsdatum liegt vor dem Beginn",
  grund: "Ein Grund ist Pflicht",
});

/** L'état de la Kaution d'une location, ou null sans Kaution. */
export function kautionStand(m) {
  const betrag = kaution(m);
  if (!(betrag > 0)) return null;
  const e = m && m.kautionErstattet;
  const am = mieteTag(e && e.am);
  return { betrag, status: am ? "erstattet" : "offen", am, von: (am && e.von) || null };
}

/** Le juge d'une saisie de Kaution (écran ET porte) : null, ou le motif. */
export function kautionFehler(m, { erstattet = true, datum = "", grund = "" } = {}, heute = "") {
  if (!m) return KAUTION_FEHLER.unbekannt;
  if (istArchiviert(m)) return KAUTION_FEHLER.archiviert;
  if (!kautionStand(m)) return KAUTION_FEHLER.keine;
  if (!erstattet) return String(grund == null ? "" : grund).trim() ? null : KAUTION_FEHLER.grund;
  const d = mieteTag(datum);
  if (!d) return KAUTION_FEHLER.datum;
  if (mieteTag(heute) && tageZwischen(heute, d) > 0) return KAUTION_FEHLER.zukunft;
  if (mieteTag(m.beginn) && tageZwischen(m.beginn, d) < 0) return KAUTION_FEHLER.vorBeginn;
  return null;
}

/** « Kaution offen » : locations actives, Kaution > 0, non erstattée. Les
 *  locations RENDUES d'abord (la Kaution est due), par date de retour. */
export function kautionOffenListe(liste) {
  return (Array.isArray(liste) ? liste : [])
    .filter((m) => m && !istArchiviert(m) && kautionStand(m) && kautionStand(m).status === "offen")
    .sort((a, b) => {
      const ra = mieteTag(a.rueckgabeIst), rb = mieteTag(b.rueckgabeIst);
      if (!!ra !== !!rb) return ra ? -1 : 1;
      return String(ra || a.beginn || "").localeCompare(String(rb || b.beginn || ""));
    });
}
