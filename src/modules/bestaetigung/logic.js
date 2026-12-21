// ============================================================
//  Bestätigung tri-état versionnée — logique pure (PLAN-V2 §2.2,
//  cahier §3). Fonctions testables sans React.
//
//  Modèle (superset RÉTROCOMPATIBLE de state:conf v1) :
//    state:conf  (v1, INCHANGÉ) : { "TAG_Name": "iso" | "iso|whatsapp" }
//        → une entrée = « Woche bestätigt » (projection semaine, la
//          source que lisent Cockpit / WhatsAppExport / Wochen-Abschluss).
//    state:conf2 (extension, clé À PART — aucun lecteur v1 ne la voit) :
//        { "TAG_Name": { ts, schichten: { "b0:t2:p1": {
//            st: 'bestaetigt'|'abgelehnt'|'pendeln',
//            ts: iso, quelle: 'app'|'whatsapp',
//            grund?: string,                  // motif optionnel du refus
//            v?: fingerprint, snap?: {d,u,b,t,f} // version confirmée (règle verte)
//        } } } }
//
//  Règle verte (P1) : « bestätigt » ne vaut qu'à la VERSION COURANTE du
//  Schicht. En KV la « version » est un fingerprint (datum|uhrzeit|ort|
//  treffpunkt|funktion) ; côté tables c'est schichten.version (comparée par
//  le backend). Divergence → statut dérivé 'geaendert' (orange, neu
//  bestätigen). §3.4 : la divergence se juge par `gleicherFingerprint`, qui
//  normalise avant de comparer — une virgule corrigée n'est pas un
//  changement de Schicht, un changement de fonction en est un.
// ============================================================
import { dayDate, berlinTag, berlinTagPlus, berlinInstant } from "../../lib/dates.js"; import { zellEintrag, mitFicheEintrag } from "./zellnameFiche.js";   // CONF2-2 (21.11) ; M9 (01.12) F4 e2 : + berlinTag, berlinTagPlus, berlinInstant (hier : dayDate seul)
import { parseHM, splitUhrzeit, gleicherName, namensSchluessel } from "../../lib/format.js";
import { weekEinsaetze, schnappschuss, fingerprint, gleicherFingerprint, normZeit } from "../../lib/woche.js"; import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { bestaetigungErneutNoetig, bestaetigungDeckt } from "./versionierung.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // M9 (01.12) F4 : + schalterAn (hier : sans)
import { nurIchAn, meineId } from "../maHeute/nurIch1219.js";   // I157d (19.12) : ma:sicht_nur_ich_1219 (une seule clé, une seule fonction) ; AUS = rien
import { wochenEintrag, wochenEintragSchluessel, a22LesenAn, wochenEintragFusion } from "../../lib/wochenEintrag.js";   // HF 19.11 (homonym-lesen) : l'entrée d'une semaine se lit maId d'abord sous A22 ; AUS : conf2[wKey(tag, nom)], comme hier
import { kopieVon, hatKopieInWoche, inhaltGleich, personInhalt } from "../../lib/planKopie.js"; import { planAm } from "../../lib/schichtStand.js";   // PLAN-MINEURS 07.11 · m1 PS-02

// ============================================================
//  21.08 · DÉFAUT n°323 — LA CLÉ DE SEMAINE PORTAIT LE NOM BRUT.
//
//  Mesuré en production sur `T14-MA-B` (id 3r9br6e), vue MITARBEITER,
//  vendredi 21.08, Baustelle `P-RETEST192-SAKRA` : avec une espace finale au
//  nom des Stammdaten, le bandeau « ⚠ Diese Schicht kam NACH deiner
//  Bestätigung dazu : Fr 07:00-15:00 · P-RETEST192-SAKRA (bestätigt am
//  16.08.) » DISPARAISSAIT — l'homme voyait une Schicht rouge sans la
//  moindre explication, et le §3.4 exige précisément qu'elle se voie « des
//  deux côtés ».
//
//  `state:conf2` (version 43) porte pourtant la couverture, proprement rangée
//  sous `17.08-23.08.26_T14-MA-B` avec `gedeckt.am = 2026-08-16T12:40:21.874Z`.
//  Famille (ii) — une valeur que personne ne relit : elle est là, écrite
//  juste, et la clé demandée ne l'atteint plus.
//
//  Le n°320 avait déjà élargi `zaehlende` par `gleicherName` — CINQ LIGNES
//  PLUS HAUT dans la même fonction. Ce que `gleicherName` ne peut pas faire,
//  le n°321 l'avait nommé : « une moitié de l'application ne COMPARE pas les
//  noms, elle s'en sert comme CLÉ ». `wKey` était de cette moitié-là.
//
//  Sémantique inchangée : `namensSchluessel` est `clean`. Pour tout nom sans
//  espace surnuméraire — c'est-à-dire les cinq clés de la production — la
//  clé produite est OCTET POUR OCTET la même. Aucune donnée à migrer ; seul
//  s'élargit ce que la clé sait retrouver.
// ============================================================
export const wKey = (tag, name) => `${tag}_${namensSchluessel(name)}`;
/** Clé stable d'un Einsatz dans conf2 (block/tag/pers — même identité que e.id). */
export const sKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

// ------------------------------------------------------------
//  Version KV : snapshot + fingerprint (date / heure / lieu)
//  Le couple vit désormais dans lib/woche.js — le Bestätigungs-Tor (la porte
//  « sans confirmation, rien ne remonte ») doit vérifier la règle verte au
//  même endroit que le flatten, sans cycle d'import. Ré-exporté ici : l'API
//  de ce module ne bouge pas.
// ------------------------------------------------------------
export { schnappschuss, fingerprint } from "../../lib/woche.js";
export const fingerprintVon = (e, monday) => fingerprint(schnappschuss(e, monday));

