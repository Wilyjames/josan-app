// ============================================================
//  L'ADAPTATEUR — QUATRE MAGASINS D'UN CÔTÉ, UN ZEITBEFUND DE L'AUTRE.
//  29.09.2026 · update 17, clause 226 : « pendant la transition, un adaptateur
//  pur recompose le Zeitbefund depuis les quatre magasins […], les écritures
//  passent par les commandes du repository et sont miroitées vers les anciennes
//  clés tant qu'un lecteur les lit encore ».
//
//  POURQUOI UN ADAPTATEUR PLUTÔT QU'UN DÉVERSEMENT. Un déversement immédiat
//  ferait vivre la même journée à DEUX endroits, et [[zwei-welten-duerfen-nicht-
//  auseinanderlaufen]] a déjà coûté 399 verdicts joués contre un paquet périmé.
//  Tant qu'un seul lecteur lit les anciennes clés, elles restent la vérité ;
//  ce fichier ne fait que la RELIRE sous la forme que l'update 17 exige.
//
//  DEUX SENS, ET ILS DOIVENT SE REFERMER :
//    · `zeitbefundAus({…})`            — les quatre magasins → les Zeitbefunde
//    · `zurueckInAlteSchluessel(zb)`   → les écritures miroir, case par case
//  L'aller-retour est mesuré par le banc : ce qui entre ressort à l'identique.
//  C'est la seule preuve qui vaille qu'aucun champ ne se perd en route —
//  [[import-excel-ecrase-le-blob]] a montré ce que coûte un champ tombé en
//  silence.
//
//  CE FICHIER EST PUR : il ne lit aucun magasin, n'écrit nulle part, ne
//  connaît ni React ni le réseau. Tout ce qu'il sait, on le lui donne.
//
//  UNE SEULE DÉPENDANCE MÉRITE SON AVERTISSEMENT. `weekEinsaetze`
//  (lib/woche.js) est la SEULE autorité qui sache déplier une semaine
//  compactée en Einsätze — la recopier ici en ferait une seconde, qui
//  divergerait au premier champ ajouté (doctrine S-072). Elle enrichit
//  cependant chaque Einsatz de `wirk` et `durchgefuehrt` en consultant un état
//  de module posé par `setDurchfuehrung`. CE FICHIER NE LIT NI L'UN NI L'AUTRE :
//  le constat vient du magasin qu'on lui passe, et de lui seul. Sans cela, la
//  pureté serait une façade et le banc mesurerait un décor.
// ============================================================
import { clean, namensSchluessel, gleicherName } from "../../lib/format.js"; import { abwesenheitInKraft } from "../abwesenheit/regeln.js"; import { schalterAn as zbSchalterAn } from "../../lib/schalterKarte.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
import { dwKey, dsKey } from "../durchfuehrung/logic.js"; import { fichenBekannt } from "../../lib/fichenBekannt1224.js"; import { fichenMitNamen } from "../lohn/lohnGruppeMaId.js";
import { sKey } from "../bestaetigung/logic.js";
import { wochenEintrag } from "../../lib/wochenEintrag.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { leererZeitbefund, zeitbefundId, quelleVon,
  PRAESENZ_STATUS } from "./logic.js";
import { abrechnungVon, abrechnungsEintraege } from "./abrechnung.js";
import { schichtFahrtNachtragAn } from "./schichtFahrtNachtrag.js";   // T41 P1 P19

/** La clé de `state:anwesen` ET de `state:ist` — la MÊME, et c'est `e.id`
 *  (lib/woche.js l. 620). Une seule forme, écrite une seule fois : le n°323 a
 *  déjà montré ce que coûtent deux clés pour un seul fait. */
export const eKey = (weekTag, bi, d, pi) => `${weekTag}_${bi}_${d}_${pi}`;

/** L'entrée de `state:anwesen` arrive sous DEUX formes — un objet depuis S05,
 *  une chaîne nue dans les entrées anciennes (App.jsx l. 13595). Les deux
 *  passent ici, et aucune ne doit faire tomber la porte. Rend `null` quand le
 *  magasin est MUET : `null` n'est pas `{}` et ne se lit pas « anwesend ». */
function anwesenLesen(roh) {
  if (roh == null) return null;
  if (typeof roh === "object") {
    return { st: clean(roh.st), grund: clean(roh.grund), ts: clean(roh.ts),
      name: clean(roh.name), alsText: false };
  }
  const s = clean(roh);
  return s ? { st: s, grund: "", ts: "", name: "", alsText: true } : null;
}

/**
 *  LES DEUX BRANCHES QUE `state:anwesen` PORTE DANS UNE SEULE CASE.
 *  14.10.2026 · LAUF 4 · D1 — correction du constat ④ de M4.
 *
 *  LE DÉFAUT QU'ELLES FERMENT. La branche ③ recopiait `aw.st` tel quel dans
 *  `praesenz.status`. Or la même case porte aussi l'état de DÉPLACEMENT du
 *  téléphone (`FAHRT_STATUS`, einbindung.js l. 58 : `unterwegs`, `vorort`,
 *  `feierabend`), qui n'est ni une présence ni une absence au sens de la
 *  clause 226. Avec `unterwegs` dans `praesenz.status`, `wasFehlt`
 *  (logic.js) ne réclamait plus la présence : la journée passait pour
 *  RENSEIGNÉE, la clôture du mois ne voyait plus d'obstacle et ne nommait
 *  plus personne, les heures réelles n'étaient plus réclamées — pendant que
 *  l'écran, lui, affichait « noch offen ». Deux lecteurs du même champ se
 *  contredisaient, et c'est la clôture qui gagnait.
 *
 *  UNE LISTE BLANCHE, PAS UNE LISTE NOIRE. On ne refuse pas les trois mots
 *  connus : on n'accepte que les trois mots qui SONT des présences
 *  (`PRAESENZ_STATUS`, importé de `logic.js` et jamais recopié — doctrine
 *  S-072). Le quatrième mot qu'un téléphone inventera demain tombera donc du
 *  bon côté tout seul, au lieu d'entrer par un trou laissé ouvert.
 *
 *  ELLES PRENNENT LA CASE BRUTE, comme `istBrancheVon` : la lecture des deux
 *  formes du magasin (objet depuis S05, chaîne nue avant) reste au seul
 *  endroit qui la connaisse, `anwesenLesen`. Deux appels d'une fonction pure
 *  coûtent moins qu'un second décodeur qui dériverait.
 *
 *  ET RIEN NE SE PERD. L'état de trajet est une VALEUR du magasin, pas un
 *  silence : il part dans `fahrt`, et le miroir
 *  (`zurueckInAlteSchluessel`, ① ci-dessous) le repose tel quel. Sans cela,
 *  réparer la LECTURE aurait effacé la donnée du téléphone à la première
 *  écriture — l'aller-retour doit se refermer (en-tête, l. 17).
 */
