// ============================================================
//  Logic Verwaltung — fonctions PURES (testées) du profil P5
//  « Verwaltung » (PLAN-V2 §2.5 / §7-P5, Wortlaut décision 18.07 :
//  profil administratif RH + coûts véhicules).
//  Miroir EXACT des règles serveur de la migration P5
//  20260718400000_p5_dokumente_kosten_notation_todos.sql :
//    · dokument_status_wert  → dokumentStatus (J-30/J-7)
//    · mitarbeiter_planbar_setzen → maPlanbar (Voraussetzung expirée)
//    · kosten_positionen / schulungen / urlaub_konto
//  Aucune I/O ici — le repository (kv/tables) branche ces fonctions.
// ============================================================
import { clean } from "../../lib/format.js"; import { datumFehlt, SCHULUNG_DATUM_TEXT } from "./schulungDatumPflicht.js";   /* T44 VW-06 : la date exigee des qu un champ autre que « paye » change, sous cle AUS. Pose DANS la ligne, pas a sa fin : elle se termine par un // qui avalerait l import en silence. Ce fichier est cite par numero de ligne (1473) */ import { uebertragJahrVon, uebertragNachBascule } from "./uebertragJahr.js"; import { bestandsschutzBleibt } from "./bestandsschutzErneuerung.js"; import { antragGehoertZu, schichtenOhneNamensgleiche } from "./antragZuordnung.js"; import { pflichtRestFunktionen } from "./pflichtAusnahme.js"; import { strengFuer, hinweiseBerechnen } from "./plansperreFunktion.js"; import { jahresUebergangRechnen, uebertragVerfallWirkt } from "./jahreswechsel.js"; import { luAn, LU_SCHALTER } from "../abwesenheit/luSchalter.js";   /* P1 P37 (couloir LU) : le passage d'année 18-H1/H4 + U2 sous urlaub:jahreswechsel_18h */ // Hotfix Sperre 10.11.2026 : Bahnarzt / Psycho ne ferment pas Helfer, BAE, SAS   // HOTFIX PLANSPERRE 11.11.2026 : réglage par Funktion (interrupteur plansperre.je_funktion, AUS = comme avant)
import { isoDay, berlinDatum, berlinTag } from "../../lib/dates.js"; import { pruefungNachAenderungAn } from "./pruefungNachAenderung.js"; import { halbeUrlaubstage } from "./urlaubHalbtag.js"; import { maFuerRueckgabe, verbrauchteTage } from "./urlaubTage1224.js"; import { jahrFuerJahr, mitJahresregeln, mitSpaeterKrankheit, uebertragMinus, uebertragMinusAn } from "./urlaubJahresregeln.js"; import { urlaubFeiertagFesteTage, ohneMonatZuFest } from "./urlaubMonatZu.js";   /* 28.11 : lohn:urlaub_mois_clos_fige_1128 (AUS) */   // fix congés ② (11.11)
// 11.09.2026 — le blocage est PRO FUNKTION : la comparaison des fonctions
// passe par le catalogue officiel, jamais par une égalité de chaînes (« 375 »,
// « 375 HIB » et « HIBA » désignent le même homme sur la même voie).
import { funktionsCode, funktionsKuerzel, funktionsLabel, mitStandardFunktion } from "../../lib/funktionen.js"; import { urlaubstageListeVon } from "../../lib/arbeitstage.js";   /* T44 · P1 P54 (d2) : les jours de travail de la personne, derrière lohn:urlaub_regel + lohn:urlaub_regel_tage (AUS). Les corps vivent dans arbeitstage.js — ce fichier est cité PAR NUMÉRO DE LIGNE (bancs SIM5 « le 1:1 »), il ne gagne pas une ligne : import posé sur une ligne EXISTANTE, et pas derrière un // qui l aurait avalé */
// S24 (CONFIRMATION KONF2, 05.09.2026) — la PHRASE du motif vit à côté de la
// RÈGLE qui la produit (`maPlanbar`), et non recopiée dans chacun de ses
// lecteurs. `tt` et `berlinDatum` sont des feuilles sans I/O : le module reste
// pur (aucun magasin, aucun réseau).
import { tt } from "../../i18n.js"; import { medizinVerdeckt, maPlanbarVerdeckt } from "./medizinUrteil.js"; import { verwaltungLesefehlerVerdeckt, maPlanbarBeiLesefehler } from "./leseFehlerUrteil.js";   // VW-17   // DROITS-FUITES B2 (06.11.2026) : sans dokumente.medizinisch.select, le oui / non du serveur
// n°235 : UNE seule autorité sur « qu'est devenu ce jour » — celle du Nachweis.
import { einTagEineKategorie, arbeitsTageVon, istLeserFuer } from "../lohn/nachweis.js"; const TAGE_PUFFER = new Map(); const mitternachtMs = (iso) => { const k = typeof iso === "string" ? iso : null; if (k !== null && TAGE_PUFFER.has(k)) return TAGE_PUFFER.get(k); const d = new Date(iso); let ms = null; if (!isNaN(d)) { d.setHours(0, 0, 0, 0); ms = d.getTime(); } if (k !== null) { if (TAGE_PUFFER.size >= 20000) TAGE_PUFFER.clear(); TAGE_PUFFER.set(k, ms); } return ms; };   // R3.3 P5b : profil Staging — tageBis 193 ms (maPlanbar ← la prévision du plan) : le minuit local d'une échéance déjà lue n'est plus recalculé

// ---------- Jours restants avant une échéance (00:00 local) ----------
export function tageBis(iso, now = new Date()) {
  if (!iso) return null;
  const d0ms = mitternachtMs(iso);
  if (d0ms === null) return null;
  const d0 = new Date(d0ms);
  const n0 = new Date(now); n0.setHours(0, 0, 0, 0);
  return Math.round((d0 - n0) / 86400000);
}

// ============================================================
//  1) Dokumente / Scheine (§2.5)
// ============================================================
// Miroir de l'enum dokument_kategorie (medizinisch = Art. 9 DSGVO).
export const DOKUMENT_KATEGORIEN = [
  "schein", "pruefung", "medizinisch", "vertrag",
  // Aufenthaltstitel + Arbeitserlaubnis ne sont ni un examen, ni un Schein
  // professionnel. Leur catégorie propre permet de les filtrer et de les
  // modifier sans les confondre avec les habilitations ferroviaires.
  "aufenthalt_arbeit", "psa_quittung", "sonstiges",
];
export const WARNUNG_STANDARD = [30, 7];

/** 05.09.2026 — S22 « DIE ABLAUF-TREPPE » : L'ESCALIER AVAIT TROIS MARCHES,
 *  L'ÉCRAN N'EN LAISSAIT POSER AUCUNE.
 *
 *  Mesuré à l'écran le 05.09 (S22, cellules *Verwaltung* / *Notifications*) :
 *  le scénario attend trois franchissements datés — 60, 30 puis 7 jours avant
 *  l'échéance du Sicherungsposten-Schein. `warnStufe` sait déjà rendre le
 *  palier ATTEINT pour un nombre quelconque de seuils (réparation R07·A4 du
 *  03.09), le magasin porte `warnungTage` sur CHAQUE type,
 *  `dokumentAblaufMelden` fait sonner une cloche par palier (identifiant
 *  déterministe : jamais deux fois le même). Tout le mécanisme existait —
 *  sauf la MAIN : le formulaire du registre des Dokumenttypen ne montre que
 *  Name / Kategorie / Pflicht. Aucun écran n'écrivait jamais `warnungTage`,
 *  donc tout type naissait et mourait à [30, 7] et la marche des 60 jours
 *  était injoignable en exploitation.
 *
 *  Ces deux fonctions sont la grammaire du champ : du texte saisi vers les
 *  seuils (« 60, 30, 7 » — n'importe quel séparateur), et retour. Elles
 *  normalisent une bonne fois (entiers, sans doublon, du plus large au plus
 *  serré) pour que ni le composant ni le magasin n'improvisent chacun sa
 *  version. Une saisie vide ne vaut PAS « aucune alerte » : le magasin
 *  retombe alors sur WARNUNG_STANDARD — une échéance muette serait un piège
 *  plus grave qu'un réglage oublié. */
export function warnungTageParsen(eingabe) {
  const roh = Array.isArray(eingabe) ? eingabe : String(eingabe ?? "").split(/[^0-9]+/);
  const zahlen = roh
    .map((x) => Number(x))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 3650)
    .map((n) => Math.round(n));
  return [...new Set(zahlen)].sort((a, b) => b - a);
}
export function warnungTageText(tage) {
  const l = warnungTageParsen(tage);
  return (l.length ? l : WARNUNG_STANDARD).join(", ");
}

export function kategorieLabel(k) {
  switch (k) {
    case "schein":       return "Schein";
    case "pruefung":     return "Prüfungsnachweis";
    case "medizinisch":  return "Medizinisch";
    case "vertrag":      return "Vertrag";
    case "aufenthalt_arbeit": return "Aufenthalt & Arbeitserlaubnis";
    case "psa_quittung": return "PSA-Quittung";
    case "sonstiges":
    default:             return "Sonstiges";
  }
}
export const istMedizinisch = (kat) => kat === "medizinisch";

// Statut d'un document depuis son ablauf_am (miroir dokument_status_wert).
export const DOKUMENT_STATUS = ["unbefristet", "gueltig", "laeuft_ab", "abgelaufen"];
export function dokumentStatus(ablaufAm, warnungTage = WARNUNG_STANDARD, now = new Date()) {
  if (!ablaufAm) return "unbefristet";
  const tage = tageBis(ablaufAm, now);
  if (tage == null) return "unbefristet";
  if (tage < 0) return "abgelaufen";
  const max = Math.max(0, ...(warnungTage && warnungTage.length ? warnungTage : [0]));
  if (tage <= max) return "laeuft_ab";
  return "gueltig";
}

/** 03.09.2026 — LE PALIER ATTEINT, ET NON PLUS SEULEMENT « LE PLUS LARGE ».
 *
 *  Défaut mesuré le 03.09 (R07 · A4) : `dokumentStatus` replie `warnungTage`
 *  sur son MAXIMUM. Un type réglé `[60, 30, 7]` passe à `laeuft_ab` à J-60 et
 *  ne change plus rien jusqu'à l'expiration : une SEULE alerte part, à J-59
 *  comme à J-8 c'est le même fait, la cloche ne re-sonne ni à J-30 ni à J-7.
 *  Le réglage promet trois rappels, l'app en donne un.
 *
 *  Le STATUT ne bouge pas (c'est lui que lisent la porte du planning, les
 *  chips et `laeuftAbListe` — le changer déplacerait la frontière R8). Ce qui
 *  manquait, c'est le PALIER : le seuil le plus serré que l'échéance ait déjà
 *  franchi. Rend le nombre (30, 7 …) — ou `"abgelaufen"` une fois la date
 *  passée, `null` quand rien n'est franchi. C'est lui qui distingue les
 *  alertes entre elles : une par palier, une seule fois (l'identifiant de la
 *  cloche le porte). */
export function warnStufe(ablaufAm, warnungTage = WARNUNG_STANDARD, now = new Date()) {
  if (!ablaufAm) return null;
  const tage = tageBis(ablaufAm, now);
  if (tage == null) return null;
  if (tage < 0) return "abgelaufen";
  const stufen = (warnungTage && warnungTage.length ? warnungTage : WARNUNG_STANDARD)
    .map(Number).filter((n) => Number.isFinite(n) && n >= 0)
    .sort((a, b) => a - b);
  const s = stufen.find((n) => tage <= n);
  return s == null ? null : s;
}

/** Chip couleur (classes .kf-chip.*) + libellé DE (clé tt) d'un statut. */
export function statusInfo(status) {
  switch (status) {
    case "abgelaufen":  return { farbe: "rot",    label: "abgelaufen" };
    case "laeuft_ab":   return { farbe: "orange", label: "läuft ab" };
    case "gueltig":     return { farbe: "gruen",  label: "gültig" };
    case "unbefristet":
    default:            return { farbe: "blau",   label: "unbefristet" };
  }
}

// ---------- Prüfung des documents (Bloc 9, mission 48) ----------
//  « Chaque document doit avoir : … personne ayant vérifié ; date de
//  vérification. » et « non contrôlé / ambigu / invalide » BLOQUENT.
//  Bestandsschutz (même recette que la porte de confirmation) : un document
//  saisi AVANT le Stichtag vaut geprüft — sinon la mise en service aurait
//  bloqué toute l'entreprise d'un coup. Un document NOUVEAU reste
//  « ungeprueft » (bloquant) tant que la Verwaltung ne l'a pas contrôlé.
export const PRUEF_STICHTAG = "2026-08-04";
export const PRUEF_STATUS = ["geprueft", "unklar", "ungueltig"];
export const PRUEF_LABEL = { geprueft: "geprüft", unklar: "unklar", ungueltig: "ungültig",
  ungeprueft: "noch nicht kontrolliert" };
export function dokumentPruefung(d) {
  if (d && d.pruefung && PRUEF_STATUS.includes(d.pruefung.status)) return d.pruefung.status;   if (d && d.pruefungOffenSeit && pruefungNachAenderungAn()) return "ungeprueft";   // p046 ① (12.11.2026, AUS) : la pièce changée a perdu son Bestandsschutz
  if (d && String(d.createdAt || "").slice(0, 10) < PRUEF_STICHTAG && bestandsschutzBleibt(d)) return "geprueft"; // Bestand · AV-02 (interrupteur verwaltung:av02_bestandsschutz_erneuerung, AUS = comme avant) : EIN, une pièce renouvelée sans contrôle ou un createdAt vide n'est plus du Bestand
  return "ungeprueft";
}

