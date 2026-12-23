// ============================================================
//  L3 · 30.09.2026 — LE LEISTUNGSNACHWEIS-POSTFACH : LA LECTURE COMMUNE.
//  (Wortlaut 266 ; concept docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.)
//
//  Wortlaut 266, mot pour mot : « les lnachweissignerdigitalement ou sur
//  papier form et upload et envoyer au ln manAGERdoivent pouvoir etre ranger
//  ds l app par kalenderwoche...donc il faut creer une sorte de
//  leistungsnachweis postfach » ; « qui sera naturellement lier au baustelle
//  postfach » ; « non pas seulement par kalenderwoche..le sortierung pourra se
//  faire pro tag , pro woche , pro monat ou pro jahr » ; « et cadoit etre
//  completemnt lier au baustellepostfach...si le zuordnung est fait ds l un
//  des 2 module..le sortierung se fait automatiquement dans lautre ».
//
//  ============================================================
//  CE FICHIER EST PUR, ET C'EST TOUT SON INTÉRÊT.
//
//  « Il n'y a qu'un côté » : le Leistungsnachweis-Postfach et la section
//  « Leistungsnachweise » du Baustellen-Postfach lisent CETTE fonction, avec
//  le même magasin et les mêmes règles. Deux lectures parallèles auraient
//  divergé au premier correctif — c'est exactement ce que la clause 266
//  interdit. Aucune I/O ici, aucune horloge implicite : `jetzt` arrive de
//  l'appelant, et un banc peut donc le fixer (« bancs figés par la date »).
//
//  ============================================================
//  LES TROIS RÉPONSES QUE CETTE LECTURE SAIT DONNER, ET QU'ELLE NE CONFOND
//  JAMAIS (concept §6, dernier paragraphe) :
//   · une SOURCE NON LUE      → `nicht gemessen`. Jamais zéro.
//   · une lecture RÉUSSIE sans résultat → « aucun LN dans ce périmètre ».
//   · une lecture PARTIELLE   → elle dit son périmètre et sa limite.
//  `null` n'est pas `[]`, et il n'y a nulle part ici un `x || {}` posé sur un
//  champ absent (« le garde-fou qui cache le manque », 24.09).
//
//  ============================================================
//  CE QUI N'EST PAS INVENTÉ (concept §9). Les dates viennent du LN lui-même,
//  jamais d'un nom de fichier ; aucune Zuordnung n'est devinée ; aucune
//  signature ni aucun état n'est fabriqué ; un modèle qu'on ne reconnaît pas
//  reste « modèle inconnu », et un support qu'on ne peut pas établir reste
//  inconnu lui aussi.
// ============================================================
import { isoWeek, berlinTag } from "../../lib/dates.js";
import { LNW_FWD, LNW_FSG, LNW_INFRAGO } from "../../lib/kunden.js";
import { LNW_UNTERSCHRIFTEN, LNW_VORLAGE_ID, LNW_PAPIER_VORLAGE,
  istLeistungsnachweisVorlage } from "../../lib/lnwVordruck.js";
import { freigabeStand } from "../../lib/dokument/vertrauen.js";
import { vomSystemErzeugt } from "../../lib/dokument/nurOriginal.js";
import { normDokument, versionsKette, aktuelleVersion, offenePflicht,
  D_ZUORDNUNG, D_ANGENOMMEN, D_KORREKTUR,
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN,
  Z_ABGELEHNT, Z_ARCHIVIERT } from "../../lib/dokument/objekt.js";
import { zonenVon, unterschriftenStand } from "../../lib/dokument/unterschrift.js";
import { INFRAGO_BUERO_UNTERSCHRIFTEN, LNW_VARIANTE_INFRAGO_BUERO } from "../../lib/lnwInfragoBuero.js";
import { gruppieren } from "../../lib/dokument/leser.js";
import { normZeiger, zeigerBeweisend, zeigerOffen } from "../../lib/dokument/register.js"; import { klassischPlanWoche, ohneZuordnungGemessen } from "./kompassWoche.js"; import { lnPostfachTafelAn, lnPapierPruefenAn } from "../../lib/dokument/lnL2Schalter.js"; // P3 P77, P76 (T41)
import { ausKlassisch, klassischLesung, TAFEL_AKZEPTIERT } from "./postfachAdapter.js"; import { dossiersAnreichern } from "./lnPostfachDesign1212.js"; import { lnTafelStaende, quelleText } from "./lnTafelStand.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le mot exact quand une source n'a pas répondu. Le MÊME que la file unique
 *  de décision emploie (`lib/entscheidungen.js`) : deux mots pour un même
 *  inconnu feraient deux vérités à l'écran. */
export const NICHT_GEMESSEN = "nicht gemessen";
/** R3.5.1 · L-B3 — le mot d'une source dans le bandeau « unvollständig ».
 *  Une lecture EN COURS n'est pas une source muette : « nicht gemessen »
 *  affirmait une absence pendant que `state:dokumente` (2 Mo) arrivait.
 *  Lue : "" ; échouée : son motif ; en cours : en cours ; sinon muette. */
export function quelleStandWort(stand, { laedt = false, fehler = null } = {}) {
  if (stand === "gelesen") return "";
  if (fehler) return `Lesefehler: ${fehler}`;
  return laedt ? "werden gerade gelesen" : NICHT_GEMESSEN;
}

// ------------------------------------------------------------
//  LE MODÈLE, LE SUPPORT, L'ORIGINE — trois axes SÉPARÉS (concept §4).
//
//  « Amélioration du concept initial : le support papier devient un filtre
//  séparé du modèle. Un InfraGO scanné est « modèle InfraGO, support
//  papier ». Un Papier-LN dont le modèle n'est pas identifié reste « modèle
//  inconnu » jusqu'à confirmation. »
// ------------------------------------------------------------
export const LN_MODELLE = Object.freeze([LNW_INFRAGO, LNW_FWD, LNW_FSG]);
export const MODELL_UNBEKANNT = null;

const VORLAGE_ZU_MODELL = Object.freeze(
  LN_MODELLE.reduce((m, t) => ({ ...m, [LNW_VORLAGE_ID(t)]: t }), {}));

/** Le modèle d'un LN, ou `null` quand on ne le reconnaît pas. Il ne retombe
 *  sur AUCUN modèle par défaut : un scan dont personne n'a dit le vordruck
 *  n'est pas un InfraGO parce que la maison en fait beaucoup. */
export const modellVonVorlage = (v) =>
  Object.prototype.hasOwnProperty.call(VORLAGE_ZU_MODELL, txt(v))
    ? VORLAGE_ZU_MODELL[txt(v)] : MODELL_UNBEKANNT;

export const TRAEGER_DIGITAL = "digital";
export const TRAEGER_PAPIER = "papier";
export const TRAEGER_GEMISCHT = "gemischt";
export const LN_TRAEGER = Object.freeze([TRAEGER_DIGITAL, TRAEGER_PAPIER, TRAEGER_GEMISCHT]);

export const HERKUNFT_DOKUMENT = "dokument";
export const HERKUNFT_KLASSISCH = "klassisch";

/** Le contrôle du manager : trois situations, et « unbekannt » pour ce que
 *  le flux classique ne permet pas de dire. */
export const KONTROLLE_OFFEN = "offen";
export const KONTROLLE_KORREKTUR = "korrektur";
export const KONTROLLE_ANGENOMMEN = "angenommen";
export const KONTROLLE_ABGELEHNT = "abgelehnt";
export const KONTROLLE_KLASSISCH = "klassisch_geprueft";
export const KONTROLLE_UNBEKANNT = "unbekannt";

// ------------------------------------------------------------
//  LES DATES, SANS DÉCALAGE UTC (concept §6 : « Les semaines ISO sont
//  calculées sur la date métier, sans décalage dû à une heure UTC »).
//
//  `new Date("2026-09-27")` est MINUIT UTC : sous un fuseau négatif, la
//  date métier du 27 devient le 26 au soir, et la semaine ISO saute d'un
//  cran une fois par semaine. On découpe donc la chaîne nous-mêmes et on
//  construit une date LOCALE à midi — midi, parce qu'aucun changement
//  d'heure ne traverse le milieu du jour.
// ------------------------------------------------------------
const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})/;

/** Une date métier LOCALE à partir d'un `YYYY-MM-DD`, ou `null`. */
export function tagAusIso(iso) {
  const m = ISO_TAG.exec(txt(iso));
  if (!m) return null;
  const j = Number(m[1]); const mo = Number(m[2]); const t = Number(m[3]);
  if (mo < 1 || mo > 12 || t < 1 || t > 31) return null;
  const d = new Date(j, mo - 1, t, 12, 0, 0, 0);
  // Une date impossible (31.02) glisse au mois suivant : on la refuse plutôt
  // que de ranger un LN sous un jour qui n'existe pas.
  if (d.getFullYear() !== j || d.getMonth() !== mo - 1 || d.getDate() !== t) return null;
  return d;
}

export const isoVonTag = (d) => (d instanceof Date && !Number.isNaN(d.getTime())
  ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
  : "");

/** L'ANNÉE ISO d'une date métier. La semaine 1 d'une année peut commencer en
 *  décembre, et la semaine 52 finir en janvier : sans l'année ISO, « KW 01 »
 *  du 29.12.2025 et « KW 01 » du 05.01.2026 se rangeraient ensemble. */
export function isoJahrVonTag(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return null;
  const t = new Date(d.getTime());
  t.setHours(12, 0, 0, 0);
  // Le jeudi de la semaine ISO porte l'année de la semaine, par définition.
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  return t.getFullYear();
}

/** `{ kw, jahr, schluessel }` d'un jour ISO, ou `null`. La semaine se calcule
 *  par `isoWeek` de la maison — jamais par une seconde règle écrite ici. */
export function kwVonIso(iso) {
  const d = tagAusIso(iso);
  if (!d) return null;
  const kw = isoWeek(d);
  const jahr = isoJahrVonTag(d);
  return { kw, jahr, schluessel: `${jahr}-KW${String(kw).padStart(2, "0")}` };
}

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S155-5 / S155-6 — LA SEMAINE ENTIÈRE, EN JOURS.
//
//  La clôture documentaire d'une semaine se décidait sur la couverture
//  AFFICHÉE : les attentes coupées à `von..bis` (les deux bornes de l'écran)
//  contre les dossiers déjà passés par les filtres de la file. Fermer la
//  semaine sur un sous-ensemble, c'est fermer sur ce qu'on a sous les yeux.
//  La clôture a donc besoin des JOURS de la semaine ISO, du lundi au
//  dimanche, indépendamment de ce que l'écran montre.
//
//  Le lundi se trouve par la règle ISO (`(getDay()+6)%7` = 0 le lundi), la
//  même que `isoJahrVonTag` emploie juste au-dessus — jamais une seconde.
// ------------------------------------------------------------
/** `{ von, bis }` — lundi et dimanche, en jours ISO, de la semaine du jour
 *  donné. Un jour illisible rend `null` : aucune semaine n'est désignée. */
// Le nom porte « VonTag » parce que `src/lib/assistent/faktenraum.js` exporte
// deja un `kwSpanne(kw, jahr)` — meme mot, tout autre sens (un numero de KW et
// une annee, pas un jour). Un nom deja pris est un piege muet : qui prend le
// mauvais recoit une autre forme sans qu'aucun banc ne crie.
export function kwSpanneVonTag(iso) {
  const d = tagAusIso(iso);
  if (!d) return null;
  const montag = new Date(d.getTime());
  montag.setHours(12, 0, 0, 0);
  montag.setDate(montag.getDate() - ((montag.getDay() + 6) % 7));
  const sonntag = new Date(montag.getTime());
  sonntag.setDate(sonntag.getDate() + 6);
  const tag = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  return { von: tag(montag), bis: tag(sonntag) };
}

export function monatVonIso(iso) {
  const m = ISO_TAG.exec(txt(iso));
  return m ? `${m[1]}-${m[2]}` : null;
}

