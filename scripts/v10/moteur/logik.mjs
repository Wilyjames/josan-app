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
//  Decisions de le propriétaire portees ici, verbatim « 1 neuf 2oui 3 le
//  neccessaire » et « tout doit fonctionner avec opus ... sans
//  multiagent » : le worker est TOUJOURS claude-opus-5, un seul a la
//  fois, jamais d'agent.
// ============================================================

// ---- CE QUE LA NUIT DES AGENTS A CHANGE POUR LE MOTEUR (03.09) ----
//  Le 02.09 au soir, HORS du moteur : 32 agents de mesure ont depose 245
//  defauts (112 graves : 73 CONFIRMES par refutateur, 39 refutes ; 133
//  moyens/bas), registre K-1452..K-1524 ; le dossier des 59 regles K-1525
//  est clos par K-1542, le propriétaire ayant retenu toutes les recommandations.
//  Puis 45 agents de reparation : 194 reparees, 37 REFUSEES (scenario sans
//  producteur — la preuve devient un test SAIN), 32 renvoyees. Puis, dans la
//  nuit du 02 au 03, 42 agents, un par banc : 146 preuves de plus reparees,
//  39 rendues SAINES, 13 laissees debout, 31 questions posees a le propriétaire.
//  Au registre, 69 des 73 clefs de campagne sont FERMEES ; quatre restent
//  ouvertes : K-1462, K-1463, K-1468, K-1469.
//  (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md,
//   AGENTEN-REPARATION-2026-09-02.md, AGENTEN-98-PREUVES-2026-09-03.md,
//   AGENTEN-V10-NACHT-2026-09-03.md.)
//  Rien de tout cela ne juge a la place du moteur — mais TROIS faits
//  changent ce que le moteur lit et combien de temps il attend :
//   · un defaut se prouve par `it.fails(...)` dans
//     src/**/__tests__/agenten-<territoire>-*.test.js : le test PASSE tant
//     que le defaut existe et se RETOURNE en `it(...)` a la reparation. Le
//     bilan de vitest compte donc des « expected fail » qui ne sont PAS des
//     rouges. Ici, personne ne lit un bilan vitest : la classe d'un worker
//     sort de SA ligne de statut et de son code de sortie (le seul lecteur
//     de bilan est porte.mjs, qui ne lit que le code de sortie de vitest).
//   · MISE A JOUR DU 03.09 AU MATIN (vague des 42, puis les quinze agents
//     d'implementation) : la suite fait 790 fichiers / ~10 975 tests verts, et
//     il ne reste que SEPT « expected fail » (98 cette nuit, 469 le 02.09).
//     Sa duree n'a toujours pas une valeur mais deux : 2 a 3 minutes machine
//     libre, 6 a 10 minutes SOUS CHARGE — et le
//     moteur ne connait que le second regime, puisqu'il fait tourner six
//     mesureurs pendant ce temps. C'est ce chiffre-la qui a rendu la fenetre
//     MESS de 15 min plus courte que la Porte qu'elle protege (voir
//     SCHLEUSE_MESS_MAX_MIN plus bas).
//   · LES TRENTE ET UNE REGLES DU 03.09 SONT TRANCHEES ET POSEES (matin du
//     03.09 : « toutes ont comme reponse ta recommandation », quinze agents
//     d implementation, docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-31-2026-09-03.md).
//     Les trois profils rendus par la migration 20260903031700 ont leurs
//     permissions depuis 20260903090000 (Q13) ; la paie a deux etages depuis
//     20260903091000 (Q15) ; la 57e (20260903092000) rend le texte a
//     kosten_zuordnung_manuell. La garde des migrations est donc a 57, VERTE,
//     empreinte des droits e1334423811b. Une sonde
//     mesure la regle NOUVELLE, jamais l ancienne. Le moteur ne classe
//     pas des mesures d app, il classe des sorties de worker : un dossier qui
//     bute sur une regle NON tranchee revient en BLOCKED avec son motif, pas
//     en FEHLER — et c est au worker de le dire dans sa ligne de statut
//     (deuteStatusZeile), jamais a klassifiziereSortie de le deviner.
//
// ---- Le calibrage (Wortlaut 178, decision du 27.08 au soir) ----
//  Le MODELE suit la NATURE du travail, la CHARGE suit la DIFFICULTE
//  du cas, et l'un ne compense jamais l'autre. Verbatim de le propriétaire :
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
// 03.09 : `abschluss` entre dans les marques. Les decisions du matin ont mis
// de l'ARGENT dans la cloture du mois — Q26/Q29 (les deux verrous du mois
// gardes obligatoirement), Q30 (la trace de cloture nomme le profil reel) et
// Q49 (la photo de cloture prend summe.brutto) — alors qu'un dossier qui parle
// de « Monatsabschluss » sans prononcer « lohn » ni « abrechnung » ne touchait
// aucune marque et repartait a « hoch ». On escalade, on ne rabaisse jamais.
const MAX_MARKEN = /migration|lohn|paie|salaire|gehalt|datev|azk|rechte|droits|rollen|\brole\b|notation|abrechnung|abschluss/i;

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
// 03.09.2026 — LE QUOTA DE SORTIE. Supabase a coupe le projet a 402
// (exceed_egress_quota) : le couloir A jouait ses 34 sondes toutes les DIX
// minutes, chacune chargeant l app (~1,5 Mo de magasin), soit ~4 900
// chargements et ~7 Go PAR JOUR — le plan Free en donne 5 par MOIS, le plan
// Pro 250. Mesure : 22 tours et 143 mesureurs dans la seule nuit du 02 au 03.
// Le couloir A passe a TROIS HEURES de battement ; un build neuf (couloir B)
// le reveille sans attendre, et c est la seule urgence qui existe : entre
// deux deploiements, la production ne change pas, la remesurer ne prouve rien.
export const RONDE_A_TAKT_MIN = 180;           // les sondes de production : 8 tours par jour, plus un par build neuf
export const MESSUNGEN_JE_TAG_MAX = 48;        // mesureurs de la serie lances par jour, au plus (143 la nuit du 02.09)
export const RONDE_C_TAKT_MIN = 30;            // le calcul pur

