// ============================================================
//  LOT L · 02.10.2026 — « WIE MACHE ICH … ? », RÉPONDU DEPUIS LES MANUELS.
//  (Concept version 4, lots, lettre L. Ordre de la fenêtre intégratrice,
//   clause 340 : « l'assistant cite, il n'invente pas une marche à suivre ».)
//
//  CE QUE CE FICHIER FAIT, ET LA LIGNE QU'IL NE FRANCHIT PAS. Il cherche
//  dans l'index des manuels et rend les SECTIONS qui répondent, avec le nom
//  du manuel et celui de la section. Il ne rédige aucune marche à suivre, il
//  ne résume aucun manuel, il ne récite aucun texte : il cite et il ouvre la
//  bonne page. Un assistant qui réécrit un manuel finit par le contredire.
//
//  QUAND IL NE TROUVE RIEN, IL LE DIT. Rien ne se rend « au plus proche » :
//  une section qui ne partage aucun mot avec la question n'est pas une
//  réponse approchante, c'est une autre réponse. L'assistant dit alors qu'il
//  n'a rien trouvé, en nommant le nombre de manuels qu'il a lus — pour qu'on
//  sache qu'il a cherché, et où.
//
//  LES SIX LANGUES. Les manuels de la maison sont écrits en FRANÇAIS et en
//  ALLEMAND : une question dans l'une de ces deux langues rencontre leurs
//  mots directement. Pour les quatre autres, un PONT déclaré traduit les mots
//  les plus courants d'une question vers les mots des manuels. Ce pont est
//  une donnée, courte et lisible, qu'on allonge quand une question manque sa
//  cible. Il n'y a pas de traduction automatique ici : rien ne sort de la
//  maison, et un mot deviné vaut moins qu'un mot déclaré.
// ============================================================
import { ABSCHNITTE as ABSCHNITTE_PROD, HANDBUECHER as HANDBUECHER_PROD } from "./handbuchIndex.js"; import { ABSCHNITTE as ABSCHNITTE_DE, HANDBUECHER as HANDBUECHER_DE } from "./handbuchIndexDeutsch.js"; import { schalterAn as hbSchalterAn } from "../schalterKarte.js";   // n°112 T-12 (nuit 21.11) : l'index aux titres allemands sous assistent:handbuch_deutsch_titel_1121
import { woerterVon, wortNormal } from "./worte.js";

/**
 *  LE NOM D'UN MANUEL — lu dans l'index, pas écrit ici.
 *
 *  02.10.2026, remarque de la fenêtre intégratrice : un titre de manuel n'est
 *  pas un texte d'écran. « Einsatzleiter » reste « Einsatzleiter » en roumain
 *  comme en polonais, puisque c'est le nom du document que l'écran ouvre.
 *  Ces noms vivaient ici, dans un littéral, où le balayage des textes d'écran
 *  les réclamait en cinq langues ; ils sont désormais une DONNÉE de l'index,
 *  posée par `scripts/assistent/handbuch-index-bauen.mjs` avec le reste de ce
 *  qu'on sait des manuels.
 *
 *  Un manuel absent de l'index garde son nom de fichier : jamais un nom
 *  inventé pour un document qu'on ne connaît pas.
 */
export function handbuchName(stamm) {
  const s = String(stamm == null ? "" : stamm).trim();
  if (!s) return "";
  const h = handbuecher().find((x) => x.h === s);
  return (h && h.name) || s;
}

/**
 *  LA DATE D'UN MANUEL, et pourquoi elle voyage avec chaque citation.
 *
 *  02.10.2026, Proprietaire : « ils sont deja vieux.. l app a eu tellement d
 *  update entre temps », puis « Les manuels ne sont plus adapter a la version
 *  de l app actuelle ». Mesure du jour : dix-huit manuels datent du
 *  09.08.2026, dix-sept du 12.09.2026, et `src/` a reçu 1678 commits depuis
 *  le 9 août.
 *
 *  Un manuel vieux n'est pas un manuel faux : il dit ce que la maison faisait
 *  à sa date. Ce qui serait faux, c'est de le citer comme s'il décrivait
 *  l'app d'aujourd'hui. Chaque citation porte donc sa date, et la réponse
 *  porte sa réserve. L'assistant ne cache pas l'âge de ce qu'il cite.
 */
/** Un jour ISO mis à la forme allemande (« 2026-08-09 » → « 09.08.2026 »).
 *  Ce qui n'est pas un jour ISO ressort tel quel : on ne devine pas une date.
 *  (BUGS-947/S037-2) */
