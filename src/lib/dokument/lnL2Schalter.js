// ============================================================
//  14.11.2026 · TRAIN 41 · P3 P76 (QCM LOS-L2, Inhaber-Entscheide 30.10)
//  LES INTERRUPTEURS, un par comportement, tous AUS par défaut
//  (app_config read_from, "an" = allumé ; absent, autre valeur, carte
//  illisible : AUS = le comportement d'hier) :
//   · ln:postfach_tafel          — K10.12b : l'acceptation sur la LN-Tafel
//                                  (klassisch) couvre la prestation au Postfach ;
//   · ln:papier_pruefen          — K10.4b : un retour papier se « prüft », la
//                                  zone app ouverte ne redemande pas de signature ;
//   · ln:annehmen_nach_zuordnung — K10.3b : accepter un LN seulement rattaché
//                                  (Baustelle + Leistungszeitraum) ;
//   · dokument:freigabe_je_fassung — K10.16b : la Freigabe ne passe plus de vN à vN+1 ;
//   · dokument:unterschrift_nach_freigabe — K10.6b : le Mitarbeiter (zone ligne,
//                                  zone Sakra) ne signe un LN qu'après la Freigabe.
//  Les trois derniers RETIRENT un geste : ils restent AUS jusqu'à l'allumage (M4).
//  La part C2 de la source (droit séparé, migration 131500) n'est PAS ici :
//  P93, couvert par LN-ORDRE W6 (décision M3 14.11 16:13Z).
//  Fiches : docs/schalter/<clé>.md.
// ============================================================
import { schalterAn } from "../schalterKarte.js";   // lecteur pur de la carte (relecture a2-droits ③) : aucun import de data/backendFlag.js

export const LN_POSTFACH_TAFEL_SCHALTER = "ln:postfach_tafel";
export const LN_PAPIER_PRUEFEN_SCHALTER = "ln:papier_pruefen";
export const LN_ANNEHMEN_NACH_ZUORDNUNG_SCHALTER = "ln:annehmen_nach_zuordnung";
export const DOK_FREIGABE_JE_FASSUNG_SCHALTER = "dokument:freigabe_je_fassung";
export const DOK_UNTERSCHRIFT_NACH_FREIGABE_SCHALTER = "dokument:unterschrift_nach_freigabe";

const ERZWUNGEN = {};   // clé absente = la carte ; true/false = forcé par un banc
const lesen = (key) => {
  if (ERZWUNGEN[key] !== undefined) return ERZWUNGEN[key];
  try { return schalterAn(key) === true; } catch { return false; }
};
/** Banc seulement : (clé, true/false) force ; (clé, null) rend la main à la carte ; () rend tout. */
export function lnL2Setzen(key, an) {
  if (key == null) { for (const k of Object.keys(ERZWUNGEN)) delete ERZWUNGEN[k]; return; }
  if (an == null) delete ERZWUNGEN[key]; else ERZWUNGEN[key] = !!an;
}
export const lnPostfachTafelAn = () => lesen(LN_POSTFACH_TAFEL_SCHALTER);
export const lnPapierPruefenAn = () => lesen(LN_PAPIER_PRUEFEN_SCHALTER);
export const lnAnnehmenNachZuordnungAn = () => lesen(LN_ANNEHMEN_NACH_ZUORDNUNG_SCHALTER);
export const dokFreigabeJeFassungAn = () => lesen(DOK_FREIGABE_JE_FASSUNG_SCHALTER);
export const dokUnterschriftNachFreigabeAn = () => lesen(DOK_UNTERSCHRIFT_NACH_FREIGABE_SCHALTER);
