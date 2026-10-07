// ============================================================
//  LES MOTS DE LA SECTION « URSPRUNG » — vu au navigateur le 07.10.2026 à
//  17 h, sur la tête DÉPLOYÉE.
//
//  CE QUE WILFRID A LU, ET CE QUE ÇA VOULAIT DIRE.
//  La page du dossier d'une décision (lot F) montrait, comme des faits :
//   · « befund »                              → la COUCHE DE PREUVE, en clé ;
//   · « lücke+wortlaut-268 »                  → la RÉFÉRENCE du document d'où
//                                               la règle vient, en clé ;
//   · « nichtErhaltenGemeldet · materialNichtBereit » → deux clés du monde.
//  Trois valeurs justes, trois mots de machine. L'écran promettait « d'où
//  vient cette décision » et répondait dans une langue que personne ne parle.
//  C'est la règle de la maison, et elle était écrite avant ce défaut : un nom
//  de document n'est pas un texte d'écran.
//
//  ET PIRE QUE LAID : la ligne portait l'étiquette « Schicht ». Dans cette
//  maison, une Schicht est une VACATION. La valeur, elle, est une couche de
//  preuve (plan, befund, beleg). Un nom qui ne dit pas ce que la valeur est
//  ne se corrige pas en traduisant la valeur : il faut changer le nom.
//
//  ============================================================
//  CE FICHIER NE TRADUIT RIEN. Il donne, pour chaque clé, une CLÉ ALLEMANDE
//  NUE que `tt()` sait chercher, et le nombre à côté quand il y en a un.
//  « Anforderung 268 » n'est pas une clé : `tt()` cherche la clé entière puis
//  coupe sur « (…) », « · », « — » et « : », jamais sur un nombre. La clé est
//  donc « Anforderung », et 268 voyage dans `zahl`, que l'écran pose à côté.
//
//  UN INCONNU SE DIT, IL NE SE RECOPIE PAS. Une clé que ces tables ne
//  connaissent pas ne revient PAS en clair à l'écran : elle rend
//  `{ text: "unbekannt", roh }`, et l'écran montre le mot « unbekannt » avec
//  la clé brute à côté, marquée comme telle. Recopier la clé la ferait passer
//  pour un mot, ce qui est exactement le défaut qu'on répare ici. Et le banc
//  exige que les trois tables couvrent TOUTES les règles : une règle neuve
//  sans son mot rougit, au lieu d'arriver muette à l'écran.
// ============================================================
import { ENTSCHEIDUNG_REGELN } from "../entscheidungen.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Ce qu'on rend quand la table ne connaît pas la clé : le mot « inconnu »,
 *  et la clé BRUTE à part, pour que l'écran puisse la montrer comme une clé
 *  et non comme une phrase. */
const UNBEKANNT = "unbekannt";
const inconnu = (roh) => ({ text: UNBEKANNT, zahl: null, abschnitt: null, roh: txt(roh) || null });

/**
 *  UN MOT, ET CE QUI VOYAGE À CÔTÉ DE LUI.
 *
 *  `text`      la clé allemande NUE, celle que `tt()` sait chercher ;
 *  `zahl`      le numéro d'une clause ou d'une analyse, à part ;
 *  `abschnitt` la référence de section d'un concept (« K3 », « §3.2 und
 *              §3.5 »). Elle NE SE TRADUIT PAS : c'est la cote d'un document,
 *              comme un numéro de page. La coller dans la clé aurait mis des
 *              chiffres dans une phrase, et `tt()` ne coupe jamais sur un
 *              chiffre : la clé entière serait restée introuvable dans les
 *              cinq autres langues.
 */
const mot = (text, { zahl = null, abschnitt = null } = {}) =>
  ({ text, zahl, abschnitt, roh: null });

