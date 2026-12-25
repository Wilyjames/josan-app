// ============================================================
//  Logic Koordination — fonctions PURES (testées).
//  P5 (décision 18.07) : socle des profils TEAMLEITER & GESCHÄFTSFÜHRUNG.
//    · todos (§2.7, Wortlaut 18.07) : 3 sources (auto_vorschlag / zugewiesen
//      / selbst), cycle Organisation (vorgeschlagen → akzeptiert), überwachung
//      de l'avancée (retour au demandeur). Miroir de la table public.todos.
//    · ziele : objectifs jour/semaine du Teamleiter (« atteints ? »).
//    · berichte : rapports que chaque Abteilung remonte à la GF (Wortlaut :
//      « tous les profils doivent lui envoyer des rapports »).
//    · gfKennzahlen / abteilungsKacheln : le Zahlen-Cockpit de la GF agrège
//      les chiffres de TOUTES les Abteilungen (fonction pure : reçoit déjà les
//      données des autres modules, ne les fetch pas → testable & sans cycle).
//    · escalations & Anfragen-Radar : ce que le Teamleiter überwacht.
//  Réutilise periodenKey/periodenLabel du module kraftstoff (Tag/Woche/Monat).
// ============================================================
import { clean, euro, anzahlText } from "../../lib/format.js";
// 04.09.2026 (17 h 45) — la SEMAINE d'un Bericht se nomme par sa KW, et le
// calcul de la KW existe depuis toujours dans la maison des dates (`isoWeek`,
// l'année ISO du jeudi). On ne le réécrit pas ici : une seconde arithmétique
// de semaine divergerait de la première au premier Nouvel An à cheval (n°191).
// BUGS-947 (S139-5, S142-1, S142-2, S143-4, S194-1, S194-6) — `berlinTag` est
// LE JOUR DE BERLIN d'un instant, la porte que la maison s'est donnee le
// 12.10.2026 pour exactement ce tort : un jour nu (« 2026-10-12 ») se relit en
// MINUIT UTC, donc 01:00 ou 02:00 a Berlin, et comparer ce jour ecrit a
// l'instant present se trompait de jour pendant les deux premieres heures de
// chaque nuit. Voir `istUeberfaellig` plus bas.
import { isoWeek, berlinTag } from "../../lib/dates.js";
// 05.09.2026 (09 h 05) — le droit de LIRE les Berichte est un domaine de la
// matrice (`berichte_lesen`), plus une liste gravée à côté de la porte.
// `roles.js` n'importe rien : aucun cycle ne naît de cette ligne.
import { schreibRollen, DROLE_LABEL } from "../../lib/roles.js";
import { periodenKey, periodenLabel } from "../kraftstoff/logic.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // GF-19 (K23.9) : lecteur PUR de la carte des interrupteurs — ce fichier reste pur, et aucune ligne n'est ajoutée ici (les numéros sont cités par les registres).   // W4 · 27.10.2026 : droits nommés (role_permissions)
export { periodenKey, periodenLabel };

// ---------- Rôles-cibles d'une tâche / d'un rapport (= Abteilungen Dispo) ----------
//  L'ordre d'affichage du cockpit ; « chefin » (GF) et « teamleiter » ne
//  reçoivent pas de todo auto (ce sont eux qui coordonnent), mais peuvent en
//  porter une (selbst) → ils restent des cibles valides pour l'assignation.
export const KOORD_ROLLEN = [
  "einsatzleiter", "statistiker", "lohn", "kraftstoff",
  "fuhrpark", "verwaltung", "material", "lnb", "teamleiter",
  // Audit 23.07 : GF/Admin peuvent aussi PORTER une tâche (« Meine Aufgaben »
  // du GF, assignation Teamleiter → GF) — pas seulement en créer.
  "chefin", "master",
  // Test final 09.08 — signalé à l'écran : « Unbekannte Rolle » sur Unterkunft
  // et Fahrgemeinschaft. Cette liste datait d'avant le 08.08, jour où ces deux
  // domaines sont devenus des PROFILS à part entière (`ROLLEN_DEF`). Le
  // Projektmanager, lui, n'y avait jamais figuré. Conséquence : on ne pouvait
  // assigner aucune tâche à ces trois-là, et une tâche qui leur revenait
  // quand même se faisait traiter d'inconnue par sa propre validation.
  // Une liste de rôles écrite à la main à côté de la matrice finit toujours
  // par diverger d'elle.
  "unterkunft", "fahrgemeinschaft", "projektmanager",
  // 01.10.2026 · le Qualitätsmanagement (Wortlaut 286). Et c'est le banc
  // `agenten-jede-abteilung-meldet` qui l'a réclamé, exactement comme il avait
  // réclamé les trois précédents : « une liste de rôles écrite à la main à côté
  // de la matrice finit toujours par diverger d'elle », et elle vient de
  // diverger une quatrième fois, un jour après que la phrase a été écrite.
  // Sans ce nom, aucune tâche ne pourrait lui être assignée et un rapport qui
  // lui reviendrait se ferait traiter d'inconnu par sa propre validation.
  "qm",
];

// ============================================================
//  1) TODOS — statuts / sources / priorité / validation / tri
// ============================================================
// Bloc 26 (mission 48) : le catalogue porte les SEPT statuts de la mission
// — offen, zugewiesen, in Bearbeitung (id historique in_arbeit), blockiert,
// erledigt, geprüft, storniert. « verworfen » reste lisible (historique).
// ------------------------------------------------------------
//  04.09.2026 (20 h 00) · PROPRIETAIRE — « ÇA DOIT ÊTRE PAREIL QUAND UNE AUFGABE
//  EST DONNÉE : LE MÊME CYCLE DE SUIVI. » (extension de l'ordre de 19 h 55
//  sur les Ziele.) Le cycle avait DEUX temps et il en manquait un troisième :
//  le porteur disait « erledigt », le poseur pouvait clore (`geprueft`) — mais
//  il n'avait AUCUN moyen de dire « ce n'est pas suffisant, voilà ce qui
//  reste à faire ». Il ne lui restait que `offen` (« Wieder öffnen »), qui
//  efface la Rückmeldung sans dire pourquoi ni quoi compléter.
//  NEUVIÈME état : `unzureichend` — rendu au porteur AVEC la liste de ce qui
//  manque. Ce n'est pas une fin : c'est une boucle, et elle compte comme
//  OUVERTE (istOffen ci-dessous), jamais comme faite.
// ------------------------------------------------------------
export const TODO_STATUS = ["offen", "zugewiesen", "in_arbeit", "blockiert", "erledigt", "unzureichend", "geprueft", "storniert", "verworfen"];
export const TODO_QUELLE = ["auto_vorschlag", "zugewiesen", "selbst"];
export const TODO_PRIO   = ["info", "wichtig", "kritisch"];
export const ORG_STATUS  = ["vorgeschlagen", "akzeptiert"];

/** Chip couleur (classes .kf-chip.*) + libellé DE d'un statut de tâche. */
export function statusInfo(status) {
  switch (status) {
    case "zugewiesen": return { farbe: "orange", label: "zugewiesen" };
    case "in_arbeit": return { farbe: "blau",   label: "in Bearbeitung" };
    case "blockiert": return { farbe: "rot",    label: "blockiert" };
    case "erledigt":  return { farbe: "gruen",  label: "erledigt" };
    // 04.09.2026 (20 h 00) — ORANGE, comme tout ce qui attend encore un geste :
    // la tâche est revenue chez son porteur avec ce qui reste à compléter.
    case "unzureichend": return { farbe: "orange", label: "unzureichend" };
    case "geprueft":  return { farbe: "gruen",  label: "geprüft" };
    case "storniert": return { farbe: "grau",   label: "storniert" };
    case "verworfen": return { farbe: "grau",   label: "verworfen" };
    case "offen":
    default:          return { farbe: "orange", label: "offen" };
  }
}

/** Icône + libellé de la source d'une tâche (3 sources, Wortlaut 18.07). */
export function quelleInfo(quelle) {
  switch (quelle) {
    case "auto_vorschlag": return { ic: "🤖", label: "System-Vorschlag" };
    case "zugewiesen":     return { ic: "📌", label: "Zugewiesen" };
    case "selbst":
    default:               return { ic: "✍️", label: "Selbst erstellt" };
  }
}

export function prioInfo(prio) {
  switch (prio) {
    case "kritisch": return { farbe: "rot",    label: "Kritisch", rang: 3 };
    case "wichtig":  return { farbe: "orange", label: "Wichtig",  rang: 2 };
    case "info":
    default:         return { farbe: "grau",   label: "Info",     rang: 1 };
  }
}

// Bloc 26 : zugewiesen et blockiert sont AUSSI des tâches ouvertes —
// elles trient en tête et deviennent überfällig comme les autres.
// 04.09.2026 (20 h 00) — `unzureichend` REJOINT LES OUVERTES. Une tâche rendue
// à son porteur parce qu'il manque quelque chose n'est ni faite ni abandonnée :
// elle attend un geste, elle trie en tête et elle redevient überfällig comme
// les autres. L'oublier ici l'aurait fait disparaître des compteurs — le tort
// exact que `geprueft` avait causé le 02.09 (« 12 Aufgaben · 0 offen · 0
// erledigt »).
const istOffen = (t) => t && ["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"].includes(t.status);

// « Une Aufgabe geprueft ne compte ni comme ouverte ni comme faite » et
// « Une Aufgabe ANNULEE est rangee dans le bac erledigt » (02.09.2026,
// agents). Proprietaire a tranché : bug franc, on répare comme la page des 59
// le recommande. Les huit statuts se rangent donc en TROIS familles, une
// seule fois, ici — et plus « tout ce qui n'est pas ouvert » sous le nom
// d'un seul des quatre états fermés :
//   · ouvert       offen, zugewiesen, in_arbeit, blockiert
//   · FAIT         erledigt, geprueft   (geprueft = la validation finale du
//                  Bloc 26 : elle porte son geprueftVon et son geprueftAm)
//   · ABANDONNÉ    storniert, verworfen (retirée : ce n'est pas accompli)
const istFertig = (t) => t && ["erledigt", "geprueft"].includes(t.status);
const istAbgebrochen = (t) => t && ["storniert", "verworfen"].includes(t.status);

/** null = valide, sinon clé du message d'erreur (tt). */
export function todoFehler(t) {
  const x = t || {};
  if (!clean(x.titel)) return "Titel ist Pflicht";
  if (!x.besitzerRolle && !x.besitzerId) return "Empfänger (Rolle) wählen";
  if (x.besitzerRolle && !KOORD_ROLLEN.includes(x.besitzerRolle)) return "Unbekannte Rolle";
  if (x.prioritaet && !TODO_PRIO.includes(x.prioritaet)) return "Unbekannte Priorität";
  // 03.09 (renvoi de la vague 2) : `selbstTodo` jetait une RangeError nue sur une
  // échéance illisible — la date invalide mourait plus loin, sans nommer le champ.
  if (x.deadline && Number.isNaN(new Date(x.deadline).getTime())) return "Bitte Datum wählen.";
  // « Une Aufgabe peut naitre avec un statut inconnu, et devient invisible
  // partout » (02.09.2026, agents). TODO_STATUS et TODO_QUELLE sont déclarés
  // quarante lignes plus haut et `todoStatus` les refuse une fois la tâche
  // née — la porte de NAISSANCE, elle, laissait tout passer : la tâche
  // existait (gesamt 1) et n'était nulle part (offen 0, erledigt 0).
  if (x.status && !TODO_STATUS.includes(x.status)) return "Unbekannter Status";
  if (x.quelle && !TODO_QUELLE.includes(x.quelle)) return "Unbekannte Quelle";   if (fristPflichtFuerAuftrag(x) && !clean(x.deadline)) return "Ein zugewiesener Auftrag braucht einen Termin (K23.9)";   /* GF-19 · K23.9 (30.10, Entscheid des Inhabers : « obligatoire pour une tâche donnée à un autre service, facultative pour ses propres tâches »). Derrière l'interrupteur AUS koordination:frist_pflicht_auftrag : AUS, fristPflichtFuerAuftrag rend toujours false et cette porte juge comme aujourd'hui. La règle porte sur la tâche TELLE QU'ELLE SERA : en édition, repository.js:257 appelle déjà todoFehler({ ...bisher, ...t }). Déclaré en fin de fichier : aucun numéro ne bouge. */
  return null;
}

// ============================================================
//  05.09.2026 — DÉCISION 22 DE PROPRIETAIRE (S64, « Zwei Fristen ») :
//  **L'ACCEPTÉE EST OPPOSABLE AUX COMPTEURS ET AU TRI.**
//
//  CE QUI ÉTAIT MESURÉ (rendu S64 du 05.09, champ `offen` ①) : une Aufgabe
//  porte DEUX dates — celle que le demandeur a écrite (`deadline`, 22.09) et
//  celle que le porteur a proposée et que le demandeur a ACCEPTÉE
//  (`organisationDeadline`, 21.09). `istUeberfaellig` et `todosSortiert` ne
//  lisaient que la première : une Aufgabe engagée au 21.09 n'était comptée
//  überfällig qu'à partir du 23.09 — 24 h à 48 h de retard invisible, sur
//  tous les compteurs de KoordCockpit, d'AlleAufgaben et de l'Überwachung.
//
//  LA RÈGLE, EN UN SEUL ENDROIT. « Opposable » veut dire : celle sur
//  laquelle les deux se sont mis d'accord. Tant que l'organisation est
//  seulement `vorgeschlagen`, le porteur parle tout seul — la date du
//  demandeur tient. Dès qu'elle est `akzeptiert`, les deux parties ont signé
//  la même date : c'est elle qui compte, pour le retard comme pour l'ordre
//  d'affichage. Les DEUX dates restent écrites et affichées (« Organisation:
//  akzeptiert (21.09.2026) ») — on ne remplace rien, on choisit laquelle est
//  opposable.
// ============================================================
/** La Frist OPPOSABLE d'une Aufgabe : celle du porteur si elle a été
 *  acceptée, sinon celle du demandeur. Une seule autorité — le retard, le
 *  tri et la journée de travail lisent tous cette fonction. */
export function massgeblicheFrist(t) {
  if (!t) return null;
  if (t.organisationStatus === "akzeptiert" && t.organisationDeadline)
    return t.organisationDeadline;
  return t.deadline || null;
}

// ============================================================
//  BUGS-947 — LES SIX MEMES DEFAUTS : UNE ECHEANCE EST UN JOUR, PAS UN INSTANT.
//  (S143-4 ici, S142-1 et S142-2 dans TeamleiterBereich, S194-1 dans TodoEcke,
//  S194-6 dans todo/logic, S193-2 dans todo/aufgabe.)
//
//  CE QUI ETAIT MESURE. Toutes les echeances de la maison naissent d'un champ
//  DATE (`DatumFeld`, « 2026-10-12 ») et dorment en ISO : les formulaires
//  ecrivent `new Date(f.deadline).toISOString()`, `ZUM_TAG` ajoute
//  « T00:00:00Z ». La valeur stockee est donc MINUIT UTC — 02:00 a Berlin en
//  heure d'ete, 01:00 en hiver. `istUeberfaellig` comparait cet horodatage a
//  `now` : a 02:01 le 12.10, une tache due LE 12.10 etait deja « uberfallig ».
//  Faux pour tout le monde, chaque jour, sur tous les compteurs qui lisent
//  cette fonction (KoordCockpit, AlleAufgaben, l'Uberwachung, TodoEcke,
//  bereichZaehler, meinArbeitstag) et sur la pastille rouge de chaque carte.
//
//  LA REPONSE, EN UN SEUL ENDROIT. On ne touche ni au stockage (les lignes
//  deja ecrites resteraient fausses) ni a `revDate` (les bancs du n°278 et
//  l'etalon n°252 veulent qu'un jour nu reste un instant stable). On compare
//  des JOURS DE BERLIN, par `berlinTag` — la meme autorite du jour que
//  `deadlineTag` et `meinArbeitstag`, qui rangeaient deja juste. Une tache
//  due le 12.10 devient en retard le 13.10 a 00:00 heure de Berlin, et la
//  journee de son echeance lui appartient entiere.
//
//  CE QU'ON NE CASSE PAS AU PASSAGE. Une echeance qui porte une HEURE VRAIE
//  garde son instant : le banc `agenten-r20-kalender-und-vorschlaege` tient
//  depuis toujours qu'a « 10:00:00 » une Frist de 10:00 n'est pas encore
//  depassee et qu'a « 10:00:01 » elle l'est, et il a raison. Les deux
//  promesses se tiennent ensemble parce qu'elles ne parlent pas de la meme
//  chose : un JOUR NU n'est pas un instant, c'est une journee entiere, et
//  elle appartient a la tache jusqu'a son dernier soir.
//
//  COMMENT ON RECONNAIT UN JOUR NU. Soit il est ecrit tel quel
//  (« 2026-10-12 »), soit son instant tombe EXACTEMENT sur minuit UTC — la
//  signature des trois seules portes d'ecriture de la maison :
//  `AufgabeFormular` (`new Date(f.deadline).toISOString()`), `selbstTodo` et
//  `fristAusEreignis` (`ZUM_TAG`, « +T00:00:00Z », puis des multiples de
//  86 400 000 ms), et `todoOrganisation` cote TodoEcke. Aucune de ces portes
//  ne part d'autre chose qu'un `DatumFeld`, donc d'un jour sans heure.
// ============================================================
/** Un jour NU (sans heure) ? — ecrit en clair, ou pose sur minuit UTC, la
 *  signature d'un `DatumFeld` relu par `new Date()`. */
const istTagesFrist = (frist, d) =>
  (typeof frist === "string" && /^\d{4}-\d{2}-\d{2}$/.test(frist.trim()))
  || d.getTime() % 86400000 === 0;

/** LA question du retard, pour une Frist seule : est-elle passee a `now` ?
 *  Un jour NU s'ancre a la FIN de son jour a Berlin (on compare donc des
 *  jours de Berlin, l'autorite du 12.10) ; un horodatage qui porte une heure
 *  garde son instant. Une Frist absente ou illisible n'est jamais depassee —
 *  une echeance inconnue n'est pas une echeance manquee. */
export function fristVorbei(frist, now = new Date()) {
  if (!frist) return false;
  const d = frist instanceof Date ? frist : new Date(frist);
  if (Number.isNaN(d.getTime())) return false;
  if (!istTagesFrist(frist, d)) return d.getTime() < now.getTime();
  const fristTag = berlinTag(d);
  const heute = berlinTag(now);
  if (!fristTag || !heute) return false;
  return fristTag < heute;
}

/** Est-elle en retard ? (Frist opposable dépassée et pas encore fermée) */
export function istUeberfaellig(t, now = new Date()) {
  const frist = massgeblicheFrist(t);
  if (!t || !frist || !istOffen(t)) return false;
  return fristVorbei(frist, now);
}

/** Tri d'affichage : ouvertes d'abord, puis priorité décroissante, puis
 *  Frist opposable la plus proche (décision 22), puis les plus récentes. */
export function todosSortiert(todos) {
  return [...(todos || [])].sort((a, b) => {
    const oa = istOffen(a), ob = istOffen(b);
    if (oa !== ob) return oa ? -1 : 1;
    const pr = prioInfo(b.prioritaet).rang - prioInfo(a.prioritaet).rang;
    if (pr) return pr;
    const fa = massgeblicheFrist(a), fb = massgeblicheFrist(b);
    const da = fa ? new Date(fa).getTime() : Infinity;
    const db = fb ? new Date(fb).getTime() : Infinity;
    if (da !== db) return da - db;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });
}

