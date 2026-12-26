// ============================================================
//  F5 · D1 — LA FILE UNIQUE DE DÉCISIONS.
//
//  CE QUE LE CONCEPT DEMANDE (29.09.2026, clause 219, fondation F5, et la
//  mission D1) : « Une anomalie transversale est un fait unique, produit par
//  une seule règle, avec propriétaire, cause, chantier ou Schicht, date
//  limite, preuve source, impact et action directe vers l'écran
//  propriétaire. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUI ÉTAIT MESURÉ, ET QUE CE FICHIER REPREND SANS LE CHANGER.
//
//  `koordination/logic.js:1312` (`eskalationen`) produit HUIT sortes
//  d'alertes. `docs/UPDATES-13/ECART-updates-6-7-8.md` §7.3 en mesure HUIT
//  qui manquent. Les deux listes se recouvrent d'une case : « Schicht non
//  confirmée » a sa règle depuis toujours (`logic.js:1341`) et ne sort
//  JAMAIS, parce que le cockpit du Teamleiter lui passe un zéro écrit en dur
//  (`TeamleiterBereich.jsx:297`, `bestaetigungOffen: 0`).
//
//  Le compte exact, pour que personne n'ait à le refaire :
//    · 8 sortes reprises d'`eskalationen`, même population, même sévérité,
//      même écran cible — `schicht_problem`, `ln_fehlt`, `ln_abgelehnt`,
//      `schicht_unbestaetigt`, `kraftstoff_offen`, `beleg_fehlt`,
//      `ma_nicht_planbar`, `aufgabe_ueberfaellig` ;
//    · 8 manques du §7.3 fermés — `einweisung_fehlt`, `kontrolle_offen`,
//      `abwesenheit_offen`, `material_nicht_bereit`, `unterkunft_fehlt`,
//      `bericht_kritisch`, `aufgabe_blockiert`, et `schicht_unbestaetigt`
//      qui cesse d'être câblé à zéro ;
//    · le LN « à signer ou en retard » N'OUVRE PAS DE NEUVIÈME RÈGLE : il
//      existe déjà, en deux entrées distinctes que la maison a voulues
//      distinctes (n°212 : « un nouvel écart ouvre une alarme distincte, il
//      ne réécrit pas le passé »). Une seule règle par fait, pas deux.
//  Total : QUINZE règles, et le banc d'unité compte les trois nombres.
//
//  `eskalationen` N'EST PAS TOUCHÉE. Seize bancs lisent le texte source des
//  écrans de coordination ; le radar et le digest deviennent des VUES de
//  cette file en D4, pas avant. Un garde ne s'affaiblit jamais pour faire
//  place à son successeur.
//
//  ────────────────────────────────────────────────────────────────────
//  LE ZÉRO QUI MENTAIT, ET LA FORME QUI L'EMPÊCHE.
//
//  `eskalationen({ bestaetigungOffen = 0 })` : la valeur par défaut est un
//  ZÉRO. Un appelant qui ne compte pas obtient donc « aucune Schicht n'attend
//  sa confirmation » — un inconnu rendu comme un fait, le n°450 exactement
//  (« lecture REFUSÉE rendue comme aucun ; null ≠ [] »).
//
//  Ici, AUCUNE source n'a de valeur par défaut. Une source absente, nulle, ou
//  d'un type qu'on ne sait pas lire vaut `stumm` : la file écrit
//  « nicht gemessen » et NE COMPTE PAS zéro. C'est la seule façon d'empêcher
//  le tort de revenir par un autre appelant. `quelleLesen` est la porte
//  unique, et il n'y a nulle part dans ce fichier un `|| 0` ni un `|| {}`
//  posé sur un champ absent.
//
//  ────────────────────────────────────────────────────────────────────
//  UN FAIT, UN IDENTIFIANT, PARTOUT LE MÊME.
//
//  « Une même anomalie affichée dans plusieurs modules reste un même fait
//  (même id). » L'identifiant est DÉTERMINISTE : `<règle>:<clé>`, où la clé
//  est la `sid` de la Schicht quand il y en a une (F1 : l'identité ne se
//  dérive plus de la position), sinon l'identifiant propre de l'objet,
//  sinon le nom du chantier normalisé. Une source qui ne rend qu'un COMPTE
//  produit un fait d'ensemble, clé `gesamt` : c'est le même fait tant qu'il
//  dure, et son nombre change sans que son identité change.
//
//  ────────────────────────────────────────────────────────────────────
//  RIEN NE S'AUTO-CLÔT PARCE QU'UN BADGE A DISPARU.
//
//  Une entrée se ferme de deux façons, et de deux seulement :
//    ① le FAIT est résolu, ET la source a répondu ce tour-ci (`erledigt`) ;
//    ② une DÉCISION NOMMÉE est inscrite au registre `welt.akten`
//       (`entschieden`, avec son motif, son auteur et son heure).
//  Si la source est muette et que le fait a disparu de la file, on ne sait
//  rien : `entscheidungAbgleich` rend `unklar`, l'entrée RESTE ouverte. Un
//  badge qui s'éteint parce qu'un `useMemo` n'a pas vu passer sa donnée
//  n'est pas une résolution — c'est la neuvième forme du faux vert.
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER EST PUR. Aucune I/O, aucun React, aucun `Date.now()` implicite
//  (l'instant arrive par `welt.jetzt`, et un banc peut donc le fixer). Il
//  n'importe que deux tables déjà écrites : la matrice des droits
//  (`roles.js`, jamais une seconde) et les trois couches de vérité
//  (`herkunft.js`, F2).
// ============================================================
import { einNameAn, lageText } from "../modules/signale1216/einName1223.js"; import { ansichtenVon, istProfil } from "./roles.js"; import { vorStichtag } from "../modules/notifications/stichtag.js";   // 04.11. : die Menü-Pastillen zählen erst ab dem 01.11.2026
import { HERKUNFT_SCHICHTEN } from "./herkunft.js";
// Les sept jours ne se réécrivent pas ici : `DAYS` est leur seule table, et
// les sept mots sont au dictionnaire dans les cinq langues.
import { DAYS, berlinTag } from "./dates.js"; import { ausfallVorbei } from "./ausfallVorbei1224.js";
// P030-3 · 11.11.2026 : une règle `nurRecht` ne va qu'aux profils qui portent
// ce droit (la matrice existante, LUE seulement) — derrière le Schalter
// read_from["entscheidungen:nur_recht"] = "an" (app_config) ; absent = AUS,
// la file reste celle d'avant.
import { rechtOderStandard } from "./rechteSpeicher.js"; import { pflegt } from "./regelPflege.js"; import { AELTER_STAND } from "../modules/ln/rechnungWochen1223.js";
import { schalterAn, readFromKarte } from "../data/backendFlag.js";   // SMART CH7 (12.11.) : readFromKarte pour les règles à interrupteur (fin de fichier)
import { katalogVerteilung, katalogProfileFuerRegel, empfangsProfile } from "../modules/zwillingRegler/stand.js"; import { rueckbauAn } from "../modules/zwillingRegler/etape8/schalter.js";   // Z1 étape 8 : zwilling:alt_rueckbau_1213 (AUS = l'étape 1)   // Z1 (13.12) : le catalogue distribue (clé zwilling:katalog_verteilung_1213, AUS = rien)
import { zustandAn, zustandFehltNoch, zustandMischen, zustandBeobachten, messungAus, zustandNurServer } from "../modules/zwillingZustand/zustand.js"; import { weltZumMelden } from "./offeneWoche1224.js"; import { q2An } from "../modules/zwillingRegler/q2/schalter.js";   // Z1 (13.12) étape 2 : un seul état (clé zwilling:ein_zustand_1213, AUS = rien)
export const NUR_RECHT_SCHALTER = "entscheidungen:nur_recht";
/** C2-ROLLEN16 (23.12.2026) : une règle `werKann` ne va qu'aux profils qui portent un de ces droits, donc à qui peut agir. AUS : la file d'hier. */
export const WER_KANN_SCHALTER = "fix:aufgabe_wer_kann_1223";
const werKannAn = () => { try { return schalterAn(WER_KANN_SCHALTER) === true; } catch { return false; } };
const nurRechtAn = () => { try { return schalterAn(NUR_RECHT_SCHALTER); } catch { return false; } };

const text = (v) => String(v == null ? "" : v).trim();
/** Une date, et pas un nombre qui lui ressemble (01.10.2026, clause 311).
 *  Elle s'écrit en ISO, « 2026-10-05 », ou à l'allemande, « 05.10.2026 » ou
 *  « 05.10.26 ». Un indice de jour de semaine, 0 à 6, n'en est pas une, et
 *  c'est précisément lui qui s'affichait « 01.01.00 ». */
const istDatum = (v) => /^\d{4}-\d{2}-\d{2}/.test(text(v)) || /^\d{2}\.\d{2}\.\d{2,4}$/.test(text(v));
/** Le jour de la SEMAINE, quand la source n'a envoyé que son indice. Elle rend
 *  le mot allemand, qui est une clé du dictionnaire : l'écran le traduit, il
 *  ne le fabrique pas. Hors de zéro à six, elle ne rend rien. */
const wochentagName = (v) => (/^[0-6]$/.test(text(v)) ? DAYS[Number(text(v))] : null);
const norm = (v) => text(v).toLowerCase();

// ------------------------------------------------------------
//  Le vocabulaire fermé de la file.
// ------------------------------------------------------------

/** Les trois sévérités, dans l'ordre où elles trient. `info` porte aussi les
 *  entrées « nicht gemessen » : un inconnu n'est pas une alarme, mais il ne
 *  disparaît pas non plus. */
export const ENTSCHEIDUNG_SCHWERE = Object.freeze(["rot", "orange", "info"]);

/** Les trois impacts que le concept nomme : « départ proche, impact sécurité
 *  ou financier, retard ». Pas un de plus — un quatrième nom inventé ici
 *  serait un jugement que personne n'a posé. */
export const IMPAKT = Object.freeze(["sicherheit", "geld", "termin"]);

/** Le mot exact que la file écrit quand la source n'a pas répondu. Il est
 *  EXPORTÉ pour que l'écran et le banc citent la même chaîne, et pour qu'un
 *  appelant puisse dire à voix haute « je ne compte pas ». */
export const NICHT_GEMESSEN = "nicht gemessen";

/** La clé d'un fait d'ensemble — une source qui ne rend qu'un compte. */
export const SCHLUESSEL_GESAMT = "gesamt";

// ------------------------------------------------------------
//  LA PORTE UNIQUE DE LECTURE D'UNE SOURCE.
//
//  Trois états, jamais deux. Une source rend soit une LISTE d'objets nommés
//  (le fait se décline alors par objet, avec son chantier et sa Schicht),
//  soit un COMPTE (un fait d'ensemble), soit RIEN — et « rien » n'est pas
//  zéro. C'est ici, et seulement ici, que le zéro de `bestaetigungOffen`
//  devient impossible à reproduire.
// ------------------------------------------------------------
/** @returns {{art:"liste",liste:Array}|{art:"zahl",zahl:number}|{art:"stumm"}} */
export function quelleLesen(v) {
  if (v === undefined || v === null) return { art: "stumm" };
  if (Array.isArray(v)) return { art: "liste", liste: v.filter((x) => x != null) };
  if (typeof v === "number") {
    // `NaN` et `Infinity` ne sont pas des comptes : les rendre `0` serait
    // exactement le tort qu'on ferme.
    if (!Number.isFinite(v)) return { art: "stumm" };
    return { art: "zahl", zahl: Math.max(0, Math.trunc(v)) };
  }
  // Une chaîne, un booléen, un objet : on ne SAIT pas ce que ça compte.
  return { art: "stumm" };
}

// ------------------------------------------------------------
//  LES QUINZE RÈGLES.
//
//  Chaque règle déclare : d'où elle lit (`quellen`, dans l'ordre de
//  préférence — la forme NOMMÉE d'abord, le simple compte ensuite), sa
//  sévérité, son impact, la couche de vérité de sa preuve (F2), l'écran
//  propriétaire (`ziel`, la clé que `goto()` attend déjà), le rôle
//  propriétaire, et les deux phrases allemandes : le fait (`text`) et la
//  cause (`ursache`).
//
//  LES DEUX PHRASES SONT NUES : ni nombre, ni nom de chantier. C'est la règle
//  que la maison a écrite le 05.09 (S74, `TeamleiterBereich.jsx`) — « les noms
//  voyagent hors du texte : un nom de chantier ne se traduit pas et n'a rien à
//  faire dans une clé de dictionnaire ». Le NOMBRE tombe sous la même règle,
//  et pour une raison mesurable : `tt()` cherche la clé entière, puis coupe
//  sur « (…) », « · », « — », « : » — jamais sur un nombre de tête. Une phrase
//  « 3 Schicht(en) nicht bestätigt » ne trouve donc aucune clé et sort en
//  allemand dans les cinq autres langues, alors que
//  « Schicht nicht bestätigt » est au dictionnaire depuis toujours. Le compte
//  vit dans `anzahl`, les noms dans `objekte`, et l'écran les pose à côté.
//
//  Les phrases des huit reprises sont celles d'`eskalationen`, au mot près,
//  le compte ôté — « sans en changer le sens » se mesure aussi dans ce qu'un
//  homme lit.
// ------------------------------------------------------------

/** L'écran des rapports dépend du profil : la GF a `berichte`, le Teamleiter
 *  lit dans son cockpit `koord` (`koordination/logic.js`, `BERICHT_ZIEL`).
 *  On ne recopie pas la table — on la cite par sa forme, et le banc de chaîne
 *  vérifie qu'elle dit la même chose que l'originale. */
export const BERICHT_ZIEL_JE_PROFIL = Object.freeze({
  chefin: "berichte", master: "berichte", teamleiter: "koord",
  // 01.10.2026 · QM3 — LE QUALITÄTSMANAGER N EST PAS ICI, ET C EST UN MANQUE
  // QUI SE DIT. Son espace des audits (§8 du concept, Aufgabe 6) porte le
  // rapport critique, mais il n a ni `berichte` ni `koord`, et le registre des
  // écrans ne contient AUCUNE ancre de lecture d un rapport ailleurs. Lui
  // donner une vue de repli reviendrait à fabriquer une ancre, et un geste
  // qui ne mène nulle part est pire qu un geste absent. Le fait reste donc
  // hors de sa portée, nommé comme tel par le banc de son Écran, et l ouverture
  // d un écran de lecture pour lui est une décision de Proprietaire.
});

/** 01.10.2026 · S2 — LA VORSCHAU D'UNE ÉCHÉANCE SE LIT À DEUX ENDROITS.
 *  « Dans Verwaltung, on voit l'échéance … Dans le Wochenplan, ces mêmes
 *  vacations portent le même dossier de décision » (concept concret v1, §2).
 *  La Verwaltung, la GF et l'administrateur l'ouvrent là où vivent les pièces
 *  (`dokumente`) ; le Teamleiter et l'Einsatzleiter là où vivent les vacations
 *  (`plan`) — les deux seules vues que `DISPO_ALLOW` leur donne pour ce fait.
 *  L'identifiant du fait, lui, ne bouge pas : c'est UN dossier, pas trois
 *  tâches. */
export const VORSCHAU_ZIEL_JE_PROFIL = Object.freeze({
  master: "dokumente", chefin: "dokumente", verwaltung: "dokumente",
  teamleiter: "plan", einsatzleiter: "plan",
  // 01.10.2026 · QM3 — le Qualitätsmanager suit la même logique que le
  // Teamleiter : il n a pas les pièces, il a les vacations que l échéance
  // empêche. Son espace « Qualifikationen und Entwicklung » restait vide sans
  // cette ligne, alors que le §8 du concept le lui donne.
  qm: "plan",
});

/** 01.10.2026 · QM3 (fenêtre 5, ordre de Proprietaire « corrige tt ») — LES SIX
 *  FAITS DU QUALITÄTSMANAGER QUI N ARRIVAIENT NULLE PART.
 *
 *  MESURE. Le §8 du concept donne au Qualitätsmanager six espaces. Deux
 *  d entre eux, « Baustellenkontrollen » (Aufgabe 3) et « Qualifikationen und
 *  Entwicklung » (Aufgabe 2), ne recevaient AUCUN fait : leurs quatre règles
 *  arrivent sur la vue `dokumente`, que la matrice ne lui donne pas, et la
 *  file retire ce qu un profil ne peut pas atteindre. Deux autres faits lui
 *  manquaient de la même façon : le rapport critique (`berichte`) et la
 *  Schicht non confirmée (`unbest`).
 *
 *  CE QU ON NE FAIT PAS, ET POURQUOI. On ne lui ouvre pas `dokumente`,
 *  `berichte` ni `unbest`. Ouvrir une vue, c est donner tout l écran, dont les
 *  pièces du personnel ; le besoin, lui, porte sur SIX FAITS. La maison a déjà
 *  le bon outil pour cela, et deux règles s en servent : le fait garde son
 *  identifiant et change d ADRESSE selon le lecteur.
 *
 *  OÙ ILS ARRIVENT, ET POURQUOI LÀ. Les trois règles de qualification et la
 *  Schicht non confirmée arrivent sur `plan`, là où vivent les vacations que le
 *  manque empêche — c est exactement le choix déjà fait pour le Teamleiter et
 *  l Einsatzleiter (`VORSCHAU_ZIEL_JE_PROFIL`). Le contrôle inachevé et le
 *  rapport critique arrivent sur `entscheidungen`, la file unique : c est le
 *  seul écran où il peut prendre le fait, et il n ordonne pas, il propose
 *  (clause 287). */
