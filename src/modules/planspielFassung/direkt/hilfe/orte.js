// PLANSPIEL-FASSUNG, DIRECT : de quoi dépend chaque lieu de BAU, pour ne relire après un changement que les maisons touchées.
//  Relevé dans la base du banc, lieu par lieu, la mémoire vidée entre deux (scripts/planspiel-direkt-1223/bau-gesten.mjs le rejoue, et compare
//  chaque geste à une lecture entière). La règle est prudente :
//   . un changement que cette table ne connaît pas, l'heure, les droits, une clé de l'app : TOUT est relu ;
//   . le plan (IQ) a changé : TOUT est relu ;
//   . un lieu mal lu la dernière fois est toujours relu. L'hôte demande de toute façon une lecture entière avec l'heure ('uhr').
import { trifft } from "../lauf.js";

const kv = (text) => text.split(" ").map((x) => "app_state#" + (/^(app|plan):/.test(x) ? x : "state:" + x));
const STAMM = "app:stammdaten", BERICHT = ["tagesbericht_tage", "tagesbericht_zuordnungen"], WER = [...BERICHT, "tagesbericht_einstellungen", "tagesbericht_personen"], OFFEN = [...BERICHT, "tagesbericht_erinnerungen", "tagesbericht_funktionen"];
const SCHICHT = kv("antraege conf conf2 durchfuehrung ln wa wa_ohne"), KOPF = ["dokumente_kopf_stand", "dokumente_kopf_weg", "dokumente_kopf_zeile", ...kv("dokumente")], ABLAGE = kv("dateien_status datencenter baustellenfotos rechnungzuordnung");
const FUHRPARK = [...kv("fuelreq fuhrpark verwaltung"), "netz_signal_regler", "fahrzeuge"], FAHRT = kv("distanzmatrix fuelreq fahrgemeinschaft fahrgemeinschaft_probleme fahrgemeinschaft_vorschlaege fahrgemeinschaften fuhrpark verwaltung"), HAUS = kv("unterkunft unterkunft_probleme unterkunft_vertraege unterkunft_zuordnungen");
const MATERIAL = kv("material verwaltung"), TANK = [...kv("fuelreq fuhrpark"), "kraftstoff_lexoffice_belege"], QM = [...kv("auditmappen nichtkonformitaeten verwaltung"), "arbeitsunfaelle"], ANTRAG = kv(STAMM + " antraege sonstige_antraege qualis verwaltung"), PROJEKT = kv("projekte nachtraege kundenkataloge");
const GELD = [...kv(STAMM + " erloeszuordnung finanzen fuelreq fuelwk fuhrpark ist lohnkosten material personalakte rechnreg rechnungzuordnung statistik statistik_entscheidungen statistik_wirtschaftregeln tankbelegzuordnung unterkunft unterkunft_vertraege unterkunft_zahlungen unterkunft_zuordnungen verwaltung conf conf2 durchfuehrung"), ...PROJEKT];
const MITARBEITER = [...SCHICHT, ...KOPF, ...WER, ...kv(STAMM + " fahrgemeinschaft fuelreq msgs sonstige_antraege unterkunft fuhrpark verwaltung psaq buero warueck")], NACHWEIS = [...kv("conf conf2 durchfuehrung ln lnanfragen"), ...KOPF, ...OFFEN];

