// ============================================================
//  DES MOTS À L'ACTE — SMART lot D partie 1 (concept V2 §7.1 et §7.2).
//
//  07.10.2026, clause 380 : « il ne doit pas se contenter de répondre … on
//  doit aussi pouvoir lui demander d'accomplir des tâches … et il le fait ».
//  Ce fichier est le pont entre la grammaire (`grammatik.js`, qui range une
//  phrase en cases) et les PORTES de la maison. Il prépare, il n'exécute rien.
//
//  LES TROIS RÈGLES DU §7.2, TENUES ICI ET MESURÉES PAR UN BANC.
//
//  ① RIEN NE PART SANS UN OUI. `zuAuftrag` rend un plan : un titre, un niveau
//    (`STUFE`), et des ÉTAPES nommées, chacune avec la porte qu'elle empruntera
//    et ses arguments. L'exécution est le geste de `geste.js`, après le clic.
//
//  ② L'APERÇU AVANT LE OUI. `vorschau` est la liste lisible de ce qui va se
//    passer, dans l'ordre, en phrases allemandes traduisibles. Personne ne dit
//    oui à un acte qu'il n'a pas lu.
//
//  ③ UNE PORTE QUI MANQUE SE DIT. Un ordre dont la porte n'existe pas encore
//    chez l'hôte ne se fabrique pas à moitié : il rend `fehlt: ["tuer:<nom>"]`,
//    l'écran l'affiche en clair, et le travail de l'hôte est nommé. C'est le
//    cas de `planSchreiben` (la grille en lignes, clause 374) et de
//    `unterkunftEntscheiden`.
//
//  CE FICHIER EST PUR : aucune porte n'est appelée ici, aucun magasin n'est lu,
//  rien n'est importé d'un écran. Il ne connaît même pas l'hôte : il NOMME les
//  portes, et c'est `geste.js` qui les reçoit.
// ============================================================
import { clean } from "../format.js";
import { normalisieren } from "./lesehilfe.js"; import { schalterAn as zielAntragSchalterAn } from "../schalterKarte.js";   // SMART-FIN-1121 lot 4 (josan:ziel_antrag_1121)
import { STUFE } from "./auftraege.js";

/** Les portes que les ordres empruntent. Trois existent déjà chez l'hôte
 *  (`geste.js` : `sende`, `logEreignis`, `gehZu`) ; les trois autres sont
 *  NOMMÉES ici et attendues de l'hôte. Un ordre qui en demande une absente le
 *  dit au lieu de faire semblant. */
export const TUER = Object.freeze({
  SENDE: "sende",
  LOG: "logEreignis",
  GEH_ZU: "gehZu",
  VEILLE: "veilleSetzen",
  KETTE: "ketteStarten",
  PLAN: "planSchreiben",
  UNTERKUNFT: "unterkunftEntscheiden",
});

/** Les portes qu'un hôte offre AUJOURD'HUI, mesurées dans `geste.js`. Les
 *  autres sont déclarées et attendues : c'est la liste que la fenêtre qui
 *  tient la coque doit fournir, et elle est ici pour qu'on puisse la lire. */
export const TUEREN_VORHANDEN = Object.freeze([TUER.SENDE, TUER.LOG, TUER.GEH_ZU]);

/** Le nom d'une étape, en allemand : la clé que `tt` traduira. */
const S = (porte, args, text) => ({ porte, args, text });

const txt = (v) => clean(v == null ? "" : String(v));
const zeitWort = (zeit) => {
  if (!zeit) return "";
  if (zeit.datum) return `${zeit.datum.tag}.${zeit.datum.monat}.${zeit.datum.jahr || ""}`.replace(/\.$/, ".");
  if (zeit.iso) return zeit.iso;
  if (zeit.kw != null) return `KW ${zeit.kw}`;
  return "";
};

/**
 *  LES DIX PREMIERS ORDRES.
 *
 *  Chacun dit : par quel verbe on le reconnaît, ce qu'il exige d'avoir compris
 *  (`braucht`), son niveau, et les étapes qu'il prépare. L'ordre de la liste
 *  compte : le premier qui reconnaît la phrase gagne, et les ordres les plus
 *  précis sont écrits en premier.
 */
