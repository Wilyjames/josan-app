// ============================================================
//  Repository Notation — bewertung (ma_bewertung_ereignisse) + stellungnahmen
//  (+ verursacher). Backend 'kv' sur state:notation (mode démo = même code que
//  la prod). Le miroir 'tables' arrivera avec la bascule, comme les autres
//  modules P5. Ajouter un Verursacher crée AUTOMATIQUEMENT un événement négatif
//  (miroir du trigger stellungnahme_verursacher_bewertung).
//
//  03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », banc SPUR A13) :
//  `stellungnahmeStatus` — le bouton « erledigt » — écrit désormais ancien →
//  nouveau au journal universel, comme `schuldEntscheiden` le fait déjà.
//  Clore une Stellungnahme, c'est arrêter de réclamer leur version des faits
//  à des hommes nommés dans une affaire qui pèse sur leur note ; le chiffre
//  de la note, lui, ne sort pas d'ici (Wortlaut 32 : la note reste interne).
// ============================================================
import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { clean } from "../../lib/format.js"; import { eigeneAntwortPruefen } from "./antwortIdentitaet.js";
import { logEreignis, ohneWarten, verlaufListe, verlaufAkteur } from "../../lib/verlauf.js";
import {
  stellungnahmeFehler, verursacherEreignis, puenktlichkeitDelta, SCHULD_STATUS, STELLUNGNAHME_STATUS,
  regelnFehler, notationRegelnMitStandard, schuldEntscheidungFehler,
  // 04.09.2026 — R6 : la reprise d'un point de note posé à la main.
  bewertungKorrekturFehler, bewertungMonat,
  // 05.09.2026 — S65 : la réponse du Mitarbeiter revient DANS l'affaire.
  stellungnahmeAntwortFehler, unbeantwortetVon,
  // 05.09.2026 — décision n°20 : la ponctualité est une PROPOSITION jugée par
  // un humain. `vorschlagEntscheiden` (l.409) appelait cette porte de logic.js
  // sans que la vague coupée en ait posé l'import.
  vorschlagEntscheidungFehler, schuldStand, deltaFuer,   // AUDIT2-1113 A2-gestes-13 ; deltaFuer : Z1 Q2 6.V4
} from "./logic.js";
// 04.09.2026 — R6 : le verrou du mois clos. Une note est DATÉE ; un mois
// photographié ne se réécrit pas par la bande (règle posée par Proprietaire).
import { abschlussRepository } from "../abschluss/repository.js";
import { schalterAn } from "../../data/backendFlag.js";
/** REV33 · W1 — le même nom que la migration 20261111309000. Standard AUS. */
export const VORSCHLAG_NULL_SCHALTER = "notation:vorschlag_null_weglassen";

export const NOTATION_KEY = "state:notation";

export function notationBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "no-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

/* ============================================================
 *  BUGS-947 · S179-6 — UNE SEULE PORTE SUR QUATRE REGARDAIT LE MOIS CLOS.
 *
 *  `bewertungLoeschen` (plus bas) pose le verrou depuis le R6 du 04.09 et
 *  écrit lui-même la règle : « la note ne paie personne, mais elle est
 *  DATÉE : un mois photographié ne se réécrit pas par la bande ». Trois
 *  gestes voisins ajoutaient ou retiraient pourtant des points dans un mois
 *  clos sans rien demander : `schuldEntscheiden` (il pose ou reprend le
 *  malus du fautif), `stellungnahmeLoeschen` (il efface l'affaire ET ses
 *  points) et `bewertungZuruecknehmen` (il reprend ce qu'une détection
 *  automatique avait posé).
 *
 *  LE CHEMIN EST RARE — il faut un fait daté dans un mois déjà clos — et
 *  c'est précisément pourquoi personne ne le voyait. Même porte, même
 *  message : celui que `bewertungLoeschen` donne déjà.
 * ========================================================== */
async function notenMonateFrei(ereignisse, was) {
  const monate = [...new Set((ereignisse || [])
    .map((e) => bewertungMonat(e)).filter(Boolean))];
  for (const monat of monate) {
    let zu;
    // Un dépôt de clôture injoignable ne doit pas bloquer un geste de note :
    // la même tolérance que `statistik/repository.js#monatsWache`.
    try { zu = await abschlussRepository.istGeschlossen(monat); }
    catch { continue; }
    if (zu) throw zuFehler(`Monat ${monat} ist abgeschlossen — `
      + `${was || "Korrektur"} nicht möglich`);
  }
}

// 05.09.2026 — décision 20 : `notenVorschlaege` est le bac des points de note
// CONSTATÉS PAR LA MACHINE ET PAS ENCORE DÉCIDÉS. Il vit dans la même clé que
// les événements — donc il part avec eux dans une sauvegarde, et un magasin
// d'avant ce jour le rend vide (aucune note existante ne bouge).
const LEER = { bewertungEreignisse: [], stellungnahmen: [], regeln: null, notenVorschlaege: [] };

// ============================================================
//  n°204 — LE RETOUR NE REPRENAIT RIEN DE CE QU'IL AVAIT DIT.
//  Mesuré à l'écran le 17.08, aux deux bouts et au même instant : la boîte
//  de `T4-MA-STORNO` annonçait « 2× Stellungnahme abgeschlossen » pendant
//  que la Disposition affichait « 2 offen · ⚖ 2 Schuldfrage(n) zu
//  entscheiden ». Les deux décisions avaient été RETIRÉES.
//
//  L'app écrit pourtant la règle elle-même, deux lignes plus bas : « une
//  notification qui reste après coup fait douter de toutes les autres ».
//  Elle ne l'appliquait qu'aux chemins ALLER.
//
//  Et le tort est double, pas simple : il gardait « l'affaire est close »
//  — c'est faux — ET il n'était PLUS interrogé, alors que la question
//  venait de se rouvrir. Retirer une décision doit donc rendre la demande
//  d'explication, pas seulement effacer l'issue.
//
//  Les deux identifiants sont dérivés au même endroit : c'est la seule
//  façon que l'aller et le retour ne divergent plus jamais.
// ============================================================
const MELDUNG_BITTE = (stId, maId) => "stellungnahme:" + stId + ":" + maId;
const MELDUNG_ISSUE = (stId, maId) => "stellungnahme-entschieden:" + stId + ":" + maId;
// 05.09.2026 — S65 : la cloche du RETOUR. Dérivée au même endroit que les
// deux autres, donc idempotente : répondre deux fois ne fait pas deux
// cloches (le scénario dit « 2, jamais 4 »).
const MELDUNG_ANTWORT = (stId, maId) => "stellungnahme-antwort:" + stId + ":" + maId;

/** Demande sa version à l'intéressé. Wortlaut n°32 : il apprend l'affaire et
 *  son issue — JAMAIS le chiffre de sa note. */
async function bitteUmStellungnahme(st, maId) {
  try {
    await notificationsRepository.sende({
      an: "ma:" + maId, typ: "stellungnahme_offen", prioritaet: "wichtig",
      id: MELDUNG_BITTE(st.id, maId),
      titel: "Stellungnahme erbeten",
      // n°205 — LA DEMANDE DOIT ATTERRIR QUELQUE PART. Elle disait « bitte
      // kurz schildern » et ouvrait un onglet qui ne portait aucun endroit
      // pour le faire. Elle ouvre maintenant le formulaire « Gespräch » :
      // c'est le canal que le Mitarbeiter possède DÉJÀ, il remonte à la
      // Disposition, et il n'oblige pas son navigateur à charger le magasin
      // des notations — que le Wortlaut n°32 lui interdit de voir.
      text: `${st.betreff}${st.baustelle ? " · " + st.baustelle : ""}`
        + " — " + "bitte schildere kurz, was passiert ist — dein Text geht direkt an die Disposition.",
      ziel: { tab: "antr", modal: "gespraech" }, ...(bitteZurKarte() ? { ziel: { tab: "antr" } } : {}),   // AUDIT2-1113 A2-gestes-07 (décision du propriétaire 04:40Z, choix a) : sous l'interrupteur AUS notation:bitte_zur_karte, la cloche mène à la CARTE du dossier (même onglet, sans le modal)
    });
  } catch (e) { console.warn("[notation] notification", e); }
}

/** Retire TOUT ce que cette affaire a pu dire à cette personne. */
async function zieheMeldungenZurueck(stId, maId) {
  for (const nid of [MELDUNG_BITTE(stId, maId), MELDUNG_ISSUE(stId, maId)]) {
    try { await notificationsRepository.zurueckziehen(nid); }
    catch (e) { console.warn("[notation] Meldung zurückziehen", e); }
  }
}

// ============================================================
//  n°206 — UN BARÈME CHANGEAIT SANS LAISSER DE TRACE.
//  Mesuré le 17.08 : `state:notation` ne porte que trois clés
//  (`bewertungEreignisse`, `stellungnahmen`, `regeln`), et `regeln` est un
//  INSTANTANÉ — ni auteur, ni date, ni valeur précédente. Le module promet
//  pourtant « une somme pondérée TRANSPARENTE (Art. 22 DSGVO) ».
//
//  Le dégât est concret : depuis le n°206, deux Mitarbeiter peuvent porter
//  -5 et -10 pour la MÊME faute, chacun légitimement — c'est justement la
//  règle « le barème ne réécrit pas le passé ». Sans trace, plus personne
//  ne sait POURQUOI, et la note cesse d'être explicable.
//
//  La maison a son journal central (`lib/verlauf.js`, `vorher`/`nachher`),
//  utilisé par antraege, bestaetigung, durchfuehrung, ln. La notation ne
//  l'appelait pas.
// ============================================================
/** Trace best-effort : un journal muet ne fait jamais échouer l'action. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "notation", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[notation] Verlauf", err); }
}

/** Ce qui a VRAIMENT changé entre deux barèmes, à plat. Consigner le blob
 *  entier rendrait la trace illisible : on ne saurait pas quel chiffre a
 *  bougé — donc on ne saurait toujours pas expliquer une note. */
export function regelnDiff(alt, neu) {
  const plat = (r) => {
    const R = notationRegelnMitStandard(r);
    const o = { startwert: R.startwert };
    for (const [k, v] of Object.entries(R.deltas)) o["delta." + k] = v;
    for (const [k, v] of Object.entries(R.puenktlichkeit)) o["puenktlichkeit." + k] = v;
    for (const [k, v] of Object.entries(R.stufen)) o["stufe." + k] = v;
    for (const [k, v] of Object.entries(R.aktiv)) o["aktiv." + k] = v;
    return o;
  };
  const A = plat(alt), B = plat(neu), vorher = {}, nachher = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)]))
    if (A[k] !== B[k]) { vorher[k] = A[k]; nachher[k] = B[k]; }
  return { vorher, nachher, anzahl: Object.keys(nachher).length };
}