// ------------------------------------------------------------
//  ① LA COUCHE DE PREUVE (`herkunft.js` : plan, befund, beleg).
//
//  Les trois mots sont déjà allemands et déjà ceux de la maison ; ils
//  arrivaient seulement en minuscules, au milieu d'une phrase, sous une
//  étiquette qui disait autre chose. Le gain est l'ÉTIQUETTE, et le fait que
//  chacun porte ce qu'il vaut : un plan est ce que la maison a décidé, un
//  Befund ce qu'on a constaté, un Beleg ce qu'une pièce prouve.
// ------------------------------------------------------------
export const NACHWEISEBENE_WORT = Object.freeze({
  plan: "Plan: was das Haus entschieden hat",
  befund: "Befund: was festgestellt wurde",
  beleg: "Beleg: was ein Stück belegt",
});

export function nachweisebeneWort(schicht) {
  const s = txt(schicht).toLowerCase();
  if (!s) return null;
  return NACHWEISEBENE_WORT[s] ? mot(NACHWEISEBENE_WORT[s]) : inconnu(schicht);
}

// ------------------------------------------------------------
//  ② LA BASE : D'OÙ LA RÈGLE VIENT.
//
//  Une règle de la file ne naît pas d'elle-même : elle vient d'un ordre de
//  Wilfrid, d'un concept, ou d'une analyse de la maison. `herkunft` nomme ce
//  document, et plusieurs bases se cumulent avec un « + ».
//
//  LE NUMÉRO D'UNE CLAUSE VOYAGE À PART. « Anforderung 268 » ne se trouverait
//  dans aucun dictionnaire ; « Anforderung » y est, et 268 se pose à côté.
// ------------------------------------------------------------
export const BASIS_WORT = Object.freeze({
  eskalationen: { text: "Eskalationsregeln des Hauses" },
  "lücke": { text: "Lückenanalyse" },
  "update-16": { text: "Hausanalyse" },
  "datencenter-k3": { text: "Konzept Datencenter", abschnitt: "K3" },
  "konzept-db-r13": { text: "Konzept Bahnbetrieb", abschnitt: "R13" },
  "konzept-smart-v2-j": { text: "Konzept SMART", abschnitt: "J" },
  "ln-digital-v1 §3.2 und §3.5":
    { text: "Konzept Leistungsnachweis digital", abschnitt: "§3.2 und §3.5" },
});

/** Les clauses de Wilfrid : « wortlaut-268 » et rien d'autre. Le numéro est
 *  rendu à part, jamais colle au mot. */
const WORTLAUT = /^wortlaut-(\d{1,4})$/;
/** Les analyses numérotées de la maison : « update-16 ». */
const UPDATE = /^update-(\d{1,4})$/;

/**
 *  LES BASES D'UNE RÈGLE, une par élément du « + », dans l'ordre écrit.
 *  @returns {{text:string, zahl:number|null, roh:string|null}[]}
 */
export function basisWorte(herkunft) {
  const h = txt(herkunft);
  if (!h) return [];
  return h.split("+").map((s) => s.trim()).filter(Boolean).map((s) => {
    const w = WORTLAUT.exec(s);
    if (w) return mot("Anforderung", { zahl: Number(w[1]) });
    const u = UPDATE.exec(s);
    if (u) return mot(BASIS_WORT["update-16"].text, { zahl: Number(u[1]) });
    const b = BASIS_WORT[s];
    return b ? mot(b.text, { abschnitt: b.abschnitt || null }) : inconnu(s);
  });
}