// ---------- Voraussetzung & planbar (miroir mitarbeiter_planbar_setzen) ----------
// ============================================================
//  11.09.2026 — LE BLOCAGE REDEVIENT « PRO FUNKTION », PAR ORDRE DU CEO.
//
//  CE QUI ÉTAIT ÉCRIT ICI, ET POURQUOI ÇA NE TIENT PLUS. Le n°75 (04.08)
//  disait : « les document type ou les register ne doivent pas etre je
//  funktion .. parceque si les voraussetzung ne sont pas respecter c est
//  tout les fonctions qui sont bloqué ». La règle lisait donc UN seul
//  paramètre — `typ.pflicht` — et jetait les fonctions qu'on lui passait.
//
//  ORDRE DU 11.09.2026, mot pour mot : « le Prüfungsschein doit bloquer PRO
//  FUNKTION, et le blocage du Mitarbeiter doit concerner la fonction
//  concernée. Un Mitarbeiter peut avoir plusieurs Prüfungsscheine : il peut
//  être OK sur son Prüfungsschein en tant que Sipo et ne pas être OK sur son
//  Prüfungsschein en tant que HiBa ; il doit être planifiable sur sa fonction
//  qui est OK mais bloqué sur son Prüfungsschein en tant que HiBa. »
//
//  LES DEUX RÉGIMES COHABITENT, ET C'EST LA CLEF DE LA RELECTURE DU n°75 :
//   · `pflicht: true` — le papier est exigé de TOUT LE MONDE (Aufenthaltstitel). Il n'a aucune fonction à nommer : son absence ou sa
//     péremption ferme toutes les fonctions (n°75). SEULE EXCEPTION, ordre du propriétaire du 10.11.2026 : Bahnarzt et Psycho ne ferment
//     pas Helfer (200), Bahnerder (250) ni SAS (300) — pflichtAusnahme.js ; pour ces deux pièces le motif NOMME les fonctions fermées.
//   · sinon, `voraussetzungFuerFunktionen` décide, et SEULEMENT pour les
//     fonctions qu'il nomme. C'est le Prüfungsschein : un par fonction.
//
//  LE PARAMÈTRE ABSENT N'EST PAS UNE LISTE VIDE. `istVoraussetzung(typ)` sans
//  second argument répond à une AUTRE question — « ce type peut-il bloquer
//  quelqu'un ? » — que lisent la pastille « Pflicht » de l'écran et le dossier
//  du Mitarbeiter. `istVoraussetzung(typ, [])` répond « pour un homme SANS fonction inscrite » : seul un Pflicht le concerne, aucun type
//  à fonctions ne lui est dû. LOT I (11.11.2026, décision du propriétaire) : il se lit HELFER pour UNE seule chose, l'exemption Bahnarzt /
//  Psycho (`pflichtRest`) — ces deux pièces ne le ferment pas ; tout autre Pflicht le ferme. Confondre absent et vide rendrait l'écran muet ou la porte aveugle.
// ============================================================
/** La clef de comparaison d'une fonction. Le catalogue normalise « 100 SI »,
 *  « SIPO » et « 100 » sur le même code ; une écriture que le catalogue ne
 *  connaît PAS garde sa forme nue (majuscules, espaces repliés) au lieu de
 *  disparaître — sinon un libellé maison cesserait de bloquer en silence,
 *  exactement la forme du défaut « le garde-fou qui cache le manque ». */
const fnSchluessel = (x) => funktionsCode(x)
  || clean(x).toUpperCase().replace(/\s+/g, " ");

/** Les fonctions d'une liste, en clefs comparables et sans doublon. Accepte
 *  une chaîne seule (la porte passe `[funktion]`, mais un appelant distrait
 *  passerait la chaîne). */
export function funktionsSchluessel(funktionen) {
  const liste = Array.isArray(funktionen) ? funktionen
    : (funktionen == null ? [] : [funktionen]);
  return [...new Set(liste.map(fnSchluessel).filter(Boolean))];
} export const ausnahmeSchluessel = (funktionen) => { const k = funktionsSchluessel(funktionen); return k.length ? k : funktionsSchluessel(mitStandardFunktion([])); }; /* LOT I (11.11.2026) : les clefs d'un homme POUR L'EXEMPTION Bahnarzt / Psycho, et pour elle seule — sans fonction il s'y lit Helfer (le helper de la porte) ; rien d'autre ne le lit Helfer ici */ const pflichtRest = (typ, funktionen) => pflichtRestFunktionen(typ, funktionen == null ? null : ausnahmeSchluessel(funktionen));   // Hotfix Sperre 10.11.2026 : les fonctions qu'un Pflicht exempté (Bahnarzt, Psycho) ferme encore ; null = l'exemption ne se pose pas (le Pflicht ferme tout)

/** Les fonctions pour lesquelles un type est exigé — clefs normalisées.
 *  Vide = le type ne vise aucune fonction en particulier. */
export function voraussetzungsFunktionen(typ) {
  return funktionsSchluessel((typ && typ.voraussetzungFuerFunktionen) || []);
}

/** Ce type est-il une Voraussetzung ? Sans `funktionen` : « pour quelqu'un »
 *  (la pastille de l'écran). Avec : « pour CET homme sur CES fonctions ». */
export function istVoraussetzung(typ, funktionen) {
  if (!typ) return false;
  // Pflicht = exigé de tout le monde, quelle que soit la fonction (n°75) — sauf Bahnarzt / Psycho pour Helfer, BAE, SAS (10.11.2026) :
  if (typ.pflicht) { const rest = pflichtRest(typ, funktionen); return rest === null || rest.length > 0; }   // faux seulement si TOUTES ses fonctions sont exemptées
  const fuer = voraussetzungsFunktionen(typ);
  if (!fuer.length) return false;
  if (funktionen === undefined || funktionen === null) return true;
  const hat = new Set(funktionsSchluessel(funktionen));
  return fuer.some((c) => hat.has(c));
}

/** Les fonctions que CE type ferme pour un homme qui exerce `funktionen`.
 *  `[]` pour un Pflicht : il les ferme toutes, il n'en nomme aucune — sauf Bahnarzt / Psycho (10.11.2026), qui nomment les fonctions NON exemptées de l'homme. */
export function betroffeneFunktionen(typ, funktionen) { if (typ && typ.pflicht) return pflichtRest(typ, funktionen) || [];
  if (!typ) return [];
  const fuer = voraussetzungsFunktionen(typ);
  if (!fuer.length) return [];
  const hat = funktionsSchluessel(funktionen);
  if (!hat.length) return fuer;
  return fuer.filter((c) => hat.includes(c));
}

/** Bloqué = au moins un document Voraussetzung EXPIRÉ (miroir du serveur :
 *  not exists(... ablauf_am < current_date)). Retourne {planbar, gruende}. */
// ============================================================
//  Règle de blocage par les documents — RÉGLABLE (décision 24.07 : « on doit
//  pouvoir einstellen la regle par rapport au document .. dans les reglages »).
//
//  Deux régimes, parce que les deux se défendent :
//   · 'nur_abgelaufen' (défaut, comportement historique) — seul un document
//     PRÉSENT et PÉRIMÉ bloque. Un dossier incomplet n'empêche pas de
//     travailler : on ne fige pas l'exploitation sur une pièce manquante.
//   · 'auch_fehlend' — un document exigé et JAMAIS déposé bloque aussi.
//     Plus strict, et plus juste au sens de la sécurité : sans preuve
//     d'habilitation, personne ne monte sur la voie.
//
//  Le passage au régime strict peut bloquer beaucoup de monde d'un coup :
//  c'est une décision d'exploitation, prise sciemment dans les réglages.
// ============================================================
export const DOKUMENT_REGELN = ["nur_abgelaufen", "auch_fehlend"];
export const DOKUMENT_REGEL_STANDARD = "nur_abgelaufen";
export const dokumentRegelLabel = (r) => r === "auch_fehlend"
  ? "Fehlende UND abgelaufene Nachweise sperren"
  : "Nur abgelaufene Nachweise sperren";
/** Règle effective : la valeur réglée si elle est connue, sinon le défaut. */
export function dokumentRegel(einstellungen) {
  const r = einstellungen && einstellungen.dokumentRegel;
  return DOKUMENT_REGELN.includes(r) ? r : DOKUMENT_REGEL_STANDARD;
}

function maPlanbarRoh(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null, opt = null) { if (verwaltungLesefehlerVerdeckt() && !(opt && opt.lokal)) return maPlanbarBeiLesefehler();   /* VW-17 (TRAIN-42 l.112) : la lecture de state:verwaltung est TOMBÉE — le dossier est « Prüfung nicht möglich », pas vide (leseFehlerUrteil.js, interrupteur AUS) ; SUR CETTE LIGNE : le fichier est cité par numéro de ligne */ if (medizinVerdeckt() && !(opt && opt.lokal)) return maPlanbarVerdeckt(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt, { maPlanbar: maPlanbarRoh, istVoraussetzung, betroffeneFunktionen, funktionsSchluessel, ausnahmeSchluessel, voraussetzungsFunktionen, dokumentRegel });   // DROITS-FUITES B2 (06.11.2026) : les pièces médicales ne sont plus dans le dossier reçu — le serveur juge ces types-là (medizinUrteil.js)
  const typById = new Map((dokumentTypen || []).map((t) => [t.id, t]));
  // AUDIT 24.07 (scénario Verwaltung) : on jugeait DOCUMENT PAR DOCUMENT, si
  // bien qu'un renouvellement ne débloquait pas — l'ancien exemplaire périmé
  // restait au dossier et continuait de bloquer. La Verwaltung renouvelait,
  // et le planificateur voyait toujours la personne bloquée, sans motif
  // compréhensible. On juge donc PAR TYPE : ce qui compte est de posséder
  // un exemplaire ENCORE VALABLE, l'historique n'a pas à punir.
  const jeTyp = new Map();
  for (const d of (maDokumente || [])) {
    if (d.deletedAt) continue;
    const t = typById.get(d.typId);
    if (!t || !istVoraussetzung(t, funktionen)) continue;
    const gueltig = !d.ablaufAm || tageBis(d.ablaufAm, now) >= 0;
    // Bloc 9 : un document ne SATISFAIT la Voraussetzung que s'il est valable
    // ET contrôlé (geprüft). « non contrôlé / unklar / ungültig » bloquent.
    const pruef = dokumentPruefung(d);
    const zaehlt = gueltig && pruef === "geprueft";
    const bisher = jeTyp.get(d.typId);
    // on garde l'exemplaire qui SATISFAIT s'il existe ; sinon le plus récent
    if (!bisher || (zaehlt && !bisher.zaehlt)
      || (zaehlt === bisher.zaehlt && String(d.ablaufAm || "") > String(bisher.dok.ablaufAm || "")))
      jeTyp.set(d.typId, { dok: d, gueltig, pruef, zaehlt, typName: t.name,
        // 11.09.2026 : le motif dit AUSSI pour QUELLES fonctions il ferme.
        funktionen: betroffeneFunktionen(t, funktionen) });
  }
  // S35 (04.09.2026) — LE MOTIF DIT LE TYPE **ET DEPUIS QUAND**. Le scénario
  // attend « T3 Erste-Hilfe — abgelaufen 12.09.2026 » ; le type seul oblige
  // l'Einsatzleitung à quitter le plan pour aller chercher la date ailleurs,
  // exactement ce que `sperrText` refuse déjà pour un congé (« "Urlaub
  // genehmigt" seul l'oblige à aller chercher les dates ailleurs »). La date
  // ne voyage QUE pour un exemplaire PÉRIMÉ : « fehlt » n'en a pas, et un
  // exemplaire valable mais non contrôlé se juge sur son contrôle.
  const gruende = [...jeTyp.values()]
    .filter((x) => !x.zaehlt)
    // 12.10.2026 · n°483 — UN MOTIF QUI NOMME UN TYPE PORTE SON ID. Le motif
    // ne donnait que le LIBELLÉ (`typName`), donc rien ne pouvait agir dessus :
    // réclamer la pièce depuis le radar demande l'identité du type, pas son nom
    // d'affichage (doctrine n°129, « le journal doit nommer LA pièce »). Deux
    // types renommés pareil, ou un type renommé, et un nom ne désigne plus rien.
    .map((x) => ({ dokumentId: x.dok.id, typId: x.dok.typId, typName: x.typName, funktionen: x.funktionen,
      ...(x.gueltig ? { pruef: x.pruef } : {}),
      ...(!x.gueltig && x.dok.ablaufAm ? { ablaufAm: x.dok.ablaufAm } : {}) }));
  // Régime strict : un type EXIGÉ pour ses fonctions dont aucun exemplaire
  // n'existe bloque aussi. Le motif dit « fehlt » pour qu'on sache quoi faire.
  if (dokumentRegel(einstellungen) === "auch_fehlend") {
    for (const t of dokumentTypen || []) {
      if (!istVoraussetzung(t, funktionen) || jeTyp.has(t.id)) continue;
      gruende.push({ dokumentId: null, typId: t.id, typName: t.name, fehlt: true,
        funktionen: betroffeneFunktionen(t, funktionen) });
    }
  } else if (funktionen != null) { const ks = funktionsSchluessel(funktionen); for (const t of dokumentTypen || []) { const fs = strengFuer(t, ks); if (fs.length && !jeTyp.has(t.id)) gruende.push({ dokumentId: null, typId: t.id, typName: t.name, fehlt: true, funktionen: fs }); } }   // HOTFIX PLANSPERRE 11.11.2026 : « sperrt auch wenn fehlt » POUR CETTE FONCTION (case « streng » de l'écran par Funktion) — AUS : strengFuer rend []
  // 11.09.2026 — CE QUI RESTE OUVERT SE DIT AUSSI. Les fonctions fermées sont
  // l'union des motifs ; un motif Pflicht (aucune fonction nommée) ferme tout,
  // et `alleFunktionen` le dit à ceux qui n'ont pas à relire la liste.
  const alleFunktionen = gruende.some((g) => !(g.funktionen || []).length);
  const gesperrteFunktionen = alleFunktionen ? []
    : [...new Set(gruende.flatMap((g) => g.funktionen || []))];
  const hinweise = funktionen == null ? [] : hinweiseBerechnen(maDokumente, dokumentTypen, funktionsSchluessel(funktionen), now, { tageBis, dokumentPruefung }); return { planbar: gruende.length === 0, gruende, gesperrteFunktionen, alleFunktionen, ...(hinweise.length ? { hinweise } : {}) };   // HOTFIX PLANSPERRE : les Hinweise ne ferment rien ; la clé n'existe que s'il y en a (AUS : jamais)
}

