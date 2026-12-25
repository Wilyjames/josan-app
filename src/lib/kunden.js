// ============================================================
//  UPDATE 5 · 29.09.2026 — LES STAMMDATEN DU KUNDE, ET LA TABLE DES CODES.
//  (Concept du 28.09, clause 219 du Wortlaut, phase C, update 5 ; relevé
//  `docs/UPDATES-13/D6-D11-lnw-matrices.md` §3.)
//
//  CE QUE CE FICHIER DÉCIDE, ET CE QU'IL REFUSE DE DÉCIDER.
//
//  Le concept l'écrit mot pour mot : « Un Kunde non réglé produit une alerte
//  de choix, jamais une supposition fondée sur son nom. » C'est la règle
//  entière de ce fichier. « InfraGo » figure dans `KUNDEN_STANDARD` depuis
//  toujours (`lib/stammdaten.js`) et l'un des deux modèles s'appelle InfraGO :
//  il serait donc d'une facilité redoutable de conclure « ce Kunde s'appelle
//  InfraGo, donc son LNW est un InfraGO ». Ce serait déduire un ENGAGEMENT
//  CONTRACTUEL d'une chaîne de caractères saisie à la main dans un classeur.
//  `kundeEntscheidung` rend donc un refus NOMMÉ tant qu'un humain n'a pas
//  choisi, et aucune fonction d'ici ne lit le nom pour en tirer un type.
//
//  ============================================================
//  LA TABLE DES CODES DE RÔLE : TROIS DEGRÉS, PAS DEUX.
//
//  Le relevé §3.3 mesure treize codes JOSAN contre deux légendes imprimées, et
//  il ne rend pas un oui/non : il rend SÛR, INCERTAIN, IMPOSSIBLE.
//   · SÛR      — la lettre est écrite dans la légende de l'imprimé et désigne
//                le même métier. Elle se remplit toute seule.
//   · INCERTAIN — une lettre voisine existe (`350 HBÜP` → `L Hilfsposten` sur
//                FWD, `375 HIB` → `G Helfer im Bahnbetrieb`), mais le libellé
//                ne dit pas la même chose. Elle NE se remplit PAS : le candidat
//                s'affiche avec son doute, et la finalisation reste bloquée
//                tant qu'un humain ne l'a pas inscrite dans les Stammdaten du
//                Kunde. « Il ne se devine pas, il ne se rapproche pas de la
//                ligne la plus proche, et il ne s'écrit pas en blanc. »
//   · IMPOSSIBLE — aucune lettre. Blocage, et la ligne entre dans « zu
//                ergänzen ».
//
//  UN INTERDIT ABSOLU, ET IL SURVIT MÊME À UN RÉGLAGE HUMAIN. `O` vaut `SAS`
//  sur InfraGO et `Schaltantragsteller` sur FWD. Écrire `O` sur un FWD pour un
//  `300 SAS` déclarerait au client un demandeur de mise hors tension — le
//  rapprochement le plus dangereux du relevé. Le concept le tranche : « `O`
//  reste interdit côté FWD pour `300 SAS` ». `ROLLEN_VERBOTEN` le tient, et il
//  est consulté AVANT la table du Kunde : un réglage d'écran ne peut pas le
//  rouvrir, parce qu'un réglage d'écran se fait en trois secondes et que cette
//  ligne-là part chez un donneur d'ordre.
//
//  ============================================================
//  NULL N'EST PAS []. Un Kunde dont personne n'a réglé la table de codes porte
//  `rollenCodes: null` — « on n'a jamais regardé ». Un Kunde dont la table a
//  été ouverte et laissée vide porte `{}` — « on a regardé, il n'y a rien ».
//  Les deux se lisent différemment à l'écran, et aucun `|| {}` ne vient ici
//  écraser la différence (garde-fou qui cache le manque, 24.09).
//
//  CE FICHIER EST PUR : aucune I/O, aucun `new Date()`, aucun import de
//  module métier hors `funktionen.js` (le catalogue officiel des treize
//  codes). Ses bancs se jouent sans horloge et sans magasin.
// ============================================================
import { FUNKTIONS_KATALOG, funktionsCode, funktionsKuerzel } from "./funktionen.js"; import { schalterAn as karteSchalterAn } from "./schalterKarte.js";

const txt = (v) => String(v == null ? "" : v).trim();
const gross = (v) => txt(v).toUpperCase();

// ------------------------------------------------------------
//  LES QUATRE TYPES DE LNW.
// ------------------------------------------------------------
export const LNW_FWD = "FWD";
export const LNW_FSG = "FSG";
export const LNW_INFRAGO = "InfraGO";
export const LNW_ANDERE = "andere";
export const LNW_MANUELL = "manuell";

/** Les cinq valeurs que `lnwTyp` accepte, et elles seules. */
export const LNW_TYPEN = [LNW_FWD, LNW_FSG, LNW_INFRAGO, LNW_ANDERE, LNW_MANUELL];

/** Ce que l'écran met dans le menu. Allemand d'écran — `tt()` le traduit. */
export const LNW_TYP_LABEL = {
  [LNW_FWD]: "FWD — Tagesnachweis/-Protokoll Personal",
  [LNW_FSG]: "FSG — Tagesnachweis/-Protokoll Personal (FSG GmbH)",
  [LNW_INFRAGO]: "InfraGO — Leistungsnachweis",
  [LNW_ANDERE]: "Anderes Muster des Kunden",
  [LNW_MANUELL]: "Manuell — kein Muster hinterlegt",
};

