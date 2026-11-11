// ============================================================
//  LOT K 3 (11.11.2026) · D-b — UNE LIGNE DATEV SANS PERSONALNUMMER NE PART
//  PLUS SANS QUE LE LOHNBÜRO LE SACHE.
//
//  La règle EXT-06b tient : le fichier ne lit QUE `datevPersonalnr`, aucun repli
//  (ni l'identifiant interne, ni le nom). Et la Prüfliste refuse le fichier pour
//  les personnes qu'elle regarde. Mais elle ne regarde pas toutes les lignes qui
//  sortent. Mesuré sur le DATEV du Büro (`bueroDatevZeilen`) :
//   · la Prüfliste du Büro ne prend que les personnes à montant validé > 0 € ;
//     une personne dont le mois ne porte qu'un Ausgleich négatif (−50,00 €, ligne
//     « Ausgleich ») a une ligne dans le fichier et n'est pas dans la Prüfliste ;
//   · une personne sortie, que la Prüfliste retrouve au registre des départs avec
//     son numéro, est écrite depuis la fiche vivante (absente) : sa ligne sort avec
//     une Personalnummer vide et l'identifiant interne dans la colonne « Name ».
//  Dans les deux cas le fichier partait, et la ligne ne se rangeait nulle part.
//
//  DÉCISION (mission LOT K) : la ligne RESTE dans le fichier, écrite comme
//  aujourd'hui (« kein Repli »), mais l'export AVERTIT avant, avec la liste des
//  personnes concernées — et reste possible. Cette porte lit les LIGNES QUI
//  PARTENT (la sortie de `datevZeilen` / `bueroDatevZeilen`), pas une liste à
//  côté : ce qui est dans le fichier est ce qui est annoncé.
// ============================================================
import { tt } from "../../i18n.js";
import { datevZeilen } from "./logic.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const euro = (x) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(R2(x)) + " €";

/** Les personnes du fichier dont au moins une ligne n'a pas de Personalnummer.
 *  `zeilen` : la sortie de `datevZeilen` ou de `bueroDatevZeilen`.
 *  Rend `[{ name, zeilen, betrag, text }]`, triée par nom — vide = rien à annoncer. */
export function datevZeilenOhnePnr(zeilen) {
  const je = new Map();
  for (const z of zeilen || []) {
    if (!z || String(z.personalnr ?? "").trim()) continue;
    const name = String(z.name ?? "").trim() || "—";
    const e = je.get(name) || { name, zeilen: 0, betrag: 0 };
    e.zeilen += 1; e.betrag = R2(e.betrag + (+z.betrag || 0));
    je.set(name, e);
  }
  return [...je.values()].sort((a, b) => a.name.localeCompare(b.name, "de"))
    .map((e) => ({ ...e, text: `${e.name} — ${e.zeilen} ${e.zeilen === 1 ? tt("Zeile") : tt("Zeilen")}, ${euro(e.betrag)}` }));
}

/** La même liste pour le DATEV du chantier : les lignes de `datevZeilen(res, sd, opt)` — celles du fichier qui part. */
export const datevOhnePnrListe = (res, sd, opt = {}) => datevZeilenOhnePnr(datevZeilen(res, sd, opt));

/** L'AVERTISSEMENT. Rend `true` si le fichier doit sortir : liste vide, ou « trotzdem erstellen ».
 *  Sans boîte de question (hôte absent), il avertit par le toast et laisse sortir : l'export reste possible. */
export async function datevOhnePnrFragen(liste, { frage = null, toast = null } = {}) {
  if (!liste || !liste.length) return true;
  const details = liste.map((x) => x.text).join("\n");
  const titel = tt("DATEV-Export — Zeilen ohne Personalnummer");
  if (typeof frage === "function") {
    return !!(await frage({ titel,
      text: tt("Diese Personen stehen ohne DATEV-Personalnummer in der Datei. Das Lohnbüro kann ihre Zeilen nicht zuordnen. Die Nummer wird in den Stundenlöhnen eingetragen (Spalte DATEV-PNr.). Die Datei kann trotzdem erstellt werden."),
      details, okLabel: tt("Datei trotzdem erstellen") }));
  }
  if (typeof toast === "function") toast(titel + ": " + details, "warn");
  return true;
}
