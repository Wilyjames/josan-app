// ============================================================
//  LE ZEITBEFUND — UN SEUL OBJET POUR LA JOURNÉE D'UN HOMME.
//  29.09.2026 · update 17, clause 226 du Wortlaut, phase C bis du concept de
//  professionnalisation (Wortlaut 219, fondation F2 : trois couches de vérité,
//  jamais mélangées ; fondation F1 : une identité stable).
//
//  CE QUI EXISTAIT, ET POURQUOI CE FICHIER NAÎT. La même journée du même homme
//  vit aujourd'hui dans QUATRE magasins qui ne se parlent pas :
//
//    · `state:anwesen`       — la présence, clé `${weekTag}_${bi}_${d}_${pi}`
//    · `state:ist`           — les heures réelles, MÊME clé (`e.id`)
//    · `state:durchfuehrung` — le constat, clé `dwKey(tag,name)` →
//                              `schichten[dsKey(e)]`, une AUTRE forme
//    · `state:antraege`      — Urlaub et Krank, par période, sans Schicht
//
//  …plus `state:conf2`, la PROMESSE (Bestätigung), qui n'est ni l'une ni les
//  autres. Cinq écrans écrivent dans ces magasins, chacun avec sa propre idée
//  de ce qu'est « absent ». La maison a déjà payé cette dispersion : S63 (deux
//  magasins sur le même écran, seul le second commandait l'argent), S05 (une
//  absence sans motif n'est pas un constat), n°194 (un fait compté deux fois
//  sous deux noms).
//
//  L'OBJET QUE CE FICHIER DÉFINIT ne remplace aucun de ces magasins
//  aujourd'hui : il les REND LISIBLES ENSEMBLE. L'adaptateur voisin
//  (`adapter.js`) le recompose depuis les quatre, le repository écrit par ses
//  commandes et miroite vers les anciennes clés tant qu'un lecteur les lit.
//
//  TROIS RÈGLES QUE CE FICHIER TIENT, ET QU'AUCUN APPELANT NE PEUT CONTOURNER :
//
//  ① LE PLAN NE SE RÉÉCRIT JAMAIS. `plan` est une COPIE de lecture du
//     Wochenplan (heures prévues, fonction, chantier). Aucune commande n'y
//     touche : le réel se pose À CÔTÉ du prévu, jamais par-dessus (Wortlaut,
//     entrée 109 : « l'Ist se corrige À LA MAIN, il ne se déduit pas du plan »).
//
//  ② UN MAGASIN MUET DIT « offen », JAMAIS « anwesend ». C'est la leçon du
//     15e faux vert et de [[un-inconnu-montre-comme-un-fait]] : `null` n'est
//     pas `[]`, et une case vide n'est pas un OK. `x || {}` est interdit ici
//     sur un champ absent — il rendrait des unités inertes qui se calculent
//     très bien en rendant zéro.
//
//  ③ TOUTE VALEUR PORTE SA PROVENANCE. `quelle` = { wer, wann, kanal } et le
//     canal est l'un des six que la clause 226 nomme. Un Zeitbefund sans
//     provenance n'est pas un Befund : c'est une rumeur.
//
//  Logique PURE : aucun React, aucune lecture de magasin, aucune écriture.
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js";
import { DURCH_STATUS, praesenzGrundFehler } from "../durchfuehrung/logic.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

export const ZEITBEFUND_KEY = "state:zeitbefunde";
export const ZEITBEFUND_QK = ["zeitbefund"];

/** Le domaine de la matrice des droits — UNE entrée pour tout l'update 17
 *  (clause 226 : « Une seule règle de droits : `zeitbefund` dans la matrice »). */
export const ZEITBEFUND_BEREICH = "zeitbefund";

// ------------------------------------------------------------
//  LES SIX CANAUX DE LA CLAUSE 226, mot pour mot : « la source de chaque
//  valeur (qui, quand, par quel canal : Sakra au téléphone, Einsatzleiter,
//  Lohn, LNB, import) », plus `nach_plan` — le seul canal qui ne vient de
//  personne, et qui doit donc se DIRE (voir `kastenNachPlan`).
// ------------------------------------------------------------
export const KANAELE = ["sakra", "einsatzleiter", "lohn", "lnb", "import", "nach_plan"];

