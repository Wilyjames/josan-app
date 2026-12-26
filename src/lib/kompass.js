// ============================================================
//  01.10.2026 · S4 — LE KOMPASS : CHAQUE RÔLE REÇOIT LA PARTIE DU TRAVAIL
//  QU'IL PEUT RÉSOUDRE.
//
//  CE QUI FAIT FOI. Concept concret, VERSION 1 (Wortlaut 268), §5 : le tableau
//  des huit rôles et la scène de 21 h 35. Concept « Josan, une entreprise
//  vivante », VERSION 1 (Wortlaut 274), §9 : « Chaque tâche possède un
//  responsable, une échéance lorsqu'elle est connue, une action directe et une
//  condition de clôture vérifiable. Une absence de responsable ou d'échéance
//  est visible. » Et : « Un report ou un refus motivé est respecté ; une
//  situation revient à la date convenue ou lorsqu'un fait pertinent change. Un
//  refus répété n'efface pas une obligation active. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER NE PRODUIT AUCUN FAIT, ET N'OUVRE AUCUNE RÈGLE.
//
//  Les faits vivent dans `lib/entscheidungen.js` ; les trois vues de
//  coordination vivent dans `modules/koordination/sichten.js`. Le Kompass est
//  une QUATRIÈME façon de tourner la MÊME file, pour l'écran d'accueil de
//  chaque profil. Une seizième règle écrite ici aurait divergé des autres au
//  premier correctif : c'est la leçon que `KOORD_ROLLEN` a coûté à cette
//  maison, et D4 l'a déjà écrite en toutes lettres.
//
//  CE QU'IL AJOUTE, ET QUI N'EXISTAIT NULLE PART :
//    ① LA CONDITION DE CLÔTURE, par règle, en une phrase vérifiable. La file
//       savait dire qu'un fait est ouvert ; elle ne disait pas À QUOI on
//       reconnaît qu'il est fini. « Nachweis-Paket exporté » n'est pas une
//       clôture ; « la remise est enregistrée » en est une.
//    ② L'ABSENCE DE RESPONSABLE OU D'ÉCHÉANCE, NOMMÉE. Un vide à la place
//       d'une date se lit comme « rien à faire » ; une ligne qui dit « keine
//       Frist hinterlegt » se lit comme ce qu'elle est.
//    ③ LE REPORT ET LE REFUS, appliqués sans effacer l'obligation. Un report
//       masque la tâche jusqu'à SA date, et pas une heure de plus ; il tombe
//       aussi dès qu'un fait pertinent change. Un refus ne masque RIEN : il
//       s'écrit à côté de la tâche, qui reste.
//
//  ────────────────────────────────────────────────────────────────────
//  AUCUN ÉCRAN NEUF, AUCUNE VUE RETIRÉE. Le Kompass est une SECTION en tête
//  de l'écran d'accueil que chaque profil a déjà. Les droits ne sont pas
//  réécrits ici : `entscheidungenFuer` les lit dans la matrice (`roles.js`),
//  et un second tableau aurait divergé du premier.
//
//  CE FICHIER EST PUR. Aucune I/O, aucun React, aucun `Date.now()` implicite :
//  l'instant arrive en argument, et un banc peut donc le fixer.
// ============================================================
import {
  entscheidungenFuer, regelVon, ENTSCHEIDUNG_REGELN, NICHT_GEMESSEN,
} from "./entscheidungen.js";
import { zielMitAnker, fileGelesen } from "../modules/koordination/sichten.js";
import { ansichtenVon, DROLE_LABEL } from "./roles.js"; import { istRegisterLeer } from "../modules/ln/rechnungWochen1223.js";
import { gleicherName } from "./format.js"; import { lohnMinuten } from "./entscheidungZeilen.js"; import { nurSehen, nurSehenRang } from "./nurSehen.js";   // A2 n° 63

const text = (v) => String(v == null ? "" : v).trim();
const norm = (v) => text(v).toLowerCase();

export { NICHT_GEMESSEN };

