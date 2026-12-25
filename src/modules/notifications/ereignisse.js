// ============================================================
//  Notifications événementielles du planning — logique pure
//  (trous A1 + A3 de docs/LACUNES-CONFIRMEES.md). Construit les payloads
//  de la cloche à partir d'événements du Baustellenkasten :
//    A1 — un Schicht bascule storniert / Ausfall → « Baustelle storniert »
//         au SEUL Mitarbeiter planifié (an:'ma:<id>'), jamais en diffusion.
//    A3 — l'Einsatzleiter planifie du matériel → « Material geplant » au
//         SEUL profil Materialwirtschaft (an:'dispo:material').
//  Aucune I/O : renvoie des payloads que notificationsRepository.sende émet.
//  Testable sans React.
//
//  03.09.2026 — deux familles s'ajoutent en bas de fichier, l'en-tête ne
//  s'efface pas :
//    Q21 (Proprietaire tranche) — `rechtEntzogenNotif` : « Recht geändert » à
//         l'adresse d'un COMPTE (an:'konto:<id>', la cinquième forme posée
//         dans logic.js). Appelée par saveRollen (agent app-jsx).
//    Renvoi #13 — `aufgabeGeloeschtNotif` : la suppression d'une Aufgabe
//         déléguée prévient enfin son `zugewiesenVon`. À appeler par
//         koordination/repository.js (todoLoeschen).
// ============================================================
import { statusWirkung } from "../../lib/lohn.js";
import { DROLE_LABEL } from "../../lib/roles.js"; import { clean } from "../../lib/format.js"; import { anzeigeTag } from "../../lib/dates.js";   // AUDIT A3 (30.11) : la Frist d'une cloche s'écrit à l'allemande (« 05.12.2026 »), le jour reste celui des 10 premiers caractères
// Q21 (03.09.2026) — l'adresse d'un COMPTE se fabrique en UN seul endroit
// (logic.js), sinon la cloche et son émetteur finiraient par ne plus écrire
// le même préfixe : une notification adressée à personne, sans un bruit.
import { kontoAdresse } from "./logic.js"; import { aufgabeZugewiesenId } from "./aufgabeZugewiesenId.js"; import { aufgabeGeloeschtZiel } from "./aufgabeGeloeschtZiel.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // A7 ; L8 v2 (30.11) : aufgabeGeloeschtZiel

// A1 — statuts « la Baustelle n'a plus lieu » (Wortlaut §3 : storniert +
// les trois variantes Ausfallschicht). Le Mitarbeiter planifié est prévenu.
export const STORNO_STATUS = [
  "Storniert", "Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt",
];
export const istStornoStatus = (st) => STORNO_STATUS.includes(clean(st));

/** Libellé lisible du statut d'annulation (réutilise statusWirkung). */
export function stornoLabel(status) {
  const w = statusWirkung(status);
  return w.label || clean(status) || "Storniert";
}

// ============================================================
//  RETEST n°234 · DÉFAUT — LA FAMILLE AVAIT UNE PORTE D'ENTRÉE,
//  PAS UN ÉTAT.
//
//  Mesuré en production le 17.08 sur P-TEST48-ZUSCHLAG (So 23.08.26),
//  Mitarbeiter T14-MA-B, deux gestes de suite dans le même Kasten :
//
//    1. geplant → Ausfallschicht BEZAHLT
//       « Grund für diesen Status? » s'ouvre, le motif est saisi, et la
//       cloche du Mitarbeiter reçoit, à la seconde :
//         « P-TEST48-ZUSCHLAG — Ausfall · bezahlt. Dieser Einsatz findet
//           nicht statt. Grund: P-n234 A … »
//
//    2. Ausfallschicht bezahlt → Ausfallschicht UNBEZAHLT
//       AUCUN dialogue. AUCUNE notification. Badge inchangé (11).
//       Deux minutes plus tard, sa cloche disait encore « bezahlt »
//       pendant que son propre plan affichait AUSFALL · UNBEZAHLT.
//
//  C'est la transition qui lui RETIRE sa paie : la seule des deux qui
//  lui coûte quelque chose est justement la seule qu'on ne lui dit pas.
//
//  CAUSE, famille (iii) — un déclencheur manquant. Le drapeau d'App.jsx
//      wirdStorniert = !istStornoStatus(alt) && istStornoStatus(neu)
//  est une arête d'ENTRÉE : il ne s'allume qu'au franchissement de la
//  frontière. Or le Wortlaut du 16.07 ne parle pas d'une frontière, il
//  NOMME LES QUATRE ÉTATS un par un — « lorsqun schicht est storniert, ou
//  ausfallschicht, ou ausfallschicht nicht bezaht ou ausfallschicht
//  bezallt. il doit pouvoir recevoir la notification ». Ce qui compte
//  n'est donc pas d'où l'on vient, mais où l'on ARRIVE.
//
//  ET L'AUTRE BOUT DE LA MÊME ERREUR : quand la Schicht ressort de la
//  famille (elle a de nouveau lieu), l'annonce « findet nicht statt »
//  reste dans la cloche, intacte et fausse. Mesuré aussi : le message du
//  TEST 49 y dormait encore 40 minutes après que le statut fut rendu à
//  « geplant ». La doctrine de la maison est écrite depuis le S-077 —
//  « une consigne périmée ne se corrige pas en ajoutant un message :
//  elle se retire » — elle n'avait simplement jamais été appliquée à
//  l'annonce d'annulation elle-même.
// ============================================================

/** Un statut vide vaut « geplant » : c'est ainsi que l'écran le lit. */
const statusOderGeplant = (st) => clean(st) || "geplant";

/** VRAI quand ce changement de statut doit être ANNONCÉ au Mitarbeiter :
 *  toute ARRIVÉE dans l'un des quatre états d'annulation, d'où qu'elle
 *  vienne — y compris depuis un autre état de la même famille. */
export function stornoMeldungFaellig(alt, neu) {
  const a = statusOderGeplant(alt), n = statusOderGeplant(neu);
  return a !== n && istStornoStatus(n);
}

/** VRAI quand la Schicht QUITTE la famille : elle a de nouveau lieu, et
 *  l'annonce « findet nicht statt » qui dort dans la cloche est fausse. */
export function stornoAufgehoben(alt, neu) {
  const a = statusOderGeplant(alt), n = statusOderGeplant(neu);
  return a !== n && istStornoStatus(a) && !istStornoStatus(n);
}

// ============================================================
//  TEST 17 · DÉFAUT n°183 — LE MOTIF N'ARRIVAIT JAMAIS AU MITARBEITER.
//
//  En annulant une Schicht, l'app ouvre un dialogue qui DEMANDE le motif et
//  annonce, mot pour mot, où il ira :
//
//      ❓ Grund für diesen Status?
//         « Der Grund kommt in den Verlauf und in die Benachrichtigung. »
//
//  Mesuré en production le 16.08 sur `P-TEST17-STORNO`, motif saisi
//  « P-TEST17 — Storno-Probe der Kampagne ». Le Verlauf le porte :
//      { vorher:"geplant", nachher:"Storniert",
//        grund:"P-TEST17 — Storno-Probe der Kampagne", ref:{…} }
//  La notification, elle, en entier :
//      { an:"ma:74mhuf0", typ:"baustelle_storniert",
//        titel:"Baustelle storniert",
//        text:"P-TEST17-STORNO — Storniert. Dieser Einsatz findet nicht statt." }
//  Aucun champ ne porte le motif. La moitié de la promesse.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Dans App.jsx le
//  motif est collecté (`grund = a.text.trim()`), passé au Verlauf cinq
//  lignes plus bas (`schichtStatusSpur({…, grund})`) — et l'appel voisin
//  `meldeStorno(bi, d, v)` ne le recevait même pas. La donnée existait, à
//  portée de main, dans la même fonction.
//
//  CE QUE ÇA COÛTAIT : le Mitarbeiter apprend que sa journée saute, sans
//  savoir pourquoi — pendant que l'Einsatzleiter croit le lui avoir dit,
//  puisque l'app le lui a promis en lui demandant d'écrire. C'est la même
//  fausse assurance que le n°181, mais celle-ci se paie entre deux humains.
// ============================================================

// ============================================================
//  05.09.2026 · S17 — LES DEUX CLOCHES ÉTAIENT LA MÊME PHRASE ALLEMANDE.
//
//  Scénario S17 (« Der Ausfall, der Storno und das Defizit ») : un seul
//  geste de plan pose DEUX vérités sur le même jour — Ali passe en
//  `Ausfallschicht bezahlt` (il avait déjà fait la route, la maison paie
//  148,50 €), Ionut en `Storniert` (prévenu à temps, 0,00 €). Le tableau
//  d'impact exige « 2 cloches DIFFÉRENTES … textes distincts, dans leur
//  langue (de / ro) », et la signature d'échec nomme « une seule cloche
//  identique pour les deux hommes ».
//
//  Ce que cette fonction produisait, pour les deux :
//      titel : « Baustelle storniert »              (le MÊME mot)
//      text  : « BS-KETTE-NORD — Ausfall · bezahlt.
//               Dieser Einsatz findet nicht statt. »
//
//  DEUX fautes, mesurables toutes les deux :
//   ① le TITRE est identique — et pour Ali il est FAUX : sa Schicht n'est
//     pas stornée, elle est payée. Dans la cloche les deux lignes se
//     groupent (`meldungenGruppieren` groupe par titre) : « 2× Baustelle
//     storniert ». Le seul écran où la différence devait se voir la perdait.
//   ② le TEXTE est une phrase ASSEMBLÉE en allemand. `NotificationCenter`
//     appelle pourtant `tt(n.text)` — mais cette clé-là n'existera jamais
//     (« Dieser Einsatz findet nicht statt. » n'a aucune traduction, et le
//     nom du chantier change à chaque envoi). C'est mot pour mot le n°163
//     ② : on compose la phrase, PUIS on demande sa traduction. Ionut lit
//     de l'allemand dans une app qui connaît sa langue.
//
//  `planNachricht.js` (n°270) avait déjà résolu exactement ceci pour le
//  message WhatsApp du MÊME événement : il traduit CHAQUE morceau —
//  `tt("Fällt aus")`, `tt(label)`, `tt("Bitte nicht anreisen.")` — puis
//  colle. La cloche prend la même règle et les mêmes mots : ils sont déjà
//  au dictionnaire dans les cinq langues, aucun titre muet neuf n'entre.
//
//  `text` (allemand, plat) RESTE tel quel : il est la retombée de tout ce
//  qui ne connaît pas `textTeile` (push, exports, banc n°183). Ce qui est
//  neuf, c'est `textTeile` — les morceaux dans l'ordre, avec le drapeau qui
//  dit lesquels se traduisent chez le LECTEUR.
// ============================================================

/** Un morceau de message : `{ t }` se traduit (clé du dictionnaire),
 *  `{ v }` se recopie tel quel (nom de chantier, motif saisi). */
export function textAusTeilen(teile, t) {
  const tr = typeof t === "function" ? t : (s) => s;
  return (teile || [])
    .map((p) => (p && p.t ? tr(p.t) : (p && p.v) || ""))
    .map((s) => String(s || "").trim())
    .filter(Boolean)
    .join(" ");
}

/** A1 — payload « Baustelle storniert » pour UN Mitarbeiter (ciblé). `ziel`
 *  peut porter le ciblage fin (weekTag/block/tag) pour agrandir la carte.
 *  `grund` : le motif saisi à l'annulation — il fait partie du message,
 *  parce que le dialogue le promet à celui qui l'écrit. */
export function baustelleStorniertNotif(maId, baustelle, status, ziel = {}, grund = "") {
  const g = String(grund ?? "").trim();
  const bs = baustelle || "—";
  const label = stornoLabel(status);
  // Un Ausfall PAYÉ n'est pas une Baustelle stornée : c'est une journée que
  // la maison paie et où l'homme ne doit pas se déplacer (S17).
  // ------------------------------------------------------------------
  //  05.09.2026 · S63 — ET « AUSFALL · UNBEZAHLT » N'EST PAS « STORNIERT »
  //  NON PLUS.
  //
  //  Le S17 avait déjà séparé le PAYÉ du reste (ci-dessus) ; il restait DEUX
  //  faits sous un seul titre. Le tableau d'impact de S63 les distingue mot
  //  pour mot — « Wochenplan | statut du jour | `Ausfall` (non payé), pas
  //  `Storniert` » — et ce n'est pas de la sémantique : `meldungenGruppieren`
  //  groupe les cloches PAR TITRE. Un jour où le chantier est annulé et un
  //  jour où l'homme n'est pas venu se rangeaient sous « 2× Baustelle
  //  storniert », et il ne pouvait plus lire lequel était lequel — alors que
  //  l'un est une décision du client et l'autre un constat qui le concerne,
  //  lui, et qui lui coûte une journée.
  //
  //  Le titre est donc CELUI DU STATUT (`stornoLabel`, l'autorité déjà en
  //  place) dès que le statut appartient à la famille Ausfall ; « Baustelle
  //  storniert » reste au seul `Storniert`, où il dit vrai. Les trois clés
  //  — « Ausfall · bezahlt », « Ausfall · unbezahlt », « Ausfall ·
  //  Entscheidung offen » — sont DÉJÀ au catalogue dans les cinq langues :
  //  la cloche ne gagne aucun mot muet (n°163 ⑤/⑫).
  // ------------------------------------------------------------------
  const ausfall = /^Ausfallschicht/i.test(clean(status));
  return {
    an: "ma:" + maId,
    typ: "baustelle_storniert",
    prioritaet: "wichtig",
    titel: ausfall ? label : "Baustelle storniert",
    text: `${bs} — ${label}. Dieser Einsatz findet nicht statt.`
      + (g ? ` Grund: ${g}` : ""),
    // Les morceaux, traduits chez le lecteur. `label` sépare les deux hommes
    // du S17 : « Ausfall · bezahlt » ≠ « Storniert ».
    textTeile: [
      { v: bs }, { v: "—" }, { t: label }, { v: "·" },
      { t: "Bitte nicht anreisen." },
      ...(g ? [{ t: "Grund" }, { v: ": " + g }] : []),
    ],
    ziel: { tab: "plan", ...ziel },
  };
}

/** Test final 09.08 · S-075 — une Schicht passe sur « Problem ».
 *  Ce n'est PAS une annulation : la Schicht a lieu, elle est payée, et
 *  quelque chose a mal tourné. Le destinataire est donc la Teamleitung,
 *  dont le métier EST l'escalade — pas le Mitarbeiter : nommer un problème
 *  sur un chantier n'accuse personne, et une notification personnelle le
 *  ferait lire comme une accusation. */
export function schichtProblemNotif(baustelle, { tag = "", grund = null, ziel = {} } = {}) {
  return {
    an: "dispo:teamleiter",
    typ: "schicht_problem",
    prioritaet: "kritisch",
    titel: "Schicht auf Problem-Status",
    text: `${baustelle || "—"}${tag ? " · " + tag : ""} — die Einsatzleitung hat ein Problem festgestellt${grund ? `: ${grund}` : ""}. Ursache klären und Folgen prüfen.`,
    ziel: { view: "plan", ...ziel },
  };
}

// ============================================================
//  08.10.2026 · Wortlaut 477 — UNE CLÉ STABLE PAR FAIT, ET SON RETRAIT.
//
//  L'audit des cloches (docs/AUTOPILOT/NOTIFIKATION-477/AUDIT.md) a trouvé
//  « Neue Schicht zugewiesen » et « Baustelle aus dem Plan entfernt » émises
//  avec un identifiant tiré au sort (`nx-<horodatage>-<hasard>`). Deux
//  conséquences, mesurées en source :
//   · la même pose, rejouée (remontage, double clic, porte de l'Assistant
//     puis main), faisait deux cloches pour un seul fait ;
//   · le fait RÉSOLU ne retirait rien : l'homme confirmait sa Schicht dans
//     son plan, ou en était retiré avant d'avoir répondu, et la cloche
//     « bitte bestätigen » restait dans « Zu erledigen », boutons actifs,
//     pour une Schicht qu'il avait déjà tranchée ou qu'il n'avait plus.
//  La clé est désormais DÉRIVÉE du fait (personne, semaine, bloc, jour) ; le
//  retrait lit la cloche par son ciblage exact, comme la purge du S-077.
// ============================================================
/** Préfixe de la clé stable d'une pose de Schicht. */
export const SCHICHT_ZUWEISUNG_PRAEFIX = "schicht-zuweisung:";
/** Les cloches qui DEMANDENT une réponse sur une Schicht : elles tombent dès
 *  que la réponse est donnée, ou que la Schicht n'est plus la sienne. */
