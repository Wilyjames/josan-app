// ============================================================
//  S3 · 01.10.2026 — L'OBJET CHAÎNE : UN ACCORD, DES ÉTAPES CONTRÔLÉES.
//  (docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md, version 1, §10 ;
//   docs/KONZEPT-SMART-MITDENKEN-CONCRET-FR-2026-09-30.md, version 1, §6 ;
//   Wortlaut 268 et Wortlaut 274 — « c est uniquement l version 1 de chaque
//   md document que u vas executer..je refuse tes version 2 ».)
//
//  ────────────────────────────────────────────────────────────────────
//  LA RÈGLE QUI PORTE TOUT CE FICHIER, ET ELLE A ÉTÉ PAYÉE TROIS FOIS LE
//  01.10 : UNE CHAÎNE QUI PROPOSE N'EST PAS UNE CHAÎNE QUI DÉCIDE.
//
//  Chaque maillon se pose devant un humain qui dit oui, et le oui est tracé
//  avec son auteur et son heure (`SchrittFreigabe`). Sans `freigabe`, une
//  étape n'est pas exécutable : `schrittAusfuehrbar` rend le motif
//  `ohne_freigabe`, et l'exécuteur ne touche aucune porte. Il n'existe dans
//  ce fichier AUCUN chemin qui pose un effet sans ce oui — c'est la seule
//  propriété que le banc d'unité mesure dans les deux sens.
//
//  LE OUI COLLECTIF EST UNE DÉCISION OUVERTE DE PROPRIETAIRE. Le §6 écrit « Le
//  bouton “Valider le remplacement et lancer la chaîne” autorise les gestes
//  relevant de l'Einsatzleiter » ; le §16 inscrit la question dans la liste
//  des décisions à trancher — « Chaînes : définir lesquelles peuvent être
//  approuvées en une fois et les gestes nécessitant un autre accord ». Les
//  deux phrases ne se recouvrent pas, et on ne les tranche pas à sa place :
//  `SAMMEL_JA_ERLAUBT` vaut `false`, donc le bouton n'autorise QUE l'étape
//  qui porte son propre libellé (`kernSchritt`, le remplacement lui-même).
//  Chaque autre geste garde son oui. Le jour où Proprietaire répond, la constante
//  passe à `true` et le même bouton couvre les étapes dont le profil a le
//  droit — sans qu'une seule ligne de logique change. Le banc mesure les
//  DEUX états, pour que la bascule ne soit pas une surprise.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE FICHIER N'EST PAS. Il ne juge PAS si une personne est planifiable
//  (`planungsAssistent.js`, `qualifikationFuer`, `maPlanbar`), il ne lit aucun
//  magasin, il n'appelle aucune porte. Il est PUR : les définitions, l'état,
//  les verdicts et les morceaux d'affichage. L'exécution vit dans
//  `repository.js`, qui appelle les portes DÉJÀ ÉCRITES de la maison et ne
//  rejuge aucun de leurs jugements.
//
//  ────────────────────────────────────────────────────────────────────
//  TROIS PIÈGES MESURÉS LE 01.10, ET LA FORME QUI LES EMPÊCHE ICI.
//
//  ① UN CHIFFRE DANS UNE PHRASE TRADUITE NE SE TRADUIT JAMAIS. `tt()` coupe
//     sur la chaîne entière : « 2 Schritte offen » n'a aucune entrée dans les
//     six langues, et l'écran rend l'allemand. Donc AUCUNE fonction d'ici ne
//     rend de phrase interpolée. Elles rendent des MORCEAUX — un `code` (que
//     l'écran traduit), un `text` sans chiffre, un `anzahl`, des `namen`. La
//     composition est le travail de l'écran, jamais celui de la logique.
//
//  ② UNE DATE EN MILLISECONDES FAIT CROIRE À DEUX ACTES SIMULTANÉS. Deux
//     écritures du même tour portent le même `ts` à la milliseconde, et
//     l'ordre des décisions devient indécidable. Chaque chaîne porte donc son
//     compteur `rang`, monotone, incrémenté à CHAQUE fait inscrit
//     (`naechsterRang`). `vergleicheEntscheidungen` tranche par le RANG et
//     refuse de départager par l'horloge — elle ne lit même pas `am`.
//
//  ③ UN ÉCRAN QUI MONTRE AUTRE CHOSE QUE LA VÉRITÉ DU MAGASIN ACCUSE
//     QUELQU'UN À TORT. Aucun remplaçant n'est annoncé « disponible » sans
//     que la source de cette disponibilité ait été LUE : `kandidatLage` rend
//     `nicht_bewertet` quand `gelesen` est faux, jamais `frei`, et elle
//     transporte `quelle` — d'où on le sait — pour que l'écran puisse le dire.
//     `null` n'est pas `[]` : une source absente vaut « non évalué », pas
//     « aucun candidat ».
// ============================================================

