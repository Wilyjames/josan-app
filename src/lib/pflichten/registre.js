// ============================================================
//  S1 — LE REGISTRE DES OBLIGATIONS.
//
//  CE QUI FAIT FOI. `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md`,
//  VERSION 1 (Wortlaut 274, 30.09.2026 23h35 : « c est uniquement l version 1
//  de chaque md document que u vas executer..je refuse tes version 2 »). Les
//  §4 (le modèle commun), §5 (le registre et la couverture), §14 étape 2
//  (« Obligations et preuves ») et §15 critères 4, 6 et 8.
//
//  LA QUESTION DU §5, MOT POUR MOT : « pour cet objet, cette activité et cette
//  période, que faut-il établir, avant quand, et qui peut le valider ? »
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER N'INVENTE AUCUNE RÈGLE. Le §5 l'écrit : « Les domaines restent
//  responsables de la définition de leurs exigences ; un modèle de langage ne
//  crée aucune obligation. » Les six familles d'obligations qu'il rend
//  viennent donc, une par une, d'un domaine déjà écrit dans le dépôt :
//
//    · `dokument`      — `src/modules/verwaltung/logic.js` : `istVoraussetzung`
//                        (le régime `pflicht` pour tous, sinon
//                        `voraussetzungFuerFunktionen` par fonction),
//                        `dokumentRegel` (« nur_abgelaufen » / « auch_fehlend »),
//                        `dokumentStatus` et `dokumentPruefung`.
//    · `qualifikation` — `src/lib/planungsAssistent.js` : `FUNKTION_SCHEIN` et
//                        `qualifikationFuer` (la validité À UNE DATE).
//    · `unterweisung`  — `src/lib/unterweisung-stand.js` : `unterweisungStand`.
//    · `leistungsnachweis` — `src/modules/ln/postfach.js` : `attentenAusPlan`
//                        et `deckung` (clause 266, fusionnée le 01.10). Ce
//                        registre les LIT ; il ne refait pas leur lecture.
//    · `kontrolle`     — `src/lib/kontrolle.js` et
//                        `src/modules/projekte/qmFreigabe.js` : la QM-Freigabe
//                        du modèle `JOS-QM-FB-IBK-001`, version « 2.0 ».
//    · `checkliste`    — `src/lib/checkliste.js` (clause 235, née avec l'AKTE),
//                        lue par son état, jamais recalculée ici.
//
//  ────────────────────────────────────────────────────────────────────
//  TROIS ÉTATS PARTOUT, ET JAMAIS DEUX.
//
//  Une obligation non mesurée n'est pas une obligation tenue. Chaque champ qui
//  pourrait mentir porte donc trois valeurs possibles, et le troisième état est
//  TOUJOURS celui de l'ignorance :
//    · `blockierend` — `true`, `false`, ou `null` quand personne ne l'a
//      décidé. Le §16 (« Obligations : nommer les autorités, échéances,
//      exigences bloquantes et exceptions autorisées ») en fait une décision de
//      le propriétaire : un `false` posé à sa place serait un jugement que personne n'a
//      rendu. Seul le régime de blocage des documents est DÉCIDÉ dans l'app
//      (`dokumentRegel`), et c'est le seul endroit où ce champ vaut `false`.
//    · `frist` — `{ am, grund }` ou `null` avec son `fristGrund`. Un domaine
//      qui ne porte pas d'échéance n'en reçoit pas une inventée.
//    · `autoritaet` et `freigabeAutoritaet` — le nom que le domaine donne, ou
//      `null`. La QM-Freigabe en nomme une ; les autres attendent le §16.
//
//  `null` N'EST PAS `[]`. `pflichtenFuer` rend `pflichten: null` quand aucune
//  source lisible n'a répondu, et `pflichten: []` seulement quand les sources
//  ont parlé et qu'aucune obligation ne s'applique. Les deux se lisent
//  autrement à l'écran, et `gemessen` le dit en un mot.
//
//  AUCUN `x || {}`. La lecture d'une source passe par `quelleLesen`
//  (`src/lib/entscheidungen.js`) — la MÊME porte que la file unique, pas une
//  seconde : « une source absente, nulle, ou d'un type qu'on ne sait pas lire
//  vaut `stumm` ». Une source muette n'ouvre aucune obligation ET produit une
//  `grenze` nommée.
//
//  ────────────────────────────────────────────────────────────────────
//  PRÉVISIONNEL ET EFFECTIF (§5). « Une attente issue du planning est
//  prévisionnelle. Une prestation constatée peut produire une obligation
//  effective selon la règle applicable. » Chaque obligation porte donc
//  `grundlage: "plan" | "befund"` et `vorlaeufig`. Un `Zeitbefund` qui nomme la
//  même `sid` fait passer l'obligation de prévisionnelle à effective ; rien
//  d'autre ne le fait, et surtout pas le simple passage du temps.
//
//  CE FICHIER EST PUR : aucune I/O, aucun React, aucun `Date.now()` implicite
//  (l'instant arrive par `jetzt`, et un banc peut le fixer).
// ============================================================
import { quelleLesen, NICHT_GEMESSEN, regelVon } from "../entscheidungen.js";
import { unterweisungStand } from "../unterweisung-stand.js";
import { berlinTag } from "../dates.js";
import { FUNKTION_SCHEIN, qualifikationFuer } from "../planungsAssistent.js";
import { funktionsCode } from "../funktionen.js";
import {
  KONTROLLE_VORLAGE_ID, KONTROLLE_INTERNE_VERSION, offiziellerExportPruefen,
} from "../kontrolle.js";
import {
  istVoraussetzung, betroffeneFunktionen, dokumentRegel,
  dokumentPruefung, tageBis,
} from "../../modules/verwaltung/logic.js";

const txt = (v) => String(v == null ? "" : v).trim();
const iso = (v) => txt(v).slice(0, 10);

// ------------------------------------------------------------
//  ① LE VOCABULAIRE FERMÉ.
// ------------------------------------------------------------