// ------------------------------------------------------------
//  ① LA CONDITION DE CLÔTURE, RÈGLE PAR RÈGLE.
//
//  « Une condition de clôture vérifiable » (§9). Vérifiable veut dire : un
//  FAIT du magasin, que quelqu'un d'autre peut relire, et pas un clic. La
//  phrase est allemande parce qu'elle est RENDUE à l'écran ; ses cinq autres
//  langues vivent dans `src/i18n.auto.js`.
//
//  LA TABLE EST FERMÉE ET LE BANC LA TIENT COMPLÈTE. Chaque règle de
//  `ENTSCHEIDUNG_REGELN` a sa ligne, sinon le banc rougit. Une règle neuve
//  sans condition de clôture serait une tâche dont personne ne sait quand
//  elle finit, et le Kompass l'afficherait avec un vide — exactement ce que
//  le §9 interdit. Ajouter la ligne coûte une minute à qui écrit la règle ;
//  la deviner coûterait un faux vert à tout le monde.
// ------------------------------------------------------------
export const ABSCHLUSS_BEDINGUNG = Object.freeze({
  schicht_problem: "Die Schicht trägt den Problem-Status nicht mehr, und die Quelle hat in diesem Durchlauf geantwortet.",
  ln_fehlt: "Für den geschuldeten Tag liegt ein Leistungsnachweis vor.",
  // 01.10.2026 · clause 305 (MENU-305) : la phrase dit ce que la source lit.
  // `eskalierteLn` ne garde que `st === "abgelehnt"` ; le redépôt du Sakra
  // remet `st` à « hochgeladen » et le fait sort de la file, AVANT toute
  // acceptation. « eine Fassung ist angenommen » annonçait une porte que la
  // source ne regarde pas.
  ln_abgelehnt: "Die Ablehnung ist ausgeräumt: eine neue Fassung ist eingegangen oder angenommen.",
  schicht_unbestaetigt: "Der Mitarbeiter hat die Schicht bestätigt oder abgelehnt — die Antwort steht im Speicher.",
  kraftstoff_offen: "Die Kraftstoff-Anfrage ist entschieden.",
  beleg_fehlt: "Der Tankbeleg ist nachgereicht und am Vorgang abgelegt.",
  ma_nicht_planbar: "Der fehlende Nachweis liegt vor, ist gültig und ist kontrolliert.",
  aufgabe_ueberfaellig: "Die Aufgabe ist erledigt oder ihre Frist wurde mit Grund verlegt.",
  einweisung_fehlt: "Die Einweisung liegt unterschrieben vor der Schicht vor.",
  kontrolle_offen: "Die begonnene Kontrolle ist abgeschlossen.",
  abwesenheit_offen: "Die Abwesenheit ist geklärt: sie ist entschieden oder zurückgezogen.",
  // 01.10.2026 · clause 305 (MENU-305) : la source du menu porte aussi la
  // pénurie du PLAN (`materialEngpass`). Elle ne se ferme pas par une remise à
  // une personne, mais quand le Lager ou le chantier couvre la quantité.
  material_nicht_bereit: "Die Übergabe ist gebucht: eine Ausgabe an diese Person, für diese Ausrüstung, nach der Meldung. Bei einem Engpass aus dem Plan: Lager oder Baustelle decken die geplante Menge.",
  unterkunft_fehlt: "Für die geplante Schicht ist eine Unterkunft reserviert.",
  // 02.10.2026 · SMART v1 §5 : le fait se ferme quand le covoiturage colle de
  // nouveau au plan, jamais par un clic. Le geste qui y mène est celui du
  // module : adapter les places et le point de rendez-vous.
  lohn_ist_abweichung: "Die Abweichung ist im Lohn abgerechnet: der Zeitbefund trägt einen gültigen Abrechnungseintrag.",
  fahrt_nach_planaenderung: "Die Fahrgemeinschaft passt wieder zum Plan: wer mitfährt, ist an diesem Tag auf dieser Baustelle eingeplant.",
  bericht_kritisch: "Der kritische Bericht ist bearbeitet.",
  aufgabe_blockiert: "Die Blockade ist entschieden: die Aufgabe läuft wieder oder sie ist beendet.",
  lohn_abrechnung_ungesehen: "Geschäftsführung, Teamleiter und Administrator haben die Abweichung alle drei als gesehen markiert.",
  ln_scan_ohne_zuordnung: "Baustelle und Leistungszeitraum des Eingangs sind bestätigt.",
  ln_freigabe_ohne_empfaenger: "Die freigegebene Fassung ist an einen benannten Empfänger gegangen.",
  ln_unterschrift_fehlt: "Der Rücklauf ist vollständig: jede verlangte Unterschriftszone und jede Seite liegt vor.",
  ln_ruecklauf_zu_pruefen: "Der Manager hat den Rücklauf angenommen oder eine Korrektur angefordert.",
  ln_zuordnung_abweichung: "Die Zuordnung ist erneut geprüft und bestätigt.",
  pflicht_vor_einsatz: "Die anwendbare Pflicht ist für den gesamten Bedarfszeitraum gedeckt.",
  ln_korrektur_angefordert: "Der Leistungsnachweis-Manager hat über die Korrekturanforderung entschieden.",
  nachweis_laeuft_ab: "Die Erneuerung ist dokumentiert und deckt die geplanten Schichten.",
  nk_massnahme_fehlt: "Eine Maßnahme mit Frist und verantwortlicher Person ist festgelegt.",
  nk_wirksamkeit_offen: "Die Wirksamkeit der gemeldeten Korrektur ist geprüft und festgehalten.",
  nk_frist_ueberschritten: "Die Durchführung der Maßnahme ist gemeldet, oder eine neue Frist ist mit Grund vereinbart.",
  // 01.10.2026 · K3 : une tâche acceptée ne vaut pas résolution ; la veille
  // RECALCULÉE en est seule juge (concept Datencenter v3 §10).
  dokument_auffaelligkeit: "Geschlossen, wenn die Neuberechnung die Auffälligkeit nicht mehr findet und die Quelle geantwortet hat.",
  // 07.10.2026 · SMART v2, lot J partie 1 (clause 385) : la Vorschau du
  // Fuhrpark, du Material et du Lohn. Chaque phrase se vérifie dans la source.
  fahrzeug_tuev_laeuft_ab: "Ein neues TÜV-Datum jenseits der nächsten 30 Tage ist eingetragen, oder das Fahrzeug ist stillgelegt.",
  fuehrerschein_laeuft_ab: "Ein am Schichttag gültiger Führerschein ist erfasst, oder der Mitarbeiter fährt an diesem Tag kein Fahrzeug.",
  material_rueckgabe_ueberfaellig: "Die Rückgabe ist gebucht oder zur Prüfung eingereicht, für die ganze Menge.",
  monat_nicht_abschliessbar: "Die Abschlussprüfung des Monats meldet keinen offenen Punkt mehr, oder der Monat ist abgeschlossen.",
});