/** Les cinq états d'une étape. `offen` est l'état de naissance ; les quatre
 *  autres sont exactement ceux que le §10 demande à l'écran de distinguer :
 *  « L'écran distingue les étapes terminées, échouées, bloquées et encore à
 *  approuver ». La liste est FERMÉE — un sixième état inventé ici serait un
 *  jugement que personne n'a posé. */
export const SCHRITT_STAND = Object.freeze([
  "offen", "zu_genehmigen", "erledigt", "fehlgeschlagen", "blockiert",
]);

/** Les quatre états que l'écran sépare, dans l'ordre où il les montre. Le
 *  `offen` n'y est pas : une étape que personne n'a encore touchée n'est pas
 *  un résultat. */
export const SCHRITT_STAND_SICHTBAR = Object.freeze([
  "erledigt", "fehlgeschlagen", "blockiert", "zu_genehmigen",
]);

/** L'état de la CHAÎNE, dérivé — jamais saisi, donc jamais menteur.
 *  `teilweise` est le mot du §10 : « Une chaîne peut être partiellement
 *  réussie. Une écriture locale ne constitue pas une transaction atomique
 *  entre tous les domaines et services externes. » */
export const KETTE_STAND = Object.freeze([
  "vorbereitet", "teilweise", "erledigt", "abgebrochen",
]);

/** Pourquoi une étape ne part pas. Chaque motif porte son texte allemand :
 *  un refus sans motif n'apprend rien (règle de la maison du 09.08). Les
 *  textes ne portent AUCUN chiffre et AUCUN nom — piège ①. */
export const SCHRITT_REFUS = Object.freeze({
  unbekannt: "Dieser Schritt gehört nicht zu dieser Kette.",
  ohne_freigabe: "Ohne ausdrückliches Ja wird dieser Schritt nicht ausgeführt.",
  falsche_rolle: "Dieses Profil darf diesen Schritt nicht freigeben.",
  vorbedingung_offen: "Eine Vorbedingung dieses Schrittes ist nicht erfüllt.",
  basis_veraendert: "Die Lage hat sich seit der Zustimmung geändert: die alte Zustimmung reicht für diesen Schritt nicht mehr.",
  vorgaenger_offen: "Ein vorhergehender Schritt ist noch nicht erledigt.",
  schon_erledigt: "Dieser Schritt ist bereits erledigt: er wird nicht zweimal ausgeführt.",
  nicht_umkehrbar: "Dieser Schritt ist nicht umkehrbar: eine gesendete Nachricht und eine geleistete Unterschrift werden nicht gelöscht.",
  nichts_zu_wiederholen: "Dieser Schritt ist nicht fehlgeschlagen: es gibt nichts zu wiederholen.",
  kette_unbekannt: "Diese Kette steht nicht im Register.",
  kette_abgebrochen: "Diese Kette ist abgebrochen.",
});

/** Le refus de droit de la porte `abbrechen` : il s'agit d'interrompre la
 *  CHAÎNE, pas de valider une étape — même code `falsche_rolle`, autre texte
 *  (le même que l'écran, `steuerung.js`). */
export const KETTE_ABBRECHEN_VERBOTEN = "Dieses Profil darf diese Kette nicht abbrechen.";

export const schrittRefus = (code, extra) => ({
  refus: { code, text: SCHRITT_REFUS[code], ...(extra || null) },
});

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

// ------------------------------------------------------------
//  LE OUI COLLECTIF — LA DÉCISION QUI ATTEND PROPRIETAIRE (§16).
// ------------------------------------------------------------

/** `false` tant que Proprietaire n'a pas tranché le §16 (« Chaînes : définir
 *  lesquelles peuvent être approuvées en une fois et les gestes nécessitant
 *  un autre accord »). Tant qu'elle est fausse, le bouton unique n'autorise
 *  QUE l'étape noyau — celle que son libellé nomme. */
export const SAMMEL_JA_ERLAUBT = false;

/** Le libellé du bouton, MOT POUR MOT comme le §6 l'écrit. Il est exporté
 *  pour que l'écran, le banc et le registre des écrans citent la MÊME chaîne :
 *  un libellé recopié diverge au premier remaniement. */
export const KETTE_START_LABEL = "Ersatz bestätigen und Kette starten";