/** Les trois états de présence. `offen` est le DÉFAUT et il le reste : il dit
 *  « personne n'a encore regardé », ce qui n'est ni une présence ni une
 *  absence. Voir la règle ② de l'en-tête. */
export const PRAESENZ_STATUS = ["anwesend", "abwesend", "offen"];

/** Le constat de Durchführung — la MÊME liste que `durchfuehrung/logic.js`,
 *  IMPORTÉE et non recopiée : deux listes pour un seul fait divergent toujours
 *  (doctrine S-072). */
export { DURCH_STATUS };

// ------------------------------------------------------------
//  L'IDENTITÉ (F1) — `sid` + personne, et le JOUR quand il n'y a pas de
//  Schicht.
//
//  POURQUOI DEUX FORMES ET PAS UNE. Une absence se pose sur des jours où
//  l'homme n'était PAS planifié : il n'y a pas de Schicht, donc pas de `sid`,
//  et forcer une clé de Schicht reviendrait à inventer une Schicht qui n'a
//  jamais existé. La clause 226 tranche : « par jour pour une absence sans
//  Schicht ». Les deux formes se distinguent par leur préfixe, jamais par
//  devinette.
// ------------------------------------------------------------
const pTeil = (person) => {
  if (!person) return "";
  const n = typeof person === "string" ? person : (person.name || "");
  return namensSchluessel(n);
};

/** L'identifiant d'un Zeitbefund. Rend "" quand il manque de quoi identifier —
 *  on ne fabrique pas une clé sur du vide (elle se rangerait, et se perdrait). */
export function zeitbefundId({ sid = "", tag = "", person = null } = {}) {
  const p = pTeil(person);
  if (!p) return "";
  const s = clean(sid);
  if (s) return `s:${s}|p:${p}`;
  const t = String(tag || "").slice(0, 10);
  if (!t) return "";
  return `t:${t}|p:${p}`;
}

/** Ce qu'un identifiant porte, relu — pour que l'écran n'ait pas à le découper
 *  à la main (et à se tromper sur le `|` d'un nom qui en contiendrait un). */
export function idTeile(id) {
  const m = String(id || "").match(/^(s|t):([^|]*)\|p:(.*)$/);
  if (!m) return null;
  return m[1] === "s"
    ? { sid: m[2], tag: "", person: m[3] }
    : { sid: "", tag: m[2], person: m[3] };
}

// ------------------------------------------------------------
//  LA PROVENANCE — règle ③.
// ------------------------------------------------------------
/** Une provenance recevable, ou `null`. Jamais un objet à moitié rempli : un
 *  `{ wer: null, kanal: null }` se lit comme une provenance alors qu'il n'en
 *  est pas une (c'est exactement `x || {}`, interdit ici). */
export function quelleVon({ wer = "", wann = "", kanal = "" } = {}) {
  const k = clean(kanal);
  if (!KANAELE.includes(k)) return null;
  return {
    wer: clean(wer) || null,
    wann: String(wann || "").trim() || null,
    kanal: k,
  };
}

/** Ce qui empêche d'écrire une valeur sans provenance — "" si elle est là. */
export function quelleFehler(kanal) {
  const k = clean(kanal);
  if (!k) return KEIN_KANAL;
  if (!KANAELE.includes(k)) return UNBEKANNTER_KANAL;
  return "";
}

export const KEIN_KANAL = "Ohne Kanal ist der Wert kein Befund — wer hat ihn gemeldet?";
export const UNBEKANNTER_KANAL = "Unbekannter Kanal";

// ------------------------------------------------------------
//  LA PRÉSENCE — deux portes, deux régimes, et c'est la DÉCISION 38 du
//  06.09 qui l'a voulu ainsi (voir `durchfuehrung/logic.js`, l. 137) :
//
//   · `melden`        — le Sakra CONSTATE qui manque, motif FACULTATIF ;
//   · `qualifizieren` — l'Einsatzleitung TRANCHE, motif OBLIGATOIRE.
//
//  La seconde règle vit déjà en logique pure chez la Durchführung
//  (`praesenzGrundFehler`) : on l'APPELLE, on ne la recopie pas.
// ------------------------------------------------------------
export { praesenzGrundFehler };

export const PRAESENZ_UNBEKANNT = "Unbekannter Präsenzstatus";

