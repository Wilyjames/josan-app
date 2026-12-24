// ============================================================
//  PROJEKTIERUNG · LES PHRASES DU CONTRÔLE DE LA PLANIFICATION
//  (planKontrolle.js)
//
//  Une phrase entière par code, en allemand. Les valeurs se posent dans les
//  `{accolades}` ; un passage entre [crochets] disparaît quand une de ses
//  valeurs manque — jamais « undefined », jamais « NaN » à l'écran.
//  Étalées dans HINWEIS_TEXT (hinweisText.js) en PREMIER : un code qu'un
//  autre fichier nomme aussi garde la phrase de cet autre fichier.
// ============================================================
import { ROLLE_WORT, WOCHENPLAN_TEXT, wochenplanText } from "./hinweisTextWochenplan.js";

const SAETZE = {
  // ── Gültigkeit ──
  in_geltung: "Die Schicht liegt in der Gültigkeit des Sicherungsplans ({von} bis {bis}).",
  schicht_vor_geltung: "Die Schicht am {datum} liegt vor dem Inkrafttreten des Sicherungsplans am {von}.",
  schicht_nach_geltung: "Die Schicht am {datum} liegt nach dem Außerkrafttreten des Sicherungsplans am {bis}.",
  schicht_beginn_vor_inkrafttreten: "Die Schicht beginnt um {beginn} Uhr, der Sicherungsplan tritt erst um {inKraft} Uhr in Kraft.",
  schicht_ende_nach_ausserkrafttreten: "Die Schicht endet um {ende} Uhr, der Sicherungsplan tritt schon um {ausserKraft} Uhr außer Kraft.",
  randtag_ohne_schichtzeit: "Die Schicht liegt am Randtag {datum} der Gültigkeit und hat keine lesbare Uhrzeit, ob sie im gültigen Zeitraum liegt, ist nicht prüfbar.",
  geltung_unbekannt: "Die Gültigkeit des Sicherungsplans ist nicht lesbar, Tag und Uhrzeit der Schicht werden nicht gegen sie geprüft.",
  plan_abgelaufen: "Der Sicherungsplan ist außer Kraft[ (gültig bis {bis})].",
  plan_laeuft_ab: "Der Sicherungsplan tritt in Kürze außer Kraft[ (gültig bis {bis})].",
  schicht_entfaellt: "Die Schicht ist storniert oder ausgefallen und wird nicht geprüft.",
  // ── Arbeitszeit (Abschnitt 1.4) ──
  in_arbeitszeit: "Die Schicht ({schicht}) liegt in der Dauer der Arbeiten nach Abschnitt 1.4 ({plan}).",
  schichtzeit_fehlt: "Die Schicht hat keine lesbare Uhrzeit[ ({uhrzeit})], der Abgleich mit der Dauer der Arbeiten nach Abschnitt 1.4 ist nicht möglich.",
  schicht_ausserhalb_arbeitszeit: "Die Schicht ({schicht}) liegt außerhalb der Dauer der Arbeiten nach Abschnitt 1.4 ({plan}).",
  schicht_an_feiertag: "Der {datum} ist ein gesetzlicher Feiertag[ in {land}]: Der Sicherungsplan erlaubt die Arbeiten nach Abschnitt 1.4 nur werktags ({plan}).",
  schicht_ueberragt_arbeitszeit: "Die Schicht ({schicht}) reicht[ {minuten} Minuten] über die Dauer der Arbeiten nach Abschnitt 1.4 ({plan}) hinaus, bitte prüfen.",
  schicht_ausserhalb_tageszeit_des_plans: "Die Schicht ({schicht}) liegt außerhalb der in Abschnitt 1.4 genannten Uhrzeiten ({plan}), bitte prüfen.",
  arbeitszeit_nicht_lesbar: "Die Dauer der Arbeiten nach Abschnitt 1.4 ist nicht in lesbarer Form angegeben[ ({text})], die Uhrzeit der Schicht wird nicht geprüft.",
  arbeitszeit_nicht_im_plan: "Der Sicherungsplan nennt in Abschnitt 1.4 keine Dauer der Arbeiten, die Uhrzeit der Schicht wird nicht geprüft.",
  // ── Zustand der Projektierung ──
  dossier_geprueft: "Die Projektierung ist geprüft.",
  dossier_nicht_geprueft_schicht_steht_an: "Die Schicht steht an und die Projektierung ist noch nicht geprüft[ (Zustand: {zustand})].",
  dossier_nicht_geprueft: "Die Projektierung ist noch nicht geprüft[ (Zustand: {zustand})], sie muss vor der Schicht geprüft sein.",
  schicht_lief_ohne_gepruefte_projektierung: "Die Schicht[ am {datum}] lief, bevor die Projektierung geprüft war.",
  kurzfassung_erst_nach_pruefung: "Die Kurzfassung der Projektierung wird erst nach der Planprüfung in den Wochenplan übernommen.",
  // ── Personal ──
  rolle_gedeckt: "{rolle}: {ist} von {sollText} gesetzt (Qualifikation {qualifikation}).",
  rolle_fehlt: "{rolle}: {ist} von {sollText} gesetzt, {fehltText} (Qualifikation {qualifikation}).",
  rolle_nicht_eingetragen: "{rolle}: noch nicht eingetragen, gefordert sind {sollText} (Qualifikation {qualifikation}).",
  rolle_offen: "{rolle}: {ist} gesetzt, die geforderte Anzahl ist im Dossier noch offen (Qualifikation {qualifikation}).",
  person_qualifiziert: "{name} ({funktion}): gültiger Nachweis[ „{schein}“][ bis {ablauf}].",
  person_nachweis_abgelaufen: "{name}: der Nachweis für {funktion}[ „{schein}“] ist am Tag der Schicht abgelaufen[ (gültig bis {ablauf})].",
  person_ohne_qualifikation: "{name}: für {funktion} ist kein gültiger Nachweis hinterlegt. Nachweis eintragen oder Person ersetzen.",
  person_gesetzt: "{name} ({funktion}) ist gesetzt.",
  schicht_vergangen: "Die Schicht liegt in der Vergangenheit, Personal und Material werden nicht mehr geprüft.",
  kein_personal_aus_plan: "Aus der Projektierung ergibt sich kein Sicherungspersonal.",
  besetzung_ueberzaehlig: "Mehr Personal gesetzt, als die Projektierung fordert: {anzahl} × {funktion}[ ({namen})].",
  funktion_ohne_bedarf: "Die Projektierung fordert die Funktion {funktion} nicht, gesetzt sind {anzahl}[ ({namen})].",
  handschalter_durch_sipo: "{name} (100 SI) übernimmt einen Handschalter.",
  deckung_durch_zweitfunktion_pruefen: "{rolle}: die Zweitfunktion von {namen} könnte die Lücke decken, bitte prüfen.",
  bahnerder_nicht_gesetzt: "Die Oberleitung wird ausgeschaltet, in der Schicht ist kein Bahnerder gesetzt.",
  kein_personal_gesetzt: "In der Schicht ist noch kein Personal gesetzt.",
  position_ohne_name: "{anzahl} Position(en) ohne Namen[ ({funktionen})] zählen nicht als besetzt.",
  person_ohne_funktion: "{name} ist ohne lesbare Funktion gesetzt.",
  qualis_nicht_gelesen: "Die Nachweise sind hier nicht geladen, die Qualifikationen der gesetzten Personen wurden nicht bewertet.",
  datum_der_schicht_fehlt: "Das Datum der Schicht fehlt, die Qualifikationen wurden nicht bewertet.",
  bedarf_offen: "[{rolle}: ]Die geforderte Anzahl ist im Dossier noch offen.",
  aufsicht_nicht_ableitbar: "Aus dem Plan ergibt sich kein Sicherungspersonal, die Sicherungsaufsicht richtet sich nach der Betra.",
  bediener_je_zentrale_pruefen: "Mehrere Zentralen[ ({zentralen})]: bitte prüfen, ob ein ATWS-Bediener je Zentrale nötig ist.",
  posten_mehrerer_blaetter_summiert: "Die Posten mehrerer Blätter[ ({blaetter})] sind zusammengezählt.",
  bedarf_plan_fehlt: "Ohne berechnete Projektierung gibt es keinen Personalbedarf.",
  // ── Material ──
  material_kein_soll: "Die Projektierung fordert kein zählbares Material.",
  material_nicht_gelesen: "Das Material der Schicht ist hier nicht gelesen, der Abgleich mit der Projektierung entfällt.",
  material_nicht_eingetragen: "In der Schicht ist kein Material eingetragen[, die {anzahl} Positionen der Projektierung sind nicht abgeglichen].",
  material_soll_offen: "Ohne Menge in der Projektierung, daher nicht abgeglichen: {positionen}.",
  material_gedeckt: "{position}: {ist} von {soll} {einheit} eingetragen.",
  material_fehlt: "{position}: {ist} von {soll} {einheit} eingetragen, {fehltText} {einheit}.",
  material_mehrdeutig: "{position}: mehrere Einträge der Schicht kommen in Frage[ ({zeilen})], bitte zuordnen.",
  material_einheit_passt_nicht: "{position}: der Eintrag „{zeile}“ ist in {zeileEinheit} erfasst, gefordert sind {soll} {einheit}.",
  material_menge_fehlt: "{position}: der Eintrag „{zeile}“ hat keine lesbare Menge.",
  material_atws_pauschal: "{position}: das ATWS ist als Gesamtposition eingetragen, die {soll} {einheit} lassen sich nicht einzeln abgleichen.",
  // ── Ort, Gleis, Kilometer, Betra ──
  betra_passt: "Die Betra der Schicht ({schicht}) passt zum Sicherungsplan.",
  betra_nicht_eingetragen: "In der Schicht ist keine Betra eingetragen[, der Sicherungsplan nennt {plan}].",
  betra_weicht_ab: "Die Betra der Schicht ({schicht}) weicht von der Betra des Sicherungsplans ({plan}) ab.",
  plan_ohne_betra: "Die Schicht nennt die Betra {schicht}, der Sicherungsplan nennt keine.",
  km_ausserhalb_plan: "Die Schicht nennt km {km}, der Sicherungsplan reicht von km {kmVon} bis km {kmBis}.",
  gleis_nicht_im_plan: "Die Schicht nennt Gleis {schicht}, der Sicherungsplan nennt Gleis {plan}.",
  ort_nicht_wiedergefunden: "Der Ort der Schicht[ ({schicht})] findet sich im Sicherungsplan[ ({plan})] nicht wieder, bitte prüfen.",
  km_gleis_nicht_eingetragen: "In der Schicht sind weder Kilometer noch Gleis eingetragen[, der Sicherungsplan gilt für {plan}].",
  km_gleis_passt: "Kilometer und Gleis der Schicht[ (km {km})][ (Gleis {gleise})] liegen im Bereich des Sicherungsplans.",
  mehrere_sipla_in_schicht: "Die Schicht nennt mehrere Sicherungspläne[ ({nummern})].",
  // ── Le contrôle lui-même ──
  kontrolle_ohne_sicherungsplan: "Ohne Sicherungsplan-Nummer im Dossier gibt es keine Kontrolle.",
  schicht_nennt_plan_nicht: "Diese Schicht nennt den Sicherungsplan nicht.",
  tage_ohne_schicht: "An {anzahl} Tagen der Gültigkeit ist keine Schicht geplant. Das ist keine Abweichung: der Sicherungsplan legt die Arbeitstage nicht fest.",
  keine_schicht_im_wochenplan: "Keine Schicht im Wochenplan nennt diesen Sicherungsplan.",
  schicht_ohne_sicherungsplan: "Für diese Schicht ist kein Sicherungsplan eingetragen. Jede Planung beginnt mit dem Sicherungsplan: bitte die Nummer im Feld SiPla eintragen oder den Plan in der Projektierung lesen.",
  kein_dossier: "Zu diesem Sicherungsplan gibt es noch keine Projektierung, die Schicht kann nicht kontrolliert werden.",
  dossier_nicht_gelesen: "Die Projektierung zu diesem Sicherungsplan konnte gerade nicht geladen werden.",
  datum_unbekannt: "Das Datum dieser Schicht ist hier nicht bekannt, die Kontrolle entfällt.",
  wird_geprueft: "Die Planung wird gegen den Sicherungsplan geprüft.",
  // ── Le geste « Schicht im Wochenplan anlegen » ──
  anlegen_datum_fehlt: "Bitte ein Datum wählen.",
  anlegen_ausserhalb_geltung: "Das Datum liegt außerhalb der Gültigkeit des Sicherungsplans.",
  anlegen_teils_ausserhalb: "Mit der Uhrzeit aus Abschnitt 1.4 läge ein Teil der Schicht außerhalb der Gültigkeit des Sicherungsplans.",
  anlegen_schon_da: "An diesem Tag gibt es mit dieser Uhrzeit schon eine Schicht zu diesem Sicherungsplan. Eine weitere bitte im Wochenplan anlegen.",
  person_doppelt: "{name} ist in dieser Schicht auf mehreren Positionen gesetzt. Ein Posten zählt nur einmal je Person.",
  personal_sonder_offen: "{anzahl} × {position}: Die Projektierung verlangt sie, ob sie eingeteilt sind, wird hier nicht geprüft.",
  anlegen_vergangen: "In der Vergangenheit wird keine Schicht angelegt.",
  anlegen_woche_fehlt: "Die Woche dieses Datums ist im Wochenplan nicht geladen. Bitte die Woche im Wochenplan öffnen und erneut versuchen.",
  anlegen_kein_recht: "Dieses Profil darf den Wochenplan nicht ändern.",
  anlegen_beispiel: "Aus einem Beispiel wird keine Schicht angelegt.",
  anlegen_akteur_fehlt: "Ohne den Namen des Bearbeiters wird keine Schicht angelegt.",
  anlegen_ohne_nummer: "Ohne Sicherungsplan-Nummer wird keine Schicht angelegt.",
  serie_schon_angelegt: "An diesem Tag nennt schon eine Schicht diesen Sicherungsplan.",
  positionen_keine_offen: "Für diese Schicht ist keine Position mehr anzulegen.",
  positionen_schicht_fehlt: "Diese Schicht steht nicht mehr im Wochenplan. Bitte die Seite neu öffnen.",
  anlegen_ok: "Die Schicht ist im Wochenplan angelegt, ohne Personal. Bitte das Personal im Wochenplan setzen; die Kontrolle zeigt, was noch fehlt.",
  anlegen_uhrzeit_offen: "Die Uhrzeit ergibt sich aus Abschnitt 1.4 nicht eindeutig und bleibt leer.",
};