/** 07.10.2026 · SMART v2, lot J partie 2 (clause 385) — LA PORTE QUI MANQUE.
 *  Quand aucune porte de la maison ne fait le geste d'une étape, l'étape le
 *  DIT par ce mot dans son `zielTor`, au lieu d'en nommer une qui n'existe
 *  pas : la tâche est posée chez son responsable, et la chaîne avoue qu'il
 *  devra faire le geste hors de l'app. */
export const OHNE_TUER = "ohne Tür";
export const istOhneTuer = (schritt) => !!schritt && schritt.zielTor === OHNE_TUER;

// ------------------------------------------------------------
//  LA DÉFINITION D'UNE ÉTAPE.
// ------------------------------------------------------------

/** Vérifie et normalise la définition d'une étape. Elle lève pour une
 *  définition incomplète : une étape sans porte, sans domaine ou sans
 *  réversibilité déclarée serait une étape dont on ne peut rien promettre à
 *  l'écran AVANT le oui — et c'est précisément ce que le §10 exige
 *  (« le profil voit les étapes, les effets, les autorisations nécessaires
 *  et les actions irréversibles »). */
export function schrittDefinition(d) {
  const code = txt(d && d.code);
  if (!code) throw new Error("Schritt ohne Code");
  const tor = txt(d && d.tor);
  if (!tor) throw new Error("Schritt ohne Tor: " + code);
  const bereich = txt(d && d.bereich);
  if (!bereich) throw new Error("Schritt ohne Bereich: " + code);
  if (typeof (d && d.umkehrbar) !== "boolean") throw new Error("Schritt ohne Umkehrbarkeit: " + code);
  // Une étape NON réversible doit dire POURQUOI. Le §10 : « Seules les étapes
  // réellement réversibles proposent une annulation. Les autres nécessitent
  // une correction ou une action compensatoire tracée. » Sans le motif,
  // l'écran afficherait un interdit muet.
  const grundOhneUmkehr = txt(d && d.grundOhneUmkehr);
  if (!d.umkehrbar && !grundOhneUmkehr) throw new Error("Unumkehrbarer Schritt ohne Grund: " + code);
  return Object.freeze({
    code,
    nr: Number(d.nr) || 0,
    tor,
    bereich,
    umkehrbar: !!d.umkehrbar,
    grundOhneUmkehr: grundOhneUmkehr || null,
    // Le code de libellé que l'écran traduit. JAMAIS une phrase déjà faite
    // avec un nom dedans — piège ①.
    label: txt(d.label) || code,
    // La partie de l'effet que l'écran annonce AVANT le oui.
    wirkung: txt(d.wirkung) || null,
    // Qui porte l'étape. `null` = l'acteur de la chaîne lui-même.
    traeger: txt(d.traeger) || null,
    // Les AUTRES porteurs, quand une étape pose une tâche chez chacun (§6 :
    // « traitement par les responsables compétents »). Vide pour les autres.
    mitTraeger: Object.freeze(liste(d.mitTraeger).map(txt).filter(Boolean)),
    // Les préconditions, par CODE. Leur lecture vit dans l'exécuteur ; ici,
    // seules leurs identités sont déclarées, pour que la prévisualisation
    // puisse les nommer avant tout effet.
    vorbedingungen: Object.freeze(liste(d.vorbedingungen).map(txt).filter(Boolean)),
    // LA CONDITION ANNONCÉE de cette étape — le fait OBSERVABLE qui autorise
    // le dossier à se fermer de ce côté (§6 : « Le dossier se termine lorsque
    // les conditions annoncées sont réellement satisfaites »). `null` quand le
    // geste lui-même EST son résultat (le plan est écrit ou il ne l'est pas) ;
    // un code quand il faut attendre quelqu'un (la confirmation d'un homme, la
    // réponse d'un responsable d'Unterkunft).
    bedingungCode: txt(d.bedingungCode) || null,
    // L'étape que le bouton unique couvre à lui seul tant que `SAMMEL_JA_ERLAUBT`
    // est faux. Exactement UNE par chaîne — `ketteDefinition` le vérifie.
    kern: !!d.kern,
    // L'étape se pose dans la file de décision d'un AUTRE rôle au lieu de
    // s'exécuter ici (§6 : « Les autres deviennent des étapes assignées avec
    // leur contexte »).
    zugewiesen: !!d.zugewiesen,
    // LA PORTE QUE L'ASSIGNÉ POUSSERA, quand ce n'est pas celle que la chaîne
    // pousse. Une étape assignée n'exécute PAS l'effet : elle pose la question
    // chez qui en répond, et c'est lui qui franchira `zielTor` avec son propre
    // droit. Nommer les deux évite de laisser croire que la chaîne a envoyé au
    // client parce qu'elle a posé une tâche.
    zielTor: txt(d.zielTor) || null,
    // LE GESTE DE L'ASSIGNÉ EST-IL IRRÉVERSIBLE ? La tâche se retire ; l'envoi
    // au client, non. Le §10 veut que le profil voie « les actions
    // irréversibles » AVANT son oui : en ne nommant que la réversibilité du
    // geste d'ici, la prévisualisation se tairait sur le seul geste de la
    // chaîne qui ne se défait jamais.
    zielUnumkehrbar: txt(d.zielUnumkehrbar) || null,
  });
}