export function praesenzBrancheVon(roh) {
  const aw = anwesenLesen(roh);
  const st = aw ? clean(aw.st) : "";
  // Muet, ou un mot qui n'est pas une présence : la case reste `offen` — et
  // `offen` dit « personne n'a encore regardé », ce qui est exactement vrai.
  if (!PRAESENZ_STATUS.includes(st))
    return { status: "offen", grund: null, quelle: null,
      ts: null, name: null, alsText: false };
  return { status: st, grund: aw.grund || null, quelle: null,
    ts: aw.ts || null, name: aw.name || null, alsText: aw.alsText };
}

/** La branche `fahrt` — `null` dès que la case porte une présence ou se tait.
 *  Elle garde `alsText` : l'ancienne forme nue doit repartir nue. */
export function fahrtBrancheVon(roh) {
  const aw = anwesenLesen(roh);
  const st = aw ? clean(aw.st) : "";
  if (!st || PRAESENZ_STATUS.includes(st)) return null;
  return { status: st, grund: aw.grund || null, quelle: null,
    ts: aw.ts || null, name: aw.name || null, alsText: aw.alsText };
}

/**
 *  LA BRANCHE `ist` D'UN ZEITBEFUND, depuis la case brute de `state:ist` —
 *  `null` quand le magasin se tait, et `null` n'est pas `{von:null,bis:null}` :
 *  « pas de relevé » et « un relevé vide » ne se paient pas pareil.
 *
 *  `abgleich` (le `st` du magasin) et `planNetto` (son `plan`) voyagent avec,
 *  pour que le miroir puisse reposer la case SANS rien perdre : ce sont eux
 *  que `istEinsatz` (lib/lohn.js) relit pour décider si la paie prend le réel.
 *
 *  29.09.2026 · Z3 — ELLE SORT DE LA BOUCLE, ET POUR UNE RAISON MESURÉE. La
 *  clôture (`durchfuehrung/abschluss.js`) interroge des lignes qui n'ont pas
 *  toujours de PERSONNE : une ligne sans nom n'a pas d'identité de Zeitbefund
 *  (`zeitbefundId` rend ""), et pourtant ses HEURES existent — elles sont
 *  rangées sous la clé de la CASE, qui, elle, est connue. Lui répondre « je ne
 *  sais pas » parce qu'un nom manque aurait éteint l'Ampel des Ist-Zeiten en
 *  silence, ce que le banc R10 · A5 a attrapé au premier tour.
 */
export function istBrancheVon(roh) {
  if (!roh || typeof roh !== "object") return null;
  return { von: clean(roh.von) || null, bis: clean(roh.bis) || null,
    pause: roh.pause == null ? null : roh.pause,
    abgleich: clean(roh.st) || null, planNetto: roh.plan == null ? null : roh.plan,
    ts: clean(roh.ts) || null, quelle: null, ...(clean(roh.st) === "abgelehnt" && clean(roh.motiv) ? { motiv: clean(roh.motiv) } : {}), ...(roh.geprueft && typeof roh.geprueft === "object" ? { geprueft: roh.geprueft } : {}), ...(roh.meldung && typeof roh.meldung === "object" ? { meldung: roh.meldung } : {}) };   // EXT-20 : la Prüfung du Lohn-Manager et la Meldung du Sakra voyagent avec — le miroir les repose
}

/** Le jour ISO d'un Einsatz dans sa semaine — "" quand la semaine n'a pas de
 *  lundi exploitable (on ne fabrique pas une date sur du vide).
 *
 *  29.09.2026 · Z4 — EXPORTÉE, ET C'EST UNE DÉCISION. L'intégrateur doit
 *  reconstruire les coordonnées d'une case (`sid`, `tag`) à partir de la seule
 *  clé que les écrans d'hier se passent (`e.id`). La recopier dans App.jsx en
 *  ferait une SECONDE autorité sur la forme d'un jour : c'est le n°323, et il
 *  a déjà coûté deux clés pour un seul fait. Une seule règle, deux appelants. */
export function tagVonEinsatz(week, e) {
  const d = week && week.monday ? dayDate(week.monday, e.tag) : null;
  return d ? isoDay(d) : "";
}
const tagVon = tagVonEinsatz;

/** Le `sid` de la Schicht (identité F1) tel que le plan le porte — `null`
 *  quand la cellule n'en a pas encore (semaines écrites avant F1). On ne le
 *  fabrique pas : un identifiant inventé se rangerait et ne retrouverait rien.
 *  Exportée pour la même raison que `tagVonEinsatz` (Z4). */
export function sidVonZelle(week, bi, d) {
  const b = (week && week.blocks && week.blocks[bi]) || null;
  const jour = (b && b.days && b.days[d]) || null;
  return (jour && clean(jour.sid)) || "";
}
const sidVon = sidVonZelle;