export function jahrVonIso(iso) {
  const m = ISO_TAG.exec(txt(iso));
  return m ? m[1] : null;
}

/** Tous les jours couverts, bornes comprises. Une période à l'envers rend
 *  `[]` : elle n'est pas une période, et elle ne se retourne pas en silence.
 *  Le garde-fou de 400 jours n'est pas une limite métier : il empêche une
 *  date aberrante (une faute de frappe à quatre chiffres) de fabriquer un
 *  million de lignes, et il le DIT en s'arrêtant plutôt qu'en tronquant. */
export const MAX_TAGE_JE_LN = 400;

export function tageZwischen(von, bis) {
  const a = tagAusIso(von);
  const b = tagAusIso(bis);
  if (!a || !b || b < a) return [];
  // 16.10.2026 (BUGS-947 S160-2) — ET IL S'ARRETE VRAIMENT. La boucle
  // s'arretait a 400 et rendait la liste COUPEE, sans un signal : la
  // couverture et le libelle « bis » se calculaient ensuite sur une periode
  // qui n'etait pas celle du LN. Le commentaire ci-dessus promet le
  // contraire. Une periode aberrante rend donc `[]`, comme une periode a
  // l'envers : elle n'est pas une periode, et aucun compte n'en sort.
  const spanne = Math.round((b.getTime() - a.getTime()) / 86400000) + 1;
  if (spanne > MAX_TAGE_JE_LN) return [];
  const out = [];
  const lauf = new Date(a.getTime());
  while (lauf <= b) {
    out.push(isoVonTag(lauf));
    lauf.setDate(lauf.getDate() + 1);
  }
  return out;
}

/** Deux périodes se CHEVAUCHENT-elles ? Le concept l'exige pour la recherche
 *  de période : « une recherche de période retient les LN qui la chevauchent,
 *  même si leur groupe principal commence avant ». */
export function ueberlappt(zeitraum, von, bis) {
  if (!zeitraum || !txt(zeitraum.von) || !txt(zeitraum.bis)) return false;
  const a = txt(von) || null;
  const b = txt(bis) || null;
  if (a && txt(zeitraum.bis) < a) return false;
  if (b && txt(zeitraum.von) > b) return false;
  return true;
}

// ------------------------------------------------------------
//  LA COMPLÉTUDE PAR MODÈLE (concept §4).
//
//  « La complétude suit le contrat InfraGO / FWD / FSG, y compris les
//  obligations papier. Un dossier digitalement signé peut rester incomplet.
//  Un dossier complet reste à accepter par le manager. Une signature, une
//  réception et une acceptation sont trois faits distincts. »
//
//  La table des zones vient de `lnwVordruck.js` — la MÊME que le moteur PDF
//  et la porte de signature lisent. Un modèle inconnu ne rend pas « zéro
//  zone » : il rend `null`, et le Postfach écrit « nicht gemessen ».
// ------------------------------------------------------------
/** OF-1 (03.12) — la liste de zones du modèle ; pour un InfraGO de la variante « Infrago Büro »
 *  (figée sur le document, ou recalculée et passée par l'appelant), les zones `ln_management` ET `auftraggeber`.
 *  Sans variante : la table d'aujourd'hui. */
function zonenListeFuer(modell, variante) {
  if (!modell || !Object.prototype.hasOwnProperty.call(LNW_UNTERSCHRIFTEN, modell)) return null;
  if (modell === LNW_INFRAGO && txt(variante) === LNW_VARIANTE_INFRAGO_BUERO) return INFRAGO_BUERO_UNTERSCHRIFTEN;
  return LNW_UNTERSCHRIFTEN[modell];
}

export function vollstaendigkeit(dokument, modell, { variante = null } = {}) {
  const zonenListe = zonenListeFuer(modell, txt(dokument && dokument.variante) || variante);
  if (!zonenListe) {
    return { gemessen: false, zonen: null, imApp: null, unterschrieben: null,
      offenImApp: null, papierZonen: null, vollstaendigImApp: null };
  }
  const zonen = zonenVon({ unterschriften: zonenListe });
  const stand = unterschriftenStand(dokument, zonen);
  return {
    gemessen: true,
    zonen: stand.gesamt,
    imApp: stand.imApp,
    unterschrieben: stand.unterschrieben,
    offenImApp: stand.offenImApp.slice(),
    // Les obligations PAPIER : les cases qui ne se signent jamais dans l'app
    // (le nom en lettres d'imprimerie, la ligne de chaque Mitarbeiter). Elles
    // comptent dans le contrat du modèle, et l'app ne peut PAS les mesurer :
    // seul un retour papier les établit. Les nommer, c'est dire pourquoi un
    // dossier « signé dans l'app » n'est pas pour autant complet.
    papierZonen: zonen.filter((z) => z.papier).map((z) => z.label || z.id),
    vollstaendigImApp: stand.vollstaendig,
  };
}

// ------------------------------------------------------------
//  LA SITUATION EN UNE PHRASE (concept §4).
//
//  « Le résumé devient une phrase : « Papier reçu — page 2 manquante —
//  contrôle manager attendu » ou « Client signé — signature Sakra
//  manquante ». L'action correspond au manque précis. »
//
//  Chaque morceau est un FAIT lu plus haut, jamais un jugement composé ici.
//  Les morceaux voyagent aussi en liste (`lageTeile`) pour que l'écran puisse
//  les traduire un par un : une phrase collée d'avance ne se traduit pas.
// ------------------------------------------------------------
export const LAGE_TRENNER = " — ";

// ------------------------------------------------------------
//  LES ACTIONS (concept §8, la table des six situations).
// ------------------------------------------------------------
export const AKTION = Object.freeze({
  ZUORDNEN: "zuordnen",
  LN_ANFORDERN: "ln_anfordern",
  EMPFAENGER_WAEHLEN: "empfaenger_waehlen",
  UNTERSCHRIFT_ANFORDERN: "unterschrift_anfordern",
  PRUEFEN: "pruefen",
  ABGLEICH_PRUEFEN: "abgleich_pruefen",
  NICHTS: "nichts",
});

/** La table du §8 : la situation, l'action proposée, le responsable attendu.
 *  Le responsable est un PROFIL de la matrice quand la maison en nomme un,
 *  et `null` quand le concept dit « responsable désigné » sans le nommer —
 *  « sans responsable ou échéance, le manque est nommé ». */
export const AKTION_TABELLE = Object.freeze({
  [AKTION.ZUORDNEN]: {
    text: "Zuordnen oder einem vorhandenen Leistungsnachweis zuordnen",
    besitzer: "lnb", grund: "Scan ohne Zuordnung",
  },
  [AKTION.LN_ANFORDERN]: {
    text: "Leistungsnachweis vorbereiten oder auf Papier anfordern",
    besitzer: "lnb", grund: "Bestätigte Leistung ohne Leistungsnachweis",
  },
  [AKTION.EMPFAENGER_WAEHLEN]: {
    text: "Empfänger wählen und senden",
    besitzer: "lnb", grund: "Freigegebene Fassung ohne Empfänger",
  },
  [AKTION.UNTERSCHRIFT_ANFORDERN]: {
    text: "Fehlende Unterschrift oder fehlende Seite gezielt anfordern",
    besitzer: null, grund: "Unterschrift oder Seite fehlt",
  },
  [AKTION.PRUEFEN]: {
    text: "Prüfen, dann annehmen oder Korrektur anfordern",
    besitzer: "lnb", grund: "Vollständiger Rücklauf liegt vor",
  },
  [AKTION.ABGLEICH_PRUEFEN]: {
    text: "Zuordnung und ihre Folgen prüfen",
    besitzer: "lnb", grund: "Falsche Fassung oder abweichende Baustelle",
  },
  [AKTION.NICHTS]: { text: "", besitzer: null, grund: "" },
});

// ------------------------------------------------------------
//  UN DOSSIER, À PARTIR D'UNE CHAÎNE DE VERSIONS DU MONDE `lib/dokument`.
// ------------------------------------------------------------
/**
 *  DEUX DÉCISIONS DANS LA MÊME MILLISECONDE, ET LE JOURNAL QUI LES SÉPARE.
 *
 *  `am` est un `toISOString()` : sa résolution est la milliseconde. Deux
 *  gestes qui s'enchaînent sans attente humaine — une acceptation puis une
 *  réaffectation par un script, un banc, une file qui rejoue — tombent
 *  réellement dans la même milliseconde, et la comparaison des dates les
 *  déclare alors SIMULTANÉES. Un `>` strict perdait le second : l'acceptation
 *  n'était plus « à réexaminer », et personne ne voyait passer la règle.
 *  Mesuré le 01.10.2026, sur le banc de chaîne, sous la charge de trois autres
 *  bancs ; seul, il passait — c'est exactement la panne qui n'arrive que chez
 *  l'utilisateur.
 *
 *  LE JOURNAL DES DÉCISIONS EST AJOUTÉ EN FIN (`[...entscheidungen, eintrag]`,
 *  ablage.js) : son ORDRE est donc la chronologie, plus fine que l'horloge.
 *  On compare la date d'abord, et le rang dans le journal quand les dates sont
 *  égales. Aucune date n'est inventée, et rien n'est réécrit.
 */
function spaeterAls(dok, e, autre) {
  if (!e) return false;
  if (!autre) return true;
  const da = String(e.am);
  const db = String(autre.am);
  if (da !== db) return da > db;
  const liste = dok.entscheidungen || [];
  return liste.lastIndexOf(e) > liste.lastIndexOf(autre);
}

function letzteEntscheidung(dok, art) {
  const liste = (dok.entscheidungen || []).filter((e) => e.art === art);
  if (!liste.length) return null;
  // Le dernier à égalité de date est celui que le journal porte le plus loin.
  return liste.reduce((a, b) => (spaeterAls(dok, b, a) ? b : a));
}

function kontrolleVon(dok) {
  const angenommen = letzteEntscheidung(dok, D_ANGENOMMEN);
  const korrektur = letzteEntscheidung(dok, D_KORREKTUR);
  if (dok.zustand === Z_ABGELEHNT) {
    return { stand: KONTROLLE_ABGELEHNT, von: null, am: null, version: dok.version, grund: null };
  }
  // La plus RÉCENTE des deux décisions fait foi : demander une correction
  // après une acceptation rouvre le dossier, et l'inverse le referme. À
  // égalité de milliseconde, c'est le rang au journal qui tranche.
  const gewinner = !angenommen ? korrektur
    : !korrektur ? angenommen
      : (spaeterAls(dok, korrektur, angenommen) ? korrektur : angenommen);
  if (!gewinner) return { stand: KONTROLLE_OFFEN, von: null, am: null, version: null, grund: null };
  return {
    stand: gewinner.art === D_ANGENOMMEN ? KONTROLLE_ANGENOMMEN : KONTROLLE_KORREKTUR,
    von: gewinner.von, am: gewinner.am, version: gewinner.version,
    grund: gewinner.grund, beweise: gewinner.beweise,
  };
}

/** L'acceptation est-elle À RÉEXAMINER ? Le concept : « Une acceptation
 *  affectée est à réexaminer », et « toute modification substantielle
 *  ultérieure signale un réexamen ». Le fait qui le déclenche est daté : une
 *  Zuordnung POSTÉRIEURE à l'acceptation. Rien n'est effacé. */
function neuPruefen(dok, kontrolle) {
  if (!kontrolle || kontrolle.stand !== KONTROLLE_ANGENOMMEN || !kontrolle.am) return null;
  // L'ACCEPTATION QUI FAIT FOI, retrouvée dans le journal : c'est elle, et non
  // sa seule date, qui sert de borne. Une Zuordnung de la MÊME milliseconde
  // posée après elle compte comme postérieure (voir `spaeterAls`).
  const annahme = letzteEntscheidung(dok, D_ANGENOMMEN);
  const spaeter = (dok.entscheidungen || [])
    .filter((e) => e.art === D_ZUORDNUNG && spaeterAls(dok, e, annahme));
  if (!spaeter.length) return null;
  const letzte = spaeter.reduce((a, b) => (spaeterAls(dok, b, a) ? b : a));
  return { grund: "zuordnung_nach_annahme", am: letzte.am, von: letzte.von,
    vorher: letzte.vorher, nachher: letzte.nachher };
}

