// ============================================================
//  TAGESBERICHT · F3 — CE QUE JOSAN PROPOSE LE SOIR (concept v7 §4 « F2+ · Brouillon et Josan », §0 Q7 ;
//  axe T5 §2.5 ; clé CLIENT `tagesbericht:josan`, en plus de `tagesbericht:modul`).
//
//  CE FICHIER EST PUR. Il reçoit la liste des ordres que Josan tient déjà (son livre des ordres,
//  `lib/assistent/auftraege.js`, lue par l'écran) et rend des LIGNES PROPOSÉES. Il n'écrit rien, ne lit
//  aucun réseau, n'appelle aucun modèle de langue, ne connaît ni le dépôt du module ni ses hooks :
//  JOSAN N'A AUCUNE PORTE D'ÉCRITURE vers le Tagesbericht. C'est l'écran de la personne (TagEditor) qui
//  écrit, par la RPC existante tagesbericht_tag_schreiben, APRÈS le geste nommé « In den Tagesbericht ».
//
//  LES RÈGLES (refus compris, chacune a son banc) :
//   · proposer ≠ écrire : une ligne proposée vit à l'écran ; elle n'entre dans le brouillon que par le geste ;
//   · jamais un statut, jamais Von/Bis, jamais Urlaub/Krank/Frei, jamais un autre jour qu'aujourd'hui :
//     une proposition n'a QUE { feld: "erledigt" | "geplant", text } — rien d'autre ne sort d'ici ;
//   · jamais un champ écrasé : la ligne s'ajoute à la fin (`vorschlagAnhaengen`) ; déjà présente, rien ne change ;
//   · le texte du rapport n'est JAMAIS envoyé à un modèle de langue (Q7, limite du propriétaire), et ce
//     fichier n'en appelle aucun : le brouillon se fait règle par règle, sans modèle ;
//   · aucune donnée de paie ni d'absence : un ordre qui porte une racine de PAIE_WURZELN (cherchée partout dans le
//     mot : « Resturlaub », « Krankheitstage »), un mot PAIE_WOERTER (netto, brutto) ou « AU » n'est jamais proposé ;
//     exception nommée PAIE_AUSNAHMEN (« Krankenhaus », « Krankenhausfahrt » restent proposables) ;
//   · une simple consultation (ordre `stufe: "zeigen"`, née déjà soldée dans auftraege.js) n'est pas un travail :
//     elle n'est jamais proposée comme « Heute erledigt » ;
//   · ce qui décrit, pas ce qui juge : le titre de l'ordre tel que la personne l'a donné, sans personne, sans
//     question, sans geste, sans heure ; au plus MAX_ZEILEN par temps.
//  Trois états : la liste non lue (`null`) se dit « nicht gelesen », jamais « rien fait aujourd'hui ».
//  Limite connue : un titre d'ordre peut nommer un collègue (donnée de tiers) ; seuls les mots de paie sont filtrés —
//  la personne voit la ligne et décide seule de la reprendre.
//  Voisin : `schnell.anhaengen` (F1) ajoute aussi sans écraser ; `vorschlagAnhaengen` reste à part parce qu'il
//  préfixe « - » et n'ajoute pas une ligne déjà présente (une proposition peut revenir d'un soir à l'autre).
// ============================================================
import { berlinTag } from "../../lib/dates.js";

/** La carte du soir paraît à partir de cette heure (Berlin), comme la Lage (smart/morgenAbend.js : 16 h). */
export const ABEND_AB_STUNDE = 16;
/** Au plus tant de lignes par temps (erledigt, offen) : une carte, pas un relevé. */
export const MAX_ZEILEN = 8;
/** Les champs qu'une proposition de Josan peut viser. JAMAIS zielbezug, jamais status, von, bis. */
export const JOSAN_FELDER = Object.freeze(["erledigt", "geplant"]);
/** Les états d'un ordre que lit la carte (ceux de lib/assistent/auftraege.js, recopiés : aucun import). */
const ERLEDIGT = "erledigt";
const OFFEN = "offen";
/** La stufe d'une simple consultation (auftraege.js STUFE.ZEIGEN) : jamais « Heute erledigt ». */
const ZEIGEN = "zeigen";

/** LISTE FERMÉE des RACINES de paie et d'absence : cherchées PARTOUT dans le mot, composés compris
 *  (« Resturlaub », « Sonderurlaub », « Krankheitstage », « Nettolohn », « Monatsgehalt », « Lohnvorschuss »,
 *  « Tourabrechnung » — « Abrechnung » reste écartée telle quelle). Un ordre qui en porte une n'est jamais proposé. */