export const SCHICHT_ANTWORT_TYPEN = ["schicht_zuweisung", "schicht_aenderung"];

/** La clé stable d'une pose : `null` si le ciblage n'est pas complet (une
 *  cloche de semaine entière garde son identifiant libre, faute de jour). */
export function schichtZuweisungId(maId, ziel = {}) {
  const id = clean(maId);
  const z = ziel || {};
  if (!id || z.weekTag == null || z.block == null || z.tag == null) return null;
  return `${SCHICHT_ZUWEISUNG_PRAEFIX}${id}:${z.weekTag}:${Number(z.block)}:${Number(z.tag)}`;
}

/** Ids des cloches « bitte bestätigen » d'UNE Schicht, devenues sans objet
 *  (réponse donnée, ou personne retirée). Même ciblage exact que la purge du
 *  S-077 : semaine, bloc et jour, sinon rien. */
export function beantworteteSchichtNotifs(liste, ziel) {
  return notifIdsFuerSchicht(liste, ziel, (n) => SCHICHT_ANTWORT_TYPEN.includes(n.typ));
}

/** Préfixe de la clé stable d'un chantier effacé, par personne prévenue. */
export const BAUSTELLE_GELOESCHT_PRAEFIX = "baustelle-geloescht:";

/** Suppression definitive d'un chantier par la Disposition. Les anciennes
 * notifications du chantier sont purgees par la cascade ; ce message neuf est
 * le seul qui reste afin que chaque Mitarbeiter retire l Einsatz de son plan.
 * 477 : clé stable (personne + chantier + semaines effacées) : le même
 * effacement rejoué ne sonne pas deux fois, un AUTRE effacement du même nom
 * (d'autres semaines) sonne de nouveau. L'avis est kritisch : il se solde par
 * la quittance de l'homme (« Zur Kenntnis genommen »), il n'attend aucun
 * autre fait. */
export function baustelleGeloeschtNotif(maId, baustelle, wochen = "") {
  const schluessel = clean(baustelle).toLowerCase().replace(/\s+/g, "-") || "baustelle";
  const w = clean(wochen);
  return {
    id: `${BAUSTELLE_GELOESCHT_PRAEFIX}${clean(maId)}:${schluessel}${w ? ":" + w : ""}`,
    an: "ma:" + maId,
    typ: "baustelle_geloescht",
    prioritaet: "kritisch",
    titel: "Baustelle aus dem Plan entfernt",
    // 477 (clause 453, messages bien rédigés) : les umlauts reviennent, et la
    // phrase arrive en MORCEAUX, traduits chez le lecteur (n°163) ; `text`
    // reste la retombée allemande du push et des exports.
    text: `${baustelle || "Baustelle"} wurde von der Disposition vollständig aus dem Plan entfernt. Der Einsatz und alle zugehörigen Materialdaten gelten nicht mehr.`,
    textTeile: [{ v: baustelle || "—" }, { v: "—" },
      { t: "Die Disposition hat diese Baustelle vollständig aus dem Plan entfernt." },
      { t: "Bitte nicht anreisen." }],
    ziel: { tab: "plan" },
  };
}

// ============================================================
//  Wortlaut 18.07 — routage prioritaire + notifs dynamiques ciblées.
//  Réponse MA (absage/accept/pendeln) → EINSATZPLANUNG en priorité ;
//  MA planifié / Schicht geändert → le MITARBEITER concerné en priorité.
//  Chaque ziel porte le ciblage fin (weekTag + bi/block + tag) pour ouvrir
//  la chose concernée EN GRAND au clic (deep-link Kasten / mcard).
// ============================================================
const ANTWORT_LABEL = { bestaetigt: "bestätigt", abgelehnt: "abgesagt", pendeln: "noch unsicher" };

/** Préfixe de la clé stable d'une réponse du Mitarbeiter, par Schicht. */
export const ZUWEISUNG_STATUS_PRAEFIX = "zuweisung-status:";
/** La reponse de SEMAINE (« Ganze Woche bestätigen ») — un avis par personne
 *  et par semaine, remplace. Prefixe DISTINCT, et non un cas du precedent :
 *  `"zuweisung-status-woche:"` ne commence pas par `"zuweisung-status:"` (le
 *  deux-points), donc aucune garde `startsWith(ZUWEISUNG_STATUS_PRAEFIX)` ne
 *  confond les deux familles. Le `typ` reste `zuweisung_status` : c'est la
 *  meme section de la cloche, pas une espece neuve a apprendre a lire. */
export const ZUWEISUNG_STATUS_WOCHE_PRAEFIX = "zuweisung-status-woche:";

// ============================================================
//  14.10.2026 · LAUF 4 · CONSTAT M4 ⑧ — LA RÉPONSE REJOUÉE DOUBLAIT LA CLOCHE.
//
//  Ce que cela remplace : un avis SANS `id`. `antwort` (bestaetigung/
//  repository.js:315-317) appelle `melde` dès que le statut est posé, et le
//  magasin, lui, est idempotent : la même réponse réécrit la même entrée. Deux
//  clics, ou un rejeu de la file hors-ligne, laissaient donc l'état identique
//  et posaient DEUX lignes identiques sur la cloche de l'Einsatzplanung. Le
//  rejeu unique de K2 l'a mesuré 163 fois en DOUBLE CLICK et 163 fois en
//  IDEMPOTENCE, avec pour seul écart `<meldungen> : n → n+1`.
//
//  La règle existait déjà, écrite et mesurée en production le 08.08 :
//  « RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE » (notifications/
//  repository.js, en-tête du backend KV). Elle est ARMÉE PAR L'ID : `sende`
//  rend l'entrée d'origine quand l'id ET le contenu ne bougent pas, remplace
//  la ligne quand le contenu change, et empile quand il n'y a pas d'id. La
//  cloche voisine `schichtZuweisungNotif` (plus bas) la tient déjà par
//  `schichtZuweisungId` ; la réponse du Mitarbeiter ne la tenait pas.
//
//  Le ciblage exact est la SCHICHT : (homme, semaine, schichtKey, statut).
//  · même réponse rejouée → même id, même contenu → rien n'est écrit ;
//  · même statut, motif neuf → même id, contenu neuf → la ligne est REMPLACÉE
//    (la cloche dit le motif d'aujourd'hui, pas deux motifs côte à côte) ;
//  · statut qui change → id différent → une seconde ligne, comme avant.
//  Sans schichtKey ni tag, aucune clef n'est inventée : l'avis garde son
//  identifiant libre et le comportement d'avant (même règle que sa voisine,
//  qui rend `null` sur un ciblage incomplet).
// ============================================================
// ------------------------------------------------------------
//  BUGS-947 S180-6 — DEUX HOMONYMES N'AVAIENT QU'UNE SEULE CLOCHE.
//
//  La clef se frappait sur le NOM. Deux Mitarbeiter qui portent le meme nom
//  (la maison en compte : le Wochenplan les departage deja par id) et qui
//  repondent la MEME Schicht avec le MEME statut tombaient sur la meme clef :
//  meme id, contenu different (le motif, la Baustelle) — donc, par la regle
//  du backend KV rappelee ci-dessus, la seconde reponse REMPLACAIT la
//  premiere. L'Einsatzplanung voyait un homme repondre et l'autre disparaitre.
//  C'est le n°159 par la petite porte : un NOM n'est pas une personne.
//
//  `maId` entre donc dans la clef quand l'appelant le connait, et le nom reste
//  le repli quand il ne le connait pas : les ids deja poses ne bougent pas, et
//  aucune cloche en place n'est dedoublee par ce changement. Le nom reste
//  EXIGE dans les deux cas — un avis sans nom n'a rien a montrer, et la porte
//  garde exactement le refus d'hier (`null` sur un ciblage incomplet).
//
//  L'APPELANT EST HORS DE CE LOT, et c'est un mot : `bestaetigung/
//  repository.js` l.316 lit deja `args.maId` quatre lignes plus bas (l.320) et
//  ne le passe pas ici — signale au rapport. Tant qu'il ne le passe pas, le
//  repli par le nom donne le comportement d'hier, trou compris.
// ------------------------------------------------------------
export function zuweisungStatusId({ name, maId = null, tag, schichtKey, status }) {
  const n = clean(name); const t = clean(tag); const k = clean(schichtKey); const s = clean(status);
  const m = clean(maId);
  if (!n || !t || !k || !s) return null;
  return `${ZUWEISUNG_STATUS_PRAEFIX}${m || n}:${t}:${k}:${s}`;
}

// ------------------------------------------------------------
//  BUGS-947, suite de S180-6 · 16.10.2026 — LA CLEF DE L'AVIS DE SEMAINE,
//  DECIDEE PAR LA MAISON : `zuweisung-status-woche:<maId>:<tag>`.
//
//  LE FAIT MESURE (signale par L11, confirme par L09) : `wocheBestaetigen`
//  (`bestaetigung/repository.js`) ne passe AUCUN `schichtKey` — il n'en existe
//  pas pour un avis de semaine. `zuweisungStatusId` rendait donc `null`, l'avis
//  partait SANS ID, et chaque « Ganze Woche bestätigen » empilait une ligne
//  neuve sur la cloche de l'Einsatzplanung. Confirmer deux fois la meme semaine
//  sonnait deux fois.
//
//  JE NE L'AI PAS INVENTEE : une clef d'idempotence inventee divergerait de
//  celle que la maison choisit, et deux clefs pour un meme fait valent moins
//  qu'une clef absente qu'on voit. Celle-ci est tranchee, et sa forme est
//  reprise mot pour mot.
//
//  POURQUOI UN DRAPEAU `woche` EXPLICITE, ET NON « pas de schichtKey » :
//  l'ABSENCE D'UN CHAMP N'EST PAS UNE AFFIRMATION. Si le repli se declenchait
//  sur un `schichtKey` manquant, une reponse de SCHICHT dont l'appelant aurait
//  oublie la clef tomberait sur la clef de semaine — et deux reponses de
//  Schichten differentes s'y ECRASERAIENT en silence. Un empilement se voit,
//  un ecrasement ne se voit pas : c'est la meme regle que plus haut, « le
//  ciblage incomplet garde le refus d'hier ».
//
//  L'APPELANT EST HORS DE CE LOT, et il lui manque un champ : `wocheBestaetigen`
//  recoit `{ tag, name, faellige, alleSchichten }` et n'a PAS de `maId` a son
//  premier niveau (la porte de la maison keye sa semaine par `wKey(tag, name)`).
//  Les `maId` vivent dans `faellige[].maId`, et ils designent tous la MEME
//  personne — celle que `name` nomme, puisque le magasin est keye par elle.
//  Deux chemins, au choix de L09 : `args.faellige[0].maId` (sur place, et le
//  garde `n > 0` assure qu'il y en a au moins un), ou un `maId` passe par
//  l'ecran. Sans `maId`, la clef reste `null` et le comportement est EXACTEMENT
//  celui d'hier, trou compris : aucune cloche posee ne bouge.
// ------------------------------------------------------------
export function zuweisungStatusWocheId({ maId, tag }) {
  const m = clean(maId); const t = clean(tag);
  // Pas de repli par le nom ici, a la difference de la clef de Schicht : la
  // forme tranchee dit `<maId>`, et deux homonymes qui confirment la meme
  // semaine sont precisement le cas que cette clef doit separer.
  if (!m || !t) return null;
  return `${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}${m}:${t}`;
}

/** Réponse d'un Mitarbeiter → Einsatzplanung (Einsatzleitung). bestätigt = info,
 *  absage/pendeln = wichtig (section « Zu erledigen » de la cloche). */
export function zuweisungStatusNotif({ name, maId = null, status, baustelle, tag = "", datum = "", schichtKey = null, grund = null, ziel = {}, woche = false }) {
  const lbl = ANTWORT_LABEL[status] || status;
  const id = woche
    ? zuweisungStatusWocheId({ maId, tag })
    : zuweisungStatusId({ name, maId, tag, schichtKey, status });
  return {
    ...(id ? { id } : {}),
    an: "dispo:einsatzleiter",
    typ: "zuweisung_status",
    prioritaet: status === "bestaetigt" ? "info" : "wichtig",
    titel: `${name}: ${lbl}`,
    text: `${baustelle || "—"}${datum ? " · " + datum : tag ? " · " + tag : ""} — ${name} ${status === "pendeln" ? "ist" : "hat"} ${lbl}${grund ? ` (${grund})` : ""}.`,   // 04.11.2026 · AUD-D05-G2-002 — « Oliver Grant hat noch unsicher. » : la phrase se construit par statut (« ist noch unsicher »), et le jour de la Schicht passe avant la semaine quand l'appelant le donne. (Une seule ligne : ce fichier est cité par numéro de ligne.)
    ziel: { view: "plan", ...ziel },
  };
}

/** MA planifié sur un Schicht → le Mitarbeiter concerné (priorité wichtig). */
export function schichtZuweisungNotif(maId, baustelle, ziel = {}) {
  const id = schichtZuweisungId(maId, ziel);
  return {
    ...(id ? { id } : {}),
    an: "ma:" + maId,
    typ: "schicht_zuweisung",
    prioritaet: "wichtig",
    titel: "Neue Schicht zugewiesen",
    text: `${baustelle || "—"} — bitte bestätigen.`,
    ziel: { tab: "plan", ...ziel },
  };
}

// ============================================================
//  05.09.2026 · S03 — LA CLOCHE QUI DISAIT « GEÄNDERT » SANS DIRE QUOI.
//
//  Terrain S03 : la Schicht du jeudi passe de 06:00–16:00 à 13:00–23:00 ;
//  l'impact attendu dit, mot pour mot, « texte qui dit LE FAIT : ancienne
//  heure → nouvelle heure », et la signature d'échec du scénario nomme
//  l'inverse : « une cloche qui dit "Schicht geändert" sans dire quelle
//  heure ».
//
//  C'était exactement le texte envoyé : « Zeit/Ort/Datum wurde geändert ».
//  Trois champs sous un seul mot, aucune valeur — l'homme devait rouvrir
//  l'app pour savoir s'il partait le matin ou l'après-midi, et surtout il
//  ne pouvait pas voir en un coup d'œil que SON train de 05:00 ne servait
//  plus. Une notification qui oblige à aller chercher le fait ne l'annonce
//  pas : elle le signale.
//
//  Les morceaux suivent la règle du n°163 (`textAusTeilen`, plus haut) :
//  les MOTS se traduisent chez le lecteur — « Uhrzeit », « Treffpunkt »,
//  « bitte diesen Tag erneut bestätigen. » sont déjà au dictionnaire dans
//  les cinq langues — et les VALEURS (les horaires) se recopient telles
//  quelles. Aucun mot muet neuf n'entre dans la cloche.
//
//  `text` (allemand, plat) reste la retombée de tout ce qui ne connaît pas
//  `textTeile` : push, exports, bancs. Sans `aenderung`, l'ancienne phrase
//  est conservée mot pour mot — un appelant qui ne sait pas ce qui a bougé
//  ne doit pas se mettre à l'inventer.
// ============================================================
const AENDERUNG_FELD_WORT = { uhrzeit: "Uhrzeit", tp: "Treffpunkt",
  ort: "Ort", datum: "Datum" };

/** Schicht d'un MA modifié (heure/date/lieu) → le Mitarbeiter concerné : la
 *  Bestätigung est erloschen, à re-confirmer (kritisch).
 *  `aenderung` : { feld, alt, neu } — ce qui a bougé, pour le DIRE. */