/** Les six familles d'obligations, chacune portée par un domaine déjà écrit.
 *  Une septième inventée ici serait une règle sans auteur. */
export const PFLICHT_ART = Object.freeze({
  DOKUMENT: "dokument",
  QUALIFIKATION: "qualifikation",
  UNTERWEISUNG: "unterweisung",
  LEISTUNGSNACHWEIS: "leistungsnachweis",
  KONTROLLE: "kontrolle",
  CHECKLISTE: "checkliste",
});
export const PFLICHT_ARTEN = Object.freeze(Object.values(PFLICHT_ART));

/** Les deux fondements du §5. `plan` = prévisionnel, `befund` = constaté. */
export const GRUNDLAGE_PLAN = "plan";
export const GRUNDLAGE_BEFUND = "befund";

/** QUAND LA PREUVE EST DUE — et c'est ce champ, pas `vorlaeufig`, qui décide si
 *  une obligation prévisionnelle se juge.
 *
 *  Le §8 l'exige sans ambiguïté : « Une affectation prévue dans dix jours est
 *  contrôlée à cette date future, y compris les qualifications qui expireront
 *  entre-temps. » Un titre, un document, une Unterweisung doivent donc exister
 *  AVANT la vacation : prévisionnelle ou non, l'obligation se mesure, et c'est
 *  tout l'intérêt de la Vorschau.
 *
 *  Un Leistungsnachweis, lui, naît APRÈS la prestation. Le juger « Manquant »
 *  sur une vacation encore à venir signalerait un manquement que personne n'a
 *  commis — §15 critère 4 : « une prestation inconnue n'est pas inventée. »
 *  C'est la seule famille dont la preuve est due après. */
export const FAELLIG_VORHER = "vorher";
export const FAELLIG_NACHHER = "nachher";

/** L'état de lecture d'une source : trois valeurs, jamais deux. */
export const QUELLE_STAND = Object.freeze({
  GELESEN: "gelesen",
  STUMM: "stumm",
  UNLESBAR: "unlesbar",
});

/** Les noms des sources que ce registre sait lire. Une clé absente de cette
 *  liste est ignorée ET signalée : un nom mal orthographié par un appelant
 *  passerait sinon pour « rien à déclarer ». */
export const QUELLEN_NAMEN = Object.freeze([
  "dokumentTypen", "maDokumente", "funktionen", "einstellungen",
  "qualis", "unterweisungen",
  "lnErwartungen", "lnDeckung",
  "kontrollen", "qmFreigabe",
  "checkliste",
  "zeitBefunde",
]);

/** Les motifs de limite, en clair. Une limite est un FAIT mesuré : la liste des
 *  limites est donc toujours une liste, même quand elle est vide. */
export const GRENZE = Object.freeze({
  QUELLE_STUMM: "quelle_stumm",
  QUELLE_UNLESBAR: "quelle_unlesbar",
  QUELLE_UNBEKANNT: "quelle_unbekannt",
  KEIN_KATALOG: "kein_katalog",
  KEINE_FRIST_IM_DOMAENE: "keine_frist_im_domaene",
  AUTORITAET_OFFEN: "autoritaet_offen",
  BLOCKIEREND_OFFEN: "blockierend_offen",
  FUNKTION_OHNE_ANFORDERUNG: "funktion_ohne_anforderung",
  FUNKTION_UNBEKANNT: "funktion_unbekannt",
});

/** Le mot que le registre écrit quand il ne mesure pas. Le MÊME que la file
 *  unique : deux chaînes différentes feraient deux vérités à l'écran. */
export { NICHT_GEMESSEN };

// ------------------------------------------------------------
//  ② LA PORTE DE LECTURE D'UNE SOURCE.
//
//  `quelleLesen` est importée, pas recopiée. Elle rend `{art:"liste"}`,
//  `{art:"zahl"}` ou `{art:"stumm"}` ; ici seules les listes et les objets
//  comptent, et un objet n'est pas une liste — on l'admet explicitement pour
//  `einstellungen`, `lnDeckung`, `qmFreigabe` et `checkliste`.
// ------------------------------------------------------------

/** Trois états. `unlesbar` est RÉSERVÉ au cas où la source a répondu quelque
 *  chose que le registre ne sait pas lire — jamais au cas où elle est absente
 *  (c'est `stumm`), et jamais au cas où elle est vide (c'est `gelesen`). */
export function quelleStand(wert, { objekt = false } = {}) {
  if (wert === undefined || wert === null) return QUELLE_STAND.STUMM;
  if (objekt) {
    if (typeof wert !== "object" || Array.isArray(wert)) return QUELLE_STAND.UNLESBAR;
    return QUELLE_STAND.GELESEN;
  }
  const l = quelleLesen(wert);
  if (l.art === "liste") return QUELLE_STAND.GELESEN;
  return QUELLE_STAND.UNLESBAR;
}

const LISTE = (wert) => {
  const l = quelleLesen(wert);
  return l.art === "liste" ? l.liste : null;
};

// ------------------------------------------------------------
//  ③ LA FORME D'UNE OBLIGATION — exactement les champs du §4.
//
//  « Obligation | Objet, activité, périmètre, règle applicable, preuve
//  requise, échéance et autorité | Peut exister avant toute réception de
//  document. » Les quatre mots de la colonne « règle applicable » sont
//  détaillés par le §5 : « Une règle possède une source, une version, une
//  autorité, des conditions d'application et des dates d'effet. »
// ------------------------------------------------------------

/** L'identifiant déterministe d'une obligation : `<art>:<objet>:<clé>`. Le même
 *  fait porte le même identifiant d'un recalcul à l'autre, sinon l'écran, la
 *  file de décision et l'Audit-Probe parleraient de trois choses. */
export const pflichtId = (art, objekt, schluessel) =>
  [txt(art), objekt ? txt(objekt.art) + "-" + txt(objekt.id) : "", txt(schluessel)]
    .join(":");

