// ============================================================
//  LOT K 1 (11.11.2026) · D-c — CE QUE LE MOIS PEUT ENCORE PORTER, EN UN LIEU.
//
//  Le plafond d'une retenue (Vorschuss, Kraftstoff) est le Brutto du mois de
//  paie visé, MOINS ce qui y est déjà retenu (règle du 11.08, n°321). L'écran
//  Lohnabzüge le calculait dans un gestionnaire d'événement, sur un mois
//  calculé SANS l'Ausgleich d'un mois rouvert : son « verfügbar » n'était pas
//  le Brutto que le Lohn-Monat paie. Avec un Ausgleich négatif, la coupe
//  pouvait dépasser le Brutto réel (Auszahlung négative) ; avec un Ausgleich
//  positif, elle était refusée à tort.
//
//  `zeilen` = les lignes du Lohn-Monat de CE mois, calculées par la recette
//  commune (`lohnMonatArgumente`, Ausgleich compris). Rien n'est calculé ici
//  que la soustraction.
// ============================================================
import { gleicherName } from "../../lib/format.js"; import { pfaendungenImMonat } from "./pfaendungRegel.js"; import { erstattungenIm } from "../kraftstoff/erstattung1224.js";
import { schalterAn } from "../../data/backendFlag.js";
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js"; import { auditFix1208An } from "./auditFix1208.js";

/** M1.ba-03 · L11 (audit M2 lohn.md, MAJEURE), interrupteur AUS : le Vorschuss au format ANCIEN
 *  (`status: "abgezogen"`, `abzugMonat`/`abzugBetrag`, sans `abzuege[]`) que la paie retient
 *  (logic.js#abzuegeJeMitarbeiter) n'était pas soustrait du disponible → double retenue possible.
 *  AN : la même lecture que la paie. Fiche docs/schalter/lohn-ba03-l11.md. */
export const ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER = "lohn:abzug_verfuegbar_altformat";
const altFormatAn = () => { try { return schalterAn(ABZUG_VERFUEGBAR_ALTFORMAT_SCHALTER) === true; } catch { return false; } };

/** D2 (17.11.2026) : `lohn:abzug_verfuegbar_alles_1117` — AUS = die Rechnung von heute. Fiche docs/schalter/lohn-abzug-verfuegbar-alles-1117.md. */
export const ABZUG_VERFUEGBAR_ALLES_SCHALTER = "lohn:abzug_verfuegbar_alles_1117";
export const abzugAllesAn = () => lohnEntscheidAn(ABZUG_VERFUEGBAR_ALLES_SCHALTER);

/** P7-LOHN (23.12.2026) : `lohn:vorschuss_grenze_monat_1223` — AUS = die Grenze des Fälligkeitsmonats, wie bisher. AN : die Grenze des
 *  Monats, der den Abzug WIRKLICH trägt (die Porte überspringt einen freigegebenen Monat). Fiche docs/schalter/lohn-vorschuss-grenze-monat-1223.md. */
export const VORSCHUSS_GRENZE_MONAT_SCHALTER = "lohn:vorschuss_grenze_monat_1223";
export const vorschussGrenze = (fuer, monat) => { let an = false; try { an = schalterAn(VORSCHUSS_GRENZE_MONAT_SCHALTER) === true; } catch { an = false; } return an ? fuer : fuer(monat); };

const monatVon = (x) => String(x || "").slice(0, 7);

/** Le Brutto du mois encore disponible pour une retenue, au centime ; `null` si la ligne
 *  de paie de cet homme n'existe pas ce mois-là (« une ignorance n'est pas une limite »).
 *  `vorschuesse` : les Anträge (typ « vorschuss », `abzuege: [{ monat, betrag }]`) ;
 *  `kraftstoff` : les Lohnabzüge carburant (`status`, `maName`, `monat`, `betrag`). */
export function abzugVerfuegbar({ name, monat, zeilen = [], vorschuesse = [], kraftstoff = [], fuhrpark = [], maId = null, pfaendungen = null } = {}) {
  const m = monatVon(monat);
  if (!m) return null;
  // n°321 : la ligne de paie porte le nom de la CELLULE, `name` vient des Stammdaten.
  const r = (zeilen || []).find((x) => x && gleicherName(x.name, name)) || zeileUeberMaId(zeilen, maId);   // M3 08.12 (audit Lohn n°18, lohn:audit_fix_1208, AUS) : nom introuvable → repli sur `maId` (fin de fichier)
  if (!r) return null;
  const brutto = r.bruttoGerundet != null ? r.bruttoGerundet : r.brutto;
  let schon = 0;
  for (const v of vorschuesse || []) {
    if (!v || v.typ !== "vorschuss" || !gleicherName(v.name, name)) continue;
    const liste = Array.isArray(v.abzuege) && v.abzuege.length ? v.abzuege
      : (altFormatAn() && v.status === "abgezogen" ? [{ monat: v.abzugMonat, betrag: v.abzugBetrag != null ? v.abzugBetrag : v.betrag }] : []);   // L11 : la forme de logic.js#abzuegeJeMitarbeiter
    for (const z of liste)
      if (monatVon(z.monat) === m) schon += (+z.betrag || 0);
  }
  // D2 (17.11.2026), Schalter AUS : die Paie (logic.js#abzuegeJeMitarbeiter) hält auch den bestätigten Fuhrpark-Abzug ein und findet
  // einen Kraftstoff-Abzug ohne Namen über die maId — beides fehlte hier : « verfügbar » zu hoch, Auszahlung negativ möglich.
  const alles = abzugAllesAn(), rId = String(r.maId == null ? "" : r.maId).trim();
  const seiner = (l) => gleicherName(l.maName, name) || (alles && !!rId && String(l.maId == null ? "" : l.maId).trim() === rId);
  for (const l of kraftstoff || []) if (l && l.status === "bestaetigt" && seiner(l)) for (const e of erstattungenIm(l, m)) schon -= +e.betrag;   // 24.12.2026 : zurückgegebenes Geld (erstattung1224.js)
  for (const l of [...(kraftstoff || []), ...(alles ? fuhrpark || [] : [])])
    if (l && l.status === "bestaetigt" && seiner(l) && monatVon(l.monat) === m) schon += (+l.betrag || 0);
  const pf = pfaendungen ? pfaendungenImMonat(pfaendungen, m, { maId: r.maId || maId, name }).reduce((s, x) => s + x.betrag, 0) : 0;   // 24.12.2026 : la Pfändung passe après les autres retenues ; ce qu'elle prendra n'est plus libre pour un Vorschuss
  return Math.max(0, Math.round((Math.min(brutto, brutto + (+r.vma || 0) - pf) - schon) * 100) / 100);
}

/** M3 08.12 (audit Lohn n°18) — sous `lohn:audit_fix_1208`, la ligne de paie de cet homme par `maId` quand le nom de la
 *  cellule ne correspond pas (sinon `null` = AUCUN plafond). Ne calcule rien : retrouve la ligne que la paie paie. AUS : undefined. */
function zeileUeberMaId(zeilen, maId) {
  const mid = String(maId == null ? "" : maId).trim();
  if (!mid || !auditFix1208An()) return undefined;
  return (zeilen || []).find((x) => x && String(x.maId == null ? "" : x.maId).trim() === mid);
}