export function schichtAenderungNotif(maId, baustelle, ziel = {}, aenderung = null) {
  const bs = baustelle || "—";
  const a = aenderung || {};
  const wort = AENDERUNG_FELD_WORT[String(a.feld || "")] || "";
  const alt = clean(a.alt), neu = clean(a.neu);
  // Il faut le mot du champ ET au moins une des deux valeurs : « Uhrzeit :
  // — → — » n'apprendrait rien de plus que l'ancienne phrase.
  const sagbar = !!wort && !!(alt || neu);
  const spanne = `${alt || "—"} → ${neu || "—"}`;
  return { ...(schichtZuweisungId(maId, ziel) ? { id: schichtZuweisungId(maId, ziel).replace(SCHICHT_ZUWEISUNG_PRAEFIX, "schicht-aenderung:") } : {}),   // r33 : feste id (Person+Woche+Kasten+Tag) — eine neue Änderung ersetzt die offene Glocke
    an: "ma:" + maId,
    typ: "schicht_aenderung",
    prioritaet: "kritisch",
    titel: "Schicht geändert — neu bestätigen",
    text: sagbar
      ? `${bs} — ${wort}: ${spanne}. Bitte erneut bestätigen.`
      : `${bs} — Zeit/Ort/Datum wurde geändert. Bitte erneut bestätigen.`,
    textTeile: sagbar
      ? [{ v: bs }, { v: "—" }, { t: wort }, { v: ": " + spanne + " ·" },
        { t: "bitte diesen Tag erneut bestätigen." }]
      : [{ v: bs }, { v: "—" }, { t: "Zeit/Ort/Datum wurde geändert." },
        { t: "bitte diesen Tag erneut bestätigen." }],
    ziel: { tab: "plan", ...ziel },
  };
}

/** A1 — payloads pour tous les Mitarbeiter planifiés (non « abgelehnt ») d'un
 *  Schicht qui vient de basculer storniert/Ausfall. `einsaetze` = weekEinsaetze
 *  filtrés sur ce block+jour ; `maId(name)` résout l'id ; `statusMap`
 *  (wochenStatus) sert à exclure ceux qui ont déjà refusé — rien à annuler
 *  pour eux. Un payload par Mitarbeiter (dédupliqué par id). */
export function stornoNotifikationen(einsaetze, status, maId, statusMap, ziel = {}, grund = "") {
  if (!istStornoStatus(status)) return [];
  const list = einsaetze || [];
  const baustelle = (list[0] && list[0].baustelle) || "—";
  const z = ziel || {};
  // Test final 10.08 · S-077 — DEUX MANQUES, MESURÉS SUR LA CLOCHE DE DORIAN.
  //
  //  1. AUCUN CIBLAGE. `baustelleStorniertNotif` sait recevoir un `ziel` fin
  //     depuis toujours (son commentaire le dit) — personne ne le lui passait.
  //     La notification arrivait avec `{tab:'plan'}` et rien d'autre : le clic
  //     ouvrait le plan, à charge pour l'homme de retrouver SA Schicht.
  //  2. AUCUN ID. Sans id, `sende` empile ; avec un id, il REMPLACE. Mesuré :
  //     trois bascules du même Schicht ont donné trois messages identiques
  //     dans la même cloche. Un Einsatzleiter qui hésite — annule, remet,
  //     ré-annule — envoyait trois fois la même nouvelle.
  //  L'id est déterministe par (Mitarbeiter × semaine × bloc × jour) : la
  //  même annulation écrase la précédente, une AUTRE Schicht garde la sienne.
  const fein = z.weekTag != null && z.block != null && z.tag != null;
  const seen = new Set();
  const out = [];
  for (const e of list) {
    const bs = statusMap && typeof statusMap.get === "function" ? statusMap.get(e.id) : null;
    if (bs && bs.st === "abgelehnt") continue; // déjà refusé → pas concerné
    // W1 · 29.09.2026 — L'IDENTIFIANT ENREGISTRÉ PASSE DEVANT LE NOM.
    //
    //  `e.maId` était lu ici depuis toujours… et `weekEinsaetze` ne le posait
    //  PAS : le champ n'existait sur aucun Einsatz. La branche était donc
    //  morte, et l'annulation partait toujours par `maId(e.name)` — une
    //  résolution par le nom, qui rend le PREMIER homonyme (n°152). Deux
    //  Thomas Müller, et l'annulation prévenait celui qui n'y allait pas
    //  pendant que l'autre se déplaçait.
    //
    //  `weekEinsaetze` pose maintenant l'identifiant EFFECTIF de la ligne
    //  (`abMaId` si quelqu'un est substitué, `maId` sinon — clause 241). On
    //  le lit d'abord, et le nom ne sert plus que de recours pour les
    //  semaines anciennes, qui n'en portent aucun : « lire l'identifiant
    //  d'abord, retomber sur le nom pour l'ancien » (U0.1), jamais l'inverse.
    const id = clean(e.maId) || (maId ? maId(e.name) : "");
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const n = baustelleStorniertNotif(id, baustelle, status, z, grund);
    if (fein) n.id = `baustelle-storniert:${id}:${z.weekTag}:${z.block}:${z.tag}`;
    out.push(n);
  }
  return out;
}

// ============================================================
//  Test final 10.08 · S-077 — LA CLOCHE DEMANDAIT DE CONFIRMER UNE SCHICHT
//  DÉJÀ ANNULÉE.
//
//  Mesuré sur l'écran de Mitarbeiter 115, juste après l'annulation de
//  FINALTEST-BAU-007. Son plan avait raison : pastille STORNIERT, boutons
//  retirés. Sa cloche, elle, affichait DEUX lignes sur la même Schicht,
//  toutes deux dans « ZU ERLEDIGEN » :
//
//      Baustelle storniert    · « Dieser Einsatz findet nicht statt. »
//      Neue Schicht zugewiesen · « bitte bestätigen. »  [✓ Bestätigen] [✕ Ablehnen]
//
//  Les boutons étaient ACTIFS. Un homme qui répond depuis sa cloche plutôt
//  que depuis son plan confirmait une mission qui n'existe plus.
//
//  C'est la faute habituelle de ce dépôt prise par l'autre bout : d'ordinaire
//  une porte en amont annule une règle écrite en aval ; ici l'écran principal
//  appliquait bien la règle, et un SECOND point de sortie ne la connaissait
//  pas. Une consigne périmée ne se corrige pas en ajoutant un message : elle
//  se retire.
// ============================================================
// ============================================================
//  TEST 21 · DÉFAUT n°187 — LA CASCADE DE STATUTS LAISSAIT UNE TRACE
//  FANTÔME DANS LA BOÎTE DE LA DISPOSITION.
//
//  Cascade jouée le 16.08 sur la même Schicht, comme le TEST 21 l'exige :
//      offen -> Erfolgreich -> Problem -> Ausfall bezahlt -> Storniert
//  État final : STORNIERT. Et pourtant, dans la boîte du Teamleiter :
//      dispo:teamleiter · schicht_problem
//      « P-TEST17-STORNO · Mittwoch — die Einsatzleitung hat ein Problem
//        festgestellt: … » — Ursache klären und Folgen prüfen.
//  Une escalade « clarifie la cause » pour une journée qui n'aura pas lieu.
//
//  CAUSE, famille (iii) — un déclencheur manquant, à DEUX étages :
//    1. cette liste était une liste blanche de DEUX types ;
//    2. et la purge (App.jsx) ne parcourait que les boîtes `art:"ma"` —
//       une notification adressée à `dispo:*` restait donc invisible même
//       si son type y figurait.
//
//  Le S-077 avait posé la doctrine en toutes lettres : « Une consigne
//  périmée ne se corrige pas en ajoutant un message : elle se retire. »
//  Elle ne valait que pour le Mitarbeiter ; la Disposition, elle, gardait
//  ses consignes mortes.
//
//  `material_geplant` N'Y ENTRE PAS, et c'est mesuré, pas supposé. Son
//  ciblage réel, relevé en production, est
//      { view:"material", wi:2, tag:"17.08-23.08.26", bi:2 }
//  — ici `tag` désigne la SEMAINE, pas le jour, et il n'y a aucun jour.
//  La purge ne pourrait donc pas garantir qu'elle vise le jour annulé :
//  la retirer effacerait une consigne peut-être encore valable pour un
//  AUTRE jour du même bloc. On ne retire que ce qu'on sait périmé.
//  (Le même nom `tag` désigne le jour ici et la semaine là — c'est le
//  piège « keys differ across tables », dans sa version la plus sournoise :
//  même mot, deux sens.)
// ============================================================
export const VERALTET_BEI_STORNO = ["schicht_zuweisung", "schicht_aenderung",
  "schicht_problem", "schicht_uhrzeit_geaendert"];

/** Les boîtes de la Disposition qui peuvent porter une consigne devenue
 *  sans objet quand une Schicht est annulée. */
export const DISPO_BOXEN_BEI_STORNO = ["teamleiter", "material"];

/** Ids des notifications devenues sans objet parce que LEUR Schicht vient
 *  d'être annulée. Le ciblage est exact — semaine + bloc + jour : annuler le
 *  mercredi ne retire pas la demande de confirmation du mardi. */
export function veralteteSchichtNotifs(liste, ziel) {
  return notifIdsFuerSchicht(liste, ziel, (n) => VERALTET_BEI_STORNO.includes(n.typ));
}

/** n°234 — ids des ANNONCES D'ANNULATION devenues fausses parce que LEUR
 *  Schicht a de nouveau lieu. Même ciblage exact (semaine + bloc + jour) :
 *  rouvrir le dimanche ne retire pas l'annulation du mercredi. */
export function hinfaelligeStornoNotifs(liste, ziel) {
  return notifIdsFuerSchicht(liste, ziel, (n) => n.typ === "baustelle_storniert");
}

/** Ciblage commun : une notification appartient à CETTE Schicht seulement si
 *  semaine, bloc et jour concordent tous les trois. Sans ce triplet, on ne
 *  retire rien — on ne retire que ce qu'on sait périmé. */
function notifIdsFuerSchicht(liste, ziel, passt) {
  const z = ziel || {};
  if (z.weekTag == null || z.block == null || z.tag == null) return [];
  const gleich = (n) => n && n.ziel
    && String(n.ziel.weekTag) === String(z.weekTag)
    && Number(n.ziel.block) === Number(z.block)
    && Number(n.ziel.tag) === Number(z.tag);
  return (liste || [])
    .filter((n) => n && passt(n) && gleich(n))
    .map((n) => n.id)
    .filter(Boolean);
}

/** Test final 10.08 · n°52 — un Anschlag du Schwarzes Brett annonce sa
 *  publication à chaque destinataire visé. L'id est déterministe par
 *  (annonce × destinataire) : republier ou recharger REMPLACE au lieu
 *  d'empiler, comme pour l'annulation de Schicht. */
export function anschlagNotif(an, anschlag = {}) {
  const titel = clean(anschlag.titel) || "Aushang";
  // Le Mitarbeiter lit les Aushänge dans son onglet « Chat » ; la Disposition
  // dans son écran « Mitteilungen ». Une cloche qui ouvre un écran inexistant
  // ne vaut pas mieux que pas de cloche — le banc de la maison le vérifie.
  const ziel = String(an).startsWith("ma:") ? { tab: "chat" } : { view: "msgs" };
  return {
    id: anschlag.id ? `anschlag:${anschlag.id}:${an}` : undefined,
    an,
    typ: "anschlag",
    prioritaet: "wichtig",
    titel: "Neuer Aushang am Schwarzen Brett",
    text: `${titel}${anschlag.von ? " · " + anschlag.von : ""}`,
    ziel,
  };
}

/** La marque de la famille « Material geplant » — n°269, même raison que
 *  `UEBERNOMMEN_PRAEFIX` : l'émetteur signe, donc il peut retirer. */
export const MATERIAL_GEPLANT_PRAEFIX = "material-geplant:";

/** n°269 — la clé DÉTERMINISTE de l'avis « Material geplant » : la BAUSTELLE.
 *  L'avis ne parle de rien d'autre — il dit à la Materialwirtschaft d'aller
 *  regarder CE chantier. Le producteur (le geste de planification, dans
 *  `App.jsx`) et la sentinelle (`MaterialWaechter`, qui repasse devant le fait)
 *  la composent avec la MÊME fonction : deux fabriques d'id finissent par
 *  diverger, et c'est alors l'avis qui survit à son fait (leçon du n°268).
 *  Sans nom de chantier, pas de clé — surtout pas `id: undefined`, qui
 *  écraserait l'id généré par `sende`. */
export function materialGeplantId(baustelle) {
  const b = String(baustelle == null ? "" : baustelle).trim().toLowerCase().replace(/\s+/g, "-");
  return (b && b !== "—") ? MATERIAL_GEPLANT_PRAEFIX + b : null;
}

// ============================================================
//  Q30 — UNE REMISE QUI ÉCHOUE PRÉVIENT L'ÉQUIPE, JAMAIS UN HOMME.
//  Décision de Proprietaire, 02.09.2026.
//
//  Mesuré le 22.08 (RETEST-QUEUE.md l.220) : un Fehlschlag ne prévenait
//  personne et la cloche du profil ne bougeait pas. Le geste, lui, faisait son
//  travail — le stock rentrait, l'écriture restait marquée, le journal notait.
//  Il manquait seulement que quelqu'un l'APPRENNE.
//
//  Qui : « dispo:material », l'équipe qui tient le Lager. JAMAIS un Mitarbeiter
//  nommé — le Wortlaut 163 l'interdit (« un automate n'accuse pas un homme sur
//  une heuristique »), et la veille des 14 jours qui déclenche le plus souvent
//  ce geste ne peut attribuer l'échec à personne avec certitude. Le texte dit
//  donc l'article, la quantité, le chantier et le motif — pas un nom.
//
//  L'id est déterministe (une remise = une notification) : la veille
//  automatique repasse, et rien ne s'empile.
export const UEBERGABE_FEHL_PRAEFIX = "uebergabe-fehl:";

export function materialUebergabeFehlgeschlagenNotif({ bewegungId, artikel, menge, baustelle, grund }) {
  return {
    id: UEBERGABE_FEHL_PRAEFIX + bewegungId,
    an: "dispo:material",
    typ: "material_uebergabe_fehlgeschlagen",
    prioritaet: "wichtig",
    titel: "Übergabe fehlgeschlagen",
    text: `${artikel || "Material"} (${menge ?? "—"}) für ${baustelle || "—"}: Übergabe fehlgeschlagen — ${grund || "ohne Grund"}. Bestand ist zurück im Lager.`,
    ziel: { view: "matverfolgung" },
  };
}

/** A3 — payload « Material geplant » pour le SEUL profil Materialwirtschaft.
 *  ziel ouvre la vue matériel (view:'material'), déclencheur de son travail.
 *  n°269 — l'id est déterministe par chantier : replanifier le même chantier
 *  REMPLACE au lieu d'empiler (Wortlaut §39, pas de doublons — mesuré en
 *  production le 19.08 : `P-TEST13-BAU` en portait TROIS, mot pour mot). */
export function materialGeplantNotif(baustelle, ziel = {}) {
  const id = materialGeplantId(baustelle);
  return {
    ...(id ? { id } : {}),
    an: "dispo:material",
    typ: "material_geplant",
    prioritaet: "wichtig",
    titel: "Material geplant",
    text: `${baustelle || "—"}: Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen.`,
    ziel: { view: "material", ...ziel },
  };
}

/** n°269 — LA SORTIE DE « Material geplant », qui a DEUX populations, comme
 *  « Material übernommen » au n°268.
 *
 *  · MARQUÉE — l'id porte la signature (le chantier) : le soll décide.
 *  · NON MARQUÉE — les avis posés AVANT le n°269 ont un id aléatoire ; leur
 *    chantier n'est lisible que dans le TEXTE, et juger sur du texte, c'est se
 *    casser au premier changement de formulation. On ne juge QUE ce qu'on sait
 *    lire : ceux-là ne tombent que lorsque PLUS AUCUN chantier n'a de besoin
 *    matériel ouvert — l'obligation est éteinte partout, quel que soit l'avis
 *    qui la rappelait. Tant qu'un chantier en a un, on ne peut pas savoir si
 *    l'avis parlait de celui-là : on le laisse.
 */
