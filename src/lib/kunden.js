// ============================================================
//  UPDATE 5 · 29.09.2026 — LES STAMMDATEN DU KUNDE, ET LA TABLE DES CODES.
//  (Concept du 28.09, clause 219 du Wortlaut, phase C, update 5 ; relevé
//  `docs/UPDATES-13/D6-D11-lnw-matrices.md` §3.)
//
//  CE QUE CE FICHIER DÉCIDE, ET CE QU'IL REFUSE DE DÉCIDER.
//
//  ============================================================
//  RENVERSÉ LE 30.09.2026 PAR LE WORTLAUT 257 — ET LA RÈGLE D'AVANT RESTE
//  ÉCRITE, POUR QU'ON SACHE CE QUI A CHANGÉ ET POURQUOI.
//
//  LA RÈGLE D'AVANT (concept du 28.09, mot pour mot) : « Un Kunde non réglé
//  produit une alerte de choix, jamais une supposition fondée sur son nom. »
//  Le motif était bon : « InfraGo » figure dans `KUNDEN_STANDARD` depuis
//  toujours (`lib/stammdaten.js`) et l'un des deux modèles s'appelle InfraGO ;
//  conclure « ce Kunde s'appelle InfraGo, donc son LNW est un InfraGO »
//  revenait à déduire un ENGAGEMENT CONTRACTUEL d'une chaîne saisie à la main.
//
//  LA RÈGLE D'AUJOURD'HUI (Wilfrid, 30.09, 07h54, clause 257) : « Un chantier
//  InfraGO produit le Leistungsnachweis InfraGO, un chantier FWD le
//  Leistungsnachweis FWD, un chantier FSG le Leistungsnachweis FSG […] Le nom
//  du Kunde décide donc du gabarit, ce qui remplace la règle inverse écrite
//  dans kunden.js. » Le Wortlaut fait foi : la déduction existe.
//
//  CE QUI N'A PAS CHANGÉ, ET CE QUI LE TIENT :
//   · la déduction est SÉPARÉE (`lnwTypFuerKunde`) et se DIT (`herkunft:
//     "name"`) : l'écran montre d'où vient le gabarit, il ne le présente
//     jamais comme un réglage que quelqu'un aurait fait ;
//   · un réglage HUMAIN (`kunde.lnwTyp`) prime toujours sur le nom — une
//     fiche réglée n'est pas rouverte par une ressemblance de chaîne ;
//   · le nom se reconnaît par ÉGALITÉ NORMALISÉE ou par un mot entier de la
//     liste, jamais par ressemblance floue : « InfraGo Bau Süd » désigne bien
//     InfraGO, « Infragosch GmbH » non ;
//   · un nom qui ne dit rien rend `null` — et `null` n'est pas un type :
//     l'humain choisit, parmi LES TROIS gabarits et eux seuls (257).
//  ============================================================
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
import { FUNKTIONS_KATALOG, funktionsCode, funktionsKuerzel } from "./funktionen.js";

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

// ------------------------------------------------------------
//  30.09.2026 · WORTLAUT 257 — LE NOM DU KUNDE DÉSIGNE SON GABARIT.
//
//  Les mots qui désignent chacun des trois. Ils sont ÉCRITS ici, un par un,
//  et non devinés par une distance entre chaînes : une liste se lit, se
//  discute et s'allonge d'un geste ; une heuristique, personne ne sait ce
//  qu'elle range où. Le jour où un quatrième donneur d'ordre arrive, c'est
//  une ligne à ajouter, pas un seuil à régler.
//
//  « FSG » AVANT « FWD » N'EST PAS UN HASARD : FSG emprunte le formulaire du
//  FWD (`VORDRUCK_VON`), et son nom complet cite souvent les deux. Le mot le
//  plus spécifique gagne, sinon un « FSG GmbH (Fahrwegdienste) » sortirait au
//  nom du FWD — le client verrait le nom d'une autre société sur sa feuille.
// ------------------------------------------------------------
const LNW_NAMENS_MARKEN = Object.freeze([
  [LNW_FSG, ["FSG"]],
  [LNW_INFRAGO, ["INFRAGO", "INFRAGO BAU", "DB INFRAGO"]],
  [LNW_FWD, ["FWD", "FAHRWEGDIENST", "FAHRWEGDIENSTE"]],
]);

/** Les mots d'un nom, sans ponctuation : « InfraGo Bau Süd » → trois mots.
 *  Un mot ENTIER, jamais un morceau : « Infragosch » ne contient pas le mot
 *  « InfraGO », et la ressemblance de chaîne ne décide de rien ici. */
const worte = (name) => gross(name).split(/[^A-ZÄÖÜß0-9]+/u).filter(Boolean);

/**
 *  LE GABARIT QUE LE NOM DU KUNDE DÉSIGNE — ou `null`.
 *
 *  Wortlaut 257 : « Un chantier InfraGO produit le Leistungsnachweis InfraGO,
 *  un chantier FWD le Leistungsnachweis FWD, un chantier FSG le
 *  Leistungsnachweis FSG […] Pour tout autre Kunde, le planificateur choisit
 *  parmi ces trois gabarits. »
 *
 *  Rend `{ typ, herkunft, kunde }` :
 *   · `typ` — l'un des TROIS gabarits, ou `null` quand le nom ne dit rien.
 *     `null` n'est pas un type : c'est « l'humain choisit », et l'écran le
 *     montre comme une question, jamais comme une valeur (n°450).
 *   · `herkunft` — `"kunde"` quand un humain l'a réglé dans la fiche (il
 *     prime), `"name"` quand c'est le nom qui l'a désigné, `null` sinon.
 *
 *  Fonction PURE : ni horloge, ni magasin. `sd` sert seulement à retrouver la
 *  fiche du nom ; un appel sans `sd` juge le nom seul, et c'est voulu — le
 *  panneau de S1 n'a pas toujours les Stammdaten sous la main.
 */