// ============================================================
//  11.09.2026 — JUGER UN MOIS DÉJÀ TRAVAILLÉ, PAS UN HOMME EN GÉNÉRAL.
//
//  La porte de la paie demandait `maPlanbar` avec les fonctions INSCRITES au
//  registre et la date d'AUJOURD'HUI. Deux fautes se cachaient dedans, et la
//  seconde coûte de l'argent :
//   · un homme inscrit HIB au registre mais qui n'a fait que du Sipo en
//     septembre voyait sa paie de septembre bloquée par un Schein HIB qu'il
//     n'a pas utilisé une seule journée ;
//   · un Schein périmé le 30.09 fermait la paie d'un mois entièrement
//     travaillé AVANT cette date — on refusait l'argent d'un travail fait en
//     règle.
//
//  La paie regarde donc ce qui S'EST PASSÉ : chaque journée travaillée, avec
//  la fonction qu'elle portait, jugée À SA DATE. Les motifs sont dédoublonnés
//  (un Schein manquant sur vingt journées reste UN motif).
//
//  LISTE VIDE = AUCUNE JOURNÉE. On ne juge alors que les Pflicht, et aucun
//  Schein de fonction. LOT I (11.11.2026) : Bahnarzt et Psycho ne ferment pas
//  cette paie (exemption lue Helfer) ; tout autre Pflicht la ferme.
// ============================================================
function maPlanbarFuerEinsaetzeRoh(maDokumente, dokumentTypen, einsaetze,
  einstellungen = null, jetzt = new Date(), opt = null) {   // B2 : opt.maId, pour le oui / non du serveur
  // Une seule mesure par couple (fonction, jour) : vingt Schichten de Sipo le
  // même jour posent la même question vingt fois.
  const paare = new Map();
  for (const e of einsaetze || []) {
    const fn = clean(e && e.funktion);
    if (!fn) continue;
    const d = (e && e.datum) || jetzt;
    paare.set(`${fnSchluessel(fn)}§${isoDay(new Date(d)) || String(d)}`, { fn, d });
  }
  if (!paare.size) return maPlanbar(maDokumente, dokumentTypen, [], jetzt, einstellungen, opt);

  const gesehen = new Set();
  const gruende = [];
  for (const { fn, d } of paare.values()) {
    for (const g of maPlanbar(maDokumente, dokumentTypen, [fn], d, einstellungen, opt).gruende) {
      // n°483 : la clef de dédoublonnage suit l'ID du type quand il est là —
      // deux types portant le même nom sont deux papiers.
      const k = [g.typId || g.typName, g.ablaufAm || "", g.pruef || "", g.fehlt ? 1 : 0,
        (g.funktionen || []).join("|")].join("§");
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      gruende.push(g);
    }
  }
  const alleFunktionen = gruende.some((g) => !(g.funktionen || []).length);
  const gesperrteFunktionen = alleFunktionen ? []
    : [...new Set(gruende.flatMap((g) => g.funktionen || []))];
  return { planbar: gruende.length === 0, gruende, gesperrteFunktionen, alleFunktionen };
}

// ============================================================
//  05.09.2026 · S24 (CONFIRMATION KONF2) — QUATRE ÉCRANS RECOPIAIENT LA MÊME
//  PHRASE, ET TROIS D'ENTRE EUX DISAIENT MOINS QUE LA PORTE.
//
//  `maPlanbar` rend un `gruende[]` structuré ({typName, fehlt|pruef|ablaufAm}).
//  Quatre lecteurs le remettaient en phrase, chacun à sa façon :
//    · la porte de la paie  (lohn/repository.js `lohnSperrGrundText`) — type,
//      état, ET la date : la seule complète, depuis le 05.09 ;
//    · le bandeau du Lohn-Monat (LohnBereich.jsx) — réparé à 21 h, il appelle
//      désormais la porte ;
//    · « WER IST NICHT PLANBAR » (VerwaltungBereich.jsx) — type + état, SANS
//      DATE : `« Ausbildungs- & FIT-Zertifikate (abgelaufen) »`, mot pour mot
//      ce que la mesure terrain du 05.09 a LU à l'écran (24.json, acte 2) ;
//    · le Lohn-Monat HÉRITÉ (legacy/App.jsx, refus de la case « abgerechnet »)
//      — LE TYPE SEUL : `« ⛔ … : Bahnarzt-Untersuchung »`. Ni « fehlt », ni
//      « abgelaufen », ni la date, ni le mot du contrôle. Le pire des quatre,
//      et c'est un REFUS : celui qui le lit ne peut pas savoir si le papier
//      manque, s'il est périmé, ou s'il attend seulement un contrôle — donc
//      pas quoi faire pour débloquer la paie de cet homme.
//
//  DOCTRINE S35, mot pour mot : « le motif dit le type ET DEPUIS QUAND ». Elle
//  a été câblée dans `gruende` (l'`ablaufAm` y voyage depuis le 04.09) ; trois
//  écrans sur quatre jetaient l'information au moment de l'écrire.
//
//  Une phrase recopiée est une phrase qui divergera (leçon n°321, n°393 : la
//  clé se fabrique à un seul endroit). Elle se fabrique donc ICI, à côté de la
//  règle, et les quatre lecteurs l'appellent.
// ============================================================
/** Le motif d'UN document, tel que tout écran et toute porte le nomment : le
 *  type, son état, et la DATE quand l'exemplaire est périmé. */
/** 11.09.2026 — LA QUEUE DE LA PHRASE : POUR QUELLES FONCTIONS.
 *  Un motif qui ne nomme AUCUNE fonction ferme tout (un Pflicht) : il se tait,
 *  et son silence veut dire « partout ». Un motif qui en nomme le dit, sigles
 *  du catalogue à l'appui — « — nicht planbar als HIB ». Sans cette queue,
 *  l'Einsatzleitung lit « Prüfungsschein (abgelaufen) » et croit l'homme
 *  perdu pour la journée, alors qu'il tient sa Schicht comme Sipo. */
const alsFunktionText = (g) => {
  const fn = (g && g.funktionen) || [];
  if (!fn.length) return "";
  return ` — ${tt("nicht planbar als")} ${fn.map(funktionsKuerzel).join(", ")}`;
};

export const sperrGrundText = (g) => {
  const typ = clean(g && g.typName) || tt("Dokument");
  const als = alsFunktionText(g);
  if (g && g.fehlt) return `${typ} (${tt("fehlt")})${als}`;
  // « ungueltig » est un CODE de la base, pas une phrase : `PRUEF_LABEL`.
  if (g && g.pruef) return `${typ} (${tt(g.pruef === "ungeprueft" ? "liegt vor, noch nicht geprüft" : PRUEF_LABEL[g.pruef] || g.pruef)})${als}`;
  const bis = g && g.ablaufAm ? " " + berlinDatum(g.ablaufAm) : "";
  return `${typ} (${tt("abgelaufen")}${bis})${als}`;
};

/** Tous les motifs d'un homme, dans l'ordre où `maPlanbar` les rend.
 *  `trenner` : « · » pour une liste d'écran, « , » pour une phrase de refus. */
export const sperrGruendeText = (gruende, trenner = " · ") =>
  (gruende || []).map(sperrGrundText).join(trenner);

/** funktionen effectives d'un MA (mapping Verwaltung en priorité, sinon champ MA). */
export function funktionenVon(ma, maFunktionen) {
  return ((maFunktionen || {})[ma && ma.id]) || (ma && ma.funktionen) || [];
}

/** « Wer ist nicht planbar » — MA bloqués par un document Voraussetzung expiré.
 *
 *  11.09.2026 : le radar ne dit plus seulement QUI, il dit SUR QUOI. Un homme
 *  dont le Prüfungsschein HIB a expiré alors que son Prüfungsschein Sipo est
 *  valable n'est pas « gesperrt » tout court : il est gesperrt COMME HIB, et
 *  il monte sur la voie comme Sipo le même jour. `gesperrteFunktionen` porte
 *  les fonctions fermées et `alleFunktionen` vaut true quand un Pflicht les
 *  ferme toutes.
 *
 *  CE QU'IL NE REND PAS, ET POURQUOI : la liste des fonctions ENCORE OUVERTES.
 *  Un radar de blocage qui promettrait « il reste planifiable comme Sipo »
 *  ferait une promesse que lui seul ne peut pas tenir — les congés, les
 *  formations et la disponibilité se jugent à la porte, pas ici. Il nomme ce
 *  qu'il ferme, et se tait sur le reste. */
/* A3-PERSONAL 23.12 : wer ausgetreten oder deaktiviert ist, wird nicht mehr geplant — er zählt nicht als « nicht planbar » und nicht als « läuft ab » (Austrittstag selbst zählt noch). */ const istWeg = (m, now) => !!m && (m.aktiv === false || (/^\d{4}-\d{2}-\d{2}$/.test(String(m.austritt || "")) && String(m.austritt) < berlinTag(now))); export function nichtPlanbar(mitarbeiter, maDokumente, dokumentTypen, maFunktionen, now = new Date(), einstellungen = null) {
  return (mitarbeiter || []).filter((m) => !istWeg(m, now))
    .map((m) => {
      const fn = funktionenVon(m, maFunktionen);
      const docs = (maDokumente || []).filter((d) => d.mitarbeiterId === m.id && !d.deletedAt);
      const p = maPlanbar(docs, dokumentTypen, fn, now, einstellungen, { maId: m.id });   // B2 : la personne, pour le oui / non du serveur
      return { id: m.id, name: m.name, funktionen: fn, planbar: p.planbar, gruende: p.gruende,
        gesperrteFunktionen: p.gesperrteFunktionen || [], alleFunktionen: !!p.alleFunktionen };
    })
    .filter((x) => !x.planbar);
}

/** La pastille du radar, en une phrase : « gesperrt » quand tout est fermé,
 *  « gesperrt für HIB » quand seule une fonction l'est. Elle vit ICI, à côté
 *  de la règle, pour la même raison que `sperrGrundText` (S24) : une phrase
 *  recopiée dans un écran est une phrase qui divergera. */
export const sperrChipText = (eintrag) => {
  const fn = (eintrag && !eintrag.alleFunktionen && eintrag.gesperrteFunktionen) || [];
  return fn.length
    ? `${tt("gesperrt für")} ${fn.map(funktionsKuerzel).join(", ")}`
    : tt("gesperrt");
};

// ============================================================
//  11.09.2026 — L'ÉTAT DE CHAQUE FONCTION, POUR UN HOMME.
//
//  Ordre du CEO : « il peut être OK sur son Prüfungsschein en tant que Sipo et
//  il n'est pas OK sur son Prüfungsschein en tant que HiBa ». La Verwaltung qui
//  ouvre le dossier d'un homme doit donc lire CETTE phrase-là, fonction par
//  fonction, et pas un « gesperrt » global qui ne dit ni quoi ni jusqu'où.
//
//  CE QUI MANQUAIT SANS ELLE. Le dossier montrait deux choses : la liste crue
//  de ses fonctions (« 100 SI · 375 HIB », sans état) et la liste de ses
//  papiers (avec leur état, mais sans dire quelle fonction chacun ouvre). La
//  jonction — « il monte comme Sipo, il est refusé comme Hilfsbediener » — se
//  faisait dans la tête du lecteur, et c'est exactement la jonction qu'un
//  planificateur n'a pas le temps de faire.
//
//  ELLE NE CALCULE RIEN DE NEUF : elle pose à `maPlanbar` la MÊME question que
//  la porte de planification, une fois par fonction (S24 — une seule règle,
//  jamais recopiée). Un Pflicht périmé ferme donc chaque ligne, comme il ferme
//  chaque Schicht.
//
//  `now` EST LA DATE DU JUGEMENT. Le dossier la pose à aujourd'hui ; la porte,
//  elle, juge à la date de la Schicht (revue E0). Les deux peuvent donc
//  diverger sur un papier qui expire entre-temps, et c'est voulu : le dossier
//  dit l'état du jour, pas celui d'un mardi de novembre.
// ============================================================
/** L'état de chaque fonction d'un homme : `[{ funktion, label, planbar,
 *  gruende }]`, dans l'ordre de son registre. Une fonction que le catalogue
 *  ne connaît pas garde son écriture nue plutôt que de disparaître. */
export function funktionsLage(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null, opt = null) {
  return funktionsSchluessel(funktionen).map((code) => {
    const p = maPlanbar(maDokumente, dokumentTypen, [code], now, einstellungen, opt);
    return { funktion: code, label: funktionsLabel(code),
      planbar: p.planbar, gruende: p.gruende };
  });
}

/** « Läuft demnächst ab » — documents laeuft_ab (+ abgelaufen), plus urgent d'abord. */
// 09.10.2026 · LA CLOCHE GARDAIT L'ANCIENNE DATE. Un avis « Dokument läuft ab »
// porte dans son identifiant le document ET sa date (`dok-ablauf:<id>:<date>:<palier>`).
// Quand la date change (les FIT de 2026 mis au 31.12.2026 ce soir-là) ou que le
// document disparaît, l'avis restait à la cloche avec la date d'avant : « bis
// 2026-11-07 » pour un Schein valable jusqu'au 31.12. Rend les identifiants à
// retirer — côté bureau et, pour le même document, chez le Mitarbeiter.
export function veralteteAblaufMeldungen(ids, maDokumente, opt = null) { const unbekanntBleibt = !!(opt && opt.unbekanntBleibt);   // DROITS-FUITES B2 tour 2 : un profil qui ne lit pas le médical ne voit pas toutes les pièces — une pièce ABSENTE est un état inconnu, pas une pièce disparue
  const docs = new Map((maDokumente || []).map((d) => [String(d.id), d]));
  const weg = [];
  for (const raw of ids || []) {
    const id = String(raw || "");
    const m = /^dok-ablauf:([^:]+):([^:]*):([^:]+)$/.exec(id);
    if (!m) continue;
    const [, dokId, datum, stufe] = m;
    const d = docs.get(dokId);
    if ((!d && !unbekanntBleibt) || (d && (d.deletedAt || String(d.ablaufAm || "") !== datum))) {
      weg.push({ id, maId: `dok-ablauf-ma:${dokId}:${datum}:${stufe}`, mitarbeiterId: d ? d.mitarbeiterId : null });
    }
  }
  return weg;
}

