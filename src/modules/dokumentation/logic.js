// Wortlaut n°200 : le n°189 est relu sur décision de le propriétaire, et le livre
// porte TOUTE l'activité de la période, matériel compris — la personne
// effective se lit sur « Abgerechnet als » avec repli sur « Gemeldet als »,
// au lieu d'écarter en silence tout ce que la colonne ne nomme pas.
// ============================================================
//  DOKUMENTATION — l'assemblage, pur (aucune I/O, aucun React).
//
//  ORDRE DE LE PROPRIÉTAIRE (11.09.2026) — Wortlaut n°189, mot pour mot :
//  « Chaque Abteilung doit pouvoir télécharger une documentation de tout ce
//    qui se fait dans son Abteilung, télécharger la documentation par jour,
//    par mois ou par an. La documentation de chaque Abteilung doit pouvoir
//    être envoyée à la Chefin, au Teamleiter ou au Master, et la documentation
//    doit couvrir tout ce qui s'est fait pendant le travail et tous les
//    détails. La documentation doit pouvoir être téléchargeable. La
//    documentation dans l'Abteilung Einsatzleitung ne doit prendre en compte
//    que le Mitarbeiter qui est sur „abgerechnet als". Le Baustellen-Postfach
//    doit pouvoir être téléchargeable ainsi que le Fahrzeug-Postfach. L'app
//    doit être programmée de telle sorte que tout soit documentable. »
//
//  CE QUE CE FICHIER FAIT, ET CE QU'IL NE FAIT PAS. Il ne lit aucun magasin,
//  il n'écrit aucune trace, il n'ouvre aucun fichier : il reçoit des faits
//  DÉJÀ lus (le journal du domaine, les objets métier de la période) et il
//  en fait un DOCUMENT — le modèle de `lib/export/dokument.js`, celui que le
//  moteur PDF de la maison sait rendre. Tout se joue donc au banc, sans
//  navigateur (leçon « un banc n'est pas un navigateur » : ici il n'y a rien
//  d'autre à mesurer qu'un assemblage).
//
//  DEUX SOURCES, JAMAIS UNE. Le JOURNAL universel (`lib/verlauf.js`) dit
//  QUI a fait QUOI et QUAND, avec l'ancien et le nouveau statut, le motif et
//  les pièces jointes ; les OBJETS du domaine disent ce qui EXISTE à la fin
//  de la période. Un journal seul ne montre pas l'état ; un état seul ne
//  montre pas l'histoire. « Tout ce qui s'est fait … et tous les détails »
//  exige les deux.
//
//  UNE COLONNE VIDE SE DIT. `tabelleAus` compte les colonnes déclarées qui
//  n'ont AUCUNE valeur sur toute la liste et les NOMME sous le tableau. La
//  leçon du garde-fou qui cache le manque (`x || {}` sur un champ absent)
//  vaut ici plus qu'ailleurs : un document qui rend « — » partout a l'air
//  complet, et il est vide.
// ============================================================
import { clean, euro, dateiSicher } from "../../lib/format.js";
import { isoDay, isoWeek, monthLabel, revDate, berlinTag, BERLIN_TZ } from "../../lib/dates.js";
import { neuesDokument, tabelleBlock, textBlock, kpiBlock } from "../../lib/export/dokument.js";
import { DROLE_LABEL, istProfil, schreibRollen } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

/** Le domaine de droits de ce module dans `SCHREIB_BEREICHE` (lib/roles.js). */
export const DOKU_BEREICH = "dokumentation";

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S110-4 — L'HEURE D'UNE PIÈCE EST CELLE DE LA
//  MAISON, PAS CELLE DU LECTEUR.
//
//  Les trois formateurs d'heure de ce module (`FORMAT.zeit` ici, `zeitVon`
//  dans `buecher/_gemeinsam.js`, `uhrzeit` dans `buch.js`) lisaient
//  `getHours()/getMinutes()`, c'est-à-dire le fuseau de l'APPAREIL. Une même
//  documentation téléchargée à Berlin et à Varsovie portait deux
//  « Datenstand » différents pour le même instant, et deux heures
//  différentes sur chaque ligne du Verlauf — alors que la pièce est un
//  document d'entreprise, archivé sous un numéro, et que l'étalon n°252 veut
//  que l'entreprise décide, jamais le navigateur.
//
//  La technique est celle de `berlinTag` (lib/dates.js) : Intl, jamais un
//  décalage écrit à la main, parce que l'heure d'été se déplace. Sous
//  TZ=Europe/Berlin — le fuseau que ce dépôt suppose — rien ne change ; ce
//  qui change, c'est que le code le NOMME au lieu d'en hériter.
// ------------------------------------------------------------
const BERLIN_ZEIT_FMT = new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN_TZ, hour: "2-digit", minute: "2-digit", hour12: false });
/** `HH:MM` d'un horodatage, À BERLIN, ou "". */
export function berlinZeit(wert) {
  const d = revDate(wert);
  if (!d || Number.isNaN(d.getTime())) return "";
  return BERLIN_ZEIT_FMT.format(d).replace(/^24:/, "00:");
}
/** Le jour d'un horodatage, À BERLIN, ou "" — pour les en-têtes de pièce. */
export const berlinTagVon = (wert) => berlinTag(wert) || "";

// ------------------------------------------------------------
//  LES PÉRIODES — « par jour, par mois ou par an ».
// ------------------------------------------------------------
// 12.09.2026 — DÉCISION 7 (concept KONZEPT-DOKUMENTATION-2026-09-12 §8, sur
// recommandation suivie par le propriétaire) : la WOCHE entre le jour et le mois. Le
// Wochenplan est l'unité de l'Einsatzleitung et la Wochenbilanz existe déjà ;
// un Einsatzleiter documente sa semaine.
export const PERIODEN = ["tag", "woche", "monat", "jahr"];
export const PERIODE_LABEL = { tag: "Tag", woche: "Woche", monat: "Monat", jahr: "Jahr" };

/** Le lundi (ISO, `YYYY-MM-DD`) de la semaine qui contient `iso`. */
export function montagVon(iso) {
  const d = revDate(iso);
  if (!d) return "";
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return isoDay(t);
}

/** `2026-W37` — la clé ISO d'une semaine, avec SON année (la semaine 1 peut
 *  commencer en décembre, la semaine 53 finir en janvier). */
export function wochenSchluessel(iso) {
  const d = revDate(iso);
  if (!d) return "";
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));   // le jeudi de la semaine
  return `${t.getFullYear()}-W${zwei(isoWeek(d))}`;
}

const zwei = (n) => String(n).padStart(2, "0");

/** Le jour d'un horodatage, en ISO local (`YYYY-MM-DD`), ou "" s'il n'y en a
 *  pas. On accepte tout ce que le dépôt écrit : un ISO complet (`ts`), un jour
 *  nu (`datum`, `von`, `bezahltAm`), une Date. */
export function tagVon(wert) {
  if (wert == null || wert === "") return "";
  const s = String(wert).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;                 // déjà un jour
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return isoDay(new Date(s)); // ISO complet → jour LOCAL
  const d = revDate(wert);
  return d ? isoDay(d) : "";
}

/**
 *  La fenêtre d'une période. `datum` est ce que l'écran tient : un jour
 *  (`2026-09-11`), un mois (`2026-09`) ou une année (`2026`) — et on tolère
 *  qu'il porte plus de précision que l'art choisi (l'écran garde UNE date et
 *  change d'art sans la perdre).
 *
 *  Rend `{ art, von, bis, schluessel, label }` — `von`/`bis` inclus tous les
 *  deux, en jours ISO. Jamais `null` : une date illisible retombe sur
 *  aujourd'hui plutôt que de rendre un document sans bornes.
 */
