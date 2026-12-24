// ============================================================
//  D4 · U7 — KOORDINATION COMME POSTE DE DÉCISION.
//
//  CE QUE LE CONCEPT DEMANDE (29.09.2026, clause 219, mission D4) :
//  « Sur la base de D1 : Koordination affiche la file unique (F5) ; le radar
//    et le Morgen-Digest deviennent des VUES de la même file (aucun retrait
//    de vue) ; chaque entrée porte cause, chantier ou Schicht, date limite,
//    responsable, preuve source, impact, action directe ; les cibles écrites
//    en dur dans `eskalationen` et `BERICHT_ZIEL` sont redirigées vers les
//    ancres ; `Überwachung` garde ses tâches assignées et la Frist opposable,
//    son tableau par Abteilung devient un filtre de la file ; une carte du
//    Zahlen-Cockpit n'est jamais recopiée sous un autre titre. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER NE PRODUIT AUCUN FAIT. Il n'a pas une seule règle d'anomalie :
//  les quinze vivent dans `lib/entscheidungen.js` (D1), et une seizième
//  écrite ici aurait divergé des quinze au premier correctif — c'est la leçon
//  que `KOORD_ROLLEN` a coûté à cette maison. Ce module ne fait que TOURNER
//  la même file de trois façons : en radar (le plus grave d'abord), en digest
//  (ce qu'on fait en premier ce matin), et par Abteilung (le filtre de
//  l'Überwachung). Les trois rendent les MÊMES identifiants de faits, et le
//  banc le mesure.
//
//  ────────────────────────────────────────────────────────────────────
//  LE ZÉRO N'ENTRE PAS PAR LA PORTE DE SERVICE.
//
//  `weltFuerKoordination` est la seule fabrique du monde que les écrans de
//  coordination passent à la file. Elle n'écrit une source QUE si l'écran l'a
//  vraiment mesurée : une source absente reste ABSENTE, et la file la rend
//  « nicht gemessen ». C'est ici qu'on empêche le retour du
//  `bestaetigungOffen: 0` que D1 a nommé — un appelant qui ne compte pas ne
//  peut plus, par construction, faire dire à l'écran « aucune ».
//
//  ────────────────────────────────────────────────────────────────────
//  LES CIBLES ÉCRITES EN DUR, REDIRIGÉES VERS LES ANCRES.
//
//  `eskalationen` (logic.js:1312) écrit ses vues à la main : « plan », « ln »,
//  « unbest », « fuel », « dokumente », « todosall ». `BERICHT_ZIEL`
//  (logic.js:944) fait de même pour les rapports. Aucune des deux n'est
//  TOUCHÉE — seize bancs les lisent, et un garde ne s'affaiblit jamais pour
//  faire place à son successeur. Ce qui change, c'est QUI les suit : le radar
//  et le digest lisent désormais la file, dont chaque entrée porte à la fois
//  la vue (`ziel`) et l'ANCRE du registre de campagne (`anker`,
//  `docs/AUTOPILOT/VT2609/BE-PLAN.json`). `ESKALATION_REGEL` ci-dessous dit,
//  source par source, quelle règle de la file a repris quelle ligne du radar :
//  le banc s'en sert pour prouver qu'aucune cible n'a été perdue en chemin.
//
//  UNE ANCRE NE S'INVENTE PAS. Elle est une ligne du registre, ou elle
//  n'existe pas. Les règles dont l'écran propriétaire n'a pas encore d'ancre
//  (`schicht_problem`, `einweisung_fehlt`, `kontrolle_offen`) valent `null` et
//  l'écran retombe sur la vue, qui est réelle. Le banc relit le registre et
//  refuse toute ancre que le registre ne porte pas.
// ============================================================
import {
  entscheidungenFuer, regelVon, ENTSCHEIDUNG_ANKER, ENTSCHEIDUNG_REGELN,
  zielFuer, NICHT_GEMESSEN, ENTSCHEIDUNG_REF_TABELLE,
} from "../../lib/entscheidungen.js";
import { BERICHT_ZIEL } from "./logic.js"; import { ansichtenVon, istProfil } from "../../lib/roles.js";