/** Filtre combinable — Bloc 26 : Mitarbeiter (person), service (rolle),
 *  statut, priorité, date (création von/bis) et échéance (frist von/bis).
 *  Vide = pas de filtre. */
export function todosFiltern(todos, { rolle, status, quelle, prioritaet, person,
  fristVon, fristBis, vonDatum, bisDatum } = {}) {
  const p = clean(person).toLowerCase();
  return (todos || []).filter((t) =>
    (!rolle  || t.besitzerRolle === rolle) &&
    (!status || t.status === status) &&
    (!quelle || t.quelle === quelle) &&
    (!prioritaet || t.prioritaet === prioritaet) &&
    (!p || t.besitzerId === person
      || clean(t.besitzerName).toLowerCase().includes(p)
      || (t.mitwirkende || []).some((m) => clean(m && (m.name || m)).toLowerCase().includes(p))) &&
    // « Deux definitions du jour d'une echeance : le filtre lit UTC, le
    // calendrier lit Berlin » (02.09.2026, agents). Trancher l'ISO rend le
    // jour UTC ; `lib/dates.js` porte depuis le n°252 l'avertissement exact
    // (« entre 00:00 et 02:00 UTC est encore la veille »), et le calendrier
    // (`todo/logic.js#deadlineTag`) lit déjà le jour LOCAL. Une seule
    // autorité du jour : isoTag, la même que meinArbeitstag.
    // BUGS-947 S143-5 — LE FILTRE ET LA LISTE PARLAIENT DE DEUX DATES. Ces
    // deux lignes lisaient `t.deadline`, la date du DEMANDEUR, quand le tri
    // (`todosSortiert`), le retard (`istUeberfaellig`), la journee de travail
    // et le calendrier lisent tous la Frist OPPOSABLE (decision 22 :
    // l'organisationDeadline ACCEPTEE gagne). Filtrer « echeance du 21 au 21 »
    // ne rendait donc pas la tache engagee au 21 — elle etait rangee au 21
    // partout ailleurs. Une seule autorite de la Frist, comme pour le jour.
    (!fristVon || (massgeblicheFrist(t) && isoTag(new Date(massgeblicheFrist(t))) >= fristVon)) &&
    (!fristBis || (massgeblicheFrist(t) && isoTag(new Date(massgeblicheFrist(t))) <= fristBis)) &&
    // BUGS-947 S143-6 — `createdAt` EST UN INSTANT UTC, PAS UN JOUR. Le
    // trancher rend le jour UTC : une tache creee a 00:01 heure de Berlin le
    // 05.10 porte « 2026-10-04T22:01:00.000Z » et se rangeait au 04.10. Le
    // filtre de date de creation etait donc faux de un jour pour tout ce qui
    // est saisi entre minuit et 02:00 — l'heure ou l'on finit une journee de
    // chantier. `isoTag` est l'autorite du jour que ce fichier s'est donnee
    // (voir le commentaire ci-dessus), et c'est celle de `meinArbeitstag`.
    (!vonDatum || (t.createdAt && isoTag(new Date(t.createdAt)) >= vonDatum)) &&
    (!bisDatum || (t.createdAt && isoTag(new Date(t.createdAt)) <= bisDatum)));
}

/** Regroupement par Abteilung (rôle) — pour la vue « alle Aufgaben ». */
export function todosNachRolle(todos) {
  const map = new Map();
  for (const r of KOORD_ROLLEN) map.set(r, []);
  for (const t of todosSortiert(todos)) {
    const r = t.besitzerRolle || "—";
    if (!map.has(r)) map.set(r, []);
    map.get(r).push(t);
  }
  return [...map.entries()]
    .map(([rolle, liste]) => ({
      rolle, liste,
      offen: liste.filter(istOffen).length,
      ueberfaellig: liste.filter((t) => istUeberfaellig(t)).length,
    }))
    .filter((g) => g.liste.length);
}

/** Compteurs globaux d'un lot de tâches (badge + cockpit). */
export function todoZusammenfassung(todos, now = new Date()) {
  const l = todos || [];
  return {
    gesamt: l.length,
    offen: l.filter(istOffen).length,
    // 02.09.2026, agents : `geprueft` tombait entre les deux colonnes —
    // « 12 Aufgaben · 0 offen · 0 erledigt ». Elle se compte ici (istFertig).
    erledigt: l.filter(istFertig).length,
    ueberfaellig: l.filter((t) => istUeberfaellig(t, now)).length,
    kritisch: l.filter((t) => t.prioritaet === "kritisch" && istOffen(t)).length,
  };
}

// ---------- Überwachung : avancée des tâches ASSIGNÉES (zugewiesen) ----------
//  Wortlaut 18.07 : le Teamleiter/GF « überwacht le traitement … jusqu'à ce
//  que tout soit fait ». On expose l'organisation proposée par le porteur
//  (deadline) et l'état (vorgeschlagen/akzeptiert) + le retard éventuel.
// ============================================================
//  LES TROIS BEREICHE D'UN PROFIL — Wortlaut 18.07
//
//  « Quand quelqun übernehmen un aufgabe ca doit se voir dans son bereich
//    "meine Aufgaben". il doit egalement avoir un bereich ou les profils
//    organisent leur journee de travail .. un autre ou il organisent et fixe
//    les frist a leur aufgabe recu et sorganise jusqua erledigen la tache. »
//
//  Trois questions différentes, donc trois écrans :
//    · MEINE AUFGABEN — qu'est-ce qui m'appartient ?
//    · MEIN ARBEITSTAG — qu'est-ce que je fais AUJOURD'HUI ?
//    · FRISTEN — sur quoi dois-je m'engager, et jusqu'à quand ?
//  Tout mélanger dans une seule liste, c'est ce qui faisait qu'on ne
//  répondait à aucune des trois.
// ============================================================
export const BEREICHE = ["meine", "tag", "fristen"];

/** Ce qui est à faire AUJOURD'HUI : ce qui échoit ce jour, plus ce qui est
 *  déjà en retard — le retard passe devant, il ne s'oublie pas. */
export function meinArbeitstag(todos, now = new Date()) {
  const heute = isoTag(now);
  const offen = (todos || []).filter((t) => t && istOffen(t));
  // Décision 22 : la journée de travail se range sur la Frist OPPOSABLE —
  // sinon la même Aufgabe serait « heute » ici et « überfällig » à côté.
  const frist = (t) => massgeblicheFrist(t);
  const heutige = offen.filter((t) => frist(t) && isoTag(new Date(frist(t))) === heute);
  const spaet = offen.filter((t) => istUeberfaellig(t, now));
  const ohneFrist = offen.filter((t) => !frist(t));
  return {
    ueberfaellig: todosSortiert(spaet),
    heute: todosSortiert(heutige.filter((t) => !spaet.includes(t))),
    ohneFrist: todosSortiert(ohneFrist),
    // Ce qui reste : ni aujourd'hui, ni en retard, ni sans échéance.
    spaeter: todosSortiert(offen.filter((t) =>
      frist(t) && !spaet.includes(t) && isoTag(new Date(frist(t))) > heute)),
  };
}

const isoTag = (d) => {
  const x = d instanceof Date ? d : new Date(d);
  return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

/** Les tâches REÇUES sur lesquelles je dois encore m'engager, ou que je dois
 *  mener jusqu'à erledigen. C'est le Bereich « Fristen » du Wortlaut :
 *  on y fixe un Frist et on s'organise, jusqu'à ce que ce soit fait. */
export function offeneFristen(todos, now = new Date()) {
  const zug = (todos || []).filter((t) => t && t.quelle === "zugewiesen");
  const zuBeantworten = zug.filter((t) => istOffen(t) && !t.organisationStatus);
  const laufend = zug.filter((t) => istOffen(t) && t.organisationStatus);
  return {
    // Celles-ci bloquent quelqu'un : il attend ma réponse.
    zuBeantworten: todosSortiert(zuBeantworten),
    laufend: todosSortiert(laufend),
    ueberfaellig: todosSortiert(zug.filter((t) => istUeberfaellig(t, now))),
    // 02.09.2026, agents : le bac s'appelait « erledigt » et sa population
    // était « tout ce qui n'est pas ouvert » — une tâche qu'on m'a RETIRÉE
    // s'y lisait comme une tâche que j'ai accomplie. Chaque bac porte
    // désormais le nom de ce qu'il contient (istFertig / istAbgebrochen).
    erledigt: todosSortiert(zug.filter(istFertig)),
    abgebrochen: todosSortiert(zug.filter(istAbgebrochen)),
  };
}

/** Le compteur de chaque Bereich, pour les pastilles de l'onglet. */
export function bereichZaehler(todos, now = new Date()) {
  const tag = meinArbeitstag(todos, now);
  const fr = offeneFristen(todos, now);
  return {
    meine: (todos || []).filter((t) => istOffen(t)).length,
    tag: tag.ueberfaellig.length + tag.heute.length,
    fristen: fr.zuBeantworten.length,
  };
}

export function ueberwachung(todos, now = new Date()) {
  return todosSortiert((todos || []).filter((t) => t.quelle === "zugewiesen"))
    .map((t) => ({
      ...t,
      offen: istOffen(t),
      ueberfaellig: istUeberfaellig(t, now),
      organisationOffen: !!t.zugewiesenVon && istOffen(t) && t.organisationStatus == null,
    }));
}

// ============================================================
//  2) ZIELE — objectifs jour/semaine (« erreicht ? », Wortlaut 18.07)
// ============================================================
// ------------------------------------------------------------
//  04.09.2026 (19 h 55) · PROPRIETAIRE — LE ZIEL A MAINTENANT UN CYCLE, PAS UN
//  VERDICT UNILATÉRAL. « Quand le Tagesziel est fixé, celui chez qui c'est
//  fixé doit pouvoir faire une Rückmeldung comme quoi le Ziel est erledigt.
//  Ensuite celui qui a fixé le Ziel doit pouvoir prüfen et complètement
//  abschließen, ou dire que c'est insuffisant, avec les choses à compléter. »
//
//  CE QUI MANQUAIT. Trois états : offen → erreicht / verfehlt, et le Teamleiter
//  tranchait SEUL, sans que l'Abteilung ait jamais pu dire « c'est fait ».
//  L'écran de l'Abteilung (`MeineZiele`) était en lecture seule et le disait
//  en toutes lettres. Résultat : le service travaillait, terminait, et devait
//  espérer que quelqu'un le remarque.
//
//  CINQ ÉTATS, DEUX D'ENTRE EUX NEUFS, et une BOUCLE :
//      offen ──(Abteilung)──▶ gemeldet ──(poseur)──▶ erreicht
//                                │                    ▲
//                                └▶ unzureichend ─────┘  (l'Abteilung complète
//                                                          et remelde)
//  `verfehlt` reste la porte du poseur depuis n'importe lequel des trois
//  états ouverts — un objectif manqué se dit manqué, quoi qu'il se soit passé.
//  Ni `gemeldet` ni `unzureichend` ne sont « atteints » : `zielFortschritt`
//  les compte OUVERTS (voir plus bas), sinon une Rückmeldung non prüfée
//  gonflerait toute seule le taux d'atteinte que la GF relit au trimestre.
// ------------------------------------------------------------
export const ZIEL_STATUS = ["offen", "gemeldet", "unzureichend", "erreicht", "verfehlt"];

/** Les états que la porte de JUGEMENT (`zielStatus`) accepte comme cible.
 *  `gemeldet` n'en est PAS : la Rückmeldung appartient à l'Abteilung et passe
 *  par sa propre porte (`zielRueckmelden`), qui date le geste et nomme son
 *  auteur. Un poseur qui poserait « gemeldet » lui-même signerait une
 *  Rückmeldung à la place de quelqu'un d'autre. */
export const ZIEL_URTEIL = ["offen", "unzureichend", "erreicht", "verfehlt"];

/** Les états depuis lesquels une Rückmeldung est possible : l'objectif est
 *  ouvert, ou revenu à compléter. Depuis `erreicht` il n'y a plus rien à
 *  signaler ; depuis `gemeldet` la Rückmeldung est déjà là. */
export const ZIEL_MELDBAR = ["offen", "unzureichend"];

export function zielStatusInfo(status) {
  switch (status) {
    case "erreicht": return { farbe: "gruen", label: "erreicht", ic: "✓" };
    case "verfehlt": return { farbe: "rot",   label: "verfehlt", ic: "✗" };
    // BLEU — l'actualité, la même couleur que le Tagesbericht : quelque chose
    // vient d'arriver et attend un lecteur.
    case "gemeldet": return { farbe: "blau",  label: "Rückmeldung: erledigt", ic: "📩" };
    // ORANGE — ce qui attend encore un geste, comme partout ailleurs.
    case "unzureichend": return { farbe: "orange", label: "unzureichend", ic: "↩" };
    case "offen":
    default:         return { farbe: "grau",  label: "offen",    ic: "○" };
  }
}

// ------------------------------------------------------------
//  QUI MELDE, QUI PRÜFT — la règle PURE, écrite une fois, appliquée par la
//  porte ET par l'écran (A1 : « écran ET réseau refusent la même chose »).
//
//  Le POSEUR est mémorisé sur le Ziel (`gesetztVon`, écrit à la pose). Les
//  Ziele d'avant ce soir n'en portent pas : ils ont tous été posés depuis
//  l'écran `ziele`, que seuls master, chefin et teamleiter possèdent, et le
//  seul métier dont c'est le travail est le Teamleiter (« Der Teamleiter sorgt
//  dafür, dass die Tages- und Wochenziele erreicht werden »). Le repli est
//  donc `teamleiter` — et il est écrit ICI, une seule fois, pour que l'ancien
//  Ziel ne devienne ni orphelin ni injugeable.
// ------------------------------------------------------------
export const ZIEL_POSEUR_STANDARD = "teamleiter";
export function zielPoseur(z) {
  return (z && clean(z.gesetztVon)) || ZIEL_POSEUR_STANDARD;
}

/** Ce rôle peut-il signaler CE Ziel comme erledigt ? — la rolle visée, ou
 *  plus haut (chefin/master), jamais un service tiers. */
export function darfZielMelden(z, rolle) {
  const r = String(rolle || "");
  if (!r || !z) return false;
  if (rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER)) return true;
  return (!!z.rolle && z.rolle === r) || z.an === "dispo";   // HOTFIX Nr. 3 : un Ziel à tout le Dispo-Personal se melde par tout profil Dispo
}

/** Ce rôle peut-il PRÜFEN ce Ziel (abschließen / rendre / juger) ? — celui
 *  qui l'a posé, ou plus haut. Le service visé ne se juge pas lui-même :
 *  c'est le tort que la lecture seule protégeait, et il reste protégé. */
export function darfZielPruefen(z, rolle) {
  const r = String(rolle || "");
  if (!r) return false;
  if (rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER)) return true;
  return zielPoseur(z) === r;
}

export function zielFehler(z) {
  const x = z || {};
  if (!clean(x.titel)) return "Titel ist Pflicht";
  if (x.periode !== "tag" && x.periode !== "woche") return "Periode wählen (Tag/Woche)";
  if (!x.datum) return "Datum ist Pflicht";
  return null;
}

/** Ziele d'une période (tag/woche) autour d'un ancre, plus récents d'abord. */
export function zieleDerPeriode(ziele, periode, ankerIso) {
  const key = ankerIso ? periodenKey(ankerIso, periode) : null;
  return (ziele || [])
    .filter((z) => z.periode === periode && (key == null || periodenKey(z.datum, periode) === key))
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
}

// ------------------------------------------------------------
//  R3.3 · 27.10.2026 — LES ZIELE HORS DE LA PÉRIODE COURANTE ÉTAIENT
//  INVISIBLES PARTOUT.
//
//  Les deux écrans (Teamleiter `ZieleTab`, Abteilung `MeineZiele`) ne
//  montraient que `zieleDerPeriode(…, heute)`. Conséquences mesurées :
//   · un Tagesziel posé pour DEMAIN (le formulaire le permet) disparaissait
//     dès l'enregistrement — « Ziel gespeichert », et la liste restait vide ;
//   · une Rückmeldung arrivée à 23:30 (`gemeldet`) sortait de l'écran du
//     poseur à minuit : plus aucun bouton « Abschließen / Unzureichend »,
//     l'objectif attendait sa Prüfung pour toujours ;
//   · un Ziel `unzureichend` d'hier ne pouvait plus être remeldé.
//  Ce qui attend encore un geste (ni erreicht ni verfehlt) et tombe hors de
//  la période courante se lit donc ici, dans son propre bac.
// ------------------------------------------------------------
/** Ziele encore OUVERTS (ni erreicht ni verfehlt) hors de la période
 *  courante de leur type (jour pour « tag », semaine pour « woche »). */
export function zieleAusserhalbDerPeriode(ziele, ankerIso) {
  const anker = ankerIso || new Date().toISOString();
  return (ziele || [])
    .filter((z) => z && z.status !== "erreicht" && z.status !== "verfehlt")
    .filter((z) => {
      const p = z.periode === "woche" ? "woche" : "tag";
      const k = periodenKey(z.datum, p);
      return k == null || k !== periodenKey(anker, p) || z.periode !== p;
    })
    .sort((a, b) => String(a.datum || "").localeCompare(String(b.datum || "")));
}

/** Taux d'atteinte d'un lot d'objectifs (pour le suivi « atteints ? »). */
export function zielFortschritt(ziele) {
  const l = ziele || [];
  const erreicht = l.filter((z) => z.status === "erreicht").length;
  const verfehlt = l.filter((z) => z.status === "verfehlt").length;
  // 04.09.2026 (19 h 55) — `gemeldet` ET `unzureichend` RESTENT OUVERTS.
  // Une Rückmeldung n'est pas un verdict : tant que le poseur n'a pas prüfé,
  // rien n'est atteint. Les deux états neufs se comptent donc ici comme
  // ouverts (c'est ce que fait déjà la formule « ni erreicht ni verfehlt »),
  // et ils se comptent AUSSI à part : l'écran doit pouvoir dire « 2 attendent
  // ta Prüfung » sans recompter la liste lui-même.
  const gemeldet = l.filter((z) => z.status === "gemeldet").length;
  const unzureichend = l.filter((z) => z.status === "unzureichend").length;
  const offen = l.filter((z) => z.status !== "erreicht" && z.status !== "verfehlt").length;
  const bewertet = erreicht + verfehlt;
  return {
    gesamt: l.length, erreicht, verfehlt, offen, gemeldet, unzureichend,
    quote: bewertet > 0 ? Math.round((erreicht / bewertet) * 100) : null,
  };
}

// ============================================================
//  3) BERICHTE — rapports des Abteilungen vers la GF (Wortlaut 18.07)
// ============================================================
// ------------------------------------------------------------
//  04.09.2026 (17 h 45) · PROPRIETAIRE — « ÇA DOIT ÊTRE UN RAPPORT SOIT
//  JOURNALIER SOIT DE LA SEMAINE. Ce sont juste les trois qui reçoivent les
//  Berichte (GF, Teamleiter, Admin) ; les rapports ne peuvent s'envoyer qu'à
//  ces trois profils, uniquement. »
//
//  La seconde moitié de la phrase ne change RIEN : `BERICHT_LESER` (plus
//  haut) est déjà cette liste-là, et aucune porte n'accepte de destinataire.
//  Ce qui manquait est dans la première : le formulaire envoyait
//  `periode: "woche"` EN DUR (TodoEcke.jsx l.58) et laissait la date au
//  défaut du dépôt. Conséquence mesurable : un rapport de la JOURNÉE
//  n'existait pas, et celui de la semaine portait la date du jour où on
//  l'avait tapé — pas celle de la semaine rapportée.
//
//  DEUX périodes, pas quatre. `PERIODEN` (kraftstoff/logic.js) en porte
//  quatre pour ses agrégats de dépenses ; un Bericht n'en connaît que deux.
//  Une porte qui accepterait « monat » écrirait un état que personne ne sait
//  lire — c'est mot pour mot le défaut réparé sur `zielStatus` (un statut
//  inventé s'écrivait, et l'écran l'affichait « offen »).
// ------------------------------------------------------------
export const BERICHT_PERIODEN = ["tag", "woche"];