export const PAIE_WURZELN = Object.freeze([
  "urlaub", "krank", "krankheit", "krankenstand", "krankenschein", "fehlzeit", "arbeitsunfaehig", "arbeitsunfähig",
  "lohn", "gehalt", "abrechnung", "vorschuss", "zeitbefund", "stundenzettel",
  "entgelt", "abwesenheit", "überstunden", "ueberstunden", "arbeitszeitkonto", "sozialversicherung",
  // r4 (k97p R1) : pluriels et dérivés à Umlaut, abréviations, et « zeitkonto » seul (demande M3).
  // « gehält », pas « gehalt » au pluriel : « Gehälter » ; « löhn » : « Löhne » (« Söhne » n'y est pas).
  "löhn", "gehält", "abwesend", "überstd", "ueberstd", "ü-stunden", "ue-stunden", "zeitkonto",
  // r5 (CMP-PAIE M3 §4) : variantes ae/oe/ue des mots de R1, singulier, temps, paie hors liste, ß et Umlaut.
  "loehn", "gehaelt",
  "überstunde", "ueberstunde", "uberstunde",
  "zeiterfass", "stundennachweis", "mehrarbeit", "zeitausgleich",
  "zuschlag", "zuschläg", "zuschlaeg", "spesen", "minijob",
  "vorschüss", "vorschuess", "vorschuß",
  "fehltag", "pfändung", "pfaendung",
  "stundenkonto", "zeitguthaben", "gleitzeit", "arbeitszeit", "kurzarbeit", "elternzeit", "mutterschutz",
  "weihnachtsgeld", "sonderzahlung", "verdienst", "sv-nummer", "steuerklasse", "personalakte", "stempeluhr",
]);
/** Mots de paie cherchés comme MOT ENTIER (limites Unicode) : ils sont trop courts pour une racine
 *  (« Nettogewicht » ne parle pas de paie). */
export const PAIE_WOERTER = Object.freeze(["netto", "brutto",
  // r5 (M3 §4) : abréviations d'Überstunden, en MOT ENTIER — pas en racine (« Gerüstdach », « Überstand »).
  "üstd", "ü-std", "uestd", "ue-std", "überst", "ueberst"]);
/** EXCEPTIONS NOMMÉES : ces mots contiennent une racine sans parler de paie. Elles sont retirées du titre AVANT
 *  la recherche — le reste du titre est toujours lu (« Krankenhausfahrt, danach Krankmeldung » reste écarté). */
export const PAIE_AUSNAHMEN = Object.freeze(["krankenhaus", "zuschlagstoff"]);
// \b de JS ne connaît pas « ü » : limites de mot Unicode.
const VOR = "(?:^|[^\\p{L}\\p{N}])", NACH = "(?![\\p{L}\\p{N}])";   // HF-IOS 30.11 : VOR sans lookbehind (iOS < 16.4) — WORT_RE et AU_RE ne servent qu'à .test, même verdict (banc hf-ios)
const WURZEL_RE = new RegExp("(?:" + PAIE_WURZELN.join("|") + ")", "iu");
const WORT_RE = new RegExp(VOR + "(?:" + PAIE_WOERTER.join("|") + ")" + NACH, "iu");
/** « AU » (Arbeitsunfähigkeit, « AU-Bescheinigung ») : en MAJUSCULES et comme mot — « au » dans « Bauabschnitt »
 *  ou « Aufräumen » n'en est pas un. Suivi d'un trait d'union, en casse libre (« Au-Schein ») ; « Bau-Abschnitt »
 *  reste dehors (limite de mot avant). */
const AU_RE = new RegExp(VOR + "(?:AU" + NACH + "|[Aa][Uu]-|[Aa][Uu]\\s+[Ss]chein)", "u");
const AUSNAHME_RE = new RegExp("(?:" + PAIE_AUSNAHMEN.join("|") + ")", "giu");

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
/** Caractères invisibles (césure conditionnelle, espaces et liants de largeur nulle, BOM) : retirés d'abord. */
const UNSICHTBAR_RE = /[\u00AD\u200B-\u200D\u2060\uFEFF]/g;
/** Le titre lu par le filtre : invisibles retirés, puis NFC (un « ö » décomposé, saisie macOS, vaut le « ö » des racines). */
const titelNfc = (v) => txt(v == null ? v : String(v).replace(UNSICHTBAR_RE, "")).normalize("NFC");