export const QM_ZIEL = Object.freeze({ qm: "plan" });
// P016-F1 (revue lib 11.11, TRANCHÉ par délégation — même choix que `nachweis_laeuft_ab`) : la Sperre d'un
// planifié arrive aussi chez le Teamleiter et l'Einsatzleiter, sur `plan` (ils n'ont pas `dokumente`).
export const SPERRE_ZIEL = Object.freeze({ ...QM_ZIEL, teamleiter: "plan", einsatzleiter: "plan" });
export const QM_ZIEL_FILE = Object.freeze({ qm: "entscheidungen" });

export const ENTSCHEIDUNG_REGELN = Object.freeze([
  // ——— les huit sortes reprises d'`eskalationen` ———
  {
    regel: "schicht_problem", herkunft: "eskalationen",
    quellen: ["problemSchichten"],
    schwere: "rot", ic: "🚧", impakt: "termin", schicht: "befund",
    ziel: "plan", besitzer: "teamleiter",
    text: "Schicht auf Problem-Status — Ursache klären",
    ursache: "Die Schicht ist als Problem markiert — die Ursache ist noch nicht geklärt.",
  },
  {
    // 30.09.2026 · Wortlaut 266 (L3) — DEUX SOURCES, UNE SEULE RÈGLE. Le
    // radar de couverture du Leistungsnachweis-Postfach nomme la Schicht
    // (`lnLeistungOhneNachweis`, par `sid`) ; `eskalationen` ne nomme que le
    // chantier. C'est le MÊME fait — « une prestation confirmée n'a pas son
    // justificatif » —, et le concept l'exige : « un même événement ne fait
    // pas deux tâches ». La forme la plus précise passe donc en tête, et la
    // seconde reste le repli quand le radar n'a pas été lu. Deux règles
    // auraient fait deux vérités, exactement comme pour
    // `schicht_unbestaetigt` un peu plus bas.
    regel: "ln_fehlt", herkunft: "eskalationen+wortlaut-266",
    quellen: ["lnLeistungOhneNachweis", "lnFehlt"],
    schwere: "rot", ic: "📄", impakt: "geld", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "LN fehlt",
    ursache: "Für einen geschuldeten Tag liegt kein Leistungsnachweis vor.",
  },
  {
    regel: "ln_abgelehnt", herkunft: "eskalationen",
    quellen: ["lnAbgelehnt2x"],
    schwere: "rot", ic: "✅", impakt: "geld", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "LN abgelehnt — Eskalation (Sakra nachfassen)",
    ursache: "Der Nachweis wurde wiederholt abgelehnt — die Ablehnung ist nicht ausgeräumt.",
  },
  {
    // LE ZÉRO CORRIGÉ. Deux formes pour UNE règle : la liste nommée quand la
    // source sait nommer les Schichten (`useUnbestaetigt`), le simple compte
    // quand elle ne rend qu'un badge. Deux règles auraient fait deux vérités.
    regel: "schicht_unbestaetigt", herkunft: "eskalationen+lücke",
    quellen: ["schichtUnbestaetigt", "bestaetigungOffen"],
    schwere: "orange", ic: "🕒", impakt: "termin", schicht: "plan",
    ziel: "unbest", zielJeProfil: QM_ZIEL, besitzer: "einsatzleiter",
    text: "Schicht nicht bestätigt",
    ursache: "Die geplante Schicht wurde vom Mitarbeiter noch nicht bestätigt.",
  },
  {
    regel: "kraftstoff_offen", herkunft: "eskalationen",
    quellen: ["kraftstoffOffen"],
    schwere: "orange", ic: "⛽", impakt: "geld", schicht: "beleg",
    ziel: "fuel", besitzer: "kraftstoff",
    text: "Kraftstoff-Anfrage offen",
    ursache: "Eine eingereichte Kraftstoff-Anfrage wartet auf Entscheidung.",
  },
  {
    regel: "beleg_fehlt", herkunft: "eskalationen",
    quellen: ["belegeFehlen"],
    schwere: "orange", ic: "🧾", impakt: "geld", schicht: "beleg",
    ziel: "fuel", besitzer: "kraftstoff",
    text: "Tankbeleg fehlt",
    ursache: "Zur Betankung wurde kein Beleg nachgereicht.",
  },
  {
    regel: "ma_nicht_planbar", herkunft: "eskalationen",
    quellen: ["maNichtPlanbar"],
    schwere: "rot", ic: "⛔", impakt: "sicherheit", schicht: "beleg",
    ziel: "dokumente", zielJeProfil: SPERRE_ZIEL, besitzer: "verwaltung",
    text: "Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert",
    ursache: "Für diesen Nachweis ist die Sperre eingeschaltet (Verwaltung › Dokumente › Plansperre — je Funktion), und er ist abgelaufen, noch nicht geprüft oder fehlt.",
  },
  {
    regel: "aufgabe_ueberfaellig", herkunft: "eskalationen",
    quellen: ["todosUeberfaellig"],
    schwere: "rot", ic: "⏰", impakt: "termin", schicht: "befund",
    ziel: "todosall", besitzer: "teamleiter",
    text: "Aufgabe überfällig",
    ursache: "Die maßgebliche Frist der Aufgabe ist verstrichen.",
  },

  // ——— les sept manques du §7.3 qui ouvrent une règle neuve ———
  {
    // §7.3, ligne 1 : « Aucune entrée d'`eskalationen` ne nomme une Einweisung
    // ou une Unterweisung. » C'est la recette du concept : `21.09!AC23`.
    regel: "einweisung_fehlt", herkunft: "lücke",
    quellen: ["einweisungFehlt"],
    schwere: "rot", ic: "🧯", impakt: "sicherheit", schicht: "plan",
    ziel: "plan", besitzer: "einsatzleiter",
    text: "Einweisung fehlt vor Schicht",
    ursache: "Die Schicht beginnt, ohne dass die Einweisung unterschrieben vorliegt.",
  },
  {
    regel: "kontrolle_offen", herkunft: "lücke",
    quellen: ["kontrolleOffen"],
    // L'IMPACT EST « termin », ET C'EST UN CHOIX. Un contrôle inachevé
    // retarde un dossier ; on aurait pu l'appeler « recht ». Le concept
    // n'énumère que trois impacts — « sécurité ou financier, retard » — et
    // ouvrir ici un quatrième mot serait un jugement que personne n'a posé.
    schwere: "orange", ic: "🔍", impakt: "termin", schicht: "beleg",
    ziel: "dokumente", zielJeProfil: QM_ZIEL_FILE, besitzer: "verwaltung",
    text: "Kontrolle zu vervollständigen",
    ursache: "Eine begonnene Kontrolle ist nicht abgeschlossen.",
  },
  {
    // §7.3, ligne 4 : « Les absences pures ne sont pas nommées. » La
    // qualification, elle, reste sur `ma_nicht_planbar` — une seule règle par
    // fait.
    regel: "abwesenheit_offen", herkunft: "lücke",
    quellen: ["abwesenheitOffen"],
    schwere: "orange", ic: "🌡", impakt: "termin", schicht: "befund",
    ziel: "abwesenheiten", besitzer: "verwaltung",
    text: "Abwesenheit ungeklärt",
    ursache: "Eine Abwesenheit trifft auf eine geplante Schicht und ist nicht geklärt.",
  },
  {
    // ------------------------------------------------------------
    //  01.10.2026 · S4 (Wortlaut 268, §5 ; Wortlaut 274, §9) — « NICHT
    //  ERHALTEN » ENTRE PAR LA PORTE DE CETTE RÈGLE, ET PAS PAR UNE SEIZIÈME.
    //
    //  POURQUOI AUCUNE RÈGLE NEUVE. Le concept dit : « Elle clique sur le
    //  matériel et indique "Nicht erhalten". Le responsable matériel reçoit
    //  une tâche contenant la Schicht, le lieu, l'équipement et la personne
    //  concernée. » Ce fait-là, c'est celui que cette règle nomme depuis D1 :
    //  le matériel prévu pour la Schicht n'est pas là. Même propriétaire
    //  (`material`), même écran (`material`), même ancre. Une seconde règle
    //  aurait fait deux tâches pour un seul manque, ce que le concept refuse
    //  en toutes lettres.
    //
    //  CE QUI CHANGE VRAIMENT. `materialNichtBereit` n'était écrit par
    //  PERSONNE : le balayage du dépôt le mesure, la règle était juste et
    //  rien ne l'appelait. `nichtErhaltenGemeldet`
    //  (`material/nichterhalten.js#materialNichtErhaltenQuelle`) est son
    //  premier producteur, et il NOMME — l'équipement, le chantier, le jour,
    //  la personne. La forme nommée passe donc devant le simple compte,
    //  exactement comme pour `ln_fehlt`.
    //
    //  TROIS PHRASES POUR LA PROPRIÉTÉ (`textJeStand`). « Si l'équipement
    //  appartient à une Fremdfirma selon les données du chantier, la tâche
    //  indique cette responsabilité ; l'app ne suppose pas que Josan doit le
    //  fournir. » L'identifiant du fait ne bouge pas ; c'est la phrase que la
    //  Materialverwaltung lit qui change, et avec elle le texte de la tâche
    //  que `uebernahmeAufgabe` en tire. « Lu et pas renseigné » et « pas lu »
    //  restent deux états distincts : le geste à faire n'est pas le même.
    // ------------------------------------------------------------
    regel: "material_nicht_bereit", herkunft: "lücke+wortlaut-268",
    quellen: ["nichtErhaltenGemeldet", "materialNichtBereit"],
    schwere: "rot", ic: "📦", impakt: "termin", schicht: "befund",
    ziel: "material", besitzer: "material",
    text: "Material nicht bereit",
    ursache: "Das für die Schicht geplante Material ist nicht bereitgestellt.",
    textJeStand: {
      fremd: {
        text: "Material nicht erhalten — Bereitstellung liegt bei der Fremdfirma",
        ursache: "Die Person auf der Schicht hat die Ausrüstung nicht erhalten. Nach den Daten der Baustelle gehört das Material einer Fremdfirma: die Bereitstellung liegt dort, nicht bei Josan.",
      },
      unbekannt: {
        text: "Material nicht erhalten — Eigentümer der Ausrüstung ist nicht hinterlegt",
        ursache: "Die Person auf der Schicht hat die Ausrüstung nicht erhalten. Wem das Material gehört, ist in den Daten der Baustelle nicht hinterlegt: wer bereitstellen muss, ist damit offen.",
      },
      eigentum_ungemessen: {
        text: "Material nicht erhalten — wem es gehört, konnte nicht gelesen werden",
        ursache: "Die Person auf der Schicht hat die Ausrüstung nicht erhalten. Die Angabe dazu konnte nicht gelesen werden, also ist nicht bekannt, ob Josan oder eine Fremdfirma bereitstellt.",
      },
    },
  },
  {
    regel: "unterkunft_fehlt", herkunft: "lücke",
    quellen: ["unterkunftFehlt"],
    schwere: "orange", ic: "🏠", impakt: "termin", schicht: "plan",
    ziel: "unterkunft", besitzer: "unterkunft",
    text: "Unterkunft nicht gebucht",
    ursache: "Für die geplante Schicht ist keine Unterkunft reserviert.",
  },
  {
    // ------------------------------------------------------------
    //  02.10.2026 · CONCEPT SMART v1, §5 (Wortlaut 268, 290, 340) — LA LIGNE
    //  DU COMPAS QUE LE LOHN N AVAIT PAS. « Écart d heures réel à examiner
    //  lorsqu il existe, avec ses justificatifs. » Une heure réelle CONFIRMÉE
    //  qui dépasse la tolérance des Stammdaten et que le Lohn n a pas encore
    //  décomptée (`istAbweichungFuerLohn`, zeitbefund/abrechnung.js). Le
    //  décompte la ferme ; `lohn_abrechnung_ungesehen` prend alors le relais
    //  pour les trois regards. Une seule règle par fait, chacune sa question.
    // ------------------------------------------------------------
    regel: "lohn_ist_abweichung", herkunft: "wortlaut-268",
    quellen: ["lohnIstAbweichung"],
    schwere: "orange", ic: "🕒", impakt: "geld", schicht: "befund",
    ziel: "lohnmonat", besitzer: "lohn",
    text: "Ist-Stunden weichen vom Plan ab",
    ursache: "Bestätigte Ist-Zeiten weichen über die Toleranz hinaus vom Plan ab und sind im Lohn noch nicht abgerechnet. Die Belege liegen im Zeitbefund.",
    textJeStand: {
      mehr: {
        text: "Mehr Ist-Stunden als geplant",
        ursache: "Bestätigte Ist-Zeiten liegen über die Toleranz hinaus über dem Plan und sind im Lohn noch nicht abgerechnet. Die Belege liegen im Zeitbefund.",
      },
      weniger: {
        text: "Weniger Ist-Stunden als geplant",
        ursache: "Bestätigte Ist-Zeiten liegen über die Toleranz hinaus unter dem Plan und sind im Lohn noch nicht abgerechnet. Die Belege liegen im Zeitbefund.",
      },
    },
  },
  {
    // ------------------------------------------------------------
    //  02.10.2026 · CONCEPT SMART v1, §5 (Wortlaut 268, 290, 340) — LA LIGNE
    //  DU COMPAS QUE LA FAHRGEMEINSCHAFT N AVAIT PAS. « Place et point de
    //  rendez-vous à réexaminer après le remplacement. » Le verdict vient de
    //  `fgAktualitaet`, relu par `fahrtNachPlanaenderungListe`
    //  (fahrgemeinschaft/menue.js) : cette règle ne juge pas, elle nomme.
    //  Un covoiturage par fait, et le fait se ferme seul quand le covoiturage
    //  colle de nouveau au plan : aucun clic ne le ferme.
    // ------------------------------------------------------------
    regel: "fahrt_nach_planaenderung", herkunft: "wortlaut-268",
    quellen: ["fahrtNachPlanaenderung"],
    schwere: "orange", ic: "🚗", impakt: "termin", schicht: "plan",
    ziel: "fahrgemeinschaft", besitzer: "fahrgemeinschaft",
    text: "Fahrgemeinschaft nach Planänderung prüfen",
    ursache: "Jemand aus dieser Fahrgemeinschaft ist an diesem Tag nicht mehr auf dieser Baustelle eingeplant. Platz und Treffpunkt sind neu zu prüfen.",
    textJeStand: {
      fahrer_weg: {
        text: "Fahrgemeinschaft ohne Fahrer nach Planänderung",
        ursache: "Der Fahrer dieser Fahrgemeinschaft ist an diesem Tag nicht mehr auf dieser Baustelle eingeplant. Die Mitfahrer brauchen einen neuen Fahrer oder einen anderen Platz.",
      },
      platz_frei: {
        text: "Fahrgemeinschaft nach Planänderung prüfen",
        ursache: "Jemand aus dieser Fahrgemeinschaft ist an diesem Tag nicht mehr auf dieser Baustelle eingeplant. Platz und Treffpunkt sind neu zu prüfen.",
      },
    },
  },
  {
    regel: "bericht_kritisch", herkunft: "lücke",
    quellen: ["berichtKritisch"],
    schwere: "rot", ic: "📣", impakt: "sicherheit", schicht: "befund",
    ziel: "berichte", zielJeProfil: BERICHT_ZIEL_JE_PROFIL, besitzer: "chefin",
    text: "Kritischer Bericht",
    ursache: "Ein als kritisch gemeldeter Bericht ist nicht bearbeitet.",
  },
  {
    // §7.3, ligne 8 : « Le radar compte les überfällig, jamais les blockiert,
    // alors que TODO_STATUS porte cet état. »
    regel: "aufgabe_blockiert", herkunft: "lücke",
    quellen: ["todosBlockiert"],
    schwere: "orange", ic: "⛓", impakt: "termin", schicht: "befund",
    ziel: "todosall", besitzer: "teamleiter",
    text: "Aufgabe blockiert",
    ursache: "Die Aufgabe ist blockiert — der Grund wartet auf eine Entscheidung.",
  },

  // ——— 30.09.2026 · UPDATE 16 (clauses 222 et 223) : l'écart du décompte ———
  {
    // « il doit pouvoir s expliquer sous l oeil attentif du geschaftfuhrer ,
    // teamleiter et l admin » (222). L'entrée n'est PAS un reproche et ne
    // bloque rien : le concept le dit en toutes lettres, « ce regard ne bloque
    // pas la paie, il la rend visible ». Elle est donc `orange` et pas `rot`,
    // et elle se ferme quand les TROIS ont marqué « gesehen », pas un de moins.
    //
    // LE `ziel` EST `durchfuehrung`, ET C'EST MESURÉ. L'écran du décompte est
    // la Zeiterfassung, montée sous cette vue ; et c'est la seule des vues de
    // la paie que les TROIS profils atteignent (`DISPO_ALLOW`, roles.js :
    // `lohn` et `lohnmonat` manquent au Teamleiter). Une entrée posée sur
    // `lohn` aurait disparu de la file du Teamleiter sans un mot — et la
    // clause 222 le nomme explicitement parmi les trois regards.
    regel: "lohn_abrechnung_ungesehen", herkunft: "update-16",
    quellen: ["lohnAbrechnungUngesehen"],
    schwere: "orange", ic: "💶", impakt: "geld", schicht: "befund",
    ziel: "durchfuehrung", besitzer: "chefin",
    // P030-3 : les trois regards de `gesehenFehler` (zeitbefund/logic.js) — même droit, même repli.
    nurRecht: "sonder.korrektur_gesehen", nurFuer: ["chefin", "teamleiter", "master"],
    text: "Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen",
    ursache: "Der Lohn-Manager ist von der Systemvorgabe abgewichen; Geschäftsführung, Teamleiter und Administrator haben die Abweichung noch nicht alle gesehen.",
  },

  // ——— 30.09.2026 · WORTLAUT 266 : LA FILE DU LEISTUNGSNACHWEIS-POSTFACH ———
  //
  //  Le concept du 30.09, §8 : « Chaque besoin d'action possède une référence
  //  LN/version ou attente, un motif, un responsable habilité, une prochaine
  //  action et une échéance lorsque celle-ci est fixée … La file du Postfach
  //  et la file de décision générale pointent sur cette même tâche. »
  //
  //  SIX SITUATIONS, CINQ RÈGLES NEUVES. La sixième — « prestation confirmée
  //  sans LN » — n'ouvre PAS de règle : elle entre comme SOURCE de `ln_fehlt`,
  //  qui dit déjà ce fait-là. C'est la même discipline que le §7.3 imposait au
  //  LN : une règle par fait, pas une par écran.
  //
  //  AUCUNE ANCRE FABRIQUÉE. `ENTSCHEIDUNG_ANKER` ne prend que des ancres que
  //  le registre de campagne porte déjà ; celles du Postfach n'y sont pas
  //  encore, alors ces cinq règles n'en reçoivent aucune et retombent sur la
  //  vue « ln », qui est réelle et que `goto()` sait ouvrir.
  //
  //  LES RELANCES NE SONT PAS ACTIVÉES : le concept les renvoie à un arbitrage
  //  restant (§15, « les règles de relance »). Ces règles nomment le besoin,
  //  elles n'écrivent à personne.
  {
    regel: "ln_scan_ohne_zuordnung", herkunft: "wortlaut-266",
    quellen: ["lnScanOhneZuordnung"],
    schwere: "orange", ic: "📥", impakt: "termin", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "Leistungsnachweis ohne Zuordnung",
    ursache: "Der Nachweis ist eingegangen, aber Baustelle oder Leistungszeitraum sind nicht bestätigt.",
  },
  {
    regel: "ln_freigabe_ohne_empfaenger", herkunft: "wortlaut-266",
    quellen: ["lnFreigabeOhneEmpfaenger"],
    schwere: "orange", ic: "📤", impakt: "termin", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "Freigegebene Fassung ohne Empfänger",
    ursache: "Der Manager hat die Fassung zur Unterschrift freigegeben; sie ist an niemanden gegangen.",
  },
  {
    // LE RESPONSABLE DE LA COLLECTE N'EST PAS UN PROFIL DE LA MATRICE, et il
    // ne s'invente pas : le concept dit « Responsable de collecte » sans le
    // nommer. `besitzer` désigne donc celui qui DEMANDE — le LN-Manager —, et
    // la ligne du Postfach porte, elle, la personne précise quand le dossier
    // la connaît (`verantwortlich`), et `null` quand il ne la connaît pas.
    regel: "ln_unterschrift_fehlt", herkunft: "wortlaut-266",
    quellen: ["lnUnterschriftFehlt"],
    schwere: "orange", ic: "✍", impakt: "geld", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "Unterschrift oder Seite fehlt",
    ursache: "Der Rücklauf ist unvollständig: eine Unterschriftszone oder eine Seite fehlt.",
  },
  {
    regel: "ln_ruecklauf_zu_pruefen", herkunft: "wortlaut-266",
    quellen: ["lnRuecklaufZuPruefen"],
    schwere: "orange", ic: "🔎", impakt: "geld", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "Rücklauf liegt vor — Prüfung durch den Manager steht aus",
    ursache: "Der Nachweis ist zurück; die Annahme oder die Korrekturanforderung fehlt noch.",
  },
  {
    regel: "ln_zuordnung_abweichung", herkunft: "wortlaut-266",
    quellen: ["lnZuordnungAbweichung"],
    schwere: "rot", ic: "⚠", impakt: "geld", schicht: "beleg",
    ziel: "ln", besitzer: "lnb",
    text: "Abweichende Baustelle oder Fassung — Zuordnung prüfen",
    ursache: "Das Blatt nennt eine andere Baustelle als die Ablage, oder eine Annahme ist nach einer Umordnung erneut zu prüfen.",
  },

  // ——— 01.10.2026 · S1 — LE REGISTRE DES OBLIGATIONS ———
  //
  //  Concept « Josan, une entreprise vivante », VERSION 1 (Wortlaut 274), §5 et
  //  §9 : « Chaque tâche possède un responsable, une échéance lorsqu'elle est
  //  connue, une action directe et une condition de clôture vérifiable. »
  //
  //  UNE SEULE RÈGLE, ET PAS SIX. Le registre connaît six familles
  //  d'obligations ; une règle par famille ferait six vérités pour un seul fait
  //  — « une obligation applicable manque ou n'est plus valable AVANT une
  //  affectation ». La famille, l'objet et la preuve attendue voyagent dans la
  //  LIGNE (`titel`, `person`, `baustelle`, `frist`), exactement comme
  //  `ln_fehlt` porte deux formes de source sous une seule règle.
  //
  //  ELLE NE DOUBLE NI `ma_nicht_planbar` NI `ln_fehlt`. Les deux répondent à
  //  « puis-je le planifier MAINTENANT » et « cette prestation constatée a-t-elle
  //  son justificatif ». Celle-ci répond à une troisième question, que le §8
  //  pose et qu'aucune règle ne posait : « cette obligation couvre-t-elle la
  //  période du besoin, à SA date ? » Une pièce valable aujourd'hui et périmée
  //  le jour de la vacation n'ouvrait aucune entrée avant celle-ci.
  //
  //  SA SOURCE EST `pflichtVorEinsatz` (`lib/pflichten/deckung.js`,
  //  `pflichtenQuellen`). Elle rend `null` tant que la couverture n'a pas été
  //  mesurée : la file écrit alors « nicht gemessen », et jamais zéro.
  //
  //  AUCUNE ANCRE FABRIQUÉE : `ENTSCHEIDUNG_ANKER` ne prend que des ancres que
  //  le registre de campagne porte déjà. Celle-ci retombe donc sur la vue
  //  « dokumente », réelle et ouvrable par `goto()`.
  {
    regel: "pflicht_vor_einsatz", herkunft: "wortlaut-274",
    quellen: ["pflichtVorEinsatz"],
    schwere: "rot", ic: "🛡", impakt: "sicherheit", schicht: "plan",
    ziel: "dokumente", zielJeProfil: SPERRE_ZIEL, besitzer: "verwaltung",
    text: "Pflicht nicht gedeckt vor dem Einsatz",
    ursache: "Eine anwendbare Pflicht ist für den Bedarfszeitraum nicht gedeckt: der Nachweis fehlt, ist abgelaufen oder steht im Konflikt.",
  },
  //     correction ———
  {
    // POURQUOI UNE RÈGLE, ET POURQUOI UNE SEULE.
    //
    // Le terrain dit « Angaben stimmen nicht » et nomme des cellules (§3.2) ;
    // le client demande « Korrektur anfordern » depuis le mode client (§3.5).
    // Deux chemins, UN besoin d'action : le Leistungsnachweis-Manager doit
    // trancher. Deux règles auraient fait deux files pour une même décision —
    // et le concept le refuse d'avance (nachtrag 4 : « une règle par besoin
    // d'action, jamais une seconde file »). Le `art` de la demande (`feld` ou
    // `kunde`) voyage dans le fait, pas dans la règle.
    //
    // ELLE EST ORANGE, PAS ROUGE. Une correction demandée n'est pas une
    // prestation refusée : « Demander le papier ne signifie pas refuser la
    // prestation », et nommer n'est pas condamner. Le LN existe, il circule, et
    // quelqu'un signale un écart — c'est un retard d'encaissement, donc
    // `geld`, pas une alarme de sécurité.
    //
    // LA COUCHE EST `befund` : celui qui demande la correction a VU le chantier
    // ou la prestation. Ce n'est plus le plan, et ce n'est pas encore une pièce.
    //
    // POURQUOI ELLE OUVRE UNE TROISIÈME ENTRÉE SUR L'ÉCRAN « ln », alors que
    // le banc D1 n'en comptait que deux. `ln_fehlt` dit qu'un Nachweis MANQUE ;
    // `ln_abgelehnt` dit qu'il a été REFUSÉ deux fois. Aucune des deux ne dit
    // qu'un Nachweis EXISTE, circule, et qu'une personne nommée en demande la
    // correction d'une cellule nommée : la rabattre sur `ln_abgelehnt`
    // qualifierait de refus ce que le §5 distingue explicitement du refus
    // (« “Refus du digital”, “demande de correction” et “refus du contenu” sont
    // des motifs différents »), et le n°212 interdit d'écraser le passé avec un
    // écart neuf. C'est donc bien un fait de plus, et le banc D1 le nomme.
    regel: "ln_korrektur_angefordert", herkunft: "ln-digital-v1 §3.2 und §3.5",
    quellen: ["lnKorrekturAngefordert"],
    schwere: "orange", ic: "✍", impakt: "geld", schicht: "befund",
    ziel: "ln", besitzer: "lnb",
    text: "Korrektur am Leistungsnachweis angefordert",
    ursache: "Das Feld oder der Kunde hat eine Korrektur angefordert — der Leistungsnachweis-Manager entscheidet darüber.",
  },
  // ——— 01.10.2026 · WORTLAUT 274 (mission S2) : LA VORSCHAU D'UNE ÉCHÉANCE ———
  //
  //  Le concept concret, version 1, §2 : « Une pièce obligatoire expire le 11
  //  octobre. La personne est déjà prévue comme SA sur cinq vacations entre le
  //  12 et le 16 octobre … Cinq vacations SA en KW 42 sont concernées. Le
  //  renouvellement n'est pas documenté. Responsable : Verwaltung. »
  //
  //  POURQUOI CE N'EST PAS `ma_nicht_planbar` UNE SECONDE FOIS. Cette règle-là
  //  lit `maNichtPlanbar`, qui ne regarde QUE LE JOUR MÊME et ne rend qu'un
  //  compte : « Mitarbeiter nicht planbar » aujourd'hui. Celle-ci parle de
  //  L'AVENIR — une pièce qui ne couvre pas des affectations DÉJÀ AU PLAN — et
  //  elle NOMME les vacations (chantier, jour, fonction). Deux faits
  //  différents, deux identifiants, aucune duplication : l'un se résout en
  //  déplaçant quelqu'un ce soir, l'autre en renouvelant un papier avant le 12.
  //
  //  ELLE EST `orange`, ET C'EST UNE DÉCISION. Le concept le dit en toutes
  //  lettres : la Vorschau PRÉVIENT, elle ne bloque pas, elle ne réaffecte
  //  personne. Un `rot` la ferait lire comme l'interdit d'aujourd'hui, qui lui
  //  est `rot` à bon droit. Même raisonnement que `lohn_abrechnung_ungesehen`
  //  (« ce regard ne bloque pas la paie, il la rend visible »).
  //
  //  L'IMPACT EST `sicherheit`, COMME SON AÎNÉE. La pièce conditionne le droit
  //  d'être sur la voie ; `ma_nicht_planbar` porte déjà ce mot pour la même
  //  famille de faits. En choisir un autre ferait trier deux fois le même
  //  danger.
  //
  //  DEUX ÉCRANS, UN SEUL FAIT (`zielJeProfil`). « Dans Verwaltung, on voit
  //  l'échéance … Dans le Wochenplan, ces mêmes vacations portent le même
  //  dossier de décision. Le Teamleiter et la Geschäftsführung voient sa
  //  progression, sans recevoir trois tâches différentes. » La Verwaltung et la
  //  GF l'ouvrent sur `dokumente`, le Teamleiter et l'Einsatzleiter sur
  //  `plan` — et `zielFuer` ne change que la VUE, jamais l'identifiant. Sans
  //  cette table, l'entrée aurait disparu de la file de l'Einsatzleiter sans un
  //  mot (`DISPO_ALLOW` ne lui donne pas `dokumente`), alors que le concept le
  //  nomme explicitement dans la conséquence.
  //
  //  TROIS ÉTATS, JAMAIS DEUX (`textJeStand`). Une pièce dont la validité est
  //  INCONNUE n'est pas échue : écrire « läuft ab » au-dessus d'un inconnu
  //  serait un inconnu montré comme un fait (n°450). La phrase du fait change
  //  donc avec l'état que la source rapporte (`stand`), et l'identifiant ne
  //  bouge pas. C'est la même mécanique que le suffixe « nicht gemessen »
  //  pratique déjà sur toutes les règles — déclarée, et non improvisée.
  {
    regel: "nachweis_laeuft_ab", herkunft: "wortlaut-274",
    quellen: ["nachweisLaeuftAb"],
    schwere: "orange", ic: "📅", impakt: "sicherheit", schicht: "beleg",
    ziel: "dokumente", zielJeProfil: VORSCHAU_ZIEL_JE_PROFIL, besitzer: "verwaltung",
    text: "Nachweis läuft vor einer geplanten Schicht ab",
    ursache: "Die Gültigkeit des Nachweises endet vor geplanten Schichten, und die Erneuerung ist nicht dokumentiert.",
    textJeStand: {
      unbekannt: {
        text: "Gültigkeit eines Nachweises ist unbekannt — geplante Schichten betroffen",
        ursache: "Ob der Nachweis die geplanten Schichten deckt, ist nicht bekannt: die Quelle, die Person oder das Ablaufdatum wurde nicht gelesen.",
      }, fehlt: { text: "Nachweis fehlt vor einer geplanten Schicht — Erinnerung", ursache: "Der Nachweis liegt nicht vor. Kein Sperrgrund: für diesen Nachweis und diese Funktion ist keine Sperre eingeschaltet." },   // 23.12.2026
    },
  },
  // ------------------------------------------------------------
  //  07.10.2026 · SMART v2, LOT J PARTIE 1 (clause 385, concept V2 §3 ligne
  //  Vorschau) — LA VORSCHAU REGARDE AUSSI LE FUHRPARK, LE MATERIAL ET LE LOHN.
  //
  //  La file ne regardait l'avenir que par deux règles (les pièces des
  //  personnes). Quatre de plus, de la même forme, chacune avec son
  //  producteur pur dans `lib/vorschau/<domaine>.js` qui LIT la règle de son
  //  module (seuils du TÜV, état d'un permis, radar des retours, porte de la
  //  clôture) au lieu de la recopier. Aucune ne double une règle existante :
  //  le mois « nicht abschließbar » pose la question de l'ÉCHÉANCE, les
  //  points qui le bloquent gardent leurs propres règles.
  // ------------------------------------------------------------
  {
    regel: "fahrzeug_tuev_laeuft_ab", herkunft: "konzept-smart-v2-j",
    quellen: ["fahrzeugTuevLaeuftAb"],
    schwere: "orange", ic: "🚗", impakt: "sicherheit", schicht: "beleg",
    ziel: "fzwartung", besitzer: "fuhrpark",
    text: "TÜV eines Fahrzeugs läuft ab",
    get ursache() { const n = fuhrparkHorizontTage(); return `Der TÜV eines Fahrzeugs im Einsatz ist abgelaufen oder läuft ${n === 1 ? "bis morgen" : `in den nächsten ${n} Tagen`} ab.`; },   // HF2 Q1 #65 : l'avance qui agit (AUS : 30, le texte d'hier à l'octet)
    textJeStand: { abgelaufen: { text: "TÜV eines Fahrzeugs ist abgelaufen", ursache: "Das Fahrzeug ist noch im Einsatz, und kein neues TÜV-Datum ist eingetragen." },
      unbekannt: {
        text: "TÜV-Datum eines Fahrzeugs fehlt",
        ursache: "Für ein Fahrzeug im Einsatz ist kein lesbares TÜV-Datum eingetragen: ob es fahren darf, ist nicht bekannt.",
      },
    },
  },
  {
    regel: "fuehrerschein_laeuft_ab", herkunft: "konzept-smart-v2-j",
    quellen: ["fuehrerscheinLaeuftAb"],
    schwere: "rot", ic: "🪪", impakt: "sicherheit", schicht: "beleg",
    ziel: "fzfuehrerschein", besitzer: "fuhrpark",
    text: "Führerschein eines eingeplanten Fahrers ist nicht gültig",
    ursache: "Ein Mitarbeiter fährt an einem geplanten Schichttag ein Fahrzeug, und sein Führerschein ist an diesem Tag abgelaufen.",
    textJeStand: {
      fehlt: {
        text: "Führerschein eines eingeplanten Fahrers fehlt",
        ursache: "Ein Mitarbeiter fährt an einem geplanten Schichttag ein Fahrzeug, und in seiner Akte ist kein Führerschein erfasst.",
      },
    },
  },
  {
    regel: "material_rueckgabe_ueberfaellig", herkunft: "konzept-smart-v2-j",
    quellen: ["materialRueckgabeUeberfaellig"],
    schwere: "orange", ic: "📦", impakt: "geld", schicht: "befund",
    ziel: "matverfolgung", besitzer: "material",
    text: "Material-Rückgabe ist überfällig",
    ursache: "Ausgegebenes Material ist noch draußen, obwohl der Einsatz vorbei ist, es zu lange draußen ist oder die Baustelle entfallen ist.",
  },
  {
    regel: "monat_nicht_abschliessbar", herkunft: "konzept-smart-v2-j",
    quellen: ["monatNichtAbschliessbar"],
    schwere: "orange", ic: "🗓️", impakt: "geld", schicht: "beleg",
    ziel: "lohnmonat", besitzer: "lohn",
    text: "Monat lässt sich so nicht abschließen",
    ursache: "Ab dem 25. ist der laufende Monat noch nicht abschlussbereit: offene Punkte der Abschlussprüfung blockieren ihn.",
  },
  // ------------------------------------------------------------
  //  01.10.2026 · S5 — LE REGISTRE DES NICHTKONFORMITÄTEN ENTRE DANS LA FILE
  //  (concept DB, R13 ; déclaration due le 13.10.2026).
  //
  //  POURQUOI DEUX RÈGLES ET PAS UNE. La table porte déjà deux règles nées le
  //  même matin de la clause 274, et le banc garde désormais qu'elles ne
  //  répondent pas à la même question. Les deux ci-dessous nomment donc
  //  chacune la sienne, et elles sont bien distinctes :
  //    · « un écart constaté attend sa vérification d'efficacité » — la
  //      correction est DÉCLARÉE, personne n'a encore vérifié qu'elle a agi ;
  //    · « une mesure corrective a dépassé son échéance » — la date convenue
  //      est passée et rien n'est déclaré fait.
  //  Elles n'appellent ni le même geste ni forcément la même personne : la
  //  première attend un vérificateur, la seconde attend celui qui devait agir.
  //  Les fondre en une seule aurait mis deux actions sous une seule phrase,
  //  et la file aurait dit à quelqu'un de faire ce qui ne le regarde pas.
  //
  //  POURQUOI ELLES EXISTENT. Le registre prévenait à la saisie et à
  //  l'efficacité vérifiée, et rien entre les deux : la porte était juste et
  //  le processus n'existait pas (trouvé par la fenêtre 5 le 01.10 en passant
  //  la déclaration au crible). La cloche de `korrekturMelden` dit le fait UNE
  //  fois ; ces deux règles portent l'ÉTAT, tant qu'il dure. Un même écart ne
  //  fait pas deux tâches : la cloche et la file ne disent pas la même chose.
  //
  //  LE PROPRIÉTAIRE EST LE QUALITÄTSMANAGEMENT depuis le 01.10 (QM3), et
  //  c'est la clause 287 qui le veut : « Les règles neuves portent
  //  besitzer: "qm" (…) Sa file s'ouvre par défaut sur "Meine". » Elle y voyait
  //  déjà l'absurdité à éviter — « le profil le plus chargé de faits serait le
  //  seul sans un seul fait à lui, son filtre Meine rendant zéro pour
  //  toujours » — et c'est exactement ce que la mesure a trouvé le jour où
  //  Proprietaire a demandé si tout avait été appliqué : zéro règle portait son nom.
  //  CES DEUX FAITS SONT SA MATIÈRE, mot pour mot : l'Aufgabe 5 du concept est
  //  « Maßnahmenverfolgung und Wirksamkeitsprüfung ». Vérifier qu'une
  //  correction a AGI est son travail, pas celui de qui l'a déclarée.
  //  CE QUE LE TEAMLEITER NE PERD PAS, et il faut le dire : les deux faits
  //  restent dans ses vues, donc dans sa file et dans son Kompass, et la
  //  cloche continue de lui parvenir. Seul « Meine » change de main, c'est-à-
  //  dire la question « qui doit regarder le premier ».
  //
  //  LA CIBLE, ET POURQUOI ELLE A CHANGÉ (01.10.2026 · QM2). Elle était le
  //  Postfach, « qui porte déjà la section Audit-Probe de l'AKTE » : c'était
  //  le moins mauvais endroit tant que le registre n'avait pas d'écran. Il en
  //  a un depuis QM2, et deux choses l'imposent. D'abord la file doit mener
  //  là où le dossier SE TRAITE, et non à côté. Ensuite, mesuré par la
  //  mission MENU-305 : la pastille de ces deux règles, posée sur l'entrée
  //  « Postfach », REMPLAÇAIT le badge des documents ouverts — deux
  //  populations différentes sous un seul nombre, c'est-à-dire un compte qui
  //  ment. Les deux règles visent donc `abweichungen`, comme les trois
  //  cloches du registre, et chacun des deux comptes retrouve son entrée.
  // ------------------------------------------------------------
  {
    regel: "nk_wirksamkeit_offen", herkunft: "konzept-db-r13",
    quellen: ["nkWirksamkeitOffen"],
    schwere: "rot", ic: "🔎", impakt: "sicherheit", schicht: "befund",
    ziel: "abweichungen", besitzer: "qm",
    text: "Korrektur gemeldet — Wirksamkeit prüfen",
    ursache: "Für einen festgestellten Mangel ist eine Korrektur gemeldet; dass sie gewirkt hat, hat noch niemand geprüft.",
  },
  {
    regel: "nk_frist_ueberschritten", herkunft: "konzept-db-r13",
    quellen: ["nkFristUeberschritten"],
    schwere: "orange", ic: "⏰", impakt: "termin", schicht: "befund",
    ziel: "abweichungen", besitzer: "qm",
    text: "Maßnahme zu einem Mangel ist überfällig",
    ursache: "Die vereinbarte Frist einer Korrektur- oder Vorbeugungsmaßnahme ist verstrichen, und ihre Durchführung ist nicht gemeldet.",
  },
  // · 01.10.2026 · K3 du Datencenter (concept v3 §10) : LA VEILLE DES DOCUMENTS ·
  //
  //  UNE RÈGLE, ET PAS SEPT. La veille connaît sept sortes d'anomalies
  //  (doublon exact, doublon probable, pièce sans Zeiger, Zeiger vers rien,
  //  version remplacée encore visée, retour à la mauvaise version, retour en
  //  attente) ; elles posent UNE question, « les documents du Datencenter
  //  sont-ils cohérents ? », et la sorte voyage dans le fait (`stand`), comme
  //  les familles de `pflicht_vor_einsatz`.
  //
  //  ELLE NE DOUBLE AUCUNE AUTRE. `pflicht_vor_einsatz` demande si une
  //  obligation est COUVERTE ; `ln_unterschrift_fehlt` si un Rücklauf est
  //  COMPLET. Celle-ci demande si le registre est COHÉRENT : un doublon couvre
  //  très bien une obligation, et c'est justement ce qui le rend invisible.
  //
  //  ELLE EST `info` : une incohérence du classement ne ferme aucune porte ; elle
  //  se range et se résout. Son impact est `termin`, comme `kontrolle_offen` :
  //  un dossier incohérent retarde le paquet de preuves.
  //
  //  SA CLÔTURE EST LA VEILLE RECALCULÉE (`ABSCHLUSS_BEDINGUNG`) : accepter la
  //  tâche ne la ferme pas, seule la disparition du fait mesurée par une veille
  //  qui a répondu la ferme, ou une décision nommée au registre des Akten.
  {
    regel: "dokument_auffaelligkeit", herkunft: "datencenter-k3",
    quellen: ["dokumentAuffaelligkeiten"],
    schwere: "info", ic: "🗂", impakt: "termin", schicht: "beleg",
    ziel: "datencenter", besitzer: "teamleiter",
    text: "Auffälligkeit in den Dokumenten des Datencenters",
    ursache: "Die Dokumentenprüfung des Datencenters hat eine Dublette, einen Zeiger ohne Ziel, eine ersetzte Fassung in Gebrauch, einen Rücklauf zur falschen Fassung, einen offenen Rücklauf oder ein Dokument ohne Zuordnung gefunden.",
  },
]);

