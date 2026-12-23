// ============================================================
//  PROJEKTIERUNG · CE QUE L'ÉCRAN DIT D'UNE ALERTE
//
//  Une phrase par code d'alerte. Ce sont des textes d'ÉCRAN, en allemand (ils
//  passent par `tt()`, comme tout texte d'écran de la maison). La phrase ne
//  porte aucune valeur : la voie, le km ou le texte de la BzS s'affichent à
//  côté d'elle.
// ============================================================
import { GRENZE_WORT, SYSTEM_TEXT } from "./hinweisTextSysteme.js"; import { AKUSTIK_TEXT } from "./hinweisTextAkustik.js"; import { AUFBAU_TEXT } from "./hinweisTextAufbau.js"; import { AUSTAUSCH_TEXT } from "./hinweisTextAustausch.js"; import { BEDARF_TEXT } from "./hinweisTextBedarf.js"; import { BETRA_TEXT } from "./hinweisTextBetra.js";
import { WEITERE_TEXT } from "./hinweisTextWeitere.js"; import { DOSSIER_TEXT } from "./hinweisTextDossier.js"; import { EINWEISUNG_TEXT } from "./hinweisTextEinweisung.js"; import { FA_TEXT } from "./hinweisTextFa.js"; import { HANDSCHALTER_TEXT } from "./hinweisTextHandschalter.js"; import { KALKULATION_TEXT } from "./hinweisTextKalkulation.js";
import { LF_TEXT } from "./hinweisTextLf.js"; import { LESUNG_TEXT } from "./hinweisTextLesung.js"; import { MANUELL_TEXT } from "./hinweisTextManuell.js"; import { PRUEFLISTE_TEXT } from "./hinweisTextPruefliste.js"; import { SONDER_TEXT } from "./hinweisTextSonder.js"; import { VERBINDUNG_TEXT } from "./hinweisTextVerbindung.js"; import { WOCHENPLAN_TEXT } from "./hinweisTextWochenplan.js"; import { KONTROLLE_TEXT } from "./hinweisTextKontrolle.js"; import { RECHENWEG_TEXT } from "./rechenweg.js"; import { STRECKENBAND_TEXT } from "./streckenband.js";