// ------------------------------------------------------------
//  Fin de Schicht : après elle, le MA ne se confirme plus lui-même
//  (cahier §2 : « Seul l'Einsatzleiter peut effectuer une confirmation
//  rétroactive manuelle »).
// ------------------------------------------------------------
export function schichtEnde(e, monday) {
  const d = monday ? dayDate(monday, e.tag) : null;
  const a = parseHM(e.von || ""), b = parseHM(e.bis || "");
  if (!d || b == null) return null;
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S096-8 — UNE FIN DE SCHICHT EST UNE HEURE DE
  //  PENDULE, PAS UNE DURÉE EN MILLISECONDES.
  //
  //  `d.getTime() + b * 60000` ajoute du temps RÉEL au début du jour. Les deux
  //  jours de l'année où l'heure change, ce jour-là ne dure pas 24 h : une
  //  Schicht qui finit à 06:00 tombait à 07:00 en mars et à 05:00 en octobre.
  //  C'est `selbstAntwortErlaubt` qui lit cette heure — donc, ces deux jours,
  //  une heure pendant laquelle un Mitarbeiter pouvait encore répondre alors
  //  qu'il ne devait plus, ou l'inverse. Le même décalage frappait le
  //  franchissement de minuit (+86 400 000 ms).
  //
  //  On avance donc sur le CALENDRIER local : `setMinutes` et `setDate`
  //  normalisent l'heure d'été d'eux-mêmes. Le point de départ reste
  //  exactement celui d'avant (l'heure du jour que `dayDate` rend), pour que
  //  rien ne bouge les 363 autres jours.
  // ------------------------------------------------------------
  const en = new Date(d);
  en.setMinutes(en.getMinutes() + b);
  if (a != null && b <= a) en.setDate(en.getDate() + 1); // franchit minuit
  return en;
}
/** Le MA peut-il encore répondre LUI-MÊME ? (la saisie Dispo/Einsatzleiter
 *  — retours WhatsApp, board Unbestätigt — n'est jamais limitée ici). */
export function selbstAntwortErlaubt(e, monday, now = new Date()) {
  const en = f4SchichtOhneEndeAn() ? (monday && Number.isFinite(Number(e.tag)) ? f4SchichtEndeWieServer(berlinTagPlus(berlinTag(monday), Number(e.tag)), f4UhrzeitText(e)) : null) : schichtEnde(e, monday);   // M9 (01.12) F4 e1+e2 : sous la clé, la fin lue et datée comme conf2_schicht_ende_plan — les deux premiers H:MM n'importe où dans l'Uhrzeit, jour et heure de Berlin, sans heure lisible jour + 2 à 00:00 Berlin (hier : schichtEnde seul → « jamais finie » sans heure ; lot F4 : J+2 à 00:00 LOCAL, et « 7:00 bis 15:00 » non lu)
  return !en || now <= en;
}

// ------------------------------------------------------------
//  02.09.2026 — décision de Proprietaire, les 245 : LE MÊME JUGE À LA PORTE DE LA
//  SEMAINE.
//
//  Ce que cela remplace : « la règle rétroactive du §3.4 vit UNIQUEMENT dans
//  le hook React (`faelligeVon`, hooks.js:68) » — la porte de la semaine
//  (`wocheBestaetigen.pruefen`, befehle.js) ne vérifiait que « la liste est
//  elle vide ». Une règle qui ne vit que dans un écran n'est pas une règle :
//  c'est une habitude de cet écran, et la fenêtre mordait même par lui (une
//  liste `faellige` calculée à 14:59 et postée à 15:01 passait sans un mot).
//  La porte ne voit pas les Einsätze — elle voit les `{ schichtKey, snap }`
//  qu'elle s'apprête à signer : la fin de Schicht se relit du SNAPSHOT, avec
//  la même arithmétique, pour qu'il n'y ait pas un second juge.
// ------------------------------------------------------------
/** Fin de Schicht relue depuis le snapshot écrit (`d` = jour absolu ISO,
 *  `u` = « 07:00-15:00 »). Même arithmétique que `schichtEnde`, y compris le
 *  passage de minuit ; sans jour ou sans heure lisible : null (aucun verdict). */
export function schichtEndeAusSnap(snap) {
  if (!snap || !snap.d) return null;
  const [von, bis] = splitUhrzeit(snap.u || "");
  return schichtEnde({ tag: 0, von, bis }, `${snap.d}T00:00:00`);
}
/** `selbstAntwortErlaubt` pour un snapshot : la porte « Ganze Woche » ne
 *  reçoit pas les Einsätze, elle reçoit `{ schichtKey, snap }`. */
export function selbstAntwortErlaubtAusSnap(snap, now = new Date()) {
  const en = f4SchichtOhneEndeAn() ? (snap && snap.d ? f4SchichtEndeWieServer(snap.d, snap.u) : null) : schichtEndeAusSnap(snap);   // M9 (01.12) F4 e1+e2 : le même juge par snapshot, jour snap.d de Berlin (hier : schichtEndeAusSnap seul ; lot F4 : J+2 LOCAL et lecture ^HH:MM-HH:MM)
  return !en || now <= en;
}
/** Les entrées d'une confirmation de semaine que le Mitarbeiter n'a plus le
 *  droit de signer lui-même (Schicht terminée). Vide = rien de rétroactif. */
export const rueckwirkendeFaellige = (faellige, now = new Date()) =>
  (faellige || []).filter((f) => !selbstAntwortErlaubtAusSnap(f && f.snap, now));
/** Le texte du §3.4, un seul exemplaire pour les deux portes (unitaire et
 *  semaine) : allemand, sans tt() — comme la porte unitaire depuis toujours. */
export const RUECKWIRKEND_TEXT =
  "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";

/** Liste ce qui a changé entre la version confirmée et l'actuelle —
 *  alimente le bandeau « Geändert — bitte neu bestätigen ».
 *  §3.4 : la liste vient de `bestaetigungErneutNoetig`, seul juge de ce qui
 *  compte. Deux calculs pour une même question donneraient un bandeau qui
 *  liste un changement là où la porte n'en voit aucun. */
export function vergleicheSchnappschuss(alt, neu) {
  if (!alt || !neu) return [];
  const gruende = bestaetigungErneutNoetig({ alt, neu }).gruende;
  // Quand la Baustelle change, le Treffpunkt change avec elle : le dire deux
  // fois noie l'information qui compte.
  const ortNeu = gruende.some((g) => g.feld === "b");
  return gruende.filter((g) => !(ortNeu && g.feld === "t"))
    .map((g) => ({ feld: g.wort, alt: g.alt, neu: g.neu }));
}

// ------------------------------------------------------------
//  Rétrocompat : l'ANCIEN format state:conf reste lisible tel quel
// ------------------------------------------------------------
/** "iso" | "iso|whatsapp" → { st:'bestaetigt', ts, v:null } (sans version :
 *  comportement v1 exact, pas de détection de changement). */
export function leseLegacyConf(val) {
  if (!val || typeof val !== "string") return null;
  const [ts, quelle] = val.split("|");
  return { st: "bestaetigt", ts: ts || "", v: null, snap: null, quelle: quelle || "app" };
}

// ------------------------------------------------------------
//  Résolution du statut d'UN Einsatz
// ------------------------------------------------------------
/** Fusionne l'entrée v1 (semaine entière) et l'entrée tri-état (par Schicht).
 *  L'horodatage le plus récent fait foi ; un marquage v1 (dispo/WhatsApp)
 *  postérieur à un refus le supplante — et inversement. */