/** OF-1 (03.12) — les états d'un LN Büro au Postfach. `null` tant que le bureau n'a pas signé.
 *  Le Bauüberwacher est « présent » par SA signature dans l'app, ou par le chemin de retour EXISTANT : la pièce
 *  signée déposée (`dokumentAblage.rueckgabe`) puis reconnue par le LN-Manager (zustand « unterschrieben »,
 *  le geste « Als unterschrieben anerkennen »). */
export const BUERO_STAND_WARTET = Object.freeze({ code: "buero_wartet_bauueberwacher", text: "versendet · wartet auf Unterschrift Bauüberwacher" });
/** P4-LN-AUTO (23.12.2026) : « versendet » seulement quand c'est vrai. Le bureau a signé, personne n'a libéré : l'e-mail ne partira pas,
 *  et la Lage doit nommer CE manque. Libéré sans envoi connu du document : le badge LN-Versand dit l'e-mail, pas cette ligne. */
export const BUERO_STAND_FREIGABE_FEHLT = Object.freeze({ code: "buero_freigabe_fehlt", text: "Büro unterschrieben · Freigabe fehlt" });
export const BUERO_STAND_FREIGEGEBEN = Object.freeze({ code: "buero_freigegeben", text: "freigegeben · wartet auf Unterschrift Bauüberwacher" });
export const BUERO_STAND_VOLLSTAENDIG = Object.freeze({ code: "buero_vollstaendig", text: "vollständig" });
export function bueroStandVon(dok) {
  const us = (dok && Array.isArray(dok.unterschriften)) ? dok.unterschriften : [];
  if (!us.some((u) => u && u.zone === "ln_management")) return null;
  const ag = us.some((u) => u && u.zone === "auftraggeber")
    || !!(dok.rueckgabe && txt(dok.rueckgabe.dateiId) && dok.zustand === Z_UNTERSCHRIEBEN);
  if (ag) return BUERO_STAND_VOLLSTAENDIG;
  if (dok.zustand === Z_GESENDET || (dok.rueckgabe && txt(dok.rueckgabe.dateiId))) return BUERO_STAND_WARTET;
  return freigabeStand(dok) ? BUERO_STAND_FREIGEGEBEN : BUERO_STAND_FREIGABE_FEHLT;
}

function traegerVon({ hatDigitaleUnterschrift, hatPapier }) {
  if (hatDigitaleUnterschrift && hatPapier) return TRAEGER_GEMISCHT;
  if (hatPapier) return TRAEGER_PAPIER;
  if (hatDigitaleUnterschrift) return TRAEGER_DIGITAL;
  return null;
}

function kastenDaten(idx, key) {
  if (!idx || !txt(key)) return null;
  return idx.get(txt(key)) || null;
}

/** Le nom court d'une zone, pour une phrase (P4-LN-AUTO, 23.12.2026 : l'écran disait « ln_management, auftraggeber »). Une zone inconnue garde son identifiant. */
const ZONE_NAME = Object.freeze({ ln_management: "LN-Management", sakra: "Sakra", auftraggeber: "Auftraggeber (Bauüberwacher)" });
export const zoneName = (z) => ZONE_NAME[txt(z)] || txt(z);
/** Le libellé d'une zone de signature dans la table du modèle, ou `null`. */
function zonenLabel(modell, zone, variante = null) {
  const liste = zonenListeFuer(modell, variante) || [];
  const z = (liste || []).find((x) => x && txt(x.id) === txt(zone));
  return z ? txt(z.label) || null : null;
}

/** Le dossier d'une chaîne de documents. */
function dossierAusDokument(kette, { kastenIdx, varianteFuer = null }) {
  const aktuell = aktuelleVersion(kette, kette[0].wurzel || kette[0].id);
  const dok = normDokument(aktuell);
  const modell = modellVonVorlage(dok.vorlage);
  const kasten = kastenDaten(kastenIdx, dok.baustelle);

  const zeitraum = dok.zeitraum && txt(dok.zeitraum.von) && txt(dok.zeitraum.bis)
    ? { von: txt(dok.zeitraum.von), bis: txt(dok.zeitraum.bis) } : null;
  const tage = zeitraum ? tageZwischen(zeitraum.von, zeitraum.bis) : null;

  // OF-1 : la variante figée sur le document, sinon celle que l'appelant recalcule (aucune par défaut).
  const variante = txt(dok.variante) || (typeof varianteFuer === "function" ? txt(varianteFuer(dok)) || null : null);
  const voll = vollstaendigkeit(dok, modell, { variante });
  const hatPapier = !!(dok.rueckgabe && txt(dok.rueckgabe.dateiId));
  const hatDigital = dok.unterschriften.length > 0;
  const kontrolle = kontrolleVon(dok);
  // 01.10.2026 · concept LN digital §3.3 — LA LIBÉRATION SE LIT D'UN SEUL
  // ENDROIT. « Une modification ultérieure du brouillon retire cette
  // libération » : le retrait est une décision de plus (`freigabe_zurueckgenommen`),
  // et lire seulement la dernière `freigabe` ferait dire « Bereit zur
  // Unterschrift » à une version qu'on a corrigée depuis. `freigabeStand`
  // (lib/dokument/vertrauen.js) lit la dernière des DEUX ; l'écran de la
  // Disposition et la Mappe de la Sakra lisent la même.
  const freigabe = freigabeStand(dok);
  const zuordnung = letzteEntscheidung(dok, D_ZUORDNUNG);

  // L'écart de chantier : le PDF dit A-104, le rangement dit A-108. Le
  // concept l'exige visible, et il ne le corrige pas tout seul.
  const felderAnr = dok.felder && dok.felder.anr && typeof dok.felder.anr === "object"
    ? txt(dok.felder.anr.wert) : txt(dok.felder && dok.felder.anr);
  const anrRangierung = kasten ? txt(kasten.anr) : txt(dok.anr);
  const anrAbweichung = !!(felderAnr && anrRangierung
    && felderAnr.toLowerCase() !== anrRangierung.toLowerCase());

  const felderNummer = dok.felder && dok.felder.lnNr && typeof dok.felder.lnNr === "object"
    ? txt(dok.felder.lnNr.wert) : txt(dok.felder && dok.felder.lnNr);

  return {
    id: txt(dok.wurzel) || txt(dok.id),
    herkunft: HERKUNFT_DOKUMENT,
    dokumentId: dok.id,
    wurzel: txt(dok.wurzel) || txt(dok.id),
    version: dok.version,
    versionen: kette.length,
    revision: dok.geaendertAm || dok.erstelltAm || null,
    nummer: felderNummer || null,
    modell, modellBekannt: modell !== MODELL_UNBEKANNT,
    // Le Papier-LN se distingue d'un modèle simplement non reconnu : son
    // vordruck DIT qu'il attend une confirmation humaine (§4), et l'écran
    // propose alors le geste qui la donne.
    modellZuBestaetigen: dok.vorlage === LNW_PAPIER_VORLAGE,
    vorlage: dok.vorlage,
    baustelleKey: dok.baustelle,
    baustelle: kasten ? txt(kasten.titel) || null
      : (dok.felder && dok.felder.baustelle && typeof dok.felder.baustelle === "object"
        ? txt(dok.felder.baustelle.wert) || null : null),
    anr: anrRangierung || felderAnr || null,
    anrAufDemBlatt: felderAnr || null,
    anrAbweichung,
    kunde: txt(dok.kunde) || (kasten ? txt(kasten.kunde) || null : null),
    akte: dok.akte,
    sids: dok.sids,
    zeitraum, tage, zeitraumQuelle: zeitraum ? "dokument" : null,
    zeitraumBestaetigt: !!zeitraum,
    zugeordnet: !!(txt(dok.baustelle) && zeitraum),
    empfangAm: dok.eingang && txt(dok.eingang.am) ? txt(dok.eingang.am) : (dok.erstelltAm || null),
    eingang: dok.eingang,
    zustand: dok.zustand,
    traeger: traegerVon({ hatDigitaleUnterschrift: hatDigital, hatPapier }),
    nachweise: {
      digital: hatDigital,
      papier: hatPapier,
      rueckgabe: dok.rueckgabe,
      // 08.10.2026 · Wortlaut 448 : le Postfach montre QUI a signé QUELLE
      // zone et QUAND. Le libellé vient de la table du modèle ; une zone que
      // la table ne connaît pas garde son identifiant, rien n'est deviné.
      unterschriften: dok.unterschriften.map((u) => ({
        zone: u.zone, name: u.name, zeit: u.zeit, geraet: u.geraet || null,
        label: zonenLabel(modell, u.zone, variante),
      })),
      vollstaendigkeit: voll,
    },
    ...(txt(variante) === LNW_VARIANTE_INFRAGO_BUERO ? { bueroStand: bueroStandVon(dok) } : {}),   // OF-1 : seulement pour un LN Büro
    offenePflicht: offenePflicht(dok).map((o) => o.label),
    kontrolle,
    neuPruefen: neuPruefen(dok, kontrolle),
    freigabe: freigabe ? { am: freigabe.am, von: freigabe.von, version: freigabe.version } : null,
    zuordnungZuletzt: zuordnung,
    // 08.10.2026 · Wortlaut 451 : seule la pièce sortie sur l'original de
    // Proprietaire est une pièce de ce dossier (`nurOriginal.js`, la règle commune
    // aux trois catégories). Une pièce du système reste au magasin, hors de la
    // liste, et le dossier le dit (`ausgabeAusserKategorie`).
    ausgabe: vomSystemErzeugt(dok) ? null : dok.ausgabe,
    ausgabeAusserKategorie: vomSystemErzeugt(dok),
    // 09.10.2026 · Wortlaut 526 ① — « le LN-Manager ne reçoit pas le LN
    // signé ». Le retour (`anManagerZurueck`, ou la dernière signature) était
    // posé sur la fiche et sonnait, mais aucun écran du manager ne le LISAIT :
    // le dossier ne le portait pas. Il le porte, avec SA pièce : la feuille
    // signée est la preuve que le manager doit voir, même quand elle est sortie
    // hors de l'original seul (elle le dit alors, `vomSystem`) ; la cacher au
    // nom de la clause 451 laisserait une signature sans lecteur.
    rueckmeldung: dok.rueckmeldung && txt(dok.rueckmeldung.dateiId)
      && Number(dok.rueckmeldung.version) === Number(dok.version)
      ? {
        am: txt(dok.rueckmeldung.am) || null, von: txt(dok.rueckmeldung.von) || null,
        dateiId: txt(dok.rueckmeldung.dateiId),
        unterschriften: Number(dok.rueckmeldung.unterschriften) || 0,
        papierOffen: Array.isArray(dok.rueckmeldung.papierOffen) ? dok.rueckmeldung.papierOffen.slice() : null,
        vomSystem: !(txt(dok.rueckmeldung.original) && Number(dok.rueckmeldung.beiblattSeiten || 0) === 0),
      }
      : null,
    klassischSchluessel: null,
    dateien: !vomSystemErzeugt(dok) && dok.ausgabe && txt(dok.ausgabe.dateiId)
      ? [{ fileId: txt(dok.ausgabe.dateiId), fname: txt(dok.ausgabe.name) }] : [],
  };
}