// ------------------------------------------------------------
//  LE SENS DE LA LECTURE — UN EINSATZ.
//
//  29.09.2026 · Z3. Cette fonction ÉTAIT le corps de la boucle de
//  `zeitbefundAus`. Elle en sort pour une raison précise : les lecteurs
//  (paie, Nachweis, LNW, Klärung, clôture) ne travaillent PAS par semaine.
//  La paie déplie un MOIS, le Nachweis un mois et un homme, la feuille LNW un
//  seul Einsatz. Leur demander de reconstruire une `week` pour lire une case
//  les aurait poussés à continuer d'indexer `ist[e.id]` à la main — c'est-à-
//  dire à garder la quatrième porte ouverte.
//
//  ELLE N'EST PAS UNE SECONDE COMPOSITION : `zeitbefundAus` l'appelle, les
//  lecteurs l'appellent, et il n'y a qu'un seul endroit où un champ se pose.
//  Deux compositions pour un seul objet divergeraient au premier champ ajouté
//  (doctrine S-072, et c'est exactement ce que l'en-tête de ce fichier dit de
//  `weekEinsaetze`).
// ------------------------------------------------------------
/**
 *  Le Zeitbefund d'UN Einsatz, depuis les magasins qu'on lui donne.
 *
 *  @param e        l'Einsatz déplié (`weekEinsaetze`) — `block`, `tag` (INDEX
 *      de jour), `pi`, `name`, `von`, `bis`, `net`, `status`…
 *  @param weekTag  le tag de la semaine — la première moitié des trois clés.
 *  @param sid      l'identité F1 de la Schicht, "" quand le plan n'en a pas.
 *  @param tagIso   le jour ISO. "" quand il n'est pas connu : la branche
 *      `abwesenheit` vaut alors `null` — « pas mesuré », jamais « aucune ».
 *  @returns {?object} le Zeitbefund, ou `null` si l'Einsatz n'a pas de nom.
 */
export function zeitbefundFuerEinsatz(e, { weekTag = "", sid = "", tagIso = "",
  anwesen = null, ist = null, durchfuehrung = null, conf = null,
  antraege = null, zusatz = null } = {}) {
  if (!e || !e.name) return null;
  const A = anwesen && typeof anwesen === "object" ? anwesen : {};
  const I = ist && typeof ist === "object" ? ist : {};
  const D = durchfuehrung && typeof durchfuehrung === "object" ? durchfuehrung : {};
  const C = conf && typeof conf === "object" ? conf : {};
  const Z = zusatz && typeof zusatz === "object" ? zusatz : {};
  const listeAntraege = Array.isArray(antraege) ? antraege : [];
  const tag = String(tagIso || "").slice(0, 10);

  const zb = leererZeitbefund({
    sid,
    tag,
    person: { name: e.name, maId: null },
    ort: { weekTag, bi: e.block, d: e.tag, pi: e.pi },
  });
  if (!sid && e.zelleSid) { zb.zelleSid = e.zelleSid; zb.wocheSids = e.wocheSids; }   // lib/zelleSid1224.js, clé AUS : jamais posé

  // ① LE PLAN — copie de lecture, jamais réécrite (règle ① de logic.js).
  zb.plan = { von: clean(e.von) || null, bis: clean(e.bis) || null,
    netto: Number(e.net) || 0, funktion: clean(e.funktion) || null,
    baustelle: clean(e.baustelle) || null, kunde: clean(e.kunde) || null,
    status: clean(e.status) || null, ...(clean(e.uhrzeit) ? { uhrzeit: clean(e.uhrzeit) } : {}) };   // `uhrzeit` : la cellule du poste (« … P0 », « ohne Pause ») — la pause du Vorschlag

  // ② LA PROMESSE — `state:conf2`. Elle n'est NI une présence NI un constat :
  //    un homme peut avoir promis et n'être pas venu (durchfuehrung/logic.js,
  //    en-tête). Elle voyage à part, sous son propre nom.
  const cw = wochenEintrag(C, weekTag, e.name, e.maId);   // HF 19.11 (homonym-lesen) : maId d'abord sous A22 ; AUS : C[wKey(weekTag, e.name)]
  const cs = cw && cw.schichten ? cw.schichten[sKey(e)] : null;
  zb.versprechen = cs
    ? { st: clean(cs.st) || null, ts: clean(cs.ts) || null,
      quelle: clean(cs.quelle) || null, grund: clean(cs.grund) || null }
    : null;

  // ③ LA PRÉSENCE — `state:anwesen`. Muet ⇒ `offen`. JAMAIS `anwesend`.
  //
  // LA CLÉ EST `e.id`, ET C'EST LUI QU'ON PREND QUAND IL EST LÀ. L'en-tête de
  // ce fichier le dit déjà (`eKey` = `e.id`, lib/woche.js l. 620) : la
  // recalculer quand l'Einsatz la porte, c'est se donner une SECONDE chance de
  // se tromper de coordonnées pour rien. Elle ne se recalcule donc que pour
  // une ligne reconstruite qui n'a pas d'`id` — le cas des listes de clôture
  // et des bancs, où `block`/`tag`/`pi` sont tout ce qu'on a.
  const k = clean(e.id) || eKey(weekTag, e.block, e.tag, e.pi); const Ak = anwesenGehoertZu(A[k], e) ? A[k] : undefined;   // ANWESEN-1 (21.11) : sous zeitbefund:anwesen_folgt_person_1121, la présence d'une autre personne nommée ne passe pas au nouvel occupant (AUS : A[k])
  //
  //  ET LA MÊME CASE PORTE DEUX CHOSES. `state:anwesen` contient aussi
  //  l'état de DÉPLACEMENT du téléphone (`FAHRT_STATUS`) : il n'entre donc
  //  PAS dans `praesenz` — il part dans `fahrt`, sous son propre nom.
  //  Voir `praesenzBrancheVon` (plus haut) pour ce que ce trou coûtait.
  if (schichtFahrtNachtragAn()) {   // T41 P1 P19 ① (zeit:schicht_fahrt_nachtrag) — AUS : la lecture d'aujourd'hui, inchangée
    zb.praesenz = praesenzBrancheVon(Ak);
    zb.fahrt = fahrtBrancheVon(Ak);
  } else { const A = { [k]: Ak };   // ANWESEN-1 : la case jugée (AUS : la même)
    // AUS : le geste d'aujourd'hui, mot pour mot (le banc befunde-04 le cite).
    const aw = anwesenLesen(A[k]);
    if (aw && aw.st) {
      zb.praesenz = { status: aw.st, grund: aw.grund || null, quelle: null,
        ts: aw.ts || null, name: aw.name || null, alsText: aw.alsText };
    } else {
      zb.praesenz = { status: "offen", grund: null, quelle: null,
        ts: null, name: null, alsText: false };
    }
  }

  // ④ LES HEURES RÉELLES — `state:ist`. `abgleich` (le `st` du magasin) et
  //    `planNetto` (son `plan`) voyagent avec, pour que le miroir puisse
  //    reposer la case SANS rien perdre : ce sont eux que `istEinsatz`
  //    (lib/lohn.js l. 586) relit pour décider si la paie prend le réel.
  zb.ist = istGehoertZu(I[k], e) ? istBrancheVon(I[k]) : null;   // L25 (AUS : toujours vrai)

  // ⑤ LE CONSTAT — `state:durchfuehrung`, la seule des quatre clés qui ait
  //    sa propre forme (`dwKey` → `schichten[dsKey]`).
  const dw = D[dwKey(weekTag, e.name)];
  const ds = dw && dw.schichten ? dw.schichten[dsKey(e)] : null;
  zb.durchfuehrung = ds
    ? { status: clean(ds.st) || "offen", grundId: clean(ds.grundId) || null,
      notiz: clean(ds.notiz) || null, akteur: clean(ds.akteur) || null,
      ts: clean(ds.ts) || null, maId: ds.maId || null, quelle: null }
    : { status: "offen", grundId: null, notiz: null, akteur: null,
      ts: null, maId: null, quelle: null };
  if (zb.durchfuehrung.maId && !zb.person.maId) zb.person.maId = zb.durchfuehrung.maId;

  // ⑥ L'ABSENCE APPROUVÉE qui recouvre ce jour — elle vient des Anträge et
  //    n'est PAS une présence : elle explique pourquoi l'homme n'est pas là.
  zb.abwesenheit = antragFuerTag(listeAntraege, e.name, tag);

  mitZusatz(zb, Z);
  if (zb.abrechnung && homonymAn() && andererMitDemNamen(e.name, zb.abrechnung.maId, clean(e.maId))) { zb.abrechnung = null; zb.abrechnungNurFuerEine = true; }   // le décompte d'un homonyme du même Kasten ; l'écran le dit
  return zb;
}