export function statusFuer(e, monday, legacyVal, eintrag, hatConf2Woche = false) {
  const legacy = leseLegacyConf(legacyVal);
  // Cahier §2 : « Une ancienne confirmation ne doit jamais confirmer
  // automatiquement les futures planifications. » Si la semaine possède une
  // entrée tri-état et que CETTE Schicht n'y figure pas, elle a été ajoutée
  // APRÈS — l'entrée v1 « semaine entière » ne la couvre pas : elle repart
  // à « offen », à confirmer séparément.
  if (!eintrag && legacy && hatConf2Woche) return { st: "offen", ts: null, neuNachBestaetigung: true };
  let E = eintrag || null;
  if (!E) E = legacy;
  // Last-write-wins SYMÉTRIQUE (Wortlaut 18.07 : la dernière décision gagne,
  // quelle que soit la source) : l'entrée à l'horodatage le plus récent fait foi.
  else if (legacy && String(legacy.ts || "") > String(E.ts || "")) E = legacy;
  if (!E) return { st: "offen", ts: null };
  // Test final 09.08 · S-005 — LA CONFIRMATION VERSIONNÉE ÉTAIT DÉSARMÉE PAR
  // LA PROJECTION DE SA PROPRE DÉCISION.
  //
  // Un marquage v1 (`state:conf`) est une marque de SEMAINE : il ne porte
  // aucune empreinte (`leseLegacyConf` rend v:null, snap:null). Or chaque
  // confirmation écrit d'abord l'entrée tri-état, PUIS sa projection v1 — une
  // demi-seconde plus tard, donc avec un horodatage plus récent. Le
  // last-write-wins choisissait donc systématiquement l'entrée sans empreinte,
  // et le contrôle « la Schicht a-t-elle bougé depuis ? » ne s'exécutait
  // jamais : on pouvait déplacer une Schicht de 20:00 à 22:00, tout le monde
  // restait vert et les heures continuaient de compter.
  //
  // Le LWW garde tout son sens quand les deux sources disent des choses
  // DIFFÉRENTES. Quand elles disent la même — bestätigt et bestätigt — il n'y
  // a pas de conflit de décision : seule l'une des deux sait à quelle version
  // elle se rapporte. On lui emprunte donc son empreinte.
  if (E !== eintrag && eintrag && E.st === "bestaetigt" && eintrag.st === "bestaetigt"
    && E.v == null && eintrag.v != null)
    E = { ...E, v: eintrag.v, snap: eintrag.snap, aktuelleVersion: eintrag.aktuelleVersion };

  if (E.st === "bestaetigt") {
    // Règle verte : bestätigt vaut à la version confirmée.
    if (E.aktuelleVersion != null && E.v != null && !gleicherFingerprint(E.v, E.aktuelleVersion))
      return { ...E, st: "geaendert", aenderungen: E.aenderungen || [] };
    if (E.v != null && E.snap) {
      const neu = schnappschuss(e, monday);
      if (!gleicherFingerprint(fingerprint(neu), E.v))
        return { ...E, st: "geaendert", aenderungen: vergleicheSchnappschuss(E.snap, neu) };
    }
    // R34 · B5 (réponse du propriétaire, 27.10) — l'ordre du 22.10 tient : une
    // heure changée ne périme pas la confirmation. Mais elle se VOIT : le
    // statut reste « bestätigt » et porte l'heure confirmée, que l'écran du
    // Mitarbeiter et le Wochenboard marquent « Uhrzeit geändert ».
    const uAlt = E.snap && E.snap.u;
    if (uAlt && normZeit(uAlt) !== normZeit(e && e.uhrzeit))
      return { ...E, st: "bestaetigt", uhrzeitAlt: uAlt, uhrzeitNeu: (e && e.uhrzeit) || "" };
    return { ...E, st: "bestaetigt" };
  }
  // ------------------------------------------------------------
  //  07.11.2026 · PS-02 (audit plan-schicht) — UN REFUS VAUT POUR LA VERSION
  //  REFUSÉE. Le refus (et le « pendeln ») porte désormais l'empreinte de la
  //  Schicht qu'il refuse (kv.antwort). Si la Dispo la modifie ensuite, c'est
  //  une NOUVELLE proposition (Wortlaut 558 ③ « ajoutées ou modifiées ») :
  //  elle repart « offen » — demandée, renvoyée par « Plan senden », cloche.
  //  Ici l'HEURE compte aussi : l'ordre du 22.10 (clause 553 et suivantes,
  //  « ce qui a été bestätigt reste bestätigt ») protège une confirmation ;
  //  un refus « zu früh » suivi d'un nouvel horaire est justement la question
  //  à reposer. Un refus ancien sans empreinte reste un refus (on ne
  //  re-sollicite pas un homme sur une version qu'on ne sait pas comparer).
  // ------------------------------------------------------------
  if ((E.st === "abgelehnt" || E.st === "pendeln") && E === eintrag && E.v != null && E.snap) {
    const neu = schnappschuss(e, monday);
    if (!gleicherFingerprint(fingerprint(neu), E.v) || normZeit(E.snap.u || "") !== normZeit(neu.u || ""))
      return { st: "offen", ts: null, neueVersion: true, vorher: E.st, vorherTs: E.ts || null,
        vorherGrund: E.grund || null, aenderungen: vergleicheSchnappschuss(E.snap, neu) };
  }
  return E; // pendeln / abgelehnt (avec grund éventuel)
}

/** Statuts de TOUTE la semaine : Map e.id → statut résolu.
 *  Les Einsätze non zählenden (storniert / Ausfall) sont exclus — pas de
 *  Bestätigung possible (aligné sur la RPC qui refuse un Schicht storniert). */