export function periodeSpanne({ art = "tag", datum = null } = {}, jetzt = new Date()) {
  const a = PERIODEN.includes(art) ? art : "tag";
  const roh = clean(datum);
  const heute = isoDay(jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date());
  // On lit ce qui est DONNÉ, du plus précis au plus large.
  const mJahr = /^(\d{4})/.exec(roh);
  const jahr = mJahr ? mJahr[1] : heute.slice(0, 4);
  // 16.10.2026 · BUGS-947 S115-8 — LE MOIS N'ÉTAIT JAMAIS BORNÉ. « 2026-13 »
  // donnait `von: 2026-13-01` et `bis: 2027-01-31` : une fenêtre dont la
  // borne basse est un jour qui n'existe pas, et plus large que le mois
  // qu'elle prétend porter. Le champ date de l'écran ne produit pas cela —
  // c'est pourquoi personne ne l'avait vu — mais cette fonction est aussi
  // appelée depuis les portes (`senden`, `monatArchivieren`) et depuis le
  // Fokus d'une adresse. Un mois hors 1..12 n'est pas un mois : on retombe
  // sur celui d'aujourd'hui, comme le fait déjà toute date illisible
  // (contrat ci-dessus : « jamais null »).
  const mMonat = /^(\d{4})-(\d{1,2})/.exec(roh);
  const monatN = mMonat ? Number(mMonat[2]) : 0;
  const monat = monatN >= 1 && monatN <= 12 ? zwei(monatN) : heute.slice(5, 7);
  const tag = /^\d{4}-\d{2}-\d{2}$/.test(roh) ? roh : (a === "tag" ? heute : `${jahr}-${monat}-01`);

  if (a === "tag") return { art: a, von: tag, bis: tag, schluessel: tag, label: tagLabel(tag) };
  if (a === "woche") {
    // Une clé `2026-W37` est acceptée telle quelle (l'écran garde un jour ; une
    // recette ou une archive peut porter la clé) : on retombe sur son lundi.
    const mW = /^(\d{4})-W(\d{1,2})$/.exec(roh);
    let montag;
    if (mW && Number(mW[2]) >= 1 && Number(mW[2]) <= 53) {   // mod-dokumentation 12 (11.11.2026) : une semaine hors 1..53 n'est pas une semaine (S115-8, pour la Woche)
      const jan4 = new Date(Number(mW[1]), 0, 4);
      jan4.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (Number(mW[2]) - 1) * 7);
      montag = isoDay(jan4); if (wochenSchluessel(montag) !== `${mW[1]}-W${zwei(mW[2])}`) montag = "";   // rev-dokumentation 2 : « 2027-W53 » n'existe pas (2027 a 52 semaines) — il rendait la KW 1/2028
    } if (!montag) montag = montagVon(!roh || mW ? heute : tag) || montagVon(heute);   // sans date (ou clé de semaine fausse) : la semaine d'AUJOURD'HUI, pas celle du 1er du mois
    const so = new Date(Number(montag.slice(0, 4)), Number(montag.slice(5, 7)) - 1, Number(montag.slice(8, 10)) + 6);
    const k = wochenSchluessel(montag);
    return { art: a, von: montag, bis: isoDay(so), schluessel: k,
      label: `KW ${Number(k.slice(6))}/${k.slice(0, 4)}` };
  }
  if (a === "monat") {
    const von = `${jahr}-${monat}-01`;
    // Le 0 du mois suivant = le dernier jour de celui-ci (aucun tableau de 31/30/28).
    const bis = isoDay(new Date(Number(jahr), Number(monat), 0));
    const k = `${jahr}-${monat}`;
    return { art: a, von, bis, schluessel: k, label: monthLabel(k) || k };
  }
  return { art: a, von: `${jahr}-01-01`, bis: `${jahr}-12-31`, schluessel: jahr, label: jahr };
}

/** `11.09.2026` — la forme allemande, sans dépendre de la langue de l'écran
 *  (le nom de fichier et l'en-tête doivent rester stables d'une langue à
 *  l'autre : c'est une pièce, pas un affichage). */
export function tagLabel(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(iso));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : clean(iso);
}

/** Le fait tombe-t-il dans la fenêtre ? (bornes incluses) */
export function imZeitraum(wert, spanne) {
  const t = tagVon(wert);
  if (!t || !spanne) return false;
  return t >= spanne.von && t <= spanne.bis;
}

/** Le premier champ de date renseigné d'un enregistrement, parmi ceux que le
 *  dépôt écrit. L'ordre compte : `ts` (l'instant de l'acte) prime sur `von`
 *  (le début d'une validité), qui prime sur une date de création. */
export const DATUM_FELDER = ["ts", "datum", "am", "erstelltAm", "createdAt",
  "eingereichtAm", "bezahltAm", "gebuchtAm", "von", "start", "beginn"];

export function datumVon(rec, felder = DATUM_FELDER) {
  if (!rec || typeof rec !== "object") return "";
  for (const f of felder) {
    const t = tagVon(rec[f]);
    if (t) return t;
  }
  return "";
}

