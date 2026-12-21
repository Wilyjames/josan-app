// ============================================================
//  05.09.2026 · DÉCISION 28 (les quatre du 16 h) — LE DÉPÔT DES FICHIERS DE
//  PAIE SORTIS.
//
//  LA DÉCISION, mot pour mot (ENTSCHEIDUNGEN-26-2026-09-05.md, § « Les quatre
//  décisions du 05.09 (16 h) », ligne 28, sur S14) : « Aucun dépôt des
//  fichiers de paie sortis → Construire le dépôt : chaque export s'enregistre
//  comme pièce (mois, type, auteur, horodatage, empreinte) dans le
//  Datencenter ; un second export du même mois remplace le premier et le dit.
//  La cloche compte alors ce que la maison garde, plus ce que le journal a vu
//  partir. »
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/14.fix.json, `offen` ①) : la paie sortait
//  de la maison — DATEV, CSV, PDF, Excel, Nachweis, Verlauf — et RIEN ne
//  restait. Le n°378 avait donné au geste son témoin au Verlauf (« qui, quand,
//  quel fichier »), mais le journal est une bande qui défile : il dit qu'un
//  fichier est parti, jamais QUELS FICHIERS LA MAISON TIENT AUJOURD'HUI pour
//  septembre. Un Steuerberater qui rappelle en novembre — « ce DATEV, c'est
//  bien la version après la correction du 12 ? » — n'avait aucune réponse.
//
//  CE QUE CE MODULE EST, ET CE QU'IL N'EST PAS.
//   · Il garde la PIÈCE, pas les octets. Le fichier part sur le disque de
//     celui qui clique ; l'app ne l'a jamais eu. La pièce porte donc son
//     EMPREINTE (`pruefsumme` ci-dessous) et le dit : `summeQuelle` distingue
//     l'empreinte du CONTENU réel (les CSV, dont le texte passe par cet écran)
//     de celle de la seule DESCRIPTION (PDF/Excel, fabriqués dans la
//     bibliothèque d'export — la maison n'en voit pas un octet). Une empreinte
//     qui prétendrait avoir pesé ce qu'elle n'a pas vu vaudrait moins que rien.
//   · Il ne DÉTRUIT jamais. Un second export du même mois et du même type
//     remplace le premier ; le remplacé passe `archiviert` et reste — même
//     doctrine que l'Aushang et le Bericht au Datencenter (« archivée, jamais
//     détruite »).
//   · Il ne SONNE PAS. La décision 10 tient : « à la clôture du mois
//     seulement ». Ce module ne connaît pas les cloches ; il donne à celle de
//     la clôture le second nombre qui lui manquait (`gehalteneExporte`).
//
//  LE MAGASIN EST À PART (`state:lohnexporte`) et il est SÉRIALISÉ SUR SA
//  PROPRE CLÉ : c'est la leçon du n°250 — deux portes qui écrivent la même clé
//  depuis deux files différentes ne se protègent pas l'une de l'autre.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { dateLabel } from "../../lib/dates.js";
import { logEreignis } from "../../lib/verlauf.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { queryClient } from "../../data/queryClient.js";
import { tt } from "../../i18n.js"; import { schalterAn } from "../../data/backendFlag.js";   // P11 : interrupteur lohn:export_gesamt_csv
import { DATEIEN_BEREICH } from "./repository.js";
// 05.09.2026 · BEFUND LNS-L03 — le dépôt range DEUX paies (décision 29), et
// c'est le module de la pièce qui dit laquelle. La règle est celle de la
// clôture, à la lettre : on l'emprunte aux pures de l'abschluss plutôt que
// d'en écrire une seconde version qui dériverait un jour de la première.
import { exportKanal, EXPORT_KANAELE } from "../abschluss/logic.js";

export const LOHNEXPORT_KEY = "state:lohnexporte";
export const LOHNEXPORT_QK = ["dateien", "lohnexporte"];

/** L'ORIGINE que la décision nomme. Un nom propre de la maison, comme
 *  « DATEV » : il ne se traduit pas, il identifie d'où la pièce vient. */
export const LOHNEXPORT_HERKUNFT = "Lohn-Export";