const norm = (s) => ({ ...LEER, ...(s || {}) });
const jetzt = () => new Date().toISOString();

const kv = {
  async uebersicht() {
    const S = norm(await sGet(NOTATION_KEY, null));
    return { bewertungEreignisse: S.bewertungEreignisse, stellungnahmen: S.stellungnahmen,
      // décision 20 — l'écran doit pouvoir MONTRER « vorgeschlagen » : une
      // proposition qu'aucun écran ne rend serait une décision jamais prise.
      notenVorschlaege: S.notenVorschlaege || [],
      regeln: notationRegelnMitStandard(S.regeln), regelnEigen: !!S.regeln };
  },

  /** n°206 — l'historique du barème, du plus récent au plus ancien. Une
   *  trace qu'aucun écran ne lit ne vaut pas mieux que pas de trace. */
  async regelnVerlauf(limit = 8) {
    try {
      const log = await verlaufListe("notation");
      // `verlaufListe` rend DÉJÀ le plus récent d'abord (convention maison) :
      // re-inverser remettrait le plus vieux en tête, et l'écran mentirait.
      return (log || [])
        .filter((e) => e && String(e.aktion || "").startsWith("bewertungsregeln_"))
        .slice(0, limit);
    } catch (e) { console.warn("[notation] Verlauf lesen", e); return []; }
  },

  /**
   * LES RÈGLES DE NOTATION (décision 08.08.2026 : « il doit y avoir un
   * système de notation qu'on doit pouvoir configurer »). Enregistrées
   * dans la même clé que les événements — donc sauvegardées avec eux.
   * Elles ne valent QUE POUR LA SUITE : chaque événement déjà écrit
   * garde son delta, sinon un changement de barème réécrirait le passé
   * de chaque Mitarbeiter.
   */
  async regelnSpeichern(r) {
    const fehler = regelnFehler(r);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(NOTATION_KEY, null));
    const regeln = notationRegelnMitStandard(r);
    const d = regelnDiff(S.regeln, regeln);
    // n°206 : enregistrer un barème identique n'est pas un changement — une
    // trace de non-événement rend le journal illisible, donc inutile.
    // 17.09.2026 (Gate Sweep ⑦) — ET L'ÉCRITURE NON PLUS. La règle du n°206
    // ne tenait que le journal : le magasin, lui, était réécrit à chaque
    // envoi du formulaire, version comprise. Un second clic faisait donc
    // trébucher l'écriture SIMULTANÉE d'un autre écran (collision de version)
    // pour un barème qui n'avait pas bougé d'un point.
    if (!d.anzahl) return regeln;
    await sSet(NOTATION_KEY, { ...S, regeln });
    if (d.anzahl) await spure({ aktion: "bewertungsregeln_geaendert",
      vorher: d.vorher, nachher: d.nachher, details: { geaendert: d.anzahl } });
    return regeln;
  },

  /** Revenir au barème d'origine. */
  async regelnZuruecksetzen(grund) {
    // 17.09.2026 (Gate Sweep ⑤) — LE RETOUR AU STANDARD DIT POURQUOI. Ce
    // geste change ce que coûtera la prochaine faute de chaque homme de la
    // maison : le journal en garde l'avant et l'après, il lui manquait la
    // seule chose qu'un lecteur ne pourra jamais reconstituer — la raison.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(NOTATION_KEY, null));
    const d = regelnDiff(S.regeln, null);
    // 17.09.2026 (Gate Sweep ⑦) — et un barème DÉJÀ au standard ne s'y remet
    // pas une seconde fois : rien à écrire, rien à raconter.
    if (!d.anzahl) return notationRegelnMitStandard(null);
    await sSet(NOTATION_KEY, { ...S, regeln: null });
    // Revenir au standard est un changement comme un autre : il change ce
    // que coûtera la prochaine faute, donc il se trace.
    await spure({ aktion: "bewertungsregeln_zurueckgesetzt", grund: clean(grund),
      vorher: d.vorher, nachher: d.nachher, details: { geaendert: d.anzahl } });
    return notationRegelnMitStandard(null);
  },

  // ---------- Bewertung ----------
  /** Ajoute un événement de notation (manuel ou auto). */
  async bewertungHinzufuegen(e) {
    if (!e || !e.mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    // 17.09.2026 (Gate Sweep ⑦) — LE MEME POINT, POSE DEUX FOIS, COMPTE
    // DOUBLE. C'est LE geste qui fait bouger une note : un rejeu de file ou un
    // double clic retirait deux fois les mêmes points à un homme, et rien ne
    // le disait. Quand l'appelant nomme son écriture (`e.id`), on rend celle
    // qui existe déjà.
    const schon = e.id && S.bewertungEreignisse.find((x) => x && x.id === e.id);
    if (schon) return schon;
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LE MEME
    // POINT, POSE DEUX FOIS, NE COMPTE PLUS DOUBLE. La garde du dessus n'est
    // armee que « quand l'appelant nomme son ecriture » (l.233-238) — et
    // l'ecran ne la nommait pas. Mesure du banc rouge : deux poses du meme -3
    // retiraient -6 points a m05 pour un seul LN en retard, et le journal
    // l'ecrivait deux fois avec deux totaux differents. L'envoi porte donc sa
    // propre clef, frappee par l'EMETTEUR a chaque envoi (`clientRequestId`,
    // l'idiome de sa voisine `stellungnahmeSpeichern` l.521) : une clef deja
    // vue rend l'ecriture deja faite, sans erreur et sans second effet.
    const clientRequestId = !e.id ? (clean(e.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.bewertungEreignisse.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = {
      id: e.id || uid(), clientRequestId, mitarbeiterId: e.mitarbeiterId,
      quelle: e.quelle || "manuell", delta: +e.delta || 0,
      refTabelle: e.refTabelle || null, refId: e.refId || null,
      notiz: clean(e.notiz) || null, erstelltVon: e.erstelltVon || null,
      createdAt: jetzt(),
    };
    await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: [...S.bewertungEreignisse, neu] });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (BEKANNT « notation »).
    // C'est LE geste qui fait bouger une note : le point posé ici change ce
    // qu'un homme vaut dans la maison — manuel (★ à l'écran), objectif
    // (`bewertungEinmalig`) ou de ponctualité (`puenktlichkeitBuchen`) : tous
    // passent par ici. La REPRISE (`bewertungZuruecknehmen`) traçait déjà son
    // ancien → nouveau ; la POSE, elle, ne laissait rien — le journal montrait
    // le retrait d'un malus dont il n'avait jamais vu l'arrivée.
    // §1 : ancien → nouveau, la personne, l'horodatage. `vorher`/`nachher` =
    // le total de points du Mitarbeiter avant et après — l'état qui change.
    const vorher = S.bewertungEreignisse
      .filter((x) => x.mitarbeiterId === neu.mitarbeiterId)
      .reduce((s, x) => s + (+x.delta || 0), 0);
    await spure({ aktion: "bewertung_hinzugefuegt", akteur: neu.erstelltVon || null,
      ref: neu.id, vorher: String(vorher), nachher: String(vorher + neu.delta),
      details: { mitarbeiterId: neu.mitarbeiterId, quelle: neu.quelle, delta: neu.delta,
        refTabelle: neu.refTabelle, refId: neu.refId, notiz: neu.notiz } });
    return neu;
  },

  /** Événement objectif IDEMPOTENT (une seule fois par quelle+refId) — pour les
   *  détections automatiques (LN verspätet, Tankbeleg fehlt, Dokument spät) qui
   *  peuvent être re-scannées sans empiler les deltas. */
  async bewertungEinmalig({ mitarbeiterId, quelle, delta, refTabelle, refId, notiz, erstelltVon, id = null }) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    if (refId && S.bewertungEreignisse.some((e) => e.quelle === quelle && e.refId === refId && e.mitarbeiterId === mitarbeiterId))
      return null; // déjà compté
    return kv.bewertungHinzufuegen({ mitarbeiterId, quelle, delta, refTabelle, refId, notiz, erstelltVon, ...(id ? { id } : {}) });   // Z3 26.12 : `id` donné par folgenWarten1226.js, la reprise porte la même
  },

  /** Retire un événement posé par une détection automatique, quand le fait
   *  lui-même est annulé (SCÉNARIO 1B : l'Einsatzplaner constate « nicht
   *  durchgeführt », puis reconnaît son erreur). Sans cela, la note du
   *  Mitarbeiter reste punie pour une faute qui n'a pas eu lieu — et il n'a
   *  aucun moyen de le faire corriger. */
  /** BUGS-947 · S179-8 — `ereignisId` NOMME L'ÉVÉNEMENT, et c'est le seul
   *  qui part. Sans lui, la reprise ne sait désigner qu'un FAIT (`refId`), et
   *  deux points de note posés sur le même fait — une reprise de proposition
   *  et une donnée d'avant la décision n°20, par exemple — tombaient
   *  ensemble. L'appelant qui connaît l'id de son propre événement le passe ;
   *  les cascades qui ne le connaissent pas gardent le filtre par fait. */
  async bewertungZuruecknehmen({ mitarbeiterId, quelle, refId, ereignisId = null, akteur = null }) {
    if (!mitarbeiterId || !(refId || ereignisId)) return { entfernt: 0 };
    const S = norm(await sGet(NOTATION_KEY, null));
    const bleibt = S.bewertungEreignisse.filter((e) => (ereignisId
      ? !(e.id === ereignisId && e.mitarbeiterId === mitarbeiterId)
      : !(e.mitarbeiterId === mitarbeiterId && e.refId === refId && (!quelle || e.quelle === quelle))));
    const entfernt = S.bewertungEreignisse.length - bleibt.length;
    // S179-6 : reprendre un malus REMONTE une note. Dans un mois clos, c'est
    // la bande qui réécrit la photo — même verrou que `bewertungLoeschen`.
    if (entfernt)
      await notenMonateFrei(S.bewertungEreignisse.filter((e) => !bleibt.includes(e)),
        "Rücknahme");
    if (entfernt) await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: bleibt });
    // 03.09.2026 — banc SPUR (A10). Reprendre un malus REMONTE une note. Sans
    // trace, la note change sans que personne puisse dire pourquoi — le tort
    // même que `schuldEntscheiden` a déjà réparé (§1 : ancien → nouveau).
    // Rien n'a bougé ⇒ rien à écrire : une trace pour zéro suppression serait
    // du bruit dans le journal que l'écran Verlauf relit.
    if (entfernt) {
      const weg = S.bewertungEreignisse.filter((e) => !bleibt.includes(e));
      const punkte = weg.reduce((s, e) => s + (+e.delta || 0), 0);
      // 17.09.2026 (Gate Sweep ①) — ET LA MAIN QUI L'A VOULU. Cette cascade
      // REMONTE la note d'un homme ; le journal disait quel malus partait,
      // jamais qui l'avait décidé. L'appelant le sait toujours (la décision
      // sur la proposition, la correction du constat, celle du pointage) : il
      // le passe, et à défaut la session parle.
      await spure({ aktion: "bewertung_zurueckgenommen", ref: refId,
        akteur: akteur || (verlaufAkteur() || {}).name || null,
        vorher: String(S.bewertungEreignisse.length), nachher: String(bleibt.length),
        details: { mitarbeiterId, quelle: quelle || null, ereignisId: ereignisId || null,
          entfernt, punkte } });
    }
    return { entfernt };
  },

  // ============================================================
  //  04.09.2026 — LA NOTE POSÉE PAR UN CHECK-IN SE REPREND.
  //
  //  `puenktlichkeitBuchen` écrit un point de note à chaque pointage : un
  //  retard de vingt minutes coûte au Mitarbeiter, au barème de l'entreprise.
  //  Le pointage, lui, peut être FAUX — le téléphone n'avait pas de réseau à
  //  6 h et le clic est parti à 6 h 25, la Schicht avait été décalée, le
  //  collègue a pointé sur le mauvais chantier. La note restait punie pour un
  //  retard qui n'a pas eu lieu, et RIEN dans le dépôt ne la relevait :
  //  `bewertungZuruecknehmen` exige le `mitarbeiterId`, que la correction du
  //  check-in n'a pas à deviner ; `bewertungLoeschen` s'adresse à un point
  //  posé à la main. La porte manquait pour celui posé par la MACHINE.
  //
  //  Elle prend le `refId` du check-in et RIEN d'autre : c'est une cascade
  //  appelée par `antraege#checkinKorrigieren`, qui porte le rôle, le motif,
  //  le verrou du mois et la cloche. Elle ne juge pas — elle retire ce qu'un
  //  fait annulé avait posé, et elle le dit au Verlauf (n°158).
  // ============================================================
  //  05.09.2026 — DÉCISION n°20 : ELLE RETIRE LES DEUX. Depuis que le retard
  //  se PROPOSE avant d'être posé, un pointage annulé peut avoir laissé
  //  derrière lui un point de note (la proposition avait été acceptée) ET/OU
  //  une proposition encore ouverte. Retirer l'un sans l'autre laisserait
  //  l'Einsatzleitung devant une question à trancher sur un fait qui n'existe
  //  plus — la faute exacte que cette porte a été écrite pour éviter.
  //  `entfernt` compte tout ce qui est retiré ; `punkte`, LES POINTS RENDUS À
  //  LA NOTE — donc zéro quand rien n'avait encore été décidé.
  async puenktlichkeitStornieren(refId, akteur = null) {
    const ref = typeof refId === "object" && refId ? (refId.refId || refId.checkinId) : refId;
    if (!ref) return { entfernt: 0, punkte: 0, vorschlaege: 0 };
    const S = norm(await sGet(NOTATION_KEY, null));
    const weg = S.bewertungEreignisse.filter(
      (e) => e && e.quelle === "puenktlichkeit" && e.refId === ref);
    const vorSchlaege = (S.notenVorschlaege || []).filter(
      (v) => v && v.quelle === "puenktlichkeit" && v.refId === ref);
    if (!weg.length && !vorSchlaege.length) return { entfernt: 0, punkte: 0, vorschlaege: 0 };
    const bleibt = S.bewertungEreignisse.filter((e) => !weg.includes(e));
    const bleibtV = (S.notenVorschlaege || []).filter((v) => !vorSchlaege.includes(v));
    await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: bleibt, notenVorschlaege: bleibtV });
    // §1 : ancien → nouveau. Ce qui change, c'est le TOTAL de points de cet
    // homme — l'état qu'on relira dans six mois pour expliquer sa note.
    const maId = (weg[0] || vorSchlaege[0]).mitarbeiterId;
    const total = (liste) => liste
      .filter((x) => x.mitarbeiterId === maId)
      .reduce((s, x) => s + (+x.delta || 0), 0);
    const punkte = weg.reduce((s, e) => s + (+e.delta || 0), 0);
    // 17.09.2026 (Gate Sweep ①) — ET LA MAIN QUI L'A VOULU (voir la sœur
    // `bewertungZuruecknehmen`).
    await spure({ aktion: "puenktlichkeit_storniert", ref,
      akteur: akteur || (verlaufAkteur() || {}).name || null,
      vorher: String(total(S.bewertungEreignisse)), nachher: String(total(bleibt)),
      details: { mitarbeiterId: maId, entfernt: weg.length + vorSchlaege.length, punkte,
        vorschlaege: vorSchlaege.length,
        notiz: (weg[0] || vorSchlaege[0]).notiz || null } });
    // Une question posée sur un fait annulé ne reste pas posée (même règle que
    // partout dans ce module) : la cloche de chaque proposition retirée tombe.
    for (const v of vorSchlaege) {
      try { await notificationsRepository.zurueckziehen("notenvorschlag:" + v.id); }
      catch (e) { console.warn("[notation] Meldung zurückziehen", e); }
    }
    return { entfernt: weg.length + vorSchlaege.length, punkte, mitarbeiterId: maId,
      vorschlaege: vorSchlaege.length };
  },

  // ============================================================
  //  05.09.2026 — DÉCISION 20 DE PROPRIETAIRE (S65), CONTRE LA RECOMMANDATION DE
  //  LA SESSION : **LE RETARD SE PROPOSE, IL NE SE BOOKE PLUS.**
  //
  //  CE QUE CETTE PORTE FAISAIT : appelée en cascade par
  //  `antraege#checkinBuchen` (l.1218) et `checkinKorrigieren` (l.1294), elle
  //  écrivait le delta DANS LA NOTE, à l'instant du pointage, sans qu'aucune
  //  main ne l'ait voulu. Un homme dont le téléphone n'avait pas de réseau
  //  perdait cinq points avant que quiconque ait pu l'entendre — signature
  //  d'échec de S65, mot pour mot : « la note tombe à 96 AVANT toute
  //  décision humaine ».
  //
  //  CE QU'ELLE FAIT MAINTENANT : elle écrit une PROPOSITION. Le fait mesuré
  //  est gardé entier (les minutes, la Schicht, le barème du jour, donc le
  //  delta qui SERAIT posé), et il attend un OK humain — `ereignisEntscheiden`
  //  ci-dessous. Tant que personne n'a tranché, la note ne bouge pas d'un
  //  point : c'est exactement le régime de la Schuldfrage depuis le 08.08.
  //
  //  IDEMPOTENTE PAR `refId` : un check-in rejoué (retour de réseau, second
  //  clic) ne fait pas deux propositions du même retard — la première est
  //  RÉÉCRITE tant qu'elle est encore ouverte, jamais dupliquée. Une
  //  proposition DÉJÀ TRANCHÉE, elle, ne se rouvre pas dans le dos de celui
  //  qui l'a tranchée : la correction du pointage passe par
  //  `puenktlichkeitStornieren`, qui retire les deux.
  //
  //  BONUS COMPRIS. Un pointage à l'heure vaut +1 au barème standard : c'est
  //  un point de note comme un autre, et il se décide comme les autres. La
  //  maison ne fait pas descendre une note sans décision et monter sans.
  // ============================================================
  async puenktlichkeitBuchen({ mitarbeiterId, minutenVerspaetung, refId, baustelle, am }) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    const liste = S.notenVorschlaege || [];
    const minuten = +minutenVerspaetung || 0;
    const delta = puenktlichkeitDelta(minutenVerspaetung, S.regeln);
    const alt = refId ? liste.find((v) => v && v.quelle === "puenktlichkeit" && v.refId === refId) : null;
    if (alt && alt.status !== "vorgeschlagen") return alt; if (!delta && !alt && String((verlaufAkteur() || {}).drole || "").trim() !== "mitarbeiter") return null;   // REV33 : 0 point (tolérance, source désactivée) = rien à trancher. PAS sur le compte Mitarbeiter : sa projection n'a pas le barème (20261107132500), son 0 est celui du standard et le serveur recalcule
    const neu = {
      id: (alt && alt.id) || uid(), mitarbeiterId, quelle: "puenktlichkeit",
      delta, minutenVerspaetung: minuten,
      refTabelle: "checkins", refId: refId || null,
      baustelle: clean(baustelle) || null, am: am || null,
      notiz: `Check-in: ${minuten <= 0 ? "pünktlich" : minuten + " Min. später"}`,
      status: "vorgeschlagen", createdAt: (alt && alt.createdAt) || jetzt(),
      entschiedenAm: null, entschiedenVon: null, begruendung: null, ereignisId: null,
    };
    await sSet(NOTATION_KEY, { ...S,
      notenVorschlaege: alt ? liste.map((v) => (v.id === alt.id ? neu : v)) : [...liste, neu] });
    // REV33 · W1 (11.11.2026) — interrupteur read_from["notation:vorschlag_null_weglassen"] = "an", STANDARD AUS (rien ne change, aucune lecture de plus).
    // Allumé, le serveur n'a pas gardé la proposition du compte Mitarbeiter qui vaut 0 point (migration 20261111309000) : ni trace ni cloche pour ce qui n'existe pas.
    if (!alt && schalterAn(VORSCHLAG_NULL_SCHALTER) && String((verlaufAkteur() || {}).drole || "").trim() === "mitarbeiter") {
      try { if (!(norm(await sGet(NOTATION_KEY, null)).notenVorschlaege || []).some((v) => v && v.id === neu.id)) return null; }
      catch (e) { console.warn("[notation] Vorschlag nachlesen", e); }   // relecture impossible : comme avant
    }
    // n°158 — une écriture sans trace est une faute, même quand elle ne
    // change encore aucune note. Ce qui change ici, c'est le NOMBRE de
    // décisions en attente : c'est l'état qu'on relira.
    const offenVorher = liste.filter((v) => v && v.status === "vorgeschlagen").length;
    await spure({ aktion: "notenvorschlag_erstellt", ref: neu.id,
      vorher: String(offenVorher), nachher: String(alt ? offenVorher : offenVorher + 1),
      details: { mitarbeiterId, quelle: "puenktlichkeit", delta,
        minutenVerspaetung: minuten, refId: neu.refId, erneuert: !!alt, baustelle: neu.baustelle, datum: neu.am } });
    // La décision appartient à l'Einsatzleitung : sans cloche, la proposition
    // dormirait dans un écran que personne n'a de raison de rouvrir — et
    // « proposition puis décision » se lirait « proposition puis rien ».
    // Le Mitarbeiter n'en reçoit AUCUNE (Wortlaut n°32 : la note est interne).
    try {
      await notificationsRepository.sende({
        an: "dispo:einsatzleiter", typ: "notenvorschlag_offen", prioritaet: "wichtig",
        id: "notenvorschlag:" + neu.id,
        titel: "Notenpunkt vorgeschlagen",
        text: `${neu.notiz} — ${String((verlaufAkteur() || {}).drole || "").trim() === "mitarbeiter" ? "" : (delta > 0 ? "+" : "") + delta + " · "}zu entscheiden.`,   // mod-notation 1111 ⑤ : le compte Mitarbeiter n'a pas le barème (projection) — le serveur pose le vrai delta, la cloche ne devine pas de chiffre
        ziel: { view: "notation" },
      });
    } catch (e) { console.warn("[notation] notification", e); }
    return neu;
  },

  // ============================================================
  //  Z1 · Q2 6.V4 (13.12.2026, clé zwilling:q2_konzept_1213) — UN FAIT ENREGISTRÉ DEVIENT UNE PROPOSITION.
  //  Le même chemin que la ponctualité (décision n°20) : la machine propose, un homme tranche
  //  (`ereignisEntscheiden`). Seulement les sources objectives du barème que l'écran sait lire
  //  (zwillingRegler/q2/notationFakten.js) ; une par fait (quelle + refId) ; 0 point = rien ; aucune cloche
  //  au Mitarbeiter (la note est interne). Appelée seulement par l'écran Notation, sous la clé.
  // ============================================================
  async faktVorschlagen({ mitarbeiterId, quelle, refTabelle = null, refId, notiz = "", seit = null } = {}) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    if (!["tankbeleg_fehlt", "dokument_verspaetung"].includes(quelle)) throw new Error("Unbekannte Quelle");
    if (!clean(refId)) throw new Error("Ohne erfassten Fakt kein Vorschlag");
    const S = norm(await sGet(NOTATION_KEY, null));
    const liste = S.notenVorschlaege || [];
    const da = liste.find((v) => v && v.quelle === quelle && v.refId === refId && v.mitarbeiterId === mitarbeiterId);
    if (da) return da;
    if ((S.bewertungEreignisse || []).some((e) => e && e.quelle === quelle && e.refId === refId && e.mitarbeiterId === mitarbeiterId)) return null;
    const delta = deltaFuer(quelle, S.regeln);
    if (!delta) return null;
    const neu = { id: uid(), mitarbeiterId, quelle, delta, refTabelle: refTabelle || null, refId,
      notiz: clean(notiz) || null, am: seit || null, status: "vorgeschlagen", createdAt: jetzt(),
      entschiedenAm: null, entschiedenVon: null, begruendung: null, ereignisId: null };
    await sSet(NOTATION_KEY, { ...S, notenVorschlaege: [...liste, neu] });
    const offenVorher = liste.filter((v) => v && v.status === "vorgeschlagen").length;
    await spure({ aktion: "notenvorschlag_erstellt", ref: neu.id, vorher: String(offenVorher), nachher: String(offenVorher + 1),
      details: { mitarbeiterId, quelle, delta, refId } });
    return neu;
  },

  // ============================================================
  //  L'AUTRE MOITIÉ DE LA DÉCISION 20 : LA MAIN QUI TRANCHE.
  //
  //  Même forme que `schuldEntscheiden` (08.08.2026) — un motif obligatoire
  //  pour ce qui COÛTE, rien à justifier pour ce qui acquitte ; l'auteur, la
  //  date, l'ancien → nouveau au Verlauf. Accepter POSE l'événement par la
  //  porte normale (`bewertungHinzufuegen`, qui trace son propre ancien →
  //  nouveau de points) ; refuser n'écrit aucun point et garde la
  //  proposition, marquée `abgelehnt` : un constat refusé reste un constat,
  //  on ne l'efface pas de l'histoire.
  //
  //  RÉVERSIBLE, comme la Schuldfrage : re-décider un point déjà accepté
  //  retire l'événement qu'il avait posé (`bewertungZuruecknehmen`) — « une
  //  note punie pour une faute non établie est pire qu'une note trop douce ».
  // ============================================================
  async ereignisEntscheiden({ id, entscheidung, begruendung, wer }) {
    const fehler = vorschlagEntscheidungFehler({ entscheidung, begruendung });
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(NOTATION_KEY, null));
    const v = (S.notenVorschlaege || []).find((x) => x && x.id === id);
    if (!v) throw new Error("Vorschlag nicht gefunden");
    if (v.status === entscheidung) return v;
    // 18.10.2026 · train 4, colonne PRÜFSTAND (réparation ordonnée par
    // Proprietaire) — LA CINQUIÈME PORTE DE S179-6. Ses quatre sœurs
    // (schuldEntscheiden, stellungnahmeLoeschen, bewertungLoeschen,
    // bewertungZuruecknehmen) demandent `notenMonateFrei` ; celle-ci retirait
    // le point qu'une acceptation avait posé — daté, donc d'un mois qui peut
    // être photographié — sans rien demander. Même gabarit que
    // schuldEntscheiden (l.887) : les deux côtés comptent, le point qui part
    // (son propre mois) et celui qui entre (le mois d'aujourd'hui).
    // Le mot du refus est celui de la CASCADE (bewertungZuruecknehmen) : le
    // point déjà posé se REPREND. « Entscheidung » serait une paraphrase, et
    // le banc des fiches (l13, banc ⑦) la refuse : un motif se lit chez la
    // porte qui agit, pas chez celle qui transmet.
    await notenMonateFrei([
      ...((v.status === "angenommen" && v.ereignisId)
        ? (S.bewertungEreignisse || []).filter((e) => e && e.id === v.ereignisId) : []),
      ...(entscheidung === "angenommen" ? [{ createdAt: jetzt() }] : []),
    ], "Rücknahme");
    // Un point déjà posé par une acceptation précédente tombe d'abord : sans
    // cela, accepter puis refuser laisserait le malus debout sans décision.
    // S179-8 : par l'id de L'ÉVÉNEMENT que cette acceptation avait posé, pas
    // par le fait. Le filtre d'avant (mitarbeiterId + quelle + refId)
    // emportait aussi les autres points `puenktlichkeit` du même pointage.
    if (v.status === "angenommen" && v.ereignisId)
      await kv.bewertungZuruecknehmen({ mitarbeiterId: v.mitarbeiterId,
        quelle: v.quelle || "puenktlichkeit", refId: v.refId, ereignisId: v.ereignisId });   // Z1 Q2 6.V4 : la source de la proposition (toutes celles d'hier : puenktlichkeit)
    let ereignisId = null;
    if (entscheidung === "angenommen") {
      const e = await kv.bewertungHinzufuegen({
        mitarbeiterId: v.mitarbeiterId, quelle: v.quelle || "puenktlichkeit", delta: v.delta,   // Z1 Q2 6.V4 : idem
        refTabelle: v.refTabelle || "checkins", refId: v.refId || null,
        notiz: `${v.notiz} — angenommen: ${clean(begruendung)}`,
        erstelltVon: wer || null, clientRequestId: "vorschlag:" + v.id,   // mod-notation 1111 ② : le geste rejoué (collision sur l'écriture du statut, plus bas) retrouve SON point au lieu d'en poser un second
      });
      ereignisId = (e && e.id) || null;
    }
    const S2 = norm(await sGet(NOTATION_KEY, null));
    const neu = { ...v, status: entscheidung, entschiedenAm: jetzt(),
      entschiedenVon: wer || null, begruendung: clean(begruendung) || null, ereignisId };
    await sSet(NOTATION_KEY, { ...S2,
      notenVorschlaege: (S2.notenVorschlaege || []).map((x) => (x.id === id ? neu : x)) });
    await spure({ aktion: "notenvorschlag_entschieden", akteur: wer || null, ref: neu.id,
      vorher: v.status, nachher: entscheidung, grund: neu.begruendung,
      details: { mitarbeiterId: neu.mitarbeiterId, quelle: neu.quelle,
        delta: entscheidung === "angenommen" ? neu.delta : 0, refId: neu.refId, minutenVerspaetung: neu.minutenVerspaetung ?? null, baustelle: neu.baustelle || null, datum: neu.am || null } });
    // La question a sa réponse : elle cesse d'être posée (même règle que
    // partout dans ce module — « une notification qui reste après coup fait
    // douter de toutes les autres »).
    try { await notificationsRepository.zurueckziehen("notenvorschlag:" + neu.id); }
    catch (e) { console.warn("[notation] Meldung zurückziehen", e); }
    return neu;
  },

  // ---------- Stellungnahmen ----------
  async stellungnahmeSpeichern(s) {
    const fehler = stellungnahmeFehler(s);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(NOTATION_KEY, null));
    const felder = {
      baustelle: clean(s.baustelle), schichtRef: s.schichtRef || null,
      betreff: clean(s.betreff), text: clean(s.text) || null,
      status: s.status || (s.id && (S.stellungnahmen.find((x) => x && x.id === s.id) || {}).status) || "offen", verursacher: [...new Set(s.verursacher || [])],
      erstelltVon: s.erstelltVon || null,
    };
    const alt = s.id && S.stellungnahmen.find((x) => x.id === s.id);
    // 17.09.2026 (Gate Sweep ⑦) — DEUX CONSTATS FONT DEUX AFFAIRES, UN DOUBLE
    // CLIC N'EN FAIT QU'UNE. La décision de la maison est mesurée (banc R20,
    // « le meme constat ouvert deux fois reste deux affaires distinctes ») :
    // ce n'est donc pas au contenu qu'on reconnaît un doublon, c'est à la
    // CLEF DE L'APPELANT — le mot que la maison emploie déjà pour cela
    // (`clientRequestId`, kraftstoff l.359). Le formulaire la frappe en
    // s'ouvrant : deux ouvertures font deux clefs, un second envoi du même
    // formulaire n'en a qu'une, et la porte rend l'affaire déjà ouverte.
    const clientRequestId = clean(s.clientRequestId) || null;
    const gleicherRuf = clientRequestId
      && S.stellungnahmen.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    // DÉCISION 08.08.2026 : nommer quelqu'un n'abaisse plus sa note. On ne
    // garde que les décisions DÉJÀ prises, pour les gens encore nommés ;
    // retirer quelqu'un de la liste efface sa décision — et son malus.
    const alteSchuld = (alt && alt.schuldfrage) || {};
    const schuldfrage = {};
    for (const maId of felder.verursacher)
      if (alteSchuld[maId]) schuldfrage[maId] = alteSchuld[maId];
    // 05.09.2026 — S65, même règle pour la RÉPONSE que pour la décision :
    // retirer quelqu'un de la liste retire sa version des faits avec lui.
    // Garder le texte d'un homme qu'on ne met plus en cause, ce serait
    // conserver une déposition dans un dossier qui ne le concerne plus.
    const alteAntworten = (alt && alt.antworten) || {};
    const antworten = {};
    for (const maId of felder.verursacher)
      if (alteAntworten[maId]) antworten[maId] = alteAntworten[maId];
    const neu = alt
      ? { ...alt, ...felder, schuldfrage, antworten, updatedAt: jetzt() }
      : { id: s.id || uid(), ...felder, schuldfrage, antworten, clientRequestId,
          createdAt: jetzt(), updatedAt: jetzt() };
    let S2 = { ...S, stellungnahmen: alt ? S.stellungnahmen.map((x) => x.id === neu.id ? neu : x) : [...S.stellungnahmen, neu] };
    // Les malus des Mitarbeiter retirés de la liste tombent avec eux : la
    // note ne doit pas rester punie pour une mise en cause abandonnée.
    const nochGenannt = new Set(neu.verursacher);
    S2 = { ...S2, bewertungEreignisse: S2.bewertungEreignisse.filter((e) =>
      !(e.quelle === "stellungnahme" && e.refId === neu.id && !nochGenannt.has(e.mitarbeiterId))) };
    await notenMonateFrei(S.bewertungEreignisse.filter((e) => !S2.bewertungEreignisse.includes(e)), "Rücknahme"); await sSet(NOTATION_KEY, S2);   // REV33 : retirer un nommé reprend son malus — même verrou de mois clos que les cinq portes sœurs (S179-6)
    // AUDIT 24.07 : une Stellungnahme demandée à un Mitarbeiter ne lui était
    // signalée par RIEN — donc jamais répondue, et sa note en pâtissait sans
    // qu'il ait eu la moindre occasion de s'expliquer.
    // 03.09.2026 — remonté d'un cran (il vivait dans la branche `else`) pour
    // que la trace posée plus bas puisse dire QUI entre et QUI sort de la
    // liste. Aucun changement de comportement : dans la branche `!alt`,
    // `alt` est absent, donc l'ensemble est vide.
    const warGenannt = new Set((alt && alt.verursacher) || []);
    if (!alt) {
      for (const maId of neu.verursacher) await bitteUmStellungnahme(neu, maId);
    } else {
      // n°204, deuxième chemin de retour : RETIRER QUELQU'UN DE LA LISTE LUI
      // RETIRE AUSSI SES CLOCHES. Son malus tombait déjà (ci-dessus) ; sa
      // demande d'explication, elle, restait — on continuait à réclamer sa
      // version d'une affaire où il n'est plus nommé.
      for (const maId of warGenannt)
        if (!nochGenannt.has(maId)) await zieheMeldungenZurueck(neu.id, maId);
      // Et la lacune symétrique, même motif : quelqu'un AJOUTÉ à une affaire
      // déjà ouverte n'était prévenu de rien. Nommé sans être interrogé —
      // exactement l'injustice que le reste de ce correctif répare.
      if (neu.status === "offen")
        for (const maId of neu.verursacher)
          if (!warGenannt.has(maId)) await bitteUmStellungnahme(neu, maId);
    }
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (BEKANNT « notation »).
    // OUVRIR une mise en cause, c'est NOMMER des hommes dans une affaire qui
    // pèse sur leur note et leur réclamer leur version des faits ; la MODIFIER,
    // c'est en ajouter ou en retirer — et le retrait fait tomber leur malus
    // (ci-dessus) et leurs cloches (n°204). Trois gestes lourds, aucune ligne
    // au journal universel : `stellungnahmeStatus` (clôture) et
    // `stellungnahmeLoeschen` (suppression) tracent depuis ce matin, mais la
    // NAISSANCE du dossier — celle qu'on relit en premier — restait muette.
    // Le CHIFFRE de la note ne sort pas d'ici (Wortlaut 32 : elle reste
    // interne) : on compte les malus tombés, on ne dit pas leur valeur.
    // `akteur` n'est passé qu'à la CRÉATION : `erstelltVon` y nomme l'auteur
    // du geste ; à la modification il nomme encore le créateur d'origine, donc
    // on le tait et l'acteur de session répond (n°159) — on n'invente personne.
    const malusEntfernt = S.bewertungEreignisse.length - S2.bewertungEreignisse.length;
    await spure({
      aktion: alt ? "stellungnahme_geaendert" : "stellungnahme_erstellt",
      akteur: alt ? null : (neu.erstelltVon || null),
      ref: neu.id,
      vorher: alt ? (alt.status || null) : null,
      nachher: neu.status || null,
      details: {
        betreff: neu.betreff || null, baustelle: neu.baustelle || null,
        schichtRef: neu.schichtRef || null,
        verursacher: neu.verursacher.length,
        neuGenannt: neu.verursacher.filter((m) => !warGenannt.has(m)).length,
        nichtMehrGenannt: [...warGenannt].filter((m) => !nochGenannt.has(m)).length,
        malusEntfernt,
      },
    });
    return neu;
  },


  // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) : `wer` est
  // ACCEPTÉ, jamais exigé. Aucun appelant ne le passe encore
  // (components/StellungnahmeBereich.jsx l.319 appelle `no.stellungnahmeStatus
  // ({ id, status: "erledigt" })`) ; quand il manque, `logEreignis` reprend
  // l'acteur de session déclaré au login (n°159). Lecture la plus prudente :
  // on n'invente aucun auteur et aucun appel existant ne casse.
  // ============================================================
  //  05.09.2026 — S65 · « DIE NOTE, DIE EINER ENTSCHEIDUNG FOLGT ».
  //  LA RÉPONSE NE REVENAIT PAS DANS L'AFFAIRE.
  //
  //  Mesuré au code sur le chemin réel : `bitteUmStellungnahme` envoie la
  //  question et l'atterrit sur le formulaire Gespräch (n°205) ; le texte de
  //  l'homme repart alors en Antrag LIBRE, sans un lien vers l'affaire. Côté
  //  Disposition, l'écran Notation n'a donc jamais rien à montrer : celui qui
  //  doit trancher la Schuldfrage lit « offen », voit le bouton ⚖, et décide
  //  sans la version de l'intéressé — que l'app avait pourtant réclamée.
  //  Trois manques d'un seul tenant : aucun champ où ranger la réponse,
  //  aucune trace `stellungnahme_beantwortet` au journal, aucune cloche de
  //  retour vers le demandeur.
  //
  //  CETTE PORTE-CI les répare et RIEN DE PLUS :
  //   ① identité   — l'affaire existe, et l'homme y est NOMMÉ (même garde et
  //                  même ordre que `schuldEntscheiden` : « il n'est pas
  //                  nommé » reste le premier motif de refus) ;
  //   ② contenu    — `stellungnahmeAntwortFehler` : une réponse vide clôrait
  //                  la demande sans rien apporter au dossier ;
  //   ③ horodatage — `eingegangenAm` est ACCEPTÉ, jamais exigé : le S65 dit
  //                  la réponse écrite hors ligne à 06:05 et partie à 06:21 —
  //                  c'est l'heure de SAISIE qui fait foi, comme partout
  //                  ailleurs dans la maison. Sans elle, l'heure d'arrivée.
  //   ④ langue     — celle de l'auteur, conservée telle quelle : on ne
  //                  traduit pas la déposition de quelqu'un.
  //
  //  LE STATUT NE SE FERME QUE QUAND PLUS PERSONNE N'EST ATTENDU
  //  (`unbeantwortetVon`) : une affaire à trois hommes ne devient pas
  //  « erledigt » parce que le premier a parlé.
  //
  //  AUCUN CHIFFRE NE REDESCEND (Wortlaut 32) : la cloche de retour part vers
  //  la Disposition, elle ne dit rien au Mitarbeiter de sa note. Et répondre
  //  ne touche NI le malus NI la note : la note suit la DÉCISION, jamais la
  //  réponse — c'est le titre même du scénario.
  // ============================================================
  async stellungnahmeAntworten({ id, mitarbeiterId, text, sprache, wer, eingegangenAm }) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    const s = S.stellungnahmen.find((x) => x.id === id);
    if (!s) throw new Error("Stellungnahme nicht gefunden");
    if (!(s.verursacher || []).includes(mitarbeiterId))
      throw new Error("Mitarbeiter ist in dieser Stellungnahme nicht genannt");
    const fehler = stellungnahmeAntwortFehler({ text });
    if (fehler) throw new Error(fehler); const schon = (s.antworten || {})[mitarbeiterId]; if (schon && clean(schon.text) === clean(text)) return s;   // REV33 : la même réponse renvoyée (double tap, rejeu) n'écrit pas une seconde fois

    const antwort = {
      text: clean(text), sprache: clean(sprache) || null,
      beantwortetAm: eingegangenAm || jetzt(),
      erfasstAm: jetzt(), erfasstVon: wer || mitarbeiterId, ...(schon && clean(schon.text) ? { fruehere: [...(schon.fruehere || []), { text: schon.text, sprache: schon.sprache || null, beantwortetAm: schon.beantwortetAm || null, erfasstAm: schon.erfasstAm || null, erfasstVon: schon.erfasstVon || null }] } : {}),   // mod-notation 1111 ⑦ : la réponse remplacée reste au dossier — la dernière fait foi (S65), aucune déposition ne se perd
    };
    const neu = { ...s, updatedAt: jetzt(),
      antworten: { ...(s.antworten || {}), [mitarbeiterId]: antwort } };
    // Plus personne à interroger ⇒ la demande est close. Sinon elle reste
    // ouverte : il manque encore une voix au dossier.
    const offenBleibt = unbeantwortetVon(neu);
    if (!offenBleibt.length && neu.status === "offen") {
      neu.status = "erledigt";
      neu.erledigtAm = jetzt();
    }
    await sSet(NOTATION_KEY, { ...S,
      stellungnahmen: S.stellungnahmen.map((x) => x.id === id ? neu : x) });

    // n°158 — l'écriture laisse sa trace : ancien → nouveau statut, la
    // personne, l'horodatage. Le TEXTE ne va pas au journal universel (il
    // contient la version privée d'un homme sur une affaire qui pèse sur sa
    // note) ; on dit qu'il existe, sa longueur et sa langue.
    await spure({ aktion: "stellungnahme_beantwortet", akteur: wer || null,
      ref: { stellungnahmeId: id, mitarbeiterId, betreff: s.betreff || null,
        baustelle: s.baustelle || null },
      vorher: s.status || null, nachher: neu.status || null,
      details: { beantwortetAm: antwort.beantwortetAm, sprache: antwort.sprache,
        zeichen: antwort.text.length, nochOffen: offenBleibt.length } });

    // La question a sa réponse : elle cesse d'être posée. Même règle que
    // partout au-dessus — « une notification qui reste après coup fait douter
    // de toutes les autres ».
    try { await notificationsRepository.zurueckziehen(MELDUNG_BITTE(id, mitarbeiterId)); }
    catch (e) { console.warn("[notation] Meldung zurückziehen", e); }
    // Et le demandeur apprend qu'on lui a répondu — sans quoi la réponse
    // dort dans un écran que personne n'a de raison de rouvrir.
    try {
      await notificationsRepository.sende({
        an: "dispo:" + (s.erstelltVon || "einsatzleiter"),
        typ: "stellungnahme_beantwortet", prioritaet: "info",
        id: MELDUNG_ANTWORT(id, mitarbeiterId),
        titel: "Stellungnahme beantwortet",
        text: `${neu.betreff}${neu.baustelle ? " · " + neu.baustelle : ""}`
          + " — die Antwort liegt vor.",
        ziel: { view: "notation" },
      });
    } catch (e) { console.warn("[notation] notification", e); }
    return neu;
  },

  // ============================================================
  //  05.09.2026 (ÉCART ABBILDUNG) — « LE MITARBEITER RÉPOND DEPUIS SON
  //  TÉLÉPHONE, SANS CHARGER LE MAGASIN DES NOTES CHEZ LUI » (n°32 / n°205).
  //
  //  CE QUI MANQUAIT. La porte d'écriture existait (`stellungnahmeAntworten`,
  //  S65) et n'avait qu'UN appelant : `StellungnahmeBereich`, l'écran de la
  //  DISPOSITION — c'est-à-dire que l'homme dictait sa version à celui-là même
  //  qui allait le noter, et que la case « Stellungnahme, statut offen →
  //  erledigt, réponse en pl » du tableau S65 se lisait « côté Mitarbeiter »
  //  sur un écran qui n'existait pas. Le n°205 avait donné une destination à
  //  la QUESTION (le formulaire Gespräch) ; la RÉPONSE n'avait toujours pas de
  //  porte à lui.
  //
  //  POURQUOI UNE PORTE DE LECTURE SÉPARÉE, ET PAS `uebersicht()`. Le Wortlaut
  //  n°32 lui interdit la note — la sienne comme celle des autres — et
  //  `uebersicht()` rend TOUT : les `bewertungEreignisse` de la maison entière,
  //  les Schuldfragen, le barème. Le lui envoyer « puisque l'écran n'en
  //  affichera qu'une part » serait la faute exacte que le n°32 nomme : ce qui
  //  arrive dans le navigateur d'un homme est ce qu'il possède.
  //
  //  CE QUI SORT D'ICI, ET RIEN D'AUTRE : l'affaire où IL est nommé, son
  //  objet, son chantier, sa date — et SA réponse. JAMAIS `verursacher` (les
  //  autres noms de l'affaire ne le regardent pas), jamais `schuldfrage`,
  //  jamais un delta. Le texte de l'affaire (`text`) reste dehors lui aussi :
  //  il porte le récit de la Disposition sur des tiers.
  //
  //  LECTURE PURE — elle n'écrit rien, elle ne prend pas la file d'écriture.
  // ============================================================
  async meineStellungnahmen(mitarbeiterId) {
    const maId = clean(mitarbeiterId);
    if (!maId) return [];
    const S = norm(await sGet(NOTATION_KEY, null));
    return S.stellungnahmen
      .filter((s) => s && (s.verursacher || []).includes(maId))
      .map((s) => {
        const a = ((s.antworten || {})[maId]) || null;
        return {
          id: s.id,
          betreff: s.betreff || "",
          baustelle: s.baustelle || "",
          angefragtAm: s.createdAt || null,
          status: s.status || "offen",
          // « beantwortet » est la seule chose qu'il ait besoin de savoir de
          // l'état du dossier : a-t-on encore quelque chose à attendre de lui ?
          beantwortet: !!(a && clean(a.text)),
          antwort: a ? { text: a.text, sprache: a.sprache || null,
            beantwortetAm: a.beantwortetAm || null } : null, ...(bewertetSchliesst() ? { bewertet: schuldStand(s, maId, S.bewertungEreignisse).status !== "offen" } : {}),   // AUDIT2-1113 A2-gestes-13 (AUS) : jugé = le champ se ferme ; un booléen, jamais le chiffre (n°32)
        };
      })
      // La plus récente d'abord : c'est celle qu'on lui réclame.
      .sort((x, y) => String(y.angefragtAm || "").localeCompare(String(x.angefragtAm || "")));
  },

  async stellungnahmeStatus({ id, status, wer }) { if (status != null && !STELLUNGNAHME_STATUS.includes(status)) throw new Error("Unbekannter Status");   // E8 (AUD-BACK-G6-013) : offen | erledigt, comme le CHECK du miroir
    const S = norm(await sGet(NOTATION_KEY, null));
    const s = S.stellungnahmen.find((x) => x.id === id);
    if (!s) throw new Error("Stellungnahme nicht gefunden");
    // 17.10.2026 (BUGS-947 · train 4, D1) — LE MEME STATUT REPOSE N'EST PAS
    // UNE DECISION : le dossier porte deja ce mot, le second clic le rend tel
    // quel — pas de ligne « erledigt -> erledigt » au Verlauf, pas de nouvel
    // updatedAt.
    if ((s.status || null) === (status || null)) return s;
    const neu = { ...s, status, updatedAt: jetzt(),
      erledigtAm: status === "erledigt" ? jetzt() : null };
    await sSet(NOTATION_KEY, { ...S, stellungnahmen: S.stellungnahmen.map((x) => x.id === id ? neu : x) }); if (status === "erledigt") for (const maId of (s.verursacher || [])) { try { await notificationsRepository.zurueckziehen(MELDUNG_BITTE(id, maId)); } catch (e) { console.warn("[notation] Meldung zurückziehen", e); } }   // AUDIT2-1113 A2-gestes-06 : une affaire close ne réclame plus « Stellungnahme erbeten »
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) :
    // DÉCISION MUETTE réparée. Clore une Stellungnahme, c'est arrêter de
    // réclamer sa version des faits à des hommes NOMMÉS dans une affaire qui
    // pèse sur leur note (`verursacher`). `schuldEntscheiden`, deux méthodes
    // plus bas, trace déjà son ancien → nouveau ; cette porte-ci — celle du
    // bouton « erledigt » — ne laissait rien du tout.
    // Cahier §1 : ancien → nouveau statut, la personne, l'horodatage. Le
    // CHIFFRE de la note ne sort pas d'ici (Wortlaut 32 : la note reste
    // interne) — on nomme le dossier, pas le barème.
    await spure({ aktion: "stellungnahme_status_geaendert", akteur: wer || null,
      ref: id, vorher: s.status || null, nachher: status,
      details: { betreff: s.betreff || null, baustelle: s.baustelle || null,
        verursacher: (s.verursacher || []).length,
        datum: s.datum || null } });
    return neu;
  },

  /**
   * LA SCHULDFRAGE se tranche à la main (décision 08.08.2026). Seule cette
   * action fait bouger la note, et elle est réversible : revenir sur
   * « verschuldet » retire le malus. Rien de tout cela n'est montré au
   * Mitarbeiter (Wortlaut 32 : la note reste interne).
   */
  async schuldEntscheiden({ id, mitarbeiterId, entscheidung, begruendung, entschiedenVon }) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    if (!SCHULD_STATUS.includes(entscheidung)) throw new Error("Unbekannte Entscheidung");
    const S = norm(await sGet(NOTATION_KEY, null));
    const s = S.stellungnahmen.find((x) => x.id === id);
    if (!s) throw new Error("Stellungnahme nicht gefunden");
    if (!(s.verursacher || []).includes(mitarbeiterId))
      throw new Error("Mitarbeiter ist in dieser Stellungnahme nicht genannt");
    // n°203 — LA GARDE VIT ICI, pas seulement dans le bouton : un écran
    // désactivé est une politesse, pas une règle. Placée APRÈS l'identité,
    // pour qu'« il n'est pas nommé » reste le premier motif de refus — le
    // motif manquant n'a de sens que sur une affaire et une personne réelles.
    const fehler = schuldEntscheidungFehler({ entscheidung, begruendung });
    if (fehler) throw new Error(fehler);
    const war = (s.schuldfrage || {})[mitarbeiterId] || null; if (war && war.status === entscheidung && (war.begruendung || null) === (clean(begruendung) || null) && S.bewertungEreignisse.some((e) => e.quelle === "stellungnahme" && e.refId === id && e.mitarbeiterId === mitarbeiterId) === (entscheidung === "verschuldet")) return s;   // mod-notation 1111 ④ : le même verdict, même motif, malus en accord — le second tap n'est pas une décision (règle D1 du 17.10) ; un autre motif ou un malus disparu repassent
    const neu = { ...s, updatedAt: jetzt(), schuldfrage: { ...(s.schuldfrage || {}),
      [mitarbeiterId]: { status: entscheidung, begruendung: clean(begruendung) || null,
        entschiedenVon: entschiedenVon || null, entschiedenAm: jetzt() } } };

    // La note suit la décision — une seule fois, et jamais en double.
    const ohneMalus = S.bewertungEreignisse.filter((e) =>
      !(e.quelle === "stellungnahme" && e.refId === id && e.mitarbeiterId === mitarbeiterId));
    // Le malus est nommé AVANT d'être posé : la trace du Verlauf relit son
    // delta ici même au lieu de le recalculer. Deux calculs, ce serait deux
    // autorités pour le même point de note — et un jour deux chiffres.
    const malus = entscheidung === "verschuldet"
      ? { id: uid(), ...verursacherEreignis(mitarbeiterId, id, S.regeln, begruendung),
        erstelltVon: entschiedenVon || null, createdAt: jetzt() }
      : null;
    const bewertungEreignisse = malus ? [...ohneMalus, malus] : ohneMalus;

    // S179-6 : la décision POSE ou REPREND un point de note, daté. Les deux
    // côtés comptent — le malus qui part (son propre mois) et celui qui
    // entre (le mois d'aujourd'hui) : une garde de mois clos se pose sur
    // l'ancienne valeur comme sur la nouvelle.
    await notenMonateFrei([
      ...S.bewertungEreignisse.filter((e) => !ohneMalus.includes(e)),
      ...(malus ? [malus] : []),
    ], "Schuldfrage");

    await sSet(NOTATION_KEY, { ...S,
      stellungnahmen: S.stellungnahmen.map((x) => x.id === id ? neu : x),
      bewertungEreignisse });

    // ---------------------------------------------------------------
    // « notation.schuldEntscheiden declare un homme fautif et note son malus
    // sans une ligne au Verlauf » — 02.09.2026, agents (doctrine n°158 : une
    // écriture sans trace est une faute).
    //
    // La décision était pourtant la SEULE chose qui fasse bouger une note, et
    // elle ne laissait que l'objet métier (`entschiedenVon`/`entschiedenAm`),
    // enfermé dans state:notation : invisible à l'écran Verlauf, absent de
    // l'export CSV. Six mois plus tard, la note est basse et le journal
    // universel ne sait ni QUI a tranché, ni QUAND, ni POURQUOI.
    //
    // Cahier §1 : ancien → nouveau statut, motif quand il est obligatoire
    // (n°203, il l'est ici), personne + rôle. Le retrait (`offen`) se trace
    // au même titre : c'est lui qui rend le malus, et une reprise muette
    // ferait douter du chiffre autant que la décision muette.
    // ---------------------------------------------------------------
    const vorherige = ((s.schuldfrage || {})[mitarbeiterId] || {}).status || "offen";
    await spure({
      aktion: "schuldfrage_entschieden",
      akteur: entschiedenVon || null,
      vorher: vorherige, nachher: entscheidung,
      grund: clean(begruendung) || null,
      ref: { stellungnahmeId: id, mitarbeiterId, betreff: s.betreff || null,
        baustelle: s.baustelle || null },
      details: { malus: malus ? malus.delta : 0,
        bewertungId: malus ? malus.id : null,
        zurueckgenommen: ohneMalus.length !== S.bewertungEreignisse.length },
    });

    // §11.1 — la demande de Stellungnahme est close : sa cloche se retire.
    // Une notification qui reste après coup fait douter de toutes les autres.
    if (entscheidung !== "offen") {
      try { await notificationsRepository.zurueckziehen(MELDUNG_BITTE(id, mitarbeiterId)); }
      catch (e) { console.warn("[notation] Meldung zurückziehen", e); }
      // Le Mitarbeiter apprend l'issue — jamais le chiffre.
      try {
        await notificationsRepository.sende({
          an: "ma:" + mitarbeiterId, typ: "stellungnahme_entschieden",
          prioritaet: entscheidung === "verschuldet" ? "wichtig" : "info",
          id: MELDUNG_ISSUE(id, mitarbeiterId),
          titel: "Stellungnahme abgeschlossen",
          text: `${neu.betreff}${neu.baustelle ? " · " + neu.baustelle : ""} — `
            + (entscheidung === "kein_verschulden"
              ? "es wurde kein Verschulden festgestellt."
              : "die Sache wurde abschließend bewertet."),
          ziel: { tab: "antr" },
        });
      } catch (e) { console.warn("[notation] notification", e); }
    } else {
      // n°204 — LE RETRAIT REPREND CE QU'IL AVAIT DIT, ET REPOSE SA QUESTION.
      // L'issue annoncée devient fausse à la seconde où la décision tombe :
      // elle part. Et comme la question redevient ouverte, la demande
      // d'explication revient — sans elle, on rouvrirait un dossier sur le
      // dos de quelqu'un sans plus jamais lui demander sa version.
      try { await notificationsRepository.zurueckziehen(MELDUNG_ISSUE(id, mitarbeiterId)); }
      catch (e) { console.warn("[notation] Meldung zurückziehen", e); }
      if (neu.status === "offen" && unbeantwortetVon(neu).includes(mitarbeiterId)) await bitteUmStellungnahme(neu, mitarbeiterId);   // mod-notation 1111 ③ : sa version est déjà au dossier (S65) — on ne la lui réclame pas une seconde fois
    }
    return neu;
  },

  // ------------------------------------------------------------
  //  04.09.2026 — R6 · LE POINT DE NOTE POSÉ À LA MAIN SE REPREND.
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.163 « IRRÉVERSIBLE — la porte
  //  existe et est inatteignable » ; recommandation l.453.)
  //
  //  `bewertungZuruecknehmen` (plus haut) reprend un événement par son FAIT
  //  d'origine (`refId`) : c'est la reprise d'une DÉTECTION automatique, et
  //  elle reste telle quelle. Le −5 posé à la main par `objektivBuchen` n'a
  //  pas de fait d'origine — aucun `refId` ne lui est passé — donc aucune
  //  reprise ne pouvait l'atteindre. Cette porte-ci reprend un événement par
  //  SON PROPRE id, ce qu'aucune autre ne savait faire.
  //
  //  LES QUATRE VERROUS DE LA MAISON, dans l'ordre où ils se posent :
  //   ① identité   — un id qui ne désigne rien ne se corrige pas ;
  //   ② rôle       — `darfNoteKorrigieren` (les quatre profils qui portent
  //                  déjà la vue `notation`) ;
  //   ③ motif      — obligatoire : on ne remonte pas une note en silence,
  //                  exactement comme on ne la baisse pas sans motif (n°203) ;
  //   ④ mois clos  — `abschlussRepository.istGeschlossen(mois de l'événement)`.
  //                  La note ne paie personne, mais elle est DATÉE : un mois
  //                  photographié ne se réécrit pas par la bande.
  //
  //  AUCUNE CLOCHE : la note reste interne (Wortlaut 32, et l'écran le redit
  //  l.386 « Nur für Disposition & Leitung sichtbar — nie für den
  //  Mitarbeiter »). Prévenir l'homme du retrait d'un malus lui apprendrait
  //  qu'il en portait un. Il n'y a pas de demandeur ici : la trace suffit.
  async bewertungLoeschen({ bewertungId, grund, akteur, drole }) {
    const S = norm(await sGet(NOTATION_KEY, null));
    const b = S.bewertungEreignisse.find((e) => e && e.id === bewertungId) || null;
    const fehler = bewertungKorrekturFehler({ bewertung: b, drole, grund });
    if (fehler) throw new Error(fehler);
    const monat = bewertungMonat(b);
    if (monat && await abschlussRepository.istGeschlossen(monat))
      throw zuFehler("Monat ist abgeschlossen — Korrektur nicht möglich");
    const bleibt = S.bewertungEreignisse.filter((e) => e.id !== bewertungId);
    await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: bleibt });
    // §1 : ancien → nouveau, le motif, la personne. `vorher`/`nachher` = le
    // TOTAL de points de cet homme avant et après — l'état qui change, celui
    // qu'on relira dans six mois pour expliquer une note.
    const total = (liste) => liste
      .filter((x) => x.mitarbeiterId === b.mitarbeiterId)
      .reduce((s, x) => s + (+x.delta || 0), 0);
    await spure({ aktion: "bewertung_geloescht", akteur: akteur || null,
      ref: bewertungId, grund: clean(grund),
      vorher: String(total(S.bewertungEreignisse)), nachher: String(total(bleibt)),
      details: { mitarbeiterId: b.mitarbeiterId, quelle: b.quelle, delta: b.delta,
        notiz: b.notiz || null, monat: monat || null,
        erstelltVon: b.erstelltVon || null, erstelltAm: b.createdAt || null } });
    return { entfernt: 1, bewertung: b };
  },

  // 04.09.2026 — `grund` est OPTIONNEL dans la signature et OBLIGATOIRE à
  // l'écran (règle 1 de Proprietaire : la boîte exige un motif avant d'effacer une
  // affaire). Il n'est pas gardé ici par une exception : les appelants
  // techniques d'avant ce jour n'en passent pas, et refuser leur geste
  // effacerait une trace au lieu d'en ajouter une.
  async stellungnahmeLoeschen(id, grund = null) {
    const S = norm(await sGet(NOTATION_KEY, null));
    // Qui était nommé — À LIRE AVANT la suppression, sinon il ne reste
    // personne à qui reprendre la parole.
    const alt = S.stellungnahmen.find((x) => x.id === id);
    // 17.09.2026 (Gate Sweep ⑦) — une affaire déjà partie ne repart pas : le
    // second clic réécrivait le magasin et posait une seconde ligne pour un
    // dossier que plus rien ne nomme.
    if (!alt) return { id };
    // 17.09.2026 (Gate Sweep ⑤) — ET ELLE DIT POURQUOI. Le geste efface
    // l'affaire ET les points de note qu'elle avait posés ; l'écran l'exige
    // depuis le 04.09 (`StellungnahmeBereich.jsx`, `eingabe.pflicht`), la
    // porte ne s'en remettait qu'à lui.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    // S179-6 : l'effacement emporte les points de note de l'affaire. Si l'un
    // d'eux tombe dans un mois clos, la note de ce mois-là changerait après
    // sa photo — même verrou que `bewertungLoeschen`.
    await notenMonateFrei(S.bewertungEreignisse.filter((e) =>
      e.quelle === "stellungnahme" && e.refId === id), "Löschen");
    // Supprimer l'affaire efface le malus qu'elle avait posé : sans cela, la
    // note restait punie pour une Stellungnahme qui n'existe plus.
    await sSet(NOTATION_KEY, { ...S,
      stellungnahmen: S.stellungnahmen.filter((x) => x.id !== id),
      bewertungEreignisse: S.bewertungEreignisse.filter((e) =>
        !(e.quelle === "stellungnahme" && e.refId === id)) });
    // n°204, troisième chemin de retour : une affaire supprimée ne réclame
    // plus rien et n'annonce plus rien. Sans cela le Mitarbeiter gardait
    // « explique-toi » sur un dossier qui n'existe plus — impossible à
    // classer, impossible à comprendre.
    for (const maId of ((alt && alt.verursacher) || [])) { await zieheMeldungenZurueck(id, maId); try { await notificationsRepository.zurueckziehen(MELDUNG_ANTWORT(id, maId)); } catch (e) { console.warn("[notation] Meldung zurückziehen", e); } }   // AUDIT2-1113 A2-gestes-11 : la cloche bureau « beantwortet » tombe aussi
    // 03.09.2026 — banc SPUR (A10). Ce geste efface une AFFAIRE et le malus
    // qu'elle portait : deux notes bougent d'un coup. C'est l'acte qu'on relit
    // le plus tard, quand plus personne ne se souvient — il se nomme (n°129).
    await spure({ aktion: "stellungnahme_geloescht", ref: id,
      grund: clean(grund) || null,
      vorher: alt ? (alt.status || alt.titel || null) : null, nachher: null,
      details: alt ? { titel: alt.titel || null, status: alt.status || null,
        verursacher: alt.verursacher || [],
        malusEntfernt: S.bewertungEreignisse.filter((e) =>
          e.quelle === "stellungnahme" && e.refId === id).length } : { unbekannt: true } });
    return { id };
  },
};

