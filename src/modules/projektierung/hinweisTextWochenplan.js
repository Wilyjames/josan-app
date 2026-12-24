// ============================================================
//  PROJEKTIERUNG · LES PHRASES DE LA LIAISON AVEC LE WOCHENPLAN
//  (wochenplanBindung.js, besetzung.js, wochenplan.js)
//
//  Une phrase par code. Textes d'écran, en allemand, sans valeur variable :
//  la date, la voie ou le nom s'affichent à côté (`wochenplanWerte`).
// ============================================================

export const WOCHENPLAN_TEXT = Object.freeze({
  // ── La Schicht contre la validité et les heures du plan ──
  schicht_vor_geltung: "Die Schicht liegt vor dem Inkrafttreten des Sicherungsplans.",
  schicht_nach_geltung: "Die Schicht liegt nach dem Außerkrafttreten des Sicherungsplans.",
  schicht_beginn_vor_inkrafttreten: "Die Schicht beginnt am ersten Tag vor der Uhrzeit des Inkrafttretens.",
  schicht_ende_nach_ausserkrafttreten: "Die Schicht endet nach der Uhrzeit des Außerkrafttretens.",
  randtag_ohne_schichtzeit: "Die Schicht liegt an einem Randtag der Gültigkeit und hat keine lesbare Uhrzeit, die Uhrzeit ist nicht prüfbar.",
  schichtzeit_fehlt: "Die Schicht hat keine lesbare Uhrzeit, der Abgleich mit der Dauer der Arbeiten (Abschnitt 1.4) entfällt.",
  schicht_ausserhalb_arbeitszeit: "Die Schicht liegt außerhalb der Dauer der Arbeiten nach Abschnitt 1.4.",
  schicht_an_feiertag: "Die Schicht liegt an einem gesetzlichen Feiertag, der Sicherungsplan gilt nach Abschnitt 1.4 nur werktags.",
  schicht_ueberragt_arbeitszeit: "Die Schicht reicht über die Dauer der Arbeiten nach Abschnitt 1.4 hinaus, bitte prüfen.",
  schicht_ausserhalb_tageszeit_des_plans: "Die Schicht liegt außerhalb der in Abschnitt 1.4 genannten Uhrzeiten, bitte prüfen.",
  schicht_entfaellt: "Die Schicht ist storniert oder ausgefallen und wird nicht geprüft.",
  // ── L'état du dossier ──
  dossier_nicht_geprueft_schicht_steht_an: "Die Schicht steht an und die Projektierung ist noch nicht geprüft.",
  dossier_nicht_geprueft: "Die Projektierung ist noch nicht geprüft.",
  schicht_lief_ohne_gepruefte_projektierung: "Diese Schicht lief, bevor die Projektierung geprüft war.",
  // ── Betra, km, voie, lieu ──
  betra_weicht_ab: "Die Betra der Schicht weicht von der Betra des Sicherungsplans ab.",
  plan_ohne_betra: "Die Schicht nennt eine Betra, der Sicherungsplan nennt keine.",
  km_ausserhalb_plan: "Eine Kilometerangabe der Schicht liegt außerhalb des Bereichs des Sicherungsplans.",
  gleis_nicht_im_plan: "Die Schicht nennt ein Gleis, das der Sicherungsplan nicht nennt.",
  ort_nicht_wiedergefunden: "Der Ort der Schicht findet sich im Sicherungsplan nicht wieder, bitte prüfen.",
  mehrere_sipla_in_schicht: "Die Schicht nennt mehrere Sicherungspläne.",
  // ── Le dossier entier ──
  kein_sicherungsplan: "Ohne Sicherungsplan-Nummer gibt es keine Verbindung zum Wochenplan.",
  keine_schicht_im_wochenplan: "Keine Schicht im Wochenplan nennt diesen Sicherungsplan.",
  geltung_unbekannt: "Die Gültigkeit des Sicherungsplans ist nicht lesbar, die Schichten werden nicht gegen sie geprüft.",
  arbeitszeit_nicht_lesbar: "Die Dauer der Arbeiten (Abschnitt 1.4) ist nicht in einer lesbaren Form angegeben, die Uhrzeiten werden nicht geprüft.",
  plan_abgelaufen: "Der Sicherungsplan ist außer Kraft.",
  plan_laeuft_ab: "Der Sicherungsplan tritt in Kürze außer Kraft.",
  kurzfassung_erst_nach_pruefung: "Die Kurzfassung der Projektierung wird erst nach der Planprüfung in den Wochenplan übernommen.",
  // ── Le personnel ──
  bedarf_plan_fehlt: "Ohne berechnete Projektierung gibt es keinen Personalbedarf.",
  aufsicht_nicht_ableitbar: "Aus dem Plan ergibt sich kein Sicherungspersonal, die Sicherungsaufsicht richtet sich nach der Betra.",
  bediener_je_zentrale_pruefen: "Mehrere Zentralen: bitte prüfen, ob ein ATWS-Bediener je Zentrale nötig ist.",
  posten_mehrerer_blaetter_summiert: "Die Posten mehrerer Blätter sind zusammengezählt.",
  bedarf_offen: "Die Anzahl ist im Dossier noch offen.",
  besetzung_fehlt: "In der Schicht fehlt Personal für die Projektierung.",
  besetzung_ueberzaehlig: "In der Schicht ist mehr Personal gesetzt, als die Projektierung fordert.",
  funktion_ohne_bedarf: "Im Wochenplan gesetzt, von der Projektierung nicht gefordert.",
  qualifikation_abgelaufen: "Der Nachweis für diese Funktion ist am Tag der Schicht abgelaufen.",
  qualifikation_nicht_hinterlegt: "Für diese Funktion ist kein Nachweis hinterlegt. Nachweis eintragen oder Person ersetzen.",
  qualis_nicht_gelesen: "Die Nachweise sind noch nicht geladen, die Qualifikationen wurden nicht bewertet.",
  person_doppelt: "Eine Person ist in der Schicht auf mehreren Positionen gesetzt, ein Posten zählt nur einmal je Person.",
  handschalter_durch_sipo: "Ein Sicherungsposten (100 SI) übernimmt den Handschalter.",
  deckung_durch_zweitfunktion_pruefen: "Die Zweitfunktion einer gesetzten Person könnte die Lücke decken, bitte prüfen.",
  bahnerder_nicht_gesetzt: "Die Oberleitung wird ausgeschaltet, in der Schicht ist kein Bahnerder gesetzt.",
  kein_personal_gesetzt: "In der Schicht ist noch kein Personal gesetzt.",
  position_ohne_name: "Positionen ohne Namen zählen nicht als besetzt.",
  person_ohne_funktion: "Eine Person ist ohne lesbare Funktion gesetzt.",
  datum_der_schicht_fehlt: "Das Datum der Schicht fehlt, die Qualifikationen wurden nicht bewertet.",
  // ── Le tableau de bord ──
  heute_fehlt: "Ohne heutiges Datum gibt es keine Dringlichkeit.",
  geltung_im_index_fehlt: "Für einige Dossiers ist die Gültigkeit in der Liste nicht bekannt, der Ablauf wird erst im geöffneten Dossier geprüft.",
  sipla_text_ohne_nummer: "Das Feld SiPla ist ausgefüllt, enthält aber keine Sicherungsplan-Nummer.",
  warnsystem_im_personal: "ATWS-Bediener oder Posten mit Handschalter gesetzt.",
  sicherungspersonal_gesetzt: "Sicherungspersonal gesetzt.",
  atws_material_am_kasten: "ATWS-Material an der Baustelle.",
  // ── Ce que l'écriture répond ──
  schicht_nicht_gefunden: "Die Schicht gibt es im Wochenplan nicht mehr.",
  schicht_verschoben: "An dieser Stelle steht inzwischen eine andere Schicht.",
  inzwischen_belegt: "Die Felder wurden inzwischen ausgefüllt, nichts wurde überschrieben.",
});