export function laeuftAbListe(maDokumente, dokumentTypen, mitarbeiter, now = new Date()) {
  const typById = new Map((dokumentTypen || []).map((t) => [t.id, t]));
  const maById = new Map((mitarbeiter || []).map((m) => [m.id, m]));
  // ============================================================
  //  TEST 16 · DÉFAUT n°180 — LA LISTE ALARMAIT SUR UN DOCUMENT DÉJÀ
  //  REMPLACÉ.
  //
  //  Mesuré en production le 16.08, écran « Dokumente & Scheine » :
  //
  //      ⌛ LÄUFT DEMNÄCHST AB (1)
  //         🔒 Bahnarzt-Untersuchung  ABGELAUFEN · 412 TAGE ÜBERFÄLLIG
  //            T14-MA-B · bis 30.06.25
  //
  //  Or la même personne a DEUX exemplaires de ce type, aucun supprimé :
  //  celui de 2024 (expiré le 30.06.2025) et son renouvellement, délivré le
  //  01.08.2026, **valable jusqu'au 01.08.2028** et contrôlé. Le
  //  renouvellement existe ; c'est le périmé qu'on affichait, avec un
  //  compteur de jours qui grandit tout seul.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit. Le renouvellement
  //  est écrit dans le dossier ; ce lecteur-ci ne le regardait pas. Et la
  //  maison avait DÉJÀ tranché la question : `maPlanbar`, vingt lignes plus
  //  haut, porte depuis le 24.07 le commentaire « on jugeait DOCUMENT PAR
  //  DOCUMENT, si bien qu'un renouvellement ne débloquait pas […] on juge
  //  donc PAR TYPE : ce qui compte est de posséder un exemplaire ENCORE
  //  VALABLE, l'historique n'a pas à punir ». Sa voisine de fichier n'a
  //  jamais reçu la même correction. Troisième fois ce soir qu'un correctif
  //  n'a pas franchi la porte du fichier voisin (cf. n°175, n°176).
  //
  //  CE QU'ON NE MASQUE PAS : on retient l'exemplaire dont la couverture va
  //  le PLUS LOIN. S'il est expiré ou dans la fenêtre d'alerte, on alarme —
  //  donc un vrai trou de couverture reste visible. On ne se tait que
  //  lorsqu'un exemplaire couvre réellement au-delà.
  // ============================================================
  //  02.09.2026, agents (R07) — « le renouvellement UNBEFRISTET ne fait pas
  //  taire l'alarme » et « le renouvellement NON CONTRÔLÉ fait taire une
  //  alarme qu'il ne couvre pas » : deux moitiés du même défaut. Le tri ne
  //  regardait QUE la date — `!d.ablaufAm` était jeté d'entrée (un unbefristet
  //  est pourtant la couverture la plus longue qui soit) et le contrôle du
  //  Bloc 9 n'était jamais lu (un exemplaire non contrôlé gagnait le concours
  //  de dates et éteignait l'alarme pendant que `maPlanbar` bloquait l'homme).
  //  La couverture se juge donc ICI comme là-bas : valable ET geprüft.
  const massgeblich = new Map();       // `personne|type` → l'exemplaire qui fait foi
  for (const d of (maDokumente || [])) {
    if (d.deletedAt || istWeg(maById.get(d.mitarbeiterId), now)) continue;
    const k = `${d.mitarbeiterId}|${d.typId}`;
    const t0 = typById.get(d.typId);
    const gueltig = !d.ablaufAm || tageBis(d.ablaufAm, now) >= 0;
    const deckt = gueltig && dokumentPruefung(d) === "geprueft";
    const st = dokumentStatus(d.ablaufAm, t0 && t0.warnungTage, now);
    const alarmiert = st === "abgelaufen" || st === "laeuft_ab";
    // sans Ablaufdatum, la portée va aussi loin qu'une date puisse aller
    const reichweite = d.ablaufAm ? String(d.ablaufAm) : "9999-12-31";
    const bisher = massgeblich.get(k);
    // Celui qui COUVRE l'emporte, et entre deux qui couvrent le plus loin
    // (n°180). Quand AUCUN ne couvre, celui qui ALARME parle — sinon un
    // exemplaire non contrôlé, valable sur le papier, masquerait le périmé —
    // et entre deux qui alarment, le plus récent (n°180 ④).
    const neu = d.createdAt ? String(d.createdAt) : "", kennung = d.id ? String(d.id) : "", juenger = !bisher ? false : neu > bisher.neu || (neu === bisher.neu && kennung > bisher.kennung);   // 05.11.2026, audit E6 (migration 20261105050000, même règle dans dok_ablauf_ma_soll) : entre deux exemplaires qui COUVRENT, le plus loin l'emporte, à portée égale le plus récent (createdAt, puis id) — un renouvellement placé APRÈS l'ancien qui alarmait ne laissait pas l'alarme se taire ; le résultat ne dépend plus de l'ordre de la liste
    const besser = !bisher || (deckt && !bisher.deckt)
      || (deckt && bisher.deckt && (reichweite > bisher.reichweite || (reichweite === bisher.reichweite && juenger)))
      || (!deckt && !bisher.deckt && alarmiert && !bisher.alarmiert)
      || (!deckt && !bisher.deckt && alarmiert === bisher.alarmiert && (reichweite > bisher.reichweite || (reichweite === bisher.reichweite && juenger)));
    if (besser) massgeblich.set(k, { dok: d, deckt, alarmiert, reichweite, neu, kennung });
  }
  return [...massgeblich.values()]
    .map(({ dok: d }) => {
      const t = typById.get(d.typId);
      return {
        ...d,
        typName: (t && t.name) || "?",
        kategorie: t && t.kategorie,
        status: dokumentStatus(d.ablaufAm, t && t.warnungTage, now),
        // 03.09.2026 — le palier franchi voyage AVEC la ligne : c'est lui qui
        // fait qu'une échéance à J-30 puis à J-7 sonne deux fois (voir
        // `warnStufe`), et il ne se recalcule pas chez l'appelant — sinon il y
        // aurait deux règles de paliers, et elles finiraient par diverger.
        stufe: warnStufe(d.ablaufAm, t && t.warnungTage, now),
        tage: tageBis(d.ablaufAm, now),
        maName: (maById.get(d.mitarbeiterId) || {}).name || d.mitarbeiterId,
        // n°218 : le repli `|| mitarbeiterId` imprimait un id technique à un
        // humain quand le Mitarbeiter a été supprimé. L'échec du lookup est
        // un FAIT — il se dit (« nicht mehr vorhanden », comme la Baustelle
        // disparue trois écrans plus loin), il ne se maquille pas en nom.
        maFehlt: !!d.mitarbeiterId && !maById.has(d.mitarbeiterId),
      };
    })
    .filter((d) => d.status === "laeuft_ab" || d.status === "abgelaufen")
    .sort((a, b) => (a.tage ?? 0) - (b.tage ?? 0));
}

/** Documents d'un MA, enrichis (typName, kategorie, status, tage) et triés. */
export function dokumenteVon(maDokumente, dokumentTypen, mitarbeiterId, now = new Date()) {
  const typById = new Map((dokumentTypen || []).map((t) => [t.id, t]));
  return (maDokumente || [])
    .filter((d) => d.mitarbeiterId === mitarbeiterId && !d.deletedAt)
    .map((d) => {
      const t = typById.get(d.typId);
      return {
        ...d,
        typName: (t && t.name) || "?",
        kategorie: t && t.kategorie,
        // AUDIT 06.08 (JOSAN-P1-035) — ce champ RECALCULAIT la règle à la main
        // et ratait donc `pflicht`, introduit par le n°75 : « les document type
        // ne doivent pas etre je funktion .. si les voraussetzung ne sont pas
        // respecter c est tout les fonctions qui sont bloque ». Un type coché
        // Pflicht mais sans liste de fonctions s'affichait comme un document
        // ordinaire dans le dossier du Mitarbeiter — alors que `maPlanbar` le
        // bloquait bel et bien. L'écran disait « facultatif », l'app disait non.
        // On lit désormais la règle canonique, celle que la planification lit.
        // 11.09.2026 : SANS second argument — la question du dossier est « ce
        // papier peut-il bloquer quelqu'un ? ». POUR QUI, c'est la ligne
        // suivante qui le dit, et l'écran la montre à côté de la pastille.
        istVoraussetzung: istVoraussetzung(t),
        // Les fonctions que ce papier conditionne (vide pour un Pflicht : il
        // les conditionne toutes). C'est ce qui distingue les Prüfungsscheine
        // d'un même homme les uns des autres dans son dossier.
        fuerFunktionen: voraussetzungsFunktionen(t),
        pflichtFuerAlle: !!(t && t.pflicht),
        status: dokumentStatus(d.ablaufAm, t && t.warnungTage, now),
        tage: tageBis(d.ablaufAm, now),
      };
    })
    .sort((a, b) => {
      const rang = { abgelaufen: 0, laeuft_ab: 1, gueltig: 2, unbefristet: 3 };
      return (rang[a.status] - rang[b.status]) || String(a.typName).localeCompare(String(b.typName), "de");
    });
}

// ---------- Validation ----------
export function dokumentFehler(d) {
  const x = d || {};
  if (!x.mitarbeiterId) return "Mitarbeiter wählen";
  if (!x.typId) return "Dokumenttyp wählen";
  if (x.ablaufAm && x.ausgestelltAm && x.ablaufAm < x.ausgestelltAm)
    return "Ablaufdatum liegt vor dem Ausstellungsdatum";
  return null;
}
export function dokumentTypFehler(t, vorhandene = []) {
  const x = t || {};
  const name = clean(x.name);
  if (!name) return "Name ist Pflicht"; if (name.length > 120 && !vorhandene.some((v) => v && v.id === x.id && clean(v.name) === name)) return "Name ist zu lang (höchstens 120 Zeichen)";   // 046-4 (11.11.2026) : borne à la SAISIE ; un nom déjà enregistré, inchangé, reste modifiable
  if (!DOKUMENT_KATEGORIEN.includes(x.kategorie || "sonstiges")) return "Unbekannte Kategorie";
  if (vorhandene.some((v) => v && v.id !== x.id && clean(v.name).toLowerCase() === name.toLowerCase()))
    return "Dokumenttyp bereits vorhanden";
  return null;
}

// ============================================================
//  2) Ausbildung / Schulungen (§2.5) — kosten → Statistiker (P7)
// ============================================================
export function schulungFehler(s, alt = null) { // 23.10 (lot C ⑤) : `alt` = l'enregistrement DEJA en magasin, ou null pour du neuf. Second argument OPTIONNEL : l'unique appelant reel est repository.js:1765, et `schulungFehler(x)` garde exactement le sens d'avant pour qui ne le passe pas (du neuf).
  const x = s || {};
  if (!clean(x.thema)) return "Thema ist Pflicht"; if (datumFehlt(x, alt)) return SCHULUNG_DATUM_TEXT;   /* T44 VW-06 : la regle vit dans schulungDatumPflicht.js — ETEINTE, elle rend exactement ce que rendait cette ligne ; ALLUMEE, elle exige la date des qu un champ autre que « paye » change. */ // 23.10, trou ⑤ de ma mesure : SEUL `thema` etait exige. ET MA GARDE ETAIT TROP STRICTE (relecture lot C) : elle refusait « Als bezahlt markieren » sur un enregistrement ANCIEN sans date, qui renvoie `{ ...s }` a la porte. La date n'est donc exigee que du NEUF (`!alt`) ou quand von/bis/datum CHANGENT — effacer une date EST un changement, et reste refuse.
  if (x.kosten != null && String(x.kosten) !== "" && !(+x.kosten >= 0)) return "Kosten dürfen nicht negativ sein";
  // n°469 : une journée de formation dure entre rien et vingt-quatre heures.
  // Vide reste permis : c'est « la journée du contrat ».
  if (x.stundenProTag != null && String(x.stundenProTag).trim() !== ""
    && !(+x.stundenProTag >= 0 && +x.stundenProTag <= 24)) return "Stunden/Tag liegt zwischen 0 und 24";
  if (x.ablaufAm && (x.von || x.datum) && String(x.ablaufAm).slice(0, 10) < String(x.von || x.datum).slice(0, 10)) return "Ablaufdatum liegt vor dem Kursdatum";
  // n°72 : la Schulung est une période von–bis — la fin ne précède pas le début.
  // 02.09.2026, agents (R07) — « la période à l'envers passe la validation par
  // l'ancienne graphie » : le repository accepte toujours datum/bisDatum en
  // entrée, et cette garde ne lisait que la graphie neuve. Une période à
  // l'envers entrait donc sans un mot, puis `schulungsSperren` SAUTAIT la
  // Schulung entière (`if (… bis < von) continue`) : elle coûtait, elle
  // s'affichait, et elle ne bloquait personne. On juge la période telle
  // qu'elle sera ÉCRITE — les deux graphies passent la même porte.
  const vonEff = x.von || x.datum;
  const bisEff = x.bis || x.bisDatum || x.von || x.datum;
  if (vonEff && bisEff && String(bisEff).slice(0, 10) < String(vonEff).slice(0, 10)) return "Bis liegt vor Von";
  return null;
}
// ------------------------------------------------------------
//  LA SCHULUNG BLOQUE LA PLANIFICATION — Wortlaut 25.07
//
//  « quand un mitarbeiter va au schulung on doit pouvoir faire ce suivie dans
//    l app .. et il ne doit pas etre programmable .. le suivie des schulung est
//    tres tres important »
//
//  Une formation n'est pas un jour libre : l'homme est ailleurs. Le planifier
//  ce jour-là, c'est découvrir le matin même que le chantier est à découvert.
//  Ses heures de formation sont des heures UP, payées au Grundlohn nu.
//
//  Une Schulung peut durer plusieurs jours : `bisDatum` ferme la période.
//  Sans lui, c'est la seule journée `datum` qui est bloquée.
// ------------------------------------------------------------