export function hinfaelligeMaterialGeplantIds(liste = [], sollIds = []) {
  const behalten = new Set((sollIds || []).filter(Boolean).map(String));
  return (liste || [])
    .filter((n) => n && n.id && n.typ === "material_geplant")
    .filter((n) => (String(n.id).startsWith(MATERIAL_GEPLANT_PRAEFIX)
      ? !behalten.has(String(n.id))
      : behalten.size === 0))
    .map((n) => n.id);
}

/** La marque de la famille « Material übernommen » — n°268. Le préfixe est la
 *  SIGNATURE de l'émetteur : sans lui, le balayage retirerait des messages du
 *  même type écrits par quelqu'un d'autre. */
export const UEBERNOMMEN_PRAEFIX = "material-uebernommen:";

/** n°268 — la clé DÉTERMINISTE d'un avis de remise : (position × personne).
 *  Le producteur (`materialRepository`, au moment du geste) et la sentinelle
 *  (`MaterialWaechter`, qui repasse devant le fait) la composent avec la MÊME
 *  fonction — deux fabriques d'id finissent par diverger, et c'est alors
 *  l'avis qui survit à son fait. */
export function uebernommenBasis(o = {}) {
  return `${UEBERNOMMEN_PRAEFIX}${o.artikelId}:${String(o.baustelle || "").toLowerCase().replace(/\s+/g, "-")}`;
}
export function uebernommenId(maId, o = {}) {
  return (o && o.artikelId && maId) ? `${uebernommenBasis(o)}:ma:${maId}` : null;
}

/** Ausgabe an einen Mitarbeiter: erscheint zusätzlich in seiner Glocke und
 * öffnet direkt „Mein Material“.
 * n°268 — l'id est DÉTERMINISTE dès que la position et la personne sont
 * connues : une seconde remise de la même position au même homme REMPLACE
 * (Wortlaut §39, pas de doublons), et la sentinelle sait quoi retirer le jour
 * où il ne porte plus rien. Sans `artikelId` (appel ancien), pas de clé : on
 * n'écrit surtout pas `id: undefined`, qui écraserait l'id généré par `sende`. */
export function materialAusgegebenNotif(maId, { artikel, artikelId, menge, baustelle } = {}) {
  const id = uebernommenId(maId, { artikelId, baustelle });
  return {
    ...(id ? { id } : {}),
    an: "ma:" + maId,
    typ: "material_ausgegeben",
    prioritaet: "wichtig",
    titel: "Material übernommen",
    text: `${artikel || "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — bitte Rückgabe im Blick behalten.`,
    ziel: { tab: "material" },
  };
}

/** n°268 — LA SORTIE DE « Material übernommen », qui a DEUX populations.
 *
 *  · MARQUÉE — l'id porte la signature (position × personne) : le soll décide,
 *    exactement comme pour les relances des sentinelles (`hinfaelligeMeldungIds`).
 *  · NON MARQUÉE — les avis posés AVANT le n°268 ont un id aléatoire : aucune
 *    position ne peut leur être rattachée. On ne juge QUE ce qu'on sait lire
 *    (loi du balayage groupé) : ceux-là ne tombent que lorsque leur
 *    destinataire ne porte PLUS RIEN nulle part — son obligation est éteinte,
 *    quel que soit l'avis qui la rappelait. Tant qu'il porte quelque chose, on
 *    ne peut pas savoir si l'avis parlait de ça : on le laisse.
 */
export function hinfaelligeUebernommenIds(liste = [], sollIds = [], traegerMitBestand = []) {
  const behalten = new Set((sollIds || []).filter(Boolean).map(String));
  const traegt = new Set((traegerMitBestand || []).filter(Boolean).map((x) => "ma:" + x));
  return (liste || [])
    .filter((n) => n && n.id && n.typ === "material_ausgegeben")
    .filter((n) => (String(n.id).startsWith(UEBERNOMMEN_PRAEFIX)
      ? !behalten.has(String(n.id))
      : !traegt.has(String(n.an))))
    .map((n) => n.id);
}

/** Ein Mitarbeiter hat Material selbst per QR mitgenommen. */
export function materialMitgenommenNotif({ artikel, menge, baustelle, maName, zustand } = {}) {
  return {
    an: "dispo:material", typ: "material_mitgenommen", prioritaet: "wichtig",
    titel: "Material per QR mitgenommen",
    text: `${maName || "Mitarbeiter"}: ${artikel || "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""}${zustand ? " · Zustand: " + zustand : ""}.`,
    ziel: { view: "material" },
  };
}

/** La marque de la famille « Mindestbestand » — n°268, même raison que
 *  `UEBERNOMMEN_PRAEFIX` : l'émetteur signe, donc il peut retirer. */
export const BESTAND_NIEDRIG_PRAEFIX = "material-bestand:";

/** Lagerbestand unter Mindestbestand: wichtige Meldung für Materialwirtschaft. */
export function materialBestandNiedrigNotif({ id, name, bestand, mindest } = {}) {
  const leer = Number(bestand) <= 0;
  return {
    id: id ? BESTAND_NIEDRIG_PRAEFIX + id : undefined,
    an: "dispo:material",
    typ: "material_bestand_niedrig",
    prioritaet: leer ? "kritisch" : "wichtig",
    titel: leer ? "Material nicht verfügbar" : "Mindestbestand unterschritten",
    text: `${name || "Material"}: Bestand ${bestand ?? 0}, Mindestbestand ${mindest ?? "—"} — bitte nachbestellen.`,
    ziel: { view: "material" },
  };
}

// ------------------------------------------------------------
//  05.09.2026 · KONF2 · S43 — LE RADAR SONNAIT AU GESTE, ET PERSONNE NE
//  REPASSAIT DEVANT LE FAIT.
//
//  MESURÉ À L'ÉCRAN (S43.confirm.json, 22 h 12, Administrator) : plancher
//  franchi depuis 21 h 21 sur `P-ART-ROTLICHT` — Gesamt 3 · Draußen 0 ·
//  Defekt 3 ⇒ Verfügbar 0, Mindestbestand 2 —, table rouge, puce
//  NACHBESTELLEN allumée… et AUCUN avis matériel dans le panneau (11 avis,
//  tous d'autres domaines). La cause n'est pas le calcul : c'est que cette
//  famille-là n'avait qu'un émetteur, LE GESTE (`meldeNiedrigenBestand`,
//  material/repository.js), et une sentinelle qui ne faisait que la RETIRER
//  (`MaterialWaechter`, n°268). Trois conséquences, toutes vérifiables :
//   · le fait peut naître SANS mouvement — on relève le Mindestbestand, on
//     accepte une Rückgabe `defekt` — et rien ne sonne ;
//   · l'avis, une fois parti (retrait, ménage, remplacement), ne revient
//     JAMAIS de lui-même, quel que soit l'état du stock ;
//   · à Verfügbar 0 l'alarme devient INATTEIGNABLE : l'Ausgabe est refusée
//     à la porte (« Nicht genug verfügbar »), et sans rien dehors il n'y a
//     plus ni Verlust ni Schaden ni Rückgabe à passer. Le seul état où
//     l'alerte compte vraiment est le seul où plus aucun geste ne peut la
//     poser.
//
//  La maison a déjà la réponse pour la famille voisine : `rueckgabeFaellig`
//  est POSÉE et RETIRÉE par la même sentinelle — « une seule autorité décide
//  de l'émission ET de la survie » (MaterialWaechter l.97-98). Cette fabrique
//  donne la même chose au radar : la liste des avis dus MAINTENANT, dont les
//  ids sont exactement le `sollIds` du balayage. Deux listes qui ne peuvent
//  plus diverger, parce que c'est la même.
//
//  Le module Material n'entre pas ici (même frontière que
//  `rueckgabeFaelligNotifikationen`) : l'appelant fournit le DISPONIBLE par
//  `verfuegbarVon` — `artikelStand(a, bewegungen).imLager`, la règle du
//  module —, jamais le patrimoine. Un disponible illisible (null, NaN) ne
//  sonne pas : l'absence de donnée n'est pas une preuve de pénurie.
// ------------------------------------------------------------
export function bestandNiedrigNotifikationen(artikel = [], verfuegbarVon = () => null) {
  const out = [];
  for (const a of artikel || []) {
    if (!a || a.mindest == null) continue;
    const verfuegbar = verfuegbarVon(a);
    if (verfuegbar == null || Number.isNaN(Number(verfuegbar))) continue;
    if (!(Number(verfuegbar) < Number(a.mindest))) continue;
    out.push(materialBestandNiedrigNotif({ ...a, bestand: verfuegbar }));
  }
  return out;
}

/** Rückgabe ist nach Einsatzende fällig: gezielt an den letzten Empfänger. */
export function materialRueckgabeFaelligNotif(maId, { artikel, menge, baustelle } = {}) {
  return {
    an: "ma:" + maId,
    typ: "material_rueckgabe_faellig",
    prioritaet: "wichtig",
    titel: "Material-Rückgabe fällig",
    text: `${artikel || "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — bitte ins Lager zurückbringen.`,
    ziel: { tab: "material" },
  };
}

/** La clé DÉTERMINISTE d'une position — UNE seule autorité : le producteur
 *  compose ses ids avec, et la sentinelle retire avec la même l'ancienne
 *  notification globale `…:ma` héritée d'avant le n°265. Deux endroits qui
 *  fabriquent la même clé finissent par diverger.
 *
 *  n°357 (Wortlaut 172 ④) — LA CLÉ PORTE LE FAIT, pas la paire à vie : le
 *  jour de `seit` entre dans la base, cohérent avec la clé du Vorschlag
 *  (Wortlaut 166 / n°346). Rendu puis re-sorti → nouveau `seit` → nouvelle
 *  occurrence → nouvelle cloche ; l'ancienne, absente du soll, est retirée
 *  par la sentinelle (même préfixe, §11.1). Les ids d'avant (sans segment
 *  de fait) portent le préfixe : ils sortent au premier balayage. */
export function rueckgabeFaelligBasis(o = {}) {
  const seitTag = String(o.seit || "").slice(0, 10) || "ohne-datum";
  return `material-rg-faellig:${o.artikelId}:${String(o.baustelle || "").toLowerCase().replace(/\s+/g, "-")}:${seitTag}`;
}

/** PRODUCTEUR « Rückgabe fällig » (pure) : à partir des offeneRueckgaben
 *  überfällig, fabrique les payloads d'une position (article × Baustelle) à ID
 *  DÉTERMINISTE — sende remplace au lieu d'empiler (pas de spam) :
 *    · ma:<porteur>   → « bitte zurückbringen », UN MESSAGE PAR PORTEUR,
 *                       chacun avec SA quantité (n°265) ;
 *    · dispo:material → « zurückholen / Mitarbeiter anschreiben » (le total).
 *
 *  n°265 (19.08) — LA RELANCE PARTAIT AU DERNIER SERVI, AVEC LA QUANTITÉ DE
 *  TOUS. Mesuré en production : `FINALTEST Funkgerät · T10-BAU-CONFIRM`, 3
 *  pièces dehors chez DEUX porteurs — T14-MA-B en portait 2 et n'a reçu AUCUNE
 *  demande de retour ; T14-MA-C, qui en portait 1, s'est vu réclamer **3**,
 *  dans la même cloche que son « Material übernommen · 1 Stück ». Un homme ne
 *  peut pas rapporter ce qu'il n'a pas, et celui qui l'a n'était pas prévenu :
 *  famille (ii), une valeur que personne ne lit — la vérité par personne existe
 *  (`traegerAnteile`, la règle que l'aperçu du n°264 applique déjà).
 *
 *  `traegerVon(o)` rend la liste `[{ id, name, menge }]`, du dernier servi au
 *  premier ; liste vide → seule la Disposition est alertée (inchangé).
 *
 *  L'ID D'UN MESSAGE NE DÉPEND QUE DE (position × personne) — jamais de la
 *  composition du groupe. Le premier correctif donnait l'id historique `…:ma`
 *  au premier porteur : MESURÉ EN PRODUCTION le 19.08 01:27, un storno de
 *  position (qui rend les Übergaben UNE PAR UNE) a fait passer la position de
 *  deux porteurs à un seul le temps d'un battement — le survivant est alors
 *  devenu « le premier » et a reçu `…:ma` EN PLUS de son `…:ma:<id>` : DEUX
 *  relances identiques dans la même cloche. Wortlaut §39 : « pas de doublons
 *  ni de bruit […] remplacement des anciennes par les nouvelles quand elles
 *  portent sur le même objet ». L'ancienne notification globale `…:ma` est
 *  RETIRÉE par la sentinelle (§11.1 : l'émetteur retire avec l'id qu'il avait
 *  utilisé), pas recyclée. */
export function rueckgabeFaelligNotifikationen(offen = [], traegerVon = () => []) {
  const out = [];
  for (const o of offen) {
    // ------------------------------------------------------------
    //  n°357 — LA CLOCHE DE LA DISPOSITION SUIT L'UNION ET NOMME SON
    //  MOTIF (Wortlaut 172, décision de Proprietaire du 27.08 : « q10a »).
    //
    //  L'HISTOIRE DE CETTE PORTE, EN TROIS TEMPS. ① Wortlaut 160 (21.08) :
    //  le RADAR montre l'union (Einsatz fini OU > 7 jours dehors), mais la
    //  relance restait sur `einsatzVorbei` seul — étendre était une règle
    //  de métier, gardée pour Proprietaire (Q8 puis Q10). ② Conséquence
    //  mesurée : un cône oublié trente jours sur un chantier qui tourne
    //  était ÜBERFÄLLIG à l'écran et la Dispo n'entendait RIEN. ③ Proprietaire
    //  a tranché (« q10a », Wortlaut 172) : la cloche de la DISPOSITION
    //  lit la même population que le Vorschlag — l'union — et son texte
    //  nomme le motif EXACT du cas ; l'ancien texte unique aurait menti
    //  pour le cas des 7 jours.
    //
    //  LE CANAL HOMME NE BOUGE PAS (Wortlaut 163 ①, pins du n°305) :
    //  « bitte zurückbringen » reste réservé au cas « Einsatz fini » —
    //  un automate n'accuse pas un homme sur une heuristique ; écrire à
    //  l'homme pour les 7 jours reste un geste humain (Wortlaut 163 ③).
    //
    //  §39, UNE cloche par occurrence : un matériel qui remplit les DEUX
    //  conditions ne sonne qu'une fois, au motif le plus fort (Einsatz
    //  fini). La clé porte le FAIT (jour de `seit`, cohérente avec la clé
    //  du Vorschlag, Wortlaut 166 / n°346) : une nouvelle sortie fait une
    //  nouvelle occurrence, et la sentinelle retire l'ancienne (§11.1).
    // ------------------------------------------------------------
    if (!o || !o.ueberfaellig) continue;
    const faellig = Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100;
    if (faellig <= 0) continue; // tout est déjà en Prüfung
    const basis = rueckgabeFaelligBasis(o);
    if (o.einsatzVorbei)
      for (const t of (traegerVon(o) || []).filter((x) => x && x.id && (x.menge || 0) > 0))
        out.push({ id: basis + ":ma:" + t.id,
          ...materialRueckgabeFaelligNotif(t.id, { artikel: o.name, menge: t.menge, baustelle: o.baustelle }) });
    const motiv = o.einsatzVorbei
      ? "Einsatz beendet, Material noch draußen"
      : "seit über 7 Tagen draußen (Einsatz läuft noch)";
    out.push({
      id: basis + ":dispo",
      an: "dispo:material",
      typ: "material_rueckgabe_faellig",
      prioritaet: "wichtig",
      titel: "Material-Rückgabe fällig",
      text: `${o.name || "Material"} · ${faellig} · ${o.baustelle || "—"} — ${motiv}. Zurückholen oder Träger anschreiben.`,
      ziel: { view: "matverfolgung" },
    });
  }
  return out;
}