/** Le mot que le Kompass écrit quand une règle n'a pas déclaré sa condition
 *  de clôture. Il est EXPORTÉ pour que l'écran et le banc citent la même
 *  chaîne, et il ne ressemble à aucune condition : on ne confond pas un
 *  manque avec une règle. */
export const OHNE_ABSCHLUSS = "Abschlussbedingung nicht hinterlegt";
/** Les deux mots du §9 : « Une absence de responsable ou d'échéance est
 *  visible. » Ce sont des LIGNES, pas des vides. */
export const OHNE_VERANTWORTLICHEN = "Kein Verantwortlicher hinterlegt";
export const OHNE_FRIST = "Keine Frist bekannt";

// ------------------------------------------------------------
//  ② LE TABLEAU DES PROFILS (§9) — CE QUE CHAQUE KOMPASS PRIVILÉGIE.
//
//  C'est un ORDRE, pas un filtre. Le filtre, c'est la matrice des droits, et
//  elle est déjà appliquée par `entscheidungenFuer`. Retirer ici une entrée
//  qu'un profil a le droit de voir serait un retrait de vue, et les retraits
//  se décident ailleurs, sur ordre. Ce que fait cette table, c'est remonter
//  en tête ce que le §9 nomme pour ce profil — le reste suit, dans l'ordre
//  d'urgence réelle que la file calcule déjà.
//
//  LES CINQ LIGNES SONT CELLES DU CONCEPT, et le code du profil est celui de
//  la matrice (`roles.js`) : « Verwaltung / Fuhrpark » en fait deux, parce
//  que la matrice en connaît deux.
// ------------------------------------------------------------
export const KOMPASS_SCHWERPUNKT = Object.freeze({
  // « Réceptions, contrôles, couvertures manquantes et clôtures documentaires »
  lnb: ["ln_scan_ohne_zuordnung", "ln_ruecklauf_zu_pruefen", "ln_unterschrift_fehlt",
    "ln_fehlt", "ln_zuordnung_abweichung", "ln_korrektur_angefordert",
    "ln_freigabe_ohne_empfaenger", "ln_abgelehnt"],
  // « Départs proches, capacités, confirmations et solutions aux blocages »
  einsatzleiter: ["einweisung_fehlt", "schicht_unbestaetigt", "material_nicht_bereit",
    "abwesenheit_offen", "unterkunft_fehlt", "nachweis_laeuft_ab"],
  // « Preuves à vérifier ou renouveler et affectations futures concernées »
  verwaltung: ["pflicht_vor_einsatz", "nachweis_laeuft_ab", "ma_nicht_planbar",
    "kontrolle_offen", "abwesenheit_offen"],
  fuhrpark: ["kraftstoff_offen", "beleg_fehlt"],
  // « Risques, conséquences et décisions relevant de son autorité »
  chefin: ["bericht_kritisch", "nk_wirksamkeit_offen", "pflicht_vor_einsatz",
    "lohn_abrechnung_ungesehen", "nk_frist_ueberschritten"],
  // Le Teamleiter n'est pas une ligne du §9 ; il porte pourtant le radar
  // depuis D4, et le registre des non-conformités le nomme propriétaire.
  // L'omettre lui aurait donné un Kompass dans l'ordre brut de la file alors
  // que son métier a, lui aussi, une tête de liste.
  teamleiter: ["nk_wirksamkeit_offen", "nk_frist_ueberschritten", "aufgabe_ueberfaellig",
    "aufgabe_blockiert", "schicht_problem"],
  master: ["bericht_kritisch", "pflicht_vor_einsatz", "nk_wirksamkeit_offen"],
  material: ["material_nicht_bereit"],
  unterkunft: ["unterkunft_fehlt"],
  // 02.10.2026 · CONCEPT SMART v1, §5 — LA LIGNE QUE LA MISSION S4 NE
  //  PORTAIT PAS. Elle avait borné ce tableau aux cinq lignes du §9 de l autre
  //  concept ; le concept concret, qui fait foi (Wortlaut 274, 290), en donne
  //  huit, et celle-ci dit : « Place et point de rendez-vous à réexaminer
  //  après le remplacement ».
  fahrgemeinschaft: ["fahrt_nach_planaenderung"],
  // 02.10.2026 · SMART v1 §5 : « Écart d heures réel à examiner lorsqu il
  //  existe, avec ses justificatifs. »
  lohn: ["lohn_ist_abweichung"],
  // 01.10.2026 · QM3 — LA TETE DE LISTE DU QUALITAETSMANAGEMENT. Sa matiere
  //  vient du concept, dans l ordre de ses Aufgaben : l efficacite d une
  //  mesure (5), puis la mesure en retard (5), puis les prerequis d une
  //  Schicht a venir (2). Ce n est pas une seconde file : c est ce qui monte
  //  en tete de LA file, pour ce profil, comme pour les quatre autres lignes
  //  du §9.
  qm: ["nk_bewertung_offen", "nk_wirksamkeit_offen", "nk_massnahme_fehlt", "nk_frist_ueberschritten", "pflicht_vor_einsatz",
    "nachweis_laeuft_ab", "einweisung_fehlt"],
});

