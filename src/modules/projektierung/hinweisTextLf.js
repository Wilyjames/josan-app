// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DE LA LF-SIGNALISIERUNG
//  (lfSignalisierung.js). Une phrase par code, en allemand, sans valeur variable.
// ============================================================

export const LF_TEXT = Object.freeze({
  lf_geschwindigkeit_fehlt: "Die Geschwindigkeit der Langsamfahrstelle fehlt.",
  lf_geschwindigkeit_kein_zehner: "Für diese Geschwindigkeit gibt es keine Kennziffer, zulässig sind 5 km/h und Vielfache von 10 km/h.",
  lf_geschwindigkeit_ueber_kennziffer: "Für diese Geschwindigkeit gibt es keine Kennziffer, die Signale Lf 1 und Lf 1/2 zeigen höchstens 150 km/h.",
  lf_stellen_ueberlappen: "Zwei Langsamfahrstellen desselben Gleises überlappen sich in dieser Fahrtrichtung, auch die Verlängerung einer ersten Stelle zählt dabei mit.",
  lf_anschliessend_gleiche_geschwindigkeit: "Zwei unmittelbar anschließende Langsamfahrstellen haben dieselbe Geschwindigkeit, bitte als eine Langsamfahrstelle eingeben.",
  lf_zusatzsignal_ausserhalb: "Ein zweites Signal liegt nicht zwischen dem Lf 1 und dem Ende der Langsamfahrstelle.",
  lf_gleis_fehlt: "Bei mehreren Langsamfahrstellen fehlt für diese Stelle das Gleis.",
  lf_stelle_ohne_laenge: "Beginn und Ende der Langsamfahrstelle liegen am selben Kilometer.",
  lf1_abstand_verkuerzt: "Das Lf 1 steht näher als der Bremsweg der Strecke vor dem Lf 2, das muss der Infrastrukturbetreiber zulassen und mit Befehl, in der La oder in einer betrieblichen Anweisung bekannt geben.",
  lf1_abstand_ueber_bremsweg: "Das Lf 1 steht weiter als der Bremsweg der Strecke vor dem Lf 2, bitte den Abstand prüfen.",
  lf_bremsweg_ueber_ebo: "Der Bremsweg liegt über dem größten Bremsweg nach EBO § 35, das ist nur mit einer Zulassung für diese Strecke möglich.",
  lf_erste_stelle_verlaengert: "Die erste Langsamfahrstelle wurde gegen die Fahrtrichtung verlängert, damit das Lf 1 der anschließenden langsameren Stelle hinter ihrem Lf 2 steht.",
  lf1_vor_ende_anderer_stelle: "Das Lf 1 steht vor dem Ende einer anderen Langsamfahrstelle desselben Gleises, bitte die Reihenfolge der Signale prüfen.",
  lf_richtungspfeil_lf1: "Die Langsamfahrstelle beginnt nach einer Verzweigung, das Lf 1 erhält einen Richtungspfeil und die Züge werden durch Befehl oder die La verständigt.",
  lf_verzweigung_in_langsamfahrstelle: "Eine Verzweigung liegt in der Langsamfahrstelle, bitte prüfen, für welchen Fahrweg die Beschränkung gilt und ob Lf 1 und Lf 2 einen Richtungspfeil brauchen.",
  lf12_nur_dv301_bahnhofsgleis: "Das Signal Lf 1/2 gilt nur im Bereich der DV 301 und nur für Bahnhofshauptgleise, die keine durchgehenden Hauptgleise sind, es wird bei Dunkelheit beleuchtet.",
  lf_seite_pruefen: "Für die zweigleisige Strecke fehlen die Lage oder die gewöhnliche Fahrtrichtung, die Seite der Signale ist deshalb zu prüfen.",
  lf_pzb_weicht_von_483_ab: "Ein Gleismagnet aus der Betra weicht von der Anordnung der Ril 483.0101A01 ab, bitte prüfen.",
  lf_pzb_500_bezug_offen: "Für den GM 500 Hz ist das Bezugssignal nicht gewählt, sein Standort wird nicht berechnet.",
  lf_pzb_keine_regelanordnung: "Für diese Geschwindigkeit beschreibt die Ril 483.0101A01 keinen Gleismagneten.",
  lf_magnet_bezug_ohne_signal: "Ein Gleismagnet bezieht sich auf ein Signal, das in dieser Fahrtrichtung nicht aufgestellt wird.",
  lf_km_negativ: "Das Lf 1 fällt vor Kilometer 0, bitte Kilometrierung und Streckenanfang prüfen.",
  lf_endscheibe_versetzt: "Die Endscheibe Lf 3 ist hinter das Ende der Langsamfahrstelle versetzt, das Signalbuch stellt sie an das Ende.",
  lf_signale_links_gegenrichtung: "Entgegen der gewöhnlichen Fahrtrichtung stehen die Signale auf der freien Strecke links vom Gleis.",
  lf3_entfaellt_anschluss: "Die Endscheibe Lf 3 entfällt, weil eine zweite Langsamfahrstelle unmittelbar anschließt.",
  lf1_unmittelbar_vor_lf2: "Die anschließende Langsamfahrstelle ist schneller, ihr Lf 1 steht unmittelbar vor ihrem Lf 2.",
  lf_hauptsignal_zwischen_lf1_lf2: "Zwischen dem Lf 1 und dem Lf 2 steht ein Hauptsignal.",
  lf_anzeigegefuehrt_befehl: "Für anzeigegeführte Züge gelten die Signale nur, wenn die Geschwindigkeitsbeschränkung durch Befehl angeordnet ist.",
  lf_zweites_lf1_bekanntgeben: "Der Standort der zweiten Signale wird mit Befehl, in der La oder in einer betrieblichen Anweisung bekannt gegeben.",
});