// R33 (Etappe 2) — DAS MITARBEITERKONTO SCHREIBT HIER NUR SEINE ANTWORT.
// `torWache` schweigt vor "mitarbeiter" (kein Profil der Matrix) : die Porte
// nahm vom Mitarbeiterkonto jede Bewertung, Schuldfrage und Regel an. Wie
// `anschlaege#migriereVomLegacy` lehnt die Porte das Konto selbst ab. Offen
// bleiben seine Antwort (`stellungnahmeAntworten` prüft, dass er genannt ist)
// und die Kaskaden (Check-in, Durchführung), die `ohneWache` tragen.
function maSperre() {
  const a = verlaufAkteur();
  if (a && String(a.drole || "").trim() === "mitarbeiter")
    throw new Error("Keine Berechtigung — das Mitarbeiterkonto schreibt keine Bewertungen");
}

const _notationRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },
  async regelnSpeichern(a) { maSperre(); return kv.regelnSpeichern(a); },
  async regelnZuruecksetzen(grund) { maSperre(); return kv.regelnZuruecksetzen(grund); },
  async regelnVerlauf(n) { return kv.regelnVerlauf(n); },
  async bewertungHinzufuegen(a) { maSperre(); return kv.bewertungHinzufuegen(a); },
  async bewertungEinmalig(a) { return kv.bewertungEinmalig(a); },
  async bewertungZuruecknehmen(a) { return kv.bewertungZuruecknehmen(a); },
  // 17.09.2026 — les deux cascades ci-dessus reçoivent maintenant l'`akteur`
  // de qui les joue ; à défaut, elles lisent la session (`verlaufAkteur`).
  async puenktlichkeitBuchen(a) { return kv.puenktlichkeitBuchen(a); },
  // 04.09.2026 — la reprise du point posé par un check-in (cascade de
  // `antraege#checkinKorrigieren`, exposée aussi au hook de l'écran Notation :
  // une porte sans appelant d'écran est un travail mort).
  async puenktlichkeitStornieren(refId, akteur) { return kv.puenktlichkeitStornieren(refId, akteur); },
  // 05.09.2026 — décision n°20 : la MAIN qui tranche la proposition. Elle
  // vivait sur le backend et n'était sur aucune façade : « proposition puis
  // décision humaine » se serait lu « proposition puis rien », personne
  // n'ayant de porte pour décider. Même rang que `schuldEntscheiden`.
  /** @rueckweg bewertungZuruecknehmen — accepter une proposition POSE un
   *  malus ; c'est lui qui se reprend, et la porte le fait elle-même quand on
   *  rejuge (l.441 : un « angenommen » repris avant de trancher autrement).
   *  La décision, elle, se rejuge par le même geste — comme la Schuldfrage. */
  async ereignisEntscheiden(a) { maSperre(); return kv.ereignisEntscheiden(a); },
  async faktVorschlagen(a) { maSperre(); return kv.faktVorschlagen(a); },   // Z1 Q2 6.V4
  async stellungnahmeSpeichern(a) { maSperre(); return kv.stellungnahmeSpeichern(a); },
  async stellungnahmeAntworten(a) { await eigeneAntwortPruefen(a); return kv.stellungnahmeAntworten(a); },   // R33 E3 : le compte Mitarbeiter ne répond que pour lui-même (antwortIdentitaet.js)
  // 05.09.2026 (ÉCART ABBILDUNG) — la LECTURE ÉTROITE du téléphone : ce que
  // le Mitarbeiter a le droit de voir de son affaire, et pas un champ de plus
  // (n°32). Déclarée `nurLesen` plus bas : elle n'écrit rien, elle ne doit
  // donc pas attendre derrière la file d'écriture du magasin.
  async meineStellungnahmen(maId) { return kv.meineStellungnahmen(maId); },
  async stellungnahmeStatus(a) { maSperre(); return kv.stellungnahmeStatus(a); },
  /** @rueckweg bewertungZuruecknehmen — trancher une faute POSE un malus ;
   *  c'est lui qui se reprend, et la décision elle-même se rejuge (la
   *  Schuldfrage est révisable par construction : le même geste repose
   *  l'autre statut pour la même personne). */
  async schuldEntscheiden(a) { maSperre(); return kv.schuldEntscheiden(a); },
  async bewertungLoeschen(a) { maSperre(); return kv.bewertungLoeschen(a); },
  async stellungnahmeLoeschen(id, grund) { maSperre(); return kv.stellungnahmeLoeschen(id, grund); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const notationRepository = seriellesRepository(NOTATION_KEY, _notationRepositoryRoh, { nurLesen: ["uebersicht", "meineStellungnahmen"],
  // 17.09.2026 — domaine `notation` (vue du meme nom). QUATRE CASCADES
  // RESTENT DEHORS, toutes verifiees : la Durchfuehrung reprend ou pose une
  // note quand le constat change, les Antraege posent et annulent la
  // ponctualite d'un check-in.
  wache: torWache("notation", {
    ohneWache: ["bewertungZuruecknehmen", "bewertungEinmalig", "puenktlichkeitBuchen", "puenktlichkeitStornieren", "regelnVerlauf"],
  }),
});

// ============================================================
//  Seed DÉMO — 1 Stellungnahme ouverte (chantier + Verursacher → note
//  baissée) + composantes objectives (bestätigt-Quote & Pünktlichkeit) pour
//  quelques MA, afin que la « Note objective » soit visible à côté de la
//  note manuelle (★). ids MA = ceux de demoData().
// ============================================================
export function seedeDemoNotation(mitarbeiter = []) {
  const jetztIso = jetzt();
  const id = (n) => (mitarbeiter[n] && mitarbeiter[n].id) || null;
  const timon = id(1) || "linus-tannreich";
  const milan = id(3) || "sverre-morgental";
  const dorian = id(0) || "enno-sandmark";

  const ev = (mitarbeiterId, quelle, delta, notiz, ref) => ({
    id: "bw-" + quelle + "-" + mitarbeiterId, mitarbeiterId, quelle, delta,
    refTabelle: ref || null, refId: null, notiz, erstelltVon: null, createdAt: jetztIso,
  });

  // Composantes objectives (bestätigt-Quote fristgerecht + Pünktlichkeit) :
  // chaque quote %<100 se traduit par un delta négatif (100−quote réparti sur
  // les 2 composantes), pour que la note objective 0–100 reflète les quotes.
  const komp = (maId, best, pkt) => [
    ev(maId, "bestaetigungs_quote", Math.round((best - 100) / 2), `Bestätigungs-Quote ${best}%`),
    ev(maId, "puenktlichkeit", Math.round((pkt - 100) / 2), `Pünktlichkeit ${pkt}% (Check-in)`),
  ];

  const stellungnahmeId = "st-demo-kl";
  const bewertungEreignisse = [
    ...komp(dorian, 98, 96),      // ~ gut
    ...komp(timon, 74, 68),       // ~ mittel
    ...komp(milan, 60, 55),       // ~ schwach
    // Milan : la faute a été TRANCHÉE (verschuldet) — d'où le malus.
    // Timon est nommé dans la même affaire, mais rien n'a été décidé : sa
    // note ne bouge pas, et la question apparaît dans la file de la Dispo.
    { id: "bw-st-milan", mitarbeiterId: milan, quelle: "stellungnahme", delta: -5,
      refTabelle: "stellungnahmen", refId: stellungnahmeId,
      notiz: "Verschulden festgestellt (Stellungnahme)", erstelltVon: null, createdAt: jetztIso },
  ];

  const stellungnahmen = [
    // baustelle = un vrai nom de Kasten de la démo → le bandeau de rappel
    // apparaît à la planification de ce chantier (Wortlaut §2.6).
    { id: stellungnahmeId, baustelle: "Kaiserslautern Hbf", schichtRef: null,
      betreff: "Sicherheitsverstoß — Warnkleidung nicht getragen",
      text: "Beim Kontrollgang ohne Warnweste angetroffen; Kunde hat sich beschwert.",
      status: "offen", verursacher: [milan, timon].filter(Boolean),
      schuldfrage: { [milan]: { status: "verschuldet",
        begruendung: "Verstoß eingeräumt; Warnweste lag im Fahrzeug.",
        entschiedenVon: "einsatzleiter", entschiedenAm: jetztIso } },
      erstelltVon: "einsatzleiter",
      createdAt: jetztIso, updatedAt: jetztIso },
  ];

  sSet(NOTATION_KEY, { bewertungEreignisse, stellungnahmen });
  try { queryClient.invalidateQueries({ queryKey: ["notation"] }); } catch { /* hors React */ }
}

// AUDIT2-1113 · A2-gestes-07 — LA DEMANDE MÈNE AU DOSSIER (décision du propriétaire, 13.11 04:40Z, choix a).
// AUS (aujourd'hui, n°205) : `{tab:"antr", modal:"gespraech"}` ouvre le formulaire « Gespräch » PAR-DESSUS la carte
// MaStellungnahme ; ce qu'il y écrit part en demande d'entretien, détachée de l'affaire.
// EIN : `{tab:"antr"}` seul — l'onglet où vit la carte de réponse (`MaStellungnahme`, App.jsx tab antr), dont la
// réponse va dans `stellungnahme.antworten`. Le formulaire Gespräch reste ouvert par son bouton. Fiche : docs/schalter/notation-bitte-zur-karte.md.
export const BITTE_ZUR_KARTE_SCHALTER = "notation:bitte_zur_karte";
function bitteZurKarte() {
  try { return schalterAn(BITTE_ZUR_KARTE_SCHALTER); } catch { return false; }
}

// AUDIT2-1113 · A2-gestes-13 — UNE FOIS LA FAUTE JUGÉE, LA CARTE DU MA DIT « bewertet » ET FERME LE CHAMP
// (décision du propriétaire, 13.11 05:00Z, choix a). Aujourd'hui la cloche dit « Stellungnahme abgeschlossen » pendant
// que la carte réclame encore « Antwort steht aus » avec son champ. Sous l'interrupteur `notation:bewertet_schliesst`
// (AUS = aujourd'hui, la lecture étroite ne porte pas le champ `bewertet`). Fiche : docs/schalter/notation-bewertet-schliesst.md.
export const BEWERTET_SCHLIESST_SCHALTER = "notation:bewertet_schliesst";
function bewertetSchliesst() {
  try { return schalterAn(BEWERTET_SCHLIESST_SCHALTER); } catch { return false; }
}
