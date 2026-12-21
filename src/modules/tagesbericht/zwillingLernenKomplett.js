// ============================================================
//  ZWILLING · LOT T10 « APPRENDRE COMPLET » (M10, 04.12 ; clé CLIENT seule zwilling:lernen_komplett_1204, livrée AUS).
//  S'ajoute au lot L (zwillingLernen.js, clé zwilling:lernen_1203) et à l'Entlastung (entlastung.js, clé
//  zwilling:qv2_entlastung_1203), qui restent tels quels : sous AUS, ni ce fichier ni la lecture de l'Einstufung ne servent.
//  Sous AN :
//   ① GOULOT → UN RÉGLAGE : pour chaque Engpass mesuré (netz_messung.engpaesse), UNE proposition — Frist (allonger, si la
//     médiane mesurée dépasse le délai), sinon AUTRE PORTEUR (déplacer une étape vers une fonction plausible), sinon
//     VERTRETUNG (Erinnerung → Vertretung : la Vertretung DE LA FONCTION, jamais un nom). Brouillon vers le lot R, rien écrit ;
//   ② TOUTES LES FONCTIONS : une fonction surchargée (en retard, ou Engpass) peut céder une étape à une fonction de la même
//     Abteilung (liste FERMÉE ci-dessous, instantané du 28.11 + la décision du 30.11 Einsatzleitung → Fuhrpark) ;
//   ③ LE JUGE DU CLIENT, ALIGNÉ SUR LE SERVEUR (netz_reglage_schutz, 20261204100040 ; netz_schutz_wortliste, 20261202000480 ;
//     netz_echt_alles_lohnwort, 20261202000530) : un Träger ne se propose QUE si l'Einstufung en vigueur (netz_schutz_einstufung,
//     lecture seule existante) classe « frei » l'Ablauf ET l'étape, et si aucun mot ne protège l'étape avant ni après le
//     déplacement. Le juge du client est PLUS STRICT que celui du serveur (dans le doute : non) — jamais plus large. Einstufung
//     illisible : « nicht gelesen », aucun déplacement proposé ;
//   ④ LOHN ET GELD : un Ablauf classé paie (un mot de paie n'importe où dans l'Ablauf, le catalogue, la fonction Lohn) n'est
//     JAMAIS touché par une proposition (ni délai, ni escalade, ni déplacement) ; une étape Geld : délai seulement (marqué),
//     escalade au 1er palier seulement, jamais déplacée, jamais de Vertretung ; aucune étape n'est déplacée VERS une fonction de
//     paie ou d'argent ;
//   ⑤ DÉLAIS MESURÉS « PEU À PEU » : toutes les étapes à ≥ 5 cas de la mesure (le serveur en rend 50 au plus), affichées par pages.
//  PUR : ni React, ni I/O, ni horloge. Des ids, des titres d'étapes, des nombres ; aucun nom de personne, aucune donnée de paie.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { katalogSchritte } from "../../lib/zwilling/katalog.js"; import { nrMax } from "../../lib/zwilling/katalogTor.js";   // ADAPT-JUMEAU-2 lot 5
import { FRIST_WERKTAGE_MAX } from "./ablauf.js";
import { lernenAn, lernenDarf, schrittSchutz, fristVorschlaege, eskalationVorschlaege, messungLesbar, LERN_MIN_FAELLE, LERN_MAX, LERN_MAX_MESSUNG, ESKALATION_SCHUTZ } from "./zwillingLernen.js";
import { entwurfNeu } from "./zwillingEntwurf.js";
import { lesbarerName } from "./netzCockpit.js";

export const LERNEN_KOMPLETT_SCHALTER = "zwilling:lernen_komplett_1204";
/** La clé seule (seul « an » allume ; absente, « aus », « AN », carte illisible : faux). */
export function komplettSchalterAn() {
  try { return schalterAn(LERNEN_KOMPLETT_SCHALTER) === true; } catch { return false; }
}
/** La carte « Das Netz lernt » complète : la clé du lot L (et tagesbericht:netz) ET celle-ci. */
export function lernenKomplettAn() { return lernenAn() && komplettSchalterAn(); }
/** Clé ET rôle (le même juge que le lot L : la Leitung). */
export function lernenKomplettSichtbar(ich) { return lernenKomplettAn() && lernenDarf(ich && ich.drole); }

export const VERTRETUNG_KETTE = Object.freeze(["erinnerung", "vertretung"]);
/** Les Abläufe que le serveur protège toujours (« extra » de 20261202000480, repris par netz_reglage_schutz). */
export const EXTRA_ABLAEUFE = Object.freeze(["jahresabschluss", "steuer_finanzamt", "ust_bwa", "rechnung_verfolgung", "ausschreibung_angebot"]);
/** Les fonctions de paie et d'argent : jamais une étape n'en part, jamais une étape n'y va (liste fermée, instantané du 28.11). */
export const LOHN_GELD_FUNKTIONEN = Object.freeze(["personal_lohn", "tank_ln", "buchhaltung", "bilanz_eingang", "steuer", "rechnungswesen", "projekt_altlasten_steuer"]);
/** L'Abteilung de chaque fonction (instantané prod du 28.11, katalogModelle.gen.json — recopié ici : une liste FERMÉE et relue). */
export const FUNKTION_ABTEILUNG = Object.freeze({
  buchhaltung: "master", ln_ausgang: "lnb", einsatzleitung: "einsatzleiter", personal_lohn: "lohn", verwaltung: "verwaltung", steuer: "verwaltung",
  lager_fuhrpark: "material", rechnung_unterkunft: "lnb", qm: "qm", rechnungswesen: "projektmanager", sicherung: "einsatzleiter", tank_ln: "lnb",
  bilanz_eingang: "verwaltung", material_logistik: "material", fuhrpark_uebergabe: "fuhrpark",
});
/** En plus de la même Abteilung : la décision du 30.11 (premier usage du jumeau) — l'Einsatzleitung peut céder au Fuhrpark. */
const ZIEL_EXTRA = Object.freeze({ einsatzleitung: Object.freeze(["fuhrpark_uebergabe"]) });
/** Les cibles plausibles d'une fonction : même Abteilung (sauf paie / argent), puis la décision du 30.11. Liste fermée. */
export function zielFunktionen(von) {
  const abt = FUNKTION_ABTEILUNG[von];
  const gleiche = abt ? Object.keys(FUNKTION_ABTEILUNG).filter((f) => f !== von && FUNKTION_ABTEILUNG[f] === abt) : [];
  return [...new Set([...gleiche, ...(ZIEL_EXTRA[von] || [])])].filter((f) => !LOHN_GELD_FUNKTIONEN.includes(f)).sort();
}

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
const ganz = (v) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
const aktiv = (modelle) => liste(modelle).filter((m) => m.id && !m.archiviert && !m.archiviert_am);
const fnName = (funktionen, id) => txt((liste(funktionen).find((f) => f.id === id) || {}).name);
const fnAktiv = (funktionen, id) => liste(funktionen).some((f) => f.id === id && !f.archiviert_am && !f.archiviert);

