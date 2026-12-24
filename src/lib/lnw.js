// ============================================================
//  lnw.js — LE MOTEUR DU LEISTUNGSNACHWEIS.
//
//  UPDATE 5 · 28.09.2026, RÉÉCRIT LE 29.09.2026 (mission L1 de la phase S).
//
//  ============================================================
//  LA SPÉCIFICATION EST LE TEXTE DES TROIS MANUELS COCKPIT.
//
//  `docs/handbuch/leistungsnachweis/lnw-infrago-cockpit.html`,
//  `lnw-fwd-cockpit.html`, `lnw-fsg-cockpit.html`, dans leur version corrigée
//  par Proprietaire et régénérée au commit 3fd8085b. Ils PRIMENT sur le relevé
//  `docs/UPDATES-13/D6-D11-lnw-matrices.md` et sur ce que la première écriture
//  de ce fichier avait déduit des pièces. Clause 240 : « le système se
//  programme sur ces manuels corrigés, pas sur leur version d'avant ».
//
//  ============================================================
//  LES SEPT RÈGLES QUE CETTE RÉÉCRITURE A DÛ CORRIGER.
//
//  CE FICHIER PORTE Wortlaut 237 — `lnwPerioden` rend UNE période par
//  Baustelle, son Leistungszeitraum entier — et Wortlaut 240 : le point 12
//  des manuels FWD et FSG est retiré, donc `Nr.` ne se réclame plus et reste
//  vide sur la feuille.
//
//  ① UN NACHWEIS PAR BAUSTELLE, POUR TOUT SON LEISTUNGSZEITRAUM (clause 237).
//     Ce fichier découpait en périodes : « 1 à 7 jours = un brouillon, plus
//     long = un LN par semaine ISO », avec une périodicité réglable chez le
//     Kunde (demi-mois, mois). Proprietaire : « c est 1 par baustelle...si le
//     baustelle est sur plusieurs jours..c est 1 leistungsnachweis ». Il n'y a
//     donc plus de découpe : `lnwPerioden` rend LE Leistungszeitraum, une
//     seule entrée. Le réglage `periodizitaet` d'un Kunde se relit encore —
//     personne n'efface ce qu'un humain a inscrit — mais il ne découpe plus
//     rien, et `lnwVorbereiten` le DIT (`periodizitaet.wirkt === false`) au
//     lieu de l'appliquer en silence.
//
//  ② LE FWD NE TIRE PLUS UNE FEUILLE PAR JOUR. Son en-tête porte un `Datum`
//     au singulier, d'où l'ancienne déduction. Les manuels corrigés tranchent
//     autrement : « Datum = erster Tag des Blattes ». La pagination est donc
//     la même des trois côtés, et elle vit dans `lnwBlaetter`.
//
//  ③ DIX LIGNES PAR FEUILLE, POUR LES TROIS — InfraGO compris (les douze
//     lignes provisoires de la clause 223 tombent), une LIGNE VIDE après
//     chaque jour, un jour jamais coupé, l'en-tête répété.
//
//  ④ LA SAKRA D'ABORD, ET ELLE SEULE PORTE LE MATÉRIEL. « Die Materialmengen
//     und der Status stehen nur auf der Zeile der Sakra … Die Materialspalten
//     und die Bemerkung der anderen Mitarbeiter bleiben leer. » Les colonnes
//     matériel ne sont plus vides d'office : elles se remplissent, mais sur
//     UNE ligne par jour.
//
//  ⑤ LA PAUSE EST CELLE DU NACHWEIS, PAS CELLE DE LA PAIE : 30 min jusqu'à
//     10 h, 60 au-delà (`lib/lnwMaterial.js#pauseMinuten`). `pauseMinFor` de
//     `lib/lohn.js` reste la règle de la PAIE ; les deux peuvent différer sans
//     qu'aucune ait tort, et les confondre ferait facturer l'autre.
//
//  ⑥ TROIS GABARITS, PAS DEUX. FSG imprime le formulaire du FWD avec « FSG
//     GmbH » comme Auftragnehmer.
//
//  ⑦ DEUX CASES NE S'ÉCRIVENT PLUS ET NE SE NOMMENT PLUS : le `Nr.` du FWD
//     (clause 240) et `Bündelmaßnahme zu:` (clause 239). Elles restent vides
//     sur le papier, et la liste « zu ergänzen » ne les réclame plus : réclamer
//     une case que personne ne doit remplir est un faux manque, et un faux
//     manque bloque un envoi pour rien.
//
//  ============================================================
//  CE QUE CE FICHIER PRODUIT — ET CE QU'IL NE PRODUIT PAS.
//
//  Il produit une VORBEREITUNG : un brouillon destiné à être imprimé, porté
//  sur la voie, complété à la main et signé. Aucune fonction d'ici ne coche,
//  ne signe, ne date une validation, ne remplit une case que la maison ne sait
//  pas remplir.
//
//  LES CINQ CHOSES QU'IL REFUSE D'INVENTER.
//
//  ① UNE LETTRE DE FONCTION. Un code sans correspondance SÛRE laisse la case
//     BLANCHE, entre dans « zu ergänzen » en PFLICHT, et bloque donc l'envoi
//     (`uebergangPruefen` de C1 refuse `gesendet` tant qu'une obligation reste
//     ouverte). Il ne se rabat jamais sur « la ligne la plus proche » — et
//     `300 SAS → O` reste interdit côté FWD ET côté FSG, y compris contre un
//     réglage d'écran (`lib/kunden.js#ROLLEN_VERBOTEN`), parce que « O » y
//     signifie `Schaltantragsteller`. Côté InfraGO, la légende dit au
//     contraire `O : SAS`, et la lettre est donc juste.
//  ② UNE HEURE. `istEinsatz` (`lib/lohn.js`) est l'autorité unique : le réel
//     ne remplace le prévu QUE si `state:ist` porte `st === "ok"` avec des
//     bornes exploitables. Sinon la ligne sort marquée `geplant`, et
//     `lnwDarfZumKunden` AVERTIT avec le compte (514 : jamais un refus).
//  ③ UNE QUANTITÉ DE MATÉRIEL. Elle vient de la commande de la Baustelle, ou
//     de la quantité déclarée par la Sakra si elle est plus grande — et de
//     rien d'autre : « keine Menge wird gerundet oder ergänzt, die nicht aus
//     Bestellung oder Meldung der Sakra kommt ». Une colonne sans source reste
//     VIDE, jamais à zéro.
//  ④ UNE JOURNÉE TOMBÉE CONVERTIE EN HEURES. `ausfallEntscheidung` décide si
//     la ligne figure ; ses heures restent vides dans tous les cas.
//  ⑤ UNE SIGNATURE. La colonne `Unterschrift Mitarbeiter` du FWD et les deux
//     blocs `Sachlich richtig` de l'InfraGO sortent VIDES, toujours.
//
//  CE FICHIER EST PUR : aucune I/O, aucun `new Date()`. C'est l'écran qui
//  appelle la porte `lib/dokument/ablage.js`.
// ============================================================
import { durchziehen } from "./inSchritten1223.js"; import { lnZeitraumPerioden } from "./lnZeitraum.js"; // HOTFIX LN-ZEITRAUM 11.11
import { DAYS_S, isoDay, isoWeek, isoJahr, revDate } from "./dates.js";   // T-01 (suite) : l'année ISO vient de la même autorité que le numéro
// 30.09.2026 · P5 — DEUX IMPORTS MORTS, RETIRÉS. `parseHM` et `pauseMinFor`
// venaient de la version d'avant la réécriture : depuis, la pause est la
// règle de `lib/lnwMaterial.js#pauseMinuten` et l'heure celle d'`istEinsatz`.
// Les deux noms ne servaient plus qu'à se faire citer dans des commentaires,
// qui restent — ils nomment où la règle vit, ils n'en importent rien.
import { istEinsatz, zuschlaegeFuer, zuschlagPflicht, zuschlagRegelnAm, statusWirkung, ZUSCHLAG_DEF, lohnSchalterAn, LNW_ZUSCHLAEGE_WIE_PAIE, LNW_BIS_2400 } from "./lohn.js";
// Z3 (clause 226) — la porte de lecture du Zeitbefund. `leser.js` est pur :
// ce fichier reste sans I/O, comme son en-tête le promet.
import { karteOder } from "../modules/zeitbefund/leser.js"; /** 26.10.2026 · Proprietaire : « le ln se fait avec les heures qui sont sur le wochenplan..les istzeiten c est pour le lohn ». Le Leistungsnachweis ne lit plus l'Ist (ni `ist`, ni la carte du Zeitbefund) : ses heures sont celles du Wochenplan, à l'écran comme dans le planFolger. Les paramètres `ist`/`befund` restent acceptés et sont ignorés. */ export const LNW_LIEST_IST = false; /** 26.10.2026 — le réglage du Kunde qui relie le LN aux Istzeiten (désactivé par défaut). */ export const lnwMitIstzeiten = (kunde) => !!(kunde && kunde.lnwMitIstzeiten === true);
import { funktionsCode } from "./funktionen.js"; import { gsmrJeSakraZeile } from "./sakraGsmr.js";   // M9 lot (9) 03.12 : plan:sakra_gsmr_auto_1203 (AUS) — GSM-R 1 sur chaque ligne Sakra
import { lnwBueroWahl, mehrereBueroRefus, lnSchichtAus } from "../modules/ln/projektBuero.js"; import { lnwGabaritVariante } from "./lnwInfragoBuero.js"; import { LN_PROJEKT_FELD, LN_SCHICHT_FELD } from "../modules/ln/lnNummerKern.js";   // OF-1 (03.12, ln:projekt_buero_1203, AUS)
import { lnwPauseDeklariertAn, lnwPauseEntscheid, LNW_PAUSE_TEXT } from "./lnwPauseDeklariert.js";   // n°723 (zeit:lnw_pause_deklariert_1122, AUS)
import { ZU_ERGAENZEN_TEXT, zuErgaenzenEintrag } from "./dokument/objekt.js";
import { lnBueroKopfAn, bueroKopfFuellen } from "./dokument/lnBueroKopf1212.js"; import { schalterAn as schalterKarteAn } from "./schalterKarte.js";   // 12.12 (ln:buero_kopf_1212, AUS) : la tête d'un LN Büro — Projekt-Nr sur chaque Blatt, `anr` remplacé
import {
  LNW_FWD, LNW_FSG, LNW_INFRAGO, istMusterTyp, vordruckVon,
  PERIODE_STANDARD, periodizitaetFuer, rollenCodeFuer, ausfallEntscheidung, refusKunde,
  AUSFALL_REGULAER, AUSFALL_ART_LABEL, PERIODIZITAETEN, lnwUezAbFuer,
} from "./kunden.js";
// La RÈGLE du matériel, une fois pour toute la maison — la même que celle que
// le Schicht-Detail montre en aperçu (`lib/nachweis.js`).
import {
  AUFTRAGNEHMER, AUFTRAGGEBER_INFRAGO,
  bemerkungBefund, spaltenAmTag, pauseMinuten, materialStatusAmTag, zahlSchreiben,
  unterschreitungenAmTag, UNTERSCHREITUNG_HINWEIS,
} from "./lnwMaterial.js";
// Le Wortlaut des imprimés, reproduit et JAMAIS traduit — voir l'en-tête de
// `lnwVordruck.js` pour la raison, et l'exclusion nommée du garde i18n.
import {
  LNW_SPALTEN, LNW_KOPFFELDER, LNW_ZEILEN_PRO_BLATT, LNW_LEGENDE,
  FWD_ZEILEN_PRO_BLATT, INFRAGO_ZEILEN_PRO_BLATT,
  INFRAGO_BUERO_HINWEIS, MATERIAL_HINWEIS, TAGE_HINWEIS, UEBERLAUF_HINWEIS,
  LEERZEILE, lnwBlaetter, lnwGabarit,
} from "./lnwVordruck.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** La marque que la maison pose quand elle a REGARDÉ et qu'il n'y a rien.
 *  Distincte de « zu ergänzen », qui dit qu'elle NE SAIT PAS. */
