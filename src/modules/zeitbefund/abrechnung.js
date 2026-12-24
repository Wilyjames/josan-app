// ============================================================
//  LE DÉCOMPTE DU LOHN-MANAGER — LA SECONDE VALEUR, ET SON ÉCART.
//  30.09.2026 · update 16 du concept (Wortlaut 219), clauses 222 et 223.
//
//  CE QUE PROPRIETAIRE A DIT, MOT POUR MOT.
//   (222) « le lohn manager doit egalement avoir la possibilite de reajuster
//   les heures de tout le monde. il doitavoir ce que le systeme propose et ce
//   que lui il abrechnen aufinal..mais quand il s eloigne de ce que le systeme
//   propose..il doit pouvoir s expliquer sous l oeil attentif du
//   geschaftfuhrer , teamleiter et l admin »
//   (223) « parcek le lohnmanager peut avoir des infos sur le terrain qui ne
//   sont pas erfass par le systeme..pour quelque raison que ce soit il peut
//   ajouter ou retirer des heures,,aux mitarbeiter..mais ca doit etre streng
//   geregelt..il doit obligatoirement s expliquer.. »
//
//  DEUX VALEURS, ET UNE SEULE EST RÉÉCRITE.
//
//  La PROPOSITION est ce que le système sait : les heures réelles quand
//  quelqu'un les a saisies, le plan quand personne ne les a saisies, et RIEN
//  du tout quand ni l'un ni l'autre n'existe. Elle ne bouge jamais. Le
//  DÉCOMPTE est une couche au-dessus : l'auteur, l'heure, la version, le
//  motif, la pièce. C'est LUI qui commande la paie ; la proposition reste
//  lisible à côté, et l'écart entre les deux se lit en minutes et en euros.
//
//  POURQUOI CE FICHIER N'OUVRE PAS UN SECOND MAGASIN. Le Zeitbefund porte
//  déjà les corrections (clause 226, `korrekturen`) avec leur catégorie, leur
//  texte obligatoire et leur « gesehen ». Un décompte EST une correction, avec
//  des nombres en plus. Deux listes pour un seul fait divergeraient au premier
//  correctif — la leçon de `mutiereAnwesen` et de S-072. Ce fichier ne fait
//  donc que NOMMER, en logique pure, ce que la liste existante sait déjà
//  porter, et la porte du repository l'y écrit.
//
//  CE QU'IL NE FAIT PAS.
//   · Il n'invente aucun nombre. Sans taux connu, l'écart en euros vaut
//     `null` et se lit « unbekannt », jamais « 0,00 € ».
//   · Il ne dit pas « pas d'écart » quand il n'a pas pu mesurer. Une
//     proposition absente ET un décompte posé, c'est un écart ENTIER, pas un
//     écart nul : le Lohn-Manager paie une journée que le système ignorait
//     (motif « Einsatz nicht erfasst », le premier des quatre).
//   · Il ne juge aucun droit et ne lit aucun magasin. Les droits, le mois
//     clos, la trace, la cloche et le chemin de retour vivent dans la porte.
// ============================================================
import { clean } from "../../lib/format.js";
import { netMinutes } from "../../lib/lohn.js"; import { lohnPauseQuelle, LOHN_PAUSE_DEKLARIERT_SCHALTER } from "../../lib/lohnPauseDeklariert.js"; import { schalterAn } from "../../lib/schalterKarte.js";
import { minutenSeitBasis } from "../../lib/dates.js"; import { istTagVon } from "./zeitTag.js";   // audit 11.11 : le jour VÉCU de l'Ist
import { GESEHEN_ROLLEN, KORREKTUR_KATEGORIEN, gleicheUhrzeit } from "./logic.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

// ------------------------------------------------------------
//  ① LES QUATRE MOTIFS DE L'UPDATE 16.
//
//  Le concept les énumère et les ferme : « catégorie de motif (`Einsatz nicht
//  erfasst`, `Schicht vor Ort verlängert oder verkürzt`, `Fehler im Plan`,
//  `Sonstiges`) ». Ce sont les motifs du TERRAIN, et ils ne se confondent pas
//  avec ceux d'une correction de saisie (`tippfehler`, `falsche_person` …) :
//  un homme dont la Schicht s'est prolongée sur place n'a pas fait de faute
//  de frappe. Les trois premiers sont donc AJOUTÉS au catalogue commun de
//  `logic.js`, et `sonstiges`, qui y est déjà, est repris tel quel : un même
//  identifiant pour un même mot, jamais un doublon qui dirait la même chose.
// ------------------------------------------------------------
export const ABRECHNUNG_KATEGORIE_IDS = Object.freeze([
  "einsatz_nicht_erfasst",
  "schicht_vor_ort_geaendert",
  "fehler_im_plan",
  "sonstiges",
]);

/** Les quatre motifs, avec le libellé que le catalogue commun leur donne.
 *  La liste est DÉRIVÉE de `KORREKTUR_KATEGORIEN` et non recopiée : un
 *  libellé changé là-bas change ici, et un identifiant retiré là-bas casse
 *  le banc plutôt que de se taire. */
export const ABRECHNUNG_KATEGORIEN = Object.freeze(
  ABRECHNUNG_KATEGORIE_IDS
    .map((id) => KORREKTUR_KATEGORIEN.find((k) => k.id === id) || null)
    .filter(Boolean)
    .map((k) => Object.freeze({ id: k.id, label: k.label })),
);

export const abrechnungKategorieLabel = (id) =>
  (ABRECHNUNG_KATEGORIEN.find((k) => k.id === clean(id)) || { label: "" }).label;

// ------------------------------------------------------------
//  ② QUI CORRIGE, ET QUI REGARDE.
//
//  Le concept : « Corrigent : Lohnbuchhaltung, Geschäftsführung,
//  Administrator. » La garde de domaine (`torWache("zeitbefund")`) laisse
//  aussi entrer l'Einsatzleitung, le Teamleiter et le LN-Management : ils
//  saisissent des heures, ils ne décomptent pas une paie. Cette règle-ci
//  RESSERRE, elle n'élargit rien — un garde existant ne s'affaiblit jamais.
//
//  Et les trois qui REGARDENT sont exactement les trois de la clause 222 :
//  Geschäftsführung, Teamleiter, Administrator. Ce sont déjà ceux de
//  `GESEHEN_ROLLEN` (clause 226) ; on les importe au lieu de les réécrire.
// ------------------------------------------------------------
export const ABRECHNUNG_ROLLEN = Object.freeze(["lohn", "chefin", "master"]);
export const BLICK_ROLLEN = Object.freeze([...GESEHEN_ROLLEN]);