const text = (v) => String(v == null ? "" : v).trim();

// ------------------------------------------------------------
//  LES ANCRES DES ÉCRANS DE CETTE PHASE.
//
//  Quatre lignes du registre, recopiées ici pour que l'écran et le banc
//  citent la même chaîne. Le banc de D4 relit `BE-PLAN.json` et refuse toute
//  valeur que le registre ne porte pas.
// ------------------------------------------------------------
export const D4_ANKER = Object.freeze({
  koordination: "teamleiter-koord-cockpit",
  digest: "chefin-digest",
  kacheln: "chefin-kacheln",
  abteilungen: "teamleiter-ueberwachung-abteilungen",
  zugewiesen: "teamleiter-ueberwachung-zugewiesen",
});

// ------------------------------------------------------------
//  `BERICHT_ZIEL`, REDIRIGÉ.
//
//  La table d'origine dit la VUE où chaque profil lit les rapports (la GF a
//  l'écran `berichte`, le Teamleiter les lit dans son cockpit `koord`). Elle
//  ne dit pas L'ENDROIT. Les deux ancres existent au registre depuis la
//  campagne VT2609 — on les nomme, on ne les fabrique pas.
// ------------------------------------------------------------
export const BERICHT_ANKER_JE_PROFIL = Object.freeze({
  chefin: "chefin-bericht-lesen",
  master: "chefin-bericht-lesen",
  teamleiter: "teamleiter-berichte-lesen",
});

/** L'écran où CE profil lit les rapports, et l'ancre exacte qui s'y trouve.
 *  La vue reste celle de `BERICHT_ZIEL` — au mot près, repli compris : deux
 *  tables qui divergeraient enverraient la cloche et la file à deux endroits
 *  différents pour le même rapport. */
export function berichtZielMitAnker(profil) {
  const p = text(profil);
  return {
    view: BERICHT_ZIEL[p] || "berichte",
    anker: BERICHT_ANKER_JE_PROFIL[p] || null,
  };
}

// ------------------------------------------------------------
//  LES HUIT LIGNES DU RADAR, ET LA RÈGLE QUI LES A REPRISES.
//
//  La clé est le nom du PARAMÈTRE d'`eskalationen` — c'est la seule chose que
//  les deux mondes partagent sans ambiguïté : `ln` porte deux lignes
//  (« fehlt » et « abgelehnt »), `fuel` en porte deux aussi, et une table
//  vue → règle aurait donc été fausse d'entrée. Le banc vérifie, pour chaque
//  couple, que la règle déclare bien cette source (`quellen`) et qu'elle
//  envoie à la MÊME vue que la ligne d'origine.
// ------------------------------------------------------------
export const ESKALATION_REGEL = Object.freeze({
  problemSchichten: "schicht_problem",
  lnFehlt: "ln_fehlt",
  lnAbgelehnt2x: "ln_abgelehnt",
  bestaetigungOffen: "schicht_unbestaetigt",
  kraftstoffOffen: "kraftstoff_offen",
  belegeFehlen: "beleg_fehlt",
  maNichtPlanbar: "ma_nicht_planbar",
  todosUeberfaellig: "aufgabe_ueberfaellig",
});

/** La cible d'un fait POUR CE PROFIL : la vue que `goto()` sait ouvrir, et
 *  l'ancre du registre quand il y en a une. `bericht_kritisch` est la seule
 *  règle dont l'ancre dépend du profil, pour la même raison que sa vue. */
