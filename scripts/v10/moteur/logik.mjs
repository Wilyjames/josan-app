// ============================================================
//  V10 · LE MOTEUR, LES DECISIONS PURES (KONZEPT-MOTEUR, fige 27.08).
//
//  Tout ce que le moteur DECIDE vit ici, pur et testable a froid :
//  l'ecluse du couloir D et sa petite soeur de mesure, la detection
//  d'un build neuf, la lecture de la limite d'usage, l'ordre de
//  relevee de la serie, la classification d'une sortie de worker et
//  l'attente qui en decoule. Les horloges, fichiers et processus
//  restent chez les appelants : une decision qui lit l'heure elle-meme
//  ne se teste pas.
//
//  Decisions de Wilfrid portees ici, verbatim « 1 neuf 2oui 3 le
//  neccessaire » et « tout doit fonctionner avec opus ... sans
//  multiagent » : le worker est TOUJOURS claude-opus-5, un seul a la
//  fois, jamais d'agent.
// ============================================================

// ---- Le calibrage (Wortlaut 178, decision du 27.08 au soir) ----
//  Le MODELE suit la NATURE du travail, la CHARGE suit la DIFFICULTE
//  du cas, et l'un ne compense jamais l'autre. Verbatim de Wilfrid :
//  « ok calibre ca », apres l'echange complet sur le budget. Cette
//  decision fait EVOLUER « tout doit fonctionner avec opus » du matin :
//  Opus reste le SEUL juge ; la mesure, elle, ne juge pas.
export const MODELL_MESSEN = "claude-sonnet-5";   // jouer, lire, constater
export const MODELL_URTEIL = "claude-opus-5";     // diagnostiquer, corriger
export const WORKER_MODELL = MODELL_URTEIL;       // le juge historique (lecteurs existants)
export const CHARGE_BUDGET = { mittel: 10000, hoch: 32000, max: 60000 }; // MAX_THINKING_TOKENS

//  La charge max ne se donne jamais a l'humeur : trois declencheurs.
//  Les marques couvrent l'argent, les droits, la notation, la migration
//  (heuristique de texte du dossier instruit ; un cas dur non marque
//  reste a « hoch » — c'est toujours Opus, jamais un rabais).
const MAX_MARKEN = /migration|lohn|paie|salaire|gehalt|datev|azk|rechte|droits|rollen|\brole\b|notation|abrechnung/i;

export function brauchtMax({ dossierText = "", fehlerVorher = 0 } = {}) {
  if (fehlerVorher >= 1) return { max: true, grund: "l'echec precedent prouve le cas dur" };
  if (MAX_MARKEN.test(dossierText)) return { max: true, grund: "argent, droits, notation ou migration dans le dossier" };
  return { max: false };
}

/** Le choix du worker pour un travail donne. Pur : tout est fourni. */
export function workerWahl(typ, { dossierText = "", fehlerVorher = 0 } = {}) {
  // Filet : DEUX echecs de suite, quel que soit le travail, le juge a
  // pleine charge reprend la main — un moteur qui echoue en boucle au
  // rabais economise des tokens en brulant des jours.
  if (fehlerVorher >= 2)
    return { modell: MODELL_URTEIL, charge: "max", budget: CHARGE_BUDGET.max, misst: false, grund: "deux echecs de suite, le juge reprend la main" };
  if (typ === "revier")
    return { modell: MODELL_MESSEN, charge: "mittel", budget: CHARGE_BUDGET.mittel, misst: true };
  const esc = brauchtMax({ dossierText, fehlerVorher });
  const charge = esc.max ? "max" : "hoch";
  return { modell: MODELL_URTEIL, charge, budget: CHARGE_BUDGET[charge], misst: false, grund: esc.grund };
}

export const WORKER_TIMEOUT_MIN = 75;          // la lecon v6 : au-dela, abattu et adopte
export const PORTE_TAKT_MIN = 120;             // decision 2 : la Porte toutes les deux heures
export const RONDE_A_TAKT_MIN = 10;            // les sondes de production, en continu
export const RONDE_C_TAKT_MIN = 30;            // le calcul pur

// ---- L'ECLUSE (couloir D) et la fenetre de mesure ----
//  Deux verrous, deux durees :
//   · SCHLEUSE_D : la voie unique du changement (registres, scenarios
//     d'ecran, le tick entier d'un worker). Detenue longtemps.
//   · SCHLEUSE_MESS : la fenetre build/deploy seulement — les couloirs
//     de mesure ne s'arretent que pendant qu'un build change sous eux.
//  Un verrou est un fichier { wer, pid, seit }. Le verdict est pur.
export const SCHLEUSE_D_MAX_MIN = 90;          // un worker (75) + marge : au-dela, VERWAIST
export const SCHLEUSE_MESS_MAX_MIN = 15;       // un build+deploy tient en minutes, jamais plus

export function schleuseVerdikt(inhalt, jetztMs, maxAlterMin) {
  if (!inhalt) return { frei: true };
  const seit = Date.parse(inhalt.seit || "");
  if (!Number.isFinite(seit)) return { frei: true, verwaist: true, grund: "verrou illisible" };
  const alterMin = (jetztMs - seit) / 60000;
  if (alterMin > maxAlterMin)
    return { frei: true, verwaist: true, grund: `verrou de ${inhalt.wer || "?"} age de ${Math.round(alterMin)} min (max ${maxAlterMin})` };
  return { frei: false, wer: inhalt.wer || "?", alterMin: Math.round(alterMin) };
}