// `kontrolle_offen` porte un impact qui n'est pas dans la liste fermée : on
// le ramène à `termin` (un contrôle inachevé retarde un dossier) plutôt que
// d'ouvrir un quatrième mot que personne n'a décidé. Écrit ici, visible,
// plutôt que caché dans la table.
/** L'impact d'une règle, ramené au vocabulaire fermé. Une règle qui
 *  déclarerait un mot hors des trois retomberait sur « termin » — mais le
 *  banc d'unité l'interdit d'abord : un impact inventé est un jugement, et
 *  un repli silencieux le cacherait. */
const impaktVon = (r) => (IMPAKT.includes(r.impakt) ? r.impakt : "termin");

/** La règle par son code — index construit une fois. */
const REGEL_INDEX = new Map(ENTSCHEIDUNG_REGELN.map((r) => [r.regel, r]));
export const regelVon = (code) => REGEL_INDEX.get(String(code || "")) || schalterRegelVon(code) || null;   // SMART CH7 : + les règles à interrupteur (fin de fichier)

// ------------------------------------------------------------
//  LES ANCRES DU REGISTRE (section 4A, règle 4 : « la file, les cloches et la
//  recherche envoient à l'endroit exact »).
//
//  CE QUI N'EST PAS INVENTÉ ICI. Une ancre est une ligne du registre de
//  campagne (`docs/AUTOPILOT/VT2609/BE-PLAN.json`) : elle existe ou elle
//  n'existe pas. Les règles dont l'écran propriétaire n'a PAS encore d'ancre
//  au registre n'en reçoivent pas une fabriquée — elles valent `null`, et
//  l'écran retombe sur la vue (`ziel`), qui est réelle et que `goto()` sait
//  ouvrir. Le banc d'unité relit le registre et refuse toute ancre que le
//  registre ne porte pas : c'est la seule garantie qu'aucune n'a été écrite
//  de mémoire.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_ANKER = Object.freeze({
  schicht_unbestaetigt: "einsatzleiter-unbest-board-lecture",
  ln_fehlt: "teamleiter-ln-anfordern",
  ln_abgelehnt: "teamleiter-ln-anfordern",
  kraftstoff_offen: "lohn-abzuege-kraftstoff-decide",
  beleg_fehlt: "mitarbeiter-kraftstoff-beleg",
  material_nicht_bereit: "material-engpass-avant-einsatz",
  bericht_kritisch: "chefin-bericht-lesen",
  aufgabe_blockiert: "teamleiter-aufgabe-statut",
  aufgabe_ueberfaellig: "teamleiter-eskalation-aufgabe-fallige",
  abwesenheit_offen: "verwaltung-abwesenheit-telefonisch",
  unterkunft_fehlt: "verwaltung-unterkunft-vertrag",
});