/** L'écran d'accueil de chaque profil, tel qu'il existe DÉJÀ. Le Kompass y
 *  pose une section en tête ; il n'ouvre pas d'écran. La table est ici pour
 *  que l'hôte et le banc citent la même vue, et elle ne remplace pas
 *  `DROLE_START` (roles.js) : elle en est la LECTURE pour ce seul usage, et
 *  le banc vérifie qu'elles ne se contredisent pas. */
export const KOMPASS_HEIMAT = Object.freeze({
  lnb: "ln", einsatzleiter: "unbest", verwaltung: "dokumente", fuhrpark: "fzliste",
  chefin: "gfcockpit", teamleiter: "koord", material: "material", unterkunft: "unterkunft",
  master: "gfcockpit",
  // 02.10.2026 · SMART v1 §5 : l écran par lequel ce profil ENTRE (DROLE_START).
  fahrgemeinschaft: "fahrgemeinschaft",
  // 02.10.2026 · SMART v1 §5 : la paie calculée, l écran par lequel le Lohn ENTRE.
  lohn: "lohnauto",
  // 01.10.2026 · QM3 — LE QUINZIÈME PROFIL AVAIT DES FAITS ET PAS DE KOMPASS.
  //  Mesuré le jour où Proprietaire a demandé si tout avait été appliqué : la file
  //  produisait SEIZE faits pour le Qualitätsmanagement, et il était le seul
  //  profil chargé de faits que cette table ne nommait pas.
  //  SA VUE EST CELLE DE LA CLAUSE 287, ET PAS CELLE QUE J'AVAIS CHOISIE. Le
  //  Kompass se pose sur l'écran par lequel le profil ENTRE, et cet écran est
  //  le Baustellen-Postfach, tranché par la clause et par le §18 du concept.
  //  Les deux tables disent donc la même vue, et le banc le vérifie.
  qm: "postfach",
});

// ------------------------------------------------------------
//  ③ LE REPORT ET LE REFUS (§9).
//
//  « Un report ou un refus motivé est respecté ; une situation revient à la
//  date convenue ou lorsqu'un fait pertinent change. Un refus répété n'efface
//  pas une obligation active. »
//
//  DEUX GESTES, ET ILS NE FONT PAS LA MÊME CHOSE :
//    · VERTAGT — la tâche quitte la liste jusqu'à SA date. Elle n'est pas
//      fermée : la file continue de produire le fait, et le Kompass le range
//      dans `vertagt`, visible, avec sa date et son motif.
//    · ABGELEHNT — la tâche NE QUITTE RIEN. Le refus s'écrit à côté d'elle,
//      avec son motif et sa main. Un deuxième refus s'écrit aussi, et le
//      compte se voit. C'est la phrase du §9, prise au mot.
//
//  « UN FAIT PERTINENT CHANGE » SE MESURE, il ne se devine pas. Le report
//  retient une EMPREINTE du fait au moment où il a été accordé : son état
//  rapporté, son nombre, sa sévérité, en une seule chaîne. Si l'empreinte
//  d'aujourd'hui diffère, le report tombe et la tâche revient — avant sa
//  date. Sans cette mesure, la phrase du concept serait une intention que
//  rien n'exécute.
//
//  POURQUOI UNE CHAÎNE ET PAS TROIS CHAMPS. Mesuré au premier tour du banc :
//  un état VIDE (« le matériel est à Josan », `stand` nul) et un état NON
//  ENREGISTRÉ s'écrivaient tous deux `null`, et le changement de propriété
//  passait inaperçu. Une empreinte absente se distingue d'une empreinte vide
//  parce qu'elle est `null` et que l'autre est une chaîne.
// ------------------------------------------------------------
export const AUFSCHUB_ART = Object.freeze({ VERTAGT: "vertagt", ABGELEHNT: "abgelehnt" });

/** L'EMPREINTE D'UN FAIT : ce qui, en changeant, doit faire revenir une
 *  situation repoussée. Trois mesures, et pas une impression. L'écran la
 *  calcule au moment du report et la passe à la porte ; le Kompass la
 *  recalcule à chaque lecture et compare. */