export const NICHTS_ZU_MELDEN = "—";

/** Wortlaut 410 ④ : les codes de fonction qui ne sortent JAMAIS sur un
 *  Leistungsnachweis (Arbeiter et Arbeiter Weiche ; « Helfer » est le même
 *  métier dans la bouche de la Dispo). Leur paie est pauschal. */
export const HELFER_CODES = Object.freeze(["200", "225"]);
/** La marque de la maison, à l'écran de la Vorbereitung seulement : le papier
 *  ne la porte pas, puisque la ligne n'y est pas. */
export const HELFER_MARKE = "Arbeiter/Helfer: nicht im Leistungsnachweis";

/** 08.10.2026 · Wortlaut 514 — LES HEURES DU PLAN AVERTISSENT, ELLES NE
 *  FERMENT PLUS LA PORTE. « tjrs presque la meme notification a chaque
 *  fois... je ne comprend pas ce qe ca veut dire » puis « corrige ca blok bcp »
 *  (Proprietaire, CEO, 08.10.2026). L'ancienne phrase (« Ein so markierter Entwurf
 *  geht nicht an den Auftraggeber ») disait un refus que personne n'avait
 *  demandé ; dans la ligne de la décision du 02.10 (une Pflichtangabe ouverte
 *  ne refuse plus la libération) et de la règle « refuser ou avertir », le
 *  message dit maintenant QUOI FAIRE, et le LN-Manager décide.
 *  Les morceaux se traduisent un à un ; le NOMBRE se pose à côté par
 *  `planzeitenHinweis` (une phrase qui porte un nombre n'est pas une clé). */
export const PLANZEITEN_TEXT = Object.freeze({
  eine: "Zeile trägt noch Planzeiten.",
  mehrere: "Zeilen tragen noch Planzeiten.",
  folge: "Sobald die Sakra die Ist-Zeiten bestätigt hat, stehen sie im Nachweis.",
  trotzdem: "Du kannst ihn trotzdem senden.",
  frage: "Trotzdem senden?",
  knopfEine: "Zeile mit Planzeiten",
  knopfMehrere: "Zeilen mit Planzeiten",
});

/** Les phrases de l'avertissement 514, composées avec le compte. `t` est le
 *  traducteur de l'écran (`tt`), ou l'identité hors écran.
 *  `kurz` : « 9 Zeilen tragen noch Planzeiten. » ; `lang` : la même, suivie de
 *  ce qui va se passer et de ce qu'on peut faire ; `knopf` : le suffixe du
 *  bouton ; `frage` : la confirmation en une phrase. */
export function planzeitenHinweis(anzahl, t = (s) => s) {
  const n = Number(anzahl) || 0;
  const kurz = `${n} ${t(n === 1 ? PLANZEITEN_TEXT.eine : PLANZEITEN_TEXT.mehrere)}`;
  return {
    anzahl: n,
    kurz,
    lang: `${kurz} ${t(PLANZEITEN_TEXT.folge)} ${t(PLANZEITEN_TEXT.trotzdem)}`,
    knopf: `${n} ${t(n === 1 ? PLANZEITEN_TEXT.knopfEine : PLANZEITEN_TEXT.knopfMehrere)}`,
    frage: `${kurz} ${t(PLANZEITEN_TEXT.frage)}`,
  };
}

/** Ce que l'écran doit dire quand le Kunde a réglé une périodicité : elle est
 *  LUE, elle n'est plus APPLIQUÉE. Un réglage qu'on ignore en silence est pire
 *  qu'un réglage qu'on refuse. */
export const PERIODIZITAET_OHNE_WIRKUNG =
  "Der Leistungsnachweis umfasst den gesamten Leistungszeitraum der Baustelle — ein Nachweis je Baustelle. Eine beim Kunden hinterlegte Periodizität teilt ihn nicht mehr auf.";

export const LNW_REFUS = {
  kein_muster: "Für diesen LNW-Typ hinterlegt das Haus kein Muster",
  keine_tage: "Kein Leistungszeitraum — ohne Datum gibt es keine Zeile",
  keine_zeilen: "Für diesen Zeitraum gibt es keine Einsätze",
  kein_empfaenger: "Kein Sakra und keine benannte Verantwortung — bitte Empfänger wählen",
  // 514 : `nicht_zum_auftraggeber` n'existe plus. Les heures du plan ne sont
  // pas un motif de refus ; voir `lnwDarfZumKunden`.
};

const refusLnw = (code, extra) => ({ code, text: LNW_REFUS[code] || LNW_REFUS.kein_muster, ...(extra || {}) });

// ------------------------------------------------------------
//  DATES. Rien ici ne lit l'horloge : tout part des chaînes `YYYY-MM-DD`.
// ------------------------------------------------------------
const alsDatum = (x) => revDate(x);
const tagePlus = (d, n) => { const t = new Date(d); t.setDate(t.getDate() + n); t.setHours(0, 0, 0, 0); return t; };
const spanneTage = (a, b) => Math.round((tagePlus(b, 0) - tagePlus(a, 0)) / 86400000) + 1;

//  T-01 (suite) · L'ANNÉE ISO SE LIT SUR LE MÊME CALENDRIER QUE LE NUMÉRO.
//  Ce module avait sa copie privée d'`isoJahr`, écrite sur les champs LOCAUX,
//  alors que son voisin `isoWeek` lit le calendrier de Berlin : à l'ouest de
//  UTC, le lundi 29.12.2025 — KW 1 de 2026 — s'étiquetait 2025, et la pièce
//  contractuelle portait une année que son propre numéro de semaine dément.
//  La copie est retirée ; c'est la jumelle d'`isoWeek` dans `dates.js` qui
//  répond. Une règle, un fabricant.

/** `TT.MM.JJJJ` — l'écriture allemande d'une pièce contractuelle. Fixe, et pas
 *  celle de la locale : un justificatif signé ne change pas de format parce que
 *  son lecteur a mis l'application en polonais. */