// ------------------------------------------------------------
//  P032-3 · 11.11.2026 — L'ONGLET QUI PORTE LA TÂCHE (écran LN).
//  L'écran LN a treize onglets ; l'ancre de `ln_fehlt` / `ln_abgelehnt`
//  (`teamleiter-ln-anfordern`, ci-dessus) est au registre mais aucun élément
//  ne la rend, et `ln_ruecklauf_zu_pruefen` n'en a pas : « Erledigen » depuis
//  la bande de l'écran LN ne bougeait rien. Cette table dit, pour chaque
//  règle dont la cible est `ln`, l'onglet où la tâche se traite — les noms
//  sont ceux de `LN_BEREICHE[].segs` (modules/ln/lnBereiche.js), le banc les
//  relit. Une règle absente vaut `null` : l'écran reste où il est.
//  Rien n'est retiré : l'ancre et la vue restent celles d'avant.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_REITER = Object.freeze({
  ln_ruecklauf_zu_pruefen: "postfach",
  ln_scan_ohne_zuordnung: "postfach",
  ln_freigabe_ohne_empfaenger: "postfach",
  ln_unterschrift_fehlt: "postfach",
  ln_zuordnung_abweichung: "postfach",
  ln_abgelehnt: "offen",
  ln_fehlt: "zeitraum",
});
/** L'onglet de l'écran cible où la règle se traite, ou `null`. */
export function reiterFuer(regel) {
  const k = text(regel);
  return Object.prototype.hasOwnProperty.call(ENTSCHEIDUNG_REITER, k) ? ENTSCHEIDUNG_REITER[k] : null;
}

// ------------------------------------------------------------
//  LA LECTURE D'UN OBJET DE SOURCE.
//
//  Les huit listes existantes portent des formes différentes — des chaînes
//  (`lnFehlt` rend des titres de chantier), des Schichten, des tâches. On lit
//  les mêmes quatre noms que `eskalationsNamen` lit déjà (`title`,
//  `baustelle`, `name`, `titel`) et rien de plus : un cinquième alias inventé
//  ici diviserait la vérité en deux.
// ------------------------------------------------------------
const NAMENS_FELDER = ["title", "baustelle", "name", "titel"];

function objektLesen(x) {
  if (x == null) return null;
  if (typeof x === "string" || typeof x === "number") {
    const n = text(x);
    // La MÊME forme complète que la branche objet : un lecteur qui reçoit
    // parfois une forme courte et parfois une forme longue finit par lire un
    // champ absent comme une absence de fait (le n°450).
    return n ? {
      name: n, sid: "", id: "", baustelle: "", tag: "", beginn: "",
      autor: "", zeit: "", frist: "", person: "", grund: "",
      // 01.10.2026 · S2 — LA MÊME FORME COMPLÈTE, ici aussi. `stand` vide =
      // la source ne dit rien de l'état ; `betroffen: null` = elle ne nomme
      // aucun objet touché, ce qui n'est PAS « elle n'en touche aucun ».
      stand: "", betroffen: null,
    } : null;
  }
  if (typeof x !== "object") return null;
  let name = "";
  for (const f of NAMENS_FELDER) { if (!name) name = text(x[f]); }
  return {
    name,
    sid: text(x.sid),
    id: text(x.id),
    // Le chantier est SON champ quand il existe, jamais le nom d'affichage :
    // « baustelle » sert de repli de nom, il ne devient pas le chantier.
    baustelle: text(x.baustelle),
    tag: text(x.tag),
    beginn: text(x.beginn),
    autor: text(x.autor),
    zeit: text(x.zeit),
    frist: text(x.frist),
    person: text(x.person),
    grund: text(x.grund),
    // ------------------------------------------------------------
    //  01.10.2026 · S2 (Wortlaut 274) — DEUX CHAMPS DE PLUS, ET POURQUOI.
    //
    //  `betroffen` : LES OBJETS PRÉCIS QUE LE FAIT TOUCHE. La mission de la
    //  Vorschau le dit sans détour : « une Schicht touchée par une pièce échue
    //  se nomme (qui, quand, quel chantier) ; "3 vacations concernées" sans
    //  pouvoir les nommer serait un compte muet ». `anzahl` sait compter,
    //  `objekte` ne porte qu'UN nom par entrée : il manquait l'endroit où les
    //  objets se nomment. Il vaut `null` quand la source n'en nomme aucun —
    //  jamais `[]`, qui dirait « ce fait ne touche rien ».
    //
    //  `stand` : L'ÉTAT QUE LA SOURCE RAPPORTE, quand elle en rapporte un. Il
    //  sert aux règles qui déclarent une phrase par état (`textJeStand`) : une
    //  validité INCONNUE ne s'annonce pas comme une échéance constatée.
    //
    //  Les deux sont INERTES pour les vingt et une règles d'avant : une source
    //  qui ne les écrit pas produit exactement l'entrée d'hier.
    // ------------------------------------------------------------
    stand: text(x.stand), satz: text(x.satz), zaehlt: Number.isInteger(x.zaehlt) && x.zaehlt > 0 ? x.zaehlt : 1,   // A2 23.12 : la phrase propre à l'objet (« KW 45: … ») et combien de cas sa ligne réunit
    betroffen: Array.isArray(x.betroffen) ? x.betroffen.filter((b) => b != null) : null, ...(Array.isArray(x.fuer) ? { fuer: x.fuer.map(text).filter(Boolean) } : null), ...(x.medizinisch === true ? { medizinisch: true } : x.typUnbekannt === true ? { typUnbekannt: true } : null),   // SMART CH7 : `fuer` seulement si la source le nomme
  };
}

/** La clé stable d'un objet : la `sid` d'abord (F1 — l'identité ne se dérive
 *  plus de la position), puis son identifiant propre, puis son nom normalisé.
 *  Un objet sans aucun des trois n'a pas d'identité : il rejoint le fait
 *  d'ensemble plutôt que d'en fabriquer une. */
export function objektSchluessel(o) {
  if (!o) return "";
  return o.sid || o.id || norm(o.name) || "";
}

/** `<règle>:<clé>` — le même fait porte le même identifiant dans tous les
 *  modules qui l'affichent. */
export const entscheidungId = (regel, schluessel) =>
  `${text(regel)}:${text(schluessel) || SCHLUESSEL_GESAMT}`;