export function faktAbdruck(e) {
  const x = e || {};
  return [text(x.stand), x.anzahl == null ? "" : String(x.anzahl), text(x.schwere)].join("|");
}

/** La forme normalisée d'un report ou d'un refus. `null` quand la ligne n'en
 *  est pas un : un report sans motif n'est pas un report (09.08, « un refus
 *  exige son motif »), et un report sans date n'en est pas un non plus. */
export function aufschubLesen(a) {
  if (!a || typeof a !== "object") return null;
  const id = text(a.id);
  const art = text(a.art);
  const grund = text(a.grund);
  if (!id || !grund) return null;
  if (art !== AUFSCHUB_ART.VERTAGT && art !== AUFSCHUB_ART.ABGELEHNT) return null;
  // UNE LIGNE RETIRÉE NE COMPTE PLUS, et elle ne disparaît pas pour autant :
  // elle reste au magasin et au journal, avec son motif de retrait. Ce qui
  // tombe, c'est son EFFET sur le Kompass.
  if (a.zurueckgezogen === true) return null;
  const bis = text(a.bis);
  if (art === AUFSCHUB_ART.VERTAGT && !bis) return null;
  return {
    id, art, grund, bis: bis || null,
    wer: text(a.wer) || null,
    zeit: text(a.zeit) || null,
    // `null` = AUCUNE empreinte enregistrée (un report écrit avant que cette
    // mesure n'existe, ou une porte qui ne l'a pas passée). Une empreinte
    // VIDE, elle, est une chaîne, et elle se compare.
    abdruck: typeof a.abdruck === "string" ? a.abdruck : null,
  };
}

/** Le fait a-t-il CHANGÉ depuis le report ? Une empreinte contre une
 *  empreinte. Sans empreinte enregistrée, on ne sait pas : on ne fait donc
 *  pas revenir la tâche par une devinette, et le report tient jusqu'à sa
 *  date. Un inconnu ne se montre jamais comme un fait, dans les deux sens. */
export function faktHatSichGeaendert(e, aufschub) {
  if (!e || !aufschub) return false;
  if (aufschub.abdruck === null) return false;
  return faktAbdruck(e) !== aufschub.abdruck;
}

/** Le report ENCORE VALABLE pour ce fait, s'il y en a un, et les refus qui
 *  l'accompagnent. `aufschuebe` non lu (`null`, ou tout ce qui n'est pas un
 *  tableau) rend `null` : « pas encore lu » n'est pas « aucun report ». */
export function aufschubFuer(e, aufschuebe, jetzt) {
  if (!Array.isArray(aufschuebe)) return null;
  const id = text(e && e.id);
  const now = text(jetzt);
  const meine = aufschuebe.map(aufschubLesen).filter((a) => a && a.id === id);
  const ablehnungen = meine.filter((a) => a.art === AUFSCHUB_ART.ABGELEHNT);
  // Le dernier report accordé fait foi : on ne cumule pas deux délais.
  const vertagungen = meine.filter((a) => a.art === AUFSCHUB_ART.VERTAGT)
    .sort((a, b) => text(a.zeit).localeCompare(text(b.zeit)));
  const letzte = vertagungen.length ? vertagungen[vertagungen.length - 1] : null;
  let vertagt = null;
  if (letzte) {
    const faellig = now && letzte.bis ? letzte.bis <= now : false;
    const geaendert = faktHatSichGeaendert(e, letzte);
    vertagt = (faellig || geaendert) ? null : letzte;
  }
  return {
    vertagt,
    // POURQUOI ON GARDE LA DERNIÈRE VERTAGUNG MÊME ÉCHUE : « une situation
    // revient à la date convenue » — elle revient AVEC son histoire, sinon
    // personne ne sait qu'elle a déjà été repoussée une fois.
    letzteVertagung: letzte,
    vertagungFaellig: !!(letzte && !vertagt),
    ablehnungen,
    abgelehnt: ablehnungen.length ? ablehnungen[ablehnungen.length - 1] : null,
  };
}

/** S5 (24.12) — la file partagée comme le Kompass la partage : ce qui attend, et ce qui est vertagt. Reports pas lus : tout attend. */
export function ohneVertagte(fakten, aufschuebe, jetzt) {
  const dran = [], vertagt = [];
  for (const e of Array.isArray(fakten) ? fakten : []) { const a = aufschubFuer(e, aufschuebe, jetzt); (a && a.vertagt ? vertagt : dran).push(e); }
  return { dran, vertagt };
}