export const HINWEIS_TEXT = Object.freeze({ ...KONTROLLE_TEXT, ...LESUNG_TEXT, ...AKUSTIK_TEXT, ...AUFBAU_TEXT, ...AUSTAUSCH_TEXT, ...BEDARF_TEXT, ...BETRA_TEXT, ...DOSSIER_TEXT, ...EINWEISUNG_TEXT, ...FA_TEXT, ...HANDSCHALTER_TEXT, ...KALKULATION_TEXT, ...MANUELL_TEXT, ...PRUEFLISTE_TEXT, ...SONDER_TEXT, ...VERBINDUNG_TEXT, ...WOCHENPLAN_TEXT, ...RECHENWEG_TEXT, ...STRECKENBAND_TEXT,
  kein_sicherungsplan: "Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10.",
  sipla_verlaengerung: (h) => `Diese Datei verlängert den Sicherungsplan ${h.plan || "—"}${h.bis ? ` bis ${h.bis}` : ""} (Vordruck 132.0118V18). Sie ist kein eigener Sicherungsplan: bitte den Sicherungsplan selbst lesen lassen; die neue Gültigkeit steht in diesem Dokument.`,
  ausgabe_unbekannt: "Die Ausgabe des Vordrucks wurde nicht erkannt.",
  massnahme_kaestchen_unklar: (h) => `Ein Kästchen der Sicherungsmaßnahmen${Array.isArray(h.massnahmen) && h.massnahmen.length ? ` (Nr. ${h.massnahmen.join(", ")})` : ""} war nicht eindeutig lesbar. Bitte im Sicherungsplan nachsehen und die Maßnahme am Gleis festlegen.`,
  kaestchen_unklar: (h) => `Nicht eindeutig lesbar, ob angekreuzt: ${Array.isArray(h.kaestchen) ? h.kaestchen.join("; ") : "ein Kästchen dieses Gleises"}. Bitte im Sicherungsplan nachsehen und unter „Angaben“ festlegen.`,
  arbeitsstelle_art_mehrere: "In Abschnitt 1 sind mehrere Arten der Arbeitsstelle angekreuzt. Gerechnet wird mit der ersten, bitte prüfen.",
  arbeitsort_unvollstaendig: (h) => `Ein Arbeitsort${typeof h.km === "number" ? ` (km ${h.km.toFixed(3).replace(".", ",")})` : ""} hat keine lesbare Länge oder Dauer. Bitte ergänzen.`,
  raeumzeit_nicht_lesbar: (h) => `Die Räumzeit in Abschnitt 1 war nicht als Zahl lesbar${h.text ? ` („${h.text}“)` : ""}. Bitte in Sekunden eintragen.`,
  maschine_pegel_pruefen: (h) => `Der Störschallpegel einer Maschine war nicht eindeutig lesbar${h.maschine ? `: ${h.maschine}` : ""}${h.dbA != null ? `, gerechnet wird mit ${h.dbA} dB(A)` : ", er fehlt"}. Bitte prüfen.`,
  mehrere_massnahmen_angekreuzt: "Für dieses Gleis sind mehrere Sicherungsmaßnahmen angekreuzt.",
  keine_massnahme_angekreuzt: "Für dieses Gleis ist keine Sicherungsmaßnahme angekreuzt.",
  geschwindigkeit_2_9_fehlt: "In Tabelle 2.9 fehlt die Geschwindigkeit für dieses Gleis.",
  geschwindigkeit_fehlt: "Ohne Geschwindigkeit aus Tabelle 2.9 wird keine Annäherungsstrecke berechnet.",
  geschwindigkeit_ueber_grenze: "Die Geschwindigkeit liegt über dem höchsten Wert der amtlichen Tabellen.",
  km_fehlt: "Die Kilometerangabe dieses Gleises ist nicht lesbar.",
  km_aus_abschnitt_1: (h) => `Der Plan beschreibt die Lage dieses Gleises ohne Kilometer (durch Signale oder Weichen). Vorgeschlagen sind die Kilometer der Arbeitsstelle aus Abschnitt 1${typeof h.kmVon === "number" && typeof h.kmBis === "number" ? ` (km ${h.kmVon.toFixed(3).replace(".", ",")} bis km ${h.kmBis.toFixed(3).replace(".", ",")})` : ""}, bitte prüfen und bei Bedarf korrigieren.`,
  sicherheitsfrist_fehlt: "Die Sicherheitsfrist fehlt.",
  ngl_massnahme_ohne_regel: "Diese Sicherungsmaßnahme im Nachbargleis steht nicht im Katalog des Vordrucks.",
  agl_massnahme_ohne_regel: "Fahrten im Arbeitsgleis: weder die Warnung noch das Fahren mit höchstens 20 km/h ist angekreuzt.",
  gleisart_unbekannt: "Die Art dieses Gleises wurde nicht erkannt.",
  km_mehrere_abschnitte: "Das Gleis ist in mehreren Abschnitten beschrieben, der Bereich reicht vom kleinsten bis zum größten Kilometer.",
  raeumzeit_nicht_in_frist: "Abschnitt 1 nennt eine Räumzeit, die nicht in die Sicherheitsfrist eingeht.",
  erhoehung_sicherheitsfrist_angekreuzt: "Die BzS hat die Erhöhung der Sicherheitsfrist angekreuzt, bitte die Räumzeit für dieses Gleis eintragen.",
  vorgabe_beachten: "Vorgabe der BzS, bitte mit dem Blatt abgleichen.",
  stoerschall_zu_hoch: "Der Störschallpegel einer Maschine übertönt das Warnsignal.",
  arbeitsort_ausserhalb: "Ein Arbeitsort liegt außerhalb des Kilometerbereichs aus Abschnitt 1.3.",
  geschwindigkeit_ueber_vzul: "Die Geschwindigkeit aus Tabelle 2.9 liegt über der zulässigen Geschwindigkeit aus Tabelle 2.8.",
  warnung_ohne_fahrten: "Warnung angeordnet, aber Tabelle 2.9 nennt keine Fahrten in diesem Gleis.",
  gleis_mit_zwei_geschwindigkeiten: "Dasselbe Gleis steht mit zwei verschiedenen Geschwindigkeiten im Plan.",
  annaeherungsstrecke_je_seite_verschieden: "Die Annäherungsstrecke ist je Seite verschieden.",
  hoehere_geschwindigkeit_im_inneren: "Ein innerer Abschnitt hat eine höhere Geschwindigkeit als die beiden Enden.",
  laenge_wandernd_fehlt: "Die Länge des wandernden Arbeitsbereiches fehlt.",
  warngeber_laenge_fehlt: "Ohne Länge des Arbeitsbereiches bleibt es bei einem Warngeber je Richtung.",
  warngeber_berechnet: "Die Anzahl der Warngeber wurde aus der Länge berechnet, bitte prüfen.",
  anderes_sicherungsunternehmen: "Der Plan nennt ein anderes Sicherungsunternehmen.",
  mehrere_blaetter_schutzgleis_nennen: "Mehrere Blätter, jedes nennt das Gleis, vor dem gewarnt wird.",
  // ── Le jeu de règles généralisé (regelwerk.js) ──
  parameter_ausserhalb_regel: "Ein Einstellwert liegt außerhalb der Grenzen der Regel und wurde nicht übernommen.",
  tabelle31_ohne_vorbild: "Für diese Sicherungsmaßnahme liegt noch kein unterschriebener Plan als Vorbild vor, bitte die Spalte der Tabelle 3.1 prüfen.",
  raeumzeit_fehlt: "Für das gewarnte Arbeitsgleis fehlt die Räumzeit.",
  raeumzeit_ueber_grenze: "Die Räumzeit liegt über dem Höchstwert für diese Sicherungsmaßnahme im nicht gesperrten Arbeitsgleis.",
  frist_ausserhalb_ueberwachungsposten: "Mit Überwachungsposten muss die Sicherheitsfrist zwischen 20 und 35 Sekunden liegen.",
  agl_ueber_200_sperren: "Über 200 km/h ist das Arbeitsgleis zu sperren.",
  absperrposten_ueber_160: "Absperrposten sind nur bis 160 km/h im Nachbargleis zulässig.",
  feste_absperrung_ueber_160: "Eine Feste Absperrung ist nur bis 160 km/h im Nachbargleis zulässig.",
  feste_absperrung_121_160: "Feste Absperrung zwischen 121 und 160 km/h, bitte die ergänzenden Regelungen aus Abschnitt 2.15 beachten.",
  as_ausserhalb_tabelle: "Die Sicherheitsfrist liegt außerhalb der amtlichen Tabelle, die Annäherungsstrecke wurde nach deren Formel berechnet.",
  la_annaeherung_pruefen: "Die herabgesetzte Geschwindigkeit zählt nur, wenn sie auf der ganzen Annäherungsstrecke gilt, bitte prüfen.",
  einschaltung_waehlen: "Die BzS lässt die Art der Warnung offen, bitte die Einschaltung wählen.",
  besondere_massnahme_2_13: "Die BzS verweist auf eine besondere Sicherungsmaßnahme in Abschnitt 2.13, sie wird nicht automatisch berechnet.",
  agl_2_beide_unterkaestchen: "Für das Arbeitsgleis sind Warnung und Fahren mit höchstens 20 km/h zugleich angekreuzt.",
  persoenliches_warngeraet_nicht_zugelassen: "Das persönliche Warngerät ist derzeit nicht zugelassen.",
  la_geschwindigkeit_ueber_tabelle: "Die Geschwindigkeit an der Arbeitsstelle liegt über dem höchsten Wert der Tabelle für Langsamfahrstellen.",
  frist_ausserhalb_tabelle: "Die Sicherheitsfrist liegt außerhalb der Tabelle für Langsamfahrstellen.",
  fa_element_fehlt: "Ohne Elementlänge des Absperrsystems wird nur die Länge der Festen Absperrung ausgegeben.",
  lf_bremsweg_fehlt: "Der Bremsweg der Strecke fehlt, ohne ihn wird kein Standort für das Signal Lf 1 berechnet.",
  lf_richtung_unbekannt: "Die Fahrtrichtung der Langsamfahrstelle ist nicht angegeben.",
  lf_magnet_unvollstaendig: "Ein Gleismagnet ist unvollständig beschrieben.",
  handschalter_150m_erzwungen: "Die Annäherungsstrecke wurde per Einstellung um 150 m verlängert, obwohl die Regel es für dieses Gleis nicht verlangt (RRil 132.0118 A08, Abschnitt 1 (13)).",
  handschalter_150m_abgewaehlt: "Handschalter im nicht gesperrten Arbeitsgleis: Die Regel verlangt 150 m mehr Annäherungsstrecke (RRil 132.0118 A08, Abschnitt 1 (13)), die Verlängerung wurde per Einstellung abgewählt.",
  handschalter_agl_aussenposten_verlaengerte_as: "Handschalter im nicht gesperrten Arbeitsgleis: Die Annäherungsstrecke ist um 150 m verlängert, der Außenposten steht am Beginn der verlängerten Annäherungsstrecke.",
  handschalter_agl_sicherungsposten_berechnete_as: "Handschalter im nicht gesperrten Arbeitsgleis: Am Beginn der berechneten Annäherungsstrecke (150 m näher an der Arbeitsstelle) steht ein zusätzlicher Sicherungsposten.",
  handschalter_agl_zuschlag_unter_15: "Handschalter im nicht gesperrten Arbeitsgleis: Der Sicherheitszuschlag muss mindestens 15 s betragen (RRil 132.0118 A08, Abschnitt 1 (13)).",
  sicherheitszuschlag_unter_atws_minimum: "Der Sicherheitszuschlag liegt unter 20 s, dem Mindestwert für ein ATWS. Zulässig sind 15 s nur bei bidirektionalem Funk und 10 s nur bei reiner Kabelanlage, jeweils mit Zustimmung der BzS.",
  warngeber_hausregel_anders: "Die Anzahl der Warngeber folgt der Aufstellregel (Länge ÷ Abstand, aufgerundet, plus 1 je Kette). Die Regel des Hauses (Länge ÷ Abstand) ergibt eine andere Anzahl.",
  as_beginn_vor_null: "Die Annäherungsstrecke beginnt rechnerisch vor Kilometer 0: Die Lage bitte vor Ort bestimmen und die Kilometrierung prüfen.",
  schema_gleisbild_gekuerzt: "Das Gleisschema zeigt nur fünf Gleise: die Gleise dieses Blattes, das Arbeitsgleis und die nächsten Nachbargleise. Die übrigen Gleise stehen in Tabelle 3.1.",
  ...SYSTEM_TEXT,
  ...WEITERE_TEXT,
  ...LF_TEXT,
});