/** Les trois types pour lesquels la maison SAIT composer une feuille (clause
 *  230 : les TROIS manuels Cockpit). Les deux autres se règlent, s'affichent,
 *  et n'autorisent aucun tirage automatique. */
export const LNW_TYPEN_MIT_MUSTER = [LNW_FWD, LNW_FSG, LNW_INFRAGO];
export const istMusterTyp = (t) => LNW_TYPEN_MIT_MUSTER.includes(txt(t));

/** LE GABARIT DONT UN TYPE EMPRUNTE LE FORMULAIRE. FSG n'est pas un imprimé à
 *  part : c'est le `Tagesnachweis/-Protokoll Personal` du FWD, avec « FSG
 *  GmbH » comme Auftragnehmer (manuel FSG, « Zuordnung der Felder »). Mêmes
 *  colonnes, même légende, même en-tête — et donc la même table de codes. */
export const VORDRUCK_VON = Object.freeze({
  [LNW_FWD]: LNW_FWD, [LNW_FSG]: LNW_FWD, [LNW_INFRAGO]: LNW_INFRAGO,
});
export const vordruckVon = (t) => VORDRUCK_VON[txt(t)] || "";

// ------------------------------------------------------------
//  LA PÉRIODICITÉ.
//
//  `standard` n'est PAS une supposition sur le client : c'est la règle de la
//  maison, écrite dans le concept (« mission de 1 à 7 jours calendaires = un
//  brouillon couvrant exactement les jours de la mission […] mission plus
//  longue = un LN par semaine ISO »). Elle s'affiche comme telle, avec sa
//  provenance, pour que personne ne la prenne pour une clause du contrat.
// ------------------------------------------------------------
export const PERIODE_STANDARD = "standard";
export const PERIODE_ISO_WOCHE = "iso_woche";
export const PERIODE_HALBMONAT = "halbmonat";
export const PERIODE_MONAT = "monat";

export const PERIODIZITAETEN = [PERIODE_STANDARD, PERIODE_ISO_WOCHE, PERIODE_HALBMONAT, PERIODE_MONAT];

export const PERIODIZITAET_LABEL = {
  [PERIODE_STANDARD]: "Standardregel des Hauses (1–7 Tage genau, danach ISO-Woche)",
  [PERIODE_ISO_WOCHE]: "Immer je ISO-Woche",
  [PERIODE_HALBMONAT]: "Halbmonatlich (1.–15., 16.–Monatsende)",
  [PERIODE_MONAT]: "Monatlich",
};

/** La périodicité qui s'applique, AVEC sa provenance. Un Kunde qui n'a rien
 *  réglé suit la règle de la maison, et l'écran le dit (`herkunft: "haus"`). */
export function periodizitaetFuer(kunde) {
  const p = txt(kunde && kunde.periodizitaet);
  if (PERIODIZITAETEN.includes(p)) return { wert: p, herkunft: "kunde" };
  return { wert: PERIODE_STANDARD, herkunft: "haus" };
}

// ------------------------------------------------------------
//  LES RÈGLES CONTRACTUELLES DES AUSFALLSCHICHTEN.
//
//  Le concept : « Ausfallschichten selon les règles contractuelles du Kunde et
//  le statut existant », et « jours annulés jamais convertis en heures
//  prestées ». Deux choses, donc, et elles ne se remplacent pas :
//   · la RÈGLE du contrat dit si la journée tombée figure sur le justificatif,
//   · le STATUT de la Schicht (`lib/lohn.js#statusWirkung`) dit ce qu'elle est.
//  Et dans TOUS les cas, les heures restent VIDES : une Schicht tombée n'a pas
//  été prestée, et l'écrire serait fabriquer une prestation.
// ------------------------------------------------------------
export const AUSFALL_NACH_STATUS = "nach_status";
export const AUSFALL_NIE = "nie_aufnehmen";
export const AUSFALL_IMMER = "immer_aufnehmen";

export const AUSFALL_REGELN = [AUSFALL_NACH_STATUS, AUSFALL_NIE, AUSFALL_IMMER];

export const AUSFALL_REGEL_LABEL = {
  [AUSFALL_NACH_STATUS]: "Nach Status: bezahlter Ausfall erscheint, unbezahlter nicht",
  [AUSFALL_NIE]: "Ausfallschichten erscheinen nie auf dem Nachweis",
  [AUSFALL_IMMER]: "Ausfallschichten erscheinen immer, ohne Zeiten",
};

// ------------------------------------------------------------
//  LA TABLE DES CODES, TELLE QUE LE RELEVÉ §3.3 LA MESURE.
//  `sicher` seul se remplit. `unsicher` porte son candidat ET son doute, et ne
//  remplit rien. `keine` n'a même pas de candidat.
// ------------------------------------------------------------
const S = (code) => ({ code, sicherheit: "sicher", grund: "" });
const U = (code, grund) => ({ code, sicherheit: "unsicher", grund });
const K = (grund) => ({ code: null, sicherheit: "keine", grund });