/**
 * Les phrases à étaler dans HINWEIS_TEXT : une phrase-fonction par code, qui
 * tient sur `{}` (une valeur absente s'écrit « – » ou son passage disparaît).
 * Un code que la liaison avec le Wochenplan nomme déjà (WOCHENPLAN_TEXT) n'y
 * figure pas : sa phrase reste celle de son fichier ; ici, l'écran du contrôle
 * lit `kontrolleSatz()`.
 */
export const KONTROLLE_TEXT = Object.freeze(Object.fromEntries(Object.keys(SAETZE).filter((k) => !(k in WOCHENPLAN_TEXT))
  .map((k) => [k, (h) => kontrolleSatz({ ...(h || {}), code: k })])));

export const THEMA_WORT = Object.freeze({
  gueltigkeit: "Gültigkeit", arbeitszeit: "Arbeitszeit (Abschnitt 1.4)", zustand: "Zustand der Projektierung",
  personal: "Personal", material: "Material", ort: "Ort, Gleis, Kilometer und Betra",
});
/**
 * D'où vient le nombre d'écarts d'une Schicht : par thème, et combien tiennent au registre des qualifications.
 * « Personal 4, Material 3 · davon 3 ohne gültigen Nachweis im Qualifikationsregister ». Vide sans écart.
 * (17.11.2026 : la même Schicht montre 4 écarts avec un registre complet et 7 avec un registre vide — le
 * titre seul ne disait pas pourquoi.)
 */
