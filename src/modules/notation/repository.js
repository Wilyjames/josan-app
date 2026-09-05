// ============================================================
//  Repository Notation — bewertung (ma_bewertung_ereignisse) + stellungnahmen
//  (+ verursacher). Backend 'kv' sur state:notation (mode démo = même code que
//  la prod). Le miroir 'tables' arrivera avec la bascule, comme les autres
//  modules P5. Ajouter un Verursacher crée AUTOMATIQUEMENT un événement négatif
//  (miroir du trigger stellungnahme_verursacher_bewertung).
//
//  03.09.2026 — WILFRID TRANCHE (« toutes les corrections », banc SPUR A13) :
//  `stellungnahmeStatus` — le bouton « erledigt » — écrit désormais ancien →
//  nouveau au journal universel, comme `schuldEntscheiden` le fait déjà.
//  Clore une Stellungnahme, c'est arrêter de réclamer leur version des faits
//  à des hommes nommés dans une affaire qui pèse sur leur note ; le chiffre
//  de la note, lui, ne sort pas d'ici (Wortlaut 32 : la note reste interne).
// ============================================================
import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { clean } from "../../lib/format.js";
import { logEreignis, verlaufListe } from "../../lib/verlauf.js";
import {
  stellungnahmeFehler, verursacherEreignis, puenktlichkeitDelta, SCHULD_STATUS,
  regelnFehler, notationRegelnMitStandard, schuldEntscheidungFehler,
  // 04.09.2026 — R6 : la reprise d'un point de note posé à la main.
  bewertungKorrekturFehler, bewertungMonat,
  // 05.09.2026 — S65 : la réponse du Mitarbeiter revient DANS l'affaire.
  stellungnahmeAntwortFehler, unbeantwortetVon,
} from "./logic.js";
// 04.09.2026 — R6 : le verrou du mois clos. Une note est DATÉE ; un mois
// photographié ne se réécrit pas par la bande (règle posée par Wilfrid).
import { abschlussRepository } from "../abschluss/repository.js";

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