export function datumDeutsch(x) {
  const d = alsDatum(x);
  if (!d) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/** `MO` … `SO`, la légende du pied des imprimés. */
export const tagKuerzel = (x) => {
  const d = alsDatum(x);
  return d ? DAYS_S[(d.getDay() + 6) % 7].toUpperCase() : "";
};

/** `MO 15` — la colonne `Tag Datum / Abkürz.` du FWD, telle que le manuel
 *  l'écrit (repère 2 : « Wochentag als Abkürzung und nur der Tag der Schicht,
 *  z. B. „MO 15“ »). Le mois et l'année sont dans l'en-tête. */
export const fwdTagSchreibweise = (x) => {
  const d = alsDatum(x);
  if (!d) return "";
  return `${tagKuerzel(d)} ${String(d.getDate()).padStart(2, "0")}`;
};

/** `15.` — la colonne `Datum` de l'InfraGO (repère 2 : « Nur der Tag der
 *  Schicht, z. B. „15.“ »). Écrire la date complète débordait la colonne — le
 *  n°452, mesuré sur ce formulaire même. */
export const infragoTagSchreibweise = (x) => {
  const d = alsDatum(x);
  return d ? `${d.getDate()}.` : "";
};

// ------------------------------------------------------------
//  ① LE LEISTUNGSZEITRAUM — UN SEUL, POUR TOUTE LA BAUSTELLE.
// ------------------------------------------------------------
/**
 *  Rend `[{ von, bis, art, kw, isoJahr, label, tage, monate }]` — UNE entrée,
 *  toujours, dès que les deux bornes existent. La forme reste une LISTE parce
 *  que l'écran (`modules/ln/components/LnwVorbereitung.jsx`) et les documents
 *  déjà déposés la lisent ainsi ; ce qui change est qu'elle n'en contient plus
 *  jamais deux.
 *
 *  `monate` porte les mois traversés (« 06/2026 », ou deux quand le chantier
 *  passe d'un mois à l'autre) : clause 237, « l'en-tête Monat/Jahr porte le
 *  mois du Leistungszeitraum et, s'il en traverse deux, les deux mois ».
 *
 *  `periodizitaet` est encore accepté en argument, et volontairement IGNORÉ :
 *  un appelant ancien ne casse pas, et il ne découpe plus rien non plus. Le
 *  paramètre est nommé `ignoriertePeriodizitaet` pour que personne ne croie
 *  qu'il agit.
 */
export function lnwPerioden({ von, bis, periodizitaet: ignoriertePeriodizitaet = PERIODE_STANDARD } = {}) {
  void ignoriertePeriodizitaet;
  const a = alsDatum(von), b = alsDatum(bis);
  if (!a || !b) return [];
  const anfang = tagePlus(a < b ? a : b, 0);
  const ende = tagePlus(a < b ? b : a, 0);
  return [{
    von: isoDay(anfang), bis: isoDay(ende),
    art: "leistungszeitraum",
    tage: spanneTage(anfang, ende),
    kw: isoWeek(anfang), isoJahr: isoJahr(anfang),
    monate: monateZwischen(anfang, ende),
    label: `${datumDeutsch(anfang)} – ${datumDeutsch(ende)}`,
  }];
}

/** Les mois traversés, `["06/2026"]` ou `["12/2026", "01/2027"]`. */
function monateZwischen(a, b) {
  const out = [];
  let cur = new Date(a.getFullYear(), a.getMonth(), 1);
  const stop = new Date(b.getFullYear(), b.getMonth(), 1);
  while (cur <= stop) {
    out.push(`${String(cur.getMonth() + 1).padStart(2, "0")}/${cur.getFullYear()}`);
    cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
  }
  return out;
}

// ------------------------------------------------------------
//  ② LA MATRICE COMMUNE — une ligne de personnel, des trois côtés.
// ------------------------------------------------------------
/** Les minutes BRUTES d'une plage, minuit compris. Même geste que
 *  `netMinutes` (`lib/lohn.js`) et `spanneMinuten`
 *  (`modules/durchfuehrung/differenz.js`) — sans quoi `21:00 → 09:45` vaudrait
 *  moins onze heures. Ici on ne retranche PAS la pause : c'est elle qu'on
 *  cherche. */
export function bruttoMinuten(von, bis) {
  const lire = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(txt(s)); if (!m) return null;
    const h = Number(m[1]), mi = Number(m[2]);
    return ((h >= 0 && h <= 23 && mi >= 0 && mi <= 59) || (h === 24 && mi === 0 && lohnSchalterAn(LNW_BIS_2400))) ? h * 60 + mi : null; /* audit-1111 L03 (clé lohn:lnw_bis_2400, AUS) : « 24:00 » = 1440, comme la paie (lohn.js echteUhrzeit) */ };
  const a = lire(von), b = lire(bis);
  if (a == null || b == null) return 0;
  let d = b - a;
  if (d === 0) return 0;
  if (d < 0) d += 1440;
  return d;
}

/** La date de FIN réelle d'un service : le lendemain quand il passe minuit.
 *  Elle ne s'écrit sur AUCUN des imprimés — les exemples des manuels gardent
 *  une ligne unique datée du jour de DÉBUT (« 22:00 » → « 06:30 » sur la ligne
 *  du 15) — mais l'écran la montre, et le banc la vérifie. */
export function endeDatum(datum, von, bis) {
  const d = alsDatum(datum);
  if (!d) return null;
  const brutto = bruttoMinuten(von, bis);
  if (!brutto) return isoDay(d);
  const lire = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(txt(s)); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const a = lire(von), b = lire(bis);
  if (a == null || b == null) return isoDay(d);
  return isoDay(b <= a ? tagePlus(d, 1) : d);
}

// ============================================================
//  LN-ZUSCHLAG (Inhaber-Entscheid 30.10.2026, ~20:25Z, über Deploy) — SVS, NZ,
//  FZ UND ÜZ FÜLLEN SICH. Der Entscheid hebt Klausel 238 ② für diese vier
//  Spalten auf; NK, SZ und PKW/km bleiben leer (« rester vides »).
//
//  Hier wird KEIN Zuschlag gerechnet. Die Stunden einer Nacht- oder
//  Feiertagsregel kommen aus `lohn.js#zuschlaegeFuer`, mit den Regeln, die
//  `zuschlagRegelnAm` an DIESEM Tag in Kraft sieht (Zeitfenster, gültig-ab,
//  Feiertage der Büro-Liste, sonst national) — Präzisierung des Inhabers:
//  NZ und FZ folgen genau der Einstellung der App, nichts ist hier verdrahtet.
//  Die Zuordnung geht nach dem TYP der Regel (nacht → NZ, feiertag → FZ), nie
//  nach ihrem Namen; die übrigen Typen (Sonntag, Samstag …) haben keine Spalte.
//  Mehrere Regeln desselben Typs zählen dieselben Stunden: es gilt die größte
//  Stundenzahl, nicht die Summe (eine Stunde wird nicht zweimal Nachtstunde).
// ============================================================
const LNW_ZUSCHLAG_SPALTE = Object.freeze({ nacht: "nz", feiertag: "fz" });

function stundenDerRegeln(sd, typ, einsatz, datum) {
  const regeln = zuschlagRegelnAm(sd, datum).filter((r) => r.typ === typ);
  if (!regeln.length) return 0;
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  const zu = zuschlaegeFuer({ ...(lohnSchalterAn(LNW_ZUSCHLAEGE_WIE_PAIE) ? (sd || {}) : {}), zuschlaege: { ...Z, regeln } }, einsatz, datum, 1);   // audit-1111 L01 (clé lohn:lnw_zuschlaege_wie_paie, AUS) : le sd ENTIER (pauseZuschlagAb, lnAbgleichAb…) — sinon le LN diffère de la paie
  return (zu.list || []).reduce((m, x) => Math.max(m, Number(x.h) || 0), 0);
}

/** Die vier Stundenwerte einer Zeile, in Stunden (Zahl), oder `null` ohne
 *  Zeiten. `netMin` ist netto von–bis minus LN-Pause. */
export function lnwStunden({ sd = null, kunde = null, datum, von, bis, netMin, status = "" } = {}) {
  if (!von || !bis || netMin == null || !(netMin > 0)) return { svs: null, nz: null, fz: null, uez: null };
  const out = { svs: netMin / 60, nz: 0, fz: 0, uez: Math.max(0, netMin / 60 - lnwUezAbFuer(kunde)) };
  if (zuschlagPflicht(statusWirkung(status), datum)) {
    for (const [typ, spalte] of Object.entries(LNW_ZUSCHLAG_SPALTE)) {
      out[spalte] = stundenDerRegeln(sd, typ, { von, bis, net: netMin }, datum);
    }
  }
  return out;
}

/**
 *  UNE LIGNE DE PERSONNEL, avec tout ce que la maison sait et rien d'autre.
 *
 *  Rend `{ zeile, offen, blockiert }` :
 *   · `zeile` porte les valeurs et leurs marques (`geplant`, `ausfall`) ;
 *   · `offen` est la liste « zu ergänzen » que cette ligne ajoute au document ;
 *   · `blockiert` dit que la feuille ne peut pas partir tant que c'est là.
 */