// ------------------------------------------------------------
//  LA PRIORITÉ, PAR URGENCE RÉELLE.
//
//  Le concept : « départ proche, impact sécurité ou financier, retard. »
//  Trois termes, dans cet ordre de poids, et chacun se lit dans le nombre
//  rendu — un rang n'est pas un avis, c'est une somme que l'écran peut
//  expliquer ligne par ligne.
// ------------------------------------------------------------
export const RANG_ABFAHRT_LAEUFT = 1000;   // le départ est passé ou en cours
export const RANG_ABFAHRT_24H = 900;       // dans les vingt-quatre heures
export const RANG_ABFAHRT_72H = 500;       // dans les trois jours
export const RANG_IMPAKT = Object.freeze({ sicherheit: 300, geld: 200, termin: 100 });
export const RANG_VERZUG_JE_TAG = 8;
export const RANG_VERZUG_MAX_TAGE = 30;
export const RANG_SCHWERE = Object.freeze({ rot: 40, orange: 20, info: 0 });

const STUNDE = 3600 * 1000;
const TAG_MS = 24 * STUNDE;

// ------------------------------------------------------------
//  DEFAUTS JOSAN-V2-R14 et S061-3 — LIRE UN JOUR COMME LA MAISON LE LIT.
//
//  R14 : `istDatum` accepte la date allemande (« 05.10.2026 », « 05.10.26 »),
//  elle est gardee telle quelle comme `tag` et sert de `frist` de repli. Mais
//  `new Date("05.10.2026")` lit l americaine MM.JJ et rend le 10 MAI : le rang
//  d urgence se trompait de cinq mois, et « 13.10.2026 » rendait Invalid Date,
//  donc aucune urgence du tout.
//
//  S061-3 : `new Date("2026-10-05")` rend MINUIT UTC, soit 01:00 ou 02:00 a
//  Berlin. Un jour nu se lit donc en minuit LOCAL, exactement comme `zuDatum`
//  de dates.js le fait pour toute la maison, sans decalage ecrit a la main.
// ------------------------------------------------------------
const DE_DATUM = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/;
const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;

// MINUIT A BERLIN, NOMME. Le fuseau de la machine n a pas voix au chapitre :
// un conteneur en UTC et un navigateur a Berlin doivent ranger la meme
// Schicht au meme instant. Le decalage se MESURE par Intl pour le jour en
// question — jamais « +01:00 » ecrit a la main, qui serait faux six mois sur
// douze (meme porte que `berlinTeile`, dates.js).
const BERLIN_TZ = "Europe/Berlin";
const BERLIN_FMT = new Intl.DateTimeFormat("en-CA", {
  timeZone: BERLIN_TZ, hour12: false,
  year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit",
});
/** Le decalage de Berlin, en millisecondes, a l instant donne. */ const VERSATZ = new Map();   // C2-TEMPO 1223 : il ne change qu'a une heure pleine UTC ; une lecture d'Intl par heure, pas par ligne
function berlinVersatz(ms) { if (!(ms >= 0 && Number.isInteger(ms))) return versatzLesen(ms); const h = Math.floor(ms / 3600000); let v = VERSATZ.get(h); if (v === undefined) { if (VERSATZ.size > 5000) VERSATZ.clear(); VERSATZ.set(h, v = versatzLesen(h * 3600000)); } return v - (ms % 1000); } function versatzLesen(ms) {
  const p = {};
  for (const x of BERLIN_FMT.formatToParts(new Date(ms))) if (x.type !== "literal") p[x.type] = x.value;
  // Certaines versions d ICU ecrivent minuit « 24 » : le modulo le ramene.
  const alsWaereEsUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return alsWaereEsUtc - ms;
}
/** L instant du premier moment du jour donne, A BERLIN. */
const MITTERNACHT = new Map();   // VITESSE 23.12 (Z4) : le même jour rend toujours le même instant ; mesuré 70 à 160 ms par tour de la file
function berlinMitternacht(jahr, monat, tag) {
  const k = `${jahr}|${monat}|${tag}`, da = MITTERNACHT.get(k);
  if (da !== undefined) return da;
  const ms = berlinMitternachtRechnen(jahr, monat, tag);
  if (MITTERNACHT.size > 4000) MITTERNACHT.clear();
  MITTERNACHT.set(k, ms);
  return ms;
}
function berlinMitternachtRechnen(jahr, monat, tag) {
  const grob = Date.UTC(jahr, monat - 1, tag);
  const v1 = berlinVersatz(grob);
  let ms = grob - v1;
  // La nuit de bascule change le decalage entre les deux instants : une
  // seconde mesure suffit, et elle ne depend d aucune valeur ecrite ici.
  const v2 = berlinVersatz(ms);
  if (v2 !== v1) ms = grob - v2;
  return ms;
}