/** Le dossier d'une entrée du flux classique (la passerelle, §12). */
function dossierAusKlassisch(e) {
  const lesung = e.lesung || klassischLesung("");
  // LA PÉRIODE D'UNE ENTRÉE CLASSIQUE, ET D'OÙ ELLE VIENT.
  //  · `rec.zeitraum` (clause 61 : « le sakra upload un LN met le zeitraum »)
  //    est la période que le DÉPÔT lui-même déclare ;
  //  · à défaut, la clé positionnelle `<semaine>|<Kasten>|<jour>` dit le jour
  //    pour lequel le Nachweis a été déposé, et le PLAN le traduit en date.
  //    C'est une référence de compatibilité, pas une confirmation du nouveau
  //    parcours : `zeitraumQuelle` le dit, et rien ne la fait passer pour
  //    autre chose.
  //  · sans l'un ni l'autre (le plan n'est pas lu, la clé ne se résout pas),
  //    il n'y a PAS de période : le dossier se range sous sa réception.
  const zeitraum = e.zeitraum
    || (e.tage && e.tage.length ? { von: e.tage[0], bis: e.tage[e.tage.length - 1] } : null);
  const zeitraumQuelle = e.zeitraum ? "nachweis" : (zeitraum ? "plan" : null);
  const tage = zeitraum ? tageZwischen(zeitraum.von, zeitraum.bis) : null;
  const kontrolle = lesung.kontrolle === "klassisch_geprueft"
    ? { stand: KONTROLLE_KLASSISCH, von: e.tafelVon || e.wer || null, am: e.tafelAm || e.empfangAm || null, version: null, grund: null }
    : lesung.kontrolle === "abgelehnt"
      ? { stand: KONTROLLE_ABGELEHNT, von: e.wer || null, am: e.empfangAm || null, version: null, grund: e.motiv || null }
      : lesung.kontrolle === "unbekannt"
        ? { stand: KONTROLLE_UNBEKANNT, von: null, am: null, version: null, grund: null }
        : { stand: KONTROLLE_OFFEN, von: null, am: null, version: null, grund: null };
  const hatPapier = e.dateien.length > 0;
  return {
    id: e.id,
    herkunft: HERKUNFT_KLASSISCH,
    dokumentId: null,
    wurzel: e.id,
    version: null, versionen: null,
    revision: e.empfangAm || null,
    nummer: null,
    // Un dépôt du flux classique ne dit PAS son vordruck : le modèle reste
    // inconnu jusqu'à ce qu'un humain le confirme (concept §4).
    modell: MODELL_UNBEKANNT, modellBekannt: false, modellZuBestaetigen: true, vorlage: null,
    baustelleKey: e.kastenKey,
    baustelle: e.titel,
    anr: e.anr,
    anrAufDemBlatt: null,
    // L'écart mesuré par A10 : le dépôt nomme SON chantier, et le plan en
    // nomme un autre sous la même clé positionnelle.
    anrAbweichung: !!(e.baustelleGemeldet && e.titel
      && e.baustelleGemeldet.toLowerCase() !== e.titel.toLowerCase()),
    kunde: e.kunde,
    akte: null,
    sids: null,
    zeitraum, tage, zeitraumQuelle,
    zeitraumBestaetigt: !!zeitraum,
    // Sans période, le rangement se fait sous la réception. Le chantier vient
    // de la clé positionnelle du flux classique : elle range, elle ne prouve
    // pas l'appartenance, et l'écart avec le nom déposé se lit à côté.
    zugeordnet: !!(e.kastenKey && zeitraum),
    empfangAm: e.empfangAm,
    eingang: { art: "klassisch", am: e.empfangAm, von: e.wer, quelle: e.quelle, ...(e.werId ? { vonId: e.werId } : {}) },   // M3 GROS-3 n°2 : l'id de la personne quand la remise le porte
    // R3.5.1 · L-B2 : la provenance que la tafel affiche, par sa fonction.
    herkunftText: quelleText(e.quelle),
    zustand: null,
    klassischZustand: e.lesung === null ? null : (e.zustaende[e.zustaende.length - 1] || null),
    klassischText: lesung.text,
    kanal: lesung.kanal,
    traeger: hatPapier ? TRAEGER_PAPIER : null,
    nachweise: {
      digital: false, papier: hatPapier, rueckgabe: null, unterschriften: [],
      // Le flux classique ne connaît NI zones NI contrat de modèle : la
      // complétude n'est pas « zéro », elle n'est pas mesurée.
      vollstaendigkeit: { gemessen: false, zonen: null, imApp: null, unterschrieben: null,
        offenImApp: null, papierZonen: null, vollstaendigImApp: null },
    },
    offenePflicht: [],
    kontrolle,
    neuPruefen: null,
    freigabe: null,
    zuordnungZuletzt: null,
    ausgabe: null,
    klassischSchluessel: e.schluessel,
    ablehnungen: e.ablehnungen,
    dateien: e.dateien,
  };
}

// ------------------------------------------------------------
//  LA PHRASE ET L'ACTION.
// ------------------------------------------------------------
/** Les morceaux de la situation, dans l'ordre du concept : affectation,
 *  contenu, circulation, preuves, retour, contrôle. Chaque morceau est un
 *  couple `{ code, text }` : l'écran traduit `text`, le banc lit `code`. */
export function lageTeile(dossier) {
  const t = [];
  if (!dossier.zeitraumBestaetigt) {
    t.push({ code: "zeitraum_unklar", text: "Empfangsdatum — Leistungszeitraum ungeklärt" });
  }
  if (!dossier.baustelleKey) t.push({ code: "nicht_zugeordnet", text: "Nicht zugeordnet" });
  // Une période qui vient de la clé positionnelle du flux classique est une
  // référence de compatibilité : elle range, elle n'a été confirmée par
  // personne dans le nouveau parcours, et le dossier le dit (§12).
  if (dossier.zeitraumQuelle === "plan") {
    t.push({ code: "zeitraum_aus_plan", text: "Zeitraum aus dem Plan übernommen — nicht bestätigt" });
  }
  if (dossier.anrAbweichung) {
    t.push({ code: "anr_abweichung", text: "Abweichende Baustelle gegenüber dem Blatt" });
  }
  if (!dossier.modellBekannt) t.push({ code: "modell_unbekannt", text: "Vorlage unbekannt" });
  if (dossier.herkunft === HERKUNFT_KLASSISCH) {
    t.push({ code: "klassisch", text: dossier.klassischText });
  } else {
    if (dossier.offenePflicht.length) {
      t.push({ code: "pflicht_offen", text: "Pflichtangaben fehlen" });
    }
    if (dossier.freigabe) t.push({ code: "freigegeben", text: "Bereit zur Unterschrift" });
    if (dossier.zustand === Z_GESENDET) t.push({ code: "gesendet", text: "Gesendet" });
    if (dossier.nachweise.digital) {
      t.push({ code: "digital_unterschrieben", text: "In der App unterschrieben" });
    }
    if (dossier.rueckmeldung) t.push({ code: "zurueckgemeldet", text: "Vom Empfänger zurückgemeldet" });
    if (dossier.nachweise.papier) t.push({ code: "papier_erhalten", text: "Papier erhalten" });
    const v = dossier.nachweise.vollstaendigkeit;
    if (v.gemessen && v.offenImApp && v.offenImApp.length) {
      t.push({ code: "zone_offen", text: "Unterschrift fehlt", zonen: v.offenImApp.slice() });
    }
    if (!v.gemessen) t.push({ code: "vollstaendigkeit_ungemessen", text: NICHT_GEMESSEN });
  }
  if (dossier.bueroStand) t.push({ ...dossier.bueroStand });   // OF-1 : absent hors variante Büro
  if (dossier.kontrolle.stand === KONTROLLE_OFFEN && (dossier.nachweise.papier || dossier.nachweise.digital)) {
    t.push({ code: "kontrolle_offen", text: "Prüfung durch den Manager steht aus" });
  }
  if (dossier.kontrolle.stand === KONTROLLE_KORREKTUR) {
    t.push({ code: "korrektur_angefordert", text: "Korrektur angefordert" });
  }
  if (dossier.kontrolle.stand === KONTROLLE_ANGENOMMEN) {
    t.push({ code: "angenommen", text: "Angenommen" });
  }
  if (dossier.kontrolle.stand === KONTROLLE_ABGELEHNT) {
    t.push({ code: "abgelehnt", text: "Abgelehnt" });
  }
  if (dossier.kontrolle.stand === KONTROLLE_KLASSISCH) {
    t.push({ code: "klassisch_geprueft", text: "Im klassischen Ablauf geprüft" });
  }
  if (dossier.neuPruefen) {
    t.push({ code: "neu_pruefen", text: "Annahme nach Umordnung erneut zu prüfen" });
  }
  if (!t.length) t.push({ code: "in_vorbereitung", text: "In Vorbereitung" });
  return t;
}

/** L'action qui correspond au manque PRÉCIS (concept §4, dernière phrase). */
export function naechsteAktion(dossier) {
  const nichts = { code: AKTION.NICHTS, ...AKTION_TABELLE[AKTION.NICHTS] };
  if (!dossier.baustelleKey || !dossier.zeitraumBestaetigt) {
    return { code: AKTION.ZUORDNEN, ...AKTION_TABELLE[AKTION.ZUORDNEN] };
  }
  if (dossier.anrAbweichung || dossier.neuPruefen
    // Un état du flux classique que cette maison ne connaît pas n'est pas
    // « rien à faire » : il est à regarder, et la file le dit.
    || dossier.kontrolle.stand === KONTROLLE_UNBEKANNT) {
    return { code: AKTION.ABGLEICH_PRUEFEN, ...AKTION_TABELLE[AKTION.ABGLEICH_PRUEFEN] };
  }
  if (dossier.kontrolle.stand === KONTROLLE_ANGENOMMEN || (lnPostfachTafelAn() && dossier.kontrolle.stand === KONTROLLE_KLASSISCH)) return nichts;   // P76 · QCM K10.12b (AN ln:postfach_tafel) : die Annahme auf der LN-Tafel genügt, das Postfach übernimmt sie
  // Un refus, historique ou non, laisse la prestation SANS justificatif
  // accepté : la suite est un nouveau LN, pas un contrôle du refus.
  if (dossier.kontrolle.stand === KONTROLLE_ABGELEHNT) {
    return { code: AKTION.LN_ANFORDERN, ...AKTION_TABELLE[AKTION.LN_ANFORDERN] };
  }
  // P4-LN-AUTO (23.12.2026) : la signature qui manque est celle du Bauüberwacher, et elle ne vient qu'APRÈS Freigabe et e-mail. Le code reste (les signaux aussi), la phrase nomme le geste.
  if (dossier.bueroStand && dossier.bueroStand.code === BUERO_STAND_FREIGABE_FEHLT.code) {
    return { code: AKTION.UNTERSCHRIFT_ANFORDERN, text: "Prüfen und freigeben, danach geht der Leistungsnachweis per E-Mail hinaus", besitzer: "lnb", grund: "Büro hat unterschrieben, Freigabe fehlt" };
  }
  if (dossier.nachweise.papier || dossier.nachweise.digital
    || dossier.kontrolle.stand === KONTROLLE_KLASSISCH) {
    const v = dossier.nachweise.vollstaendigkeit;
    if (v.gemessen && v.offenImApp && v.offenImApp.length && !(lnPapierPruefenAn() && dossier.nachweise.papier)) {   // P76 · QCM K10.4b (AN ln:papier_pruefen) : ein Papier-Rücklauf wird « geprüft » — die App misst keine Unterschrift auf Papier
      return { code: AKTION.UNTERSCHRIFT_ANFORDERN, ...AKTION_TABELLE[AKTION.UNTERSCHRIFT_ANFORDERN] };
    }
    // REV-LN 1111 · P032-2 : un LN ACCEPTÉ sur la LN-Tafel (`TAFEL_AKZEPTIERT`, postfachAdapter.js) est contrôlé — par la tafel. Il n'est plus « Prüfen, dann annehmen » ici, ni « Rücklauf liegt vor » au Kompass et à la Lage. Un `geprueft` du flux classique SANS la tafel garde sa lecture.
    if (dossier.kontrolle.stand === KONTROLLE_OFFEN || (dossier.kontrolle.stand === KONTROLLE_KLASSISCH && dossier.klassischText !== TAFEL_AKZEPTIERT.text)) {
      return { code: AKTION.PRUEFEN, ...AKTION_TABELLE[AKTION.PRUEFEN] };
    }
    return nichts;
  }
  if (dossier.freigabe && dossier.zustand !== Z_GESENDET) {
    return { code: AKTION.EMPFAENGER_WAEHLEN, ...AKTION_TABELLE[AKTION.EMPFAENGER_WAEHLEN] };
  }
  // P4-LN-AUTO : un LN Büro né du plan attend le bureau. Code NICHTS gardé (ni file ni signal de plus), mais la ligne ne dit plus « nichts offen ».
  if (dossier.bueroStand === null && (dossier.zustand === Z_ENTWURF || dossier.zustand === Z_ZU_ERGAENZEN)) {
    return { ...nichts, text: "Nach der Leistung im LN-Management unterschreiben, dann freigeben", besitzer: "lnb" };
  }
  return nichts;
}