// ------------------------------------------------------------
//  LE CATALOGUE DES ABTEILUNGEN.
//
//  Une Abteilung n'est pas un profil : c'est une MATIÈRE. Plusieurs profils
//  peuvent en répondre (la Durchführung appartient à l'Einsatzleitung, au
//  Teamleiter ET à la Lohnbuchhaltung, exactement comme le dit
//  `SCHREIB_BEREICHE.durchfuehrung`), et un profil peut en tenir deux.
//
//  `domaenen` = les domaines du journal universel (`logEreignis`) que cette
//  matière écrit. Ils viennent d'un relevé du dépôt, pas d'une intuition :
//  `grep -o 'domaene: "…"'` sur src/, le 11.09.2026.
//
//  `profile` = qui documente cette Abteilung. Master et Geschäftsführung ne
//  figurent NULLE PART ici : elles les ont TOUTES (voir `abteilungenFuer`) —
//  les inscrire quatorze fois serait quatorze occasions d'en oublier une.
// ------------------------------------------------------------
export const ABTEILUNGEN = [
  { id: "einsatzleitung", label: "Einsatzleitung", ikone: "🧭",
    domaenen: ["plan", "planung", "einsatzsteuerung"], profile: ["einsatzleiter"] },
  { id: "bestaetigung", label: "Bestätigungen", ikone: "✅",
    domaenen: ["bestaetigung"], profile: ["einsatzleiter", "teamleiter"] },
  { id: "durchfuehrung", label: "Durchführung", ikone: "🏗",
    domaenen: ["durchfuehrung"], profile: ["einsatzleiter", "teamleiter", "lohn"] },
  { id: "kraftstoff", label: "Kraftstoff", ikone: "⛽",
    domaenen: ["kraftstoff"], profile: ["kraftstoff"] },
  { id: "material", label: "Materialwirtschaft", ikone: "📦",
    domaenen: ["material"], profile: ["material"] },
  { id: "fuhrpark", label: "Fuhrpark", ikone: "🚐",
    domaenen: ["fuhrpark"], profile: ["fuhrpark"] },
  { id: "unterkunft", label: "Unterkunft", ikone: "🏠",
    domaenen: ["unterkunft"], profile: ["unterkunft"] },
  { id: "fahrgemeinschaft", label: "Fahrgemeinschaft", ikone: "🚗",
    domaenen: ["fahrgemeinschaft"], profile: ["fahrgemeinschaft"] },
  { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶",
    domaenen: ["lohn", "abschluss"], profile: ["lohn"] },
  { id: "verwaltung", label: "Verwaltung", ikone: "🪪",
    domaenen: ["verwaltung", "antraege", "dateien", "stammdaten"], profile: ["verwaltung"] },
  { id: "ln", label: "LN-Management", ikone: "📑",
    domaenen: ["ln"], profile: ["lnb"] },
  { id: "statistik", label: "Statistik", ikone: "📊",
    domaenen: ["statistik"], profile: ["statistiker"] },
  { id: "projekte", label: "Projektmanagement", ikone: "📐",
    domaenen: ["projekte"], profile: ["projektmanager"] },
  { id: "koordination", label: "Koordination", ikone: "🎯",
    domaenen: ["koordination", "anschlaege", "chat", "notifications"], profile: ["teamleiter"] },
  // 01.10.2026 · LE QUINZIÈME PROFIL DOCUMENTE SA PROPRE ABTEILUNG, et c'est
  // le banc `dokumentation-logik` qui l'a réclamé : « il n'existe pas de profil
  // sans Abteilung à documenter », et le Qualitätsmanagement en avait zéro.
  // Son Abteilung n'est pas la Koordination, parce qu'« il ne donne pas d'ordre
  // il vorschlagen » (Wortlaut 287) et que le concept le dit en toutes lettres,
  // « le QM n'est pas le Teamleiter ». Ses domaines sont ceux de sa matière :
  // la libération des modèles et les écarts. `nichtkonformitaet` y figure par
  // anticipation du registre de la mission S5 ; un domaine qui n'a encore
  // aucune entrée ne produit pas de chronique, il n'en invente pas.
  { id: "qualitaet", label: "Qualitätsmanagement", ikone: "🔍",
    domaenen: ["qm_freigabe", "nichtkonformitaet"], profile: ["qm"] },
  // 12.09.2026, décision ⑫ — le livre de la maison : aucune Abteilung ne le
  // documente ; Master et Geschäftsführung, qui ont toutes les Abteilungen,
  // l'ont par `abteilungenFuer`. Il se compose des quatorze autres.
  { id: "unternehmen", label: "Unternehmen", ikone: "🏢", domaenen: [], profile: [] },
  // 12.09.2026, décision ⑩ — la chronique transversale d'un homme, pour la
  // direction : tout ce qu'il a vécu dans toutes les Abteilungen sur la
  // période, pour une Notation, une Stellungnahme ou un litige. Elle se tire
  // avec le Fokus (le NOM) ; sans nom, elle refuse — une chronique d'homme
  // sans homme n'existe pas.
  { id: "mitarbeiter", label: "Mitarbeiter-Chronik", ikone: "👤", domaenen: [], profile: ["teamleiter"] },
];

export const abteilungVon = (id) => ABTEILUNGEN.find((a) => a.id === id) || null;

/** Les profils qui voient TOUTES les Abteilungen (Wortlaut : « envoyée à la
 *  Chefin, au Teamleiter ou au Master » — et `DROLE_DESC.chefin` promet
 *  « voller Zugriff (wie Master) »). Le Teamleiter n'y est PAS : il coordonne,
 *  il ne documente pas la paie d'autrui à sa place — il la REÇOIT. */
export const ALLE_ABTEILUNGEN_PROFILE = ["master", "chefin"];

/**
 *  Les Abteilungen qu'un profil a le droit de documenter.
 *
 *  DEUX PORTES, ET LES DEUX COMPTENT :
 *   ① la matrice `SCHREIB_BEREICHE.dokumentation` dit QUI documente, et la
 *     Geschäftsführung peut y retirer un profil d'un clic (§14.2 : un droit
 *     qui n'est pas dans la matrice n'est ni lisible ni réglable) ;
 *   ② ce catalogue dit QUOI — « un profil ne documente pas une autre
 *     Abteilung ». Aucune surcharge d'écran ne peut ouvrir la seconde : elle
 *     est la définition même du métier, pas un réglage.
 */
export function abteilungenFuer(drole, schreibRechte = null) {
  if (!istProfil(drole)) return [];
  if (!schreibRollen(DOKU_BEREICH, schreibRechte).includes(drole)) return [];
  if (rechtOderStandard("sonder.doku_alle_abteilungen", drole, ALLE_ABTEILUNGEN_PROFILE)) return [...ABTEILUNGEN];   // W4 · 27.10.2026 : `sonder.doku_alle_abteilungen`
  return ABTEILUNGEN.filter((a) => a.profile.includes(drole));
}

/** Ce profil peut-il documenter CETTE Abteilung ? */
export function darfDokumentieren(drole, abteilungId, schreibRechte = null) {
  return abteilungenFuer(drole, schreibRechte).some((a) => a.id === abteilungId);
}

/** Le refus, en toutes lettres — jamais un `false` nu (n°, « un refus exige
 *  son motif »). Rend null quand tout va bien. */
export function dokuFehler(drole, abteilungId, schreibRechte = null) {
  const ab = abteilungVon(abteilungId);
  if (!ab) return "Unbekannte Abteilung";
  if (!istProfil(drole)) return "Kein Profil hinterlegt";
  if (!schreibRollen(DOKU_BEREICH, schreibRechte).includes(drole))
    return "Dieses Profil darf keine Dokumentation erstellen";
  if (!darfDokumentieren(drole, abteilungId, schreibRechte))
    return `Nur die eigene Abteilung — ${DROLE_LABEL[drole] || drole} dokumentiert nicht ${ab.label}`;
  return null;
}

// ------------------------------------------------------------
//  LES DESTINATAIRES — « envoyée à la Chefin, au Teamleiter ou au Master ».
//  Trois, pas un de plus : ce sont les trois profils que le Wortlaut nomme.
//  `an` est l'adresse de la cloche (`notifications/repository.js#sende`).
// ------------------------------------------------------------
export const EMPFAENGER = [
  { id: "chefin", label: "Geschäftsführung", an: "dispo:chefin" },
  { id: "teamleiter", label: "Teamleiter", an: "dispo:teamleiter" },
  { id: "master", label: "Administrator", an: "dispo:master" },
];
export const empfaengerVon = (id) => EMPFAENGER.find((e) => e.id === id) || null;

// ------------------------------------------------------------
//  LE NOM DU FICHIER — il dit l'Abteilung ET la période (n°241 : « le nom du
//  fichier dit par quelle porte il est sorti »).
//    Josan_Dokumentation_Einsatzleitung_Tag_2026-09-11.pdf
// ------------------------------------------------------------
// AUD-D18-001 (04.11.2026) — « Josan_Dokumentation_Qualit-tsmanagement_… » :
// `[^\w.-]` coupait chaque Umlaut en « - » (Geschäftsführung → Gesch-ftsf-hrung).
// Translittération d'abord, comme « ohne-Betraege » plus bas l'écrit déjà.
// 04.11.2026 (lot C) : la règle vit désormais dans lib/format.js (`dateiSicher`), une pour toutes les fabriques.
export const dateiTeil = (s) => dateiSicher(s || "");