function alsZeit(v) {
  if (!v) return null;
  if (v instanceof Date) {
    const t0 = v.getTime();
    return Number.isNaN(t0) ? null : t0;
  }
  // Un horodatage en nombre reste un horodatage : `new Date(n)` le lit,
  // `new Date(String(n))` non.
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = text(v);
  const de = DE_DATUM.exec(s);
  if (de) {
    const jahr = de[3].length === 2 ? 2000 + Number(de[3]) : Number(de[3]);
    const monat = Number(de[2]), tag = Number(de[1]);
    // Le 31.02 ne rentre pas : une date qui se replie sur un autre jour
    // n est pas une date.
    const probe = new Date(Date.UTC(jahr, monat - 1, tag));
    if (probe.getUTCFullYear() !== jahr || probe.getUTCMonth() !== monat - 1
      || probe.getUTCDate() !== tag) return null;
    return berlinMitternacht(jahr, monat, tag);
  }
  const iso = ISO_TAG.exec(s);
  if (iso) return berlinMitternacht(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const d = new Date(s);
  const t = d.getTime();
  return Number.isNaN(t) ? null : t;
}

/** Le rang d'une entrée, à un instant donné. Plus haut = plus urgent. */
export function entscheidungRang(e, jetzt) {
  const x = e || {};
  const now = alsZeit(jetzt);
  let rang = 0;
  if (x.stand === AELTER_STAND || (now != null && ausfallVorbei(x, now))) return (RANG_IMPAKT[x.impakt] || 0) + (RANG_SCHWERE[x.schwere] || 0);   // A2 23.12 : les vieilles semaines réunies ne passent pas devant cette semaine ; A1 24.12 : ni la Schicht sans Besetzung d'un jour passé

  // ① LE DÉPART PROCHE. `beginn` est l'heure de prise de poste de la Schicht ;
  //    à défaut, le jour de la Schicht. Une entrée qui ne porte ni l'un ni
  //    l'autre ne gagne rien ici — elle n'invente pas une urgence.
  const start = alsZeit(x.beginn) ?? alsZeit(x.tag);
  if (now != null && start != null) {
    const stunden = (start - now) / STUNDE;
    if (stunden <= 0) rang += RANG_ABFAHRT_LAEUFT;
    else if (stunden <= 24) rang += Math.round(RANG_ABFAHRT_24H - stunden * 10);
    else if (stunden <= fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden", ...fristOrt({ projekt: x.baustelle, profil: x.besitzer }) })) rang += Math.max(0, Math.round(RANG_ABFAHRT_72H - stunden));   // Z1 (13.12) zwilling:fristen_wirken_1213 : la fenêtre réglée (AUS : 72 h, à l'identique)   // Z1-HF4 l. 210 : portées projet / profil sous zwilling:fristen_portee_1213 (AUS : {} — l'appel d'hier)
  }

  // ② L'IMPACT.
  rang += RANG_IMPAKT[x.impakt] || 0;

  // ③ LE RETARD sur la date limite.
  const frist = alsZeit(x.frist);
  if (now != null && frist != null && frist < now) {
    const tage = Math.min(RANG_VERZUG_MAX_TAGE, Math.floor((now - frist + berlinVersatz(now) - berlinVersatz(frist)) / TAG_MS) + 1);   // N3 (mod-lib, 11.11) : des JOURS de Berlin, pas des tranches de 24 h — sinon ±1 jour une heure par jour après un changement d'heure
    rang += tage * RANG_VERZUG_JE_TAG;
  }

  // ④ LA SÉVÉRITÉ, en dernier : elle départage, elle ne commande pas.
  rang += RANG_SCHWERE[x.schwere] || 0;
  return rang;
}

// ------------------------------------------------------------
//  LA FABRIQUE D'UNE ENTRÉE.
// ------------------------------------------------------------
function eintrag(regel, { schluessel, o, n, nichtGemessen }) {
  const r = regel;
  const objekt = o || null;
  const sid = objekt ? objekt.sid : "";
  // ------------------------------------------------------------
  //  01.10.2026 · UN INDICE DE JOUR N'EST PAS UNE DATE (clause 311).
  //
  //  MESURÉ À L'ÉCRAN, au téléphone et à l'ordinateur. La carte « Schicht auf
  //  Problem-Status » affichait « Frist 01.01.00 » dans le champ des décisions
  //  et « FRIST 0 » dans le Kompass, et sa ligne de noms disait
  //  « Karlsruhe Gbf · 0 · Karlsruhe Gbf ».
  //
  //  LA CAUSE, remontée jusqu'à sa source : `blockDays` (woche.js) rend
  //  `{ tag: d }` où `d` est l'indice de la boucle, 0 à 6 — le jour de la
  //  SEMAINE, pas une date. Cet indice descendait ici tel quel, servait de
  //  repli à la `frist`, et l'écran le formatait en date. Le premier janvier
  //  2000 n'était pas une échéance : c'était lundi.
  //
  //  LA RÈGLE : une date est une date. `tag` n'est retenu que s'il en a la
  //  forme ; sinon il vaut `null`, et l'écran dit alors son absence avec les
  //  mots qu'il a déjà pour cela (« Keine Frist bekannt »). Un inconnu nommé
  //  vaut mieux qu'une date inventée, et c'est le neuvième interdit de la
  //  charte : ni un zéro à la place d'un inconnu, ni une valeur fabriquée.
  // ------------------------------------------------------------
  //  L'INDICE NE SE PERD PAS POUR AUTANT. Il dit le jour de la semaine, et
  //  c'est une information : il voyage sous son propre nom, comme un MOT
  //  traduisible, jamais dans le champ d'une date.
  const tagRoh = objekt ? objekt.tag : "";
  const tag = istDatum(tagRoh) ? text(tagRoh) : null;
  const wochentag = tag ? null : wochentagName(tagRoh);
  const beginn = objekt ? objekt.beginn : "";
  // Le chantier : son champ propre d'abord ; à défaut le nom, mais SEULEMENT
  // quand l'objet n'a pas de Schicht (un titre de chantier `lnFehlt` est un
  // chantier ; le titre d'une tâche ne l'est pas).
  const baustelle = objekt
    ? (objekt.baustelle || (!sid && !objekt.id ? objekt.name : ""))
    : "";
  // 01.10.2026 · S2 — LA PHRASE SUIT L'ÉTAT, QUAND LA RÈGLE EN A DÉCLARÉ UNE.
  // Une règle sans `textJeStand` (les vingt et une d'avant) n'est pas touchée :
  // `variante` vaut `null` et les deux phrases restent celles de la règle.
  const variante = (r.textJeStand && objekt && objekt.stand
    && r.textJeStand[objekt.stand]) || null;
  return {
    id: entscheidungId(r.regel, schluessel),
    regel: r.regel,
    schwere: nichtGemessen ? "info" : r.schwere,
    ic: r.ic,
    impakt: impaktVon(r),
    // LE NOMBRE ET LE NOM NE RENTRENT PAS DANS LA PHRASE. La maison l'a écrit
    // en toutes lettres le 05.09 (S74, TeamleiterBereich) : « un nom de
    // chantier ne se traduit pas et n'a rien à faire dans une clé de
    // dictionnaire ». Le nombre non plus : « 3 Schicht(en) nicht bestätigt »
    // ne trouve aucune clé, et sort donc en allemand dans les cinq autres
    // langues. La phrase reste nue et traduisible ; `anzahl` et `objekte` la
    // complètent à l'écran. Le suffixe « nicht gemessen » passe par le
    // séparateur « — » que `tt()` sait déjà couper.
    text: nichtGemessen
      ? `${r.text} — ${NICHT_GEMESSEN}`
      : (einNameAn() ? lageText(r.regel, variante ? variante.text : r.text, !!variante) : variante ? variante.text : r.text),   // clé signale:ein_name_1223 : le nom du signal d'abord
    ursache: nichtGemessen
      ? "Die Quelle dieser Regel hat in diesem Durchlauf nicht geantwortet."
      : ((objekt && objekt.satz) || (variante ? variante.ursache : r.ursache)),
    besitzer: r.besitzer,
    baustelle: baustelle || null,
    sid: sid || null,
    tag: tag || null,
    wochentag: wochentag || null,
    beginn: beginn || null,
    // La date limite vient de l'objet quand il en porte une ; sinon le départ
    // de la Schicht fait foi (« départ proche »). Jamais une date calculée à
    // partir de rien.
    frist: (objekt && objekt.frist) || beginn || tag || null,
    // LA PREUVE SOURCE (F2) : la couche de la règle, le module qui l'a
    // produite, et l'auteur et l'heure UNIQUEMENT si l'objet les porte.
    beleg: {
      schicht: HERKUNFT_SCHICHTEN.includes(r.schicht) ? r.schicht : null,
      quelle: r.quellenGelesen || null,
      autor: (objekt && objekt.autor) || null,
      zeit: (objekt && objekt.zeit) || null,
    },
    ziel: r.ziel,
    anker: ENTSCHEIDUNG_ANKER[r.regel] || null,
    anzahl: nichtGemessen ? null : n,
    objekte: objekt ? [objekt.name].filter(Boolean) : [],
    person: (objekt && objekt.person) || null,
    grund: (objekt && objekt.grund) || null,
    // 01.10.2026 · S2 — L'ÉTAT ET LES OBJETS TOUCHÉS. `null` quand la source
    // ne les nomme pas : un compte sans ses noms est un compte muet, et une
    // liste vide dirait « rien n'est touché ».
    stand: (objekt && objekt.stand) || null,
    betroffen: (objekt && objekt.betroffen) || null,
    nichtGemessen: !!nichtGemessen, ...(objekt && Array.isArray(objekt.fuer) ? { fuer: objekt.fuer } : null), ...(objekt && objekt.medizinisch ? { medizinisch: true } : objekt && objekt.typUnbekannt ? { typUnbekannt: true } : null),   // SMART CH7
  };
}

// ------------------------------------------------------------
//  LA FILE, POUR TOUT LE MONDE.
// ------------------------------------------------------------
/** La file BRUTE : tous les faits produits par les quinze règles, AVANT que
 *  les décisions nommées n'en ferment. `entscheidungAbgleich` en a besoin
 *  telle quelle — sinon une règle dont l'unique entrée « nicht gemessen » a
 *  été fermée par une décision passerait pour une règle qui a répondu, et ses
 *  anciens faits se clôtureraient tout seuls. C'est précisément le tort que
 *  ce fichier ferme, et il ne rentre pas par la porte de service. */
function roheFile(welt) {
  const w = welt && typeof welt === "object" ? welt : {};
  const out = [];

  for (const r of regelnMitSchalter()) {   // SMART CH7 : la table d'avant, + les règles dont l'interrupteur est « an »
    // La première source qui a répondu gagne : la forme NOMMÉE passe devant
    // le simple compte, parce qu'elle sait dire de quelle Schicht il s'agit.
    let gelesen = { art: "stumm" };
    let quelleName = null;
    for (const q of r.quellen) {
      const l = quelleLesen(w[q]);
      if (l.art !== "stumm") { gelesen = l; quelleName = q; break; }
    }
    const regelMitQuelle = { ...r, quellenGelesen: quelleName || r.quellen[0] };

    if (gelesen.art === "stumm") { if (r.nurWennGefragt && r.quellen.every((q) => w[q] === undefined)) continue;   // SMART CH7 : source pas demandée ici → la règle se tait ; `null` → « nicht gemessen »
      out.push(eintrag(regelMitQuelle, {
        schluessel: SCHLUESSEL_GESAMT, o: null, n: null, nichtGemessen: true,
      }));
      continue;
    }

    if (gelesen.art === "zahl") {
      if (gelesen.zahl > 0) {
        out.push(eintrag(regelMitQuelle, {
          schluessel: SCHLUESSEL_GESAMT, o: null, n: gelesen.zahl,
        }));
      }
      continue;
    }

    // Une liste : un fait par objet nommé. Les objets illisibles (ni nom, ni
    // sid, ni id) ne disparaissent pas — ils rejoignent un fait d'ensemble
    // qui dit combien ils sont, plutôt que de mentir par omission.
    const gelesene = gelesen.liste.map(objektLesen).filter(Boolean);
    const gesehen = new Set();
    let namenlos = 0;
    for (const o of gelesene) {
      const s = objektSchluessel(o);
      if (!s) { namenlos++; continue; }
      // Cinq jours sans LN sur la même Baustelle, c'est UN fait : la même
      // leçon que `eskalationsNamen` (S74), et elle vaut pour l'identité.
      if (gesehen.has(s)) continue;
      gesehen.add(s);
      out.push(eintrag(regelMitQuelle, { schluessel: s, o, n: o.zaehlt || 1 }));
    }
    if (namenlos > 0) {
      out.push(eintrag(regelMitQuelle, {
        schluessel: SCHLUESSEL_GESAMT, o: null, n: namenlos,
      }));
    }
  }
  return out;
}

/** « Kritisch » passe toujours avant « Offen » (COORD, 24.12.2026), partout où la liste commune sert ; à l'intérieur de chacun, l'ordre d'urgence (`rang`) reste. */
export const kritischZuerst = (a, b) => (b.schwere === "rot") - (a.schwere === "rot");

/** Toute la file, tous profils confondus, triée par urgence réelle.
 *  `welt` est INERTE : aucune de ses sections n'a de valeur par défaut, et
 *  une section absente vaut « nicht gemessen », jamais zéro. */
export function entscheidungen(welt) {
  const w = welt && typeof welt === "object" ? welt : {};
  const jetzt = w.jetzt ?? null;

  // Les décisions NOMMÉES ferment leur entrée — et rien d'autre ne la ferme.
  const akten = aktenIndex(w.akten);

  return roheFile(w)
    .filter((e) => !akteSchliesst(akten, e, jetzt))
    .map((e) => ({ ...e, rang: entscheidungRang(e, jetzt) }))
    .sort((a, b) => kritischZuerst(a, b) || (b.rang - a.rang)
      || (ENTSCHEIDUNG_SCHWERE.indexOf(a.schwere) - ENTSCHEIDUNG_SCHWERE.indexOf(b.schwere))
      || a.id.localeCompare(b.id));
}

/** Le registre des décisions nommées, indexé. Une entrée sans identifiant ou
 *  sans motif N'EST PAS une décision : fermer sur un motif vide serait la
 *  même faute qu'un refus muet (09.08). */
function aktenIndex(akten) {
  const m = new Map();
  if (!Array.isArray(akten)) return m;
  for (const a of akten) {
    if (!a || typeof a !== "object") continue;
    const id = text(a.id);
    const grund = text(a.grund);
    if (!id || !grund) continue;
    m.set(id, { id, grund, wer: text(a.wer) || null, zeit: text(a.zeit) || null });
  }
  return m;
}
export { aktenIndex as entscheidungsAktenIndex }; const wocheVon = (x) => { const t = berlinTag(x); return t ? Math.floor((Date.parse(`${t}T00:00:00Z`) / 864e5 + 3) / 7) : null; }; function akteSchliesst(akten, e, jetzt) { const a = akten.get(e.id); if (!a) return false; const k = e.id.slice(e.id.indexOf(":") + 1); if (e.sid || (k !== SCHLUESSEL_GESAMT && k !== norm(e.baustelle))) return true; const wa = wocheVon(a.zeit), wj = jetzt == null ? null : wocheVon(jetzt); return wa == null || wj == null || wa === wj; }   // A3-lib-06 (13.11) — UNE DÉCISION FERME LE FAIT TEL QU'IL ÉTAIT. Un fait qui a son identité (sid, identifiant propre) reste fermé par son akte. Un fait D'ENSEMBLE (`gesamt`) ou nommé par son chantier (`ln_fehlt:<chantier>`, sans sid) revient chaque semaine : son akte ne le ferme que la semaine (lundi, jour de Berlin) de la décision. Heure inconnue (akte ou monde) = comme avant, l'akte ferme.

// ------------------------------------------------------------
//  LA FILE D'UN PROFIL.
//
//  LA MATRICE DES DROITS N'EST PAS RÉÉCRITE ICI. Un profil voit une entrée
//  s'il peut ATTEINDRE l'écran propriétaire (`ansichtenVon`, roles.js) — la
//  même porte que le bouton « Öffnen » du radar teste déjà
//  (`istErreichbar(e.ziel)`). Un second tableau de droits aurait divergé du
//  premier au premier correctif ; c'est exactement ce que `KOORD_ROLLEN` a
//  coûté à cette maison.
// ------------------------------------------------------------
/** Le `ziel` de cette règle POUR CE PROFIL (les rapports ne se lisent pas au
 *  même endroit selon le rôle). L'identifiant du fait, lui, ne bouge pas. */
export function zielFuer(regel, profil) {
  const r = regelVon(regel);
  if (!r) return null;
  if (r.zielJeProfil) return r.zielJeProfil[text(profil)] || r.ziel;
  return r.ziel;
}

/** P030-3 — ce profil porte-t-il le droit que la règle exige ? Sans `nurRecht`,
 *  ou Schalter AUS : oui, comme avant. */
function regelDarf(r, p, ein) {
  if (r && r.werKann && werKannAn()) return r.werKann.some((x) => rechtOderStandard(x, p, r.werKannFuer));   // C2-ROLLEN16
  if (!ein || !r || !r.nurRecht) return true;
  return rechtOderStandard(r.nurRecht, p, r.nurFuer);
}

export function entscheidungenFuer(profil, welt, nurRechtEin = nurRechtAn()) {
  if (zustandAn()) return entscheidungenMitZustand(profil, welt, nurRechtEin);   // Z1 (13.12) étape 2 : AUS → la fonction d'hier, à l'octet
  return entscheidungenFuerLokal(profil, welt, nurRechtEin);
}

/** Z1 · ÉTAPE 2 (13.12.2026) — UN SEUL ÉTAT (clé zwilling:ein_zustand_1213). La file locale d'hier (étape 1 comprise),
 *  publiée au serveur pour ce qui a été MESURÉ, puis complétée par la file du serveur (Kompass des autres postes, Netz,
 *  assistants, événements) : Kompass, Lage, bande et pastilles lisent la même. Un fait déjà présent n'entre pas deux fois. */
const ZUSTAND_GESEHEN = new WeakSet(), SCHIRM_WELT = new WeakSet(); let SCHALE = null;
/** S5-LAGE 24.12 — DAS MENÜ MISST, EIN BILDSCHIRM ERGÄNZT NUR. Gemessen (ABNAHME-2) : auf /koord wich der Knopf J 10 bis 40 s vom Radar ab, denn der
 *  Bildschirm meldete seine eigene, kleinere Messung (« LN fehlt » 3 statt 7) und der Server schloss den Rest für alle. Die Welt eines Bildschirms trägt
 *  dieses Zeichen : zu einer Regel, die das Menü misst, sagt sie dem Server nichts ; sie bringt nur, was das Menü nicht misst (überfällige Aufgaben). */
export const weltDesSchirms = (w, stand) => { void stand;   // « stand » : kommt die Datei des Servers neu, entsteht eine neue Welt und der Bildschirm rechnet neu, wie der Knopf J
  if (w && typeof w === "object") SCHIRM_WELT.add(w); return w; };
export function messungErgaenzt(menue, eigene) {
  if (!menue || !eigene) return null;
  const da = new Set(menue.gemessen);
  return { gemessen: [...menue.gemessen, ...eigene.gemessen.filter((r) => !da.has(r))], fakten: [...menue.fakten, ...eigene.fakten.filter((f) => !da.has(f.regel))] };
}
function entscheidungenMitZustand(profil, welt, nurRechtEin) {
  const p = text(profil);
  const lokal = entscheidungenFuerLokal(profil, welt, nurRechtEin);
  if (!istProfil(p)) return lokal;
  if (welt && typeof welt === "object" && !ZUSTAND_GESEHEN.has(welt)) {   // un même monde n'est mesuré qu'une fois
    ZUSTAND_GESEHEN.add(welt);
    const memo = new Map();
    const inhaber = (c) => { if (!memo.has(c)) memo.set(c, zustandInhaber(c)); return memo.get(c); };
    try { const zm = weltZumMelden(welt); let m = messungAus(entscheidungen(zm), zm, regelnMitSchalter(), quelleLesen, inhaber); if (SCHIRM_WELT.has(welt)) m = messungErgaenzt(SCHALE, m); else SCHALE = m; if (m) zustandBeobachten(m); else ZUSTAND_GESEHEN.delete(welt); } catch { /* la publication ne casse jamais la file */ }
  }
  if (q2An()) { const nur = zustandNurServer(p, new Set(ansichtenVon(p))); if (nur) return nur; }   // Z1 Q2 ligne 140 : la file du serveur seule (pas lue → celle d'hier)
  return zustandMischen(p, lokal, new Set(ansichtenVon(p)));
}
/** Les profils qui portent un fait de cette règle aujourd'hui : ceux qui atteignent son écran (la porte d'hier). */
function zustandInhaber(regel) {
  const r = regelVon(regel);
  return ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb",
    "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"].filter((q) => istProfil(q) && new Set(ansichtenVon(q)).has(zielFuer(regel, q)) && regelDarf(r, q, nurRechtAn()));
}

export { entscheidungenFuerLokal as entscheidungenFuerOhneVeroeffentlichung }; function entscheidungenFuerLokal(profil, welt, nurRechtEin = nurRechtAn(), alle = entscheidungen(welt)) {   // Z1 5b (13.12) : la file d'un profil SANS publication au serveur — l'aperçu d'impact compare un monde SUPPOSÉ, jamais mesuré
  const p = text(profil);
  return verteilt(p, alle, nurRechtEin);   // 24.12 (C4) : `alle` — la file du monde déjà calculée ; l'aperçu la passe à chaque profil au lieu de la refaire dix-sept fois
}
/** Ce qui, parmi ces faits, va à ce profil (le même chemin pour la file et pour `regelnVerdeckt`). */
function verteilt(p, alle, nurRechtEin) {
  if (!istProfil(p)) return [];
  const erreichbar = new Set(ansichtenVon(p));
  const kat = katalogVerteilung();   // Z1 (13.12) : clé zwilling:katalog_verteilung_1213 — AUS ou rien lu : null, le chemin d'hier à l'octet
  const meine = alle.filter((e) => pflegt(e, p, empfangsProfile(p).slice(1)));   // MA-2 23.12 : wer die Sache nicht pflegen kann, bekommt sie nicht (regelPflege.js)
  if (kat) return entscheidungenNachKatalog(p, meine, erreichbar, nurRechtEin, kat);
  return meine
    .map((e) => {
      const ziel = zielFuer(e.regel, p);
      return ziel === e.ziel ? e : { ...e, ziel };
    })
    .filter((e) => erreichbar.has(e.ziel) && regelDarf(regelVon(e.regel), p, nurRechtEin) && (!Array.isArray(e.fuer) || e.fuer.includes(p)));   // SMART CH7 : un fait nommé `fuer` ne va qu'à ces profils
}

/** Les règles d'un Besitzer dont les faits n'arrivent JAMAIS chez ce profil (droit ou écran manquant). Josan s'en sert pour ne pas dire « nichts » à qui ne peut pas voir. Pure, aucun droit changé. */
export function regelnVerdeckt(profil, besitzer, nurRechtEin = nurRechtAn()) {
  const p = text(profil);
  return regelnMitSchalter().filter((r) => r.besitzer === besitzer && !verteilt(p, [{ regel: r.regel, ziel: r.ziel }], nurRechtEin).length).map((r) => r.regel);
}

/** Z1 · ÉTAPE 1 (13.12.2026) — LA FILE QUAND LE CATALOGUE DISTRIBUE (clé AN, état lu).
 *  Un fait va à ce profil (1) par le chemin d'hier, inchangé ; (2) EN PLUS quand le catalogue (KATALOG-1213) le nomme
 *  pour cette règle ; (3) EN PLUS quand il remplace aujourd'hui un profil absent qui le reçoit (Vertretung). Rien n'est
 *  retiré à personne (retrait = étape 8, avec l'accord de la propriétaire). Les droits restent ceux du profil réel
 *  (regelDarf sur `p`), un fait nommé pour des profils précis (`fuer`) le reste. Un fait reçu par le catalogue dont
 *  l'écran n'est pas dans le menu du profil se range dans sa Lage (`zwillingVia` dit par où il est venu). */
const ZWILLING_HEIM = "lage";
/** Faits de paie et d'absence d'une personne : le catalogue ne les ouvre JAMAIS au-delà de l'écran d'origine (règle de la
 *  propriétaire : aucune donnée de paie individuelle ailleurs). Ils ne vont qu'à qui atteint déjà leur écran. */
export const ZWILLING_GESCHUETZT = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen"]);
function entscheidungenNachKatalog(p, alle, erreichbar, nurRechtEin, kat) {
  const empf = empfangsProfile(p, kat);
  const vertretene = empf.slice(1);
  const heim = erreichbar.has(ZWILLING_HEIM) ? ZWILLING_HEIM : null;
  const rueckbau = rueckbauAn();   // Z1 étape 8 : AN — le catalogue seul décide d'une règle qu'il décrit (AUS : le chemin d'hier reste, en plus)
  const out = [];
  for (const e of alle) {
    const r = regelVon(e.regel);
    const fuerOk = (q) => !Array.isArray(e.fuer) || e.fuer.includes(q);
    const zielP = zielFuer(e.regel, p);
    const altWeg = !rueckbau || ZWILLING_GESCHUETZT.includes(r && r.regel) || katalogProfileFuerRegel(e.regel, kat) === null;
    if (altWeg && erreichbar.has(zielP) && regelDarf(r, p, nurRechtEin) && fuerOk(p)) {   // (1) le chemin d'hier
      out.push(zielP === e.ziel ? e : { ...e, ziel: zielP });
      continue;
    }
    if (!regelDarf(r, p, nurRechtEin)) continue;   // les droits de la personne réelle
    if (ZWILLING_GESCHUETZT.includes(r && r.regel)) continue;   // paie, absence : jamais hors de l'écran d'origine
    const liste = katalogProfileFuerRegel(e.regel, kat) || [];
    const viaKatalog = empf.some((q) => liste.includes(q) && fuerOk(q));
    const viaVertretung = !viaKatalog && vertretene.some((q) => new Set(ansichtenVon(q)).has(zielFuer(e.regel, q)) && fuerOk(q));
    if (!viaKatalog && !viaVertretung) continue;
    const ziel = erreichbar.has(zielP) ? zielP : heim;
    if (!ziel) continue;
    out.push({ ...e, ziel, zwillingVia: viaKatalog ? "katalog" : "vertretung" });
  }
  return out;
}

/** R3.4 · 28.10.2026 (perf boot) — ce profil lit-il au moins UNE de ces
 *  sources ? Vrai si une règle qui la lit vise un écran que le profil ATTEINT
 *  (la même porte que `entscheidungenFuer`). Sert à ne pas tirer au
 *  démarrage une source que la file de ce profil jetterait (le catalogue des
 *  documents pour le Postfach LN : 8 Mo au boot-bank). */
export function brauchtQuelle(profil, quellen, nurRechtEin = nurRechtAn()) {
  const p = text(profil);
  if (!istProfil(p)) return false;
  const gesucht = new Set(Array.isArray(quellen) ? quellen : []);
  const erreichbar = new Set(ansichtenVon(p));
  const kat = katalogVerteilung();   // Z1 (13.12) : AN — une source que le catalogue ou une Vertretung rend utile à ce profil se tire aussi ; AUS : la ligne d'hier
  if (kat) {
    const empf = empfangsProfile(p, kat);
    if (ENTSCHEIDUNG_REGELN.some((r) => r.quellen.some((q) => gesucht.has(q)) && regelDarf(r, p, nurRechtEin) && !ZWILLING_GESCHUETZT.includes(r.regel)
      && (empf.some((q) => (katalogProfileFuerRegel(r.regel, kat) || []).includes(q))
        || empf.slice(1).some((q) => new Set(ansichtenVon(q)).has(zielFuer(r.regel, q)))))) return true;
  }
  return ENTSCHEIDUNG_REGELN.some((r) => r.quellen.some((q) => gesucht.has(q)) && erreichbar.has(zielFuer(r.regel, p)) && regelDarf(r, p, nurRechtEin));
}

// ------------------------------------------------------------
//  LES COMPTEURS DE MENU (section 4A, règle 1 : « un seul chiffre, une seule
//  source »).
//
//  `null` N'EST PAS ZÉRO. Quand TOUTES les sources qui alimentent un module
//  sont muettes, le compteur vaut `null` et l'écran écrit « — », jamais « 0 ».
//  Quand une partie seulement est muette, le chiffre dit ce qu'on sait et
//  `zaehlerUnvollstaendig` nomme les modules dont le chiffre est incomplet :
//  un compteur juste à moitié se dit, il ne se tait pas.
// ------------------------------------------------------------
export function zaehlerFuerMenue(profil, welt, { abStichtag = false } = {}) {
  const liste = entscheidungenFuer(profil, welt).filter(mitPastille);   // TB C2 : une règle `pastille: false` (C2_REGELN) ne compte jamais au menu
  const zahl = new Map();
  const stumm = new Map();
  for (const e of liste) {
    if (e.nichtGemessen) { stumm.set(e.ziel, (stumm.get(e.ziel) || 0) + 1); continue; } if (abStichtag && vorStichtag(e.tag || e.frist)) continue;   // 04.11. (Inhaber, « commencer à zéro ») : ein Fall von vor dem 01.11. zählt in der Pastille nicht mehr — er bleibt im Modul sichtbar
    // 01.10.2026 · Wortlaut 294 · Proprietaire : « les notifications sur les menus ne fonctionnent
    // plus ». LA PASTILLE COMPTE DES CAS, PAS DES LIGNES. Une source qui ne
    // rend qu'un compte (`bestaetigungOffen: 7`) fait UNE entrée qui porte
    // `anzahl: 7` ; compter les entrées écrivait « 1 » sur un menu qui avait
    // sept Schichten à confirmer. Une entrée nommée porte `anzahl: 1`.
    const n = Number.isFinite(e.anzahl) && e.anzahl > 0 ? e.anzahl : 1;
    zahl.set(e.ziel, (zahl.get(e.ziel) || 0) + n);
  }
  const out = {};
  for (const [ziel, n] of zahl) out[ziel] = n;
  for (const [ziel] of stumm) if (!(ziel in out)) out[ziel] = null;
  return out;
}

/** Les modules dont le chiffre est vrai mais INCOMPLET — au moins une source
 *  muette derrière un compteur qui affiche pourtant un nombre. */
export function zaehlerUnvollstaendig(profil, welt) {
  const liste = entscheidungenFuer(profil, welt).filter(mitPastille);   // TB C2 : idem
  const mitZahl = new Set(liste.filter((e) => !e.nichtGemessen).map((e) => e.ziel));
  const mitStumm = new Set(liste.filter((e) => e.nichtGemessen).map((e) => e.ziel));
  return [...mitStumm].filter((z) => mitZahl.has(z)).sort();
}

// ------------------------------------------------------------
//  L'ACCUSÉ DE PRISE EN CHARGE ET LA DÉLÉGATION — PAR LA TÂCHE EXISTANTE.
//
//  F6 : « l'objet tâche existant, ses neuf états et ses gardes RESTENT ». Ce
//  fichier n'écrit donc pas une seconde mécanique de suivi : il rend le
//  BROUILLON d'une tâche, que la porte du module todo valide et enregistre
//  comme n'importe quelle autre (`todoFehler` la juge).
//
//  UNE ENTRÉE, UNE TÂCHE. Le lien est l'identifiant du fait (`refId`) : deux
//  clics sur « übernehmen » ne font pas deux tâches, parce que
//  `aufgabeZurEntscheidung` retrouve la première par ce même identifiant.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_REF_TABELLE = "entscheidungen";

export function uebernahmeAufgabe(e, wer) {
  const x = e || {};
  const r = regelVon(x.regel);
  if (!r || !text(x.id)) return null;
  return {
    titel: text(x.text),
    beschreibung: text(x.ursache),
    besitzerRolle: r.besitzer,
    zugewiesenVon: text(wer) || null,
    quelle: "zugewiesen",
    prioritaet: x.schwere === "rot" ? "kritisch" : "wichtig",
    status: "zugewiesen",
    // La Frist de la tâche est celle du FAIT : la file et le calendrier ne
    // peuvent pas porter deux dates pour la même urgence.
    deadline: x.frist || null,
    refTabelle: ENTSCHEIDUNG_REF_TABELLE,
    refId: x.id,
    // LA CLEF D'APPEL EST L'IDENTIFIANT DU FAIT. `todoSpeichern` refuse déjà
    // deux naissances sous la même `clientRequestId` (Gate Sweep ⑦, 23.09) :
    // en lui donnant l'id du fait, « une entrée, une tâche » cesse d'être une
    // politesse de l'écran et devient une garantie de la PORTE — deux clics,
    // deux onglets, deux profils rendent la même tâche.
    clientRequestId: x.id,
    baustelle: x.baustelle || null,
    sid: x.sid || null,
  };
}

/** La tâche déjà liée à cette entrée, s'il y en a une. Une seule, jamais
 *  deux : la recette de D1 l'exige mot pour mot. */
export function aufgabeZurEntscheidung(todos, id) {
  if (!Array.isArray(todos)) return null;
  const ziel = text(id);
  if (!ziel) return null;
  for (const t of todos) {
    if (!t || typeof t !== "object") continue;
    if (text(t.refTabelle) === ENTSCHEIDUNG_REF_TABELLE && text(t.refId) === ziel) return t;
  }
  return null;
}

// ------------------------------------------------------------
//  LA FERMETURE — PAR LE FAIT MESURÉ, OU PAR UNE DÉCISION NOMMÉE.
// ------------------------------------------------------------
export const ABSCHLUSS = Object.freeze({
  OFFEN: "offen",          // le fait est toujours produit
  ERLEDIGT: "erledigt",    // le fait a disparu ET sa source a répondu
  ENTSCHIEDEN: "entschieden", // une décision nommée l'a fermé
  UNKLAR: "unklar",        // le fait a disparu, mais la source est muette
});

/** L'état de chaque identifiant déjà connu, face au monde d'aujourd'hui.
 *  C'est LA fonction qui empêche l'auto-clôture : un fait absent d'une file
 *  dont la source n'a pas répondu reste `unklar`, donc ouvert. */
export function entscheidungAbgleich(vorherIds, welt) {
  const ids = Array.isArray(vorherIds) ? vorherIds.map(text).filter(Boolean) : [];
  const roh = roheFile(welt);
  const akten = aktenIndex(welt && welt.akten);
  const offen = new Set(roh.filter((e) => !akteSchliesst(akten, e, welt && welt.jetzt != null ? welt.jetzt : null)).map((e) => e.id));   // A3-lib-06 : la même règle que la file
  // Quelles règles ont répondu ce tour-ci ? Une règle est « muette » quand sa
  // seule entrée est un « nicht gemessen ». On lit la file BRUTE : une
  // décision nommée sur l'entrée « nicht gemessen » ne rend pas la source
  // bavarde pour autant.
  const stumm = new Set(roh.filter((e) => e.nichtGemessen).map((e) => e.regel));

  const out = {};
  for (const id of ids) {
    if (akten.has(id) && !offen.has(id)) { out[id] = ABSCHLUSS.ENTSCHIEDEN; continue; }
    if (offen.has(id)) { out[id] = ABSCHLUSS.OFFEN; continue; }
    const regel = id.split(":")[0];
    out[id] = stumm.has(regel) || !regelVon(regel) ? ABSCHLUSS.UNKLAR : ABSCHLUSS.ERLEDIGT;
  }
  return out;
}

// ------------------------------------------------------------
//  LES TROIS CODES D'ACTION DU JOURNAL.
//
//  Ils sont ÉMIS par l'écran (`Entscheidungsfeld.jsx`), en clair, pour que le
//  balayage de K-1676 les voie ; ils sont NOMMÉS ici pour que l'écran et le
//  banc citent la même chaîne. Leur libellé allemand et leurs cinq langues
//  vivent là où vivent tous les autres : `verlauf/aktionen.js` et
//  `i18n.auto.js`.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_AKTIONEN = Object.freeze({
  UEBERNOMMEN: "entscheidung_uebernommen",
  DELEGIERT: "entscheidung_delegiert",
  GESCHLOSSEN: "entscheidung_geschlossen",
});