/** Les destinataires de la cloche, DÉRIVÉS des trois rôles et non réécrits :
 *  un quatrième nom tapé à la main ici enverrait la cloche à quelqu'un que la
 *  clause 222 n'a pas nommé, et personne ne s'en apercevrait. */
export const BLICK_ZIELE = Object.freeze(BLICK_ROLLEN.map((r) => "dispo:" + r));

export const ABRECHNUNG_FALSCHE_ROLLE =
  "Nur Lohnbuchhaltung, Geschäftsführung und Administrator rechnen Stunden ab";
export const ABRECHNUNG_OHNE_KATEGORIE =
  "Kategorie ist Pflicht — ohne sie lässt sich die Abweichung später nicht einordnen";
export const ABRECHNUNG_KATEGORIE_UNBEKANNT =
  "Diese Kategorie gehört nicht zu den vier Gründen der Lohn-Abrechnung";
export const ABRECHNUNG_OHNE_TEXT =
  "Text ist Pflicht — die Kategorie sagt was, der Text sagt den Fakt vom Einsatzort";
export const ABRECHNUNG_OHNE_MINUTEN =
  "Ohne abgerechnete Minuten gibt es nichts zu entscheiden";
export const ABRECHNUNG_MINUTEN_UNGUELTIG =
  "Abgerechnete Minuten müssen eine ganze Zahl zwischen 0 und 1440 sein";

// ------------------------------------------------------------
//  ② bis · 01.10.2026 · DÉCISION 40 (docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md)
//  LE NACHTRAG — LA PORTE DE RATTRAPAGE APRÈS LA CLÔTURE DU MOIS.
//
//  « Une porte de rattrapage nommée, réservée à la Geschäftsführung, avec
//  motif obligatoire et sa propre marque au Verlauf. […] il porte le nom de
//  Nachtrag, il se voit dans l'export, et il ne rouvre pas le mois. »
//
//  CE N'EST PAS UN ASSOUPLISSEMENT DU VERROU (rapport E4, point 7). La porte
//  du décompte continue de refuser un mois clos, à tout profil, GF compris :
//  le Nachtrag est une SECONDE porte, avec son nom, son profil unique, son
//  motif à elle (POURQUOI après la clôture, en plus du fait du terrain) et sa
//  marque `nachtrag` sur l'entrée. Le mois reste `geschlossen` : sa photo ne
//  bouge pas, et c'est l'écart à la photo (`MonatAbweichung`, n°231/n°240)
//  qui dit au Steuerberater de combien le Nachtrag a changé le mois.
//
//  RETOUR EN ARRIÈRE (le prix écrit dans la décision) : « la porte se
//  referme d'une ligne de matrice » — c'est CETTE ligne. Vider la liste
//  ferme la porte ; aucun autre fichier ne décide qui rattrape.
// ------------------------------------------------------------
export const NACHTRAG_ROLLEN = Object.freeze(["chefin"]);

export const NACHTRAG_FALSCHE_ROLLE =
  "Ein Nachtrag nach dem Monatsabschluss ist der Geschäftsführung vorbehalten";
export const NACHTRAG_OHNE_GRUND =
  "Ein Nachtrag braucht einen Grund — warum wird nach dem Monatsabschluss korrigiert?";
export const NACHTRAG_MONAT_OFFEN =
  "Der Monat ist noch offen — hier gilt die normale Abrechnung, kein Nachtrag";

/** Ce qui empêche ce profil de poser un Nachtrag — "" quand il le peut. */
export function nachtragRolleFehler(rolle) {
  return rechtOderStandard("sonder.zeit_nachtrag", clean(rolle).toLowerCase(), NACHTRAG_ROLLEN)
    ? "" : NACHTRAG_FALSCHE_ROLLE;
}

/** Vrai pour une entrée de décompte posée par la porte du Nachtrag. */
export const istNachtrag = (k) => !!(k && k.nachtrag && typeof k.nachtrag === "object");

// ------------------------------------------------------------
//  ② ter · 01.10.2026 · DÉCISION 41 — LA PIÈCE PAR LE DÉPÔT EXISTANT.
//
//  « Par le dépôt de documents existant, et facultative. La porte accepte
//  déjà un `beleg` ; l'écran reçoit le sélecteur du dépôt, et jamais un
//  second magasin de fichiers. »
//
//  La pièce est donc une RÉFÉRENCE à une fiche de `state:dokumente`
//  (`lib/dokument/ablage.js`), jamais des octets : un `beleg` qui porterait
//  un data-URL ou un fichier ouvrirait exactement le second magasin que la
//  décision interdit. `belegNorm` le refuse en le nommant ; un `beleg` absent
//  reste `null`, sans refus (facultative).
// ------------------------------------------------------------
export const BELEG_QUELLE = "dokumente";
export const BELEG_NUR_AUS_ABLAGE =
  "Ein Beleg kommt aus der Dokumentenablage — eine Datei wird dort abgelegt, nicht hier";

/** La pièce telle que la porte la range : `{ id, name, quelle }` ou `null`.
 *  Lève `BELEG_NUR_AUS_ABLAGE` pour tout autre chose qu'une référence. */
export function belegNorm(beleg) {
  if (beleg == null || beleg === "") return null;
  if (typeof beleg !== "object" || Array.isArray(beleg)) throw new Error(BELEG_NUR_AUS_ABLAGE);
  const id = clean(beleg.id);
  const traegtDaten = ["daten", "dataUrl", "data", "datei", "blob", "inhalt"]
    .some((f) => beleg[f] != null);
  if (!id || traegtDaten) throw new Error(BELEG_NUR_AUS_ABLAGE);
  return { id, name: clean(beleg.name) || null, quelle: BELEG_QUELLE };
}

/** Le nom lisible d'une fiche du dépôt — jamais l'identifiant seul quand la
 *  fiche dit mieux : le dernier tirage, la pièce de retour, puis le modèle
 *  et l'AKTE. L'identifiant ne sort qu'en dernier recours, et il le dit. */
export function belegName(d) {
  if (!d) return "";
  const a = d.ausgabe && clean(d.ausgabe.name);
  if (a) return a;
  const r = d.rueckgabe && clean(d.rueckgabe.name);
  if (r) return r;
  const teile = [clean(d.vorlage), clean(d.akte), d.version > 1 ? `v${d.version}` : ""].filter(Boolean);
  return teile.length ? teile.join(" · ") : `Dokument ${clean(d.id)}`;
}