// ------------------------------------------------------------
//  LA TÂCHE DU KOMPASS — un fait de la file, habillé des quatre choses que le
//  §9 exige, et de rien d'autre.
// ------------------------------------------------------------
function aufgabeVon(e, profil, aufschub) {
  const regel = text(e.regel);
  const ziel = istRegisterLeer(e) && ansichtenVon(profil).includes("ln") ? { view: "ln", anker: null } : zielMitAnker(e, profil);   // 24.12 : la cause se règle à l'import, pas dans une semaine
  const bedingung = abschlussVon(regel);   // SMART CH7
  const verantwortlich = text(e.besitzer) || text((regelVon(regel) || {}).besitzer) || null;   // A6 (23.12.) : ein Fakt des Servers bringt keinen Verantwortlichen mit ; seine Regel kennt ihn
  const frist = text(e.frist) || null;
  return {
    id: e.id,
    regel,
    ic: e.ic,
    schwere: e.schwere,
    impakt: e.impakt,
    rang: e.rang,
    text: e.text,
    ursache: e.ursache,
    // ① LE RESPONSABLE, et son absence NOMMÉE.
    verantwortlich,
    verantwortlichLabel: verantwortlich ? (DROLE_LABEL[verantwortlich] || verantwortlich) : null,
    verantwortlichFehlt: !verantwortlich,
    // ② L'ÉCHÉANCE « lorsqu'elle est connue », et son absence NOMMÉE.
    frist,
    fristFehlt: !frist,
    // ③ L'ACTION DIRECTE : la vue que `goto()` sait ouvrir, et l'ancre du
    //    registre de campagne quand il y en a une. Jamais une ancre fabriquée.
    aktion: { view: ziel.view, anker: ziel.anker },
    // ④ LA CONDITION DE CLÔTURE VÉRIFIABLE, ou le mot qui dit qu'elle manque.
    abschluss: bedingung,
    abschlussFehlt: !bedingung,
    // Le contexte du fait, tel que la file le porte. Rien n'est recalculé.
    // 01.10.2026 · clause 311 — `wochentag` voyage à côté de `tag`, et non
    // dedans : une date est une date, un jour de semaine est un mot.
    baustelle: e.baustelle, sid: e.sid, tag: e.tag, wochentag: e.wochentag,
    beginn: e.beginn,
    person: e.person, grund: e.grund, stand: e.stand,
    anzahl: e.anzahl, objekte: e.objekte, betroffen: e.betroffen,
    nichtGemessen: e.nichtGemessen === true,
    // Le report et les refus, quand ils ont été lus. `null` = pas lu.
    aufschub,
    ...(nurSehen(profil, regel) ? { nurSehen: true } : null),   // A2 n° 63 : ce profil le voit, un autre le tranche
  };
}

/** L'ordre du Kompass : d'abord ce que le §9 nomme pour ce profil, puis
 *  l'urgence réelle que la file a déjà calculée. Le rang n'est pas réécrit —
 *  on choisit ce qui monte en tête, on ne rejuge pas l'urgence. */
export const KOMPASS_OHNE_SCHWERPUNKT = 999;
function schwerpunktRang(profil, regel) {
  const liste = KOMPASS_SCHWERPUNKT[text(profil)];
  if (!Array.isArray(liste)) return KOMPASS_OHNE_SCHWERPUNKT;
  const i = liste.indexOf(text(regel));
  return i < 0 ? KOMPASS_OHNE_SCHWERPUNKT : i;
}

/**
 * LE KOMPASS D'UN PROFIL — la file, filtrée par ses droits, habillée du §9.
 *
 * @param profil  le code de la matrice (`roles.js`).
 * @param welt    le monde mesuré (`weltFuerKoordination`). `null` = pas lu.
 * @param opt     { jetzt, aufschuebe } — `aufschuebe` `null` = pas lu.
 *
 * @returns `{ gelesen:false }` quand la file n'a pas été lue — JAMAIS une
 *          liste vide, qui dirait « rien à faire » (n°450).
 */
export function kompassFuerProfil(profil, welt, opt = {}) {
  if (!fileGelesen(welt)) {
    return { gelesen: false, aufgaben: [], vertagt: [], stumm: [],
      ohneVerantwortlichen: 0, ohneFrist: 0, aufschuebeGelesen: false };
  }
  const o = opt && typeof opt === "object" ? opt : {};
  const jetzt = o.jetzt == null ? "" : text(o.jetzt);
  const aufschuebe = Array.isArray(o.aufschuebe) ? o.aufschuebe : null;
  const liste = entscheidungenFuer(profil, welt);

  const aufgaben = [];
  const vertagt = [];
  const stumm = [];
  for (const e of liste) {
    const a = aufgabeVon(e, profil, aufschubFuer(e, aufschuebe, jetzt));
    if (a.nichtGemessen) { stumm.push(a); continue; }
    if (a.aufschub && a.aufschub.vertagt) { vertagt.push(a); continue; }
    aufgaben.push(a);
  }
  const ordnen = (x, y) => (nurSehenRang(x) - nurSehenRang(y)) || (schwerpunktRang(profil, x.regel) - schwerpunktRang(profil, y.regel))
    || ((y.rang || 0) - (x.rang || 0))
    || text(x.id).localeCompare(text(y.id));
  aufgaben.sort(ordnen);
  vertagt.sort(ordnen);
  return {
    gelesen: true,
    aufgaben,
    vertagt,
    stumm,
    lohnMinuten: lohnMinuten(welt),   // S5 (24.12) : les heures en plus et en moins, pour la ligne du mois (entscheidungZeilen.js)
    // Le §9 veut que l'absence SE VOIE : on la compte, l'écran la nomme.
    ohneVerantwortlichen: aufgaben.filter((a) => a.verantwortlichFehlt).length,
    ohneFrist: aufgaben.filter((a) => a.fristFehlt).length,
    // `aufschuebe` non lu n'est pas « aucun report » : l'écran doit pouvoir
    // le dire au lieu d'afficher une liste qui paraît complète.
    aufschuebeGelesen: aufschuebe !== null,
  };
}