const LEER = { bewertungEreignisse: [], stellungnahmen: [], regeln: null };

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
      ziel: { tab: "antr", modal: "gespraech" },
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
  try { await logEreignis({ domaene: "notation", ...e }); }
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
    await sSet(NOTATION_KEY, { ...S, regeln });
    // n°206 : enregistrer un barème identique n'est pas un changement — une
    // trace de non-événement rend le journal illisible, donc inutile.
    if (d.anzahl) await spure({ aktion: "bewertungsregeln_geaendert",
      vorher: d.vorher, nachher: d.nachher, details: { geaendert: d.anzahl } });
    return regeln;
  },

  /** Revenir au barème d'origine. */
  async regelnZuruecksetzen() {
    const S = norm(await sGet(NOTATION_KEY, null));
    const d = regelnDiff(S.regeln, null);
    await sSet(NOTATION_KEY, { ...S, regeln: null });
    // Revenir au standard est un changement comme un autre : il change ce
    // que coûtera la prochaine faute, donc il se trace.
    if (d.anzahl) await spure({ aktion: "bewertungsregeln_zurueckgesetzt",
      vorher: d.vorher, nachher: d.nachher, details: { geaendert: d.anzahl } });
    return notationRegelnMitStandard(null);
  },

  // ---------- Bewertung ----------
  /** Ajoute un événement de notation (manuel ou auto). */
  async bewertungHinzufuegen(e) {
    if (!e || !e.mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    const neu = {
      id: e.id || uid(), mitarbeiterId: e.mitarbeiterId,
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
  async bewertungEinmalig({ mitarbeiterId, quelle, delta, refTabelle, refId, notiz, erstelltVon }) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    if (refId && S.bewertungEreignisse.some((e) => e.quelle === quelle && e.refId === refId && e.mitarbeiterId === mitarbeiterId))
      return null; // déjà compté
    return kv.bewertungHinzufuegen({ mitarbeiterId, quelle, delta, refTabelle, refId, notiz, erstelltVon });
  },

  /** Retire un événement posé par une détection automatique, quand le fait
   *  lui-même est annulé (SCÉNARIO 1B : l'Einsatzplaner constate « nicht
   *  durchgeführt », puis reconnaît son erreur). Sans cela, la note du
   *  Mitarbeiter reste punie pour une faute qui n'a pas eu lieu — et il n'a
   *  aucun moyen de le faire corriger. */
  async bewertungZuruecknehmen({ mitarbeiterId, quelle, refId }) {
    if (!mitarbeiterId || !refId) return { entfernt: 0 };
    const S = norm(await sGet(NOTATION_KEY, null));
    const bleibt = S.bewertungEreignisse.filter((e) =>
      !(e.mitarbeiterId === mitarbeiterId && e.refId === refId && (!quelle || e.quelle === quelle)));
    const entfernt = S.bewertungEreignisse.length - bleibt.length;
    if (entfernt) await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: bleibt });
    // 03.09.2026 — banc SPUR (A10). Reprendre un malus REMONTE une note. Sans
    // trace, la note change sans que personne puisse dire pourquoi — le tort
    // même que `schuldEntscheiden` a déjà réparé (§1 : ancien → nouveau).
    // Rien n'a bougé ⇒ rien à écrire : une trace pour zéro suppression serait
    // du bruit dans le journal que l'écran Verlauf relit.
    if (entfernt) {
      const weg = S.bewertungEreignisse.filter((e) => !bleibt.includes(e));
      const punkte = weg.reduce((s, e) => s + (+e.delta || 0), 0);
      await spure({ aktion: "bewertung_zurueckgenommen", ref: refId,
        vorher: String(S.bewertungEreignisse.length), nachher: String(bleibt.length),
        details: { mitarbeiterId, quelle: quelle || null, entfernt, punkte } });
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
  async puenktlichkeitStornieren(refId) {
    const ref = typeof refId === "object" && refId ? (refId.refId || refId.checkinId) : refId;
    if (!ref) return { entfernt: 0, punkte: 0 };
    const S = norm(await sGet(NOTATION_KEY, null));
    const weg = S.bewertungEreignisse.filter(
      (e) => e && e.quelle === "puenktlichkeit" && e.refId === ref);
    if (!weg.length) return { entfernt: 0, punkte: 0 };
    const bleibt = S.bewertungEreignisse.filter((e) => !weg.includes(e));
    await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: bleibt });
    // §1 : ancien → nouveau. Ce qui change, c'est le TOTAL de points de cet
    // homme — l'état qu'on relira dans six mois pour expliquer sa note.
    const maId = weg[0].mitarbeiterId;
    const total = (liste) => liste
      .filter((x) => x.mitarbeiterId === maId)
      .reduce((s, x) => s + (+x.delta || 0), 0);
    const punkte = weg.reduce((s, e) => s + (+e.delta || 0), 0);
    await spure({ aktion: "puenktlichkeit_storniert", ref,
      vorher: String(total(S.bewertungEreignisse)), nachher: String(total(bleibt)),
      details: { mitarbeiterId: maId, entfernt: weg.length, punkte,
        notiz: weg[0].notiz || null } });
    return { entfernt: weg.length, punkte, mitarbeiterId: maId };
  },

  /** Événement de ponctualité déduit d'un check-in (retard en minutes),
   *  au barème réglé par l'entreprise. */
  async puenktlichkeitBuchen({ mitarbeiterId, minutenVerspaetung, refId }) {
    const S = norm(await sGet(NOTATION_KEY, null));
    return kv.bewertungHinzufuegen({
      mitarbeiterId, quelle: "puenktlichkeit",
      delta: puenktlichkeitDelta(minutenVerspaetung, S.regeln),
      refTabelle: "checkins", refId: refId || null,
      notiz: `Check-in: ${(+minutenVerspaetung || 0) <= 0 ? "pünktlich" : (+minutenVerspaetung) + " Min. später"}`,
    });
  },

  // ---------- Stellungnahmen ----------
  async stellungnahmeSpeichern(s) {
    const fehler = stellungnahmeFehler(s);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(NOTATION_KEY, null));
    const felder = {
      baustelle: clean(s.baustelle), schichtRef: s.schichtRef || null,
      betreff: clean(s.betreff), text: clean(s.text) || null,
      status: s.status || "offen", verursacher: [...new Set(s.verursacher || [])],
      erstelltVon: s.erstelltVon || null,
    };
    const alt = s.id && S.stellungnahmen.find((x) => x.id === s.id);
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
      : { id: s.id || uid(), ...felder, schuldfrage, antworten, createdAt: jetzt(), updatedAt: jetzt() };
    let S2 = { ...S, stellungnahmen: alt ? S.stellungnahmen.map((x) => x.id === neu.id ? neu : x) : [...S.stellungnahmen, neu] };
    // Les malus des Mitarbeiter retirés de la liste tombent avec eux : la
    // note ne doit pas rester punie pour une mise en cause abandonnée.
    const nochGenannt = new Set(neu.verursacher);
    S2 = { ...S2, bewertungEreignisse: S2.bewertungEreignisse.filter((e) =>
      !(e.quelle === "stellungnahme" && e.refId === neu.id && !nochGenannt.has(e.mitarbeiterId))) };
    await sSet(NOTATION_KEY, S2);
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


  // 03.09.2026 — WILFRID TRANCHE (« toutes les corrections », A13) : `wer` est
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
    if (fehler) throw new Error(fehler);

    const antwort = {
      text: clean(text), sprache: clean(sprache) || null,
      beantwortetAm: eingegangenAm || jetzt(),
      erfasstAm: jetzt(), erfasstVon: wer || mitarbeiterId,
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

  async stellungnahmeStatus({ id, status, wer }) {
    const S = norm(await sGet(NOTATION_KEY, null));
    const s = S.stellungnahmen.find((x) => x.id === id);
    if (!s) throw new Error("Stellungnahme nicht gefunden");
    const neu = { ...s, status, updatedAt: jetzt(),
      erledigtAm: status === "erledigt" ? jetzt() : null };
    await sSet(NOTATION_KEY, { ...S, stellungnahmen: S.stellungnahmen.map((x) => x.id === id ? neu : x) });
    // 03.09.2026 — WILFRID TRANCHE (« toutes les corrections », A13) :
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
      if (neu.status === "offen") await bitteUmStellungnahme(neu, mitarbeiterId);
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
      throw new Error("Monat ist abgeschlossen — Korrektur nicht möglich");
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
  // l'écran (règle 1 de Wilfrid : la boîte exige un motif avant d'effacer une
  // affaire). Il n'est pas gardé ici par une exception : les appelants
  // techniques d'avant ce jour n'en passent pas, et refuser leur geste
  // effacerait une trace au lieu d'en ajouter une.
  async stellungnahmeLoeschen(id, grund = null) {
    const S = norm(await sGet(NOTATION_KEY, null));
    // Qui était nommé — À LIRE AVANT la suppression, sinon il ne reste
    // personne à qui reprendre la parole.
    const alt = S.stellungnahmen.find((x) => x.id === id);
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
    for (const maId of ((alt && alt.verursacher) || [])) await zieheMeldungenZurueck(id, maId);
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

const _notationRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },
  async regelnSpeichern(a) { return kv.regelnSpeichern(a); },
  async regelnZuruecksetzen() { return kv.regelnZuruecksetzen(); },
  async regelnVerlauf(n) { return kv.regelnVerlauf(n); },
  async bewertungHinzufuegen(a) { return kv.bewertungHinzufuegen(a); },
  async bewertungEinmalig(a) { return kv.bewertungEinmalig(a); },
  async bewertungZuruecknehmen(a) { return kv.bewertungZuruecknehmen(a); },
  async puenktlichkeitBuchen(a) { return kv.puenktlichkeitBuchen(a); },
  // 04.09.2026 — la reprise du point posé par un check-in (cascade de
  // `antraege#checkinKorrigieren`, exposée aussi au hook de l'écran Notation :
  // une porte sans appelant d'écran est un travail mort).
  async puenktlichkeitStornieren(refId) { return kv.puenktlichkeitStornieren(refId); },
  async stellungnahmeSpeichern(a) { return kv.stellungnahmeSpeichern(a); },
  async stellungnahmeAntworten(a) { return kv.stellungnahmeAntworten(a); },
  async stellungnahmeStatus(a) { return kv.stellungnahmeStatus(a); },
  async schuldEntscheiden(a) { return kv.schuldEntscheiden(a); },
  async bewertungLoeschen(a) { return kv.bewertungLoeschen(a); },
  async stellungnahmeLoeschen(id, grund) { return kv.stellungnahmeLoeschen(id, grund); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const notationRepository = seriellesRepository(NOTATION_KEY, _notationRepositoryRoh, { nurLesen: ["uebersicht"] });

// ============================================================
//  Seed DÉMO — 1 Stellungnahme ouverte (chantier + Verursacher → note
//  baissée) + composantes objectives (bestätigt-Quote & Pünktlichkeit) pour
//  quelques MA, afin que la « Note objective » soit visible à côté de la
//  note manuelle (★). ids MA = ceux de demoData().
// ============================================================
export function seedeDemoNotation(mitarbeiter = []) {
  const jetztIso = jetzt();
  const id = (n) => (mitarbeiter[n] && mitarbeiter[n].id) || null;
  const teddy = id(1) || "teddy-noumsi";
  const mesut = id(3) || "mesut-akbas";
  const daniel = id(0) || "daniel-hebinger";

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
    ...komp(daniel, 98, 96),      // ~ gut
    ...komp(teddy, 74, 68),       // ~ mittel
    ...komp(mesut, 60, 55),       // ~ schwach
    // Mesut : la faute a été TRANCHÉE (verschuldet) — d'où le malus.
    // Teddy est nommé dans la même affaire, mais rien n'a été décidé : sa
    // note ne bouge pas, et la question apparaît dans la file de la Dispo.
    { id: "bw-st-mesut", mitarbeiterId: mesut, quelle: "stellungnahme", delta: -5,
      refTabelle: "stellungnahmen", refId: stellungnahmeId,
      notiz: "Verschulden festgestellt (Stellungnahme)", erstelltVon: null, createdAt: jetztIso },
  ];

  const stellungnahmen = [
    // baustelle = un vrai nom de Kasten de la démo → le bandeau de rappel
    // apparaît à la planification de ce chantier (Wortlaut §2.6).
    { id: stellungnahmeId, baustelle: "Kaiserslautern Hbf", schichtRef: null,
      betreff: "Sicherheitsverstoß — Warnkleidung nicht getragen",
      text: "Beim Kontrollgang ohne Warnweste angetroffen; Kunde hat sich beschwert.",
      status: "offen", verursacher: [mesut, teddy].filter(Boolean),
      schuldfrage: { [mesut]: { status: "verschuldet",
        begruendung: "Verstoß eingeräumt; Warnweste lag im Fahrzeug.",
        entschiedenVon: "einsatzleiter", entschiedenAm: jetztIso } },
      erstelltVon: "einsatzleiter",
      createdAt: jetztIso, updatedAt: jetztIso },
  ];

  sSet(NOTATION_KEY, { bewertungEreignisse, stellungnahmen });
  try { queryClient.invalidateQueries({ queryKey: ["notation"] }); } catch { /* hors React */ }
}
