// ============================================================
//  PS-C1 · 20.12.2026 — LA LECTURE PURE DES ANTRÄGE POUR L'INTÉRIEUR « ANTRÄGE » (clé fix:planspiel_innen_antraege_lesen_1220, AUS).
//  Rapport PLANSPIEL-PROD-1220 § 2.3 et § 4 (point 10) : la seule lecture existante (sonstigeAntraegeRepository.uebersicht)
//  fait d'abord un Schicht-Abgleich qui peut ÉCRIRE ; elle n'est donc pas appelée (NICHT_HIER.antraege, innenQuellenJe.js).
//  Ici : UNE lecture de la clé state:sonstige_antraege par sGet (la lecture que l'app fait déjà : kv.uebersicht, papierkorb),
//  rien d'autre. Aucun dépôt d'écriture n'est importé, aucun Schicht-Abgleich, aucune file d'envoi, aucune cloche.
//  · Seuls les champs que le lecteur nomme sortent : id, mitarbeiterId, name, typ, status, zielMitarbeiterId, createdAt, updatedAt.
//    Jamais betrag, grund, bearbeitungNotiz, kollegeGrund, dateiId, fname, abzuege. Les Checkins ne sont pas lus.
//  · Un Antrag de paie (typ Vorschuss…) ne sort pas du tout (ni compté) ; les supprimés (geloescht) non plus.
//  · Lecture qui échoue, valeur absente ou illisible → null → « antraege: nicht gelesen » (jamais 0 inventé). Une liste vide
//    LUE est un vrai « 0 ».
//  AUS : la table de lecture n'est pas consultée (innenQuellenJe rend l'objet reçu tel quel).
// ============================================================
export const ANTRAEGE_LESEN_SCHALTER = "fix:planspiel_innen_antraege_lesen_1220";
export const ANTRAEGE_KEY = "state:sonstige_antraege";   // la clé de sonstigeAntraegeRepository (SONSTIGE_KEY), littérale : ce module n'importe pas ce dépôt
export const ANTRAEGE_FELDER = Object.freeze(["id", "mitarbeiterId", "name", "typ", "status", "zielMitarbeiterId", "createdAt", "updatedAt"]);

export const PAIE_ANTRAG = /vorschuss|gehalt|abschlag|abzug|zahlung|auszahl|verdienst|pr[äa]mie|zulage|spesen/i;
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** La clé, lue comme toutes les autres (read_from) : seul « an » allume ; illisible = AUS. */
export function antraegeLesenAn(an) {
  try { return typeof an === "function" && an(ANTRAEGE_LESEN_SCHALTER) === true; } catch { return false; }
}

/** PUR : la valeur brute de state:sonstige_antraege → la liste des champs permis, ou null (« nicht gelesen »). */
export function antraegeAufbereiten(roh) {
  if (!istObj(roh) || !Array.isArray(roh.antraege)) return null;
  const aus = [];
  for (const a of roh.antraege) {
    if (!istObj(a) || a.geloescht) continue;
    if (PAIE_ANTRAG.test(String(a.typ == null ? "" : a.typ))) continue;   // paie : ne sort jamais, pas même comptée
    const z = {};
    for (const f of ANTRAEGE_FELDER) if (a[f] != null) z[f] = a[f];
    aus.push(z);
  }
  return aus;
}

/** La lecture : `lesen()` rend la valeur brute de la clé (sGet) ; échec → null. Rien n'est écrit. */
export async function antraegeNurLesen(lesen) {
  try { return antraegeAufbereiten(await lesen()); } catch { return null; }
}

/** Le plan de lecture du domaine « antraege » (même forme que JE_DOMAENE : nom attendu par le lecteur → lecture). */
export const JE_ANTRAEGE_1220 = Object.freeze({
  antraege: () => import("../../../lib/storage.js").then((m) => antraegeNurLesen(() => m.sGet(ANTRAEGE_KEY, null))),
});