/** Les six types que la décision énumère. L'ordre est celui de la décision. */
export const EXPORT_TYPEN = ["DATEV", "CSV", "PDF", "Excel", "Nachweis", "Verlauf"];

/** Le cycle de vie d'une pièce du dépôt : celle qui vaut, celle qu'un second
 *  export a remplacée. Rien d'autre — on ne supprime pas ici. */
export const EXPORT_STAND = ["aktuell", "archiviert"];

// ------------------------------------------------------------
//  LA GARDE DE RÔLE — le domaine `dateien`, celui qui existe déjà.
//  Même discipline que ses trois voisines du module (`darfDateien`,
//  repository.js) : l'appelant MUET passe (on ne ferme aucun écran qui
//  marche), on juge celui qui se nomme, et le refus est SILENCIEUX — il
//  n'écrit rien et ne retient AUCUN fichier, qui est de toute façon déjà parti.
// ------------------------------------------------------------
const darfAblegen = (drole, overrides) =>
  !clean(drole) || darfSchreiben(DATEIEN_BEREICH, clean(drole), overrides);

/** 16.10.2026 · BUGS-947 S101-6 — LA SURCHARGE DES STAMMDATEN N'ARRIVAIT
 *  JAMAIS A CETTE PORTE. `darfAblegen` prend bien un second argument, mais
 *  `hinterlegen` l'appelait a UN seul et n'avait aucun parametre pour le
 *  recevoir : un profil dont le droit d'ecrire `dateien` vient UNIQUEMENT
 *  d'une surcharge (`SCHREIB_BEREICHE` surcharge par les Stammdaten,
 *  VT10F-G1-003/004) etait juge sur la matrice STANDARD, refuse, et refuse EN
 *  SILENCE — la doctrine de cette porte est de se taire, donc la piece de paie
 *  ne se deposait pas et personne ne l'apprenait.
 *  Un repository n'a pas de prop : la maison poste donc la surcharge
 *  (`setSchreibRechteAktuell`, roles.js l.1810) et ses portes la LISENT. C'est
 *  la forme exacte de `projekte/repository.js` l.350 — `undefined` veut dire
 *  « prends celle de la maison », une valeur explicite la remplace, et `null`
 *  dit « la matrice standard, et rien d'autre ». */
const ablageRechte = (schreibRechte) =>
  (schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte);

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "lex-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// ------------------------------------------------------------
//  L'EMPREINTE — « une somme simple du contenu suffit — nomme-la ».
//  Elle s'appelle `pruefsumme`, et c'est tout ce qu'elle prétend être : une
//  somme FNV-1a sur 32 bits, suivie de la LONGUEUR du texte. La longueur n'est
//  pas un ornement : deux textes que 32 bits confondraient ne se confondent
//  plus s'ils n'ont pas la même taille, et c'est le cas de figure réel — deux
//  DATEV du même mois qui diffèrent d'une ligne.
//  Ce n'est PAS une signature : elle ne prouve pas qui a écrit, elle répond à
//  une seule question, celle que la décision pose — « le second fichier est-il
//  le même que le premier ? ».
// ------------------------------------------------------------
export function pruefsumme(text) {
  const s = text == null ? "" : String(text);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, "0") + "-" + s.length;
}