/** Vérifie et normalise la définition d'une chaîne. */
export function ketteDefinition(d) {
  const code = txt(d && d.code);
  if (!code) throw new Error("Kette ohne Code");
  const schritte = liste(d && d.schritte).map(schrittDefinition);
  if (!schritte.length) throw new Error("Kette ohne Schritte: " + code);
  const codes = new Set();
  for (const s of schritte) {
    if (codes.has(s.code)) throw new Error("Zwei Schritte mit demselben Code: " + s.code);
    codes.add(s.code);
  }
  const kerne = schritte.filter((s) => s.kern);
  if (kerne.length !== 1) throw new Error("Eine Kette hat genau einen Kernschritt: " + code);
  return Object.freeze({
    code,
    label: txt(d.label) || code,
    schritte: Object.freeze(schritte),
    kern: kerne[0].code,
    // G2 (Tagesbericht, clé tagesbericht:ablauf) : une chaîne SÉQUENTIELLE le déclare (`folge: true`). Absent
    // de toute autre définition — ni clé, ni valeur : les chaînes d'hier restent les mêmes objets.
    ...(d.folge === true ? { folge: true } : null),
  });
}

/** L'étape de cette définition, ou `null`. `null` n'est pas un objet vide :
 *  l'appelant DOIT voir la différence entre « pas d'étape » et « une étape
 *  sans champ ». */
export const schrittVon = (def, code) =>
  (def && liste(def.schritte).find((s) => s.code === txt(code))) || null;

// ------------------------------------------------------------
//  L'IDENTITÉ ET L'IDEMPOTENCE.
//
//  « Chaque étape passe par sa porte, conserve son résultat et peut être
//  reprise sans produire deux fois le même effet » (§10). La reprise se
//  reconnaît par la CLÉ D'EXÉCUTION, déterministe : chaîne + étape. Les
//  cloches de la maison dédoublonnent déjà par identifiant
//  (`notificationsRepository.sende` : réémission à l'identique = aucune
//  écriture) ; la clé leur est donnée telle quelle.
// ------------------------------------------------------------

/** La clé d'exécution d'une étape — déterministe, sans horloge. */
export const ausfuehrungsSchluessel = (ketteId, schrittCode) =>
  `kette:${txt(ketteId)}:${txt(schrittCode)}`;

/** Le prochain rang de cette chaîne. PIÈGE ② : l'ordre des faits d'une
 *  chaîne se lit ici, jamais sur `am`. Il part de 1 — `0` serait
 *  indiscernable d'un champ absent. */
export function naechsterRang(kette) {
  let max = 0;
  for (const e of liste(kette && kette.schritte)) {
    const r = Number(e && e.rang) || 0;
    if (r > max) max = r;
    const f = Number(e && e.freigabe && e.freigabe.rang) || 0;
    if (f > max) max = f;
  }
  return max + 1;
}

/**
 * Laquelle de deux décisions est la plus récente — PAR LE RANG.
 * Rend `-1`, `0` ou `1` au sens d'un comparateur, et `null` quand l'une des
 * deux n'a pas de rang : on ne départage pas ce qu'on ne sait pas ordonner,
 * et surtout pas par l'horloge (deux faits du même tour portent le même `ts`
 * à la milliseconde, mesuré le 01.10).
 */
export function vergleicheEntscheidungen(a, b) {
  const ra = Number(a && a.rang);
  const rb = Number(b && b.rang);
  if (!Number.isFinite(ra) || !Number.isFinite(rb) || ra <= 0 || rb <= 0) return null;
  return ra === rb ? 0 : (ra < rb ? -1 : 1);
}

// ------------------------------------------------------------
//  LE OUI, AVEC SON AUTEUR ET SON HEURE.
// ------------------------------------------------------------

/** Le oui d'un humain sur une étape. `von` est une PERSONNE, `rolle` le code
 *  du profil : la maison distingue les deux depuis le n°159 (« un rôle n'est
 *  jamais un auteur »). `am` est conservé pour l'affichage ; l'ORDRE se lit
 *  sur `rang` (piège ②). */
