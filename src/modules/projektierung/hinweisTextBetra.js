// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ÉCARTS ENTRE LE PLAN ET LA BETRA / La
//  (betra.js : numéro, validité, voies fermées, vitesse et son effet sur
//  l'Annäherungsstrecke, Schichten ; betraLesen.js : ce que la lecture du
//  PDF laisse ouvert)
//
//  Une phrase par code. Textes d'écran, en allemand. Une fonction reçoit le
//  Hinweis et y prend ses valeurs (voie, vitesses, mètres).
// ============================================================

const m = (x) => (x == null ? "—" : String(x).replace(".", ","));
const tag = (iso) => { const t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || "")); return t ? `${t[3]}.${t[2]}.${t[1]}` : "—"; };
const woher = (h) => (h.quelle === "la" ? "La" : "Betra");
const gleis = (h) => h.name || h.gleis || h.betraGleis || "—";
const zeile = (h) => (h.betraGleis ? (/gleis/i.test(h.betraGleis) ? h.betraGleis : `Gleis ${h.betraGleis}`) : `Zeile ${h.zeile ?? "—"}`);

export const BETRA_TEXT = Object.freeze({
  // ---- betra.js : le contrôle ----
  betra_nicht_erfasst: (h) => `Der Sicherungsplan nennt die Betra ${h.plan || "—"}, ihre Angaben sind noch nicht erfasst: der Abgleich bleibt offen.`,
  betra_weder_im_plan_noch_erfasst: "Der Sicherungsplan nennt keine Betra und es ist keine erfasst.",
  betra_nummer_nicht_erfasst: "Die Nummer der Betra ist nicht erfasst, sie kann nicht mit dem Sicherungsplan verglichen werden.",
  betra_nummer_fehlt_im_plan: (h) => `Der Sicherungsplan nennt keine Betra, erfasst ist die Betra ${h.betra || "—"}.`,
  betra_nummer_weicht_ab: (h) => `Der Sicherungsplan gehört zur Betra ${h.plan || "—"}, erfasst ist die Betra ${h.betra || "—"}.`,
  betra_geltung_nicht_erfasst: "Die Geltungsdauer der Betra ist nicht vollständig erfasst.",
  betra_geltung_verkehrt: "Das Ende der Geltungsdauer der Betra liegt vor ihrem Beginn.",
  plan_geltung_fehlt: "Der Sicherungsplan nennt keine vollständige Geltungsdauer, sie kann nicht mit der Betra verglichen werden.",
  betra_geltung_ohne_ueberdeckung: (h) => `Sicherungsplan (${tag(h.planVon)} bis ${tag(h.planBis)}) und Betra (${tag(h.betraVon)} bis ${tag(h.betraBis)}) gelten nie gleichzeitig.`,
  plan_geltung_ueber_betra_hinaus: (h) => `Der Sicherungsplan gilt vom ${tag(h.planVon)} bis ${tag(h.planBis)}, die Betra nur vom ${tag(h.betraVon)} bis ${tag(h.betraBis)}.`,
  betra_gleis_nicht_zugeordnet: (h) => `${zeile(h)} der Betra ist keinem Gleis des Sicherungsplans eindeutig zugeordnet, bitte das Gleis wählen.`,
  la_ohne_gleis: (h) => `Die Langsamfahrstelle in Zeile ${h.zeile ?? "—"} nennt kein Gleis, bitte das Gleis wählen.`,
  la_unvollstaendig: (h) => `Die Langsamfahrstelle in Zeile ${h.zeile ?? "—"} ist unvollständig (km von, km bis, Geschwindigkeit).`,
  betra_sperrzeit_unvollstaendig: (h) => `Die Sperrzeit für ${zeile(h)} ist unvollständig (Beginn und Ende).`,
  betra_sperrart_offen: (h) => (h.zeile != null || h.betraGleis ? `Für ${zeile(h)} ist offen, ob durchgehend oder täglich gesperrt wird.` : "Bei mindestens einer Sperrung ist offen, ob durchgehend oder täglich gesperrt wird."),
  betra_sperrungen_nicht_erfasst: "Es sind keine Sperrzeiten der Betra erfasst, gesperrte Gleise und Schichten können nicht geprüft werden.",
  betra_gleis_gesperrt_und_befahren: (h) => `${gleis(h)} ist in der Betra zugleich als gesperrt und als befahren erfasst.`,
  plan_gesperrt_betra_nicht: (h) => `Der Sicherungsplan rechnet ${gleis(h)} als gesperrt, die Betra sperrt dieses Gleis nicht.`,
  betra_gesperrt_zeitweise_plan_nicht: (h) => `Die Betra sperrt ${gleis(h)} nur zeitweise. Außerhalb dieser Sperrzeit finden dort Fahrten statt, der Sicherungsplan führt das Gleis deshalb als befahren.`,
  betra_sperrung_nur_in_pausen: (h) => `${gleis(h)} ist laut Betra nur in Zug- und Rangierpausen gesperrt: zwischen den Pausen finden dort Fahrten statt, der Sicherungsplan rechnet das Gleis als gesperrt.`,
  schicht_nur_in_zugpausen: (h) => `Die Schicht vom ${tag(h.datum)}${h.baustelle ? ` (${h.baustelle})` : ""} liegt nur in einer Sperrung in Zug- und Rangierpausen.`,
  plan_gesperrt_betra_offen: (h) => `Der Sicherungsplan rechnet ${gleis(h)} als gesperrt. In der Betra ist diesem Gleis keine Sperrung zugeordnet, es sind aber Sperrungen ohne Zuordnung erfasst: bitte zuordnen, was zu diesem Plan gehört.`,
  betra_gesperrt_plan_nicht: (h) => `Die Betra sperrt ${gleis(h)}, der Sicherungsplan führt das Gleis als nicht gesperrt.`,
  betra_as_nicht_berechenbar: (h) => `Für ${gleis(h)} lässt sich die Annäherungsstrecke mit ${m(h.vKmh)} km/h (${woher(h)}) nicht berechnen.`,
  plan_geschwindigkeit_fehlt: (h) => `Für ${gleis(h)} nennt der Sicherungsplan keine Geschwindigkeit, ${woher(h)}: ${m(h.vKmh)} km/h.`,
  plan_v_unter_betra: (h) => `${gleis(h)}: der Sicherungsplan rechnet mit ${m(h.vPlanKmh)} km/h, die ${woher(h)} lässt ${m(h.vKmh)} km/h zu.${h.differenzM != null ? ` Annäherungsstrecke ${m(h.asPlanM)} m statt ${m(h.asM)} m: ${m(h.differenzM)} m zu kurz.` : ""}`,
  plan_v_ueber_betra: (h) => `${gleis(h)}: der Sicherungsplan rechnet mit ${m(h.vPlanKmh)} km/h, die ${woher(h)} nennt ${m(h.vKmh)} km/h.${h.differenzM != null ? ` Annäherungsstrecke ${m(h.asPlanM)} m, mit ${m(h.vKmh)} km/h wären es ${m(h.asM)} m (${m(-h.differenzM)} m Reserve).` : ""}`,
  la_lage_nicht_pruefbar: (h) => `${gleis(h)}: ohne km-Angabe des Gleises lässt sich die Lage der Langsamfahrstelle nicht prüfen.`,
  la_in_annaeherung: (h) => `${gleis(h)}: die Langsamfahrstelle km ${m(h.kmVon)} bis km ${m(h.kmBis)} liegt nicht an der Arbeitsstelle, aber in der Annäherungsstrecke.`,
  la_ausserhalb_arbeitsstelle: (h) => `${gleis(h)}: die Langsamfahrstelle km ${m(h.kmVon)} bis km ${m(h.kmBis)} liegt außerhalb der Arbeitsstelle.`,
  la_deckt_arbeitsstelle_teilweise: (h) => `${gleis(h)}: die Langsamfahrstelle km ${m(h.kmVon)} bis km ${m(h.kmBis)} deckt die Arbeitsstelle nur zum Teil, ihre Geschwindigkeit wird nicht verglichen.`,
  la_deckt_annaeherung_nicht: (h) => `${gleis(h)}: die Langsamfahrstelle deckt die Annäherungsstrecke (${m(h.asPlanM)} m) nicht ganz, es fehlen ${m(h.fehltM)} m. Die reduzierte Geschwindigkeit gilt nur, wenn sie auf der ganzen Annäherung herrscht.`,
  plan_v_reduziert_ohne_beleg: (h) => `${gleis(h)}: der Sicherungsplan rechnet mit ${m(h.vPlanKmh)} km/h statt ${m(h.vZulKmh)} km/h, weder Betra noch La belegen diese Geschwindigkeit.`,
  schicht_ausserhalb_betra_geltung: (h) => `Die Schicht vom ${tag(h.datum)}${h.baustelle ? ` (${h.baustelle})` : ""} liegt außerhalb der Geltungsdauer der Betra.`,
  schicht_ausserhalb_sperrzeit: (h) => `Die Schicht vom ${tag(h.datum)}${h.baustelle ? ` (${h.baustelle})` : ""} liegt ${h.teilweise ? "nur zum Teil in einer" : "in keiner"} Sperrzeit der Betra.`,
  // ---- betraLesen.js : la lecture ----
  betra_text_leer: "Das Dokument enthält keinen Text.",
  betra_pdf_ohne_text: "Die PDF-Datei enthält keinen lesbaren Text (Scan), die Angaben sind von Hand einzutragen.",
  betra_dokument_unbekannt: "Das Dokument ist weder als Betra noch als La erkennbar.",
  betra_nummer_mehrdeutig: "Das Dokument nennt mehrere Betra-Nummern, die Nummer ist von Hand einzutragen.",
  betra_geltung_mehrdeutig: "Das Dokument nennt mehrere Geltungsdauern, sie ist von Hand einzutragen.",
  betra_zeilen_nicht_erkannt: (h) => `${h.anzahl ?? "Einige"} Zeilen zu Sperrungen oder Geschwindigkeiten wurden nicht sicher erkannt, bitte von Hand prüfen.`,
  betra_ist_sicherungsplan: "Das Dokument ist ein Sicherungsplan und keine Betra. Bitte die Betra (Betriebs- und Bauanweisung) wählen.",
  betra_berichtigung_gelesen: (h) => `Das Dokument ist die Berichtigung ${h.nr ?? ""} der Betra: der durchgestrichene Text${h.stellen ? ` (${h.stellen} Stellen)` : ""} wurde nicht übernommen, gelesen sind die berichtigten Angaben. Bitte Geltung, Arbeitszeit und Sperrzeiten mit dem Dokument vergleichen.`.replace("  ", " "),
  betra_streichung_unsicher: "Im Dokument ist Text durchgestrichen oder durchkreuzt, der sich nicht sicher vom gültigen Text trennen ließ. Übernommen wurde nur die Nummer, die Angaben sind von Hand einzutragen.",
  betra_berichtigung: (h) => `Das Dokument ist die Berichtigung ${h.nr ?? ""} einer Betra: gestrichene und neue Angaben stehen im Text nebeneinander und lassen sich nicht unterscheiden. Es wurde nur die Nummer übernommen, die Zeiten sind von Hand einzutragen.`.replace("  ", " "),
  betra_zeitangabe_unsicher: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: eine Zeitangabe ist nicht eindeutig lesbar, sie wurde nicht übernommen${h.text ? ` („${h.text}“)` : ""}.`,
  betra_wochentag_passt_nicht: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: Datum und Wochentag passen nicht zusammen, die Zeile wurde nicht übernommen${h.text ? ` („${h.text}“)` : ""}.`,
  betra_sperrzeit_ausserhalb_geltung: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: die Sperrzeit liegt außerhalb der Geltungsdauer der Betra, die Zeile wurde nicht übernommen${h.text ? ` („${h.text}“)` : ""}.`,
  betra_jahr_berichtigt: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: ${h.anzahl > 1 ? `in ${h.anzahl} Zeilen passt ` : ""}die Jahreszahl ${h.geschrieben || "—"} ${h.anzahl > 1 ? "" : "passt "}weder zum Wochentag noch zur Geltungsdauer, übernommen wurde ${h.gelesen || "—"}. Bitte prüfen${h.text ? ` („${h.text}“)` : ""}.`,
  betra_angabe_behalten: (h) => `${h.feld === "nummer" ? "Die Betra-Nummer" : h.feld === "geltung" ? "Die Geltungsdauer" : "Der Gleisabstand"} im Dossier${h.alt ? ` (${h.alt})` : ""} weicht vom gelesenen Dokument ab${h.gelesen ? ` (${h.gelesen})` : ""}. Der eingetragene Wert bleibt, bitte prüfen.`,
  betra_sperrzeit_ohne_uhrzeit: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: zu einer Sperrung wurde keine Uhrzeit gefunden.`,
  betra_sperrzeit_nicht_gelesen: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: die Sperrzeit wurde nicht gelesen, sie ist von Hand einzutragen.`,
  betra_arbeitszeit_ausserhalb_geltung: (h) => `Die Arbeitszeit der Betra (Abschnitt 2.1) endet am ${tag(h.bis)}${h.bisZeit ? ` um ${h.bisZeit} Uhr` : ""}, die Betra tritt am ${tag(h.geltungBis)}${h.geltungBisZeit ? ` um ${h.geltungBisZeit} Uhr` : ""} außer Kraft.`,
  la_zeile_unsicher: (h) => `Eine Langsamfahrstelle der Betra ist nicht eindeutig lesbar, sie wurde nicht übernommen${h.text ? ` („${h.text}“)` : ""}.`,
  la_laenge_passt_nicht: (h) => `Langsamfahrstelle km ${m(h.kmVon)} bis km ${m(h.kmBis)}: die Betra nennt ${m(h.laengeM)} m, aus den km-Angaben ergeben sich ${m(h.gerechnetM)} m.`,
  la_kennziffer_passt_nicht: (h) => `${h.signal || "Lf-Signal"}: die Kennziffer ${m(h.kennziffer)} passt nicht zur Geschwindigkeit ${m(h.vKmh)} km/h der Langsamfahrstelle.`,
  betra_nichts_erkannt: "Im Dokument wurde nichts sicher erkannt, die Angaben sind von Hand einzutragen.",
  lf_signal_ohne_km: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: ein Lf-Signal ohne lesbaren Kilometer wurde nicht übernommen${h.text ? ` („${h.text}“)` : ""}.`,
  lf_formbogen_ohne_standorte: "Formbogen für vorübergehende Langsamfahrstellen gelesen: Zeitraum, Strecke und Ort sind übernommen. Die Standorte der Lf-Signale stehen nur in seiner Lageplanskizze: die Punkte bitte von Hand eintragen.",
  lf_formbogen_zeitraum_offen: "Im Formbogen ist der Zeitraum der Langsamfahrstellen nicht lesbar: Dauer und Gültigkeit bitte von Hand eintragen.",
  lf_signal_ohne_la: (h) => `Abschnitt ${h.rubrik || "—"} der Betra: ein Lf-Signal steht vor jeder Langsamfahrstelle und wurde nicht übernommen${h.text ? ` („${h.text}“)` : ""}.`,
});

/** La phrase d'un Hinweis ; un code inconnu rend le code lui-même. */
export function betraText(h) {
  const t = h && BETRA_TEXT[h.code];
  return typeof t === "function" ? t(h) : t || (h && h.code) || "";
}