/** Ce qui empêche d'écrire un statut de présence — "" si recevable. */
export function praesenzStatusFehler(status) {
  const s = clean(status);
  if (!s) return PRAESENZ_UNBEKANNT;
  return PRAESENZ_STATUS.includes(s) ? "" : PRAESENZ_UNBEKANNT;
}

// ------------------------------------------------------------
//  LE SAKRA : SA PROPRE ÉQUIPE, LE JOUR MÊME, SANS QUALIFIER.
//
//  Clause 226, mot pour mot : « le Sakra signale (présent, absent, heures)
//  pour sa propre équipe et le jour même, sans qualifier ».
//
//  LA GARDE VIT ICI et pas dans l'écran, pour la raison de toujours : l'écran
//  n'est pas la seule porte (S-072). Un Sakra qui pointerait l'équipe d'un
//  autre chantier, ou la veille, écrirait un fait qu'il n'a pas vu — et ce
//  fait commande la paie.
//
//  CE QU'ELLE NE FAIT PAS : elle ne juge que ce qu'elle SAIT. Sans équipe
//  connue (`melderTeam` absent) ou sans jour (`heute` absent), elle se tait —
//  l'absence de donnée n'est pas une preuve de faute (même règle que
//  `korrekturKontext`, durchfuehrung/repository.js l. 151).
// ------------------------------------------------------------
export const SAKRA_FREMDES_TEAM =
  "Nur für das eigene Team — diese Schicht gehört zu einer anderen Baustelle";
export const SAKRA_ANDERER_TAG =
  "Nur für heute — ältere Tage meldet die Einsatzleitung";
export const SAKRA_QUALIFIZIERT_NICHT =
  "Der Sakra meldet, er qualifiziert nicht — den Grund trägt die Einsatzleitung ein";

/** @returns {string} le message de refus, ou "" si la Meldung est recevable. */
export function sakraFehler({ melderTeam = null, schichtTeam = null,
  tag = "", heute = "", grund = "" } = {}) {
  const mt = namensSchluessel(clean(melderTeam)), st = namensSchluessel(clean(schichtTeam));   // n° 27 · D1 : sans casse, comme l'écran (zeilenAus)
  if (mt && st && mt !== st) return SAKRA_FREMDES_TEAM;
  const t = String(tag || "").slice(0, 10), h = String(heute || "").slice(0, 10);
  if (t && h && t !== h) return SAKRA_ANDERER_TAG;
  if (clean(grund)) return SAKRA_QUALIFIZIERT_NICHT;
  return "";
}

// ------------------------------------------------------------
//  LES CORRECTIONS — RÈGLE DE L'UPDATE 16.
//
//  Clause 226 : « les corrections (règle de l'update 16 : catégorie de motif
//  et texte, “gesehen” par chefin, teamleiter, master ; un mois clos ne se
//  corrige plus) ».
//
//  UNE CATÉGORIE N'EST PAS UN ORNEMENT. C'est la leçon de S-072 et de S05,
//  écrite deux fois dans `durchfuehrung/logic.js` : « Krank gemeldet » et
//  « nicht erschienen » sont moralement opposés, et c'est ce mot-là qu'un
//  humain lit avant de décider. Un texte libre seul ne se compte pas, ne se
//  filtre pas, et ne se relit pas six mois plus tard.
//
//  ET UN REFUS DIT POURQUOI ([[refus-motif-obligatoire]]) : chaque message
//  ci-dessous nomme ce qui manque, jamais « nicht erlaubt » tout court.
// ------------------------------------------------------------
export const KORREKTUR_KATEGORIEN = [
  { id: "tippfehler", label: "Tippfehler bei der Eingabe" },
  { id: "falsche_person", label: "Auf die falsche Person gebucht" },
  { id: "zeit_falsch", label: "Uhrzeit war falsch erfasst" },
  { id: "nachgemeldet", label: "Später nachgemeldet" },
  { id: "abwesenheit_falsch", label: "Abwesenheit falsch eingeordnet" },
  // 30.09.2026 — UPDATE 16, clauses 222 et 223. Les motifs du TERRAIN, ceux
  // du décompte du Lohn-Manager. Ils s'ajoutent au catalogue au lieu d'ouvrir
  // une seconde liste : un motif est un motif, et `korrekturKategorieLabel`
  // doit savoir nommer TOUTES les lignes du Verlauf, y compris les siennes.
  // Le quatrième motif du concept est `sonstiges` : il existe déjà ci-dessous,
  // et le dédoubler aurait fait deux identifiants pour un seul mot.
  { id: "einsatz_nicht_erfasst", label: "Einsatz nicht erfasst" },
  { id: "schicht_vor_ort_geaendert", label: "Schicht vor Ort verlängert oder verkürzt" },
  { id: "fehler_im_plan", label: "Fehler im Plan" },
  { id: "sonstiges", label: "Sonstiges" },
];
export const korrekturKategorieLabel = (id) =>
  (KORREKTUR_KATEGORIEN.find((k) => k.id === clean(id)) || {}).label || "";