// ------------------------------------------------------------
//  LE TYPE — les six noms de la décision, lus sur le couple (art, modul) que
//  les huit portes d'export passent déjà au journal (n°378).
//   · Lohn-Monat                    × csv/datev/pdf/excel → CSV/DATEV/PDF/Excel
//   · Nachweis-Vorlage              × pdf                 → Nachweis
//   · Mitarbeiter-Verlauf (+ Übersicht) × csv/pdf          → Verlauf
//  Le module est lu AVANT l'art : un Nachweis est un Nachweis, qu'il sorte en
//  PDF aujourd'hui ou autrement demain.
//  UNE PORTE INCONNUE NE DISPARAÎT PAS. C'est la leçon du n°378 lui-même — le
//  défaut n'était pas une règle fausse, c'était une porte qu'on n'avait pas
//  pensé à câbler. Un `art` hors des six se range donc sous SON propre nom, en
//  capitales, plutôt que de ne rien laisser derrière lui.
// ------------------------------------------------------------
//  12.11.2026 · FIX-LOHNEXPORT-TYP — LA NEUVIÈME PORTE, « gesamt », TOMBAIT
//  DANS CE REPLI. La décision 42 (01.10.2026, commit 5eb6cf7467) a ajouté au
//  Lohn-Monat un troisième fichier, `exportSpur("gesamt", …)` : les lignes du
//  CSV du mois plus la case « Abgerechnet », sorti par `ladeCsv` — un CSV.
//  Personne ne l'avait câblé ici : il se rangeait sous « GESAMT », un type que
//  la table ne connaît pas (`lohn_exporte_typ`, migration 20260912170000 :
//  DATEV, CSV, PDF, Excel, Nachweis, Verlauf — les six de la décision 28). La
//  reprise (`reprise_lohn_buero_aus_kv`, filtre `typ in (…)`) l'écartait donc
//  SANS UN MOT. Il est désormais ce qu'il est : un CSV du Lohn-Monat. Son art
//  `gesamt` (admise par `lohn_exporte_art_liste`, E9) le distingue du CSV
//  simple dans la CLEF (`exportVariante` ci-dessous) : sortir le Gesamt
//  n'archive pas le CSV du même mois, la décision 42 dit « aucun des deux
//  n'est touché ».
//  Le repli des portes inconnues reste — mais il ne se tait plus : voir
//  `exportTypBekannt` et `hinterlegen`.
// ------------------------------------------------------------
export function exportTyp(art, modul) {
  const a = clean(art).toLowerCase();
  const m = clean(modul).toLowerCase();
  if (m.startsWith("nachweis")) return "Nachweis";
  if (m.startsWith("mitarbeiter-verlauf")) return "Verlauf";
  if (a === "datev") return "DATEV";
  if (a === "csv") return "CSV";
  if (a === "gesamt" && gesamtCsvAn()) return "CSV";   // P11 : AUS = le repli d'avant (« GESAMT »)
  if (a === "excel") return "Excel";
  if (a === "pdf") return "PDF";
  return a ? a.toUpperCase() : "Datei";
}

/** Le type est-il l'un des six que la table `lohn_exporte` accepte
 *  (`lohn_exporte_typ`) ? Un type hors liste se garde au dépôt local, mais
 *  le serveur le refusera : il faut le DIRE, pas le laisser tomber. */
export const exportTypBekannt = (typ) => EXPORT_TYPEN.includes(clean(typ));

/** P11 (train 40) — interrupteur `read_from["lohn:export_gesamt_csv"]`, AUS par défaut.
 *  AUS : exportTyp, la clef et le dépôt d'avant, mot pour mot. EIN : le Gesamt est
 *  un CSV à sa propre clef, et un type hors liste se dit. Fiche : docs/schalter/lohn-export-gesamt-csv.md */
export const LOHNEXPORT_GESAMT_SCHALTER = "lohn:export_gesamt_csv";
function gesamtCsvAn() { try { return schalterAn(LOHNEXPORT_GESAMT_SCHALTER); } catch { return false; } }

/** Les arts qui partagent le type d'une autre mais sont une AUTRE pièce. */
export const EXPORT_VARIANTEN = ["gesamt"];

/** La variante d'une pièce : son art si elle en est une, sinon "". Une pièce
 *  d'avant le 12.11 rangée sous le type « GESAMT » est la même variante : sa
 *  clef se recalcule à la relecture, et le Gesamt suivant la remplace bien. */
export function exportVariante(e = {}) {
  if (!gesamtCsvAn()) return "";   // P11 : AUS = pas de variante, la clef d'avant
  const a = clean((e || {}).art).toLowerCase();
  if (EXPORT_VARIANTEN.includes(a)) return a;
  const t = clean((e || {}).typ).toLowerCase();
  return EXPORT_VARIANTEN.includes(t) ? t : "";
}