const ORDNUNG = [
  // 07.10.2026 — concept Assistent V4 l.61 : le Mitarbeiter dépose un
  // Tankbeleg par photo et demande un congé. Josan OUVRE l'écran du
  // Mitarbeiter, rien de plus : la photo se prend et le congé se demande dans
  // le formulaire, qui porte son propre oui (clause 384 réponse 6). Les deux
  // portes sont celles des cloches du Mitarbeiter (`bereich`, `modal`).
  {
    id: "tankbeleg-hochladen",
    verben: ["melde"],
    objekte: ["tankbeleg"],
    stufe: STUFE.ZEIGEN,
    titel: "Tankbeleg hochladen",
    schritte: () => [
      S(TUER.GEH_ZU, { tab: "antr", bereich: "kraftstoff" },
        "Den Kraftstoff-Bereich öffnen; dort fotografierst du den Beleg und schickst ihn ab"),
    ],
  },
  {
    id: "urlaub-beantragen",
    verben: ["melde"],
    objekte: ["urlaub"],
    stufe: STUFE.ZEIGEN,
    titel: "Urlaub beantragen",
    schritte: () => [
      S(TUER.GEH_ZU, { tab: "antr", modal: "urlaub" },
        "Den Urlaubsantrag öffnen; abgeschickt wird erst dort, mit deinem Ja"),
    ],
  },
  {
    id: "ersatz-suchen",
    verben: ["such"],
    objekte: ["kette", "person"],
    stufe: STUFE.VORBEREITEN,
    titel: "Ersatz suchen",
    schritte: (l) => [
      S(TUER.KETTE, { kette: "abwesenheit", person: l.person || null, zeit: l.zeit || null },
        "Die Ersatz-Kette für die ausgefallene Person öffnen"),
    ],
  },
  {
    id: "veille-setzen",
    verben: ["sag_mir_wenn"],
    stufe: STUFE.VORBEREITEN,
    //  AUDIT-2 S5 (07.11) : aucun tour de garde ne relit les veilles en prod
    //  (App.jsx n'importe que `wacheNeu`/`wacheMerken`) ; l'étape promettait
    //  « meldet, sobald es eintrifft » et rendait « erledigt ». Elle dit ce
    //  qu'elle fait : la veille est NOTÉE, la cloche n'existe pas encore.
    titel: "Wache notieren",
    schritte: (l) => [
      S(TUER.VEILLE, { text: l.roh, art: l.objekt || "frage",
        ziel: l.ort ? { ort: l.ort } : (l.kunde ? { kunde: l.kunde } : null) },
        "Die Wache auf diesem Gerät notieren — eine Meldung, wenn es eintrifft, gibt es noch nicht"),
    ],
  },
  {
    id: "erinnern",
    verben: ["erinnere"],
    stufe: STUFE.AUSFUEHREN,
    titel: "Erinnern",
    schritte: (l) => [
      S(TUER.SENDE, { an: l.person || l.ort || null, typ: "erinnerung", betreff: l.roh },
        "Die Erinnerung an die zuständige Person senden"),
    ],
  },
  {
    id: "nachricht-senden",
    verben: ["schick"],
    stufe: STUFE.AUSFUEHREN,
    titel: "Nachricht senden",
    schritte: (l) => [
      S(TUER.SENDE, { an: l.person || l.ort || null, typ: "mitteilung", betreff: l.roh },
        "Die Nachricht in der Sprache der Empfänger senden, gelesen auf « abgerechnet als »"),
    ],
  },
  {
    id: "verfuegbarkeit-fragen",
    verben: ["frage_an"],
    braucht: ["person"],
    stufe: STUFE.AUSFUEHREN,
    titel: "Nach der Verfügbarkeit fragen",
    schritte: (l) => [
      S(TUER.SENDE, { an: l.person, typ: "anfrage", betreff: "Verfügbarkeit", zeit: zeitWort(l.zeit) },
        "Die Person nach ihrer Verfügbarkeit fragen"),
    ],
  },
  {
    id: "ln-vorbereiten",
    verben: ["bereite_vor"],
    objekte: ["ln"],
    stufe: STUFE.VORBEREITEN,
    titel: "Leistungsnachweise vorbereiten",
    schritte: (l) => [
      S(TUER.GEH_ZU, { ziel: "ln", view: "ln", kw: l.zeit && l.zeit.kw != null ? l.zeit.kw : null, kunde: l.kunde || null },
        "Das LN-Management mit der Woche und dem Kunden öffnen"),
    ],
  },
  {
    id: "monat-pruefen",
    verben: ["pruefe"],
    objekte: ["monat"],
    stufe: STUFE.ZEIGEN,
    titel: "Den Monat prüfen",
    schritte: () => [
      S(TUER.GEH_ZU, { ziel: "lohnmonat", view: "lohnmonat" }, "Den Lohn-Monat öffnen und den Prüfassistenten lesen"),
    ],
  },
  {
    id: "plan-schreiben",
    verben: ["plane", "dupliziere", "tausche"],
    stufe: STUFE.AUSFUEHREN,
    titel: "Im Plan schreiben",
    tuer: TUER.PLAN,
    schritte: (l) => [
      S(TUER.PLAN, { was: l.verb, person: l.person || null, ort: l.ort || null, zeit: l.zeit || null, funktion: l.funktion || null },
        "Die Person in die freie Zeile der Schicht im Wochenplan schreiben"),
    ],
  },
  {
    id: "unterkunft-buchen",
    verben: ["bereite_vor", "beende"],
    objekte: ["unterkunft"],
    stufe: STUFE.AUSFUEHREN,
    titel: "Unterkunft entscheiden",
    tuer: TUER.UNTERKUNFT,
    schritte: (l) => [
      S(TUER.UNTERKUNFT, { ort: l.ort || null, zeit: l.zeit || null, person: l.person || null },
        "Die Entscheidung über die Unterkunft vorbereiten"),
    ],
  },
  {
    id: "oeffnen",
    verben: ["zeig", "erklaere"],
    stufe: STUFE.ZEIGEN,
    titel: "Öffnen und zeigen",
    schritte: (l) => [
      S(TUER.GEH_ZU, { ziel: zielVon(l), view: zielVon(l) }, "Den Schirm öffnen, der das zeigt"),   // P028-1 (A.l-zero, 11.11) : la porte de l'hôte (`oeffneZiel`) n'ouvre que `z.view` — avec `ziel` seul, rien ne s'ouvrait et l'étape se disait « durchgeführt »
    ],
  },
];