export function wochenStatus(week, conf, conf2) {
  const map = new Map();
  if (!week) return map;
  const a22 = a22LesenAn();   // HF 19.11 (homonym-lesen) : lu une fois par semaine, pas par Schicht
  for (const e of weekEinsaetze(week)) {
    // `unbestaetigt` (porte de confirmation) : la Schicht ne compte pas ENCORE,
    // mais elle doit rester dans la liste — c'est ici qu'on la confirme.
    if (!e.wirk.zaehlt && !e.unbestaetigt) continue;
    const wk = conf2 && (a22 ? mitFicheEintrag(wochenEintragFusion(conf2, week.tag, e.name, e.maId, a22), conf2, week.tag, e.name, e.maId) : zellEintrag(conf2, week.tag, e.name, e.maId));   // HF 19.11 : la clé par maId (A22) se lit aussi · CONF2-2 (21.11) : AUS = conf2[wKey(cellule)] ; AN : + l'entrée écrite sous la fiche pour cette cellule
    const proSchicht = (wk && wk.schichten) || {};
    // clé exacte (kv, avec pers) puis clé sans pers (backend tables, P3)
    const eintrag = proSchicht[sKey(e)] || proSchicht[`b${e.block}:t${e.tag}`] || null;
    let st = statusFuer(e, week.monday, conf && wochenEintrag(conf, week.tag, e.name, e.maId, a22), eintrag,
      Object.keys(proSchicht).length > 0);
    if (st && st === eintrag && altesNeinNeuGefragt(week, e, eintrag))
      st = { st: "offen", ts: null, neueVersion: true, vorher: eintrag.st, vorherTs: eintrag.ts || null,
        vorherGrund: eintrag.grund || null, aenderungen: [] };
    map.set(e.id, st);
  }
  return map;
}

// ------------------------------------------------------------
//  07.11.2026 · PLAN-MINEURS — m1 de PS-02 (C.aud-plan) : un refus (ou un
//  pendeln) ANCIEN, écrit sans empreinte, restait un refus même quand la Dispo
//  avait changé la Schicht depuis — la nouvelle proposition ne partait jamais
//  (planSenden filtre les refus). Il repart « offen » quand on PROUVE une
//  nouvelle proposition pour CET homme (juge par personne, lib/planKopie.js) :
//   · une copie envoyée APRÈS son refus (elle ne part qu'à qui n'est plus
//     « abgelehnt ») ;
//   · ou sa case a changé depuis la copie qu'il avait reçue et refusée ;
//   · sans copie (envoi d'avant le hotfix) : la date du planificateur
//     (`stand`, planAm) postérieure au refus — la piste de C.
//  Un refus avec empreinte suit la règle de PS-02 ci-dessus (statusFuer).
// ------------------------------------------------------------
function altesNeinNeuGefragt(week, e, E) {
  if (!E || (E.st !== "abgelehnt" && E.st !== "pendeln") || (E.v != null && E.snap) || !E.ts) return false;
  const b = (week.blocks || [])[e.block];
  const D = b && (b.days || [])[e.tag];
  if (!D) return false;
  const k = namensSchluessel(e.name);
  const kopie = kopieVon(D, k);
  if (kopie) {
    if (kopie.am > E.ts) return true;
    return !inhaltGleich(kopie.i, personInhalt(b, e.tag, k));
  }
  if (hatKopieInWoche(week, k)) return false;
  const am = planAm(D.stand);
  return !!am && am > E.ts;
}

// ------------------------------------------------------------
//  Agrégats / projections
// ------------------------------------------------------------
export const FARBE = { bestaetigt: "gruen", pendeln: "orange", geaendert: "orange", abgelehnt: "rot", offen: "orange" };   // QCM K07.12 : « orange, comme la description » — le rouge reste au refus
export const farbeFuer = (st) => FARBE[st] || FARBE.offen;   // un état inconnu porte le MOT « offen » (UnbestaetigtBoard.jsx:737) — donc sa couleur

// n°320 : ce que le salarié doit confirmer. Une espace surnuméraire et sa
// semaine paraissait vide — donc « tout confirmé » sans qu'il ait rien vu.
//  LAUF 4 · ma-erreichbarkeit · M3 (décision de la coordination, 06.11) — `wer`
//  est un nom, ou { name, maId } : quand la cellule ET la session portent un
//  maId, il décide seul (cellule au nom divergent, homonymes) ; sinon le nom.
//  La CLÉ de conf2 reste celle de la cellule (`zellNamen`) : wKey(tag, e.name).
export function gehoertZu(e, wer) {
  if (!wer) return true;
  if (typeof wer === "string") return gleicherName(e.name, wer);
  const zelle = String((e && e.maId) || "").trim();
  const sitzung = String(wer.maId || "").trim();
  if (zelle && sitzung) return zelle === sitzung;
  return gleicherName(e.name, wer.name);
}
/** Les noms de CELLULE distincts (par namensSchluessel) d'une liste d'Einsätze. */
export function zellNamen(liste) {
  const m = new Map();
  for (const e of liste || []) { const k = namensSchluessel(e.name); if (k && !m.has(k)) m.set(k, e.name); }
  return [...m.values()];
}
/** « Ganze Woche » : les Schichten à confirmer ({ name: nom de la CELLULE,
 *  schichtKey, snap, maId }), groupées par nom de cellule — une écriture par
 *  clé conf2 wKey(tag, nom de la cellule). Le nom ne voyage pas plus loin. */
export function wochenAuftraege(eigene) {
  return zellNamen(eigene).map((zelle) => ({ name: zelle,
    faellige: eigene.filter((f) => namensSchluessel(f.name) === namensSchluessel(zelle))
      .map((f) => ({ schichtKey: f.schichtKey, snap: f.snap, maId: f.maId || null })) }));
}
const zaehlende = (week, name) =>
  weekEinsaetze(week).filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && (!name || gehoertZu(e, name)));

/** Projection v1 : state:conf[TAG_Name] n'existe que si TOUS les Einsätze
 *  zählenden du MA sont verts (bestätigt à la version courante). */
export function legacyProjektion(week, name, statusMap) {
  const eigene = zaehlende(week, name);
  return eigene.length > 0 && eigene.every((e) => (statusMap.get(e.id) || {}).st === "bestaetigt");
}

/** Einsätze du MA encore à répondre (offen/pendeln) — « Ganze Woche
 *  bestätigen » ne prend QUE ceux-là (aligné sur la RPC woche_bestaetigen :
 *  un Schicht geändert se re-confirme individuellement, en connaissance). */
//  07.11.2026 (hotfix Proprietaire) : une Schicht visible en lecture seule (semaine
//  passée non envoyée, ou datée depuis l'envoi) n'entre dans aucune liste du geste.
const nurLesen = (week) => new Set((week && week.nurLesenIds) || []);
export const offeneVon = (week, name, statusMap) => { const nl = nurLesen(week);
  return zaehlende(week, name).filter((e) => !nl.has(e.id) && ["offen", "pendeln"].includes((statusMap.get(e.id) || { st: "offen" }).st)); };

export const geaenderteVon = (week, name, statusMap) => { const nl = nurLesen(week);
  return zaehlende(week, name).filter((e) => !nl.has(e.id) && (statusMap.get(e.id) || {}).st === "geaendert"); };

export const abgelehnteVon = (week, name, statusMap) =>
  zaehlende(week, name).filter((e) => (statusMap.get(e.id) || {}).st === "abgelehnt");