/** LE MOIS de la pièce, lu dans le `ref` du n°378 : `monat` (Lohn-Monat),
 *  `zeitraum` (Mitarbeiter-Verlauf), `monate` (la série du Nachweis).
 *  Pour une SÉRIE, c'est son PREMIER mois — celui-là ne bouge pas quand la
 *  série s'allonge, donc la réédition du mois suivant remplace bien la
 *  précédente au lieu d'empiler une pièce de plus.
 *  Une période qui n'est pas un mois (« 2026-W36 », « 2026 ») se garde telle
 *  quelle : on ne lui invente pas un mois qu'elle ne nomme pas. */
export function exportMonat(ref) {
  const r = ref || {};
  for (const k of [r.monat, r.zeitraum, r.monate]) {
    const m = /(\d{4}-\d{2})/.exec(clean(k));
    if (m) return m[1];
  }
  return clean(r.zeitraum) || clean(r.monat) || "";
}

/** L'HOMME que le fichier nomme, ou "" pour un fichier de toute la maison.
 *  `ref.mitarbeiter` porte DEUX choses selon la porte : un NOMBRE au
 *  Lohn-Monat (combien de lignes sont parties) et un NOM au Verlauf comme au
 *  Nachweis. Un compte n'est pas un homme — la distinction se fait ici, une
 *  fois, et pas dans chaque lecteur. */
export const exportMann = (ref) =>
  (typeof (ref || {}).mitarbeiter === "string" ? clean(ref.mitarbeiter) : "");

/** Combien de personnes le fichier emporte, quand la porte le dit. */
export const exportPersonen = (ref) =>
  (Number.isFinite(+(ref || {}).mitarbeiter) && typeof (ref || {}).mitarbeiter === "number"
    ? +ref.mitarbeiter : null);

// ------------------------------------------------------------
//  L'IDENTITÉ D'UNE PIÈCE — ce qu'un second export REMPLACE.
//  La décision dit « le même mois et le même type ». Le troisième terme,
//  l'HOMME, n'est pas une extension : c'est ce qui empêche le dépôt de faire
//  un dégât que la décision ne demande pas. Le Verlauf de Krug et celui de
//  Popescu sont du même mois et du même type ; sans le nom, sortir le second
//  archiverait le premier et l'écran annoncerait « ersetzt die Datei vom … »
//  d'une pièce qui n'a rien à voir. Pour les fichiers de TOUTE la maison
//  (DATEV, CSV, PDF, Excel du Lohn-Monat) le terme est vide : la clé est
//  exactement celle de la décision.
// ------------------------------------------------------------
//  05.09.2026 · BEFUND LNS-L03 — LE QUATRIÈME TERME : LE CANAL.
//  Le même piège que l'HOMME ci-dessus, une porte plus loin, et cette fois sur
//  la paie elle-même. La décision 29 sépare DEUX paies, le chantier et le
//  bureau, et chacune sort son DATEV du même mois. Sans le canal, les deux
//  pièces portaient la même clef et la seconde archivait la première : la
//  maison ne gardait plus qu'un des deux fichiers de paie du mois, et l'écran
//  annonçait un remplacement d'une pièce qui parlait d'une AUTRE paie. La
//  décision dit « aucune fusion, aucun geste lié » : un second export du MÊME
//  canal remplace, un export de l'AUTRE canal ne touche rien.
//  LE CANAL DU CHANTIER NE S'ÉCRIT PAS. C'est le défaut de la maison, celui
//  d'`exportKanal` lui-même : sans module nommé, une pièce est du chantier.
//  Une clef d'hier, écrite quand ce terme n'existait pas, EST donc déjà la
//  clef du chantier d'aujourd'hui — il n'y a aucune migration à écrire. Et une
//  pièce du bureau rangée hier sous la clef commune retrouve la sienne dès
//  qu'on la relit : c'est son MODULE qui la nomme, et il était déjà là.
// ------------------------------------------------------------
/** Le canal d'une pièce : celui qu'elle porte, sinon celui que son module
 *  nomme. Une pièce d'avant la décision 29 n'a pas de champ `kanal` ; son
 *  module, lui, y était déjà. Qui ne nomme ni l'un ni l'autre est du chantier. */