export function dokuDateiname({ abteilungId, spanne, endung = "pdf", variante = "", fokus = "" } = {}) {
  const ab = abteilungVon(abteilungId);
  const teile = ["Josan", "Dokumentation", (ab && ab.label) || abteilungId || "Abteilung",
    PERIODE_LABEL[(spanne && spanne.art) || "tag"] || "Tag", (spanne && spanne.schluessel) || ""];
  // 12.09.2026, décision 4 : la variante pour le client dit son nom dans le
  // fichier ; le Fokus (un seul objet, concept §5) aussi.
  if (variante === "auftraggeber" || variante === "kunde") teile.push("fuer-den-Auftraggeber");
  // 12.09.2026 : deux fassungen d'une même période ne portent pas le même nom
  // de fichier — celui qui reçoit les deux en écraserait une (mesure 197 bis).
  else if (variante === "ohneBetraege") teile.push("ohne-Betraege");
  else if (variante) teile.push(String(variante));
  if (fokus) teile.push("Fokus-" + String(fokus).slice(0, 40));
  return dateiTeil(teile.filter(Boolean).join("_")) + "." + endung;
}

// ------------------------------------------------------------
//  LA PROJECTION D'UNE LISTE D'OBJETS EN TABLEAU.
//
//  `spalten` = [[titre, champ, format?], …]. `format` est le nom d'un
//  formateur de la maison, jamais une fonction : le document doit rester
//  SÉRIALISABLE (c'est ce qui le rend mesurable au banc et rendable en PDF).
// ------------------------------------------------------------
const FORMAT = {
  datum: (v) => tagLabel(tagVon(v)) || "",
  // S110-4 : l'heure de la maison (Europe/Berlin), nommée.
  zeit: (v) => berlinZeit(v),
  // n°91 : aucun euro ne se compose à la main — un seul formateur pour toute
  // la maison (`lib/format.js#euro`). Un montant absent rend "" et non
  // « 0,00 € » : c'est ce qui permet à `tabelleAus` de voir une colonne vide.
  euro: (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? "" : euro(v)),
  zahl: (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? "" : String(Number(v)).replace(".", ",")),   // mod-dokumentation 13 (11.11.2026) : la virgule décimale allemande, comme `euro`
  jaNein: (v) => (v == null || v === "" ? "" : (v ? "ja" : "nein")),
  liste: (v) => (Array.isArray(v) ? v.map((x) => (x && typeof x === "object"
    ? clean(x.name || x.titel || x.id || "") : clean(x))).filter(Boolean).join(", ") : clean(v)),
  text: (v) => (v && typeof v === "object" ? JSON.stringify(v) : clean(v)),
};

/** La valeur d'un champ, chemin `a.b` compris (les dépôts imbriquent). */
export function feldWert(rec, pfad) {
  if (!rec || !pfad) return null;
  let v = rec;
  for (const teil of String(pfad).split(".")) {
    if (v == null || typeof v !== "object") return null;
    v = v[teil];
  }
  return v === undefined ? null : v;
}

/**
 *  Un bloc tableau à partir d'objets bruts — et la LIGNE QUI DIT LE MANQUE.
 *
 *  Rend `{ block, leereSpalten }` : `block` est du `lib/export/dokument.js`,
 *  `leereSpalten` nomme les colonnes déclarées qui n'ont AUCUNE valeur sur
 *  toute la liste. L'appelant en fait un `textBlock` d'avertissement ; le
 *  banc, lui, s'en sert pour refuser une spécification qui ment.
 */
// 11.09.2026, 23 h 10 — LE PROPRIÉTAIRE : « la documentation doit être le plus détaillée
// possible ». Une table ne montre que les colonnes qu'on lui a nommées ; tout
// ce que l'enregistrement porte EN PLUS (le statut, les notes, les montants
// secondaires, les identifiants de rattachement…) passait sous silence. Avec
// `restFelder`, chaque table reçoit une dernière colonne « Weitere Angaben »
// qui aplatit, champ par champ, tout ce que les colonnes nommées n'ont pas
// dit — sauf les identifiants techniques, qui ne disent rien à un lecteur.
const REST_VERSTECKT = /^(id|_.*|.*[iI]d|.*ID|clientRequestId|version|schemaVersion|updatedAt|createdAt|ts)$/;
export const REST_SPALTE = "Weitere Angaben";

/** Aplatit une valeur pour une cellule : objets en « clé: valeur · … », listes en « a · b ». */
export function flachWert(v) {
  if (v == null || v === "") return "";
  if (typeof v !== "object") return clean(v);
  if (Array.isArray(v)) return v.map(flachWert).filter(Boolean).join(" · ");
  return Object.entries(v).filter(([, x]) => x != null && x !== "")
    .map(([k, x]) => `${k}: ${flachWert(x)}`).join(" · ");
}

/** Les champs d'un enregistrement que les colonnes nommées n'ont pas montrés. */
export function restFelderVon(o, bekannt = new Set()) {
  if (!o || typeof o !== "object") return "";
  return Object.entries(o)
    .filter(([k, v]) => !bekannt.has(k) && !REST_VERSTECKT.test(k) && v != null && v !== ""
      && !(Array.isArray(v) && !v.length) && !(typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length))
    .map(([k, v]) => `${k}: ${flachWert(v)}`).join(" · ");
}

export function tabelleAus({ titel = "", spalten = [], objekte = [], akzent = null, restFelder = false } = {}) {
  const sp = (spalten || []).filter((s) => Array.isArray(s) && s.length >= 2);
  const kopf = sp.map((s) => s[0]);
  const ausrichtung = sp.map((s) => (["euro", "zahl"].includes(s[2]) ? "r" : "l"));
  const gefuellt = sp.map(() => false);
  const zeilen = (objekte || []).map((o) => sp.map(([, feld, fmt], i) => {
    const roh = feldWert(o, feld);
    const txt = clean((FORMAT[fmt] || FORMAT.text)(roh));
    if (txt) gefuellt[i] = true;
    return txt || "—";
  }));
  if (restFelder) {
    const bekannt = new Set(sp.map((s) => String(s[1] || "").split(".")[0]));
    const reste = (objekte || []).map((o) => restFelderVon(o, bekannt));
    if (reste.some(Boolean)) {
      kopf.push(REST_SPALTE); ausrichtung.push("l");
      reste.forEach((r, i) => { zeilen[i].push(r || "—"); });
    }
  }
  const leereSpalten = objekte && objekte.length
    ? sp.filter((_, i) => !gefuellt[i]).map((s) => s[0]) : [];
  return {
    block: tabelleBlock({ titel, kopf, zeilen, ausrichtung, akzent }),
    leereSpalten,
    anzahl: zeilen.length,
  };
}