// 30.09.2026 · P5 — LA SIGNATURE PORTE LES DEUX APPORTS. Z3 a ajouté
// `befund` (la carte du Zeitbefund), L1 a ajouté `sakraName` ; ni l'un ni
// l'autre n'a de valeur par défaut inventée : absent veut dire absent.
export function lnwZeile(einsatz, { kunde, ist = null, personalnummern = null,
  befund = null, sakraName = "", sd = null, heute = null } = {}) {   // LN-ZUKUNFT (12.11) : `heute` AAAA-MM-JJ, injectable (bancs) ; défaut = jour de Berlin
  const e = einsatz || {};
  const datum = txt(e.datum);
  const offen = [];
  // 29.09.2026 · Z3, clause 226 — la feuille pose sa question au Zeitbefund.
  // `ist[e.id]` était la quatrième graphie de la même clé dans le dépôt ;
  // c'est `zeitbefund/adapter.js#eKey` qui en est l'autorité depuis l'update
  // 17, et elle seule (n°323 : deux fabricants d'une clé finissent toujours
  // par diverger).
  const mitIst = lnwMitIstzeiten(kunde); const istRec = mitIst ? karteOder(befund, { ist }).istFuer(e) : null; // 26.10.2026 — Proprietaire : « le Ln-vorbereitung doit suivre les heures mit ds le wochenplan..mais le ln manager peut les changer a sa guise...le istzeiten n a erstmal rien avoir avec..on doit peut etre ds la mesure du possible avoir un parametre qui verbunden ca avec les istzeit si on veut » — l'Ist n'entre que si le Kunde le demande (Kundenstammdaten)
  const { e: eff, ist: istTranche } = istEinsatz(e, istRec);

  // — les heures —
  const aus = ausfallEntscheidung(kunde, e.status);
  // 07.10.2026 · Wortlaut 410 ④ — HELFER ET ARBEITER N'ENTRENT JAMAIS DANS LE
  // LEISTUNGSNACHWEIS. « la fonction Helfer ( correspondant a arbeiter (arb)
  // ne doit jamais entrer ou etre note...le mitarbeiter qui est arbeiter ou
  // helfer ne doit pas sortir dans le leistungsnachweis..son payement est deja
  // pauschal et n est plus taxer » (Proprietaire). La règle se juge sur le CODE de
  // la première fonction (200 ARB, 225 ARB W), jamais sur un libellé, et elle
  // l'emporte sur la lettre posée à la main sur la Schicht : « jamais » est le
  // mot. La ligne ne bloque rien et ne demande rien : elle est hors du papier.
  const helfer = HELFER_CODES.includes(funktionsCode(e.funktion) || "");
  const leereZeiten = aus.zeiten === "leer";
  const hatZeiten = !!(eff.von && eff.bis);
  const von = leereZeiten || !hatZeiten ? null : eff.von;
  const bis = leereZeiten || !hatZeiten ? null : eff.bis;
  // LA PAUSE DU NACHWEIS, ET NON CELLE DE LA PAIE : 30 min jusqu'à 10 h, 60
  // au-delà (les trois manuels). `pauseMinFor` reste la règle de `lib/lohn.js`.
  const pauseRegelMin = von && bis ? pauseMinuten(von, bis) : null;
  // 22.11.2026 · n°723 (ZF-m3 part LNW, sous read_from["zeit:lnw_pause_deklariert_1122"], AUS = la règle seule, à l'octet) :
  // AN, la pause DÉCLARÉE de l'Ist libéré « ok », jamais sous le minimum légal (lib/lnwPauseDeklariert.js).
  const pd = lnwPauseDeklariertAn() ? lnwPauseEntscheid({ istRec: istTranche ? istRec : null, brutto: pauseRegelMin == null ? null : bruttoMinuten(von, bis), regelMin: pauseRegelMin, datum }) : null;   // M3 dsqm : à partir du 01.12.2026 seulement
  const pauseMin = pd ? pd.pauseMin : pauseRegelMin;
  const pause = pauseMin == null ? null : String(pauseMin);
  // LN-ZUSCHLAG : netto = brutto von–bis minus LN-Pause (pas la pause de la paie).
  const netMin = pauseMin == null ? null : Math.max(0, bruttoMinuten(von, bis) - pauseMin);
  const stunden = lnwStunden({ sd, kunde, datum, von, bis, netMin, status: e.status });
  const geplant = mitIst && !leereZeiten && hatZeiten && !istTranche; // sans le réglage, les heures du plan SONT celles du LN : aucune marque « geplant »

  if (!leereZeiten && !hatZeiten) {
    offen.push(zuErgaenzenEintrag({
      feld: `zeit_${e.id}`, label: `Arbeitszeit — ${txt(e.name)}, ${datumDeutsch(datum)}`,
      pflicht: true, grund: "Im Wochenplan ist für diese Schicht keine Uhrzeit eingetragen.",
    }));
  }
  if (pd && pd.hinweis) {   // n°723 : l'écart se SIGNALE (non obligatoire : il ne bloque rien)
    offen.push(zuErgaenzenEintrag({
      feld: `pause_${e.id}`, label: LNW_PAUSE_TEXT.label(txt(e.name), datumDeutsch(datum), pd),
      pflicht: false, grund: pd.quelle === "mindest" ? LNW_PAUSE_TEXT.mindest(pd) : LNW_PAUSE_TEXT.erklaert,
    }));
  }

  // — la fonction, et le blocage qui en découle —
  const r1 = rollenCodeFuer(kunde, e.funktion);
  const zweit = txt(e.zweitfunktion);
  const r2 = zweit ? rollenCodeFuer(kunde, zweit) : null;
  const beide = zweit ? [r1, r2] : [r1];
  const codeFehlt = beide.some((r) => !r.bekannt);
  // La surcharge de la personne (S1, `perDay[d].lnwBuchstabe`) passe AVANT la
  // table du gabarit : c'est une décision humaine, prise sur la Schicht.
  const ueberschrieben = txt(e.lnwBuchstabe).toUpperCase();
  const taetigkeit = ueberschrieben || (codeFehlt ? null : beide.map((r) => r.code).join("/"));
  if (!ueberschrieben && codeFehlt) {
    for (const r of beide) {
      if (r.bekannt) continue;
      const js = r.josanCode || funktionsCode(r === r1 ? e.funktion : zweit) || "?";
      offen.push(zuErgaenzenEintrag({
        feld: `funktion_${js}`,
        label: `Funktionscode ${js} → ${txt(kunde && kunde.lnwTyp)}`,
        pflicht: true,
        grund: (r.refus && (r.refus.grund || r.refus.text)) || "Keine anerkannte Zuordnung.",
      }));
    }
  }

  // — la personne —
  const name = txt(e.name);
  const pnrTabelle = personalnummern && typeof personalnummern === "object" ? personalnummern : null;
  // « Bleibt leer, es sei denn, der Auftraggeber hat dem Mitarbeiter eine
  // Nummer gegeben » (repère 3) : une Personalnummer absente n'est donc PAS un
  // manque obligatoire, et elle ne bloque rien.
  const personalnr = pnrTabelle ? txt(pnrTabelle[name]) || null : null;

  if (aus.blockiert && !(datum && datum > berlinHeuteIso(heute))) {   // LN-ZUKUNFT (12.11, BLOQUANT TERRAIN M1) : une Schicht FUTURE n'est jamais une Pflichtangabe manquante ; les passées restent (Wortlaut 237)
    offen.push(zuErgaenzenEintrag({
      feld: `ausfall_${e.id}`, label: `Ausfallschicht — ${name}, ${datumDeutsch(datum)}`,
      pflicht: true, grund: aus.grund,
    }));
  }

  // LA SAKRA DU JOUR : celle qui porte le matériel et la remarque. Elle est
  // NOMMÉE par le jour (`z.lnw.sakra`, modèle S1) ; à défaut, la première
  // fonction Sakra/SAS du jour, et l'appelant l'a déjà choisie. Ce champ ne se
  // devine pas ici : `lnwZeilen` le pose, parce que lui seul voit le jour
  // entier.
  const istSakra = !!sakraName && name === txt(sakraName);

  if (helfer) {
    return {
      blockiert: false,
      offen: [],
      zeile: {
        id: txt(e.id), sid: txt(e.sid) || null, datum, tag: tagKuerzel(datum),
        name: name || null, funktionJosan: txt(e.funktion) || null,
        aufnehmen: false, helfer: true, sakra: false,
        marke: HELFER_MARKE,
      },
    };
  }

  return {
    blockiert: (aus.blockiert && !(datum && datum > berlinHeuteIso(heute))) || (!ueberschrieben && codeFehlt) || (!leereZeiten && !hatZeiten),   // LN-ZUKUNFT : la même règle que l.454 (une Ausfall future ne ferme pas la feuille)
    offen,
    zeile: {
      id: txt(e.id), sid: txt(e.sid) || null, datum,
      tag: tagKuerzel(datum), tagFwd: fwdTagSchreibweise(datum),
      tagInfrago: infragoTagSchreibweise(datum),
      datumLang: datumDeutsch(datum),
      endeDatum: von && bis ? endeDatum(datum, von, bis) : null,
      name: name || null,
      // « in Druckbuchstaben » : le FWD et le FSG l'exigent en toutes lettres.
      nameGross: name ? name.toUpperCase() : null,
      personalnr, taetigkeit,
      buchstabeQuelle: ueberschrieben ? "schicht" : (codeFehlt ? null : (r1.quelle || "muster")),
      funktionJosan: [txt(e.funktion), zweit].filter(Boolean).join(" / ") || null,
      kandidat: beide.map((r) => r.kandidat).filter(Boolean).join("/") || null,
      von, bis, pause, stunden, ...(pd && pd.quelle !== "regel" ? { pauseQuelle: pd.quelle, pauseRegel: String(pd.regel), pauseAbweichung: pd.abweichung } : {}),   // n°723 (AN, une pause déclarée retenue seulement)
      geplant, ausfall: aus.art !== AUSFALL_REGULAER ? aus.art : null,
      aufnehmen: aus.aufnehmen,
      sakra: istSakra,
      // La marque de la maison sur SA ligne (« geplant », un Ausfall nommé).
      // Elle est tenue à part de la remarque du formulaire : celle-ci ne parle
      // que du matériel, et ne se mélange pas avec un avertissement interne.
      marke: [geplant ? "geplant" : "", AUSFALL_ART_LABEL[aus.art] || ""].filter(Boolean).join(" · ") || null,
      // La colonne d'attestation du salarié. `null` : le PDF imprime « zu
      // ergänzen », ce qui est exactement vrai — et jamais un paraphe.
      unterschrift: null,
    },
  };
}

/** La Sakra d'un jour : celle que le jour NOMME, sinon la première fonction
 *  Sakra (150) ou SAS (300) de ce jour. Rend `""` quand il n'y en a pas — et
 *  l'appelant le porte alors en « zu ergänzen », parce qu'une journée sans
 *  Sakra est une journée dont le matériel n'a pas de ligne. */