/** Qui peut poser le « gesehen » d'une correction — clause 226, à la lettre. */
export const GESEHEN_ROLLEN = ["chefin", "teamleiter", "master"];

export const KORREKTUR_OHNE_KATEGORIE =
  "Kategorie ist Pflicht — ohne sie lässt sich die Korrektur später nicht einordnen";
export const KORREKTUR_KATEGORIE_UNBEKANNT = "Unbekannte Kategorie";
export const KORREKTUR_OHNE_TEXT =
  "Text ist Pflicht — die Kategorie sagt was, der Text sagt warum";
export const GESEHEN_FALSCHE_ROLLE =
  "Dieses Profil kann eine Korrektur nicht als gesehen markieren";

/** Ce qui empêche d'écrire une correction — "" si elle est recevable.
 *  La garde du MOIS CLOS n'est PAS ici : elle vit dans `korrekturPruefen`
 *  (durchfuehrung/abschluss.js), une règle déjà écrite, déjà mesurée, et que
 *  le repository appelle. Deux gardes pour un seul verrou finiraient par se
 *  contredire — c'est le piège du SINGLE_SOURCE. */
export function korrekturFehler({ kategorie = "", text = "" } = {}) {
  const k = clean(kategorie);
  if (!k) return KORREKTUR_OHNE_KATEGORIE;
  if (!korrekturKategorieAus(k)) return KORREKTUR_KATEGORIE_UNBEKANNT;   // P012-4 : id, libellé, casse et espaces — `korrekturKategorieAus`
  if (!clean(text)) return KORREKTUR_OHNE_TEXT;
  return "";
}

/** Ce qui empêche de poser le « gesehen » — "" si la personne peut le poser. */
export function gesehenFehler(rolle) {
  return rechtOderStandard("sonder.korrektur_gesehen", clean(rolle).toLowerCase(), GESEHEN_ROLLEN) ? "" : GESEHEN_FALSCHE_ROLLE;   // W4 · 27.10.2026 : `sonder.korrektur_gesehen`
}

// ------------------------------------------------------------
//  « NACH PLAN » NE SE DÉDUIT JAMAIS — clause 226 et fondation F2.
//
//  Reprendre les heures du plan comme heures réelles est le geste le plus
//  commode de tout l'update 17, et le plus dangereux : il fabrique un Befund
//  à partir d'un Plan, exactement ce que F2 interdit (« une couche supérieure
//  ne se déduit jamais d'une inférieure »). Il reste donc possible — c'est le
//  cas courant du chantier où tout s'est passé comme prévu — mais il porte le
//  canal `nach_plan`, il exige une confirmation EXPLICITE, et il n'arrive
//  jamais par défaut.
// ------------------------------------------------------------
export const NACH_PLAN_UNBESTAETIGT =
  "Planzeiten als Ist übernehmen ist eine Entscheidung — sie muss bestätigt werden";
export const NACH_PLAN_OHNE_ZEITEN =
  "Diese Schicht hat keine Planzeiten — es gibt nichts zu übernehmen";

/** @returns {string} le refus, ou "" si la reprise est recevable. */
export function nachPlanFehler({ bestaetigt = false, von = "", bis = "" } = {}) {
  if (bestaetigt !== true) return NACH_PLAN_UNBESTAETIGT;
  if (!clean(von) || !clean(bis)) return NACH_PLAN_OHNE_ZEITEN;
  return "";
}