export const exportKanalVon = (e) => clean((e || {}).kanal) || exportKanal(e || {});

export const exportSchluessel = (e = {}) => {
  const kanal = exportKanalVon(e);
  // FIX-LOHNEXPORT-TYP : le Gesamt est un CSV, mais pas LE CSV du mois. Sa
  // variante entre dans la clef ; une clef sans variante reste celle d'hier.
  const variante = exportVariante(e);
  const typ = variante ? exportTyp(variante, e.modul) : clean(e.typ);
  return [clean(e.monat), typ, clean(e.mitarbeiter)].join("|")
    + (variante ? `|${variante}` : "")
    // EXPORT_KANAELE[0] est le chantier — le canal par défaut de la maison.
    + (kanal === EXPORT_KANAELE[0] ? "" : `|${kanal}`);
};

/** La pièce que le geste d'export dépose — PURE, sans horloge ni magasin
 *  (l'horodatage et l'identifiant sont posés par la porte, qui écrit).
 *  `inhalt` : le TEXTE du fichier quand la maison l'a (les trois CSV) ; sinon
 *  `null`, et l'empreinte porte alors sur la description — dite pour telle. */
export function lohnExportEintrag(art, ref, inhalt = null) {
  const r = ref || {};
  const typ = exportTyp(art, r.modul);
  const monat = exportMonat(r);
  const mitarbeiter = exportMann(r);
  // BEFUND LNS-L03 : la pièce PORTE son canal, elle ne le fait pas deviner à
  // chaque lecteur. Il se lit une fois, sur le module que la porte a passé.
  const kanal = exportKanal(r);
  const hatInhalt = typeof inhalt === "string" && inhalt.length > 0;
  return {
    monat, typ, art: clean(art), modul: clean(r.modul), kanal,
    datei: clean(r.datei), mitarbeiter,
    personen: exportPersonen(r),
    ohneFreigabe: Number.isFinite(+r.ohneFreigabe) ? +r.ohneFreigabe : null,
    umfang: clean(r.monate) || clean(r.zeitraum) || clean(r.monat),
    herkunft: LOHNEXPORT_HERKUNFT,
    pruefsumme: pruefsumme(hatInhalt ? inhalt : JSON.stringify(r)),
    summeQuelle: hatInhalt ? "inhalt" : "angabe",
    schluessel: exportSchluessel({ monat, typ, mitarbeiter, kanal, art }),
  };
}

/** Le NOM lisible d'une pièce du dépôt, quand la porte n'a pas donné de nom de
 *  fichier (PDF/Excel passent `datei` ; le Verlauf-CSV, non). */
export const lohnExportName = (e) =>
  clean(e && e.datei) || [clean(e && e.typ) || "Datei", clean(e && e.monat),
    clean(e && e.mitarbeiter)].filter(Boolean).join(" ");

/** LA PHRASE DE LA DÉCISION, celle que l'écran doit dire quand un second
 *  export remplace le premier. La date est celle de la pièce remplacée. Le
 *  texte part en allemand de source et se compose dans la langue du lecteur
 *  à la lecture — jamais figé dans le magasin. */
export function ersetztText(alt) {
  const d = alt && alt.ts ? new Date(alt.ts) : null;
  const tag = d && !isNaN(d.getTime()) ? dateLabel(d) : "";
  return tag ? `${tt("Ersetzt die Datei vom")} ${tag}` : tt("Ersetzt die vorherige Datei");
}

/** Les pièces du dépôt, à plat et dans l'ordre où elles sont arrivées. */
export const lohnExportListe = (S) =>
  (S && Array.isArray(S.items) ? S.items : []).filter(Boolean);