const MAPPING_FWD = Object.freeze({
  "100": S("A"),
  "150": S("C"),
  "175": K("Keine Weichen-Variante auf dem FWD-Vordruck (Legende: zwölf Buchstaben)"),
  "200": S("H"),
  "225": K("Keine Weichen-Variante auf dem FWD-Vordruck"),
  "250": S("M"),
  "275": K("FWD kennt nur „W = AWS-Monteur“ — das ist kein Lokführer"),
  "300": S("O"),   // 14.10.2026, Proprietaire : « SAS = Schaltantragsteller » — « O » ist auf dem FWD genau das
  "325": S("K"),
  "350": U("L", "FWD sagt „Hilfsposten“, ohne Bahnübergang — nicht belegt"),
  "375": U("G", "FWD sagt „Helfer im Bahnbetrieb“; InfraGO setzt dafür „F“ — zwei Kandidaten"),
  "400": S("U"),
  "425": K("Kein Buchstabe im FWD-Vordruck; „V“ wurde nur handschriftlich ergänzt"),
});

export const ROLLEN_MAPPING = Object.freeze({
  [LNW_FWD]: MAPPING_FWD,
  // FSG imprime le formulaire du FWD, donc sa légende : la même table, pas
  // une seconde qui pourrait dériver.
  [LNW_FSG]: MAPPING_FWD,
  [LNW_INFRAGO]: Object.freeze({
    "100": S("A"),
    "150": S("C"),
    "175": K("Keine Weichen-Variante in der InfraGO-Legende (vierzehn Buchstaben)"),
    "200": S("H"),
    "225": K("Keine Weichen-Variante in der InfraGO-Legende"),
    "250": S("M"),
    "275": U("Q", "InfraGO sagt „Monteur Lf-Signale“ — „Lf“ ist nicht als Lokführer belegt"),
    "300": S("O"),
    "325": S("K"),
    "350": S("L"),
    "375": S("F"),
    "400": S("U"),
    "425": S("V"),
  }),
});

/**
 *  L'INTERDIT QUI SURVIT À UN RÉGLAGE. Consulté AVANT la table du Kunde.
 *  Clé : `<typ>|<code JOSAN>` ; valeur : la lettre interdite et son motif.
 *
 *  L'interdit du FWD vaut AUSSI pour le FSG, et ce n'est pas une copie de
 *  confort : le FSG imprime le formulaire du FWD, donc sa légende, donc le
 *  même contresens. Une interdiction qui ne suivrait pas le formulaire se
 *  contournerait en changeant le type du Kunde.
 */
const VERBOT_300_FWD = Object.freeze({
  buchstabe: "O",
  grund: "„O“ bedeutet auf dem FWD-Vordruck „Schaltantragsteller“. Für 300 SAS wäre das eine falsche Berufsangabe gegenüber dem Auftraggeber.",
});

// 14.10.2026, Proprietaire : « SAS = Schaltantragsteller ». L'interdit du « O » sur
// FWD et FSG reposait sur le contraire ; il tombe. La porte (`ROLLEN_VERBOTEN`)
// reste, vide, pour le jour où un autre contresens devra être tenu.
void VERBOT_300_FWD;
export const ROLLEN_VERBOTEN = Object.freeze({});

// 13.12.2026 · funktion:sas_infrago_1213 (Propriétaire : « corrige »). Dans l'app, 300 SAS = Schaltantragsteller
// (14.10). Sur la légende InfraGO, « O » = « SAS (Sicherungs- und Aufsichtskraft) » : écrire O pour un
// Schaltantragsteller serait une fausse fonction déclarée au donneur d'ordre, et la légende InfraGO n'a AUCUNE
// lettre pour lui. Clé AN : 300 n'a plus de lettre « sûre » sur l'InfraGO — la ligne passe « zu ergänzen » et le
// bureau choisit (lnwBuchstabe de la Schicht, ou rollenCodes du Kunde). Clé AUS : « O », comme hier. FWD/FSG inchangés.
export const SAS_INFRAGO_SCHALTER = "funktion:sas_infrago_1213";
export const sasInfragoAn = () => { try { return karteSchalterAn(SAS_INFRAGO_SCHALTER) === true; } catch { return false; } };
const SAS_INFRAGO_ZEILE = Object.freeze(K("„O“ bedeutet in der InfraGO-Legende „Sicherungs- und Aufsichtskraft“ — für 300 SAS (Schaltantragsteller) gibt es dort keinen Buchstaben; das Büro wählt ihn."));

export const KUNDEN_REFUS = {
  kein_kunde: "Kein Kunde angegeben",
  kunde_nicht_geregelt: "Für diesen Kunden ist kein LNW-Typ hinterlegt — bitte auswählen",
  kein_muster: "Für diesen LNW-Typ hinterlegt das Haus kein Muster",
  unbekannter_typ: "Unbekannter LNW-Typ",
  unbekannte_periodizitaet: "Unbekannte Periodizität",
  unbekannte_ausfallregel: "Unbekannte Ausfallregel",
  code_verboten: "Diese Zuordnung ist ausdrücklich verboten",
  code_unbekannt: "Kein anerkannter Code für dieses Muster",
  kein_funktionscode: "Diese Funktion trägt keinen Code des Katalogs",
  name_doppelt: "Diesen Kunden gibt es in den Stammdaten schon",
  uez_schwelle_ungueltig: "Die ÜZ-Schwelle ist eine Stundenzahl zwischen 0 und 24",
};

// ------------------------------------------------------------
//  LN-ZUSCHLAG (Inhaber-Entscheid 30.10.2026, über Deploy) — DIE ÜZ-SCHWELLE
//  DES LEISTUNGSNACHWEISES, JE KUNDE.
//
//  Die LNW-InfraGO-Vorbereitung füllt ÜZ mit den Nettostunden einer Schicht
//  über dieser Schwelle. Standard 8 h; am Kunden einstellbar (`lnwUezAb`).
//  Eine LN-REGEL: sie ist von der ÜZ-Regel der Lohnabrechnung getrennt und
//  ändert nichts an ihr. Nicht gesetzt = der Standard, und die Fiche trägt
//  dann kein Feld (bestehende Fiches bleiben Wort für Wort, wie sie waren).
// ------------------------------------------------------------
export const LNW_UEZ_AB_STANDARD = 8;
/** Die Schwelle als Zahl, oder `null` (nicht gesetzt). « 9,5 » = 9.5. Was
 *  keine Stundenzahl zwischen 0 und 24 ist, ergibt `NaN` (Refus beim Setzen). */