// ------------------------------------------------------------
//  TEST 27 (Wortlaut) — « les jours inconfirmables sont NOMMÉS »
// ------------------------------------------------------------
/** Ce que « Wochenplan bestätigen » va RÉELLEMENT confirmer.
 *  `offeneVon` liste ce qui attend une réponse ; il ne dit pas si le
 *  Mitarbeiter a encore le DROIT de la donner. La barre comptait `offeneVon`,
 *  la commande n'agissait que sur ce filtre-ci : le bouton annonçait (2) et le
 *  clic ne faisait rien. Un seul juge désormais, pour le compteur et pour
 *  l'acte (invariant SINGLE_SOURCE). */
export const faelligeVon = (week, name, statusMap, now = new Date()) =>
  offeneVon(week, name, statusMap).filter((e) => selbstAntwortErlaubt(e, week.monday, now));

/** Les jours de la semaine que ce Mitarbeiter NE PEUT PAS confirmer, nommés.
 *  Deux causes distinctes, et aucune des deux n'était dite :
 *    · `vorbei`       — la Schicht est terminée : `selbstAntwortErlaubt` dit
 *                       non, `wocheBestaetigen` l'écarte, et rien ne le
 *                       signalait. Seule l'Einsatzleitung confirme encore.
 *    · `zaehlt_nicht` — storniert / Ausfall / nicht durchgeführt : la journée
 *                       est affichée avec son motif, mais la barre concluait
 *                       « Diese Woche keine Einsätze » alors qu'il y en avait.
 *  Fonction PURE : ni React ni i18n. `tagName` vient de l'appelant, comme pour
 *  `gedeckteTage` (lib/verlauf.js), sa sœur du n°192 — un humain lit
 *  « Mittwoch », pas `b2:t3:p0`.
 *  Un même jour peut porter deux Schichten : il n'est nommé qu'une fois. */
export function nichtBestaetigbareTage(
  week, name, statusMap, { now = new Date(), tagName = (i) => String(i) } = {}
) {
  if (!week || !name) return [];
  const map = statusMap || new Map();
  const gesehen = new Set();
  const raus = [];
  for (const e of weekEinsaetze(week)) {
    if (!gehoertZu(e, name)) continue;   // n°320 ; LAUF 4 · M3 : maId d'abord
    const grund = !(e.wirk.zaehlt || e.unbestaetigt)
      ? "zaehlt_nicht"
      : (["offen", "pendeln"].includes((map.get(e.id) || { st: "offen" }).st)
         && !selbstAntwortErlaubt(e, week.monday, now)) ? "vorbei" : null;
    if (!grund) continue;
    const schluessel = `${e.tag}|${grund}`;
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    raus.push({ tag: e.tag, name: String(tagName(e.tag)), grund });
  }
  return raus.sort((a, b) => a.tag - b.tag);
}

// ------------------------------------------------------------
//  §3.4 — « Ganze Woche bestätigen » ne signe pas de blanc-seing
// ------------------------------------------------------------
/** « La confirmation groupée ne couvre que les Schichten présentes au moment
 *  du clic. » Ce qui est ajouté après ne l'est pas — et doit SE VOIR des deux
 *  côtés : sans ça, le Mitarbeiter ne comprend pas pourquoi sa semaine
 *  redevient rouge après qu'il a tout confirmé, et la Disposition croit
 *  qu'il traîne alors qu'elle vient elle-même d'ajouter la Schicht.
 *  Rend { am, neue: [Einsatz] } — `neue` se limite à ce qui attend ENCORE une
 *  réponse : une fois répondu, il n'y a plus rien à signaler. */
export function neueSeitBestaetigung(week, name, conf2, statusMap, maId = null) {
  // LAUF 4 · M3 : une personne par maId peut porter plusieurs noms de cellule —
  // une clé conf2 par nom, la plus récente « gedeckt » donne `am`.
  if (name && typeof name === "object") {
    const teile = zellNamen(zaehlende(week, name)).map((n) =>
      neueSeitBestaetigung(week, n, conf2, statusMap, name.maId || null));   // HF 19.11 : la maId suit (clé A22)
    const eigene = new Set(zaehlende(week, name).map((e) => e.id));
    const am = teile.map((t) => t.am).filter(Boolean).sort().pop() || null;
    return { am, neue: teile.flatMap((t) => t.neue).filter((e) => eigene.has(e.id)) };
  }
  const wk = week && conf2 && wochenEintrag(conf2, week.tag, name, maId);   // HF 19.11 : maId d'abord sous A22, puis le nom, puis le nom inscrit
  const g = wk && wk.gedeckt;
  if (!g || !g.am) return { am: null, neue: [] };
  const wartet = new Set(["offen", "pendeln"]);
  const kandidaten = zaehlende(week, name)
    .filter((e) => wartet.has((statusMap.get(e.id) || { st: "offen" }).st));
  const nichtGedeckt = new Set(bestaetigungDeckt(
    { am: g.am, schluessel: g.schluessel },
    kandidaten.map((e) => ({ sKey: sKey(e) }))).offen);
  return { am: g.am, neue: kandidaten.filter((e) => nichtGedeckt.has(sKey(e))) };
}

/** Tous les Einsätze zählenden du MA, prêts pour le repository
 *  (matérialisation d'une confirmation v1 / « Ganze Woche »). */