// ------------------------------------------------------------
//  L'OBJET LUI-MÊME.
//
//  `leererZeitbefund` est le SEUL constructeur : il pose les champs à leur
//  valeur d'IGNORANCE — `null` pour ce qui n'est pas connu, `offen` pour la
//  présence et le constat, `[]` pour les corrections (une liste vide EST une
//  liste : personne n'a corrigé). La différence entre `null` et `[]` est
//  gardée dans tout ce fichier.
// ------------------------------------------------------------
export function leererZeitbefund({ sid = "", tag = "", person = null, ort = null } = {}) {
  const name = typeof person === "string" ? person : ((person && person.name) || "");
  const maId = (person && typeof person === "object" && person.maId) || null;
  return {
    id: zeitbefundId({ sid, tag, person }),
    sid: clean(sid) || null,
    tag: String(tag || "").slice(0, 10) || null,
    person: { name: clean(name), maId },
    // Les coordonnées des anciennes clés — le temps de la transition, et dit
    // comme tel : c'est par elles que le miroir retrouve sa case.
    ort: ort ? { weekTag: ort.weekTag ?? null, bi: ort.bi ?? null,
      d: ort.d ?? null, pi: ort.pi ?? null } : null,
    plan: null,          // règle ① : jamais réécrit
    versprechen: null,   // la Bestätigung — une PROMESSE, pas un constat
    praesenz: { status: "offen", grund: null, quelle: null },
    // 14.10.2026 · LAUF 4 · D1 — L'ÉTAT DE TRAJET DU TÉLÉPHONE, À PART.
    // `state:anwesen` porte, dans la MÊME case que la présence, l'état de
    // déplacement (`FAHRT_STATUS`, einbindung.js) : `unterwegs`, `vorort`,
    // `feierabend`. Ce n'est NI une présence NI une absence au sens de la
    // clause 226 — « unterwegs » ne dit pas qu'un homme a travaillé, il dit
    // qu'il roule. Le recopier dans `praesenz.status` faisait passer la
    // journée pour renseignée devant la clôture du mois (constat ④ de M4).
    // Il voyage donc sous son propre nom, et `null` veut dire « le magasin
    // ne porte aucun état de trajet », jamais « il est rentré ».
    fahrt: null,
    ist: null,           // règle ② : muet ≠ zéro heure
    durchfuehrung: { status: "offen", grundId: null, notiz: null, quelle: null },
    abwesenheit: null,
    korrekturen: [],
    // 30.09.2026 · update 16 — le décompte du Lohn-Manager. `null` veut dire
    // qu'il n'a rien décompté : ce n'est PAS zéro heure, c'est « il n'a pas
    // repris cette journée ». Il est DÉRIVÉ de `korrekturen` (abrechnung.js)
    // et ne se pose jamais à la main sur ce squelette.
    abrechnung: null,
    // Le fil de Klärung est RÉFÉRENCÉ, jamais copié (clause 226) : il vit
    // dans `modules/ln/klaerung.js` et une seconde copie divergerait.
    klaerungRef: null,
  };
}

/** Ce que l'écran montre en un mot — et c'est une PASTILLE, jamais la couleur
 *  d'un bouton ([[faux-vert-picto-du-bouton]]). Ce module rend le mot et la
 *  teinte ; le composant les met dans sa pastille. */
export const PRAESENZ_META = {
  anwesend: { wort: "anwesend", chip: "green" },
  abwesend: { wort: "abwesend", chip: "red" },
  offen: { wort: "noch offen", chip: "slate" },
};
export const praesenzMeta = (s) => PRAESENZ_META[clean(s)] || PRAESENZ_META.offen;

/** Un Zeitbefund est-il COMPLET au sens de la clôture ? Rend la liste de ce
 *  qui manque, NOMMÉ — jamais un booléen nu (un « non » sans motif ne fait que
 *  déplacer la question, §5.2). */