export function lnwTypFuerKunde(kunde, sd = null) {
  // Le Kunde arrive soit comme fiche (un objet des Stammdaten), soit comme
  // nom. Les deux se lisent ici, pour qu'aucun appelant n'ait à choisir.
  const alsObjekt = kunde && typeof kunde === "object" ? kunde : null;
  const name = txt(alsObjekt ? alsObjekt.name : kunde);
  const fiche = alsObjekt || (sd ? kundeFuer(sd, name) : null);
  // ① LE RÉGLAGE HUMAIN PRIME. Une fiche réglée ne se rouvre pas par une
  //    ressemblance de nom — c'est la seule part de la règle d'avant qui
  //    devait survivre au renversement.
  const geregelt = txt(fiche && fiche.lnwTyp);
  if (istMusterTyp(geregelt)) return { typ: geregelt, herkunft: "kunde", kunde: fiche };
  // ② LE NOM. Un mot entier de la liste, le plus spécifique d'abord.
  const w = new Set(worte(name));
  if (w.size) {
    for (const [typ, marken] of LNW_NAMENS_MARKEN) {
      for (const m of marken) {
        const teile = m.split(" ");
        if (teile.every((t) => w.has(t))) return { typ, herkunft: "name", kunde: fiche };
      }
    }
  }
  // ③ RIEN. L'humain choisit parmi les trois, et l'écran dit qu'il choisit.
  return { typ: null, herkunft: null, kunde: fiche };
}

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
  "300": K("„O“ heißt auf dem FWD „Schaltantragsteller“ — nicht Sakra Selbstsicherung"),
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

export const ROLLEN_VERBOTEN = Object.freeze({
  [`${LNW_FWD}|300`]: VERBOT_300_FWD,
  [`${LNW_FSG}|300`]: VERBOT_300_FWD,
});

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
};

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
    rollenCodes: normRollenCodes(k.rollenCodes),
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
      rollenCodes: normRollenCodes(k.rollenCodes),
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
export function kundeEntscheidung(sd, name) {
  const n = txt(name);
  // 30.09.2026 · Wortlaut 257 — LE CHOIX N'EST PLUS QUE DE TROIS. « plus de
  // type « andere » ni « manuell » à choisir ». `LNW_TYPEN` reste à cinq : il
  // dit ce qu'une fiche ancienne peut PORTER, et une fiche réglée « andere »
  // se relit telle quelle. Ce qu'on PROPOSE, lui, se réduit aux trois
  // gabarits que la maison sait composer — proposer un type sans imprimé,
  // c'est offrir un geste qu'on refusera ensuite.
  const wahl = LNW_TYPEN_MIT_MUSTER.slice();
  if (!n) return { geregelt: false, kunde: null, wahl, typQuelle: null, refus: refusKunde("kein_kunde") };
  const k = kundeFuer(sd, n);
  // 257 : le nom du Kunde DÉSIGNE son gabarit quand personne ne l'a réglé.
  // La décision dit d'où elle vient (`typQuelle`), pour que l'écran montre
  // une déduction comme une déduction et un réglage comme un réglage.
  const abgeleitet = lnwTypFuerKunde(k || n, sd);
  if (!k || !k.lnwTyp) {
    if (abgeleitet.typ) {
      // La fiche rendue PORTE le gabarit déduit, pour que `lnwVorbereiten` et
      // `rollenCodeFuer` n'aient pas deux chemins à connaître. Elle passe par
      // `normKunde`, donc `rollenCodes` vaut `null` — « on n'a jamais
      // regardé » —, jamais `{}` : le nom désigne un imprimé, il ne remplit
      // pas la table des codes de rôle, et rien ici ne fait semblant.
      // `typQuelle: "name"` est ce que l'écran lit pour dire d'où ça vient.
      return {
        geregelt: true, kunde: normKunde({ ...(k || {}), name: n, lnwTyp: abgeleitet.typ }),
        wahl, lnwTyp: abgeleitet.typ, typQuelle: "name", refus: null,
      };
    }
    return {
      geregelt: false, kunde: k, wahl, typQuelle: null,
      refus: refusKunde("kunde_nicht_geregelt", { kunde: n }),
    };
  }
  if (!istMusterTyp(k.lnwTyp)) {
    return {
      geregelt: true, kunde: k, wahl, lnwTyp: k.lnwTyp, typQuelle: "kunde",
      refus: refusKunde("kein_muster", { kunde: n, lnwTyp: k.lnwTyp }),
    };
  }
  return { geregelt: true, kunde: k, wahl, lnwTyp: k.lnwTyp, typQuelle: "kunde", refus: null };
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
  const zeile = tabelle[josan] || null;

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

/** La NATURE d'une journée, lue du statut de la Schicht tel que le plan
 *  l'écrit (`lib/lohn.js#statusWirkung` connaît les mêmes quatre chaînes). */
export function ausfallArt(status) {
  const s = txt(status);
  if (s === "Storniert") return AUSFALL_STORNIERT;
  if (s === "Ausfallschicht bezahlt") return AUSFALL_BEZAHLT;
  if (s === "Ausfallschicht unbezahlt") return AUSFALL_UNBEZAHLT;
  if (s === "Ausfallschicht") return AUSFALL_OFFEN;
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
