// ============================================================
//  S8 · 01.10.2026 — LE FAKTENRAUM DU JOSAN-ASSISTENT.
//  (Concept concret v1 §3 ; concept « entreprise vivante » v1 §11 ;
//   Wortlaut 268 et Wortlaut 274 : seules les versions 1 font foi ;
//   décision 56 : aucune donnée ne sort de la maison, aucun modèle externe,
//   aucune voix.)
//
//  LE PREMIER DES TROIS ÉTAGES. « Faktenraum : calcule et rassemble les faits
//  avec les fonctions et droits de la maison » (§11). Ce fichier reconnaît une
//  QUESTION par des motifs fixes, dans les six langues de l'app, en extrait
//  les paramètres, demande la précision qui manque, vérifie le droit du
//  profil, puis appelle LA fonction de la maison qui répond déjà à l'écran.
//  Il ne formule rien (c'est `formulierung.js`) et n'écrit rien (c'est la
//  porte du domaine, appelée par `geste.js` après un oui humain).
//
//  ────────────────────────────────────────────────────────────────────
//  POURQUOI DES MOTIFS ET PAS UN MODÈLE. Le §11 le dit : « Le Faktenraum et
//  les formulations déterministes peuvent fonctionner avant le choix d'un
//  modèle. » La décision 56 a tranché la frontière des données : rien ne sort.
//  Une question que les motifs ne reconnaissent pas reçoit donc un refus qui
//  NOMME les questions connues, jamais une réponse devinée.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE FICHIER S'INTERDIT, ET LE BANC DE SOURCE LE TIENT :
//   · importer autre chose que `src/lib/**` et la logique pure d'un module
//     (`modules/<m>/logic.js`, et `modules/ln/dossier.js`, la logique du
//     LN-Dossier que la mission cite elle-même) : ni repository, ni stockage,
//     ni réseau, ni React ;
//   · recalculer un fait que la maison calcule déjà : le classement, la porte,
//     le titre, le repos, le dossier, la Mappe viennent de leurs fonctions ;
//   · `x || {}` sur un fait : « pas lu », « lu et vide » et « lu » sont trois
//     états, et une source absente se dit absente (`gemessen: false`).
// ============================================================
import { sagtNein } from "./werDaFrei1226.js"; import { wortAm } from "../verfuegbarkeit/wirksam1226.js";
import { frageKlar } from "./frageKlar1226.js"; import { mitZweiter, ohneFehlstart } from "./zweiFragen1225.js";
import { auftragEhrlich } from "./auftragOffen1224.js"; import { refusEhrlich } from "./refusRecht1224.js"; import { auftragGebiet } from "./gebiet1225.js"; import { ohneDatei } from "./listeDatei1224.js"; import { antwortStattFrage, ohneVerb } from "./antwortStattFrage1225.js";
import { clean, slug } from "../format.js"; import { nichtAllesGeladen } from "../planUngelesen.js";
import {
  normalisieren, relativesDatum, RELATIV, datumAus, uhrzeitAus, kwAus, jahrAus, monatVon,
} from "./lesehilfe.js";
// 07.10.2026 · SMART lot C partie 2 — le SECOND lecteur. Il ne remplace pas
// les motifs : il prend la phrase que les motifs n'ont pas reconnue.
import { lesen as grammatikLesen, zuFrage as grammatikZuFrage, zeitAus as grammatikZeitAus } from "./grammatik.js"; import { schalterAn as wochentagSchalterAn } from "../schalterKarte.js";   // SMART-FIN-1121 lot 6 (josan:wochentag_frage_1121)
import { fachFrageStellen, fachFrageErkennen, FACH, prozedurDarf, fachDarfPlan } from "./fachfragen.js";
import { dayDate, isoDay, isoWeek, berlinTag, berlinTagPlus } from "../dates.js";
import { weekEinsaetze, geplanteSchicht } from "../woche.js";
import { maByName } from "../lohn.js";
import { FUNKTIONS_KATALOG, FRUEHERE_KUERZEL, funktionsCode, normFunktion } from "../funktionen.js";
import { funktionslisteBauen } from "../funktionsliste.js";
import { naehe } from "../geo.js";
import { kandidatenBefund, qualifikationFuer } from "../planungsAssistent.js";
import { kandidatenLage } from "../ketten/abwesenheit.js";
import { schreibRollen, ansichtenVon } from "../roles.js"; import { hatRecht } from "../rechte.js";
import { sakraMappe, stummeAbschnitte } from "../sakra-mappe.js";
// 01.10.2026 · QM5 (lot G) — le registre des écarts se lit par le MODULE qui
// le sert déjà : la file de décision, l Audit-Probe et la chronique lisent ces
// mêmes fonctions. Aucune seconde lecture, aucune seconde borne.
import { nkSichtbarFuer, nkStatus, nkOffeneSchritte } from "../audit/nichtkonformitaeten.js";
import { SPERRE } from "../../modules/einsatzsteuerung/logic.js";
import { wasFehlt } from "../../modules/zeitbefund/logic.js";
import { LN_AKZEPTIERT_ST } from "../../modules/ln/logic.js";
import { rohVon } from "./freieSaetze1225.js"; import { merk } from "./lauf1226.js"; import { schriftlich, reinerSatz } from "./gesprochen.js"; import { einspringenFuer } from "./einspringenFuer.js"; import { lnWarteschlange, warteschlangeBilanz, dossierMeta } from "../../modules/ln/dossier.js"; import { wissenAn } from "./wissen/vertrag.js"; import { beispielPruefer, wissenStellen, wissenStellenFuerDomain, domainErkennen, ALLE_DOMAENEN, KETTE_DOMAENEN } from "./wissen/stellen.js"; import { zielFuerText } from "../smart/katalogZiel1214.js"; import { planbarFrageAn, nurFrage, fragtPlanbar } from "./wissen/planbar1224.js"; import { fragenTuer } from "./wissen/fragen/tuer.js"; import { SMART_KATALOG } from "../smart/katalog.js"; /* JOSAN VOLL (Z1, 13.12.2026) */ import { istBuero } from "../einsatzbereich.js"; import { szenarioStellen } from "./wissen/szenario.js";   // Z1 josan:voll_handeln_1213

const txt = (v) => clean(v == null ? "" : String(v));

/** Les six langues de l'app, dans l'ordre du sélecteur. */
export const SPRACHEN = Object.freeze(["de", "fr", "en", "tr", "pl", "ro"]);

/** Les trois questions de la première liste, celles du concept §3. */
export const FRAGE = Object.freeze({
  WER_KANN: "wer_kann",
  LN_VORBEREITEN: "ln_vorbereiten",
  WAS_FEHLT: "was_fehlt",
  // 01.10.2026 · Wortlaut 320 — LA JOURNÉE : qui travaille, qui est libre, qui
  // manque. Une date seule suffit pour la poser.
  TAGESLAGE: "tageslage",
  // 01.10.2026 · QM5, concept v4 lot G, poste 15 — LA QUALITÉ : « écarts
  // ouverts, mesures à vérifier ». Une seule famille pour les trois formes :
  // ce qui est ouvert, ce qui a dépassé sa date, et ce qui est ouvert SUR UN
  // CHANTIER. Le chantier n est pas une question de plus, c est un filtre.
  ABWEICHUNGEN: "abweichungen",
});

// ------------------------------------------------------------
//  LA NORMALISATION DU TEXTE — une seule, pour tous les motifs.
//  Minuscules, diacritiques retirés (le « ı » turc et le « ł » polonais ne se
//  décomposent pas : ils sont nommés), apostrophes typographiques ramenées à
//  « ' ». C'est sur ce texte que les motifs cherchent ; les NOMS (lieu,
//  client, fonction) se lisent sur le texte d'origine, casse comprise.
// ------------------------------------------------------------
//  07.10.2026 · SMART lot C — CES LECTEURS ONT DÉMÉNAGÉ, et c'est une
//  correction, pas un rangement : la grammaire du lot C (`grammatik.js`) lit
//  les mêmes dates, les mêmes heures et les mêmes semaines. Deux copies
//  auraient dérivé au premier correctif. Elles vivent maintenant dans
//  `lesehilfe.js` et sont RÉ-EXPORTÉES ici, pour que rien de ce qui les
//  importait déjà ne change de chemin.
export {
  normalisieren, relativesDatum, datumAus, uhrzeitAus, kwAus, jahrAus,
} from "./lesehilfe.js";