/** n°266 — LA SORTIE D'UNE FAMILLE DE RELANCES AUTOMATIQUES (§11.1).
 *
 *  Une sentinelle sait ENTRER : tant que le fait dure, elle réémet le même id
 *  déterministe et `sende` remplace. Elle ne savait pas SORTIR : le jour où le
 *  fait cesse, elle n'émet plus rien — donc plus personne ne parle de l'ancien
 *  message, et il reste, à affirmer un fait qui n'est plus vrai. Mesuré en
 *  production le 19.08 : le matériel `FINALTEST Funkgerät` était intégralement
 *  rentré (`ÜBERFÄLLIG 0`, la position avait quitté `RÜCKGABEN OFFEN`) et les
 *  TROIS cloches disaient encore « Einsatz beendet, Material noch draußen ».
 *  Famille (iii), le déclencheur manquant, côté sortie.
 *
 *  LA RÈGLE : ce que l'émetteur émettrait MAINTENANT (`sollIds`) est la seule
 *  liste légitime. Tout ce qui porte SA marque (préfixe d'id ET, si donné, un
 *  de ses types) sans y figurer n'a plus d'objet. Une seule autorité décide de
 *  l'émission ET de la survie — deux règles séparées finissent par diverger.
 *
 *  LE PRÉFIXE EST LA SIGNATURE DE L'ÉMETTEUR : sans lui on retirerait les
 *  messages du même type écrits par quelqu'un d'autre (un envoi manuel, un
 *  seed, un futur trigger serveur), qui portent un id non déterministe.
 *
 *  APPELANT : ne jamais balayer sur une source VIDE — une donnée pas encore
 *  chargée ressemble trait pour trait à un fait résolu, et le balayage
 *  effacerait tout. Le garde est chez l'appelant, qui seul sait lire sa source.
 */
export function hinfaelligeMeldungIds(liste = [], sollIds = [], { praefix, typen } = {}) {
  const marke = clean(praefix);
  if (!marke) return []; // sans signature, on ne retire rien
  const behalten = new Set((sollIds || []).filter(Boolean).map(String));
  const arten = typen && typen.length ? new Set(typen) : null;
  return (liste || [])
    .filter((n) => n && n.id && String(n.id).startsWith(marke)
      && (!arten || arten.has(n.typ))
      && !behalten.has(String(n.id)))
    .map((n) => n.id);
}

/** La marque de la famille « Rückgabe fällig » : le préfixe que
 *  `rueckgabeFaelligBasis` pose devant TOUS ses ids (position, porteur, dispo,
 *  et l'ancien `…:ma` global d'avant le n°265). */
export const RUECKGABE_FAELLIG_PRAEFIX = "material-rg-faellig:";

/** Décision sur un Vorschlag du radar → l'Einsatzplanung est informée
 *  (Wortlaut : les Vorschläge sont connectés à l'Einsatztabelle). */
export function materialVorschlagEntschiedenNotif({ titel, status, wer, notiz } = {}) {
  const ok = status === "akzeptiert";
  return {
    an: "dispo:einsatzleiter",
    typ: "material_vorschlag_entschieden",
    prioritaet: "info",
    titel: ok ? "Material-Vorschlag übernommen" : "Material-Vorschlag abgelehnt",
    text: `${titel || "Vorschlag"} — ${ok ? "übernommen" : "abgelehnt"}${wer ? " von " + wer : ""}${notiz ? " · " + notiz : ""}.`,
    ziel: { view: "matverfolgung" },
  };
}

/** Mitarbeiter hat eine Rückgabe mit Foto eingereicht: Material-Manager prüft,
 * erst seine Freigabe bucht den Bestand tatsächlich zurück. */
export function materialRueckgabePruefungNotif({ artikel, menge, baustelle, maName } = {}) {
  return {
    an: "dispo:material",
    typ: "material_rueckgabe_pruefung",
    prioritaet: "wichtig",
    titel: "Material-Rückgabe prüfen",
    text: `${maName || "Mitarbeiter"}: ${artikel || "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — Foto prüfen und freigeben.`,
    ziel: { view: "material" },
  };
}

/** Ergebnis der Materialprüfung zurück an den Mitarbeiter. */
export function materialRueckgabeEntschiedenNotif(maId, { artikel, status, notiz } = {}) {
  const ok = status === "akzeptiert";
  return {
    an: "ma:" + maId,
    typ: ok ? "material_rueckgabe_akzeptiert" : "material_rueckgabe_abgelehnt",
    prioritaet: ok ? "info" : "wichtig",
    titel: ok ? "Material-Rückgabe akzeptiert" : "Material-Rückgabe nicht akzeptiert",
    text: `${artikel || "Material"} — ${ok ? "die Rückgabe wurde freigegeben und der Bestand aktualisiert." : "bitte Rückgabe erneut prüfen"}${notiz ? " (" + notiz + ")" : ""}`,
    ziel: { tab: "material" },
  };
}

/** Le Mitarbeiter a RÉPONDU à une Übergabe déposée au point de remise.
 *  Bloc 4.1 : « acceptation totale, refus, ou réception partielle documentée »
 *  — TROIS issues, et le Lager doit lire LAQUELLE.
 *
 *  n°144 : un REFUS s'annonçait « Material-Uebergabe bestaetigt », en priorité
 *  « info », avec la quantité TOTALE (l'appelant passait `erhalten || menge`, et
 *  le `||` avalait le 0 porteur de sens), sans le motif pourtant obligatoire.
 *  Le Lager lisait donc l'exact contraire du fait. L'issue, les deux quantités
 *  et le motif voyagent maintenant avec la notification — comme le font déjà
 *  materialRueckgabeEntschiedenNotif et materialVorschlagEntschiedenNotif. */
export function materialUebergabeAnnahmeNotif({ artikel, menge, mengeAbgelehnt,
  baustelle, maName, zustand, annahme = "voll", notiz } = {}) {
  const abgelehnt = annahme === "abgelehnt";
  const teilweise = annahme === "teilweise";
  const zahl = (n) => (n == null || n === "" ? "?" : n);
  const mengen = abgelehnt
    ? ` · ${zahl(mengeAbgelehnt)} zurück ins Lager`
    : teilweise
      ? ` · ${zahl(menge)} angenommen, ${zahl(mengeAbgelehnt)} zurück ins Lager`
      : (menge == null || menge === "" ? "" : " · " + menge);
  return {
    an: "dispo:material",
    typ: abgelehnt ? "material_uebergabe_abgelehnt"
      : teilweise ? "material_uebergabe_teilweise" : "material_uebergabe_bestaetigt",
    // Un refus n'est pas une information de confort : il appelle une décision.
    prioritaet: abgelehnt || teilweise ? "wichtig" : "info",
    titel: abgelehnt ? "Material-Übergabe abgelehnt"
      : teilweise ? "Material-Übergabe nur teilweise angenommen"
        : "Material-Übergabe bestätigt",
    text: `${maName || "Mitarbeiter"}: ${artikel || "Material"}${mengen}${baustelle ? " · " + baustelle : ""}${zustand ? " · Zustand: " + zustand : ""}${notiz ? " · Grund: " + notiz : ""}.`,
    ziel: { view: "material" },
  };
}

// ============================================================
//  Todos — délégation à une Abteilung (Wortlaut 18.07 : « quand on
//  attribue un travail à une Abteilung, elle EN REÇOIT LA NOTIFICATION
//  et il lui est dit de soumettre une organisation + respecter le Frist »).
//  Le domaine ciblé (an:'dispo:<rolle>') n'est livré qu'à ce profil.
// ============================================================

/** Une tâche vient d'être ASSIGNÉE à une Abteilung → notif à ce profil :
 *  organiser + tenir la Frist. Ouvre « Meine Aufgaben » au clic. */
export function aufgabeZugewiesenNotif(besitzerRolle, { titel, deadline = null, prioritaet = "wichtig", von = null, aufgabeId = null } = {}) {   /* A7 : avec aufgabeId, id stable (aufgabeZugewiesenId.js) */
  const fristTxt = deadline ? ` Frist: ${anzeigeTag(String(deadline).slice(0, 10))}.` : ""; const id = aufgabeZugewiesenId(aufgabeId, besitzerRolle);
  return { ...(id ? { id } : {}),
    an: "dispo:" + besitzerRolle,
    typ: "aufgabe_zugewiesen",
    prioritaet: prioritaet === "kritisch" ? "kritisch" : "wichtig",
    titel: "Neue Aufgabe zugewiesen",
    text: `${titel || "Aufgabe"}${von ? " · von " + (DROLE_LABEL[von] || von) : ""} — bitte eine Organisation vorschlagen und die Frist einhalten.${fristTxt}`,
    ziel: { view: "todos" },
  };
}

// ============================================================
//  04.09.2026 (16 h 35) · PROPRIETAIRE — « LES ZIELE FIXÉS DOIVENT ÊTRE REÇUS
//  PAR LES DIFFÉRENTES ABTEILUNGEN ».
//
//  LE FAIT MESURÉ. `koordination/repository.js#zielSpeichern` écrivait le
//  Ziel et sa ligne au Verlauf (ziel_angelegt / ziel_geaendert) — et se
//  TAISAIT. L'écran qui les montre (`ziele`, TeamleiterBereich › ZieleTab)
//  n'est dans `DISPO_ALLOW` que pour master / chefin / teamleiter : les huit
//  Abteilungen de `KOORD_ROLLEN` (einsatzleiter, statistiker, lohn,
//  kraftstoff, fuhrpark, verwaltung, material, lnb) ne voyaient leur propre
//  objectif NULLE PART. On leur fixait une cible, on la jugeait
//  « erreicht / verfehlt » au trimestre, et elles ne l'avaient jamais lue.
//  C'est la famille du DÉCLENCHEUR MANQUANT, et c'est exactement le tort que
//  `aufgabeZugewiesenNotif` avait réparé pour les Aufgaben le 18.07 et
//  `berichtGemeldetNotifs` pour les Berichte le 04.09 à 14 h 25.
//
//  MÊME PATRON QUE SES DEUX SŒURS, sans rien inventer :
//   · adresse de domaine `dispo:<rolle>` — l'Abteilung visée, et elle seule ;
//   · `id` DÉTERMINISTE `ziel:<zielId>:<rolle>` : un Ziel REFORMULÉ (même id,
//     titre réécrit) remplace sa propre cloche au lieu d'en empiler une
//     seconde. C'est le même fait, pas un fait neuf — et `sende` rend
//     l'entrée d'origine intacte si rien n'a bougé ;
//   · le VERDICT porte son propre id, `ziel:<zielId>:<rolle>:status` : « on
//     t'a fixé cette cible » et « voici ce qu'on a jugé » sont deux faits
//     distincts, et le second ne doit pas effacer le premier ;
//   · `ziel: { view: ZIEL_VIEW }` — l'écran où l'Abteilung LIT ses objectifs
//     (`MeineZiele`, monté dans le coin todo comme le formulaire de Bericht).
//     Chaque profil de la matrice a « todos » : le clic ne meurt jamais
//     (`go()` filtre sur `allow` et ignore en silence ce qui n'y est pas).
//
//  Les textes restent en ALLEMAND NU, comme toutes les cloches de ce
//  fichier : c'est `NotificationCenter` qui applique `tt()` au rendu
//  (`tt(n.titel)` / `tt(n.text)`). Traduire ici figerait dans le magasin la
//  langue de celui qui a POSÉ l'objectif, pas celle de qui le lit.
// ============================================================

/** L'écran où une Abteilung lit SES Ziele (le coin todo, où `MeineZiele` est
 *  monté). Nommé une fois, ici : la cloche et le montage ne peuvent pas
 *  diverger sans que ce banc le dise. */
export const ZIEL_VIEW = "todos";

/** Libellé allemand de la période d'un Ziel (Tages- ou Wochenziel). */
export const zielPeriodeLabel = (periode) =>
  (periode === "woche" ? "Wochenziel" : periode === "tag" ? "Tagesziel" : "Ziel");

/**
 * Un Ziel vient d'être FIXÉ (ou reformulé, ou jugé) pour une Abteilung →
 * cette Abteilung l'apprend.
 *
 * `rolle`     l'Abteilung visée (`z.rolle`) — sans elle, aucune cloche : un
 *             Ziel « pour tout le monde » n'a pas de destinataire, et une
 *             adresse `dispo:` nue serait une diffusion que personne n'a
 *             demandée.
 * `zielId`    l'id du Ziel — il fait l'`id` déterministe. Sans lui, on
 *             empilerait une cloche neuve à chaque enregistrement.
 * `neu`       vrai à la POSE, faux à la reformulation : « on te fixe » et
 *             « on a réécrit ce qu'on t'avait fixé » ne se lisent pas pareil.
 * `urteil`    vrai quand c'est le VERDICT (`zielStatus`) : autre id, autre
 *             titre — l'Abteilung apprend ce qu'on a porté sur elle.
 */
export function zielZugewiesenNotif(rolle, { zielId, titel, periode = null,
  datum = null, status = null, neu = false, urteil = false,
  nachbesserung = null } = {}) {
  const r = clean(rolle);
  const zid = clean(zielId);
  if (!r || !zid) return null;
  const was = clean(titel) || "Ziel";
  const periodeTxt = zielPeriodeLabel(periode);
  const wann = String(datum || "").slice(0, 10);
  const wannTxt = wann ? ` — ${wann}` : "";
  if (urteil) {
    const bewertet = status === "erreicht" || status === "verfehlt";
    // 04.09.2026 (19 h 55) — LE TROISIÈME VERDICT : « unzureichend ». Il ne se
    // lit pas comme les deux autres, parce qu'il APPELLE UN GESTE : ce qui
    // reste à faire voyage AVEC l'avis, sinon l'Abteilung apprend qu'on lui a
    // rendu son objectif et doit aller chercher pourquoi. Même adresse et même
    // id que les deux autres verdicts (`ziel:<id>:<rolle>:status`) : c'est le
    // même fait — « voici ce que le poseur a jugé » — et le dernier remplace
    // le précédent au lieu d'en empiler un second.
    if (status === "unzureichend") {
      const nb = clean(nachbesserung);
      return {
        id: `ziel:${zid}:${r}:status`,
        an: "dispo:" + r,
        typ: "ziel_unzureichend",
        prioritaet: "wichtig",
        titel: "Ziel zurückgegeben — nachbessern",
        text: `Ziel „${was}“ (${periodeTxt})${wannTxt} unzureichend`
          + (nb ? ` — nachzubessern: ${nb}` : "")
          + " — bitte nachbessern und erneut melden.",
        ziel: { view: ZIEL_VIEW },
      };
    }
    return {
      id: `ziel:${zid}:${r}:status`,
      an: "dispo:" + r,
      typ: "ziel_bewertet",
      prioritaet: "wichtig",
      titel: "Ziel deiner Abteilung bewertet",
      text: `${was} (${periodeTxt})${wannTxt} — `
        + (bewertet ? `Ergebnis: ${status}.` : "wieder offen.")
        + " Nachzulesen unter „Meine Ziele“.",
      ziel: { view: ZIEL_VIEW },
    };
  }
  return {
    id: `ziel:${zid}:${r}`,
    an: "dispo:" + r,
    typ: "ziel_zugewiesen",
    prioritaet: "wichtig",
    titel: neu ? "Neues Ziel für deine Abteilung" : "Ziel deiner Abteilung geändert",
    text: `${was} (${periodeTxt})${wannTxt}`
      + (neu ? " — dieses Ziel wurde für deine Abteilung gesetzt."
        : " — dieses Ziel wurde neu formuliert.")
      + " Nachzulesen unter „Meine Ziele“.",
    ziel: { view: ZIEL_VIEW },
  };
}