// ------------------------------------------------------------
//  LE JOURNAL, RENDU LISIBLE.
//
//  Les colonnes sont celles du cahier §1 : QUAND · QUI · avec quel RÔLE ·
//  QUOI · d'où VERS où · POURQUOI · quelles PIÈCES. Rien n'est résumé : les
//  `details` partent en toutes lettres, parce que « tous les détails » est
//  écrit dans l'ordre.
//
//  CE TABLEAU-CI EST CELUI DU TAG ET DU MONAT. L'année, elle, rend le journal
//  en résumé (`verlaufZusammenfassung`, décision de le propriétaire du 11.09.2026,
//  16 h 35) et le DIT en tête de la pièce.
// ------------------------------------------------------------
export const VERLAUF_SPALTEN = [
  ["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["Aktion", "_aktion"],
  ["Wer", "akteur"], ["Rolle", "_rolle"], ["Vorher", "vorher"], ["Nachher", "nachher"],
  ["Grund", "grund"], ["Bezug", "_ref"], ["Details", "_details"], ["Dateien", "_dateien"],
];

/** Un enregistrement de journal, préparé pour la projection : l'action est
 *  déjà nommée (six langues, `verlauf/aktionen.js`), le `ref` et les `details`
 *  sont aplatis en texte, les pièces jointes nommées par leur nom de fichier
 *  quand l'appelant l'a retrouvé (`dateiNamen`).
 *
 *  `aktionName` est injecté : ce module reste lisible sans React ni i18n.
 *
 *  `maskieren` (11.09.2026, reprise) — les noms que l'Abteilung n'a pas le
 *  droit de prendre en compte. Ils sont couverts dans les champs qui parlent
 *  du SUJET de l'acte (`vorher`, `nachher`, `grund`, le renvoi, les détails) ;
 *  JAMAIS dans `akteur`, qui dit qui a agi. Effacer l'acteur détruirait « qui
 *  a fait quoi » — l'ordre parle du Mitarbeiter documenté, pas du greffier. */
export function verlaufZeile(e, { aktionName = (c) => c, dateiNamen = {}, maskieren = [] } = {}) {
  const m = (v) => (maskieren && maskieren.length ? namenMaskieren(v, maskieren) : v);
  const flach = (v) => {
    if (v == null || v === "") return "";
    if (typeof v !== "object") return clean(v);
    if (Array.isArray(v)) return v.map(flach).filter(Boolean).join(" · ");
    return Object.entries(v).filter(([, x]) => x != null && x !== "")
      .map(([k, x]) => `${k}: ${flach(x)}`).join(" · ");
  };
  return {
    ...e,
    _aktion: clean(aktionName(e && e.aktion)) || clean(e && e.aktion),
    _rolle: clean((e && e.rolle) || ""),
    // `flach` et non `clean` : un `vorher` peut être un objet (la maison y met
    // parfois un état entier) — `clean` en ferait « [object Object] ».
    vorher: m(flach(e && e.vorher)),
    nachher: m(flach(e && e.nachher)),
    grund: m(flach(e && e.grund)),
    _ref: m(flach(e && e.ref)),
    _details: m(flach(e && e.details)),
    _dateien: (Array.isArray(e && e.dateien) ? e.dateien : [])
      .map((id) => clean(dateiNamen[id] || id)).filter(Boolean).join(", "),
  };
}

// ------------------------------------------------------------
//  LE JOURNAL D'UNE ANNÉE — UN RÉSUMÉ, ET LA PIÈCE LE DIT.
//
//  DÉCISION DE LE PROPRIÉTAIRE (11.09.2026, 16 h 35). Une documentation ANNUELLE rend
//  le journal en RÉSUMÉ par action et par personne, avec les comptes ; le
//  détail complet — chaque acte avec sa personne, son heure, l'avant, l'après,
//  le motif et les pièces — reste réservé au Tag et au Monat. Les tableaux des
//  faits du domaine et les Kennzahlen, eux, ne changent pas pour l'année.
//
//  POURQUOI. Une année de journal, ce sont des milliers de lignes : rendues
//  une à une, elles ne se lisent pas, et la pièce cesse d'être une pièce pour
//  devenir un listing. Le résumé répond à la question qu'on pose vraiment à un
//  document annuel — qui a fait quoi, combien de fois, du quand au quand — et
//  il DIT où aller chercher le reste. Un document qui résume sans le dire
//  serait un document qui ment par omission ; celui-ci porte sa phrase en tête.
//
//  L'ACTEUR RESTE LISIBLE. La colonne « Person » porte le « Wer » du détail,
//  c'est-à-dire l'ACTEUR de l'acte. La règle de l'Einsatzleitung (Wortlaut
//  n°189, reprise du 11.09) couvre les noms qui sont le SUJET d'un acte —
//  jamais celui qui l'a accompli : effacer l'acteur détruirait « qui a fait
//  quoi ». Le résumé ne garde d'ailleurs AUCUNE colonne de sujet (ni `vorher`,
//  ni `nachher`, ni `grund`, ni le renvoi, ni les détails) : c'est par là que
//  le nom écarté revenait avant la reprise, et le résumé ne rouvre pas cette
//  porte.
// ------------------------------------------------------------
/** Les colonnes du résumé annuel. « Anzahl » et « Mit Dateien » sont des
 *  nombres (alignés à droite par `tabelleAus`), les deux bornes des dates. */
export const VERLAUF_JAHR_SPALTEN = [
  ["Aktion", "_aktion"], ["Person", "_person"], ["Rolle", "_rolle"],
  ["Anzahl", "_anzahl", "zahl"], ["Erster Vorgang", "_erster", "datum"],
  ["Letzter Vorgang", "_letzter", "datum"], ["Mit Dateien", "_mitDateien", "zahl"],
];

/** La phrase que porte TOUTE documentation annuelle, en tête : elle dit que le
 *  journal est résumé, et où le détail se trouve. */
export const JAHR_HINWEIS = "Jahresdokumentation: Der Verlauf ist hier je Aktion und Person "
  + "zusammengefasst — mit Anzahl, erstem und letztem Vorgang. Die Fachdaten der Abteilung "
  + "bleiben vollständig. Details je Vorgang: Tages- oder Monatsdokumentation.";

/**
 *  Le journal d'une année, groupé par (action · personne · rôle).
 *
 *  Rend une ligne par groupe : `_anzahl` (combien d'actes), `_erster` et
 *  `_letzter` (les deux bornes, en jours ISO — `FORMAT.datum` les met en forme
 *  allemande), `_mitDateien` (combien de ces actes portent des pièces).
 *
 *  Tri : `Anzahl` DÉCROISSANT d'abord — ce qu'une Abteilung fait le plus
 *  souvent est ce qu'on vient regarder — puis l'action, puis la personne, pour
 *  qu'un même journal rende toujours le même tableau.
 *
 *  `aktionName` est injecté, comme pour `verlaufZeile` : ce module reste
 *  lisible sans React ni i18n.
 */
export function verlaufZusammenfassung(eintraege = [], { aktionName = (c) => c } = {}) {
  const gruppen = new Map();
  for (const e of (Array.isArray(eintraege) ? eintraege : []).filter(Boolean)) {
    const aktion = clean(aktionName(e.aktion)) || clean(e.aktion);
    // « Wer » — l'ACTEUR. Il n'est jamais masqué (voir l'en-tête de section).
    const person = clean(e.akteur);
    const rolle = clean(e.rolle);
    // UN SÉPARATEUR QU'AUCUN LIBELLÉ NE PEUT PORTER. Avec un espace ou une
    // barre, « Schicht zugewiesen » + « Nina » et « Schicht » + « zugewiesen
    // Nina » tomberaient dans le même seau : deux actions distinctes comptées
    // pour une seule, et un résumé faux qui a l'air juste.
    const schluessel = `${aktion}\u0000${person}\u0000${rolle}`;
    let g = gruppen.get(schluessel);
    if (!g) {
      g = { _aktion: aktion, _person: person, _rolle: rolle,
        _anzahl: 0, _erster: "", _letzter: "", _mitDateien: 0 };
      gruppen.set(schluessel, g);
    }
    g._anzahl += 1;
    if (Array.isArray(e.dateien) && e.dateien.length) g._mitDateien += 1;
    // `datumVon` et non `e.ts` seul : le dépôt n'écrit pas toujours `ts`, et
    // une borne vide ferait croire à une action sans date.
    const tag = datumVon(e);
    if (tag) {
      if (!g._erster || tag < g._erster) g._erster = tag;
      if (!g._letzter || tag > g._letzter) g._letzter = tag;
    }
  }
  return [...gruppen.values()].sort((a, b) => b._anzahl - a._anzahl
    || a._aktion.localeCompare(b._aktion) || a._person.localeCompare(b._person));
}

// ------------------------------------------------------------
//  EINSATZLEITUNG — « ne doit prendre en compte que le Mitarbeiter qui est
//  sur „abgerechnet als" ».
//
//  `weekEinsaetze` (lib/woche.js) rend pour chaque Schicht `gm` (gemeldet) et
//  `ab` (abgerechnet), et son champ `name` vaut `ab || gm`.
//
//  L'ORDRE, MOT POUR MOT (11.09.2026, le propriétaire) : « La documentation dans
//  l'Abteilung Einsatzleitung ne doit prendre en compte que le Mitarbeiter qui
//  est sur "abgerechnet als". »
//
//  CE QU'IL VEUT DIRE, ET CE QU'IL NE VEUT PAS DIRE (corrigé le 12.09.2026
//  sur reprise de le propriétaire). La première lecture était étroite : n'entraient
//  que les Schichten dont la case portait un texte. Or l'écran écrit
//  « wie gemeldet » DANS cette case quand elle est vide : une case vide ne dit
//  pas « pas facturé », elle dit « facturé comme déclaré ». La lecture étroite
//  vidait donc le livre — mesuré sur la démo : zéro chantier, quand les vues
//  voisines en montraient treize sur les mêmes données.
//
//  LA RÈGLE TENUE : le nom cité est celui de « Abgerechnet als » quand la case
//  porte un nom, celui du déclaré quand elle est vide. Aucune Schicht n'est
//  écartée. Le REMPLACÉ, lui, n'est jamais nommé : c'est cela, « ne prendre en
//  compte que le Mitarbeiter qui est sur abgerechnet als ».
//
//  `nurGemeldet` nomme donc exactement ceux qui ont été remplacés sur la
//  période et ne sont abgerechnet nulle part ailleurs.
export function einsatzZeilen(einsaetze = []) {
  const alle = Array.isArray(einsaetze) ? einsaetze.filter(Boolean) : [];
  // Le nom qui compte : celui de « Abgerechnet als » quand la case porte un
  // nom, celui du « Gemeldet als » quand elle est vide — car l'écran lui-même
  // écrit « wie gemeldet » dans cette case vide.
  const nameVon = (e) => clean(e.ab) || clean(e.gm);
  // Les REMPLACÉS : ceux dont la case porte un AUTRE nom que le leur. Ce sont
  // eux, et eux seuls, que la documentation ne doit pas nommer.
  const ersetzt = new Set();
  for (const e of alle) {
    const ab = clean(e.ab), gm = clean(e.gm);
    if (ab && gm && ab !== gm) ersetzt.add(gm);
  }
  // Celui qui est remplacé sur une Schicht mais abgerechnet sur une autre de
  // la même période reste lisible partout : il compte, c'est écrit.
  const abgerechnet = new Set(alle.map(nameVon).filter(Boolean));
  const nurGemeldet = [...ersetzt].filter((n) => !abgerechnet.has(n));
  return {
    // `gm` SORT de la ligne : quand un remplacement a eu lieu, le remplacé ne
    // voyage pas avec le document, ni dans une colonne, ni dans un JSON.
    zeilen: alle.map((e) => {
      const rest = { ...e };
      delete rest.gm;
      return { ...rest, name: nameVon(e) };
    }),
    nurGemeldet,
    ersetzt: [...ersetzt],
    // Combien de Schichten sont facturées sous un AUTRE nom que le déclaré.
    abweichend: alle.filter((e) => clean(e.ab) && clean(e.gm) && clean(e.ab) !== clean(e.gm)).length,
    // Plus rien n'est écarté : une case vide veut dire « comme déclaré ».
    ohneAbrechnung: 0,
    gesamt: alle.length,
  };
}

/** Le mot qui remplace un nom écarté. Il dit qu'il y avait là un nom, sans
 *  dire lequel NI POURQUOI : l'ordre du 12.09.2026 interdit que la pièce
 *  révèle d'où vient le nom retenu. Un trou ferait croire qu'il n'y avait
 *  rien ; « [Name entfernt] » ne raconte que le fait. */
export const MASKE_TEXT = "[Name entfernt]";

/** Remplace chaque nom de `namen` dans un texte. Jamais de RegExp : un nom
 *  porte des points, des tirets, parfois une parenthèse — une expression
 *  construite à la volée sur une donnée d'utilisateur est une porte ouverte. */
// 16.10.2026 · BUGS-947 S116-5 — LE MASQUE MANGEAIT LE MILIEU DES MOTS.
//
//  `s.split(nom).join(MASKE_TEXT)` remplace la SOUS-CHAINE, sans egard pour
//  ce qui l'entoure : masquer « Ali » transformait « Alina Weber » en
//  « [Name entfernt]na Weber ». Le nom d'Alina n'etait donc ni masque ni
//  intact — il etait MUTILE, dans une piece qui part au client. Et la piece
//  devenait illisible : « [Name entfernt]na » ne dit meme pas qu'il y avait
//  la un nom entier. Ce code tourne en production (`buecher/einsatzleitung.js`).
//
//  Deux gestes, et aucune RegExp construite sur une donnee d'utilisateur —
//  la raison ecrite au-dessus tient toujours :
//   ① on ne remplace qu'une occurrence dont les DEUX voisins ne sont pas des
//      lettres (ni des chiffres) : « Ali » dans « Alina » est refuse, « Ali »
//      dans « Ali Demir » et « (Ali) » passent ;
//   ② les noms LES PLUS LONGS d'abord : sans cela, masquer « Ali » avant
//      « Ali Demir » laisserait « [Name entfernt] Demir » — le nom de famille
//      en clair, et plus aucun moyen de l'atteindre.
const istBuchstabe = (c) => !!c && /[\p{L}\p{N}]/u.test(c);

export function namenMaskieren(text, namen = []) {
  let s = String(text == null ? "" : text);
  if (!s) return s;
  const sortiert = (namen || []).map((n) => clean(n)).filter((n) => n.length >= 2)
    .sort((a, b) => b.length - a.length);   // ② le plus long gagne
  for (const nom of sortiert) {
    let i = s.indexOf(nom);
    while (i !== -1) {
      // ① les bords : une lettre ou un chiffre collé veut dire qu'on est au
      //    milieu d'un autre mot, et on ne touche pas au milieu d'un mot.
      const vor = s[i - 1];
      const nach = s[i + nom.length];
      if (istBuchstabe(vor) || istBuchstabe(nach)) {
        i = s.indexOf(nom, i + 1);
        continue;
      }
      s = s.slice(0, i) + MASKE_TEXT + s.slice(i + nom.length);
      i = s.indexOf(nom, i + MASKE_TEXT.length);
    }
  }
  return s;
}

// ------------------------------------------------------------
//  LE DOCUMENT.
// ------------------------------------------------------------
/** Le mot que porte un document dont la période n'a rien vu. Une période vide
 *  rend un document qui le DIT — jamais une page blanche, jamais rien du
 *  tout : « il ne s'est rien passé » est une information, et elle se prouve. */
export const LEER_TEXT = "In diesem Zeitraum wurde in dieser Abteilung nichts erfasst. "
  + "Das Dokument bleibt gültig: es belegt, dass keine Vorgänge vorliegen.";

/**
 *  Assemble le document complet.
 *
 *  LE JOURNAL SUIT LA PÉRIODE (décision du 11.09.2026, 16 h 35) : `tag` et
 *  `monat` rendent chaque acte en détail, `jahr` rend le résumé par action et
 *  par personne et l'annonce en tête. Les faits du domaine (`abschnitte`) et
 *  les Kennzahlen, eux, sont les mêmes pour les trois périodes.
 *
 *  @param abteilung   une entrée d'`ABTEILUNGEN`
 *  @param spanne      `periodeSpanne(...)`
 *  @param verlauf     les entrées du journal DÉJÀ filtrées (domaine + période)
 *  @param abschnitte  [{ titel, spalten, objekte, hinweis? }] — les faits du
 *                     domaine, dans l'ordre où ils doivent paraître
 *  @param erstelltVon { name, rolle }
 *  @param ausArchiv   combien des entrées viennent des ARCHIVES du journal
 *  @param maskieren   les noms que cette Abteilung ne prend pas en compte
 */
export function dokumentBauen({ abteilung, spanne, verlauf = [], abschnitte = [],
  erstelltVon = null, aktionName = (c) => c, dateiNamen = {},
  ausArchiv = 0, maskieren = [] } = {}) {
  if (!abteilung) throw new Error("Abteilung fehlt");
  if (!spanne) throw new Error("Zeitraum fehlt");
  const eintraege = (Array.isArray(verlauf) ? verlauf : []).filter(Boolean)
    .slice().sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));

  const bloecke = [];
  const warnungen = [];
  let fakten = 0;

  // Les faits du domaine d'abord : ce qui EXISTE, avant l'histoire de
  // comment on y est arrivé. C'est l'ordre dans lequel on relit un dossier.
  for (const a of (abschnitte || []).filter(Boolean)) {
    const t = tabelleAus({ titel: a.titel, spalten: a.spalten, objekte: a.objekte, akzent: a.akzent, restFelder: true });
    fakten += t.anzahl;
    if (a.hinweis) bloecke.push(textBlock(a.hinweis, "hinweis"));
    bloecke.push(t.block);
    if (t.leereSpalten.length)
      warnungen.push(`${a.titel}: ${t.leereSpalten.join(", ")}`);
  }

  // Puis le journal — qui a fait quoi, quand, pourquoi, avec quelles pièces.
  //
  // DÉCISION DE LE PROPRIÉTAIRE (11.09.2026, 16 h 35) : l'ANNÉE le rend en RÉSUMÉ par
  // action et par personne ; le Tag et le Monat gardent le détail complet, mot
  // pour mot comme avant. Les deux tableaux sortent du même `tabelleAus` et
  // portent donc la même discipline de colonne vide.
  const namen = [...new Set((maskieren || []).map(clean).filter(Boolean))];
  const istJahr = spanne.art === "jahr";
  const jz = istJahr
    ? tabelleAus({
      titel: "Verlauf — Zusammenfassung je Aktion und Person",
      spalten: VERLAUF_JAHR_SPALTEN,
      objekte: verlaufZusammenfassung(eintraege, { aktionName }),
    })
    : tabelleAus({
      titel: "Verlauf — jeder Vorgang mit Person, Zeit, Grund und Belegen",
      spalten: VERLAUF_SPALTEN,
      objekte: eintraege.map((e) => verlaufZeile(e, { aktionName, dateiNamen, maskieren: namen })),
    });
  bloecke.push(jz.block);

  const archiv = Math.max(0, Number(ausArchiv) || 0);
  const kpis = [
    { label: "Vorgänge im Verlauf", wert: String(eintraege.length) },
    { label: "Erfasste Datensätze", wert: String(fakten) },
    { label: "Beteiligte Personen",
      wert: String(new Set(eintraege.map((e) => clean(e.akteur)).filter(Boolean)).size) },
    { label: "Zeitraum", wert: spanne.label || spanne.schluessel },
  ];
  // 11.09.2026, REPRISE — LE DOCUMENT DIT D'OÙ VIENT SON JOURNAL.
  // La fenêtre vive n'en garde que 500 entrées ; une documentation ANNUELLE
  // est donc faite pour moitié d'archives. `verlaufFuer` comptait déjà les
  // entrées venues de là et personne ne le rendait : celui qui relit une
  // année doit savoir que la pièce a bien été chercher au-delà de la fenêtre,
  // sinon il ne peut pas distinguer « rien ne s'est passé » de « on n'a pas
  // regardé ». C'est un KPI, pas une note de bas de page.
  if (archiv > 0) kpis.push({ label: "Davon aus dem Archiv", wert: String(archiv) });
  // 11.09.2026, 16 h 35 — LE RÉSUMÉ DIT COMBIEN D'ACTES IL RÉSUME.
  // Sans ce compte, « quatorze lignes » pourrait aussi bien vouloir dire
  // quatorze actes que quatorze mille : le lecteur ne saurait pas ce qu'il
  // tient. « Vorgänge im Verlauf » compte les actes, celui-ci dit qu'ils ont
  // tous été repliés dans le tableau au-dessous — et les deux doivent
  // s'accorder, sinon le résumé a perdu quelque chose en route.
  if (istJahr) kpis.push({ label: "Vorgänge zusammengefasst", wert: String(eintraege.length) });

  const kopf = [kpiBlock(kpis)];
  // La phrase du résumé vient EN TÊTE, avant tout le reste : celui qui ouvre la
  // pièce doit savoir avant de lire qu'il ne verra pas chaque acte, et où le
  // détail se trouve.
  if (istJahr) kopf.push(textBlock(JAHR_HINWEIS, "hinweis"));
  if (!eintraege.length && !fakten) kopf.push(textBlock(LEER_TEXT, "hinweis"));
  if (archiv > 0)
    kopf.push(textBlock(`${archiv} der aufgeführten Vorgänge stammen aus dem Verlaufs-Archiv: `
      + "das laufende Verlaufsbuch hält nur die letzten 500 Einträge, ältere werden archiviert. "
      + "Beide Quellen sind hier zusammengeführt und doppelte Einträge nur einmal gezählt.", "hinweis"));
  // La règle propre à l'Einsatzleitung, DANS la pièce : un filtre qui retranche
  // en silence est un mensonge. On dit la règle, on dit combien de noms elle
  // couvre — et on ne recopie surtout pas les noms qu'elle exclut.
  // ============================================================
  //  12.09.2026, ORDRE DE LE PROPRIÉTAIRE — LA RÈGLE NE SORT PAS DANS LA PIÈCE.
  //  « Sur la documentation de l'Einsatzleitung, ça ne doit pas sortir sur le
  //  document PDF ou sur un commentaire que tu as pris le nom dans la colonne
  //  "abgerechnet als". » Le document nomme les hommes, un point ; il
  //  n'explique pas d'où vient le nom, ne cite pas la colonne, ne compte pas
  //  les remplacements. La règle reste entière dans le code et dans ce
  //  commentaire, qui ne voyage pas.
  // ============================================================
  if (warnungen.length)
    kopf.push(textBlock("Spalten ohne jeden Inhalt in diesem Zeitraum — "
      + warnungen.join(" | "), "hinweis"));

  return neuesDokument({
    titel: `Dokumentation — ${abteilung.label}`,
    untertitel: `${PERIODE_LABEL[spanne.art] || spanne.art}: ${spanne.label || spanne.schluessel}`,
    meta: [
      ["Abteilung", abteilung.label],
      ["Zeitraum", `${tagLabel(spanne.von)} – ${tagLabel(spanne.bis)}`],
      ["Erstellt von", erstelltVon ? clean(erstelltVon.name) || "—" : "—"],
      ["Rolle", erstelltVon ? clean(erstelltVon.rolle) || "—" : "—"],
    ],
    bloecke: [...kopf, ...bloecke],
    querformat: true,   // onze colonnes de journal ne tiennent pas en portrait
    dateiname: dokuDateiname({ abteilungId: abteilung.id, spanne }),
  });
}