// ------------------------------------------------------------
//  LE TEXTE NORMALISÉ (comme netz_echt_alles_norm : NFKC, minuscules, invisibles retirés, tirets, ä/ö/ü/ß, accents retirés)
// ------------------------------------------------------------
export function normText(t) {
  let v = String(t == null ? "" : t).normalize("NFKC").toLowerCase().replace(/(pay|prim)\u00e9/g, "$1x");
  v = v.replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, "").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[\u2028\u2029\u3000]/g, " ");
  v = v.replace(/[\u03bc\u00b5]/g, "u").replace(/\u03c9/g, "ohm");
  v = v.replace(/\u00e4/g, "ae").replace(/\u00f6/g, "oe").replace(/\u00fc/g, "ue").replace(/\u00df/g, "ss");
  // eslint-disable-next-line no-misleading-character-class -- les plages du serveur, à l'identique (marques combinantes retirées exprès)
  v = v.normalize("NFKD").replace(/[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f\ufe00-\ufe0f]/g, "");
  v = v.replace(/[\u201e\u201c\u201d\u201f]/g, "\"").replace(/[\u2018\u2019\u201a\u201b]/g, "'");
  return v.replace(/\s+/g, " ").trim();
}

// ------------------------------------------------------------
//  LA LISTE DE MOTS DU SERVEUR (netz_schutz_wortliste, 20261202000480), même ordre : paie > plan > person > signatur > kunde >
//  geld > irreversibel. Les regards en arrière du serveur (assertions négatives en arrière, exceptions) sont RETIRÉS ici : le client protège plus large.
// ------------------------------------------------------------
const W = Object.freeze([
  ["paie", [/(lohn|loehn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|gehaelt|entgelt)/,
    /(gleitzeit|stundenkont|zeitkont|freizeitausgleich|elternzeit|freistellung|fehlzeit|abfindung|bonus|verguetung)/,
    /ferien(?!wohnung|haus|unterkunft|park|anlage)/, /praemie/, /(nacht|sonntags|feiertags|schicht|erschwernis|ueberstunden)zuschlag/,
    /(krank|arbeitsunfaehig|ueberstund|ueberstd|mehrarbeit|vorschuss|spesen)/,
    /(^|[^a-z])(lsta|sv|deuv|vl|kug|ue-?std)([^a-z]|$)/,
    /(sozialversicher|deuev|minijob|pfaendung|zeiterfass|fehltag|attest|mutterschutz|kurzarbeit|(^|[^a-z])soka)/,
    /((ist|soll|mehr|minus|plus|fehl|arbeits|ueber|nacht|wochen|monats|ue)-? ?stunden|stunden(nachweis|liste|pruef|erfass|abrechn|bestaetig|stand)|(^|[^a-z])stunden ?(bestaetig|pruef|erfass|eintrag|meld|korrig|abrechn|auszahl))/,
    /(ausloesung|weihnachtsgeld|verpflegungsmehraufwand|verpflegungspauschale|reisekosten|kilometergeld|kilometerpauschale|vermoegenswirksam|gratifikation|provision)/,
    /(mitarbeiterdarlehen|arbeitgeberdarlehen|darlehen an (den |die )?mitarbeiter|brueckentag|gesundmeld|tarif(erhoeh|lohn|vertrag|lich|gruppe|bindung))/]],
  ["plan", [/(wochenplan|plansperre|planversand|dienstplan|schichtplan|einsatzplan|personalplan|schicht[-_ ]?tausch|einsatztabelle|umplan|einteil|disposition|kalenderwoche|vertretung|planaenderung)/,
    /(^|[^a-z])kw([^a-z]|$)/, /(^|[^a-z])(nacht|frueh|spaet)?schicht/, /(^|[^a-z])plan ?(aender|anpass|wechsel)/]],
  ["person", [/(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin|probezeit|arbeitsvertr(ag|aeg))/,
    /befoerderung/, /(zeugnis|befristung|versetzung|ermahn|aufhebungsvertrag|arbeitserlaubnis|arbeitsgenehmigung|aufenthaltstitel)/]],
  ["signatur", [/(unterschrift|unterschreib|signatur|signier|jahresabschluss|vertraege|unterzeichn|gegenzeichn|vollmacht)/, /vertrag(?!en)/, /bilanz/]],
  ["kunde", [/(kunde|auftraggeber|angebot|rechnung|nachtrag|nachtraeg|ausschreib|mahn|lieferschein|auftragsbestaetigung|bauherr|gutschrift|inkasso|leistungsverzeichnis|leistungsnachweis|reklamation|aufmass)/,
    /(^|[^a-z])ln([^a-z]|$)/]],
  ["geld", [/(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|kosten|bestellung|einkauf|finanzamt|praemie|(ein|nach|voraus)zahl)/,
    /auslage/, /steuer(?!ung)/, /(^|[^a-z])(ge)?zahl(en|t)([^a-z]|$)/, /zuschlag/,
    /(lastschrift|buergschaft|ustva|ust-va|voranmeldung|elster|skonto|kasse|rueckforder|zahllauf|beitrag|beitraeg|darlehen|gebuehr)/,
    /(^|[^a-z])(sepa|ust|bwa|aval)([^a-z]|$)/]],
  ["irreversibel", [/(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf|unfallanzeige|betra-?antrag)/]],
]);
/** La catégorie de la liste de mots (texte déjà normalisé), ou null. */
export function wortliste(v) {
  const t = String(v || "");
  const au = t.replace(/hu\s*[-/+]\s*au([^a-z]|$)/g, "hu_tuev$1");
  for (const [kat, muster] of W) {
    if (muster.some((re) => re.test(t))) return kat;
    if (kat === "paie" && /(^|[^a-z])e?-?au([^a-z]|$)/.test(au)) return "paie";
  }
  return null;
}