export function abweichungenAufteilung(zaehler) {
  const z = zaehler || {};
  const teile = Object.entries(z.jeThema || {}).filter(([, n]) => n > 0).map(([t, n]) => `${THEMA_KURZ[t] || THEMA_WORT[t] || t} ${n}`);
  if (!teile.length) return "";
  const n = z.nachweise || 0;
  return `${teile.join(", ")}${n ? ` · davon ${n} ohne gültigen Nachweis im Qualifikationsregister` : ""}`;
}
const THEMA_KURZ = { arbeitszeit: "Arbeitszeit", zustand: "Projektierung", ort: "Ort" };

const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "zur Planprüfung", geprueft: "geprüft", exportiert: "exportiert", ohne_dossier: "ohne Dossier" };

const deTag = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso); };
const deZahl = (x) => (typeof x === "number" ? (Number.isFinite(x) ? String(Math.round(x * 1000) / 1000).replace(".", ",") : null) : x);
const DATUMSFELDER = new Set(["datum", "von", "bis", "ablauf"]);

/** Une valeur à l'écran ; `null` quand il n'y a rien à dire. */
function wert(k, v) {
  if (v == null || v === "") return null;
  if (Array.isArray(v)) { const t = v.map((x) => deZahl(x)).filter((x) => x != null && x !== ""); return t.length ? t.join(", ") : null; }
  if (k === "rolle") return ROLLE_WORT[v] || String(v);
  if (k === "zustand") return ZUSTAND_WORT[v] || String(v);
  if (DATUMSFELDER.has(k) && typeof v === "string") return deTag(v);
  const z = deZahl(v);
  return z == null ? null : String(z);
}