export const tagDeutsch = (tag) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag == null ? "" : tag).trim());
  return m ? `${m[3]}.${m[2]}.${m[1]}` : (tag || null);
};

export function handbuchStand(stamm) {
  const h = handbuecher().find((x) => x.h === stamm);
  return (h && h.stand) || null;
}

/**
 *  LE PONT DES LANGUES — déclaré, court, extensible.
 *
 *  Clé : un mot replié tel qu'une question peut l'écrire. Valeur : les mots
 *  des manuels qu'il désigne.
 *
 *  L'ALLEMAND ET LE FRANÇAIS EN FONT PARTIE, et c'est le banc qui me l'a
 *  appris. J'avais écrit ici qu'ils n'en avaient pas besoin « puisque ce sont
 *  les langues des manuels ». C'est faux : chaque manuel est écrit dans UNE
 *  langue, pas dans les deux. Le Fuhrpark est en français, et « Fahrzeug »
 *  ne l'atteignait pas. Un pont entre les deux langues de la maison est donc
 *  aussi nécessaire qu'un pont depuis les quatre autres.
 */
export const SPRACHBRUECKE = Object.freeze({
  // les deux langues des manuels, l'une vers l'autre
  fahrzeug: ["vehicule", "fuhrpark"],
  vehicule: ["fahrzeug", "fuhrpark"],
  mitarbeiter: ["collaborateur", "salarie"],
  collaborateur: ["mitarbeiter"],
  lohn: ["paie", "salaire"],
  paie: ["lohn"],
  salaire: ["lohn"],
  urlaub: ["conge", "conges", "absences"],
  conge: ["urlaub"],
  baustelle: ["chantier"],
  chantier: ["baustelle"],
  unterkunft: ["logement", "hebergement"],
  logement: ["unterkunft"],
  kraftstoff: ["carburant"],
  carburant: ["kraftstoff"],
  dokument: ["document", "piece"],
  document: ["dokument"],
  rechnung: ["facture"],
  facture: ["rechnung"],
  stunden: ["heures"],
  heures: ["stunden"],
  bildschirm: ["ecran"],
  ecran: ["bildschirm"],
  erstellen: ["creer", "anlegen"],
  creer: ["erstellen", "anlegen"],
  anlegen: ["creer", "erstellen"],
  //  FEHLER 26 (30.10.2026) — UN MOT COMPOSÉ QUE LES MANUELS N'ÉCRIVENT PAS.
  //  Mesuré sur staging : « Wie lege ich einen Urlaubsantrag an? » n'atteignait
  //  AUCUNE section, et l'assistant se taisait sur les manuels. Les manuels
  //  écrivent « Urlaub » et « Antrag » ; l'allemand les colle. Le pont les
  //  rend lisibles, comme il le fait déjà d'une langue à l'autre. Il n'élargit
  //  que les questions qui portent CE mot : rien d'autre ne bouge.
  //  La limite reste, et elle est connue : les autres composés (Tankbeleg,
  //  Krankmeldung …) attendent le leur, ou une coupure générale — qui, elle,
  //  citerait à côté du sujet et n'est donc pas faite ici.
  urlaubsantrag: ["urlaub", "antrag"],
  // faire / créer
  make: ["faire", "creer", "erstellen", "anlegen"],
  create: ["creer", "erstellen", "anlegen"],
  yapmak: ["faire", "machen"],
  zrobic: ["faire", "machen"],
  face: ["faire", "machen"],
  // les objets de la maison
  payroll: ["lohn", "paie", "salaire"],
  salary: ["lohn", "salaire"],
  maas: ["lohn", "salaire"],
  placa: ["lohn", "salaire"],
  salariu: ["lohn", "salaire"],
  holiday: ["urlaub", "conge", "conges"],
  leave: ["urlaub", "conge"],
  izin: ["urlaub", "conge"],
  urlop: ["urlaub", "conge"],
  concediu: ["urlaub", "conge"],
  vehicle: ["fahrzeug", "vehicule", "fuhrpark"],
  arac: ["fahrzeug", "vehicule"],
  pojazd: ["fahrzeug", "vehicule"],
  vehicul: ["fahrzeug", "vehicule"],
  employee: ["mitarbeiter", "collaborateur"],
  worker: ["mitarbeiter", "collaborateur"],
  calisan: ["mitarbeiter", "collaborateur"],
  pracownik: ["mitarbeiter", "collaborateur"],
  angajat: ["mitarbeiter", "collaborateur"],
  material: ["material", "materiel"],
  malzeme: ["material", "materiel"],
  materia: ["material", "materiel"],
  fuel: ["kraftstoff", "carburant"],
  yakit: ["kraftstoff", "carburant"],
  paliwo: ["kraftstoff", "carburant"],
  combustibil: ["kraftstoff", "carburant"],
  accommodation: ["unterkunft", "logement"],
  konaklama: ["unterkunft", "logement"],
  zakwaterowanie: ["unterkunft", "logement"],
  cazare: ["unterkunft", "logement"],
  belge: ["dokument", "document"],
  dokumenty: ["dokument", "document"],
  schedule: ["plan", "wochenplan", "planung"],
  plan: ["plan", "wochenplan", "planung"],
});