export function normUezAb(v) {
  if (v == null || txt(v) === "") return null;
  const n = Number(txt(v).replace(",", "."));
  return Number.isFinite(n) && n >= 0 && n <= 24 ? n : NaN;
}
/** Die Schwelle, die für diesen Kunden gilt: seine eigene, sonst 8 h. */
export function lnwUezAbFuer(kunde) {
  const n = normUezAb(kunde && kunde.lnwUezAb);
  return n == null || Number.isNaN(n) ? LNW_UEZ_AB_STANDARD : n;
}
/** S2 25.12.2026 : un Kunde fermé aux nouveaux projets (« sperr den Kunden für neue Aufträge, bis er zahlt »). Posé seulement s'il l'est ; la fiche d'un Kunde ouvert ne change pas. */
const sperreFeld = (k) => (txt(k && k.sperreSeit) ? { sperreSeit: txt(k.sperreSeit), sperreGrund: txt(k.sperreGrund) } : {});
const uezFeld = (k) => { const n = normUezAb(k && k.lnwUezAb); return n == null || Number.isNaN(n) ? {} : { lnwUezAb: n }; };

export const refusKunde = (code, extra) => ({
  code, text: KUNDEN_REFUS[code] || KUNDEN_REFUS.kein_kunde, ...(extra || {}),
});

// ------------------------------------------------------------
//  LA FICHE D'UN KUNDE.
// ------------------------------------------------------------
/** La table de codes d'un Kunde : `{ "<code JOSAN>": "<lettre>" }`.
 *  `null` reste `null` (jamais réglée) ; `{}` reste `{}` (réglée et vide). */
function normRollenCodes(v) {
  if (v == null) return null;
  if (typeof v !== "object" || Array.isArray(v)) return null;
  const out = {};
  for (const [k, w] of Object.entries(v)) {
    const code = funktionsCode(k) || (/^\d{3}$/.test(txt(k)) ? txt(k) : null);
    const b = gross(w);
    if (!code || !b) continue;
    if (out[code] == null) out[code] = b;
  }
  return out;
}

/**
 *  UNE FICHE RANGÉE — elle ne REMPLIT rien. Un champ jamais réglé rend `null`,
 *  et c'est ce `null` que l'écran montre comme « zu ergänzen ». Même doctrine
 *  que `normDokument` (C1) et que `normKombinationen` (update 1).
 */
export function normKunde(k) {
  if (!k || typeof k !== "object") return null;
  const name = txt(k.name);
  if (!name) return null;
  const typ = txt(k.lnwTyp);
  const per = txt(k.periodizitaet);
  const aus = txt(k.ausfallRegel);
  return {
    name,
    lnwTyp: LNW_TYPEN.includes(typ) ? typ : null,
    vorlageVersion: txt(k.vorlageVersion) || null,
    gueltigAb: txt(k.gueltigAb) || null,
    periodizitaet: PERIODIZITAETEN.includes(per) ? per : null,
    ausfallRegel: AUSFALL_REGELN.includes(aus) ? aus : null,
    ausfallHinweis: txt(k.ausfallHinweis) || null,
    rollenCodes: normRollenCodes(k.rollenCodes), lnwMitIstzeiten: k.lnwMitIstzeiten === true, // 26.10.2026 : le LN suit le Wochenplan ; l'Ist seulement sur ce réglage
    ...sperreFeld(k), ...uezFeld(k), // LN-ZUSCHLAG 30.10.2026 : la ÜZ-Schwelle du LN, seulement si elle est posée
    bemerkung: txt(k.bemerkung) || null,
  };
}

/**
 *  LA LISTE RANGÉE, PENDANT LA SAISIE ET APRÈS.
 *
 *  Même doctrine que `funktionen` / `doppelfunktionen` / `kombinationen` dans
 *  `normSd` : une ligne INCOMPLÈTE reste tant qu'elle porte un nom — celui qui
 *  tape le nom du client avant de choisir le type ne doit pas voir sa ligne
 *  disparaître au rechargement. Seul `normKunde` est strict, et c'est lui que
 *  les lecteurs appellent.
 */
export function normKundenStamm(liste) {
  if (!Array.isArray(liste)) return null;
  const out = [];
  const gesehen = new Set();
  for (const k of liste) {
    const name = txt(k && k.name);
    if (!name) continue;
    const schluessel = gross(name);
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    out.push({
      name,
      lnwTyp: txt(k.lnwTyp),
      vorlageVersion: txt(k.vorlageVersion),
      gueltigAb: txt(k.gueltigAb),
      periodizitaet: txt(k.periodizitaet),
      ausfallRegel: txt(k.ausfallRegel),
      ausfallHinweis: txt(k.ausfallHinweis),
      rollenCodes: normRollenCodes(k.rollenCodes), lnwMitIstzeiten: k.lnwMitIstzeiten === true,
      ...sperreFeld(k), ...uezFeld(k),
      bemerkung: txt(k.bemerkung),
    });
  }
  return out;
}