// ------------------------------------------------------------
//  LES POSTFÄCHER — « le Baustellen-Postfach doit pouvoir être téléchargeable
//  ainsi que le Fahrzeug-Postfach ».
//
//  Le contenu d'un Postfach est fait de PIÈCES (LN, factures, tickets de
//  carburant, photos, documents du véhicule). On en produit une archive, et
//  la LISTE qui dit ce qu'elle contient — sans la liste, une archive de
//  trente photos nommées `file-1757…` n'est pas un dossier, c'est un tas.
// ------------------------------------------------------------
/** Un nom de fichier sûr, qui garde son extension. Deux pièces homonymes ne
 *  s'écrasent pas dans l'archive : la seconde reçoit son rang. */
export function archivName(roh, rang, gesehen = null) {
  const s = clean(roh) || `Datei-${rang}`;
  const punkt = s.lastIndexOf(".");
  const basis = (punkt > 0 ? s.slice(0, punkt) : s).replace(/[^\p{L}\p{N}_ .-]+/gu, "-").slice(0, 80).trim() || `Datei-${rang}`;
  const ext = punkt > 0 ? s.slice(punkt).replace(/[^\w.]+/g, "").slice(0, 10) : "";
  let name = `${String(rang).padStart(3, "0")}_${basis}${ext}`;
  if (gesehen) {
    let n = 2;
    while (gesehen.has(name)) { name = `${String(rang).padStart(3, "0")}_${basis}-${n}${ext}`; n += 1; }
    gesehen.add(name);
  }
  return name;
}