// ------------------------------------------------------------
//  LE SENS DE LA LECTURE — UNE SEMAINE.
// ------------------------------------------------------------
/**
 *  Recompose les Zeitbefunde d'une semaine depuis les magasins d'aujourd'hui.
 *
 *  @param anwesen        `state:anwesen`       — { [eKey]: {st,grund,ts,name} | "st" }
 *  @param ist            `state:ist`           — { [eKey]: {von,bis,st,ts,plan,pause?} }
 *  @param durchfuehrung  `state:durchfuehrung` — { [dwKey]: { ts, schichten: { [dsKey]: {…} } } }
 *  @param antraege       `state:antraege`      — [ { id, name, typ, von, bis, status } ]
 *  @param conf           `state:conf2`         — { [wKey]: { ts, schichten: { [sKey]: {…} } } }
 *  @param week           la semaine dépliée (lib/woche.js)
 *  @param zusatz         `state:zeitbefunde` — ce que les quatre magasins ne
 *      savent PAS porter : la provenance par valeur et les corrections. Il
 *      n'ajoute aucun fait, il dit d'où viennent ceux qui sont déjà là. Absent,
 *      les provenances restent `null` — et `null` se lit « pas mesuré »,
 *      jamais « personne ».
 *  @returns {object[]} un Zeitbefund par personne et par Schicht, plus un par
 *      JOUR pour les absences approuvées qui ne tombent sur aucune Schicht.
 */
