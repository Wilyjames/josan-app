// ============================================================
//  Logic Antraege (sonstige) — fonctions PURES (testées).
//  P5 (§7 menus MA, table public.sonstige_antraege) : Tausch & Vorschuss.
//    · Côté MA : demander (status 'beantragt').
//    · Côté Dispo : traiter — Tausch → Einsatzleiter ; Vorschuss → Lohn/GF
//      (genehmigt/abgelehnt, réutilise presence_status).
//    · Check-in « ich bin vor Ort » (public.checkins) : l'écart au début de
//      la Schicht alimente la composante PÜNKTLICHKEIT de la note (§2.6).
// ============================================================
// `gleicherName` : l'autorité de la maison sur « ce nom désigne-t-il le même
// homme ? » (n°319/n°320). Le côté cellule du plan est un champ libre à
// datalist, le côté Stammdaten est canonique — les comparer à l'octet près
// laisserait passer un doublon pour un espace surnuméraire.
import { tagGeplant } from "../../lib/tagMarken.js";
import { clean, gleicherName, euro } from "../../lib/format.js"; import { istMeineZelle } from "../../lib/sakraMaIdRein.js"; import { effektiveZelle } from "../../lib/schichtKern.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { isoDay, BERLIN_TZ, berlinTagPlus, berlinTeile } from "../../lib/dates.js"; import { deutscheFeiertage } from "../../lib/lohn.js";   // 11.11.2026 : X3 (Schicht de nuit) · P005-01 (fériés fédéraux par défaut)
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { geldSichtAn, vorschussBetragRecht } from "../../lib/geldSicht.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)
import { ALLE_PROFILE, DROLE_LABEL, darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";   // Q-144 (ABW.6) : die Glocke fragt die Matrix, nie eine abgeschriebene Liste
import { einreichenAbteilungLabel, einreichenEmpfaengerRollen } from "../chat/einreichenZiel.js";   // T2-a étape 3 : « Kommt an » lu dans la table de routage unique (MJ-D1)
import { abwesenheitUnentschieden } from "../abwesenheit/logic.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // GF-25 (train 42) : lecteur PUR de la carte des interrupteurs — aucun import lourd, les bancs de ce fichier restent purs   // P055-F1 (11.11.2026) : « personne n'a tranché » pour state:antraege — la liste du module des absences, pas une copie

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// ============================================================
//  16.10.2026 · BUGS-947 (S091-4) — « 249,50 » EST UN MONTANT.
//
//  `antragFehler` faisait `+x.betrag`, et la porte `antragStellen` aussi.
//  Le champ du Vorschuss est un `<input inputMode="decimal">` (MaSonstige-
//  Antraege l.213) : sur un clavier allemand la touche décimale POSE UNE
//  VIRGULE. « 249,50 » donnait donc NaN, et l'écran répondait
//  « Betrag angeben » à quelqu'un qui venait d'en donner un. Un montant
//  décimal était tout simplement impossible à demander.
//
//  La virgule décide, comme chez `zahl` de la Verwaltung : AVEC elle, le
//  point est le séparateur des milliers et tombe d'abord (« 1.234,50 ») ;
//  SANS elle, le point est la décimale et reste (« 249.50 », la graphie
//  canonique d'un champ numérique). Dépouiller les points sans condition
//  lirait 24950 — la même panne, cent fois dans l'autre sens.
//
//  Elle rend un NOMBRE, fini ou non : c'est `antragFehler` qui juge (un
//  `Number.isFinite` y garde déjà « 1e999 » depuis R18/A5-A11), pas la
//  lecture. Un champ vide rend NaN, pas 0 : un Vorschuss de 0 € se refuse,
//  il ne s'invente pas.
// ============================================================
export function betragZahl(x) {
  if (typeof x === "number") return x;
  const t = clean(String(x == null ? "" : x));
  if (t === "") return NaN;
  return +(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : (/^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t));   // R3.3 : « 1.500 » (milliers allemands) valait 1,50 € ; un point suivi de TROIS chiffres groupés est un séparateur de milliers
}

export const ANTRAG_TYP = ["tausch", "vorschuss"];
// Réutilise presence_status (comme la table) : beantragt → genehmigt/abgelehnt.
// n°115 : le Vorschuss accordé se COUPE au salaire du 15 — le circuit
// gagne une étape finale, « abgezogen ».
// §7 (08.08.2026) : « Timeline Eingereicht / In Prüfung / Rückfrage /
// Genehmigt / Abgelehnt / Umgesetzt ». Les deux étapes du milieu
// manquaient — un Antrag restait « beantragt » pendant deux semaines et
// personne ne savait s'il dormait ou s'il avançait. Elles entrent ICI,
// dans la seule liste de statuts du module (voir timeline.js).
// 11.08 — `kollege` MANQUAIT à cette liste alors que la machine le produit
// (repository : un Tausch qui nomme un collègue naît « kollege ») et que
// `ANTRAG_UEBERGANG` le traite en état à part entière. La liste se disait
// pourtant « la seule du module ». Conséquence mesurée à l'écran : la carte
// du Mitarbeiter affichait BEANTRAGT pour une demande qui attendait en
// réalité la Zusage de son collègue — deux étapes différentes, un seul mot.
// n°68 (11.08) — `umgesetzt` manquait, exactement comme `kollege` la veille.
// C'est l'état TERMINAL du Schichttausch : l'Einsatzleitung a inscrit
// l'échange dans le plan. `ANTRAG_UEBERGANG` le connaît (`genehmigt →
// umgesetzt`), `repository.tauschUmsetzen` l'ÉCRIT, la timeline le nomme —
// seul ce catalogue l'ignorait.
// 03.09.2026 — `entfallen` : LA FIN QUI N'EST NI UN OUI NI UN NON.
// « La Schicht annulée pendant l'examen BLOQUE le Tausch au lieu de le METTRE
// À JOUR » (R18/A10, mesuré le 03.09). Le refus au bout du circuit laissait la
// demande dormir en « genehmigt » : personne n'était prévenu, et le badge du
// décideur la comptait encore comme un travail à faire. Un fait extérieur
// (la Schicht n'a plus lieu, la case a déjà été échangée, le Mitarbeiter est
// parti) n'est ni une décision de refus — `abgelehnt` mentirait sur QUI a
// tranché — ni un statut ouvert. Il lui fallait son mot : `entfallen`,
// terminal, toujours porteur d'un motif.
export const ANTRAG_STATUS = ["beantragt", "kollege", "pruefung", "rueckfrage",
  "genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen"];

// ------------------------------------------------------------
//  n°69 (11.08) — « OFFEN » VOULAIT DIRE « PAS ENCORE DÉCIDÉ ».
//  Ça devrait vouloir dire « quelqu'un doit encore agir ».
//
//  Le panneau de la Disposition portait sa propre liste, en dur :
//      const laufend = ["beantragt", "pruefung", "rueckfrage"];
//  Il manquait `kollege` — et surtout `genehmigt`, qui n'est PAS la fin :
//   · un Tausch genehmigt attend que l'Einsatzleitung l'inscrive au plan
//     (`tauschUmsetzen`) ;
//   · un Vorschuss genehmigt attend le clic « am 15. abgezogen »
//     (`vorschussAbziehen`).
//  Mesuré en production : « SCHICHT-TAUSCH (0 offen) » alors que DEUX
//  demandes attendaient un geste — l'une le collègue, l'autre l'Einsatzleitung.
//  Proprietaire : « c'est une erreur ». Or ce panneau est précisément l'endroit où
//  l'on vient voir ce qu'il reste à faire : un compteur à zéro y vaut
//  « rien à faire », et il envoyait tout le monde se coucher.
//
//  On renverse la définition. Ce qui est CLOS se nomme — c'est court et
//  ça se justifie ; tout le reste attend quelqu'un. Ainsi un état ajouté
//  demain est OUVERT par défaut : il se voit, au lieu de disparaître.
// ------------------------------------------------------------
export const ANTRAG_ERLEDIGT = [
  "abgelehnt",   // décidé — non
  "abgezogen",   // le Vorschuss est retenu sur le salaire
  "umgesetzt",   // le Tausch est inscrit dans le plan
  // 03.09.2026 — la demande est tombée d'elle-même : la Schicht n'a plus lieu,
  // la case a déjà été échangée, ou le Mitarbeiter est parti. Personne
  // n'attend plus un geste : elle est CLOSE, et son motif est écrit.
  "entfallen",
];

/** Une demande attend-elle encore un geste ? */
export const antragOffen = (status) => !ANTRAG_ERLEDIGT.includes(String(status || ""));

// 04.11.2026 · AUD-D20-G5-005 (Business-Audit) — « OFFEN » N'EST PAS « WARTET AUF EINE ANTWORT ».
// `antragOffen` dit qu'un geste reste dû À LA MAISON (n°69 : un Vorschuss genehmigt attend sa retenue, un Tausch genehmigt
// son inscription). La bande du Mitarbeiter disait pourtant « Ein Antrag von dir wartet noch auf eine Antwort » de ses
// demandes genehmigt (staging, m09 : krank et urlaub accordés). La réponse est donnée : seule une demande pas encore
// DÉCIDÉE attend une réponse. Même doctrine que n°69 : on nomme ce qui est décidé, un état inconnu demain reste en attente.
/** La demande attend-elle encore la décision (la « Antwort ») ? */
export const antragWartetAufEntscheidung = (status) => antragOffen(status) && String(status || "") !== "genehmigt";

// ------------------------------------------------------------
//  « Le 15 tombe un jour trop tôt : l'échéance du Vorschuss se calcule sur
//  le jour de Greenwich, pas sur celui de Berlin » — 02.09.2026, agents
//  (R03/A4-A12, R18/A12). Proprietaire : bug franc, on répare.
//
//  Ce qu'on donne à `abzugFaelligkeit` n'est pas une date mais un
//  horodatage UTC (`repository.js` : `abzugFaelligkeit(jetztIso)`).
//  `slice(0, 10)` en tirait le jour de GREENWICH. L'entreprise décide à
//  Berlin — UTC+2 l'été, UTC+1 l'hiver : toute décision prise après 22:00
//  (été) ou 23:00 (hiver) portait la date de la VEILLE, et le pivot de
//  l'entrée 115 du Wortlaut est justement une comparaison de jour. Mesuré :
//  un accord du 16 août 00h30 à Berlin devenait dû le 15 AOÛT — un 15 déjà
//  passé, aussitôt « ueberfaellig », et l'argent coupé sur la paie d'août.
//
//  Le fuseau est celui que la maison nomme déjà (`BERLIN_TZ`, dates.js) :
//  une seule autorité pour « quelle heure il est chez nous ».
// ------------------------------------------------------------
/** Le jour de BERLIN d'un horodatage (ou d'une date) — `AAAA-MM-JJ`, ou
 *  null si ce n'est pas un instant lisible.
 *
 *  05.09.2026 — EXPORTÉ, sans changer d'un mot. La décision 9 (« un
 *  Vorschuss par jour ») compte elle aussi en jours de BERLIN, et sa garde
 *  vit dans `timeline.js` : la recopier là-bas aurait donné deux lectures du
 *  même jour, donc, tôt ou tard, deux vérités entre minuit et 02 h. Un seul
 *  juge du temps pour tout le module. */
export function berlinTag(datumIso) {
  const d = datumIso instanceof Date ? datumIso : new Date(String(datumIso || "").trim());   // M9 L5 (30.11, relecture M3) : un instant SANS fuseau se lit à l'heure LOCALE, comme la base (hier : lu en UTC, l'échéance du 15. et un datetime-local d'arbeitsunfall glissaient)
  if (Number.isNaN(d.getTime())) return null;
  // n°170 — ON N'INVENTE PAS DE JOUR. L'entrée doit déjà en nommer un :
  // `new Date("2026-08")` est un instant valide (le 1er du mois), et le
  // relire comme un jour fabriquerait une échéance que personne n'a écrite.
  if (!(datumIso instanceof Date)
    && !/^\d{4}-\d{2}-\d{2}/.test(String(datumIso || "").trim())) return null;
  const teile = new Intl.DateTimeFormat("en-US", { timeZone: BERLIN_TZ,
    year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const w = (t) => (teile.find((p) => p.type === t) || {}).value;
  return `${w("year")}-${w("month")}-${w("day")}`;
}

/** L'heure MURALE de Berlin d'un horodatage — `HH:MM`, ou "" si ce n'est pas
 *  un instant lisible. Même autorité et même fuseau que `berlinTag` : un
 *  refus qui NOMME l'heure du premier Vorschuss (décision 9) doit dire
 *  l'heure que le Mitarbeiter a vue sur SA montre, jamais celle d'UTC ni
 *  celle du navigateur de qui lit. */
export function berlinUhr(datumIso) {
  const d = datumIso instanceof Date ? datumIso : new Date(String(datumIso || "").trim());   // M9 L5 (30.11, relecture M3) : un instant SANS fuseau se lit à l'heure LOCALE, comme la base (hier : lu en UTC, l'échéance du 15. et un datetime-local d'arbeitsunfall glissaient)
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN_TZ,
    hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
}

/** n°115 : LE 15 QUI COUPE. Un Vorschuss accordé jusqu'au 15 inclus part
 *  au salaire du 15 de CE mois ; accordé après, au 15 du mois SUIVANT.
 *  Le jour comparé à 15 est celui de BERLIN (02.09.2026, agents). */
export function abzugFaelligkeit(datumIso) {
  const s = berlinTag(datumIso) || "";
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  let jahr = +m[1], monat = +m[2];
  if (+m[3] > 15) { monat++; if (monat > 12) { monat = 1; jahr++; } }
  return `${jahr}-${String(monat).padStart(2, "0")}-15`;
}

/** 11.08 — LE 15 DU MOIS SUIVANT.
 *
 *  Quand une coupe est écrêtée (le mois ne porte pas tout), le reste ne
 *  disparaît pas : il redevient dû à la prochaine paie. Sans ce déplacement,
 *  l'échéance resterait celle du mois passé et l'écran réclamerait chaque
 *  jour, en rouge, une coupe que le mois ne peut pas porter.
 *
 *  @param {string} monat "AAAA-MM" — le mois de paie qu'on vient de servir */
export function naechsteFaelligkeit(monat) {
  const m = String(monat || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return null;
  let jahr = +m[1], mon = +m[2] + 1;
  if (mon > 12) { mon = 1; jahr++; }
  return `${jahr}-${String(mon).padStart(2, "0")}-15`;
}

/** L'état de la coupe d'un Vorschuss : à couper, en retard, déjà coupé. */
export function abzugStand(antrag, heute = new Date()) {
  if (!antrag || antrag.typ !== "vorschuss") return null;
  // §7 — CE QUI RESTE À PRENDRE. Une coupe partielle laissait l'écran dire
  // « abgezogen » alors qu'il restait de l'argent chez le Mitarbeiter : la
  // somme encore due doit se lire sur la même ligne que le reste.
  const abzuege = Array.isArray(antrag.abzuege) ? antrag.abzuege : [];
  const soll = R2(antrag.betrag);
  const bereits = R2(abzuege.reduce((s, z) => s + (+((z && z.betrag) || 0)), 0)
    || (antrag.status === "abgezogen"
      ? (antrag.abzugBetrag != null ? +antrag.abzugBetrag : soll) : 0));
  const rest = R2(Math.max(0, soll - bereits));
  const teil = { soll, bereits, rest, teilweise: bereits > 0 && rest > 0 };
  if (antrag.status === "abgezogen")
    return { ...teil, stufe: "abgezogen", faellig: antrag.abzugFaellig || null, am: antrag.abgezogenAm || null };
  if (antrag.status !== "genehmigt") return null;
  const faellig = antrag.abzugFaellig || abzugFaelligkeit(antrag.entschiedenAm || antrag.updatedAt || antrag.createdAt);
  const heuteIso = heuteBerlinTag(heute);   // M9 L5 (30.11) : le JOUR DE BERLIN de « heute » (hier : le jour du navigateur pour une Date, les 10 premiers caractères — le jour UTC — pour un instant, la veille entre 00:00 et 01:00/02:00)
  if (!faellig) return { ...teil, stufe: "offen", faellig: null };
  return { ...teil, stufe: heuteIso > faellig ? "ueberfaellig" : "offen", faellig };
}

// ============================================================
//  12.10.2026 · n°475 (constat VT2609 n°10) — LE TYPE D'UN URLAUBSANTRAG
//  RESTAIT ALLEMAND SUR L'ÉCRAN DE L'HOMME.
//
//  La liste de l'écran propose les quatre types TRADUITS (`tt(a)`), mais c'est
//  le mot ALLEMAND qui est la valeur, et le modal le colle en tête de `detail` :
//  `${art}${detail ? " – " + detail : ""}`. C'est la bonne façon de GARDER
//  (l'allemand est la langue du magasin, comme pour les cloches et les
//  statuts) ; ce qui manquait est la façon de MONTRER. Les deux écrans
//  affichaient `a.detail` nu : un homme qui avait choisi « Concediu » relisait
//  « Urlaub – Familienfeier ».
//
//  Ce découpage rend les deux morceaux séparément : le TYPE, une clef de
//  dictionnaire que l'écran traduit comme il traduit déjà `statusInfo().label`,
//  et le TEXTE de l'homme, qui ne se traduit jamais. Rien n'est réécrit au
//  magasin : les demandes déjà déposées se montrent dans la langue du lecteur
//  sans migration.
// ============================================================
/** Les quatre types d'un Urlaubsantrag, dans l'écriture que le magasin garde. */
export const URLAUB_ARTEN = ["Urlaub", "Unbezahlt frei", "Fortbildung", "Sonstiges"]; /** audit 10.11 Urlaub m4 : le texte d'un detail se MONTRE avec ses dates à l'allemande (« Krank 2026-11-10 » → « Krank 10.11.2026 ») ; le magasin et antragDetailTeile le gardent mot pour mot. */ export const detailZumZeigen = (s) => String(s == null ? "" : s).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3.$2.$1");

/** `{ art, text }` — `art` est une clef à traduire (ou `null`), `text` le
 *  reste mot pour mot, séparateur compris. Un Antrag sans `art` connu rend
 *  son `detail` tel quel : on ne devine pas un type dans une phrase libre. */
export function antragDetailTeile(antrag) {
  const detail = String((antrag && antrag.detail) || "");
  const art = URLAUB_ARTEN.find((x) => x === clean(antrag && antrag.art)) || null;
  if (!art) return { art: null, text: detail };
  if (detail === art) return { art, text: "" };
  if (detail.startsWith(art)) return { art, text: detail.slice(art.length) };
  // Une demande d'avant, dont le `detail` ne porte pas le type en tête : le
  // type se montre quand même, et le texte garde le séparateur de la maison.
  return { art, text: detail ? " – " + detail : "" };
}

export function typInfo(typ) {
  switch (typ) {
    case "vorschuss": return { label: "Vorschuss", ic: "💶", farbe: "orange" };
    case "tausch":
    default:          return { label: "Schicht-Tausch", ic: "🔄", farbe: "blau" };
  }
}

// ------------------------------------------------------------
//  24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : LA PASTILLE
//  N'AVAIT PAS DE CLÉ, SEULEMENT UNE COULEUR.
//
//  MESURÉ : `kollege`, `beantragt` et `rueckfrage` rendent TOUS LES TROIS
//  `farbe: "orange"` — la SEULE chose que l'écran pose sur la pastille
//  (`className={"kf-chip " + st.farbe}`). Une recette qui lit la classe CSS
//  ne peut donc pas distinguer « wartet auf die Zusage des Kollegen » de
//  « Eingereicht » : trois étapes différentes, une seule couleur, aucune clé
//  structurelle. `key` ajoute cette clé — celle du `case`, jamais le mot
//  traduit (`label` change de langue, `key` non) — sans toucher à un seul
//  pixel : rien ne lit encore `st.key`, seuls les écrans du 24.09 le posent
//  en `data-status`.
// ------------------------------------------------------------
export function statusInfo(status) {
  switch (status) {
    case "genehmigt": return { key: "genehmigt", label: "genehmigt", farbe: "gruen" };
    case "abgelehnt": return { key: "abgelehnt", label: "abgelehnt", farbe: "rot" };
    // §7 : les deux étapes qui disent que quelqu'un s'en occupe.
    case "pruefung": return { key: "pruefung", label: "in Prüfung", farbe: "blau" };
    case "rueckfrage": return { key: "rueckfrage", label: "Rückfrage — wartet auf den Mitarbeiter", farbe: "orange" };
    // n°115 : la coupe au salaire du 15 clôt le circuit du Vorschuss.
    case "abgezogen": return { key: "abgezogen", label: "vom Lohn abgezogen", farbe: "blau" };
    // 11.08 : sans ce cas, `kollege` tombait dans le `default` et se disait
    // « beantragt ». Le demandeur ne pouvait pas savoir si sa demande
    // attendait son collègue ou la Disposition.
    case "kollege":   return { key: "kollege", label: "wartet auf die Zusage des Kollegen", farbe: "orange" };
    // n°68 : même faute, un état plus loin — et plus laide. `umgesetzt` est la
    // FIN du circuit : l'échange est écrit dans le plan. Il tombait dans le
    // `default` et se disait « beantragt », en orange. Les deux cartes qui
    // l'affichent — celle du Mitarbeiter et celle de la Disposition — juraient
    // donc qu'une chose FAITE restait à faire. Le mot est celui de la timeline,
    // pour qu'un seul état ne porte jamais deux noms selon l'écran.
    case "umgesetzt": return { key: "umgesetzt", label: "Im Plan getauscht", farbe: "gruen" };
    // 03.09.2026 : la fin qui n'a été décidée par personne. Elle porte son
    // motif (`entfallenGrund`) partout où elle s'affiche — sans lui, le
    // Mitarbeiter lirait « entfallen » sans savoir pourquoi.
    // Le mot est celui de la timeline (`ANTRAG_TIMELINE_WORT.entfallen`), pour
    // qu'un seul état ne porte jamais deux noms selon l'écran — et parce que
    // « Entfallen » a DÉJÀ ses cinq traductions dans la maison : le Mitarbeiter
    // ne lit pas un statut allemand dans sa langue.
    case "entfallen": return { key: "entfallen", label: "Entfallen", farbe: "grau" };
    case "beantragt":
    default:          return { key: "beantragt", label: "beantragt", farbe: "orange" };
  }
}

/** Abteilung(en) compétente(s) pour un type (Wortlaut : Tausch→Einsatzleiter,
 *  Vorschuss→GF/Lohn depuis le 27.10). master/teamleiter voient tout en plus. */
// n°96 (06.08) : « c'est la Geschäftsführerin ou le Teamleiter qui tranche
// pour les Urlaub ou Vorschuss » — le Lohn ne DÉCIDE plus le Vorschuss,
// il le VOIT (comme la Verwaltung et l'Einsatzplanung).
// 27.10.2026 — Inhaber (§6.17 ①) : le Vorschuss se décide par la GF et le Lohn
export function nurUrlaubKrank(drole) { return !!(kannBearbeiten(drole, "urlaub") || kannBearbeiten(drole, "krank")) && !kannBearbeiten(drole, "sonstige") && !rechtOderStandard("schreiben.verwaltung", drole, ["master", "chefin", "verwaltung"]); }   /* QCM B7 (30.10) : la Verwaltung décide l Urlaub et garde toute sa liste (Personalakte : schreiben.verwaltung) — rien n est retiré */   // wer Urlaub/Krank entscheidet, aber keine sonstigen Anträge, sieht nur Urlaub/Krank (Standard: einsatzleiter, lohn) · seuls ; le Teamleiter le voit sans montant. Côté serveur :
const ENTSCHEID_RECHT = { urlaub: ["sonder.antrag_urlaub", ["chefin", "teamleiter", "master", "lohn", "verwaltung"]], krank: ["sonder.antrag_krank", ["einsatzleiter", "chefin", "teamleiter", "master"]], sonstige: ["sonder.antrag_sonstige", ["chefin", "teamleiter", "master"]], gespraech: ["sonder.antrag_sonstige", ["chefin", "teamleiter", "master"]], vorschuss: ["antraege.vorschuss_entscheiden", ["master", "chefin", "lohn"]], tausch: ["sonder.antrag_tausch", ["einsatzleiter", "teamleiter", "chefin", "master"]] };   // antraege.vorschuss_entscheiden (trg_17, 20261027040785). — Typ → Recht, Koordinator #36 6493013719
export function zustaendigFuer(typ) {
  return typ === "vorschuss" ? ["chefin", "lohn"] : ["einsatzleiter"];
}

export function siehtAltAntrag(drole, typ) { return typ !== "tausch" && typ !== "vorschuss" && (!nurUrlaubKrank(drole) || typ === "urlaub" || typ === "krank"); }   // Liste = Zähler = Abzeichen (App.jsx seesAntrag/sees)
/** Ce profil traite-t-il ce type d'Antrag ? */
export function kannBearbeiten(drole, typ) {
  const er = entscheidRecht(typ); if (er) return rechtOderStandard(er[0], drole, er[1]);   // GF-25 : la table se lit par entscheidRecht (interrupteur AUS `antraege:gespraech_teamleiter`) — droit nommé et Standard du serveur inchangés   // Koordinator #36 6493013719 (29.10) : urlaub/krank/sonstige/gespraech/vorschuss fragen das Recht, das der Server prüft — Standard wie vorher
  if (rechtOderStandard("sonder.antrag_sonstige", drole, ["chefin", "teamleiter", "master"])) return true;   // K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-M5) : ein unbekannter Typ fragt sonder.antrag_sonstige (Standard = die alte feste Liste). Tausch → sonder.antrag_tausch (Koordinator 6493588078, 20261031097000)
  return zustaendigFuer(typ).includes(drole);
}

// ============================================================
//  30.10.2026 · QCM Q-144 (ABW.6) — DIE GLOCKEN DER DEMANDES FOLGEN DEM
//  RECHTE-SCHIRM, FÜR JEDEN TYP.
//
//  Entscheid des Inhabers, Wortlaut: « Cloches des demandes selon l'écran
//  Droits » → « a) Oui, lot suivant pour tous les types ».
//
//  DER BEFUND. Die Glocken des Kreislaufs trugen ihre Empfänger fest im Code
//  (`repository.js`): die Verwaltung für jeden neuen Antrag, dazu Lohn und GF
//  beim Vorschuss, die Einsatzleitung für „beide einverstanden“ und „jetzt
//  eintragen“. `kannBearbeiten` fragt seit dem 29.10 das Recht, das auch der
//  Server prüft — die Glocke tat es nicht. Wer entscheiden durfte, erfuhr
//  nichts; wer nichts mehr durfte, läutete weiter. Ein Klick am Rechte-Schirm
//  hatte auf die Glocke keine Wirkung.
//
//  DIE REGEL, EINE EINZIGE FRAGE: `kannBearbeiten(profil, typ)` — dieselbe,
//  die der Knopf am Schirm stellt. Ein Typ, den der Code nicht kennt, fragt
//  `sonder.antrag_sonstige`, wie überall sonst: „pour tous les types“ gilt
//  also auch für den Typ von morgen, ohne eine Zeile Code.
//
//  DIE VERWALTUNG BLEIBT. n°96 gibt ihr die Sicht auf JEDE Demande; der
//  Inhaber hat ihr nichts entzogen, und ohne Entscheid wird nichts entzogen.
//
//  EIN SCHLÜSSEL JE LESER. Zwei Empfänger unter EINEM Schlüssel überschreiben
//  einander im Magazin — dieselbe Lehre wie `uk-bedarf:<leser>:<baustelle>`.
//  Die drei Schlüssel, die es schon gibt (`antrag:<id>`, `…:lohn`, `…:gf`),
//  bleiben bei ihren alten Lesern: eine Glocke, die hängt, soll beim nächsten
//  Lauf nicht neben sich selbst stehen. Jeder weitere Leser bekommt `:p:<profil>`.
// ============================================================
/** Die Profile, die diesen Antragstyp nach dem Rechte-Schirm ENTSCHEIDEN. */
export function antragEntscheider(typ) {
  return ALLE_PROFILE.filter((d) => kannBearbeiten(d, typ)).sort();
}

/** n°96 — wer jede Demande sieht, ohne sie zu entscheiden. Nicht entzogen,
 *  also unverändert (Inhaber-Regel R3: nichts entziehen ohne Entscheid). */
export const ANTRAG_SICHT_FEST = Object.freeze(["verwaltung"]);

/** Wer die Glocke einer Demande bekommt: Entscheider + feste Sicht + die Empfänger
 *  des Routings (Proprietaire 09.11.2026 : Krank → Verwaltung + Lohn ; Gespräch/Sonstiges →
 *  Verwaltung + Geschäftsführung + Einsatzleitung). Empfangen heißt nicht entscheiden. */
export function antragGlockenEmpfaenger(typ) {
  const art = { sonstige: "sonstiges", tausch: "schicht_tausch" }[String(typ || "")] || String(typ || "");
  return [...new Set([...ANTRAG_SICHT_FEST, ...antragEntscheider(typ), ...einreichenEmpfaengerRollen(art)])].sort();
}

/** Die Schlüssel, die vor dem 30.10 schon im Magazin lagen, mit ihrem Leser. */
const ANTRAG_ALT_SCHLUESSEL = Object.freeze({ verwaltung: "", lohn: ":lohn", chefin: ":gf" });
/** A3-PERSONAL (23.12.2026) : le motif d'une demande ne part dans la cloche que chez qui a le droit de le lire : Krank = personal.gesundheit_lesen, les autres = qui décide ce type. Sinon la cloche dit qui et quand ; rend "" sinon. */ export function antragGlockenMotiv(an, typ, grund) { const t = String(grund || "").trim(); if (!t) return ""; const d = String(an || "").replace(/^dispo:/, ""); const darf = typ === "krank" ? rechtOderStandard("personal.gesundheit_lesen", d, ["master", "chefin", "verwaltung"]) : ["urlaub", "gespraech", "sonstige"].includes(typ) ? kannBearbeiten(d, typ) : true; return darf ? ` — ${t}` : ""; } /** Der Schlüssel der Antrags-Glocke dieses Lesers. */
export const antragGlockenId = (antragId, drole) => "antrag:" + antragId
  + (ANTRAG_ALT_SCHLUESSEL[drole] !== undefined ? ANTRAG_ALT_SCHLUESSEL[drole] : ":p:" + drole);
/** Alle Schlüssel, die diese Demande bei IRGENDEINEM Profil haben kann — für
 *  den Rückzug. Über alle Profile, nicht nur die von heute: ein Recht, das
 *  gestern galt, hat gestern eine Glocke gehängt, und sie überlebt sonst. */
export const antragGlockenIds = (antragId) => ALLE_PROFILE.map((d) => antragGlockenId(antragId, d));

/** Die übrigen Glocken des Kreislaufs (`tausch-entscheiden:<id>`,
 *  `tausch-umsetzen:<id>`, `antrag-entfallen:<id>:dispo`): der Leser, der sie
 *  bisher allein bekam, behält den kurzen Schlüssel. */
export const kreisGlockenId = (basis, drole, altLeser = null) =>
  (drole === altLeser ? String(basis) : basis + ":p:" + drole);
export const kreisGlockenIds = (basis, altLeser = null) =>
  ALLE_PROFILE.map((d) => kreisGlockenId(basis, d, altLeser));

// n°96 : « tout doit être visible par ces Abteilungen (Verwaltung,
// Einsatzplanung, Lohn) » — la VISIBILITÉ est plus large que la décision.
const SICHTBAR_ALLE = ["verwaltung", "einsatzleiter", "lohn", "chefin", "teamleiter", "master"];   /* audit 10.11 Écrans M2 — G40 (Proprietaire 09.11) : « l'Einsatzleitung ne voit EN AUCUN CAS les salaires ». Elle voit qu'un Vorschuss existe (n°96), JAMAIS son montant : carte, corbeille, recherche, boîte de décision et cloche le taisent. */ export const VORSCHUSS_BETRAG_NIE = ["einsatzleiter"]; export const vorschussBetragSichtbar = (drole) => !VORSCHUSS_BETRAG_NIE.includes(String(drole || "")) && (!geldSichtAn("vorschuss") || vorschussBetragRecht(String(drole || "")));   /* LOT J 11.11 : interrupteur geld_sicht.vorschuss EIN → le droit antraege.vorschuss_betrag_sehen décide (docs/schalter/geld-sicht.md) ; AUS → comme avant */
export function sichtbarTyp(drole, typ) {
  return rechtOderStandard("sonder.antraege_alle_sehen", drole, SICHTBAR_ALLE) || kannBearbeiten(drole, typ);   // W4 · 27.10.2026 : `sonder.antraege_alle_sehen`
}

// ------------------------------------------------------------
//  06.09.2026 · S30 — ⑬ LA DEMANDE DE CE SOIR ÉTAIT TOUT EN BAS.
//
//  Le magasin AJOUTE (`[...S.antraege, neu]`, repository.js) : la liste
//  brute est donc dans l'ordre du plus ANCIEN. Trois lectures de ce module
//  la retournaient déjà — `antraegeVon` (la liste du Mitarbeiter, ci-dessous),
//  `papierkorb` (par `deletedAt`) et les `checkins` de l'écran Dispo. UNE ne
//  la retournait pas : celle du DÉCIDEUR (SonstigeAntraegeBereich, `offen` et
//  `erledigt`), c'est-à-dire précisément le panneau dont le n°69 dit qu'il est
//  « l'endroit où l'on vient voir ce qu'il reste à faire ».
//
//  Conséquence mesurée le 05.09 au soir, à l'écran de la Geschäftsführung
//  (S30.confirm.json) : un Vorschuss de 300,00 € déposé à l'instant, annoncé
//  par une cloche, se rangeait DERRIÈRE toutes les demandes des semaines
//  précédentes — et le chip « ⏳ N liegen zu lange », lui, tient déjà la
//  charge de faire remonter ce qui dort. Le neuf n'a personne pour le
//  signaler ; c'est lui qu'on cherche.
//
//  Une seule autorité pour « l'ordre d'une liste de demandes », ici, plutôt
//  qu'un `sort` recopié dans chaque écran — sinon deux listes de la même
//  maison classent le même homme différemment.
// ------------------------------------------------------------
/** Les demandes, la plus RÉCEMMENT déposée en tête. Copie : jamais de tri
 *  en place sur la liste du magasin. */
export function nachEingangAbsteigend(antraege) {
  return [...(antraege || [])].sort((a, b) =>
    String((b && b.createdAt) || "").localeCompare(String((a && a.createdAt) || "")));
}

/** Anträge visibles pour un profil (visibilité n°96 ; décision à part). */
export function antraegeFuer(antraege, drole) {
  return (antraege || []).filter((a) => sichtbarTyp(drole, a.typ));
}

/** 06.09.2026 · décision 37 — LA MÊME LECTURE DE « la Schicht est nommée »
 *  pour les deux portes du Tausch. Le dépôt (`antragFehler`, ci-dessous) et
 *  l'exécution (`tauschUmsetzbarFehler`, timeline.js) jugeaient la même donnée
 *  avec deux sévérités : recopier la condition dans les deux les laisserait
 *  diverger au premier champ ajouté. Une case du plan se désigne par sa
 *  semaine, son bloc et son jour — `pi` et `label` sont du confort d'écran. */
export function schichtBenannt(ref) {
  const r = ref || null;
  return !!(r && r.weekTag && r.block != null && r.tag != null);
}

/** ma-audit-fix-1208 B2 — un Tausch ne vise pas une Schicht déjà passée (jour de Berlin `heute`, "AAAA-MM-JJ").
 *  null = rien à redire (autre type, Schicht sans date, ou pas de `heute`). Pure. */
export const TAUSCH_VERGANGEN_TEXT = "Diese Schicht liegt in der Vergangenheit — ein Tausch ist nicht mehr möglich";
export function tauschVergangenFehler(a, heute) {
  const x = a || {}; const d = String((x.schichtRef && x.schichtRef.datum) || "").slice(0, 10);
  if (x.typ !== "tausch" || !heute || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  return d < String(heute).slice(0, 10) ? TAUSCH_VERGANGEN_TEXT : null;
}

/** null = valide, sinon message d'erreur. `heute` (facultatif, jour de Berlin) : la garde « date passée » du Tausch (B2). */
export function antragFehler(a, { heute = null } = {}) {
  const x = a || {};
  if (!ANTRAG_TYP.includes(x.typ)) return "Art wählen (Tausch/Vorschuss)";
  if (x.typ === "vorschuss") {
    const b = betragZahl(x.betrag);
    // « Un Betrag infini entre dans la chaîne de l'argent » — 02.09.2026,
    // agents (R18/A5-A11). Trois portes gardaient ce champ, aucune ne
    // demandait si le nombre était FINI : `+"1e999"` vaut Infinity, qui est
    // truthy, non-NaN et strictement positif. Il entrait au magasin, puis
    // `vorschussRest` rendait un reste infini et `abzugKappung` écrêtait
    // contre un infini. `Number.isFinite` couvre NaN et l'infini d'un coup.
    if (x.betrag === "" || x.betrag == null || !Number.isFinite(b) || b <= 0)
      return "Betrag angeben";
  }
  // « Le Tausch avec soi-même est accepté et naît kollege » — 02.09.2026,
  // agents (R18/A5, « le Tausch avec soi-même (refusé) »). Personne ne
  // comparait le demandeur et le collègue nommé : la demande naissait dans
  // l'état qui « wartet auf die Zusage des Kollegen », et le collègue attendu
  // ÉTAIT le demandeur. Il se répondait oui à lui-même, l'Einsatzleitung
  // accordait, et le plan recevait un échange où le nom ne change pas de main.
  // Ce motif-là passe AVANT ceux de la décision 37 : il nomme une erreur de
  // sens, pas un champ vide, et il doit se lire tel quel.
  if (x.typ === "tausch" && x.zielMitarbeiterId && x.mitarbeiterId
    && x.zielMitarbeiterId === x.mitarbeiterId)
    return "Ein Tausch mit sich selbst ist kein Tausch — bitte einen Kollegen wählen";
  // ------------------------------------------------------------
  //  06.09.2026 · DÉCISION 37 (S29) — LE DÉPÔT EXIGE GRUND ET SCHICHT.
  //
  //  La porte lisait un OU : un motif SEUL suffisait, et la demande naissait
  //  sans que personne sache quelle case du plan elle vise. Elle mourait plus
  //  loin, à l'accord : `tauschUmsetzbarFehler` (timeline.js) refuse alors
  //  d'écrire quoi que ce soit — « Ohne benannte Schicht… », « Ohne benannten
  //  Kollegen… ». Deux portes de la même maison, deux exigences : celle qui
  //  accepte est en amont, celle qui refuse est en aval, et l'homme apprenait
  //  des jours plus tard que sa demande ne pouvait rien produire.
  //
  //  Proprietaire tranche : le dépôt s'ALIGNE sur l'exécution. Ce qui ne peut pas
  //  s'écrire dans le plan n'entre plus au magasin. Les trois champs de
  //  l'exécution sont donc demandés ici : la Schicht visée (même forme,
  //  `schichtBenannt` — une seule autorité pour les deux portes), le collègue
  //  nommé (le « — egal — » disparaît des deux <select>), et le motif, qui
  //  reste ce que le collègue et l'Einsatzleitung lisent pour décider.
  // ------------------------------------------------------------
  if (x.typ === "tausch") {
    if (!clean(x.grund) || !schichtBenannt(x.schichtRef)) return "Grund und Schicht angeben";
    if (!x.zielMitarbeiterId) return "Ohne benannten Kollegen lässt sich der Tausch nicht eintragen";
    const vergangen = tauschVergangenFehler(x, heute);
    if (vergangen) return vergangen;
  }
  return null;
}

/** Anträge d'un MA (les siens), plus récents d'abord — même autorité d'ordre
 *  que la liste du décideur (⑬) : le demandeur et celui qui décide voient la
 *  même demande à la même place. */
export function antraegeVon(antraege, mitarbeiterId) {
  return nachEingangAbsteigend((antraege || [])
    .filter((a) => a.mitarbeiterId === mitarbeiterId));
}

/** Compteur d'Anträge ouverts (badge Dispo).
 *
 *  « Le badge du décideur compte encore l'ancienne définition de offen —
 *  rechute du n°69 » — 02.09.2026, agents (R18/A9). Le n°69 a renversé la
 *  définition trente lignes plus haut, dans CE fichier : est ouvert tout ce
 *  qui n'est ni abgelehnt, ni abgezogen, ni umgesetzt. Le compteur affiché à
 *  côté du panneau, lui, filtrait encore `status === "beantragt"`, en dur —
 *  quatre états du catalogue (kollege, pruefung, rueckfrage, genehmigt)
 *  attendaient un geste et le badge disait « 0 ». C'est exactement le fait
 *  mesuré en production au n°69 : « SCHICHT-TAUSCH (0 offen) » alors que DEUX
 *  demandes attendaient quelqu'un. Une seule définition, ici comme là. */
export function offeneAnzahl(antraege, drole) {
  return antraegeFuer(antraege, drole).filter((a) => antragOffen(a.status)).length;
}

// ============================================================
//  Check-in → Pünktlichkeit
// ============================================================
/** Construit l'ISO du début planifié d'une Schicht : jour (Date) + « HH:MM »
 *  extrait de l'Uhrzeit « 07:00-15:00 ». null si incomplet. */
export function schichtStartIso(tag, uhrzeit) {
  if (!tag) return null;
  const m = String(uhrzeit || "").match(/(\d{1,2}):(\d{2})/);
  // ============================================================
  //  16.10.2026 · BUGS-947 (S091-5) — « 07:00 » EST SEPT HEURES À BERLIN.
  //
  //  `d.setHours(7, 0)` pose sept heures DANS LE FUSEAU DE L'APPAREIL. Le
  //  plan, lui, écrit « 07:00-15:00 » comme heure de chantier, donc l'heure
  //  murale allemande. Sur un téléphone qui n'est pas à Berlin — un congé à
  //  l'étranger, un appareil mal réglé, le conteneur du CI en UTC — le début
  //  planifié partait de une à plusieurs heures à côté. Et il n'alimente pas
  //  un affichage : `puenktlichkeit` en tire les MINUTES de retard, qui
  //  entrent dans la note du salarié (§2.6). Deux heures de décalage, et un
  //  homme ponctuel est noté « spät » sans une erreur à l'écran.
  //
  //  Le jour se lit sur les champs de CALENDRIER de `tag` — `dayDate`
  //  (l'unique appelant, MaSonstigeAntraege l.37) le construit par
  //  `setDate` local, donc ce sont eux qui portent l'intention — ou sur la
  //  chaîne telle quelle quand c'en est une. Puis l'heure murale est
  //  convertie en instant par le décalage de Berlin CE JOUR-LÀ : il vaut
  //  +01:00 en hiver et +02:00 en été, et le code le nomme au lieu de
  //  l'hériter.
  // ============================================================
  const roh = String(tag == null ? "" : tag).trim();
  const direkt = /^(\d{4})-(\d{2})-(\d{2})/.exec(roh);
  let datum = direkt ? direkt[0].slice(0, 10) : "";
  if (!datum) {
    const d = new Date(tag);
    if (Number.isNaN(d.getTime())) return null;
    datum = isoDay(d);
  }
  if (!datum) return null;
  const ms = berlinWandMs(datum, m ? +m[1] : 7, m ? +m[2] : 0);
  return ms == null ? null : new Date(ms).toISOString();
}

// ------------------------------------------------------------
//  L'heure murale de Berlin → l'instant.
//
//  Il n'existe pas de primitive de la maison pour ce sens-là (`lib/dates.js`
//  sait lire un instant à Berlin, pas en fabriquer un), et `lib/` n'est pas
//  de ce lot. Le procédé est le seul qui soit exact sans table des fuseaux :
//  on devine l'instant en le présumant UTC, on demande à `Intl` l'heure
//  BERLINOISE de cet instant, et l'écart des deux est le décalage. Deux
//  passes, parce que le décalage à appliquer est celui de l'instant VISÉ :
//  le dernier week-end de mars, la première passe répond encore +01:00.
// ------------------------------------------------------------
const BERLIN_TEILE = new Intl.DateTimeFormat("en-CA", { timeZone: BERLIN_TZ, hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

function berlinVersatzMs(ms) {
  const p = {};
  for (const t of BERLIN_TEILE.formatToParts(new Date(ms))) p[t.type] = t.value;
  const alsUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  // Les secondes ne sont pas demandées : on compare des minutes rondes, donc
  // on les retire aussi du côté mesuré, sinon l'écart porte un reste.
  return alsUtc - Math.floor(ms / 60000) * 60000;
}

export function berlinWandMs(tag, stunde = 0, minute = 0) {
  const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag || "").trim());
  if (!g) return null;
  const h = +stunde, min = +minute;
  if (!Number.isFinite(h) || !Number.isFinite(min)) return null;
  const naiv = Date.UTC(+g[1], +g[2] - 1, +g[3], h, min);
  if (!Number.isFinite(naiv)) return null;
  const erst = naiv - berlinVersatzMs(naiv);
  return naiv - berlinVersatzMs(erst);
}

/** Retard d'un check-in vs début planifié : { minuten, stufe }. minuten<0 =
 *  en avance. stufe : puenktlich (≤5) / knapp (≤15) / spaet. */
// 04.11.2026 · AUD-D07-G2-009 — un « vor Ort » 3 h 44 avant le début
// (−224 min) recevait « pünktlich » et une proposition de note +1. Plus tôt
// que la fenêtre d'arrivée, ce n'est pas de la ponctualité : stufe
// « zu_frueh », sans note (le check-in reste écrit, il ne se refuse pas).
export const CHECKIN_FRUEH_MIN = 60;
// AUD-D15-006 (04.11.2026) — « Pünktlichkeit (Check-in) −5 · +1568′ » : 26 h de
// « retard » pour un pointage d'un autre jour que la Schicht. L'écart n'avait
// aucune borne. Au-delà de 12 h (en retard ; trop tôt : « zu_frueh », AUD-D07-G2-009), le pointage n'est pas un
// retard de CETTE Schicht : il garde ses minutes (le Verlauf les dit), mais ne
// propose aucun Notenpunkt (stufe « andere_schicht »). 12 h laisse passer la nuit
// (Schicht 22:00, pointage 00:30 = 150′, retard réel).
export const PUENKTLICH_GRENZE_MIN = 720;
export function puenktlichkeit(checkinIso, startIso) {
  const c = new Date(checkinIso), s = new Date(startIso);
  if (Number.isNaN(c.getTime()) || Number.isNaN(s.getTime())) return { minuten: 0, stufe: "unbekannt" };   // H1 (11.11.2026) : sans heure lisible, la ponctualité est inconnue — pas « pünktlich »
  const minuten = Math.round((c.getTime() - s.getTime()) / 60000);
  if (minuten > PUENKTLICH_GRENZE_MIN) return { minuten, stufe: "andere_schicht" };   // AUD-D15-006
  const stufe = minuten < -CHECKIN_FRUEH_MIN ? "zu_frueh" : minuten <= 5 ? "puenktlich" : minuten <= 15 ? "knapp" : "spaet";
  return { minuten, stufe };
}

export function puenktlichkeitInfo(stufe) {
  switch (stufe) {
    case "spaet": return { label: "verspätet", farbe: "rot", ic: "🔴" };
    case "knapp": return { label: "knapp", farbe: "orange", ic: "🟠" };
    case "zu_frueh": return { label: "zu früh", farbe: "grau", ic: "⚪" };   // AUD-D07-G2-009
    case "andere_schicht": return { label: "anderer Tag — nicht gewertet", farbe: "grau", ic: "⚪" }; case "unbekannt": return { label: "ohne Startzeit — nicht gewertet", farbe: "grau", ic: "⚪" };   // AUD-D15-006 · H1 (11.11.2026)
    case "puenktlich":
    default:      return { label: "pünktlich", farbe: "gruen", ic: "🟢" };
  }
}

/** A-t-on déjà pointé pour cette Zuweisung/Schicht ? */
export function schonEingecheckt(checkins, ref) {
  return (checkins || []).some((c) => c.zuweisungRef === ref);
}

// ============================================================
//  DÉFAUT n°244 — LA SCHICHT ANNULÉE RESTAIT OFFERTE AU MITARBEITER.
//
//  Wortlaut 06.08.2026, verbatim : « lorsque un schicht est storniert ou
//  manuellement gelöscht..tout ce qui concerne le schicht doit etre storniert
//  ou geloscht dans toute l application..MEME CHEZ LES MITARBEITER ».
//
//  Mesuré en production le 18.08, T4-MA-STORNO, KW 34 — trois consommateurs du
//  MÊME fait, trois réponses :
//      Plan ............ refuse   « 🚫 Nicht bestätigbar: Mittwoch »
//      Kraftstoff ...... exclut   (§508/509, n°243)
//      Check-in ........ OFFRE    « 📍 Ich bin vor Ort »   ← 19.08 STORNIERT
//      Schicht-Tausch .. OFFRE    « 19.08.26 · P-TEST17-STORNO · 07:00 »
//  Discriminant net : le 20.08, même Baustelle, jour suivant, `✓ bestätigt`,
//  est offert partout — c'est bien le STATUT qui n'était pas lu, pas la semaine.
//
//  Famille (ii) — UNE VALEUR QUE PERSONNE NE LIT. `weekEinsaetze` ne filtre
//  rien : chaque Einsatz porte son `status` et son `wirk`, et c'est au LECTEUR
//  de trier (woche.js l. 444). Ces deux lecteurs-ci ne triaient pas.
//  C'est le MÊME défaut que le n°184 (« une Schicht annulée gardait ses actions
//  dans la vue du Mitarbeiter ») : le balayage d'alors s'était arrêté à l'écran
//  où on l'avait mesuré, et n'avait pas suivi les deux actes qui vivent dans un
//  autre fichier.
//
//  CE QUE PÈSE LE CHECK-IN : il écrit une PRÉSENCE, et la présence est, de
//  l'aveu du code au n°95, « die Grundlage der LN-Prüfung ». Une présence posée
//  sur un jour que personne ne travaille entre dans la chaîne qui finit en euros.
//
//  CHOIX DE LA RÈGLE — surtout pas `wirk.zaehlt`, et surtout pas une copie du
//  §508/509 : la question posée ici n'est ni « ça compte pour la paie ? » ni
//  « ça engage des frais ? », c'est « QUELQU'UN VA-T-IL SUR PLACE ? ».
//  L'application l'a déjà tranchée sous ce nom exact — `niemandVorOrt` (n°185),
//  qui prévient noir sur blanc que `.zaehlt` rend TRUE pour « Ausfallschicht
//  bezahlt » : la Schicht est payée, mais personne n'y va. Le matériel
//  (`keinMaterialAusgang`) et l'Unterkunft y délèguent déjà ; les actes du
//  Mitarbeiter y délèguent à leur tour. Une seule autorité, un seul verdict.
// ============================================================

/** La Schicht a-t-elle encore lieu ? Seul cas où un acte du Mitarbeiter
 *  (Check-in, Schicht-Tausch) a un objet. Storniert et TOUTE Ausfallschicht —
 *  bezahlt comprise — sont exclues : la paie n'y change rien, personne n'y va.
 *  Une Schicht simplement PAS ENCORE CONFIRMÉE reste offerte : ne pas confirmer
 *  n'est pas annuler, et le n°243 a montré ce que coûte une liste qui se tait. */
export function schichtFindetStatt(e) {
  return !!e && !niemandVorOrt(e.status);
}

// ============================================================
//  11.08 — L'ÉCHANGE DE SCHICHT ÉCRIT DANS LE PLAN.
//
//  Cette règle vivait dans `App.jsx`, à l'intérieur du composant `Dispo`, et
//  elle y était FAUSSE de deux façons — invisible au banc, parce qu'aucun test
//  ne peut monter ce composant :
//
//   ① elle appelait `updateWeek` sans l'avoir en portée → ReferenceError ;
//   ② elle écrivait dans `b.p[pi][tag]` avec `zelle[1]`, la forme SÉRIALISÉE
//      (woche.js), alors qu'en mémoire un bloc porte
//      `pers[pi].perDay[tag] = {funktion, gemeldet, abgerechnet, auto}`.
//
//  Elle vit ici désormais : pure, elle prend la semaine et rend son verdict.
//  L'hôte garde ce que lui seul peut faire — trouver la semaine et l'écrire.
// ============================================================

/** Motifs de refus, nommés — l'appelant les traduit en message. */
export const TAUSCH_REFUS = {
  kein_block: "kein_block",
  keine_zeile: "keine_zeile",
  keine_zelle: "keine_zelle",
  abgerechnet: "abgerechnet",
  // 05.09.2026 · S03 — le repreneur travaille DÉJÀ ce jour-là (voir
  // `schonEingeplantAmTag` plus bas).
  doppelt: "doppelt",
  // R3.3 — la case ne porte plus le demandeur (ligne supprimée, réordonnée,
  // ou redonnée à la main entre la demande et l'écriture).
  anderer: "anderer",
};

/** n°71 — UN REFUS EXIGE SON MOTIF (décision du 09.08), et trois causes
 *  distinctes se cachaient derrière une seule phrase : « Diese Schicht steht
 *  nicht mehr an ihrer Stelle im Plan ». Elle accusait le plan d'avoir bougé
 *  alors que le vrai coupable pouvait être un bloc supprimé, une ligne de
 *  personne disparue, ou un jour vidé — trois situations qu'on ne répare pas
 *  de la même façon. Chacune se nomme. */
export const TAUSCH_REFUS_TEXT = {
  kein_block: "Diese Baustelle steht nicht mehr im Plan dieser Woche",
  keine_zeile: "Diese Personalzeile gibt es im Plan nicht mehr",
  keine_zelle: "An diesem Tag steht die Schicht nicht mehr im Plan",
  // 05.09.2026 · S03 — le motif générique ; l'hôte NOMME l'homme et le
  // chantier quand il les tient (`wer` / `wo` du verdict).
  doppelt: "Dieser Kollege ist an diesem Tag bereits eingeplant",
  anderer: "Auf dieser Schicht steht nicht mehr der Antragsteller — bitte den Plan prüfen",
};

// ============================================================
//  05.09.2026 · S03 — LE MÊME HOMME DEUX FOIS LE MÊME JOUR.
//
//  Terrain S03 (`SZENARIEN-100-TERRAIN.md`) : Ali dépose un Schichttausch
//  pour le jeudi avec Hasan — mais Hasan est DÉJÀ au chantier ce jeudi-là.
//  Le scénario nomme le bord (« la maison doit refuser ou alerter ») et sa
//  signature d'échec (« Hasan planifié deux fois le même jeudi »).
//
//  Or `tauschImPlan` écrivait le nom sans regarder ailleurs dans la semaine.
//  Le plan, lui, SAIT le dire : `App.jsx` allume depuis longtemps la puce
//  ambre « Doppel: 2× · Am selben Tag mehrfach eingeplant » (dayCount).
//  C'est la famille de défaut du n°191 retournée : la règle existe et
//  s'affiche, mais AUCUNE porte ne la consulte au moment où le fait arrive
//  — l'échange s'inscrivait, et l'homme devenait doublé en silence. Un
//  avertissement qui n'arrête rien n'est pas une règle : c'est une décoration.
//
//  La question se pose donc ICI, en logique pure, sur la semaine entière :
//  un Tausch traverse les Baustellen, et un homme n'est pas moins doublé
//  parce que son deuxième chantier est dans un autre Kasten.
//
//  Ce que cette porte NE fait PAS, et il faut le lire :
//   · elle ne juge que le JOUR, jamais les horaires — deux Schichten qui ne
//     se chevauchent pas restent un doublon, parce que c'est ainsi que le
//     plan le dit déjà à l'écran (`dayCount`) et qu'une règle d'horaires
//     inventée ici contredirait la puce ;
//   · une Schicht où PERSONNE ne va (Storniert, Ausfall) n'occupe pas
//     l'homme — même autorité que partout ailleurs, `niemandVorOrt` ;
//   · la case qu'on échange est sautée : s'y retrouver soi-même n'est pas
//     un doublon (cas ⑨ du banc — déjà décompté sur le même collègue).
// ============================================================
/**
 * Le repreneur travaille-t-il déjà ce jour-là, ailleurs dans la semaine ?
 *  `ref` : { block, pi, tag } — la case visée, sautée par la recherche.
 *  → le nom du chantier qui l'occupe déjà, sinon "".
 */
export function schonEingeplantAmTag(week, ref, name, maId = "") {   // `maId` : deux personnes du même nom ne se prennent pas leurs Schichten (la case sans maId reste jugée au nom)
  const r = ref || {};
  const gesucht = clean(name);
  if (!gesucht) return "";
  const bloecke = (week && week.blocks) || [];
  for (let bi = 0; bi < bloecke.length; bi++) {
    const b = bloecke[bi];
    if (!b) continue;
    const D = ((b.days || [])[r.tag]) || {};
    const titel = (b.titles || [])[r.tag];
    // Même porte que `weekEinsaetze` : un jour sans horaire, sans client,
    // sans n° et sans titre n'est pas une Schicht — personne n'y est.
    if (!(tagGeplant(D) || titel)) continue;
    if (niemandVorOrt(D.status)) continue;
    const zeilen = b.pers || [];
    for (let pi = 0; pi < zeilen.length; pi++) {
      if (bi === r.block && pi === r.pi) continue;   // la case qu'on échange
      const zelle = ((zeilen[pi] || {}).perDay || {})[r.tag];
      if (!zelle) continue;
      // `weekEinsaetze` : name = abgerechnet || gemeldet. La même règle ici,
      // sinon un homme décompté sous un autre nom passerait au travers.
      const wer = effektiveZelle(zelle);
      if (wer.name && istMeineZelle(wer, maId, gesucht))
        return titel || (b.titles || []).find(Boolean) || "—";
    }
  }
  return "";
}

/**
 * Applique un échange sur la semaine DONNÉE (mutée sur place, comme le
 * brouillon d'`updateWeek`). Ne décide rien d'autre : le droit d'échanger a
 * été tranché en amont.
 *
 *  `ref`  : { block, pi, tag } — la place exacte dans le plan
 *  `name` : le collègue qui reprend la Schicht
 *  `wer`  : R3.3 — { maId } du repreneur, et { vonName, vonMaId } du demandeur
 *           (facultatif ; quand il est là, la case doit encore le porter)
 *  → { ok: true } | { ok: false, grund, wer? }
 */
export function tauschImPlan(week, ref, name, wer = null) {
  const r = ref || {};
  const b = ((week && week.blocks) || [])[r.block];
  if (!b) return { ok: false, grund: TAUSCH_REFUS.kein_block };
  const zeile = (b.pers || [])[r.pi];
  if (!zeile || !zeile.perDay) return { ok: false, grund: TAUSCH_REFUS.keine_zeile };
  const zelle = zeile.perDay[r.tag];
  if (!zelle) return { ok: false, grund: TAUSCH_REFUS.keine_zelle };
  // `abgerechnet` prime sur `gemeldet` partout (weekEinsaetze : name = ab || gm).
  // Écrire le seul `gemeldet` sur une Schicht déjà décomptée produirait un
  // échange INVISIBLE : accordé, écrit, sans effet à l'écran. On refuse.
  const ab = String(zelle.abgerechnet || "").trim();
  // 16.10.2026 · BUGS-947 (S091-6) — LE NOM SE COMPARE COMME PARTOUT AILLEURS.
  //
  //  `ab !== name` est une comparaison à l'octet, pendant que le doublon juste
  //  en dessous passe par `schonEingeplantAmTag`, qui lit par `gleicherName`.
  //  Deux autorités pour une seule question : « ce nom désigne-t-il le même
  //  homme ? ». Un espace surnuméraire dans la cellule `abgerechnet` — champ
  //  libre à datalist — refusait donc un échange EN FAVEUR de celui qui le
  //  porte déjà, avec le motif « déjà décompté » et son propre nom en face.
  if (ab && !gleicherName(ab, name)) return { ok: false, grund: TAUSCH_REFUS.abgerechnet, wer: ab };
  // 05.09.2026 · S03 — LE DOUBLON S'ARRÊTE AVANT L'ÉCRITURE, pas après.
  // Le verdict se prend sur un double du plan (App.jsx) : refuser ici, c'est
  // refuser sans avoir rien touché.
  const schonWo = schonEingeplantAmTag(week, r, name, wer && wer.maId);
  if (schonWo) return { ok: false, grund: TAUSCH_REFUS.doppelt,
    wer: clean(name), wo: schonWo };
  // Seul le NOM change de main. La fonction reste celle du poste, pas celle
  // de la personne.
  const vorher = String(zelle.gemeldet || "").trim();
  const W = wer || {};
  if (W.vonName || W.vonMaId) {
    const zellId = clean(zelle.maId);
    const traegt = zellId && W.vonMaId ? zellId === clean(W.vonMaId)
      : !!vorher && gleicherName(vorher, W.vonName || "");
    if (!traegt) return { ok: false, grund: TAUSCH_REFUS.anderer, wer: vorher };
  }
  zelle.gemeldet = name;
  // R3.3 : le nom ET l'identifiant changent de main ensemble (comme
  // `namensPatch`) — sinon la case montrait le repreneur et chaque lecteur
  // par identifiant (cloches, certificats, Unterkunft) voyait encore le demandeur.
  // Sans identifiant fourni, l'ancien tombe : la case se lit alors par le nom.
  if (wer) zelle.maId = clean(W.maId) || "";
  else if (zelle.maId && !gleicherName(vorher, name)) zelle.maId = "";
  // n°70 : l'appelant doit pouvoir reporter la Zusage du nouveau porteur en
  // confirmation — il lui faut donc l'EMPREINTE de la Schicht, telle que le
  // plan la voit. La construire ailleurs, à partir du `schichtRef` figé au
  // moment de la demande, produirait une empreinte qui ne correspond pas et
  // une confirmation née « geändert » : présente, et sans effet.
  const D = ((b.days || [])[r.tag]) || {};
  return { ok: true, vorher,
    snap: { d: r.datum || "", u: D.uhrzeit || "", b: (b.titles || [])[r.tag] || (b.titles || []).find(Boolean) || "",
      t: D.tp || "", f: zelle.funktion || "" } };
}

// ============================================================
//  05.09.2026 · DÉCISION 15 (Proprietaire, matin, ~05 h 40) — L'ANTRAG QUI
//  CHEVAUCHE UNE ABSENCE DÉJÀ EN VIGUEUR N'EST NI ACCORDÉ NI REFUSÉ :
//  IL RETOURNE À L'HOMME.
//
//  MESURÉ (S25, 05.09) : Barbu dépose 14.–18.09, on l'accorde ; il dépose
//  17.–19.09, on l'accorde AUSSI. L'invariant de fond tenait — `genommen`
//  reste à 11, jamais 16 : la maison ne débite pas deux fois le même jour —
//  mais l'écran affichait DEUX lignes vertes pour une seule absence et le
//  Mitarbeiter recevait « ✅ genehmigt » dans sa langue.
//
//  La première réparation (05.09, matin) REFUSAIT l'accord, sèchement. Le
//  correcteur de S36 avait justement rendu la question à Proprietaire — « refuser
//  avec motif ? avertir et laisser passer ? renvoyer en Rückfrage ? »
//  (36.fix.json, offen ②) — et il a tranché, DÉCISION 15 :
//  « Rückfrage : décision suspendue, l'homme est interrogé. »
//
//  POURQUOI CE N'EST PAS UN REFUS. La demande peut être parfaitement
//  légitime : le premier congé sera peut-être storniert, ou l'homme s'est
//  trompé de trois jours. Un refus le laisse sans issue (il faut redéposer) ;
//  la Rückfrage garde la demande VIVANTE, nomme la période en conflit, et
//  rend la parole à celui qui l'a écrite. C'est exactement ce que le module
//  fait déjà pour ses propres demandes (`ANTRAG_STATUS` porte `rueckfrage`
//  depuis le §7, et `antragBearbeiten` y exige une question écrite).
//
//  CE QU'ELLE NE JUGE PAS :
//   · une décision AUTRE que l'accord (refus, mise en examen, storno) — elle
//     ne crée aucune seconde absence, elle passe ;
//   · une demande simplement OUVERTE en face (personne n'a tranché) — deux
//     demandes qui se suspendraient l'une l'autre ne seraient plus
//     tranchables ni l'une ni l'autre. Seule une absence EN VIGUEUR
//     (`konflikt.inKraft`) suspend.
//  Et le doute ne suspend jamais : sans conflit lu, la décision suit son cours.
// ============================================================
/** Le mot fixe de la Rückfrage, rendu par `tt()` chez le lecteur. La PÉRIODE
 *  en conflit se pose à côté par l'appelant (`ueberschneidungZeitraum`) : un
 *  gabarit ne se traduit pas. */
export const RUECKFRAGE_UEBERSCHNEIDUNG =
  "Diese Tage sind schon erfasst — bitte melde dich: welcher Zeitraum gilt?";

/**
 * Le verdict d'une décision d'Antrag face à ce que le calendrier porte déjà.
 *   `zielStatus` : le statut que le décideur veut poser ;
 *   `konflikt`   : ce que rend `abwesenheitUeberschneidung`, ou null.
 * → null (rien à suspendre) | { status: "rueckfrage" }.
 * Jamais un refus : la décision 15 ne connaît que la suspension.
 */
export function ueberschneidungVerdikt(zielStatus, konflikt) {
  if (String(zielStatus || "") !== "genehmigt") return null;
  if (!konflikt || !konflikt.inKraft) return null;
  return { status: "rueckfrage" };
}

// ------------------------------------------------------------
//  R3.3 — LE « VOR ORT » SE DIT LE JOUR MÊME. Le bouton s'offrait pour toutes
//  les Schichten de la semaine : un clic du lundi sur la Schicht du vendredi
//  rendait « pünktlich » (−5 700 minutes) et faisait disparaître le bouton du
//  vendredi ; un clic sur un jour passé fabriquait un retard de plusieurs
//  jours dans la note. Le jour se lit à Berlin.
// ------------------------------------------------------------
export const CHECKIN_NUR_HEUTE = "Check-in nur am Tag der Schicht";
export function checkinTagFehler(schichtTag, heute = new Date(), zeit = null) {   // 11.11.2026 · X3 : `zeit` = { von, bis } de la Schicht — celle de la VEILLE qui passe minuit et n'est pas finie pointe encore (voir `nachtLaeuftNoch`, fin de fichier)
  const t = schichtTag instanceof Date ? isoDay(schichtTag) : String(schichtTag || "").slice(0, 10);
  const h = berlinTag(heute);
  if (!t || !h) return "";
  return t === h || nachtLaeuftNoch(t, h, heute, zeit) ? "" : CHECKIN_NUR_HEUTE;
}

// ============================================================
//  07.11.2026 · TEAM-CHAT T2-a ÉTAPE 3 (v31) — ce que le formulaire Antrag
//  MONTRE, sans rien décider. Fonctions pures : le modal (App.jsx
//  AntragModal) les lit, sa logique d'envoi ne change pas.
//  · antragZiel : « Kommt an » se lit dans LA table de routage
//    (einreichenAbteilungLabel, MJ-D1) ; « Entscheidet » dans
//    ENTSCHEID_RECHT — les profils PAR DÉFAUT du droit nommé (la Matrix
//    peut les changer : le serveur reste juge, c15-e21).
//  · antragSpanne : jours civils et jours ouvrés (lun–ven) de von→bis.
//    11.11.2026 (P005-01) : les Feiertage SONT retirés, comme le fait le
//    compte du Urlaubskonto (abwesenheit, R3.2 ⑥) — un seul chiffre partout.
// ============================================================
const ANTRAG_EINREICHEN_ART = { sonstige: "sonstiges", tausch: "schicht_tausch" };
export function antragZiel(typ) {
  const t = String(typ || "");
  const r = entscheidRecht(t); const kandidaten = [...new Set([...(r ? r[1] : []), ...ALLE_PROFILE])];   // audit 10.11 : qui décide VRAIMENT — le droit (kannBearbeiten, role_permissions) ET, pour Urlaub/Krank, la porte d'écriture `abwesenheit` (le Teamleiter l'a perdue le 24.10) ; Teamleiter compris là où il décide
  return { kommtAn: einreichenAbteilungLabel(ANTRAG_EINREICHEN_ART[t] || t), entscheiden: t === "abwesend" ? antragZiel("urlaub").entscheiden.filter((d) => antragEntscheidetWirklich(d, "krank")) : r ? kandidaten.filter((d) => antragEntscheidetWirklich(d, t)) : [] };   // 075-2 (11.11.2026) : « abwesend » = motif masqué par le serveur — ceux qui décident Urlaub ET Krank, pour ne pas le trahir
} /** Ce profil décide-t-il vraiment ce type ? Le droit, et pour Urlaub/Krank l'écriture des absences (la même règle que le bouton, App.jsx darfEntscheiden). */ export function antragEntscheidetWirklich(drole, typ) { return kannBearbeiten(drole, typ) && ((typ === "tausch" || typ === "vorschuss") || darfSchreiben("abwesenheit", drole, schreibRechteAktuell())); } /** « Geschäftsführung, Teamleiter oder Administrator » — les décideurs réels, dans les mots des profils. */ export function antragEntscheiderWort(typ) { const n = antragZiel(typ).entscheiden.map((d) => DROLE_LABEL[d] || d); return n.length <= 1 ? (n[0] || "") : n.slice(0, -1).join(", ") + " oder " + n[n.length - 1]; }
const isoTag = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
/** Index du jour de semaine, LUNDI = 0 (comme DAYS_S), ou -1 si la date ne se lit pas. */
export function antragWochentag(iso) {
  const d = isoTag(iso);
  return d ? (d.getUTCDay() + 6) % 7 : -1;
}
/** { tage, arbeitstage } de von à bis (bis vide = un jour), ou null si rien ne se compte. */
export function antragSpanne(von, bis, feiertage = null) {   // 11.11.2026 · P005-01 : un férié lun–ven n'est pas un Arbeitstag — `feiertage` = liste ISO de la maison (feiertageZeitraum) ; à défaut, les fériés fédéraux
  const a = isoTag(von), b = isoTag(bis || von);
  if (!a || !b || b < a) return null;
  let tage = 0, arbeitstage = 0; const frei = antragFeiertage(feiertage, a, b);
  for (let d = new Date(a); d <= b && tage < 1000; d.setUTCDate(d.getUTCDate() + 1)) {
    tage++;
    if (d.getUTCDay() % 6 !== 0 && !frei.has(d.toISOString().slice(0, 10))) arbeitstage++;
  }
  return { tage, arbeitstage };
}
/** Le mot précis du bouton d'envoi, par type (v31). Type inconnu → « Senden ». */
export const ANTRAG_SENDEN = Object.freeze({
  urlaub: "Urlaub beantragen", krank: "Krankmeldung senden", gespraech: "Gespräch anfragen",
  sonstige: "Antrag senden", vorschuss: "Vorschuss beantragen", tausch: "Tausch anfragen",
});

// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA (relecture C.rel-k4) — LA CLÉ DU CHECK-IN, UNE FOIS.
//  `<KW>:<block>:<tag>:<maId>` : l'onglet Anträge (MaSonstigeAntraege) et le
//  héros de Heute (maHeute) l'appellent tous deux ; elle ne se construit plus
//  en double, et un banc garde son ordre.
// ============================================================
export function checkinRef(week, e, maId) {
  return `${week && week.tag}:${e && e.block}:${e && e.tag}:${maId}`;
}


// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — trois aides pures, posées EN FIN de
//  fichier (des bancs citent les lignes du dessus par leur numéro).
// ============================================================
/** P005-01 — les fériés que `antragSpanne` retire : la liste passée (ISO,
 *  celle de la maison) ; sinon les fériés fédéraux des années de von→bis.
 *  Le formulaire et « Gesendet » disent ainsi le chiffre que le compte débite. */
function antragFeiertage(feiertage, a, b) {
  if (Array.isArray(feiertage)) return new Set(feiertage.map((x) => String(x == null ? "" : x).slice(0, 10)));
  const out = new Set();
  for (let j = a.getUTCFullYear(); j <= b.getUTCFullYear() && j - a.getUTCFullYear() < 5; j++)
    for (const f of deutscheFeiertage(j)) out.add(f);
  return out;
}

/** X3 — « HH:MM » ou « HH.MM » → minutes, ou null. */
const hmMinuten = (x) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(x == null ? "" : x).trim()); return m ? +m[1] * 60 + +m[2] : null; };
/** X3 — la Schicht du jour `t` court-elle encore à l'instant `heute` (jour de
 *  Berlin `h`) ? Seulement si elle a commencé LA VEILLE, passe minuit
 *  (fin ≤ début) et n'est pas finie. Sans horaire lisible : non. */
function nachtLaeuftNoch(t, h, heute, zeit) {
  if (!zeit || berlinTagPlus(t, 1) !== h) return false;
  const v = hmMinuten(zeit.von), b0 = hmMinuten(zeit.bis);
  if (v == null || b0 == null) return false;
  const b = b0 % 1440, jetzt = berlinTeile(heute);
  if (b > v || !jetzt) return false;                       // Schicht de jour : finie hier
  return jetzt.stunde * 60 + jetzt.minute < b;
}

/** F15 — le NOM sous lequel `maId` est planifié dans cette Schicht (bloc,
 *  jour) : la cellule qui porte son identifiant, gemeldet (`maId`) ou
 *  abgerechnet (`abMaId`). "" si le plan ne le connaît pas par identifiant.
 *  Un Antrag Urlaub/Krank ne porte que `name` : c'est par ce nom que la
 *  porte du check-in retrouve l'absence accordée. */
export function checkinPlanName(week, ort, maId) {
  const id = clean(maId);
  const block = week && ort && Array.isArray(week.blocks) ? week.blocks[ort.block] : null;
  if (!id || !block || !Array.isArray(block.pers)) return "";
  for (const p of block.pers) {
    const z = (p && Array.isArray(p.perDay) && p.perDay[ort.tag]) || null;
    if (!z) continue;
    if (clean(z.abMaId) === id && clean(z.abgerechnet)) return clean(z.abgerechnet);
    if (clean(z.maId) === id && clean(z.gemeldet)) return clean(z.gemeldet);
  }
  return "";
}

/** H1 — le mot d'un pointage dans la cloche de correction : « +12′ », « pünktlich », ou « ohne Startzeit » quand rien n'a pu être mesuré. */
/** MA-3 23.12 : « 549′ » liest niemand → « 9 Std. 9 Min. ». */
export function dauerWort(min) { const m = Math.round(Math.abs(Number(min) || 0)), h = Math.floor(m / 60); return [h ? `${h} Std.` : "", m % 60 || !h ? `${m % 60} Min.` : ""].filter(Boolean).join(" "); }
// A4 (audit komm, repris par M1.ba-09 11.11) : « zu früh » et « anderer Tag » ont leur mot — la cloche disait « pünktlich » / « +600′ ».
export const checkinWort = (minuten, stufe) => (stufe === "unbekannt" ? "ohne Startzeit" : stufe === "zu_frueh" ? `${dauerWort(minuten)} zu früh`
  : stufe === "andere_schicht" ? "anderer Tag" : minuten > 0 ? `${dauerWort(minuten)} zu spät` : "pünktlich");

/** P095-Q1 (11.11.2026) — les ANCIENS « tausch » / « vorschuss » restés dans state:antraege (le formulaire les y
 *  écrivait avant le module Tausch/Vorschuss ; la liste héritée les exclut, `siehtAltAntrag`). Ceux que ce profil a
 *  le droit de voir (`sichtbarTyp`, comme les cartes vivantes), non archivés, le plus récent d'abord. Lecture seule. */
export function altTauschVorschuss(antraege, drole) {
  if (!drole) return [];
  return (Array.isArray(antraege) ? antraege : [])
    .filter((a) => a && a.id && !a.deletedAt && (a.typ === "tausch" || a.typ === "vorschuss") && sichtbarTyp(drole, a.typ))
    .sort((a, b) => String(b.erstellt || "").localeCompare(String(a.erstellt || "")));
}

// ============================================================
//  P055-F1 (11.11.2026, parcours 055) — « ANTRÄGE ENTSCHEIDEN » COMPTE CE
//  QUE LE PROFIL DÉCIDE.
//  Le compteur de la Lage et la pastille du menu lisaient state:antraege
//  filtré par « voir » : la Lohnbuchhaltung y voyait une Krankmeldung qu'elle
//  ne peut pas trancher, et le Vorschuss qui l'attend (state:sonstige_antraege)
//  n'était compté nulle part. Ici, les deux magasins, filtrés par « décider »
//  (`kannBearbeiten`) et par « personne n'a encore tranché ». Fonction pure ;
//  l'appel dans App.jsx (l. 4334 / 5683 / 4624) appartient à son propriétaire.
// ============================================================
export function antraegeZuEntscheiden({ antraege, sonstige, drole } = {}) {
  const zaehlt = (a, wartet) => !!a && !a.deletedAt && wartet(a.status) && kannBearbeiten(drole, a.typ);
  return (Array.isArray(antraege) ? antraege : []).filter((a) => zaehlt(a, abwesenheitUnentschieden)).length
    + (Array.isArray(sonstige) ? sonstige : []).filter((a) => zaehlt(a, antragWartetAufEntscheidung)).length;
}

// ============================================================
//  12.11.2026 · M1.ba-01 (faute terrain trouvée par M1.ba-03b) — « MEINE VORSCHÜSSE » DIT CE QUI EST RETENU, ET QUAND.
//  Après une coupe partielle, la liste du Mitarbeiter disait « 300,00 € genehmigt » ; la cloche du même geste disait
//  « 226,81 € … verrechnet. Offen bleiben 73,19 € ». Une ligne, bâtie sur `abzugStand` (la règle de la Verwaltung et du
//  Lohn) : chaque coupe avec son mois, puis le reste et son échéance. Aucun chiffre ne change. Banc ba01-vorschuss-abzug-sichtbar.
// ============================================================
const monatKurz = (m) => { const x = /^(\d{4})-(\d{2})/.exec(String(m || "")); return x ? `${x[2]}.${x[1]}` : ""; };
const tagDe = (d) => { const x = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || "")); return x ? `${x[3]}.${x[2]}.${x[1]}` : ""; };
export function vorschussAbzugText(antrag, heute = new Date(), t = (w) => w) {   // `t` : la traduction des MOTS (tt chez l'écran) — ici, aucune i18n
  const st = abzugStand(antrag, heute);
  const abzuege = (Array.isArray(antrag && antrag.abzuege) ? antrag.abzuege : []).filter((z) => z && +z.betrag > 0);
  if (!st || !abzuege.length) return null;
  const teile = abzuege.map((z) => `${euro(+z.betrag)} ${t("abgezogen")}${monatKurz(z.monat) ? ` (${monatKurz(z.monat)})` : ""}`);
  if (st.rest > 0) teile.push(`${euro(st.rest)} ${t("offen")}${st.faellig ? ` — ${t("fällig")} ${tagDe(st.faellig)}` : ""}`);
  return teile.join(" · ");
}

// ============================================================
//  GF-25 (train 42) · « LE TEAMLEITER NE DÉCIDE AUCUN ANTRAG »
//  — INTERRUPTEUR AUS `read_from["antraege:gespraech_teamleiter"] = "an"`.
//
//  EN FIN DE FICHIER À DESSEIN : les numéros de lignes de ce fichier sont cités
//  dans des docs et des bancs (logic.js:325, :386, :565, :949 …) ; rien n'est
//  inséré plus haut, l'import de schalterAn tient sur une ligne existante.
//
//   · AUS (défaut — carte vide, aucune entrée) : ENTSCHEID_RECHT tel quel. Le
//     Teamleiter décide encore Gespräch et Sonstiges, comme la prod aujourd'hui.
//     RIEN NE BOUGE tant que la clé n'est pas posée.
//   · EIN : le STANDARD de `gespraech` et de `sonstige` perd "teamleiter"
//     (maquette kommunikation/p/team-app.html:1864 : « Urlaub, Mitarbeiter-
//     gespräch et Sonstiges → Geschäftsführung ou Administrator » ; DECISIONS-
//     1111.md:13 : l'ordre du 24.10, le plus récent, prime sur S30).
//
//  Le DROIT NOMMÉ ne change JAMAIS : `sonder.antrag_sonstige` des deux côtés.
//  Un Teamleiter à qui la Matrix donne ce droit garde la main sous EIN comme
//  sous AUS (règle de la maison : aucun droit retiré sans interrupteur AUS ;
//  le serveur reste juge, c15-e21).
//
//  SOURCE UNIQUE : cette table. `antragZiel` / `antragEntscheiderWort` / le
//  modal / App.jsx la lisent ici. `chat/einreichenZiel.js` ne dit QUE le fil
//  d'arrivée d'une demande (« recevoir n'est pas décider », décision du 09.11)
//  et ne bouge pas. Banc : __tests__/gf25-gespraech-teamleiter-schalter.test.js
// ============================================================
export const GESPRAECH_TEAMLEITER_SCHALTER = "antraege:gespraech_teamleiter";
const OHNE_TEAMLEITER = (eintrag) => [eintrag[0], eintrag[1].filter((d) => d !== "teamleiter")];
const ENTSCHEID_RECHT_EIN = { ...ENTSCHEID_RECHT, sonstige: OHNE_TEAMLEITER(ENTSCHEID_RECHT.sonstige), gespraech: OHNE_TEAMLEITER(ENTSCHEID_RECHT.gespraech) };
/** [droit nommé, profils par défaut] de ce type, selon l'interrupteur ; undefined si le type est inconnu. */
export function entscheidRecht(typ) { return (schalterAn(GESPRAECH_TEAMLEITER_SCHALTER) ? ENTSCHEID_RECHT_EIN : ENTSCHEID_RECHT)[typ]; }

// NUIT 21.11.2026 · M8.fuhrpark · R10 (réécriture n°6, « Zeiten bestreiten ») — les cloches EN PLUS d'une Ist contestée
// (`payload.glockeAuch`, posé par zeitMeldung/logic.js reklamationPayload) : le Sakra qui l'a saisie (`ma:<id>`) ou
// l'Einsatzleitung. Lu par App.jsx (submit, bloc des cloches). Seulement une `reklamation`, seulement sous la clé neuve
// zeit:ist_bestreiten_1121 (=== "an", try/catch → AUS = rien), seulement ces deux formes d'adresse, au plus deux.
export const ANTRAG_GLOCKE_AUCH_SCHALTER = "zeit:ist_bestreiten_1121";
export function antragGlockeAuch(typ, payload) {
  try {
    if (typ !== "reklamation" || schalterAn(ANTRAG_GLOCKE_AUCH_SCHALTER) !== true) return [];
    const l = payload && Array.isArray(payload.glockeAuch) ? payload.glockeAuch : [];
    return l.filter((x) => /^(ma:[\w-]{1,64}|dispo:einsatzleiter)$/.test(String(x))).slice(0, 2);
  } catch { return []; }
}

// ============================================================
//  M9 L5 (30.11.2026) — reste du lot P2 : LE JOUR DE BERLIN dans `berlinTag` (l.152) et `abzugStand` (l.223).
//  En fin de fichier à dessein : les numéros de ligne de ce fichier sont cités ailleurs.
//  · (relecture M3 : `instantOhneZoneUtc` retiré, l.153/172 reviennent à la base) un instant écrit SANS fuseau (« 2026-11-15T23:30:00 », « 2026-11-15 23:30:00 ») se lit en
//    UTC, comme la session du serveur (`timestamptz`) et comme `instantTag` (kraftstoff/belegStellvertretend.js:43).
//    Hier, `new Date()` le lisait à l'heure du NAVIGATEUR : à Berlin, une heure (deux l'été) trop tôt. Un jour seul,
//    un instant qui nomme son fuseau et un illisible passent tels quels.
//  · `heuteBerlinTag` : le jour de Berlin de « heute » pour `abzugStand` (« ueberfaellig » = le 15 dû est passé À
//    BERLIN). Une Date ou un instant → son jour de Berlin ; un jour seul → inchangé ; un illisible → "" (rien n'est
//    « en retard » sur une date qu'on ne lit pas, comme hier pour une Date invalide).
//  Aucune règle du Vorschuss ne bouge : ni seuil, ni montant, ni échéance. Bancs src/__tests__/l5/.
// ============================================================
function heuteBerlinTag(heute) {
  const s = heute instanceof Date ? "" : String(heute == null ? "" : heute).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return berlinTag(heute) || "";
}

// ============================================================
//  M3 vague 3 · F1 point 5 (30.11.2026) · L5 — LA CIBLE `ma:` D'antragGlockeAuch SE RETIRE AVEC LA DEMANDE.
//  App.jsx (submit) pose aussi « Neu: Stunden-Reklamation » chez `payload.glockeAuch` (le Sakra qui a saisi l'Ist,
//  `ma:<id>`) sous l'id `antrag:<id>:p:<maId>` (antragGlockenId(antragId, an.split(":")[1])). Le retrait
//  (antragGlockenIds) ne couvre que ALLE_PROFILE : cette cloche restait chez le Mitarbeiter après le retrait ou la
//  décision. Les ids des cibles `ma:` que la demande PORTE, sans l'interrupteur (une cloche posée sous AN se retire
//  même la clé éteinte) ; `dispo:einsatzleiter` est déjà dans ALLE_PROFILE. Pure. En fin de fichier : les numéros de
//  ligne de ce fichier sont cités ailleurs.
// ============================================================
export function antragGlockeAuchIds(antrag, id = clean(antrag && antrag.id).split(":")[0]) {
  const l = antrag && Array.isArray(antrag.glockeAuch) ? antrag.glockeAuch : [];
  if (!clean(id)) return [];
  return [...new Set(l.map(String).filter((x) => /^ma:[\w-]{1,64}$/.test(x)).map((x) => antragGlockenId(id, x.split(":")[1])))];
}
/** Toutes les clés des cloches « Neu: … » d'une demande : chaque profil, et les cibles `ma:` qu'elle porte. */
export const antragGlockenIdsMitAuch = (antrag, id = clean(antrag && antrag.id).split(":")[0]) =>
  (id ? [...antragGlockenIds(id), ...antragGlockeAuchIds(antrag, id)] : []);