// Les mots de la paie de la décision (netz_echt_alles_lohnwort, 20261202000530), portés tels quels sauf les regards en arrière.
const LOHN_ALLEIN = new RegExp("(freien?[-_ ]?tage|zeitausgleich|arbeitszeit|stempel|payroll|tagegeld|sonderzahlung)"
  + "|(^|[^a-z])conges?([^a-z]|$)|(^|[^a-z])pa(i|y)es?([^a-z]|$)"
  + "|bezuege|zulage|abschl(a|ae)gszahlung|fahrgeld|verdienstbescheinigung|sachbezug|akkord|feiertag|betriebsrente|kindergeld|elterngeld"
  + "|uberstund|uberstd|bezuge|arbeitsunfahig|vergutung|pramie|pfandung|vermogenswirksam|bruckentag|tariferhoh"
  + "|einsatzstunden|sozialabgaben|sal(ae|a)re?([^a-z]|$)"
  + "|overtime|time ?sheet|sick ?leave|vacation|pay ?-?out|compensation"
  + "|remuneration|arrets? (de )?maladie|indemnites?|frais de deplacement|(^|[^a-z])rtt([^a-z]|$)"
  + "|wynagrodzen|zaliczk|chorobow|zwolnieni[a-z]* lekarsk|(^|[^a-z0-9])l4([^a-z0-9]|$)|(^|[^a-z])premi(a|i|e|ę)([^a-z]|$)"
  + "|(^|[^a-z0-9])a1[-_ ]?bescheinigung|salaire|heures? sup|acompte|absence|(^|[^a-z])primes?([^a-z]|$)"
  + "|salar(y|ies)|(^|[^a-z])wages?([^a-z]|$)|pay ?slip|wyp(ł|l)at|pensj|urlop|nadgodzin");
const LOHN_ABRECHNUNG = /(mitarbeiter|monteur)[-_ ]?abrechnung|abrechnung[-_: ]*((der|des|fuer|von|pro|je|aller)[-_ ]+)?((die|den|alle)[-_ ]+)?(mitarbeiter|monteur)|((^|[^a-z])ma|mitarbeiter)[-_ ]?abrechnung|abrechnung[-_: ]+(ma([^a-z]|$)|mitarbeiter)/;
const LOHN_BEZAHLEN = /(mitarbeiter[a-z]*|monteure?|(^|[^a-z])ma)[-_ ]+bezahlen/;
const PERS = "(wochenend|samstag|sonntag|feiertag|personal|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|nachtarbeit|(^|[^a-z])(nacht|schicht|team|ma([^a-z]|$)))";
const LOHN_ZUSCHLAG = new RegExp("(nacht|sonntags?|feiertags?|erschwernis|schmutz|monteur|ueberstunden|schicht|wochenend|samstags?|spaet|hoehen)zuschl(a|ae)g"
  + `|zuschl(a|ae)g.{0,30}${PERS}|${PERS}[a-z]*.{0,30}zuschl(a|ae)g|zuschl(a|ae)ge?[-_ :/]+sa([^a-z]|$)|(^|[^a-z])sa[-_ :/]+zuschl(a|ae)g`);
const LOHN_STUNDEN = new RegExp("abschl(a|ae)g.{0,30}(mitarbeiter|monteur|mitarb)|(mitarbeiter|monteur|mitarb).{0,30}abschl(a|ae)g"
  + "|(stunden|zeiten|auszahlung).{0,30}(monteur|mitarbeiter)|(monteur|mitarbeiter).{0,30}(stunden|zeiten|auszahlung)"
  + "|(^|[^a-z])std([^a-z]|$).{0,30}(monteur|mitarb)|(monteur|mitarb).{0,30}(^|[^a-z])std([^a-z]|$)|(monteur|arbeits)[-_ ]?std|(^|[^a-z])mas[-_ ]+stunden|stunden.{0,30}mitarb|mitarb.{0,30}stunden"
  + "|(^|[^a-z])std([^a-z]|$).{0,30}(personal|zettel|nachweis|erfass)|(personal|zettel|nachweis|erfass)[a-z]*.{0,30}(^|[^a-z])std([^a-z]|$)|(personal|kolonnen?)[-_ ]?std([^a-z]|$)"
  + "|stunden.{0,30}(personal|kolonne|leiharbeiter)|(personal|kolonne|leiharbeiter)[a-z]*.{0,30}stunden"
  + "|(stunden|(^|[^a-z])std|zeiten|abschl(a|ae)g).{0,30}(^|[^a-z])ma([^a-z]|$)|(^|[^a-z])ma[^a-z]((.{0,30}[^a-z])?std([^a-z]|$)|.{0,30}(stunden|zeiten|abschl(a|ae)g))|arbeitsstd");
// Toute lettre hors de l'alphabet latin courant (et des plages de ponctuation admises par le serveur) : paie (règle du serveur).
// eslint-disable-next-line no-control-regex
const NICHT_LATEIN = /[^\u0001-\u024f\u1e00-\u1eff\u2000-\u2bff\u2c60-\u2c7f\u3000-\u303f\ua720-\ua7ff\uab30-\uab6f\ue000-\uf8ff\ufe10-\ufe6f\ufff0-\uffff\u{1f000}-\u{1f7ff}]/u;
/** Les mots de la paie de la décision (texte brut : normalisé ici). */
export function lohnwort(roh) {
  const v = normText(roh);
  if (LOHN_ALLEIN.test(v)) return true;
  if (v.includes("abrechnung") && LOHN_ABRECHNUNG.test(v)) return true;
  if (v.includes("bezahlen") && LOHN_BEZAHLEN.test(v)) return true;
  if (v.includes("zuschl") && LOHN_ZUSCHLAG.test(v)) return true;
  if (/std|stunden|zeiten|auszahlung|abschl/.test(v) && LOHN_STUNDEN.test(v)) return true;
  if (v.includes("auslo") && /auslo(e)?se/.test(v)) return true;   // le client : toute Auslöse (le serveur distingue le verbe)
  return NICHT_LATEIN.test(v);
}