const UNBEKANNT = "Hinweis ohne Beschreibung";
// Phrase d'un code ou d'un Hinweis entier ; une phrase-fonction `(h) => phrase` reçoit le Hinweis (ou `{}`).
export const hinweisText = (c, h) => { const o = c && typeof c === "object" ? c : null, s = HINWEIS_TEXT[o ? o.code : c]; return (typeof s === "function" ? s(o || h || {}) : s) || UNBEKANNT; };

/** Ce que l'alerte vise, à afficher à côté de sa phrase. */
const GLEIS_ART = { agl: "Arbeitsgleis", ngl: "Nachbargleis" };
/** « ngl1 » → « Nachbargleis 1 », le mot des écrans et du PDF ; tout autre nom reste tel quel. */
export const gleisInWorten = (g) => String(g || "").replace(/^(agl|ngl)(\d+)$/, (_, art, nr) => `${GLEIS_ART[art]} ${nr}`);
export function hinweisBezug(h) {
  return [gleisInWorten(h.gleis), h.abschnitt, h.name, h.maschine, h.km != null ? `km ${String(h.km).replace(".", ",")}` : null,
    h.vArbeitKmh != null ? `${h.vArbeitKmh} km/h` : null, h.feld ? GRENZE_WORT[h.feld] || h.feld : null, h.text].filter(Boolean).join(" · ");
}