export function zielMitAnker(e, profil) {
  const x = e || {};
  const regel = text(x.regel);
  const p = text(profil);
  if (regel === "bericht_kritisch") return berichtZielMitAnker(p);
  const view = regel ? (zielFuer(regel, p) || x.ziel || null) : (x.ziel || null);
  // C2-ROLLEN16 (23.12) : un fait reçu par le catalogue dont l'écran n'est pas au menu du profil a sa place dans la Lage
  // (`e.ziel`, posé par la file) ; recalculer la vue ici le renvoyait vers l'écran fermé (« nicht freigegeben »).
  if (view && x.ziel && x.ziel !== view && istProfil(p)) { const menue = ansichtenVon(p); if (!menue.includes(view) && menue.includes(x.ziel)) return { view: x.ziel, anker: null }; }
  return { view: view || null, anker: ENTSCHEIDUNG_ANKER[regel] || null };
}

// ------------------------------------------------------------
//  LA FABRIQUE DU MONDE — CE QUE L'ÉCRAN A VRAIMENT MESURÉ, ET RIEN D'AUTRE.
//
//  Une clé ABSENTE ou `undefined` n'entre pas dans le monde : la file la lit
//  donc comme « nicht gemessen », jamais comme zéro. `null` est ACCEPTÉ et
//  recopié tel quel — il dit « j'ai regardé, et je ne sais pas », ce que la
//  file traite exactement comme une absence. Aucun repli, aucun `|| 0`,
//  aucun `|| {}` : les trois formes du n°450.
// ------------------------------------------------------------
export function weltFuerKoordination(gemessen) {
  const g = gemessen && typeof gemessen === "object" ? gemessen : {};
  const welt = {};
  for (const [k, v] of Object.entries(g)) {
    if (v === undefined) continue;
    welt[k] = v;
  }
  return welt;
}

/** Les noms de source que les quinze règles savent lire — pour qu'un écran
 *  qui prépare son monde puisse vérifier qu'il n'écrit pas une clé que
 *  personne ne lit (une source mal nommée se lit comme une absence, et
 *  l'écran afficherait « nicht gemessen » sans que rien ne le dise). */
export const BEKANNTE_QUELLEN = Object.freeze(
  [...new Set(ENTSCHEIDUNG_REGELN.flatMap((r) => r.quellen))].sort());

/** Les clés d'un monde que personne ne lit. `jetzt` et `akten` sont les deux
 *  champs de service de la file, ils ne sont pas des sources. */
export function unbekannteQuellen(welt) {
  const w = welt && typeof welt === "object" ? welt : {};
  const dienst = new Set(["jetzt", "akten", "wirdGelesen", "lohnStunden"]);
  return Object.keys(w).filter((k) => !dienst.has(k) && !BEKANNTE_QUELLEN.includes(k)).sort();
}

// ------------------------------------------------------------
//  LA FILE, LUE UNE FOIS, RENDUE TROIS FOIS.
//
//  Les trois vues partent de `entscheidungenFuer(profil, welt)` — la MÊME
//  fonction, le même tri par urgence réelle, les mêmes identifiants. Aucune
//  ne recalcule, aucune ne réordonne selon un avis qui lui serait propre :
//  elles CHOISISSENT ce qu'elles montrent, et c'est tout.
// ------------------------------------------------------------

/** Vrai quand la file n'a pas été lue du tout — le monde est absent. C'est
 *  DIFFÉRENT d'une file vide : `null` ≠ `[]`, et l'écran doit dire lequel des
 *  deux il montre. */
export const fileGelesen = (welt) => welt != null && typeof welt === "object";

/** LE RADAR — la vue du Teamleiter dans « ESKALATIONEN & RADAR ».
 *  Les faits mesurés d'abord, dans l'ordre de la file (urgence réelle) ; les
 *  « nicht gemessen » à part, parce qu'un inconnu n'est pas une alarme — mais
 *  il ne disparaît pas non plus. */
export function radarSicht(profil, welt) {
  if (!fileGelesen(welt)) return { gelesen: false, fakten: [], stumm: [], gesamt: 0 };
  const liste = entscheidungenFuer(profil, welt);
  const fakten = liste.filter((e) => !e.nichtGemessen);
  const stumm = liste.filter((e) => e.nichtGemessen);
  return { gelesen: true, fakten, stumm, gesamt: fakten.length };
}