/** Un jour ISO (`AAAA-MM-JJ`) qui EXISTE VRAIMENT — « 2026-02-31 » n'en est
 *  pas un (`new Date` le porterait au 3 mars sans rien dire). */
export function istTagIso(x) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x == null ? "" : x).trim());
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return !isNaN(d) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]);
}

const p2b = (n) => String(n).padStart(2, "0");
// Un jour ISO se lit LOCAL : `new Date("2026-09-04")` vaut minuit UTC, donc
// la veille à l'ouest de Greenwich (dates.js, n°252). Même lecture que
// `DatumFeld` et `tagStart`.
//  Un horodatage complet (`createdAt`) est tranché à son jour ; un jour qui
//  n'existe pas ne devient PAS le suivant : `new Date(2026, 1, 31)` rend le
//  3 mars sans rien dire, et « KW 10 » s'afficherait pour une date que la
//  porte vient de refuser. Même serrure que `istTagIso`, une seule fois.
const tagAusIso = (x) => {
  const s = String(x == null ? "" : x).trim().slice(0, 10);
  if (!istTagIso(s)) return null;
  return new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
};

/** Le LUNDI de la semaine d'un jour ISO, en ISO — « » si le jour est
 *  illisible. Un Wochenbericht porte ce lundi-là et pas un autre : sans
 *  cette ancre, deux rapports de la MÊME semaine porteraient deux dates. */
export function montagVon(iso) {
  const d = tagAusIso(iso);
  if (!d) return "";
  const m = new Date(d);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return `${m.getFullYear()}-${p2b(m.getMonth() + 1)}-${p2b(m.getDate())}`;
}

/** CE QUE COUVRE UN RAPPORT — la seule autorité, pour les trois écrans qui
 *  le disent (le formulaire, la GF, le Teamleiter).
 *
 *  Elle lit AUSSI les rapports d'avant ce soir, qui n'ont ni `periode` ni
 *  `datum` : période absente = « woche » (ce que la porte écrivait en dur),
 *  date absente = `createdAt` (le seul instant qu'ils portent). Un ancien
 *  rapport ne devient donc ni illisible ni muet.
 *
 *  `zeitraum` : « 04.09.2026 » pour un jour ; « KW 36 · 31.08–06.09.2026 »
 *  pour une semaine — la KW seule ne dit pas quels jours elle couvre, et les
 *  dates seules ne disent pas de quelle semaine il s'agit. */
export function berichtPeriode(b) {
  const x = b || {};
  const periode = x.periode === "tag" ? "tag" : "woche";
  // 27.10.2026 · R3.3 — un rapport ANCIEN sans `datum` se date par son
  // `createdAt`, qui est un INSTANT UTC : le trancher rendait le jour UTC, et
  // un rapport tapé entre 00:00 et 02:00 à Berlin se rangeait la veille (et,
  // un lundi, dans la semaine d'avant). On lit le jour de BERLIN.
  const iso = x.datum ? String(x.datum).slice(0, 10)
    : (x.createdAt ? (berlinTag(x.createdAt) || String(x.createdAt).slice(0, 10)) : "");
  const d = tagAusIso(iso);
  let zeitraum = "—";
  if (d && periode === "tag") {
    zeitraum = `${p2b(d.getDate())}.${p2b(d.getMonth() + 1)}.${d.getFullYear()}`;
  } else if (d) {
    const mo = new Date(d);
    mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
    const so = new Date(mo);
    so.setDate(so.getDate() + 6);
    zeitraum = `KW ${p2b(isoWeek(mo))} · ${p2b(mo.getDate())}.${p2b(mo.getMonth() + 1)}`
      + `–${p2b(so.getDate())}.${p2b(so.getMonth() + 1)}.${so.getFullYear()}`;
  }
  return {
    periode,
    label: periode === "tag" ? "Tagesbericht" : "Wochenbericht",
    // Le jour est BLEU (l'actualité), la semaine GRISE (le récapitulatif) —
    // les mêmes deux couleurs que `.kf-chip.blau` / `.kf-chip.grau` portent
    // partout ailleurs dans la maison.
    farbe: periode === "tag" ? "blau" : "grau",
    ic: periode === "tag" ? "☀" : "🗓",
    datum: iso,
    zeitraum,
  };
}

// ------------------------------------------------------------
//  BUGS-947 S139-8 — UNE HEURE N'EST PAS UN EURO, ET LA REGLE VIT ICI.
//
//  Toute valeur numerique superieure a 100 passait par `euro()` : une Kennzahl
//  « Stunden: 160 » s'affichait « 160,00 € », « anfragen: 340 » devenait
//  « 340,00 € ». La regle etait un SEUIL, et un seuil ne sait rien de ce qu'il
//  mesure. C'est le NOM de la grandeur qui dit si c'est de l'argent, et les
//  Berichte de la maison le nomment (`betrag`, `kfzKosten`, `umsatz`…). Ce qui
//  n'est pas nomme argent s'affiche tel quel : un nombre lisible vaut mieux
//  qu'un faux euro.
//
//  POURQUOI DANS `logic.js` ET PAS DANS LES DEUX ECRANS. Le defaut vivait a
//  DEUX endroits (`BerichtLeser.jsx` l.414 — le seul que le constat cite — et
//  `GfCockpit.jsx` l.919, trouve en le reparant) : les deux montrent les MEMES
//  Kennzahlen des MEMES Berichte. Une regle recopiee a deux endroits se defait
//  a l'un des deux, et l'ecart ne se verrait pas : le meme rapport
//  s'afficherait en euros dans un ecran et en nombres dans l'autre. Elle est
//  donc nommee une fois, et les deux la lisent.
// ------------------------------------------------------------
/** Les grandeurs qui sont de l'ARGENT se reconnaissent a leur nom. */
export const GELD_SCHLUESSEL = /€|eur|betrag|umsatz|kosten|erloes|erlös|lohn|preis|summe/i;
/** La valeur d'une Kennzahl, en euros si et seulement si son nom le dit. */
export const kennzahlWert = (schluessel, wert) =>
  (typeof wert === "number" && GELD_SCHLUESSEL.test(String(schluessel || ""))
    ? euro(wert) : String(wert));

export function berichtFehler(b) {
  const x = b || {};
  if (!x.abteilung || !KOORD_ROLLEN.includes(x.abteilung)) return "Abteilung wählen";
  if (!clean(x.titel)) return "Titel ist Pflicht";
  // 04.09.2026 (17 h 45) — la période et la date se refusent comme un statut
  // inventé se refuse. ABSENTES, elles gardent leur défaut (le dépôt écrit
  // « woche » et le jour courant, ce qu'il faisait déjà) ; ÉCRITES, elles
  // doivent être vraies — sinon l'écran afficherait « KW NaN » et le journal
  // rangerait un rapport sous une semaine qui n'existe pas.
  if (x.periode != null && !BERICHT_PERIODEN.includes(x.periode)) return "Periode wählen (Tag/Woche)";
  if (x.datum != null && !istTagIso(x.datum)) return "Bitte Datum wählen.";
  return null;
}

// ------------------------------------------------------------
//  04.09.2026 (14 h 32) · PROPRIETAIRE — « le Bericht doit aussi être ARCHIVABLE ».
//
//  Un rapport rendu ne se supprime pas pour faire de la place : la série
//  statistique d'une Abteilung est faite de ses rapports, et `berichtLoeschen`
//  ouvre un trou que rien n'explique (c'est le mot du 03.09, au-dessus de sa
//  trace). L'ARCHIVE est l'autre geste : le rapport sort des listes courantes
//  et ne perd RIEN — ni son texte, ni ses Kennzahlen, ni sa date. Et parce
//  que « toute décision reste révisable » (règle du 04.09), il revient, avec
//  un motif.
//
//  Conséquence ici, et c'est tout ce que la logique tranche : les deux
//  lecteurs de l'écran — la liste et les tuiles « dernier rapport par
//  Abteilung » — ne montrent QUE le courant. Un rapport archivé qui resterait
//  la « dernière » nouvelle d'une Abteilung ferait mentir la tuile.
// ------------------------------------------------------------
/** Un rapport est-il archivé ? (le drapeau, lu à UN seul endroit) */
export const istArchiviert = (b) => !!(b && b.archiviert);

/** Rapports COURANTS d'une Abteilung (ou tous), plus récents d'abord.
 *  Les archivés n'y sont pas — ils vivent dans `archivierteBerichte`. */
export function berichteVon(berichte, abteilung = null) {
  return (berichte || [])
    .filter((b) => !istArchiviert(b))
    .filter((b) => !abteilung || b.abteilung === abteilung)
    .sort((a, b) => String(b.datum || b.createdAt || "").localeCompare(String(a.datum || a.createdAt || "")) || String(b.createdAt || "").localeCompare(String(a.createdAt || "")));   // 11.11.2026 (mod-koordination 08) : même jour → le dernier ARRIVÉ d'abord
}

/** Les rapports ARCHIVÉS (d'une Abteilung ou tous), plus récents d'abord. */
export function archivierteBerichte(berichte, abteilung = null) {
  return (berichte || [])
    .filter((b) => istArchiviert(b))
    .filter((b) => !abteilung || b.abteilung === abteilung)
    .sort((a, b) => String(b.archiviertAm || b.datum || b.createdAt || "")
      .localeCompare(String(a.archiviertAm || a.datum || a.createdAt || "")));
}

/** Dernier rapport COURANT reçu par Abteilung (pour le cockpit GF). */
export function letzteBerichte(berichte) {
  const map = new Map();
  for (const b of berichteVon(berichte)) if (!map.has(b.abteilung)) map.set(b.abteilung, b);
  return map; // rolle -> bericht
}

// ------------------------------------------------------------
//  QUI ARCHIVE, ET QUI EFFACE — deux questions, deux réponses.
//
//  Le rapport monte « au Teamleiter, à la Geschäftsführung ou à l'Admin »
//  (Proprietaire, 04.09, 14 h 25). Ces trois-là le LISENT ; ranger ce qu'on a lu
//  fait partie de le lire, et le geste est réversible — donc l'archive leur
//  appartient à tous les trois.
//
//  La SUPPRESSION, elle, ne bouge pas d'un pouce : elle est irréversible et
//  reste où elle était, à la GF et à l'Administrator (l'écran `berichte` n'est
//  dans `DISPO_ALLOW` que pour eux — roles.js). Le Teamleiter LIT et RANGE ;
//  il n'efface pas la série statistique d'une Abteilung.
//
//  L'AUTEUR d'une Abteilung n'archive pas non plus son propre rapport : il
//  l'a remonté, il ne décide pas de ce que la Leitung garde sous les yeux.
// ------------------------------------------------------------
/** Les profils qui LISENT les rapports remontés — et donc les rangent.
 *  05.09.2026 : ce n'est plus la SOURCE du droit, c'est son reflet — la
 *  source est `SCHREIB_BEREICHE.berichte_lesen` (roles.js), réglable par la
 *  Geschäftsführung. La constante reste, à l'identique, parce que les cloches
 *  (`berichtGemeldetNotifs`) doivent savoir à QUI écrire même là où aucune
 *  surcharge n'a voyagé jusqu'à elles. */
export const BERICHT_LESER = ["chefin", "master", "teamleiter"];

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « les Berichte reçus ne peuvent
//  être lus QUE PAR CEUX QUI ONT LE DROIT DE LIRE LES BERICHTE ».
//
//  Le droit vit dans la matrice (`berichte_lesen`, roles.js) : la liste
//  ci-dessus en était une COPIE gravée, donc irréglable — la faute que la
//  ronde 7 a retirée à `LN_ENTSCHEIDER_STANDARD` et à
//  `EINSATZ_FREIGABE_ROLLEN`. Toute question de droit passe désormais par ces
//  deux fonctions : l'écran et la porte posent la MÊME question à la MÊME
//  table, jamais deux listes voisines.
// ------------------------------------------------------------
/** Les profils qui lisent les rapports remontés, surcharge de la GF comprise. */
export function berichtLeser(schreibRechte = null) {
  const l = schreibRollen("berichte_lesen", schreibRechte);
  return l.length ? l : [...BERICHT_LESER];
}
/** Ce profil a-t-il le droit de lire la boîte des Berichte reçus ? */
export function darfBerichteLesen(drole, schreibRechte = null) {
  return berichtLeser(schreibRechte).includes(String(drole || ""));
}
/** Ce profil peut-il archiver / restaurer un rapport ?
 *  Ranger ce qu'on a lu fait partie de le lire : c'est le MÊME droit, et
 *  plus une seconde liste qui divergerait de la première. */
export function darfBerichtArchivieren(wer, schreibRechte = null) {
  // ------------------------------------------------------------
  //  07.10.2026 — RANGER EST UN ACTE, LIRE N'EN EST PAS UN.
  //
  //  Ces deux questions avaient la même réponse tant que les trois lecteurs
  //  étaient les trois décideurs. Le lot Q1 donne `berichte_lesen` au
  //  Qualitätsmanagement, parce que son Aufgabe 8 est le Qualitätsbericht à
  //  la Geschäftsführung et qu'il doit voir l'écran où les rapports montent.
  //  Archiver le rapport d'une autre Abteilung, en revanche, c'est décider
  //  qu'il est traité — et la clause 287 est formelle : « il propose, il
  //  n'ordonne pas ». Il lit tout, il ne range rien.
  //
  //  Le reste de la règle ne bouge pas d'une ligne : qui lit range, sauf lui.
  // ------------------------------------------------------------
  if (String(wer || "").trim() === "qm") return false;
  return darfBerichteLesen(wer, schreibRechte);
}

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — LE CLASSEMENT DES BERICHTE
//  REÇUS : « il doit y avoir un suivi ou un système de classement ».
//
//  CE QUI ÉTAIT MESURÉ. Un Bericht n'avait que DEUX états : dans la liste, ou
//  `archiviert`. Un lecteur qui en recevait onze ne pouvait donc pas dire
//  lesquels il avait déjà lus, lesquels il traitait, lesquels étaient clos —
//  et l'AUTEUR n'apprenait jamais que le sien avait été ouvert. La boîte
//  d'entrée n'était pas une boîte : c'était un tas.
//
//  QUATRE ÉTATS, ET L'ARCHIVE À CÔTÉ. `neu → gelesen → in_bearbeitung →
//  erledigt` est le cycle du COURRIER ; `archiviert` reste le DRAPEAU
//  existant (`istArchiviert`), orthogonal — on range ce qui est fini, et le
//  retour motivé le ramène exactement là où il en était. Les deux notions
//  dans un seul champ auraient rendu impossible de savoir ce qu'un rapport
//  archivé était AVANT qu'on le range.
//
//  LES ANCIENS RAPPORTS S'OUVRENT COMME AVANT. Proprietaire : « le fond des
//  Berichte existants ne change pas … avec un statut “gelesen” par défaut
//  s'ils sont antérieurs ». Un rapport déposé AVANT ce matin ne porte aucun
//  champ `status` ; `berichtStatus` lui rend donc « gelesen » — et non
//  « neu », qui ferait sonner comme du courrier du jour onze rapports vieux
//  d'un mois. Les rapports déposés à partir de maintenant portent
//  `status: "neu"` écrit par la porte : l'absence du champ EST la signature
//  de l'ancienneté, elle ne se devine pas à la date.
// ------------------------------------------------------------
export const BERICHT_STATUS = ["neu", "gelesen", "in_bearbeitung", "erledigt"];
//  Les COULEURS sont celles de la maison, pas des couleurs neuves : la palette
//  est figée (`styles.js`, `.kf-chip.<farbe>`) et n'a pas de « gelb ». « In
//  Bearbeitung » prend donc l'ORANGE — la teinte que tout le dépôt emploie
//  déjà pour « en cours, pas fini » (Schulung qui court, Antrag en attente).
export const BERICHT_STATUS_META = {
  neu:            { label: "Neu",            ic: "●", farbe: "blau" },
  gelesen:        { label: "Gelesen",        ic: "👁", farbe: "grau" },
  in_bearbeitung: { label: "In Bearbeitung", ic: "◐", farbe: "orange" },
  erledigt:       { label: "Erledigt",       ic: "✓", farbe: "gruen" },
  archiviert:     { label: "Archiviert",     ic: "🗂", farbe: "grau" },
};
/** L'état EFFECTIF d'un rapport — archivé d'abord (le drapeau prime à
 *  l'affichage), puis le statut saisi, puis « gelesen » pour l'ancien. */
export function berichtStatus(b) {
  const x = b || {};
  if (istArchiviert(x)) return "archiviert";
  return BERICHT_STATUS.includes(x.status) ? x.status : "gelesen";
}
/** Le statut RANGÉ sous l'archive — celui qui revient à la restauration.
 *  « erledigt, puis archivé » et « neu, puis archivé » ne sont pas la même
 *  histoire ; l'archive ne doit pas les confondre. */
export function berichtStatusRoh(b) {
  const x = b || {};
  return BERICHT_STATUS.includes(x.status) ? x.status : "gelesen";
}
export const berichtStatusMeta = (s) => BERICHT_STATUS_META[s] || BERICHT_STATUS_META.neu;
/** Un statut proposé est-il un état que la maison sait lire ? Même serrure
 *  que `TODO_STATUS` / `ZIEL_STATUS` : un état inventé s'écrivait, et l'écran
 *  l'affichait « offen ». */
export const istBerichtStatus = (s) => BERICHT_STATUS.includes(String(s || ""));

/** « gelesen von Chefin am 05.09.2026 » — la phrase que l'AUTEUR voit sur son
 *  propre rapport, et le lecteur sur la ligne de la boîte. "" tant que
 *  personne ne l'a ouvert : on n'invente pas un accusé de réception. */