/** Les jours où chaque Mitarbeiter est en formation.
 *  Même forme que `buildAbsences` (Map « id|jour » → libellé) pour se brancher
 *  sur le mécanisme d'indisponibilité qui existe déjà. */
// n°425 (K-0263/K-0265, mesuré en production le 29.08) : le formulaire offre
// « Mitarbeiter (leer = alle) / Gruppenschulung » et promet « während der
// Schulung ist der Mitarbeiter NICHT planbar » — mais une Schulung sans
// Mitarbeiter nommé ne verrouillait PERSONNE. Décision de Proprietaire (02.09) :
// « alle » veut dire tout le monde. La clef `*|<jour>` porte la Gruppenschulung,
// et `inSchulung` la lit après la clef nominative.
export const ALLE = "*";
export function schulungsSperren(schulungen) {
  const map = new Map();
  for (const s of schulungen || []) {
    if (!s || !s.datum) continue;
    const wer = s.mitarbeiterId || ALLE;
    const von = new Date(String(s.datum).slice(0, 10) + "T12:00:00");
    const bis = new Date(String(s.bisDatum || s.datum).slice(0, 10) + "T12:00:00");
    if (isNaN(von) || isNaN(bis) || bis < von) continue;
    for (const d = new Date(von); d <= bis; d.setDate(d.getDate() + 1))
      map.set(`${wer}|${isoDay(d)}`, clean(s.thema) || (wer === ALLE ? "Gruppenschulung" : "Schulung"));
  }
  return map;
}

// ------------------------------------------------------------
//  05.09.2026 · S22 — LE JOUR OÙ L'HOMME A COMMENCÉ À ÊTRE PRÉVENU.
//
//  L'alerte d'échéance descend maintenant jusqu'au PORTEUR du document
//  (`dokumentAblaufMelden`, repository). Sans garde, le premier chargement
//  d'un écran Verwaltung ferait sonner d'un coup, sur les téléphones des 66
//  Mitarbeiter réels, CHAQUE palier déjà franchi de CHAQUE document —
//  l'identifiant étant déterministe, tout le rattrapage historique partirait
//  ensemble. C'est le risque que le rendu du 05.09 (22.fix.json, `offen` ①)
//  nommait pour ne rien construire.
//
//  Même remède que `PRUEF_STICHTAG` deux cents lignes plus haut, et pour la
//  même raison : un Bestandsschutz daté. Un palier FRANCHI AVANT le Stichtag
//  ne réveille personne ; à partir du Stichtag, chaque marche prévient
//  l'homme le jour où elle est franchie. Le bureau, lui, garde ses alertes
//  sans changement — sa cloche n'a jamais eu de Stichtag.
//
//  Le jour de franchissement se CALCULE, il ne se stocke pas : un palier de
//  `stufe` jours est franchi à `ablaufAm - stufe` ; « abgelaufen » est franchi
//  le jour de l'échéance elle-même.
// ------------------------------------------------------------
export const MA_ABLAUF_STICHTAG = "2026-09-05";

/** Le jour où ce palier est franchi (ISO), ou null si l'échéance manque. */
export function warnStufeTag(ablaufAm, stufe) {
  const iso = String(ablaufAm || "").slice(0, 10);
  if (!iso) return null;
  const d = new Date(iso + "T12:00:00");
  if (isNaN(d)) return null;
  const n = Number(stufe);
  if (Number.isFinite(n) && n > 0) d.setDate(d.getDate() - n);
  return isoDay(d);
}

/** Cette marche doit-elle réveiller le PORTEUR ? (Bestandsschutz S22.) */
export function maAblaufFaellig(ablaufAm, stufe, stichtag = MA_ABLAUF_STICHTAG) {
  const tag = warnStufeTag(ablaufAm, stufe);
  return !!tag && tag >= String(stichtag || "");
}

/** Ce Mitarbeiter est-il en formation ce jour-là ? Rend le thème, pour que
 *  l'Einsatzleiter voie POURQUOI il est bloqué — pas seulement qu'il l'est. */
export function inSchulung(sperren, maId, datum) {
  if (!sperren || !maId || !datum) return null;
  const tag = isoDay(datum instanceof Date ? datum : new Date(datum));
  // n°425 : la Gruppenschulung (« alle ») vaut pour chacun, après la sienne.
  return sperren.get(`${maId}|${tag}`) || sperren.get(`${ALLE}|${tag}`) || null;
}

/** Les formations à venir d'un Mitarbeiter — pour son écran et celui de la
 *  Verwaltung. Triées, la plus proche d'abord. */
//  05.09.2026 · DÉCISION 19 DE PROPRIETAIRE (ENTSCHEIDUNGEN-26, B/19) —
//  « Gruppenschulung à venir : ELLE COMPTE POUR TOUTE L'ÉQUIPE NOMMÉE ».
//
//  CE QUI ÉTAIT MESURÉ (23.fix.json, `offen` ①) : le filtre `s.mitarbeiterId
//  === maId` mettait la Gruppenschulung S23 (5 hommes, 21–22.09, 1 240,00 €)
//  dans les formations à venir de PERSONNE — la tuile « kommend » de l'écran
//  Schulungen, qui somme cette fonction sur l'équipe, affichait 0.
//  C'était le TROISIÈME lecteur du n°425 à ignorer « alle » : `schulungsSperren`
//  et `inSchulung` l'avaient déjà appris, celui-ci non.
//
//  LA RÈGLE DE COMPTAGE EST DONC « PAR TÊTE » : la Gruppenschulung entre dans
//  la liste de CHAQUE homme (comme le verrou du planning entre dans SA
//  journée), et la tuile qui somme sur l'équipe nommée affiche 5 pour cinq
//  hommes. Le banc voisin r07-a12 ⑤ (« les siennes seulement ») se RESSERRE en
//  citant la décision — il ne se désarme pas.
export function kommendeSchulungen(schulungen, maId, now = new Date()) {
  const heute = isoDay(now);
  return (schulungen || [])
    // n°425 + décision 19 : la sienne, ET celle qui ne nomme personne.
    .filter((s) => s && (s.mitarbeiterId ? s.mitarbeiterId === maId : !!maId) && s.datum
      && String(s.bisDatum || s.datum).slice(0, 10) >= heute)
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
}

// ------------------------------------------------------------
//  05.09.2026 · S23 — L'ARGENT DE LA FORMATION N'AVAIT PAS DE CHANTIER.
//
//  LA CELLULE DU SCÉNARIO, mot pour mot : « 1 240,00 € en coût général,
//  0,00 € sur B-A2-03 » (Statistik → Kostenmodell). `schulungenKosten()`
//  sommait TOUTES les Schulungen sans aucune notion de chantier : la maison ne
//  pouvait ni imputer une formation payée POUR un chantier, ni prouver qu'une
//  Gruppenschulung n'en charge aucun. Le rendu du 05.09 (23.fix.json, `offen`
//  ②) laissait la cellule « structurellement verte, jamais lue » — elle l'était
//  par ABSENCE de la règle, pas par la règle.
//
//  LA RÈGLE POSÉE : une Schulung peut NOMMER un chantier (`baustelle` — le
//  même vocabulaire que les Kosten du module, où `p.baustelle` porte déjà le
//  nom du chantier ; deux mots pour la même chose finiraient par diverger).
//   · `schulungenKosten(liste)` — sans second argument — ne change pas d'un
//     centime : c'est le total, et les trois bancs qui l'appellent ainsi le
//     lisent inchangé ;
//   · `schulungenKosten(liste, "B-A2-03")` ne compte QUE les formations qui
//     nomment ce chantier — 0,00 € tant qu'aucune ne le nomme ;
//   · `schulungenKosten(liste, ALLGEMEIN)` compte celles qui n'en nomment
//     AUCUN — le coût général, là où les 1 240,00 € de S23 se lisent.
//  Somme des deux côtés = total : aucun euro ne se perd, aucun ne se compte
//  deux fois (c'est ce que le banc mesure).
// ------------------------------------------------------------
/** Le « chantier » des formations qui n'en nomment aucun — le coût général. */
export const ALLGEMEIN = "__allgemein__";

export function schulungenKosten(schulungen, baustelle = null) {
  const wo = clean(baustelle) || null;
  return (schulungen || []).reduce((s, x) => {
    if (!x) return s;
    if (wo) {
      const eigen = clean(x.baustelle) || null;
      if (wo === ALLGEMEIN ? eigen !== null : eigen !== wo) return s;
    }
    return s + (+x.kosten || 0);
  }, 0);
}
/** Schulungen enrichies (maName + status Ablauf) et triées par date décroissante. */
export function schulungenAngereichert(schulungen, mitarbeiter, now = new Date()) {
  const maById = new Map((mitarbeiter || []).map((m) => [m.id, m]));
  return (schulungen || [])
    .map((s) => ({
      ...s,
      maName: s.mitarbeiterId ? ((maById.get(s.mitarbeiterId) || {}).name || s.mitarbeiterId) : null,
      // n°218 : mesure du 17.08 — la table affichait « 22zxqsj » pour une
      // Schulung dont le Mitarbeiter (FINALTEST) a quitté les stammdaten.
      maFehlt: !!s.mitarbeiterId && !maById.has(s.mitarbeiterId),
      status: s.ablaufAm ? dokumentStatus(s.ablaufAm, WARNUNG_STANDARD, now) : "unbefristet",
      tage: s.ablaufAm ? tageBis(s.ablaufAm, now) : null,
    }))
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
}

// ============================================================
//  3) Urlaub-Verwaltung (§2.5) — cahier 25.07 : « Les jours de congé
//  restants de l'année précédente doivent être automatiquement remis à
//  zéro le 30 MARS de l'année suivante. »
//  CORRECTION 04.08 (30.03), PUIS 27.10 (F3, Inhaber) : valable jusqu'au 31.03 inclus, zéro le 01.04 —
//  et la remise à zéro est AUTOMATIQUE : le solde l'applique lui-même,
//  personne n'a besoin d'aller corriger un compteur à la main.
// ============================================================
/** Solde de congés. `standard` = le droit DÉRIVÉ DU CONTRAT (n°64 : Vollzeit 24,
 *  Teilzeit 12) — il s'applique tant que personne n'a saisi d'Anspruch à la main.
 *
 *  Défaut mesuré au navigateur le 06.08 : ce défaut dérivé n'existait qu'en
 *  PRÉ-REMPLISSAGE du formulaire d'édition. Le solde AFFICHÉ, lui, comptait
 *  l'Anspruch pour 0 tant que personne n'avait ouvert puis enregistré la fiche.
 *  Un Vollzeit dont on venait d'approuver 5 jours affichait « Rest : −5 » au
 *  lieu de 19 — alors que l'app connaissait son droit. Un solde négatif inventé
 *  est pire qu'un solde absent : on le croit.
 *
 *  n°235 : `belegtDurch` (optionnel) apporte la décision du Nachweis — les
 *  jours réservés qu'un fait plus fort a repris ne se débitent plus du solde.
 *  Sans ce 4e argument le calcul reste exactement celui d'avant. */
export function urlaubRest(konto, now = new Date(), standard = null, belegtDurch = null) {
  const k = konto || {};
  const uebertrag = uebertragWirksam(k, now, belegtDurch);   // audit2 restes R5 (décision du coordinateur) : le 01.04, seule la part NON consommée du report meurt
  const roh = k.anspruch;
  const anspruch = (roh == null || String(roh).trim() === "")
    ? (standard == null ? 0 : +standard)
    : (+roh || 0);
  const genommen = belegtDurch
    ? urlaubGenommenEffektiv(k, belegtDurch).effektiv
    : (+k.genommen || 0);
  return anspruch + uebertrag - genommen;
}

/** n°215 — CE QU'IL FAUT AFFICHER COMME SOLDE.
 *
 *  `urlaubRest` rend toujours un NOMBRE : c'est juste pour un calcul, et faux
 *  pour un écran. Quand personne n'a saisi d'Anspruch ET que le contrat n'en
 *  dérive aucun (ni Vollzeit ni Teilzeit — `urlaubsAnspruchStandard` rend
 *  `null`), ce nombre n'est pas un solde : c'est l'opposé des jours pris.
 *  Mesuré en production : `T14-MA-B` affichait `Rest −5` pour cinq jours
 *  approuvés, en rouge, comme une dette.
 *
 *  Le module l'avait déjà écrit trois fonctions plus haut : « un solde négatif
 *  inventé est pire qu'un solde absent : on le croit. » La correction du 06.08
 *  a fait dériver le droit du contrat — elle ne pouvait rien pour les contrats
 *  d'où AUCUN droit ne se dérive. Pour ceux-là, la seule réponse vraie est
 *  « on ne sait pas », et `urlaubAnspruchAnzeige` sait déjà la dire.
 *
 *  Retourne { wert, unbekannt } — `wert` reste le nombre, pour qui calcule ;
 *  `unbekannt` dit à l'écran de ne pas l'afficher comme un solde.
 *
 *  03.09.2026, Q22 (moitié AFFICHAGE) — le solde AFFICHÉ compte désormais les
 *  jours mis de côté POUR l'année qu'on affiche (`urlaubKontoAnzeige`
 *  ci-dessous), que la fiche ait été ouverte ou non. Lecture pure : rien ne
 *  s'écrit ici, la reprise réelle reste à l'ouverture de la fiche. */
export function urlaubRestAnzeige(konto, now = new Date(), standard = null, belegtDurch = null) {
  const k = konto || {};
  const roh = k.anspruch;
  const unbekannt = (roh == null || String(roh).trim() === "") && standard == null;
  const anz = urlaubKontoAnzeige(k, now, luAn(LU_SCHALTER.JAHRESWECHSEL) ? { standard, belegtDurch } : undefined).konto;   // P1 P37 (AN) · 18-H1 : le report de l'an passé se calcule avec le MÊME droit et les MÊMES faits que l'écriture
  return { wert: urlaubRest(anz, now, standard, belegtDurch), unbekannt };
}