// ------------------------------------------------------------
//  LE MORGEN-DIGEST.
//
//  CE QU'IL PORTE EN PLUS DE LA FILE, ET POURQUOI IL LE GARDE. Quatre de ses
//  huit lignes ne correspondent à AUCUNE des quinze règles : les documents qui
//  expirent, les chantiers dans le moins, ceux qui attendent leur facture, et
//  le matériel dont le retour est en retard. Le concept interdit de retirer
//  une vue (« les retraits sont en section 8, sur ordre seulement ») et D1
//  ferme la liste des règles à quinze, comptées par son banc. Ces quatre
//  lignes restent donc ce qu'elles sont, sous leur propre titre, et elles
//  sont NOMMÉES ici comme hors file : personne ne les prendra pour une
//  seconde version d'un fait de la file, et le jour où une règle les reprendra
//  elles quitteront cette table.
// ------------------------------------------------------------
export const DIGEST_AUSSERHALB = Object.freeze([
  { schluessel: "dokAb", ic: "📄", text: "Dokumente laufen ab oder sind abgelaufen", eins: "Dokument läuft ab oder ist abgelaufen", ziel: "dokumente" },
  { schluessel: "baustellenMinus", ic: "📉", text: "Baustellen im Minus", eins: "Baustelle im Minus", ziel: "finanzen" },
  { schluessel: "baustellenOhneErloes", ic: "🧾", text: "Baustellen ohne erfassten Erlös (Rechnung fehlt)", eins: "Baustelle ohne erfassten Erlös (Rechnung fehlt)", ziel: "finanzen" },
  { schluessel: "matUeberfaellig", ic: "📦", text: "Material überfällig (Rückgabe einfordern)", ziel: "matverfolgung" },
]);

/** LE DIGEST — la vue de la Geschäftsführung.
 *  `zuerst` est « Heute zuerst » : le PREMIER de la file, c'est-à-dire le plus
 *  urgent selon le rang que D1 calcule (départ proche, impact, retard,
 *  sévérité). L'ancien digest triait par le plus GRAND NOMBRE — huit tankbelegs
 *  passaient donc devant une Schicht qui part dans deux heures sans Einweisung.
 *  Le nombre n'est pas l'urgence ; c'est tout le propos de la file. */
export function digestSicht(profil, welt, ausserhalb = null) {
  const extra = [];
  const a = ausserhalb && typeof ausserhalb === "object" ? ausserhalb : null;
  for (const z of DIGEST_AUSSERHALB) {
    if (!a) continue;
    const n = a[z.schluessel];
    // Une ligne hors file ne s'affiche que si son compte a été MESURÉ et qu'il
    // porte quelque chose. `undefined` ne devient pas zéro.
    if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) continue;
    extra.push({ ...z, text: n === 1 && z.eins ? z.eins : z.text, n });
  }
  if (!fileGelesen(welt)) {
    return { gelesen: false, fakten: [], stumm: [], zuerst: null, ausserhalb: extra };
  }
  const liste = entscheidungenFuer(profil, welt);
  const fakten = liste.filter((e) => !e.nichtGemessen);
  const stumm = liste.filter((e) => e.nichtGemessen);
  return { gelesen: true, fakten, stumm, zuerst: fakten[0] || null, ausserhalb: extra };
}