// ------------------------------------------------------------
//  LA LECTURE COMMUNE.
// ------------------------------------------------------------
/**
 *  `postfachLesen({ dokumente, klassisch, kaesten })`
 *
 *   · `dokumente` — la liste de `dokumentAblage.liste()`, ou `null` quand la
 *     lecture n'a pas eu lieu. `[]` veut dire « lu, aucun document » ;
 *     `null` veut dire « nicht gemessen ». Les deux ne se confondent jamais.
 *   · `klassisch` — la carte brute de `state:ln`, ou `null`.
 *   · `kaesten`   — les Kästen du plan (`kaestenAusWochen`), ou `null`.
 *
 *  Rend `{ dossiers, quellen, gemessen, zaehler }`.
 */
export function postfachLesen({ dokumente = null, klassisch = null, kaesten = null, weeks = null, varianteFuer = null } = {}) {   // OF-1 : `varianteFuer(dok)` (optionnel) recalcule la variante d'un LN non signé   // R35 PF1 : `weeks` → le statut de la tafel (lnTafelStand.js)
  const idx = Array.isArray(kaesten)
    ? new Map(kaesten.filter((k) => k && txt(k.key)).map((k) => [txt(k.key), k]))
    : null;

  const dokGelesen = Array.isArray(dokumente);
  const dossiers = [];

  if (dokGelesen) {
    // CE QUI EST UN LEISTUNGSNACHWEIS ICI. Les trois vordrucks, ET le
    // Papier-LN dont le modèle n'est pas encore identifié : c'est le
    // Postfach, et un scan reçu s'y range avant d'être reconnu (§2 point 3).
    // Ce qui n'est PAS un Leistungsnachweis (une Checkliste, une Kontrolle)
    // n'entre pas : le Postfach est une vue spécialisée, pas le Datencenter.
    const lnwe = dokumente.map(normDokument).filter(Boolean)
      .filter((d) => istLeistungsnachweisVorlage(d.vorlage));
    const wurzeln = [...new Set(lnwe.map((d) => txt(d.wurzel) || txt(d.id)))];
    for (const w of wurzeln) {
      const kette = versionsKette(lnwe, w);
      if (!kette.length) continue;
      dossiers.push(dossierAusDokument(kette, { kastenIdx: idx, varianteFuer }));
    }
  }

  const kl = ausKlassisch(klassisch, { kaesten, tafel: weeks ? lnTafelStaende(weeks, klassisch, { dokumente }) : null });
  for (const e of kl.eintraege) dossiers.push(klassischPlanWoche(dossierAusKlassisch(e), e, kaesten, weeks));   // P3 P77 : la semaine du dépôt a-t-elle été lue ? (marque seule ; lue sous ln:kompass_nur_gelesen)

  for (const d of dossiers) {
    d.lageTeile = lageTeile(d);
    d.lage = d.lageTeile.map((x) => x.text).filter(Boolean).join(LAGE_TRENNER);
    d.aktion = naechsteAktion(d);
    d.verantwortlich = d.aktion.besitzer;
  }
  dossiersAnreichern(dossiers, { weeks, dokumente });   // M3 12.12 (clé ln:postfach_design_1212) : AUS, rien n'est touché

  dossiers.sort((a, b) => String(a.zeitraum ? a.zeitraum.von : (a.empfangAm || ""))
    .localeCompare(String(b.zeitraum ? b.zeitraum.von : (b.empfangAm || "")))
    || String(a.baustelle || "").localeCompare(String(b.baustelle || ""))
    || String(a.id).localeCompare(String(b.id)));

  const quellen = {
    dokumente: dokGelesen ? "gelesen" : NICHT_GEMESSEN,
    klassisch: kl.gelesen ? "gelesen" : NICHT_GEMESSEN,
    plan: idx ? "gelesen" : NICHT_GEMESSEN,
  };
  return {
    dossiers,
    quellen,
    // La lecture est-elle ENTIÈRE ? Non dès qu'une source manque : les
    // comptes sont alors partiels, et le Postfach le dit au lieu de
    // présenter un total comme complet (concept §6).
    gemessen: dokGelesen && kl.gelesen,
    teilweise: (dokGelesen || kl.gelesen) && !(dokGelesen && kl.gelesen),
    zaehler: zaehlen(dossiers, { gemessen: dokGelesen && kl.gelesen }),
  };
}

/** La lecture RESTREINTE à un chantier : la section « Leistungsnachweise » du
 *  Baustellen-Postfach. Même lecture, même filtre, aucun second calcul.
 *  Le concept : « Baustellen-Postfach — même dossier, mêmes tâches et
 *  Zuordnung, restreints au chantier consulté. » */
export function fuerBaustelle(lesung, baustelleKey) {
  const k = txt(baustelleKey);
  if (!lesung || !Array.isArray(lesung.dossiers)) return null;
  const dossiers = k ? lesung.dossiers.filter((d) => txt(d.baustelleKey) === k) : [];
  return { ...lesung, dossiers, zaehler: zaehlen(dossiers, { gemessen: lesung.gemessen }) };
}

// ------------------------------------------------------------
//  LES COMPTES (concept §6, dernier paragraphe).
//
//  « Les comptes portent sur les identités racines distinctes … Un LN
//  affiché sur cinq jours compte une fois dans le total de période. » Et :
//  « Les indicateurs signé, reçu et accepté peuvent se recouper et ne
//  doivent pas être additionnés comme des catégories exclusives. » Ils sont
//  donc rendus SÉPARÉMENT, jamais dans une somme.
// ------------------------------------------------------------
export function zaehlen(dossiers, { gemessen = true } = {}) {
  const liste = Array.isArray(dossiers) ? dossiers : [];
  const ids = new Set(liste.map((d) => d.id));
  return {
    gesamt: ids.size,
    gemessen: !!gemessen,
    // Ces quatre-là se RECOUPENT, et la maison le dit à l'écran.
    unterschrieben: liste.filter((d) => d.nachweise.digital).length,
    papier: liste.filter((d) => d.nachweise.papier).length,
    angenommen: liste.filter((d) => d.kontrolle.stand === KONTROLLE_ANGENOMMEN).length,
    offen: liste.filter((d) => d.kontrolle.stand === KONTROLLE_OFFEN).length,
    nichtZugeordnet: liste.filter((d) => !d.baustelleKey || !d.zeitraumBestaetigt).length,
    ueberschneidend: null,
  };
}

// ------------------------------------------------------------
//  LES QUATRE TRIS (concept §6).
// ------------------------------------------------------------
export const ACHSE_TAG = "tag";
export const ACHSE_WOCHE = "woche";
export const ACHSE_MONAT = "monat";
export const ACHSE_JAHR = "jahr";
export const ACHSEN = Object.freeze([ACHSE_TAG, ACHSE_WOCHE, ACHSE_MONAT, ACHSE_JAHR]);

/** La clé du groupe PRINCIPAL d'un dossier sur une axe, et le mot de
 *  débordement quand la période traverse la frontière. */
function gruppenSchluessel(achse, iso) {
  if (achse === ACHSE_TAG) return iso;
  if (achse === ACHSE_WOCHE) { const k = kwVonIso(iso); return k ? k.schluessel : null; }
  if (achse === ACHSE_MONAT) return monatVonIso(iso);
  return jahrVonIso(iso);
}

// ------------------------------------------------------------
//  01.10.2026 · L3b — DÉCISION 30 : UNE RÉFÉRENCE DANS CHAQUE GROUPE TRAVERSÉ.
//  (`docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`, n° 30, citée et non
//  rediscutée.)
//
//  Mot pour mot : « Une référence dans chaque groupe traversé, et le groupe
//  du début porte la pièce. Ranger un LN de fin septembre à début octobre
//  dans le seul mois de septembre le fait disparaître de la vue d'octobre, et
//  quelqu'un le cherchera là où il travaille. La référence dans le second
//  groupe porte la mention « commencé le mois précédent » pour qu'on ne la
//  compte pas deux fois. »
//
//  LA RÈGLE N'EST PAS RÉÉCRITE ICI. La couche du Datencenter la tient déjà
//  (`lib/dokument/leser.js#gruppieren`, fenêtre 3, commit 8cf59920) : chaque
//  exemplaire y porte `imGruppe = { beginnt, fortsetzung, beginntIn }`. Le
//  Postfach l'APPELLE avec les jours de ses dossiers, et ne fait que deux
//  choses de plus : il traduit la clé de semaine de la couche (`2026-W40`)
//  dans celle de la clôture documentaire (`2026-KW40`, que
//  `lnPostfachRepository.kwSchliessen` exige), et il NOMME la mention.
//  Une seconde règle de découpage aurait divergé de la première au premier
//  correctif ; le banc `l3b-entscheidung-30` compare les deux partitions.
//
//  LE COMPTE NE BOUGE PAS. Un groupe compte les pièces qui y COMMENCENT
//  (`zaehler`), et dit à part combien de références y continuent
//  (`fortsetzungen`) : la même pièce n'entre jamais deux fois dans une somme.
//  Le total transversal compte les identités racines, comme avant.
// ------------------------------------------------------------

/** La mention de la référence quand la pièce a commencé dans le groupe
 *  IMMÉDIATEMENT précédent. Une phrase par axe, sans nombre : elle se traduit
 *  telle quelle (« une phrase qui porte un nombre n'est pas une clé »). */
export const FORTSETZUNG_MARKE = Object.freeze({
  [ACHSE_TAG]: "Am Vortag begonnen",
  [ACHSE_WOCHE]: "In der Vorwoche begonnen",
  [ACHSE_MONAT]: "Im Vormonat begonnen",
  [ACHSE_JAHR]: "Im Vorjahr begonnen",
});
/** La mention quand la pièce a commencé PLUS TÔT que le groupe précédent :
 *  un LN du 28.09 au 02.11 continue en novembre, mais il n'a pas commencé en
 *  octobre. Le groupe du début voyage à côté (`beginntIn`), et l'écran
 *  l'écrit en clair. */
export const FORTSETZUNG_FRUEHER = "In einer früheren Periode begonnen";

/** La clé de semaine de la couche (`2026-W40`) dans la forme du Postfach
 *  (`2026-KW40`). Les deux calculent la même semaine ISO, sur la même date
 *  métier à midi ; seule l'écriture diffère. */
const kwAusLeser = (k) => String(k).replace(/-W(\d{2})$/, "-KW$1");

function tagDavor(iso) {
  const d = tagAusIso(iso);
  if (!d) return null;
  d.setDate(d.getDate() - 1);
  return isoVonTag(d);
}

/**
 *  LE TRI. Rend `{ achse, gruppen, ohneZeitraum, zaehler }`.
 *
 *  Chaque groupe porte `eintraege`, et chaque exemplaire porte `imGruppe`
 *  tel que la couche le rend : `beginnt` dans le groupe du début, qui PORTE
 *  la pièce (avec la mention « bis … » quand le LN déborde) ; `fortsetzung`
 *  dans chaque groupe traversé ensuite, qui n'en est que la RÉFÉRENCE et
 *  porte la mention de la décision 30.
 *
 *  Sans période confirmée : sous la DATE DE RÉCEPTION, marqué
 *  « Empfangsdatum — Leistungszeitraum ungeklärt ». Sans même une date de
 *  réception, le dossier ne disparaît pas : il entre dans `ohneZeitraum`,
 *  qui dit combien ils sont.
 */
