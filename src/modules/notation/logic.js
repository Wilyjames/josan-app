// ============================================================
//  Logic Notation — fonctions PURES (testées).
//  P5 (§2.6, Wortlaut : « chaque Mitarbeiter doit pouvoir être noté »).
//  Miroir des tables public.ma_bewertung_ereignisse + public.stellungnahmen.
//    · La NOTE (zuverlaessigkeit) est une somme pondérée transparente
//      (Art. 22 DSGVO) : Startwert 100 + Σ delta, bornée [0,100].
//    · Note OBJECTIVE (composantes auto : taux bestätigt à temps +
//      ponctualité via check-in) montrée À CÔTÉ de la note manuelle (★ 0–5
//      des Stammdaten) — jamais visible du Mitarbeiter (§3.4, gate serveur).
//    · Stellungnahme : chantier + Mitarbeiter CONCERNÉ. Décision 08.08.2026
//      (Proprietaire) : « on doit manuellement trancher si c'est notre
//      Mitarbeiter qui a eu tort et dans ce cas sa note diminue. » Être
//      nommé dans une Stellungnahme n'est donc PAS une faute — c'est une
//      question ouverte. Tant que personne n'a tranché, la note ne bouge
//      pas d'un point. La décision est réversible : la retirer efface le
//      malus, parce qu'une note punie pour une faute non établie est pire
//      qu'une note trop douce.
// ============================================================
import { clean } from "../../lib/format.js"; import { berlinTag } from "../../lib/dates.js";   // mod-notation 1111 ① : le mois d'un point est celui de Berlin
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // W4 · 27.10.2026 : droits nommés (role_permissions) ; AUDIT2-1113 A2-gestes-08 : schalterAn

export const NOTE_START = 100;

// Sources d'un événement de notation (miroir de l'enum bewertung_quelle).
// Enrichissement Wortlaut 19.07 (note de fiabilité, §2.6) : la fiabilité tient
// aussi compte des LN rendus en retard, des Tankbelege manquants et de la
// ponctualité des documents — composantes OBJECTIVES supplémentaires.
export const BEWERTUNG_QUELLE = [
  "stellungnahme", "ln_ablehnung", "bestaetigungs_quote", "puenktlichkeit", "manuell",
  "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
];
// ============================================================
//  05.09.2026 — DÉCISION 20 DE PROPRIETAIRE (S65, « Pünktlichkeit »), CONTRE LA
//  RECOMMANDATION DE LA SESSION : **PROPOSITION PUIS DÉCISION HUMAINE.**
//
//  CE QUI ÉTAIT ÉCRIT, ET QUE CETTE DÉCISION DÉFAIT : `puenktlichkeit`
//  figurait ici, parmi les composantes « calculées automatiquement, pas la
//  main humaine », et `puenktlichkeitBuchen` posait son delta À L'INSTANT du
//  check-in, en cascade de `antraege#checkinBuchen`. Signature d'échec
//  nommée par S65 : « la note tombe à 96 AVANT toute décision humaine ».
//
//  CE QUE PROPRIETAIRE A TRANCHÉ : le retard mesuré au check-in devient une
//  PROPOSITION d'événement, en attente d'une décision humaine — le MÊME
//  mécanisme que la Schuldfrage (décision du 08.08.2026 : « nommer
//  quelqu'un n'abaisse plus sa note »). La note ne bouge qu'après l'OK ;
//  l'écran le montre « vorgeschlagen ».
//
//  CONSÉQUENCE ICI, ET ELLE EST VOULUE : `puenktlichkeit` quitte
//  AUTO_QUELLEN. La « note objective » est celle que personne n'a décidée ;
//  un point qu'un homme a dû accepter n'en est plus une. Il reste dans
//  BEWERTUNG_QUELLE (c'est toujours une source d'événement) et il compte
//  dans la note GLOBALE dès qu'il est accepté — exactement comme le malus
//  de Stellungnahme, qui n'a jamais été « objectif » non plus.
// ============================================================
// Composantes OBJECTIVES (calculées automatiquement, pas la main humaine).
export const AUTO_QUELLEN = [
  "bestaetigungs_quote",
  "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
];

/** Les sources qui ne se posent JAMAIS toutes seules : la machine constate,
 *  un homme décide. Décision 20 pour `puenktlichkeit` ; la Schuldfrage suit
 *  le même chemin depuis le 08.08.2026, par sa propre porte. */
export const VORSCHLAG_QUELLEN = ["puenktlichkeit"];

/** L'état d'une proposition de point de note. */
export const VORSCHLAG_STATUS = ["vorgeschlagen", "angenommen", "abgelehnt"];