/** Le verdict des MOTS sur un texte brut (Ablauf, fonction, titre) : la classe la plus stricte, ou null (rien ne protège).
 *  Plus strict que le serveur : un caractère non ASCII qui reste, ou un symbole DANS un mot → « zweifel ». */
export function wortUrteil(roh) {
  if (lohnwort(roh)) return "paie";
  const f = normText(roh).replace(/ø/g, "o").replace(/ł/g, "l").replace(/ı/g, "i").replace(/đ/g, "d").replace(/ŋ/g, "n").replace(/ð/g, "d")
    .replace(/ħ/g, "h").replace(/ŧ/g, "t").replace(/ĸ/g, "k").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/þ/g, "th").replace(/ĳ/g, "ij");
  const k = f.replace(/[^a-z0-9]+/g, "");
  const falten = (eins) => k.replace(/[0134579]/g, (c) => ({ 0: "o", 1: eins, 3: "e", 4: "a", 5: "s", 7: "t", 9: "g" })[c]);
  const z = `${falten("l")} ${falten("i")}`;   // le serveur juge les deux variantes ENSEMBLE (un motif peut enjamber l'espace)
  const kz = `${k} ${z}`;
  const texte = [normText(roh), f, k, z, kz];
  if (texte.some(lohnwort)) return "paie";
  if (/(lohn|loehn|gehalt|gehaelt|salari|maas|payroll|lohnabrechnung)/.test(kz) || /(^|[^a-z])(paies?|payes?|wages?|salaires?)([^a-z]|$)/.test(f)) return "paie";
  const w = texte.map(wortliste);
  const reihe = ["paie", "plan", "person", "signatur", "kunde", "geld", "irreversibel"];
  const kat = reihe.find((r) => w.includes(r));
  if (kat) return kat;
  if (/(zahlung|paiement|payment|kreditor|finanzamt|platn|honorar|quittung)/.test(kz)) return "geld";
  if (/(kunde|rechnung|mahnung|factur|fatura|faktur|invoic|billing|customer|client|debitor)/.test(kz)) return "kunde";
  // l'ancien catalogue du moteur (clés du réseau AUS), sur le texte en minuscules avec ä/ö/ü/ß remplacés
  if (/(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)/.test(f)) return "person";
  if (/(unterschrift|unterschreib|signatur|signier)/.test(f)) return "signatur";
  if (/(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung|lieferschein)/.test(f)) return "kunde";
  if (/(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|kosten|bestellung|einkauf)/.test(f)) return "geld";
  if (/(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)/.test(f)) return "irreversibel";
  // eslint-disable-next-line no-control-regex
  if (/[^\u0001-\u007f]/.test(f) || /[a-z0-9][^a-z0-9 ._/'-]+[a-z]/.test(f)) return "zweifel";
  return null;
}

/** Un Ablauf classé PAIE (jamais touché par une proposition) : un mot de paie n'importe où (nom, fonction, titre de chaque
 *  étape), une étape « paie » du catalogue ou du lot L, une fonction de paie. Dans le doute : paie. */
export function ablaufPaie(modell, funktionen = []) {
  if (!istObj(modell)) return true;
  const st = liste(modell.schritte);
  const teile = [modell.id, modell.name, ...st.flatMap((s) => [s.funktion_id, fnName(funktionen, txt(s.funktion_id)), s.titel])].map(txt).filter(Boolean);
  if (wortUrteil(teile.join(" ")) === "paie") return true;
  if (katalogSchritte(modell.id).some((k) => Array.isArray(k.schutz) && k.schutz.includes("paie"))) return true;
  return st.some((s) => /lohn/.test(txt(s.funktion_id)) || schrittSchutz({ ablaufId: modell.id, nr: Number(s.nr), modell, schritt: s, funktionen }).includes("paie"));
}

/** L'Einstufung en vigueur (réponse de netz_schutz_einstufung) → { frei: Set("ablauf:<id>" | "schritt:<id>#<nr>") } ; null si
 *  illisible (erreur, forme inconnue) : le client ne propose alors AUCUN déplacement. */
export function einstufungIndex(e) {
  if (!istObj(e) || typeof e.fehler === "string" || !Array.isArray(e.offen)) return null;
  const frei = new Set();
  for (const z of liste(e.offen)) if (z.kategorie === "frei" && (z.art === "ablauf" || z.art === "schritt")) frei.add(`${z.art}:${txt(z.element)}`);
  return { frei };
}

/**
 * Le juge du client pour un Träger : → { ok: true } | { ok: false, grund }.
 * grund : einstufung_nicht_gelesen · gleich · ziel_unbekannt · paie (Ablauf) · lohn_geld_funktion · extra · nicht_frei (l'Einstufung
 * ne dit pas « frei » pour l'Ablauf ET l'étape — le serveur refuse) · schutz (catalogue / lot L) · wort (mots avant) · ziel_wort (après).
 */
export function traegerUrteil({ modell, schritt, nach, funktionen = [], einstufung }) {
  const idx = einstufung && einstufung.frei instanceof Set ? einstufung : einstufungIndex(einstufung);
  if (!idx) return { ok: false, grund: "einstufung_nicht_gelesen" };
  const von = txt(schritt && schritt.funktion_id); const ziel = txt(nach); const nr = Number(schritt && schritt.nr);
  if (!istObj(modell) || !Number.isInteger(nr) || nr < 1 || nr > nrMax(modell.id)) return { ok: false, grund: "ziel_unbekannt" };
  if (!ziel || ziel === von) return { ok: false, grund: "gleich" };
  if (!fnAktiv(funktionen, ziel) || !/^[a-z0-9_]{1,120}$/.test(ziel)) return { ok: false, grund: "ziel_unbekannt" };
  if (ablaufPaie(modell, funktionen)) return { ok: false, grund: "paie" };
  // l'Ablauf APRÈS le déplacement (le serveur rejuge la paie sur tout l'Ablauf, avec la nouvelle fonction)
  const nachher = { ...modell, schritte: liste(modell.schritte).map((s) => (Number(s.nr) === nr ? { ...s, funktion_id: ziel } : s)) };
  if (ablaufPaie(nachher, funktionen)) return { ok: false, grund: "paie" };
  if (LOHN_GELD_FUNKTIONEN.includes(von) || LOHN_GELD_FUNKTIONEN.includes(ziel) || /lohn/.test(von) || /lohn/.test(ziel)) return { ok: false, grund: "lohn_geld_funktion" };
  if (EXTRA_ABLAEUFE.includes(modell.id)) return { ok: false, grund: "extra" };
  if (!idx.frei.has(`ablauf:${modell.id}`) || !idx.frei.has(`schritt:${modell.id}#${nr}`)) return { ok: false, grund: "nicht_frei" };
  if (schrittSchutz({ ablaufId: modell.id, nr, modell, schritt, funktionen }).length) return { ok: false, grund: "schutz" };
  const text = (f) => [modell.id, modell.name, f, fnName(funktionen, f), schritt.titel].map(txt).join(" ");
  if (wortUrteil(text(von))) return { ok: false, grund: "wort" };
  if (wortUrteil(text(ziel))) return { ok: false, grund: "ziel_wort" };
  return { ok: true };
}

// ------------------------------------------------------------
//  LES LISTES DU LOT (sous AN)
// ------------------------------------------------------------
const index = (messung) => new Map(liste(messung.schritte).slice(0, LERN_MAX_MESSUNG).map((x) => [`${txt(x.ablauf_id)}#${x.nr}`, x]));
const paieMenge = (modelle, funktionen) => new Set(aktiv(modelle).filter((m) => ablaufPaie(m, funktionen)).map((m) => m.id));

/** ⑤ Délais : toutes les étapes à ≥ 5 cas (sans plafond de lignes : l'écran pagine) ; un Ablauf paie n'est jamais touché. */
export function fristenKomplett({ messung, modelle = [], funktionen = [], paie = null } = {}) {
  const r = fristVorschlaege({ messung, modelle, funktionen, max: LERN_MAX_MESSUNG });
  const p = paie || paieMenge(modelle, funktionen);
  return { gelesen: r.gelesen, liste: r.liste.filter((z) => !p.has(z.ablaufId)) };
}
/** Au-delà de l'Erinnerung (Vertretung, Leitung) SEULEMENT sur une étape que l'Einstufung en vigueur dit « frei » (Ablauf ET étape),
 *  hors Ablauf EXTRA, hors fonction Lohn / Geld, sans garde-fou paie / geld du catalogue ou du lot L, et dont les MOTS ne disent ni
 *  paie, ni geld, ni « zweifel ». Le client ne voit pas la classe d'une étape déjà classée garde (geld par la table) : l'Einstufung
 *  ne liste que le non classé et le « frei » — donc tout le reste est traité comme Lohn / Geld (Erinnerung seulement).
 *  Einstufung illisible : jamais au-delà de l'Erinnerung. */
export function ketteFrei({ modell, schritt, funktionen = [], einstufung }) {
  const idx = einstufung && einstufung.frei instanceof Set ? einstufung : einstufungIndex(einstufung);
  if (!idx || !istObj(modell) || !istObj(schritt)) return false;
  const nr = Number(schritt.nr); const f = txt(schritt.funktion_id);
  if (!Number.isInteger(nr) || EXTRA_ABLAEUFE.includes(modell.id)) return false;
  if (!idx.frei.has(`ablauf:${modell.id}`) || !idx.frei.has(`schritt:${modell.id}#${nr}`)) return false;
  if (LOHN_GELD_FUNKTIONEN.includes(f) || /lohn/.test(f)) return false;
  const schutz = schrittSchutz({ ablaufId: modell.id, nr, modell, schritt, funktionen });
  if (schutz.includes("paie") || schutz.includes("geld")) return false;
  const w = wortUrteil([modell.id, modell.name, f, fnName(funktionen, f), schritt.titel].map(txt).join(" "));
  return !["paie", "geld", "zweifel"].includes(w);
}

/** Escalade : comme le lot L, sans Ablauf paie, toutes les lignes ; la chaîne au-delà de l'Erinnerung seulement si `ketteFrei`
 *  (sinon : Erinnerung seulement, `gekappt` vrai, brouillon refait). */
export function eskalationKomplett({ messung, modelle = [], funktionen = [], einstufung, paie = null } = {}) {
  const r = eskalationVorschlaege({ messung, modelle, funktionen, max: LERN_MAX_MESSUNG });
  const p = paie || paieMenge(modelle, funktionen);
  const idx = einstufungIndex(einstufung);
  const mm = new Map(aktiv(modelle).map((m) => [m.id, m]));
  const liste_ = [];
  for (const z of r.liste) {
    if (p.has(z.ablaufId)) continue;
    if (z.paliers.length <= ESKALATION_SCHUTZ.length) { liste_.push(z); continue; }
    const m = mm.get(z.ablaufId); const s = m && liste(m.schritte).find((y) => Number(y.nr) === z.nr);
    if (ketteFrei({ modell: m, schritt: s, funktionen, einstufung: idx })) { liste_.push(z); continue; }
    const paliers = [...ESKALATION_SCHUTZ];
    const e = z.entwurf;
    liste_.push({ ...z, paliers, gekappt: true,
      entwurf: e ? entwurfNeu({ art: e.art, ablaufId: e.ablaufId, nr: e.nr, wert: paliers, quelle: e.quelle, beleg: e.beleg }) : null });
  }
  return { gelesen: r.gelesen, einstufungGelesen: !!idx, liste: liste_ };
}

/** Une fonction est surchargée si la mesure la dit en retard (ueberfaellig > 0) ou Engpass. → Set */
export function ueberlastet(messung) {
  const s = new Set();
  if (!messungLesbar(messung)) return s;
  for (const f of liste(messung.funktionen)) if (txt(f.funktion_id) && (ganz(f.ueberfaellig) || 0) > 0) s.add(txt(f.funktion_id));
  for (const e of liste(messung.engpaesse)) if (txt(e.funktion_id)) s.add(txt(e.funktion_id));
  return s;
}
const engpassMenge = (messung) => new Set(liste(messung && messung.engpaesse).map((e) => txt(e.funktion_id)).filter(Boolean));

const ZIEL_WORT = Object.freeze({
  sicherung: /sicherung|absicher|absperr|schild|beschild|bake|leitkegel|verkehr|vzp|(^|[^a-z])rsa([^a-z]|$)|warnleuchte|ampel/,
  fuhrpark_uebergabe: /fahrzeug|fuhrpark|kfz|pkw|lkw|transporter|(^|[^a-z])bus([^a-z]|$)|kraftstoff|schlüssel|schluessel|werkstatt|reifen|tüv|tuev|führerschein|fuehrerschein|fahrer|fahrten/,
});
/** La meilleure cible d'une étape : un mot du titre, sinon la fonction voisine dans l'Ablauf, sinon la même Abteilung — et le juge
 *  doit dire oui. → { nach, grund } | null */
function zielFuer({ modell, schritt, funktionen, einstufung, engpass }) {
  const von = txt(schritt.funktion_id); const nr = Number(schritt.nr);
  // raccourci (même verdict, en moins cher) : sans « frei » pour l'Ablauf ET l'étape, le juge dit non à toute cible
  if (!einstufung || !einstufung.frei.has(`ablauf:${modell.id}`) || !einstufung.frei.has(`schritt:${modell.id}#${nr}`)) return null;
  const ziele = zielFunktionen(von).filter((z) => fnAktiv(funktionen, z) && !engpass.has(z));
  const worte = txt(schritt.titel).toLowerCase();
  const st = liste(modell.schritte);
  const nah = (z) => {
    const d = st.filter((y) => Number(y.nr) !== nr && txt(y.funktion_id) === z).map((y) => Math.abs(Number(y.nr) - nr));
    return d.length ? Math.min(...d) : null;
  };
  const rang = ziele.map((z) => ({ z, wort: !!(ZIEL_WORT[z] && ZIEL_WORT[z].test(worte)), nah: nah(z) }))
    .sort((a, b) => Number(b.wort) - Number(a.wort) || (a.nah ?? 99) - (b.nah ?? 99) || a.z.localeCompare(b.z));
  for (const r of rang) {
    if (traegerUrteil({ modell, schritt, nach: r.z, funktionen, einstufung }).ok) return { nach: r.z, grund: r.wort ? "wort" : r.nah !== null ? "nachbar" : "abteilung" };
  }
  return null;
}

/** ② Étapes déplaçables, TOUTES fonctions surchargées : étape d'une fonction surchargée, ≥ `minFaelle` cas mesurés, une cible
 *  plausible (liste fermée, pas elle-même Engpass) que le juge accepte. Einstufung illisible : { einstufungGelesen: false, liste: [] }.
 *  → { gelesen, einstufungGelesen, liste } ; ligne : { ablaufId, nr, ablaufName, titel, von, nach, nachName, grund, beleg, entwurf }. */
export function wandernKomplett({ messung, modelle = [], funktionen = [], einstufung, minFaelle = LERN_MIN_FAELLE } = {}) {
  if (!messungLesbar(messung)) return { gelesen: false, einstufungGelesen: !!einstufungIndex(einstufung), liste: [] };
  const idx = einstufungIndex(einstufung);
  if (!idx) return { gelesen: true, einstufungGelesen: false, liste: [] };
  const last = ueberlastet(messung); const engpass = engpassMenge(messung); const mess = index(messung);
  const fn = new Map(liste(messung.funktionen).map((f) => [txt(f.funktion_id), f]));
  const alle = [];
  for (const m of aktiv(modelle)) {
    for (const s of liste(m.schritte)) {
      const von = txt(s.funktion_id); const nr = Number(s.nr);
      if (!last.has(von) || !Number.isInteger(nr)) continue;
      const x = mess.get(`${m.id}#${nr}`); const n = x ? ganz(x.n) : null;
      if (n === null || n < minFaelle) continue;
      const z = zielFuer({ modell: m, schritt: s, funktionen, einstufung: idx, engpass });
      if (!z) continue;
      const fv = fn.get(von) || {}; const fz = fn.get(z.nach) || {};
      const beleg = { n, median_wt: ganz(x.median_wt), mit_frist: ganz(x.mit_frist), im_soll: ganz(x.im_soll), tage: messung.tage,
        von_offen: ganz(fv.offen), von_ueberfaellig: ganz(fv.ueberfaellig), von_median_wt: ganz(fv.median_wt),
        nach_offen: ganz(fz.offen), nach_ueberfaellig: ganz(fz.ueberfaellig), nach_median_wt: ganz(fz.median_wt) };
      alle.push({ ablaufId: m.id, nr, ablaufName: txt(m.name), titel: txt(s.titel), von, nach: z.nach, nachName: fnName(funktionen, z.nach), grund: z.grund, beleg,
        entwurf: entwurfNeu({ art: "traeger", ablaufId: m.id, nr, wert: z.nach, quelle: "lernen", alt: von,
          beleg: { n, median_wt: beleg.median_wt, tage: beleg.tage, von_ueberfaellig: beleg.von_ueberfaellig, grund: z.grund } }) });
    }
  }
  alle.sort((a, b) => (b.beleg.n || 0) - (a.beleg.n || 0) || a.ablaufId.localeCompare(b.ablaufId) || a.nr - b.nr);
  return { gelesen: true, einstufungGelesen: true, liste: alle };
}

/**
 * ① UN réglage par goulot mesuré. Ligne : { funktionId, funktionName, ueberfaellig, median_wt, art: "frist" | "traeger" |
 * "vertretung" | null, grund (si null : « zu_wenig » | « geschuetzt » | « ohne_funktion »), ablaufId, nr, ablaufName, titel, alt, neu,
 * nach, nachName, lohnGeld, beleg, entwurf }. Ordre : Frist si la médiane mesurée dépasse le délai (le délai est irréaliste) ;
 * sinon un autre porteur que le juge accepte ; sinon la Vertretung de la fonction (jamais pour une étape Lohn / Geld).
 * Mesure illisible : null. `einstufung` illisible : ni porteur ni Vertretung (grund « einstufung_nicht_gelesen »), `einstufungGelesen` faux.
 * La Vertretung n'est proposée que sur une étape `ketteFrei` (Einstufung « frei », ni Lohn ni Geld).
 */
export function engpassVorschlaege({ messung, modelle = [], funktionen = [], einstufung, min = LERN_MIN_FAELLE, paie = null } = {}) {
  if (!messungLesbar(messung)) return null;
  if (!Array.isArray(messung.engpaesse)) return { gelesen: false, einstufungGelesen: !!einstufungIndex(einstufung), liste: [] };
  const idx = einstufungIndex(einstufung);
  const p = paie || paieMenge(modelle, funktionen);
  const mess = index(messung); const engpass = engpassMenge(messung);
  const out = [];
  for (const e of liste(messung.engpaesse).slice(0, 3)) {
    const f = txt(e.funktion_id); const ue = ganz(e.ueberfaellig) || 0; const em = ganz(e.median_wt);
    if (!ue && !em) continue;   // comme netzMessung.js : sans retard ni délai, pas un goulot
    const kopf = { funktionId: f || null, funktionName: f ? (fnName(funktionen, f) || lesbarerName(f)) : "ohne Funktion", ueberfaellig: ue, median_wt: em };
    if (!f) { out.push({ ...kopf, art: null, grund: "ohne_funktion", entwurf: null }); continue; }
    const kand = [];
    for (const m of aktiv(modelle)) {
      if (p.has(m.id)) continue;
      for (const s of liste(m.schritte)) {
        if (txt(s.funktion_id) !== f) continue;
        const x = mess.get(`${m.id}#${Number(s.nr)}`); const n = x ? ganz(x.n) : null;
        if (n === null || n < min) continue;
        kand.push({ m, s, x, n });
      }
    }
    kand.sort((a, b) => b.n - a.n || a.m.id.localeCompare(b.m.id) || Number(a.s.nr) - Number(b.s.nr));
    if (!kand.length) { out.push({ ...kopf, art: null, grund: "zu_wenig", entwurf: null }); continue; }
    const basis = ({ m, s, x, n }) => {
      const schutz = schrittSchutz({ ablaufId: m.id, nr: Number(s.nr), modell: m, schritt: s, funktionen });
      return { ablaufId: m.id, nr: Number(s.nr), ablaufName: txt(m.name), titel: txt(s.titel), lohnGeld: schutz.includes("paie") || schutz.includes("geld"),
        beleg: { n, median_wt: ganz(x.median_wt), mit_frist: ganz(x.mit_frist), im_soll: ganz(x.im_soll), tage: messung.tage, ueberfaellig: ue } };
    };
    // (a) Frist : la médiane dépasse le délai (allonger, borné 0…30 comme le serveur)
    const fr = kand.find(({ s, x }) => ganz(s.frist_werktage) !== null && ganz(x.median_wt) !== null && ganz(x.median_wt) > ganz(s.frist_werktage));
    if (fr) {
      const b = basis(fr); const alt = ganz(fr.s.frist_werktage); const neu = Math.min(ganz(fr.x.median_wt), FRIST_WERKTAGE_MAX);
      if (neu > alt) {
        out.push({ ...kopf, ...b, art: "frist", alt, neu, entwurf: entwurfNeu({ art: "frist", ablaufId: b.ablaufId, nr: b.nr, wert: neu, quelle: "lernen", alt,
          beleg: { median_wt: b.beleg.median_wt, n: b.beleg.n, tage: b.beleg.tage, engpass: f } }) });
        continue;
      }
    }
    // (b) un autre porteur (le juge du client, aligné sur le serveur ; jamais Lohn / Geld)
    let tr = null;
    if (idx) {
      for (const k of kand) {
        const z = zielFuer({ modell: k.m, schritt: k.s, funktionen, einstufung: idx, engpass });
        if (z) { tr = { k, z }; break; }
      }
    }
    if (tr) {
      const b = basis(tr.k);
      out.push({ ...kopf, ...b, art: "traeger", alt: f, nach: tr.z.nach, nachName: fnName(funktionen, tr.z.nach) || lesbarerName(tr.z.nach), grund: tr.z.grund,
        entwurf: entwurfNeu({ art: "traeger", ablaufId: b.ablaufId, nr: b.nr, wert: tr.z.nach, quelle: "lernen", alt: f,
          beleg: { n: b.beleg.n, median_wt: b.beleg.median_wt, tage: b.beleg.tage, von_ueberfaellig: ue, grund: tr.z.grund, engpass: f } }) });
      continue;
    }
    // (c) la Vertretung de la fonction (Erinnerung → Vertretung), jamais pour une étape Lohn / Geld : seulement une étape `ketteFrei`
    //     (Einstufung « frei », ni Lohn / Geld par la fonction, le catalogue ou les mots) ; Einstufung illisible : jamais
    const v = kand.map((k) => ({ k, b: basis(k) })).find(({ k, b }) => !b.lohnGeld && ketteFrei({ modell: k.m, schritt: k.s, funktionen, einstufung: idx }));
    if (v) {
      out.push({ ...kopf, ...v.b, art: "vertretung", entwurf: entwurfNeu({ art: "eskalation", ablaufId: v.b.ablaufId, nr: v.b.nr, wert: [...VERTRETUNG_KETTE], quelle: "lernen",
        beleg: { n: v.b.beleg.n, mit_frist: v.b.beleg.mit_frist, im_soll: v.b.beleg.im_soll, tage: v.b.beleg.tage, engpass: f } }) });
      continue;
    }
    out.push({ ...kopf, art: null, grund: idx ? "geschuetzt" : "einstufung_nicht_gelesen", entwurf: null });
  }
  return { gelesen: true, einstufungGelesen: !!idx, liste: out };
}

/** Toutes les listes d'un coup (l'écran les mémoïse) ; mesure illisible : null. */
export function lernSichtKomplett({ messung, modelle = [], funktionen = [], einstufung } = {}) {
  if (!messungLesbar(messung)) return null;
  const paie = paieMenge(modelle, funktionen);
  return { tage: messung.tage, einstufungGelesen: !!einstufungIndex(einstufung),
    engpaesse: engpassVorschlaege({ messung, modelle, funktionen, einstufung, paie }),
    fristen: fristenKomplett({ messung, modelle, funktionen, paie }),
    eskalation: eskalationKomplett({ messung, modelle, funktionen, einstufung, paie }),
    wandern: wandernKomplett({ messung, modelle, funktionen, einstufung }) };
}

/** L'Entlastung sous AN : chaque candidat de entlastungSzenario passe le MÊME juge (Einstufung « frei », mots, Lohn / Geld).
 *  → une COPIE de l'objet : kandidaten filtrés, `nichtFrei` (le juge dit non), `einstufungGelesen`, `satz` refait. */
export function entlastungKomplett(sz, { modelle = [], funktionen = [], einstufung } = {}) {
  if (!istObj(sz)) return sz;
  const idx = einstufungIndex(einstufung);
  const nachId = new Map(aktiv(modelle).map((m) => [m.id, m]));
  const behalten = []; let nichtFrei = 0;
  for (const k of liste(sz.kandidaten)) {
    const m = nachId.get(k.ablaufId);
    const s = m ? liste(m.schritte).find((y) => Number(y.nr) === k.nr) : null;
    if (idx && m && s && traegerUrteil({ modell: m, schritt: s, nach: k.nach, funktionen, einstufung: idx }).ok) behalten.push(k);
    else nichtFrei += 1;
  }
  const n = behalten.length;
  const zusatz = !idx ? ` ${ENTLASTUNG_KOMPLETT_TEXT.einstufung_nicht_gelesen}`
    : nichtFrei ? ` ${nichtFrei} ${nichtFrei === 1 ? "bleibt" : "bleiben"}, wo ${nichtFrei === 1 ? "er ist" : "sie sind"}: nicht als „frei“ eingestuft oder geschützt.` : "";
  const satz = !sz.schritte ? sz.satz
    : `${n === 0 ? "Kein Schritt" : n === 1 ? "1 Schritt" : `${n} Schritte`} der Einsatzleitung ${n === 1 ? "darf" : "dürfen"} nach der Einstufung wandern.${zusatz}`;
  return { ...sz, kandidaten: behalten, nichtFrei, einstufungGelesen: !!idx, satz };
}

// ---- les mots de l'écran (aucun id technique en tête, aucun nom de personne) ----
const wt = (n) => (n === 1 ? "1 Werktag" : `${n} Werktage`);
const wo = (z) => `${z.ablaufName || "Ein Ablauf"} · ${z.nr}. ${z.titel || "Schritt"}`;
export const KOMPLETT_TEXT = Object.freeze({
  engpass_titel: "Engpässe: ein Vorschlag je Engpass",
  engpass_leer: "Kein Engpass gemessen.",
  engpass_nicht_gelesen: "Engpässe: nicht gelesen.",
  einstufung_liest: "Einstufung wird gelesen …",
  einstufung_nicht_gelesen: "Einstufung: nicht gelesen — kein Schritt wird zum Wandern vorgeschlagen, Eskalation nur bis zur Erinnerung.",
  gekappt: "Nur Erinnerung: weiter nur bei Schritten, die die Einstufung als „frei“ führt (nie Lohn, nie Geld).",
  mehr: "Weitere anzeigen",
  lohn: "Lohn: nie angefasst. Geld: höchstens eine Erinnerung, nie verschoben — darüber entscheidest immer du.",
  wandern_titel: "Könnte wandern (alle Funktionen, nur „frei“ Eingestuftes)",
});
export const ENTLASTUNG_KOMPLETT_TEXT = Object.freeze({
  einstufung_nicht_gelesen: "Einstufung: nicht gelesen — kein Schritt wird vorgeschlagen.",
});
const GRUND_TEXT = Object.freeze({
  zu_wenig: `noch zu wenig gemessen (mindestens ${LERN_MIN_FAELLE} erledigte Schritte je Schritt)`,
  geschuetzt: "kein Vorschlag: die gemessenen Schritte sind geschützt (Lohn, Geld oder nicht „frei“ eingestuft)",
  ohne_funktion: "kein Vorschlag: Schritte ohne Funktion",
  einstufung_nicht_gelesen: "Einstufung nicht gelesen — kein anderer Träger, keine Vertretung vorgeschlagen",
});
export function engpassZeile(z) {
  const last = [z.ueberfaellig ? `${z.ueberfaellig} überfällig` : null, z.median_wt !== null && z.median_wt !== undefined ? `meist ${wt(z.median_wt)}` : null].filter(Boolean).join(", ");
  const kopf = `Engpass ${z.funktionName}${last ? ` (${last})` : ""}`;
  if (z.art === "frist") return `${kopf}: ${wo(z)} — Frist verlängern ${wt(z.alt)} → ${wt(z.neu)} (Median aus ${z.beleg.n} erledigten Schritten)`;
  if (z.art === "traeger") return `${kopf}: ${wo(z)} — anderer Träger: ${z.nachName}`;
  if (z.art === "vertretung") return `${kopf}: ${wo(z)} — Vertretung einschalten: nach der Erinnerung geht der Schritt an die Vertretung der Funktion ${z.funktionName}`;
  return `${kopf}: ${GRUND_TEXT[z.grund] || GRUND_TEXT.geschuetzt}`;
}
export function wandernKomplettZeile(z, funktionen = []) {
  const vonName = fnName(funktionen, z.von) || lesbarerName(z.von);
  const nachName = z.nachName || lesbarerName(z.nach);
  const warum = z.grund === "wort" ? `passt zu ${nachName}` : z.grund === "nachbar" ? `${nachName} hat schon einen Schritt in diesem Ablauf` : `gleiche Abteilung`;
  const b = z.beleg;
  const last = b.von_ueberfaellig ? `; ${vonName}: ${b.von_ueberfaellig} überfällig` : "";
  return `${wo(z)}: ${vonName} → ${nachName} (${warum}) — ${b.n} erledigt${b.median_wt !== null ? `, meist nach ${b.median_wt === 1 ? "1 Werktag" : `${b.median_wt} Werktagen`}` : ""}${last}`;
}
/** « 5 von 12 » */
export const seiteText = (gezeigt, alle) => `${gezeigt} von ${alle}`;
export { LERN_MAX as SEITE };