export function sakraDesTages(einsaetzeDesTages, benannt = "") {
  const b = txt(benannt);
  const liste = Array.isArray(einsaetzeDesTages) ? einsaetzeDesTages : [];
  if (b && liste.some((e) => txt(e && e.name) === b)) return b;
  // DEFAUT S070-4 — UNE SAKRA NOMMEE QUI NE TRAVAILLE PAS CE JOUR-LA N EST
  // PAS LA SAKRA DU JOUR. La ligne `if (b) return b;` rendait le nom quand
  // meme : un nom perime ou renomme dans `z.lnw.sakra`, et plus AUCUNE ligne
  // de la feuille ne portait `sakra: true`. Les colonnes de materiel et la
  // remarque restaient vides, le jour n entrait pas dans la liste « zu
  // ergänzen » et rien ne bloquait l envoi — une feuille fausse qui part au
  // donneur d ordre. Sans sa presence, on retombe sur la premiere fonction
  // 150/300 du jour, et a defaut sur "" — qui signale et bloque.
  for (const code of ["150", "300"]) {
    const t = liste.find((e) => funktionsCode(e && e.funktion) === code);
    if (t) return txt(t.name);
  }
  return "";
}

/**
 *  TOUTES LES LIGNES D'UN LEISTUNGSZEITRAUM.
 *
 *  L'ORDRE EST CELUI DU FORMULAIRE : les jours croissants, et DANS chaque
 *  jour la Sakra d'abord, puis les autres par nom (« innerhalb eines Tages
 *  zuerst die Sakra, dann die anderen Mitarbeiter »).
 *
 *  Une personne sur trois jours occupe trois lignes : c'est la règle des trois
 *  imprimés, et c'est ce qui fait qu'un chantier de vingt salariés sur trois
 *  jours produit soixante lignes.
 *
 *  `sakraProTag` est `{ "YYYY-MM-DD": nom }` — le champ `z.lnw.sakra` du
 *  modèle S1. Un jour qui n'en porte pas retombe sur la première fonction
 *  Sakra/SAS, et un jour qui n'en a aucune l'annonce en « zu ergänzen ».
 */
export function lnwZeilen(einsaetze, opt = {}) { return durchziehen(lnwZeilenSchritte(einsaetze, opt)); }
/** Dasselbe in Schritten (24.12.) : nach jedem Tag kann der Bildschirm atmen. Ein Rechenweg für beide. */
function* lnwZeilenSchritte(einsaetze, opt = {}) {
  const alle = (Array.isArray(einsaetze) ? einsaetze : []).filter((e) => txt(e && e.datum));
  const sakraProTag = opt.sakraProTag && typeof opt.sakraProTag === "object" ? opt.sakraProTag : {};
  // LA SAKRA MANQUANTE NE BLOQUE QUE S'IL Y A DU MATÉRIEL À POSER. Sa ligne
  // est celle qui porte les colonnes et la remarque (règle 2) : sans matériel,
  // il n'y a rien à y mettre, et exiger une Sakra serait un FAUX MANQUE — un
  // blocage sans motif réel, qui retiendrait une feuille pour rien. Avec du
  // matériel, en revanche, la feuille partirait avec des colonnes vides et
  // donc fausse : là, le manque est vrai et il bloque.
  const materialVorhanden = !!opt.materialVorhanden;
  const offen = [];
  const zeilen = [];
  const sakren = {};
  let blockiert = false;
  const gesehen = new Set();
  const merke = (o) => { if (gesehen.has(o.feld)) return; gesehen.add(o.feld); offen.push(o); };

  const tage = [...new Set(alle.map((e) => txt(e.datum)))].sort();
  for (const tag of tage) {
    const desTages = alle.filter((e) => txt(e.datum) === tag);
    const sakra = sakraDesTages(desTages, sakraProTag[tag]);
    sakren[tag] = sakra || null;
    if (!sakra) {
      merke(zuErgaenzenEintrag({
        feld: `sakra_${tag}`, label: `Sakra — ${datumDeutsch(tag)}`, pflicht: materialVorhanden,
        grund: materialVorhanden
          ? "Für diesen Tag ist keine Sakra benannt; ohne sie trägt keine Zeile das Material und die Bemerkung der Baustelle."
          : "Für diesen Tag ist keine Sakra benannt. Ohne Material der Baustelle bleibt dadurch keine Spalte leer.",
      }));
      if (materialVorhanden) blockiert = true;
    }
    const sortiert = desTages.slice().sort((a, b) => {
      const sa = txt(a && a.name) === sakra ? 0 : 1;
      const sb = txt(b && b.name) === sakra ? 0 : 1;
      return sa - sb || txt(a && a.name).localeCompare(txt(b && b.name));
    });
    let gedruckt = 0;
    let sakraZeileGedruckt = false;
    for (const e of sortiert) {
      const r = lnwZeile(e, { ...opt, sakraName: sakra });
      if (r.blockiert) blockiert = true;
      // Un même code de fonction manquant ne se répète pas soixante fois : la
      // liste « zu ergänzen » doit se LIRE, pas se subir.
      for (const o of r.offen) merke(o);
      if (r.zeile.aufnehmen) {
        zeilen.push(r.zeile);
        gedruckt += 1;
        if (r.zeile.sakra) sakraZeileGedruckt = true;
      }
    }
    // DEFAUT S070-5 — LA SAKRA EST NOMMEE, MAIS SA LIGNE NE S IMPRIME PAS.
    // `sakraDesTages` lit TOUS les Einsaetze du jour, Storniert et Ausfall
    // compris, et un Helfer est ecarte du papier (`aufnehmen: false`). Quand
    // la ligne de la Sakra retenue est l une de celles-la, elle est jetee
    // apres coup : plus aucune ligne IMPRIMEE ne porte le materiel ni la
    // remarque, et le jour n etait ni signale ni bloque. On le constate ici,
    // sur ce qui a VRAIMENT ete pousse, et le motif est celui de la Sakra
    // manquante — la consequence est la meme, mot pour mot.
    if (sakra && gedruckt > 0 && !sakraZeileGedruckt) {
      merke(zuErgaenzenEintrag({
        feld: `sakra_zeile_${tag}`, label: `Sakra — ${datumDeutsch(tag)}`, pflicht: materialVorhanden,
        grund: materialVorhanden
          ? "Für diesen Tag ist keine Sakra benannt; ohne sie trägt keine Zeile das Material und die Bemerkung der Baustelle."
          : "Für diesen Tag ist keine Sakra benannt. Ohne Material der Baustelle bleibt dadurch keine Spalte leer.",
      }));
      if (materialVorhanden) blockiert = true;
    }
    yield;
  }
  return { zeilen, offen, blockiert, sakren };
}

/** LA PORTE 514 : les lignes marquées `geplant` n'empêchent plus rien. Elle
 *  rend `ok: true` TOUJOURS, et `stufe` dit « warnen » avec le compte quand
 *  des lignes portent encore des heures du plan, « frei » sinon. L'écran
 *  montre le compte, le bouton le porte, le clic demande une confirmation,
 *  et le document garde sa marque `geplant` ligne par ligne pour le lecteur.
 *  Jusqu'au 08.10.2026 cette porte rendait `ok: false` avec la phrase
 *  « Ein so markierter Entwurf geht nicht an den Auftraggeber » ; Proprietaire :
 *  « corrige ca blok bcp ». */
export const PLANZEITEN_STUFE = Object.freeze({ WARNEN: "warnen", FREI: "frei" });

export function lnwDarfZumKunden(zeilen) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const betroffen = liste.filter((z) => z && z.geplant).length;
  const warnung = betroffen > 0;
  return {
    ok: true,
    stufe: warnung ? PLANZEITEN_STUFE.WARNEN : PLANZEITEN_STUFE.FREI,
    warnung,
    betroffen,
    hinweis: warnung ? planzeitenHinweis(betroffen) : null,
    grund: "",
  };
}

// ------------------------------------------------------------
//  ③ LA COMPOSITION D'UN BROUILLON.
// ------------------------------------------------------------
const schicht = (wert, s) => (wert == null || wert === "" ? null : { wert, schicht: s });

/** Le `Monat` et le `Jahr` de l'en-tête — et les DEUX mois quand le
 *  Leistungszeitraum en traverse deux (clause 237). Le Vordruck n'a qu'un
 *  champ ; y écrire « 06 » pour un chantier de juin à juillet serait poser un
 *  inconnu comme un fait, alors qu'y écrire « 06 / 07 » est la vérité. */
const monatJahr = (periode) => {
  const a = alsDatum(periode.von), b = alsDatum(periode.bis);
  if (!a || !b) return { monat: null, jahr: null, gespalten: false, monate: [] };
  const monate = monateZwischen(tagePlus(a, 0), tagePlus(b, 0));
  const gespalten = monate.length > 1;
  return {
    monat: monate.map((m) => m.slice(0, 2)).join(" / "),
    jahr: [...new Set(monate.map((m) => m.slice(3)))].join(" / "),
    monate, gespalten,
  };
};

/** A6 (23.12.2026), clé ln:monat_je_blatt_1223, AUS par défaut : chaque feuille porte le mois de SES jours. Hier, un
 *  Leistungszeitraum de sept mois écrivait « 07 / 08 / … / 01 » dans les six cases de chaque feuille, illisible. Le FWD
 *  n'a que six cases (MMJJJJ) : à cheval sur deux mois, le mois du premier jour, comme sa case « Datum ». */
export const MONAT_JE_BLATT_SCHALTER = "ln:monat_je_blatt_1223";
const monatJeBlattAn = () => { try { return schalterKarteAn(MONAT_JE_BLATT_SCHALTER) === true; } catch { return false; } };
function monatJeBlatt(bl, periode, nurErster) {
  const tage = monatJeBlattAn() ? ((bl && bl.tage) || []).filter(Boolean) : [];
  return monatJahr(tage.length ? { von: tage[0], bis: nurErster ? tage[0] : tage[tage.length - 1] } : periode);
}