export const alleSchichtenVon = (week, name, maId = null) =>
  zaehlende(week, name)
    // LAUF 4 · M3 : sous la clé d'un nom de cellule, un homonyme d'un AUTRE maId
    // n'entre pas dans ce que la personne couvre.
    .filter((e) => !maId || !e.maId || String(e.maId).trim() === String(maId).trim())
    // I157d (ma:sicht_nur_ich_1219, AUS = rien) : AN, avec un maId d'appelant, une case SANS maId (l'homonyme) n'est pas à lui ;
    // et chaque Schicht porte le maId de sa case, pour que le magasin trie un geste du MA calculé sans maId (cloche, befehle l. 223).
    .filter((e) => !maId || !nurIchAn() || meineId(e.maId, maId))
    .map((e) => (nurIchAn() ? { schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: String(e.maId || "").trim() || null }
      : { schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));

/** I157d — le geste du Mitarbeiter (cloche, « Bestätigen », Ganze Woche) ne déplie une confirmation v1 que sur SES Schichten :
 *  AN, seules les Schichten dont la case porte son maId (une Schicht sans maId n'est à personne ; sans maId d'appelant : aucune).
 *  Une Schicht calculée sous AUS (file hors ligne d'avant l'allumage) n'a pas de champ maId : elle passe comme hier.
 *  AUS : la liste telle quelle (même référence). Rien n'est retiré → même référence. */
export function eigeneSchichtenVon(alle, maId, an = nurIchAn()) {
  if (!an || !Array.isArray(alle)) return alle;
  const r = alle.filter((s) => !!s && (!("maId" in s) || meineId(s.maId, maId)));
  return r.length === alle.length ? alle : r;
}

/** Bilan Dispo de la semaine : MA tout-verts / MA planifiés + minutes
 *  bestätigt (règle verte : SEUL le vert compte dans les heures bestätigt —
 *  les totaux existants computeWeek/Lohn ne lisent PAS conf et restent
 *  strictement inchangés). */
export function wochenBilanz(week, statusMap) {
  const proName = new Map();
  let minuten = 0;
  if (!week) return { gruen: 0, gesamt: 0, minuten: 0 };
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt && !e.unbestaetigt) continue;
    const st = (statusMap.get(e.id) || { st: "offen" }).st;
    // « wochenBilanz compte un homme deux fois — "1 von 2 bestätigt" quand
    // aucun salarié n'est vert » (02.09.2026, agents). Quinze lignes plus
    // haut, `zaehlende` et `legacyProjektion` demandent « est-ce le même
    // homme ? » à `gleicherName` (n°320) ; ici le nom BRUT de la cellule
    // servait de CLÉ — la définition même du n°321, et depuis le n°345 /
    // Wortlaut 169 (26.08) la casse ne distingue plus deux hommes. Un seul
    // salarié écrit « Hans Müller » puis « hans müller » se lisait
    // « 2 von 2 Mitarbeitern bestätigt », et à moitié confirmé
    // « 1 von 2 bestätigt » alors que `legacyProjektion` rendait false sur
    // la MÊME statusMap : le même écran disait « il en reste un » et « il
    // n'y en a aucun ». Même clé que `wKey`, donc.
    const nk = namensSchluessel(e.name);
    if (!proName.has(nk)) proName.set(nk, []);
    proName.get(nk).push(st);
    if (st === "bestaetigt") minuten += e.net;
  }
  let gruen = 0;
  for (const stati of proName.values()) if (stati.every((s) => s === "bestaetigt")) gruen++;
  return { gruen, gesamt: proName.size, minuten };
}

// ============================================================
//  A16 · 22.10.2026 — LE COMPTE DES CONFIRMATIONS, ET SES MOTS.
//
//  TROIS ÉCRANS DEMANDAIENT LE MÊME NOMBRE ET AUCUN NE POUVAIT LE LIRE ICI :
//   · la carte du Mitarbeiter (App.jsx, `MaBestZaehler`) le calculait chez
//     elle — une fonction locale à `App.jsx` n'est importable par personne ;
//   · le board de la Dispo (`UnbestaetigtBoard`, `stand`) réécrivait la règle
//     de `zaehlende` dans un `for` à lui : la TROISIÈME écriture de « cette
//     Schicht compte-t-elle ? » ;
//   · la Personalakte lisait le magasin brut, donc sans la version.
//  Le compte vit donc où vit déjà `zaehlende` — un seul juge, et les écrans
//  le LISENT (n°97 : un deuxième calcul de la même règle est la faute que ce
//  journal traque, et il divergerait au premier motif ajouté).
//
//  `m` EST LE DÛ, PAS L'AFFICHÉ. `zaehlende` écarte les Einsätze non
//  zählenden (storniert, Ausfall payé) : la carte grisée d'une Schicht
//  annulée reste à l'écran et n'entre pas au compte — personne n'a jamais eu
//  à la confirmer.
//
//  `wochenBilanz` au-dessus garde son compte : il répond à une AUTRE question
//  (combien d'hommes sont tout verts, et les minutes confirmées).
// ============================================================
export const bestaetigteVon = (week, name, statusMap) =>
  zaehlende(week, name).filter((e) => (statusMap.get(e.id) || {}).st === "bestaetigt");

/** Ce qui n'est pas bestätigt et qui est DÛ — refus compris. « unbestätigt »
 *  n'est pas « offen » : un refus motivé EST une réponse, mais il n'est pas
 *  une confirmation. Les deux écrans qui pointent ce qui traîne lisent ceci,
 *  et portent le mot exact de ce qu'ils montrent. */
export const unbestaetigteVon = (week, name, statusMap) =>
  zaehlende(week, name).filter((e) => (statusMap.get(e.id) || { st: "offen" }).st !== "bestaetigt");

/** `{n,m}` pour UN homme : n confirmées sur m dues. */
export function zaehlungVon(week, name, statusMap) {
  return { n: bestaetigteVon(week, name, statusMap).length, m: zaehlende(week, name).length };
}

/** Le stand de TOUTE la semaine, un enregistrement par homme : son nom tel
 *  qu'il s'écrit, sa clé de nom (n°321 et n°345 : deux orthographes d'un même
 *  homme, casse comprise, sont un seul homme), son `{n,m}` et ses états.
 *  Part de `zaehlende(week)` — sans nom, elle rend tout ce qui compte — donc
 *  la règle n'est pas réécrite une fois de plus. */
export function standProPerson(week, statusMap) {
  const pro = new Map();
  for (const e of zaehlende(week)) {
    if (!e.name || istKeinName(e.name)) continue; // W3 : une remarque de la Dispo n'a pas de « Stand »
    const k = namensSchluessel(e.name);
    if (!pro.has(k)) pro.set(k, { name: e.name, schluessel: k, stati: [], n: 0, m: 0 });
    const p = pro.get(k);
    const st = ((statusMap && statusMap.get(e.id)) || { st: "offen" }).st;
    p.stati.push(st); p.m += 1; if (st === "bestaetigt") p.n += 1;
  }
  return [...pro.values()];
}

/** LES MOTS des cinq états, là où vivent déjà leurs couleurs (`FARBE`).
 *  La Personalakte en tenait quatre à elle (`geaendert` manquait, et `offen`
 *  y était GRIS là où la maison le peint orange depuis QCM K07.12) : un seul
 *  vocabulaire pour un seul fait. Chaque mot passe par `tt()` chez l'écran — ici, aucune i18n. */
export const STAND_WORT = {
  bestaetigt: "bestätigt",
  pendeln: "unsicher",
  geaendert: "neu zu bestätigen",
  abgelehnt: "abgelehnt",
  offen: "offen",
};