/** Q22 (03.09.2026, MOITIÉ AFFICHAGE) — L'ÉCRAN REPLIE LA POCHE EN LECTURE.
 *
 *  CE QUI RESTAIT FAUX CE MATIN. Q13 coupe un congé à cheval sur le 31.12 :
 *  les jours de janvier attendent dans `konto.genommenJahre[2027]`. Q22 a posé
 *  les deux portes qui REPRENNENT ces jours — le formulaire et la première
 *  lecture d'une FICHE. Les deux ÉCRIVENT, et les deux passent par le dossier
 *  d'UN Mitarbeiter. Le tableau général de l'onglet, lui, liste TOUT LE MONDE
 *  sans ouvrir aucune fiche : pour les lignes qu'on n'a pas ouvertes, il
 *  affichait encore `Rest 20` là où six jours de janvier étaient DÉJÀ pris —
 *  24 − 4 au lieu de 24 − 6. Des jours de congé invisibles au solde, toujours
 *  dans le même sens (en faveur du compte), et sur toute une liste à la fois.
 *
 *  LA RÈGLE POSÉE (session du 03.09) : L'AFFICHAGE NE REMPLACE PAS LA REPRISE,
 *  IL CESSE DE MENTIR EN L'ATTENDANT. Cette fonction est une LECTURE — elle
 *  n'écrit rien, ne trace rien, ne touche pas au magasin. Elle rend le compte
 *  TEL QUE LA REPRISE L'ÉCRIRA quand la fiche s'ouvrira : même fonction pure
 *  `jahresUebergang`, même garde que l'écran (le compte est resté sur une année
 *  ANTÉRIEURE à celle qu'on affiche), et on n'en garde que `genommen`. Le
 *  reste — `jahr`, `uebertrag`, `genommenJahre`, `gebuchteAntraege` — vient du
 *  magasin, inchangé : un écran ne décide pas d'un passage d'année, il le
 *  montre. La mort du report (le 01.04) continue donc de se juger sur l'année
 *  ÉCRITE (`uebertragGueltig`), au plus prudent.
 *
 *  Idempotente par construction : une fois la reprise ÉCRITE, la poche de
 *  l'année visée vaut 0 et cette lecture ne change plus rien — le tableau
 *  affiche le même chiffre avant et après, il n'y a pas deux vérités.
 *
 *  Rend { konto, uebernommen, vonJahr } — `uebernommen === 0` signifie
 *  « rien à replier », et `konto` est alors l'objet reçu, inchangé. */
export function urlaubKontoAnzeige(konto, now = new Date(), opts = undefined) {   // P1 P37 : `opts` = { standard, belegtDurch }, lus clé AN seulement
  const k = konto || {};
  const d = now instanceof Date ? now : new Date(now);
  const jahr = isNaN(d) ? new Date().getFullYear() : d.getFullYear();
  const von = +k.jahr || 0;
  // Pas d'année écrite, ou fiche déjà à jour (voire en avance sur l'écran) :
  // rien à replier. On ne ramène JAMAIS un compte en arrière pour l'afficher.
  if (!(von > 0) || von >= jahr) return { konto: opts ? mitSpaeterKrankheit(k, opts.belegtDurch, verdraengteUrlaubstage) : k, uebernommen: 0, vonJahr: von || null }; if (opts && luAn(LU_SCHALTER.JAHRESWECHSEL)) { const u = jahresUebergang(k, jahr, opts); return { konto: u.konto, uebernommen: u.uebernommen, vonJahr: u.vonJahr, gewechselt: !!u.gewechselt }; }   // P1 P37 (AN) · 18-H1/H4 : le compte ENTIER tel que le passage l'écrira (année, genommen, report du reste de l'an passé) — lecture pure, rien n'est écrit. Sans `opts` (écrans MA qui ne passent pas le droit du contrat) : la lecture d'aujourd'hui
  const ueb = jahresUebergang(k, jahr);
  if (!ueb.uebernommen) return { konto: k, uebernommen: 0, vonJahr: ueb.vonJahr };
  return { konto: { ...k, genommen: ueb.konto.genommen },
    uebernommen: ueb.uebernommen, vonJahr: ueb.vonJahr };
}

/** Ce qu'il faut AFFICHER comme Anspruch : la saisie si elle existe, sinon le
 *  droit du contrat, sinon rien. Retourne { wert, ausVertrag }. */
export function urlaubAnspruchAnzeige(konto, standard = null) {
  const roh = konto && konto.anspruch;
  if (roh != null && String(roh).trim() !== "") return { wert: +roh || 0, ausVertrag: false };
  if (standard != null) return { wert: +standard, ausVertrag: true };
  return { wert: null, ausVertrag: false };
}

// ============================================================
//  BUGS-947 (L16 · défaut 9, en partage avec L01) — UNE FORTBILDUNG
//  DÉCOMPTAIT DES CONGÉS PAYÉS.
//
//  Le formulaire d'absence offre QUATRE natures (`art`) : « Urlaub »,
//  « Unbezahlt frei », « Fortbildung », « Sonstiges ». Une seule se prend
//  sur le solde de congés payés. L'approbation, elle, ne regardait que
//  `typ === "urlaub"` : trois jours de formation ou de congé sans solde
//  retiraient trois jours de vacances à l'homme, en silence, et personne ne
//  recompte un solde plausible.
//
//  CETTE LECTURE EST LE JUGE, et elle est DÉLIBÉRÉMENT CONSERVATRICE :
//   · nature NON DITE (`null`, `""`) → anrechenbar. C'est le comportement
//     d'hier, et des dizaines d'appelants ne la nomment pas encore.
//   · nature CONNUE et non payée → jamais anrechenbar.
//   · nature INCONNUE (faute de frappe, libellé d'une version future)
//     → anrechenbar. On ne cesse pas de décompter sur un mot qu'on ne
//     comprend pas : un solde trop HAUT laisserait partir des jours qui ne
//     sont pas dus, et l'on ne change de comportement que là où l'on SAIT.
//  La comparaison se fait sur le libellé nettoyé et en bas de casse, pour
//  que «  Fortbildung  » et « fortbildung » soient le même mot.
// ============================================================
// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 / L12 — UNE SEULE LISTE, ET ELLE EXISTAIT DÉJÀ.
//
//  J'avais écrit ici un second `URLAUB_ARTEN`, de même contenu que celui de
//  `modules/antraege/logic.js` (l.235), qui est l'autorité : c'est « l'écriture
//  que le magasin garde », elle alimente `antragDetailTeile` et elle sort par
//  `antraege/index.js`. Deux listes pour une seule question se séparent au
//  premier ajout — une nature d'absence ajoutée au formulaire sans l'être ici,
//  et `istUrlaubAnrechenbar` la déclarerait « inconnue donc anrechenbar » : la
//  Fortbildung recommencerait à manger des congés payés, ce que le défaut 9
//  vient précisément de fermer. Elle est donc REPRISE, pas recopiée.
//
//  Le précédent de la direction de l'import est dans ce fichier même
//  (`einTagEineKategorie`, venu de `../lohn/nachweis.js`), et `antraege/logic.js`
//  ne lit rien de la Verwaltung : aucun cycle.
// ------------------------------------------------------------
export { URLAUB_ARTEN } from "../antraege/logic.js"; import { krankVerdraengtUrlaub, abwesenheitInKraft } from "../abwesenheit/regeln.js";
const URLAUB_NICHT_ANGERECHNET = new Set([
  "unbezahlt frei", "unbezahlt", "unbezahlter urlaub",
  "fortbildung", "weiterbildung", "schulung",
  "sonstiges", "sonstige", "kurzarbeit", "schlechtwetter",
]);
/** La nature d'absence se prend-elle sur le solde de congés PAYÉS ? */
export function istUrlaubAnrechenbar(art) {
  const a = clean(String(art == null ? "" : art)).toLowerCase();
  if (!a) return true;
  return !URLAUB_NICHT_ANGERECHNET.has(a);
}

/** Jours de congé À DÉCOMPTER pour une demande : les jours OUVRÉS de la
 *  période (samedi et dimanche ne se prennent pas sur le solde).
 *  Wortlaut/usage allemand : Urlaubstage = Werktage.
 *
 *  CORRECTION 25.07 : personne ne décomptait quoi que ce soit. Un congé
 *  approuvé laissait `genommen` intact, donc le solde affiché restait faux
 *  jusqu'à ce qu'un humain le corrige — ce que personne ne faisait. */
export function urlaubstage(vonIso, bisIso, ma = null) {
  //  T44 · P1 P54 (d2) — `ma` est FACULTATIF, et il le reste : sans lui, lundi
  //  à vendredi, exactement comme hier (0 = dimanche, 6 = samedi).
  //  `urlaubstage` et `urlaubstageListe` suivent la personne ENSEMBLE, sous la
  //  même clé, parce que celle-ci garde la PORTE D'ENTRÉE de la réservation
  //  (`verwaltung/repository.js` : `if (!(urlaubstage(…) > 0)) return…`). Si
  //  seule la Liste suivait, le samedi d'une personne qui travaille le samedi
  //  serait refusé À LA PORTE, avant même d'atteindre la liste — et le défaut
  //  ne se verrait nulle part.
  //  Le corps vit dans `lib/arbeitstage.js` : ce fichier est cité par numéro
  //  de ligne (bancs SIM5 « le 1:1 »), il ne gagne pas une ligne.
  return urlaubstageListe(vonIso, bisIso, ma).length;
}
// ============================================================
//  n°217 — UN JOUR NE COMPTE JAMAIS DEUX FOIS.
//
//  Mesuré en production (TEST 37) : Urlaub 24–28.08 genehmigt (5 Tage),
//  puis un second Antrag 27–28.08 genehmigt — Genommen passait à 7 pour
//  cinq jours ouvrés de congé réels. `gebuchteAntraege` stockait von/bis
//  de chaque décompte précisément pour connaître l'histoire, et personne
//  ne relisait ces périodes au moment de compter : la garde n'existait
//  que par antragId.
//
//  La règle vit ICI, en pur, pour être relue par un banc (doctrine n°53) :
//  · à la RÉSERVATION, seuls comptent les jours qu'aucune entrée ne
//    compte déjà ;
//  · au STORNO, chaque jour de l'entrée annulée se TRANSFÈRE à une entrée
//    restante dont la période le couvre et qui ne le compte pas encore —
//    sinon il se libère. Sans ce transfert, annuler le premier congé
//    ferait disparaître du compte des jours encore pris par le second :
//    le miroir exact du défaut.
//  Une entrée d'avant ce correctif n'a pas de `tageListe` : sa période
//  entière fait foi (elle a compté tous ses jours ouvrés).
// ============================================================
/** Les jours OUVRÉS d'une période, en ISO — même règle que `urlaubstage`.
 *  T44 · P1 P54 (d2) : avec `ma` et les DEUX clés allumées, ce sont les jours
 *  de travail de CETTE personne, lus à LEUR date (`arbeitstageVerlauf`) — donc
 *  passer quelqu'un à 3 j/sem en novembre ne recompte pas son congé de janvier.
 *  Sans `ma`, clé éteinte, ou fiche sans cases : lun–ven, à l'octet.
 *  Le corps vit dans `lib/arbeitstage.js` (ce fichier ne gagne pas une ligne). */
export function urlaubstageListe(vonIso, bisIso, ma = null) {
  return urlaubstageListeVon(vonIso, bisIso, ma);
}

//  LA LISTE QUI NE SUIT JAMAIS PERSONNE vit, elle aussi, dans
//  `lib/arbeitstage.js` : `urlaubstageListeLunVen`. C est celle que la paie
//  garde (`lohn/stundenkontoGutschrift.js`, dont le credit divise par 5 EN
//  DUR) ; le pourquoi y est ecrit en entier.

/** Les jours qu'une entrée du registre compte RÉELLEMENT. */
export function wirksameUrlaubstage(eintrag, ma = null) {
  if (!eintrag) return [];
  if (Array.isArray(eintrag.tageListe)) return eintrag.tageListe;
  return urlaubstageListe(eintrag.von, eintrag.bis, ma);   /* T44 · P1 P54 (d2) : le repli des entrées d'AVANT `tageListe` suit la personne ; une demande déjà posée, elle, garde sa liste gelée (ci-dessus) — le passé ne bouge pas */
}

// ============================================================
//  17.08 · DÉFAUT n°235 — LE CONGÉ QUE PERSONNE N'A PRIS RESTAIT DÉBITÉ.
//
//  TEST 50, mesuré en production sur T14-MA-B (août 2026, données réelles) :
//  Urlaub approuvé 24.–28.08 → `genommen = 5`. Krank approuvé 25.–27.08 par
//  dessus. Le Nachweis tranche déjà — un jour porte UNE catégorie, et
//  `KATEGORIE_VORRANG` met Krank, Büro, Feiertag et UP AVANT Urlaub — il
//  l'affiche même en toutes lettres : « Krank STATT URLAUB ». Le document de
//  paie ne comptait donc que 2 jours d'Urlaub (16 h). L'Urlaub-Verwaltung, elle,
//  en avait consommé 5.
//
//  Trois jours de congé débités d'un solde alors que la paie du même homme dit
//  qu'ils n'ont pas été pris. Le même jour calendaire comptait DEUX fois :
//  Krank au Nachweis, Urlaub consommé au solde.
//
//  Famille (iii), le déclencheur manquant : la règle existe, elle est juste et
//  elle est LUE — mais elle est calculée au rendu du Nachweis et rien ne
//  l'apportait au compteur. `genommen` est incrémenté à l'approbation
//  (`urlaubVerbuchen`) et décrémenté au storno ; il n'apprend jamais qu'un fait
//  POSTÉRIEUR a déclassé un de ses jours.
//
//  CE QU'ON NE FAIT PAS : réécrire `genommen` en douce. C'est un compteur
//  stocké, éditable à la main, et il est le procès-verbal de ce qui a été
//  RÉSERVÉ. La convention de cette application est de NOMMER ce qui a cédé
//  (la puce « statt » du Nachweis), pas de l'escamoter. On calcule donc le
//  décompte EFFECTIF, on affiche les deux, et on dit combien de jours sont
//  revenus et pourquoi.
// ============================================================