export function nachZeitraum(dossiers, achse = ACHSE_WOCHE) {
  const a = ACHSEN.includes(achse) ? achse : ACHSE_WOCHE;
  const liste = Array.isArray(dossiers) ? dossiers : [];
  const gruppen = new Map();
  const ohneZeitraum = [];

  const lege = (schluessel, eintrag) => {
    if (!gruppen.has(schluessel)) gruppen.set(schluessel, { schluessel, achse: a, eintraege: [] });
    gruppen.get(schluessel).eintraege.push(eintrag);
  };

  // Les dossiers à période confirmée passent par la couche, sous la forme
  // qu'elle lit (`wurzel`, `leistung.tage`). La référence au dossier voyage
  // à côté : rien n'est copié, l'objet rendu est le même.
  const mitZeitraum = [];
  for (const d of liste) {
    const tage = d.zeitraumBestaetigt && Array.isArray(d.tage) && d.tage.length ? d.tage : null;
    if (!tage) {
      // La date de réception porte le rangement, et la ligne est MARQUÉE.
      const iso = berlinTag(d.empfangAm);   // MOD-LN 1111 · 28 : le jour de Berlin (un scan de 00:30 était rangé la veille : autre jour, autre KW, autre année)
      const s = gruppenSchluessel(a, iso);
      if (!s) { ohneZeitraum.push(d); continue; }
      lege(s, { dossier: d, nachEmpfang: true, marke: "Empfangsdatum — Leistungszeitraum ungeklärt",
        bis: null, imGruppe: { beginnt: true, fortsetzung: false, beginntIn: s }, fortsetzungMarke: null });
      continue;
    }
    mitZeitraum.push({ wurzel: d.id, leistung: { von: tage[0], bis: tage[tage.length - 1], tage }, _dossier: d });
  }

  const schicht = gruppieren(mitZeitraum, { nach: a });
  for (const g of schicht.gruppen) {
    const schluessel = a === ACHSE_WOCHE ? kwAusLeser(g.schluessel) : g.schluessel;
    for (const x of g.eintraege) {
      const d = x._dossier;
      const beginntIn = a === ACHSE_WOCHE ? kwAusLeser(x.imGruppe.beginntIn) : x.imGruppe.beginntIn;
      const imGruppe = { beginnt: x.imGruppe.beginnt, fortsetzung: x.imGruppe.fortsetzung, beginntIn };
      const ende = gruppenSchluessel(a, d.tage[d.tage.length - 1]);
      let fortsetzungMarke = null;
      if (imGruppe.fortsetzung) {
        // Le premier jour du dossier DANS ce groupe, et la veille : si la
        // veille tombe dans le groupe du début, la pièce a commencé juste
        // avant ; sinon elle a commencé plus tôt, et la mention le dit.
        const erster = d.tage.find((t) => gruppenSchluessel(a, t) === schluessel);
        const vorher = erster ? gruppenSchluessel(a, tagDavor(erster)) : null;
        const angrenzend = vorher === beginntIn;
        fortsetzungMarke = { text: angrenzend ? FORTSETZUNG_MARKE[a] : FORTSETZUNG_FRUEHER,
          angrenzend, beginntIn };
      }
      lege(schluessel, {
        dossier: d, nachEmpfang: false, marke: null,
        // « bis … » reste sur l'exemplaire qui PORTE la pièce : c'est lui qui
        // dit jusqu'où elle va. La référence, elle, dit d'où elle vient.
        bis: imGruppe.beginnt && ende && ende !== schluessel ? ende : null,
        zeitraum: d.zeitraum, imGruppe, fortsetzungMarke,
      });
    }
  }

  const sortiert = [...gruppen.values()].sort((x, y) => x.schluessel.localeCompare(y.schluessel));
  for (const g of sortiert) {
    g.eintraege.sort((x, y) =>
      // La pièce avant ses références : le groupe montre d'abord ce qu'il porte.
      (Number(!!x.imGruppe.fortsetzung) - Number(!!y.imGruppe.fortsetzung))
      || String(x.dossier.baustelle || "").localeCompare(String(y.dossier.baustelle || ""))
      || (Number(y.dossier.version || 0) - Number(x.dossier.version || 0))
      || String(x.dossier.id).localeCompare(String(y.dossier.id)));
    // Le compte d'un groupe porte sur les IDENTITÉS RACINES qui y COMMENCENT.
    // Une référence de continuation se dit à part et n'entre dans aucune somme.
    const beginnend = g.eintraege.filter((e) => e.imGruppe.beginnt).map((e) => e.dossier);
    g.zaehler = zaehlen([...new Map(beginnend.map((d) => [d.id, d])).values()]);
    g.fortsetzungen = new Set(g.eintraege.filter((e) => e.imGruppe.fortsetzung).map((e) => e.dossier.id)).size;
  }
  return {
    achse: a, gruppen: sortiert, ohneZeitraum,
    zaehler: zaehlen([...new Map(liste.map((d) => [d.id, d])).values()]),
  };
}

// ------------------------------------------------------------
//  K3-LN-FILTER · 30.10.2026 (#20 6521767178, Punkt 8) — « Man muss die
//  Leistungsnachweise filtern können, die von Mitarbeitern eingegangen sind. »
//  La remise d'un Mitarbeiter porte `quelle: "mitarbeiter"` (logic.js
//  LN_QUELLE) ; le dossier la garde dans `eingang.quelle`, la personne dans
//  `eingang.von`. Les quatre statuts se LISENT, aucun n'est stocké :
//   · eingegangen    — la Prüfung du manager est ouverte (`offen`) ;
//   · signiert       — une signature digitale est portée (`nachweise.digital`) ;
//   · zurueckgegeben — Korrektur angefordert ou abgelehnt ;
//   · angenommen     — angenommen, ou geprüft/akzeptiert dans le flux classique.
// ------------------------------------------------------------
export const EINGANG_MITARBEITER = "mitarbeiter";
export const MA_STATUS = Object.freeze(["eingegangen", "signiert", "zurueckgegeben", "angenommen"]);
export const MA_STATUS_TEXT = Object.freeze({
  eingegangen: "Eingegangen — Prüfung steht aus",
  signiert: "Signiert",
  zurueckgegeben: "Zurückgegeben",
  angenommen: "Angenommen",
});
// Ce que le filtre NE PEUT PAS voir, dit à l'écran (pas dans un `title`,
// invisible au toucher) : un LN signé DANS l'app n'a pas d'arrivée
// (`eingang: null`, objekt.js — « une naissance n'est pas une réception »),
// donc aucun Mitarbeiter qui l'aurait remis. « Signiert » ne trouve que les
// remises de Mitarbeitern qui portent une signature digitale.
export const MA_HINWEIS_ZU = "Erst „Von Mitarbeitern eingegangen“ ankreuzen, dann wirken Status, Mitarbeiter und Baustelle.";
export const MA_HINWEIS_SIGNIERT = "„Signiert“ zählt nur Mitarbeiter-Einreichungen mit digitaler Unterschrift. In der App unterschriebene LN haben keinen Mitarbeiter-Eingang: sie stehen unter Träger „Digital“.";
export const vonMitarbeiter = (d) => !!(d && d.eingang && txt(d.eingang.quelle) === EINGANG_MITARBEITER);
/** Un statut inconnu ne filtre RIEN : une faute d'appel ne vide pas l'écran. */
export function maStatusTrifft(d, status) {
  const stand = d && d.kontrolle ? d.kontrolle.stand : null;
  switch (txt(status)) {
    case "eingegangen": return stand === KONTROLLE_OFFEN;
    case "signiert": return !!(d && d.nachweise && d.nachweise.digital);
    case "zurueckgegeben": return stand === KONTROLLE_KORREKTUR || stand === KONTROLLE_ABGELEHNT;
    case "angenommen": return stand === KONTROLLE_ANGENOMMEN || stand === KONTROLLE_KLASSISCH;
    default: return true;
  }
}
/** Les Mitarbeiter qui ont remis un LN, triés, sans doublon. */
export function mitarbeiterAuswahl(dossiers) {
  const namen = (Array.isArray(dossiers) ? dossiers : []).filter(vonMitarbeiter)
    .map((d) => txt(d.eingang.von)).filter(Boolean);
  return [...new Set(namen)].sort((a, b) => a.localeCompare(b, "de"));
}
/** M3 GROS-3 n°2 (08.12.2026, clé ln:audit_fix_1208) — LA PERSONNE, PAS LE NOM. La clé d'un Mitarbeiter qui a remis
 *  un LN : son id (`eingang.vonId`, posé par la remise depuis le 08.12) ou, pour une remise plus ancienne qui n'en
 *  porte pas, son nom. Deux homonymes avec id sont deux options ; le libellé les distingue (« Name (2) »). */
export const maSchluessel = (d) => {
  const e = d && d.eingang; const id = e && txt(e.vonId);
  return id ? "id:" + id : (e && txt(e.von)) || "";
};
export function mitarbeiterWahl(dossiers) {
  const m = new Map();
  for (const d of (Array.isArray(dossiers) ? dossiers : []).filter(vonMitarbeiter)) {
    const k = maSchluessel(d); const name = txt(d.eingang.von);
    if (k && name && !m.has(k)) m.set(k, { wert: k, name });
  }
  const liste = [...m.values()].sort((a, b) => a.name.localeCompare(b.name, "de") || a.wert.localeCompare(b.wert));
  const zahl = new Map(); for (const p of liste) zahl.set(p.name, (zahl.get(p.name) || 0) + 1);
  const lauf = new Map();
  return liste.map((p) => { if (zahl.get(p.name) < 2) return { wert: p.wert, label: p.name };
    const i = (lauf.get(p.name) || 0) + 1; lauf.set(p.name, i); return { wert: p.wert, label: `${p.name} (${i})` }; });
}
/** Les chantiers des dossiers donnés, `{ key, titel }`, triés par titre. */
export function baustellenAuswahl(dossiers) {
  const m = new Map();
  for (const d of Array.isArray(dossiers) ? dossiers : []) {
    const k = txt(d && d.baustelleKey);
    if (k && !m.has(k)) m.set(k, { key: k, titel: txt(d.baustelle) || k });
  }
  return [...m.values()].sort((a, b) => a.titel.localeCompare(b.titel, "de"));
}

// ------------------------------------------------------------
//  LES FILTRES ET LA RECHERCHE (concept §6).
// ------------------------------------------------------------
/** Chaque critère absent ne filtre RIEN (`null` = pas de filtre). Une
 *  période cherchée retient les LN qui la CHEVAUCHENT. */
export function filtern(dossiers, f = {}) {
  const liste = Array.isArray(dossiers) ? dossiers : [];
  const q = txt(f.suche).toLowerCase();
  return liste.filter((d) => {
    if (txt(f.baustelle) && txt(d.baustelleKey) !== txt(f.baustelle)) return false;
    if (txt(f.kunde) && txt(d.kunde).toLowerCase() !== txt(f.kunde).toLowerCase()) return false;
    if (txt(f.modell)) {
      if (txt(f.modell) === "unbekannt") { if (d.modellBekannt) return false; }
      else if (d.modell !== txt(f.modell)) return false;
    }
    if (txt(f.traeger) && d.traeger !== txt(f.traeger)) return false;
    if (txt(f.herkunft) && d.herkunft !== txt(f.herkunft)) return false;
    if (txt(f.kontrolle) && d.kontrolle.stand !== txt(f.kontrolle)) return false;
    if (txt(f.zustand) && d.zustand !== txt(f.zustand)) return false;
    if (txt(f.aktion) && d.aktion.code !== txt(f.aktion)) return false;
    if (txt(f.eingang) === EINGANG_MITARBEITER && !vonMitarbeiter(d)) return false;
    if (txt(f.maStatus) && !maStatusTrifft(d, f.maStatus)) return false;
    if (txt(f.mitarbeiter) && (f.mitarbeiterNachSchluessel ? maSchluessel(d) : txt(d.eingang && d.eingang.von)) !== txt(f.mitarbeiter)) return false;   // M3 GROS-3 n°2 (clé) : AN, la personne (id) ; AUS, le nom comme hier
    if (f.nurNichtZugeordnet && d.baustelleKey && d.zeitraumBestaetigt) return false;
    if (txt(f.von) || txt(f.bis)) {
      if (!d.zeitraumBestaetigt) return false;
      if (!ueberlappt(d.zeitraum, f.von, f.bis)) return false;
    }
    if (q) {
      const heu = [d.baustelle, d.anr, d.kunde, d.nummer, d.akte]   // MOD-LN 1111 · 30 : plus l'identifiant technique (« 11 » trouvait tout novembre)
        .filter(Boolean).join(" ").toLowerCase();
      if (!heu.includes(q)) return false;
    }
    return true;
  });
}