export function freigabe({ von = null, rolle = null, am = null, rang = 0, sammel = false } = {}) {
  const person = txt(von);
  if (!person) throw new Error("Eine Freigabe ohne Person ist keine Freigabe");
  const r = Number(rang) || 0;
  if (r <= 0) throw new Error("Eine Freigabe ohne Rang ist nicht einzuordnen");
  return Object.freeze({
    von: person, rolle: txt(rolle) || null,
    am: txt(am) || null, rang: r, sammel: !!sammel,
  });
}

/**
 * Les étapes que le bouton unique autorise, et celles qui gardent leur oui.
 *
 * `darfBereich(bereich)` vient de l'APPELANT — la matrice des droits vit à un
 * seul endroit (`roles.js`), et une seconde liste écrite ici finirait par
 * diverger. Sans prédicat, RIEN n'est autorisé au-delà du noyau : on
 * n'invente pas un droit qu'on ne sait pas juger.
 *
 * → { freigegeben: [codes], eigenesJa: [codes], ohneRecht: [codes] }
 */
export function sammelFreigabe(def, { darfBereich = null, sammelErlaubt = SAMMEL_JA_ERLAUBT, hand = null } = {}) {   // Z1 fix 4 : `hand` (zwilling:alle_sinne_1213, eineHand.js) ; null = hier
  const freigegeben = [], eigenesJa = [], ohneRecht = [];
  for (const s of liste(def && def.schritte)) {
    const darf = typeof darfBereich === "function" ? !!darfBereich(s.bereich) : false;
    if (!darf) { (s.kern ? ohneRecht : eigenesJa).push(s.code); continue; }
    if (s.kern) { freigegeben.push(s.code); continue; }
    // Une étape ASSIGNÉE à un autre rôle ne se couvre jamais par le oui d'ici,
    // même quand le oui collectif sera ouvert : « les autorisations des autres
    // responsables restent nécessaires » (§10, dernière phrase).
    if (s.zugewiesen) { eigenesJa.push(s.code); continue; }
    (sammelErlaubt || handDeckt(hand, def, s) ? freigegeben : eigenesJa).push(s.code);   // Z1 fix 4 : la ligne du catalogue au niveau 3+ couvre l'étape (une seule main)
  }
  return { freigegeben, eigenesJa, ohneRecht };
}

// ------------------------------------------------------------
//  LA BASE DE L'ACCORD — « L'exécution relit les préconditions et les
//  révisions. Un changement significatif rend l'ancien accord insuffisant
//  pour les étapes affectées. » (§10)
// ------------------------------------------------------------

/** La signature de la lage au moment du oui. Les champs sont NOMMÉS : une
 *  signature opaque (un hash) ne dirait pas CE QUI a changé, et l'écran doit
 *  pouvoir le nommer. Un champ absent reste absent — il ne devient pas `""`,
 *  sinon « on ne sait pas » et « c'est vide » se confondraient.
 *
 *  CE QUE LA SIGNATURE NE PORTE PAS, ET POURQUOI : le REMPLAÇANT. La base est
 *  ce que LE MONDE disait quand le oui a été donné — la Schicht, sa position,
 *  la personne qui y était et sa fonction. Le remplaçant, lui, est MON choix ;
 *  le mettre dans la base ferait refuser toute étape dès qu'on change d'avis,
 *  alors que c'est précisément ce que `vorbereiten` sait traiter (il refuse le
 *  changement dès qu'une étape est partie, et il le TRACE). Deux lectures qui
 *  ne produisent pas les mêmes champs ne se comparent jamais : `basisSignatur`
 *  est appelée des deux côtés, sur le contexte comme sur la lage du plan
 *  (`planLage`), et la liste ci-dessous est leur intersection exacte. */
export function basisSignatur(roh) {
  if (!roh || typeof roh !== "object") return null;
  const raus = {};
  for (const k of ["sid", "weekTag", "block", "tag", "pi", "abwesender", "funktion", "planRevision"]) {
    if (roh[k] === undefined || roh[k] === null) continue;
    raus[k] = txt(roh[k]);
  }
  return Object.keys(raus).length ? Object.freeze(raus) : null;
}

/**
 * Ce qui a changé entre la base du oui et la lage relue.
 * → { gleich, geaendert: [champs], ungelesen } — `ungelesen` vrai quand l'une
 * des deux signatures manque : on ne CONCLUT PAS « identique » faute de
 * lecture (piège ③ et règle n°450, `null` ≠ `[]`).
 */