/** Lieu → les tables et les clés dont SA réponse dépend, en plus du plan. Un lieu absent d'ici est toujours relu. */
export const HAENGT_AN = {
  wochenplan: [...SCHICHT, ...KOPF, ...kv("verwaltung"), "wochenplan_versand"],
  mitarbeiter: MITARBEITER,
  baustelle: [...SCHICHT, ...KOPF, ...ABLAGE, ...WER, ...kv("fuhrpark unterkunft unterkunft_zuordnungen verwaltung"), "fahrzeuge", "netz_signal_regler"],
  fuhrpark: FUHRPARK, fahrgemeinschaft: FAHRT, unterkunft: HAUS, material: MATERIAL, kraftstoff: TANK,
  projekte: [...SCHICHT, ...KOPF, ...PROJEKT, ...kv("verwaltung")],   // verwaltung : les Nachweise qui empêchent une Schicht (« 3 von 8 können so nicht stattfinden »)
  berichte: NACHWEIS,
  finanzen: [...GELD, ...ABLAGE, "netz_signal_regler"],
  verwaltung: [...kv(STAMM + " qualis verwaltung"), ...ABLAGE],
  qm: [...QM, ...ABLAGE, ...KOPF, ...kv("dokumentationen notation")],
  antraege: [...ANTRAG, ...ABLAGE],
  kommunikation: [...ANTRAG, ...ABLAGE, ...kv("anschlaege conf conf2 dispomsgs msgs wa")],
  signale: [], sakra: [],
  // la Werkstatt montre le moteur : presque tout, et l'état du Leitstand (Q)
  zwilling: [...kv("antraege anwesen"), ...FUHRPARK, ...FAHRT, ...HAUS, ...MATERIAL, ...QM, "event_log", "netz_motor_aktionen", "netz_motor_einstellungen", "netz_motor_uhr", "netz_motor_vorgaenge", "tagesbericht_fenster", "tagesbericht_tage", "zwilling_anker", "zwilling_auftraege", "zwilling_fakten", "zwilling_katalog", "zwilling_profil_traeger", "zwilling_vertretung"],
  "profil/einsatzleiter": [...SCHICHT, ...OFFEN, ...MATERIAL, ...FUHRPARK, ...FAHRT, ...HAUS, ...kv("ist projekte")],
  "profil/chefin": [...GELD, ...ANTRAG, ...QM, "netz_signal_regler"],
  "profil/projektmanager": [...SCHICHT, ...WER, ...PROJEKT, ...kv("fuhrpark rechnreg rechnungzuordnung unterkunft unterkunft_zuordnungen verwaltung"), "netz_signal_regler"],
  "profil/statistiker": [...GELD, ...OFFEN, ...kv("statistik_befunde")],
  "profil/master": kv(STAMM + " dispomsgs"),
  "profil/teamleiter": kv("antraege dispomsgs"),
  "profil/lnb": NACHWEIS,
  "profil/verwaltung": [...ANTRAG, ...ABLAGE],
  "profil/qm": [...QM, ...ABLAGE, ...KOPF, ...kv("dokumentationen notation")],
  "profil/fuhrpark": FUHRPARK, "profil/unterkunft": HAUS, "profil/fahrgemeinschaft": FAHRT, "profil/material": MATERIAL, "profil/kraftstoff": TANK,
  "profil/mitarbeiter": MITARBEITER,
  "profil/lohn": [...OFFEN, ...kv("sonstige_antraege")],
};
/** La cloche : chaque maison montre ses Signale. Ces clés changent sans cesse, pour tout le monde. Elles réveillent le Teil « glocke », qui compare leur contenu pour la
 *  personne qui regarde et ne refait que ces compteurs ; `bau` ne les écoute pas. */
export const GLOCKE = [...kv("notifstatus notifv2 hinweise"), "notification_quittungen", "notifications"];
/** Les maisons sans état de confirmation : ce que la porte des Zusagen change ne les touche pas. */
export const OHNE_TOR = new Set(["fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "verwaltung", "qm", "antraege", "signale", "sakra", ...["master", "teamleiter", "verwaltung", "qm", "fuhrpark", "unterkunft", "fahrgemeinschaft", "material", "kraftstoff", "lohn"].map((p) => "profil/" + p)]);

// la cloche est connue et ne touche aucune maison : arrivée avec un autre changement, elle ne fait pas tout relire
const BEKANNT = [...new Set([...Object.values(HAENGT_AN).flat(), ...GLOCKE])];
/**
 * PUR. Les lieux à relire ; null = tous.
 * @param {string[]} orte  @param {{ geaendert: string[], schlecht?: string[], tor?: boolean, leitstand?: boolean }} o
 *   schlecht : mal lus la dernière fois ; tor, leitstand : la porte des Zusagen, l'état du Leitstand ont changé.
 */
export function zuLesen(orte, { geaendert, schlecht = [], tor = false, leitstand = false }) {
  if (!geaendert || geaendert.some((y) => !y.includes("#") && y === "app_state") || geaendert.some((y) => !BEKANNT.some((x) => trifft(x, y)))) return null;
  return orte.filter((n) => !HAENGT_AN[n] || schlecht.includes(n) || (tor && !OHNE_TOR.has(n)) || (leitstand && n === "zwilling") || geaendert.some((y) => HAENGT_AN[n].some((x) => trifft(x, y))));
}