export function zeitbefundAus({ anwesen = null, ist = null, durchfuehrung = null,
  antraege = null, conf = null, week = null, zusatz = null } = {}) {
  if (!week) return [];
  const A = anwesen && typeof anwesen === "object" ? anwesen : {};
  const I = ist && typeof ist === "object" ? ist : {};
  const D = durchfuehrung && typeof durchfuehrung === "object" ? durchfuehrung : {};
  const C = conf && typeof conf === "object" ? conf : {};
  const Z = zusatz && typeof zusatz === "object" ? zusatz : {};
  const listeAntraege = Array.isArray(antraege) ? antraege : [];

  const out = [];
  const gesehen = new Set();          // `${tag}|${namensSchluessel}` déjà couverts
  // 01.10.2026 · clause 311 — UNE LIGNE PAR PERSONNE ET PAR SCHICHT. Une même
  // personne planifiée deux fois sur la même Schicht (deux lignes du Kasten,
  // deux fonctions : mesuré en démonstration, « 300 SAS » et « 200 ARB »)
  // produisait DEUX Zeitbefunde de même identifiant ; React, devant une clé
  // double, garde ou jette une ligne au hasard, et la ligne ne relisait plus
  // son état après une écriture. La présence est UN fait par personne et par
  // Schicht : la première ligne fait foi (comme pour le Lohn, « la première
  // seule »), et la fonction de la seconde reste NOMMÉE sur elle
  // (`weitereFunktionen`) au lieu de disparaître.
  const parId = new Map();

  for (const e of weekEinsaetze(week)) {
    if (!e || !e.name) continue;
    const tag = tagVon(week, e);
    const zb = zeitbefundFuerEinsatz(e, {
      weekTag: week.tag, sid: sidVon(week, e.block, e.tag), tagIso: tag,
      anwesen: A, ist: I, durchfuehrung: D, conf: C, antraege: listeAntraege, zusatz: Z,
    });
    if (!zb) continue;
    const erster = zb.id ? parId.get(zb.id) : null;
    if (erster) {
      const f = clean(e.funktion);
      if (f) erster.weitereFunktionen = [...(erster.weitereFunktionen || []), f];
      if (zb.abrechnungNurFuerEine) erster.abrechnungNurFuerEine = true;   // la ligne fondue est celle d'un homonyme : dit sur la ligne qui reste
      continue;
    }
    if (zb.id) parId.set(zb.id, zb);
    out.push(zb);
    if (tag) gesehen.add(`${tag}|${namensSchluessel(e.name)}`);
  }

  // ------------------------------------------------------------
  //  ET LES ABSENCES SANS SCHICHT. Clause 226 : « par jour pour une absence
  //  sans Schicht ». Un homme en Urlaub n'est pas planifié : aucune des
  //  quatre clés ne porte sa journée, et pourtant elle existe — c'est elle
  //  que la paie compte et que le Nachweis imprime. Sans cette moitié, le
  //  Zeitbefund ne serait qu'une relecture du plan.
  // ------------------------------------------------------------
  for (const t of wochenTage(week)) {
    for (const a of listeAntraege) {
      if (!antragInKraft(a) || !a.name) continue;
      if (!antragDecktTag(a, t)) continue;
      const marke = `${t}|${namensSchluessel(a.name)}`;
      if (gesehen.has(marke)) continue;
      gesehen.add(marke);
      const zb = leererZeitbefund({ tag: t, person: { name: a.name, maId: a.maId || null } });
      zb.abwesenheit = antragEintrag(a, t);
      // Une absence APPROUVÉE est un fait, pas un défaut : la présence vaut
      // `abwesend` et porte le motif que l'Antrag nomme. C'est la seule
      // circonstance où ce fichier pose autre chose que `offen`, et elle
      // repose sur une décision humaine déjà prise.
      zb.praesenz = { status: "abwesend", grund: zb.abwesenheit.art,
        quelle: null, ts: null, name: null, alsText: false };
      mitZusatz(zb, Z);
      out.push(zb);
    }
  }
  return out;
}

/** Les sept jours ISO d'une semaine — [] si elle n'a pas de lundi. */
function wochenTage(week) {
  if (!week || !week.monday) return [];
  const out = [];
  for (let d = 0; d < 7; d++) {
    const x = dayDate(week.monday, d);
    if (x) out.push(isoDay(x));
  }
  return out;
}

const tagVonAntrag = (x) => String(x || "").slice(0, 10);

/** LE SEUL MOT QUI METTE UN ANTRAG EN VIGUEUR. `abwesenheit/logic.js` portait
 *  le même littéral dans quatre filtres (`ABW_IN_KRAFT`, `abwesenheitsListe`,
 *  `krankOhneAU`, `urlaubstageImKrank`) ; un cinquième ici en aurait fait
 *  cinq. Un jour où l'un d'eux aurait accepté « bestaetigt » et pas les
 *  autres, la paie et le bandeau auraient dit deux choses du même homme. */
export const antragInKraft = (a) => abwesenheitInKraft(a);   // 27.10.2026 (R3.2, F8) : une absence archivée n'est plus en vigueur — la règle vit dans abwesenheit/regeln.js

/** Cet Antrag recouvre-t-il CE jour ? Le statut n'est PAS jugé ici : la
 *  question « est-il en vigueur » a son propre nom (`antragInKraft`), et deux
 *  questions dans un seul prédicat ne se refusent plus séparément.
 *  29.09 · Z3 : `abwesenheit/logic.js#periodenStatus` posait la MÊME question
 *  sous une autre forme (« aktiv »). Les deux se rejoignent maintenant ici. */
export const antragDecktTag = (a, t) => {
  if (!a) return false;
  const v = tagVonAntrag(a.von), b = tagVonAntrag(a.bis || a.von);
  const x = String(t || "").slice(0, 10);
  return !!(v && x && v <= x && x <= b);
};


/** Le libellé de la catégorie d'absence — `typ` de l'Antrag, tel quel. Les
 *  deux valeurs possibles sont celles de `ABWESENHEIT_TYPEN`
 *  (abwesenheit/logic.js) : on ne les recopie pas, on les rend. */
function antragEintrag(a, t) {
  return { art: clean(a.typ) || null, von: tagVonAntrag(a.von),
    bis: tagVonAntrag(a.bis || a.von), antragId: a.id || null,
    status: clean(a.status) || null, tag: t };
}

/** r35 · E9 — les Anträge tels que le MITARBEITER les lit (sa part,
 *  `app_state_eigen_lesen`, migration 20261029180600) : le sien ENTIER, celui
 *  d'un collègue réduit à {id, name, maId, von, bis, status} et `typ:
 *  "abwesend"` — le motif (krank, urlaub…) d'un autre ne le regarde pas.
 *  L'écran MA l'applique lui-même, pour que la vue empruntée (`viewAs`, la
 *  Dispo qui lit TOUT) montre exactement ce que montre la session du MA.
 *  Même clé que le serveur : `maId` s'il est posé, sinon le nom. Idempotent. */