/** n°235 — QU'EST DEVENU CHAQUE JOUR : { jour ISO → catégorie gagnante }.
 *  Une seule autorité sur le classement : `einTagEineKategorie` du Nachweis,
 *  celle qui affiche déjà la puce « statt ». Deux barèmes pour une même
 *  question finiraient par diverger — c'est le piège du SINGLE_SOURCE.
 *  Sources = celles que le Nachweis lit : Krank/Urlaub approuvés, Büro
 *  VALIDÉ, Schulungen (UP), Feiertage. */
export function belegteTageAusFakten({ ma, antraege = [], buero = [], schulungen = [], feiertage = [], einsaetze = null, heute = undefined, ist = null, befund = null, konto = null }) {   // `konto` : urlaub:rueckgabe_einheit_1224 · audit 10.11.2026 · Urlaub B1 (décision A) : `einsaetze` (le plan, optionnel) — un jour avec une Schicht PAYÉE (`arbeitsTageVon`, la question de la paie) n'est pas un jour de congé pris : il revient au compte, nommé « Arbeit »
  if (!ma) return {}; const mz = maFuerRueckgabe(ma, konto);
  const liste = [];
  for (const b of buero) {
    if (!b || b.maId !== ma.id || !b.geprueft || !b.datum) continue;
    liste.push({ datum: String(b.datum).slice(0, 10), kuerzel: "Büro" });
  }
  for (const a of antraege || []) {
    // n°321 — MESURÉ À L'ÉCRAN LE 21.08 : le nom de l'Antrag est SAISI, celui
    // des Stammdaten est libre lui aussi. Une espace de différence, et cette
    // carte rendait `{}` : `verdraengteUrlaubstage` ne trouvait plus rien,
    // `Genommen 2026` remontait de 2 à 5 jours et la puce
    // « GEBUCHT 5 · −3 VERDRÄNGT » s'éteignait. C'est le n°235 ressuscité par
    // une espace — un solde de congés faux, donc de l'argent.
    if (!a || !abwesenheitInKraft(a) || !antragGehoertZu(a, ma)) continue;   // r33 (V3) : l identifiant d abord, le nom en repli
    const kuerzel = a.typ === "krank" ? "Krank" : a.typ === "urlaub" ? "Urlaub" : null;
    if (!kuerzel || (a.typ === "krank" && !krankVerdraengtUrlaub(a))) continue;   // 27.10.2026 (R3.2) : le jour revient au compte AVEC l'AU (§ 9 BUrlG)
    for (const t of urlaubstageListe(a.von, a.bis, mz)) liste.push({ datum: t, kuerzel });
  }
  for (const s of schulungen || []) {
    // 05.09.2026 · S23 — LE TROISIÈME LECTEUR QUE LE n°425 AVAIT MANQUÉ.
    // Décision de Proprietaire (02.09) : une Schulung sans Mitarbeiter nommé
    // (« Mitarbeiter (leer = alle) » au formulaire) vaut pour TOUT LE MONDE.
    // `schulungsSperren` l'applique depuis le 02.09 (clef `*|<jour>`),
    // `schulungAm` depuis le 03.09 — ICI la comparaison stricte
    // `s.mitarbeiterId !== ma.id` la rejetait encore. Conséquence en argent :
    // pendant une Gruppenschulung, la journée n'était PAS marquée « UP », si
    // bien qu'un Urlaub posé le même jour n'était plus déclassé (n°235) et
    // restait compté au solde — l'homme perdait un jour de congé pour une
    // formation qu'il n'avait pas choisie. La sienne d'abord, la
    // Gruppenschulung ensuite : le MÊME ordre que `inSchulung`.
    if (!s || !s.von) continue;
    const wer = clean(s.mitarbeiterId);
    if (wer && wer !== ma.id) continue;
    for (const t of urlaubstageListe(s.von, s.bis, mz)) liste.push({ datum: t, kuerzel: "UP" });
  }
  for (const f of feiertage || []) {
    const iso = String(f || "").slice(0, 10);
    if (!iso) continue;
    for (const t of urlaubstageListe(iso, iso, mz)) liste.push({ datum: t, kuerzel: "Feiertag" });   /* T44 · P1 P54 (d2), tranché par M3 (9xv6) : un férié qui tombe un jour NON travaillé n'est pas un jour de la personne */
  }
  const out = {};
  for (const e of einTagEineKategorie(liste)) out[e.datum] = e.kuerzel;
  if (Array.isArray(einsaetze) && Object.values(out).includes("Urlaub")) for (const t of arbeitsTageVon(schichtenOhneNamensgleiche(einsaetze, ma.id), ma.name, null, heute === undefined ? berlinTag(new Date()) : heute, istLeserFuer(ist, befund))) if (out[t] === "Urlaub") out[t] = "Arbeit"; return out;
}

/** Les jours BOOKÉS d'un compte d'Urlaub — tous Anträge confondus, dédoublonnés. */
export function gebuchteUrlaubstage(konto) {
  const vus = new Set();
  for (const e of Object.values((konto && konto.gebuchteAntraege) || {}))
    for (const t of wirksameUrlaubstage(e)) vus.add(t);
  return [...vus].sort();
} /** A3 23.12.2026 : die gebuchten Tage eines Kontojahres ; eine halbe Buchung zählt 0,5, wie `genommen`. */ export function gebuchteTageImJahr(konto, jahr) { const halbe = halbeUrlaubstage(konto, wirksameUrlaubstage); return gebuchteUrlaubstage(konto).filter((t) => t.startsWith(String(jahr))).reduce((n, t) => n + (halbe.has(t) ? 0.5 : 1), 0); }

/** n°235 — les jours d'Urlaub qu'un fait postérieur a DÉCLASSÉS.
 *  `belegtDurch` : { jour ISO → catégorie qui l'a pris } — construit par
 *  l'appelant à partir des MÊMES sources que le Nachweis (Krank/Büro/UP/
 *  Feiertag), pour qu'il n'y ait qu'UNE autorité sur « qu'est devenu ce jour ».
 *  Rend [{ tag, statt }] trié — vide quand rien n'a cédé. */
export function verdraengteUrlaubstage(konto, belegtDurch) {
  const b = belegtDurch || {}; const halbe = halbeUrlaubstage(konto, wirksameUrlaubstage);   // fix congés ② : vide sans entrée « halb » (la prod n'en porte aucune)
  const out = []; const fest = urlaubFeiertagFesteTage(konto, wirksameUrlaubstage);   /* 28.11 (lohn:urlaub_mois_clos_fige_1128, AUS = null) : mois CLOS — un férié ajouté après coup ne reprend plus un jour réservé (urlaubMonatZu.js) */
  for (const tag of gebuchteUrlaubstage(konto).filter((t) => t.slice(0, 4) === String(+(konto && konto.jahr) || new Date().getFullYear()))) {   // r33 (V1) : seuls les jours de l ANNÉE DU COMPTE se rendent à ce compte — un Krank de 2026 ne rend rien au droit de 2027
    const kat = b[tag];
    if (kat && kat !== "Urlaub" && !(halbe.has(tag) && kat === "Büro") && !(fest && kat === "Feiertag" && fest.has(tag))) out.push(halbe.has(tag) ? { tag, statt: kat, anteil: 0.5 } : { tag, statt: kat });   // fix congés ② : la moitié travaillée au bureau EST l'autre moitié du jour ; un fait plus fort ne rend que 0,5
  }
  return out;
}

/** n°235 — ce que le salarié a RÉELLEMENT pris : le décompte réservé, moins
 *  les jours qu'un fait plus fort a repris. Ne touche JAMAIS au stocké.
 *  Rend { gebucht, verdraengt, effektiv, tage } — `tage` nomme les jours rendus. */
export function urlaubGenommenEffektiv(konto, belegtDurch) {
  const gebucht = Math.max(0, +((konto || {}).genommen) || 0);
  const tage = verdraengteUrlaubstage(konto, belegtDurch);
  // Un compte repris à la main peut être plus bas que le registre : on ne rend
  // jamais plus de jours qu'il n'en reste de comptés.
  const verdraengt = Math.min(gebucht, tage.reduce((s, t) => s + (t.anteil == null ? 1 : t.anteil), 0));   // fix congés ② : = tage.length sans demi-journée
  return { gebucht, verdraengt, effektiv: gebucht - verdraengt, tage };
}

/** À la réservation : les jours de [von,bis] qu'AUCUNE entrée existante ne
 *  compte déjà. C'est eux, et eux seuls, qui s'ajoutent à `genommen`. */
export function neueUrlaubstage(gebucht, vonIso, bisIso, ma = null) {
  const belegt = new Set();
  for (const e of Object.values(gebucht || {}))
    for (const t of wirksameUrlaubstage(e)) belegt.add(t);
  return urlaubstageListe(vonIso, bisIso, ma).filter((t) => !belegt.has(t));
}

/** Au storno : ce que l'entrée annulée avait AJOUTÉ au compte (`tage`) se
 *  retire — SAUF les jours qu'un Antrag restant couvre encore sans les
 *  compter : ceux-là lui sont TRANSFÉRÉS, le jour reste pris. Un jour
 *  qu'une entrée restante compte déjà (double historique, d'avant ce
 *  correctif) disparaît sans rien rendre — il n'est ni libre ni à
 *  transférer.
 *  Retourne { zurueck, umbuchung: {antragId → [jours]} } — `zurueck` est le
 *  nombre de jours effectivement rendus au solde. */
export function urlaubStornoPlan(gebucht, antragId, ma = null) {
  const alle = { ...(gebucht || {}) };
  const eintrag = alle[antragId];
  const meine = wirksameUrlaubstage(eintrag);
  delete alle[antragId];
  const rest = Object.entries(alle);
  const umbuchung = {};
  let transferiert = 0;
  for (const tag of meine) {
    if (rest.some(([, e]) => wirksameUrlaubstage(e).includes(tag))) continue;
    const erbe = rest.find(([, e]) => urlaubstageListe(e.von, e.bis, ma).includes(tag));
    if (erbe) { (umbuchung[erbe[0]] = umbuchung[erbe[0]] || []).push(tag); transferiert++; }
  }
  const beitrag = eintrag ? (+eintrag.tage || 0) : 0;
  return { zurueck: Math.max(0, beitrag - transferiert), umbuchung };
}

/** Q13 (02.09.2026, agents) — les jours d'une liste comptés PAR ANNÉE civile.
 *  Règle tranchée par Proprietaire : un congé à cheval sur le 31.12 se COUPE — les
 *  jours de janvier appartiennent au droit de l'année suivante. */
export function jahreVonTagen(tage) {
  const out = {};
  for (const t of tage || []) {
    const j = String(t).slice(0, 4);
    if (!/^\d{4}$/.test(j)) continue;
    out[j] = (out[j] || 0) + 1;
  }
  return out;
}

/** Q22 — 03.09.2026, PROPRIETAIRE TRANCHE : LE PASSAGE D'ANNÉE OUVRE LA POCHE.
 *
 *  CE QUE LA COUPE AU 31.12 AVAIT LAISSÉ OUVERT. `jahreVonTagen` ci-dessus
 *  coupe un congé à cheval sur le Nouvel An ; les jours de l'autre année
 *  partent dans `konto.genommenJahre` « prêts à être repris quand le compte
 *  passera à cette année-là ». Mesuré le 03.09 : RIEN ne les reprenait —
 *  aucune lecture de `genommenJahre` n'existait dans tout `src/`. Anspruch 24,
 *  congé du 28.12.2026 au 08.01.2027 (10 jours ouvrés) : le compte 2026 disait
 *  genommen 4 (juste), et le compte 2027 disait 24 sur 24 alors que six jours
 *  étaient DÉJÀ pris. Six jours de congé invisibles, c'est de l'argent.
 *
 *  LA RÈGLE POSÉE. Quand la fiche passe à `jahr`, les jours mis de côté POUR
 *  cette année-là deviennent le `genommen` de l'année qui s'ouvre, et la poche
 *  de cette année se vide. Ils ne s'AJOUTENT pas au `genommen` de l'année
 *  qu'on quitte : ces quatre jours-là appartiennent à 2026, et la coupe au
 *  31.12 serait défaite si 2027 les portait aussi. Mesure : le compte 2027
 *  ouvre à genommen 6, le solde affiché vaut 18 sur 24.
 *
 *  CHOIX SECONDAIRE, pris au plus PRUDENT (rien ne se cache) : le `genommen`
 *  de l'année qu'on QUITTE n'est pas jeté, il rentre dans SA propre poche
 *  (`genommenJahre[annéeQuittée]`). Le compte garde donc par écrit que 2026 a
 *  porté ses quatre jours, le passage est RÉVERSIBLE au jour près (revenir à
 *  2026 rend exactement 4), et la reprise reste idempotente : une poche vidée
 *  ne se replie pas deux fois.
 *
 *  Un compte SANS poche pour l'année visée n'est pas touché : on n'écrase
 *  jamais un `genommen` saisi à la main par un zéro que personne n'a demandé.
 *
 *  Fonction PURE — rend `{ konto, uebernommen, vonJahr }` ; `uebernommen === 0`
 *  signifie « rien à reprendre », et `konto` est alors l'objet reçu, inchangé.
 *  L'`uebertrag` n'est pas touché ici : sa mort au 01.04 est une autre règle
 *  (`uebertragGueltig`), et le recalculer ici inventerait des jours. */