/** Les fiches des Stammdaten. `null` (jamais réglé) se lit comme tel.
 *  Le champ s'appelle `kundenStammdaten` et non `kundenStamm` : `App.jsx`
 *  emploie déjà ce second nom pour sa liste locale de NOMS de clients. */
export const kundenStammVon = (sd) => normKundenStamm(sd && sd.kundenStammdaten);

/**
 *  LA FICHE D'UN NOM — par ÉGALITÉ du nom, jamais par ressemblance.
 *  Aucune approche floue ici : « InfraGo Bau Süd » n'est pas « InfraGo », et
 *  le jour où quelqu'un voudra les rapprocher, ce sera un geste humain, montré
 *  et confirmé (F1 : « un rapprochement ambigu est proposé puis confirmé »).
 */
export function kundeFuer(sd, name) {
  const n = gross(name);
  if (!n) return null;
  const liste = kundenStammVon(sd);
  if (!liste) return null;
  const roh = liste.find((k) => gross(k.name) === n);
  return roh ? normKunde(roh) : null;
}
/** « » : ouvert ; sinon la phrase qui dit pourquoi aucun nouveau projet n'est créé pour ce Kunde. */
export function kundeSperreText(sd, name) {
  const k = kundeFuer(sd, name); if (!k || !k.sperreSeit) return "";
  return `${k.name} ist für neue Aufträge gesperrt${k.sperreGrund ? `: ${k.sperreGrund}` : ""}. Die Sperre steht in den Stammdaten beim Kunden.`;
}

/**
 *  LA DÉCISION, AVEC SON MOTIF. C'est la porte que tout appelant franchit
 *  avant de composer une feuille.
 *
 *  Rend `{ geregelt, kunde, refus, wahl }` :
 *   · `geregelt` — un humain a choisi un type pour ce nom.
 *   · `wahl` — les quatre choix à proposer quand il ne l'a pas fait. C'est
 *     l'« alerte de CHOIX » du concept : l'écran ne dit pas seulement « il
 *     manque quelque chose », il montre ce qu'il y a à décider.
 *   · `refus` — nommé, jamais un `false` nu.
 */
/**
 *  Wortlaut 257 (30.09.2026, Proprietaire) : « pour le type des leistungsnachweis .. quand
 *  c est infrago c est infrago leistungsnachweis , quand c est fwd c est fwd
 *  leistungsnachweis....quand c est fsg c est fasg leistungsnachweis.. pour le reste
 *  on doit pouvoir choisir entre 3 pour l instant ».
 *
 *  LE NOM DU KUNDE DÉCIDE DU GABARIT, ce qui renverse la règle écrite plus haut
 *  (« Der Name eines Kunden entscheidet nichts »). Trois noms sont reconnus, comme
 *  MOTS entiers du nom (« DB InfraGO AG », « FWD GmbH », « FSG GmbH ») : InfraGO,
 *  FWD, FSG. Un nom qui ne porte aucun des trois ne déduit rien : la personne
 *  choisit parmi les trois gabarits, et seulement ces trois « pour l'instant ».
 */
export function lnwTypAusName(name) {
  const n = gross(name);
  if (!n) return null;
  if (/(^|[^A-Z0-9])INFRA\s?GO([^A-Z0-9]|$)/.test(n)) return LNW_INFRAGO;
  if (/(^|[^A-Z0-9])FWD([^A-Z0-9]|$)/.test(n)) return LNW_FWD;
  if (/(^|[^A-Z0-9])FSG([^A-Z0-9]|$)/.test(n)) return LNW_FSG;
  // 516 : « Fahrwegdienste » EST le FWD (DB Fahrwegdienste GmbH) ; le nom
  // écrit en toutes lettres dans le plan déduit le même gabarit que le sigle.
  // Chaîne 15 : APRÈS le sigle FSG, jamais avant. Un sigle écrit gagne sur
  // un métier écrit en toutes lettres (257) : « FSG GmbH (Fahrwegdienste) »
  // reste FSG, sinon la feuille sortirait au nom d'une autre société.
  if (/FAHRWEGDIENST/.test(n)) return LNW_FWD;
  return null;
}

/**
 *  Le gabarit d'un Kunde et sa source : la fiche des Stammdaten quand elle porte un
 *  des trois gabarits (quelle « stammdaten »), sinon le nom (quelle « name »), sinon
 *  rien (typ null) ; wahl = les trois seuls gabarits (clause 257). Un gabarit déduit
 *  du nom est VERROUILLÉ à l'écran : il ne se choisit pas contre le nom.
 */
export function lnwTypFuerKunde(kunde) {
  const k = kunde && typeof kunde === "object" ? kunde : null;
  const eigen = txt(k && k.lnwTyp);
  if (istMusterTyp(eigen)) return { typ: eigen, quelle: "stammdaten", wahl: LNW_TYPEN_MIT_MUSTER.slice() };
  const ausName = lnwTypAusName(k && k.name);
  if (ausName) return { typ: ausName, quelle: "name", wahl: LNW_TYPEN_MIT_MUSTER.slice() };
  return { typ: null, quelle: null, wahl: LNW_TYPEN_MIT_MUSTER.slice() };
}