/** La commande de matériel de la Baustelle, telle qu'elle s'imprime en annexe.
 *  `null` (on n'a pas regardé) et `[]` (on a regardé, il n'y a rien) restent
 *  deux choses différentes jusque dans le PDF. */
function materialAnhang(material) {
  if (material == null || !Array.isArray(material)) return null;
  return material.map((m) => {
    const o = m && typeof m === "object" ? m : {};
    const von = txt(o.von), bis = txt(o.bis);
    return {
      artikel: txt(o.artikel) || txt(o.name) || null,
      menge: o.menge != null && txt(o.menge) !== "" ? zahlSchreiben(o.menge) : (o.meter != null ? zahlSchreiben(o.meter) : null),
      einheit: txt(o.einheit) || (o.meter != null && o.menge == null ? "m" : NICHTS_ZU_MELDEN),
      zeitraum: von && bis ? `${datumDeutsch(von)} – ${datumDeutsch(bis)}` : null,
      modus: txt(o.modus) || null,
    };
  });
}

/**
 *  LE BROUILLON D'UN LEISTUNGSZEITRAUM : ce qu'il faut passer à
 *  `dokumentAblage.entwurfAnlegen`, et le gabarit qui l'imprime.
 *
 *  Chaque valeur connue entre AVEC sa couche F2 (`plan` pour ce qui vient du
 *  Wochenplan, `befund` pour une Ist-Zeit tranchée). Une valeur sans couche ne
 *  vaut pas preuve, et `feldSetzen` refuserait une couche inconnue.
 */
// 22.10.2026 · ordre de Proprietaire (15 h 05, volet 1 — CENTRALISER) : `befund`
// (la carte des Befunds) traverse jusqu'à `lnwZeile`, qui la consommait déjà
// (Z3) sans jamais la recevoir d'ici. Le décompte du Lohn-Manager atteint
// ainsi la feuille LNW — « le décompte commande … la feuille LNW … par
// construction » (update 16, leser.js). `null` = pas de carte : le chemin
// d'hier (magasin brut `ist`) tient, nommé par `karteOder`.
export function lnwEntwurf(eingaben) { return durchziehen(lnwEntwurfSchritte(eingaben)); }
function* lnwEntwurfSchritte({
  kunde, periode, einsaetze, ist = null, personalnummern = null, material = null,
  gemeldetProTag = null, bemerkungProTag = null, sakraProTag = null,
  akte = null, baustelleKey = null, kopf = {}, befund = null, sd = null, heute = null,   // LN-ZUKUNFT : `heute` jusqu'à la ligne
} = {}) {
  const typ = txt(kunde && kunde.lnwTyp);
  if (!istMusterTyp(typ)) return { refus: refusKunde("kein_muster", { lnwTyp: typ || null }) };
  if (!periode || !periode.von || !periode.bis) return { refus: refusLnw("keine_tage") };

  const materialVorhanden = Array.isArray(material) && material.length > 0;
  const { zeilen, offen, blockiert, sakren } = yield* lnwZeilenSchritte(einsaetze, {
    kunde, ist, befund, personalnummern, sakraProTag, materialVorhanden, sd, heute,
  });
  const blaetter = lnwBlaetter(typ, zeilen); yield;
  const g = lnwGabarit(typ, {
    blaetter, vorlageVersion: kunde && kunde.vorlageVersion, material,
    // Le fichier du Wortlaut reproduit un papier ; il ne sait pas formater une
    // date, et il ne doit pas l'apprendre.
    datumText: datumDeutsch,
  });
  if (g.refus) return g;
  yield;

  const vordruck = vordruckVon(typ);
  const istFwd = vordruck === LNW_FWD;
  const zeitraumText = `${datumDeutsch(periode.von)} – ${datumDeutsch(periode.bis)}`;
  const felder = {};
  const tabellen = {};
  const zuErgaenzen = offen.slice();
  const merke = (feld, label, grund, pflicht = false) =>
    zuErgaenzen.push(zuErgaenzenEintrag({ feld, label, pflicht, grund }));

  // --- l'identité du document, une fois ---
  const setze = (name, wert, s) => { const v = schicht(wert, s); if (v) felder[name] = v; };
  setze("auftraggeber", auftraggeberFuer(typ, kopf, kunde), "plan");
  setze("baustelle", txt(kopf.baustelle), "plan");
  setze("zeitraum", zeitraumText, "plan");
  setze("anr", txt(kopf.anr), "plan");
  if (!txt(kopf.baustelle)) merke("baustelle", "Baustelle", "Im Plan trägt der Tag keinen Titel.");
  if (!txt(kopf.anr)) merke("anr", "A-Nr.", "Im Plan ist keine A-Nummer eingetragen.");

  // --- les tables du matériel, une par jour, sur la ligne de la Sakra ---
  const gemeldet = gemeldetProTag && typeof gemeldetProTag === "object" ? gemeldetProTag : {};
  const freitexte = bemerkungProTag && typeof bemerkungProTag === "object" ? bemerkungProTag : {};
  const materialProTag = {};
  const tageMitMaterial = [...new Set(zeilen.map((z) => z.datum))];
  // DÉCISION 39 (01.10.2026) — le confirmé SOUS la commande. Le document
  // garde la commande (`mengeAmTag`, les manuels font foi) ; l'écart se
  // RELÈVE ici, jour par jour, pour que l'écran le dise avant l'envoi avec
  // les deux nombres. `null` = aucune quantité déclarée n'a été passée : on
  // n'a pas regardé, et « aucun écart » serait un inconnu montré comme un
  // fait. `[]` = on a regardé, rien n'est sous la commande.
  const unterschreitungen = gemeldetProTag && typeof gemeldetProTag === "object" ? [] : null;
  for (const tag of tageMitMaterial) {
    if (unterschreitungen) {
      unterschreitungen.push(...unterschreitungenAmTag({ vorlage: typ, material, tag, gemeldet: gemeldet[tag] }));
    }
    const befund = bemerkungBefund({
      vorlage: typ, material, tag, gemeldet: gemeldet[tag], freitext: freitexte[tag],
    });
    const { spalten } = spaltenAmTag({ vorlage: typ, material, tag, gemeldet: gemeldet[tag] });
    materialProTag[tag] = { spalten, bemerkung: befund.text, ausgelassen: befund.ausgelassen };
    for (const o of befund.offen) {
      merke(`material_${o.artikel}_${o.feld}`, `Material ${txt(o.artikel).toUpperCase()} — ${o.feld}`, o.grund, true);
    }
    yield;
  }

  // --- l'en-tête de gestion, répété sur chaque feuille ---
  for (const [i, bl] of blaetter.entries()) {
    yield; const n = i + 1;
    const p = (s) => `b${n}_${s}`; const mj = monatJeBlatt(bl, periode, istFwd);
    tabellen[`blatt${n}`] = bl.zeilen.map((z, k) => gsmrJeSakraZeile(z, zeileFuerTabelle(typ, z, k + 1, materialProTag)));

    if (istFwd) {
      setze(p("sap"), txt(kopf.sapIh) || txt(kopf.sap), "plan");
      setze(p("baumassnahme"), txt(kopf.anr), "plan");
      setze(p("monatJahr"), mj.monat && mj.jahr ? `${mj.monat} / ${mj.jahr}` : null, "plan");
      setze(p("ortStrecke"), ortStrecke(kopf), "plan");
      // « Datum = erster Tag des Blattes » (manuels corrigés) — et non le seul
      // jour du document : un Nachweis couvre tout le Leistungszeitraum.
      setze(p("datum"), bl.datum ? datumDeutsch(bl.datum) : null, "plan");
      setze(p("auftragnehmer"), AUFTRAGNEHMER[typ] || null, "plan");
      setze(p("aar"), txt(kopf.aar), "plan");
      setze(p("bahnstelle"), txt(kopf.bahnstelle), "plan");
      setze(p("rahmenkostenstelle"), txt(kopf.rahmenkostenstelle), "plan");
      setze(p("interneNr"), txt(kopf.interneNr), "plan");
      if (!txt(kopf.sapIh) && !txt(kopf.sap)) merke(p("sap"), `Blatt ${n} · zur SAP / IH-Nummer`, "In den Stammdaten der Baustelle ist keine SAP- / IH-Nummer hinterlegt.");
      // Clause 250 (3) : ce numéro est un TEXTE LIBRE, écrit pendant la
      // planification. Le manque nomme donc l'endroit où il se saisit ; le
      // renvoyer au donneur d'ordre laissait la case ouverte sans dire à
      // personne quoi faire pour la fermer.
      if (!txt(kopf.interneNr)) merke(p("interneNr"), `Blatt ${n} · interne Nr. / Objektnr.`, "Diese Nummer ist ein freier Text: sie wird während der Planung im Schicht-Detail eingetragen.");
      // AAR, Bahnstelle, Rahmenkostenstelle : « nur, wenn sie bekannt sind »
      // (repère 13). Une case facultative ne se réclame pas.
      // `Nr.` et `Bündelmaßnahme zu:` : clauses 240 et 239 — elles restent
      // vides et ne se réclament plus du tout.
      continue;
    }
    setze(p("monat"), mj.monat, "plan");
    setze(p("jahr"), mj.jahr, "plan");
    // « Stand = Jahr » (repère 10 du manuel InfraGO). Il vient du
    // Leistungszeitraum, jamais de l'horloge : ce fichier est pur.
    setze(p("stand"), mj.jahr ? mj.jahr.split(" / ")[0] : null, "plan");
    setze(p("auftraggeber"), AUFTRAGGEBER_INFRAGO, "plan");
    setze(p("projekt"), txt(kopf.anr), "plan");
    setze(p("einsatzort"), txt(kopf.baustelle), "plan");
    setze(p("projektNr"), txt(kopf.pnr), "plan");
    setze(p("objektNr"), txt(kopf.interneNr), "plan");
    // `Leistungsnachweis - Nr.` : le bureau l'attribue. Elle reste vide et se
    // dit, parce que le formulaire la montre en haut de page.
    merke(p("lnNr"), `Blatt ${n} · Leistungsnachweis - Nr.:`, "Bleibt leer: die Nummer vergibt das Büro.");
    if (!txt(kopf.pnr)) merke(p("projektNr"), `Blatt ${n} · Projekt-Nr.:`, "In den Stammdaten der Baustelle ist keine Projekt-Nr. hinterlegt.");
  }

  if (material != null) tabellen.material_bestellt = materialAnhang(material);
  // L'écart voyage AVEC le brouillon, pour que la synthèse du document
  // (`DokumentAnsicht`, « Zusammenfassung beim Öffnen ») le relise sans
  // recalculer. Aucun gabarit ne déclare cette table : elle ne s'imprime pas,
  // le formulaire porte la commande et rien d'autre.
  if (unterschreitungen) tabellen.material_unterschreitung = unterschreitungen;

  return {
    gabarit: g.gabarit,
    blockiert,
    zeilen,
    sakren,
    blaetter: blaetter.length,
    ueberlauf: [...new Set(blaetter.flatMap((b) => b.ueberlauf || []))],
    zumKunden: lnwDarfZumKunden(zeilen),
    unterschreitungen,
    entwurf: {
      vorlage: g.gabarit.id,
      vorlageVersion: g.gabarit.version,
      // A6 (23.12.2026) : l'écran passe la fiche de l'Akte, la fabrique son numéro. Rangée telle quelle, elle devenait
      // « [object Object] », la même Akte pour tous : le LN d'une Baustelle remplaçait celui d'une autre.
      akte: txt(akte && typeof akte === "object" ? akte.nummer : akte) || null,
      baustelle: baustelleKey || null,
      sids: [...new Set(zeilen.map((z) => z.sid).filter(Boolean))],
      zeitraum: { von: periode.von, bis: periode.bis, art: periode.art, label: periode.label },
      felder, tabellen, zuErgaenzen,
    },
  };
}