// ============================================================
//  04.09.2026 (19 h 55 / 20 h 00) · PROPRIETAIRE — LA CLOCHE DU RETOUR.
//
//  « Celui chez qui c'est fixé doit pouvoir faire une Rückmeldung comme quoi
//  le Ziel est erledigt. Ensuite celui qui a fixé le Ziel doit pouvoir
//  prüfen » — puis, cinq minutes plus tard : « ça doit être pareil quand une
//  Aufgabe est donnée ».
//
//  Toutes les cloches de ce fichier partaient JUSQU'ICI dans un seul sens :
//  du haut vers le service. Celle-ci remonte. Sans elle, la Rückmeldung serait
//  un mot écrit dans une base que personne n'attend : le poseur devrait
//  rouvrir son écran au hasard pour découvrir qu'on l'attend, ce qui est mot
//  pour mot le tort réparé pour les Berichte le 04.09 à 14 h 25.
//
//  ADRESSE — `dispo:<poseur>` : celui qui a fixé, et lui seul. Un objectif
//  sans poseur connu n'a personne à prévenir, et on ne diffuse pas.
//  ID — `ziel:<id>:rueckmeldung` / `aufgabe:<id>:rueckmeldung` : la
//  Rückmeldung est UN fait par objectif. Une seconde Rückmeldung après un
//  retour « unzureichend » REMPLACE la première — c'est la même question
//  (« peux-tu prüfen ? »), reposée, pas deux courriers à traiter. Et l'id ne
//  porte PAS le rôle du destinataire : il changerait si le Ziel changeait de
//  poseur, et l'ancienne cloche resterait orpheline.
//  ÉCRAN — le poseur prüft là où il pose : `ziele` pour un Ziel, `todosall`
//  pour une Aufgabe (les deux écrans du cockpit de coordination). Un rôle qui
//  ne les possède pas est renvoyé sur `todos`, que les quatorze profils ont —
//  un clic ne meurt jamais.
// ============================================================
/** Les profils dont le cockpit porte les écrans de coordination. Nommés ici
 *  plutôt qu'importés de `roles.js` : ce fichier ne dépend d'aucun module,
 *  et le banc vérifie l'accord avec la matrice. */
const KOORD_LEITUNG = ["master", "chefin", "teamleiter"];
/** Où CE poseur relit ce qu'il a fixé — jamais un clic mort. */
export const zielPruefView = (rolle) =>
  (KOORD_LEITUNG.includes(clean(rolle)) ? "ziele" : ZIEL_VIEW);
export const aufgabePruefView = (rolle) =>
  (KOORD_LEITUNG.includes(clean(rolle)) ? "todosall" : ZIEL_VIEW);

/**
 * L'Abteilung signale que le Ziel est erledigt → le POSEUR est prévenu.
 * `gesetztVon` le rôle qui a fixé le Ziel ; `rolle` l'Abteilung qui rend
 * compte ; `notiz` ce qu'elle ajoute (facultatif).
 */
export function zielRueckmeldungNotif(gesetztVon, { zielId, titel, rolle = null,
  periode = null, datum = null, notiz = null } = {}) {
  const an = clean(gesetztVon);
  const zid = clean(zielId);
  if (!an || !zid) return null;
  const was = clean(titel) || "Ziel";
  const wer = clean(rolle);
  const wann = String(datum || "").slice(0, 10);
  const n = clean(notiz);
  return {
    id: `ziel:${zid}:rueckmeldung`,
    an: "dispo:" + an,
    typ: "ziel_rueckmeldung",
    prioritaet: "wichtig",
    titel: "Rückmeldung zu einem Ziel",
    text: `Rückmeldung: Ziel „${was}“ erledigt`
      + (wer ? ` (${DROLE_LABEL[wer] || wer})` : "")
      + " — bitte prüfen."
      + (wann ? ` ${zielPeriodeLabel(periode)} — ${wann}.` : "")
      + (n ? ` Notiz: ${n}` : ""),
    ziel: { view: zielPruefView(an) },
  };
}

/**
 * L'Abteilung porteuse signale que l'Aufgabe est erledigt → celui qui l'a
 * donnée est prévenu, et sait qu'il a une Prüfung à faire.
 */
export function aufgabeRueckmeldungNotif(gesetztVon, { aufgabeId, titel,
  rolle = null, deadline = null, notiz = null, blockiert = null } = {}) {   // `blockiert` : le motif d'une tâche arrêtée (V7, 25.12.) ; sa cloche a son propre numéro
  const an = clean(gesetztVon);
  const aid = clean(aufgabeId);
  if (!an || !aid) return null;
  const was = clean(titel) || "Aufgabe";
  const wer = clean(rolle);
  const frist = deadline ? ` Frist: ${anzeigeTag(String(deadline).slice(0, 10))}.` : "";
  const n = clean(notiz);
  return {
    id: `aufgabe:${aid}:${blockiert ? "blockiert" : "rueckmeldung"}`,
    an: "dispo:" + an,
    typ: "aufgabe_rueckmeldung",
    prioritaet: "wichtig",
    titel: blockiert ? "Eine Aufgabe geht nicht weiter" : "Rückmeldung zu einer Aufgabe",
    text: blockiert ? `„${was}“ geht nicht weiter${wer ? ` (${DROLE_LABEL[wer] || wer})` : ""}. Grund: ${clean(blockiert)}` : `Rückmeldung: Aufgabe „${was}“ erledigt`
      + (wer ? ` (${DROLE_LABEL[wer] || wer})` : "")
      + " — bitte prüfen." + frist
      + (n ? ` Notiz: ${n}` : ""),
    ziel: { view: aufgabePruefView(an) },
  };
}

/**
 * LE VERDICT DU POSEUR SUR UNE AUFGABE → l'Abteilung porteuse l'apprend.
 * `geprueft` clôt (Endabnahme) ; `unzureichend` rend la tâche AVEC ce qui
 * reste à faire. Un seul id (`aufgabe:<id>:<rolle>:status`) : le dernier
 * verdict remplace le précédent, comme du côté des Ziele.
 */
/** 23.09.2026 (Gate Sweep ⑩) — L'ENDABNAHME LEVÉE. Même id que l'avis
 *  « geprüft » de `aufgabeUrteilNotif` : l'Abteilung ne garde pas une cloche
 *  qui affirme une réception annulée, elle lit à la place ce qui l'a
 *  annulée, et pourquoi. */
export function aufgabePruefungAufgehobenNotif(besitzerRolle, { aufgabeId, titel,
  status = null, grund = null, wer = null } = {}) {
  const r = clean(besitzerRolle);
  const aid = clean(aufgabeId);
  if (!r || !aid) return null;
  const was = clean(titel) || "Aufgabe";
  const g = clean(grund);
  return {
    id: `aufgabe:${aid}:${r}:status`,
    an: "dispo:" + r,
    typ: "aufgabe_pruefung_aufgehoben",
    prioritaet: "wichtig",
    titel: "Endabnahme aufgehoben",
    text: `Aufgabe „${was}“ ist nicht mehr geprüft`
      + (status ? ` (jetzt: ${status})` : "")
      + (g ? ` — ${g}` : "")
      + (clean(wer) ? ` · ${clean(wer)}` : "") + ".",
    ziel: { view: ZIEL_VIEW },
  };
}

export function aufgabeUrteilNotif(besitzerRolle, { aufgabeId, titel,
  status = null, nachbesserung = null, wer = null } = {}) {
  const r = clean(besitzerRolle);
  const aid = clean(aufgabeId);
  if (!r || !aid) return null;
  const was = clean(titel) || "Aufgabe";
  if (status === "unzureichend") {
    const nb = clean(nachbesserung);
    return {
      id: `aufgabe:${aid}:${r}:status`,
      an: "dispo:" + r,
      typ: "aufgabe_unzureichend",
      prioritaet: "wichtig",
      titel: "Aufgabe zurückgegeben — nachbessern",
      text: `Aufgabe „${was}“ unzureichend`
        + (nb ? ` — nachzubessern: ${nb}` : "")
        + " — bitte nachbessern und erneut als erledigt melden.",
      ziel: { view: ZIEL_VIEW },
    };
  }
  if (status !== "geprueft") return null;
  return {
    id: `aufgabe:${aid}:${r}:status`,
    an: "dispo:" + r,
    typ: "aufgabe_geprueft",
    prioritaet: "info",
    titel: "Aufgabe abgeschlossen",
    text: `Aufgabe „${was}“ wurde geprüft und abgeschlossen`
      + (clean(wer) ? ` — ${clean(wer)}` : "") + ".",
    ziel: { view: ZIEL_VIEW },
  };
}

/** Le porteur a proposé/actualisé une organisation → l'Auftraggeber:in
 *  (Teamleiter/GF) est notifié pour l'accepter (Überwachung). */
export function organisationVorgeschlagenNotif(zugewiesenVon, { titel, besitzerRolle = null, organisationDeadline = null } = {}) {
  const dTxt = organisationDeadline ? ` (bis ${String(organisationDeadline).slice(0, 10)})` : "";
  return {
    an: "dispo:" + zugewiesenVon,
    typ: "aufgabe_organisation",
    prioritaet: "info",
    titel: "Organisation vorgeschlagen",
    text: `${besitzerRolle ? besitzerRolle + ": " : ""}${titel || "Aufgabe"} — Organisation vorgeschlagen${dTxt}. Bitte prüfen und akzeptieren.`,
    ziel: { view: "ueberwachung" },
  };
}

/** L'Auftraggeber:in a accepté l'organisation → le porteur est notifié. */
export function organisationAkzeptiertNotif(besitzerRolle, { titel } = {}) {
  return {
    an: "dispo:" + besitzerRolle,
    typ: "aufgabe_organisation_ok",
    prioritaet: "info",
    titel: "Organisation akzeptiert",
    text: `${titel || "Aufgabe"} — deine Organisation wurde akzeptiert. Bitte fristgerecht erledigen.`,
    ziel: { view: "todos" },
  };
}

/**
 * 04.09.2026 — R6 · LA CLOCHE DU RETRAIT D'UNE ORGANISATION ACCEPTÉE.
 * (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.168/l.288 : le code promettait
 * « erst zurückziehen » sans qu'aucun `zurückziehen` existe.)
 * Le porteur avait reçu `organisationAkzeptiertNotif` — « deine Organisation
 * wurde akzeptiert, bitte fristgerecht erledigen ». Retirer l'acceptation
 * sans le lui dire le laisserait organiser contre une Frist qui n'engage
 * plus personne : le geste qui défait doit parler autant que celui qui pose.
 * Le MOTIF voyage avec la cloche — c'est ce que le porteur a besoin de lire.
 */
export function organisationZurueckgezogenNotif(besitzerRolle, { titel, grund } = {}) {
  return {
    an: "dispo:" + besitzerRolle,
    typ: "aufgabe_organisation_zurueckgezogen",
    prioritaet: "wichtig",
    titel: "Organisation zurückgezogen",
    text: `${titel || "Aufgabe"} — die Annahme deiner Organisation wurde zurückgenommen.`
      + (grund ? ` Grund: ${grund}` : ""),
    ziel: { view: "todos" },
  };
}

// ============================================================
//  03.09.2026 — RENVOI #13 : UNE SUPPRESSION DÉTRUISAIT UNE DÉLÉGATION
//  SANS PRÉVENIR CELUI QUI L'AVAIT DONNÉE.
//
//  LE FAIT. Le trio de la délégation parle dans les deux sens : on
//  ASSIGNE (aufgabeZugewiesenNotif → le porteur), le porteur PROPOSE
//  (organisationVorgeschlagenNotif → le zugewiesenVon), l'Auftraggeber:in
//  ACCEPTE (organisationAkzeptiertNotif → le porteur). Il manquait le
//  quatrième geste, et c'est le seul irréversible : la SUPPRESSION.
//  `koordination/repository.js` porte `todoLoeschen` — nommée dans la
//  dette connue de la garde n158 (BEKANNT.koordination) — et rien ne
//  part vers le `zugewiesenVon`. Celui qui a délégué un travail et
//  attend un rendu voyait sa ligne disparaître de l'écran
//  « Überwachung » sans un mot : ni « c'est fait », ni « c'est annulé ».
//  Le silence se lit comme un oubli, et la relance part chez quelqu'un
//  qui n'a plus rien à rendre.
//
//  CE QUI EST POSÉ ICI, ET SEULEMENT ÇA. Le payload. `koordination/` ne
//  m'appartient pas : c'est son agent qui appellera cette fonction depuis
//  `todoLoeschen` (voir `offen`). Une fonction exportée que personne
//  n'appelle encore est visible, testée, et ne ment sur rien — l'inverse
//  d'une notification bricolée à la va-vite dans le module voisin.
//
//  LECTURE PRUDENTE (non tranchée mot pour mot) : priorité `wichtig`,
//  pas `kritisch`. La suppression est un FAIT ACCOMPLI — demander un
//  accusé de réception à celui qui la subit ne lui rend rien et
//  encombrerait « Zu erledigen » d'une case à cocher sans objet.
//  `wichtig` suffit à ce que l'avis reste ouvert TANT QU'IL N'EST PAS LU
//  (logic.istOffen) : il ne peut pas passer inaperçu. Et pas d'`id`
//  déterministe : chaque suppression est un fait distinct, aucune n'en
//  remplace une autre dans la cloche.
// ============================================================

/** Renvoi #13 — une Aufgabe déléguée vient d'être SUPPRIMÉE : celui qui
 *  l'avait confiée (`zugewiesenVon`, un profil Dispo) l'apprend, avec le
 *  titre, l'Abteilung qui la portait et l'auteur de la suppression.
 *  `wer` reste optionnel : on ne nomme jamais quelqu'un que l'appelant
 *  n'a pas nommé — mieux vaut un avis sans auteur qu'un auteur inventé. */
export function aufgabeGeloeschtNotif(zugewiesenVon, { titel, besitzerRolle = null, wer = null, deadline = null } = {}) {
  const fristTxt = deadline ? ` Frist war: ${anzeigeTag(String(deadline).slice(0, 10))}.` : "";
  return {
    an: "dispo:" + zugewiesenVon,
    typ: "aufgabe_geloescht",
    prioritaet: "wichtig",
    titel: "Aufgabe gelöscht",
    text: `${besitzerRolle ? besitzerRolle + ": " : ""}${titel || "Aufgabe"} — diese Aufgabe wurde gelöscht${wer ? " von " + wer : ""}. Sie wird nicht mehr bearbeitet.${fristTxt}`,
    ziel: aufgabeGeloeschtZiel(zugewiesenVon),   // L8 v2 (30.11, C49) : la cible suit le menu du délégant
  };
}

// ============================================================
//  05.09.2026 · S74 — L'ESCALADE D'UNE AUFGABE À LAQUELLE PERSONNE NE
//  RÉPOND. « Mardi 29.09, 09 h 30 — rien n'est venu de Lukas : pas
//  d'organisation soumise, pas de statut. L'escalade part : cloche
//  `kritisch` chez Jörg ET chez Sabine, AVEC LE NOM DE L'OBJET. »
//
//  QUI EST APPELÉ, ET POURQUOI CEUX-LÀ. Deux adresses, pas une :
//   · LE POSEUR (`aufgabePoseur` — `gesetztVon`, sinon `zugewiesenVon`) :
//     c'est lui qui attend, et lui seul peut réattribuer ou relancer.
//   · LA GESCHÄFTSFÜHRUNG (`chefin`) : la signature d'échec du scénario la
//     nomme — « l'escalade n'arrive qu'à Jörg et pas à Sabine ». Une
//     escalade qui ne monte pas d'un cran n'est pas une escalade.
//  Quand le poseur EST la chefin, une seule cloche part : on ne sonne pas
//  deux fois la même personne pour le même fait.
//
//  UNE SEULE CLOCHE PAR TÂCHE, QUOI QU'IL ARRIVE. Bord (3) du scénario :
//  « la sentinelle repasse toutes les heures : UNE SEULE cloche d'escalade
//  par tâche, pas une par passage ». D'où l'`id` DÉTERMINISTE
//  `aufgabe-eskal:<todoId>:<destinataire>` — `sende` remplace par id, donc
//  vingt-quatre passages en vingt-quatre heures laissent UNE entrée, pas
//  vingt-quatre. Et le préfixe est la SIGNATURE de l'émetteur : c'est par
//  lui que la sentinelle RETIRE (§11.1) le jour où la réponse arrive.
//
//  `kritisch` et pas `wichtig` : une `wichtig` sort de « Zu erledigen » dès
//  que la cloche est ouverte une fois ; une escalade doit rester sous les
//  yeux jusqu'à un accusé explicite (§5). Même lecture que Q21.
//
//  Le texte est en ALLEMAND NU comme toutes les cloches de ce fichier —
//  `NotificationCenter` applique `tt()` au rendu. Le NOM DE L'OBJET n'y est
//  pas traduit : c'est un titre écrit par un homme.
// ============================================================
export const AUFGABE_ESKALATION_PRAEFIX = "aufgabe-eskal:";
export const AUFGABE_ESKALATION_TYP = "aufgabe_eskaliert";
/** Le cran au-dessus, appelé EN PLUS du poseur. Nommé ici, une fois. */
export const AUFGABE_ESKALATION_UEBER = ["chefin"];