/** Un titre d'ordre nomme-t-il la paie ou une absence ? */
export const nenntLohn = (titel) => {
  const t = titelNfc(titel);
  if (AU_RE.test(t)) return true;
  const ohne = t.replace(AUSNAHME_RE, " ");
  return WURZEL_RE.test(ohne) || WORT_RE.test(ohne);
};

/** L'heure de Berlin d'un instant (0–23), ou null. */
export function berlinStunde(jetzt) {
  try {
    const d = jetzt instanceof Date ? jetzt : new Date(jetzt == null ? Date.now() : jetzt);
    if (isNaN(d)) return null;
    const h = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "numeric", hourCycle: "h23" }).format(d);
    const n = parseInt(h, 10);
    return Number.isFinite(n) ? n % 24 : null;
  } catch { return null; }
}

/** Est-ce le soir (≥ ABEND_AB_STUNDE, Berlin) ? */
export const istAbend = (jetzt) => { const h = berlinStunde(jetzt); return h != null && h >= ABEND_AB_STUNDE; };

/** Combien de millisecondes jusqu'au soir (16:00 Berlin) ? 0 déjà le soir ; null si l'heure ne se lit pas.
 *  Sert à l'écran ouvert avant 16 h : la carte paraît à 16 h sans attendre une frappe. */
export function msBisAbend(jetzt) {
  try {
    const d = jetzt instanceof Date ? jetzt : new Date(jetzt == null ? Date.now() : jetzt);
    if (isNaN(d)) return null;
    const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "numeric", minute: "numeric",
      second: "numeric", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
    const h = parseInt(t.hour, 10) % 24, m = parseInt(t.minute, 10), s = parseInt(t.second, 10);
    if (![h, m, s].every(Number.isFinite)) return null;
    if (h >= ABEND_AB_STUNDE) return 0;
    return ((ABEND_AB_STUNDE - h) * 3600 - m * 60 - s) * 1000 - d.getMilliseconds();
  } catch { return null; }
}

/**
 *  LES LIGNES PROPOSÉES DU SOIR.
 *  @param auftraege la liste du livre des ordres, ou null (non lue)
 *  @param opt { heute: "YYYY-MM-DD" (jour de Berlin) }
 *  @returns { gelesen, erledigt: [{ id, feld:"erledigt", text }], offen: [{ id, feld:"geplant", text }] }
 *  Rien d'autre : ni statut, ni heure, ni personne, ni question, ni geste.
 */
export function josanVorschlaege(auftraege, { heute } = {}) {
  if (!Array.isArray(auftraege)) return { gelesen: false, erledigt: [], offen: [] };
  const tag = txt(heute);
  const gesehen = new Set();
  const zeile = (a, feld) => {
    const text = txt(a && a.titel);
    // le filtre lit le titre BRUT : txt() ferait d'un U+FEFF (\s en JS) une espace avant le retrait des invisibles
    if (!text || nenntLohn(a.titel)) return null;
    const schluessel = feld + "|" + text.toLowerCase();
    if (gesehen.has(schluessel)) return null;
    gesehen.add(schluessel);
    return { id: feld + ":" + (txt(a.id) || text), feld, text };
  };
  const liste = auftraege.filter((a) => a && typeof a === "object");
  const erledigt = liste
    .filter((a) => txt(a.stand) === ERLEDIGT && txt(a.stufe) !== ZEIGEN && tag && berlinTag(txt(a.geaendert) || txt(a.zeit)) === tag)
    .map((a) => zeile(a, "erledigt")).filter(Boolean).slice(0, MAX_ZEILEN);
  const offen = liste
    .filter((a) => txt(a.stand) === OFFEN)
    .map((a) => zeile(a, "geplant")).filter(Boolean).slice(0, MAX_ZEILEN);
  return { gelesen: true, erledigt, offen };
}

/**
 *  AJOUTER une ligne proposée à un champ, sans jamais l'écraser : à la fin, sur une ligne neuve ;
 *  déjà présente (même ligne), le texte revient tel quel. Une ligne vide ne change rien.
 */
export function vorschlagAnhaengen(alt, zeile) {
  const a = alt == null ? "" : String(alt);
  const z = txt(zeile);
  if (!z) return a;
  if (a.split("\n").some((l) => txt(l.replace(/^\s*[-*]\s+/, "")) === z)) return a;
  if (!a.trim()) return "- " + z;
  return a.replace(/\s+$/, "") + "\n- " + z;
}