export function antraegeMaTeil(antraege, { maId = "", name = "" } = {}) {
  if (!Array.isArray(antraege)) return antraege;
  const id = clean(maId); const schl = name ? namensSchluessel(name) : "";
  return antraege.map((a) => {
    if (!a || typeof a !== "object") return a;
    const aId = clean(a.maId);
    const eigen = aId ? (!!id && aId === id) : (!!schl && namensSchluessel(a.name) === schl);
    if (eigen) return a;
    const r = {};
    for (const k of ["id", "name", "maId", "von", "bis", "status"]) if (a[k] !== undefined) r[k] = a[k];
    return { ...r, typ: "abwesend" };
  });
}

/** L'absence approuvée d'une personne un jour donné — `null` quand le jour
 *  n'est pas connu (on ne répond pas « aucune » à une question qu'on n'a pas
 *  pu poser : [[ein-unbekanntes-als-tatsache-zeigen]]). Exportée pour Z3 : les
 *  lecteurs qui n'ont pas de Schicht sous la main (le bandeau des absences,
 *  la clôture) posent la question par CE nom. */
export function antragFuerTag(antraege, name, tag) {
  if (!tag) return null;
  const schl = namensSchluessel(name);
  for (const a of (antraege || [])) {
    if (!antragInKraft(a)) continue;
    if (namensSchluessel(a.name) !== schl) continue;
    if (!antragDecktTag(a, tag)) continue;
    return antragEintrag(a, tag);
  }
  return null;
}


/** Ce que le sidecar `state:zeitbefunde` ajoute — et RIEN d'autre : les
 *  provenances par valeur, les corrections, la référence au fil de Klärung.
 *  Aucun FAIT ne vient d'ici : si le sidecar prétendait qu'un homme est
 *  présent alors que `state:anwesen` se tait, ce serait deux vérités pour une
 *  journée, exactement ce que l'update 17 supprime. */
/** L'entrée du sidecar d'UN Zeitbefund (identité exacte, sinon le repli sans sid AB-ZB1) — la recherche de `mitZusatz`,
 *  exportée pour la paie (istGilt.js, clé lohn:gilt_case_nach_plan_1119 : la case par le PLAN, pas par l'ort stocké). */
export function zusatzFuerZeitbefund(zb, Z) {
  if (!(zb && zb.id && Z && typeof Z === "object")) return null;
  if (zb.zelleSid) {   // zeitbefund:abrechnung_folgt_schicht_1224 : le décompte suit SA Schicht, pas la place du Kasten
    const z = Z[zeitbefundId({ sid: zb.zelleSid, person: zb.person })];
    if (z && String(z.tag || "") === zb.tag && !(nurTagAbgerechnet(z, Z[zb.id]))) return z;
  }
  const genau = Z[zb.id];
  if (genau && !genau.ort && zb.ort && trotzAbwesenheitAn() && ohneSidAn()) { const z = zusatzOhneSid(zb, Z); return z && !nurTagAbgerechnet(z, genau) ? z : genau; }   // l'entrée d'une absence du jour ne cache plus le décompte de l'Einsatz
  return genau || (ohneSidAn() ? zusatzOhneSid(zb, Z) : null);
}
/** Le décompte est sur l'entrée du JOUR et la Schicht n'en a jamais eu (une présence, une note) : l'entrée du jour commande, comme aujourd'hui. */
const nurTagAbgerechnet = (z, tag) => !!(tag && !tag.ort && abrechnungVon(tag) && !abrechnungsEintraege(z.korrekturen).length);
function mitZusatz(zb, Z) {
  const z = zusatzFuerZeitbefund(zb, Z);   // AB-ZB1 (AUS) : l'Einsatz de la paie n'a pas de sid
  if (!z || typeof z !== "object") return zb;
  const q = z.quellen && typeof z.quellen === "object" ? z.quellen : null;
  if (q) {
    if (q.praesenz) zb.praesenz.quelle = quelleVon(q.praesenz);
    if (q.ist && zb.ist) zb.ist.quelle = quelleVon(q.ist);
    if (q.durchfuehrung) zb.durchfuehrung.quelle = quelleVon(q.durchfuehrung);
    if (q.abwesenheit && zb.abwesenheit) zb.abwesenheit.quelle = quelleVon(q.abwesenheit);
  }
  zb.korrekturen = Array.isArray(z.korrekturen) ? z.korrekturen : [];
  // 30.09.2026 · UPDATE 16 (clauses 222 et 223) — LE DÉCOMPTE, À CÔTÉ DE LA
  // PROPOSITION ET JAMAIS À SA PLACE. `zb.ist` reste ce que le terrain a
  // saisi, `zb.plan` reste le plan ; le décompte du Lohn-Manager voyage sous
  // son propre nom, et `null` veut dire qu'il n'a rien décompté ce jour-là.
  // Il est DÉRIVÉ de la liste des corrections, pas stocké deux fois : une
  // seconde copie aurait divergé au premier retour en arrière.
  zb.abrechnung = abrechnungVon(zb);
  zb.klaerungRef = z.klaerungRef || null;
  if (z.person && z.person.maId && !zb.person.maId) zb.person.maId = z.person.maId;
  return zb;
}

// ------------------------------------------------------------
//  LE SENS DE L'ÉCRITURE — LE MIROIR.
// ------------------------------------------------------------
/**
 *  Les écritures miroir d'UN Zeitbefund, case par case.
 *
 *  Chaque branche vaut `null` quand le magasin correspondant n'a RIEN à dire
 *  de ce Befund — et `null` n'est pas `{}` : le repository sait donc qu'il ne
 *  doit pas toucher la case, au lieu d'y écrire un objet vide qui effacerait
 *  ce qu'un autre écran vient d'y mettre.
 *
 *  Un Zeitbefund de JOUR (absence sans Schicht) n'a pas d'`ort` : aucune des
 *  trois clés ne sait où le ranger, et les trois branches valent `null`. C'est
 *  exact et c'est dit — sa place est le sidecar et les Anträge, pas ici.
 *
 *  @returns {{anwesen:?object, ist:?object, durchfuehrung:?object}}
 */