/** Le document d'inventaire d'un Postfach (rendu en PDF, joint à l'archive). */
export function postfachVerzeichnis({ art, titel, stuecke = [], erstelltVon = null } = {}) {
  const t = tabelleAus({
    titel: "Inhalt des Postfachs",
    spalten: [["Nr.", "nr"], ["Datei", "datei"], ["Art", "art"], ["Datum", "datum", "datum"],
      ["Hinterlegt von", "wer"], ["Bemerkung", "notiz"]],
    objekte: (stuecke || []).map((s, i) => ({ ...s, nr: String(i + 1) })),
  });
  // 16.10.2026 · BUGS-947 S117-1 — LE TROISIÈME APPELANT N'AVAIT PAS DE NOM.
  // `repository.js#archivMitBelegen` passe `art: "dokumentation"` ; cette
  // fonction ne connaissait que « fahrzeug », et tout le reste retombait sur
  // « Baustellen-Postfach ». Le ZIP « mit Belegen » d'une documentation
  // portait donc un inventaire intitulé « Baustellen-Postfach » et un fichier
  // `Josan_Postfach_Baustelle_…pdf` : un mauvais nom sur une pièce d'archive,
  // qui se range sous un numéro et que quelqu'un ouvrira dans dix ans.
  const istDoku = art === "dokumentation";
  return neuesDokument({
    titel: istDoku ? "Inhaltsverzeichnis der Dokumentation"
      : art === "fahrzeug" ? "Fahrzeugpostfach" : "Baustellen-Postfach",
    untertitel: clean(titel),
    meta: [
      ["Stücke", String((stuecke || []).length)],
      ["Erstellt von", erstelltVon ? clean(erstelltVon.name) || "—" : "—"],
    ],
    bloecke: [
      textBlock("Dieses Verzeichnis liegt dem Archiv bei. Jede Zeile entspricht einer "
        + "Datei im Archiv; die Nummer am Dateinamen ist die Nummer in dieser Liste.", "hinweis"),
      t.block,
    ],
    dateiname: (istDoku ? "Josan_Dokumentation_" : `Josan_Postfach_${art === "fahrzeug" ? "Fahrzeug" : "Baustelle"}_`)
      .concat(dateiTeil(clean(titel)) || "Dossier", ".pdf"),   // AUD-D18-001
  });
}