export function wasFehlt(zb) {
  const out = [];
  if (!zb) return out;
  if (zb.praesenz && zb.praesenz.status === "offen") out.push("praesenz");
  if (zb.praesenz && zb.praesenz.status === "abwesend" && !clean(zb.praesenz.grund))
    out.push("abwesenheitsgrund");
  // 27.10.2026 (R3.3) : le constat n'existe QUE sur une Schicht — la porte le
  // refuse sans `ort` (DURCHFUEHRUNG_OHNE_SCHICHT). Le réclamer d'une journée
  // d'absence sans Schicht bloquait la clôture du mois sans aucun geste possible.
  if (zb.ort && zb.durchfuehrung && zb.durchfuehrung.status === "offen") out.push("durchfuehrung");
  // L'Ist ne se réclame que d'une personne qu'on dit PRÉSENTE : réclamer les
  // heures d'un absent, c'est réclamer des heures qui n'existent pas.
  if (zb.praesenz && zb.praesenz.status === "anwesend"
    && !(zb.ist && clean(zb.ist.von) && clean(zb.ist.bis))) out.push("ist");
  // 06.11.2026 · ZF-04 — UNE IST-ZEIT NON TRANCHÉE N'EST PAS UNE IST-ZEIT RÉGLÉE. La clôture ne regardait
  // que les bornes : l'Ist du Sakra (07–19 pour un plan 07–15) passait, le mois fermait, la paie restait
  // au plan et personne n'avait tranché. Des heures sans « ok » qui sont « offen », ou qui s'écartent du
  // plan (anciennes cases écrites sans marque), restent à trancher par l'Einsatzleitung.
  if (istUnentschieden(zb)) out.push("ist_entscheidung");
  return out;
}

/** ZF-04 — l'Ist porte deux bornes, n'est pas « ok », et il est « offen » ou s'écarte du plan. */
export function istUnentschieden(zb) {
  const ist = zb && zb.ist;
  if (!ist || !clean(ist.von) || !clean(ist.bis)) return false;
  const marke = clean(ist.abgleich != null ? ist.abgleich : ist.st);
  if (marke === "ok") return false;
  if (marke === "offen") return true;
  const plan = zb.plan || null;
  return !plan || !gleicheUhrzeit(plan.von, ist.von) || !gleicheUhrzeit(plan.bis, ist.bis);   // F11a : « 7:00 » = « 07:00 »
}

/** Ce qu'une journée passée doit encore à l'heure réelle : « fehlt » (à demander), « entscheiden » (gemeldet, à trancher), "" (rien).
 *  Une présence confirmée, ou personne n'a rien dit : l'heure manque. Une absence n'attend pas d'heure. Une règle, lue par Josan et par le Lohn-Monat. */
export function istStand(zb) {
  if (!zb) return "";
  if (istUnentschieden(zb)) return "entscheiden";
  if (zb.abwesenheit || (zb.praesenz && zb.praesenz.status === "abwesend") || (zb.durchfuehrung && zb.durchfuehrung.status === "nicht_durchgefuehrt")) return "";
  return zb.ist && clean(zb.ist.von) && clean(zb.ist.bis) ? "" : "fehlt";
}

/** Les personnes encore `offen` d'un lot — ce que la clôture de mois NOMME
 *  quand elle refuse (clause 226 ; §5.2 : « une Ampel qui dit rouge sans dire
 *  pourquoi ne fait que déplacer la question »). */
export function offeneNamen(liste = []) {
  const noms = [];
  for (const zb of liste || []) {
    if (!zb) continue;
    if (wasFehlt(zb).length) {
      const n = clean(zb.person && zb.person.name);
      if (n && !noms.includes(n)) noms.push(n);
    }
  }
  return noms.sort((a, b) => a.localeCompare(b));
}

/** rev-zeitbefund 1111 — CE QUE LA BOÎTE « Korrektur » A REÇU, RAMENÉ À UN
 *  IDENTIFIANT DU CATALOGUE, ou "" quand rien ne correspond. La boîte est un
 *  champ libre : « Zeit_falsch », « ZEIT_FALSCH » ou le libellé « Uhrzeit war
 *  falsch erfasst » désignent le même motif. L'écran le juge AVANT de demander
 *  le texte — sinon la porte refusait après coup et la Begründung tapée se
 *  perdait. La porte (`korrekturFehler`) reste le seul juge de l'écriture. */
export function korrekturKategorieAus(eingabe) {
  const e = clean(eingabe).toLowerCase().replace(/\s+/g, " ");
  if (!e) return "";
  // P062-2 : « Zeit falsch » (l'identifiant tapé en mots) vaut « zeit_falsch ».
  const alsId = e.replace(/[\s-]+/g, "_");
  const k = KORREKTUR_KATEGORIEN.find((x) => x.id === e || x.id === alsId || x.label.toLowerCase() === e);
  return k ? k.id : "";
}