// ------------------------------------------------------------
//  LE SECOND NOMBRE DE LA CLOCHE (décisions 10 et 29).
//  « La cloche compte alors ce que la maison GARDE, plus ce que le journal a
//  vu partir. » Le journal a son compteur depuis la décision 10
//  (`abschluss/repository.js#exportZaehler`) et il compte les DÉPARTS : deux
//  DATEV de septembre y font deux lignes, et c'est juste — deux fichiers sont
//  bien partis. Celui-ci compte ce qui RESTE : après un remplacement, une
//  seule pièce vaut pour septembre. Les deux nombres disent deux faits
//  différents ; aucun ne remplace l'autre.
//  Un mois vide n'est pas une question : on rend 0 sans rien lire, comme
//  `exportZaehler`.
// ------------------------------------------------------------
//  DÉCISION 29 + BEFUND LNS-L02 : `kanal` — « chacune avec son compte ». La
//  clôture du chantier ne compte pas le DATEV du bureau, et réciproquement.
//  Absent, on compte les deux : c'est ce que faisait cette porte avant, et
//  aucun appelant d'hier ne change de réponse.
const istGehalten = (e, m, k) => !!e && e.status !== "archiviert"
  && clean(e.monat) === m && (k == null || exportKanalVon(e) === k);

export function gehalteneExporte(items, monat, kanal = null) {
  const m = clean(monat);
  if (!m) return 0;
  const k = kanal == null ? null : String(kanal);
  return (Array.isArray(items) ? items : []).filter((e) => istGehalten(e, m, k)).length;
}

// ------------------------------------------------------------
//  LE NOMBRE QUE LA CLOCHE DIT (décision 28, BEFUND LNS-L02).
//  « La cloche compte alors ce que la maison GARDE, plus ce que le journal a
//  vu PARTIR. » Deux moitiés, et la cloche n'a qu'une case : il faut donc les
//  RÉUNIR, pas les additionner. Un DATEV déposé au dépôt ET tracé au journal
//  est UN fichier, pas deux ; un DATEV parti avant que le dépôt existe — ou
//  qu'un droit refusé n'a pas laissé ranger — est un fichier tout de même, et
//  la maison ne doit pas l'oublier parce qu'elle ne le tient pas.
//  CE QUI PERMET DE LES RÉUNIR : la pièce et la ligne du journal se nomment
//  par la MÊME clef. La ligne du n°378 porte tout ce qu'il faut pour la
//  composer — son art, son module, son mois, son homme — et c'est justement la
//  clef qui distingue les deux paies depuis LNS-L03. On compte donc des CLEFS
//  distinctes, jamais des lignes : deux exports du même fichier dans la même
//  journée font une seule pièce chez le Steuerberater.
//  `exportZaehler` (abschluss/repository.js) garde son propre compte, celui
//  des DÉPARTS : deux nombres, deux faits, aucun ne remplace l'autre.
// ------------------------------------------------------------
export function glockenDateien(items, verlauf, monat, kanal = null) {
  const m = clean(monat);
  if (!m) return 0;
  const k = kanal == null ? null : String(kanal);
  const klefen = new Set();
  for (const e of (Array.isArray(items) ? items : []))
    if (istGehalten(e, m, k)) klefen.add(exportSchluessel(e));
  for (const e of (Array.isArray(verlauf) ? verlauf : [])) {
    // n°378 : le code s'écrit `export_<art>` ; les lignes d'avant le 03.09
    // portent encore la graphie à espace, et elles comptent tout autant.
    const art = /^export[_ ](.+)$/.exec(clean(e && e.aktion));
    if (!art) continue;
    const r = (e && e.ref) || {};
    const stueck = { monat: exportMonat(r), typ: exportTyp(art[1], r.modul), art: art[1],
      mitarbeiter: exportMann(r), modul: clean(r.modul) };
    if (stueck.monat !== m) continue;
    if (k != null && exportKanalVon(stueck) !== k) continue;
    klefen.add(exportSchluessel(stueck));
  }
  return klefen.size;
}

/** Le détail du même compte, pour un écran qui veut dire les deux moitiés. */
export function exportBilanz(items, monat) {
  const m = clean(monat);
  const alle = (Array.isArray(items) ? items : []).filter((e) => e && clean(e.monat) === m);
  const gehalten = alle.filter((e) => e.status !== "archiviert");
  return { gehalten: m ? gehalten.length : 0, ersetzt: m ? alle.length - gehalten.length : 0,
    typen: [...new Set(gehalten.map((e) => clean(e.typ)).filter(Boolean))].sort() };
}