/** LES CHOIX DU SÉLECTEUR : une fiche par chaîne (sa version la plus
 *  récente), celles du chantier de la journée d'abord. `null` entre, `null`
 *  sort — un dépôt non lu n'est pas un dépôt vide, et l'écran écrit alors
 *  « nicht gelesen » au lieu de « keine Dokumente ». */
export function belegOptionen(dokumente, { baustelle = "" } = {}) {
  if (dokumente == null) return null;
  if (!Array.isArray(dokumente)) return null;
  const jeKette = new Map();
  for (const d of dokumente) {
    if (!d || !clean(d.id)) continue;
    const w = clean(d.wurzel) || clean(d.id);
    const alt = jeKette.get(w);
    if (!alt || (Number(d.version) || 1) > (Number(alt.version) || 1)) jeKette.set(w, d);
  }
  const b = clean(baustelle);
  return [...jeKette.values()]
    .map((d) => ({ id: clean(d.id), name: belegName(d),
      eigeneBaustelle: !!(b && clean(d.baustelle) === b) }))
    .sort((x, y) => (x.eigeneBaustelle === y.eigeneBaustelle
      ? x.name.localeCompare(y.name, "de") : (x.eigeneBaustelle ? -1 : 1)));
}

/** Ce qui empêche ce profil de décompter — "" quand il le peut. */
export function abrechnungRolleFehler(rolle) {
  return rechtOderStandard("sonder.zeit_abrechnen", clean(rolle).toLowerCase(), ABRECHNUNG_ROLLEN)
    ? "" : ABRECHNUNG_FALSCHE_ROLLE;
}

// ============================================================
//  02.10.2026 — LIBÉRER UNE IST-ZEIT. LE GESTE QUI MANQUAIT.
//
//  LE FAIT, mesuré. `lnw.js` ne lève la marque « geplant » d'une ligne que
//  si `istEinsatz` rend `ist: true`, et celui-ci exige `istMarke(…) === "ok"`,
//  c'est-à-dire le champ `abgleich` (le `st` du magasin). La porte
//  `zeitbefundRepository.istSetzen` l'accepte depuis toujours et écrit
//  `st` quand il est posé — mais son SEUL appelant, l'écran de la
//  Zeiterfassung, lui passait `abgleich: z.ist ? z.ist.abgleich : null`.
//  À la première saisie `z.ist` est nul, donc `null` ; aux suivantes il
//  recopiait une valeur que personne n'avait jamais posée. Aucun écrivain
//  n'a jamais écrit « ok ».
//
//  CE QUE CELA CASSAIT, ET QUE PROPRIETAIRE A VU : la marque « geplant » ne
//  tombait JAMAIS, donc AUCUN Leistungsnachweis ne pouvait partir au
//  donneur d'ordre, quoi qu'on change. Changer le statut d'une Schicht n'y
//  faisait rien, et c'est normal : le statut n'entre pas dans ce calcul.
//  L'app portait déjà la phrase « Ist-Zeit erfasst, aber nicht freigegeben
//  — der Nachweis nimmt die Planzeit » : l'état était prévu, le geste qui
//  en sort ne l'était pas. La règle était juste, rien ne l'appelait.
//
//  QUI LIBÈRE, décision de Proprietaire du 02.10 : « le zeiterfassung est posé
//  par le LN manager et le Lohnmanager. L admin, Geschäftsführer. » La
//  liste est donc celle du décompte PLUS le LN-Management, et elle est
//  DÉRIVÉE d'elle au lieu d'être retapée : un quatrième nom écrit à la main
//  ici s'écarterait le jour où l'autre liste bouge.
//
//  POURQUOI UNE LISTE À PART, et non `ABRECHNUNG_ROLLEN` élargie : décompter
//  est un acte de paie, libérer une heure est un acte du Nachweis. Le
//  LN-Management doit le second sans recevoir le premier.
// ============================================================
export const IST_FREIGABE_ROLLEN = Object.freeze([...ABRECHNUNG_ROLLEN, "lnb"]);

export const IST_FREIGABE_FALSCHE_ROLLE =
  "Nur die Lohnbuchhaltung, das LN-Management, die Geschäftsführung und der Administrator geben eine Ist-Zeit frei.";

/** Ce qui empêche ce profil de libérer une Ist-Zeit — "" quand il le peut. */
export function istFreigabeRolleFehler(rolle) {
  return rechtOderStandard("sonder.ist_freigabe", clean(rolle).toLowerCase(), IST_FREIGABE_ROLLEN)
    ? "" : IST_FREIGABE_FALSCHE_ROLLE;
}

/** Ce qui empêche de poser le « gesehen » — "" quand ce profil le peut. */
export function blickRolleFehler(rolle) {
  return rechtOderStandard("sonder.korrektur_gesehen", clean(rolle).toLowerCase(), BLICK_ROLLEN)
    ? "" : "Dieses Profil kann eine Korrektur nicht als gesehen markieren";
}

// ------------------------------------------------------------
//  ③ LES MINUTES, LUES SANS JAMAIS ÊTRE DEVINÉES.
//
//  `null` n'est pas zéro, et "" n'est pas zéro non plus. Un champ vide veut
//  dire « le Lohn-Manager n'a pas encore dit », un zéro veut dire « il retire
//  toutes les heures » — et la clause 223 lui en donne le droit. Les deux ne
//  se confondent jamais : c'est la moitié de cette fonction.
//
//  21.10.2026 · SOLL-X18-DST — CE PLAFOND N'EST PAS HAUSSÉ, IL EST CALCULÉ.
//
//  Décision de Proprietaire (CONSIGNES-SIM5.md §0 bis) : « la nuit du 25.10
//  compte le temps réellement écoulé, pour le repos et la paie ».
//
//  CE QUE LE PLAFOND PROTÈGE, et qui ne bouge pas d'un cran : une saisie
//  absurde (9999), un négatif, un non-entier, un champ d'espaces. Un jour
//  décompté ne peut pas dépasser la journée. Ce n'est PAS une digue de
//  banc — c'est une borne de DOMAINE, et elle reste.
//
//  CE QUI ÉTAIT FAUX : la journée ne dure pas toujours 1440 minutes. Le
//  dimanche 25.10.2026 en dure 1500, et la maison le sait déjà ailleurs
//  (Wortlaut 455, lib/lohn.js, nomme ce jour-là comme jour de 25 h). Un
//  service réellement de 25 h ce jour-là était rejeté — et pas avec un
//  refus visible : `minutenZahl` rendait `null`, c'est-à-dire « le
//  Lohn-Manager n'a pas encore dit ». Un chiffre saisi devenait une
//  absence de décision, en silence. C'est la moitié de cette fonction qui
//  se cassait.
//
//  LE PLUS PETIT CHANGEMENT COHÉRENT : le plafond suit la longueur RÉELLE
//  du jour (`minutenSeitBasis(datum, 1, 0)`), jamais une constante haussée.
//  LA PREUVE QUE CE N'EST PAS UNE HAUSSE : il DESCEND à 1380 le
//  29.03.2026, où la journée ne dure que 23 h. Un plafond qu'on hausse pour
//  faire passer un rouge ne descend jamais. Et `datum` est FACULTATIF :
//  sans jour lisible, `MINUTEN_MAX` tient, intact.
// ------------------------------------------------------------
export const MINUTEN_MAX = 1440;