/**
 *  LES MOTS D'UNE QUESTION, repliés et élargis par le pont.
 *
 *  Le mot d'origine est GARDÉ à côté de sa traduction : une question
 *  anglaise peut citer un mot allemand au milieu (« how do I create a
 *  Leistungsnachweis ? »), et ce mot-là doit rencontrer l'index.
 */
export function frageWoerter(frage) {
  const base = woerterVon(frage, 24);
  const out = new Set(base);
  for (const w of base) {
    const pont = SPRACHBRUECKE[w];
    if (pont) for (const p of pont) out.add(wortNormal(p));
  }
  return [...out];
}

/**
 *  CHERCHER DANS LES MANUELS.
 *
 *  @param frage     la question, dans n'importe laquelle des six langues.
 *  @param opt.max   combien de sections au plus (3 par défaut : au-delà,
 *                   l'assistant noie la réponse qu'il devait éclairer).
 *  @param opt.handbuch  un manuel précis, pour chercher dans celui-là seul.
 *  @returns `[]` quand rien ne correspond — jamais une section « proche ».
 *           Sinon, par ordre de correspondance décroissante :
 *           `{ handbuch, name, titel, anker, treffer, woerter }`
 *            · `treffer` — le nombre de mots de la question retrouvés ;
 *            · `woerter` — lesquels, pour que l'écran puisse le montrer et
 *                          qu'on puisse juger la réponse au lieu de la croire.
 */
export function handbuchSuche(frage, { max = 3, handbuch = null } = {}) {
  const q = frageWoerter(frage);
  if (!q.length) return [];
  const nur = handbuch ? String(handbuch).trim() : null;
  const scores = [];
  for (const a of abschnitte()) {
    if (nur && a.h !== nur) continue;
    const titelWoerter = woerterVon(a.t, 12);
    // Le manuel LUI-MÊME est un mot : « Lohn » demandé, le manuel « lohn »
    // répond mieux qu'une section d'un autre manuel qui mentionne le mot en
    // passant. Sans ce poids, une question d'un seul mot rendait les sections
    // dans l'ordre alphabétique de leur titre, ce qui n'est pas une réponse.
    const hefWoerter = woerterVon(a.h + " " + handbuchName(a.h), 6);
    let punkte = 0;
    const gefunden = [];
    for (const w of q) {
      const imTitel = titelWoerter.includes(w);
      const imHeft = hefWoerter.includes(w);
      const imText = a.w.includes(w);
      if (!imTitel && !imHeft && !imText) continue;
      gefunden.push(w);
      // TROIS POIDS, ET CHACUN DIT AUTRE CHOSE. Dans le titre : la section
      // PARLE de cela. Dans le nom du manuel : le manuel ENTIER parle de
      // cela. Dans le corps seul : elle le mentionne en passant.
      punkte += (imTitel ? 3 : 0) + (imHeft ? 2 : 0) + (imText ? 1 : 0);
    }
    if (!punkte) continue;
    scores.push({
      handbuch: a.h, name: handbuchName(a.h), titel: a.t, anker: a.a || null,
      treffer: gefunden.length, punkte, woerter: gefunden,
    });
  }
  scores.sort((x, y) => (y.punkte - x.punkte) || (y.treffer - x.treffer) || x.titel.localeCompare(y.titel));
  return scores.slice(0, Math.max(1, max)).map(({ punkte, ...r }) => { void punkte; return r; });
}

/**
 *  CE QUE L'ASSISTANT DIT — des phrases allemandes, que l'écran traduit.
 *
 *  Il cite : manuel, section. Il ne raconte pas le contenu. La `quelle` de
 *  chaque phrase porte de quoi ouvrir la page, et le geste est une
 *  navigation vers le manuel, pas une recopie.
 */