/** L'id déterministe d'une escalade : la tâche, son destinataire ET son porteur (F1, M3 vague 3, 30.11.2026, C43 : une escalade retirée ne revit jamais — 1064, et 20261130133000 au serveur ; sans le porteur, une tâche RÉATTRIBUÉE ne s'escaladait plus. Un nouveau porteur ouvre un nouvel épisode, le même garde le sien ; sans porteur, l'id d'avant. Le serveur, aufgabe_eskalation_soll 20261130193000, calcule le même). */ export const aufgabeEskalationTraeger = (t) => (t && (clean(t.besitzerRolle) || clean(t.besitzerId))) || "";   // le porteur : l'Abteilung, sinon la personne (un id, jamais un nom)
export const aufgabeEskalationId = (todoId, an, traeger = "", episode = "") =>
  AUFGABE_ESKALATION_PRAEFIX + String(todoId || "") + ":" + String(an || "") + (clean(traeger) ? ":" + clean(traeger) : "") + (episode ? ":" + episode : "");   // G4 (20261130198200) : l'épisode
/** G4 (M3 vague 4, 30.11.2026, C43, 20261130198200) : l'ÉPISODE d'une escalade — sous read_from["koordination:eskalation_episode_1130"] = "an", l'instant de la dernière réattribution (uebergabeAm, posé par todoSpeichern en toISOString), s'il a EXACTEMENT cette forme ; sinon "" (l'id d'avant). Un retour au même porteur (A → B → A) ouvre ainsi un nouvel épisode. Même règle que aufgabe_eskalation_soll. Aucune ligne ajoutée. */ export const ESKALATION_EPISODE_SCHALTER = "koordination:eskalation_episode_1130"; export const aufgabeEskalationEpisode = (t) => { let an = false; try { an = schalterAn(ESKALATION_EPISODE_SCHALTER) === true; } catch { an = false; } const u = t && t.uebergabeAm; return an && typeof u === "string" && /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(u) ? u : ""; };
/**
 * Les cloches d'escalade d'un lot de tâches SANS RÉPONSE.
 * `faellige`  ce que `eskalationsFaelligeAufgaben` (koordination/logic.js) a
 *             désigné — la RÈGLE vit dans son module, pas ici ; ce fichier
 *             ne fabrique que des payloads, comme ses voisines.
 * `poseurVon` comment lire le poseur d'une tâche (`aufgabePoseur`), passé
 *             par l'appelant : ce fichier reste libre du métier.
 */
export function aufgabeEskalationNotifikationen(faellige = [],
  { poseurVon = (t) => (t && (t.gesetztVon || t.zugewiesenVon)) || null,
    ueber = AUFGABE_ESKALATION_UEBER, stunden = 24 } = {}) {
  const out = [];
  for (const t of faellige || []) {
    if (!t || !t.id) continue;
    const poseur = clean(poseurVon(t));
    if (!poseur) continue;   // sans poseur, personne n'attend : pas d'escalade
    const empfaenger = [];
    for (const r of [poseur, ...(ueber || [])]) {
      const x = clean(r);
      if (x && !empfaenger.includes(x)) empfaenger.push(x);
    }
    const fristTxt = t.deadline ? ` Frist: ${anzeigeTag(String(t.deadline).slice(0, 10))}.` : "";
    const wer = DROLE_LABEL[clean(t.besitzerRolle)] || clean(t.besitzerRolle) || "die zuständige Abteilung";   // JUMEAU-2 24.12. : le nom du profil, plus son code (même mot au serveur : 20261224006800)
    for (const an of empfaenger)
      out.push({
        id: aufgabeEskalationId(t.id, an, aufgabeEskalationTraeger(t), aufgabeEskalationEpisode(t)),
        an: "dispo:" + an,
        typ: AUFGABE_ESKALATION_TYP,
        prioritaet: "kritisch",
        titel: "Aufgabe eskaliert — keine Rückmeldung",
        // Le NOM de l'objet, en clair : une escalade anonyme envoie
        // chercher, elle n'appelle pas.
        text: `${t.titel || "Aufgabe"} — ${wer} hat seit über ${stunden} Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.${fristTxt}`,
        ziel: { view: "ueberwachung" },
      });
  }
  return out;
}

// ============================================================
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q21) : LE RETRAIT D'UN DROIT SE DIT À
//  L'INTÉRESSÉ, ET À LUI SEUL.
//
//  LE FAIT MESURÉ (banc R06/A12, preuve ③, 03.09) : `saveRollen` écrit la
//  base (`setDroles`), écrit le Verlauf (`rollen_geaendert`, n°169),
//  affiche un toast À CELUI QUI RÈGLE et recharge SA liste de comptes —
//  quatre gestes, aucun vers la personne réglée. Elle découvre au hasard,
//  à la prochaine ouverture, qu'un écran a disparu de son menu.
//
//  POURQUOI IL FALLAIT UNE ADRESSE NEUVE : le même banc l'a chiffré —
//  passer par `dispo:lohn` préviendrait les 1..n autres porteurs du profil
//  PLUS l'Administrator, et pas spécialement l'intéressée. D'où
//  `konto:<id>` (Q21, logic.js) : le seul destinataire est le compte.
//
//  LECTURES PRUDENTES écrites ici :
//   · PRIORITÉ `kritisch`. Une notification `wichtig` sort de « Zu
//     erledigen » dès qu'elle est LUE, c'est-à-dire dès que la cloche est
//     ouverte une fois. `kritisch` y reste jusqu'à un « Zur Kenntnis
//     genommen » explicite (§5, logic.istOffen + aktionenFuer) : le
//     changement de ce qu'on a le droit de faire ne se perd pas dans un
//     défilement. C'est la lecture qui ne cache rien.
//   · PAS D'`id` DÉTERMINISTE. Deux changements successifs sont deux
//     faits ; un id par compte ferait que le second EFFACE le premier
//     (repository.sende remplace par id, et statusVergessen jetterait
//     l'accusé déjà donné). On garde donc l'histoire entière.
//   · LE TITRE EST NEUTRE — « Recht geändert ». La fonction sert le cas
//     du RETRAIT, mais le même geste peut ajouter : annoncer « entzogen »
//     là où quelqu'un vient de recevoir un droit serait faux. Le corps du
//     texte, lui, nomme ce qui a bougé et renvoie à la page du compte.
//   · `bereich` et `drole` sont TOUS DEUX optionnels et n'apparaissent
//     que s'ils sont fournis : on n'invente pas un domaine que
//     l'appelant n'a pas nommé.
// ============================================================

/** Q21 — « Recht geändert » à l'adresse personnelle `konto:<id>`.
 *  `kontoId` : l'identifiant du COMPTE (profiles.id) ; `name` : la personne
 *  (pour le texte) ; `drole` : le profil concerné ; `bereich` : le domaine
 *  d'écriture concerné ; `wer` : qui a fait le changement.
 *  Appelée par `saveRollen` (agent app-jsx) après l'écriture des rôles.
 *  ⚠ Sans `kontoId`, l'adresse ne désigne personne — on rend `null` plutôt
 *  qu'une cloche adressée à `konto:` qui n'atteindrait jamais quiconque et
 *  ferait croire à l'émetteur que la personne a été prévenue. */
export function rechtEntzogenNotif({ kontoId, name, drole, bereich, wer } = {}) {
  const id = clean(kontoId);
  if (!id) return null;
  const teile = [];
  if (clean(drole)) teile.push("Profil: " + clean(drole));
  if (clean(bereich)) teile.push("Bereich: " + clean(bereich));
  const was = teile.length ? " · " + teile.join(" · ") : "";
  return {
    an: kontoAdresse(id),
    typ: "recht_geaendert",
    prioritaet: "kritisch",
    titel: "Recht geändert",
    text: `${clean(name) || "Dein Konto"}${was} — deine Rechte wurden geändert${clean(wer) ? " von " + clean(wer) : ""}. Bitte prüfe unter „Mein Konto“, was du jetzt sehen und schreiben darfst.`,
    ziel: { view: "konto" },
  };
}

// ============================================================
//  04.09.2026 (20 h 05) — PROPRIETAIRE : « LES PROFILS NE REÇOIVENT PAS DE
//  NOTIFICATIONS CENTRALES QUAND ILS REÇOIVENT LES MESSAGES. »
//
//  LE FAIT MESURÉ, LES DEUX SENS DU MÊME FIL.
//   · `chatRepository.dispoSenden` (bureau → chantier) prévenait l'équipe
//     planifiée : `typ:'chat_dispo'`, id `chat_dispo:<konv>:ma:<id>` — UNE
//     cloche par fil et par personne, remplacée à chaque message. Rien ne
//     partait vers les AUTRES profils du bureau : deux Einsatzleiter sur le
//     même chantier ne savaient pas ce que l'autre avait promis.
//   · `chatRepository.senden` (chantier → bureau) ne prévenait PERSONNE. La
//     question posée depuis le chantier attendait que quelqu'un rouvre
//     l'écran par hasard. C'est LE tort que Proprietaire nomme.
//
//  UNE SEULE FABRIQUE POUR LES DEUX SENS. Deux fabriques de cloches sur le
//  même fait finissent par diverger (leçon des n°268/269 : c'est alors l'avis
//  qui survit à son fait) — d'où cette fonction unique, pure, appelée par les
//  deux portes. Le module `chat` ne construit plus AUCUN payload lui-même.
//
//  L'ID EST DÉTERMINISTE PAR (MESSAGE × DESTINATAIRE) :
//      chat:<konvId>:<msgId ou ts>:<canal>
//  « un message = une cloche, jamais deux pour le même fait » (ordre du
//  04.09). Un rejeu après coupure retombe sur le MÊME `msgId` (Q31 :
//  `sendeSchluessel` → id stable), donc sur la MÊME cloche : `sende` rend
//  l'entrée d'origine avec sa date de naissance au lieu d'en empiler une
//  seconde. Ce qui CHANGE par rapport à `chat_dispo` : deux messages
//  distincts font désormais deux cloches — parce que ce sont deux faits, et
//  qu'écraser le premier effacerait une consigne que personne n'a lue.
//
//  JAMAIS À L'ÉMETTEUR. On ne s'annonce pas à soi-même ce qu'on vient
//  d'écrire ; et une cloche à soi ferait remonter un badge que le geste même
//  vient de solder.
//
//  PRIORITÉ `wichtig` — et c'est une décision, pas un défaut. L'ancien
//  `chat_dispo` partait en `prioritaet:'normal'`, qui n'est PAS un des trois
//  niveaux de la maison (kritisch / wichtig / info) : `istOffen` le lisait
//  donc comme « ne bloque jamais », et la cloche ne comptait dans aucun
//  badge. C'est très exactement ce que Proprietaire a vu — un message reçu, aucun
//  signe. `wichtig` reste ouvert TANT QU'IL N'EST PAS LU, puis sort tout
//  seul ; il ne réclame aucun accusé explicite, contrairement à `kritisch`.
//
//  LES TEXTES SONT EN ALLEMAND NU, comme toute cloche de ce fichier :
//  `NotificationCenter` applique `tt()` au rendu. Traduire ici figerait la
//  langue de celui qui a ÉCRIT, pas celle de qui lit.
// ============================================================

/** La marque de la famille — l'émetteur signe, donc il peut retirer (§11.1). */
export const CHAT_NACHRICHT_PRAEFIX = "chat:";

/** Le TYPE de la famille : un seul, pour les deux sens du fil. */
export const CHAT_NACHRICHT_TYP = "chat_nachricht";

/** Longueur de l'aperçu d'un message dans la cloche. Au-delà, la cloche
 *  raconterait le fil au lieu d'y renvoyer. */
export const CHAT_VORSCHAU_MAX = 80;

/** La base d'id d'UN message : (fil × message). Le canal s'y ajoute. */
export function chatNotifBasis(konvId, msgId) {
  const k = clean(konvId);
  const m = clean(msgId);
  return (k && m) ? `${CHAT_NACHRICHT_PRAEFIX}${k}:${CHAT_NACHRICHT_PRAEFIX.length + k.length + 1 + m.length + 42 > 160 ? m.slice(-24).replace(/^[^a-zA-Z0-9]+/, "") : m}` : null;   // A5 (23.12) : le serveur coupe un id de cloche à 160 signes (quelleVon) et le destinataire, écrit à la FIN (« :ma:<uuid> », 42 signes au plus), tombait : cloche refusée (42501). Trop long → la fin de l'id du message (la fin de son uuid) ; court → l'id d'avant
}

/** L'aperçu : une seule ligne, bornée. Un message vide n'invente pas de texte
 *  — une pièce jointe seule se dit comme telle par l'appelant. */
export function chatVorschau(text, max = CHAT_VORSCHAU_MAX) {
  const t = clean(String(text ?? "").replace(/\s+/g, " "));
  if (!t) return "";
  return t.length > max ? t.slice(0, max) + "…" : t;
}

/**
 * Les cloches d'UN message de fil de chantier — une par destinataire.
 *
 * `konvId`           le fil (sa clé est la même des deux côtés).
 * `baustelle`        le chantier, pour le titre.
 * `vonRolle`         le profil Dispo qui écrit (bureau → chantier), ou null.
 * `vonMaId`          l'identifiant du Mitarbeiter qui écrit, ou null.
 * `vonName`          le nom affiché de l'auteur (jamais « — » dans le texte).
 * `text`             le message ; l'aperçu en est borné.
 * `msgId`            l'id du message — il fait l'id déterministe. À défaut,
 *                    `ts`. Sans l'un ni l'autre : AUCUNE cloche, plutôt qu'un
 *                    `id: undefined` qui écraserait l'id généré par `sende`.
 * `empfaengerRollen` les profils Dispo à prévenir (l'émetteur en est retiré).
 * `empfaengerMaIds`  les Mitarbeiter à prévenir (idem).
 *
 * Rend `[]` quand il n'y a rien à annoncer : pas de fil, pas d'id de message,
 * pas de destinataire, ou un message vide sans pièce jointe.
 */