export function berichtGelesenText(b, uebersetze = (s) => s, rolleName = (r) => r) {
  const x = b || {};
  if (!x.gelesenAm) return "";
  const wer = clean(x.gelesenVon) || (x.gelesenRolle ? rolleName(x.gelesenRolle) : "");
  const iso = (String(x.gelesenAm).length > 10 && berlinTag(x.gelesenAm)) || String(x.gelesenAm).slice(0, 10);   // 11.11.2026 (mod-koordination 02) : `gelesenAm` est un INSTANT UTC — le jour lu est celui de Berlin (00:30 le 30.09 ne se lit plus « 29.09 ») ; un jour nu reste son jour
  const [y, m, d] = iso.split("-");
  const tag = d && m ? `${d}.${m}.${y}` : iso;
  return wer
    ? `${uebersetze("gelesen von")} ${wer} ${uebersetze("am")} ${tag}`
    : `${uebersetze("gelesen am")} ${tag}`;
}

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — L'ANLAGE D'UN BERICHT :
//  « tous les Berichte doivent pouvoir porter un Anlage (on doit pouvoir
//  uploader un document) lorsqu'un profil envoie un Bericht au GF, à l'Admin
//  ou au Teamleiter ».
//
//  UNE OU PLUSIEURS. Le Bericht porte `anlagen: [{ id, dateiId, dateiName,
//  groesse, typ, ts, von }]` — la même forme qu'un Anschlag (`dateiId` +
//  `dateiName`), en LISTE parce qu'une Lage de semaine s'accompagne souvent
//  d'un tableau ET d'une photo. Le blob vit dans `file:<id>` (le magasin de
//  la maison, `lib/files.js`) : le rapport ne transporte que la référence,
//  exactement comme le Leistungsnachweis et l'Aushang (S62/S72).
//
//  ANCIENNE FORME LUE SANS ÊTRE RÉÉCRITE : un rapport qui porterait `dateiId`
//  nu est rendu comme une pièce unique. Aucun champ n'est réécrit sur le
//  disque pour ça — lire ne migre pas.
// ------------------------------------------------------------
/** Les pièces d'un rapport, forme unique — [] si aucune. */
export function berichtAnlagen(b) {
  const x = b || {};
  const roh = Array.isArray(x.anlagen) ? x.anlagen : [];
  const out = roh.filter((a) => a && a.dateiId).map((a) => ({
    id: a.id || a.dateiId,
    dateiId: a.dateiId,
    dateiName: clean(a.dateiName) || "Anhang",
    groesse: Number(a.groesse) > 0 ? Number(a.groesse) : null,
    typ: clean(a.typ) || null,
    ts: a.ts || null,
    von: clean(a.von) || null,
    // 29.09.2026 (D3) : une piece deposee APRES coup le dit. Sans ce drapeau,
    // la forme normalisee l ecrasait et le lecteur montrait le complement du
    // mardi comme s il etait arrive avec le rapport du lundi.
    nachgereicht: !!a.nachgereicht,
    archiviert: !!a.archiviert,
  }));
  if (!out.length && x.dateiId) {
    out.push({ id: x.dateiId, dateiId: x.dateiId, dateiName: clean(x.dateiName) || "Anhang",
      groesse: null, typ: null, ts: x.createdAt || null, von: clean(x.autor) || null,
      nachgereicht: false, archiviert: false });
  }
  return out;
}
/** Les pièces ENCORE portées par le rapport. Une pièce retirée est ARCHIVÉE,
 *  jamais détruite (Proprietaire : « jamais détruite (archiviert) ») — elle reste
 *  au Datencenter, elle n'est plus au Bericht. */
export const aktiveAnlagen = (b) => berichtAnlagen(b).filter((a) => !a.archiviert);

/** Un poids lisible — « 248 KB ». Rien plutôt que « 0 B » quand la source ne
 *  le connaît pas : un chiffre faux est pire qu'un chiffre absent. */
export function anlageGroesse(bytes) {
  const n = Number(bytes);
  if (!(n > 0)) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** L'AUTEUR retire sa pièce TANT QUE le rapport n'est pas lu (Proprietaire :
 *  « retirable par l'auteur tant que le Bericht n'est pas lu »). Une fois
 *  ouvert par la Leitung, la pièce fait partie de ce qui A ÉTÉ LU : la
 *  retirer réécrirait la lecture de quelqu'un d'autre.
 *
 *  12.10.2026 · LAUF 4, lot M6 (recette bl-r2) — LE REFUS, NOMMÉ.
 *  La règle était juste, sa RESTITUTION ne l'était pas : les deux écrans
 *  montaient le bouton sous condition, donc un retrait refusé FAISAIT
 *  DISPARAÎTRE le geste, sans un mot. Dans le Bericht-Leser, ses deux
 *  voisins immédiats (« Als Aufgabe übernehmen », « Verknüpfen ») restaient
 *  et portaient leur motif : le même écran appliquait deux doctrines. Un
 *  refus qui se cache n'est pas un refus (§5.2, règle du 09.08), et la
 *  fonction que le registre mesure annonce « et l'état le DIT ».
 *
 *  Une seule règle pour les trois lecteurs (les deux écrans et la porte
 *  `anlageEntfernen` du repository) : `darfAnlageEntfernen` ne juge plus
 *  rien elle-même, elle lit ce refus. Deux fonctions qui jugeraient
 *  chacune feraient deux vérités le jour où l'une des deux bouge. */
export const ANLAGE_ENTFERNEN_REFUS = Object.freeze({
  // AUCUN MOT NEUF LÀ OÙ LA MAISON EN A DÉJÀ UN : cette phrase est celle que
  // le dictionnaire porte dans les cinq langues depuis l'archivage des
  // rapports. Une variante (« geändert ») aurait fait deux phrases pour un
  // seul fait, et cinq traductions de plus à tenir.
  ARCHIVIERT: "Ein archivierter Bericht wird nicht mehr bearbeitet.",
  GELESEN: "Der Bericht ist gelesen — ein Anhang gehört dann zu dem, was gelesen wurde.",
  NICHT_MEHR_NEU: "Der Bericht ist schon in Arbeit — ein Anhang wird daraus nicht mehr entfernt.",
  NICHT_VERFASSER: "Einen Anhang nimmt nur zurück, wer den Bericht verfasst hat — oder seine Abteilung.",
});

/** Pourquoi cette pièce ne se retire PAS — `null` quand elle se retire. */
export function anlageEntfernenRefus(b, akteur, drole = "") {
  const x = b || {};
  if (istArchiviert(x)) return ANLAGE_ENTFERNEN_REFUS.ARCHIVIERT;
  // Les deux causes se distinguent : « quelqu'un l'a ouvert » et « il a
  // avancé » ne sont pas le même fait, et un motif qui en nomme un pour
  // l'autre envoie chercher la mauvaise porte.
  if (x.gelesenAm) return ANLAGE_ENTFERNEN_REFUS.GELESEN;
  if (berichtStatus(x) !== "neu") {
    return berichtStatus(x) === "gelesen"
      ? ANLAGE_ENTFERNEN_REFUS.GELESEN : ANLAGE_ENTFERNEN_REFUS.NICHT_MEHR_NEU;
  }
  const a = clean(akteur);
  if (a && clean(x.autor) && a === clean(x.autor)) return null;
  // Un rapport déposé sans nom d'auteur (le formulaire n'exige pas de compte)
  // appartient à son ABTEILUNG : c'est elle qui l'a remonté.
  if (drole && x.abteilung === drole) return null;
  return ANLAGE_ENTFERNEN_REFUS.NICHT_VERFASSER;
}

export function darfAnlageEntfernen(b, akteur, drole = "") {
  return anlageEntfernenRefus(b, akteur, drole) === null;
}

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) — LA PORTE DE LECTURE, CÔTÉ PUR.
//
//  Deux règles, et une seule fonction pour que les deux écrans et la porte
//  ne puissent pas en appliquer trois :
//   1) qui a `berichte_lesen` voit TOUT ce qui est remonté ;
//   2) qui ne l'a pas voit SES rapports — ceux qu'il a signés, ou ceux de son
//      Abteilung. « L'auteur voit toujours SES Berichte » (Proprietaire).
//  Un profil qui SE NOMME sans droit et sans rapport voit une liste VIDE : ni
//  la boîte, ni les pièces. C'est le refus par ABSENCE, pas par message
//  d'erreur — la même doctrine que `sichtbarFuer` au Schwarzes Brett.
//
//  ET QUI NE SE NOMME PAS PASSE. C'est la même phrase que la porte du
//  Datencenter écrit en tête (« un drole vide passe : l'appelant qui ne se
//  nomme pas n'est pas juge ») et que `kv.uebersicht` reprend mot pour mot.
//  Deux raisons, toutes deux mesurées : (a) la LISTE QU'ON REÇOIT EST DÉJÀ
//  GARDÉE — la porte a filtré avant de la rendre ; refiltrer une seconde fois
//  sans savoir qui lit viderait l'écran de la GF elle-même ; (b) une fonction
//  pure qui rend « rien » à qui ne pose pas de question ferait du silence la
//  réponse par défaut, et le silence n'est pas une garde : la frontière est à
//  la porte et dans la RLS, jamais dans un défaut d'argument.
// ------------------------------------------------------------
export function sichtbareBerichte(berichte, { drole = "", akteur = "", schreibRechte = null } = {}) {
  const liste = (Array.isArray(berichte) ? berichte : []).filter(Boolean);
  const r = clean(drole);
  const a = clean(akteur);
  if (!r && !a) return liste;                      // personne ne se nomme : rien à juger
  if (darfBerichteLesen(r, schreibRechte)) return liste;
  return liste.filter((b) => (a && clean(b.autor) === a) || (!!r && b.abteilung === r));
}

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) — LA BOÎTE D'ENTRÉE : tri, filtres, recherche.
//  « tri par date, auteur, Abteilung, type (Tag/Woche/Sonstiges), filtre,
//  recherche » (Proprietaire).
//
//  Fonction PURE et unique : la GF et le Teamleiter lisent la même boîte, et
//  deux copies auraient divergé au premier correctif — c'est le mot de
//  `klickbar` deux cents lignes plus haut, pour la même raison.
//
//  LE FILTRE DE VISIBILITÉ EST DEDANS, pas à côté : un écran qui trierait
//  d'abord et filtrerait ensuite finirait un jour par oublier la seconde
//  moitié. `sichtbareBerichte` est donc la PREMIÈRE chose que cette fonction
//  fait, sur tous ses chemins.
// ------------------------------------------------------------
export const BERICHT_SORTIERUNG = ["datum", "autor", "abteilung", "typ", "status"];
const suchText = (b) => [b.titel, b.text, b.autor, b.abteilung,
  ...berichtAnlagen(b).map((a) => a.dateiName)].filter(Boolean).join(" ").toLowerCase();

/** 25.12.2026 (Chef : « changer les dates ») : die Wochen und Monate, aus denen es Berichte gibt, das Neueste zuerst. `wert` : « woche:2026-W52 » | « monat:2026-12 ». PUR. */ export function berichtZeiten(berichte) { const von = (p) => [...new Set((berichte || []).map((b) => periodenKey(berichtPeriode(b).datum, p)).filter((k) => /^\d{4}-/.test(k || "")))].sort().reverse().map((k) => ({ wert: `${p}:${k}`, titel: periodenLabel(k, p) })); return { wochen: von("woche"), monate: von("monat") }; } const berichtInZeit = (b, zeit) => { const [p, k] = String(zeit).split(":"); return periodenKey(berichtPeriode(b).datum, p) === k; }; export function berichteEingang(berichte, { zeit = "", status = "", abteilung = "", periode = "",
  suche = "", sortierung = "datum", archiv = false, ...sicht } = {}) {
  const basis = sichtbareBerichte(berichte, sicht)
    .filter((b) => istArchiviert(b) === !!archiv);
  const q = String(suche || "").trim().toLowerCase();
  const gefiltert = basis.filter((b) => {
    if (status && berichtStatus(b) !== status) return false;
    if (abteilung && b.abteilung !== abteilung) return false;
    if ((periode && berichtPeriode(b).periode !== periode) || (zeit && !berichtInZeit(b, zeit))) return false;
    if (q && !suchText(b).includes(q)) return false;
    return true;
  });
  const datum = (b) => String(b.datum || b.createdAt || "");
  const cmp = {
    // Le plus RÉCENT d'abord — un tri de boîte d'entrée, pas d'annuaire.
    datum: (a, b) => datum(b).localeCompare(datum(a)) || String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
    autor: (a, b) => clean(a.autor).localeCompare(clean(b.autor)) || datum(b).localeCompare(datum(a)),
    abteilung: (a, b) => String(a.abteilung || "").localeCompare(String(b.abteilung || ""))
      || datum(b).localeCompare(datum(a)),
    typ: (a, b) => berichtPeriode(a).periode.localeCompare(berichtPeriode(b).periode)
      || datum(b).localeCompare(datum(a)),
    // « neu » en tête : la boîte montre d'abord ce que personne n'a ouvert.
    status: (a, b) => BERICHT_STATUS.indexOf(berichtStatusRoh(a)) - BERICHT_STATUS.indexOf(berichtStatusRoh(b))
      || datum(b).localeCompare(datum(a)),
  }[BERICHT_SORTIERUNG.includes(sortierung) ? sortierung : "datum"];
  return [...gefiltert].sort(cmp);
}

/** Le compte par état, pour le bandeau de la boîte (« 3 neu · 2 in
 *  Bearbeitung »). Compte ce que CE lecteur a le droit de voir, jamais tout —
 *  un compteur qui déborde de sa liste est un mensonge d'écran. */
export function berichteZaehler(berichte, sicht = {}) {
  const out = { neu: 0, gelesen: 0, in_bearbeitung: 0, erledigt: 0, archiviert: 0, gesamt: 0 };
  for (const b of sichtbareBerichte(berichte, sicht)) {
    const s = berichtStatus(b);
    if (out[s] != null) out[s] += 1;
    out.gesamt += 1;
  }
  return out;
}

// ============================================================
//  29.09.2026 · MISSION D3 (update 6, clause 219) — UN SEUL LECTEUR DE
//  BERICHT, ET CE QU'IL DOIT POUVOIR MONTRER.
//
//  CE QUI ÉTAIT MESURÉ. Le « lecteur » était une BOÎTE DE CONFIRMATION :
//  `frage({ titel, text, details, okLabel })`, la même que celle qui demande
//  « voulez-vous vraiment effacer ». Elle n'a ni pièces jointes, ni historique,
//  ni largeur de lecture, ni retour vers la liste — et elle était écrite DEUX
//  fois, une par écran (GfCockpit et TeamleiterBereich), avec deux `lesenText`
//  et deux `kopf` déjà divergents d'un commentaire. Un rapport de semaine s'y
//  lisait dans un paragraphe unique, sans un mot sur le chantier ni sur la
//  Schicht dont il parle.
//
//  CE BLOC NE REND AUCUN PIXEL. Tout ce que le lecteur montre se décide ici,
//  pour que le banc puisse le mesurer sans monter un DOM, et pour que les deux
//  écrans ne puissent pas en appliquer trois versions. Six choses :
//
//   ① LES DEUX CHAMPS NEUFS — `baustelle` et `sid`. Un rapport dit d'où il
//     parle ; sans eux, « 3 Baustellen ohne LN » ne dit pas lesquelles.
//     `berichtOrt` rend `null` quand le rapport n'en porte aucun : JAMAIS un
//     objet vide (« catégorie inconnue = fiche condamnée »), et jamais un
//     tiret muet à la place d'un fait qu'on n'a pas.
//
//   ② LE TEXTE ENTIER, EN PARAGRAPHES. `berichtAbsaetze` découpe sur la ligne
//     vide et ne coupe RIEN : aucune `.slice`, aucun « … ». Un rapport sans
//     texte rend `[]` — l'écran dit alors « nur Kennzahlen », il n'invente pas
//     un paragraphe.
//
//   ③ LU N'EST PAS TRAITÉ. `istBerichtGelesen` date un REGARD ;
//     `istBerichtBearbeitet` date un TRAVAIL. Les deux étaient confondus dans
//     le seul champ `status` : un rapport ouvert passait « gelesen », et rien
//     ne distinguait « je l'ai vu » de « je m'en occupe ». Les deux histoires
//     vivent désormais côte à côte, chacune datée.
//
//   ④ DEUX HISTORIQUES, ET CE QU'ILS NE SAVENT PAS. `leseHistorie` et
//     `bearbeitungsHistorie` sont des LISTES tenues par la porte. Un rapport
//     d'hier n'en porte aucune et garde pourtant `gelesenAm` : sa liste est
//     donc `null`, pas `[]` — et `vollstaendig: false` le DIT à l'écran, au
//     lieu de montrer « personne ne l'a lu » sur un rapport lu (n°450, « un
//     inconnu montré comme un fait »). `[]` veut dire « tenue, et vide » ;
//     `null` veut dire « jamais tenue ».
//
//   ⑤ LA PIÈCE REFUSÉE DIT POURQUOI. `anlageFehler` rend la phrase, jamais un
//     silence : type, taille, fichier vide, nom manquant. Une taille que le
//     navigateur ne donne pas ne se juge PAS (on ne refuse pas sur un chiffre
//     qu'on n'a pas) — et les NOMBRES voyagent à côté de la clé, pour que les
//     cinq langues aient quelque chose à traduire.
//
//   ⑥ LA TÂCHE LIÉE NE RECOPIE PAS LE TEXTE. `berichtAufgabeVorlage` rend une
//     charge utile que `todoSpeichern` connaît champ pour champ, avec
//     `refTabelle: "berichte"` et `refId` — et `beschreibung: null`. Deux
//     copies d'un même texte divergent au premier correctif, et c'est le
//     rapport qui fait foi (même doctrine que `anlagenVerbot`, D2).
// ============================================================

/** Les deux champs que D3 ajoute au rapport, nommés une fois : un écran qui
 *  en oublie un se voit, et la porte sait ce qu'elle doit garder. */
export const BERICHT_FELDER_NEU = Object.freeze(["baustelle", "sid"]);

/** D'où parle ce rapport — `{ baustelle, sid }`, ou `null` quand il ne le dit
 *  pas. Jamais `{}` : un objet vide se lit comme un fait mesuré et vide, et
 *  l'écran ne peut plus distinguer « pas de chantier » de « pas renseigné ». */
export function berichtOrt(b) {
  const x = b || {};
  const baustelle = clean(x.baustelle) || null;
  const sid = clean(x.sid) || null;
  if (!baustelle && !sid) return null;
  return { baustelle, sid };
}

// ------------------------------------------------------------
//  29.09.2026 (D3) — LE TEXTE D'UN RAPPORT GARDE SES LIGNES.
//
//  MESURÉ AU BANC DE CHAÎNE, le jour même : quatre paragraphes envoyés, UN
//  SEUL rendu. La porte rangeait le texte par `clean` (format.js), qui écrase
//  toute suite d'espaces — retours à la ligne COMPRIS — en un espace unique.
//  Le rapport entrait donc dans le magasin en un bloc, et aucun lecteur, si
//  bien écrit soit-il, ne pouvait plus retrouver ce que l'auteur avait séparé.
//  Le défaut ne se voyait nulle part : le texte était bien là, entier, et
//  seulement illisible.
//
//  CE NORMALISEUR FAIT CE QUE `clean` FAIT, MAIS LIGNE PAR LIGNE, et il ne
//  laisse jamais plus d'une ligne vide entre deux paragraphes. Rien n'est
//  perdu, rien n'est ajouté ; un texte vide rend `null`, comme avant.
// ------------------------------------------------------------
export function berichtText(x) {
  const zeilen = String(x == null ? "" : x)
    .split(/\r\n|\r|\n/)
    .map((z) => z.replace(/[^\S\n]+/g, " ").trim());
  const t = zeilen.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return t || null;
}

/** LE TEXTE ENTIER, en paragraphes — découpé sur la ligne vide, jamais
 *  tronqué. `[]` quand le rapport n'a pas de texte : certains n'ont QUE des
 *  Kennzahlen, et c'est l'écran qui le dit, pas un paragraphe inventé. */
export function berichtAbsaetze(b) {
  const x = b || {};
  const roh = x.text == null ? "" : String(x.text);
  if (!roh.trim()) return [];
  return roh.split(/\r\n|\r|\n/).join("\n").split(/\n{2,}/)
    .map((p) => p.trim()).filter(Boolean);
}

/** Les Kennzahlen d'un rapport, en lignes — `[]` quand il n'en porte pas.
 *  Une clé sans valeur ne devient pas `0` : `wert` reste ce que la source a
 *  écrit, et l'écran décide de son format. */
export function berichtKennzahlen(b) {
  const x = b || {};
  const k = x.kennzahlen;
  if (!k || typeof k !== "object" || Array.isArray(k)) return [];
  return Object.keys(k).map((schluessel) => ({ schluessel, wert: k[schluessel] }));
}