export function handbuchSaetze(treffer, frage) {
  const t = Array.isArray(treffer) ? treffer : [];
  const f = String(frage == null ? "" : frage).trim();
  if (!t.length) {
    return [{
      grenze: true,
      text: `In den ${handbuecher().length} Handbüchern des Hauses steht nichts, was zu dieser Frage passt`
        + (f ? ` („${f}“).` : ".")
        + " Ich schreibe keine Anleitung, die dort nicht steht.",
    }];
  }
  const s = [{
    text: t.length === 1
      ? "Dazu steht etwas in einem Handbuch des Hauses."
      : `Dazu steht etwas in ${t.length} Abschnitten der Handbücher.`,
  }];
  //  BUGS-947/S037-2 — UNE DATE ALLEMANDE DANS UNE PHRASE ALLEMANDE. La date
  //  du manuel était posée telle qu'elle est écrite dans la table, en ISO :
  //  « Dieses Handbuch ist vom 2026-08-09 ». Le tri, lui, A BESOIN de l'ISO
  //  (il est chronologique) : on trie d'abord, on met en forme ensuite.
  const staende = new Set();
  for (const x of t) {
    const stand = tagDeutsch(handbuchStand(x.handbuch));
    if (stand) staende.add(handbuchStand(x.handbuch));
    s.push({
      text: `${x.name}, Abschnitt „${x.titel}“${stand ? ` (Stand ${stand})` : ""}.`,
      quelle: `Handbuch ${x.handbuch}${x.anker ? "#" + x.anker : ""}`,
    });
  }
  s.push({
    grenze: true,
    text: "Ich zitiere die Handbücher; den Wortlaut liest du dort.",
  });
  // LA RÉSERVE QUI COMPTE LE PLUS AUJOURD'HUI. Les manuels sont plus vieux
  // que l'application. Une citation qui tairait cela ferait passer une
  // ancienne marche à suivre pour la bonne.
  const liste = [...staende].sort().map(tagDeutsch);
  if (liste.length) {
    s.push({
      grenze: true,
      text: liste.length === 1
        ? `Dieses Handbuch ist vom ${liste[0]}. Die App hat sich seitdem geändert: was dort steht, kann veraltet sein.`
        : `Diese Handbücher sind vom ${liste.join(" und vom ")}. Die App hat sich seitdem geändert: was dort steht, kann veraltet sein.`,
    });
  }
  return s;
}

/**
 *  LA PORTE : ouvrir le manuel à sa section, au format de `geste.js`.
 *
 *  Sans section, pas de porte : on n'ouvre pas un manuel « au hasard » parce
 *  qu'une question a été posée.
 */
export function handbuchGeste(treffer) {
  const x = Array.isArray(treffer) ? treffer[0] : null;
  if (!x) return null;
  return {
    art: "navigation",
    ziel: "handbuch:" + x.handbuch + (x.anker ? "#" + x.anker : ""),
    handbuch: x.handbuch,
    anker: x.anker,
  };
}

// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°112 T-12 — LES TITRES DES MANUELS EN ALLEMAND. Les manuels (docs/handbuch) passent
//  en allemand (textes de f988e53ff3) ; l'assistant ne lit l'index aux titres allemands (handbuchIndexDeutsch.js = l'index
//  de f988e53ff3 : mêmes 35 manuels, 784 sections, ancres ; titres et mots allemands) que sous la clé NEUVE AUS
//  read_from["assistent:handbuch_deutsch_titel_1121"] === "an" (fiche docs/schalter/assistent-handbuch-deutsch-titel-1121.md).
//  AUS = l'index de la prod (handbuchIndex.js, inchangé) : réponses à l'octet, josan-16 et handbuch-deutsch-zuerst tenus.
// ============================================================
export const HANDBUCH_DEUTSCH_TITEL_SCHALTER = "assistent:handbuch_deutsch_titel_1121";
export function handbuchDeutschTitelAn() {
  try { return hbSchalterAn(HANDBUCH_DEUTSCH_TITEL_SCHALTER) === true; } catch { return false; }
}
export function handbuecher() { return handbuchDeutschTitelAn() ? HANDBUECHER_DE : HANDBUECHER_PROD; }
export function abschnitte() { return handbuchDeutschTitelAn() ? ABSCHNITTE_DE : ABSCHNITTE_PROD; }