export function basisAbweichung(basis, frisch) {
  if (!basis || !frisch) return { gleich: false, geaendert: [], ungelesen: true };
  const felder = [...new Set([...Object.keys(basis), ...Object.keys(frisch)])].sort();
  const geaendert = felder.filter((k) => txt(basis[k]) !== txt(frisch[k]));
  return { gleich: !geaendert.length, geaendert, ungelesen: false };
}

// ------------------------------------------------------------
//  L'ÉTAT D'UNE CHAÎNE.
// ------------------------------------------------------------

/** L'entrée d'état d'une étape, telle qu'elle naît : `offen`, sans oui. */
export const schrittNeu = (code) => ({
  code: txt(code), stand: "offen", rang: 0,
  freigabe: null, ergebnis: null, refus: null, versuche: 0,
});

/** 24.12.2026 — LES ÉTAPES AJOUTÉES APRÈS COUP À UNE CHAÎNE. Un dossier ouvert avant elles ne les attend pas : fini, il reste fini.
 *  Un oui peut encore les y ajouter (repository.js#freigeben) ; à partir de là, le dossier les attend comme les autres. */
export const SPAETERE_SCHRITTE = Object.freeze(new Set(["fahrzeug_bereitstellen"]));
/** Cette étape compte-t-elle dans ce dossier ? */
export const schrittZaehlt = (kette, code) => !SPAETERE_SCHRITTE.has(txt(code)) || !!schrittStand(kette, code);

/** L'état d'une étape dans cette chaîne, ou `null`. */
export const schrittStand = (kette, code) =>
  (kette && liste(kette.schritte).find((s) => s.code === txt(code))) || null;

/**
 * L'état de la CHAÎNE, dérivé de ses étapes. Aucun champ `stand` ne se
 * saisit sur la chaîne : un état saisi finit par contredire ses propres
 * étapes (la neuvième forme du faux vert).
 */
export function ketteStand(kette) {
  if (kette && kette.abgebrochen) return "abgebrochen";
  const ss = liste(kette && kette.schritte);
  if (!ss.length) return "vorbereitet";
  if (ss.every((s) => s.stand === "erledigt")) return "erledigt";
  if (ss.some((s) => s.stand === "erledigt" || s.stand === "fehlgeschlagen" || s.stand === "blockiert")) return "teilweise";
  return "vorbereitet";
}

/**
 * LE COMPTE PAR ÉTAT — des NOMBRES et des CODES, jamais une phrase (piège ①).
 * L'écran compose « Planning modifié. Confirmation d'Adel attendue. Nachricht
 * non envoyée. Unterkunft à examiner. » à partir de ces morceaux ; ici, rien
 * n'est interpolé.
 *
 * → { erledigt: {anzahl, codes}, fehlgeschlagen: …, blockiert: …,
 *     zu_genehmigen: …, offen: …, stand }
 */
export function ketteZaehler(kette) {
  const raus = { stand: ketteStand(kette) };
  for (const st of SCHRITT_STAND) {
    const codes = liste(kette && kette.schritte).filter((s) => s.stand === st).map((s) => s.code);
    raus[st] = { anzahl: codes.length, codes };
  }
  return raus;
}

// ------------------------------------------------------------
//  LE VERDICT D'EXÉCUTABILITÉ — la seule porte logique avant tout effet.
// ------------------------------------------------------------

/**
 * Cette étape peut-elle partir MAINTENANT ?
 *
 * `vorbedingungen` : carte `code → true | false | null`. `null` vaut NON LU,
 * et une précondition non lue ne laisse PAS passer (piège ③) : elle bloque
 * avec son propre nom, pour que l'écran dise ce qui manque au lieu
 * d'affirmer que tout va bien.
 *
 * → { ok: true } | { refus: { code, text, … } }
 */