const _lohnExportRepositoryRoh = {
  /** Toutes les pièces du dépôt — lecture pure, jamais d'exception : un dépôt
   *  illisible ne doit pas empêcher un fichier de sortir ni un mois de se
   *  fermer. */
  async liste() {
    const S = await sGet(LOHNEXPORT_KEY, { items: [] });
    return lohnExportListe(S);
  },

  // ------------------------------------------------------------
  //  DÉPOSER — l'unique porte d'écriture.
  //
  //  Elle fait TROIS choses, dans cet ordre, et jamais une de plus :
  //   ① elle archive ce que cette pièce remplace (même mois, même type, même
  //      homme) — `archiviert`, `ersetztAm`, `ersetztDurch` : rien n'est
  //      détruit, la pièce d'hier reste consultable et sait par quoi elle a
  //      été remplacée ;
  //   ② elle écrit la pièce neuve ;
  //   ③ elle le dit au journal universel (n°158) : une écriture qui ne laisse
  //      rien derrière elle n'a pas eu lieu. Deux codes, parce que ce sont
  //      deux faits — `lohn_export_abgelegt` et `lohn_export_ersetzt`.
  //
  //  Elle rend la pièce remplacée à son appelant : c'est par là que l'écran
  //  DIT « ersetzt die Datei vom <date> », comme la décision l'exige.
  //  Le journal ne peut jamais retenir un dépôt (`catch` vide, doctrine du
  //  n°226) — et le dépôt ne peut jamais retenir un fichier déjà parti :
  //  c'est l'appelant, `LohnBereich.jsx#exportSpur`, qui tient cette promesse.
  // ------------------------------------------------------------
  async hinterlegen(eintrag, { akteur = "", drole = "", schreibRechte } = {}) {
    if (!eintrag || !clean(eintrag.typ)) return null;
    // S101-6 : la porte lit la surcharge de la maison (voir `ablageRechte`).
    if (!darfAblegen(drole, ablageRechte(schreibRechte))) return null;
    const S = await sGet(LOHNEXPORT_KEY, { items: [] });
    const items = lohnExportListe(S);
    const jetzt = new Date().toISOString();
    const id = uid();
    // BEFUND LNS-L03 — la clef de chaque pièce se RECALCULE au lieu de se
    // relire. C'est ce qui donne sa clef d'aujourd'hui à une pièce rangée
    // avant que le canal existe : son module la nommait déjà.
    const schluessel = exportSchluessel(eintrag);
    const vorher = items.filter((e) => exportSchluessel(e) === schluessel && e.status !== "archiviert");
    const abgeloest = vorher[vorher.length - 1] || null;
    const neu = { ...eintrag, id, schluessel, status: "aktuell",
      akteur: clean(akteur), rolle: clean(drole), ts: jetzt,
      ersetzt: (abgeloest && abgeloest.id) || null, ersetztAm: null, ersetztDurch: null };
    const alt = new Set(vorher.map((e) => e.id));
    await sSet(LOHNEXPORT_KEY, { ...(S || {}), items: [
      ...items.map((e) => (alt.has(e.id)
        ? { ...e, status: "archiviert", ersetztAm: jetzt, ersetztDurch: id } : e)),
      neu] });
    try { queryClient.invalidateQueries({ queryKey: LOHNEXPORT_QK }); } catch { /* hors React */ }
    // La trace part APRÈS l'écriture : un témoin ne parle pas d'un fait qui
    // n'a pas eu lieu (même règle que `datencenter.einstellungenSpeichern`).
    try {
      await logEreignis({ domaene: "dateien", aktion: "lohn_export_abgelegt",
        akteur: clean(akteur) || null, ref: { modul: neu.modul, monat: neu.monat,
          typ: neu.typ, datei: lohnExportName(neu) },
        vorher: null, nachher: "aktuell",
        details: { id, schluessel, pruefsumme: neu.pruefsumme, summeQuelle: neu.summeQuelle,
          mitarbeiter: neu.mitarbeiter || null, personen: neu.personen } });
    } catch { /* le journal ne retient jamais un fichier deja parti */ }
    for (const e of vorher) {
      try {
        await logEreignis({ domaene: "dateien", aktion: "lohn_export_ersetzt",
          akteur: clean(akteur) || null, ref: { modul: e.modul, monat: e.monat,
            typ: e.typ, datei: lohnExportName(e) },
          vorher: "aktuell", nachher: "archiviert",
          details: { id: e.id, ersetztDurch: id, pruefsumme: e.pruefsumme } });
      } catch { /* idem */ }
    }
    // FIX-LOHNEXPORT-TYP — UNE PORTE INCONNUE NE DISPARAÎT PAS, ET NE SE TAIT
    // PLUS. La pièce reste au dépôt (c'est sa trace), mais le serveur ne la
    // prendra pas (`lohn_exporte_typ`). Avant le 12.11, ce refus était muet.
    if (gesamtCsvAn() && !exportTypBekannt(neu.typ)) {   // P11 : AUS = le retour d'avant
      console.warn(`[dateien] Lohn-Export: Typ „${neu.typ}“ (art „${clean(neu.art)}“) ist nicht in `
        + `lohn_exporte_typ (${EXPORT_TYPEN.join(", ")}) — die Ablage wird vom Server abgelehnt`, { id, schluessel });
      return { eintrag: neu, ersetzt: abgeloest, anzahlErsetzt: vorher.length,
        typAusserListe: true, fehler: "lohn_exporte_typ" };
    }
    return { eintrag: neu, ersetzt: abgeloest, anzahlErsetzt: vorher.length };
  },
};