function objektVon(o) {
  if (!o || typeof o !== "object") return null;
  const id = txt(o.id);
  const art = txt(o.art);
  if (!art || !id) return null;
  return { art, id, name: txt(o.name) || null };
}

function taetigkeitVon(t) {
  if (t == null) return null;
  const roh = typeof t === "object" ? txt(t.funktion) || txt(t.code) : txt(t);
  if (!roh) return null;
  const code = funktionsCode(roh);
  return { funktion: roh, code: code || null };
}

/** LA DATE À LAQUELLE L'OBLIGATION SE JUGE — et elle voyage AVEC l'obligation.
 *
 *  Sans elle, `deckung.js` ne pouvait comparer la validité d'une pièce à rien
 *  quand l'appelant ne nommait pas de période : il rendait « Non évalué » pour
 *  une pièce parfaitement valable. Un « Non évalué » faux est aussi grave qu'un
 *  faux vert — il cache un fait derrière une ignorance.
 *
 *  C'est le DÉBUT du périmètre quand il existe (§8 : « Une affectation prévue
 *  dans dix jours est contrôlée à cette date future »), l'instant sinon. */
function stichtagVon(zeitraum, jetzt) {
  if (zeitraum && zeitraum.von) return zeitraum.von;
  const d = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  // S076-4 (BUGS-947) : le jour de repli se composait des parties LOCALES de
  //  l instant, donc du fuseau de la machine. Le jour de l entreprise est celui
  //  de Berlin, et il doit etre le MEME que celui par lequel on juge (plus bas).
  return berlinTag(d);
}

/** S076-4 — L INSTANT PAR LEQUEL ON JUGE, et il doit etre celui qu on ANNONCE.
 *
 *  La ligne d une obligation porte `umfang.stichtag` : le jour auquel elle se
 *  juge, qui vaut `zeitraum.von` quand une periode est demandee (c est la regle
 *  des familles « document » et « qualification »). La famille UNTERWEISUNG,
 *  elle, appelait `unterweisungStand(ablaufAm, jetzt)` : elle jugeait a
 *  AUJOURD HUI tout en annoncant le jour de la periode. Une Unterweisung qui
 *  expire avant une periode FUTURE se declarait donc valable pour cette
 *  periode — un homme planifie sur une habilitation qui sera perimee le jour ou
 *  il travaille.
 *  LE MIDI, ET NON MINUIT : `unterweisungStand` tire le jour des parties
 *  LOCALES de l instant qu on lui passe (`heute.getFullYear/Month/Date`). Minuit
 *  UTC retomberait sur la VEILLE pour tout fuseau a l ouest de Greenwich, et
 *  minuit local sur la veille la nuit du passage a l heure d ete. Midi est a
 *  l abri des deux — c est l idiome que la maison emploie deja pour designer un
 *  jour de calendrier (`ctxFuer`, `dayDate`).
 */