export function schrittAusfuehrbar(def, kette, code, {
  vorbedingungen = null, frischeBasis = null, darfBereich = null, vorgaenger = null,
} = {}) {
  const d = schrittVon(def, code);
  if (!d) return schrittRefus("unbekannt");
  if (kette && kette.abgebrochen) return schrittRefus("kette_abgebrochen");
  const st = schrittStand(kette, code);
  if (!st) return schrittRefus("unbekannt");
  if (st.stand === "erledigt") return schrittRefus("schon_erledigt");
  // ① LE OUI D'ABORD. Avant la base, avant les préconditions, avant le droit :
  // une étape sans oui n'a rien à faire devant une porte, et l'ordre du refus
  // raconte pourquoi elle ne part pas.
  if (!st.freigabe || !txt(st.freigabe.von)) return schrittRefus("ohne_freigabe");
  // ② LE DROIT, pris de l'appelant (la matrice vit dans roles.js).
  if (typeof darfBereich === "function" && !darfBereich(d.bereich))
    return schrittRefus("falsche_rolle", { bereich: d.bereich });
  // ③ LA BASE RELUE. Un changement significatif rend l'ancien accord
  // insuffisant POUR CETTE ÉTAPE (§10) — et il nomme les champs qui ont bougé.
  if (kette && kette.basis) {
    const ab = basisAbweichung(kette.basis, frischeBasis);
    if (ab.ungelesen) return schrittRefus("basis_veraendert", { ungelesen: true, geaendert: [] });
    if (!ab.gleich) return schrittRefus("basis_veraendert", { ungelesen: false, geaendert: ab.geaendert });
  }
  // ③bis G2 (Tagesbericht, clé tagesbericht:ablauf) — LE REFUS `vorgaenger_offen`, ENFIN EMPLOYÉ, et
  // SEULEMENT pour une chaîne qui se déclare séquentielle (`def.folge`, posé par la seule chaîne
  // `funktion_folge`, qui n'existe que sous la clé) : l'étape n ne part pas tant que l'étape n − 1 n'est pas
  // FAITE. `vorgaenger` vient de l'appelant (relu sur la tâche) ; `null` = non lu = bloqué (piège ③).
  // Toute autre chaîne ne passe jamais ici : son verdict est celui d'hier, au bit près.
  if (def && def.folge === true && d.nr > 1 && vorgaenger !== true)
    return schrittRefus("vorgaenger_offen", { vorgaenger: d.nr - 1, ungelesen: vorgaenger !== false });
  // ④ LES PRÉCONDITIONS, RELUES. `null` = non lu = bloqué, avec son nom.
  const offen = [], ungelesen = [];
  for (const v of d.vorbedingungen) {
    const w = vorbedingungen && Object.prototype.hasOwnProperty.call(vorbedingungen, v)
      ? vorbedingungen[v] : null;
    if (w === true) continue;
    if (w === false) offen.push(v); else ungelesen.push(v);
  }
  if (offen.length || ungelesen.length)
    return schrittRefus("vorbedingung_offen", { offen, ungelesen });
  return { ok: true };
}

/**
 * Cette étape peut-elle être ANNULÉE ? Seule une étape réellement réversible
 * le propose (§10) ; les autres rendent leur motif, et l'écran l'affiche au
 * lieu d'un bouton mort. « Un message déjà envoyé ou une signature donnée ne
 * sont pas effacés. »
 */
export function schrittUmkehrbar(def, kette, code) {
  const d = schrittVon(def, code);
  if (!d) return schrittRefus("unbekannt");
  // S066-8 (BUGS-947) : la chaîne INTERROMPUE manquait ici, alors que
  //  `schrittAusfuehrbar` et `schrittWiederholbar` la refusent. Le plan d'une
  //  chaîne abandonnée se laissait donc encore réécrire par le retour d'une
  //  étape — or interrompre « n'efface rien » (§6) et n'écrit plus rien.
  if (kette && kette.abgebrochen) return schrittRefus("kette_abgebrochen");
  const st = schrittStand(kette, code);
  if (!st || st.stand !== "erledigt") return schrittRefus("nichts_zu_wiederholen");
  if (!d.umkehrbar) return schrittRefus("nicht_umkehrbar", { grund: d.grundOhneUmkehr });
  return { ok: true };
}

/** Cette étape se REPREND-elle ? « L'Einsatzleiter peut reprendre l'envoi sans
 *  recréer le remplacement » (§6). Une étape terminée ne se reprend pas ; une
 *  étape échouée ou bloquée, oui — et son oui reste valable, parce que c'est
 *  le MÊME geste qu'on retente. */
export function schrittWiederholbar(def, kette, code) {
  const d = schrittVon(def, code);
  if (!d) return schrittRefus("unbekannt");
  const st = schrittStand(kette, code);
  if (!st) return schrittRefus("unbekannt");
  if (st.stand === "erledigt") return schrittRefus("schon_erledigt");
  if (st.stand !== "fehlgeschlagen" && st.stand !== "blockiert")
    return schrittRefus("nichts_zu_wiederholen");
  return { ok: true };
}

// ------------------------------------------------------------
//  LA PRÉVISUALISATION — CE QUE LE PROFIL VOIT AVANT DE DIRE OUI.
//
//  §10 : « Avant le “oui”, le profil voit les étapes, les effets, les
//  autorisations nécessaires et les actions irréversibles. »
// ------------------------------------------------------------