// ============================================================
//  11.09.2026, 22 h 45 — WORTLAUT 191 : LA DOCUMENTATION SE LIT À L'ÉCRAN
//  AVANT DE PARTIR. le propriétaire : « on doit d'abord voir la documentation en
//  amont, avant de pouvoir la télécharger ou l'envoyer à la Geschäftsführung ».
//  L'écran ne montrait qu'un résumé (sections et comptes) ; le document lui
//  même (le même objet que le PDF) est désormais rendu sur la page, et les
//  deux sorties (PDF, envoi) restent fermées tant que CETTE documentation-là,
//  même Abteilung, même période, même date, n'a pas été montrée.
// ============================================================
/** La clé de ce que l'écran a montré : Abteilung, période et date du choix. */
export const vorschauSchluessel = ({ abteilungId, art, datum, fokus = "", mitProtokoll = false, mitBelegen = false, mitBildern = false } = {}) =>
  `${clean(abteilungId)}|${clean(art) || "tag"}|${clean(datum)}|${clean(fokus).toLowerCase()}|${mitProtokoll ? "p" : ""}|${mitBelegen ? "b" : ""}|${mitBildern ? "i" : ""}`;

/** Télécharger ou envoyer n'est permis qu'après avoir VU cette documentation-là. */
export function ausgabeFreigegeben(vorschau, auswahl) {
  return !!(vorschau && vorschau.dok && vorschau.schluessel === vorschauSchluessel(auswahl || {}));
}

export const AUSGABE_SPERRE_TEXT =
  "Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.";

/** rev-dokumentation 3 (11.11.2026) — SEULE LA DERNIÈRE DEMANDE COMPTE.
 *  L'écran lance une lecture (aperçu, archive) puis l'homme change d'Abteilung
 *  ou de date avant la réponse : la réponse tardive affichait l'aperçu ou
 *  l'archive du choix QUITTÉ (n°18 de l'audit). `neu()` frappe un jeton et
 *  périme les précédents ; `gilt(jeton)` dit si la réponse est encore la bonne. */
export function letzteAnfrage() {
  let n = 0;
  return { neu: () => (n += 1), gilt: (jeton) => jeton === n };
}

/** rev-dokumentation 4 (11.11.2026) — la clé React d'une ligne d'Abschnitt.
 *  Deux objets peuvent porter le même titre (deux maisons homonymes, deux
 *  Nebenkosten « — ») : `key={a.titel}` donnait deux clés égales et React
 *  mélangeait les lignes (n°17 de l'audit). La position fait la différence. */
export const abschnittSchluessel = (a, i) => `${i}·${(a && a.titel) || ""}`;

/** rev-dokumentation 14 (11.11.2026, parcours 088-1) — hors ligne, l'écran ne
 *  construit AUCUNE pièce : elle se dirait « gültig … keine Vorgänge » sur des
 *  lectures tombées, et PDF/Senden la numéroteraient. Le mot est dit tout de suite. */
export const OHNE_NETZ_TEXT = "Ohne Netz wird keine Dokumentation erstellt — sie belegt nur, was gelesen werden konnte.";