// ---- Le build neuf (couloir B : l'Oeil a chaque build neuf) ----
//  L'identite d'un build est le nom hache de son entree — le meme que
//  le Service Worker porte (sw-version.mjs) : deux compilations
//  identiques donnent la meme identite, on ne re-mesure pas pour rien.
export function buildKennungAusIndex(indexHtml) {
  const m = String(indexHtml || "").match(/\/assets\/index-([A-Za-z0-9_-]+)\.js/);
  return m ? m[1] : null;
}

// ---- La limite d'usage, LUE (lecon v6 n°5) ----
//  Le CLI annonce la limite en anglais, sous plusieurs formes mesurees
//  pendant la campagne. On extrait l'heure de reprise quand elle est
//  dite ; sans heure, l'appelant attend par paliers.
export function deuteLimit(text) {
  const t = String(text || "");
  if (!/usage limit|rate limit|limit reached|out of.*(credits|usage)|hit your limit/i.test(t))
    return { limit: false };
  // « resets at 5pm », « resets at 17:00 », « try again at 5:30 PM »
  const m = t.match(/(?:resets?|try again|available)\s+(?:at|after)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!m) return { limit: true, wiederUm: null };
  let h = +m[1];
  const min = +(m[2] || 0);
  const ampm = (m[3] || "").toLowerCase();
  if (ampm === "pm" && h < 12) h += 12;
  if (ampm === "am" && h === 12) h = 0;
  return { limit: true, wiederUm: { stunde: h, minute: min } };
}

/** Combien attendre jusqu'a { stunde, minute } (heure LOCALE), depuis
 *  jetzt. Si l'heure est passee, c'est demain. Pur : jetzt est fourni. */
export function warteBisMs(wiederUm, jetzt) {
  if (!wiederUm) return null;
  const ziel = new Date(jetzt);
  ziel.setHours(wiederUm.stunde, wiederUm.minute, 0, 0);
  if (ziel <= jetzt) ziel.setDate(ziel.getDate() + 1);
  return ziel - jetzt;
}

// ---- L'ordre de relevee de la serie (concept v10, chapitre 11) ----
//  Les constats de la ronde et de la Sentinelle, puis les derives du
//  Confronteur, puis les jugements echus, puis les questions en
//  souffrance ne se relevent pas (elles sont a Wilfrid), puis le
//  Revier courant de la Campagne Zero.
export function naechsteArbeit({ konstate = [], deriven = [], urteileFaellig = [], revier = null } = {}) {
  if (konstate.length) return { typ: "konstat", eintrag: konstate[0] };
  if (deriven.length) return { typ: "derive", eintrag: deriven[0] };
  if (urteileFaellig.length) return { typ: "urteil", eintrag: urteileFaellig[0] };
  if (revier) return { typ: "revier", eintrag: revier };
  return { typ: "nichts" };
}

// ---- La sortie d'un worker, classee (lecon v6 n°10) ----
//  Jamais une retentative aveugle : chaque sortie est classee, et
//  l'attente decoule de la classe. L'attente d'echec CROIT (5/15/45),
//  puis plafonne — un echec repete est un fait a regarder, pas a marteler.
export const FEHLER_STUFEN_MIN = [5, 15, 45];

// Lit la ligne de statut du worker : la DERNIERE ligne qui commence par
// AUTOPILOT_STATUS ou MOTEUR_STATUS. Rend { status, grund } — le motif tel
// qu'il est ecrit, jamais invente : un statut nu rend « sans motif ».
export function deuteStatusZeile(ausgabe = "") {
  const rx = /^\s*(?:AUTOPILOT|MOTEUR)_STATUS[^\S\r\n]*:?[^\S\r\n]*(OK|BLOCKED)\b(.*)$/gim;
  let trouve = null, m;
  while ((m = rx.exec(ausgabe))) trouve = m;
  if (!trouve) return { status: null, grund: "" };
  return { status: trouve[1].toUpperCase(), grund: (trouve[2] || "").trim() || "sans motif" };
}

export function klassifiziereSortie({ code, ausgabe = "", stopGesetzt = false }) {
  if (stopGesetzt) return { klasse: "STOP" };
  const lim = deuteLimit(ausgabe);
  if (lim.limit) return { klasse: "LIMIT", wiederUm: lim.wiederUm };
  // n363 : la LIGNE DE STATUT est lue avant le code de sortie. Un worker
  // bloque sort proprement (code 0) : sans cette lecture, le code 0 seul
  // disait « OK », la serie remettait le meme dossier bloque au worker
  // suivant, et le moteur tournait en rond 24 h/24 sans que rien n'avance.
  // Seule une ligne qui COMMENCE par le statut compte (le contrat lui-meme
  // cite « ou MOTEUR_STATUS: BLOCKED <motif> », un worker peut le reciter),
  // et c'est la DERNIERE qui fait foi.
  const statut = deuteStatusZeile(ausgabe);
  if (statut.status === "BLOCKED") return { klasse: "BLOCKED", grund: statut.grund };
  if (statut.status === "OK" || code === 0) return { klasse: "OK" };
  if (/invalid api key|not logged in|authentication|token expired/i.test(ausgabe))
    return { klasse: "JETON", grund: "le jeton CLI est mort — drapeau sur le Bureau, reprise a la reconnexion" };
  return { klasse: "FEHLER" };
}

export function wartezeitNachFehler(anzahlFehlerInFolge) {
  const i = Math.min(Math.max(anzahlFehlerInFolge, 1) - 1, FEHLER_STUFEN_MIN.length - 1);
  return FEHLER_STUFEN_MIN[i] * 60000;
}