/** Le plafond d'UN jour : sa longueur réelle, `MINUTEN_MAX` s'il est inconnu.
 *  Fin octobre 1500, fin mars 1380, tous les autres jours 1440. */
export function tagesMinutenMax(datum) {
  const m = datum ? minutenSeitBasis(datum, 1, 0) : null;
  return (m != null && m > 0) ? m : MINUTEN_MAX;
}

export function minutenZahl(v, datum = null) {
  // 16.10.2026 (BUGS-947 S205-5) — UN CHAMP D'ESPACES N'EST PAS UN ZERO.
  // `Number(" ")` et `Number("\t")` valent 0 : un champ qu'on croit vide
  // rendait donc 0, et `abrechnungFehler` ne refusait que la chaine
  // EXACTEMENT vide. « Zero minute » et « pas decide » sont deux choses que
  // cette fonction separe sur toute sa longueur — « enlever toutes les
  // heures » est un droit de la clause 223, pas un champ qu'on a laisse.
  if (v == null || String(v).trim() === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  if (!Number.isFinite(n)) return null;
  if (!Number.isInteger(n)) return null;
  if (n < 0 || n > tagesMinutenMax(datum)) return null;
  return n;
}

/** Ce qui empêche d'écrire un décompte — "" quand il est recevable.
 *  La garde du MOIS CLOS n'est pas ici : elle vit dans `korrekturPruefen`
 *  (durchfuehrung/abschluss.js) et la porte l'appelle. Deux verrous pour une
 *  seule serrure finissent toujours par se contredire. */
export function abrechnungFehler({ kategorie = "", text = "", minuten = null,
  datum = null } = {}) {
  const k = clean(kategorie);
  if (!k) return ABRECHNUNG_OHNE_KATEGORIE;
  if (!ABRECHNUNG_KATEGORIE_IDS.includes(k)) return ABRECHNUNG_KATEGORIE_UNBEKANNT;
  if (!clean(text)) return ABRECHNUNG_OHNE_TEXT;
  if (minuten == null || minuten === "") return ABRECHNUNG_OHNE_MINUTEN;
  if (minutenZahl(minuten, datum) == null) return ABRECHNUNG_MINUTEN_UNGUELTIG;
  return "";
}

// ------------------------------------------------------------
//  ④ LA PROPOSITION DU SYSTÈME.
//
//  Trois réponses possibles, et la troisième est la plus importante :
//   · `ist`  — quelqu'un a saisi des heures réelles et le relevé est tranché ;
//   · `plan` — personne n'a saisi, mais la Schicht a des heures planifiées ;
//   · rien   — ni l'un ni l'autre : `minuten: null`, `herkunft: null`. C'est
//     le cas du motif « Einsatz nicht erfasst », et répondre « 0 minute »
//     serait montrer un inconnu comme un fait ([[ein-unbekanntes-als-tatsache-zeigen]]).
//
//  LA RÈGLE N'EST PAS RÉÉCRITE ICI. Quand un relevé remplace le plan, c'est
//  `istEinsatz` (lib/lohn.js) qui le décide depuis toujours : relevé TRANCHÉ
//  (`abgleich === "ok"`), deux bornes, et une durée nette strictement
//  positive. La même condition, écrite deux fois, aurait fini par payer sur
//  une valeur que l'écran n'affiche pas. Les minutes viennent de `netMinutes`,
//  seule autorité de la maison sur la durée d'une plage.
// ------------------------------------------------------------
export const IST_MARKE_OK = "ok";

/** La marque de tranchage, sous ses deux graphies. `abgleich` dans la branche
 *  d'un Zeitbefund, `st` dans la case brute : le même champ, renommé pour ne
 *  pas se confondre avec le `status` du plan (lib/lohn.js l. 586). */
const istMarke = (r) => clean(r && r.abgleich != null ? r.abgleich : (r ? r.st : ""));

/** R3.3 — LA MARQUE QU'UN ENREGISTREMENT D'IST GARDE. Des heures CHANGÉES ne
 *  sont plus celles qu'on a libérées : la marque « ok » tombe, et l'écran le
 *  disait déjà (« Erst die geänderte Ist-Zeit speichern, dann freigeben »).
 *  Sans cela, un profil qui n'a pas le droit de libérer changeait 07–15 en
 *  07–19 et la paie (`istEinsatz`) payait les quatre heures de plus. */
export function abgleichBeimSpeichern(ist, von, bis, plan = null) {
  // 06.11.2026 · ZF-04 — des heures NOUVELLES partaient sans marque (`null`) : ni « ok », ni « offen ».
  // La clôture du Lohn ne compte que « offen », aucune cloche ne partait : l'Ist du Sakra 07–19 pour un
  // plan 07–15 n'était jamais tranché. Des heures nouvelles qui s'écartent du plan (ou dont le plan est
  // inconnu) sont désormais « offen » : à l'Einsatzleitung de les trancher. Égales au plan : rien à trancher.
  const v = clean(von), b = clean(bis);
  const gleich = !!ist && gleicheUhrzeit(v, ist.von) && gleicheUhrzeit(b, ist.bis);   // F11a : en minutes
  if (gleich && ist.abgleich != null) return ist.abgleich;
  if (!v || !b) return gleich ? (ist.abgleich ?? null) : null;
  if (plan && gleicheUhrzeit(v, plan.von) && gleicheUhrzeit(b, plan.bis)) return null;   // F11a : Plan « 7:00 » = Ist « 07:00 »
  return IST_MARKE_OFFEN;
}
export const IST_MARKE_OFFEN = "offen";

/** R3.3 · F5 — LA MARQUE APRÈS UNE CORRECTION D'HEURE SUR LA PRÄSENZ-KONTROLLE
 *  (Durchführung). L'écran posait `st: "ok"` à toute heure corrigée, donc la
 *  libérait pour la paie sans le droit `sonder.ist_freigabe`. Désormais : un
 *  profil qui libère pose « ok » ; les autres gardent la marque d'avant tant
 *  que les heures n'ont pas bougé, et la perdent dès qu'elles bougent. */
export function istMarkeNachKorrektur({ rolle, vorher = null, von, bis, plan = null } = {}) {
  if (istFreigabeRolleFehler(rolle) === "") return IST_MARKE_OK;
  const alt = vorher || {};
  const gleich = gleicheUhrzeit(von, alt.von) && gleicheUhrzeit(bis, alt.bis);   // F11a : en minutes
  if (gleich && clean(alt.st)) return clean(alt.st);
  // 06.11.2026 · ZF-04 (contre-épreuve C 06b860a06) — la SECONDE porte d'écriture de l'Ist suit la règle de
  // `abgleichBeimSpeichern` : des heures ≠ plan (ou plan inconnu) d'un profil sans Freigabe sont « offen ».
  const v = clean(von), b = clean(bis);
  if (!v || !b) return null;
  if (plan && gleicheUhrzeit(v, plan.von) && gleicheUhrzeit(b, plan.bis)) return null;   // F11a
  return IST_MARKE_OFFEN;
}

/** Les minutes de l'Ist comme la paie les compte (lib/lohn.js#istEinsatz) : la pause du poste (« P0 », « ohne Pause ») et la
 *  pause déclarée comprises. `ohnePoste` : l'ancien calcul de l'écran, pour reconnaître un Vorschlag déjà enregistré. */
function istMinutenVon(zb, ohnePoste = false) {
  const tag = clean(zb.tag) || null, p = zb.plan || {};
  return netMinutes(zb.ist.von, zb.ist.bis, istTagVon(zb) || tag, ohnePoste ? undefined
    : lohnPauseQuelle(p.uhrzeit, { an: schalterAn(LOHN_PAUSE_DEKLARIERT_SCHALTER), istRec: zb.ist, funktion: p.funktion, datum: tag }));
}
export function vorschlagVon(zb) {
  const leer = { minuten: null, herkunft: null, von: null, bis: null };
  if (!zb) return leer;
  // SOLL-X18-DST — le jour de la Schicht va à `netMinutes` (3e argument
  // facultatif, posé par O2) : la nuit du changement d'heure se compte alors
  // en minutes réellement écoulées. Sans `tag`, la lecture d'avant tient.
  const tag = clean(zb.tag) || null;
  const ist = zb.ist || null;
  if (ist && istMarke(ist) === IST_MARKE_OK && clean(ist.von) && clean(ist.bis)) {
    const n = istMinutenVon(zb);   // audit 11.11 : au jour VÉCU de l'Ist, comme la paie (istEinsatz, ZF-01) — plan 22–06 le 24.10, Ist 00:30–06:30 : 390 min, pas 360
    if (n > 0) {
      return { minuten: n, herkunft: "ist",
        von: clean(ist.von), bis: clean(ist.bis) };
    }
  }
  const plan = zb.plan || null;
  const planMin = plan ? minutenZahl(plan.netto, tag) : null;
  if (plan && planMin != null && planMin > 0) {
    return { minuten: planMin, herkunft: "plan",
      von: clean(plan.von) || null, bis: clean(plan.bis) || null };
  }
  return leer;
}

// ------------------------------------------------------------
//  ⑤ L'ÉCART, EN MINUTES ET EN EUROS.
//
//  QUATRE ÉTATS, ET AUCUN NE SE REPLIE SUR UN AUTRE :
//   · un écart mesuré (les deux valeurs sont là) ;
//   · un décompte SANS proposition : l'écart vaut le décompte entier, et
//     `vorschlagFehlt` le dit — le système ne savait rien de cette journée ;
//   · pas de décompte du tout : `null`, il n'y a rien à comparer ;
//   · un taux inconnu : les minutes se disent, les euros valent `null` et
//     l'écran écrit « unbekannt ». Jamais « 0,00 € », qui se lirait
//     « ça ne coûte rien » ([[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]]).
//
//  LES EUROS SE COMPTENT EN CENTIMES ENTIERS, arrondis UNE seule fois, à la
//  fin (invariant MONEY). Un arrondi par ligne puis une somme donnerait deux
//  totaux différents selon l'ordre des lignes.
// ------------------------------------------------------------
export function abweichungVon({ vorschlagMinuten = null, abrechnungMinuten = null,
  satzCentProStunde = null, datum = null } = {}) {   // audit 11.11 : `datum` — le plafond du JOUR (1500 le 25.10), comme à la porte ; sans lui un décompte de 1441–1500 min n'avait AUCUN écart
  const abr = minutenZahl(abrechnungMinuten, datum);
  if (abr == null) return null;
  const vor = minutenZahl(vorschlagMinuten, datum);
  const satz = (typeof satzCentProStunde === "number" && Number.isFinite(satzCentProStunde)
    && satzCentProStunde >= 0) ? satzCentProStunde : null;
  const minuten = abr - (vor == null ? 0 : vor);
  return {
    minuten,
    vorschlagFehlt: vor == null,
    richtung: minuten > 0 ? "mehr" : (minuten < 0 ? "weniger" : "gleich"),
    satzBekannt: satz != null,
    // 16.10.2026 (BUGS-947 S205-6) — L'ARRONDI SYMETRIQUE. `Math.round`
    // arrondit le demi vers +infini : -1,5 rend -1 et +1,5 rend +2. Un ecart
    // negatif qui tombe pile sur un demi-cent valait donc un cent de moins
    // que le positif de meme taille — la maison ne rend pas deux reponses
    // differentes a la meme question selon son signe.
    euroCent: satz == null ? null
      : Math.sign(minuten * satz) * Math.round(Math.abs((minuten * satz) / 60)),
  };
}

// ------------------------------------------------------------
//  ⑥ LE DÉCOMPTE D'UN ZEITBEFUND — LE DERNIER QUI TIENNE.
//
//  La liste est APPEND-ONLY (garde n°158) : une reprise n'efface pas, elle
//  marque. Le décompte en vigueur est donc le dernier de la liste qui ne soit
//  pas repris. La version, elle, compte TOUTES les entrées de décompte, y
//  compris les reprises : c'est un numéro d'ordre, pas un solde.
// ------------------------------------------------------------
export const ABRECHNUNG_ART = "abrechnung";

/** L'art d'une entrée de `korrekturen`. Les entrées d'avant l'update 16 n'ont
 *  pas de champ `art` : elles sont des notes, et le rester est la seule
 *  lecture juste ([[un-inconnu-montre-comme-un-fait]] par l'absurde). */
export const artVon = (k) => (k && k.art === ABRECHNUNG_ART) ? ABRECHNUNG_ART : "notiz";

export const istZurueckgenommen = (k) => !!(k && k.zurueckgenommen);

/** Toutes les entrées de décompte d'une liste de corrections, dans l'ordre. */
export function abrechnungsEintraege(korrekturen) {
  if (!Array.isArray(korrekturen)) return [];
  return korrekturen.filter((k) => artVon(k) === ABRECHNUNG_ART);
}

/** Le décompte EN VIGUEUR — `null` quand il n'y en a pas, ou quand le dernier
 *  a été repris et qu'aucun autre ne le précède. */
export function letzteAbrechnung(korrekturen) {
  const liste = abrechnungsEintraege(korrekturen).filter((k) => !istZurueckgenommen(k));
  return liste.length ? liste[liste.length - 1] : null;
}

/** Le décompte d'un Zeitbefund, prêt pour les lecteurs de la paie — `null`
 *  quand le Lohn-Manager n'a rien décompté sur cette journée. */
export function abrechnungVon(zb) {
  const e = letzteAbrechnung(zb && zb.korrekturen);
  if (!e) return null;
  // SOLL-X18-DST — le MÊME plafond qu'à l'écriture. Sans ce jour, un décompte
  // de 1500 minutes posé le 25.10 se relirait `null`, c'est-à-dire « pas
  // décidé » : la porte l'aurait accepté et le lecteur l'aurait perdu.
  const tag = clean(zb && zb.tag) || null;
  return {
    id: e.id || null,
    minuten: minutenZahl(e.minuten, tag), ...(clean(e.maId) ? { maId: clean(e.maId) } : {}),   // zeitbefund:abrechnung_homonym_1224
    kategorie: clean(e.kategorie) || null,
    label: abrechnungKategorieLabel(e.kategorie) || null,
    text: clean(e.text) || null,
    beleg: e.beleg || null, ...(clean(e.mindestGrund) ? { mindestGrund: clean(e.mindestGrund) } : {}),   // 09.11.2026 · LN-OPTIMIERUNG ⑨
    akteur: clean(e.akteur) || null,
    rolle: clean(e.rolle) || null,
    ts: clean(e.ts) || null,
    version: Number.isInteger(e.version) ? e.version : null,
    vorschlagMinuten: minutenZahl(e.vorschlagMinuten, tag),
    satzCentProStunde: (typeof e.satzCentProStunde === "number"
      && Number.isFinite(e.satzCentProStunde)) ? e.satzCentProStunde : null,
    gesehenVon: e.gesehenVon && typeof e.gesehenVon === "object" ? e.gesehenVon : null,
    // Décision 40 : la marque du Nachtrag voyage avec le décompte, jusqu'à la
    // paie (`lib/lohn.js#istEinsatz` → agrégat → exports). `null` = décompte
    // ordinaire, posé quand le mois était ouvert.
    nachtrag: istNachtrag(e)
      ? { grund: clean(e.nachtrag.grund) || null, von: clean(e.nachtrag.von) || null,
        ts: clean(e.nachtrag.ts) || null, monat: clean(e.nachtrag.monat) || null }
      : null,
  };
}

// ------------------------------------------------------------
//  ⑦ LA DOUBLE VALEUR, TELLE QUE L'ÉCRAN LA MONTRE.
//
//  Une seule fonction rend les deux colonnes et l'écart, pour que la grille,
//  le Nachweis et le banc lisent exactement la même chose. L'écran ne
//  recalcule rien : il met en page.
// ------------------------------------------------------------
export function doppelwert(zb, { satzCentProStunde = null } = {}) {
  const vorschlag = vorschlagVon(zb);
  const abrechnung = abrechnungVon(zb);
  // Le taux de l'entrée fait foi sur celui d'aujourd'hui : un décompte écrit
  // hier a chiffré son écart avec le taux d'hier, et le réévaluer au taux du
  // jour réécrirait l'histoire ([[migrations-le-registre-ment]], même famille).
  const satz = (abrechnung && abrechnung.satzCentProStunde != null)
    ? abrechnung.satzCentProStunde
    : ((typeof satzCentProStunde === "number" && Number.isFinite(satzCentProStunde))
      ? satzCentProStunde : null);
  // La proposition COMPARÉE est celle enregistrée au moment du décompte quand
  // elle existe : sinon un relevé saisi après coup ferait bouger un écart déjà
  // expliqué, et le texte du Lohn-Manager ne collerait plus à son nombre.
  const vergleich = (abrechnung && abrechnung.vorschlagMinuten != null)
    ? abrechnung.vorschlagMinuten : vorschlag.minuten;
  return {
    vorschlag,
    abrechnung,
    massgeblich: abrechnung && abrechnung.minuten != null
      ? { minuten: abrechnung.minuten, quelle: "abrechnung" }
      : { minuten: vorschlag.minuten, quelle: vorschlag.herkunft },
    abweichung: abrechnung
      ? abweichungVon({ vorschlagMinuten: vergleich, datum: clean(zb && zb.tag) || null,
        abrechnungMinuten: abrechnung.minuten, satzCentProStunde: satz })
      : null,
    blick: abrechnung ? blickStand(abrechnung) : null,
    // 06.11.2026 · ZF-03 — la proposition a BOUGÉ depuis le décompte (Ist corrigé après coup) :
    // la paie reste au décompte (222), mais l'écart comparé à la proposition enregistrée restait 0
    // et rien ne le disait. Le drapeau le dit ; `vorschlagSeitAbrechnung` donne les minutes.
    vorschlagGeaendert: vorschlagSeitAbrechnungVon(abrechnung, vorschlag, zb) !== 0,
    vorschlagSeitAbrechnung: vorschlagSeitAbrechnungVon(abrechnung, vorschlag, zb),
  };
}
const vorschlagSeitAbrechnungVon = (abrechnung, vorschlag, zb) =>
  (abrechnung && abrechnung.vorschlagMinuten != null && vorschlag && Number.isFinite(vorschlag.minuten)
    && !(vorschlag.herkunft === "ist" && abrechnung.vorschlagMinuten === istMinutenVon(zb, true)))   // enregistré avec l'ancien calcul : l'Ist n'a pas bougé
    ? vorschlag.minuten - abrechnung.vorschlagMinuten : 0;

// ------------------------------------------------------------
//  ⑧ LES TROIS REGARDS.
//
//  « sous l'oeil attentif du geschaftfuhrer , teamleiter et l admin » (222).
//  Chacun des trois marque le SIEN : un « gesehen » unique, écrasé par le
//  suivant, ferait passer trois lectures pour une seule, et la clôture ne
//  saurait plus qui manque. Ce regard NE BLOQUE PAS la paie — il la rend
//  visible, dit le concept ; la fonction rend donc un état, jamais un refus.
// ------------------------------------------------------------
export function blickStand(eintrag) {
  const g = (eintrag && eintrag.gesehenVon && typeof eintrag.gesehenVon === "object")
    ? eintrag.gesehenVon : null;
  const gesehen = [], offen = [];
  for (const r of BLICK_ROLLEN) {
    const v = g ? g[r] : null;
    if (v && (clean(v.von) || clean(v.ts))) {
      gesehen.push({ rolle: r, von: clean(v.von) || null, ts: clean(v.ts) || null,
        kommentar: clean(v.kommentar) || null });
    } else offen.push(r);
  }
  return { gesehen, offen, vollstaendig: offen.length === 0 };
}

// ------------------------------------------------------------
//  ⑧ bis · LES SEMAINES QUI PORTENT UN DÉCOMPTE — 30.09.2026, mission I1.
//
//  POURQUOI CETTE FONCTION EXISTE. `ungeseheneAbrechnungen` et
//  `entscheidungsQuelleAbrechnung` lisent des ZEITBEFUNDE COMPOSÉS
//  (`zeitbefundAus`), parce qu'un écart se dit avec la personne, le chantier
//  et la proposition du système à côté — le sidecar seul n'a ni l'un ni
//  l'autre. Or composer TOUTES les semaines du plan pour trouver les deux ou
//  trois journées décomptées ferait payer à chaque rendu un travail dont on
//  sait d'avance qu'il ne rendra rien ([[tout-en-fonction-de-la-ram]]).
//
//  Le sidecar SAIT déjà où regarder : chaque entrée porte son `ort.weekTag`.
//  Cette fonction rend donc les semaines à composer, et elles seules.
//
//  `null` ENTRE, `null` SORT. Un sidecar non lu n'est pas un sidecar vide :
//  rendre `[]` ferait écrire « aucun décompte » à qui n'a rien regardé
//  ([[ein-unbekanntes-als-tatsache-zeigen]]). Une entrée REPRISE ne compte
//  plus (`letzteAbrechnung` l'écarte) : sa semaine sort de la liste dès que
//  plus rien n'y est décompté.
// ------------------------------------------------------------
export function wochenMitAbrechnung(zusatz) {
  if (zusatz == null) return null;
  const werte = Array.isArray(zusatz) ? zusatz : Object.values(zusatz);
  const tags = [];
  for (const z of werte) {
    if (!z || !letzteAbrechnung(z.korrekturen)) continue;
    const tag = clean(z.ort && z.ort.weekTag);
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags;
}

// ------------------------------------------------------------
//  ⑨ CE QUE LA CLÔTURE DOIT LISTER, ET CE QUE LA FILE DOIT PORTER.
//
//  Le concept : « la clôture du mois liste les écarts non vus ». Une même
//  fonction sert les deux, pour qu'un écart compté à la clôture soit le même
//  que celui qui apparaît dans la file (F5). `null` entre, `null` sort : une
//  liste non lue n'est pas une liste vide.
// ------------------------------------------------------------
export function ungeseheneAbrechnungen(zeitbefunde, { monat = "" } = {}) {
  if (zeitbefunde == null) return null;
  const m = String(monat || "").slice(0, 7);
  const out = [];
  for (const zb of zeitbefunde) {
    if (!zb || !zb.id) continue;
    if (m && String(zb.tag || "").slice(0, 7) !== m) continue;
    const a = abrechnungVon(zb);
    if (!a) continue;
    const stand = blickStand(a);
    const d = doppelwert(zb);
    // ZF-03 : un décompte vu par les trois regards REDEVIENT à voir quand l'Ist a été corrigé APRÈS lui
    // (provenance de l'Ist plus récente que le décompte) et que la proposition a bougé depuis —
    // jusqu'à ce que le Lohn-Manager décompte à nouveau.
    const istWann = zb.ist && zb.ist.quelle && zb.ist.quelle.wann;
    const istNachAbrechnung = d.vorschlagGeaendert && !!istWann && !!a.ts && String(istWann) > String(a.ts);
    if (stand.vollstaendig && !istNachAbrechnung) continue;
    out.push({
      id: zb.id,
      abrechnungId: a.id,
      sid: zb.sid || null,
      tag: zb.tag || null,
      person: { name: clean(zb.person && zb.person.name) || "",
        maId: (zb.person && zb.person.maId) || null },
      baustelle: clean(zb.plan && zb.plan.baustelle) || null,
      kategorie: a.kategorie,
      label: a.label,
      text: a.text,
      abweichung: d.abweichung,
      vorschlagGeaendert: d.vorschlagGeaendert,
      istNachAbrechnung,
      vorschlagSeitAbrechnung: d.vorschlagSeitAbrechnung,
      offen: stand.offen,
      gesehen: stand.gesehen,
    });
  }
  return out;
}

/**
 *  LA SOURCE DE LA FILE UNIQUE (F5, règle `lohn_abrechnung_ungesehen`).
 *
 *  Elle rend la forme que `objektLesen` (lib/entscheidungen.js) sait lire, et
 *  pas une autre : `title` porte la PERSONNE, parce que la file lit ses noms
 *  dans l'ordre `title`, `baustelle`, `name` — un chantier posé sans `title`
 *  se serait affiché à la place de l'homme dont on parle. `sid` et `tag`
 *  donnent à la file son identité stable et son urgence.
 *
 *  `null` entre, `null` sort : une liste non lue vaut « nicht gemessen », et
 *  la file l'écrit ainsi plutôt que d'annoncer « aucun écart ».
 */
export function entscheidungsQuelleAbrechnung(zeitbefunde, { rolle = "" } = {}) {   // Z4 24.12 : wer schon hingesehen hat, bekommt die Zeile nicht mehr ; für die anderen bleibt sie
  const liste = ungeseheneAbrechnungen(zeitbefunde), ich = clean(rolle).toLowerCase();
  if (liste == null) return null;
  return liste.filter((x) => x.istNachAbrechnung || !BLICK_ROLLEN.includes(ich) || x.offen.includes(ich)).map((x) => ({
    title: x.person.name,
    baustelle: x.baustelle || "",
    sid: x.sid || "",
    id: x.id,
    tag: x.tag || "",
    person: x.person.name,
    grund: x.text || "",
  }));
}

// ------------------------------------------------------------
//  02.10.2026 · CONCEPT SMART v1, §5 (Wortlaut 368 ; 268, 290, 340) — LA LIGNE DU
//  COMPAS QUE LE LOHN N AVAIT PAS.
//
//  « Écart d heures réel à examiner lorsqu il existe, avec ses justificatifs. »
//
//  CE QU EST UN ÉCART RÉEL, ET CE QUI N EN EST PAS UN. La maison tranche déjà :
//  une heure saisie dans la tolérance passe seule en « ok » (`saveIst`,
//  App.jsx) ; au-delà, elle reste « offen » jusqu à ce que l Einsatzleitung la
//  confirme. Un écart RÉEL est donc une heure TRANCHÉE (`abgleich === "ok"`)
//  qui s écarte du plan de PLUS que la tolérance des Stammdaten : elle entre
//  au Lohn, et c est lui qui doit la regarder. Une heure encore « offen »
//  n est pas à lui, elle est à l Einsatzleitung ; une heure dans la tolérance
//  n est pas un écart.
//
//  LE FAIT SE FERME PAR LE DÉCOMPTE. Quand le Lohn a posé son décompte
//  (`abrechnungVon`), l écart est examiné, et c est la règle d à côté,
//  `lohn_abrechnung_ungesehen`, qui le porte aux trois regards. Aucun clic
//  ne ferme celui-ci.
//
//  `null` entre, `null` sort ; une tolérance illisible rend `null` aussi :
//  on ne compte pas un écart contre un seuil que l on ne connaît pas.
// ------------------------------------------------------------
export function istAbweichungFuerLohn(zeitbefunde, { toleranz = null } = {}) {
  if (zeitbefunde == null) return null;
  const tol = minutenZahl(toleranz);
  if (tol == null) return null;
  const out = [];
  for (const zb of zeitbefunde) {
    if (!zb || !zb.id) continue;
    const ist = zb.ist || null;
    if (!ist || istMarke(ist) !== IST_MARKE_OK || !clean(ist.von) || !clean(ist.bis)) continue;
    // SOLL-X18-DST — le jour de la Schicht, quand il est là.
    const tag = clean(zb.tag) || null;
    const istMin = istMinutenVon(zb);   // audit 11.11 : idem, le jour vécu
    const planMin = minutenZahl(zb.plan && zb.plan.netto != null ? zb.plan.netto : ist.planNetto, tag);
    if (!(istMin > 0) || planMin == null) continue;
    const d = istMin - planMin;
    if (Math.abs(d) <= tol) continue;
    if (abrechnungVon(zb)) continue;
    const name = clean(zb.person && zb.person.name) || "";
    out.push({
      title: name,
      baustelle: clean(zb.plan && zb.plan.baustelle) || "",
      sid: zb.sid || "",
      id: "ist_abweichung_" + zb.id,
      tag: zb.tag || "",
      person: name,
      // Le sens de l écart choisit la phrase (`textJeStand`) ; les minutes
      // vivent dans le Zeitbefund, pas dans une phrase.
      stand: d > 0 ? "mehr" : "weniger",
      minuten: d,
      grund: "",
    });
  }
  return out;
}

// ------------------------------------------------------------
//  ⑩ LE POINT DE LECTURE UNIQUE — CE QUE LA PAIE REÇOIT.
//
//  Z3 a fait passer tous les lecteurs d'heures par `befundKarte#istFuer`
//  (leser.js). C'est donc LÀ, et à un seul endroit, que le décompte prend la
//  main : Lohn, Lohn-Monat, Nachweis, la feuille LNW et les exports lisent la
//  même réponse, et aucun d'eux n'a à connaître l'update 16.
//
//  LA PROPOSITION N'EST PAS RÉÉCRITE : elle part sous `vorschlag`, intacte,
//  `null` compris. Le squelette fabriqué quand rien n'a été saisi ne porte
//  QUE des champs vides — aucun 0, aucune heure inventée — et il n'existe que
//  parce qu'un décompte existe.
// ------------------------------------------------------------
export function istMitAbrechnung(ist, abrechnung) {
  if (!abrechnung || abrechnung.minuten == null) return ist;
  // La MÊME forme que `istBrancheVon` (adapter.js l. 77), champ pour champ,
  // et tous vides : un lecteur qui reçoit parfois une forme courte finit par
  // lire un champ absent comme une absence de fait (le n°450).
  const basis = ist ? { ...ist } : {
    von: null, bis: null, pause: null, abgleich: null,
    planNetto: null, ts: null, quelle: null,
  };
  basis.vorschlag = ist;
  basis.abrechnung = abrechnung;
  return basis;
}

// ------------------------------------------------------------
//  AUDIT DU DOMAINE, 11.11.2026 — LES MINUTES D'UN DÉCOMPTE AU JOUR DU
//  CHANGEMENT D'HEURE (SOLL-X18-DST, suite). Le plafond suit le jour depuis le
//  21.10 à la PORTE ; deux endroits de l'écran le lisaient encore sans jour.
// ------------------------------------------------------------
/** Les minutes saisies sur une ligne, jugées AU JOUR de cette ligne — la même
 *  règle que la porte. L'écran appelait `minutenZahl(minuten)` sans jour : le
 *  25.10 (1500 min), 1441 à 1500 passaient le formulaire, repartaient `null`
 *  et la porte répondait « Ohne abgerechnete Minuten ». */
export const minutenAmTag = (v, zeile) => minutenZahl(v, (zeile && zeile.tag) || null);

/** Le texte d'un refus de minutes avec la borne RÉELLE du jour (1500 le 25.10,
 *  1380 le 29.03). Le texte arrive DÉJÀ traduit : seul le nombre change. */
export function minutenGrenzeText(text, datum = null) {
  const max = tagesMinutenMax(datum);
  const t = String(text || "");
  return max === MINUTEN_MAX ? t : t.replace(String(MINUTEN_MAX), String(max));
}