export function chatNachrichtNotifs({ konvId, baustelle = "", vonRolle = null,
  vonMaId = null, vonName = "", text = "", msgId = null, ts = null,
  datei = false, empfaengerRollen = [], empfaengerMaIds = [] } = {}) {
  const basis = chatNotifBasis(konvId, msgId || ts);
  if (!basis) return [];
  const vorschau = chatVorschau(text);
  if (!vorschau && !datei) return [];
  const von = clean(vonName);
  const autor = (von && von !== "—") ? von : (clean(vonRolle) || "Josan");
  const bs = clean(baustelle) || "Baustelle";
  const titel = `Neue Nachricht: ${bs}`;
  const inhalt = `${autor}: ${vorschau || "📎 Datei"}`;
  const vr = clean(vonRolle);
  const vm = clean(vonMaId);
  const out = [];
  const gesehen = new Set();
  const lege = (kanal, an, ziel) => {
    if (gesehen.has(kanal)) return; // un destinataire, une cloche
    gesehen.add(kanal);
    out.push({
      id: `${basis}:${kanal}`,
      an,
      typ: CHAT_NACHRICHT_TYP,
      prioritaet: "wichtig",
      titel,
      text: inhalt,
      ziel,
    });
  };
  for (const roh of empfaengerRollen || []) {
    const r = clean(roh);
    if (!r || r === vr) continue; // jamais à l'émetteur
    // Le profil Dispo lit les fils dans son écran « Mitteilungen » ; `konvId`
    // dit LEQUEL ouvrir (App.jsx › oeffneZiel → DispoChatFaeden#fokusKonvId).
    lege("dispo:" + r, "dispo:" + r, { view: "msgs", konvId: clean(konvId) });
  }
  for (const roh of empfaengerMaIds || []) {
    const id = clean(roh);
    if (!id || id === vm) continue; // jamais à l'émetteur
    // Le Mitarbeiter lit ses fils dans son onglet « Chat » — comme le faisait
    // déjà `chat_dispo`, et comme `anschlagNotif` le fait pour le Brett.
    lege("ma:" + id, "ma:" + id, { tab: "chat" });
  }
  return out;
}

// ------------------------------------------------------------
//  LE FIL « MITTEILUNGEN » (state:msgs, legacy) — MÊME TORT, AUTRE MODULE.
//
//  Mesuré le 04.09 : `MsgsView#send` et `MsgsView#broadcast` (App.jsx)
//  écrivaient dans `state:msgs` et ne faisaient sonner AUCUNE cloche — le
//  Mitarbeiter n'apprenait le message qu'en ouvrant l'onglet, et le
//  « 📢 An ALLE » n'atteignait donc personne activement. L'écran promet
//  pourtant, mot pour mot côté salarié : « die zuständige Stelle sieht es
//  sofort ».
//
//  Ce payload est le pendant de `chatNachrichtNotifs` pour ce fil-là : id
//  déterministe par (message × destinataire) — un renvoi du même message ne
//  sonne pas deux fois — et `ziel:{tab:"chat"}`, l'onglet où le Mitarbeiter
//  lit ses Mitteilungen (le même que `anschlagNotif`).
// ------------------------------------------------------------
export const MITTEILUNG_PRAEFIX = "mitteilung:";

/** Une Mitteilung de la Disposition → LE Mitarbeiter visé. `null` sans
 *  destinataire ni message : une cloche adressée à « ma: » n'atteint
 *  personne, et son émetteur croirait avoir prévenu quelqu'un. */
export function mitteilungNotif(maId, { msgId, text = "", von = "", thema = "" } = {}) {
  const id = clean(maId);
  const mid = clean(msgId);
  const vorschau = chatVorschau(text);
  if (!id || !mid || !vorschau) return null;
  const wer = clean(von) || "Disposition";
  const th = clean(thema);
  return {
    id: `${MITTEILUNG_PRAEFIX}${mid}:ma:${id}`,
    an: "ma:" + id,
    typ: "mitteilung",
    prioritaet: "wichtig",
    titel: "Neue Mitteilung" + (th ? ` · ${th}` : ""),
    text: `${wer}: ${vorschau}`,
    ziel: { tab: "chat" },
  };
}

/** §11.1 — les cloches de CE fil posées pour CE destinataire. L'émetteur
 *  retire avec la marque qu'il a lui-même écrite : ouvrir un fil solde ce
 *  qu'il restait à y lire, sans toucher aux cloches des autres fils. */
export function chatNotifIdsFuerKanal(liste = [], konvId, kanal) {
  const k = clean(konvId);
  const c = clean(kanal);
  if (!k || !c) return [];
  const anfang = `${CHAT_NACHRICHT_PRAEFIX}${k}:`;
  const ende = `:${c}`;
  return (liste || [])
    .filter((n) => n && n.typ === CHAT_NACHRICHT_TYP && n.id
      && String(n.id).startsWith(anfang) && String(n.id).endsWith(ende))
    .map((n) => n.id);
}

// ------------------------------------------------------------
//  05.09.2026 · S23 — LA SCHULUNG NE SONNAIT NULLE PART.
//
//  MESURÉ (SZENARIEN-100 · S23, tableau d'impact, ligne « Notifications » :
//  « une cloche par homme, dans SA langue ») : `schulungSpeichern` traçait au
//  Verlauf (`schulung_angelegt`, n°158) et n'émettait AUCUNE notification.
//  Le mot `schulung_angekuendigt` n'existait dans aucun fichier de `src/`.
//  Conséquence à l'écran : la Verwaltung enregistre une Gruppenschulung de
//  deux jours qui rend CINQ hommes non planifiables — et aucun des cinq n'en
//  est averti. Il l'apprend le matin du 21, en arrivant sur un chantier où
//  il n'est plus posé. C'est exactement le tort du n°33 : la maison décide
//  pour quelqu'un sans le lui dire.
//
//  DEUX ADRESSES, UNE RÈGLE — celle du n°425 (Proprietaire, 02.09) : « alle » veut
//  dire tout le monde. Une Schulung NOMMÉE va à son homme (`ma:<id>`) ; une
//  Gruppenschulung (`mitarbeiterId` vide, le formulaire dit « leer = alle »)
//  part à `ma:*`, l'adresse de diffusion que `pruefeEmpfaenger` reconnaît
//  depuis toujours et que `wirdGeliefert` remet à CHAQUE Mitarbeiter. Une
//  seule cloche écrite, cinq hommes servis — et jamais une boucle sur les
//  Stammdaten, qui aurait fait dépendre l'avis de la liste chargée ce jour-là.
//
//  LA LANGUE DU LECTEUR, PAS CELLE DE L'ÉMETTRICE. Le titre est la clef
//  « Schulung angelegt », DÉJÀ traduite dans les cinq langues (i18n.auto.js,
//  la même que le Verlauf affiche) ; le corps part en `textTeile` (n°163 ②,
//  posé le 05.09 pour S17) : les mots se traduisent chez le lecteur, le thème
//  et les dates se recopient. Adem lit son turc, Ionuț son roumain, sans
//  qu'un seul mot muet neuf entre au dictionnaire.
//
//  `ziel` mène au PROFIL, jamais au Wochenplan (n°33 : on ne réclame pas une
//  lecture à quelqu'un qui n'a nulle part où la faire) — l'écran dont l'aide
//  de la maison dit « Der Mitarbeiter sieht seine Nachweise im Profil ».
//
//  L'ID EST DÉRIVÉ DE LA SCHULUNG : réenregistrer la même fiche ne fait pas
//  sonner deux fois (garde de répétition de `sende`, 08.08).
// ------------------------------------------------------------
export const SCHULUNG_ANGEKUENDIGT_PRAEFIX = "schulung-angekuendigt:";
export const SCHULUNG_ANGEKUENDIGT_TYP = "schulung_angekuendigt";

/** « 2026-09-21 » → « 21.09.2026 ». Un morceau `{ v }` se recopie tel quel :
 *  il ne doit donc dépendre d'aucune locale active au moment de l'ÉMISSION —
 *  c'est le lecteur qui compte, et il lira la même date que le contrat. */
const tagDe = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "").trim());
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
};

/** L'avis « une formation est posée » — `null` quand il n'y a rien à
 *  annoncer (pas de thème, pas de date, pas d'identifiant de Schulung :
 *  une cloche sans objet ferait croire à un avertissement).
 *  `mitarbeiterId` vide = Gruppenschulung = `ma:*` (n°425). */
export function schulungAngekuendigtNotif(schulung) {
  const s = schulung || {};
  const id = clean(s.id);
  const thema = clean(s.thema);
  const von = tagDe(s.von || s.datum);
  const bis = tagDe(s.bis || s.bisDatum || s.von || s.datum);
  if (!id || !thema || !von) return null;
  const maId = clean(s.mitarbeiterId);
  const teile = [{ v: thema }, { t: "von" }, { v: von }];
  // Une formation d'un seul jour ne dit pas « von 21.09 bis 21.09 » : elle
  // dit sa date. Le morceau « bis » n'entre que s'il ajoute quelque chose.
  if (bis && bis !== von) teile.push({ t: "bis" }, { v: bis });
  if (!maId) teile.push({ t: "alle" });
  return {
    id: SCHULUNG_ANGEKUENDIGT_PRAEFIX + id,
    an: maId ? "ma:" + maId : "ma:*",
    typ: SCHULUNG_ANGEKUENDIGT_TYP,
    // `wichtig` et non `kritisch` : l'homme doit la LIRE (elle ferme ses
    // journées), mais la maison ne lui demande pas d'accuser réception d'une
    // décision qui ne lui laisse pas le choix (§5).
    prioritaet: "wichtig",
    titel: "Schulung angelegt",
    // Le plat reste allemand — c'est la retombée de tout ce qui ne connaît
    // pas `textTeile` (push, exports). `textTeile` est ce que la cloche lit.
    text: `${thema} · ${von}${bis && bis !== von ? `–${bis}` : ""}`,
    textTeile: teile,
    ziel: { tab: "profil" },
  };
}

// ============================================================
//  29.09.2026 · D4 — LES DEUX CLOCHES DU REGISTRE DES DÉCISIONS (F5).
//
//  CE QU'ELLES FERMENT. Un fait de la file attend une Abteilung : celle que
//  la règle nomme `besitzer`. Quand quelqu'un d'autre le ferme avec un motif
//  — la Geschäftsführung, le Teamleiter —, cette Abteilung continuerait de
//  chercher une anomalie déjà tranchée. Famille (iii), le déclencheur
//  manquant : le fait est décidé, et rien ne le porte à qui l'attendait.
//
//  L'IDENTIFIANT EST DÉTERMINISTE. `entscheidung:<id>:geschlossen` — un même
//  fait fermé deux fois (repris, puis refermé) remplace sa propre cloche au
//  lieu d'en empiler une seconde ; la reprise porte l'autre suffixe, parce
//  que ce n'est pas le même message.
//
//  LE MOTIF VOYAGE AVEC. Une cloche qui dirait « c'est clos » sans dire
//  pourquoi serait le refus muet du 09.08, transporté par un autre canal.
// ============================================================
const entscheidungText = (text) => clean(text) || "Entscheidung";

/** Le fait a été fermé par une décision nommée — l'Abteilung qui l'attendait
 *  l'apprend, avec le motif et la main. */
export function entscheidungGeschlossenNotif(besitzer, { id, text = null,
  grund = null, wer = null, view = null } = {}) {
  const an = clean(besitzer);
  const kennung = clean(id);
  if (!an || !kennung) return null;
  const motiv = clean(grund);
  const hand = clean(wer);
  return {
    id: `entscheidung:${kennung}:geschlossen`,
    an: "dispo:" + an,
    typ: "entscheidung_geschlossen",
    prioritaet: "wichtig",
    titel: "Entscheidung geschlossen",
    text: `„${entscheidungText(text)}“ wurde mit Grund geschlossen`
      + (hand ? ` von ${hand}` : "")
      + (motiv ? `: ${motiv}` : "."),
    // Le lecteur retrouve la file là où elle vit. `go()` filtre sur les
    // droits du profil : une vue qu'il n'a pas est ignorée, jamais ouverte.
    ziel: { view: clean(view) || "koord" },
  };
}

/** 01.10.2026 · S4 (Wortlaut 274, §9) — LE REPORT. « Une situation revient à
 *  la date convenue. » Celui dont c'est le métier doit apprendre que sa tâche
 *  a été repoussée, PAR QUI et JUSQU'À QUAND : sans cette cloche, elle
 *  disparaîtrait de son Kompass sans un mot, ce qui est exactement le faux
 *  vert que la file existe pour empêcher. Le titre dit en toutes lettres que
 *  rien n'est fermé. */
export function entscheidungVertagtNotif(besitzer, { id, text = null, bis = null,
  grund = null, wer = null, view = null } = {}) {
  const an = clean(besitzer);
  const kennung = clean(id);
  if (!an || !kennung) return null;
  const motiv = clean(grund);
  const hand = clean(wer);
  const datum = clean(bis);
  return {
    id: `entscheidung:${kennung}:vertagt:${datum}`,
    an: "dispo:" + an,
    typ: "entscheidung_vertagt",
    prioritaet: "wichtig",
    titel: "Entscheidung vertagt — sie bleibt offen",
    text: `„${entscheidungText(text)}“ kommt am ${tagDe(datum) || datum || "—"} zurück`
      + (hand ? ` — vertagt von ${hand}` : "")
      + (motiv ? `: ${motiv}` : "."),
    ziel: { view: clean(view) || "koord" },
  };
}

/** 01.10.2026 · S4 (Wortlaut 274, §9) — LE REFUS MOTIVÉ. « Un refus répété
 *  n'efface pas une obligation active. » La cloche porte donc le motif ET le
 *  fait que la tâche reste : celui qui l'attend ne doit pas la croire close.
 *  L'identifiant porte l'heure, parce qu'un second refus est un second fait,
 *  et qu'écraser le premier effacerait la répétition que le §9 veut voir. */
export function entscheidungAbgelehntNotif(besitzer, { id, text = null,
  grund = null, wer = null, zeit = null, view = null } = {}) {
  const an = clean(besitzer);
  const kennung = clean(id);
  if (!an || !kennung) return null;
  const motiv = clean(grund);
  const hand = clean(wer);
  return {
    id: `entscheidung:${kennung}:abgelehnt:${clean(zeit)}`,
    an: "dispo:" + an,
    typ: "entscheidung_abgelehnt",
    prioritaet: "wichtig",
    titel: "Entscheidung abgelehnt — die Pflicht bleibt bestehen",
    text: `„${entscheidungText(text)}“ wurde abgelehnt`
      + (hand ? ` von ${hand}` : "")
      + (motiv ? `: ${motiv}` : ".")
      + " Der Vorgang bleibt offen.",
    ziel: { view: clean(view) || "koord" },
  };
}

/** 01.10.2026 · S4 — LE RETRAIT D'UN REPORT OU D'UN REFUS. La tâche revient
 *  dans la liste de celui dont c'est le métier : il l'apprend avant de la
 *  revoir apparaître. */
export function entscheidungAufschubZurueckNotif(besitzer, { id, text = null,
  art = null, grund = null, wer = null, view = null } = {}) {
  const an = clean(besitzer);
  const kennung = clean(id);
  if (!an || !kennung) return null;
  const motiv = clean(grund);
  const hand = clean(wer);
  return {
    id: `entscheidung:${kennung}:aufschub-zurueck:${clean(art)}`,
    an: "dispo:" + an,
    typ: "entscheidung_aufschub_zurueckgenommen",
    prioritaet: "wichtig",
    titel: "Vertagung oder Ablehnung zurückgenommen",
    text: `„${entscheidungText(text)}“ steht wieder ohne Aufschub in der Liste`
      + (hand ? ` — zurückgenommen von ${hand}` : "")
      + (motiv ? `: ${motiv}` : "."),
    ziel: { view: clean(view) || "koord" },
  };
}

/** La décision a été reprise — le fait redevient ouvert, et celui qui
 *  l'attendait doit le savoir avant de le revoir apparaître. */
export function entscheidungGeoeffnetNotif(besitzer, { id, text = null,
  grund = null, wer = null, view = null } = {}) {
  const an = clean(besitzer);
  const kennung = clean(id);
  if (!an || !kennung) return null;
  const motiv = clean(grund);
  const hand = clean(wer);
  return {
    id: `entscheidung:${kennung}:geoeffnet`,
    an: "dispo:" + an,
    typ: "entscheidung_geoeffnet",
    prioritaet: "wichtig",
    titel: "Entscheidung wieder offen",
    text: `„${entscheidungText(text)}“ ist wieder offen`
      + (hand ? ` — zurückgenommen von ${hand}` : "")
      + (motiv ? `: ${motiv}` : "."),
    ziel: { view: clean(view) || "koord" },
  };
}