// ------------------------------------------------------------
//  L'EN-TÊTE DE LA SAKRA-MAPPE (§5).
//
//  « À 21 h 35, la Sakra ouvre sa Sakra-Mappe. En haut, elle lit : "Deux
//  points restent ouverts avant la vacation : preuve d'Einweisung attendue ;
//  remise du GSM-R non confirmée." »
//
//  CE QUI EST CALCULÉ, ET COMMENT. Les entrées de la file qui concernent
//  CETTE Schicht et CETTE personne. Pas un compte d'ensemble : un fait
//  « gesamt » ne dit rien de SA vacation, et l'afficher en tête de sa Mappe
//  lui ferait porter le souci de toute la maison.
//
//  LES DROITS DE LA SAKRA NE SONT PAS CEUX D'UN PROFIL DISPO. « mitarbeiter »
//  n'est dans aucune ligne de `DISPO_ALLOW`, et c'est voulu : la matrice ne
//  parle que de la Disposition. Ce que la personne sur la voie peut lire de
//  la file est donc déclaré ICI, en une liste fermée, avec sa raison — et le
//  §3 du même concept en donne la borne : « La réponse porte sur sa Schicht
//  et ses droits … Elle ne lui expose pas les coûts salariaux ou les
//  informations privées des collègues. »
//
//  SI LA FILE N'A PAS ÉTÉ LUE : « nicht gemessen », et pas « aucun point ».
//  C'est la différence entre un homme qui part rassuré à tort et un homme
//  qui sait qu'il doit vérifier.
// ------------------------------------------------------------

/** Les règles qu'une personne sur la voie lit de SA vacation. Fermée, et
 *  motivée ligne par ligne. */
export const KOMPASS_SAKRA_REGELN = Object.freeze([
  // §5, ligne Sakra : « Einweisung attendue ».
  "einweisung_fehlt",
  // §5, ligne Sakra : « matériel à vérifier » — et c'est le fait que son
  // propre geste « Nicht erhalten » produit.
  "material_nicht_bereit",
  // §5, ligne Sakra : « LN à compléter ».
  "ln_fehlt",
  // Sa propre confirmation de vacation : elle seule peut la donner.
  "schicht_unbestaetigt",
  // Ses propres pièces, et seulement les siennes : le filtre par personne
  // s'en charge, et une entrée qui ne la nomme pas ne passe que si elle
  // porte SA Schicht.
  "pflicht_vor_einsatz",
  "nachweis_laeuft_ab",
]);

/** Ce fait concerne-t-il CETTE vacation ? Par la `sid` quand les deux en
 *  portent une ; sinon par le chantier ET le jour. Un fait d'ensemble
 *  (sans chantier) ne concerne aucune vacation en particulier, et il ne
 *  monte pas en tête de la Mappe. */
export function betrifftSchicht(e, schicht) {
  const s = schicht && typeof schicht === "object" ? schicht : null;
  if (!e || !s) return false;
  const esid = text(e.sid), ssid = text(s.sid);
  if (esid && ssid) return esid === ssid;
  const eb = norm(e.baustelle), sb = norm(s.baustelle);
  if (!eb || !sb || eb !== sb) return false;
  const et = text(e.tag), st = text(s.tag);
  // Un fait sans jour, posé sur le bon chantier, concerne la vacation : c'est
  // la Baustelle qui le porte. Deux jours nommés doivent, eux, concorder.
  return !et || !st || et === st;
}

/** Ce fait concerne-t-il CETTE personne ? Un fait qui nomme quelqu'un
 *  d'autre, non. Un fait qui ne nomme personne et qui porte la vacation,
 *  oui : il est sur sa voie. `gleicherName` est le seul juge de la maison
 *  (n°322). */
export function betrifftPerson(e, person) {
  const p = text(person);
  const ep = text(e && e.person);
  if (!ep) return true;
  if (!p) return false;
  return gleicherName(ep, p);
}

/**
 * LES POINTS ENCORE OUVERTS AVANT CETTE VACATION.
 *
 * @param welt     le monde mesuré ; `null` = la file n'a pas été lue.
 * @param schicht  { sid, baustelle, tag }
 * @param person   le nom de la personne.
 * @param profil   le profil dont on emprunte les droits pour lire la file.
 *                 Par défaut `null` : la liste fermée `KOMPASS_SAKRA_REGELN`
 *                 fait alors seule la loi, et aucun autre fait ne passe.
 *
 * @returns `{ gelesen:false }` ou `{ gelesen:true, punkte, stumm, anzahl }`.
 */