function stichtagMoment(zeitraum, jetzt) {
  const tag = zeitraum && zeitraum.von ? iso(zeitraum.von) : "";
  if (tag) {
    const d = new Date(`${tag}T12:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const heute = new Date(`${berlinTag(jetzt)}T12:00:00`); return Number.isNaN(heute.getTime()) ? jetzt : heute;   // 11.11.2026 : sans période, le jour jugé est celui de BERLIN (celui qu annonce `umfang.stichtag`), pas celui de la machine
}

function zeitraumVon(z) {
  if (!z || typeof z !== "object") return null;
  const von = iso(z.von), bis = iso(z.bis);
  if (!von && !bis) return null;
  return { von: von || null, bis: bis || null };
}

/** Une obligation, dans la forme du §4 et dans aucune autre. Les champs qui
 *  n'ont pas de valeur connue sortent `null` AVEC leur motif : un champ absent
 *  se lirait comme un champ vide. */
function pflicht({
  art, objekt, taetigkeit, umfang, regel, nachweisVerlangt,
  frist, fristGrund = null, freigabeAutoritaet = null, freigabeGrund = null,
  blockierend, blockierendGrund = null,
  grundlage, schluessel, faellig = FAELLIG_VORHER,
}) {
  return Object.freeze({
    id: pflichtId(art, objekt, schluessel),
    art,
    objekt,
    taetigkeit: taetigkeit || null,
    umfang,
    regel,
    nachweisVerlangt,
    frist: frist || null,
    fristGrund: frist ? null : (fristGrund || GRENZE.KEINE_FRIST_IM_DOMAENE),
    freigabeAutoritaet: freigabeAutoritaet || null,
    freigabeGrund: freigabeAutoritaet ? null : (freigabeGrund || GRENZE.AUTORITAET_OFFEN),
    blockierend: blockierend === true ? true : blockierend === false ? false : null,
    blockierendGrund: (blockierend === true || blockierend === false)
      ? null : (blockierendGrund || GRENZE.BLOCKIEREND_OFFEN),
    grundlage,
    vorlaeufig: grundlage === GRUNDLAGE_PLAN,
    faellig: faellig === FAELLIG_NACHHER ? FAELLIG_NACHHER : FAELLIG_VORHER,
  });
}

/** La règle applicable, dans la forme du §5. `version`, `autoritaet`,
 *  `wirksamVon` et `wirksamBis` sortent `null` quand le domaine ne les porte
 *  pas : une version inventée ferait croire à un texte daté. */
function regelVonDomaene({ quelle, bezeichnung, version = null, autoritaet = null,
  bedingungen = [], wirksamVon = null, wirksamBis = null }) {
  return Object.freeze({
    quelle: txt(quelle),
    bezeichnung: txt(bezeichnung),
    version: version ? txt(version) : null,
    autoritaet: autoritaet ? txt(autoritaet) : null,
    autoritaetGrund: autoritaet ? null : GRENZE.AUTORITAET_OFFEN,
    bedingungen: Object.freeze([...bedingungen]),
    wirksamVon: wirksamVon ? iso(wirksamVon) : null,
    wirksamBis: wirksamBis ? iso(wirksamBis) : null,
  });
}

// ------------------------------------------------------------
//  ④ LES SIX FAMILLES.
//
//  Chacune lit SON domaine et rien d'autre. Chacune rend
//  `{ pflichten, grenzen }` : des obligations, et les limites de ce qu'elle a
//  pu voir. Aucune ne rend un tableau vide quand sa source est muette.
// ------------------------------------------------------------

/** L'autorité que l'app NOMME déjà pour les documents d'une personne : le
 *  `besitzer` de la règle `ma_nicht_planbar` de la file unique. On la LIT au
 *  lieu de la réécrire — une seconde copie divergerait au premier correctif. */
function autoritaetDokumente() {
  const r = regelVon("ma_nicht_planbar");
  return r && r.besitzer ? txt(r.besitzer) : null;
}

/** ⓐ LES DOCUMENTS D'UNE PERSONNE (`modules/verwaltung/logic.js`).
 *
 *  Le régime de blocage est le SEUL que l'app décide : `nur_abgelaufen` (un
 *  document présent et périmé bloque) ou `auch_fehlend` (un exigé jamais déposé
 *  bloque aussi). C'est pourquoi `blockierend` sort ici en `true`/`false` et
 *  non en `null` : la décision existe, écrite dans les réglages. */
function pflichtenDokumente({ objekt, taetigkeit, zeitraum, quellen, jetzt }) {
  const grenzen = [];
  const typen = LISTE(quellen.dokumentTypen);
  if (typen === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "dokumentTypen",
      art: PFLICHT_ART.DOKUMENT });
    return { pflichten: null, grenzen };
  }
  const dokumente = LISTE(quellen.maDokumente);
  if (dokumente === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "maDokumente",
      art: PFLICHT_ART.DOKUMENT });
  }
  const funktionen = LISTE(quellen.funktionen);
  if (funktionen === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "funktionen",
      art: PFLICHT_ART.DOKUMENT });
  }
  // `istVoraussetzung(typ, undefined)` répond à une AUTRE question que
  // `istVoraussetzung(typ, [])` — le commentaire de `logic.js` le dit en
  // toutes lettres. Sans fonction lue, on passe `undefined` : « ce type peut-il
  // bloquer quelqu'un ? », et la limite ci-dessus dit pourquoi on en est là.
  const fnArg = funktionen === null ? undefined
    : [...funktionen, ...(taetigkeit ? [taetigkeit.funktion] : [])];
  const regime = dokumentRegel(
    quelleStand(quellen.einstellungen, { objekt: true }) === QUELLE_STAND.GELESEN
      ? quellen.einstellungen : null);
  const autoritaet = autoritaetDokumente();
  // LA DATE DE JUGEMENT EST CELLE DU BESOIN, PAS CELLE D'AUJOURD'HUI. §8 :
  // « Une affectation prévue dans dix jours est contrôlée à cette date future,
  // y compris les qualifications qui expireront entre-temps. » `maPlanbar`
  // juge à `now` parce qu'elle répond à « puis-je le planifier MAINTENANT » ;
  // le registre répond à « que faut-il établir POUR CETTE PÉRIODE ». Les deux
  // sont justes, et c'est pourquoi la seconde ne réécrit pas la première.
  // 11.11.2026 : par la même porte que les Unterweisungen — le jour ANNONCÉ, à midi.
  const stichtag = stichtagMoment(zeitraum, jetzt);

  const out = [];
  for (const t of typen) {
    if (!t || typeof t !== "object" || !istVoraussetzung(t, fnArg)) continue;
    const exemplare = (dokumente || []).filter((d) => d && !d.deletedAt && d.typId === t.id);
    // L'échéance de l'OBLIGATION est celle de l'exemplaire le plus lointain
    // encore au dossier. Aucun exemplaire = aucune échéance connue, et le type
    // n'en porte pas : `frist` reste `null` avec son motif (décision §16).
    const zaehlbar = exemplare.filter((d) => dokumentPruefung(d) !== "ungueltig"); const abl = zaehlbar.map((d) => iso(d.ablaufAm)).filter(Boolean).sort();   // 11.11.2026 : une pièce déclarée invalide ne date pas l'obligation
    const frist = abl.length && abl.length === zaehlbar.length ? { am: abl[abl.length - 1], grund: "ablauf_am" } : null;   // …et un exemplaire SANS échéance est le plus lointain : pas de « Frist » d'un vieil exemplaire périmé
    // Le blocage, lu dans le régime et non décidé ici.
    const vorhanden = exemplare.length > 0;
    const gueltig = exemplare.some((d) => (!d.ablaufAm || tageBis(d.ablaufAm, stichtag) >= 0)
      && dokumentPruefung(d) === "geprueft");
    // S076-3 (BUGS-947) — UN BLOCAGE AFFIRME SUR UNE SOURCE MUETTE.
    //  Quand `maDokumente` n a pas ete lue, `LISTE` rend `null` et la ligne
    //  au-dessus retombe sur `(dokumente || [])` : chaque type se lisait donc
    //  « aucun exemplaire », donc `vorhanden: false`, et le blocage valait
    //  `regime === "auch_fehlend"` — un VRAI pour le regime usuel. La limite
    //  etait bien notee (`QUELLE_STUMM`), mais la ligne affirmait quand meme un
    //  blocage ferme : un homme pouvait etre refuse d un chantier parce qu une
    //  lecture etait tombee. La doctrine de la maison est ecrite ailleurs dans
    //  ce fichier : une source muette rend « non mesure », jamais un verdict.
    //  `null` est ce mot-la, et `blockierendGrund` le nomme.
    const blockierend = dokumente === null ? null
      : gueltig ? false
        : vorhanden ? true
          : regime === "auch_fehlend";
    out.push(pflicht({
      art: PFLICHT_ART.DOKUMENT,
      objekt, taetigkeit,
      umfang: { von: zeitraum ? zeitraum.von : null, bis: zeitraum ? zeitraum.bis : null,
        einheit: "Person", tage: null, sids: null,
        stichtag: stichtagVon(zeitraum, jetzt) },
      regel: regelVonDomaene({
        quelle: "src/modules/verwaltung/logic.js",
        // LE NOM D'UNE RÈGLE EST TECHNIQUE, PAS UNE PHRASE D'ÉCRAN. Il nomme
        // le CHAMP du domaine qui décide — c'est ce qu'un lecteur de l'audit
        // doit pouvoir retrouver dans le code. Aucun écran ne le peint : la
        // phrase que l'usager lit vient de `DECKUNG_SATZ`, traduite en six
        // langues. Une prose allemande ici finirait affichée un jour.
        bezeichnung: t.pflicht ? "dokumentTyp.pflicht"
          : "dokumentTyp.voraussetzungFuerFunktionen",
        autoritaet,
        bedingungen: t.pflicht ? ["pflicht"]
          : betroffeneFunktionen(t, fnArg === undefined ? null : fnArg),
      }),
      nachweisVerlangt: { art: PFLICHT_ART.DOKUMENT, typId: txt(t.id) || null,
        typName: txt(t.name) || null, kategorie: txt(t.kategorie) || null },
      frist,
      freigabeAutoritaet: autoritaet,
      blockierend,
      blockierendGrund: blockierend === null ? GRENZE.QUELLE_STUMM : null,
      grundlage: GRUNDLAGE_BEFUND,
      schluessel: txt(t.id) || txt(t.name),
    }));
  }
  return { pflichten: out, grenzen };
}

/** ⓑ LE TITRE EXIGÉ PAR LA FONCTION (`lib/planungsAssistent.js`).
 *
 *  `FUNKTION_SCHEIN` dit QUEL titre ; `qualifikationFuer` dit s'il est valable
 *  À UNE DATE. Une fonction que le catalogue ne connaît pas ne devient pas
 *  « sans exigence » : c'est une limite, et l'obligation sort avec
 *  `nachweisVerlangt: null` — la couverture la rendra « Non évalué ». */
function pflichtenQualifikation({ objekt, taetigkeit, zeitraum, quellen, jetzt }) {
  const grenzen = [];
  if (!taetigkeit) return { pflichten: [], grenzen };
  const qualis = LISTE(quellen.qualis);
  if (qualis === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "qualis",
      art: PFLICHT_ART.QUALIFIKATION });
  }
  const code = taetigkeit.code;
  const noetig = code ? FUNKTION_SCHEIN[code] : null;
  if (code && !noetig) {
    // Le catalogue connaît la fonction mais ne lui attache aucun titre : il n'y
    // a PAS d'obligation, et c'est un fait, pas une ignorance.
    grenzen.push({ grund: GRENZE.FUNKTION_OHNE_ANFORDERUNG, quelle: "FUNKTION_SCHEIN",
      art: PFLICHT_ART.QUALIFIKATION, funktion: taetigkeit.funktion });
    return { pflichten: [], grenzen };
  }
  if (!code) {
    grenzen.push({ grund: GRENZE.FUNKTION_UNBEKANNT, quelle: "funktionsCode",
      art: PFLICHT_ART.QUALIFIKATION, funktion: taetigkeit.funktion });
  }
  // La date de jugement : le DÉBUT du périmètre quand il existe, sinon
  // l'instant. Le §8 l'exige : « Une affectation prévue dans dix jours est
  // contrôlée à cette date future. »
  const stichtag = zeitraum && zeitraum.von ? zeitraum.von : null;
  const stand = qualis === null ? null
    : qualifikationFuer(qualis, objekt ? objekt.name || objekt.id : "",
      taetigkeit.funktion, stichtagMoment(zeitraum, jetzt),
      objekt ? objekt.id : "");
  return {
    pflichten: [pflicht({
      art: PFLICHT_ART.QUALIFIKATION,
      objekt, taetigkeit,
      umfang: { von: zeitraum ? zeitraum.von : null, bis: zeitraum ? zeitraum.bis : null,
        einheit: "Funktion", tage: null, sids: null,
        stichtag: stichtagVon(zeitraum, jetzt) },
      regel: regelVonDomaene({
        quelle: "src/lib/planungsAssistent.js",
        bezeichnung: "planungsAssistent.FUNKTION_SCHEIN",
        bedingungen: noetig ? [...noetig] : [],
      }),
      nachweisVerlangt: noetig
        ? { art: PFLICHT_ART.QUALIFIKATION, titel: [...noetig], stand }
        : null,
      frist: null,
      fristGrund: GRENZE.KEINE_FRIST_IM_DOMAENE,
      // Le titre PÈSE dans le classement (`SCHEIN_GEWICHT`), il n'EXCLUT pas :
      // seuls les documents de `maPlanbar` excluent. Dire `true` ici serait
      // affirmer un blocage que la porte du planning n'applique pas ; dire
      // `false` serait affirmer qu'il n'en est pas un. Le §16 tranche.
      blockierend: null,
      grundlage: stichtag ? GRUNDLAGE_PLAN : GRUNDLAGE_BEFUND,
      // Le titre est dû AVANT la vacation : prévisionnelle, elle se mesure
      // quand même, et c'est tout l'objet du §8.
      faellig: FAELLIG_VORHER,
      schluessel: code || taetigkeit.funktion,
    })],
    grenzen,
  };
}

/** ⓒ LES UNTERWEISUNGEN (`lib/unterweisung-stand.js`).
 *
 *  LE MANQUE N'EST PAS DÉTECTABLE, ET LE REGISTRE LE DIT. Aucun catalogue des
 *  Unterweisungen EXIGÉES n'existe dans le dépôt : `eigene-unterweisungen.js`
 *  rend celles qu'une personne a reçues, pas celles qu'elle devrait avoir. Ce
 *  registre juge donc l'ÉCHÉANCE de ce qui existe et pose la limite
 *  `kein_katalog` pour le reste. Inventer une liste de quatorze thèmes ici
 *  serait créer une obligation sans autorité — ce que le §5 interdit. */
function pflichtenUnterweisung({ objekt, taetigkeit, zeitraum, quellen, jetzt }) {
  const grenzen = [{ grund: GRENZE.KEIN_KATALOG, quelle: "src/lib/eigene-unterweisungen.js",
    art: PFLICHT_ART.UNTERWEISUNG }];
  const liste = LISTE(quellen.unterweisungen);
  if (liste === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "unterweisungen",
      art: PFLICHT_ART.UNTERWEISUNG });
    return { pflichten: null, grenzen };
  }
  const out = [];
  for (const u of liste) {
    if (!u || typeof u !== "object") continue;
    const titel = txt(u.titel) || txt(u.thema);
    const id = txt(u.id) || titel;
    if (!id) continue;
    // S076-4 : on juge au jour que la ligne ANNONCE (`umfang.stichtag`), pas a
    //  l instant present. Sans periode demandee, les deux sont le meme jour.
    const st = unterweisungStand(iso(u.ablaufAm) || null, stichtagMoment(zeitraum, jetzt));
    out.push(pflicht({
      art: PFLICHT_ART.UNTERWEISUNG,
      objekt, taetigkeit,
      umfang: { von: zeitraum ? zeitraum.von : null, bis: zeitraum ? zeitraum.bis : null,
        einheit: "Unterweisung", tage: null, sids: null,
        stichtag: stichtagVon(zeitraum, jetzt) },
      regel: regelVonDomaene({
        quelle: "src/lib/unterweisung-stand.js",
        bezeichnung: "unterweisungStand.ablaufAm",
        bedingungen: [st.stand],
      }),
      nachweisVerlangt: { art: PFLICHT_ART.UNTERWEISUNG, id, titel: titel || null,
        stand: st.stand, tage: st.tage },
      frist: iso(u.ablaufAm) ? { am: iso(u.ablaufAm), grund: "ablauf_am" } : null,
      // `ohne_ablauf` n'est PAS « expirée » : le fichier source le dit, et
      // confondre les deux condamnerait une Unterweisung permanente.
      blockierend: null,
      grundlage: GRUNDLAGE_BEFUND,
      schluessel: id,
    }));
  }
  return { pflichten: out, grenzen };
}

/** ⓓ LE LEISTUNGSNACHWEIS (`modules/ln/postfach.js`, clause 266).
 *
 *  CE REGISTRE NE REFAIT PAS LA LECTURE DU POSTFACH. `attentenAusPlan` rend
 *  déjà les attentes (et `null` quand le plan n'a pas été lu) ; `deckung` rend
 *  déjà leur état. On les reçoit, et on les traduit dans la forme du §4 — une
 *  seconde lecture divergerait au premier correctif du Postfach. */
function pflichtenLeistungsnachweis({ quellen }) {
  const grenzen = [];
  const erwartungen = LISTE(quellen.lnErwartungen);
  if (erwartungen === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "lnErwartungen",
      art: PFLICHT_ART.LEISTUNGSNACHWEIS });
    return { pflichten: null, grenzen };
  }
  const befunde = LISTE(quellen.zeitBefunde);
  if (befunde === null) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "zeitBefunde",
      art: PFLICHT_ART.LEISTUNGSNACHWEIS });
  }
  const befundSids = new Set((befunde || []).map((b) => txt(b && b.sid)).filter(Boolean));
  const out = [];
  for (const e of erwartungen) {
    if (!e || typeof e !== "object") continue;
    const sid = txt(e.sid);
    if (!sid) continue;
    const objekt = {
      art: "schicht", id: sid,
      name: txt(e.baustelle) || txt(e.baustelleKey) || sid,
    };
    // PRÉVISIONNEL OU EFFECTIF (§5) : une attente CONFIRMÉE, ou un Zeitbefund
    // qui nomme la même Schicht, rend l'obligation effective. Une attente
    // seulement planifiée reste prévisionnelle — « une prestation inconnue
    // n'est pas inventée » (§15 critère 4).
    const effektiv = e.bestaetigt === true || befundSids.has(sid);
    out.push(pflicht({
      art: PFLICHT_ART.LEISTUNGSNACHWEIS,
      objekt,
      taetigkeit: null,
      umfang: { von: iso(e.datum) || null, bis: iso(e.datum) || null,
        einheit: txt(e.einheit) || "Schicht", tage: iso(e.datum) ? [iso(e.datum)] : null,
        sids: [sid], stichtag: iso(e.datum) || null },
      regel: regelVonDomaene({
        quelle: "src/modules/ln/postfach.js",
        bezeichnung: "attentenAusPlan + deckung (clause 266)",
        bedingungen: [txt(e.quelle) || "plan"],
      }),
      nachweisVerlangt: { art: PFLICHT_ART.LEISTUNGSNACHWEIS,
        baustelleKey: txt(e.baustelleKey) || null, datum: iso(e.datum) || null,
        stand: txt(e.stand) || null },
      // L'échéance d'un LN n'est pas décidée (§16 : « échéances ») ; le JOUR de
      // la prestation n'en est pas une, et le prendre pour tel ferait un retard
      // dès le lendemain de chaque vacation.
      frist: null,
      freigabeAutoritaet: (() => { const r = regelVon("ln_fehlt"); return r ? txt(r.besitzer) : null; })(),
      blockierend: null,
      grundlage: effektiv ? GRUNDLAGE_BEFUND : GRUNDLAGE_PLAN,
      // LA SEULE FAMILLE DONT LA PREUVE EST DUE APRÈS : un LN naît de la
      // prestation. Tant qu'elle n'est pas constatée, aucun manque n'existe.
      faellig: FAELLIG_NACHHER,
      schluessel: sid + "|" + (iso(e.datum) || ""),
    }));
  }
  return { pflichten: out, grenzen };
}

/** ⓔ LA BAUSTELLENKONTROLLE ET SA QM-FREIGABE (`lib/kontrolle.js`,
 *  `modules/projekte/qmFreigabe.js`).
 *
 *  LA SEULE OBLIGATION DONT L'APP NOMME DÉJÀ L'AUTORITÉ ET LA VERSION :
 *  modèle `JOS-QM-FB-IBK-001`, version interne « 2.0 », libérée par le QM, et
 *  la cloche prévient `chefin` et `teamleiter`. `offiziellerExportPruefen` est
 *  la porte : on la LIT, on ne recopie pas son jugement. */
function pflichtenKontrolle({ objekt, zeitraum, quellen, jetzt }) {
  const grenzen = [];
  const stand = quelleStand(quellen.qmFreigabe, { objekt: true });
  if (stand === QUELLE_STAND.UNLESBAR) {
    grenzen.push({ grund: GRENZE.QUELLE_UNLESBAR, quelle: "qmFreigabe",
      art: PFLICHT_ART.KONTROLLE });
    return { pflichten: null, grenzen };
  }
  // ABSENTE est une réponse ici, et c'est MÊME la réponse la plus fréquente :
  // `offiziellerExportPruefen(null)` rend un refus nommé « keine_qm_freigabe ».
  // On la distingue quand même, pour que l'écran ne dise pas « refusée » là où
  // la source n'a pas été interrogée.
  if (stand === QUELLE_STAND.STUMM) {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "qmFreigabe",
      art: PFLICHT_ART.KONTROLLE });
  }
  const refus = stand === QUELLE_STAND.GELESEN
    ? offiziellerExportPruefen(quellen.qmFreigabe) : null;
  return {
    pflichten: [pflicht({
      art: PFLICHT_ART.KONTROLLE,
      objekt, taetigkeit: null,
      umfang: { von: zeitraum ? zeitraum.von : null, bis: zeitraum ? zeitraum.bis : null,
        einheit: "Kontrolle", tage: null, sids: null,
        stichtag: stichtagVon(zeitraum, jetzt) },
      regel: regelVonDomaene({
        quelle: "src/lib/kontrolle.js + src/modules/projekte/qmFreigabe.js",
        bezeichnung: KONTROLLE_VORLAGE_ID,
        version: KONTROLLE_INTERNE_VERSION,
        // L'AUTORITÉ EST NOMMÉE PAR L'APP, pas par nous : le refus de
        // `offiziellerExportPruefen` s'appelle « keine_qm_freigabe », et
        // `QM_VORLAGEN` ne connaît qu'un modèle, celui-ci. `qmFreigabe.js`
        // n'est PAS importé ici : il monte un repository, et ce fichier doit
        // rester lisible par un banc sans DOM ni serveur.
        autoritaet: "qm",
        bedingungen: ["qm_freigabe"],
      }),
      nachweisVerlangt: { art: PFLICHT_ART.KONTROLLE, vorlage: KONTROLLE_VORLAGE_ID,
        version: KONTROLLE_INTERNE_VERSION,
        gemessen: stand === QUELLE_STAND.GELESEN,
        refus: refus ? txt(refus.code) : null },
      frist: null,
      freigabeAutoritaet: "qm",
      blockierend: refus ? true : stand === QUELLE_STAND.GELESEN ? false : null,
      grundlage: GRUNDLAGE_BEFUND,
      schluessel: KONTROLLE_VORLAGE_ID,
    })],
    grenzen,
  };
}

/** ⓕ LA CHECKLISTE NÉE AVEC L'AKTE (clause 235).
 *
 *  Elle n'est pas recalculée ici : `lib/checkliste.js` est son autorité. Le
 *  registre reçoit son ÉTAT (`{ offen, erledigt, gesamt }`) et en fait une
 *  obligation lisible. Sans état lu, `null` — jamais « aucune Checkliste ». */
function pflichtenCheckliste({ objekt, zeitraum, quellen, jetzt }) {
  const grenzen = [];
  const stand = quelleStand(quellen.checkliste, { objekt: true });
  if (stand !== QUELLE_STAND.GELESEN) {
    grenzen.push({ grund: stand === QUELLE_STAND.STUMM ? GRENZE.QUELLE_STUMM
      : GRENZE.QUELLE_UNLESBAR, quelle: "checkliste", art: PFLICHT_ART.CHECKLISTE });
    return { pflichten: null, grenzen };
  }
  const c = quellen.checkliste;
  const gesamt = Number.isFinite(c.gesamt) ? c.gesamt : null;
  const offen = Number.isFinite(c.offen) ? c.offen : null;
  return {
    pflichten: [pflicht({
      art: PFLICHT_ART.CHECKLISTE,
      objekt, taetigkeit: null,
      umfang: { von: zeitraum ? zeitraum.von : null, bis: zeitraum ? zeitraum.bis : null,
        einheit: "Checkliste", tage: null, sids: null,
        stichtag: stichtagVon(zeitraum, jetzt) },
      regel: regelVonDomaene({
        quelle: "src/lib/checkliste.js",
        bezeichnung: "checkliste.akte (Klausel 235)",
      }),
      nachweisVerlangt: { art: PFLICHT_ART.CHECKLISTE, gesamt, offen },
      frist: iso(c.frist) ? { am: iso(c.frist), grund: "checkliste" } : null,
      blockierend: null,
      grundlage: GRUNDLAGE_BEFUND,
      schluessel: txt(c.id) || (objekt ? objekt.id : "akte"),
    })],
    grenzen,
  };
}

// ------------------------------------------------------------
//  ⑤ LA PORTE PUBLIQUE.
// ------------------------------------------------------------

const FAMILIEN = Object.freeze({
  [PFLICHT_ART.DOKUMENT]: pflichtenDokumente,
  [PFLICHT_ART.QUALIFIKATION]: pflichtenQualifikation,
  [PFLICHT_ART.UNTERWEISUNG]: pflichtenUnterweisung,
  [PFLICHT_ART.LEISTUNGSNACHWEIS]: pflichtenLeistungsnachweis,
  [PFLICHT_ART.KONTROLLE]: pflichtenKontrolle,
  [PFLICHT_ART.CHECKLISTE]: pflichtenCheckliste,
});

/** Quelles familles une source donnée ouvre. Une famille dont AUCUNE source
 *  n'a été passée n'est pas interrogée : elle n'a donc ni obligation ni
 *  limite — on ne reproche pas à un appelant de ne poser qu'une question. */
const FAMILIEN_QUELLEN = Object.freeze({
  [PFLICHT_ART.DOKUMENT]: ["dokumentTypen", "maDokumente"],
  [PFLICHT_ART.QUALIFIKATION]: ["qualis"],
  [PFLICHT_ART.UNTERWEISUNG]: ["unterweisungen"],
  [PFLICHT_ART.LEISTUNGSNACHWEIS]: ["lnErwartungen"],
  [PFLICHT_ART.KONTROLLE]: ["qmFreigabe"],
  [PFLICHT_ART.CHECKLISTE]: ["checkliste"],
});

/**
 *  LES OBLIGATIONS APPLICABLES — la question du §5.
 *
 *  @param {object}  p
 *  @param {{art:string,id:string,name?:string}} p.objekt  l'objet métier.
 *  @param {string|{funktion:string}|null} p.taetigkeit    l'activité.
 *  @param {{von:string,bis:string}|null}  p.zeitraum      la période (ISO).
 *  @param {object|null} p.quellen   les sources, par les noms de
 *                                   `QUELLEN_NAMEN`. Une clé absente ou `null`
 *                                   est MUETTE : elle n'ouvre rien et se dit.
 *  @param {string[]|null} p.arten   limiter aux familles nommées.
 *  @param {Date|null} p.jetzt       l'instant (un banc le fixe).
 *
 *  @returns {{
 *    gemessen:boolean,
 *    objekt:object|null, taetigkeit:object|null, zeitraum:object|null,
 *    pflichten:Array|null,
 *    grenzen:Array,
 *    quellenStand:Object<string,string>,
 *    nichtGemessen:string|null
 *  }}
 *  `pflichten === null` = AUCUNE famille interrogée n'a su répondre. Ce n'est
 *  pas « aucune obligation » : `gemessen` est `false` et `nichtGemessen` porte
 *  le mot de la maison. `pflichten === []` = les sources ont parlé et rien ne
 *  s'applique.
 */
export function pflichtenFuer({ objekt = null, taetigkeit = null, zeitraum = null,
  quellen = null, arten = null, jetzt = null } = {}) {
  const o = objektVon(objekt);
  const t = taetigkeitVon(taetigkeit);
  const z = zeitraumVon(zeitraum);
  const moment = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  const q = (quellen && typeof quellen === "object" && !Array.isArray(quellen)) ? quellen : null;

  const quellenStand = {};
  for (const n of QUELLEN_NAMEN) {
    quellenStand[n] = q ? quelleStand(q[n], {
      objekt: n === "einstellungen" || n === "lnDeckung" || n === "qmFreigabe" || n === "checkliste",
    }) : QUELLE_STAND.STUMM;
  }
  const grenzen = [];
  if (q) {
    for (const k of Object.keys(q)) {
      if (!QUELLEN_NAMEN.includes(k)) {
        grenzen.push({ grund: GRENZE.QUELLE_UNBEKANNT, quelle: k, art: null });
      }
    }
  } else {
    grenzen.push({ grund: GRENZE.QUELLE_STUMM, quelle: "quellen", art: null });
    return { gemessen: false, objekt: o, taetigkeit: t, zeitraum: z,
      pflichten: null, grenzen, quellenStand, nichtGemessen: NICHT_GEMESSEN };
  }

  const gewaehlt = Array.isArray(arten) && arten.length
    ? arten.filter((a) => PFLICHT_ARTEN.includes(a)) : PFLICHT_ARTEN;
  let befragt = 0;
  let geantwortet = 0;
  const alle = [];
  for (const art of gewaehlt) {
    // Une famille n'est interrogée que si l'appelant a passé au moins une de
    // ses sources. Sinon elle ne figure ni en obligation ni en limite : le
    // silence d'une question non posée n'est pas une ignorance mesurée.
    const noms = FAMILIEN_QUELLEN[art] || [];
    if (!noms.some((n) => Object.prototype.hasOwnProperty.call(q, n))) continue;
    befragt += 1;
    const r = FAMILIEN[art]({ objekt: o, taetigkeit: t, zeitraum: z, quellen: q, jetzt: moment });
    for (const g of r.grenzen) grenzen.push(g);
    if (r.pflichten === null) continue;
    geantwortet += 1;
    for (const p of r.pflichten) alle.push(p);
  }

  const gemessen = befragt > 0 && geantwortet > 0;
  return {
    gemessen,
    objekt: o, taetigkeit: t, zeitraum: z,
    pflichten: gemessen ? alle.sort((a, b) => a.id.localeCompare(b.id)) : null,
    grenzen,
    quellenStand,
    nichtGemessen: gemessen ? null : NICHT_GEMESSEN,
  };
}

/** Les champs que le §16 laisse à le propriétaire, comptés sur un résultat. L'écran et
 *  l'Audit-Probe les montrent SÉPARÉMENT des faits : une autorité non nommée
 *  n'est pas un manquement, c'est une décision qui n'a pas été prise. */
export function offeneEntscheidungen(ergebnis) {
  if (!ergebnis || !Array.isArray(ergebnis.pflichten)) {
    return { gemessen: false, autoritaet: null, frist: null, blockierend: null,
      nichtGemessen: NICHT_GEMESSEN };
  }
  const P = ergebnis.pflichten;
  return {
    gemessen: true,
    autoritaet: P.filter((p) => !p.freigabeAutoritaet).map((p) => p.id),
    frist: P.filter((p) => !p.frist).map((p) => p.id),
    blockierend: P.filter((p) => p.blockierend === null).map((p) => p.id),
    nichtGemessen: null,
  };
}