/** L'écran que « zeig » ouvre, d'après l'objet lu. Inconnu : la vue du plan,
 *  qui est l'écran d'arrivée du métier — et JAMAIS une vue inventée. */
function zielVon(l) {
  const nach = {
    ln: "ln", dokument: "datencenter", fahrzeug: "fzliste", unterkunft: "unterkunft",
    monat: "lohnmonat", auftrag: "projekte", abweichung: "abweichungen", material: "material",
    posten: "plan", schicht: "plan", baustelle: "plan", person: "stamm", kette: "abwesenheiten",
    //  11.11.2026 (revue P083, wagon 2) — « Zeig mir die Tankbelege » et « Zeig
    //  mir den Urlaub » ouvraient le PLAN sous l'étape « Den Schirm öffnen, der
    //  das zeigt » : le plan ne montre ni l'un ni l'autre. La grammaire lit ces
    //  deux objets ; ils ont leur écran (le profil sans la vue reçoit le refus
    //  de `go`, pas le plan à la place).
    aufgabe: "todos", fahrgemeinschaft: "fahrgemeinschaft",   // SMART-FIN-1121 lot 9 : ces deux objets ne sont lus que sous zusatz ["buero"]
    tankbeleg: "fuel", urlaub: "abwesenheiten", krank: "abwesenheiten",   // G3 : « krank » n'est lu que sous zusatz ["antrag"]
  };
  if (!nach[l.objekt] && zielAntragAn() && ANTRAG_WORT.test(" " + normalisieren(l.roh || "").replace(/[^a-z0-9]+/g, " ") + " ")) return "antr";   // SMART-FIN-1121 lot 4
  return nach[l.objekt] || "plan";
}

// ============================================================
//  SMART-FIN-1121 · LOT 4 — « Zeig mir die offenen Anträge » ouvrait le
//  Wochenplan : la grammaire n'a pas d'objet « Antrag », et le plan était la
//  cible par défaut. Sous la clé NEUVE AUS read_from["josan:ziel_antrag_1121"]
//  === "an" (fiche docs/schalter/josan-ziel-antrag-1121.md), une phrase
//  « zeig » SANS objet lu qui porte le MOT ENTIER Antrag / Anträge ouvre la
//  vue « antr ». Un objet lu garde son écran. AUS = la cible d'hier.
// ============================================================
export const ZIEL_ANTRAG_SCHALTER = "josan:ziel_antrag_1121";
export function zielAntragAn() {
  try { return zielAntragSchalterAn(ZIEL_ANTRAG_SCHALTER) === true; } catch { return false; }
}
const ANTRAG_WORT = / (antrag|antrags|antrage|antragen) /;