// Écritures SÉRIALISÉES sur SA PROPRE clé (n°250) : deux exports lancés
// ensemble ne se chevauchent plus — le second relit ce que le premier a écrit,
// donc il archive vraiment ce qu'il remplace. Les lectures restent hors file.
export const lohnExportRepository = seriellesRepository(
  LOHNEXPORT_KEY, _lohnExportRepositoryRoh, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `lohn_export`, celui que les quatre exports portent
  // deja a l'ecran.
  wache: torWache("lohn_export"),
});

// ------------------------------------------------------------
//  LA PORTE QUE L'ÉCRAN APPELLE — une seule, et elle ne lève JAMAIS.
//  `LohnBereich.jsx#exportSpur` la branche UNE fois, juste après le témoin du
//  n°378 : les huit boutons d'export du module passent donc par ici sans
//  qu'aucun ait à le savoir. Un dépôt en panne (magasin plein, droit refusé,
//  clé illisible) ne peut pas rattraper un fichier déjà sur le disque de
//  l'utilisateur : il se tait, exactement comme le journal.
// ------------------------------------------------------------
export async function lohnExportAblegen(art, ref, { inhalt = null, akteur = "", drole = "", schreibRechte } = {}) {
  try {
    return await lohnExportRepository.hinterlegen(
      // S101-6 : la surcharge traverse aussi CETTE porte — c'est la seule que
      // les huit boutons d'export du module appellent. Omise, elle retombe sur
      // celle que la maison a postee, donc l'ecran n'a rien a changer.
      lohnExportEintrag(art, ref, inhalt), { akteur, drole, schreibRechte });
  } catch (e) {
    // Le fichier est déjà parti : on ne lève pas. Mais un dépôt en panne se
    // DIT (FIX-LOHNEXPORT-TYP : plus aucun écart sans message).
    console.warn("[dateien] Lohn-Export: Ablage fehlgeschlagen", e);
    return null;
  }
}

/** CE QUE L'ÉCRAN DIT après le dépôt (`LohnBereich.jsx#exportSpur`), ou
 *  `null`. Le refus d'un type hors liste passe AVANT le remplacement : c'est
 *  lui qui dit que la pièce n'atteindra pas le serveur. `[texte, niveau]`. */
export function lohnExportMeldung(r) {
  if (!r) return null;
  if (r.typAusserListe) {
    const typ = clean(r.eintrag && r.eintrag.typ) || "?";
    return [`${tt("Datei exportiert, aber nicht im Lohn-Archiv abgelegt: unbekannter Typ")} „${typ}“`, "err"];
  }
  if (r.ersetzt) return [ersetztText(r.ersetzt), "warn"];
  return null;
}