/** L'Auftraggeber : imprimé d'office côté InfraGO (« Auftraggeber immer DB
 *  Infrago AG »), tenu du Kunde de la Baustelle des deux autres côtés. */
function auftraggeberFuer(typ, kopf, kunde) {
  if (vordruckVon(typ) === LNW_INFRAGO) return AUFTRAGGEBER_INFRAGO;
  return txt(kopf && kopf.auftraggeber) || txt(kunde && kunde.name);
}

const ortStrecke = (kopf) => {
  const teile = [txt(kopf && kopf.baustelle) || txt(kopf && kopf.ort), txt(kopf && kopf.strecke), txt(kopf && kopf.km)].filter(Boolean);
  return teile.length ? teile.join(" / ") : null;
};

/**
 *  Une ligne de la matrice traduite dans les colonnes de SON imprimé, et de
 *  lui seul. Les colonnes sans source restent `null` : le PDF y imprime
 *  « zu ergänzen », ce qui est la vérité — pas un zéro, pas un tiret.
 *
 *  LE MATÉRIEL ET LA REMARQUE NE VONT QUE SUR LA LIGNE DE LA SAKRA (règle 2
 *  des trois manuels). Les autres lignes gardent leurs colonnes matériel et
 *  leur remarque VIDES — pas « zu ergänzen » : il n'y a rien à y compléter,
 *  et réclamer une case qui doit rester blanche serait un faux manque.
 *
 *  LA LIGNE VIDE APRÈS CHAQUE JOUR (règle 4) traverse telle quelle : elle
 *  porte `leer` et aucune valeur, et le PDF la dessine sans rien écrire.
 */
function zeileFuerTabelle(typ, z, nr, materialProTag) {
  const istFwd = vordruckVon(txt(typ)) === LNW_FWD;
  if (z && z.leer) return istFwd ? { leer: true } : { nr: String(nr), leer: true };

  const mat = (z.sakra && materialProTag && materialProTag[z.datum]) || null;
  const spalte = (id) => {
    if (!mat) return null;
    const s = mat.spalten.find((x) => x.id === id);
    return s && s.wert != null ? zahlSchreiben(s.wert) : null;
  };
  const bemerkung = mat && mat.bemerkung ? mat.bemerkung : null;
  // CE QUI RESTE BLANC PAR RÈGLE, SUR CETTE LIGNE-CI. « Die Materialspalten
  // und die Bemerkung der anderen Mitarbeiter bleiben leer » (règle 2 des
  // trois manuels). Sans cette liste, le moteur PDF imprimerait « zu ergänzen »
  // dans des cases qui DOIVENT rester vides, et la feuille annoncerait des
  // manques qui n'existent pas.
  const materialSpalten = istFwd
    ? ["mfw", "einschaltstellen", "handeinschalter", "baustellenlaenge", "sh2", "warngeber"]
    : ["gsmr", "eg", "sh2"];
  const frei = z.sakra ? [] : [...materialSpalten, "bemerkungen"]; if (z.ausfall && !z.von && !z.bis) frei.push("von", "bis", "pause");   // BA-04 (12.11) : une Ausfall tranchée « zeiten: leer » n'a PAS d'heures (l.403-405) — cases blanches, jamais « zu ergänzen » (le mot déborde : freigabe_pdf_laeuft_ueber)
  // LN-ZUSCHLAG : les quatre heures de l'InfraGO, écrites par `zahlSchreiben`.
  // Zéro ou sans heures = case BLANCHE (nommée `frei`), jamais « zu ergänzen ».
  const st = z.stunden || {};
  // Arrondi au centième AVANT `zahlSchreiben` : celui-ci relit sa chaîne, et
  // « 5.625 » (trois décimales) s'y lirait comme un point des milliers (5625).
  const stunde = (id) => { const h = Math.round((Number(st[id]) || 0) * 100) / 100; return h > 0 ? zahlSchreiben(h) : null; };
  // Une Sakra dont le jour ne porte AUCUN matériel n'a rien à écrire non plus :
  // sa remarque reste blanche, et ce n'est pas un manque.
  if (z.sakra && !bemerkung) frei.push("bemerkungen");
  if (z.sakra) for (const id of materialSpalten) if (spalte(id) == null) frei.push(id);

  if (istFwd) {
    return {
      tagFwd: z.tagFwd, name: z.nameGross, personalnr: z.personalnr, taetigkeit: z.taetigkeit,
      von: z.von, bis: z.bis, pause: z.pause,
      mfw: spalte("mfw"), einschaltstellen: spalte("einschaltstellen"),
      handeinschalter: spalte("handeinschalter"), baustellenlaenge: spalte("baustellenlaenge"),
      sh2: spalte("sh2"), warngeber: spalte("warngeber"),
      bemerkungen: bemerkung,
      // Jamais un paraphe : chaque salarié signe sa ligne de sa main. La
      // colonne porte déjà `art: "frei"` sur le gabarit.
      unterschrift: null,
      // « Bleibt leer, es sei denn, der Auftraggeber hat dem Mitarbeiter eine
      // Nummer gegeben » (repère 3) : sans numéro donné, la case reste blanche.
      frei: z.personalnr ? frei : [...frei, "personalnr"],
    };
  }
  return {
    nr: String(nr), name: z.name, datumLang: z.tagInfrago, tag: z.tag,
    von: z.von, bis: z.bis, pause: z.pause, taetigkeit: z.taetigkeit,
    gsmr: spalte("gsmr"), eg: spalte("eg"), sh2: spalte("sh2"),
    // NK, SZ et `PKW / km` portent `art: "frei"` sur le gabarit : « im Büro
    // auszufüllen », VIDES partout, et `null`, pas « — » : la case ne lui
    // appartient pas. LN-ZUSCHLAG (30.10.2026) : SVS, ÜZ, NZ et FZ se
    // remplissent (`lnwStunden`), et restent blanches à zéro.
    pkwKm: null, svs: stunde("svs"), nk: null, uez: stunde("uez"), nz: stunde("nz"), sz: null, fz: stunde("fz"),
    bemerkungen: bemerkung,
    frei: [...frei, ...["svs", "uez", "nz", "fz"].filter((id) => stunde(id) == null)],
  };
}

// ------------------------------------------------------------
//  ④ LA PORTE UNIQUE : d'une Baustelle à son Nachweis.
// ------------------------------------------------------------
/**
 *  `lnwVorbereiten` — l'API que l'écran appelle.
 *
 *  Rend `{ vorbereitungen, perioden, periodizitaet, refus }`. Aucune écriture :
 *  chaque `vorbereitungen[i].entwurf` se passe tel quel à
 *  `dokumentAblage.entwurfAnlegen`, qui est la seule porte d'écriture.
 *
 *  `vorbereitungen` ne contient plus qu'UNE entrée (clause 237) : un
 *  Leistungsnachweis par Baustelle, pour tout son Leistungszeitraum. La forme
 *  reste une liste pour que l'écran et les dossiers déjà déposés se relisent.
 */