/** Ce rapport a-t-il été REGARDÉ ? Un rapport d'avant le champ `status` se lit
 *  « gelesen » (`berichtStatusRoh`) : il l'a été, même sans horodatage. */
export function istBerichtGelesen(b) {
  const x = b || {};
  return !!x.gelesenAm || berichtStatusRoh(x) !== "neu";
}

/** Ce rapport est-il TRAITÉ ou en cours de traitement ? Lire n'est pas
 *  traiter : la distinction est la raison d'être de ces deux fonctions. */
export function istBerichtBearbeitet(b) {
  const s = berichtStatusRoh(b);
  return s === "in_bearbeitung" || s === "erledigt";
}

/** Une entrée d'historique, forme unique. Sans `ts`, elle n'existe pas : un
 *  fait sans date n'est pas un fait daté. */
function histEintrag(e) {
  const x = e || {};
  if (!x.ts) return null;
  return {
    ts: String(x.ts),
    wer: clean(x.wer) || null,
    rolle: clean(x.rolle) || null,
    von: clean(x.von) || null,
    nach: clean(x.nach) || null,
  };
}

/** L'HISTORIQUE DE LECTURE — qui a ouvert ce rapport, et quand.
 *  `vollstaendig: false` quand le rapport porte un `gelesenAm` sans liste :
 *  il a été lu AVANT que cette liste existe, et l'écran doit le dire au lieu
 *  de montrer une liste vide comme un fait (« nicht gemessen »). */
export function berichtLeseHistorie(b) {
  const x = b || {};
  const roh = Array.isArray(x.leseHistorie) ? x.leseHistorie : null;
  const eintraege = (roh || []).map(histEintrag).filter(Boolean)
    .sort((p, q) => String(p.ts).localeCompare(String(q.ts)));
  return { eintraege, vollstaendig: roh != null || !x.gelesenAm };
}

/** L'HISTORIQUE DE TRAITEMENT — chaque passage d'état, daté et signé.
 *
 *  DEUX FAÇONS D'ÊTRE INCOMPLET, et la porte ne peut en nommer qu'une seule :
 *   · la liste n'existe PAS et le rapport montre déjà du travail — on le voit
 *     d'ici, sans rien demander à personne ;
 *   · la liste existe mais elle est NÉE TARD, sur un rapport déjà traité : la
 *     transition d'avant n'a jamais été écrite, et cela ne se devine plus une
 *     fois la liste commencée. C'est la porte qui l'a NOMMÉ, au moment où elle
 *     l'a créée (`bearbeitungLueckenhaft`), et on le lit ici.
 *  Dans les deux cas l'écran dit « nicht gemessen » au lieu de présenter une
 *  histoire partielle comme entière. */
export function berichtBearbeitungsHistorie(b) {
  const x = b || {};
  const roh = Array.isArray(x.bearbeitungsHistorie) ? x.bearbeitungsHistorie : null;
  const eintraege = (roh || []).map(histEintrag).filter(Boolean)
    .sort((p, q) => String(p.ts).localeCompare(String(q.ts)));
  return {
    eintraege,
    vollstaendig: roh != null ? !x.bearbeitungLueckenhaft : !istBerichtBearbeitet(x),
  };
}

// ------------------------------------------------------------
//  LA PIÈCE JOINTE QU'ON REFUSE, ET QUI DIT POURQUOI (règle du 09.08 :
//  « un refus exige son motif »). Les quatre phrases sont des CLÉS : le
//  plafond et le type voyagent à côté, sinon les cinq langues n'auraient
//  rien de stable à traduire.
// ------------------------------------------------------------
/** LE PLAFOND DE LA MAISON, PAS UN PLAFOND NEUF. `lib/files.js#prepFile`
 *  refuse au-delà de 3 400 000 signes de data-URL, soit environ 2,5 Mo de
 *  binaire : annoncer 10 Mo à l'écran et voir la porte des fichiers refuser
 *  à 2,5 serait un refus qui ne dit pas pourquoi. Le même chiffre à l'écran
 *  et à la porte — deux plafonds divergent au premier correctif. 2 Mo tient
 *  sous ce plafond-là avec de la marge, et c'est un chiffre qu'un lecteur
 *  reconnaît. */
export const BERICHT_ANLAGE_MAX = 2 * 1024 * 1024;
/** Ce qu'une Lage transporte vraiment : un PDF, une photo, un tableau. */
export const BERICHT_ANLAGE_TYPEN = Object.freeze([
  "application/pdf",
  "image/jpeg", "image/png", "image/webp", "image/heic",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel", "text/csv",
]);

/** Le refus d'une pièce — la phrase, ou `null` quand elle passe. */
export function anlageFehler(datei, { max = BERICHT_ANLAGE_MAX, typen = BERICHT_ANLAGE_TYPEN } = {}) {
  const d = datei || {};
  if (!clean(d.name) && !clean(d.dateiName)) return "Datei ohne Namen";
  const roh = d.size != null ? d.size : d.groesse;
  const groesse = Number(roh);
  // UNE TAILLE QU'ON N'A PAS NE SE JUGE PAS. `null` n'est pas `0` : un
  // navigateur qui ne donne pas la taille ne doit pas faire refuser la pièce
  // comme « vide » (« le garde-fou qui cache le manque »).
  if (roh != null && Number.isFinite(groesse)) {
    if (groesse <= 0) return "Datei ist leer";
    if (groesse > max) return "Datei zu groß";
  }
  const typ = clean(d.type) || clean(d.typ);
  if (typ && !typen.includes(typ)) return "Dateityp nicht erlaubt";
  return null;
}

/** LE COMPLÉMENT DATÉ APRÈS DÉPÔT. L'auteur (ou son Abteilung) complète son
 *  propre rapport ; ceux qui ont le droit de LIRE la boîte y ajoutent la pièce
 *  qui manquait — c'est le geste que Proprietaire décrit par « en complément daté
 *  après dépôt ». Un rapport ARCHIVÉ ne se complète plus : ce qui est rangé
 *  date un état, et on ne réécrit pas un état daté. */
export function darfAnlageNachreichen(b, akteur, drole = "", schreibRechte = null) {
  const x = b || {};
  if (!x.id) return false;
  if (istArchiviert(x)) return false;
  const a = clean(akteur);
  if (a && clean(x.autor) && a === clean(x.autor)) return true;
  if (drole && x.abteilung === drole) return true;
  return darfBerichteLesen(drole, schreibRechte);
}

/** LA TÂCHE NÉE D'UN RAPPORT — la charge utile que `todoSpeichern` (D2)
 *  connaît champ pour champ, et RIEN de plus. `beschreibung` reste nulle :
 *  la tâche RENVOIE au rapport, elle ne le recopie pas. `null` quand le
 *  rapport n'a pas d'identité — on ne fabrique pas une référence. */
// R3.3 · 27.10.2026 — LA VORLAGE N'AVAIT PAS DE PORTEUR. Sans `besitzerRolle`
// ni `besitzerId`, `todoFehler` rendait « Empfänger (Rolle) wählen » : le
// bouton « Als Aufgabe übernehmen » du lecteur échouait À CHAQUE CLIC, chez la
// GF comme chez le Teamleiter. La tâche née d'un rapport va à l'Abteilung qui
// l'a remonté (quand c'est une Abteilung connue) ; le lecteur qui la pose
// devient son `zugewiesenVon` (BerichtLeser) et reçoit la Rückmeldung.
export function berichtAufgabeVorlage(b, aufgaben = null, { frist = "" } = {}) {   /* GF-19 · K23.9 : la Frist de la tâche née d'un rapport est SAISIE (3e argument), jamais déduite de la période du rapport — déduire fabriquerait un engagement que personne n'a pris. Sans elle, la Vorlage part sans `deadline` et la porte refuse, avec son mot, à l'écran. */   // 11.11.2026 (mod-koordination 04) : avec la liste des tâches, la Vorlage porte sa clef d'envoi (double tap = une tâche)
  const x = b || {};
  if (!x.id) return null;
  const ort = berichtOrt(x);
  return {
    titel: clean(x.titel) || "Bericht",
    besitzerRolle: KOORD_ROLLEN.includes(x.abteilung) ? x.abteilung : null,
    beschreibung: null,
    refTabelle: "berichte",
    refId: x.id,
    baustelle: ort ? ort.baustelle : null,
    sid: ort ? ort.sid : null,
    quelle: "zugewiesen", ...(clean(frist) ? { deadline: clean(frist) } : {}), ...(Array.isArray(aufgaben) ? { clientRequestId: (() => { let n = 1; while (aufgaben.some((t) => t && t.clientRequestId === `bericht:${x.id}#${n}`)) n += 1; return `bericht:${x.id}#${n}`; })() } : {}),   // la plus petite clef libre : même liste → même clef ; liste relue → tâche suivante possible
  };
}

// ------------------------------------------------------------
//  LA LARGEUR DU LECTEUR VIT SUR L'APPAREIL — même doctrine que la police,
//  le thème et les filtres de l'écran des tâches : « l'affichage vit sur
//  l'appareil », et la maison ne range pas un réglage d'écran au serveur.
//
//  TOUTE LECTURE ET TOUTE ÉCRITURE SONT SOUS `try`. En navigation privée,
//  avec les données de site bloquées, dans un aperçu ou pendant une capture
//  de vignette, l'accès JETTE : le lecteur doit rendre correctement sans
//  cette clé, et c'est le standard qui répond alors.
//
//  Le préfixe `app:` est celui du cache de la maison (`geraete-schluessel.js`,
//  `CACHE_PREFIXE`) : « vider le cache » emporte cette largeur, et c'est
//  juste — ce n'est pas une décision, c'est un confort.
// ------------------------------------------------------------
export const LESER_BREITE_KEY = "app:berichtleser";
export const LESER_BREITE_MIN = 480;
export const LESER_BREITE_MAX = 1200;
export const LESER_BREITE_STANDARD = 820;

/** La largeur RAMENÉE dans ses bornes. Une valeur hors bornes venue du
 *  magasin de l'appareil ne casse pas l'écran, elle est simplement bornée. */
export function leserBreiteKlemmen(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return LESER_BREITE_STANDARD;
  return Math.min(LESER_BREITE_MAX, Math.max(LESER_BREITE_MIN, Math.round(x)));
}

export function leserBreiteLesen() {
  try {
    const roh = globalThis.localStorage && globalThis.localStorage.getItem(LESER_BREITE_KEY);
    const n = Number(roh);
    return Number.isFinite(n) && n > 0 ? leserBreiteKlemmen(n) : LESER_BREITE_STANDARD;
  } catch { return LESER_BREITE_STANDARD; }
}

export function leserBreiteSchreiben(n) {
  try {
    globalThis.localStorage.setItem(LESER_BREITE_KEY, String(leserBreiteKlemmen(n)));
    return true;
  } catch { return false; }
}

/** LE RATTACHEMENT À UNE TÂCHE EXISTANTE — le renvoi, et rien d'autre.
 *
 *  POURQUOI LE TITRE ET LE PORTEUR SONT DANS LA CHARGE UTILE ALORS QU'ILS NE
 *  CHANGENT PAS. `todoSpeichern` est un UPSERT : `todoFehler` refuse une
 *  tâche sans titre et sans destinataire. On les repasse donc À L'IDENTIQUE —
 *  c'est précisément ce qui garantit qu'un rattachement ne les réécrit pas.
 *  Tout le reste (état, description, échéance, priorité) n'est pas nommé : la
 *  règle de conservation du module le garde intact (« ce que l'appelant ne
 *  NOMME pas est conservé »).
 *
 *  `null` quand on ne sait pas à QUOI rattacher, ou quand la tâche qu'on nous
 *  passe n'a ni titre ni porteur : la porte la refuserait, et on ne fabrique
 *  pas un renvoi qui ne passera pas. */
export function berichtAufgabeVerweis(b, aufgabe) {
  const x = b || {};
  const t = (typeof aufgabe === "string" ? { id: aufgabe } : aufgabe) || {};
  const id = clean(t.id);
  const titel = clean(t.titel);
  if (!x.id || !id || !titel) return null;
  if (!t.besitzerRolle && !t.besitzerId) return null;
  const ort = berichtOrt(x);
  return {
    id,   // L2-1 (rev-koordination 1111) : ni titre ni porteur — ceux d'un écran périmé défaisaient une réattribution ;
    // la porte conserve ce qu'on ne nomme pas (rev-koordination 3) et juge la tâche qui en résulte.
    // Les deux refus ci-dessus (sans titre, sans destinataire) restent : on ne relie pas à une tâche que la porte refuserait.
    // `titel` reste lu pour ce refus.
    refTabelle: "berichte",
    refId: x.id,
    ...(ort && ort.baustelle ? { baustelle: ort.baustelle } : {}),
    ...(ort && ort.sid ? { sid: ort.sid } : {}),
  };
}

// ------------------------------------------------------------
//  04.09.2026 (14 h 25) · PROPRIETAIRE — À QUI LE RAPPORT EST-IL REMONTÉ ?
//  « au Teamleiter, à la Geschäftsführung ou à l'Admin ».
//
//  `berichtSpeichern` traçait (n°158) et se taisait : le rapport entrait dans
//  la liste, et personne n'apprenait qu'il était là. Une Abteilung qui remonte
//  sa Lage attend qu'on la lise ; sans cloche, elle attend un lecteur qui ne
//  sait pas qu'il a du courrier — c'est la famille du DÉCLENCHEUR MANQUANT.
//
//  TROIS destinataires, une cloche chacun, à l'adresse de domaine
//  `dispo:<rolle>` (la même que `aufgabeZugewiesenNotif`).
//
//  L'`id` est DÉTERMINISTE — `bericht:<id>:<rolle>` : un rapport CORRIGÉ
//  (même id, titre réécrit après la clôture de la semaine) remplace sa propre
//  cloche au lieu d'en ajouter une seconde. C'est le même fait, pas un fait
//  neuf ; et `sende` rend l'entrée d'origine intacte si rien n'a bougé.
//
//  `ziel` : la GF et l'Admin ont l'écran `berichte` ; le Teamleiter ne l'a pas
//  (roles.js) — il lit les rapports dans SON cockpit `koord`. On envoie donc
//  chacun là où il le lit VRAIMENT, sinon le clic de la cloche ne mène nulle
//  part (`go()` filtre sur `allow` et ignore en silence ce qui n'y est pas).
// ------------------------------------------------------------
/** L'écran où CE profil lit les rapports remontés. */
// CETTE TABLE ET `BERICHT_ZIEL_JE_PROFIL` (lib/entscheidungen.js) NE DOIVENT
// JAMAIS DIVERGER : un banc les compare entiere a entiere, et c est la lecon
// de `KOORD_ROLLEN`. Toute ligne ajoutee ici se pose aussi la-bas, ET une
// ligne neuve exige une ANCRE REELLE au registre des ecrans : c est ce qui a
// fait retirer le Qualitaetsmanager le 01.10, faute d un endroit ou il puisse
// lire un rapport.
export const BERICHT_ZIEL = { chefin: "berichte", master: "berichte", teamleiter: "koord" };
// ------------------------------------------------------------
//  04.09.2026 (14 h 30) · PROPRIETAIRE — « le Bericht doit être ouvrable et
//  CLIQUABLE ». Un bouton « 📖 Lesen » posé dans un coin de la carte laisse
//  la carte elle-même inerte : on clique le rapport, il ne se passe rien, et
//  l'œil cherche le seul pixel qui répond. La carte ENTIÈRE devient la porte.
//
//  Une porte au clic doit être une porte au CLAVIER, sinon elle n'existe que
//  pour la souris : `role="button"`, `tabIndex={0}`, Enter et Espace (avec
//  `preventDefault`, sinon Espace fait défiler la page sous les doigts).
//
//  Écrit UNE fois, ici, parce que DEUX écrans portent la même liste (GfCockpit
//  › Berichte et le cockpit du Teamleiter) : deux copies auraient divergé au
//  premier correctif, comme KOORD_ROLLEN a divergé de la matrice.
// ------------------------------------------------------------
/** Les props qui rendent un conteneur OUVRABLE — au clic ET au clavier. */
export function klickbar(oeffnen) {
  return {
    role: "button",
    tabIndex: 0,
    onClick: oeffnen,
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); oeffnen(); }
    },
  };
}

/** Les cloches d'un rapport remonté — une par lecteur (Teamleiter / GF / Admin).
 *  05.09.2026 : les DESTINATAIRES se lisent dans la matrice quand l'appelant
 *  connaît la surcharge de la GF (`berichte_lesen`) — sonner un profil qui n'a
 *  plus le droit de lire, ou taire celui à qui la GF vient de l'ouvrir, ferait
 *  de la cloche une seconde liste de droits. Sans surcharge sous la main, la
 *  constante d'hier répond, à l'identique. */
export function berichtGemeldetNotifs(b, schreibRechte = null) {
  const x = b || {};
  if (!x.id || !x.abteilung) return [];
  // 04.09.2026 (17 h 45) — LA CLOCHE NOMME LA PÉRIODE. Elle disait
  // « fuhrpark: … (woche) — 2026-09-04 » : la période entre parenthèses, en
  // identifiant technique, et une date ISO que personne n'écrit à la main.
  // Un lecteur qui reçoit trois rapports le même jour doit savoir, AVANT
  // d'ouvrir, lequel couvre la journée et lequel couvre la semaine.
  const p = berichtPeriode(x);
  // ------------------------------------------------------------
  //  07.10.2026 — LIRE N'EST PAS ÊTRE PRÉVENU.
  //
  //  Le lot Q1 donne `berichte_lesen` au Qualitätsmanagement : son Aufgabe 8
  //  est le Qualitätsbericht à la Geschäftsführung, et il doit voir l'écran
  //  où les rapports montent. Mais les cloches de son profil sont NOMMÉES au
  //  §13 de son concept, et « un rapport d'Abteilung remonté » n'y figure
  //  pas. Sans cette ligne, il recevait une cloche à CHAQUE rapport de
  //  CHAQUE Abteilung : le profil le plus chargé de faits de la maison
  //  aurait vu sa boîte noyée, et une cloche qu'on n'attend pas est une
  //  cloche qu'on apprend à ignorer.
  //
  //  Ce n'est pas un droit retiré : il voit tout sur l'écran, il le consulte
  //  quand il prépare son rapport. C'est un AVIS qu'on ne lui envoie pas.
  //  Le jour où Proprietaire voudra qu'il soit prévenu, une ligne suffit — et ce
  //  sera sa décision, écrite ici avec son motif comme celle-ci.
  // ------------------------------------------------------------
  const empfaenger = berichtLeser(schreibRechte).filter((r) => r !== "qm");
  return empfaenger.map((r) => ({
    id: `bericht:${x.id}:${r}`,
    an: "dispo:" + r,
    typ: "bericht_gemeldet",
    prioritaet: "wichtig",
    titel: "Neuer Bericht einer Abteilung",
    text: `${p.label} ${x.abteilung}, ${p.zeitraum}`
      + ` — ${clean(x.titel) || "Bericht"} — bitte lesen.`,
    ziel: { view: BERICHT_ZIEL[r] || "berichte" },
  }));
}