/**
 *  L'ORDRE QUE CES CASES PRÉPARENT, ou `null` avec ce qui manque.
 *
 *  @param lesart  la lecture de `grammatik.js`.
 *  @param opt.tueren  les noms des portes que l'hôte offre VRAIMENT. Par
 *         défaut, celles que `geste.js` sait déjà ouvrir.
 *  @returns `{ auftrag: { id, titel, stufe, schritte, vorschau }, fehlt: [] }`
 *           ou `{ auftrag: null, fehlt: [...] }` — `fehlt` nomme une case
 *           manquante (« person », « zeit ») ou une porte absente
 *           (« tuer:planSchreiben »).
 */
export function zuAuftrag(lesart, opt = {}) {
  const l = lesart || {};
  const tueren = Array.isArray(opt.tueren) ? opt.tueren : TUEREN_VORHANDEN;
  if (!l.verb) return { auftrag: null, fehlt: ["verb"] };

  //  BUGS-947/S033-3 — « IL ME MANQUE UNE PERSONNE » SE DISAIT « JE NE
  //  COMPRENDS PAS ». La recherche exigeait déjà tous les champs de `braucht`,
  //  si bien que la boucle d'en dessous ne pouvait JAMAIS en nommer un :
  //  « frage_an » sans personne ne trouvait aucun ordre et rendait
  //  `fehlt: ["auftrag"]` — l'assistant disait ne pas avoir reconnu la demande
  //  au lieu de demander le nom qui lui manquait. L'ordre se reconnaît par son
  //  VERBE et son OBJET ; ce qui lui manque se dit ensuite, champ par champ.
  //  (Un seul ordre du catalogue porte un `braucht`, et son verbe n'est partagé
  //  avec aucun autre : la reconnaissance ne devient donc pas ambiguë.)
  const treffer = [...ORDNUNG, ...ZUSATZ_ORDNUNG.filter((o) => (opt.zusatz || []).includes(o.zusatz)), ...BUERO_ORDNUNG.filter((o) => (opt.zusatz || []).includes(o.zusatz))].find((o) => o.verben.includes(l.verb)   // G3 : les ordres ajoutés seulement sur demande
    && (!o.objekte || o.objekte.includes(l.objekt)));
  if (!treffer) return { auftrag: null, fehlt: ["auftrag"] };

  const fehlt = [];
  for (const f of (treffer.braucht || [])) if (!l[f]) fehlt.push(f);
  const schritte = treffer.schritte(l);
  for (const s of schritte) if (!tueren.includes(s.porte)) fehlt.push(`tuer:${s.porte}`);
  if (fehlt.length) return { auftrag: null, fehlt, titel: treffer.titel, id: treffer.id };

  return {
    auftrag: {
      id: treffer.id,
      titel: treffer.titel,
      stufe: treffer.stufe,
      schritte,
      //  L'APERÇU : ce que la personne lit AVANT de dire oui. Une étape par
      //  ligne, dans l'ordre où elle partira, PUIS la trace — qui n'est pas une
      //  étape de l'ordre (elle est faite une fois par `auftragLauf.js`, avec
      //  le compte rendu entier), mais qui arrive bel et bien, et qu'on ne
      //  cache donc pas à celui qui dit oui.
      vorschau: [...schritte.map((s) => s.text), "Den Vorgang im Verlauf eintragen"],
    },
    fehlt: [],
  };
}

/** Les ordres connus, pour un écran qui veut les montrer (et pour le banc). */
export const AUFTRAG_IDS = Object.freeze(ORDNUNG.map((o) => o.id));

/** Le titre d'un ordre, par son identifiant. */
export const auftragTitel = (id) => {
  const o = ORDNUNG.find((x) => x.id === txt(id));
  return o ? o.titel : null;
};