// ------------------------------------------------------------
//  R34 · B4 (test d'écran 03.11) — LE CLIC SE VOIT TOUT DE SUITE.
//  Après « ✓ Bestätigen », la vue MA restait sur « 0/1 · nicht bestätigt »
//  jusqu'au rechargement : l'écran attendait le magasin. Cette projection
//  PURE écrit dans les données en cache ce que `kv.antwort` va écrire —
//  même entrée, même dépliage de la confirmation v1 à la première écriture.
//  Le hook la pose avant l'appel et remet l'ancien cache si la porte refuse.
// ------------------------------------------------------------
export function optimistischeAntwort(daten, week, e, status, grund = null, jetzt = new Date()) {
  if (!daten || !week || !e) return daten;
  const conf = daten.conf || {}, conf2 = daten.conf2 || {};
  //  HF 19.11 (homonym-lesen) : la MÊME clé que kv.antwort (wKeyFuerEintrag) — l'entrée déjà écrite
  //  garde la sienne ; une entrée NEUVE prend « <tag>_<maId> » sous A22, avec le nom dedans. AUS : wKey.
  const alt0 = wKey(week.tag, e.name), an = a22LesenAn(), id = String((e && e.maId) || "").trim();
  const k = wochenEintragSchluessel(conf2, week.tag, e.name, e.maId, an) || (an && id ? `${week.tag}_${id}` : alt0);
  const alt = conf2[k] || { schichten: {} };
  const schichten = { ...(alt.schichten || {}) };
  const legacy = leseLegacyConf(k === alt0 ? conf[k] : wochenEintrag(conf, week.tag, e.name, e.maId, an));
  if (legacy && !(k in conf2))
    for (const s of eigeneSchichtenVon(alleSchichtenVon(week, e.name), e.maId))   // I157d : AN, la case de l'homonyme (sans maId) ne se déplie plus sous la clé du MA ; AUS = la liste telle quelle
      if (!schichten[s.schichtKey])
        schichten[s.schichtKey] = { st: "bestaetigt", ts: legacy.ts, quelle: legacy.quelle,
          v: fingerprint(s.snap), snap: s.snap };
  const ts = jetzt.toISOString();
  const eintrag = { st: status, ts, quelle: "app", optimistisch: true };
  // PS-02 : comme kv.antwort — le refus et le « pendeln » portent la version qu'ils visent.
  if (status === "bestaetigt" || status === "abgelehnt" || status === "pendeln") { const snap = schnappschuss(e, week.monday); eintrag.v = fingerprint(snap); eintrag.snap = snap; }
  if (status === "abgelehnt" && grund) eintrag.grund = grund;
  schichten[sKey(e)] = eintrag;
  return { ...daten, conf2: { ...conf2, [k]: { ...alt, ...(k !== alt0 ? { name: e.name } : {}), ts, schichten } } };
}

/** R34 · B5 — la marque « Uhrzeit geändert » d'une Schicht confirmée dont
 *  seule l'heure a bougé depuis : `{ alt, neu, text, schluessel }` ou `null`.
 *  `schluessel` nomme CE changement (Schicht + nouvelle heure) : la mémoire
 *  « déjà vu » du Mitarbeiter s'y accroche, un changement suivant se remontre. */
export function uhrzeitMarke(status, e) {
  if (!status || status.st !== "bestaetigt" || !status.uhrzeitAlt) return null;
  const alt = String(status.uhrzeitAlt), neu = String(status.uhrzeitNeu || "");
  return { alt, neu, text: `Uhrzeit geändert: ${alt} → ${neu || "—"}`, // EXT-02b : la mémoire dit QUI a vu (appareil partagé, vue empruntée)
    schluessel: `josan:bestaetigung:uz-gesehen:${namensSchluessel((e && e.name) || "")}:${(e && e.id) || ""}:${normZeit(neu)}` };
}

// ============================================================
//  EXT-02b · B5 · 28.10.2026 — « DÉJÀ VU » NE S'ÉCRIT QU'AU GESTE.
//  La carte posait la mémoire au MONTAGE : `MaPlan` monte toute la semaine à
//  la connexion, la marque se consommait avant d'être lue. Lire ne pose rien ;
//  « Verstanden » pose. `speicher` s'injecte (banc) ; fermé ou absent, la
//  marque revient — sans dommage.
// ============================================================
const lokalerSpeicher = () => (typeof localStorage !== "undefined" ? localStorage : null);
export function uhrzeitMarkeGesehen(marke, speicher = lokalerSpeicher()) {
  if (!marke || !speicher) return false;
  try { return speicher.getItem(marke.schluessel) === "1"; } catch { return false; }
}
export function uhrzeitMarkeQuittieren(marke, speicher = lokalerSpeicher()) {
  if (!marke || !speicher) return false;
  try { speicher.setItem(marke.schluessel, "1"); return true; } catch { return false; }
}

/** L1 · 30.11 (constat M9 B6bis b) — la semaine envoyée à CETTE maId : la clé « <tag>#<maId> » de
 *  state:wa, de la forme { am, s: [sid…] } que la HF B6bis écrit (m9/hf-b6bis-maid-2, planSenden.js
 *  `waMaIdWoche`, même lecture). Sans clé, ou d'une autre forme : faux (rien n'est inventé). */
export function wocheAnMaIdGesendet(waState, tag, maId) {
  const id = String(maId == null ? "" : maId).trim();
  if (!tag || !id) return false;
  const v = (waState || {})[`${tag}#${id}`];
  return !!(v && typeof v === "object" && Array.isArray(v.s) && v.s.length && typeof v.am === "string" && v.am);
}