// ------------------------------------------------------------
//  ① LA RECONNAISSANCE — un motif par question et par langue.
//  L'ordre compte : la question du LN est cherchée d'abord, parce qu'elle
//  peut contenir « fehlt » ; celle de la Schicht en dernier.
// ------------------------------------------------------------
export const MOTIVE = Object.freeze({
  [FRAGE.LN_VORBEREITEN]: Object.freeze({
    de: /\b(bereite|vorbereiten|bereit ?machen)\b.*\b(ln|lnw|leistungsnachweis\w*)\b|\b(ln|lnw|leistungsnachweis\w*)\b.*\bvorbereiten\b/,
    fr: /\bprepar\w*\s+(les?|la|l'|mes|nos)\b.*\b(ln|lnw|justificatifs?)\b/,
    en: /\bprepare\b.*\b(ln|lnw|proofs?)\b/,
    tr: /\b(ln|lnw)\b.*\bhazirla\w*/,
    pl: /\bprzygotuj\w*\b.*\b(ln|lnw)\b/,
    ro: /\bpregate\w*\b.*\b(ln|lnw)\b/,
  }),
  [FRAGE.WER_KANN]: Object.freeze({
    de: /\bwer\s+(kann|konnte)\b/,
    fr: /\bqui\s+(peut|pourrait)\b/,
    en: /\bwho\s+(can|could)\b/,
    tr: /\bkim\b.*\b(yapabilir|alabilir)\b/,
    pl: /\bkto\s+(moze|mogl)\b/,
    ro: /\bcine\s+(poate|ar putea)\b/,
  }),
  [FRAGE.WAS_FEHLT]: Object.freeze({
    de: /\bwas\s+fehlt\b/,
    fr: /\b(qu'est-ce qui|que|qu'est ce qui)\s+(me\s+)?manque\b/,
    en: /\bwhat(\s+is|'s)?\s+(still\s+)?missing\b/,
    tr: /\beksik\b/,
    pl: /\b(czego|co)\s+(mi\s+)?brakuje\b/,
    ro: /\bce\s+(imi\s+)?lipseste\b/,
  }),
  // 01.10.2026 · QM5 — LA QUALITÉ. Le MOT du fait (écart, mesure, non-
  // conformité) suffit, dans les six langues : la question se pose aussi bien
  // « Welche Abweichungen sind offen? » que « Was ist bei Musterstadt offen? »
  // ou « Welche Maßnahme ist überfällig? ». Les mots ne sont pas ordonnés : on
  // cherche le mot du fait, et le reste de la phrase donne les paramètres.
  [FRAGE.ABWEICHUNGEN]: Object.freeze({
    de: /\b(abweichung\w*|nichtkonformitat\w*|ma(?:ss|\u00df)nahme\w*|mangel\w*)\b/,
    fr: /\b(ecart\w*|non[- ]conformite\w*|mesure\w*|manquement\w*)\b/,
    en: /\b(deviation\w*|non[- ]conformit\w*|corrective action\w*|finding\w*)\b/,
    tr: /\b(uygunsuzluk\w*|sapma\w*|onlem\w*|tedbir\w*)\b/,
    pl: /\b(odstepstw\w*|niezgodnosc\w*|dzialani\w*\s+koryguj\w*|uchybieni\w*)\b/,
    ro: /\b(abater\w*|neconformitat\w*|masur\w*\s+corectiv\w*|deficient\w*)\b/,
  }),
  // « wer arbeitet / ist eingeplant / ist frei / fehlt / ist krank » : le mot
  // interrogatif et un verbe de la journée, dans n'importe quel ordre.
  [FRAGE.TAGESLAGE]: Object.freeze({
    de: /\bwer\b.*\b(arbeitet|arbeiten|eingeplant|geplant|frei|fehlt|fehlen|krank|urlaub|abwesend|da ist|im einsatz)\b/,
    fr: /\bqui\b.*\b(travaille\w*|est planifie\w*|est libre|manque|est malade|est absent\w*|en conge)\b/,
    en: /\bwho\b.*\b(works?|is working|is planned|is free|is missing|is sick|is absent|is off)\b/,
    tr: /\bkim\b.*\b(calisiyor|planli|bos|eksik|hasta|izinli)\b/,
    pl: /\bkto\b.*\b(pracuje|jest zaplanowany|jest wolny|brakuje|jest chory|na urlopie)\b/,
    ro: /\bcine\b.*\b(lucreaza|este planificat|este liber|lipseste|este bolnav|in concediu)\b/,
  }),
});

/** Le mot interrogatif « qui », par langue : avec une DATE, il suffit à poser
 *  la question de la journée (Wortlaut 320 : « Wer am von 02.october 2026 »). */
/** Le mot « ouvert », par langue : avec un LIEU, il pose la question de la
 *  qualite sur ce chantier (QM5, concept v4 lot G). Seul, il ne pose rien. */
export const OFFEN_WORT = Object.freeze({
  de: /\boffen\w*\b/, fr: /\bouvert\w*\b/, en: /\bopen\b/,
  tr: /\bacik\w*\b/, pl: /\botwart\w*\b/, ro: /\bdeschis\w*\b/,
});

export const WER_WORT = Object.freeze({
  de: /\bwer\b/, fr: /\bqui\b/, en: /\bwho\b/, tr: /\bkim\b/, pl: /\bkto\b/, ro: /\bcine\b/,
});

/** La question reconnue et la langue dans laquelle elle a été posée, ou
 *  `null` : aucune question connue. Jamais une devinette. */
export function frageErkennen(text) {
  const n = normalisieren(text);
  if (!n.trim()) return null;
  //  BUGS-947/S034-4 — LA QUALITÉ PASSAIT DEVANT LA JOURNÉE, ET VOLAIT SES
  //  QUESTIONS. Les motifs de la qualité portent des mots courants suivis de
  //  `\w*` : le français « mesure\w* » attrape « qui travaille demain sur
  //  mesure », et la question de la journée partait vers les écarts. Les motifs
  //  de la journée sont les plus EXIGEANTS (le mot interrogatif ET un verbe de
  //  la journée) : ils passent donc devant, et ce qu'ils ne reconnaissent pas
  //  reste disponible pour la qualité. Aucune question de la qualité ne porte
  //  « wer … arbeitet », donc rien ne lui est pris en retour.
  //  (L'autre moitié du relevé — « Personalmangel » qui n'entre pas dans
  //  `\bmangel\w*\b` — n'est pas un défaut : un manque de personnel n'est pas
  //  une non-conformité de qualité, et le mot n'est employé nulle part dans
  //  l'app. La frontière de mot reste.)
  for (const id of [FRAGE.LN_VORBEREITEN, FRAGE.WER_KANN, FRAGE.WAS_FEHLT,
    FRAGE.TAGESLAGE, FRAGE.ABWEICHUNGEN]) {
    for (const sprache of SPRACHEN) {
      if (MOTIVE[id][sprache].test(n)) return { id, sprache };
    }
  }
  // Wortlaut 320 — LE MOT ET LA DATE SUFFISENT. « Wer am von 02.october 2026 »
  // ne porte aucun verbe : le « qui » de la langue et un jour (écrit ou
  // relatif) posent la question de la journée. Rien n'est deviné : sans date,
  // la question reste inconnue.
  for (const sprache of SPRACHEN) {
    if (WER_WORT[sprache].test(n) && (datumAus(text) || RELATIV.some(([re]) => re.test(n)))) {
      return { id: FRAGE.TAGESLAGE, sprache, nurWortUndDatum: true };
    }
  }
  // QM5 — « WAS IST BEI BAUSTELLE X OFFEN ? » NE PORTE AUCUN MOT DU FAIT.
  //  C est la troisieme forme de la famille, et elle ne se devine pas : il
  //  faut le mot « ouvert » ET un lieu, et il faut qu AUCUNE autre famille
  //  n ait reconnu la phrase. La reponse nomme ensuite le chantier qu elle a
  //  compris, pour qu une lecture fausse se voie du premier coup d oeil.
  for (const sprache of SPRACHEN) {
    if (OFFEN_WORT[sprache].test(n) && ortAus(text)) {
      return { id: FRAGE.ABWEICHUNGEN, sprache, nurOrtUndOffen: true };
    }
  }
  return null;
}

// ------------------------------------------------------------
//  ② LES PARAMÈTRES — chacun par son motif, aucun deviné.
// ------------------------------------------------------------
//  Les mois, la date et l'horaire se lisent dans `lesehilfe.js` (SMART lot C) :
//  la grammaire du lot C les lit aux mêmes caractères, et deux copies auraient
//  dérivé au premier correctif. `monatVon` est importé pour `ortAus`.

/** La fonction, lue au CATALOGUE de la maison (`FUNKTIONS_KATALOG`) : un code
 *  à trois chiffres, ou un sigle écrit en capitales (« SA », « BÜP »). Le
 *  sigle le plus long gagne (« SA W » avant « SA »). `null` si rien. */
export function funktionAus(text) {
  const t = String(text == null ? "" : text);
  const code = /\b(\d{3})\b/.exec(t);
  if (code && funktionsCode(code[1])) return normFunktion(code[1]);
  // 07.10.2026 : les sigles d'avant un renommage (« BE », « ATWS B ») se
  // lisent encore — une question ne suit pas le catalogue le jour même.
  const frueher = Object.entries(FRUEHERE_KUERZEL).flatMap(([c, ks]) => ks.map((k) => ({ code: c, k })));
  const sigel = [...FUNKTIONS_KATALOG.map((f) => ({ code: f.code, k: txt(f.kuerzel) })), ...frueher]
    .filter((f) => f.k)
    .sort((a, b) => b.k.length - a.k.length);
  for (const f of sigel) {
    const k = f.k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    if (new RegExp(`(^|[^\\p{L}\\d])${k}(?=$|[^\\p{L}\\d])`, "u").test(t)) return normFunktion(f.code);
  }
  return null;
}

/** Le lieu : le mot en capitale qui suit la préposition de la langue
 *  (« in », « à », « at », « w », « în ») ou qui porte le suffixe turc
 *  (« Musterstadt'ta »). Un sigle de fonction n'est jamais un lieu. */
export function ortAus(text) {
  const t = String(text == null ? "" : text).replace(/[’`´]/g, "'");
  const wort = "(\\p{Lu}[\\p{L}\\-]+(?:\\s+\\p{Lu}[\\p{L}\\-]+)*)";
  const kandidaten = [
    new RegExp(`(?:^|\\s)(?:in|bei|à|a|at|w|în|im)\\s+${wort}`, "gu"),
    new RegExp(`${wort}'(?:da|de|ta|te)\\b`, "gu"),
  ];
  const sigel = new Set([...FUNKTIONS_KATALOG.map((f) => txt(f.kuerzel).toUpperCase()),
    ...Object.values(FRUEHERE_KUERZEL).flat().map((k) => k.toUpperCase())]);
  for (const re of kandidaten) {
    for (let m = re.exec(t); m; m = re.exec(t)) {
      const o = txt(m[1]);
      // « Ekim'de » porte le suffixe turc d'un lieu, et c'est un MOIS : un
      // nom de mois n'est jamais un lieu.
      if (o && !sigel.has(o.toUpperCase()) && !/^(KW|LN|LNW)$/i.test(o)
        && !monatVon(normalisieren(o))) return o;
    }
  }
  return null;
}

//  `kwAus` et `jahrAus` vivent aussi dans `lesehilfe.js`.

// ------------------------------------------------------------
//  LE PLAN CHARGÉ — les seules semaines dont on peut parler.
// ------------------------------------------------------------
const wochenVon = (welt) => (welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null);
const jahrDerWoche = (w) => { const d = dayDate(w && w.monday, 3); return d ? d.getFullYear() : null; };

/** La semaine chargée qui porte ce jour, et l'index du jour, ou `null`. */
export function wocheFuerDatum(weeks, iso) {
  for (const w of (Array.isArray(weeks) ? weeks : [])) {
    if (!w) continue;
    for (let t = 0; t < 7; t += 1) if (isoDay(dayDate(w.monday, t)) === iso) return { week: w, tag: t };
  }
  return null;
}

/** L'année que le CONTEXTE établit pour un jour sans année : celle des
 *  semaines chargées, si elles n'en proposent qu'une. Deux années possibles,
 *  ou aucune, et c'est la question de précision qui part. */
export function jahrAusWochen(weeks, monat, tag) {
  const jahre = new Set();
  for (const w of (Array.isArray(weeks) ? weeks : [])) {
    for (let t = 0; t < 7; t += 1) {
      const d = dayDate(w && w.monday, t);
      if (d && d.getMonth() + 1 === monat && d.getDate() === tag) jahre.add(d.getFullYear());
    }
  }
  return jahre.size === 1 ? [...jahre][0] : null;
}

/** L'année ISO que le contexte établit pour une KW sans année. */
export function kwJahrAusWochen(weeks, kw) {
  const jahre = new Set();
  for (const w of (Array.isArray(weeks) ? weeks : [])) {
    const d = dayDate(w && w.monday, 0);
    if (d && isoWeek(d) === kw) jahre.add(jahrDerWoche(w));
  }
  return jahre.size === 1 ? [...jahre][0] : null;
}

/**  BUGS-947/S034-5 — TOUTES LES ANNÉES N'ONT PAS 53 SEMAINES. `kwAus` accepte
 *  1 à 53 sans regarder l'année, et `kwSpanne(53, 2026)` rendait
 *  2027-01-04..10 : la KW 1 DE 2027, une semaine que personne n'avait demandée.
 *  L'assistant répondait donc sur une autre semaine que celle de la question.
 *  Le 28 décembre appartient TOUJOURS à la dernière semaine ISO de son année :
 *  son numéro dit combien l'année en compte (52 ou 53). */
//  T-07 : la règle est descendue dans `lib/dates.js`, à côté d'`isoWeek` —
//  `fachfragen` en a besoin et ne peut pas l'importer d'ici (faktenraum
//  importe fachfragen : le cercle casse le chargement). Elle est redonnée
//  sous ses noms d'ici ; les lecteurs de ce module ne changent pas.
import { wochenImJahr, kwGibtEs } from "../dates.js";
export { wochenImJahr, kwGibtEs };

/** Le lundi et le dimanche d'une KW ISO, en jours ISO. */
export function kwSpanne(kw, jahr) {
  const j4 = new Date(jahr, 0, 4, 12);
  const mo = new Date(j4); mo.setDate(j4.getDate() - ((j4.getDay() + 6) % 7) + (kw - 1) * 7);
  const so = new Date(mo); so.setDate(mo.getDate() + 6);
  return { von: isoDay(mo), bis: isoDay(so) };
}

/** Les clients et les Baustellen que le plan chargé connaît. */
function bekannteNamen(weeks) {
  const kunden = new Set(), baustellen = new Set();
  for (const w of (Array.isArray(weeks) ? weeks : [])) {
    for (const b of ((w && w.blocks) || [])) {
      if (!b) continue;
      for (const t of (b.titles || [])) if (txt(t)) baustellen.add(txt(t));
      for (const d of (b.days || [])) if (d && txt(d.kunde)) kunden.add(txt(d.kunde));
    }
  }
  return { kunden: [...kunden], baustellen: [...baustellen] };
}
/** Le nom connu le plus long que la question contient, ou `null`. */
const imText = (text, namen) => {
  const n = ` ${normalisieren(text).replace(/[^a-z0-9]+/g, " ")} `;
  return namen.map((x) => ({ x, k: normalisieren(x).replace(/[^a-z0-9]+/g, " ").trim() }))
    .filter((e) => e.k.length >= 2 && n.includes(` ${e.k} `))
    .sort((a, b) => b.k.length - a.k.length)
    .map((e) => e.x)[0] || null;
};

// ------------------------------------------------------------
//  ③ LES DROITS — un refus nomme, et il nomme sa sortie.
//  Le droit de REGARDER vit dans les vues du profil (DISPO_ALLOW, roles.js) ;
//  le droit de PLANIFIER dans `DISPO_PLAN_SCHREIBT`. L'assistant ne s'en donne
//  aucun autre : il ne montre que ce que l'écran du profil montre déjà.
// ------------------------------------------------------------
const BEKANNT_NEUN = "Sag es bitte mit anderen Worten. Eine Person, eine Baustelle, ein Fahrzeug oder ein Tag im Satz hilft mir.";
export const REFUS = Object.freeze({
  leer: { code: "leer", text: "Bitte eine Frage eingeben." },
  nicht_erkannt: {
    code: "nicht_erkannt",
    text: "Diese Frage kenne ich nicht.",
    ausgang: BEKANNT_NEUN,
  },
  kein_recht_abweichungen: {
    code: "kein_recht",
    text: "Diese Frage ist für dein Profil nicht freigegeben.",
    ausgang: "Wer die Ansicht Abweichungen & Maßnahmen hat, kann sie stellen.",
  },
  kein_recht_plan: {
    code: "kein_recht",
    text: "Diese Frage ist für dein Profil nicht freigegeben.",
    ausgang: "Wer die Ansicht Wochenplan hat, kann sie stellen.",
  },
  kein_recht_planung: {
    code: "kein_recht",
    text: "Diese Frage ist für dein Profil nicht freigegeben.",
    ausgang: "Die Einsatzleitung, der Teamleiter oder die Geschäftsführung kann sie stellen.",
  },
  kein_recht_ln: {
    code: "kein_recht",
    text: "Diese Frage ist für dein Profil nicht freigegeben.",
    ausgang: "Wer die Ansicht Leistungsnachweise hat, kann sie stellen.",
  },
  keine_person: {
    code: "keine_person",
    text: "Diese Frage braucht eine angemeldete Person.",
    ausgang: "Melde dich mit deinem eigenen Zugang an und frage in deiner Mappe.",
  },
});

const darfPlanen = (k) => (k && schreibRollen("plan", null).includes(txt(k.drole)) ? null : REFUS.kein_recht_planung);
const darfLn = (k) => (k && ansichtenVon(txt(k.drole)).includes("ln") ? null : REFUS.kein_recht_ln);
const darfPlanLesen = (k) => (k && ansichtenVon(txt(k.drole)).includes("plan") ? null : REFUS.kein_recht_plan);
const personVon = (k) => (k && k.person && txt(k.person.name) ? { name: txt(k.person.name), maId: txt(k.person.maId) } : null);
const darfSchicht = (k) => (personVon(k) ? null : REFUS.keine_person);
// QM5 — LE DROIT SE JUGE AVANT TOUTE LECTURE, et il se juge sur la VUE du
//  registre, celle que le socle commun donne aux quinze profils. Un compte de
//  Mitarbeiter n'est pas un profil : il signale par son écran et voit les
//  siens, mais l'assistant ne lui récite pas le registre.
const darfAbweichungen = (k) => (k && ansichtenVon(txt(k.drole)).includes("abweichungen")
  ? null : REFUS.kein_recht_abweichungen);

/** Les questions de précision, en allemand : la formulation les traduit. */
export const PRAEZISIERUNG = Object.freeze({
  datum: "An welchem Tag?",
  jahr: "Welches Jahr?",
  uhrzeit: "Von wann bis wann?",
  funktion: "Welche Funktion?",
  kw: "Welche Kalenderwoche?",
  baustelle: "Welche Baustelle oder welcher Kunde?",
  baustelle_jahr: "Welche Baustelle, welches Jahr?",
});

/** La phrase de précision pour une liste de manques — une seule phrase,
 *  la plus utile : « Welche Baustelle, welches Jahr? » quand les deux
 *  manquent, comme le concept l'écrit. */
export function praezisierungFuer(fehlend) {
  const f = new Set(fehlend || []);
  if (f.has("baustelle") && f.has("jahr")) return PRAEZISIERUNG.baustelle_jahr;
  for (const k of ["datum", "kw", "baustelle", "jahr", "uhrzeit", "funktion"]) {
    if (f.has(k)) return PRAEZISIERUNG[k];
  }
  return null;
}

// ------------------------------------------------------------
//  ④ LA QUESTION ① — « Wer kann am <Datum> von <von> bis <bis> in <Ort>
//  die <Funktion> machen? »
// ------------------------------------------------------------
function werKannParameter(text, welt) {
  const weeks = wochenVon(welt);
  const d = datumAus(text);
  const zeit = uhrzeitAus(text, d ? d.roh : "");
  const funktion = funktionAus(text);
  const ort = ortAus(text);
  const fehlend = [];
  let jahr = d ? d.jahr : null;
  let jahrQuelle = jahr != null ? "frage" : null;
  if (d && jahr == null) {
    jahr = jahrAusWochen(weeks, d.monat, d.tag);
    if (jahr != null) jahrQuelle = "wochen";
  }
  const tagDatum = d ? null : wochentagDatum(text, welt && welt.jetzt);   // SMART-FIN-1121 lot 6 : « am Freitag » (AUS = null, comme hier)
  if (tagDatum) jahrQuelle = "relativ";
  if (!d && !tagDatum) fehlend.push("datum");
  else if (d && jahr == null) fehlend.push("jahr");
  if (!zeit) fehlend.push("uhrzeit");
  if (!funktion) fehlend.push("funktion");
  const datum = tagDatum || (d && jahr != null
    ? `${jahr}-${String(d.monat).padStart(2, "0")}-${String(d.tag).padStart(2, "0")}` : null);
  return { werte: { datum, jahrQuelle, von: zeit ? zeit.von : null, bis: zeit ? zeit.bis : null, funktion, ort }, fehlend };
}

export { ruheFuerAnfrage } from "./ruheAnfrage.js"; import { ruheFuerAnfrage } from "./ruheAnfrage.js";   // la mesure du repos vit à part, lue aussi par lib/planung/wochenVorschlag.js

/** La situation d'une personne de la liste, dans l'ordre de gravité du
 *  tableau du §3 : la pièce échue, le repos, le titre absent, puis la
 *  disponibilité (déclarée, non renseignée, non lue). */
export const SITUATION = Object.freeze({
  KOMPATIBEL: "kompatibel",
  RUHE: "ruhe",
  DOKUMENT: "dokument",
  SCHEIN_FEHLT: "schein_fehlt",
  VERFUEGBARKEIT_OFFEN: "verfuegbarkeit_offen",
  VERFUEGBARKEIT_UNGELESEN: "verfuegbarkeit_ungelesen",
  ABWESEND: "abwesend",
  SCHULUNG: "schulung",
  NICHT_VERFUEGBAR: "nicht_verfuegbar",
  UNBEKANNT: "unbekannt",
  GESPERRT_OHNE_GRUND: "gesperrt_ohne_grund",
});

const NUR_NACHWEIS = new Set([SITUATION.DOKUMENT, SITUATION.SCHEIN_FEHLT]);
const einsAn = () => { try { return wochentagSchalterAn("josan:zwilling_eins_1223") === true; } catch { return false; } };
const SPERR_SITUATION = [
  [SPERRE.DOKUMENT, SITUATION.DOKUMENT], [SPERRE.ABWESEND, SITUATION.ABWESEND],
  [SPERRE.SCHULUNG, SITUATION.SCHULUNG], [SPERRE.NICHT_VERFUEGBAR, SITUATION.NICHT_VERFUEGBAR],
  [SPERRE.UNBEKANNT, SITUATION.UNBEKANNT],
];

function fahrwegVon(sd, name, adresse) {
  if (!adresse) return { geschaetzt: false, grund: "ohne_ort" };
  const m = maByName(sd, name);
  if (!m || !txt(m.start)) return { geschaetzt: false, grund: "ohne_startadresse" };
  const n = naehe(m.start, adresse);
  return n.stufe ? { geschaetzt: true, stufe: n.stufe } : { geschaetzt: false, grund: "nicht_bestimmbar" };
}

function werKannAntwort(p, welt, drole = "") {
  const weeks = wochenVon(welt);
  const basis = { frage: FRAGE.WER_KANN, ...p };
  if (!weeks) return { ...basis, gemessen: false, grund: "plan_ungelesen" };
  const fund = wocheFuerDatum(weeks, p.datum);
  if (!fund) return { ...basis, gemessen: false, grund: "woche_nicht_geladen" };
  // Wortlaut 327 — sans le contexte du Planungsassistent (l'écran de
  // l'assistant ne le porte pas), la question n'est pas refusée : elle reçoit
  // qui PEUT travailler d'après les disponibilités, les absences et les
  // Nachweise, et la réponse dit que les règles de planification restent à
  // juger dans le Wochenplan. Aucun candidat n'est classé sans son contexte.
  if (!welt || typeof welt.ctxFuer !== "function") {
    return tagesAntwort({ datum: p.datum, jahrQuelle: p.jahrQuelle, funktion: p.funktion, blick: "kann" }, welt, drole);
  }
  const { week, tag } = fund;
  const dd = dayDate(week.monday, tag);
  const ctx = welt.ctxFuer(dd);
  const sd = (ctx && ctx.sd) || (welt.data && welt.data.stammdaten) || null;
  const bekannt = bekannteNamen(weeks);
  const ortBekannt = p.ort ? imText(p.ort, bekannt.baustellen) : null;
  const adresse = p.ort || null;
  // LE MÊME APPEL QUE L'ÉCRAN : `kandidatenBefund`, avec le contexte que
  // l'hôte passe à son propre Planungsassistent. La liste, son ordre et les
  // refus de la porte sont les siens, à la virgule près.
  const befund = kandidatenBefund(week, tag, ctx, { funktion: p.funktion, adresse });
  const lage = kandidatenLage(befund, {
    verfuegbarGelesen: welt.verfuegbarGelesen === true,
    meldung: ctx && typeof ctx.verfuegbar === "function" ? ctx.verfuegbar : null,
  });
  const qualis = ctx ? ctx.qualis : null;
  const personen = [];
  for (const k of lage.kandidaten) {
    const m = maByName(sd, k.name);
    const schein = qualifikationFuer(qualis, k.name, p.funktion, dd, m && m.id);
    const ruhe = ruheFuerAnfrage(week, tag, { name: k.name, von: p.von, bis: p.bis, funktion: p.funktion, ort: p.ort });
    let situation;
    if (schein === "abgelaufen") situation = SITUATION.DOKUMENT;
    else if (ruhe && ruhe.verstoss) situation = SITUATION.RUHE;
    else if (k.nachgereiht) situation = SITUATION.SCHEIN_FEHLT;
    else if (k.verfuegbarkeit === "will_arbeiten") situation = SITUATION.KOMPATIBEL;
    else if (k.verfuegbarkeit === "nicht_bewertet") situation = SITUATION.VERFUEGBARKEIT_UNGELESEN;
    else situation = SITUATION.VERFUEGBARKEIT_OFFEN;
    personen.push({ name: k.name, maId: (m && txt(m.id)) || "", rang: k.rang, frei: true,
      situation, schein, ruhe, verfuegbarkeit: k.verfuegbarkeit, gruende: [],
      fahrweg: fahrwegVon(sd, k.name, adresse) });
  }
  for (const g of befund.gesperrt.personen) {
    const codes = new Set((g.gruende || []).map((x) => x && x.code));
    const treffer = SPERR_SITUATION.find(([c]) => codes.has(c));
    const m = maByName(sd, g.name);
    personen.push({ name: g.name, maId: (m && txt(m.id)) || "", rang: null, frei: false,
      situation: treffer ? treffer[1] : SITUATION.GESPERRT_OHNE_GRUND,
      schein: null, ruhe: null, verfuegbarkeit: null, gruende: g.gruende || [], fahrweg: null });
  }
  // Une seule règle pour proposer (Chef, 18.12. ; partout le 23.12.) : proposé sauf si l'app le dit gesperrt. Le titre qui manque est déjà dit
  // dans la phrase de la personne ; qui l'a passe devant. Sous josan:zwilling_eins_1223, sinon la règle d'hier.
  if (einsAn()) for (const x of personen) if (x.frei && NUR_NACHWEIS.has(x.situation) && !(x.ruhe && x.ruhe.verstoss)) x.trotzNachweis = true; else if (x.frei && x.ruhe && x.ruhe.verstoss && x.ruhe.minuten > 0 && !wochentagSchalterAn("planung:arbzg_streng")) x.trotzNachweis = x.ruheKnapp = true;   // peu de repos : dit, proposé après tous les autres
  const trotz = (wer) => { const l = personen.filter((x) => x.trotzNachweis && wer(x)); return l.find((x) => !x.ruheKnapp) || l[0] || null; };
  const vorschlag = personen.find((x) => x.frei && x.situation === SITUATION.KOMPATIBEL) || trotz((x) => x.verfuegbarkeit === "will_arbeiten");
  const zuFragen = personen.find((x) => x.frei && x.situation === SITUATION.VERFUEGBARKEIT_OFFEN) || trotz((x) => x.verfuegbarkeit !== "will_arbeiten" && x.verfuegbarkeit !== "nicht_bewertet");
  const anfrage = { datum: p.datum, von: p.von, bis: p.bis, funktion: p.funktion, ort: p.ort,
    weekTag: week.tag, tag };
  for (const x of personen) x.gesten = gestenFuerPerson(x, anfrage, welt);
  return {
    ...basis, gemessen: true, weekTag: week.tag, tag, ortBekannt,
    befund, lage, personen,
    vorschlag: vorschlag ? vorschlag.name : null,
    keinScheinHinterlegt: befund.keinScheinHinterlegt === true,
    gesperrtAnzahl: befund.gesperrt.anzahl,
    wochengrenze: tag === 0 || tag === 6,
    gesten: [
      { id: "warum", art: "anzeigen", label: "Warum ansehen" },
      ...(vorschlag ? [ersatzGeste(vorschlag, anfrage, welt)] : []),
      ...(zuFragen ? [frageGeste(zuFragen, anfrage, welt)] : []),
    ],
  };
}

// ------------------------------------------------------------
//  LES GESTES — des DESCRIPTIONS, jamais des écritures. `geste.js` les
//  exécute après le oui, par la porte que l'hôte lui passe.
// ------------------------------------------------------------
/** « Préparer le remplacement » : la chaîne S3 quand l'hôte la porte, le
 *  Wochenplan du jour sinon — et la description le dit. */
function ersatzGeste(person, a, welt) {
  const kette = !!(welt && welt.ersatzKette === true);
  return { id: "ersatz_vorbereiten", art: "navigation", label: "Ersatz vorbereiten", person: person.name,
    ziel: kette
      ? { art: "kette", ersatz: person.name, ersatzMaId: person.maId || null, datum: a.datum,
        funktion: a.funktion, weekTag: a.weekTag, tag: a.tag }
      : { view: "plan", weekTag: a.weekTag, tag: a.tag },
    ueber: kette ? "kette" : "wochenplan" };
}

/** « Demander à <nom> » : une cloche au Mitarbeiter, adressée par son
 *  IDENTIFIANT. Sans identifiant, la geste se refuse en le disant : une cloche
 *  adressée à un nom n'atterrit chez personne. */
function frageGeste(person, a, welt = null) {
  const base = { id: "fragen", art: "meldung", label: "{name} fragen", werte: { name: person.name }, person: person.name };
  if (!person.maId) {
    return { ...base, meldung: null,
      refus: { code: "ohne_kennung", text: "Ohne Personalkennung lässt sich niemand benachrichtigen." } };
  }
  //  L1 · 30.11.2026 (audit des circuits, C25-VERF) — LA RÉPONSE DOIT ÊTRE POSSIBLE. Le Mitarbeiter
  //  répond dans « Profil » (MEINE VERFÜGBARKEIT, App.jsx), qui ne montre QUE les 21 jours à partir
  //  d'aujourd'hui (heute … heute + 20). Une question sur un jour passé ou plus lointain lui demandait
  //  un geste que son écran n'offre pas : la geste se refuse en le disant.
  //  Sous read_from["assistent:verfuegbarkeit_fenster_1130"] = "an" (AUS par défaut : la geste d'hier).
  const heute = fensterSchalterAn() ? berlinTag((welt && welt.jetzt) || new Date()) : null;
  const bis = heute ? berlinTagPlus(heute, VERFUEGBARKEIT_FENSTER_TAGE - 1) : null;
  if (heute && a && a.datum && (String(a.datum) < heute || (bis && String(a.datum) > bis))) {
    return { ...base, meldung: null,
      refus: { code: "ausserhalb_fenster", text: "Die Verfügbarkeit lässt sich nur für heute und die nächsten drei Wochen eintragen." } };
  }
  return { ...base, refus: null, meldung: {
    id: `assistent:verfuegbarkeit:${person.maId}:${a.datum}:${anfrageMarke(welt)}`,   // F1 (M3 vague 3, 30.11, C25) : l'INSTANT de la demande dans l'id — sous glocke:keine_auferstehung_1064, une 2e demande du même jour à l'id fixe (retirée par la réponse) n'arrivait jamais
    an: "ma:" + person.maId, typ: "verfuegbarkeit_anfrage", prioritaet: "info",
    titel: "Verfügbarkeit angefragt",
    text: "Die Disposition fragt, ob du an diesem Tag arbeiten kannst. Bitte trage deine Verfügbarkeit ein.",
    stuecke: { datum: a.datum, von: a.von, bis: a.bis, funktion: a.funktion, ort: a.ort || null },
    //  AUDIT-2 S7 (07.11) : le clic n'ouvrait rien. La disponibilité se saisit
    //  dans « Profil » (MaProfil, App.jsx) : la cloche y mène.
    ziel: { tab: "profil" },
  } };
}

/** L1 · 30.11 (C25) : les jours que « MEINE VERFÜGBARKEIT » (Profil du Mitarbeiter, App.jsx) laisse saisir. */
export const VERFUEGBARKEIT_FENSTER_TAGE = 21;
export const VERFUEGBARKEIT_FENSTER_SCHALTER = "assistent:verfuegbarkeit_fenster_1130";
function fensterSchalterAn() { try { return wochentagSchalterAn(VERFUEGBARKEIT_FENSTER_SCHALTER) === true; } catch { return false; } } function anfrageMarke(welt) { const t = welt && welt.jetzt ? new Date(welt.jetzt).getTime() : NaN; return String(Number.isFinite(t) ? t : Date.now()); }   // F1 (C25) : l'instant de la demande (ms), celui de la question posée

function gestenFuerPerson(x, a, welt) {
  const g = [{ id: "warum", art: "anzeigen", label: "Warum ansehen", person: x.name }];
  const will = x.trotzNachweis && x.verfuegbarkeit === "will_arbeiten";
  if (x.situation === SITUATION.KOMPATIBEL || will) g.push(ersatzGeste(x, a, welt));
  if (x.situation === SITUATION.VERFUEGBARKEIT_OFFEN || (x.trotzNachweis && !will && x.verfuegbarkeit !== "nicht_bewertet")) g.push(frageGeste(x, a, welt));
  if (x.situation === SITUATION.DOKUMENT) {
    g.push({ id: "dokument_oeffnen", art: "navigation", label: "Nachweislücke öffnen", person: x.name,
      ziel: { view: "dokumente", maId: x.maId || null } });
  }
  if (x.situation === SITUATION.RUHE) g.push({ id: "ruheregel", art: "anzeigen", label: "Ruheregel zeigen", person: x.name });
  return g;
}

// ------------------------------------------------------------
//  ⑤ LA QUESTION ② — « Bereite den LN der KW <n> für <Kunde> vor ».
//  « doit préciser le chantier et l'année si le contexte ne les établit
//  pas » (§11). « Il ne crée pas un deuxième LN parce que le premier traverse
//  deux KW » (§3).
// ------------------------------------------------------------
function lnParameter(text, welt) {
  const weeks = wochenVon(welt);
  const kw = kwAus(text);
  const bekannt = bekannteNamen(weeks);
  const kunde = imText(text, bekannt.kunden);
  const baustelle = kunde ? null : imText(text, bekannt.baustellen);
  let jahr = jahrAus(text);
  let jahrQuelle = jahr != null ? "frage" : null;
  if (jahr == null && kw != null) {
    jahr = kwJahrAusWochen(weeks, kw);
    if (jahr != null) jahrQuelle = "wochen";
  }
  const fehlend = [];
  //  S034-5 : une KW que l'année ne porte pas n'est pas une KW connue. On
  //  REDEMANDE la semaine au lieu de répondre sur celle de l'année suivante.
  const kwEcht = jahr == null ? kw : (kwGibtEs(kw, jahr) ? kw : null);
  if (kwEcht == null) fehlend.push("kw");
  if (!kunde && !baustelle) fehlend.push("baustelle");
  if (jahr == null) fehlend.push("jahr");
  return { werte: { kw: kwEcht, jahr, jahrQuelle, kunde, baustelle }, fehlend };
}

const gleich = (a, b) => normalisieren(a).trim() === normalisieren(b).trim();

/** La semaine ISO d'un jour écrit, « AAAA-Wnn », ou `null`. L'année est celle
 *  du JEUDI de cette semaine (règle ISO) : la KW 1 de 2027 commence le
 *  04.01.2027, et la KW 53 de 2026 finit le 03.01.2027. Midi, pour qu'aucun
 *  fuseau du poste ne déplace le jour (S035-1, S035-2). */
const wochenSchluessel = (tag) => {
  const d = new Date(`${txt(tag)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const donnerstag = new Date(d);
  donnerstag.setHours(0, 0, 0, 0);
  donnerstag.setDate(donnerstag.getDate() + 3 - ((donnerstag.getDay() + 6) % 7));
  return `${donnerstag.getFullYear()}-W${String(isoWeek(d)).padStart(2, "0")}`;
};

function lnAntwort(p, welt) {
  const weeks = wochenVon(welt);
  const basis = { frage: FRAGE.LN_VORBEREITEN, ...p };
  const spanne = kwSpanne(p.kw, p.jahr);
  let alle;
  if (welt && Array.isArray(welt.dossiers)) alle = welt.dossiers;
  else if (weeks && welt && welt.lnState && typeof welt.lnState === "object") {
    alle = lnWarteschlange(weeks, welt.lnState, { kunden: welt.kunden || null,
      stammdaten: (welt.data && welt.data.stammdaten) || null });
  } else return { ...basis, gemessen: false, grund: weeks ? "ln_ungelesen" : "plan_ungelesen", spanne };
  // UN DOSSIER, UNE FOIS. Sa période chevauche la KW : il entre, entier, et
  // jamais une seconde fois — même s'il traverse deux semaines.
  const gesehen = new Set();
  const dossiers = [];
  for (const d of alle) {
    if (!d || !d.zeitraum || gesehen.has(d.id)) continue;
    if (!(d.zeitraum.von <= spanne.bis && d.zeitraum.bis >= spanne.von)) continue;
    if (p.kunde && !gleich(d.kunde, p.kunde)) continue;
    if (p.baustelle && !gleich(d.titel, p.baustelle)) continue;
    gesehen.add(d.id);
    dossiers.push(d);
  }
  const zbGelesen = !!(welt && Array.isArray(welt.zeitbefunde));
  const liste = dossiers.map((d) => {
    const meta = d.status ? dossierMeta(d.status) : null;
    //  BUGS-947/S035-1, S035-2 — DEUX SEMAINES DE MÊME NUMÉRO N'EN FONT PAS
    //  UNE. On ne comparait que le NUMÉRO de semaine : une période qui court de
    //  la KW 41 de 2026 à la KW 41 de 2027 (ou d'exactement 52 semaines)
    //  rendait `ueberKw: false`, et le dossier ne portait pas la marque « il
    //  traverse plusieurs semaines ». Et une borne illisible rendait
    //  `NaN !== NaN`, c'est-à-dire VRAI : une marque posée sur une période
    //  qu'on n'avait pas su lire. On compare donc l'ANNÉE DE LA SEMAINE et son
    //  numéro, et une borne illisible ne pose plus de marque.
    const kwVon = wochenSchluessel(d.zeitraum.von);
    const kwBis = wochenSchluessel(d.zeitraum.bis);
    const ueberKw = !!(kwVon && kwBis) && kwVon !== kwBis;
    const fehlt = zbGelesen ? fehlendeIst(d, welt.zeitbefunde) : null;
    return {
      id: d.id, titel: d.titel, kunde: d.kunde, zeitraum: d.zeitraum, weekTag: d.weekTag, bi: d.bi,
      status: d.status, statusLabel: meta ? meta.label : null, statusSatz: meta ? meta.satz : null,
      ueberKw, fehlt,
      sperrt: (d.checkliste || []).filter((c) => c && c.schwere === "sperrt").map((c) => ({ code: c.code, text: c.text })),
      gesten: [
        { id: "dossier_oeffnen", art: "navigation", label: "Dossier öffnen",
          ziel: { view: "ln", unteransicht: "dossier", weekTag: d.weekTag, bi: d.bi, dossier: d.id } },
        // « Préparer ce qui peut l'être » : dans le dossier EXISTANT. Il n'y a
        // pas de geste « anlegen » — le banc le vérifie.
        { id: "im_dossier_vorbereiten", art: "navigation", label: "Im Dossier vorbereiten",
          ziel: { view: "ln", unteransicht: "vorbereitung", weekTag: d.weekTag, bi: d.bi, dossier: d.id } },
      ],
    };
  });
  return { ...basis, gemessen: true, spanne, dossiers: liste, bilanz: warteschlangeBilanz(dossiers),
    zeitbefundeGelesen: zbGelesen, gesten: [] };
}

/** Ce qui manque encore aux journées du dossier, au sens du Zeitbefund
 *  (`wasFehlt`) : la présence, la Durchführung, les heures réelles. Une
 *  journée sans Zeitbefund du tout se dit telle. */
function fehlendeIst(d, zeitbefunde) {
  const out = [];
  for (const t of (d.tage || [])) {
    if (!t || t.pflichtig === false) continue;
    const zbs = zeitbefunde.filter((z) => z && z.tag === t.datum && z.ort
      && String(z.ort.weekTag) === String(d.weekTag) && Number(z.ort.bi) === Number(d.bi));
    if (!zbs.length) { out.push({ datum: t.datum, was: "kein_zeitbefund", person: null }); continue; }
    for (const z of zbs) {
      for (const w of wasFehlt(z)) out.push({ datum: t.datum, was: w, person: txt(z.person && z.person.name) || null });
    }
  }
  return out;
}

// ------------------------------------------------------------
//  ⑥ LA QUESTION ③ — « Was fehlt für meine Schicht? » (la Sakra, sur son
//  téléphone). « La réponse porte sur sa Schicht et ses droits … Elle ne lui
//  expose pas les coûts salariaux ou les informations privées des
//  collègues. » La réponse est une LISTE BLANCHE de champs de la Mappe : rien
//  n'y entre qui n'a pas été choisi ici.
// ------------------------------------------------------------
function schichtAntwort(person, welt) {
  const basis = { frage: FRAGE.WAS_FEHLT, person: person.name };
  let mappe = welt && welt.mappe ? welt.mappe : null;
  // `sakraMappe` garde elle-même ses sources absentes (`{gemessen:false}`) :
  // on lui passe ce que l'hôte a, tel quel.
  if (!mappe && welt && welt.data) mappe = sakraMappe(welt.data, person.name, welt.mappeQuellen);
  if (!mappe || mappe.gemessen === false || !Array.isArray(mappe.schichten)) {
    return { ...basis, gemessen: false, grund: "plan_ungelesen", schichten: null, gesten: [] };
  }
  const schichten = mappe.schichten.map((s) => {
    const e = s.einsatz;
    const ort = { weekTag: e.weekTag, block: e.block, tag: e.tag };
    const punkte = [];
    for (const k of ((s.kopf && s.kopf.gelesen === true && s.kopf.punkte) || [])) {
      if (txt(k.text)) punkte.push({ art: "offen", text: k.text });
    }
    const ew = s.einweisung && s.einweisung.gemessen && s.einweisung.einweisung;
    // L'Einweisung se signe dans la Mappe elle-même : aucun autre écran à
    // ouvrir, donc aucun geste inventé — le point se DIT.
    if (ew && ew.pflicht && ew.offen) punkte.push({ art: "einweisung" });
    for (const dok of ((s.dokumente && s.dokumente.gemessen && s.dokumente.liste) || [])) {
      if ((dok.fuerMich || []).length && dok.offen > 0) {
        punkte.push({ art: "unterschrift", wort: dok.wort || "Dokument", ziel: { dokument: dok.id } });
      }
    }
    const nw = s.nachweis && s.nachweis.gemessen ? s.nachweis : null;
    if (nw && nw.pflichtig && !(nw.zustand && LN_AKZEPTIERT_ST.includes(nw.zustand))) {
      punkte.push({ art: "nachweis", ziel: { tab: "antr", teil: "ln", ...ort } });
    }
    const mat = s.material && s.material.gemessen ? s.material : null;
    if (mat && Array.isArray(mat.posten) && mat.posten.length) {
      punkte.push({ art: "material", posten: mat.posten.map((x) => x.name), ziel: { tab: "material" } });
    }
    for (const k of ((s.kontakte && s.kontakte.gemessen && s.kontakte.liste) || [])) {
      if (txt(k.telefon)) punkte.push({ art: "kontakt", name: txt(k.name), label: txt(k.label), telefon: txt(k.telefon) });
    }
    const stumm = stummeAbschnitte(s).filter((a) => ["einweisung", "nachweis", "dokumente", "material", "kontakte"].includes(a));
    return {
      einsatz: { baustelle: txt(e.baustelle), uhrzeit: txt(e.uhrzeit), funktion: txt(e.funktion), ...ort },
      punkte, stumm, kopfGelesen: !!(s.kopf && s.kopf.gelesen === true),
      gesten: punkte.filter((x) => x.ziel).map((x) => ({
        id: `zu_${x.art}`, art: "navigation", ziel: x.ziel,
        label: { unterschrift: "Zum Dokument", nachweis: "Zum Leistungsnachweis",
          material: "Zu meinem Material" }[x.art],
      })),
    };
  });
  return { ...basis, gemessen: true, schichten, gesten: [] };
}

// ------------------------------------------------------------
//  ⑥ bis · Wortlaut 320 — LA JOURNÉE : qui travaille, qui est libre, qui
//  manque. Tout vient du plan chargé (`weekEinsaetze`), de la liste des
//  Mitarbeiter et des Anträge ; trois états pour chaque source.
// ------------------------------------------------------------
function tagesParameter(text, welt) {
  const weeks = wochenVon(welt);
  const d = datumAus(text);
  const fehlend = [];
  let datum = null, jahrQuelle = null;
  if (d) {
    let jahr = d.jahr;
    jahrQuelle = jahr != null ? "frage" : null;
    if (jahr == null) { jahr = jahrAusWochen(weeks, d.monat, d.tag); if (jahr != null) jahrQuelle = "wochen"; }
    if (jahr == null) fehlend.push("jahr");
    else datum = `${jahr}-${String(d.monat).padStart(2, "0")}-${String(d.tag).padStart(2, "0")}`;
  } else {
    datum = relativesDatum(text, welt && welt.jetzt) || wochentagDatum(text, welt && welt.jetzt);   // SMART-FIN-1121 lot 6 : « am Freitag » (AUS = null, comme hier)
    if (datum) jahrQuelle = "relativ"; else fehlend.push("datum");
  }
  return { werte: { datum, jahrQuelle }, fehlend };
}

// ============================================================
//  SMART-FIN-1121 · LOT 6 — UN JOUR DE LA SEMAINE EST UNE DATE.
//  « Wer arbeitet am Freitag? » recevait « An welchem Tag? » : la grammaire
//  lisait le jour, la famille était reconnue, mais les paramètres ne savaient
//  faire une date que d'une date écrite ou d'un mot relatif (heute, morgen).
//  Sous la clé NEUVE AUS read_from["josan:wochentag_frage_1121"] === "an"
//  (fiche docs/schalter/josan-wochentag-frage-1121.md), un jour de la semaine
//  désigne sa PROCHAINE occurrence APRÈS aujourd'hui (le même jour = dans sept jours)
//  (jour de Berlin, n°252) ; avec « nächste Woche », ce jour de la semaine
//  calendaire suivante. Une date écrite ou un mot relatif gagnent toujours
//  (cette fonction n'est appelée qu'après eux). La date est DITE dans la
//  réponse, comme pour « morgen ». AUS = `null` : la question en retour d'hier.
// ============================================================
export const WOCHENTAG_FRAGE_SCHALTER = "josan:wochentag_frage_1121";
export function wochentagFrageAn() {
  try { return wochentagSchalterAn(WOCHENTAG_FRAGE_SCHALTER) === true; } catch { return false; }
}
function wochentagDatum(text, jetzt) {
  if (!wochentagFrageAn()) return null;
  let z;
  try { z = grammatikZeitAus(text, jetzt || null); } catch { return null; }
  if (!z || z.wochentag == null || z.datum || z.iso) return null;
  const heute = berlinTag(jetzt) || berlinTag(new Date());
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(heute || ""));
  if (!m) return null;
  const wt = (new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7;   // 0 = lundi, comme la grammaire
  const plus = z.naechsteWoche ? (7 - wt) + z.wochentag : ((z.wochentag - wt + 7) % 7) || (/(?:^|\s)(?:nächste|kommende)[nrsm]?\s/iu.test(String(text)) ? 7 : 0);   // une question posée un vendredi sur « Freitag » parle d'aujourd'hui ; « nächsten Freitag » : dans sept jours (COORD, 25.12 ; avant : toujours sept jours, 22.11)
  return berlinTagPlus(heute, plus) || null;
}

// 23.12.2026 — « abwesend » : eine Krankmeldung, wie der Server sie dem gibt, der den Grund nicht lesen darf. Sie zählte hier nicht, die Person galt als frei.
const ABWESENHEIT_TYP = ["urlaub", "krank", "abwesend"];
/** Wer den Grund einer Abwesenheit schon heute lesen darf (dieselben zwei Rechte wie am Server, 040770). Alle anderen lesen « abwesend ». */
export const grundLesbar = (drole) => !!txt(drole) && (hatRecht("personal.gesundheit_lesen", txt(drole), ["master", "chefin", "verwaltung"]) || hatRecht("lohn.betraege_lesen", txt(drole), ["master", "chefin", "lohn"]));
const ABWESENHEIT_STATUS = ["genehmigt", "eingereicht", "in_pruefung"];

/** La disponibilité déclarée d'une personne (Wortlaut 327). */
export const MELDUNG = Object.freeze({ WILL: "will", NEIN: "nein", OFFEN: "offen", UNGELESEN: "ungelesen" });

/** D'où vient la déclaration : la carte `welt.verfuegbarkeit` (par identifiant
 *  de Mitarbeiter, puis par jour ISO), sinon la fonction du contexte du
 *  Planungsassistent quand l'hôte la porte et dit l'avoir lue. `null` = non lu. */
function meldungLeser(welt, fund) {
  const karte = welt && welt.verfuegbarkeit;
  if (karte && typeof karte === "object") {
    return (m, iso) => { const eigene = m && m.id ? karte[m.id] : null; return eigene ? txt(eigene[iso]) : ""; };
  }
  if (welt && welt.verfuegbarGelesen === true && typeof welt.ctxFuer === "function") {
    const ctx = welt.ctxFuer(dayDate(fund.week.monday, fund.tag));
    if (ctx && typeof ctx.verfuegbar === "function") return (m) => txt(ctx.verfuegbar(m.name));
  }
  return null;
}

/** Les personnes qui ne sont ni planifiées ni absentes ce jour-là, chacune
 *  avec sa déclaration et ses fonctions. Avec une fonction demandée
 *  (`p.funktion`), `passt` dit si son Nachweis la couvre : « ja », « fehlt »,
 *  « abgelaufen », « unbekannt » (fonction sans exigence) ou « ungelesen ». */
function kannArbeiten(p, welt, liste, frei, fund) {
  const leser = meldungLeser(welt, fund);
  const qualis = welt && Array.isArray(welt.qualis) ? welt.qualis
    : (welt && typeof welt.ctxFuer === "function" ? ((welt.ctxFuer(dayDate(fund.week.monday, fund.tag)) || { qualis: null }).qualis) : null);
  const qualisGelesen = Array.isArray(qualis);
  const dd = dayDate(fund.week.monday, fund.tag);
  const sd = welt && welt.data ? welt.data.stammdaten : null;
  const karte = welt && welt.maFunktionen && typeof welt.maFunktionen === "object" ? welt.maFunktionen : null;
  // 01.10.2026 · Wortlaut 329 (vu à l'écran) — LES FONCTIONS D'UN HOMME
  // VIENNENT DE LA MAISON, pas des seuls Nachweise. `funktionslisteBauen`
  // (lib/funktionsliste.js, clause 259) lit la Zuordnung de la Verwaltung,
  // puis la fiche, et PROPOSE ce que le Schein, les Schichten passées et la
  // Dispo laissent penser. La première version ne lisait que `qualis` : un
  // Sicherungsposten, dont la fonction n'exige aucun titre, sortait « kein
  // Nachweis » alors qu'il est planifié chaque jour dans cette fonction.
  const fl = funktionslisteBauen({ sd, wochen: wochenVon(welt), qualis, heute: p.datum, maFunktionen: karte });
  const zeile = new Map(fl.zeilen.map((z) => [z.name.toLowerCase(), z]));
  const fn = p.funktion ? normFunktion(p.funktion) : null;
  const freiSet = new Set(frei.map((n) => n.toLowerCase()));
  const personen = liste.filter((m) => m && freiSet.has(txt(m.name).toLowerCase())).map((m) => {
    const name = txt(m.name), maId = txt(m.id);
    const eigen = leser ? leser(m, p.datum) : null, wort = wortAm(m, p.datum, eigen), roh = !wort ? eigen : wort.wort === "nein" ? "nein" : eigen === "nein" ? "" : eigen;
    const meldung = roh === null ? MELDUNG.UNGELESEN : roh === "plus" ? MELDUNG.WILL : roh === "nein" ? MELDUNG.NEIN : MELDUNG.OFFEN;
    const z = zeile.get(name.toLowerCase()) || null;
    const funktionen = z ? z.bestaetigt.slice() : [];
    const vermutet = z ? z.vorgeschlagen.map((v) => ({ code: v.code, quelle: v.quelle })) : [];
    const abgelaufen = [];
    if (qualisGelesen) {
      for (const f of FUNKTIONS_KATALOG) {
        if (qualifikationFuer(qualis, name, f.code, dd, maId) === "abgelaufen") abgelaufen.push(normFunktion(f.code));
      }
    }
    // Avec une fonction demandée : « ja » (confirmée, ou titre valable),
    // « vermutet » (le plan ou le titre le laisse penser, personne ne l'a
    // confirmé), « abgelaufen », « fehlt », « ungelesen » (rien n'a été lu).
    let passt = null;
    if (fn) {
      const q = qualifikationFuer(qualis, name, fn, dd, maId);
      if (q === "abgelaufen") passt = "abgelaufen";
      else if (funktionen.includes(fn) || q === "ja") passt = "ja";
      else if (vermutet.some((v) => v.code === fn)) passt = "vermutet";
      else if (!qualisGelesen && !fl.quellenGelesen.zuordnung && !funktionen.length) passt = "ungelesen";
      else passt = "fehlt";
    }
    return { name, maId, meldung, funktionen, vermutet, abgelaufen, passt };
  });
  return { personen, meldungGelesen: !!leser, qualisGelesen, zuordnungGelesen: fl.quellenGelesen.zuordnung, funktion: fn };
}

/** La journée demandée. `geplant` : les personnes planifiées (non stornées) ;
 *  `frei` : les Mitarbeiter de la liste qui ne le sont pas, ou `null` si la
 *  liste n'est pas lue ; `abwesend` : les absences qui couvrent le jour, ou
 *  `null` si les Anträge ne sont pas lus. */
/** « Wer ist Montag frei? » : die Freien stehen vorn, die Eingeplanten danach (A5, 25.12.2026). */
const NACH_FREI = /(?:^|[^\p{L}])(?:frei|verfügbar|übrig)(?![\p{L}])/iu;
export function tagesAntwort(p, welt, drole = "") {
  const grund = grundLesbar(drole);
  const weeks = wochenVon(welt);
  const basis = { frage: FRAGE.TAGESLAGE, ...p };
  if (!weeks) return { ...basis, gemessen: false, grund: "plan_ungelesen" };
  const fund = wocheFuerDatum(weeks, p.datum);
  if (!fund) return { ...basis, gemessen: false, grund: "woche_nicht_geladen" };
  const geplant = weekEinsaetze(fund.week)
    .filter((e) => e && e.tag === fund.tag && txt(e.name) && geplanteSchicht(e))   // revue 11.11 (P083-F5) : la même règle que la Lage (dispoHeute) — une Ausfallschicht n'est pas planifiée
    .map((e) => ({ name: txt(e.name), funktion: txt(e.funktion), baustelle: txt(e.baustelle),
      von: txt(e.von), bis: txt(e.bis), weekTag: e.weekTag }));
  const drin = new Set(geplant.map((x) => x.name.toLowerCase()));
  const sd = welt && welt.data && welt.data.stammdaten ? welt.data.stammdaten : null;
  const liste = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
  const antraege = welt && Array.isArray(welt.antraege) && (welt.antraege.length || !nichtAllesGeladen("state:antraege")) ? welt.antraege : null;   // 23.12. : gefallene Lesung → « nicht gelesen », nie « keine Abwesenheit »
  const gilt = antraege === null ? null : antraege
    .filter((a) => a && ABWESENHEIT_TYP.includes(txt(a.typ)) && ABWESENHEIT_STATUS.includes(txt(a.status)) && txt(a.von))
    .filter((a) => String(a.von).slice(0, 10) <= p.datum && String(a.bis || a.von).slice(0, 10) >= p.datum);
  const abwesend = gilt === null ? null : gilt
    .map((a) => ({ name: txt(a.name), typ: grund ? txt(a.typ) : "abwesend", genehmigt: txt(a.status) === "genehmigt",
      geplant: drin.has(txt(a.name).toLowerCase()) }));
  // Qui est en congé ou malade APPROUVÉ n'est pas « libre » : il sort de la
  // liste. Une absence seulement demandée ne retire personne (rien n'est
  // décidé), et des Anträge non lus ne retirent personne non plus.
  // 23.12.2026 : wer krank gemeldet ist, ist nicht frei, auch bevor jemand die Meldung bestätigt hat.
  const weg = new Set((gilt || []).filter((a) => txt(a.status) === "genehmigt" || txt(a.typ) !== "urlaub").map((a) => txt(a.name).toLowerCase()));
  const nein = new Map((liste || []).filter(Boolean).map((m) => [m, sagtNein(m, p.datum)]).filter(([, w]) => w));   // A1 26.12 : das Wort der Einsatzleitung (« Wer ist da? »)
  const frei = liste === null ? null : liste.filter((m) => !nein.has(m))
    .filter((m) => m && txt(m.name) && m.aktiv !== false && !m.archiviert && !m.ausgetreten && !istBuero(m))   // EXT-15 : Büro-Personal ist nie « frei für die Baustelle »
    .map((m) => txt(m.name)).filter((n) => !drin.has(n.toLowerCase()) && !weg.has(n.toLowerCase()));
  // Wortlaut 323 (« erweitern les question qu on peut poser ») et
  // Wortlaut 327 — QUI PEUT TRAVAILLER, au-delà de ce qui est planifié : pour
  // chaque personne ni planifiée ni absente, sa disponibilité DÉCLARÉE et les
  // fonctions que ses Nachweise couvrent ce jour-là. `null` quand la liste
  // des Mitarbeiter n'est pas lue.
  // Wer laut Einsatzleitung nicht da ist, steht dort unter « nicht verfügbar » ; wer nicht mehr hier arbeitet, nirgends.
  const gesagt = [...nein].filter(([m, w]) => w.quelle === "leitung" && m.aktiv !== false && !istBuero(m) && !drin.has(txt(m.name).toLowerCase()) && !weg.has(txt(m.name).toLowerCase())).map(([m]) => txt(m.name));
  const kann = liste === null ? null : kannArbeiten(p, welt, liste, [...frei, ...gesagt], fund);
  const zeiten = [...new Set(geplant.filter((x) => x.von && x.bis).map((x) => `${x.von}-${x.bis}`))];
  return { ...basis, gemessen: true, weekTag: fund.week.tag, geplant, frei, abwesend, zeiten, kann, gesten: [
    { id: "wochenplan_oeffnen", art: "navigation", label: "Wochenplan öffnen", ziel: { view: "plan", weekTag: fund.week.tag } },
  ] };
}


// ------------------------------------------------------------
//  LA QUALITÉ — « Welche Abweichungen sind offen ? » (concept v4, lot G,
//  poste 15 : « écarts ouverts, mesures à vérifier »).
//
//  AUCUNE SECONDE LECTURE, AUCUNE SECONDE BORNE. Le registre vient de l'hôte
//  dans `welt.abweichungen`, exactement comme le plan vient dans `welt.data` ;
//  ce qu'une personne en voit est décidé par `nkSichtbarFuer`, la fonction que
//  l'écran du registre et celui du Mitarbeiter appellent déjà. Un assistant
//  qui referait ce filtre divergerait au premier correctif.
//
//  TROIS ÉTATS, JAMAIS UN ZÉRO INVENTÉ. Sans registre lu, la réponse dit
//  « nicht gemessen » et ne montre aucune liste : une liste vide dirait « rien
//  à faire », et le nombre d'écarts ouverts est un chiffre que la Deutsche
//  Bahn lira.
// ------------------------------------------------------------

/** Le chantier demandé reconnaît le chantier du dossier : « Musterstadt »
 *  trouve « Musterstadt Hbf ». La comparaison se fait sur le texte réduit,
 *  jamais sur l'identifiant, que la question ne porte pas. */
function ortPasst(frageOrt, zielName) {
  const a = slug(txt(frageOrt));
  const b = slug(txt(zielName));
  if (!a) return true;
  if (!b) return false;
  // L'ÉGALITÉ ET LE DÉBUT SE SUFFISENT À EUX-MÊMES : « Musterstadt » trouve
  //  « Musterstadt Hbf », et l'inverse aussi. Le MORCEAU au milieu d'un nom ne
  //  vaut qu'à partir de trois lettres : « a » trouverait tous les chantiers
  //  de la maison, et la réponse dirait « à a, trois écarts sont ouverts »
  //  pour un filtre qui n'a rien filtré.
  return b === a || b.startsWith(a + "-") || a.startsWith(b + "-")
    || (a.length >= 3 && b.includes(a));
}

/** Un dossier, réduit à ce qu'une réponse en dit. */
const nkKarte = (n) => ({
  id: txt(n.id),
  titel: txt(n.titel),
  stand: nkStatus(n),
  ort: txt(n.ziel && n.ziel.bezeichnung) || txt(n.ziel && n.ziel.id),
  //  BUGS-947/S035-5 — `erfasstAm` est écrit en ISO complet
  //  (`new Date().toISOString()`, notation/repository.js l.156) : la tranche
  //  rendait le jour UTC, qui est encore la VEILLE entre minuit et deux heures
  //  du matin à Berlin. Une non-conformité saisie à 00:30 se datait de la
  //  veille sous les yeux de celui qui venait de l'écrire (étalon n°252).
  erfasstAm: berlinTag(txt(n.erfasstAm)) || txt(n.erfasstAm).slice(0, 10),
  schwere: txt(n.schwere) || null,
});

/** La situation de la qualité pour CETTE personne.
 *
 *  @param p     `{ ort, drole, person, schreibRechte, blick }` — le chantier
 *               demandé (ou `null`), et de quoi juger ce qu'elle voit.
 *  @param welt  `welt.abweichungen` : le registre, tel que l'hôte le tient.
 */
export function abweichungenAntwort(p, welt) {
  const basis = { frage: FRAGE.ABWEICHUNGEN, ort: txt(p && p.ort) || null,
    blick: txt(p && p.blick) || "offen" };
  const roh = welt && welt.abweichungen;
  if (!Array.isArray(roh)) return { ...basis, gemessen: false, grund: "abweichungen_ungelesen" };

  const sichtbar = nkSichtbarFuer(roh, {
    drole: txt(p && p.drole),
    person: (p && p.person) || null,
    schreibRechte: (p && p.schreibRechte) || null,
  });
  const imOrt = sichtbar.filter((n) => n && ortPasst(basis.ort, n.ziel && n.ziel.bezeichnung));
  const offen = imOrt.filter((n) => !n.abschluss).map(nkKarte);
  const schritte = nkOffeneSchritte(imOrt, { jetzt: welt && welt.jetzt });

  // Les blocs de la réponse suivent l'ÉTAT DÉRIVÉ du dossier, dans l'ordre du
  // concept : on lit d'abord ce qui n'a pas bougé, puis ce qui avance.
  const nachStand = [];
  for (const k of offen) {
    let b = nachStand.find((x) => x.stand === k.stand);
    if (!b) { b = { stand: k.stand, fakten: [] }; nachStand.push(b); }
    b.fakten.push(k);
  }

  return {
    ...basis,
    gemessen: true,
    stichtag: schritte.stichtag,
    offen,
    nachStand,
    ueberfaellig: schritte.fristUeberschritten.map((m) => ({
      id: txt(m.id), nk: txt(m.nk), titel: txt(m.titel),
      verantwortlich: txt(m.verantwortlich), frist: txt(m.frist),
      ort: txt(m.ziel && m.ziel.bezeichnung),
    })),
    wirksamkeitOffen: schritte.wirksamkeitOffen.map((m) => ({
      id: txt(m.id), nk: txt(m.nk), titel: txt(m.titel),
      ort: txt(m.ziel && m.ziel.bezeichnung),
    })),
    // UN SEUL GESTE, ET IL N'ÉCRIT RIEN : l'écran du registre, où chaque geste
    // garde sa propre porte. L'assistant propose, il n'exécute pas à sa place.
    gesten: [{ id: "abweichungen_oeffnen", art: "navigation",
      label: "Abweichungen öffnen", ziel: { view: "abweichungen" } }],
  };
}

/** Les propositions cliquables pour compléter une question incomplète : le
 *  texte à AJOUTER à la question. Les horaires viennent des Schichten du
 *  jour, les fonctions du catalogue de la maison. */
export function vorschlaegeFuer(fehlend, teil) {
  const f = new Set(fehlend || []);
  const out = [];
  if (f.has("uhrzeit")) {
    for (const z of ((teil && teil.zeiten) || []).slice(0, 4)) out.push({ art: "uhrzeit", text: z.replace("-", "–"), einsetzen: ` ${z}` });
  }
  if (f.has("funktion")) {
    const sigel = [...new Set(FUNKTIONS_KATALOG.map((x) => txt(x.kuerzel)).filter(Boolean))].slice(0, 8);
    for (const s of sigel) out.push({ art: "funktion", text: s, einsetzen: ` ${s}` });
  }
  return out;
}

// ------------------------------------------------------------
//  ⑦ LE REGISTRE — une entrée par question : ses paramètres, son droit, sa
//  fonction qui répond. Un banc lit ce registre ; l'écran aussi.
// ------------------------------------------------------------
export const FRAGEN = Object.freeze({
  [FRAGE.WER_KANN]: Object.freeze({
    id: FRAGE.WER_KANN,
    beispiel: "Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?",
    parameter: ["datum", "uhrzeit", "ort", "funktion"],
    pflicht: ["datum", "jahr", "uhrzeit", "funktion"],
    quelle: "planungsAssistent.kandidatenBefund",
    // La vue qui porte le droit, pour le relais entre profils (§7.3).
    ansicht: "plan",
    darf: darfPlanen,
  }),
  [FRAGE.LN_VORBEREITEN]: Object.freeze({
    id: FRAGE.LN_VORBEREITEN,
    beispiel: "Bereite den LN der KW 40 für Musterbahn vor",
    parameter: ["kw", "kunde", "baustelle", "jahr"],
    pflicht: ["kw", "baustelle", "jahr"],
    quelle: "ln/dossier.lnWarteschlange",
    ansicht: "ln",
    darf: darfLn,
  }),
  [FRAGE.WAS_FEHLT]: Object.freeze({
    id: FRAGE.WAS_FEHLT,
    beispiel: "Was fehlt für meine Schicht?",
    parameter: [],
    pflicht: [],
    quelle: "sakra-mappe.sakraMappe",
    // Les onglets du Mitarbeiter ne sont pas des vues du menu : aucune vue,
    // donc aucun relais possible, et c est DIT au lieu d etre devine.
    ansicht: null,
    darf: darfSchicht,
  }),
  [FRAGE.ABWEICHUNGEN]: Object.freeze({
    id: FRAGE.ABWEICHUNGEN,
    beispiel: "Welche Abweichungen sind offen?",
    parameter: ["ort"],
    // Le chantier est un FILTRE, pas une condition : sans lui, la réponse
    // porte sur toute la maison, ce qui est la question la plus fréquente.
    pflicht: [],
    quelle: "audit/nichtkonformitaeten.nkSichtbarFuer",
    ansicht: "abweichungen",
    darf: darfAbweichungen,
  }),
  [FRAGE.TAGESLAGE]: Object.freeze({
    id: FRAGE.TAGESLAGE,
    beispiel: "Wer arbeitet am 2. Oktober?",
    parameter: ["datum"],
    pflicht: ["datum", "jahr"],
    quelle: "woche.weekEinsaetze",
    ansicht: "plan",
    darf: darfPlanLesen,
  }),
  // K3/fn-assistent — les quatre familles de `fachfragen.js` : annoncées par
  // leur puce d'exemple, jugées par le même droit qu'à la réponse.
  [FACH.VERGLEICH]: Object.freeze({
    id: FACH.VERGLEICH,
    beispiel: "Vergleiche Oktober mit September",
    parameter: ["mass", "a", "b"],
    pflicht: [],
    quelle: "assistent/vergleichen.vergleichen",
    ansicht: "plan",
    darf: fachDarfPlan,
  }),
  [FACH.SIMULATION]: Object.freeze({
    id: FACH.SIMULATION,
    beispiel: "Was wäre wenn Adel Muster ausfällt?",
    parameter: ["art", "ohne"],
    pflicht: [],
    quelle: "assistent/simulieren.simulieren",
    ansicht: "plan",
    darf: fachDarfPlan,
  }),
  [FACH.ANOMALIE]: Object.freeze({
    id: FACH.ANOMALIE,
    beispiel: "Gibt es Auffälligkeiten?",
    parameter: ["mass"],
    pflicht: [],
    quelle: "assistent/anomalien.anomalien",
    ansicht: "plan",
    darf: fachDarfPlan,
  }),
  [FACH.PROZEDUR]: Object.freeze({
    id: FACH.PROZEDUR,
    beispiel: "Meine Prozedur Schritt für Schritt",
    parameter: ["prozedur"],
    pflicht: [],
    quelle: "assistent/prozeduren.prozedurStand",
    // Les étapes ouvrent des vues propres à la procédure, pas une vue unique.
    ansicht: null,
    darf: prozedurDarf,
  }),
});

/** La vue du menu que cette question vise, ou `null` (le Mitarbeiter a des
 *  onglets, pas des vues). C'est elle qui dit QUI peut, par `roles.js`, et
 *  c'est par elle que le relais entre profils trouve son porteur. */
export const ansichtFuerFrage = (id) => {
  const d = FRAGEN[String(id || "")];
  if (d && d.ansicht) return d.ansicht;
  if (/^wissen:frage_/.test(String(id || ""))) return fragenTuer() ? fragenTuer().frageAnsicht(String(id).slice(13)) : null;   // S1-FRAGEN
  const w = /^wissen:/.test(String(id || "")) ? [...ALLE_DOMAENEN, ...KETTE_DOMAENEN].find((x) => `wissen:${x.id}` === String(id)) : null;   // J2 : + les domaines de la chaîne ; JOSAN VOLL (Z1, 13.12.2026) : le Relais d'un domaine va au profil qui porte sa vue
  return w && w.ansicht ? [].concat(w.ansicht)[0] : null;
};

/**
 *  LA QUESTION POSÉE, DU TEXTE À LA RÉPONSE CALCULÉE.
 *
 *  @param text     la question telle que tapée.
 *  @param kontext  `{ drole, person: { name, maId }, sprache }` — le profil.
 *  @param welt     les sources que l'hôte TIENT DÉJÀ : `data` (plan), `ctxFuer`
 *                  (le contexte du Planungsassistent pour un jour),
 *                  `verfuegbarGelesen`, `ersatzKette`, `lnState`, `kunden`,
 *                  `zeitbefunde`, `dossiers`, `mappe` ou `mappeQuellen`.
 *  @returns `{ erkannt, frage, spracheDerFrage, parameter, fehlend,
 *             praezisierung, refus, antwort }` — un seul de `refus`,
 *             `praezisierung` et `antwort` est posé.
 *
 *  L'ORDRE EST UNE GARDE : le droit est jugé AVANT de lire une seule source.
 *  Un profil sans droit ne reçoit même pas la précision demandée, qui
 *  trahirait que la question aurait eu une réponse.
 */
/**
 *  LES MOTS DE LA MAISON, pour le second lecteur.
 *
 *  La grammaire ne connaît aucun nom : elle reçoit ceux de la maison, lus là
 *  où ils vivent déjà (le plan pour les chantiers, les Stammdaten pour les
 *  personnes et les clients, le catalogue pour les fonctions). Une source
 *  absente donne une liste VIDE, et la grammaire nommera le manque au lieu
 *  d'inventer un lieu sur un mot en capitale.
 */
/** Die Namen der Häuser, sobald sie gelesen sind : « die Pension » meint das eine Haus dieser Art (A5, 24.12.2026). */
function hausNamen(welt) { const e = welt && welt.fragen && welt.fragen.unterkunft, l = (e && e.wert && e.wert.liste) || (welt && welt.wissen && welt.wissen.r_unterkuenfte); return Array.isArray(l) ? l.filter((u) => u && !u.deletedAt && !u.archiviert).map((u) => txt(u.name)).filter(Boolean) : []; }
/** Die Titel der Projekte, sobald sie gelesen sind (nur wer sie öffnen darf, hat sie). */
function projektNamen(welt) { const e = welt && welt.fragen && welt.fragen.projekteListe, l = e && e.wert && e.wert.projekte; return Array.isArray(l) ? l.filter((p) => p && !p.deletedAt).map((p) => txt(p.titel)).filter(Boolean) : []; }
export function woerterDerWelt(welt) { const d = welt && welt.data; return merk("woerter", [d && d.weeks, d && d.stammdaten, welt && welt.fragen, welt && welt.wissen], () => woerterLesen(welt)); }   // Z2 26.12 : die Namen des Hauses, eine Liste je Lauf
function woerterLesen(welt) {
  const sd = welt && welt.data ? welt.data.stammdaten : null;
  const weeks = wochenVon(welt) || [];
  const roh = new Set(), rohKunde = new Set(); for (const w of weeks) for (const b of (Array.isArray(w && w.blocks) ? w.blocks : [])) { for (const t of (Array.isArray(b && b.titles) ? b.titles : [])) roh.add(t); for (const d of (Array.isArray(b && b.days) ? b.days : [])) if (d && d.kunde) rohKunde.add(d.kunde); }
  const baustellen = new Set(); for (const t of roh) { const x = txt(t); if (x) baustellen.add(x); }   // Z2 26.12 : jeder Name nur einmal geputzt, nicht jede Zelle jedes Tages
  const kunden = new Set([...(sd && Array.isArray(sd.kunden) ? sd.kunden : []), ...(sd && Array.isArray(sd.kundenStammdaten) ? sd.kundenStammdaten : []), ...rohKunde].map((k) => txt(k && k.name ? k.name : k)).filter((n) => n && !/^kunde$/iu.test(n)));   // S2 26.12 : auch die Kundenkartei und der Plan ; fehlte der Name, bekam « Umsatz von Kunde X » die Zahl der ganzen Firma
  return {
    baustellen: [...baustellen],
    kunden: [...kunden],
    personen: sd && Array.isArray(sd.mitarbeiter)
      ? sd.mitarbeiter.map((m) => txt(m && m.name)).filter(Boolean) : [],
    funktionen: FUNKTIONS_KATALOG.map((f) => txt(f.kuerzel)).filter(Boolean),
    haeuser: hausNamen(welt),
    projekte: projektNamen(welt),
  };
}

/**
 *  LE SECOND LECTEUR (SMART lot C partie 2, concept V2 §3 et §6).
 *
 *  Les motifs fixes sont le PREMIER lecteur : sûrs, et étroits. Quand ils ne
 *  reconnaissent rien, la grammaire (`grammatik.js`) découpe la phrase en
 *  cases et dit si ces cases suffisent à poser une famille connue. Elle ne
 *  devine pas davantage : sans assez de cases, elle rend `null`, et la
 *  question reste non reconnue exactement comme avant.
 */
export function grammatikErkennen(text, welt = null) {
  const lesart = grammatikLesen(text, {
    woerter: woerterDerWelt(welt), jetzt: welt && welt.jetzt,
  });
  const ziel = grammatikZuFrage(lesart);
  if (!ziel || !ziel.familie) return null;
  return { id: ziel.familie, sprache: lesart.sprache, ausGrammatik: true, lesart };
}

/** « Wie viele … », « die schlimmste », « geschlossen » : la liste des écarts ouverts n'y répond pas (leser/frei.js). */
const ABW_FREI = /\b(wie ?viele?|anzahl|meisten|wenigsten|schlimmste\w*|schwerste\w*|geschlossen\w*|abgeschlossen\w*|behoben|ursachen?|wartet|wie lange|dauert)\b/i;
/** Z0 24.12 : ein Auftrag, den keine Karte genommen hat, bekommt nie eine Auskunft, als wäre er getan (auftragOffen1224.js). */
const BEISPIEL_GEHT = new Map(); beispielPruefer((satz, kontext) => { if (!einsAn()) return true; const k = `${kontext.drole}|${satz}`; if (!BEISPIEL_GEHT.has(k)) BEISPIEL_GEHT.set(k, !frageLesen(satz, kontext, null).refus); return BEISPIEL_GEHT.get(k); });
const namenZuKlar = (w) => { const l = w && w.data && w.data.stammdaten && w.data.stammdaten.mitarbeiter; return Array.isArray(l) ? l.map((m) => m && m.name).filter(Boolean) : []; };
export function frageStellen(roh, kontext = null, welt = null) { return merk("frage", [roh, kontext, welt], () => frageStellenEinmal(roh, kontext, welt)); }   // Z2 26.12 : in einem Lauf wird dieselbe Frage nur einmal gelesen (lauf1226.js)
function frageStellenEinmal(roh, kontext, welt) { const text = einsAn() && typeof roh === "string" ? frageKlar(ohneFehlstart(roh), { drole: kontext && kontext.drole, namen: namenZuKlar(welt) }) : roh, e = frageEine(text, kontext, welt); return einsAn() ? mitZweiter(text, e, (q) => frageEine(q, kontext, welt)) : e; }   // MA-1 25.12 : zwei Fragen in einem Satz, keine geht verloren
function frageEine(text, kontext = null, welt = null) { const liste = einsAn() && kontext && kontext.drole ? ohneVerb(text) || ohneDatei(text) : null, e = frageLesen(liste || text, kontext, welt); if (!einsAn()) return e; const r = refusEhrlich(text, e, kontext, () => (fragenTuer() && !(welt && welt.ohneFragen) ? fragenTuer().fragenVorschlaege(text, kontext, welt) : null)); return auftragGebiet(text, auftragEhrlich(text, antwortStattFrage(liste || text, r, (q) => frageLesen(q, kontext, welt), woerterDerWelt(welt)), kontext), kontext, fragenTuer() ? (id) => fragenTuer().werDarf(id, kontext) : null); }
function frageLesen(text, kontext = null, welt = null) {
  const leer = { erkannt: false, frage: null, spracheDerFrage: null, parameter: null,
    fehlend: [], praezisierung: null, refus: null, antwort: null };
  let roh = text; if (!txt(text)) return { ...leer, refus: REFUS.leer }; if (einsAn()) { const w = woerterDerWelt(welt); text = reinerSatz(text, w); roh = rohVon(text); text = schriftlich(text, w, (kontext && kontext.drole) || null); if (rohVon(text) !== text) roh = rohVon(text); if (kontext && kontext.drole && !darfPlanLesen(kontext)) text = einspringenFuer(text, { weeks: wochenVon(welt), personen: w && w.personen, jetzt: welt && welt.jetzt }); } if (fragenTuer() && !(welt && welt.ohneFragen)) { const fk = fragenTuer().fragenStellen(text, kontext, welt, { roh, tages: (t) => tagesFrageStellen(t, text, kontext, welt) }); if (fk) return { ...leer, ...fk }; } else if (String(text).startsWith("⇢")) text = roh; if (planbarFrageAn() && kontext && kontext.drole && nurFrage(text) && fragtPlanbar(text)) { const kp = wissenStellenFuerDomain("qualifikationen", text, kontext, welt); if (kp) return { ...leer, ...kp }; } { const kz = zielFuerText(text, SMART_KATALOG); const kw = kz ? wissenStellenFuerDomain(kz.domain, text, kontext, welt) : null; if (kw) return { ...leer, ...kw, verstanden: [] }; }   /* Z1 14.12 josan:katalog_ziel_1214 : une question du catalogue va à SON lecteur (AUS : rien) */ const szenario = szenarioStellen(text, kontext, welt); if (szenario) return { ...leer, ...szenario };   // Z1 josan:voll_handeln_1213 : « Was wäre wenn <Profil> ausfällt / <Baustelle> stoppt » (une personne nommée reste à FACH.SIMULATION) ; AUS : null, rien ne change
  //  K3/fn-assistent — COMPARER, SIMULER, AUFFÄLLIGKEITEN, SCHRITT FÜR SCHRITT.
  //  Des verbes étroits, jugés AVANT les motifs larges (une date dans
  //  « Vergleiche Oktober mit September » ne fait pas la journée). Lecture
  //  seule : voir `fachfragen.js`. `null` quand la phrase n'est d'aucune des
  //  quatre familles, et tout continue comme avant.
  //  LA GARDE « PLAN » VIENT AVANT TOUTE LECTURE du monde (même `woerterDerWelt`),
  //  puis le droit du registre (`def.darf`) ; chaque famille juge encore le sien.
  const fachArt = fachFrageErkennen(text); const wissenStatt = fachArt && fachArt.art === FACH.PROZEDUR && wissenAn() && !/schritt|prozedur|procedure|step|pas a pas/i.test(text) && domainErkennen(text) && (prozedurDarf(kontext) || ((r) => !!(r && r.refus))(fachFrageStellen(text, kontext, welt, woerterDerWelt(welt)))) ? wissenStellen(text, kontext, welt) : null; if (wissenStatt) return { ...leer, ...wissenStatt, verstanden: [] };   // JOSAN VOLL (Z1, 13.12.2026) : « Was blockiert den Monatsabschluss? » — sans procédure à mener pour ce profil, la question va au domaine (son droit, son Relais), plus au refus « Schrittfolge » qui ne nommait personne ; AUS : rien ne change
  if (fachArt) {
    const recht = (fachArt.art === FACH.PROZEDUR ? null : darfPlanLesen(kontext)) || FRAGEN[fachArt.art].darf(kontext);
    if (recht) return { ...leer, erkannt: true, frage: fachArt.art, spracheDerFrage: "de", refus: recht, verstanden: [] };
  }
  const fach = fachFrageStellen(text, kontext, welt, woerterDerWelt(welt));
  if (fach) return { ...leer, ...fach, verstanden: [] };
  //  L'ORDRE DES DEUX LECTEURS. Les motifs d'abord : ils sont sûrs. La
  //  grammaire ensuite, dans DEUX cas seulement — quand les motifs n'ont rien
  //  reconnu, et quand ils sont tombés sur leur règle LARGE (« le mot et la
  //  date suffisent », Wortlaut 320) alors que la phrase nommait en plus une
  //  fonction : « Wer kan morgen die SIPO in Kandel ubernehmn ? » n'est pas la
  //  journée, c'est la question des candidats, et la lecture la plus RICHE des
  //  deux gagne. Hors de ces deux cas, rien ne change.
  //  La grammaire lit TOUJOURS, parce que l'écran doit pouvoir montrer « ce
  //  que Josan a compris » sous chaque question (concept V2 §3), motifs ou
  //  pas. Mais elle ne DÉCIDE que dans les deux cas ci-dessus.
  const lesart = grammatikLesen(text, {
    woerter: woerterDerWelt(welt), jetzt: welt && welt.jetzt,
  });
  const ziel = grammatikZuFrage(lesart);
  const gram = ziel && ziel.familie
    ? { id: ziel.familie, sprache: lesart.sprache, ausGrammatik: true, lesart } : null;
  const motiv = frageErkennen(text);
  const erk = (gram && (!motiv || (motiv.nurWortUndDatum && gram.id !== motiv.id))) ? gram : motiv;
  const nahe = !erk && einsAn() && kontext && kontext.drole && fragenTuer() && fragenTuer().naheStellen && !(welt && welt.ohneFragen) ? fragenTuer().naheStellen(text, kontext, welt, { roh }) : null; if (nahe) return { ...leer, ...nahe };   // MA-1 25.12 : keine Regel kennt die Wendung : die Frage, deren Sätze ihr am nächsten sind (satzbuch1225.js)
  const frei = einsAn() && fragenTuer() && fragenTuer().freiStellen && !(welt && welt.ohneFragen) && (!erk || (erk.id === FRAGE.WAS_FEHLT && !fachArt) || (erk.id === FRAGE.ABWEICHUNGEN && ABW_FREI.test(text))) ? fragenTuer().freiStellen(text, kontext, welt, { roh }) : null; if (frei) return { ...leer, ...frei };   // S1 24.12 : la phrase elle-même, avant « pas compris »
  if (!erk) {
    //  JOSAN VOLL (Z1, 13.12.2026, clé `josan:wissen_voll_1213`) — avant le refus, les domaines
    //  de toute l'app (lib/assistent/wissen). AUS : le refus d'hier, mot pour mot.
    const w = wissenAn() ? wissenStellen(text, kontext, welt) : null;
    if (w) return { ...leer, ...w, verstanden: lesart.verstanden };
    const nah = fragenTuer() && !(welt && welt.ohneFragen) ? fragenTuer().fragenVorschlaege(roh, kontext, welt) : null; if (nah) return { ...leer, erkannt: true, frage: "wissen:frage_nah", spracheDerFrage: "de", praezisierung: nah.length === 1 ? "Das habe ich nicht sicher verstanden. Meinst du:" : "Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere?", vorschlaege: nah, verstanden: lesart.verstanden };   // S1-FRAGEN : proposer, pas deviner
    return { ...leer, refus: REFUS.nicht_erkannt, verstanden: lesart.verstanden };
  }
  //  JOSAN VOLL (Z1, 13.12.2026) — « fehlt / manque » attrapait toute phrase vers la Mappe de la Schicht.
  //  Sous la clé, si la phrase NOMME un domaine de l'app (autre que la Schicht elle-même), elle va au domaine.
  if (erk.id === FRAGE.WAS_FEHLT && wissenAn()) {
    const dom = domainErkennen(text);
    if (dom && dom.id !== "meine_schicht") { const w = wissenStellen(text, kontext, welt); if (w) return { ...leer, ...w, verstanden: lesart.verstanden }; }
  }
  const def = FRAGEN[erk.id];
  const kopf = { ...leer, erkannt: true, frage: erk.id, spracheDerFrage: erk.sprache,
    //  Une LECTURE, jamais une décision : `verstanden` se montre, il n'entre
    //  pas dans `erk` et ne change aucune réponse.
    verstanden: lesart.verstanden };
  const recht = def.darf(kontext);
  if (recht) return { ...kopf, refus: recht };
  if (erk.id === FRAGE.WAS_FEHLT) {
    return { ...kopf, parameter: {}, antwort: schichtAntwort(personVon(kontext), welt) };
  }
  if (erk.id === FRAGE.ABWEICHUNGEN) {
    // LE CHANTIER EST UN FILTRE, et il se lit dans la phrase. Rien d'autre ne
    // se demande : une question de qualite sans chantier porte sur toute la
    // maison, et c'est la forme la plus frequente.
    //  Z0 (24.12.2026) : « zu Musterstadt », « auf Musterstadt », « für Musterstadt » : ortAus ne lit que « in / bei ».
    //  La phrase disait « Baustelle : Musterstadt » en tête et montrait pourtant toute la maison. Le chantier que la grammaire a lu filtre aussi.
    const ort = ortAus(text) || txt(lesart && lesart.ort) || null;
    return { ...kopf, parameter: { ort: ort || null },
      antwort: abweichungenAntwort({
        ort,
        drole: kontext && kontext.drole,
        person: personVon(kontext),
        schreibRechte: kontext && kontext.schreibRechte,
      }, welt) };
  }
  if (erk.id === FRAGE.TAGESLAGE) {
    const tp = tagesParameter(text, welt);
    if (tp.fehlend.length) {
      return { ...kopf, parameter: tp.werte, fehlend: tp.fehlend, praezisierung: praezisierungFuer(tp.fehlend) };
    }
    // « Wer am 02.10. » sans verbe : la question est « qui peut travailler »
    // (Wortlaut 320 et 327) ; avec « arbeitet », « frei », « fehlt », la journée.
    return { ...kopf, parameter: tp.werte,
      antwort: tagesAntwort(erk.nurWortUndDatum ? { ...tp.werte, blick: "kann" } : NACH_FREI.test(text) ? { ...tp.werte, vorn: "frei" } : tp.werte, welt, kontext && kontext.drole) };
  }
  const p = erk.id === FRAGE.WER_KANN ? werKannParameter(text, welt) : lnParameter(text, welt);
  if (p.fehlend.length) {
    // Wortlaut 320 — CE QU'ON SAIT D'ABORD. Le jour est connu, la fonction ou
    // l'heure manque : la journée se dit, puis la précision se demande, avec
    // des propositions à cliquer. Sans droit de lire le plan, rien de plus
    // que la précision.
    // Wortlaut 327 — « repondre librement..ne doit pas se limiter a ce qui a
    // deja ete planifier » : avec le jour seul, la question REÇOIT sa réponse
    // (qui peut travailler, d'après les disponibilités et les fonctions) ; la
    // fonction et l'horaire l'AFFINENT par des propositions, ils ne la
    // conditionnent plus.
    if (erk.id === FRAGE.WER_KANN && p.werte.datum && !darfPlanLesen(kontext)) {
      const a = tagesAntwort({ datum: p.werte.datum, jahrQuelle: p.werte.jahrQuelle, funktion: p.werte.funktion, blick: "kann" }, welt, kontext && kontext.drole);
      return { ...kopf, parameter: p.werte, fehlend: p.fehlend, antwort: a, vorschlaege: vorschlaegeFuer(p.fehlend, a) };
    }
    return { ...kopf, parameter: p.werte, fehlend: p.fehlend, praezisierung: praezisierungFuer(p.fehlend),
      teilantwort: null, vorschlaege: [] };
  }
  const antwort = erk.id === FRAGE.WER_KANN ? werKannAntwort(p.werte, welt, kontext && kontext.drole) : lnAntwort(p.werte, welt);
  return { ...kopf, parameter: p.werte, antwort };
}

/** S1-FRAGEN (23.12.2026, clé josan:zwilling_eins_1223, AUS : jamais appelé) — plan-f1 à plan-f3 avec le jour déjà compris : la famille « tageslage »,
 *  son droit et sa réponse, sans redemander « An welchem Tag? ». « Wer kann » avec jour, heure et fonction dits : null, la famille wer_kann répond. */
function tagesFrageStellen({ id, datum }, text, kontext, welt) {
  const refus = darfPlanLesen(kontext); if (refus) return { frage: FRAGE.TAGESLAGE, refus };
  const wk = id === "plan-f3" ? werKannParameter(text, welt) : null; if (wk && !wk.fehlend.length) return null;
  const p = { datum, jahrQuelle: "relativ", ...(id === "plan-f2" ? { vorn: "frei" } : {}), ...(wk ? { funktion: wk.werte.funktion, blick: "kann" } : {}) };
  return { frage: FRAGE.TAGESLAGE, parameter: p, antwort: tagesAntwort(p, welt) };
}

/** L'identifiant stable d'une question posée — pour la trace d'un geste. */
export const frageSchluessel = (ergebnis) => (ergebnis && ergebnis.frage
  ? [ergebnis.frage, ...(ergebnis.parameter ? Object.values(ergebnis.parameter) : [])
    .map((v) => slug(txt(v)) || "-")].join(":")
  : null);