// ============================================================
//  G3 · 12.11.2026 — DEUX DEMANDES DU MITARBEITER DE PLUS, SUR DEMANDE SEULEMENT.
//  Même forme que `urlaub-beantragen` (niveau « zeigen », porte `gehZu` vers le
//  formulaire de la maison ; la personne envoie elle-même). Elles ne sont lues
//  que si l'appelant le demande (`zuAuftrag(l, { zusatz: ["antrag"] })`, avec
//  `lesen(t, { zusatz: ["antrag"] })`) : sans cela, le catalogue est celui d'hier
//  et `AUFTRAG_IDS` ne change pas. L'hôte le demande derrière `josan.antrag_arten`.
// ============================================================
export const ZUSATZ_ORDNUNG = Object.freeze([
  {
    id: "krank-melden", zusatz: "antrag",
    verben: ["melde", "krank"],
    objekte: ["krank"],
    stufe: STUFE.ZEIGEN,
    titel: "Krankmeldung senden",
    schritte: () => [
      S(TUER.GEH_ZU, { tab: "antr", modal: "krank" },
        "Die Krankmeldung öffnen; abgeschickt wird erst dort, mit deinem Ja"),
    ],
  },
  {
    id: "material-anfragen", zusatz: "antrag",
    verben: ["brauche"],
    objekte: ["material"],
    stufe: STUFE.ZEIGEN,
    titel: "Material anfragen",
    schritte: () => [
      S(TUER.GEH_ZU, { tab: "antr", modal: "sonstige" },
        "Einen Sonstigen Antrag für Material öffnen; abgeschickt wird erst dort, mit deinem Ja"),
    ],
  },
]);

/** SMART-FIN-1121 lot 9 — les ordres de l'ajout « buero », dans LEUR liste : `ZUSATZ_ORDNUNG` (G3) reste celle d'hier. */
export const BUERO_ORDNUNG = Object.freeze([
  //  SMART-FIN-1121 · LOT 9 — QUATRE ORDRES DE BUREAU, SUR DEMANDE SEULEMENT (ajout
  //  « buero », clé de l'hôte `josan:buero_auftraege_1121`, fiche
  //  docs/schalter/josan-buero-auftraege-1121.md). Niveau « zeigen » : Josan OUVRE
  //  l'écran où le geste se fait, il n'écrit rien ; la personne agit là-bas, avec
  //  ses droits (un profil sans la vue reçoit le refus de la navigation).
  {
    id: "nachtrag-anlegen", zusatz: "buero",
    verben: ["bereite_vor"],
    objekte: ["auftrag"],
    stufe: STUFE.ZEIGEN,
    titel: "Projekt oder Nachtrag anlegen",
    schritte: () => [S(TUER.GEH_ZU, { ziel: "projekte", view: "projekte" }, "Die Projekte öffnen; angelegt wird dort, von dir")],
  },
  {
    id: "aufgabe-zuweisen", zusatz: "buero",
    verben: ["ordne_zu", "bereite_vor"],
    objekte: ["aufgabe"],
    stufe: STUFE.ZEIGEN,
    titel: "Aufgabe zuweisen",
    schritte: () => [S(TUER.GEH_ZU, { ziel: "todos", view: "todos" }, "Die Aufgaben öffnen; zugewiesen wird dort, von dir")],
  },
  {
    id: "fahrzeug-zuweisen", zusatz: "buero",
    verben: ["ordne_zu"],
    objekte: ["fahrzeug"],
    stufe: STUFE.ZEIGEN,
    titel: "Fahrzeug zuweisen",
    schritte: () => [S(TUER.GEH_ZU, { ziel: "fzliste", view: "fzliste" }, "Die Fahrzeugliste öffnen; zugewiesen wird dort, von dir")],
  },
  {
    id: "fahrgemeinschaft-zusammenstellen", zusatz: "buero",
    verben: ["bereite_vor"],
    objekte: ["fahrgemeinschaft"],
    stufe: STUFE.ZEIGEN,
    titel: "Fahrgemeinschaft zusammenstellen",
    schritte: () => [S(TUER.GEH_ZU, { ziel: "fahrgemeinschaft", view: "fahrgemeinschaft" }, "Die Fahrgemeinschaften öffnen; zusammengestellt wird dort, von dir")],
  },
]);

/** SMART-FIN-1121 lot 9 — le nom de l'ajout que l'hôte demande (`zusatz: [BUERO_ZUSATZ]`) et sa clé. */
export const BUERO_ZUSATZ = "buero";
export const BUERO_AUFTRAEGE_SCHALTER = "josan:buero_auftraege_1121";
export function bueroAuftraegeAn() {
  try { return zielAntragSchalterAn(BUERO_AUFTRAEGE_SCHALTER) === true; } catch { return false; }
}
/** Der ganze Zusatz, wie der Schirm ihn verlangt : `antrag` (ob die Antragsarten an sind) und die Aufträge des Büros. */
export const kartenZusatz = (antrag) => [...(antrag ? ["antrag"] : []), ...(bueroAuftraegeAn() ? [BUERO_ZUSATZ] : [])];