export function kundeEntscheidung(sd, name) {
  const n = txt(name);
  if (!n) return { geregelt: false, kunde: null, quelle: null, wahl: LNW_TYPEN_MIT_MUSTER.slice(), refus: refusKunde("kein_kunde") };
  const k = kundeFuer(sd, n);
  // Wortlaut 257 : le nom déduit le gabarit quand la fiche n'en porte pas un des
  // trois ; le choix humain reste ouvert sinon, parmi les trois seulement.
  const ded = lnwTypFuerKunde(k || { name: n });
  if (ded.typ && ded.quelle === "name") {
    return { geregelt: true, kunde: { ...(k || normKunde({ name: n })), lnwTyp: ded.typ }, quelle: "name", wahl: ded.wahl, refus: null };
  }
  if (!k || !k.lnwTyp) {
    return {
      geregelt: false, kunde: k, quelle: null, wahl: ded.wahl,
      refus: refusKunde("kunde_nicht_geregelt", { kunde: n }),
    };
  }
  if (!istMusterTyp(k.lnwTyp)) {
    // « andere » et « manuell » d'avant la clause 257 ne sont plus une décision :
    // le choix est à refaire parmi les trois. Le motif garde son nom historique.
    return {
      geregelt: false, kunde: k, quelle: null, wahl: ded.wahl,
      refus: refusKunde("kein_muster", { kunde: n, lnwTyp: k.lnwTyp }),
    };
  }
  return { geregelt: true, kunde: k, quelle: "stammdaten", wahl: ded.wahl, refus: null };
}

// ------------------------------------------------------------
//  LES CODES DE RÔLE.
// ------------------------------------------------------------
/**
 *  LA LETTRE DU MODÈLE POUR UNE FONCTION JOSAN — ou le motif du blocage.
 *
 *  L'ordre de consultation est la règle :
 *   ① l'INTERDIT (`ROLLEN_VERBOTEN`) — il ne se rouvre pas depuis un écran ;
 *   ② la table du KUNDE — une décision humaine inscrite dans les Stammdaten ;
 *   ③ la table du MODÈLE, et seulement ses lignes `sicher`.
 *
 *  Rend toujours `{ bekannt, code, quelle, sicherheit, kandidat, refus }`.
 *  `kandidat` porte la lettre INCERTAINE quand il y en a une : elle s'affiche
 *  pour qu'un humain la confirme, et elle ne s'imprime jamais.
 */
export function rollenCodeFuer(kunde, funktion) {
  const typ = txt(kunde && kunde.lnwTyp);
  const leer = { bekannt: false, code: null, quelle: null, sicherheit: "keine", kandidat: null };
  if (!istMusterTyp(typ)) {
    return { ...leer, refus: refusKunde("kein_muster", { lnwTyp: typ || null }) };
  }
  const josan = funktionsCode(funktion);
  if (!josan) {
    return { ...leer, refus: refusKunde("kein_funktionscode", { funktion: txt(funktion) || null }) };
  }
  const verboten = ROLLEN_VERBOTEN[`${typ}|${josan}`];
  // Pas de `|| {}` ici : `istMusterTyp` vient de garantir que `typ` est l'un
  // des deux modèles, donc la table EXISTE. Un repli sur `{}` serait un
  // garde-fou qui cache le manque — il rendrait « aucun code connu » pour un
  // type dont la table aurait disparu, au lieu de tomber franchement.
  const tabelle = ROLLEN_MAPPING[typ];
  const zeile = (typ === LNW_INFRAGO && josan === "300" && sasInfragoAn()) ? SAS_INFRAGO_ZEILE : (tabelle[josan] || null);   // 13.12 · funktion:sas_infrago_1213

  // ① l'interdit, avant tout le reste.
  const eigen = kunde && kunde.rollenCodes ? txt(kunde.rollenCodes[josan]).toUpperCase() : "";
  if (verboten && (!eigen || eigen === verboten.buchstabe)) {
    return {
      ...leer, kandidat: verboten.buchstabe, josanCode: josan,
      refus: refusKunde("code_verboten", { josanCode: josan, buchstabe: verboten.buchstabe, grund: verboten.grund }),
    };
  }
  // ② la table du Kunde — un choix humain, inscrit et daté dans les Stammdaten.
  if (eigen) {
    return {
      bekannt: true, code: eigen, quelle: "kunde", sicherheit: "sicher",
      kandidat: null, josanCode: josan, refus: null,
    };
  }
  // ③ le modèle, et seulement ses lignes SÛRES.
  if (zeile && zeile.sicherheit === "sicher" && zeile.code) {
    return {
      bekannt: true, code: zeile.code, quelle: "muster", sicherheit: "sicher",
      kandidat: null, josanCode: josan, refus: null,
    };
  }
  return {
    ...leer, josanCode: josan,
    sicherheit: zeile ? zeile.sicherheit : "keine",
    kandidat: zeile && zeile.sicherheit === "unsicher" ? zeile.code : null,
    refus: refusKunde("code_unbekannt", {
      josanCode: josan, lnwTyp: typ,
      grund: (zeile && zeile.grund) || "Dieser Code steht in keiner Legende des Musters.",
    }),
  };
}

/**
 *  LA TABLE ENTIÈRE, POUR L'ÉCRAN DES STAMMDATEN. Treize lignes, dans l'ordre
 *  du catalogue officiel — il ne se raccourcit pas : un code sans
 *  correspondance doit se VOIR, sinon personne ne saura jamais qu'il bloque.
 */
export function rollenTabelle(kunde) {
  const typ = txt(kunde && kunde.lnwTyp);
  return FUNKTIONS_KATALOG.map((f) => {
    const r = rollenCodeFuer(kunde, f.code);
    return {
      josanCode: f.code,
      kuerzel: f.kuerzel || funktionsKuerzel(f.code),
      name: f.name,
      code: r.bekannt ? r.code : null,
      quelle: r.quelle,
      sicherheit: r.sicherheit,
      kandidat: r.kandidat,
      verboten: !!(ROLLEN_VERBOTEN[`${typ}|${f.code}`]),
      grund: r.refus ? (r.refus.grund || r.refus.text) : "",
    };
  });
}