// ------------------------------------------------------------
//  L'ÜBERWACHUNG — LE TABLEAU PAR ABTEILUNG DEVIENT UN FILTRE DE LA FILE.
//
//  Ce que le tableau garde : ses quatre colonnes de tâches et la Frist
//  OPPOSABLE (`todoZusammenfassung`, décision 22 du 05.09). Ce qu'il gagne :
//  une cinquième colonne qui dit combien de FAITS de la file attendent cette
//  Abteilung, et un filtre qui les montre sur place. Le propriétaire d'un
//  fait est celui que la règle nomme (`besitzer`) — pas le rôle qui porte la
//  tâche : une tâche peut être déléguée, le fait, lui, reste chez celui dont
//  c'est le métier.
// ------------------------------------------------------------
export function abteilungsSicht(profil, welt) {
  if (!fileGelesen(welt)) return { gelesen: false, jeRolle: new Map() };
  const jeRolle = new Map();
  for (const e of entscheidungenFuer(profil, welt)) {
    const r = text(e.besitzer) || "—";
    if (!jeRolle.has(r)) jeRolle.set(r, { rolle: r, fakten: [], stumm: [] });
    (e.nichtGemessen ? jeRolle.get(r).stumm : jeRolle.get(r).fakten).push(e);
  }
  return { gelesen: true, jeRolle };
}

/** Les faits de CETTE Abteilung, mesurés, dans l'ordre de la file. Une
 *  Abteilung inconnue rend une liste vide — et l'écran le dit, il n'affiche
 *  pas « rien à faire ». */
export function faktenDerAbteilung(profil, welt, rolle) {
  const s = abteilungsSicht(profil, welt);
  if (!s.gelesen) return null;
  const e = s.jeRolle.get(text(rolle));
  return e ? e.fakten : [];
}

// ------------------------------------------------------------
//  UN FAIT, UN IDENTIFIANT, DANS LES TROIS ÉCRANS.
//
//  « Une carte du Zahlen-Cockpit n'est jamais recopiée sous un autre titre. »
//  La table ci-dessous dit, métrique par métrique, quelle RÈGLE de la file
//  cette case du dashboard montre. L'écran pose alors sur la case les
//  identifiants de ces faits-là, et le banc peut comparer trois endroits :
//  Koordination, Digest, Zahlen-Cockpit. Si les trois ne portent pas les mêmes
//  identifiants, c'est qu'un chiffre a été recopié au lieu d'être cité.
//
//  LES CASES QUI N'ONT PAS DE RÈGLE N'EN REÇOIVENT PAS UNE FABRIQUÉE : TÜV,
//  Doku, Material, Rentabilität, Lohn n'appartiennent à aucune des quinze, et
//  les inscrire ici les ferait passer pour des faits de la file.
//
//  DEUX CASES ONT ÉTÉ ÉCARTÉES APRÈS MESURE, et il faut le dire, sinon
//  quelqu'un les rajoutera demain en croyant réparer un oubli :
//   · « LN-Management · N offen » compte des LIGNES (`mgmtBilanz.ohneLn`),
//     la règle `ln_fehlt` compte des CHANTIERS distincts — cinq jours sans
//     LN sur la même Baustelle font une alarme, pas cinq (S74, 05.09). Deux
//     nombres justes, de deux populations : les apparier serait le mensonge,
//     pas l'inverse.
//   · « LN-Management · abgelehnt » compte TOUS les refus
//     (`mgmtBilanz.abgelehnt`) ; la règle `ln_abgelehnt` ne retient que ceux
//     qui ont franchi le seuil d'escalade (`eskalierteLn`, n°212). Même
//     raison.
// ------------------------------------------------------------
export const KACHEL_REGEL = Object.freeze({
  "einsatzleiter|nicht bestätigt": "schicht_unbestaetigt",
  "kraftstoff|offene Anfragen": "kraftstoff_offen",
  "kraftstoff|Belege fehlen": "beleg_fehlt",
  "verwaltung|nicht planbar": "ma_nicht_planbar",
});

export const kachelRegel = (rolle, label) =>
  KACHEL_REGEL[`${text(rolle)}|${text(label)}`] || null;

/** Les identifiants des faits d'une règle, pour ce profil et ce monde. Rendus
 *  triés, pour que deux écrans qui citent la même règle citent la même chaîne.
 *  `null` quand la file n'a pas été lue — jamais `[]`, qui voudrait dire
 *  « lu, et rien ». */