// ------------------------------------------------------------
//  SMART CH7 · 12.11.2026 — LES RÈGLES PORTÉES PAR UN INTERRUPTEUR.
//  (docs/PLAN-SMART-1112.md CH7 ; code neuf EN FIN de fichier : les lignes
//  au-dessus sont citées par numéro.)
//  Hors de `ENTSCHEIDUNG_REGELN` : interrupteur AUS (aucune entrée), la file
//  est celle d'avant, au bit près. `nurWennGefragt` : la source n'est livrée
//  que par l'écran qui la lit (la Lage) ; ailleurs elle est `undefined` et la
//  règle se tait au lieu d'écrire « nicht gemessen » partout.
//  Interrupteur : read_from["smart.kette_kompass"] = "an" (docs/schalter/smart-kette-kompass.md).
// ------------------------------------------------------------
export const KETTE_KOMPASS_SCHALTER = "smart.kette_kompass";
export const NK_BEWERTUNG_OFFEN_SCHALTER = "qm:nk_bewertung_offen";   // P84 (T41)
export const SCHALTER_REGELN = Object.freeze([
  {
    // « Chaque étape d'une Kette nourrit le Kompass de son responsable »
    // (concept V5 §3 ligne 6). Producteur : `kettenSchritteWartend`
    // (lib/ketten/ketteKompass.js) ; un fait par chaîne, au seul profil qui
    // doit agir (`fuer`), fermé quand l'étape est faite.
    regel: "kette_schritt_wartet", herkunft: "smart-ch7",
    schalter: KETTE_KOMPASS_SCHALTER, nurWennGefragt: true,
    quellen: ["ketteSchritteWartend"],
    schwere: "orange", ic: "🔗", impakt: "termin", schicht: "plan",
    ziel: "lage", besitzer: "einsatzleiter",
    text: "Kette wartet auf dich",
    abschluss: "Der Schritt ist erledigt und seine angekündigte Bedingung ist erfüllt: die Kette geht zum nächsten Schritt.",
    ursache: "Ein Schritt dieser Kette ist an der Reihe und wartet auf dich.",
    textJeStand: {
      freigabe: {
        text: "Kette wartet auf dein Ja",
        ursache: "Der nächste Schritt dieser Kette wartet auf deine Zustimmung. Ohne Ja geht die Kette nicht weiter.",
      },
      antwort: {
        text: "Kette wartet auf deine Antwort",
        ursache: "Die Kette hat dir eine Aufgabe gestellt. Sie geht weiter, sobald deine Aufgabe erledigt ist.",
      }, zusage: { text: "Der Ersatz hat noch nicht zugesagt", ursache: "Die Kette wartet auf die Zusage der Person, die einspringt." }, steht: { text: "Eine Kette steht: Aufgabe blockiert", ursache: "Die Abteilung kann ihre Aufgabe nicht erledigen. Der Grund steht dabei." }, aufgabe_fehlt: { text: "Eine Kette steht: ihre Aufgabe fehlt", ursache: "Die Aufgabe wurde gelöscht oder storniert. Ohne sie geht die Kette nicht weiter." }, fehler: { text: "Ein Schritt einer Kette ging nicht", ursache: "Der Schritt wurde versucht und nicht gemacht. Er lässt sich wiederholen." }, vorbei: { text: "Eine Ersatz-Kette ist nicht geschlossen", ursache: "Die Schicht ist vorbei, und nicht alle Schritte sind gemacht." },
    },
  },
  // P84 (T41) · QCM E4 (Inhaber, 30.10.2026) : la liste de travail du QM pour les écarts neufs (Audit 24-5).
  // Derrière read_from["qm:nk_bewertung_offen"] = "an" (docs/schalter/qm-nk-bewertung-offen.md) ; AUS = la file d'avant.
  { regel: "nk_bewertung_offen", herkunft: "lücke", schalter: NK_BEWERTUNG_OFFEN_SCHALTER, abschluss: "Die Abweichung ist bewertet.", quellen: ["nkBewertungOffen"], schwere: "orange", ic: "🆕", impakt: "sicherheit", schicht: "befund", ziel: "abweichungen", besitzer: "qm", text: "Neue Abweichung — bewerten", ursache: "Eine Abweichung ist erfasst und noch nicht bewertet ; ohne Bewertung beginnen weder Sofortmaßnahme noch Ursachenanalyse." },
]);

/** Les règles actives : la table d'avant, plus celles dont l'interrupteur est
 *  « an ». Interrupteur illisible = AUS. */
function regelnMitSchalter() {
  let karte = {};
  try { karte = readFromKarte() || {}; } catch { karte = {}; }
  const an = [...SCHALTER_REGELN, ...C2_REGELN, ...N3_REGELN, ...Q2_REGELN, ...ZB_LN_REGELN].filter((r) => karte[r.schalter] === "an" || (r.auchSchalter && karte[r.auchSchalter] === "an"));   // TB C2 (26.11) : + les règles neuves, chacune sous SA clé ; Z1 N3 (13.12) : + N3_REGELN, et `auchSchalter` (une 2e clé qui allume la règle)
  return an.length ? [...ENTSCHEIDUNG_REGELN, ...an] : ENTSCHEIDUNG_REGELN;
}

/** Une règle à interrupteur par son code (connue même AUS : rien ne la produit alors). */
function schalterRegelVon(code) {
  const c = String(code || "");
  return SCHALTER_REGELN.find((r) => r.regel === c) || C2_REGELN.find((r) => r.regel === c) || N3_REGELN.find((r) => r.regel === c) || Q2_REGELN.find((r) => r.regel === c) || ZB_LN_REGELN.find((r) => r.regel === c) || null;   // Z1 N3 (13.12) ; Z1 Q2 6.K2
}

/** Un interrupteur SMART lu sur la carte read_from : « an » seulement ; carte
 *  illisible = AUS. Exporté pour lage.js (qui n'importe pas backendFlag.js
 *  lui-même : la carte temps réel statique reste celle d'avant). */
export function smartSchalterAn(name) {
  try { return (readFromKarte() || {})[name] === "an"; } catch { return false; }
}