// ------------------------------------------------------------
//  LE RADAR DE COUVERTURE (concept §7) — LA LECTURE SEULE.
//
//  « Une attente est un objet de travail lié au chantier et aux Schichten ;
//  elle n'est jamais un faux document. » Et : « Si cette unité ou les règles
//  client ne sont pas établies, le taux reste nicht gemessen. »
//
//  CE QUI EST LIVRÉ ICI, ET RIEN DE PLUS. La lecture pure : les attentes
//  CONFIRMÉES que l'appelant lui passe, les LN qui les couvrent, ce qui
//  reste ouvert. La RÈGLE qui fabrique une attente à partir du plan (unité
//  par client/modèle) n'est pas établie : le palier 3 du concept la porte, et
//  le taux reste `nicht gemessen` jusque-là. Une Schicht seulement planifiée
//  ne devient JAMAIS une attente ici.
// ------------------------------------------------------------
export const EINHEIT_SCHICHT = "Schicht";
export const ERWARTUNG_STAND = Object.freeze({
  ZU_BESTAETIGEN: "zu_bestaetigen",
  LN_FEHLT: "ln_fehlt",
  IN_VORBEREITUNG: "in_vorbereitung",
  RUECKLAUF_ERWARTET: "ruecklauf_erwartet",
  PRUEFUNG_ERWARTET: "pruefung_erwartet",
  GEDECKT: "gedeckt",
  AUSNAHME: "ausnahme",
});

/**
 *  LES ATTENTES, À PARTIR DU PLAN — et seulement celles que quelqu'un a
 *  CONFIRMÉES. `schichten` porte des lignes `{ sid, baustelleKey, datum,
 *  bestaetigt, storniert }`. `null` = le plan n'a pas été lu, et la fonction
 *  rend `null` : « nicht gemessen », pas « aucune attente ».
 *
 *  Une Schicht STORNIERT n'attend aucun Nachweis (la même règle que
 *  `lnManagementListe` applique déjà : seul un jour Storniert est exempté).
 *  Une Schicht seulement planifiée sort avec `zu_bestaetigen` : elle est
 *  visible, elle ne compte pas comme une obligation.
 */
export function attentenAusPlan(schichten, { einheit = EINHEIT_SCHICHT } = {}) {
  if (!Array.isArray(schichten)) return null;
  const out = [];
  for (const s of schichten) {
    if (!s || typeof s !== "object") continue;
    const sid = txt(s.sid);
    const datum = txt(s.datum);
    if (!sid || !datum) continue;
    if (s.storniert === true) continue;
    out.push({
      sid, datum,
      baustelleKey: txt(s.baustelleKey) || null,
      baustelle: txt(s.baustelle) || null,
      // 01.10.2026 · L3b — le client et l'A-Nummer voyagent avec l'attente :
      // la règle d'unité se lit PAR CLIENT (§7), et une attente sans client
      // ne peut pas entrer dans un taux.
      kunde: txt(s.kunde) || null,
      anr: txt(s.anr) || null,
      einheit,
      bestaetigt: s.bestaetigt === true,
      stand: s.bestaetigt === true ? ERWARTUNG_STAND.LN_FEHLT : ERWARTUNG_STAND.ZU_BESTAETIGEN,
      quelle: "plan",
      // QUI a établi l'attente : la prestation constatée (`befund`) ou le
      // manager (`manager`). `null` pour une Schicht seulement planifiée.
      bestaetigtDurch: s.bestaetigt === true ? (txt(s.bestaetigtDurch) || null) : null,
    });
  }
  return out.sort((a, b) => a.datum.localeCompare(b.datum) || a.sid.localeCompare(b.sid));
}

/**
 *  LA COUVERTURE. `{ erwartungen, gedeckt, offen, quote, ueberschneidungen }`.
 *
 *  `quote` est `null` — « nicht gemessen » — tant que la règle client/modèle
 *  n'est pas établie : le concept l'exige en toutes lettres, et un taux
 *  calculé sur une unité non décidée serait un chiffre qui a l'air d'un fait.
 *  Ce qui EST mesuré, et qui se compte : combien d'attentes confirmées ont
 *  un LN qui les couvre, combien n'en ont pas.
 *
 *  `ausnahmen` est la liste des `sid` explicitement exceptés, avec leur
 *  motif. Une exception SANS motif n'en est pas une, et elle ne compte pas.
 */
/**
 *  01.10.2026 · L3b — LE STAND D'UN DOSSIER QUI COUVRE UNE ATTENTE (§7).
 *
 *  Le concept nomme sept lectures : « à confirmer, LN manquant, LN en
 *  préparation, retour attendu, contrôle attendu, couvert et accepté,
 *  exception ». Le palier 2 n'en rendait que six : un brouillon qui couvre la
 *  prestation passait pour « retour attendu », alors que rien n'était encore
 *  parti. Chaque marche lit un FAIT du dossier, et la plus avancée gagne.
 *
 *  « COUVERT ET ACCEPTÉ » EXIGE UNE ACCEPTATION QUI TIENT. Une acceptation
 *  suivie d'une réaffectation est « à réexaminer » (§5) : elle ne couvre plus
 *  rien tant qu'on ne l'a pas regardée de nouveau, et la prestation repasse en
 *  « contrôle attendu ».
 */
function deckungsStandVon(d) {
  if ((d.kontrolle.stand === KONTROLLE_ANGENOMMEN || (lnPostfachTafelAn() && d.kontrolle.stand === KONTROLLE_KLASSISCH)) && !d.neuPruefen) return ERWARTUNG_STAND.GEDECKT;   // P76 · QCM K10.12b (AN ln:postfach_tafel) : auf der Tafel angenommen = gedeckt ; AUS : la ligne d'hier
  if (d.nachweise.papier || d.nachweise.digital || (!lnPostfachTafelAn() && d.kontrolle.stand === KONTROLLE_KLASSISCH)   // P76 · QCM K10.12b : sous AN, la Tafel couvre (ligne du dessus)
    || (d.kontrolle.stand === KONTROLLE_ANGENOMMEN && d.neuPruefen)) {
    return ERWARTUNG_STAND.PRUEFUNG_ERWARTET;
  }
  if (d.zustand === Z_GESENDET || d.freigabe) return ERWARTUNG_STAND.RUECKLAUF_ERWARTET;
  return ERWARTUNG_STAND.IN_VORBEREITUNG;
}
const STAND_RANG = [ERWARTUNG_STAND.IN_VORBEREITUNG, ERWARTUNG_STAND.RUECKLAUF_ERWARTET,
  ERWARTUNG_STAND.PRUEFUNG_ERWARTET, ERWARTUNG_STAND.GEDECKT];

/**
 *  16.10.2026 · BUGS-947 S159-8 — UN LN REFUSE NE COUVRE RIEN.
 *
 *  `deckung` rangeait TOUS les dossiers dans les listes couvrantes, refus
 *  compris ; `deckungsStandVon` rendait alors PRUEFUNG_ERWARTET des qu'une
 *  piece — papier ou digitale — existait, meme refusee. L'attente ne devenait
 *  donc JAMAIS `LN_FEHLT` : la prestation confirmee sans Nachweis valable
 *  sortait de la file, et la cloture de la semaine la comptait couverte.
 *
 *  Les trois formes du refus, dans les deux flux : le controle du Postfach
 *  (`kontrolle.stand`), l'etat du document (`zustand`) et le dernier etat du
 *  flux classique (`klassischZustand`).
 */
export function dossierAbgelehnt(d) {
  if (!d) return false;
  if (d.kontrolle && d.kontrolle.stand === KONTROLLE_ABGELEHNT) return true;
  if (d.zustand === Z_ABGELEHNT) return true;
  if (txt(d.klassischZustand) === "abgelehnt" && !(d.kontrolle && d.kontrolle.stand === KONTROLLE_KLASSISCH)) return true;   // MOD-LN 1111 · 29 : « geprüft » APRÈS un refus plus ancien n'est plus compté refusé
  return false;
}

/**
 *  `einheitRegeln` — LA RÈGLE CLIENT/MODÈLE QUI FIXE L'UNITÉ DU LN, quand
 *  quelqu'un l'a posée : `{ [kunde]: "Schicht" | "Schichtgruppe" | "Zeitraum" }`.
 *  C'est un arbitrage de Proprietaire (§15, « l'unité de LN attendue par
 *  client/modèle ») : ce fichier ne la décide pas. Tant qu'elle manque, ou
 *  qu'une seule attente confirmée n'a pas de règle, ou qu'une règle parle
 *  d'une autre unité que l'attente, le TAUX reste « nicht gemessen » — « les
 *  quantités de couverture utilisent la même unité ».
 *
 *  `zeiger` — les Zeiger du registre documentaire (K1). « Un rangement est un
 *  Zeiger, jamais une seconde fiche », et « un Zeiger non confirmé ne prouve
 *  aucune couverture » : seul un Zeiger que `zeigerBeweisend` déclare
 *  probant couvre une Schicht ; une PROPOSITION (`bestaetigt: false`) se
 *  montre sur l'attente (`vorgeschlagen`) et n'entre dans aucun compte.
 *  `null` = les Zeiger n'ont pas été lus, et rien n'est ajouté ni retiré.
 */