export function jahresUebergang(konto, jahr, opts = {}) { if (luAn(LU_SCHALTER.JAHRESWECHSEL)) return ohneMonatZuFest(() => jahrFuerJahr(konto, jahr, opts, (kto, j, o) => { const kt = +j > +((kto || {}).jahr) ? mitSpaeterKrankheit(kto, o && o.belegtDurch, verdraengteUrlaubstage) : kto; return mitJahresregeln(jahresUebergangRechnen(kt, j, o || {}, urlaubRest), kt, o, verdraengteUrlaubstage); }));   /* 28.11 : le report ÉCRIT ignore lohn:urlaub_mois_clos_fige_1128 (affichage seul) */   // P1 P37 (AN) : 18-H1/H4 — passage même sans poche, report = reste de l'an passé au 31.12 (jahreswechsel.js) ; AUS = la règle ci-dessous, inchangée
  const k = konto || {};
  const ziel = +jahr || +k.jahr || new Date().getFullYear();
  const vonJahr = +k.jahr || null;
  const poche = { ...(k.genommenJahre || {}) };
  const uebernommen = +poche[String(ziel)] || 0;
  if (!(uebernommen > 0)) return { konto: k, uebernommen: 0, vonJahr };
  poche[String(ziel)] = 0;
  // Même année : la poche se replie SUR le compteur (cas rare — des jours de
  // l'année en cours mis de côté par un autre chemin).
  let genommen = (+k.genommen || 0) + uebernommen;
  if (vonJahr && vonJahr !== ziel) {
    // Vraie bascule : l'année qui s'ouvre ne porte QUE ses jours, et l'année
    // qu'on quitte range les siens dans sa poche — rien ne disparaît.
    poche[String(vonJahr)] = (+poche[String(vonJahr)] || 0) + (+k.genommen || 0);
    genommen = uebernommen;
  }
  return { konto: { ...k, jahr: ziel, genommen, genommenJahre: poche, ...uebertragNachBascule(k, ziel) }, uebernommen, vonJahr };   // AD-2 (décision du propriétaire 11.11) : le report de l'année quittée garde SON année (uebertragJahr) — échu le 01.04, il reste PERDU, il ne renaît pas jusqu'au 31.03 suivant
}

/** Date de remise à zéro du Übertrag pour un Jahr donné : LE 01.04.
 *  Le report se prend jusqu'au 31.03 inclus (« gilt bis 31.03. ») ; le 01.04,
 *  c'est zéro. (Audit 18-K5 : texte aligné sur la règle du 27.10, F3.) */
export function uebertragVerfaelltAm(jahr) { return `${jahr}-04-01`; }   // 27.10.2026 (R3.2, F3, décision du propriétaire) : le report vaut JUSQU'AU 31.03 inclus — le 01.04, c'est zéro
/** Le Übertrag est-il encore valable (jusqu'au 31.03 inclus du Jahr du compte) ? */
export function uebertragGueltig(konto, now = new Date()) {
  const k = konto || {};
  if (!(+k.uebertrag > 0)) return false;
  const jahr = uebertragJahrVon(k) || now.getFullYear(); if (luAn(LU_SCHALTER.JAHRESWECHSEL)) return !uebertragVerfallWirkt(k, now, jahr, uebertragVerfaelltAm);   // AD-2 : le report se juge sur SON année (uebertragJahr), à défaut celle du compte // P1 P37 (AN) · QCM U2 : à partir du report 2027, la déchéance ne joue qu'après l'avertissement inscrit au compte
  return new Date(now) < new Date(`${uebertragVerfaelltAm(jahr)}T00:00:00`);
} /** audit2 restes R5 (10.11.2026, décision du coordinateur) — LE REPORT QUI COMPTE ENCORE AU SOLDE. Jusqu'au 31.03 inclus : le report entier. Ensuite : seule la part NON consommée meurt (cahier : « jours RESTANTS remis à zéro ») — reste acquise la part que des jours pris AVANT le 01.04 ont consommée : min(report, jours du registre daté `gebuchteAntraege` de l'année du compte avant le 01.04 — sans ceux qu'un fait plus fort a repris —, genommen). Sans registre daté (genommen saisi à la main), ou pour un compte resté sur une autre année : 0, le comportement d'avant — on ne devine pas quand les jours ont été pris. */ export function uebertragWirksam(konto, now = new Date(), belegtDurch = null) { const k = mitSpaeterKrankheit(konto || {}, belegtDurch, verdraengteUrlaubstage); if (uebertragMinus(k)) return uebertragMinus(k); const ueb = +k.uebertrag > 0 ? +k.uebertrag : 0; if (!ueb || uebertragGueltig(k, now)) return ueb; const d = new Date(now); const jahr = uebertragJahrVon(k) || d.getFullYear(); if (isNaN(d) || jahr !== d.getFullYear()) return 0; const weg = new Set(belegtDurch ? verdraengteUrlaubstage(k, belegtDurch).map((x) => x.tag) : []); const vor = verbrauchteTage(gebuchteUrlaubstage(k).filter((t) => t.slice(0, 4) === String(jahr) && t < uebertragVerfaelltAm(jahr) && !weg.has(t)), () => halbeUrlaubstage(k, wirksameUrlaubstage)); const genommen = belegtDurch ? urlaubGenommenEffektiv(k, belegtDurch).effektiv : Math.max(0, +k.genommen || 0); return Math.max(0, Math.min(ueb, vor, genommen)); }
export function urlaubFehler(k) {
  for (const f of ["anspruch", "genommen", "uebertrag"]) {
    const v = k && k[f];
    if (v == null || String(v) === "") continue;
    // 02.09.2026, agents (R04) — « `urlaubFehler` refuse une saisie non
    // numérique avec un motif FAUX » : `+"12,5"` vaut NaN et `NaN >= 0` est
    // faux, si bien qu'on demandait à la Verwaltung de retirer un signe moins
    // que personne n'avait tapé — et le mensonge partait dans les six langues.
    // La virgule allemande est l'entrée la plus plausible de cet écran : ce
    // qui l'empêche se NOMME, ce n'est pas un négatif.
    if (!Number.isFinite(+v)) return "Bitte eine Zahl eingeben — Dezimalpunkt statt Komma";
    if (!(+v >= 0) && !(f === "uebertrag" && uebertragMinusAn())) return "Werte dürfen nicht negativ sein";   // A3 23.12 : ein Übertrag unter 0 = im Voraus genommen (urlaub:uebertrag_minus_1223)
  }
  const j = k && k.jahr; if (j != null && String(j) !== "" && +j !== 0 && !(Number.isInteger(+j) && +j >= 2000 && +j <= 2100)) return "Jahr ungültig — bitte vierstellig, z. B. 2026"; return null;   // P055-F2 : « 20266 » rangeait les jours pris dans une année invisible
}

// ============================================================
//  4) Kosten (§2.5) — remontent au Statistiker (P7)
// ============================================================
// Miroir enum kosten_kategorie ; « steuern » couvre Kfz-Steuer & Versicherung.
export const KOSTEN_KATEGORIEN = ["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "unterkunft", "frei"];
export const KOSTEN_VERTEILUNG = ["direkt", "pro_kopf_tag", "umsatzanteil"];

export function kostenKategorieLabel(k) {
  switch (k) {
    case "steuern":      return "Steuern & Versicherung (Kfz)";
    case "psa_kleidung": return "PSA & Kleidung";
    case "verpflegung":  return "Verpflegung";
    case "ausbildung":   return "Ausbildung";
    case "leasing":      return "Leasing (Fahrzeuge)";
    case "material":     return "Material";
    case "unterkunft":   return "Unterkunft";
    case "frei":         return "Freie Kategorie";
    // 11.09.2026 (campagne VT2609) — DEUX CATÉGORIES SANS NOM. La Verwaltung
    // ne saisit que les sept de `KOSTEN_KATEGORIEN`, mais l'écran Statistik
    // importe CETTE fonction pour nommer AUSSI les catégories propres du
    // Statistiker (`EIGEN_KATEGORIEN`, statistik/kostenKategorien.js) : une
    // position en « fremdleistung » ou « verwaltung » s'affichait donc en
    // clé brute et en minuscule, dans la liste comme dans le menu déroulant.
    // Mesuré à l'écran par un agent de la campagne. Les libellés reprennent
    // mot pour mot ceux de `KAT_LABEL`, la table du Statistiker.
    case "fremdleistung": return "Fremdleistung";
    case "verwaltung":   return "Verwaltung";
    default:             return k || "—";
  }
}
export function verteilungLabel(v) {
  switch (v) {
    case "direkt":       return "Direkt (Baustelle/global)";
    case "pro_kopf_tag": return "Pauschal (pro Kopf & Tag)";
    case "umsatzanteil": return "Nach Umsatzanteil";
    default:             return v || "—";
  }
}

export function kostenFehler(k) {
  const x = k || {};
  if (!KOSTEN_KATEGORIEN.includes(x.kategorie)) return "Kategorie wählen";
  if (x.kategorie === "frei" && !clean(x.kategorieFrei)) return "Freie Kategorie: Bezeichnung ist Pflicht";
  if (x.betrag == null || String(x.betrag) === "" || isNaN(+x.betrag)) return "Betrag ist Pflicht";
  if (+x.betrag < 0) return "Betrag darf nicht negativ sein"; if (x.kategorie === "verpflegung" && !(+x.betrag > 0)) return "Verpflegung: Betrag muss größer als 0 € sein";   // 04.11.2026 · AUD-D17-002 : une Verpflegung à 0,00 € n'est pas un coût (elle s'enregistrait, `betrag >= 0`)
  if (x.verteilungsregel && !KOSTEN_VERTEILUNG.includes(x.verteilungsregel)) return "Unbekannte Verteilungsregel";
  return null;
} /** 04.11.2026 · AUD-D17-002 — la Verpflegung porte le JOUR DE LA PRESTATION : le panneau posait `datum: heuteIso()`, une Verpflegung de la KW 46 saisie le 16.11 tombait en KW 47 (simulation, ANOMALIEN « Kosten »). Le jour se choisit ; sans lui, rien ne s'enregistre. Tient sur une ligne existante : trois bancs voisins épinglent le compte de lignes de ce fichier. */ export function verpflegungFehler({ betrag, datum } = {}) { if (!(Number(betrag) > 0)) return "Betrag angeben (größer als 0 €)"; if (!/^\d{4}-\d{2}-\d{2}$/.test(String(datum || ""))) return "Datum der Verpflegung angeben (Tag der Leistung)"; return null; }
export function kostenSumme(positionen) {
  return (positionen || []).reduce((s, x) => s + (+x.betrag || 0), 0);
}
/** Regroupe les montants par catégorie (frei éclatée par libellé) — pour le récap. */
export function kostenNachKategorie(positionen) {
  const m = {};
  for (const p of positionen || []) {
    const key = p.kategorie === "frei" ? "frei:" + (p.kategorieFrei || "") : p.kategorie;
    m[key] = (m[key] || 0) + (+p.betrag || 0);
  }
  return m;
}
export function kostenLabel(p) {
  return p && p.kategorie === "frei" ? (clean(p.kategorieFrei) || "Freie Kategorie") : kostenKategorieLabel(p && p.kategorie);
}

// ============================================================
//  5) PSA & KLEIDUNG (correction 18.07 : « celui qui s occupe du bestellung
//     des psa kleidung ou des warmeweste etc , c est dans verwaltung »).
//     Gestion = stock EPI (PSA-Bestand) + Bestellungen (commandes) ; les
//     coûts d'une livraison remontent en kosten_positionen « psa_kleidung »
//     (→ Statistiker P7), plus de PSA côté Materialwirtschaft.
// ============================================================
export const PSA_BESTELL_STATUS = ["offen", "bestellt", "geliefert"];
export function psaStatusLabel(s) {
  switch (s) {
    case "offen":     return "offen";
    case "bestellt":  return "bestellt";
    case "geliefert": return "geliefert";
    default:          return s || "—";
  }
}
/** Chip couleur d'un statut de Bestellung (réutilise .kf-chip.*). */
export function psaStatusInfo(s) {
  switch (s) {
    case "geliefert": return { farbe: "gruen",  label: "geliefert" };
    case "bestellt":  return { farbe: "blau",   label: "bestellt" };
    case "offen":
    default:          return { farbe: "orange", label: "offen" };
  }
}

export function psaArtikelFehler(a) {
  const x = a || {};
  if (!clean(x.name)) return "Bezeichnung ist Pflicht";
  for (const f of ["bestand", "mindest"]) {
    const v = x[f];
    if (v != null && String(v) !== "" && !(+v >= 0)) return "Werte dürfen nicht negativ sein";
  }
  return null;
}
export function psaBestellungFehler(b) {
  const x = b || {};
  if (!x.artikelId && !clean(x.artikelName)) return "Artikel wählen oder benennen";
  if (x.menge == null || String(x.menge) === "" || !(+x.menge > 0)) return "Menge muss größer als 0 sein";
  if (x.betrag != null && String(x.betrag) !== "" && !(+x.betrag >= 0)) return "Betrag darf nicht negativ sein";
  return null;
}
/** Articles PSA dont le stock est passé sous le Mindestbestand. */
export function psaUnterMindest(psaArtikel) {
  return (psaArtikel || []).filter((a) => {
    const m = a.mindest == null || a.mindest === "" ? null : +a.mindest;
    return m != null && (+a.bestand || 0) < m;
  });
}
/** Somme des montants de Bestellungen (optionnellement d'un seul statut). */
export function psaBestellungenSumme(bestellungen, { nur } = {}) {
  return (bestellungen || []).filter((b) => !nur || b.status === nur).reduce((s, b) => s + (+b.betrag || 0), 0);
}   /* HOTFIX Sipo⇒425 (12.11.2026, ordre du propriétaire) — sur CETTE ligne : le fichier est cité par numéro de ligne. Règle et texte : sipo425.js. `maPlanbar` passe par la règle (Sipo couvert ⇒ 425 couvert) sauf porte de la paie (opt.lohn) et AUS ; un mois travaillé = la paie (lohn) ; `funktionenWirksam` = la liste AFFICHÉE, `funktionenVon` = la liste BRUTE. */ import { sipoPlanbarBauen } from "./sipo425.js"; let SIPO_PLANBAR = null; const sipoPlanbar = () => SIPO_PLANBAR || (SIPO_PLANBAR = sipoPlanbarBauen({ maPlanbarRoh, maPlanbarFuerEinsaetzeRoh, voraussetzungsFunktionen, tageBis, dokumentPruefung, funktionsLabel, funktionenVon })); export function maPlanbar(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null, opt = null) { return sipoPlanbar().maPlanbar(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt); } export function maPlanbarFuerEinsaetze(maDokumente, dokumentTypen, einsaetze, einstellungen = null, jetzt = new Date(), opt = null) { return sipoPlanbar().maPlanbarFuerEinsaetze(maDokumente, dokumentTypen, einsaetze, einstellungen, jetzt, opt); } export function funktionenWirksam(ma, maFunktionen) { return sipoPlanbar().funktionenWirksam(ma, maFunktionen); }