export function mappeKopf(welt, { schicht = null, person = "", profil = null } = {}) {
  if (!fileGelesen(welt)) return { gelesen: false, punkte: [], stumm: [], anzahl: 0 };
  // Sans profil nommé, on lit la file ENTIÈRE et c'est la liste fermée qui
  // borne : la matrice ne connaît pas « mitarbeiter », et lui prêter le
  // profil d'un autre lui donnerait les écrans de cet autre.
  const alle = profil ? entscheidungenFuer(profil, welt) : entscheidungenAlle(welt);
  const erlaubt = new Set(KOMPASS_SAKRA_REGELN);
  const punkte = [];
  const stumm = [];
  for (const e of alle) {
    if (!erlaubt.has(text(e.regel))) continue;
    if (e.nichtGemessen) {
      // Une règle muette de SA famille se dit, même si elle ne peut pas être
      // rattachée à une vacation : c'est précisément ce qu'on ne sait pas.
      stumm.push(kopfPunkt(e));
      continue;
    }
    if (!betrifftSchicht(e, schicht)) continue;
    if (!betrifftPerson(e, person)) continue;
    punkte.push(kopfPunkt(e));
  }
  return { gelesen: true, punkte, stumm, anzahl: punkte.length };
}

/** Un point de l'en-tête : le fait, nu, et de quoi y aller. La phrase reste
 *  traduisible (ni nombre ni nom dedans) ; les noms voyagent à côté. */
function kopfPunkt(e) {
  // MA-2 · 23.12.2026 : ce point est lu par le Mitarbeiter (sa Mappe, Josan). À qui appartient la mesure est une question
  // du bureau : lui lit que c'est signalé. La réponse connue (Fremdfirma) reste dite, la file du bureau ne change pas.
  const ma = text(e.regel) === "material_nicht_bereit" && /^Material nicht erhalten — (?!Bereitstellung)/.test(text(e.text))
    ? { text: "Material nicht erhalten", ursache: "Das ist gemeldet. Die Materialwirtschaft ist informiert." } : null;
  return {
    id: e.id, regel: e.regel, ic: e.ic, schwere: e.schwere,
    text: ma ? ma.text : e.text, ursache: ma ? ma.ursache : e.ursache,
    baustelle: e.baustelle, tag: e.tag, person: e.person,
    objekte: e.objekte, anzahl: e.anzahl,
    abschluss: abschlussVon(text(e.regel)),   // SMART CH7
    nichtGemessen: e.nichtGemessen === true,
  };
}

/** La file ENTIÈRE, sans filtre de profil. Elle n'est utilisée que par
 *  `mappeKopf`, pour une personne qui n'a pas de profil Dispo — et la liste
 *  fermée des règles la borne aussitôt. Elle est écrite ici plutôt
 *  qu'exportée d'ailleurs pour qu'on voie, à cet endroit précis, qu'aucun
 *  droit n'est contourné : rien ne sort de `KOMPASS_SAKRA_REGELN`. */
function entscheidungenAlle(welt) {
  // `entscheidungenFuer` applique la matrice ; ici on la court-circuite
  // VOLONTAIREMENT, et la borne est la liste fermée au-dessus. On passe donc
  // par la même fabrique, profil par profil, et on dé-doublonne par
  // identifiant : un fait vu par deux profils reste un seul fait.
  const vus = new Map();
  for (const p of KOMPASS_PROFILE_FUER_SAKRA) {
    for (const e of entscheidungenFuer(p, welt)) if (!vus.has(e.id)) vus.set(e.id, e);
  }
  return [...vus.values()].sort((a, b) => (b.rang || 0) - (a.rang || 0)
    || text(a.id).localeCompare(text(b.id)));
}

/** Les profils dont les écrans portent les six règles de la liste fermée. On
 *  ne balaie pas la matrice entière : on nomme les trois qui les voient, et
 *  le banc vérifie que les six règles sont bien couvertes par ces trois. */
export const KOMPASS_PROFILE_FUER_SAKRA = Object.freeze(["einsatzleiter", "verwaltung", "lnb"]);

/** Les règles que la maison connaît, pour que le banc puisse comparer la
 *  table des conditions de clôture à la liste réelle. */
export const ALLE_REGEL_CODES = Object.freeze(ENTSCHEIDUNG_REGELN.map((r) => r.regel));

/** La condition de clôture d'une règle, ou `null`. Un code inconnu rend
 *  `null` : il ne reçoit pas une phrase inventée. */
export const abschlussBedingung = (regel) =>
  (regelVon(regel) ? abschlussVon(text(regel)) : null);   // SMART CH7

// SMART CH7 · 12.11.2026 — une règle portée par un interrupteur
// (`SCHALTER_REGELN`, entscheidungen.js) déclare sa condition de clôture sur
// elle-même (`abschluss`) : la table fermée ABSCHLUSS_BEDINGUNG reste celle
// des règles de la maison, au bit près.
function abschlussVon(regel) {
  if (ABSCHLUSS_BEDINGUNG[regel]) return ABSCHLUSS_BEDINGUNG[regel];
  const r = regelVon(regel);
  return (r && r.schalter && r.abschluss) || null;
}