export const ROLLE_WORT = Object.freeze({
  sicherungsaufsicht: "Sicherungsaufsicht", bediener_warnsystem: "Bediener Warnsystem", posten_handschalter: "Sicherungsposten mit Handschalter",
  sicherungsposten: "Sicherungsposten", absperrposten: "Absperrposten", bahnerder: "Bahnerder",
});
export const FELD_WORT = Object.freeze({ sipla: "SiPla", betra: "Betra", artDerArbeit: "Art der Arbeit", unterlagen: "Unterlagen" });
export const KLASSE_WORT = Object.freeze({ ohne_dossier: "ohne Projektierung", entwurf: "Entwurf", zur_pruefung: "zur Planprüfung", geprueft: "geprüft" });
export const MARKE_WORT = Object.freeze({
  abgelaufen: "Plan außer Kraft", laeuft_ab: "Plan läuft ab", schichten_nach_ablauf: "Schichten nach Ablauf", schichten_vor_beginn: "Schichten vor Beginn",
  neue_fassung: "neu gelesen", wieder_geoeffnet: "wieder geöffnet", frist: "Schicht steht an", ohne_schicht: "ohne Schicht", geltung_unbekannt: "Gültigkeit unbekannt",
});
export const DRINGLICHKEIT_WORT = Object.freeze({ ueberfaellig: "überfällig", sofort: "sofort", hoch: "dringend", mittel: "diese Woche", normal: "geplant", ohne_termin: "ohne Termin" });
export const AUFGABE_WORT = Object.freeze({
  lesen: "Sicherungsplan lesen", projektieren: "Projektierung fertigstellen", pruefen: "Planprüfung", plan_erneuern: "Plan verlängern oder neu lesen", ablauf_beachten: "Ablauf beachten",
});