// ------------------------------------------------------------
//  ③ LES SOURCES DU MONDE : les clés que la règle lit.
//
//  Ce sont les listes et les comptes que la coque passe à la file. Leur nom
//  est un nom de programmeur ; l'homme qui lit le dossier veut savoir CE QUI
//  a été lu, pas sous quel identifiant.
//
//  Les phrases sont NUES : ni nombre, ni nom de chantier, ni nom de personne.
//  Le compte, quand il y en a un, vit déjà ailleurs dans le dossier.
// ------------------------------------------------------------
export const QUELLE_WORT = Object.freeze({
  abwesenheitOffen: "Offene Abwesenheitsanträge",
  belegeFehlen: "Fehlende Belege",
  berichtKritisch: "Kritische Berichte",
  bestaetigungOffen: "Offene Bestätigungen der Mitarbeiter",
  dokumentAuffaelligkeiten: "Auffälligkeiten an Dokumenten",
  einweisungFehlt: "Fehlende Einweisungen",
  fahrtNachPlanaenderung: "Fahrten nach einer Planänderung",
  fahrzeugTuevLaeuftAb: "Fahrzeuge mit ablaufender TÜV-Frist",
  fuehrerscheinLaeuftAb: "Ablaufende Führerscheine",
  kontrolleOffen: "Offene Baustellenkontrollen",
  kraftstoffOffen: "Offene Kraftstoff-Anfragen",
  lnAbgelehnt2x: "Zweimal abgelehnte Leistungsnachweise",
  lnFehlt: "Fehlende Leistungsnachweise",
  lnFreigabeOhneEmpfaenger: "Freigegebene Leistungsnachweise ohne Empfänger",
  lnKorrekturAngefordert: "Angeforderte Korrekturen am Leistungsnachweis",
  lnLeistungOhneNachweis: "Erbrachte Leistung ohne Nachweis",
  lnRuecklaufZuPruefen: "Rückläufe der Leistungsnachweise zur Prüfung",
  lnScanOhneZuordnung: "Eingescannte Leistungsnachweise ohne Zuordnung",
  lnUnterschriftFehlt: "Fehlende Unterschriften auf Leistungsnachweisen",
  lnZuordnungAbweichung: "Abweichungen bei der Zuordnung eines Leistungsnachweises",
  lohnAbrechnungUngesehen: "Ungesehene Lohnabrechnungen",
  lohnIstAbweichung: "Abweichungen zwischen geplantem und gemessenem Lohn",
  maNichtPlanbar: "Nicht einplanbare Mitarbeiter",
  materialNichtBereit: "Material, das nicht bereitsteht",
  materialRueckgabeUeberfaellig: "Überfällige Materialrückgaben",
  monatNichtAbschliessbar: "Monate, die sich nicht abschließen lassen",
  nachweisLaeuftAb: "Ablaufende Nachweise und Qualifikationen",
  nichtErhaltenGemeldet: "Als nicht erhalten gemeldetes Material",
  nkFristUeberschritten: "Nichtkonformitäten mit überschrittener Frist",
  nkWirksamkeitOffen: "Nichtkonformitäten ohne geprüfte Wirksamkeit",
  pflichtVorEinsatz: "Pflichten, die vor dem Einsatz erfüllt sein müssen",
  problemSchichten: "Schichten mit einem gemeldeten Problem",
  schichtUnbestaetigt: "Nicht bestätigte Schichten",
  todosBlockiert: "Blockierte Aufgaben",
  todosUeberfaellig: "Überfällige Aufgaben",
  unterkunftFehlt: "Fehlende Unterkünfte",
});

export function quelleWort(key) {
  const k = txt(key);
  if (!k) return null;
  return QUELLE_WORT[k] ? mot(QUELLE_WORT[k]) : inconnu(k);
}

/** Les sources d'une règle, dans l'ordre où elle les préfère. */
export const quellenWorte = (quellen) =>
  (Array.isArray(quellen) ? quellen : []).map(quelleWort).filter(Boolean);

// ------------------------------------------------------------
//  CE QUI MANQUE, POUR LE BANC ET POUR QUI AJOUTE UNE RÈGLE.
//
//  Un manque qui se COMPTE est un manque qu'on peut combler ; un manque qui
//  se tait arrive à l'écran sous les yeux de Wilfrid, comme celui-ci.
// ------------------------------------------------------------
export function worteLuecken() {
  const quellen = new Set();
  const basen = new Set();
  for (const r of ENTSCHEIDUNG_REGELN) {
    for (const q of r.quellen || []) if (!QUELLE_WORT[q]) quellen.add(q);
    for (const b of basisWorte(r.herkunft)) if (b.text === UNBEKANNT) basen.add(b.roh);
  }
  return { quellen: [...quellen].sort(), basen: [...basen].sort() };
}