/** Ce qui BLOQUE, en une liste : les codes du catalogue que ce Kunde ne sait
 *  pas écrire sur son modèle. L'écran des Stammdaten la montre à celui qui
 *  règle, et la Vorbereitung à celui qui tire. */
export const offeneRollenCodes = (kunde) => rollenTabelle(kunde).filter((z) => !z.code);

// ------------------------------------------------------------
//  LES AUSFALLSCHICHTEN.
// ------------------------------------------------------------
export const AUSFALL_REGULAER = "regulaer";
export const AUSFALL_BEZAHLT = "ausfall_bezahlt";
export const AUSFALL_UNBEZAHLT = "ausfall_unbezahlt";
export const AUSFALL_OFFEN = "ausfall_offen";
export const AUSFALL_STORNIERT = "storniert";

/** Ce qu'un DOCUMENT écrit — jamais le nom interne de l'état. Le mot que
 *  `statusWirkung` (`lib/lohn.js`) emploie déjà à l'écran, pas `ausfall_bezahlt`
 *  qui est une clé de code : une pièce contractuelle ne montre pas la
 *  plomberie de l'application à son destinataire. */
export const AUSFALL_ART_LABEL = {
  [AUSFALL_REGULAER]: "",
  [AUSFALL_BEZAHLT]: "Ausfall · bezahlt",
  [AUSFALL_UNBEZAHLT]: "Ausfall · unbezahlt",
  [AUSFALL_OFFEN]: "Ausfall · offen",
  [AUSFALL_STORNIERT]: "Storniert",
};

/**
 *  La NATURE d'une journée, lue du statut de la Schicht tel que le plan
 *  l'écrit — ET LUE COMME LA PAIE LA LIT.
 *
 *  l-revue-b (11.11.2026) · n°46. Cette fonction comparait QUATRE chaînes,
 *  caractère pour caractère, et promettait ici même que
 *  `lib/lohn.js#statusWirkung` « connaît les mêmes quatre chaînes ». Il en
 *  connaît CINQ, et il les lit PLIÉES (`statusSchluessel` : minuscules,
 *  espaces repliés) — avec en tête de branche l'avertissement écrit :
 *  « “Ausfallschicht nicht bezahlt” est la graphie des classeurs ; `excel.js`
 *  la traduit à l'import, mais une donnée entrée par une AUTRE PORTE ne passe
 *  pas par là, et “nicht bezahlt” ne doit JAMAIS tomber dans la branche
 *  “bezahlt” ni dans la branche finale qui paie. »
 *
 *  Mesuré : « Ausfallschicht nicht bezahlt », « ausfallschicht unbezahlt »,
 *  « Ausfallschicht  bezahlt » et « storniert » rendaient `regulaer`, donc
 *  `zeiten: "echt"` — la même Schicht n'était pas payée au salarié et partait
 *  au donneur d'ordre comme une journée prestée, avec ses heures. Le concept :
 *  « jours annulés jamais convertis en heures prestées ».
 *
 *  POURQUOI LA RÈGLE EST RECOPIÉE, ET COMMENT ELLE NE DÉRIVE PLUS : ce fichier
 *  est PUR et n'importe aucun module métier hors `funktionen.js` (en-tête), et
 *  `statusSchluessel` n'est pas exporté. C'est donc un BANC qui tient l'accord
 *  — `l-revue-b-ein-ausfall-bleibt-ein-ausfall-in-jeder-schreibweise`, cas ③ :
 *  il joue les DEUX lectures sur toutes les graphies et rougit dès qu'elles
 *  divergent. Même geste que `dokument.ablage-wache-doublon`.
 */
const statusGefaltet = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase();

export function ausfallArt(status) {
  const s = statusGefaltet(status);
  if (s === "storniert") return AUSFALL_STORNIERT;
  if (s === "ausfallschicht bezahlt") return AUSFALL_BEZAHLT;
  // Les deux graphies de l'unbezahlt, comme la paie : celle de l'app et celle
  // des classeurs. Elles sont jugées AVANT rien d'autre qui contienne
  // « bezahlt » — c'est l'ordre que `statusWirkung` tient aussi.
  if (s === "ausfallschicht unbezahlt" || s === "ausfallschicht nicht bezahlt") return AUSFALL_UNBEZAHLT;
  if (s === "ausfallschicht") return AUSFALL_OFFEN;
  return AUSFALL_REGULAER;
}

/**
 *  CE QU'ON FAIT D'UNE JOURNÉE TOMBÉE — la règle du contrat ET le statut.
 *
 *  Rend `{ art, aufnehmen, zeiten, blockiert, grund }`.
 *   · `zeiten` vaut `"leer"` dès que la journée est tombée : une Schicht qui
 *     n'a pas eu lieu n'a pas d'heures, et « jours annulés jamais convertis en
 *     heures prestées » est une phrase du concept, pas une préférence.
 *   · `blockiert` dit que la feuille ne peut pas partir en l'état. Deux cas :
 *     le statut porte encore une DÉCISION OUVERTE (« Ausfallschicht » nu, dont
 *     `statusWirkung` dit `pending: true`), ou le contrat du Kunde n'a jamais
 *     été réglé. Dans les deux cas, ce n'est pas à l'application de trancher.
 */