// ------------------------------------------------------------
//  TB C2 · 26.11.2026 — LES RÈGLES NEUVES DU CONCEPT TAGESBERICHT v7 (§4 « C », axe T2 §4.3).
//  Six familles de faits que la maison produisait HORS de la file (T2 §1.3 B) entrent dans la file, chacune derrière
//  SA clé read_from (absente = AUS : aucune entrée, la file d'avant au bit près ; fiches docs/schalter/entscheidungen-*.md).
//  · `nurWennGefragt` : la source n'est livrée que par `useC2Quellen` (src/hooks/useC2Quellen.js) quand la clé est AN ;
//    ailleurs elle est `undefined` et la règle se tait (jamais un « nicht gemessen » partout).
//  · `pastille: false` : concept v7 §4 C « zéro cloche, zéro pastille neuve » — ces faits ne comptent jamais au menu
//    (zaehlerFuerMenue / zaehlerUnvollstaendig) ; ils vivent dans la file (Entscheidungsfeld, Kompass, Wochenvorrat).
//  · Aucune règle de paie (liste fermée P3 de tagesbericht/vorrat.js, banc c2-regeln.test.js).
//  · `anforderung_ueberfaellig_<fluss>` : UNE famille (T2 §4.3), une clé, un code par flux de ANFORDERUNG_TYPEN.
// ------------------------------------------------------------
export const C2_SCHALTER = Object.freeze({
  anforderung_ueberfaellig: "entscheidungen:anforderung_ueberfaellig",
  tausch_offen: "entscheidungen:tausch_offen",
  lv_alarm: "entscheidungen:lv_alarm",
  bestand_niedrig: "entscheidungen:bestand_niedrig",
  fahrzeug_bedarf: "entscheidungen:fahrzeug_bedarf",
  rechnung_fehlt: "entscheidungen:rechnung_fehlt",
});
/** Les flux d'une Anforderung (`fluss` de ANFORDERUNG_TYPEN) → source de la file et rôle propriétaire. */
export const C2_ANFORDERUNG_FLUSS = Object.freeze({
  bestaetigung: Object.freeze({ quelle: "anforderungUeberfaelligBestaetigung", besitzer: "einsatzleiter" }),
  ln: Object.freeze({ quelle: "anforderungUeberfaelligLn", besitzer: "lnb" }),
  kraftstoff: Object.freeze({ quelle: "anforderungUeberfaelligKraftstoff", besitzer: "kraftstoff" }),
  verfuegbarkeit: Object.freeze({ quelle: "anforderungUeberfaelligVerfuegbarkeit", besitzer: "teamleiter" }),
  anschlaege: Object.freeze({ quelle: "anforderungUeberfaelligAnschlaege", besitzer: "teamleiter" }),
  checkliste: Object.freeze({ quelle: "anforderungUeberfaelligCheckliste", besitzer: "teamleiter" }),
});
const c2 = (r) => Object.freeze({ herkunft: "tb-c2", nurWennGefragt: true, pastille: false, ...r });
export const C2_REGELN = Object.freeze([
  ...Object.entries(C2_ANFORDERUNG_FLUSS).map(([fluss, x]) => c2({
    regel: `anforderung_ueberfaellig_${fluss}`, schalter: C2_SCHALTER.anforderung_ueberfaellig, quellen: [x.quelle],
    schwere: "orange", ic: "📨", impakt: "termin", schicht: "beleg", ziel: "showroom", besitzer: x.besitzer,
    text: "Anforderung überfällig",
    abschluss: "Alle Empfänger haben geantwortet, oder die Anforderung ist zurückgezogen.",
    ursache: "Die Frist einer Anforderung an Mitarbeiter ist verstrichen, und noch nicht alle haben geantwortet.",
  })),
  c2({ regel: "tausch_offen", schalter: C2_SCHALTER.tausch_offen, quellen: ["tauschOffen"],
    schwere: "orange", ic: "🔁", impakt: "termin", schicht: "beleg", ziel: "antr", besitzer: "einsatzleiter",
    text: "Schichttausch wartet auf Entscheidung", abschluss: "Der Tauschantrag ist entschieden.",
    ursache: "Ein Antrag auf Schichttausch ist eingereicht und noch nicht entschieden." }),
  c2({ regel: "lv_alarm", schalter: C2_SCHALTER.lv_alarm, quellen: ["lvAlarm"],
    schwere: "orange", ic: "📉", impakt: "geld", schicht: "befund", ziel: "projekte", besitzer: "projektmanager",
    text: "LV-Budget fast ausgeschöpft — Nachtrag prüfen", abschluss: "Das Los ist wieder im Rahmen (Nachtrag genehmigt).",
    ursache: "Ein Los oder ein Projekt hat höchstens ein Viertel seines Solls übrig oder ist ausgeschöpft." }),
  c2({ regel: "bestand_niedrig", schalter: C2_SCHALTER.bestand_niedrig, quellen: ["bestandNiedrig"],
    schwere: "orange", ic: "📦", impakt: "termin", schicht: "befund", ziel: "material", besitzer: "material",
    text: "Bestand unter Mindestmenge — nachbestellen", abschluss: "Der Bestand liegt wieder auf oder über der Mindestmenge.",
    ursache: "Der Lagerbestand eines Artikels liegt unter seiner Mindestmenge." }),
  c2({ regel: "fahrzeug_bedarf", schalter: C2_SCHALTER.fahrzeug_bedarf, quellen: ["fahrzeugBedarf"],
    schwere: "orange", ic: "🚐", impakt: "termin", schicht: "plan", ziel: "fzzuord", besitzer: "fuhrpark",
    text: "Fahrzeug benötigt", abschluss: "Für alle Tage ist ein passendes Fahrzeug zugeordnet, oder der Auto-Bedarf ist entfernt.",
    ursache: "Für einen Einsatz mit Auto-Bedarf im Plan ist kein passendes Fahrzeug zugeordnet." }),
  c2({ regel: "rechnung_fehlt", schalter: C2_SCHALTER.rechnung_fehlt, quellen: ["rechnungFehlt"], auchSchalter: "business:rechnung_fehlt_alle_wochen_1213", pastilleSchalter: "business:rechnung_fehlt_alle_wochen_1213",   // Z1 N3 HAUT 6 : la clé N3 allume la règle (toutes les semaines à LN accepté) ET la compte au menu
    schwere: "orange", ic: "🧾", impakt: "geld", schicht: "plan", ziel: "plan", besitzer: "lnb", werKann: ["schreiben.ln", "schreiben.erloes_zuordnung"], werKannFuer: ["master", "chefin", "einsatzleiter", "lnb", "statistiker"],
    textJeStand: { register_leer: { text: "Rechnungsregister ist leer", ursache: "In der App ist keine einzige Rechnung gespeichert." } }, text: "Rechnung fehlt", abschluss: "Die Baustelle trägt eine Rechnungs-Nr. oder das Häkchen „RE“ (Rechnung).",
    ursache: "Der Leistungsnachweis ist angenommen, aber die Baustelle hat weder Rechnungs-Nr. noch das Häkchen „RE“ (Rechnung). Gibt es die Rechnung in Lexoffice schon, trag ihre Nummer am Kasten ein." }),
]);
/** Compte au menu ? Une règle `pastille: false` (TB C2) jamais. */
function mitPastille(e) { const r = e && regelVon(e.regel); if (r && r.pastille === false && r.pastilleSchalter) { try { if ((readFromKarte() || {})[r.pastilleSchalter] === "an") return true; } catch { /* carte illisible : AUS */ } } return !r || r.pastille !== false; }   // Z1 N3 (13.12) : `pastilleSchalter` AN → la règle compte au menu
// ------------------------------------------------------------
//  Z1 · LOT N3 (13.12.2026) — LES RÈGLES DES CIRCUITS MÉTIER (audit app-BUSINESS-1213). Chacune sous SA clé, AUS par défaut ;
//  la source n'est livrée que par useC2Quellen (nurWennGefragt) quand la clé est AN et que le profil a le droit de la lire.
//  Elles COMPTENT au menu (pastille) : un fait d'argent ou de loi qui ne compte pas ne se voit pas (constat du lot).
//  Aucune règle de paie ; aucune donnée de santé dans les textes (BG : le fait et l'échéance, jamais le corps ni l'AU).
// ------------------------------------------------------------
export const N3_REGEL_SCHALTER = Object.freeze({
  rechnung_ueberfaellig: "business:rechnung_ueberfaellig_1213",
  bg_anzeige_frist: "business:bg_unfallanzeige_frist_1213",
  stunden_ohne_lv: "business:stunden_ohne_lv_position_1213", nachtrag_wartet: "business:nachtrag_wartet_1226",
});
const n3 = (r) => Object.freeze({ herkunft: "z1-n3", nurWennGefragt: true, ...r });
export const N3_REGELN = Object.freeze([
  n3({ regel: "rechnung_ueberfaellig", schalter: N3_REGEL_SCHALTER.rechnung_ueberfaellig, quellen: ["rechnungUeberfaellig"],
    schwere: "orange", ic: "⏰", impakt: "geld", schicht: "beleg", ziel: "finanzen", besitzer: "chefin",
    text: "Rechnung überfällig — Zahlung nachfassen", abschluss: "Die Rechnung ist bezahlt (Register oder Zahlungseingang) oder storniert.",
    ursache: "Das Zahlungsziel einer Rechnung ist überschritten; sie ist weder bezahlt noch storniert. Der Fall bleibt, bis eines davon eintritt." }),
  n3({ regel: "bg_anzeige_frist", schalter: N3_REGEL_SCHALTER.bg_anzeige_frist, quellen: ["bgAnzeigeFrist"],
    schwere: "rot", ic: "📋", impakt: "sicherheit", schicht: "beleg", ziel: "medizinisch", besitzer: "verwaltung",
    text: "BG-Unfallanzeige prüfen (Frist 3 Tage)", abschluss: "Die BG-Unfallanzeige ist erstattet oder als nicht nötig vermerkt.",
    ursache: "Zu einem Arbeitsunfall im Verbandbuch ist über die BG-Unfallanzeige noch nicht entschieden (§ 193 SGB VII: drei Tage)." }),
  n3({ regel: "stunden_ohne_lv", schalter: N3_REGEL_SCHALTER.stunden_ohne_lv, quellen: ["stundenOhneLv"],
    schwere: "orange", ic: "🧮", impakt: "geld", schicht: "befund", ziel: "projekte", besitzer: "projektmanager",
    text: "Stunden ohne LV-Position — Nachtrag prüfen", abschluss: "Ein Nachtrag ist zur Funktion erfasst, oder für die Funktion ist ein Soll vereinbart.",
    ursache: "Auf einem Projekt wurden Stunden in einer Funktion geleistet, für die das LV keine Position (kein Soll) hat." }), n3({ regel: "nachtrag_wartet", schalter: N3_REGEL_SCHALTER.nachtrag_wartet, quellen: ["nachtragWartet"], schwere: "orange", ic: "📨", impakt: "geld", schicht: "beleg", ziel: "projekte", besitzer: "projektmanager", text: "Nachtrag ohne Antwort — beim Kunden nachfassen", abschluss: "Der Kunde hat geantwortet: Der Nachtrag ist genehmigt, abgelehnt oder zurückgezogen.", ursache: "Ein eingereichter Nachtrag liegt länger als die Nachfassfrist beim Kunden, ohne Antwort." }),   // 26.12 (A6) : auf der Zeile davor, die Datei ist nach Zeilen zitiert
  // Z1 N3 « reste Q2 » (13.12) · 6.V5 : clé n3:q2_reste_1213 ; source n3_traeger_ohne_recht (20261213660700), Administrator et GF seulement
  n3({ regel: "traeger_ohne_recht", schalter: "n3:q2_reste_1213", quellen: ["traegerOhneRecht"],
    schwere: "orange", ic: "🔑", impakt: "termin", schicht: "befund", ziel: "stamm", besitzer: "master",
    text: "Träger ohne Recht für den Ablauf-Schritt", abschluss: "Ein Profil des Kontos hat das Recht des Schritts, oder die Zuordnung ist geändert.",
    ursache: "Eine Person trägt eine Funktion, die in einem aktiven Ablauf ein Schritt ist, aber keines ihrer Profile öffnet den Bildschirm dieses Schritts. Kommt der Schritt zu ihr, bleibt er liegen.",
    textJeStand: { vertretung: { text: "Vertretung ohne Recht für den Ablauf-Schritt",
      ursache: "Eine Person vertritt eine Funktion, die in einem aktiven Ablauf ein Schritt ist, aber keines ihrer Profile öffnet den Bildschirm dieses Schritts. Im Vertretungsfall bleibt der Schritt liegen." } } }),
]);
import { fristWirkt, fristOrt } from "../modules/zwillingRegler/leitstand/fristenWirken.js";   // Z1 (13.12) : clé zwilling:fristen_wirken_1213 — import en bas (aucune ligne décalée)

/** Z1 · CORRECTIF (13.12.2026, clé zwilling:profil_regelkreis_1213, déjà allumée) — CE QUE MESURE UN OBJECTIF DE PROFIL.
 *  Depuis l'étape 8, le catalogue seul distribue : un profil peut ne plus recevoir le fait qui mesure son objectif, et sa
 *  file vide disait « erreicht » à tort. Pour chaque règle demandée : `gibt` — la file de CE profil la reçoit-elle (le
 *  même chemin que `entscheidungenFuer` : catalogue + Vertretung, ou le chemin d'hier) ; `gemessen` — une de ses sources
 *  a répondu ; `faelle` / `stunden` — ce que la file ENTIÈRE en compte, en lecture seule (aucun texte, aucun nom, aucune
 *  personne : un compte et des heures). Les droits restent ceux du profil réel : une règle qu'il n'a pas le droit de
 *  voir, ou un fait de paie et d'absence hors de son écran, n'est pas compté (`gemessen: false` → « nicht gemessen »). */
const REGELKREIS_FILE = new WeakMap();
export function regelkreisLesen(profil, regeln, welt, nurRechtEin = nurRechtAn()) {
  const p = text(profil);
  const out = {};
  const liste = Array.isArray(regeln) ? [...new Set(regeln.map(text).filter(Boolean))] : [];
  if (!istProfil(p) || !welt || typeof welt !== "object") return out;
  let alle = REGELKREIS_FILE.get(welt);   // un même monde n'est jugé qu'une fois (la Lage se redessine souvent)
  if (!alle) { alle = entscheidungen(welt); REGELKREIS_FILE.set(welt, alle); }
  const erreichbar = new Set(ansichtenVon(p));
  const kat = katalogVerteilung();
  const rueckbau = rueckbauAn();
  const aktiv = new Set(regelnMitSchalter().map((x) => x.regel));   // une règle dont la clé est AUS ne produit rien : elle ne mesure rien
  for (const code of liste) {
    const r = regelVon(code);
    if (!r) { out[code] = { gibt: false, gemessen: false, faelle: null, stunden: null }; continue; }
    const darf = regelDarf(r, p, nurRechtEin);
    const geschuetzt = ZWILLING_GESCHUETZT.includes(r.regel);
    const alt = erreichbar.has(zielFuer(code, p)) && darf;
    let gibt;
    if (!kat) gibt = alt;
    else {
      const altWeg = !rueckbau || geschuetzt || katalogProfileFuerRegel(code, kat) === null;
      if (altWeg && alt) gibt = true;
      else if (!darf || geschuetzt) gibt = false;
      else {
        const empf = empfangsProfile(p, kat);
        const kl = katalogProfileFuerRegel(code, kat) || [];
        const via = empf.some((q) => kl.includes(q)) || empf.slice(1).some((q) => new Set(ansichtenVon(q)).has(zielFuer(code, q)));
        gibt = via && (erreichbar.has(zielFuer(code, p)) || erreichbar.has(ZWILLING_HEIM));
      }
    }
    const eigene = alle.filter((e) => e.regel === code);
    const gemessen = darf && (!geschuetzt || alt) && eigene.length > 0 && !eigene.some((e) => e.nichtGemessen);
    const leer = darf && (!geschuetzt || alt) && aktiv.has(code) && !eigene.length && r.quellen.some((q) => quelleLesen(welt[q]).art !== "stumm");
    if (!gemessen && !leer) { out[code] = { gibt, gemessen: false, faelle: null, stunden: null }; continue; }
    out[code] = { gibt, gemessen: true, faelle: eigene.reduce((s, e) => s + (Number.isFinite(e.anzahl) && e.anzahl > 0 ? Math.trunc(e.anzahl) : 1), 0),
      treffer: eigene.map((e) => ({ regel: code, anzahl: e.anzahl, stunden: e.stunden })) };
  }
  return out;
}
// ------------------------------------------------------------
//  Z1 · Q2 6.K2 (13.12.2026) — « un problème déclaré devient un événement de la boucle » (Chat). Clé zwilling:q2_konzept_1213,
//  AUS par défaut. Source `problemGemeldet` livrée par useC2Quellen seulement sous la clé et pour un profil qui lit le thème
//  « problem » (zwillingRegler/q2/chatProblem.js) : le message « Problem melden » non lu, lié à la Schicht que le plan donne à
//  la personne ce jour-là. Jamais le texte libre. `pastille: false` : le Cockpit l'annonce déjà (aucune pastille de plus).
// ------------------------------------------------------------
export const Q2_REGELN = Object.freeze([
  Object.freeze({ regel: "problem_gemeldet", herkunft: "z1-q2", nurWennGefragt: true, pastille: false, schalter: "zwilling:q2_konzept_1213",
    quellen: ["problemGemeldet"], schwere: "orange", ic: "⚠", impakt: "termin", schicht: "befund", ziel: "msgs", besitzer: "einsatzleiter",
    text: "Problem gemeldet — klären", abschluss: "Die Meldung ist gelesen und beantwortet.",
    ursache: "Ein Mitarbeiter hat über „Problem melden“ ein Problem gemeldet; die Meldung ist noch ungelesen. Die Schicht ist die, auf der ihn der Plan an diesem Tag führt." }),
  // RADAR 26.12 (Z4) : évaluée sans mesure, mesure sans Frist, correction sans effet (docs/schalter/qm-nk-massnahme-fehlt-1226.md) ; AUS = la file d'avant.
  Object.freeze({ regel: "nk_massnahme_fehlt", herkunft: "lücke", nurWennGefragt: true, schalter: "qm:nk_massnahme_fehlt_1226", abschluss: "Eine Maßnahme mit Frist und verantwortlicher Person ist festgelegt.", quellen: ["nkMassnahmeFehlt"], schwere: "orange", ic: "🧰", impakt: "sicherheit", schicht: "befund", ziel: "abweichungen", besitzer: "qm",
    text: "Abweichung ohne Maßnahme", ursache: "Die Abweichung ist bewertet, aber niemand hat eine Maßnahme dagegen festgelegt.",
    textJeStand: { frist: { text: "Maßnahme ohne Frist", ursache: "Eine Maßnahme zu dieser Abweichung hat keine Frist; niemand merkt, wenn sie liegen bleibt." }, wirkung: { text: "Korrektur ohne Wirkung — neue Maßnahme festlegen", ursache: "Die Prüfung hat ergeben, dass die Korrektur nicht gewirkt hat, und es gibt keine neue Maßnahme." } } }),
]);
import { fuhrparkHorizontTage } from "./vorschau/fuhrpark.js"; import { ZB_LN_REGELN } from "../modules/ln/zeitbefundLnRegel1214.js";   /* MANQUE n°282 (14.12) : concept:zeitbefund_ln_1214 — import en bas (aucune ligne décalée) */   // HF2 Q1 #65 (zwilling:q1_konzept_1213 + fristen_wirken_1213) — import en bas (aucune ligne décalée)
/** P1 (23.12.2026) — les sources demandées et pas encore arrivées (useC2Quellen) : un champ de service du monde, pas une source.
 *  Sans lui, « rien trouvé » et « pas encore lu » se ressemblaient : la bande d'un écran disait « 0, ruhig » pendant la lecture. */
export const WIRD_GELESEN = "wirdGelesen";
/** Une règle active de cet écran attend-elle encore sa source ? */
export function schirmLaedt(view, welt) {
  const l = welt && Array.isArray(welt[WIRD_GELESEN]) ? welt[WIRD_GELESEN] : [];
  return l.length > 0 && regelnMitSchalter().some((r) => r.ziel === view && (r.quellen || []).some((q) => l.includes(q)));
}
/** Des points de cet écran, mesurés ici, manquent-ils encore à la file du serveur (la seule affichée) ? → false | "unterwegs" | "fehler". */
export function schirmUnterwegs(profil, view, welt) {
  if (!zustandAn() || !q2An()) return false;
  return zustandFehltNoch(entscheidungenFuerLokal(profil, welt).filter((e) => e && e.ziel === view && !e.nichtGemessen).map((e) => e.id));
}
/** S3-PROFILE (23.12) : les codes des règles ACTIVES (la table, plus celles dont la clé est « an ») — une règle éteinte n'est pas « nicht gelesen ». */
export const regelnAktiv = () => new Set(regelnMitSchalter().map((r) => r.regel));
/** S2-HANDELN (23.12) — comme schirmUnterwegs, pour toute la file du profil : ce que ce navigateur a mesuré manque-t-il encore à la file du serveur ? */
export function fileUnterwegs(profil, welt) {
  if (!zustandAn() || !q2An() || !istProfil(text(profil))) return false;
  try { return zustandFehltNoch(entscheidungenFuerLokal(profil, welt).filter((e) => e && !e.nichtGemessen).map((e) => e.id)); } catch { return false; }
}