// ---- L'ECLUSE (couloir D) et la fenetre de mesure ----
//  Deux verrous, deux durees :
//   · SCHLEUSE_D : la voie unique du changement (registres, scenarios
//     d'ecran, le tick entier d'un worker). Detenue longtemps.
//   · SCHLEUSE_MESS : la fenetre build/deploy seulement — les couloirs
//     de mesure ne s'arretent que pendant qu'un build change sous eux.
//  Un verrou est un fichier { wer, pid, seit }. Le verdict est pur.
export const SCHLEUSE_D_MAX_MIN = 90;          // un worker (75) + marge : au-dela, VERWAIST
// 03.09 · LA FENETRE DE MESURE ETAIT PLUS COURTE QUE LA PORTE QU'ELLE
//  PROTEGE. Le plafond disait 15 min (« un build+deploy tient en minutes »)
//  du temps ou la suite tenait en deux minutes. Mesure du 03.09 au matin : la
//  suite fait 790 fichiers / ~10 975 tests, 6 a 10 minutes sous charge, et porte.mjs
//  se donne DEJA ZEITBUDGET_MIN = 20 pour le seul P2 — build, deploy et les
//  sondes P5/P7 en plus. Or la Porte tient MESS pour TOUTE sa course : au
//  bout de 15 min, l'ecluse declarait son verrou ORPHELIN et le pool
//  relancait des mesureurs sous une Porte encore en train de mesurer —
//  exactement la collision que serie.ps1 raconte (vitest ROUGE sur un test
//  qu'un autre worker ECRIVAIT, vert deux minutes plus tard). Le plafond
//  couvre donc la course entiere, et reste bien en deca de D (90).
export const SCHLEUSE_MESS_MAX_MIN = 45;       // P2 (20) + build/deploy + P5/P7, jamais plus