// ------------------------------------------------------------
//  29.09.2026 · MISSION D3 — LA PIÈCE ARRIVÉE APRÈS COUP.
//
//  Un rapport lu la semaine dernière reçoit aujourd'hui le tableau qui lui
//  manquait. Sans cloche, la pièce entre dans un rapport que plus personne
//  n'ouvre : c'est le DÉCLENCHEUR MANQUANT, la même famille que le rapport
//  déposé sans un mot le 04.09. L'`id` est DÉTERMINISTE et porte la PIÈCE
//  (`bericht:<id>:anlage:<dateiId>:<rolle>`) : deux compléments font deux
//  cloches, le même complément relancé n'en fait qu'une.
// ------------------------------------------------------------
export function berichtAnlageNachgereichtNotifs(b, anlage, schreibRechte = null, opt = null) {
  const x = b || {};
  const a = anlage || {};
  if (!x.id || !x.abteilung || !a.dateiId) return [];
  const p = berichtPeriode(x);
  // 11.11.2026 · R6 (rev-koordination 8) — AUCUN RÔLE NOMMÉ ICI : la cloche
  // suit le DROIT `berichte_lesen` (`berichtLeser` → roles.js `schreibRollen`),
  // exactement comme en prod : tout profil qui lit les Berichte est prévenu de
  // la pièce nachgereicht. Aligner cette cloche sur celle du rapport (07.10,
  // « LIRE N'EST PAS ÊTRE PRÉVENU ») ENLÈVE une cloche à un profil : cela ne
  // se livre que derrière l'interrupteur `koordination:anhang_glocke_wie_bericht`
  // (AUS par défaut ; docs/schalter/koordination-anhang-glocke-wie-bericht.md).
  // La porte (repository.js) lit l'interrupteur et passe `opt.wieBericht`.
  const empfaenger = (opt && opt.wieBericht === true)
    ? berichtGemeldetNotifs(x, schreibRechte).map((n) => String(n.an).slice("dispo:".length))
    : berichtLeser(schreibRechte);
  return empfaenger.map((r) => ({
    id: `bericht:${x.id}:anlage:${a.dateiId}:${r}`,
    an: "dispo:" + r,
    typ: "bericht_anlage_nachgereicht",
    prioritaet: "info",
    titel: "Nachgereichter Anhang zu einem Bericht",
    text: `${p.label} ${x.abteilung}, ${p.zeitraum}`
      + ` — ${clean(x.titel) || "Bericht"} — ${clean(a.dateiName) || "Anhang"}.`,
    ziel: { view: BERICHT_ZIEL[r] || "berichte" },
  }));
}

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — L'ACCUSÉ DE RÉCEPTION :
//  « accusé visible chez l'auteur ».
//
//  CE QUI ÉTAIT MESURÉ. Le rapport partait vers trois cloches et l'auteur
//  n'apprenait plus rien : ni qu'on l'avait ouvert, ni quand, ni par qui. Une
//  Abteilung qui remonte sa Lage chaque lundi ne pouvait pas distinguer « la
//  Leitung l'a lu » de « personne ne l'a jamais ouvert » — et rappelait donc
//  au téléphone, ou se taisait.
//
//  UNE SEULE CLOCHE, DANS LE SENS DU RETOUR. Elle part vers l'ABTEILUNG qui a
//  remonté (`dispo:<abteilung>`, le canal de son profil — le même que la
//  Rückmeldung d'une Aufgabe), pas vers un nom : un rapport signé par un
//  collègue parti doit rester lisible par son service. Son identifiant est
//  DÉTERMINISTE et ne porte PAS le lecteur (`bericht:<id>:gelesen`) : le
//  second lecteur qui l'ouvre ne fait pas sonner une seconde fois — c'est
//  « lu par la Leitung » que l'auteur attend, pas un compteur de lecteurs.
// ------------------------------------------------------------
export function berichtGelesenNotif(b) {
  const x = b || {};
  if (!x.id || !x.abteilung || !x.gelesenAm) return null;
  const p = berichtPeriode(x);
  const wer = clean(x.gelesenVon) || clean(x.gelesenRolle);
  return {
    id: `bericht:${x.id}:gelesen`,
    an: "dispo:" + x.abteilung,
    typ: "bericht_gelesen",
    prioritaet: "info",
    titel: "Dein Bericht wurde gelesen",
    text: `${p.label} ${p.zeitraum} — ${clean(x.titel) || "Bericht"}`
      + (wer ? ` — gelesen von ${wer}.` : " — gelesen."),
    // L'auteur retrouve SON rapport là où il l'a écrit : « Meine Aufgaben »
    // (App.jsx l.1724 / l.2795) porte la boîte « BERICHT AN DIE LEITUNG ».
    ziel: { view: "todos" },
  };
}

// ============================================================
//  4) ZAHLEN-COCKPIT DE LA GF — agrégation PURE de toutes les Abteilungen
//     Wortlaut 18.07 : « le geschäftsführung a … tous les chiffres … tous
//     les profils lui envoient des rapports … dashboards de toutes les
//     Abteilungen et même des Mitarbeiter ». Reçoit des données DÉJÀ
//     calculées par les autres modules (aucun import croisé lourd).
// ============================================================
const num = (x) => (+x || 0);

/** Gewinn de l'entreprise = Erlöse − (Lohn + Kraftstoff + Kfz + Verwaltung). */
export function gfKennzahlen(q = {}) {
  const erloese    = num(q.erloese);
  const lohn       = num(q.lohn);
  const kraftstoff = num(q.kraftstoff);
  const kfz        = num(q.kfzKosten);
  const verwaltung = num(q.verwaltungKosten);
  const kostenGesamt = lohn + kraftstoff + kfz + verwaltung;
  const gewinn = erloese - kostenGesamt;
  return {
    erloese, lohn, kraftstoff, kfz, verwaltung, kostenGesamt, gewinn,
    marge: erloese > 0 ? Math.round((gewinn / erloese) * 1000) / 10 : null,
    posten: [
      { key: "lohn",       label: "Lohn",       betrag: lohn },
      { key: "kraftstoff", label: "Kraftstoff", betrag: kraftstoff },
      { key: "kfz",        label: "Kfz-Kosten", betrag: kfz },
      { key: "verwaltung", label: "Verwaltung", betrag: verwaltung },
      // « Un poste de cout negatif quitte la liste sans quitter le total »
      // (02.09.2026, agents). Une Gutschrift du garage (Kfz −300 €) sortait
      // de la liste et restait dans `kostenGesamt` : la colonne additionnée
      // ne faisait plus la ligne « Kosten gesamt ». Seul le poste NUL se
      // tait — un poste qui pèse se montre, quel que soit son signe (A2 :
      // un chiffre suivi de bout en bout).
    ].filter((p) => p.betrag !== 0),
  };
}

/** Icône d'une Abteilung (miroir DROLE_IC, sans importer roles → pas de cycle). */
export function abteilungIc(rolle) {
  return ({ chefin: "💼", teamleiter: "🎯", einsatzleiter: "🧭", statistiker: "📊",
    lohn: "💶", kraftstoff: "⛽", fuhrpark: "🚐", verwaltung: "🗂️",
    material: "📦", lnb: "✅", projektmanager: "📁" })[rolle] || "•";   // lv-lose L3 : miroir DROLE_IC
}

/** L'écran où vit chaque Abteilung — les clés du menu de `legacy/App.jsx`
 *  (NAVG, l.1519 sq.). Une carte de dashboard mène LÀ, pas ailleurs. */
export const ABTEILUNG_VIEW = {
  einsatzleiter: "unbest",     // Bestätigungen — c'est l'alarme de la carte
  kraftstoff: "fuel",
  fuhrpark: "fzliste",
  verwaltung: "dokumente",
  lohn: "lohnauto",
  lnb: "ln",
  material: "material",
  statistiker: "rentab", projektmanager: "projekte",   // lv-lose L3 : la tuile « LV & Nachträge » ouvre les Projekte
};

/** Une Kachel par Abteilung pour le dashboard GF : chiffre principal +
 *  métriques secondaires + statut (grün/orange/rot selon les alertes).
 *  `d` = { einsatz, kraftstoff, fuhrpark, verwaltung, lohn, ln, material,
 *          statistiker } — chacun optionnel, robuste au partiel. */
export function abteilungsKacheln(d = {}) {
  const K = [];
  const chip = (n) => (n > 0 ? "rot" : "gruen");

  const ez = d.einsatz || {};
  K.push({
    rolle: "einsatzleiter", ic: abteilungIc("einsatzleiter"), titel: "Einsatzleitung",
    haupt: anzahlText(num(ez.schichten), "Schicht", "Schichten"), ...((d.nichtGemessen === true && ez.schichten == null) ? { haupt: NICHT_GEMESSEN_KACHEL } : {}),   // GF-07 K23.16 (gf:kachel_nicht_gemessen, AUS = comme avant) : nicht gemessen ≠ 0
    metriken: [
      { label: "nicht bestätigt", wert: (d.nichtGemessen === true && ez.unbestaetigt == null) ? NICHT_GEMESSEN_KACHEL : num(ez.unbestaetigt), alarm: num(ez.unbestaetigt) > 0 },   // GF-07 K23.16 : un compteur vide n'est pas une levée d'alerte
      { label: "Stellungnahmen", wert: num(ez.stellungnahmen) },
    ],
    farbe: (d.nichtGemessen === true && ez.unbestaetigt == null) ? "grau" : chip(num(ez.unbestaetigt)),
  });

  const kf = d.kraftstoff || {};
  K.push({
    rolle: "kraftstoff", ic: abteilungIc("kraftstoff"), titel: "Kraftstoff",
    haupt: euro(num(kf.betrag)),
    metriken: [
      { label: "offene Anfragen", wert: num(kf.offen), alarm: num(kf.offen) > 0 },
      { label: "Belege fehlen", wert: num(kf.belegeFehlen), alarm: num(kf.belegeFehlen) > 0 },
    ],
    farbe: chip(num(kf.offen) + num(kf.belegeFehlen)),
  });

  const fp = d.fuhrpark || {};
  K.push({
    rolle: "fuhrpark", ic: abteilungIc("fuhrpark"), titel: "Fuhrpark",
    haupt: euro(num(fp.kfzKosten)),
    metriken: [
      { label: "Fahrzeuge", wert: num(fp.fahrzeuge) },
      { label: "TÜV fällig", wert: num(fp.tuevFaellig), alarm: num(fp.tuevFaellig) > 0 },
    ],
    farbe: chip(num(fp.tuevFaellig)),
  });

  const vw = d.verwaltung || {};
  K.push({
    rolle: "verwaltung", ic: abteilungIc("verwaltung"), titel: "Verwaltung",
    haupt: euro(num(vw.kosten)),
    metriken: [
      { label: "nicht planbar", wert: num(vw.nichtPlanbar), alarm: num(vw.nichtPlanbar) > 0 },
      // n°335 : ce compte est celui de `laeuftAbListe`, dont l'en-tete de la
      // fonction dit lui-meme « documents laeuft_ab (+ abgelaufen) ». Il
      // contient donc les papiers DEJA PERIMES, que l'ecran Diagnose classe
      // KRITISCH. L'etiquette nomme les DEUX etats, comme la ligne du n°334
      // nomme ses trois causes.
      { label: "Doku läuft ab / abgelaufen", wert: num(vw.dokLaeuftAb), alarm: num(vw.dokLaeuftAb) > 0 },
    ],
    farbe: num(vw.nichtPlanbar) > 0 ? "rot" : num(vw.dokLaeuftAb) > 0 ? "orange" : "gruen",
  });

  const lo = d.lohn || {};
  K.push({
    rolle: "lohn", ic: abteilungIc("lohn"), titel: "Lohnbuchhaltung",
    haupt: euro(num(lo.summe)),
    metriken: [
      { label: "Mitarbeiter", wert: num(lo.mitarbeiter) },
      { label: "Netto-Stunden", wert: Math.round(num(lo.stunden)) },
    ],
    farbe: "gruen",
  });

  const ln = d.ln || {};
  K.push({
    rolle: "lnb", ic: abteilungIc("lnb"), titel: "LN-Management",
    haupt: `${num(ln.offen)} offen`,
    metriken: [
      ...(ln.fehlen == null ? [] : [{ label: "davon fehlen", wert: num(ln.fehlen), alarm: num(ln.fehlen) > 0 }, { label: "kommen noch", wert: num(ln.kommen) }]),   // S5 23.12 : offen = fehlen + zu prüfen + kommen noch
      { label: "Baustellen-Tage mit LN-Pflicht", wert: num(ln.gesamt) },
      { label: "abgelehnt", wert: num(ln.abgelehnt), alarm: num(ln.abgelehnt) > 0 },
    ],
    farbe: chip(num(ln.fehlen ?? ln.offen)),
  });

  const mt = d.material || {};
  K.push({
    rolle: "material", ic: abteilungIc("material"), titel: "Materialwirtschaft",
    haupt: `${num(mt.positionen)} Positionen`,
    metriken: [
      // n°309 / Wortlaut 164 ② — CETTE TUILE NE COMPTE PAS LE RADAR DES
      // RETOURS. Elle compte le matériel PLANIFIÉ encore « auf Baustelle » /
      // « bei Mitarbeiter » sur une semaine passée, que l'inventaire QR ne
      // connaît pas (`material/logic.js#planDraussenVorwochen`). Le nom
      // « Rückgabe-Radar » appartient au seul `offeneRueckgaben` — l'écran
      // « Material ▸ Bestand & Radar », vers lequel le digest ci-dessous
      // renvoie. Population et `⚠` inchangés : seul le nom change.
      { label: "Plan: draußen aus Vorwochen", wert: num(mt.radar), alarm: num(mt.radar) > 0 },
      { label: "Nachbestellen", wert: num(mt.nachbestellen), alarm: num(mt.nachbestellen) > 0 },
    ],
    farbe: chip(num(mt.radar) + num(mt.nachbestellen)),
  });

  const st = d.statistiker || {};
  K.push({
    rolle: "statistiker", ic: abteilungIc("statistiker"), titel: "Statistiker",
    // GF-02 (07.11.2026) : sans le Lohn, le Gewinn n'est pas mesuré (R3.3, `ohneLohnKeinGewinn`) —
    // `gewinn: null` se dit, il ne se chiffre pas à zéro.
    haupt: st.gewinn == null ? "nicht gemessen" : euro(num(st.gewinn)),
    metriken: [
      { label: "Baustellen +", wert: num(st.plus) },
      { label: "Baustellen −", wert: num(st.minus), alarm: num(st.minus) > 0 },
      // n°46 : ce qui attend sa facture n'est pas une perte — mais il se
      // compte, sinon il disparaîtrait de la vue de la direction.
      ...(num(st.ohneErloes) > 0
        ? [{ label: "ohne Erlös (Rechnung fehlt)", wert: num(st.ohneErloes) }] : []),
    ],
    farbe: st.gewinn == null ? "" : st.gewinn < 0 ? "rot" : "gruen",
  });

  // 04.09.2026 — RÈGLE (2) DE PROPRIETAIRE, relevé C-14 : « une carte par Abteilung
  // avec ses chiffres et ses alarmes ⚠ → l'écran complet de l'Abteilung ».
  // La destination se décide ICI, avec la Kachel, et non dans la vue : c'est
  // le même choix que `BERICHT_ZIEL` deux cents lignes plus haut, et la même
  // raison — deux écrans portent ces cartes, deux copies divergeraient.
  // La vue visée est celle où l'ALARME de la carte se traite, pas la première
  // du menu de l'Abteilung : une tuile qui dit « Belege fehlen » et ouvre un
  // sommaire ne rend pas le service qu'elle promet.
  if (d.lvLose) K.push(lvKachel(d.lvLose)); return K.map((k) => ({ ...k, view: ABTEILUNG_VIEW[k.rolle] || null }));
}

// ---------- Dashboard par Mitarbeiter (Wortlaut : « … et même des Mitarbeiter ») ----------
/** Liste MA enrichie (Netto-Stunden, Auslastung, Note) — tri par heures
 *  décroissantes. `stundenJeName` : Map name→minutes ; `noten` : Map id→note. */
export function mitarbeiterDashboard({ mitarbeiter = [], stundenJeName = new Map(), noten = new Map() } = {}) {
  return (mitarbeiter || [])
    .map((m) => {
      const min = num(stundenJeName.get(m.name));
      return {
        id: m.id, name: m.name, funktion: m.funktion || null,
        minuten: min, stunden: Math.round((min / 60) * 10) / 10,
        note: noten.has(m.id) ? noten.get(m.id) : (m.note != null ? m.note : null),
      };
    })
    .sort((a, b) => b.minuten - a.minuten);
}

// ============================================================
//  5) ESCALATIONS & ANFRAGEN-RADAR — ce que le Teamleiter überwacht
//     Wortlaut 18.07 : « s'assure que tous les Anfragen sont répondus,
//     que tout läuft reibungslos » ; escalades LN (2× rejeté) & Bestätigungen
//     en retard (déjà signalées ailleurs, ici agrégées pour la coordination).
// ============================================================
// ============================================================
//  TEST RETEST P0 (Wortlaut 165) · DÉFAUT n°334 — L'ESCALADE COMPTAIT DES
//  HOMMES ET ANNONÇAIT DES PAPIERS PÉRIMÉS.
//
//  Mesuré en production le 22.08, écran Teamleiter ▸ Koordination :
//
//      📄 69 Dokument(e) abgelaufen → nicht planbar
//
//  Deux mensonges dans une seule ligne.
//   · Le NOMBRE n'est pas un nombre de documents : `TeamleiterBereich`
//     passe `npl.length`, c'est-à-dire la longueur de la liste rendue par
//     `nichtPlanbar` — une liste de MITARBEITER. Le même 69 s'affiche au
//     GF-Cockpit sous son vrai nom (« Mitarbeiter nicht planbar »).
//   · Le MOTIF est faux. Le régime d'exploitation est `auch_fehlend` :
//     des 69 bloqués, 68 n'ont AUCUN document au dossier (« fehlt ») et
//     le dernier n'en a qu'un, valable, dont le contrôle a été retiré.
//     Pas un seul document périmé dans toute la maison — l'écran
//     Verwaltung, la porte du planning (`darfEingeplantWerden`) et la
//     ligne du Lohn disent tous « fehlt / nicht kontrolliert ».
//     Le Teamleiter, lui, part chercher des papiers expirés qui
//     n'existent pas.
//
//  FAMILLE (ii) — une valeur qu'on lit sous un nom qui n'est pas le sien.
//  Même forme que le n°309 (une tuile qui comptait autre chose que son
//  titre) et le n°333 (un titre qui contredisait son propre corps).
//
//  Le paramètre porte désormais le nom du fait qu'il transporte, et le
//  texte nomme les TROIS causes possibles, dans l'ordre où la Verwaltung
//  les écrit. Le compte passe entre parenthèses À LA FIN : `tt` sait
//  traduire « TITEL (3) » en gardant le nombre — la ligne devient donc
//  lisible dans les six langues, ce qu'aucune de ses six sœurs n'est.
// ============================================================
// ============================================================
//  05.09.2026 · S74 — UNE ALARME NOMME SON OBJET.
//
//  Le tableau d'impact de S74 demande, sur l'écran Überwachung :
//  « 1 alarme `LN fehlt: P-4105`, QUI NOMME SON OBJET » — et la signature
//  d'échec qui va avec : « l'alarme ne nomme pas P-4105 ».
//
//  CE QUI ÉTAIT MESURÉ. Le radar ne rendait que des NOMBRES : « 3 LN
//  abgelehnt », « 2 Schicht(en) auf Problem-Status ». Le Teamleiter lisait
//  un compte et repartait chercher LESQUELS, écran par écran. Pire : la
//  population `ohneLn` — des Baustellen-Tage SANS Nachweis, celle même que
//  le scénario nomme — n'avait AUCUNE ligne de radar. Elle n'était calculée
//  (`mgmtBilanz(...).ohneLn`) que pour alimenter la phrase « alle Anfragen
//  beantwortet », un booléen. Un fait mesuré, jamais annoncé.
//
//  DEUX RÈGLES, ET AUCUNE NE CASSE LES SIX LANGUES :
//   ① le TEXTE reste une phrase traduisible, avec son compte entre
//     parenthèses à la fin — la forme « TITEL (3) » que `tt` sait rendre
//     dans les six langues en gardant le nombre (voir le n°334 ci-dessus) ;
//   ② les NOMS voyagent à part, dans `objekte` — un nom propre de chantier
//     ne se traduit pas, et il n'a jamais rien à faire dans une clé de
//     dictionnaire. L'écran les rend sous la phrase.
//  Un radar qui nomme trop long redevient illisible : on nomme les
//  NENN_MAX premiers et on dit combien restent.
// ============================================================
export const ESK_NENN_MAX = 4;