export function lnwVorbereiten(eingaben) { return durchziehen(lnwVorbereitenSchritte(eingaben)); }
/** Dasselbe in Schritten : nach jedem Tag, jedem Blatt, jedem Zeitraum (planFolger.js). */
export function* lnwVorbereitenSchritte({
  kunde, einsaetze, ist = null, personalnummern = null, material = null,
  gemeldetProTag = null, bemerkungProTag = null, sakraProTag = null,
  akte = null, baustelleKey = null, kopf = {}, von = null, bis = null,
  befund = null, // 22.10, volet 1 : la carte des Befunds, jusqu'à la feuille
  sd = null, heute = null, // LN-ZUSCHLAG 30.10 : les Stammdaten (règles de Zuschlag, Feiertage) jusqu'à la ligne · LN-ZUKUNFT 12.11 : `heute` AAAA-MM-JJ (bancs), défaut = jour de Berlin
  lnZeitraum = null, // HOTFIX LN-ZEITRAUM 11.11 : le réglage de la Baustelle (lnZeitraum.js) ; absent = un seul Leistungszeitraum, comme avant
  projekte = null, bueroProjektId = null, // OF-1 (03.12) : la liste des projets (ENTRÉE) et le choix du LN-Manager parmi plusieurs projets Büro ; absente = aujourd'hui
} = {}) {
  const typ = txt(kunde && kunde.lnwTyp);
  if (!istMusterTyp(typ)) return { vorbereitungen: [], perioden: [], refus: refusKunde("kein_muster", { lnwTyp: typ || null }) };
  const alle = Array.isArray(einsaetze) ? einsaetze : [];
  const tage = [...new Set(alle.map((e) => txt(e && e.datum)).filter(Boolean))].sort();
  // Le Leistungszeitraum de la Baustelle prime ; à défaut, les jours réellement
  // planifiés le bornent. Il ne se déduit jamais d'un calendrier.
  const a = txt(von) || tage[0];
  const b = txt(bis) || tage[tage.length - 1];
  if (!a || !b) return { vorbereitungen: [], perioden: [], refus: refusLnw("keine_tage") };
  // OF-1 : un seul projet Büro → la variante sur le gabarit ; plusieurs → on ne choisit pas (refus nommé, avec le choix).
  const buero = Array.isArray(projekte) ? lnwBueroWahl({ kopf, einsaetze: alle }, projekte, { projektId: bueroProjektId }) : null;
  if (buero && buero.mehrere.length) return { vorbereitungen: [], perioden: [], refus: mehrereBueroRefus(buero.mehrere), buero };

  const per = periodizitaetFuer(kunde);
  // Le réglage se LIT, il ne découpe plus : clause 237. `wirkt` le dit à
  // l'écran, qui montre alors `PERIODIZITAET_OHNE_WIRKUNG`.
  const periodizitaet = { ...per, wirkt: false, hinweis: PERIODIZITAET_OHNE_WIRKUNG };
  // HOTFIX LN-ZEITRAUM : un réglage posé sur la Baustelle découpe (jour,
  // semaine, 2 semaines, mois, 2 mois, période libre) ; sans réglage — ou
  // « Baustelle » — `lnZeitraumPerioden` rend null et rien ne change.
  const geteilt = lnZeitraumPerioden({ tage, einstellung: lnZeitraum, basis: (v, w) => lnwPerioden({ von: v, bis: w })[0] });
  const perioden = geteilt || lnwPerioden({ von: a, bis: b });
  const vorbereitungen = [];
  for (const p of perioden) {
    const nurTage = Array.isArray(p.einsatzTage) ? new Set(p.einsatzTage) : null; // HOTFIX LN-ZEITRAUM : la période « Rest » d'un Zeitraum libre ne reprend pas les jours de la période choisie
    const drin = alle.filter((e) => {
      const d = txt(e && e.datum);
      return d && d >= p.von && d <= p.bis && (!nurTage || nurTage.has(d));
    });
    if (!drin.length) continue;
    const r = yield* lnwEntwurfSchritte({
      kunde, periode: p, einsaetze: drin, ist, befund, personalnummern, material,
      gemeldetProTag, bemerkungProTag, sakraProTag, akte, baustelleKey, kopf, sd, heute,
    });
    if (r.refus) return { vorbereitungen: [], perioden, periodizitaet, refus: r.refus };
    vorbereitungen.push({ periode: p, ...r });
  }
  if (buero && buero.variante) {
    const kopfAn = lnBueroKopfAn(), pnr1212 = txt(kopf && kopf.pnr) || alle.map((e) => txt(e && e.pnr)).find(Boolean) || txt(buero.projekt && buero.projekt.pnr); const kopf1212 = (e) => (kopfAn && txt(e.vorlage) === "LNW-INFRAGO" ? bueroKopfFuellen(e, { pnr: pnr1212 }) : {});   // 12.12 (ln:buero_kopf_1212) : la Projekt-Nr (la tête du plan, ses jours, sinon le projet Büro) sur chaque Blatt ; `anr` et b<n>_projektNr quittent zuErgaenzen. AUS : {} (rien)
    const lnProjekt = String((buero.projekt && buero.projekt.id) || "").trim(); /* OF-1 : le projet (rec.lnProjekt) et l'équipe (rec.lnSchicht, M3) du LN Büro sur le LN lui-même, lus par OF-2 */ const schicht = (v) => lnSchichtAus(alle, { von: v.periode && v.periode.von, bis: v.periode && v.periode.bis, tage: v.periode && v.periode.einsatzTage }); return { vorbereitungen: vorbereitungen.map((v) => ({ ...v, gabarit: lnwGabaritVariante(v.gabarit, buero.variante), ...(lnProjekt && v.entwurf ? { entwurf: { ...v.entwurf, [LN_PROJEKT_FELD]: lnProjekt, [LN_SCHICHT_FELD]: schicht(v), ...kopf1212(v.entwurf) } } : {}) })), perioden, periodizitaet, refus: null, buero };
  }
  return { vorbereitungen, perioden, periodizitaet, refus: null };
}

/**
 *  À QUI LA PRÉPARATION PART — et le refus quand personne n'est désigné.
 *
 *  Le concept : « absence du Sakra = aucune transmission silencieuse ». La
 *  doctrine du LN-Management (§114 du Wortlaut) fait, elle, tomber un LN
 *  manquant sur TOUTE l'équipe quand la Schicht n'a pas de Sakra — c'est bon
 *  pour une relance, c'est faux pour un justificatif à faire signer : la
 *  feuille partirait à cinq personnes dont aucune n'a mandat de la signer.
 *  Ici, donc, un seul destinataire nommé, ou un refus qui demande à choisir.
 *
 *  Rend `{ ziele, quelle, refus }`. `quelle` vaut `"sakra"` ou `"benannt"` —
 *  l'écran montre laquelle, pour que personne ne croie que l'application a
 *  choisi à sa place.
 */
export function lnwEmpfaenger({ sakra = "", verantwortlich = "" } = {}) {
  const benannt = txt(verantwortlich);
  if (benannt) return { ziele: [benannt], quelle: "benannt", refus: null };
  const s = txt(sakra);
  if (s) return { ziele: [s], quelle: "sakra", refus: null };
  return { ziele: [], quelle: null, refus: refusLnw("kein_empfaenger") };
}

// Les lecteurs (écran, bancs) continuent de tout trouver par `lib/lnw.js` :
// la séparation du Wortlaut est une règle de traduction, pas une nouvelle
// porte à connaître.
export {
  LNW_SPALTEN, LNW_KOPFFELDER, LNW_ZEILEN_PRO_BLATT, LNW_LEGENDE,
  FWD_ZEILEN_PRO_BLATT, INFRAGO_ZEILEN_PRO_BLATT,
  INFRAGO_BUERO_HINWEIS, MATERIAL_HINWEIS, TAGE_HINWEIS, UEBERLAUF_HINWEIS,
  LEERZEILE, lnwBlaetter, lnwGabarit,
  LNW_FWD, LNW_FSG, LNW_INFRAGO, PERIODIZITAETEN,
  materialStatusAmTag, UNTERSCHREITUNG_HINWEIS,
};
export { ZU_ERGAENZEN_TEXT };

// ------------------------------------------------------------
//  LN-ZUKUNFT (12.11.2026, BLOQUANT TERRAIN n°1 de M1, décision M1) — sur un chantier
//  long, `lnwZeile` fabriquait une Pflichtangabe « Ausfallschicht » pour chaque Schicht
//  FUTURE : « In der App senden » restait fermé. Une Schicht future (date > aujourd'hui,
//  jour de Berlin) n'est jamais un manque ; les Ausfallschichten PASSÉES restent comptées
//  (Wortlaut 237 : le LN couvre tout le Leistungszeitraum). `heute` (AAAA-MM-JJ) est
//  injectable dans les options de lnwZeile, lnwZeilen, lnwEntwurf et lnwVorbereiten.
// ------------------------------------------------------------
function berlinHeuteIso(heute) {
  const h = txt(heute);
  if (/^\d{4}-\d{2}-\d{2}$/.test(h)) return h;
  try { const m = Math.floor(Date.now() / 60000); if (berlinHeuteIso.m !== m) { berlinHeuteIso.f = berlinHeuteIso.f || new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }); berlinHeuteIso.w = berlinHeuteIso.f.format(new Date()); berlinHeuteIso.m = m; } return berlinHeuteIso.w; }   // HOTFIX 15.11 (lenteur LN) : le formateur est bâti UNE fois et le jour de Berlin relu une fois par minute d'horloge (le jour ne change qu'à une minute ronde), plus un Intl.DateTimeFormat neuf par ligne de Schicht
  catch { return isoDay(new Date()); }
}