export const wochenplanText = (code) => WOCHENPLAN_TEXT[code] || code;

const de = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso || ""); };
export const datumDe = de;

/** Les valeurs d'un constat, à afficher à côté de sa phrase. */
export function wochenplanWerte(b) {
  const t = [];
  if (b.rolle) t.push(`${ROLLE_WORT[b.rolle] || b.rolle}${b.soll != null ? `: ${b.ist}/${b.soll}` : ""}`);
  if (b.name) t.push(b.name);
  if (b.namen) t.push(b.namen.join(", "));
  if (b.funktion) t.push(`${b.funktion}${b.anzahl != null ? ` × ${b.anzahl}` : ""}`);
  if (b.funktionen) t.push(`${b.funktionen.join(", ")} × ${b.anzahl}`);
  if (b.schein) t.push(`${b.schein}${b.ablauf ? ` bis ${de(b.ablauf)}` : ""}`);
  if (b.schicht != null && b.plan != null) t.push(`Schicht: ${[].concat(b.schicht).join(", ")} · Plan: ${[].concat(b.plan).join(", ")}`);
  else if (b.schicht != null) t.push(String(b.schicht));
  if (b.km) t.push(`km ${b.km.join(", ")} (Plan ${b.kmVon} – ${b.kmBis})`);
  if (b.von && b.datum) t.push(`${de(b.datum)}, gültig ab ${de(b.von)}`);
  if (b.bis) t.push(`gültig bis ${de(b.bis)}`);
  if (b.inKraft) t.push(`${b.beginn} vor ${b.inKraft}`);
  if (b.ausserKraft) t.push(`${b.ende} nach ${b.ausserKraft}`);
  if (b.minuten) t.push(`${b.minuten} min`);
  if (b.nummern) t.push(b.nummern.join(", "));
  if (b.zentralen) t.push(String(b.zentralen));
  if (b.text) t.push(b.text);
  return t.join(" · ");
}