/** Les valeurs dérivées d'une ligne. */
function mitAbgeleitet(z) {
  const o = { ...z };
  if (z.soll != null && (z.code || "").startsWith("rolle_")) o.sollText = `${z.mindestens ? "mindestens " : ""}${z.soll}`;
  if (typeof z.fehlt === "number" && Number.isFinite(z.fehlt)) o.fehltText = `${z.fehlt === 1 ? "es fehlt" : "es fehlen"} ${wert("fehlt", z.fehlt)}`;
  return o;
}

const fuellen = (satz, z) => satz
  .replace(/\[([^\]]*)\]/g, (_, teil) => {
    const fehlt = [...teil.matchAll(/\{(\w+)\}/g)].some(([, k]) => wert(k, z[k]) == null);
    return fehlt ? "" : teil;
  })
  .replace(/\{(\w+)\}/g, (_, k) => { const w = wert(k, z[k]); return w == null ? "–" : w; });

/** La phrase d'une ligne du contrôle. */
export function kontrolleSatz(zeile) {
  if (!zeile || !zeile.code) return "";
  const satz = SAETZE[zeile.code];
  if (!satz) return wochenplanText(zeile.code);
  return fuellen(satz, mitAbgeleitet(zeile));
}

/** Le titre du verdict. */
/**
 * Le verdict en mots. Une Schicht PASSÉE n'a plus son personnel ni son
 * matériel contrôlés : son vert ne vaut que pour ce qui a été jugé, et se dit
 * ainsi (`vergangen`) — jamais « Planung entspricht » tout court.
 */
export function urteilWort(urteil, abweichungen = 0, { vergangen = false } = {}) {
  if (urteil === "entspricht" && vergangen) return "Vergangene Schicht: Gültigkeit, Arbeitszeit und Ort entsprechen, Personal und Material nicht mehr geprüft";
  if (urteil === "entspricht") return "Planung entspricht dem Sicherungsplan";
  if (urteil === "abweichung") return abweichungen === 1 ? "1 Abweichung vom Sicherungsplan" : `${abweichungen} Abweichungen vom Sicherungsplan`;
  return "Kontrolle offen";
}