export function zurueckInAlteSchluessel(zb) {
  const leer = { anwesen: null, ist: null, durchfuehrung: null };
  if (!zb || !zb.ort || zb.ort.weekTag == null || zb.ort.bi == null
    || zb.ort.d == null || zb.ort.pi == null) return leer;
  const k = eKey(zb.ort.weekTag, zb.ort.bi, zb.ort.d, zb.ort.pi);
  const name = clean(zb.person && zb.person.name);

  // ① LA PRÉSENCE. `offen` n'est pas une valeur du magasin : c'est son
  //    SILENCE. On rend donc `wert: null`, qui veut dire « retire la case » —
  //    et surtout pas la chaîne « offen », que `praesenzVergleich` lirait
  //    comme un statut inconnu.
  //
  //    14.10.2026 · LAUF 4 · D1 — ET L'ÉTAT DE TRAJET REPART TEL QUEL. Il
  //    vit dans la MÊME case que la présence, et il n'est pas un silence :
  //    c'est une valeur que le téléphone a écrite. Le rendre `null` parce
  //    que `praesenz` vaut `offen` l'aurait EFFACÉ au premier aller-retour —
  //    une correction de lecture qui détruit la donnée n'est pas une
  //    correction. Les deux branches ne peuvent pas être pleines en même
  //    temps : une case, une valeur, et c'est l'adaptateur qui les sépare.
  const p = zb.praesenz || null;
  const f = zb.fahrt || null;
  const alteForm = (v) => (v.alsText
    ? v.status
    : { st: v.status, ...(v.grund ? { grund: v.grund } : {}),
      ...(v.ts ? { ts: v.ts } : {}), ...(v.name || name ? { name: v.name || name } : {}) });
  const anwesenWert = p && p.status !== "offen"
    ? alteForm(p)
    : (f && clean(f.status) ? alteForm(f) : null);
  const anwesen = { schluessel: k, wert: anwesenWert };

  // ② LES HEURES RÉELLES. `abgleich` et `planNetto` repartent tels qu'ils sont
  //    venus : ce sont eux que la paie relit (`istEinsatz`, lib/lohn.js).
  const i = zb.ist || null;
  // 16.10.2026 (BUGS-947 S205-8) — `wert: null` EFFACE LA CASE. Un `ist` qui
  // porte un `abgleich`, un `planNetto` ou une `pause` mais pas d'horaire
  // repartait donc en « retire la case », et le marqueur rangé là — celui que
  // `istEinsatz` relit pour la paie — disparaissait. Aucune heure n'est
  // perdue (une entrée sans von/bis n'en porte pas), mais une décision l'est.
  // On n'efface que quand il n'y a VRAIMENT rien à ranger.
  const istLeer = !i || (!i.von && !i.bis && !i.abgleich
    && i.planNetto == null && i.pause == null);
  const ist = istLeer
    ? { schluessel: k, wert: null }
    : { schluessel: k, wert: {
      ...(i.von ? { von: i.von } : {}), ...(i.bis ? { bis: i.bis } : {}),
      ...(i.abgleich ? { st: i.abgleich } : {}),
      ...(i.ts ? { ts: i.ts } : {}),
      ...(i.planNetto == null ? {} : { plan: i.planNetto }),
      ...(i.pause == null ? {} : { pause: i.pause }), ...(i.geprueft ? { geprueft: i.geprueft } : {}), ...(i.meldung ? { meldung: i.meldung } : {}) } };

  // ③ LE CONSTAT. Sa clé a sa propre forme, et le magasin ne range RIEN pour
  //    un `offen` (durchfuehrung/repository.js l. 263 : `delete schichten[…]`).
  const d = zb.durchfuehrung || null;
  const ort = { block: zb.ort.bi, tag: zb.ort.d, pi: zb.ort.pi };
  const durchfuehrung = {
    schluessel: dwKey(zb.ort.weekTag, name),
    schichtSchluessel: dsKey(ort),
    wert: !d || d.status === "offen" ? null : {
      st: d.status,
      ...(d.ts ? { ts: d.ts } : {}),
      ...(d.akteur ? { akteur: d.akteur } : {}),
      grundId: d.grundId || "",
      notiz: d.notiz || "",
      maId: d.maId || null,
    },
  };
  return { anwesen, ist, durchfuehrung };
}

/** Le Zeitbefund d'une personne et d'une Schicht dans une liste — par son
 *  identité (F1), jamais par position. */