/**
 * La prévisualisation d'une chaîne, SANS AUCUN EFFET. Elle ne touche rien :
 * ni magasin, ni porte, ni cloche. Elle rend, étape par étape, des MORCEAUX
 * que l'écran traduit et compose.
 *
 * → { kette, schritte: [{ nr, code, label, wirkung, tor, bereich, darf,
 *       umkehrbar, grundOhneUmkehr, traeger, zugewiesen, kern,
 *       vorbedingungen, braucht_eigenes_ja }],
 *     sammel: { freigegeben, eigenesJa, ohneRecht, erlaubt },
 *     unumkehrbar: [codes], ohneRecht: [codes], label }
 */
export function kettenVorschau(def, { darfBereich = null, sammelErlaubt = SAMMEL_JA_ERLAUBT, hand = null } = {}) {   // Z1 fix 4 : `hand` (null = hier)
  const sammel = sammelFreigabe(def, { darfBereich, sammelErlaubt, hand });
  const frei = new Set(sammel.freigegeben);
  const schritte = liste(def && def.schritte).map((s) => ({
    nr: s.nr, code: s.code, label: s.label, wirkung: s.wirkung,
    tor: s.tor, zielTor: s.zielTor, zielUnumkehrbar: s.zielUnumkehrbar, bereich: s.bereich,
    darf: typeof darfBereich === "function" ? !!darfBereich(s.bereich) : null,
    umkehrbar: s.umkehrbar, grundOhneUmkehr: s.grundOhneUmkehr,
    traeger: s.traeger, mitTraeger: [...(s.mitTraeger || [])], zugewiesen: s.zugewiesen, kern: s.kern,
    vorbedingungen: [...s.vorbedingungen],
    braucht_eigenes_ja: !frei.has(s.code), ...handVermerk(hand, def, s, frei.has(s.code)),   // Z1 fix 4 : AUS → {} (l'aperçu d'hier)
  }));
  return {
    kette: def && def.code, label: def && def.label,
    schritte,
    sammel: { ...sammel, erlaubt: !!sammelErlaubt },
    // Les gestes qui ne se défont pas, nommés AVANT le oui — c'est la moitié
    // de la phrase du §10 que la prévisualisation existe pour tenir. Un geste
    // que la chaîne ASSIGNE et qui ne se défait pas une fois posé par son
    // porteur y entre aussi : le profil doit le voir, même si ce n'est pas lui
    // qui le posera.
    unumkehrbar: schritte.filter((s) => !s.umkehrbar || s.zielUnumkehrbar).map((s) => s.code),
    ohneRecht: sammel.ohneRecht,
  };
}

// ------------------------------------------------------------
//  LA CLÔTURE DU DOSSIER — « Le dossier se termine lorsque les conditions
//  annoncées sont réellement satisfaites » (§6). Jamais par le oui seul.
// ------------------------------------------------------------

/**
 * Le dossier de cette chaîne peut-il se fermer ?
 *
 * `beobachtet` : carte `code → true | false | null` des faits OBSERVÉS
 * (confirmation reçue, message envoyé, Unterkunft réexaminée) — pas des
 * gestes posés. Un geste posé n'est pas un résultat observé : le §10 le dit
 * en trois mots (« Une action vérifiable. Accepter une proposition, envoyer
 * une demande et résoudre un manque sont trois événements différents »).
 *
 * → { fertig, offen: [codes], ungelesen: [codes] }
 *   `ungelesen` non vide ⇒ `fertig` est FAUX : une condition non lue ne
 *   clôt pas un dossier (piège ③).
 */
export function dossierAbschluss(def, kette, { beobachtet = null } = {}) {
  const offen = [], ungelesen = [];
  for (const d of liste(def && def.schritte)) {
    if (!schrittZaehlt(kette, d.code)) continue;
    const st = schrittStand(kette, d.code);
    if (!st || st.stand !== "erledigt") { offen.push(d.code); continue; }
    // Une étape terminée dont la CONDITION ANNONCÉE n'est pas observée garde
    // le dossier ouvert. C'est le cas du remplaçant inscrit au plan mais pas
    // encore confirmé : l'écran le montre comme tel, et le dossier attend.
    // Sans condition annoncée, le geste EST son résultat.
    if (!d.bedingungCode) continue;
    const w = beobachtet && Object.prototype.hasOwnProperty.call(beobachtet, d.bedingungCode)
      ? beobachtet[d.bedingungCode] : null;
    if (w === true) continue;
    if (w === false) offen.push(d.code); else ungelesen.push(d.code);
  }
  return { fertig: !offen.length && !ungelesen.length, offen, ungelesen };
}

// Z1 · fix 4 (13.12.2026) — « une seule main » : import EN FIN de fichier (hissé), aucune ligne au-dessus ne bouge.
import { handDeckt, handVermerk } from "./eineHand.js";
