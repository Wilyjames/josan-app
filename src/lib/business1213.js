// ============================================================
//  Z1 · LOT N3 (13.12.2026) — LES CLÉS DES CIRCUITS MÉTIER (audit app-BUSINESS-1213, HAUT 2 à 9 et MOYEN).
//
//  Chaque règle neuve vit sous SA clé read_from, ÉTEINTE par défaut (absente, autre valeur, carte illisible = AUS :
//  le comportement d'hier, au bit près). Fiches : docs/schalter/<clé avec « - »>.md.
//  Aucune de ces clés ne touche un calcul de paie. Aucune ne dépend d'une clé interdite (planung:arbzg_streng…).
//  Lecteur pur (lib/schalterKarte.js) : la même carte que l'app, sans importer le backend.
// ============================================================
import { readFromKarte } from "./schalterKarte.js";

export const N3_SCHALTER = Object.freeze({
  /** HAUT 2 : alarme LV sur la consommation « geleistet + LN versendet + RE offen ». */
  lvVerbrauch: "business:lv_verbrauch_alarm_1213",
  /** HAUT 3 : la famille lv-verbrauch calculée par le serveur (job quotidien), le navigateur se tait. */
  lvServer: "business:lv_alarm_server_1213",
  /** HAUT 4 : une seule source « facture payée » (Statistik et réseau lisent aussi bezahltAm de la Zuordnung). */
  bezahltEineQuelle: "fix:rechnung_bezahlt_eine_quelle_1213",
  /** HAUT 5 : factures échues suivies tant que ni payées ni stornées + règle « Rechnung überfällig ». */
  rechnungUeberfaellig: "business:rechnung_ueberfaellig_1213",
  /** HAUT 6 + MOYEN storno : « Rechnung fehlt » sur toutes les semaines à LN accepté, storno compris, compté au menu. */
  rechnungFehltAlle: "business:rechnung_fehlt_alle_wochen_1213",
  /** HAUT 8 : la porte de clôture voit les LN-documents (aucun calcul de paie). */
  abschlussLnDokumente: "fix:abschluss_ln_dokumente_1213",
  /** HAUT 9 : BG-Unfallanzeige sous 3 jours vers la Verwaltung, sans détail médical. */
  bgFrist: "business:bg_unfallanzeige_frist_1213",
  /** MOYEN : « Zusage aufgehoben » et 1er rappel AU (J+3) en priorité « wichtig » (comptée). */
  prioritaet: "fix:glocke_prioritaet_zusage_au_1213",
  /** MOYEN : des heures sur une fonction sans position au LV → règle « Stunden ohne LV-Position » au Projektmanager. */
  ohneLv: "business:stunden_ohne_lv_position_1213",
  /** 26.12 (A6) : un Nachtrag chez le client sans réponse au-delà du délai → règle « Nachtrag ohne Antwort ». */
  nachtragWartet: "business:nachtrag_wartet_1226",
});

/** « an » seulement ; `karte` pour les bancs, sinon la carte chargée. Illisible = AUS. */
export function n3An(schalter, karte) {
  try { return ((karte || readFromKarte()) || {})[schalter] === "an"; } catch { return false; }
}