export function deckung(erwartungen, dossiers, { ausnahmen = null, zeiger = null, einheitRegeln = null } = {}) {
  if (!Array.isArray(erwartungen)) {
    return { gemessen: false, erwartungen: null, gedeckt: null, offen: null,
      quote: null, quoteGrund: NICHT_GEMESSEN, ueberschneidungen: null };
  }
  const liste = Array.isArray(dossiers) ? dossiers : [];
  const dossierVonWurzel = new Map(liste.map((d) => [txt(d.wurzel) || txt(d.id), d]));
  const ausnahmeIdx = new Map(
    (Array.isArray(ausnahmen) ? ausnahmen : [])
      .filter((a) => a && txt(a.sid) && txt(a.grund))
      .map((a) => [txt(a.sid), { sid: txt(a.sid), grund: txt(a.grund), von: txt(a.von) || null }]));

  // Quel LN couvre quelle Schicht : par les `sids` du document quand il les
  // porte, par un Zeiger PROBANT du registre, sinon par le chantier ET le
  // jour. Jamais par le nom d'un fichier.
  const jeSid = new Map();
  const vorschlagJeSid = new Map();
  const merke = (m, s, d) => { if (!m.has(s)) m.set(s, []); m.get(s).push(d); };
  for (const d of liste) {
    const sids = Array.isArray(d.sids) ? d.sids.map(txt).filter(Boolean) : [];
    for (const s of sids) merke(jeSid, s, d);
  }
  for (const z of (Array.isArray(zeiger) ? zeiger : []).map(normZeiger).filter(Boolean)) {
    if (!zeigerOffen(z)) continue;
    const d = dossierVonWurzel.get(z.wurzel);
    if (!d) continue;
    const sids = z.ziel.art === "schicht" ? [z.ziel.id, ...(z.sids || [])] : (z.sids || []);
    for (const s of [...new Set(sids.map(txt).filter(Boolean))]) {
      if (zeigerBeweisend(z)) merke(jeSid, s, d);
      else merke(vorschlagJeSid, s, { dossier: d.id, zeiger: z.id, herkunft: z.herkunft });
    }
  }

  const ergebnis = [];
  for (const e of erwartungen) {
    const direkt = jeSid.get(e.sid);
    const ueberTag = liste.filter((d) => d.zeitraumBestaetigt
      && txt(d.baustelleKey) && txt(d.baustelleKey) === txt(e.baustelleKey)
      && Array.isArray(d.tage) && d.tage.includes(e.datum));
    const alleKandidaten = [...new Map([...(direkt || []), ...ueberTag].map((d) => [d.id, d])).values()];
    // S159-8 : un refus ne couvre pas — mais il ne disparait pas non plus de
    // l'attente : il se NOMME a cote (`abgelehnte`), pour que l'ecran puisse
    // dire pourquoi la prestation reste decouverte.
    const abgelehnte = alleKandidaten.filter(dossierAbgelehnt);
    const deckende = alleKandidaten.filter((d) => !dossierAbgelehnt(d));
    const ausnahme = ausnahmeIdx.get(e.sid) || null;
    let stand = e.stand;
    if (ausnahme) stand = ERWARTUNG_STAND.AUSNAHME;
    else if (deckende.length) {
      stand = deckende.map(deckungsStandVon)
        .reduce((a, b) => (STAND_RANG.indexOf(b) > STAND_RANG.indexOf(a) ? b : a));
    } else if (e.bestaetigt) stand = ERWARTUNG_STAND.LN_FEHLT;
    ergebnis.push({
      ...e, stand, deckende: deckende.map((d) => d.id), ausnahme,
      // Une acceptation qui attend son réexamen se NOMME sur l'attente : la
      // prestation n'est plus couverte, et la raison se lit à côté.
      neuZuPruefen: deckende.filter((d) => d.neuPruefen).map((d) => d.id),
      abgelehnte: abgelehnte.map((d) => d.id),
      vorgeschlagen: vorschlagJeSid.get(e.sid) || [],
    });
  }

  // Deux LN qui revendiquent la MÊME prestation : une alerte, jamais une
  // fusion ni un double compte (concept §7).
  const ueberschneidungen = ergebnis
    .filter((e) => e.deckende.length > 1)
    .map((e) => ({ sid: e.sid, datum: e.datum, dossiers: e.deckende.slice() }));

  const bestaetigt = ergebnis.filter((e) => e.bestaetigt);
  const gedeckt = bestaetigt.filter((e) => e.stand === ERWARTUNG_STAND.GEDECKT).length;
  const ausgenommen = bestaetigt.filter((e) => e.stand === ERWARTUNG_STAND.AUSNAHME).length;
  const quoteMessbar = einheitRegeln && typeof einheitRegeln === "object" && bestaetigt.length > 0
    && bestaetigt.every((e) => txt(e.kunde)
      && Object.prototype.hasOwnProperty.call(einheitRegeln, txt(e.kunde))
      && txt(einheitRegeln[txt(e.kunde)]) === txt(e.einheit));
  const nenner = bestaetigt.length - ausgenommen;
  return {
    gemessen: true,
    erwartungen: ergebnis,
    gedeckt,
    bestaetigt: bestaetigt.length, unbestaetigt: ergebnis.length - bestaetigt.length,   // AUD-D08-408 (04.11.2026)
    offen: bestaetigt.filter((e) => e.stand !== ERWARTUNG_STAND.GEDECKT
      && e.stand !== ERWARTUNG_STAND.AUSNAHME).length,
    ausnahmen: ausgenommen,
    // Le TAUX reste non mesuré tant que l'unité du LN par client/modèle n'est
    // pas décidée (arbitrage restant du §15). Le nombre, lui, est un fait.
    quote: quoteMessbar && nenner > 0 ? gedeckt / nenner : null,
    quoteGrund: quoteMessbar && nenner > 0 ? null : NICHT_GEMESSEN,
    ueberschneidungen,
  };
}

/** Une KW est-elle CLÔTURABLE ? `{ moeglich, offen, ausnahmen }`. La
 *  clôture n'est jamais automatique : cette fonction ne fait que dire ce qui
 *  empêche, et un humain décide. */
export function kwSchliessbar(deckungsStand) {
  if (!deckungsStand || !deckungsStand.gemessen) {
    return { moeglich: false, grund: NICHT_GEMESSEN, offen: null };
  }
  const offen = (deckungsStand.erwartungen || [])
    .filter((e) => e.bestaetigt && e.stand !== ERWARTUNG_STAND.GEDECKT && e.stand !== ERWARTUNG_STAND.AUSNAHME);
  return { moeglich: offen.length === 0, grund: offen.length ? "offene_erwartungen" : null, offen };
}

// ------------------------------------------------------------
//  LES FAITS POUR LA FILE UNIQUE DE DÉCISION (concept §8).
//
//  « Ces besoins sont des FAITS de la file unique de décision … un même
//  événement ne fait pas deux tâches ; une tâche disparaît quand son besoin
//  disparaît. » Cette fonction ne crée AUCUNE file : elle rend les listes que
//  `lib/entscheidungen.js` sait lire, une par règle. `null` quand la lecture
//  n'a pas eu lieu — la file écrira « nicht gemessen », jamais zéro.
// ------------------------------------------------------------
// 04.11.2026 · AUD-D08-411 / AUD-D08-405 (Business-Audit) — aucun identifiant technique à l'écran
// (« dok-80lxlfl ») : sans Baustelle ni A-Nummer, le dossier se nomme par sa pièce, sa Herkunft
// (le seul repère d'un scan sans Zuordnung), ou « Papier-LN vom <Datum> ».
export function dossierHerkunft(d) {
  const q = d && d.eingang && typeof d.eingang === "object" ? txt(d.eingang.quelle) : "";
  return q || null;
}
export function dossierName(d) {
  if (!d) return "";
  const rueck = d.nachweise && d.nachweise.rueckgabe && txt(d.nachweise.rueckgabe.name);
  const datum = berlinTag(d.empfangAm);
  const tag = /^\d{4}-\d{2}-\d{2}$/.test(datum) ? `${datum.slice(8, 10)}.${datum.slice(5, 7)}.${datum.slice(0, 4)}` : "";
  return txt(d.baustelle) || txt(d.anr) || txt(rueck) || dossierHerkunft(d)
    || (tag ? `Papier-LN vom ${tag}` : "Leistungsnachweis ohne Zuordnung");
}
export function postfachQuellen(lesung, deckungsStand = null) {
  if (!lesung || !Array.isArray(lesung.dossiers)) {
    return {
      lnScanOhneZuordnung: null, lnFreigabeOhneEmpfaenger: null,
      lnUnterschriftFehlt: null, lnRuecklaufZuPruefen: null,
      lnZuordnungAbweichung: null, lnLeistungOhneNachweis: null,
    };
  }
  const D = lesung.dossiers;
  // 01.10.2026 · L3b — AUCUNE ÉCHÉANCE INVENTÉE (§8 : « une échéance lorsque
  // celle-ci est fixée … Sans responsable ou échéance, le manque est
  // nommé »). Le palier 2 posait la FIN DU LEISTUNGSZEITRAUM comme `frist` :
  // c'est la fin de la prestation, pas un délai que quelqu'un a fixé, et la
  // file générale en tirait un « retard » dès le lendemain. Les règles
  // d'échéance sont un arbitrage restant (§15) ; tant qu'il n'est pas rendu,
  // la file écrit « Keine Frist bekannt » (Kompass), et le Postfach aussi.
  const kurz = (d) => ({
    id: d.id, name: dossierName(d), baustelle: d.baustelle || null,
    sid: "", titel: d.baustelle || dossierName(d),
    frist: null,
    zeit: d.empfangAm || null, autor: null,
    grund: d.aktion.grund || null,
  });
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S160-1 — « SCAN SANS ZUORDNUNG » N'EST PAS
  //  « PLAN PAS LU ».
  //
  //  Un depot du flux classique tient sa periode ET son chantier de la cle
  //  positionnelle du PLAN. Sans plan lu (`kaesten` null), il sort donc avec
  //  `baustelleKey` et `zeitraumBestaetigt` vides — et il passait ce filtre :
  //  la file annoncait des scans non ranges la ou la maison n'avait
  //  simplement rien mesure. « null = nicht gemessen, jamais zero » (§6) : si
  //  un seul depot classique est en jeu sans le plan, le compte n'est pas
  //  mesurable. Sans aucun depot classique, le plan ne change rien et les
  //  documents se mesurent comme avant.
  // ------------------------------------------------------------
  const planGelesen = !!(lesung.quellen && lesung.quellen.plan === "gelesen");
  const hatKlassische = D.some((d) => d.herkunft === HERKUNFT_KLASSISCH);
  return {
    lnScanOhneZuordnung: planGelesen || !hatKlassische
      ? D.filter((d) => (!d.baustelleKey || !d.zeitraumBestaetigt) && ohneZuordnungGemessen(d)).map(kurz)   // P3 P77 : AUS = file d'hier
      : null,
    lnFreigabeOhneEmpfaenger: D.filter((d) => d.aktion.code === AKTION.EMPFAENGER_WAEHLEN).map(kurz),
    lnUnterschriftFehlt: D.filter((d) => d.aktion.code === AKTION.UNTERSCHRIFT_ANFORDERN).map(kurz),
    lnRuecklaufZuPruefen: D.filter((d) => d.aktion.code === AKTION.PRUEFEN).map(kurz),
    lnZuordnungAbweichung: D.filter((d) => d.aktion.code === AKTION.ABGLEICH_PRUEFEN).map(kurz),
    // La prestation confirmée SANS LN n'existe que si une attente existe :
    // sans radar lu, c'est `null` et non zéro.
    lnLeistungOhneNachweis: deckungsStand && deckungsStand.gemessen
      ? (deckungsStand.erwartungen || [])
        .filter((e) => e.bestaetigt && e.stand === ERWARTUNG_STAND.LN_FEHLT)
        // Le jour de la Schicht est son JOUR (`tag`), pas une échéance : la
        // file en tire le « départ » comme pour toute Schicht, et rien d'autre.
        .map((e) => ({ id: e.sid, name: e.baustelle || e.baustelleKey || e.sid, sid: e.sid,
          baustelle: e.baustelle || null, tag: e.datum, frist: null, zeit: null, autor: null,
          grund: "Bestätigte Leistung ohne Leistungsnachweis" }))
      : null,
  };
}

export { Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT };

// ------------------------------------------------------------
//  K3-LN-MITTEL · 30.10.2026 (Audit 13-M2) — CE QUI RESTE OUVERT AVANT
//  L'ANNAHME. « Annehmen » s'ouvrait dès une signature et acceptait sans un
//  mot sur le reste. Ce qui est ouvert se NOMME avant le geste, et le motif
//  de l'annahme le porte au Verlauf. Une complétude non mesurée le dit : elle
//  n'est pas « rien d'ouvert ». Les obligations papier ne se ferment que par
//  un retour papier (`vollstaendigkeit`, plus haut).
// ------------------------------------------------------------
export function offenVorAnnahme(d) {
  const v = d && d.nachweise && d.nachweise.vollstaendigkeit;
  const out = [];
  if (!v || !v.gemessen) out.push("Vollständigkeit nicht gemessen");
  else {
    for (const z of v.offenImApp || []) out.push(`Unterschrift fehlt: ${zoneName(z)}`);
    if (!(d.nachweise && d.nachweise.papier)) {
      for (const z of v.papierZonen || []) out.push(`Papierpflicht ohne Papier-Rückgabe: ${z}`);
    }
  }
  for (const p of (d && d.offenePflicht) || []) out.push(`Pflichtangabe fehlt: ${p}`);
  return out;
}
export const annahmeGrund = (offen) =>
  (Array.isArray(offen) && offen.length ? `Angenommen trotz offener Punkte: ${offen.join("; ")}` : "");