export function faktenIds(profil, welt, regel) {
  if (!fileGelesen(welt)) return null;
  const code = text(regel);
  if (!code || !regelVon(code)) return [];
  return entscheidungenFuer(profil, welt)
    .filter((e) => e.regel === code && !e.nichtGemessen)
    .map((e) => e.id)
    .sort();
}

/** L'attribut que les trois écrans posent sur ce qu'ils montrent d'une règle :
 *  les identifiants, séparés par une espace. Vide quand il n'y a rien à
 *  citer — un attribut vide ne prétend rien. */
export function ankerFuerRegel(profil, welt, regel) {
  const ids = faktenIds(profil, welt, regel);
  return ids && ids.length ? ids.join(" ") : "";
}

/** La file rangée par règle — une lecture, trois consommateurs. */
export function faktenJeRegel(profil, welt) {
  const m = new Map();
  if (!fileGelesen(welt)) return m;
  for (const e of entscheidungenFuer(profil, welt)) {
    if (!m.has(e.regel)) m.set(e.regel, { fakten: [], stumm: [] });
    (e.nichtGemessen ? m.get(e.regel).stumm : m.get(e.regel).fakten).push(e);
  }
  return m;
}

// ------------------------------------------------------------
//  LE MOT QUE LES TROIS ÉCRANS ÉCRIVENT QUAND ILS NE SAVENT PAS.
//  Exporté pour que l'écran, le banc et la file citent la même chaîne.
// ------------------------------------------------------------
export { NICHT_GEMESSEN };

// ------------------------------------------------------------
//  R3.3 · 27.10.2026 — UN NOUVEAU VORGANG, UNE NOUVELLE TÂCHE ; UN DOUBLE
//  CLIC, TOUJOURS LA MÊME.
//
//  La clef d'appel était l'id du fait, POUR TOUJOURS. Deux torts :
//   ① un fait dont la tâche est close (erledigt, geprüft, storniert) mais
//     qui revient ou persiste ne pouvait plus jamais être repris : la ligne
//     disait « Bereits übernommen », et la porte rendait la vieille tâche ;
//   ② quand l'écran ne voyait pas encore la tâche (liste pas encore lue,
//     autre onglet), « Delegieren » recevait EN SILENCE l'ancienne tâche,
//     avec son ancienne Abteilung — et écrivait pourtant
//     « entscheidung_delegiert » au journal et ouvrait un fil vers la
//     nouvelle Abteilung, pour une tâche qui ne la concerne pas.
//  Désormais : seule une tâche OUVERTE bloque. Le n-ième Vorgang porte la
//  clef `<id>#<n>` (le premier garde l'id nu, comme avant) : deux clics sur
//  le même écran lisent le même n et rendent la même tâche. Et si la porte
//  rend malgré tout une tâche existante, l'écran le DIT et n'écrit ni
//  journal ni fil.
// ------------------------------------------------------------
const AUFGABE_ZU = ["erledigt", "geprueft", "storniert", "verworfen"];
/** Toutes les tâches nées de ce fait, dans l'ordre du magasin. */
export function aufgabenZurEntscheidung(todos, id) {
  if (!Array.isArray(todos) || !id) return [];
  return todos.filter((t) => t && typeof t === "object"
    && String(t.refTabelle || "") === ENTSCHEIDUNG_REF_TABELLE && String(t.refId || "") === String(id));
}
/** La tâche OUVERTE de ce fait, s'il y en a une (c'est elle qui bloque). */
export function offeneAufgabeZurEntscheidung(todos, id) {
  return aufgabenZurEntscheidung(todos, id).find((t) => !AUFGABE_ZU.includes(t.status)) || null;
}
/** La clef d'appel du prochain Vorgang : l'id nu pour le premier, puis
 *  `<id>#<n>` — stable tant que la liste ne change pas (double clic). */
export function vorgangsSchluessel(todos, id) {
  const n = aufgabenZurEntscheidung(todos, id).length;
  return n ? `${id}#${n + 1}` : id;
}