/** null = valide, sinon le motif du refus — convention de la maison
 *  (`schuldEntscheidungFehler`, `regelnFehler`, `todoFehler`).
 *
 *  MÊME ASYMÉTRIE QUE LA SCHULDFRAGE, et pour la même raison : on motive ce
 *  qui COÛTE, pas ce qui acquitte. Accepter la proposition retire des points
 *  à un homme — sans un mot, personne ne pourra l'expliquer dans six mois ;
 *  la refuser ne lui retire rien, elle n'a rien à justifier. */
export function vorschlagEntscheidungFehler({ entscheidung, begruendung } = {}) {
  if (!["angenommen", "abgelehnt"].includes(entscheidung)) return "Unbekannte Entscheidung";
  if (entscheidung === "angenommen" && !clean(begruendung))
    return "Ohne Begründung wird kein Notenpunkt gebucht";
  return null;
}

/** Les propositions encore à trancher (les plus récentes d'abord). */
export function offeneVorschlaege(vorschlaege, mitarbeiterId = null) {
  return (vorschlaege || [])
    .filter((v) => v && v.status === "vorgeschlagen"
      && (!mitarbeiterId || v.mitarbeiterId === mitarbeiterId))
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

// Deltas par défaut (alignés sur app_config du migration P5).
export const DELTA_STANDARD = {
  stellungnahme: -5, ln_ablehnung: -3,
  ln_verspaetung: -3, tankbeleg_fehlt: -2, dokument_verspaetung: -2,
};

// ============================================================
//  LES RÈGLES DE NOTATION SE CONFIGURENT (décision 08.08.2026).
//  Ce qu'un manquement coûte n'est pas une constante de programme :
//  c'est une décision d'entreprise. Elle se règle dans l'app.
//
//  Une règle modifiée ne vaut QUE POUR LA SUITE : chaque événement
//  déjà enregistré porte son propre delta et garde sa valeur. Sans
//  cela, changer un barème réécrirait le passé de chaque Mitarbeiter.
// ============================================================
export const NOTATION_REGELN_STANDARD = {
  startwert: NOTE_START,
  deltas: { ...DELTA_STANDARD },
  // ce qu'un check-in dit de la ponctualité
  puenktlichkeit: {
    bonus: 1,               // à l'heure ou en avance
    toleranzMinuten: 5,     // en dessous : ni bonus ni malus
    leichtMinuten: 15,      // jusque-là : retard léger
    leichtDelta: -2,
    starkDelta: -5,
  },
  // les paliers de couleur de la note 0–100
  stufen: { gut: 80, mittel: 60 },
  // une source peut être désactivée sans être supprimée
  aktiv: { stellungnahme: true, ln_ablehnung: true, ln_verspaetung: true,
    tankbeleg_fehlt: true, dokument_verspaetung: true, puenktlichkeit: true,
    bestaetigungs_quote: true },
};

/** Les règles de l'entreprise par-dessus le standard — jamais l'inverse. */
export function notationRegelnMitStandard(r) {
  const R = r || {};
  return {
    ...NOTATION_REGELN_STANDARD, ...R,
    deltas: { ...NOTATION_REGELN_STANDARD.deltas, ...(R.deltas || {}) },
    puenktlichkeit: { ...NOTATION_REGELN_STANDARD.puenktlichkeit, ...(R.puenktlichkeit || {}) },
    stufen: { ...NOTATION_REGELN_STANDARD.stufen, ...(R.stufen || {}) },
    aktiv: { ...NOTATION_REGELN_STANDARD.aktiv, ...(R.aktiv || {}) },
  };
}

/** null = valide, sinon le motif du refus. Un barème incohérent ferait des
 *  notes que personne ne saurait expliquer — on refuse de l'enregistrer. */
export function regelnFehler(r) {
  const R = notationRegelnMitStandard(r);
  if (!(R.startwert >= 1 && R.startwert <= 100)) return "Startwert muss zwischen 1 und 100 liegen";
  for (const [q, d] of Object.entries(R.deltas)) {
    if (typeof d !== "number" || !isFinite(d)) return `Wert für „${quelleLabel(q)}“ ist keine Zahl`;
    if (d > 0) return `„${quelleLabel(q)}“ ist ein Verstoß — der Wert muss 0 oder negativ sein`;
    if (d < -100) return `„${quelleLabel(q)}“: mehr als 100 Punkte gibt es nicht`;
  }
  const P = R.puenktlichkeit; for (const v of [...Object.values(P), R.stufen.gut, R.stufen.mittel]) if (typeof v !== "number" || !isFinite(v)) return "Ein Wert der Bewertungsregeln ist keine Zahl";   // mod-notation 1111 ⑥ : un champ laissé vide ne s'enregistre pas comme une valeur
  if (P.toleranzMinuten < 0 || P.leichtMinuten < 0) return "Minuten dürfen nicht negativ sein";
  if (P.leichtMinuten <= P.toleranzMinuten)
    return "die Grenze für starke Verspätung muss über der Toleranz liegen";
  if (P.leichtDelta > 0 || P.starkDelta > 0) return "Verspätung darf die Note nicht anheben";
  if (P.starkDelta > P.leichtDelta) return "starke Verspätung darf nicht milder zählen als leichte";
  if (P.bonus < 0) return "Pünktlichkeit darf die Note nicht senken";
  if (!(R.stufen.gut > R.stufen.mittel)) return "„gut“ muss über „mittel“ liegen";
  if (R.stufen.mittel < 0 || R.stufen.gut > 100) return "die Stufen liegen zwischen 0 und 100";
  return null;
}

/** Ce qu'une source coûte aujourd'hui — 0 si elle est désactivée. */
export function deltaFuer(quelle, regeln) {
  const R = notationRegelnMitStandard(regeln);
  if (R.aktiv[quelle] === false) return 0;
  return R.deltas[quelle] != null ? R.deltas[quelle] : 0;
}

// Libellés lisibles des sources (Übersicht + détail « pourquoi »).
export const QUELLE_LABEL = {
  stellungnahme: "Stellungnahme", ln_ablehnung: "LN abgelehnt",
  bestaetigungs_quote: "Bestätigungs-Quote", puenktlichkeit: "Pünktlichkeit (Check-in)",
  manuell: "Manuell", ln_verspaetung: "LN verspätet abgegeben",
  tankbeleg_fehlt: "Tankbeleg fehlt", dokument_verspaetung: "Dokument verspätet",
};
export function quelleLabel(q) { return QUELLE_LABEL[q] || q || "—"; }

// Actions rapides « objectives » proposées dans la Noten-Übersicht (Dispo/Leitung).
export const OBJEKTIV_AKTIONEN = [
  { quelle: "ln_verspaetung", ic: "📄", label: "LN verspätet", delta: DELTA_STANDARD.ln_verspaetung },
  { quelle: "tankbeleg_fehlt", ic: "⛽", label: "Tankbeleg fehlt", delta: DELTA_STANDARD.tankbeleg_fehlt },
  { quelle: "dokument_verspaetung", ic: "🗂", label: "Dokument spät", delta: DELTA_STANDARD.dokument_verspaetung },
];

/** Les mêmes actions, au barème RÉGLÉ par l'entreprise. Une source
 *  désactivée disparaît des boutons — pas de geste qui ne compte pas. */
export function objektivAktionen(regeln) {
  const R = notationRegelnMitStandard(regeln);
  return OBJEKTIV_AKTIONEN
    .filter((a) => R.aktiv[a.quelle] !== false)
    .map((a) => ({ ...a, delta: deltaFuer(a.quelle, R) }));
}

const clamp = (x) => Math.max(0, Math.min(100, x));

/** Somme pondérée bornée. `quellen` (optionnel) restreint aux sources voulues.
 *  Chaque événement garde le delta qu'il portait le jour où il a été
 *  enregistré : changer le barème ne réécrit pas le passé. */
export function noteSumme(ereignisse, { quellen } = {}, start = NOTE_START) {
  const liste = (ereignisse || []).filter((e) => !quellen || quellen.includes(e.quelle));
  const somme = liste.reduce((s, e) => s + (+e.delta || 0), 0);
  return clamp(start + somme);
}

/** Note GLOBALE (Zuverlässigkeit) d'un lot d'événements (toutes sources). */
export function zuverlaessigkeitWert(ereignisse, start = NOTE_START) {
  return noteSumme(ereignisse, {}, start);
}

/** Note OBJECTIVE (uniquement les composantes auto : bestätigt-Quote + Pünktlichkeit). */
export function objektiveNote(ereignisse, start = NOTE_START) {
  return noteSumme(ereignisse, { quellen: AUTO_QUELLEN }, start);
}

/**
 * n°201 — « TAUX DE RÉPONSE DANS LES DÉLAIS » (Wortlaut 19.07 : la note de
 * fiabilité objective est « calculée automatiquement, incontestable »).
 *
 * Part des Schichten de la semaine auxquelles la personne A RÉPONDU.
 *
 * UN REFUS EST UNE RÉPONSE. L'app exige un motif pour refuser (décision du
 * 09.08 : « un refus exige son motif ») — compter ce refus motivé comme un
 * manquement transformerait un droit en faute, et ferait exactement ce que
 * le Wortlaut interdit ailleurs : condamner sans décision humaine. Seul le
 * SILENCE manque (offen / pendeln).
 *
 * Rend null quand la personne n'a aucune Schicht : « pas de Schicht » n'est
 * pas « 0 % ». Une note vide se dit, elle ne s'invente pas.
 */
export function antwortQuote({ gesamt, ohneAntwort } = {}) {
  const g = Math.trunc(+gesamt) || 0;
  if (g <= 0) return null;
  const stumm = Math.min(Math.max(Math.trunc(+ohneAntwort) || 0, 0), g);
  return Math.round((100 * (g - stumm)) / g);
}

/** Note objective à partir de QUOTES brutes (0–100) — moyenne des composantes,
 *  avec le détail affichable. Utilisée pour le seed & l'affichage. */
export function objektiveNoteAusQuoten({ bestaetigtQuote, puenktlichkeitQuote } = {}) {
  const komponenten = [];
  if (bestaetigtQuote != null) komponenten.push({ key: "bestaetigt", label: "Bestätigt (fristgerecht)", quote: Math.round(bestaetigtQuote) });
  if (puenktlichkeitQuote != null) komponenten.push({ key: "puenktlich", label: "Pünktlichkeit (Check-in)", quote: Math.round(puenktlichkeitQuote) });
  const wert = komponenten.length
    ? Math.round(komponenten.reduce((s, k) => s + k.quote, 0) / komponenten.length)
    : null;
  return { wert, komponenten };
}

// Palier + couleur d'une note 0–100 (chip Ampel, comme la note Kasten).
export const NOTE_FARBE = { gut: "gruen", mittel: "orange", schwach: "rot" };
export function noteStufe100(wert, regeln) {
  if (wert == null || wert === "") return null;
  const n = +wert;
  if (Number.isNaN(n)) return null;
  const { gut, mittel } = notationRegelnMitStandard(regeln).stufen;
  return n >= gut ? "gut" : n >= mittel ? "mittel" : "schwach";
}

/** La note est visible en Disposition/direction, JAMAIS pour le Mitarbeiter
 *  (§3.4). Ce module n'est rendu qu'en contexte Dispo (drole défini) — le vrai
 *  verrou est la RLS serveur ; ce helper documente la règle côté UI. */
export function noteSichtbar(drole) {
  return !!drole; // tout accès Dispo ; aucun MA n'a de drole
}

// ---------- Pünktlichkeit → delta (alimenté par les check-ins) ----------
/** Retard en minutes → delta de note. Bonus, tolérance et paliers sont
 *  RÉGLÉS par l'entreprise (voir NOTATION_REGELN_STANDARD). */
export function puenktlichkeitDelta(minutenVerspaetung, regeln) {
  const R = notationRegelnMitStandard(regeln);
  if (R.aktiv.puenktlichkeit === false) return 0;
  const P = R.puenktlichkeit;
  const m = +minutenVerspaetung || 0;
  if (m <= 0) return P.bonus;
  if (m <= P.toleranzMinuten) return 0;
  if (m <= P.leichtMinuten) return P.leichtDelta;
  return P.starkDelta;
}

// ============================================================
//  Stellungnahmen
// ============================================================
export const STELLUNGNAHME_STATUS = ["offen", "erledigt"];

/** null = valide, sinon message d'erreur. */
export function stellungnahmeFehler(s) {
  const x = s || {};
  if (!clean(x.baustelle)) return "Baustelle ist Pflicht";
  if (!clean(x.betreff)) return "Betreff ist Pflicht"; if (x.status && !STELLUNGNAHME_STATUS.includes(x.status)) return "Unbekannter Status";   // E8 (AUD-BACK-G6-013) : le CHECK notation_kv_eintraege_status_liste
  return null;
}

// ------------------------------------------------------------
//  05.09.2026 — S65 · LA RÉPONSE N'AVAIT PAS DE PLACE DANS L'AFFAIRE.
//  Le n°205 a donné une DESTINATION à la question (« schildere kurz … »,
//  formulaire Gespräch) ; il n'a rien donné à la RÉPONSE. Elle repartait en
//  Antrag libre, détachée du dossier : celui qui doit trancher la Schuldfrage
//  lisait « offen » et rien d'autre, et devait deviner dans quelle demande de
//  quel jour se trouvait la version de l'homme qu'il s'apprête à noter.
//  La réponse est donc un CHAMP de l'affaire — texte, date, langue de celui
//  qui l'a écrite. Elle monte à la Disposition ; aucun chiffre ne redescend
//  (Wortlaut 32 : la note reste interne).
// ------------------------------------------------------------
/** null = valide, sinon le motif du refus. Une réponse vide n'est pas une
 *  réponse : elle clôrait la demande sans rien apporter au dossier. */
export function stellungnahmeAntwortFehler({ text } = {}) {
  if (!clean(text)) return "Antworttext ist Pflicht";
  return null;
}

/** Les personnes encore nommées qui n'ont PAS répondu — ce qu'il reste à
 *  réclamer. Vide ⇒ l'affaire n'attend plus personne. */
export function unbeantwortetVon(stellungnahme) {
  const s = stellungnahme || {};
  const a = s.antworten || {};
  return (s.verursacher || []).filter((maId) => !(a[maId] && clean(a[maId].text)));
}

/** Stellungnahmen ouvertes, plus récentes d'abord. */
export function offeneStellungnahmen(stellungnahmen) {
  return (stellungnahmen || [])
    .filter((s) => s.status === "offen")
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

/** Stellungnahmen OUVERTES d'un chantier (comparaison par nom, tolérante). */
export function stellungnahmenFuerBaustelle(stellungnahmen, baustelle) {
  const n = clean(baustelle).toLowerCase();
  if (!n) return [];
  return offeneStellungnahmen(stellungnahmen)
    .filter((s) => clean(s.baustelle).toLowerCase() === n);
}

/** Y a-t-il une Stellungnahme ouverte pour ce chantier ? (bandeau planif). */
export function hatOffeneStellungnahme(stellungnahmen, baustelle) {
  return stellungnahmenFuerBaustelle(stellungnahmen, baustelle).length > 0;
}

/** Mitarbeiter NOMMÉS dans les Stellungnahmen ouvertes d'un chantier.
 *  Nommé ≠ fautif : voir schuldStand(). Le champ stocké garde son nom
 *  historique `verursacher` (table stellungnahme_verursacher). */
export function verursacherFuerBaustelle(stellungnahmen, baustelle) {
  const ids = new Set();
  for (const s of stellungnahmenFuerBaustelle(stellungnahmen, baustelle))
    for (const v of s.verursacher || []) ids.add(v);
  return [...ids];
}

/** Draft d'événement de notation — posé UNIQUEMENT par une décision
 *  humaine « verschuldet » (plus jamais par le seul fait d'être nommé).
 *  Le poids vient des règles réglées par l'entreprise. */
export function verursacherEreignis(mitarbeiterId, stellungnahmeId, regeln, begruendung) {
  // n°203 — LE MOTIF VOYAGE JUSQU'À L'ÉVÉNEMENT. Sans lui, l'explication de
  // la note répétait « Verschulden festgestellt » sans jamais dire de quoi :
  // la décision était motivée à l'écran de la Stellungnahme, et muette
  // partout où la note se lit réellement.
  const grund = clean(begruendung);
  return {
    mitarbeiterId, quelle: "stellungnahme",
    delta: deltaFuer("stellungnahme", regeln),
    refTabelle: "stellungnahmen", refId: stellungnahmeId,
    notiz: grund ? "Verschulden festgestellt: " + grund : "Verschulden festgestellt (Stellungnahme)",
  };
}

// ============================================================
//  LA SCHULDFRAGE — décision 08.08.2026 : elle se tranche à la main.
// ============================================================
export const SCHULD_STATUS = ["offen", "verschuldet", "kein_verschulden"];
export const SCHULD_WORT = {
  offen: "Schuldfrage offen",
  verschuldet: "Verschulden festgestellt",
  kein_verschulden: "kein Verschulden",
};

/** null = valide, sinon le motif du refus — comme `stellungnahmeFehler` et
 *  `regelnFehler`, la convention de la maison.
 *
 *  Wortlaut n°117 (08.08.2026), mot pour mot : « Verschulden festgestellt »
 *  (−5, AVEC MOTIF, auteur et date). L'auteur et la date s'écrivaient tout
 *  seuls ; le motif, lui, n'avait aucune garde — une note pouvait donc
 *  descendre sans que rien ne dise pourquoi, ni au Mitarbeiter qui la subit,
 *  ni à celui qui la relira dans six mois.
 *
 *  L'ACQUITTEMENT N'A RIEN À JUSTIFIER : on motive une sanction, pas une
 *  innocence. Exiger un texte pour « kein Verschulden » rendrait l'issue
 *  clémente plus coûteuse que l'autre — l'inverse de ce qu'on veut. */
export function schuldEntscheidungFehler({ entscheidung, begruendung } = {}) {
  if (!SCHULD_STATUS.includes(entscheidung)) return "Unbekannte Entscheidung";
  if (entscheidung === "verschuldet" && !clean(begruendung))
    return "Ohne Begründung kann kein Verschulden festgestellt werden";
  return null;
}

/** Le malus posé pour ce MA sur cette Stellungnahme, ou null. C'est
 *  l'événement qui fait foi — pas le barème du jour : si le barème a changé
 *  depuis, l'affichage doit montrer ce qui a RÉELLEMENT été retiré. */
function malusVon(ereignisse, stellungnahmeId, mitarbeiterId) {
  return (ereignisse || []).find((e) => e && e.quelle === "stellungnahme"
    && e.refId === stellungnahmeId && e.mitarbeiterId === mitarbeiterId) || null;
}

/**
 * État de la question pour UN Mitarbeiter d'UNE Stellungnahme.
 *  · `status` : la décision prise, ou "offen" tant que personne n'a tranché.
 *  · `bestraft` : la note est-elle effectivement abaissée (les événements
 *    font foi, pas l'étiquette). Les données d'avant cette décision n'ont
 *    pas de schuldfrage : un malus déjà posé y vaut « verschuldet », sinon
 *    la question s'ouvre — on ne condamne personne rétroactivement.
 *  · `widerspruch` : l'étiquette et la note se contredisent.
 */
export function schuldStand(stellungnahme, mitarbeiterId, ereignisse) {
  const s = stellungnahme || {};
  const e = (s.schuldfrage || {})[mitarbeiterId] || null;
  const malus = malusVon(ereignisse, s.id, mitarbeiterId);
  const bestraft = !!malus;
  const status = e && SCHULD_STATUS.includes(e.status) ? e.status
    : (bestraft ? "verschuldet" : "offen");
  return {
    stellungnahmeId: s.id, mitarbeiterId, status, bestraft,
    delta: malus ? (+malus.delta || 0) : null,
    entschiedenVon: (e && e.entschiedenVon) || null,
    entschiedenAm: (e && e.entschiedenAm) || null,
    begruendung: (e && e.begruendung) || null,
    widerspruch: (status === "verschuldet") !== bestraft,
    wort: SCHULD_WORT[status],
  };
}

/** Les questions que PERSONNE n'a encore tranchées — la file de travail de
 *  la Disposition. Seules les Stellungnahmen ouvertes comptent : une
 *  affaire close sans décision reste sans malus, et c'est voulu. */
export function offeneSchuldfragen(stellungnahmen, ereignisse) {
  const out = [];
  for (const s of offeneStellungnahmen(stellungnahmen))
    for (const maId of s.verursacher || []) {
      const stand = schuldStand(s, maId, ereignisse);
      if (stand.status === "offen")
        out.push({ ...stand, baustelle: s.baustelle, betreff: s.betreff, createdAt: s.createdAt });
    }
  return out.sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
}

/**
 * NIVEAU 1 — le signalement suit L'HOMME, pas le chantier. Ce que la
 * Disposition doit voir partout où elle le planifie, y compris ailleurs.
 * Ne remonte JAMAIS au Mitarbeiter (Wortlaut 32 : la note est interne).
 */
export function maStellungnahmeHinweise(stellungnahmen, ereignisse, mitarbeiterId) {
  if (!mitarbeiterId) return [];
  return offeneStellungnahmen(stellungnahmen)
    .filter((s) => (s.verursacher || []).includes(mitarbeiterId))
    .map((s) => {
      const stand = schuldStand(s, mitarbeiterId, ereignisse);
      return { stellungnahmeId: s.id, baustelle: s.baustelle, betreff: s.betreff,
        status: stand.status, wort: stand.wort,
        text: `${SCHULD_WORT[stand.status]}: ${clean(s.betreff)}`
          + (clean(s.baustelle) ? ` (${clean(s.baustelle)})` : "") };
    });
}

/** Le même signalement pour une liste de noms — forme attendue par la
 *  Schicht-Bereitschaft §3.1 (`hinweise: [{ name, text }]`). */
export function hinweiseFuerPersonen(stellungnahmen, ereignisse, personen = [], mitarbeiter = []) {
  const out = [];
  for (const p of personen) {
    const name = clean(p && (p.name || p));
    if (!name) continue;
    const m = mitarbeiter.find((x) => x && clean(x.name).toLowerCase() === name.toLowerCase());
    if (!m) continue;
    for (const h of maStellungnahmeHinweise(stellungnahmen, ereignisse, m.id))
      out.push({ name, text: h.text, status: h.status });
  }
  return out;
}

// ---------- Note d'un MA (helper d'affichage) ----------
/** Récap notation d'un MA : note globale, objective, nb d'événements.
 *  `startwert` vient des règles réglées par l'entreprise. */
export function notationFuerMa(ereignisse, mitarbeiterId, startwert = NOTE_START) {
  const eigene = (ereignisse || []).filter((e) => e.mitarbeiterId === mitarbeiterId);
  const hatObjektiv = eigene.some((e) => AUTO_QUELLEN.includes(e.quelle));
  // n°200 : LE DÉTAIL DOIT EXPLIQUER LE TOTAL. `gesamt` additionne TOUS les
  // deltas — toutes sources, bonus compris. `abzuege` ne retenait que les
  // NÉGATIFS des sources AUTO : un bonus de ponctualité (+1 par check-in)
  // entrait donc dans la note sans pouvoir apparaître nulle part, et l'écran
  // affichait « 95 » sous des lignes qui totalisaient 93. Une note qu'on ne
  // peut pas refaire à partir de ce qui l'accompagne n'est pas contestable —
  // or le Wortlaut exige qu'on puisse discuter la responsabilité.
  // `posten` porte désormais CHAQUE poste, du même périmètre que `gesamt`.
  const posten = {};
  for (const e of eigene) {
    const d = +e.delta || 0;
    if (!d) continue;
    posten[e.quelle] = (posten[e.quelle] || 0) + d;
  }
  // Conservé : le sous-ensemble « ce qui a coûté », pour qui ne veut que cela.
  const abzuege = Object.fromEntries(Object.entries(posten).filter(([, d]) => d < 0));
  return {
    mitarbeiterId,
    gesamt: eigene.length ? zuverlaessigkeitWert(eigene, startwert) : null,
    objektiv: hatObjektiv ? objektiveNote(eigene, startwert) : null,
    posten,  // { quelle → somme des deltas } — MÊME périmètre que `gesamt`
    abzuege, // { quelle → somme des deltas négatifs } — sous-ensemble de `posten`
    ereignisse: eigene,
    stellungnahmen: eigene.filter((e) => e.quelle === "stellungnahme").length,
  };
}

// ------------------------------------------------------------
//  05.09.2026 — S75 · « LA PREMIÈRE NOTE N'AVAIT AUCUNE PORTE ».
//  `notationFuerMa` rend `gesamt: null` tant qu'un homme ne porte AUCUN
//  événement, et NOTEN-ÜBERSICHT écarte les lignes nulles — à raison : 66
//  lignes toutes à 100 ne se lisent pas. Mais les seuls boutons qui POSENT un
//  événement objectif vivaient dans ces lignes-là : un Mitarbeiter fraîchement
//  inscrit n'était atteignable par aucun écran, et sa première faute ne
//  pouvait donc jamais être écrite. Voici la liste qu'il faut pour lui ouvrir
//  une porte — les mêmes boutons, un nom pioché dans une liste.
// ------------------------------------------------------------
/** Les Mitarbeiter qui ne portent aucun événement de notation. */
export function ohneBewertung(mitarbeiter, ereignisse) {
  const benotet = new Set((ereignisse || []).map((e) => e && e.mitarbeiterId));
  return (mitarbeiter || []).filter((m) => m && m.id && !benotet.has(m.id));
}

// ------------------------------------------------------------
//  04.09.2026 — R6 · « UN POINT DE NOTE POSÉ À LA MAIN NE SE REPRENAIT PAS »
//  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.163, l.453 ; verdict IRRÉVERSIBLE —
//  « la porte existe et est inatteignable »).
//
//  CE QUI ÉTAIT MESURÉ : `objektivBuchen` (StellungnahmeBereich.jsx l.331)
//  appelle `bewertungHinzufuegen` SANS `refId` ; la seule reprise du module,
//  `bewertungZuruecknehmen` (repository.js l.240), EXIGE un `refId` (l.241) et
//  rend `{ entfernt: 0 }` sans lui. Le −5 posé d'un clic sur la note d'un
//  homme n'avait donc aucun retour, pour personne, jamais — et la note reste
//  le seul chiffre de la maison qu'il ne voit pas (Wortlaut 32).
//
//  LA RÈGLE POSÉE PAR PROPRIETAIRE (04.09.2026) : toute décision tranchée reste
//  RÉVISABLE par un rôle habilité, avec MOTIF obligatoire, ancien → nouveau
//  au Verlauf et refus sur mois clos. Ces deux fonctions sont la moitié PURE
//  de cette règle (la porte les applique, l'écran les redit).
//
//  Le domaine « notation » n'existe pas dans `SCHREIB_BEREICHE` (roles.js
//  n'est pas de cette main) : la liste ci-dessous est une MESURE, pas un
//  arbitrage — EXACTEMENT les quatre profils qui portent déjà la vue
//  `notation` (roles.js l.144, l.145, l.152, l.161), pas un de plus.
// ------------------------------------------------------------
export const NOTATION_KORREKTUR_ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter"];

/** Ce rôle peut-il reprendre un point de note ? */
export function darfNoteKorrigieren(drole) {
  return rechtOderStandard("sonder.note_korrigieren", String(drole || ""), NOTATION_KORREKTUR_ROLLEN);   // W4 · 27.10.2026 : `sonder.note_korrigieren`
}

/** Le refus, ou null quand la reprise est recevable. Rend un MOTIF, jamais
 *  une phrase déjà traduite : l'écran choisit le mot, la porte le lève.
 *  Ordre : l'identité d'abord (on ne juge pas le droit sur un fantôme), puis
 *  le droit, puis le motif — le même ordre que `schuldEntscheiden` (n°203). */
export function bewertungKorrekturFehler({ bewertung, drole, grund } = {}) {
  if (!bewertung) return "Bewertung nicht gefunden";
  if (!darfNoteKorrigieren(drole)) return "Keine Berechtigung für diese Korrektur";
  if (!clean(grund)) return "Ohne Begründung kann kein Notenpunkt zurückgenommen werden";
  return null;
}

/** Le mois d'un événement de note — c'est lui que le verrou de clôture
 *  interroge. Un événement sans date n'appartient à aucun mois : on ne
 *  bloque que ce qu'on SAIT daté (même prudence que `konvArchiviert`). */
export function bewertungMonat(bewertung) {
  const iso = String((bewertung && bewertung.createdAt) || "");
  return /^\d{4}-\d{2}/.test(iso) ? (berlinTag(iso) || iso).slice(0, 7) : null;   // mod-notation 1111 ① : `createdAt` est un instant UTC — 00:30 à Berlin le 1er n'est pas le mois d'avant
}

// ------------------------------------------------------------
//  mod-notation 1111 ⑥ — LA FRAPPE D'UN CHAMP DU BARÈME (en fin de fichier :
//  les lignes au-dessus sont citées par numéro, rien ne se décale).
//  Un champ `type=number` qui ne contient que « - » rend "" : le changer en 0
//  faisait réécrire « 0 » dans le champ et perdait le signe — aucun malus ne
//  se tapait au clavier. Le champ vide reste vide ; `regelnFehler` refuse
//  ensuite un barème où il manque un nombre.
// ------------------------------------------------------------
/** La valeur qu'un champ du barème garde pendant la frappe : le nombre, ou "". */
export function regelZahl(v) {
  if (v === "" || v == null) return "";
  const n = +v;
  return Number.isFinite(n) ? n : "";
}

// AUDIT2-1113 · A2-gestes-08 — LA PASTILLE « OBJEKTIV » COMPTE LES POINTS OBJECTIFS (décision du propriétaire, 13.11
// 04:40Z, choix a). L'aide de l'écran dit « Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente » ;
// la pastille montrait le taux de réponse SEUL dès qu'il existait (n°201) : « Tankbeleg fehlt −2 » paraissait sans effet.
// Sous l'interrupteur `notation:objektiv_mit_punkten` (AUS = aujourd'hui) : taux de la semaine + les points des sources
// objectives posés à la main (LN, Tankbeleg, Dokument), borné 0–100. Le taux remplace la composante « bestaetigungs_quote ».
// Fiche : docs/schalter/notation-objektiv-mit-punkten.md.
export const OBJEKTIV_MIT_PUNKTEN_SCHALTER = "notation:objektiv_mit_punkten";
const OBJEKTIV_PUNKTE_QUELLEN = AUTO_QUELLEN.filter((q) => q !== "bestaetigungs_quote");
export function objektivAnzeige(objektivLive, n, { an = null } = {}) {
  const fallback = n ? n.objektiv : null;
  if (objektivLive == null) return fallback;
  let ein = an; if (ein == null) { try { ein = schalterAn(OBJEKTIV_MIT_PUNKTEN_SCHALTER); } catch { ein = false; } }
  if (!ein) return objektivLive;
  const punkte = ((n && n.ereignisse) || []).filter((e) => e && OBJEKTIV_PUNKTE_QUELLEN.includes(e.quelle))
    .reduce((x, e) => x + (+e.delta || 0), 0);
  return clamp(objektivLive + punkte);
}