/** rev-zeitbefund 1111 · F11a — deux heures sont-elles la MÊME heure ? « 7:00 »
 *  et « 07:00 » oui : on compare en minutes. Une heure illisible se compare
 *  telle quelle (jamais égale à une heure lisible). */
export function uhrzeitMinuten(x) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(clean(x));
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2]);
  return h < 24 && mi < 60 ? h * 60 + mi : null;
}
export function gleicheUhrzeit(a, b) {
  const x = uhrzeitMinuten(a), y = uhrzeitMinuten(b);
  return x != null && y != null ? x === y : clean(a) === clean(b);
}

/** rev-zeitbefund 1111 — LES REFUS DE LA PORTE `istSetzen` (P062-3/P012-2,
 *  P092-1, P092-2). */
export const IST_DAUER_NULL =
  "Beginn und Ende sind gleich — eine Ist-Zeit von 0 Std. ist keine Ist-Zeit. Bitte Beginn und Ende prüfen.";
export const IST_IN_DER_ZUKUNFT =
  "Diese Schicht hat noch nicht stattgefunden — eine Ist-Zeit wird erst ab dem Schichttag erfasst.";
/** P022-1 (M1.c-zeit, 11.11) — LE CONSTAT POSITIF D'UN JOUR À VENIR. La porte
 *  de l'Ist refuse déjà la Schicht future (P092-1) ; « anwesend » et
 *  « durchgeführt » ouvrent la paie (« Lohn erst nach Durchführung ») et se
 *  refusent de la même façon. Les constats NÉGATIFS connus d'avance
 *  (abwesend avec motif, nicht durchgeführt) restent permis : une absence
 *  annoncée est un fait. Le jour même de la Schicht n'est jamais refusé. */
export const BEFUND_IN_DER_ZUKUNFT =
  "Diese Schicht hat noch nicht stattgefunden — Anwesenheit und Durchführung werden erst ab dem Schichttag festgestellt.";
/** Vrai quand `tag` (JJJJ-MM-TT) est strictement après `heute` (jour de Berlin). */
export const tagInDerZukunft = (tag, heute) => {
  const t = String(tag || "").slice(0, 10), h = String(heute || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) && /^\d{4}-\d{2}-\d{2}$/.test(h) && t > h;
};
/** P092-2 — LE SEUIL DE VRAISEMBLANCE D'UNE IST-ZEIT, en minutes brutes
 *  (de « von » à « bis », nuit comprise). DÉCISION n° 2 (coordinateur, sur
 *  ordre de Proprietaire, 11.11) : 14 h ; au-delà l'app POSE LA QUESTION avant
 *  d'accepter, elle ne bloque pas ; le MÊME seuil pour toutes les saisies
 *  (bureau, Sakra, Mitarbeiter). Les profils du bureau confirment par
 *  `langBestaetigt` ; la saisie du Sakra et du Mitarbeiter n'est jamais
 *  refusée par la porte (elle reste « offen », à trancher, non payée). */
export const IST_PLAUSIBEL_MAX_MINUTEN = 14 * 60;
export const IST_UNPLAUSIBEL_LANG =
  `Mehr als ${IST_PLAUSIBEL_MAX_MINUTEN / 60} Std. Ist-Zeit — bitte Beginn und Ende prüfen und die lange Schicht ausdrücklich bestätigen.`;

/** Les minutes brutes d'une plage (nuit comprise : « bis » ≤ « von » = lendemain),
 *  `null` si une borne est illisible. */
export function istBruttoMinuten(von, bis) {
  const v = uhrzeitMinuten(von), b = uhrzeitMinuten(bis);
  if (v == null || b == null) return null;
  return b > v ? b - v : b + 24 * 60 - v;
}

/** n° 27 · D3 (coordinateur, 11.11) — le Sakra ne rouvre pas une présence que
 *  l'Einsatzleitung (ou un autre canal que le sien) a qualifiée. */
export const SAKRA_HEBT_QUALIFIZIERUNG_NICHT_AUF =
  "Von der Einsatzleitung qualifiziert — der Sakra setzt das nicht auf „noch offen“ zurück";