// n°433 · UN FICHIER DE VERROU NE PROUVE PAS UN PORTEUR VIVANT.
//  Mesure du 01.09 : le verrou CHROME etait tenu par `fahrer-23860`,
//  pose 18 min plus tot ; le processus 23860 etait MORT, et l'ecluse
//  repondait « tenue » parce qu'elle ne juge que l'AGE. Le tick suivant
//  a attendu vingt-cinq minutes un navigateur que personne ne tenait —
//  exactement le manque que l'ecluse existe pour empecher, pris par
//  l'autre bout. Meme famille que le port ouvert du 17.08 : on demande
//  au SERVICE, jamais au canal.
//
//  `lebtPid` est INJECTE : cette fonction reste pure et testable, la
//  liveness vit dans schleuse.mjs avec les fichiers. Et le doute a un
//  SENS CHOISI — seul un `false` explicite libere. Se tromper vers
//  l'attente coute des minutes ; se tromper vers la reprise lance deux
//  Chrome sur une machine qui n'en supporte qu'un.
export function schleuseVerdikt(inhalt, jetztMs, maxAlterMin, lebtPid = null) {
  if (!inhalt) return { frei: true };
  const seit = Date.parse(inhalt.seit || "");
  if (!Number.isFinite(seit)) return { frei: true, verwaist: true, grund: "verrou illisible" };
  const alterMin = (jetztMs - seit) / 60000;
  if (alterMin > maxAlterMin)
    return { frei: true, verwaist: true, grund: `verrou de ${inhalt.wer || "?"} age de ${Math.round(alterMin)} min (max ${maxAlterMin})` };
  // 03.09 : le catch ne mange plus l'erreur. Le SENS ne change pas (seul un
  //  `false` explicite libere), mais un doute muet est un doute qu'on ne
  //  mesure jamais : si la question « ce pid vit-il ? » n'a pas pu etre
  //  posee, le verdict le DIT, et le journal peut le compter.
  let pidUnklar = null;
  if (typeof lebtPid === "function" && Number.isFinite(inhalt.pid)) {
    let lebt = null;
    try { lebt = lebtPid(inhalt.pid); } catch (e) { lebt = null; pidUnklar = String(e?.message || e); }
    if (lebt === false)
      return { frei: true, verwaist: true,
        grund: `verrou de ${inhalt.wer || "?"} tenu par un processus MORT (pid ${inhalt.pid}, pose il y a ${Math.round(alterMin)} min)` };
  }
  return { frei: false, wer: inhalt.wer || "?", alterMin: Math.round(alterMin),
    ...(pidUnklar ? { pidUnklar } : {}) };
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
  // 02.09 : le CLI dit aussi « You've hit your WEEKLY limit · resets Sep 2, 10pm »
  // (543 workers et 8 332 mesureurs du 29.08 au 01.09, tous classes FEHLER :
  // le mot « weekly » entre « your » et « limit » echappait au motif).
  if (!/usage limit|rate limit|limit reached|out of.*(credits|usage)|hit your (?:\w+ )?limit|(?:daily|weekly|monthly) limit/i.test(t))
    return { limit: false };
  // « resets at 5pm », « resets at 17:00 », « try again at 5:30 PM »
  // « resets Sep 2, 10pm (Europe/Berlin) » : la date optionnelle est sautee,
  // l'heure est lue ; warteBisMs la prend aujourd'hui ou demain, et une
  // limite plus lointaine se relit simplement au reveil suivant.
  const m = t.match(/(?:resets?|try again|available)\s+(?:at|after)?\s*(?:[A-Za-z]{3,9}\.?\s+\d{1,2},?\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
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
//  souffrance ne se relevent pas (elles sont a le propriétaire), puis le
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

// 03.09 · CE QUE LE MOTEUR LIT N'EST PLUS UN JOURNAL DE MOTEUR. La serie
//  passe ici les 40 a 60 DERNIERES lignes du journal du worker, et depuis
//  la nuit des agents ces lignes sont presque toujours un bilan vitest
//  (790 fichiers, ~10 975 tests) plein de noms de tests, de piles et de
//  messages d'erreur mimes. Deux motifs y attrapaient n'importe quoi :
//   · « authentication » tout nu — l'ecran de connexion est justement une
//     rubrique mesuree cette nuit (six langues par tt) : un worker qui
//     echoue EN PARLANT de la connexion se faisait classer JETON, ce qui
//     leve le drapeau « jeton mort » et suspend la reprise jusqu'a une
//     reconnexion humaine ;
//   · « fetch failed » / « network error » / ECONNREFUSED tout nus — ce
//     sont les mots ordinaires d'une suite de tests : un vrai echec de
//     dossier passait pour un reseau mort, donc « rien n'est mis de cote »
//     et le meme dossier repartait indefiniment.
//  Les deux motifs sont donc ANCRES sur la parole du CLI lui-meme. Le
//  desequilibre est voulu et assume : rater une vraie limite coute une
//  tempete de relances (8 332 le 01.09), une fausse limite ne coute qu'une
//  heure de sommeil — le motif de LIMIT reste donc large.
const JETON_MARKEN = /invalid api key|not logged in|please run [`'"/]*login|authentication[ _-]?(?:error|failed|required)|401 unauthorized|(?:oauth |api )?token (?:has )?expired|credentials? (?:are )?invalid/i;
const NETZ_MARKEN = /can(?:no|['’])t reach the api server|(?:ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EAI_AGAIN)[^\n]{0,80}(?:api\.anthropic|anthropic\.com|api server)|(?:api\.anthropic\.com|anthropic api)[^\n]{0,80}(?:ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|fetch failed)/i;

export function klassifiziereSortie({ code, ausgabe = "", stopGesetzt = false }) {
  if (stopGesetzt) return { klasse: "STOP" };
  // n363 : la LIGNE DE STATUT est lue avant le code de sortie. Un worker
  // bloque sort proprement (code 0) : sans cette lecture, le code 0 seul
  // disait « OK », la serie remettait le meme dossier bloque au worker
  // suivant, et le moteur tournait en rond 24 h/24 sans que rien n'avance.
  // Seule une ligne qui COMMENCE par le statut compte (le contrat lui-meme
  // cite « ou MOTEUR_STATUS: BLOCKED <motif> », un worker peut le reciter),
  // et c'est la DERNIERE qui fait foi.
  // 03.09 : elle est lue AVANT le reniflage du texte. Un worker qui a
  // reellement fini prononce son propre verdict ; le CLI refuse AVANT que
  // le worker ne parle, donc un refus n'a jamais de ligne de statut, et
  // les 8 332 refus « weekly limit » du 01.09 restent classes LIMIT.
  const statut = deuteStatusZeile(ausgabe);
  if (statut.status === "BLOCKED") return { klasse: "BLOCKED", grund: statut.grund };
  if (statut.status === "OK") return { klasse: "OK" };
  const lim = deuteLimit(ausgabe);
  if (lim.limit) return { klasse: "LIMIT", wiederUm: lim.wiederUm };
  if (JETON_MARKEN.test(ausgabe))
    return { klasse: "JETON", grund: "le jeton CLI est mort — drapeau sur le Bureau, reprise a la reconnexion" };
  // 02.09 : l'API injoignable n'est ni un echec du dossier ni un jeton mort
  // (41 workers du 01.09 : « Can't reach the API server (ENOTFOUND) »).
  if (NETZ_MARKEN.test(ausgabe))
    return { klasse: "NETZ", grund: "l'API est injoignable — on attend, rien n'est mis de cote" };
  // Le code de sortie est le DERNIER mot, jamais le premier : le 02.09 a
  // mesure qu'il valait « 0 » en dur quand personne ne l'ecrivait (8 332
  // refus classes OK). Un jeton mort ou une API absente le disent mieux.
  if (code === 0) return { klasse: "OK" };
  return { klasse: "FEHLER" };
}

export function wartezeitNachFehler(anzahlFehlerInFolge) {
  const i = Math.min(Math.max(anzahlFehlerInFolge, 1) - 1, FEHLER_STUFEN_MIN.length - 1);
  return FEHLER_STUFEN_MIN[i] * 60000;
}

// ============================================================
//  LE PARALLELISME DE LA MESURE (Wortlaut 187, 28.08).
//
//  Decision de le propriétaire : « fait donc le parallelisme le maxi de revier
//  possible », « va a 5 woker..je vais travailler sur une autre
//  machine », « voire 6 worker ». La machine devient dediee au moteur.
//
//  CE QUI SE PARALLELISE ET CE QUI NE SE PARALLELISE PAS. La mesure se
//  parallelise : un mesureur LIT l'ecran, constate, depose — il n'ecrit
//  pas de code, ne deploie pas, ne fusionne rien. Le JUGEMENT reste
//  SERIEL : un seul correcteur a la fois, avec l'ecluse D, exactement
//  comme avant. C'est la meme ligne de partage que le calibrage du
//  Wortlaut 178 (Sonnet mesure, Opus juge) — et ce n'est pas un hasard :
//  ce qui rend un travail parallelisable, c'est qu'il ne change rien.
//
//  Jamais de sous-agent : chaque worker reste SOLO. Plusieurs processus
//  independants ne sont pas du multiagent — la ronde tourne deja trois
//  couloirs en parallele depuis le premier jour.
// ============================================================

export const WORKER_MAX = 6;              // le plafond dit par le propriétaire

//  LES FAMILLES : deux Reviere de la MEME famille ne se jouent jamais
//  ensemble, parce qu'ils traversent la meme matiere et se fausseraient
//  mutuellement leurs mesures. Tire des territoires de REVIERE.md ch.2.
export const FAMILIEN = {
  R1: "argent", R2: "argent", R3: "argent", R4: "argent", R5: "argent",
  R8: "plan", R9: "plan", R10: "plan",
  R12: "fahrzeug", R15: "fahrzeug",
  R13: "unterbringung", R14: "unterbringung",
  R16: "kommunikation", R17: "kommunikation", R18: "kommunikation",
  R7: "frei", R11: "frei", R19: "frei", R20: "frei", R21: "frei", R24: "frei",
  // Le SOCLE : tout le monde en depend. Un role, une donnee de base ou
  // une session qui bouge fausse TOUTES les mesures en cours ailleurs.
  R6: "sockel", R22: "sockel", R23: "sockel", R25: "sockel",
};

//  EXCLUSIFS ABSOLUS : rien d'autre ne tourne pendant qu'ils jouent.
//  R26 efface le monde (Werksreset) ; le socle le refait sous les pieds
//  des autres. Les jouer en parallele, ce n'est pas un risque, c'est une
//  mesure fausse garantie.
export const ALLEIN = new Set(["R26", "R6", "R22", "R23", "R25"]);

/** Combien de workers : TOUJOURS le plafond de le propriétaire. Decision du
 *  28.08, verbatim : « je ne veux pas que la limite de la ram soit
 *  berucksictigt fai tjrs 6 revier e meme temps » — la machine est
 *  dediee au moteur, elle porte ce qu'on lui donne. Le premier jet
 *  bornait par la memoire libre ; la decision l'a retire. */
export function wieVieleWorker(_freiMB, { max = WORKER_MAX } = {}) {
  return max;
}

//  LA BORNE MEMOIRE, RETABLIE (02.09) — decision de le propriétaire, REVISEE sur
//  mesure. Sur 24 h : 142 ticks de mesure, 124 « memoire sous le seuil,
//  aucun ecran », 135 « redispatch identique » ; 7,2 Go de RAM, 5 % libres,
//  et la machine n'est pas dediee (Brave 1,3 Go). Le plafond de 6 reste le
//  plafond ; ce qui change, c'est qu'on ne LANCE un mesureur que s'il
//  pourra ouvrir un ecran. La lecon K-0183 (BAUJOURNAL) commande l'ordre
//  de lecture : compter les navigateurs D'ABORD, lire la memoire ENSUITE —
//  zero chrome.exe peut mesurer meme sous le seuil, deux ne le doivent
//  pas meme au-dessus.
export const SOCKEL_MB = 1024;            // ce que la machine garde (seuil K-0183 : ~1 Go)
export const WORKER_MB = 600;             // un mesureur et son navigateur
export const BROWSER_MAX = 2;             // au-dela, un lancement de plus les fait tomber ensemble
export const OHNE_BROWSER_MIN_MB = 512;   // K-0183 a mesure vert a 614 Mo, zero navigateur

/** Combien de mesureurs on peut AJOUTER a ceux qui tournent. Pur. */
export function zusatzNachSpeicher({ freiMB = null, browser = null, laufende = 0, max = WORKER_MAX } = {}) {
  const decke = Math.max(0, max - laufende);
  if (!Number.isFinite(freiMB)) return { zusatz: decke, gebremst: false, grund: "memoire non lue — le plafond seul decide" };
  if (Number.isFinite(browser) && browser >= BROWSER_MAX)
    return { zusatz: 0, gebremst: decke > 0, grund: `${browser} navigateur(s) deja vivant(s) : un de plus les ferait tomber ensemble (K-0183)` };
  let n = Math.floor((freiMB - SOCKEL_MB) / WORKER_MB);
  if (n < 1 && browser === 0 && laufende === 0 && freiMB >= OHNE_BROWSER_MIN_MB) n = 1;
  n = Math.max(0, Math.min(decke, n));
  return { zusatz: n, gebremst: n < decke, grund: `${freiMB} Mo libres, ${Number.isFinite(browser) ? browser : "?"} navigateur(s) : ${n} place(s) sur ${decke}` };
}

/** Les Reviere qu'on peut AJOUTER a ceux qui tournent deja, dans la
 *  limite de `platz` places. Rend la liste, jamais une supposition :
 *  chaque refus a son motif, lisible au journal. */
export function waehleReviere(kandidaten = [], laufende = [], platz = 1) {
  if (platz < 1) return { gewaehlt: [], abgelehnt: [] };
  const gewaehlt = [], abgelehnt = [];
  const belegteFamilien = new Set(laufende.map((r) => FAMILIEN[r] || "frei").filter((f) => f !== "frei"));
  const jemandLaeuft = laufende.length > 0;
  const alleinLaeuft = laufende.some((r) => ALLEIN.has(r));

  for (const r of kandidaten) {
    if (gewaehlt.length >= platz) { abgelehnt.push({ revier: r, grund: "plus de place" }); continue; }
    if (alleinLaeuft) { abgelehnt.push({ revier: r, grund: "un Revier EXCLUSIF tourne" }); continue; }
    if (ALLEIN.has(r)) {
      // Un exclusif ne demarre que si RIEN ne tourne et qu'il part seul.
      if (jemandLaeuft || gewaehlt.length) { abgelehnt.push({ revier: r, grund: `${r} est EXCLUSIF : il attend que la voie soit vide` }); continue; }
      gewaehlt.push(r);
      return { gewaehlt, abgelehnt: [...abgelehnt, ...kandidaten.filter((x) => x !== r && !abgelehnt.some((a) => a.revier === x)).map((x) => ({ revier: x, grund: `${r} est EXCLUSIF` }))] };
    }
    const fam = FAMILIEN[r] || "frei";
    if (fam !== "frei" && belegteFamilien.has(fam)) { abgelehnt.push({ revier: r, grund: `famille « ${fam} » deja prise` }); continue; }
    if (fam !== "frei") belegteFamilien.add(fam);
    gewaehlt.push(r);
  }
  return { gewaehlt, abgelehnt };
}

// ---- LE PLAN DU POOL (Wortlaut 187) : le cerveau, pur et testable ----
//  L'exécuteur PowerShell mesure le monde (qui vit, quels Reviere
//  attendent) et demande ICI ce qu'il doit lancer. Toute la décision
//  vit là, à froid ; le PowerShell n'a qu'à obéir et surveiller.
//
//  DEUX NATURES DE PLACE :
//   · le JUGEMENT (Opus, seriel) : UN correcteur au plus, prioritaire
//     dès qu'un constat ou une derive attend — il vide la dette pendant
//     que les mesureurs avancent les Reviere ;
//   · la MESURE (Sonnet, parallele) : le reste des places va aux Reviere
//     independants, choisis par waehleReviere.
//  Un correcteur qui tourne OCCUPE une place ET compte comme « quelqu'un
//  tourne » pour les exclusifs (un socle ne se mesure pas pendant qu'un
//  correcteur peut deployer un changement de socle) — sans bloquer les
//  familles de mesure, qui respectent la fenetre MESS au build.
export function poolPlan({
  laufende = [],           // [{ typ:'urteil'|'revier', revier?, pid }]
  konstateOffen = false,
  derivenOffen = false,
  kandidatenReviere = [],  // Reviere non-SEC, dans l'ordre du danger
  max = WORKER_MAX,
  freiMB = null,           // 02.09 : la memoire libre lue par la serie (null = non lue)
  browser = null,          // 02.09 : les chrome.exe vivants, comptes par la serie
} = {}) {
  const nWorker = wieVieleWorker(freiMB, { max });   // le plafond de le propriétaire, inchange
  let platz = nWorker - laufende.length;
  const starten = [];
  if (platz < 1) return { nWorker, platz: 0, starten };

  const urteilLaeuft = laufende.some((w) => w.typ === "urteil");
  // ① Le jugement d'abord : un seul correcteur, s'il y a une dette.
  if ((konstateOffen || derivenOffen) && !urteilLaeuft) {
    starten.push({ typ: "urteil" });
    platz -= 1;
  }
  // ② Les Reviere : ce qui tourne + le correcteur (present ou qu'on vient
  //    de decider) comptent pour les exclusifs.
  const urteilPräsent = urteilLaeuft || starten.some((s) => s.typ === "urteil");
  const laufendeReviere = laufende.filter((w) => w.typ === "revier" && w.revier).map((w) => w.revier);
  // 02.09 : la borne memoire ne touche que les MESUREURS qu'on ajoute — le
  // correcteur n'est pas une place du pool, et il a deja ete decide ci-dessus.
  const speicher = zusatzNachSpeicher({ freiMB, browser, laufende: laufendeReviere.length, max: nWorker - (urteilPräsent ? 1 : 0) });
  platz = Math.min(platz, speicher.zusatz);
  const fürWahl = urteilPräsent ? [...laufendeReviere, "__urteil__"] : laufendeReviere;
  const schonBelegt = new Set(laufendeReviere);
  const frei = kandidatenReviere.filter((r) => !schonBelegt.has(r));
  const wahl = waehleReviere(frei, fürWahl, platz);
  for (const r of wahl.gewaehlt) starten.push({ typ: "revier", revier: r });
  // 03.09 : `platz` disait la place BRUTE (plafond moins vivants) alors que
  //  le frein memoire et le correcteur l'avaient deja mangee : le plan
  //  annoncait « 4 places » en ne lancant personne, et le journal donnait
  //  l'image d'un pool qui refuse sans raison. `platz` dit maintenant les
  //  places REELLEMENT offertes a la mesure, `platzRoh` garde l'ancien
  //  compte pour qui le lisait.
  return { nWorker, platz: Math.max(0, platz), platzRoh: nWorker - laufende.length,
    starten, abgelehnt: wahl.abgelehnt, speicher };
}

// ============================================================
//  LA REPRISE AUTOMATIQUE (29.08) — AUCUNE MESURE NE S'IGNORE.
//
//  Ordre de le propriétaire, verbatim : « est ce que les mesures rater st
//  recorriger? ocune mesures ne doit etre ignorer ». Mesure qui l'a
//  motive : CINQ mises de cote en attente, dont une depuis 4 h 30, et
//  AUCUN mecanisme pour les reprendre — les seuls appels a
//  `wiederaufnahme` etaient des scripts jetables ecrits a la main.
//  Une mise de cote portait pourtant sa condition (« des que la charge
//  machine redescend », « des que la session est vivante ») : juste,
//  mais personne ne la relisait. Une condition que nul ne verifie est
//  un oubli avec du vocabulaire.
//
//  LA REGLE : toute mise de cote est TEMPORAIRE. Elle revient d'elle-
//  meme dans la file quand elle a mûri. On ne LIT pas sa condition (elle
//  est en francais, pas en code) : on redonne sa chance au fait, et le
//  worker qui le reprend re-mesure lui-meme si la cause a disparu.
//
//  LES PALIERS, pour ne pas marteler : la premiere reprise vient vite
//  (une cause passagere disparait vite), les suivantes s'espacent. Un
//  fait repris cinq fois sans succes se represente toutes les quatre
//  heures, pas toutes les demi-heures — il coute alors un tick par
//  demi-journee, jamais douze.
// ============================================================
export const REIFE_STUFEN_MIN = [30, 60, 120, 240];

/** Une mise de cote est-elle mûre ? Pur : l'heure et le compte des
 *  reprises deja faites sont fournis par l'appelant. */
export function reifeZurWiederaufnahme({ am, schonWiederaufgenommen = 0 }, jetztMs = Date.now()) {
  const seit = Date.parse(am || "");
  if (!Number.isFinite(seit)) return { reif: true, grund: "date de mise de cote illisible — on redonne sa chance plutot que d'oublier" };
  const i = Math.min(schonWiederaufgenommen, REIFE_STUFEN_MIN.length - 1);
  const seuil = REIFE_STUFEN_MIN[i];
  const alterMin = Math.round((jetztMs - seit) / 60000);
  if (alterMin < seuil) return { reif: false, alterMin, seuil };
  return { reif: true, alterMin, seuil, grund: `mise de cote depuis ${alterMin} min (palier ${seuil} min, ${schonWiederaufgenommen} reprise(s) avant)` };
}

/** UNE CLEF QUI RESSEMBLE A UN REVIER N'EN EST PAS UN (29.08).
 *
 *  `revier_stand` du STAND ne contient pas que des Reviere : les workers y
 *  logent aussi des compteurs, et `R01_passages_propres` en est un. Le
 *  raccourcisseur du pool lit « R01_passages_propres », en extrait le
 *  nombre 1 et rend « R1 » : la clef parasite se fait passer pour le
 *  Revier R01. Aujourd'hui elle porte un compte et rien ne casse, parce
 *  que seules les valeurs commencant par SEC sont retenues. Le jour ou
 *  l'une de ces clefs porte un texte qui commence par SEC — ou le jour ou
 *  quelqu'un elargit ce filtre — le VRAI R01 sortirait de la campagne
 *  sans avoir fini, et personne ne le verrait : il disparaitrait
 *  simplement de la liste des candidats.
 *
 *  Un Revier s'ecrit R suivi d'un ou deux chiffres, et rien d'autre. */
export const REVIER_SCHLUESSEL = /^R\d{1,2}$/;
export function istRevierSchluessel(k) {
  return REVIER_SCHLUESSEL.test(String(k ?? "").trim());
}

// L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire). Un Chrome de mesure
// pese plusieurs centaines de mega-octets ; six mesureurs en parallele n'y
// tiennent pas sur une machine de 7,2 Go, et le worker qui manque de memoire
// renonce a l'ecran pour lire du code. Mesure du 29.08 : NEUF rubriques ont
// ainsi ete rendues « vertes » sans avoir jamais ete jouees.
//
// La regle de le propriétaire ne bouge pas : SIX Reviere tournent toujours. Ce qui
// se serialise, c'est le seul objet qui ne supporte pas d'etre six fois la.
// Le plafond est court a dessein : un tick qui garde le navigateur plus de
// 25 minutes affame les cinq autres, et c'est alors lui l'anomalie.
export const SCHLEUSE_CHROME_MAX_MIN = 25;

// ---- LE PLAFOND DU SCHIRM (03.09.2026) : LA COLLISION DE TEMPS ----
//  Elle etait ECRITE, noir sur blanc, dans schirm.mjs — sans pouvoir y etre
//  reparee : SCHIRM attend l'ecluse CHROME jusqu'a 20 min, et la ronde le
//  lancait avec `werkzeug("schirm", args, 20, …)`. Obtenir l'ecluse a la
//  19e minute, c'etait donc etre abattu par SIGTERM a la seconde ou la
//  premiere sonde commence — et abattu SANS rapport rouge : la garde
//  `abbruch` de schirm.mjs n'a pas le temps d'ecrire, et le couloir A ne
//  lisait plus qu'un « rapport absent ou illisible ». Le motif VRAI (l'ecluse
//  etait tenue) n'atteignait jamais le journal. Deux fichiers, deux nombres
//  egaux par coincidence, et aucun des deux ne savait ce que valait l'autre.
//
//  UNE SEULE VERITE, ICI : l'attente de l'ecluse et la duree d'un tour se
//  disent au meme endroit, et le plafond de l'appelant s'en DERIVE. Il ne
//  peut plus deriver quand une sonde de plus entre dans proben/ : le compte
//  se PASSE en argument, il ne s'ecrit pas.
export const SCHIRM_ECLUSE_WARTEN_MIN = 20;   // ce que SCHIRM attend l'ecluse CHROME avant de renoncer
export const SCHIRM_SONDE_MAX_MIN = 1;        // une sonde au pire (NAVIGATION_PLAFOND_MS = 90 s, puis ses assertions)
export const SCHIRM_RESERVE_MIN = 5;          // lancement de Chrome, page de garde, ecriture du rapport

/** Le plafond que l'APPELANT doit donner a SCHIRM, en minutes :
 *  attente de l'ecluse + le tour entier + la reserve. Sous ce chiffre,
 *  abattre SCHIRM c'est le tuer PENDANT qu'il travaille, pas parce qu'il
 *  est bloque. `sondenZahl` se compte sur proben/ chez l'appelant ; un
 *  compte illisible retombe sur les 34 sondes du 03.09 plutot que sur zero
 *  (un plafond de 25 min rendrait exactement la collision qu'on repare). */
// 03.09.2026 (K-1713) : la page de garde attend jusqu a 150 s quand le jeton
// vit (gemeinsam.mjs SITZUNG_SCHIRM_SEKUNDEN.mitJeton) — le plafond suit la
// patience, sinon la serie abat un SCHIRM qui attendait legitimement.
export const SCHIRM_GARDE_MIN = 3;
export function schirmPlafondMin(sondenZahl) {
  const n = Number.isFinite(+sondenZahl) && +sondenZahl > 0 ? Math.ceil(+sondenZahl) : 34;
  return SCHIRM_ECLUSE_WARTEN_MIN + SCHIRM_GARDE_MIN + n * SCHIRM_SONDE_MAX_MIN + SCHIRM_RESERVE_MIN;
}