export function ausfallEntscheidung(kunde, status) {
  const art = ausfallArt(status);
  if (art === AUSFALL_REGULAER) {
    return { art, aufnehmen: true, zeiten: "echt", blockiert: false, grund: "" };
  }
  // Une Schicht STORNIERT n'a jamais eu lieu. Aucun contrat ne la transforme en
  // prestation, et aucun réglage d'écran non plus.
  if (art === AUSFALL_STORNIERT) {
    return {
      art, aufnehmen: false, zeiten: "leer", blockiert: false,
      grund: "Stornierte Schichten erscheinen nicht auf einem Leistungsnachweis.",
    };
  }
  // Décision encore ouverte : ce n'est pas un fait, c'est une question.
  if (art === AUSFALL_OFFEN) {
    return {
      art, aufnehmen: false, zeiten: "leer", blockiert: true,
      grund: "Über diese Ausfallschicht ist noch nicht entschieden (bezahlt oder unbezahlt).",
    };
  }
  const regel = txt(kunde && kunde.ausfallRegel);
  if (!AUSFALL_REGELN.includes(regel)) {
    return {
      art, aufnehmen: false, zeiten: "leer", blockiert: true,
      grund: "Für diesen Kunden ist keine vertragliche Regel zu Ausfallschichten hinterlegt.",
    };
  }
  if (regel === AUSFALL_NIE) {
    return { art, aufnehmen: false, zeiten: "leer", blockiert: false, grund: AUSFALL_REGEL_LABEL[AUSFALL_NIE] };
  }
  if (regel === AUSFALL_IMMER) {
    return { art, aufnehmen: true, zeiten: "leer", blockiert: false, grund: AUSFALL_REGEL_LABEL[AUSFALL_IMMER] };
  }
  // `nach_status` : le bezahlt figure, l'unbezahlt non — et jamais d'heures.
  const auf = art === AUSFALL_BEZAHLT;
  return { art, aufnehmen: auf, zeiten: "leer", blockiert: false, grund: AUSFALL_REGEL_LABEL[AUSFALL_NACH_STATUS] };
}

// ------------------------------------------------------------
//  ÉCRITURE DANS LES STAMMDATEN. Ces fonctions rendent une LISTE NEUVE — elles
//  n'écrivent nulle part : c'est l'écran qui appelle la porte de sauvegarde.
// ------------------------------------------------------------
/** Ajoute ou remplace une fiche. Un nom déjà présent est REMPLACÉ (édition),
 *  pas dupliqué ; `kundeAnlegenPruefen` sert à refuser une création en double. */
export function kundeSetzen(liste, fiche) {
  const name = txt(fiche && fiche.name);
  if (!name) return { refus: refusKunde("kein_kunde") };
  const typ = txt(fiche.lnwTyp);
  if (typ && !LNW_TYPEN.includes(typ)) return { refus: refusKunde("unbekannter_typ", { lnwTyp: typ }) };
  const per = txt(fiche.periodizitaet);
  if (per && !PERIODIZITAETEN.includes(per)) return { refus: refusKunde("unbekannte_periodizitaet", { periodizitaet: per }) };
  const aus = txt(fiche.ausfallRegel);
  if (aus && !AUSFALL_REGELN.includes(aus)) return { refus: refusKunde("unbekannte_ausfallregel", { ausfallRegel: aus }) };
  if (Number.isNaN(normUezAb(fiche.lnwUezAb))) return { refus: refusKunde("uez_schwelle_ungueltig", { lnwUezAb: txt(fiche.lnwUezAb) }) };
  const basis = Array.isArray(liste) ? liste.slice() : [];
  const i = basis.findIndex((k) => gross(k && k.name) === gross(name));
  const eintrag = { ...fiche, name };
  if (i < 0) basis.push(eintrag); else basis[i] = eintrag;
  return { liste: normKundenStamm(basis) };
}

/** Refuse une CRÉATION dont le nom existe déjà. */
export function kundeAnlegenPruefen(liste, name) {
  const n = gross(name);
  if (!n) return refusKunde("kein_kunde");
  const da = (Array.isArray(liste) ? liste : []).some((k) => gross(k && k.name) === n);
  return da ? refusKunde("name_doppelt", { kunde: txt(name) }) : null;
}

/** Pose une lettre dans la table du Kunde — et refuse l'interdit, même ici.
 *  C'est le seul chemin d'écriture de `rollenCodes` : sans lui, un écran
 *  pourrait poser `300 → O` sur un FWD par un simple `setState`. */
export function rollenCodeSetzen(kunde, josanCode, buchstabe) {
  const k = normKunde(kunde);
  if (!k) return { refus: refusKunde("kein_kunde") };
  const code = funktionsCode(josanCode) || (/^\d{3}$/.test(txt(josanCode)) ? txt(josanCode) : null);
  if (!code) return { refus: refusKunde("kein_funktionscode", { funktion: txt(josanCode) || null }) };
  const b = gross(buchstabe);
  const verboten = ROLLEN_VERBOTEN[`${txt(k.lnwTyp)}|${code}`];
  if (b && verboten && b === verboten.buchstabe) {
    return { refus: refusKunde("code_verboten", { josanCode: code, buchstabe: b, grund: verboten.grund }) };
  }
  const tabelle = { ...(k.rollenCodes || {}) };
  if (b) tabelle[code] = b; else delete tabelle[code];
  return { kunde: { ...k, rollenCodes: tabelle } };
}