/** Les noms d'une population d'escalade, dédupliqués, dans l'ordre reçu.
 *  Accepte des chaînes ou des objets (on lit le premier champ renseigné
 *  parmi `title` / `baustelle` / `name` / `titel` — les quatre noms que les
 *  listes de la maison utilisent déjà). Ce qui n'a pas de nom est ignoré :
 *  mieux vaut nommer trois objets sur quatre que d'écrire « — ». */
export function eskalationsNamen(liste, max = ESK_NENN_MAX) {
  const roh = [];
  for (const x of liste || []) {
    const n = clean(typeof x === "string" ? x
      : (x && (x.title || x.baustelle || x.name || x.titel)) || "");
    if (n && !roh.includes(n)) roh.push(n);
  }
  return max > 0 && roh.length > max
    ? [...roh.slice(0, max), `+${roh.length - max}`]
    : roh;
}

export function eskalationen({ lnAbgelehnt2x = [], bestaetigungOffen = 0, belegeFehlen = 0,
  maNichtPlanbar = 0, kraftstoffOffen = 0, todosUeberfaellig = 0, problemSchichten = [],
  lnFehlt = [] } = {}) {
  const E = [];
  const push = (schwere, ic, text, ziel, objekte = []) =>
    E.push({ schwere, ic, text, ziel, objekte });
  // Test final 09.08 · S-075 : une Schicht en « Problem » est une escalade —
  // c'est le seul écran de la maison dont le métier est de la porter. Sans
  // cette ligne, le radar annonçait « alles im grünen Bereich » pendant
  // qu'une Schicht en cours était marquée en défaut.
  if ((problemSchichten || []).length)
    push("rot", "🚧", `${problemSchichten.length} ${problemSchichten.length === 1 ? "Schicht" : "Schichten"} auf Problem-Status — Ursache klären`, "plan",
      eskalationsNamen(problemSchichten));
  // S74 — LE NACHWEIS QUI MANQUE, PAR CHANTIER. `lnFehlt` porte les
  // Baustellen dont un jour dû n'a pas de LN (`needsLn` de
  // `lnManagementListe`) : c'est l'alarme que le scénario attend, et elle
  // nomme. Elle est DISTINCTE du refus 2× ci-dessous — « un nouvel écart
  // ouvre une alarme distincte, il ne réécrit pas le passé ».
  // Le COMPTE est celui des chantiers distincts, pas des lignes reçues :
  // cinq jours sans LN sur la même Baustelle, c'est UNE alarme, pas cinq —
  // sinon le nombre annoncé contredirait les noms affichés juste dessous.
  const lnFehltNamen = eskalationsNamen(lnFehlt, 0);
  if (lnFehltNamen.length)
    push("rot", "📄", `LN fehlt (${lnFehltNamen.length})`, "ln",
      eskalationsNamen(lnFehlt));
  if ((lnAbgelehnt2x || []).length)
    push("rot", "✅", `${lnAbgelehnt2x.length} LN abgelehnt — Eskalation (Sakra nachfassen)`, "ln",
      eskalationsNamen(lnAbgelehnt2x));
  if (num(bestaetigungOffen) > 0)
    push("orange", "🕒", num(bestaetigungOffen) === 1 ? "1 Bestätigung offen" : `${bestaetigungOffen} Bestätigungen offen`, "unbest");
  if (num(kraftstoffOffen) > 0)
    push("orange", "⛽", `${kraftstoffOffen} ${num(kraftstoffOffen) === 1 ? "Kraftstoff-Anfrage" : "Kraftstoff-Anfragen"} offen`, "fuel");
  if (num(belegeFehlen) > 0)
    push("orange", "🧾", `${belegeFehlen} ${num(belegeFehlen) === 1 ? "Tankbeleg fehlt" : "Tankbelege fehlen"}`, "fuel");
  if (num(maNichtPlanbar) > 0)
    push("rot", "⛔",
      `Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert (${maNichtPlanbar})`,
      "dokumente");
  if (num(todosUeberfaellig) > 0)
    push("rot", "⏰", `${todosUeberfaellig} ${num(todosUeberfaellig) === 1 ? "Aufgabe" : "Aufgaben"} überfällig`, "todosall");
  const rang = { rot: 2, orange: 1 };
  return E.sort((a, b) => (rang[b.schwere] || 0) - (rang[a.schwere] || 0));
}


// ------------------------------------------------------------
//  04.09.2026 — R6 · QUI DÉFAIT QUOI.
//  Règle posée par Proprietaire : « toute décision tranchée reste RÉVISABLE par un
//  rôle habilité — LE DÉCIDEUR OU PLUS HAUT ». Les deux fonctions ci-dessous
//  disent exactement cela, en pur, pour que la porte ET l'écran refusent la
//  même chose (A1 : « écran ET réseau »).
//
//  « Plus haut » n'est pas une invention : `chefin` et `master` sont les deux
//  profils que la maison place au-dessus partout ailleurs (roles.js
//  `unentziehbar`, SCHREIB_BEREICHE `nachtrag_entscheiden`, `abschluss`).
//  Pas un profil de plus.
// ------------------------------------------------------------
export const KOORD_UEBER = ["chefin", "master"];

/** L'acceptation d'une organisation se retire par CELUI QUI L'A ACCEPTÉE —
 *  le demandeur (`zugewiesenVon`) — ou plus haut. Jamais par le porteur :
 *  ce serait rouvrir le tort que la doctrine Q34 a fermé (une re-proposition
 *  qui efface en silence l'acceptation d'un autre). */
export function darfOrganisationZuruecknehmen(todo, wer) {
  const r = String(wer || "");
  if (!r) return false;
  if (rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER)) return true;
  return !!(todo && todo.zugewiesenVon && todo.zugewiesenVon === r);
}

// ------------------------------------------------------------
//  27.10.2026 · R3.3 — INHABER-ENTSCHEID : `geprueft`, `storniert` et
//  `verworfen` sont des ÉTATS FINAUX. La porte `todoStatus` refuse d'en
//  sortir ; le seul chemin est le WIEDERÖFFNEN, avec motif obligatoire, par
//  la Geschäftsführung ou l'Administrator — le droit nommé
//  `sonder.koordination_ueber` (role_permissions : geschaeftsfuehrung,
//  administrator ; repli KOORD_UEBER), le même que le retrait d'une
//  organisation acceptée.
// ------------------------------------------------------------
export const AUFGABE_ENDZUSTAENDE = Object.freeze(["geprueft", "storniert", "verworfen"]);
/** Les états vers lesquels une tâche close se rouvre. */
export const AUFGABE_WIEDEROEFFNEN_ZIELE = Object.freeze(["offen", "zugewiesen", "in_arbeit"]);
export const istEndzustand = (t) => !!t && AUFGABE_ENDZUSTAENDE.includes(t.status);
/** Qui rouvre une tâche close : GF ou Administrator (droit nommé). */
export function darfAufgabeWiederoeffnen(wer) {
  const r = String(wer || "");
  if (!r) return false;
  return rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER);
}

// ------------------------------------------------------------
//  27.10.2026 · R3.3 (Entscheid du coordinateur) — UNE TÂCHE STORNIERT OU
//  VERWORFEN QUI REVIENT SE DIT. Ceux qui l'avaient (l'Abteilung porteuse,
//  `zugewiesenVon`) et celui qui l'a posée (`gesetztVon`) apprennent qu'elle
//  est rouverte, avec le motif. UNE cloche par destinataire et par VORGANG :
//  l'id porte le numéro du Wiederöffnen (`nr`), si bien qu'un double clic ne
//  sonne pas deux fois et qu'un second Wiederöffnen, plus tard, sonne de
//  nouveau.
// ------------------------------------------------------------
/** Le numéro du prochain Wiederöffnen de cette tâche (1, 2, …), lu dans son
 *  histoire : chaque sortie d'un état final y a laissé sa ligne. */
export function wiederoeffnenNr(t) {
  const lauf = (t && Array.isArray(t.statusVerlauf)) ? t.statusVerlauf : [];
  return lauf.filter((e) => e && AUFGABE_ENDZUSTAENDE.includes(e.von)
    && !AUFGABE_ENDZUSTAENDE.includes(e.nach)).length + 1;
}
/** Les cloches d'un Wiederöffnen depuis storniert/verworfen. */
export function aufgabeWiedergeoeffnetNotifs(t, { nr = 1, grund = "", wer = "", status = "offen" } = {}) {
  const x = t || {};
  const aid = clean(x.id);
  if (!aid) return [];
  const an = [];
  for (const r of [x.besitzerRolle, x.zugewiesenVon, x.gesetztVon]) {
    const k = clean(r);
    if (k && !an.includes(k)) an.push(k);
  }
  const g = clean(grund);
  const vorher = x.status === "verworfen" ? "verworfen" : "storniert";
  return an.map((r) => ({
    id: `aufgabe:${aid}:wiedergeoeffnet:${nr}:${r}`,
    an: "dispo:" + r,
    typ: "aufgabe_wiedergeoeffnet",
    prioritaet: "wichtig",
    titel: "Aufgabe wieder geöffnet",
    text: `Aufgabe „${clean(x.titel) || "Aufgabe"}“ war ${vorher} und ist wieder offen (jetzt: ${statusInfo(status).label})`
      + (g ? ` — ${g}` : "") + (clean(wer) ? ` · ${clean(wer)}` : "") + ".",
    ziel: { view: "todos" },
  }));
}

/** L'Endabnahme se défait par CELUI QUI L'A POSÉE (`geprueftVon`), ou plus
 *  haut, ou par le Teamleiter — le profil dont c'est l'écran (Überwachung).
 *  Le PORTEUR, lui, ne défait pas la validation d'un autre : c'est
 *  précisément l'effet de bord que l'audit a mesuré (TodoEcke.jsx:277). */
export function darfPruefungAufheben(todo, wer) {
  const r = String(wer || "");
  if (!r) return false;
  if (rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER) || rechtOderStandard("sonder.pruefung_aufheben", r, ["teamleiter", "master"])) return true;   // K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-M5) : le Teamleiter par un DROIT (20261031121300, standard = teamleiter), plus par son nom
  return !!(todo && todo.geprueftVon && todo.geprueftVon === r);
}

// ------------------------------------------------------------
//  04.09.2026 (20 h 00) · PROPRIETAIRE — LE MÊME CYCLE POUR UNE AUFGABE.
//
//  QUI A DONNÉ LA TÂCHE ? Le champ existe déjà et il porte un RÔLE :
//  `zugewiesenVon` — c'est lui que `organisationVorgeschlagenNotif` adresse
//  (`dispo:<zugewiesenVon>`) depuis le 18.07. On ne fabrique donc pas un
//  second champ concurrent, qui divergerait du premier au premier correctif
//  (la leçon de KOORD_ROLLEN et de la matrice). `gesetztVon` n'est qu'un
//  RELAIS explicite, écrit quand un écran le nomme, et il passe devant.
//
//  Une tâche que l'on s'est donnée à soi-même (`quelle: "selbst"`) ou qu'un
//  radar a proposée (`auto_vorschlag`) n'a PAS de poseur : personne ne
//  l'attend, personne ne la prüft, et aucune cloche ne part. Une tâche
//  DÉLÉGUÉE d'avant ce soir en a forcément un — l'écran qui délègue est celui
//  du Teamleiter — d'où le repli, le même que pour les Ziele.
// ------------------------------------------------------------
export function aufgabePoseur(t) {
  const x = t || {};
  const g = clean(x.gesetztVon), explizit = (g && Object.prototype.hasOwnProperty.call(DROLE_LABEL, g) ? g : "") || clean(x.zugewiesenVon) || g;   // rev-koordination 4 : un `gesetztVon` qui est un NOM (tâche née du Team, teamAufgabe.js) ne passe plus avant le profil `zugewiesenVon` — sinon la cloche partait à « dispo:<Nom> » et le poseur ne pouvait pas prüfen
  if (explizit) return explizit;
  return x.quelle === "zugewiesen" ? ZIEL_POSEUR_STANDARD : null;
}

// ============================================================
//  05.09.2026 · S74 — « MARDI 29.09, 09 H 30 : RIEN N'EST VENU. L'ESCALADE
//  PART. »
//
//  CE QUI ÉTAIT MESURÉ. Une Aufgabe donnée à une Abteilung qui ne répond
//  RIEN — ni organisation proposée, ni statut touché — ne réveillait
//  personne. Le seul canal était une LIGNE DE RADAR (« N Aufgabe(n)
//  überfällig », `eskalationen` ci-dessus), c'est-à-dire un compte, visible
//  seulement de qui ouvre l'écran du Teamleiter. Celui qui a donné la tâche
//  et attend n'était jamais appelé ; la Geschäftsführung encore moins.
//  Famille (iii) — LE DÉCLENCHEUR MANQUANT : le fait est parfaitement
//  calculé, et rien ne le porte à qui doit agir.
//
//  LA RÈGLE, TELLE QUE LE TERRAIN LA DIT, ET PAS PLUS LARGE :
//   · la tâche a été DONNÉE (`quelle: "zugewiesen"`) — on ne relance
//     personne sur une tâche qu'il s'est donnée à lui-même ;
//   · elle est encore OUVERTE ;
//   · RIEN n'est venu : aucune organisation (ni proposée ni acceptée) ET le
//     statut n'a pas bougé de son état de départ (`offen` / `zugewiesen`).
//     Une tâche passée `in_arbeit` a répondu — en retard peut-être, mais
//     elle a répondu, et c'est le radar des überfällig qui la porte, pas une
//     escalade ;
//   · l'attente a dépassé 24 h DEPUIS QU'ELLE A ÉTÉ DONNÉE (`createdAt`).
//     C'est le délai du scénario : donnée le 28.09 à 09 h 30, escaladée le
//     29.09 à 09 h 30. Le délai est un paramètre, pas une constante cachée.
//
//  CE QU'ELLE NE FAIT PAS : elle ne juge pas, ne change aucun statut, ne
//  déplace aucune Frist. Elle DÉSIGNE, et c'est la cloche qui parle.
// ============================================================
export const AUFGABE_ESKALATION_STUNDEN = 24; export const ESKALATION_AB_UEBERGABE_SCHALTER = "koordination:eskalation_ab_uebergabe_1130"; /** Vague 4 G1 (30.11.2026, C43, 20261130196100) : le DÉPART du délai — createdAt ; sous la clé (AUS par défaut), la dernière réattribution (uebergabeAm, posée par todoSpeichern quand le porteur change) si elle est plus récente. Même règle que aufgabe_eskalation_soll. NaN : aucun délai mesurable. Aucune ligne ajoutée (numéros cités par les registres). */ export const aufgabeEskalationAb = (t) => { const g = t && t.createdAt ? new Date(t.createdAt).getTime() : NaN; if (!Number.isFinite(g) || !schalterAn(ESKALATION_AB_UEBERGABE_SCHALTER)) return g; const u = t.uebergabeAm ? new Date(t.uebergabeAm).getTime() : NaN; return Number.isFinite(u) && u > g ? u : g; };

/** Les statuts qui prouvent que RIEN n'est venu : la tâche est là où le
 *  poseur l'a laissée. Tout autre statut ouvert est une réponse. */
const AUFGABE_UNBERUEHRT = ["offen", "zugewiesen"];

/** R3.3 · 27.10.2026 — L'INSTANT OÙ LA PROCHAINE ESCALADE DEVIENT DUE.
 *  Le garde (`KoordinationWaechter`) ne recalculait qu'au changement des
 *  tâches : une Aufgabe qui franchissait ses 24 h app ouverte, sans qu'aucune
 *  donnée ne bouge, n'escaladait qu'au prochain rechargement. Cette fonction
 *  dit QUAND réveiller le garde (ms epoch), ou `null` si rien n'attend. */
export function naechsteEskalationsZeit(todos, now = new Date(),
  stunden = AUFGABE_ESKALATION_STUNDEN) {
  const jetzt = (now instanceof Date ? now : new Date(now)).getTime();
  const dauer = Math.max(0, +stunden || 0) * 3600 * 1000;
  let min = null;
  // Les mêmes conditions que l'escalade, l'heure mise à part.
  for (const t of eskalationsFaelligeAufgaben(todos, new Date(8.64e15), stunden)) {
    const faellig = aufgabeEskalationAb(t) + dauer;   // vague 4 G1 : depuis la réattribution sous la clé
    if (faellig > jetzt && (min == null || faellig < min)) min = faellig;
  }
  return min;
}

/** Une Aufgabe donnée, ouverte, sans la moindre réponse depuis `stunden`
 *  heures. `now` et `stunden` sont explicites : un banc doit pouvoir poser
 *  l'heure au lieu d'attendre 24 h réelles. */
export function eskalationsFaelligeAufgaben(todos, now = new Date(),
  stunden = AUFGABE_ESKALATION_STUNDEN) {
  const grenze = (now instanceof Date ? now : new Date(now)).getTime()
    - Math.max(0, +stunden || 0) * 3600 * 1000;
  return (todos || []).filter((t) => {
    if (!t || t.quelle !== "zugewiesen" || !istOffen(t)) return false;
    if (!aufgabePoseur(t)) return false;
    if (t.organisationStatus) return false;                 // une organisation EST une réponse
    if (!AUFGABE_UNBERUEHRT.includes(t.status)) return false;
    const geboren = aufgabeEskalationAb(t);   // vague 4 G1 (196100) : createdAt, ou sous la clé la réattribution plus récente
    if (!Number.isFinite(geboren)) return false;            // sans date de pose, aucun délai mesurable
    return geboren <= grenze;
  });
}

/** Ce rôle peut-il signaler CETTE Aufgabe comme erledigt ? — l'Abteilung qui
 *  la porte (`besitzerRolle`), ou plus haut. */
export function darfAufgabeMelden(t, rolle) {
  const r = String(rolle || "");
  if (!r || !t) return false;
  if (rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER)) return true;
  // Une tâche confiée à une PERSONNE et à personne d'autre (`besitzerId`
  // seul — `todoFehler` l'autorise explicitement : « un destinataire NOMMÉ
  // suffit, même sans rôle ») n'a pas d'Abteilung à protéger. La refuser ici
  // aurait empêché son porteur de la déclarer faite : une garde qui ferme la
  // porte au seul homme qu'elle devait servir.
  if (!t.besitzerRolle) return true;
  return t.besitzerRolle === r;
}

/** Ce rôle peut-il PRÜFEN cette Aufgabe (abschließen ou rendre à compléter) ?
 *  — celui qui l'a donnée, ou plus haut. Le porteur ne signe pas sa propre
 *  Endabnahme : c'est exactement ce que l'audit du 04.09 reprochait à
 *  `TodoEcke.jsx:277` dans l'autre sens. */
export function darfAufgabePruefen(t, rolle) {
  const r = String(rolle || "");
  if (!r) return false;
  if (rechtOderStandard("sonder.koordination_ueber", r, KOORD_UEBER)) return true;
  const p = aufgabePoseur(t);
  return !!p && p === r;
}

// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — EIN ZIEL AN MEHRERE EMPFÄNGER.
//
//  LE TORT MESURÉ (base r363) : le formulaire du ZieleTab était une sélection
//  UNIQUE, et son entrée « — alle — » écrivait `rolle: null` — un Ziel qui ne
//  sonne chez personne (`zielSpeichern` : `if (neu.rolle)`) et qu'aucune
//  Abteilung ne voit (`zieleMeinerAbteilung` : `z.rolle === drole`). La GF
//  devait donc poser le même Ziel N fois : N écritures concurrentes sur
//  `state:koordination`, N lignes au Verlauf, N écritures de cloches.
//
//  LES EMPFÄNGER (Nachträge 1 + 2 du propriétaire) — une, plusieurs ou
//  toutes les Abteilungen, un ou plusieurs MA, « Alle Mitarbeiter »,
//  « Gesamtes Dispo-Personal ». Chaque cible est une ADRESSE du vocabulaire
//  des cloches (`notifications/logic.js#passtZuWho`), pas une liste écrite ici :
//    · Abteilung      → un Ziel par rolle (`rolle`, `dispo:<rolle>`) : chacune
//                       sa Rückmeldung et son verdict, comme posé seul ;
//    · MA nommé       → un Ziel par MA-ID (`an: "ma:<id>"`) ;
//    · Alle MA        → UN Ziel `an: "ma:*"` — chaque salarié le reçoit une
//                       fois, par la même dérivation que toute cloche `ma:*` ;
//    · Dispo-Personal → UN Ziel `an: "dispo"` — le tronc commun, que reçoit
//                       toute session `role === "dispo"`, quel que soit son
//                       nombre de profils (dérivé de la session, pas d'une liste).
//  DÉDOUBLONNAGE : par clef stable (rolle, MA-ID). Une adresse de groupe
//  ABSORBE ses membres nommés : « Alle MA » + Max → Max ne reçoit qu'une fois ;
//  « Dispo-Personal » + Abteilungen → une seule fois par compte Dispo.
//
//  « ALLE ABTEILUNGEN » = `KOORD_ROLLEN` (la liste des cibles, tenue au pas de
//  la matrice) sans la Leitung (`KOORD_UEBER`) et sans le poseur. Ce n'est
//  PAS un droit : le droit d'envoyer reste le domaine « ziele » de la
//  matrice, jugé par la garde de la porte, et rien ici n'en accorde un.
//
//  DOUBLE CLIC / REJEU : chaque Ziel porte la clef de l'envoi suffixée de sa
//  cible (`<clef>:<cible>`). Une clef déjà vue n'est pas reposée.
// ============================================================
export const ZIEL_AN_ALLE = "__alle_abteilungen__";
export const ZIEL_AN_DISPO = "dispo";
export const ZIEL_AN_ALLE_MA = "ma:*";

/** Les Abteilungen qu'un Ziel « an alle » atteint (sans Leitung, sans poseur). */
export function zielAnAlleEmpfaenger(poseur) {
  const p = clean(poseur);
  return KOORD_ROLLEN.filter((r) => !KOORD_UEBER.includes(r) && r !== p);
}

const einmal = (liste) => [...new Set((Array.isArray(liste) ? liste : []).map((x) => clean(x)).filter(Boolean))];

/** La sélection du formulaire → les cibles, dédoublonnées, dans un ordre stable.
 *  Rend `{ fehler }` si la sélection est vide ou nomme une Abteilung inconnue. */
export function zielEmpfaengerAufloesen(auswahl, poseur) {
  const a = auswahl || {};
  const ziele = [];
  if (a.dispoPersonal) ziele.push({ schluessel: ZIEL_AN_DISPO, rolle: null, an: ZIEL_AN_DISPO });
  else {
    const rollen = einmal([...(a.alleAbteilungen ? zielAnAlleEmpfaenger(poseur) : []), ...einmal(a.rollen)]);
    const fremd = rollen.filter((r) => !KOORD_ROLLEN.includes(r));
    if (fremd.length) return { fehler: "Unbekannte Abteilung: " + fremd.join(", ") };
    for (const r of rollen) ziele.push({ schluessel: r, rolle: r, an: null });
  }
  if (a.alleMitarbeiter) ziele.push({ schluessel: ZIEL_AN_ALLE_MA, rolle: null, an: ZIEL_AN_ALLE_MA });
  else for (const id of einmal(a.ma)) ziele.push({ schluessel: "ma:" + id, rolle: null, an: "ma:" + id,
    name: clean((a.maNamen || {})[id]) || null });
  if (!ziele.length) return { fehler: "Empfänger wählen" };
  return { ziele };
}

/** Ce que l'écran envoie : la voie d'avant (une seule Abteilung ou aucune)
 *  reste mot pour mot la voie d'avant ; toute sélection plus large part en
 *  `empfaenger`, que la porte déplie. */
export function zielSendung(form) {
  const f = form || {};
  const e = f.empfaenger || {};
  const alleAbteilungen = f.rolle === ZIEL_AN_ALLE || !!e.alleAbteilungen;
  const rollen = einmal([...(f.rolle && f.rolle !== ZIEL_AN_ALLE ? [f.rolle] : []), ...einmal(e.rollen)]);
  const ma = einmal(e.ma);
  const gruppe = alleAbteilungen || !!e.alleMitarbeiter || !!e.dispoPersonal || ma.length > 0 || rollen.length > 1;
  if (!gruppe) return { rolle: rollen[0] || null, empfaenger: undefined };
  return { rolle: null, empfaenger: { rollen, ma, alleAbteilungen,
    alleMitarbeiter: !!e.alleMitarbeiter, dispoPersonal: !!e.dispoPersonal,
    maNamen: Object.fromEntries(ma.map((id) => [id, clean((e.maNamen || {})[id]) || null])) } };
}

/** Le libellé d'une adresse qui n'est pas une Abteilung (chip de la liste). */
export function zielAdresseLabel(z) {
  const an = String((z && z.an) || "");
  if (an === ZIEL_AN_DISPO) return "Gesamtes Dispo-Personal";
  if (an === ZIEL_AN_ALLE_MA) return "Alle Mitarbeiter";
  if (an.startsWith("ma:")) return clean(z.anName) || "Mitarbeiter";
  return "";
}

/** Le plan PUR du dépliage : quels Ziele existent déjà pour cette clef,
 *  lesquels sont à poser, et la liste complète à écrire en une fois.
 *  `felder` = les champs déjà validés par la porte (titel, periode, …). */
export function zielAnAllePlan(ziele, felder, { clientRequestId = null, neueId, jetztIso = null,
  auswahl = { alleAbteilungen: true } } = {}) {
  const aufgeloest = zielEmpfaengerAufloesen(auswahl, felder && felder.gesetztVon);
  if (aufgeloest.fehler) throw new Error(aufgeloest.fehler);
  const liste = Array.isArray(ziele) ? ziele : [];
  const clef = clean(clientRequestId) || null;
  const gruppe = clef || neueId();
  const alle = [];
  const angelegt = [];
  for (const ziel of aufgeloest.ziele) {
    const schluessel = clef ? `${clef}:${ziel.schluessel}` : null;
    const da = schluessel && liste.find((x) => x && x.clientRequestId === schluessel);
    if (da) { alle.push(da); continue; }
    const neu = { id: neueId(), ...felder, rolle: ziel.rolle, ...(ziel.an ? { an: ziel.an } : {}),
      ...(ziel.name ? { anName: ziel.name } : {}),
      zielGruppe: gruppe, clientRequestId: schluessel, createdAt: jetztIso };
    alle.push(neu);
    angelegt.push(neu);
  }
  return { gruppe, alle, angelegt, ziele: angelegt.length ? [...liste, ...angelegt] : liste };
}

// ============================================================
//  07.11.2026 · AUDIT GF-03 — QUI DONNE UNE AUFGABE. Wortlaut 287 : « le
//  Qualitätsmanager n'est pas un Teamleiter, il ne donne pas d'ordre, il
//  PROPOSE ». Wortlaut 82/149 : la Geschäftsführung et le Teamleiter
//  assignent. Le Zahlen-Cockpit est ouvert au qm (en lecture, roles.js) : sa
//  ZuweisenBox et la porte `todoSpeichern` (quelle « zugewiesen ») lisent CE
//  prédicat, pour que l'écran et le magasin ne puissent pas diverger.
// ============================================================
export const NUR_VORSCHLAG_ROLLEN = Object.freeze(["qm"]);
export const darfAufgabeZuweisen = (rolle) => !NUR_VORSCHLAG_ROLLEN.includes(String(rolle || ""));

// lv-lose L3 (09.11.2026) — « LV & Nachträge » : n'existe que si un projet
// a des Lose (lvCockpitStand rend null sinon). Alarme = un Los à ≤ 25 % de
// reste (budget ou position) : il est temps de beantragen le Nachtrag.
function lvKachel(lv) {
  const enge = lv.knappstePosition, b = lv.knappster;
  const k = enge && (!b || enge.restQuote < b.restQuote) ? { ...enge, position: enge.nr } : b;   // A6 (23.12.) : le plus juste des deux, budget ou position
  return {
    rolle: "projektmanager", ic: abteilungIc("projektmanager"), titel: "LV & Nachträge",
    haupt: anzahlText(num(lv.alarmLose), "Los im Alarm", "Lose im Alarm"),
    metriken: [
      { label: "Positionen ≤ 25 % Rest", wert: num(lv.alarmPositionen), alarm: num(lv.alarmPositionen) > 0 },
      { label: "überschritten", wert: num(lv.ueber), alarm: num(lv.ueber) > 0 },
      ...(k ? [{ label: `knappstes Los ${k.los}`, wert: `${Math.round(k.restQuote * 100)} % Rest${k.position ? ` (Position ${k.position})` : ""}`, alarm: k.restQuote <= 0.25 }] : []),
    ],
    farbe: num(lv.ueber) > 0 ? "rot" : num(lv.alarmLose) > 0 ? "orange" : "gruen",
  };
}

// ============================================================
//  GF-07 · COCKPIT-TEST K23.16 (train 41, C1a ; source fix/cockpit-k23-kachel-luecke @2892a16e9c,
//  réécrit sur la tête du jour) — « UN COMPTEUR VIDE N'EST PAS UNE LEVÉE D'ALERTE QUAND LA MESURE
//  MANQUE ». Derrière read_from["gf:kachel_nicht_gemessen"] = "an" (AUS par défaut) : sous AUS,
//  `abteilungsKacheln` ne reçoit jamais `nichtGemessen: true` et rend exactement ce qu'il rendait.
//  Sous « an », une Kachel dont le chiffre n'a pas été lu dit « nicht gemessen », en gris, au lieu
//  d'un 0 vert. Le mot est celui que la Gesamtlage écrit déjà. Déclaré en fin de fichier (lignes
//  citées par les registres), lu plus haut à l'appel (`const` levée à l'appel, pas à la déclaration).
// ============================================================
export const NICHT_GEMESSEN_KACHEL = "nicht gemessen";
export const KACHEL_NICHT_GEMESSEN_SCHALTER = "gf:kachel_nicht_gemessen";
// Kacheln dont le chiffre principal est de l'argent : sous « an », elles se taisent quand l'argent
// n'a pas été mesuré (`geldFehler`), comme la Gesamtlage.
export const KACHEL_GELD_DOMAENEN = Object.freeze(["kraftstoff", "fuhrpark", "verwaltung", "lohn", "statistiker"]);   // ROLLEN-VRAIS-DROITS (17.11) : des RUBRIQUES de tuile (c.rolle), pas des profils ; ex-KACHEL_GELD_ROLLEN

// ============================================================
//  GF-19 · COCKPIT-TEST K23.9 (train 41, C1b ; source feat/qcm-g1 @d2702ad865, réécrite sur la
//  tête du jour) — « EIN AUFTRAG ZUR BEARBEITUNG BRAUCHT EINEN VERANTWORTLICHEN UND EINEN TERMIN ».
//  Derrière read_from["koordination:frist_pflicht_auftrag"] = "an" (AUS par défaut).
//
//  CE QUI ÉTAIT MESURÉ : le destinataire était exigé depuis toujours, le TERMIN jamais. Une Aufgabe
//  assignée SANS Termin passait ; elle s'affichait « ohne Termin » et ne devenait jamais überfällig
//  (`istUeberfaellig` lit `massgeblicheFrist`, donc null) : l'Überwachung ne la relance pas, et le
//  service qui l'a reçue n'a aucune date à opposer.
//
//  LA LIGNE DE PARTAGE EST CELLE DE L'ENTSCHEID, PAS « toute Aufgabe » : ce qu'on se donne à soi-même
//  reste libre — une liste de travail n'est pas un engagement envers un tiers. Est « donnée à un autre
//  service » une Aufgabe DÉLÉGUÉE (`quelle: "zugewiesen"`, posée par les deux écrans d'assignation avec
//  `zugewiesenVon`) dont le service porteur n'est pas celui qui l'a confiée. Un destinataire NOMMÉ sans
//  service (`besitzerId` seul) ne permet pas d'affirmer que c'est le même service : la Frist est alors
//  exigée — le côté prudent de l'entscheid, et l'écran la propose déjà.
//  Les Vorschläge de la machine (`auto_vorschlag`) ne sont pas visés : ils naissent sans porteur (K26.8)
//  et ne sont confiés par personne.
//
//  UNE SEULE AUTORITÉ : la porte l'exige (todoFehler), l'écran marque le champ d'une étoile
//  (TeamleiterBereich, BerichtLeser), le banc la lit — tous appellent CETTE fonction, personne ne
//  recopie la condition. AUS = l'app d'aujourd'hui, octet pour octet.
//  Déclaré en fin de fichier (lignes citées par les registres), lu plus haut à l'appel.
//  Fiche : docs/schalter/koordination-frist-pflicht-auftrag.md
//  Banc : __tests__/gf19-frist-pflicht-auftrag.test.js
// ============================================================
export const FRIST_PFLICHT_SCHALTER = "koordination:frist_pflicht_auftrag";
/** K23.9 — cette Aufgabe est-elle confiée À UN AUTRE SERVICE ? `false` partout tant que
 *  l'interrupteur est AUS. */
export function fristPflichtFuerAuftrag(t) {
  if (!schalterAn(FRIST_PFLICHT_SCHALTER)) return false;
  const x = t || {};
  if (x.quelle !== "zugewiesen") return false;
  const von = clean(x.zugewiesenVon);
  if (!von) return false;
  return clean(x.besitzerRolle) !== von;
}

// ============================================================
//  GF-21 · COCKPIT-TEST K23.7 (train 41, C1b ; source feat/qcm-g1 @25a02790c4, réécrite sur la
//  tête du jour) — « UN MÊME FAIT VU TROIS JOURS SUR VINGT-HUIT N'EST PLUS UN FAIT : C'EST UN
//  PROBLÈME D'ORGANISATION ». Derrière read_from["koordination:befund_wiederkehr"] = "an".
//
//  AUS (défaut, carte vide) : `befundWiederkehrAn()` rend false. La porte `faktenGesehen` n'écrit
//  aucun journal et ne pose aucune Aufgabe ; l'écran n'affiche pas la marque. L'app d'aujourd'hui,
//  octet pour octet.
//  EIN : le deuxième jour DISTINCT (24.12 ; hier le troisième) dans la fenêtre, une Aufgabe « wichtig » naît pour le
//  Teamleiter — puis le compteur de ce fait repart à zéro, sinon la condition resterait vraie des
//  semaines et la tâche renaîtrait le lendemain de sa clôture.
//
//  Déclaré en fin de fichier (les numéros de ce fichier sont cités par les registres), lu plus haut
//  à l'appel. Fiche : docs/schalter/koordination-befund-wiederkehr.md
//  Banc : __tests__/gf21-befund-wiederkehr.test.js
// ============================================================
export const BEFUND_WIEDERKEHR_SCHALTER = "koordination:befund_wiederkehr";
/** L'interrupteur de K23.7. Tant qu'il est AUS, rien de ce qui suit ne s'allume. */
export function befundWiederkehrAn() { return schalterAn(BEFUND_WIEDERKEHR_SCHALTER); }

export const WIEDERKEHR_REF_TABELLE = "koordination_wiederkehr";
/** Combien de fois, et dans quelle fenêtre — les deux nombres de l'entscheid, nommés UNE fois pour
 *  la porte, l'écran et le banc. Personne ne recopie le seuil. */
export const WIEDERKEHR_MAL = 2;   // 24.12.2026 (ordre du Chef, tranché par COORD) : « qui revient » = la deuxième fois, donc dès le deuxième jour distinct (hier : 3)
export const WIEDERKEHR_TAGE = 28;   // quatre semaines

/** Les jours (ISO) d'un fait qui tombent dans la fenêtre, dédoublés et triés. */
export function wiederkehrTage(tage, { jetzt = new Date(), fenster = WIEDERKEHR_TAGE } = {}) {
  const ab = berlinTag(new Date(jetzt.getTime() - fenster * 24 * 3600 * 1000));
  return [...new Set((Array.isArray(tage) ? tage : []).map((t) => clean(t)).filter((t) => t && t >= ab))].sort();
}

/** K23.7 — ce fait est-il WIEDERKEHREND ? Deux jours DISTINCTS (24.12 ; hier trois) dans les quatre dernières semaines.
 *  Deux passages le même matin ne font pas deux occurrences. */
export function istWiederkehrend(tage, opts = {}) {
  return wiederkehrTage(tage, opts).length >= (opts.mal || WIEDERKEHR_MAL);
}

/** K23.7 — les faits du journal qui ont franchi le seuil, avec les jours qui le prouvent.
 *  L'écran et la porte lisent la MÊME fonction. */
export function wiederkehrendeFakten(verlauf, opts = {}) {
  return (Array.isArray(verlauf) ? verlauf : [])
    .map((e) => ({ ...e, tage: wiederkehrTage(e && e.tage, opts) }))
    .filter((e) => istWiederkehrend(e.tage, opts))
    .sort((a, b) => b.tage.length - a.tage.length || String(a.faktId || "").localeCompare(String(b.faktId || "")));
}

/** K23.7 — CE QUI NAÎT À LA PLACE D'UNE ÉNIÈME ALARME : une Aufgabe pour le Teamleiter, qui dit que
 *  le problème n'est plus le fait mais sa RÉPÉTITION.
 *  `quelle: "auto_vorschlag"` — elle naît d'une mesure, personne ne l'a confiée : K23.9 (GF-19) ne
 *  lui demande donc pas de Termin, et le Teamleiter fixe la date quand il s'en saisit.
 *  `refTabelle`/`refId` renvoient au FAIT : la porte s'en sert pour ne pas poser deux fois la même,
 *  l'écran pour remonter à la source. */
export function wiederkehrAufgabe(eintrag) {
  const e = eintrag || {};
  const faktId = clean(e.faktId);
  if (!faktId) return null;
  const was = clean(e.text) || faktId;
  const tage = Array.isArray(e.tage) ? e.tage : [];
  return {
    titel: `Organisatorisches Problem klären: ${was}`,
    beschreibung: `Derselbe Punkt ${tage.length}× in ${WIEDERKEHR_TAGE / 7} Wochen (${tage.join(", ")}).`
      + " Nicht noch eine Erinnerung — die Wiederholung ist das Problem.",
    besitzerRolle: "teamleiter",
    prioritaet: "wichtig",
    quelle: "auto_vorschlag",
    refTabelle: WIEDERKEHR_REF_TABELLE,
    refId: faktId,
  };
}