export function zeitbefundFinden(liste, { sid = "", tag = "", person = null } = {}) {
  const id = zeitbefundId({ sid, tag, person });
  if (!id) return null;
  return (liste || []).find((z) => z && z.id === id) || null;
}
// ============================================================
//  12.11.2026 · M1.ba-03b · L25 (audit M2 docs/AUDIT-1111/lohn.md, MAJEURE ; ancien BUGS-947 L16 A.2/LL480 = S6) —
//  interrupteur AUS `zeitbefund:ist_folgt_person`. Le relevé Ist est rangé sous l'id POSITIONNEL de la case
//  (lib/woche.js:827) : une case réattribuée rendait le relevé de l'ancien occupant au nouveau (payé 660 min au lieu
//  de 480). AN : un relevé qui porte un maId/name (saveIst les écrit) n'est rendu qu'à cette personne ; un relevé
//  sans nom (ancien) reste lu comme avant. Patch d'A.l-audit-lohn (docs/AUDIT-1111/a-l-audit-lohn-L25-zeitbefund.patch
//  sur a/l-audit-lohn-1111), posé ici derrière l'interrupteur. Fiche docs/schalter/zeitbefund-ba03-l25.md.
// ============================================================
export const IST_FOLGT_PERSON_SCHALTER = "zeitbefund:ist_folgt_person";
const istFolgtPersonAn = () => { try { return zbSchalterAn(IST_FOLGT_PERSON_SCHALTER) === true; } catch { return false; } };
export function istGehoertZu(roh, e) {
  if (!istFolgtPersonAn()) return true;
  if (!roh || typeof roh !== "object" || !e) return true;
  if (roh.maId != null && roh.maId !== "" && e.maId != null && e.maId !== "") return String(roh.maId) === String(e.maId);
  if (clean(roh.name)) return gleicherName(roh.name, e.name);
  return true;
}
// ============================================================
//  12.11.2026 · M1.ba-03b · AB-ZB1 (geste terrain, banc local) — interrupteur AUS `zeitbefund:abrechnung_ohne_sid`.
//  LE DÉCOMPTE DU LOHN-MANAGER N'ATTEIGNAIT PAS LE LOHN-MONAT. La Zeiterfassung range le décompte sous l'identité
//  `s:<sid>|p:<personne>` (la cellule porte son sid) ; l'Einsatz que la paie lit (`lib/woche.js#weekEinsaetze`) ne
//  porte PAS le sid (woche.js « F1 — le sid de la cellule ne voyage pas avec l'Einsatz »), donc son identité est
//  `t:<jour>|p:<personne>` et la ligne du sidecar n'était jamais trouvée : 10 h décomptées, la paie restait à
//  10:57. AN : à défaut de l'identité exacte, la ligne du sidecar du MÊME jour, de la MÊME personne et de la MÊME
//  case (weekTag, bloc, jour) — et seulement si elle est UNIQUE. Fiche docs/schalter/zeitbefund-ba03-abzb1.md.
// ============================================================
export const ABRECHNUNG_OHNE_SID_SCHALTER = "zeitbefund:abrechnung_ohne_sid";
const ohneSidAn = () => { try { return zbSchalterAn(ABRECHNUNG_OHNE_SID_SCHALTER) === true; } catch { return false; } };
/** Clé AUS (fiche docs/schalter/zeitbefund-abrechnung-trotz-abwesenheit-1224.md) : une absence du même jour, même reprise, laisse une
 *  entrée `t:<jour>|p:<nom>` sans `ort` ; la paie la trouvait en premier et perdait le décompte. */
export const TROTZ_ABWESENHEIT_SCHALTER = "zeitbefund:abrechnung_trotz_abwesenheit_1224";
const trotzAbwesenheitAn = () => { try { return zbSchalterAn(TROTZ_ABWESENHEIT_SCHALTER) === true; } catch { return false; } };
export function zusatzOhneSid(zb, Z) {
  if (!zb || !zb.id || !/^t:/.test(zb.id) || !Z || typeof Z !== "object") return null;
  const p = namensSchluessel((zb.person && zb.person.name) || ""); const o = zb.ort || {};
  if (!p || !zb.tag) return null;
  const fremd = (z) => !!(zb.wocheSids && z.sid && z.sid !== zb.zelleSid && zb.wocheSids.has(z.sid));   // l'entrée d'une AUTRE Schicht encore au plan
  const treffer = Object.values(Z).filter((z) => z && typeof z === "object" && String(z.tag || "") === zb.tag && !fremd(z)
    && namensSchluessel((z.person && z.person.name) || "") === p && z.ort
    && String(z.ort.weekTag || "") === String(o.weekTag || "") && Number(z.ort.bi) === Number(o.bi) && Number(z.ort.d) === Number(o.d));
  return treffer.length === 1 ? treffer[0] : null;
}
/** Clé AUS (fiche docs/schalter/zeitbefund-abrechnung-homonym-1224.md) : un décompte nomme la fiche (`maId`) de sa case ; un homonyme
 *  du même Kasten ne le reçoit plus. */
export const HOMONYM_SCHALTER = "zeitbefund:abrechnung_homonym_1224";
export const homonymAn = () => { try { return zbSchalterAn(HOMONYM_SCHALTER) === true; } catch { return false; } };
/** Deux fiches connues, différentes, qui portent CE nom ? Une maId sans fiche (recréée, fusionnée) ne prouve rien : le nom décide. */
function andererMitDemNamen(name, a, b) {
  if (!a || !b || a === b || !fichenBekannt()) return false;
  const ids = fichenMitNamen(fichenBekannt(), name); return ids.includes(a) && ids.includes(b);
}
/** ANWESEN-1 (21.11.2026, OUI M3) — même forme que `istGehoertZu`, pour `state:anwesen` : interrupteur AUS
 *  `zeitbefund:anwesen_folgt_person_1121` (fiche docs/schalter/zeitbefund-anwesen-folgt-person-1121.md). AN : une entrée qui
 *  nomme une personne (maId, sinon nom — melden et qualifizieren écrivent le nom) n'est rendue qu'à elle ; une entrée sans
 *  nom (ancienne, chaîne nue) reste lue comme avant. */
export const ANWESEN_FOLGT_PERSON_SCHALTER = "zeitbefund:anwesen_folgt_person_1121";
const anwesenFolgtPersonAn = () => { try { return zbSchalterAn(ANWESEN_FOLGT_PERSON_SCHALTER) === true; } catch { return false; } };
export function anwesenGehoertZu(roh, e) {
  if (!anwesenFolgtPersonAn()) return true;
  if (!roh || typeof roh !== "object" || !e) return true;
  if (roh.maId != null && roh.maId !== "" && e.maId != null && e.maId !== "") return String(roh.maId) === String(e.maId);
  if (clean(roh.name)) return gleicherName(roh.name, e.name);
  return true;
}