// ------------------------------------------------------------
//  M9 (01.12.2026) · F4 — décision de la propriétaire (30.11) : UNE SCHICHT SANS HEURE DE FIN N'EST PAS « JAMAIS FINIE ».
//  Le serveur (trg_15y_conf2_vorbei → conf2_schicht_ende_plan) juge : sans heure lisible, la Schicht est finie au plus
//  tard le lendemain à minuit (jour + 2, 00:00) et le Mitarbeiter n'y répond plus lui-même (42501). Le client disait
//  « jamais finie » : bouton offert des semaines après, refus du serveur. Sous la clé client
//  read_from["bestaetigung:schicht_ohne_ende_1201"] = "an", le client applique le même juge ; AUS = comme hier.
//  Repris du patch travail/M3/NUIT-1130/decisions/f4-schicht-ohne-ende.patch. Fiche docs/schalter/bestaetigung-schicht-ohne-ende-1201.md
// ------------------------------------------------------------
export const F4_SCHALTER = "bestaetigung:schicht_ohne_ende_1201";
export function f4SchichtOhneEndeAn() {
  try { return schalterAn(F4_SCHALTER) === true; } catch { return false; }
}
// M9 (01.12) · F4 e1+e2 (réserves M3) — LA RÈGLE DU SERVEUR, RECOPIÉE TELLE QUELLE (conf2_schicht_ende_plan,
//  supabase/migrations/20261107180000_ps01_conf2_inhalt_richter.sql ; conf2_schicht_ende(jsonb) lit pareil) :
//  regexp_matches(u, '(\d{1,2})[:.](\d{2})', 'g') → les DEUX PREMIERS H:MM n'importe où dans le texte (« 7:00 bis 15:00 »,
//  « ca. 07:00-15:00 ») ; fin = jour + bis (+ 1 jour si bis <= von : la nuit), heure MURALE de Berlin (`at time zone
//  'Europe/Berlin'`, heure inexistante/ambiguë comme Postgres : berlinInstant) ; moins de deux H:MM : jour + 2 à 00:00 Berlin ;
//  des minutes > 59 dans un des deux premiers : jamais répondable (M9 01.12 R1 : conf2_schicht_ende(jsonb) lève sur le snap
//  écrit ; hier : J+2, la retombée de conf2_schicht_ende_plan). `tag` = jour de Berlin « AAAA-MM-JJ ».
//  splitUhrzeit (format.js, ^HH:MM-HH:MM) n'est PAS touché : il a d'autres appelants. Banc : f4-schicht-ohne-ende/server-gleich.
export function f4SchichtEndeWieServer(tag, u) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(tag == null ? "" : tag));
  if (!m) return null;
  const hm = [...f4TextWieServer(u).matchAll(/(\d{1,2})[:.](\d{2})/g)].slice(0, 2).map((x) => (+x[2] <= 59 ? +x[1] * 60 + +x[2] : null));   // M9 (01.12) ef-5 (réserve M3) : le texte que le serveur lit (->>, texte JSON d'un objet), sur les deux chemins (hier : String(u), « [object Object] » pour un objet)
  if (hm.length === 2 && hm[0] != null && hm[1] != null) return berlinInstant(+m[1], +m[2], +m[3] + (hm[1] <= hm[0] ? 1 : 0), 0, hm[1]);
  if (hm.length === 2) return f4NieAntwortbar();   // M9 (01.12) Nachbesserung 2 · R1 (décision M3) : minutes > 59 dans un des deux premiers H:MM — le snap écrit reprend ce texte et conf2_schicht_ende(jsonb) LÈVE (cast ::interval) : l'écriture du MA est refusée, donc « jamais répondable » sur les deux chemins (Einsatz et snapshot) ; un seul H:MM ou le 3e : inchangé (hier : J+2 00:00 Berlin, la règle de conf2_schicht_ende_plan)
  return berlinInstant(+m[1], +m[2], +m[3] + 2);
}
/** L'Uhrzeit du plan que le serveur lit (blocks[bi].d[d][0]) — la MÊME règle que le snapshot écrit (woche.js : `u: e.uhrzeit || ""`) :
 *  un Einsatz sans `uhrzeit` donne "" (fin J+2), comme le chemin par snapshot. */
function f4UhrzeitText(e) {
  return e.uhrzeit || "";   // M9 (01.12) ef-4 (réserve M3 sur ef-3) : les deux chemins (Einsatz, snapshot) jugent le même texte (hier : « von-bis » si uhrzeit n'était pas une chaîne, alors que le snap écrit u:"")
}
// M9 (01.12) Nachbesserung 2 · R1 — « jamais répondable » : le plus petit instant d'une Date, neuf à chaque appel (rien de
//  partagé à muter). selbstAntwortErlaubt / …AusSnap font `!en || now <= en` : faux pour tout `now`. Fiche bestaetigung-schicht-ohne-ende-1201.
function f4NieAntwortbar() {
  return new Date(-8.64e15);
}

// M9 (01.12) ef-5 (réserve M3 sur ef-4) : l'Uhrzeit telle que le serveur la lit — conf2_schicht_ende (p_snap->>'u') et
// conf2_schicht_ende_plan (cellule ->>0) rendent le TEXTE jsonb d'une valeur qui n'est pas une chaîne. jsonb RANGE les clés
// d'un objet (longueur en octets d'abord, puis octet par octet) : {"von":…,"bis":…} se lit « bis » puis « von », et l'ordre
// des heures H:MM en dépend. Seules ces heures sont tirées : les espaces du texte de PostgreSQL n'y changent rien.
function f4TextWieServer(u) {
  return typeof u === "string" ? u : u == null ? "" : f4JsonbText(u);
}
export function f4JsonbText(v) {   // M9 (01.12) ef-6 : exportée pour le banc qui la compare à x::jsonb::text (hier : interne)
  if (typeof v === "number") return f4ZahlText(v);   // M9 (01.12) ef-6 (réserve M3) : le nombre comme numeric::text (hier : JSON.stringify, « 1e-7 » là où Postgres écrit 0.0000001)
  if (v === null || typeof v !== "object") return JSON.stringify(v) ?? "null";
  if (Array.isArray(v)) return "[" + v.map(f4JsonbText).join(", ") + "]";
  const oct = (k) => new TextEncoder().encode(k);
  const vor = (a, b) => { const x = oct(a), y = oct(b); if (x.length !== y.length) return x.length - y.length; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
  return "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort(vor).map((k) => JSON.stringify(k) + ": " + f4JsonbText(v[k])).join(", ") + "}";
}

// M9 (01.12) ef-6 (réserve M3 sur ef-5) : un nombre JSON tel que jsonb l'écrit (numeric::text) — jamais en notation
// exponentielle. Les chiffres sont ceux de String(n), c'est-à-dire ceux que JSON.stringify envoie et que Postgres relit
// exactement ; on ne fait que déplacer la virgule : 1e-7 → 0.0000001, 1.5e-7 → 0.00000015, 1e+21 → 1000000000000000000000.
// Un nombre non fini n'existe pas en JSON (JSON.stringify → null). Les zéros finaux d'un texte (« 7.30 ») sont déjà perdus
// par JSON.parse avant d'arriver ici (fiche bestaetigung-schicht-ohne-ende-1201).
function f4ZahlText(n) {
  if (!Number.isFinite(n)) return "null";
  const s = String(n);
  const m = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(s);
  if (!m) return s;
  const ziffern = m[2] + (m[3] || ""), exp = Number(m[4]) - (m[3] || "").length;   // valeur = ziffern × 10^exp
  if (exp >= 0) return m[1] + ziffern + "0".repeat(exp);
  const k = ziffern.length + exp;   // chiffres avant la virgule
  return m[1] + (k > 0 ? ziffern.slice(0, k) + "." + ziffern.slice(k) : "0." + "0".repeat(-k) + ziffern);
}
