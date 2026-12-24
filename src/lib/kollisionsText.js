// ============================================================
//  kollisionsText.js — CE QUE LA MAISON DIT QUAND DEUX MAINS ÉCRIVENT
//  LA MÊME CHOSE, ET CE QU'ELLE DIT DE CE QU'ELLE RETIENT.
//
//  05.09.2026 · S97 « Zwei Hände auf derselben Zelle », remesure.
//
//  CE QUE LE SCÉNARIO DEMANDE, mot pour mot, dans son tableau d'impact :
//  « Speicher/conflit — 1 conflit dit en clair, saisie gardée "verweigert" ·
//  bandeau + Diagnose → Warteschlange · AUTEUR, HEURE ET VALEUR DU SERVEUR
//  NOMMÉS ». Et sa signature d'échec : « le conflit dit en anglais technique
//  ("409 conflict") au lieu d'une phrase ».
//
//  CE QUI EXISTAIT. La phrase du conflit (`KOLLISION_MELDUNG`) est bonne et
//  elle est en allemand — « Daten wurden zwischenzeitlich geändert. Bitte
//  prüfen Sie die neue Version. » — mais elle ne nomme RIEN : ni quand
//  l'autre a écrit, ni ce qui est au serveur. Et la saisie retenue, elle,
//  se disait à l'écran par sa CLEF DE MAGASIN : le bandeau du pied de menu
//  affichait `plan:week:14.09-20.09.26`, la Diagnose affichait en plus
//  « Grund: kollision ». Un identifiant technique et un mot-jeton : c'est
//  exactement le « 409 conflict » que le scénario range parmi ses échecs,
//  écrit dans une autre langue de machine.
//
//  CE QUE CE MODULE FAIT, et rien d'autre : il TRADUIT en phrases ce que le
//  magasin sait déjà. Il est PUR — aucun accès au magasin, aucun effet — pour
//  que le banc le joue sans navigateur et que `storage.js` (la primitive la
//  plus basse, qui n'importe rien) n'ait pas à le connaître : ce sont les
//  ÉCRANS qui l'appellent.
//
//  CE QU'IL NE PEUT PAS DIRE, et il ne fait pas semblant : L'AUTEUR. La table
//  `app_state` porte `key`, `value`, `version`, `updated_at` — et aucune
//  colonne d'auteur (migration 20260717000000, l.97). Nommer « qui » exige
//  une colonne et une migration, c'est-à-dire un geste de Proprietaire : la
//  cellule reste donc rendue à l'heure et à la valeur, et le manque est dit
//  dans `offen`, pas maquillé par un « jemand » qui aurait l'air d'un nom.
// ============================================================
import { tt } from "../i18n.js";
import { berlinZeit } from "./dates.js";

// ------------------------------------------------------------
//  ① CE QUE LA SAISIE PORTE — le nom humain d'une clef de magasin.
//  On ne mappe QUE ce dont on est sûr ; tout le reste garde sa clef brute,
//  parce qu'une clef vraie vaut mieux qu'un nom inventé.
// ------------------------------------------------------------
const FESTE_SCHLUESSEL = {
  "plan:index": "Wochen-Übersicht",
  "app:stammdaten": "Stammdaten",
  "app:ui": "Anzeige-Einstellungen",
  "state:conf2": "Bestätigungen",
  "state:eventlog": "Verlauf", "state:notifv2": "Benachrichtigungen",   // L-P028-K1 : la clé de la cloche avait pour nom « state:notifv2 » dans le bandeau
  "state:lohn": "Lohn",
  "state:lohnsaetze": "Stundenlöhne", "state:lohnabzug_fuhrpark": "Fuhrpark-Abzüge", "state:lohnpfaendung": "weitere Lohnabzüge", "state:lohnsonderfall": "Lohn-Sonderfälle", "state:lohneinstellungen": "Lohn-Einstellungen", "state:azkeinstellungen": "AZK-Einstellungen", "state:azkkorrektur": "AZK-Korrekturen", "state:nachweis": "Stundennachweise",
  "state:verwaltung": "Verwaltung",
  "state:antraege": "Anträge",
  "state:abschluss": "Monatsabschluss",
  "state:durchfuehrung": "Durchführung",
  "state:fuhrpark": "Fuhrpark",
  "state:unterkunft": "Unterkunft", "state:unterkunft_zuordnungen": "Unterkunft · Zuordnungen", "state:unterkunft_vertraege": "Unterkunft · Verträge", "state:unterkunft_zahlungen": "Unterkunft · Zahlungen", "state:unterkunft_entscheidungen": "Unterkunft · Entscheidungen", "state:nichtkonformitaeten": "Abweichungen", "state:auditmappen": "Audit-Mappe",   // A6 23.12 : « Weitere Daten » ne disait pas quelle saisie était refusée
  "state:material": "Material",
  // S067-1 : `saat.js` ecrit `state:personalakte` ; une collision sur cette
  // clef montrait la clef brute a qui n'ecrit pas de code.
  "state:personalakte": "Personalakte",
  // 05.09.2026 (verificateur de la vague « front-end premium ») — LA CLEF
  // NOMMEE N'EXISTAIT PAS. Cette table promet, quinze lignes plus haut, de « ne
  // mapper QUE ce dont on est sur ». Elle portait pourtant une clef « dateien »
  // NUE, qu'aucun module n'ecrit : le magasin du module Dateien porte le
  // suffixe _status, et les photos vivent a part sous leur propre magasin.
  // Cette ligne ne pouvait donc jamais s'afficher — et le banc
  // interaktion.backup-portee la comptait, a juste titre, comme un magasin
  // oublie de la sauvegarde. Nommees ici : les deux clefs REELLES.
  "state:dateien_status": "Dateien",
  "state:baustellenfotos": "Baustellen-Fotos",
  "state:anwesen": "Anwesenheit",
  // 28.09.2026 · UPDATE 14, n°461 — LES VINGT CINQ CLEFS DU MIROIR ÉTAIENT
  // MUETTES. `spiegelSchreiben` (App.jsx l. 1229) refusait vingt cinq clefs
  // avec une seule et même phrase, qui n'en nommait aucune ; le relevé
  // `docs/UPDATES-13/U14-blobs-contre-tables.md` (section 2) les liste. Cette
  // table en connaissait sept. Les dix huit qui manquaient entrent ici, et
  // AUCUNE N'EST INVENTÉE : chaque nom est celui que l'écran donne déjà à la
  // donnée. La promesse du haut de table tient toujours — une clef hors table
  // ne reçoit pas de nom, et le message se passe alors de nom (voir
  // `kollisionsMeldung`), plutôt que de montrer « state:xyz ».
  // l-revue-b (11.11.2026) : sept clés qu'un Mitarbeiter écrit (Antrag hors
  // ligne, document, Fahrgemeinschaft…) sortaient brutes dans la Leiste. Noms
  // pris à l'écran, aucun inventé.
  "state:fuelreq": "Kraftstoff-Anfragen", "state:sonstige_antraege": "Sonstige Anträge", "state:dokumente": "Dokumente",
  "state:fahrgemeinschaften": "Fahrgemeinschaften", "state:fahrgemeinschaft": "Fahrten", "state:notation": "Bewertungen", "state:ln_postfach": "LN-Postfach",   // NUIT 21.11 : « Fahrten » (onglet de FahrgemeinschaftBereich) — les Fahrten saisies à la main
  "state:koordination": "Koordination",
  "state:msgs": "Nachrichten",
  "state:ln": "Leistungsnachweise",
  "state:finanzen": "Finanzen",
  "state:qualis": "Nachweise & Qualifikationen",
  "state:ist": "Ist-Zeiten",
  "state:showroom": "Showroom",
  "state:hinweise": "Baustellen-Hinweise",
  "state:rechnreg": "Rechnungsausgang-Register",
  "state:dispoprofiles": "Disposition-Zugänge",
  "state:dispomsgs": "Interne Post",
  "state:psaq": "PSA-Quittungen",
  "state:verf": "Verfügbarkeit",
  "state:wa": "WhatsApp-Versand",
  "state:lohnabschluss": "Lohn-Freigabe", "state:lohnfreigabe": "Lohn-Freigaben",
  "state:conf": "Wochen-Bestätigung",
  "state:fuelwk": "Kraftstoff-Woche",
  "state:brett": "Schwarzes Brett",
  "state:brettack": "Lesebestätigungen am Schwarzen Brett",
};

/** Le nom lisible de ce qu'une entrée de la file contient. Rendu : `{text, roh}`
 *  — `text` se montre, `roh` reste disponible pour l'infobulle : on n'efface
 *  jamais la clef, on cesse seulement d'en faire la seule chose lisible. */
/** K3-FIX-BEISEITE · 29.10.2026 — « Kopieren » d une saisie mise de côté : un blob (app:stammdaten) pèse des centaines de Ko — le presse-papiers le prend mal et un message ne le porte pas. Par entrée, KOPIER_GRENZE caractères au plus ; la coupe se DIT, avec les deux nombres ; l entrée entière reste au Papierkorb de l appareil. */ export const KOPIER_GRENZE = 20000; export function kopierText(eintraege, grenze = KOPIER_GRENZE) { return (eintraege || []).map((x) => { const j = typeof (x && x.json) === "string" ? x.json : ""; const kurz = j.length > grenze ? `${j.slice(0, grenze)}\n… ${tt("gekürzt")}: ${grenze} / ${j.length} ${tt("Zeichen — der vollständige Eintrag liegt im Papierkorb dieses Geräts.")}` : j; return `${schluesselText(x && x.key).text}\n${kurz}`; }).join("\n\n"); } export function schluesselText(key) {
  const roh = String(key == null ? "" : key).trim();
  if (!roh) return { text: tt("Unbekannte Eingabe"), roh: "" };
  if (Object.prototype.hasOwnProperty.call(FESTE_SCHLUESSEL, roh)) {
    return { text: tt(FESTE_SCHLUESSEL[roh]), roh };
  }
  const woche = /^plan:week:(.+)$/.exec(roh);
  if (woche) return { text: `${tt("Wochenplan")} ${woche[1]}`, roh };
  if (/^file:/.test(roh)) return { text: tt("Datei"), roh };
  if (/^foto:/.test(roh)) return { text: tt("Foto"), roh };
  if (/^chat:/.test(roh)) return { text: tt("Chat"), roh }; if (/^state:eventlog_tag_/.test(roh)) return { text: tt("Verlauf"), roh };   // PORTE-3 13.12 (prod 19:05) : les tranches du jour du Verlauf (lib/verlauf.js EVENTLOG_TAG_PRAEFIX), « state:eventlog_tag_* » paraissait tel quel
  if (/^backup:/.test(roh)) return { text: tt("Sicherung"), roh };
  const lesefehler = /^lesefehler:(.+)$/.exec(roh); if (lesefehler) return { text: tt(lesefehler[1]), roh };   // T44 I2 : le nom d'une requête tombée (lib/lesefehlerKanal.js)
  return { text: roh, roh };
} /** PORTE-3 13.12 (prod 19:05) : ce qui va À L'ÉCRAN — une clé sans nom de la maison (text === roh, « state: », « * ») devient « Weitere Daten », jamais la clé brute ; schluesselText garde sa convention (kollisionsMeldung s'y fie). */ export function anzeigeText(key) { const s = schluesselText(key); return !s.text || s.text === s.roh || /state:|\*|^[a-z_]+:/.test(s.text) ? tt("Weitere Daten") : s.text; }

// ------------------------------------------------------------
//  ② POURQUOI ELLE EST RETENUE — une phrase, jamais un jeton.
//  Les causes sont celles de `storage.js` (`HALTEGRUENDE` + « netz » +
//  « bestaetigt ») : ce module n'en invente aucune et n'en oublie aucune.
// ------------------------------------------------------------
const GRUND_SATZ = {
  kollision: "Jemand anderes hat inzwischen gespeichert — deine Eingabe wird automatisch zusammengeführt und gesendet.",
  verweigert: "Der Server hat diese Eingabe abgelehnt — sie wird nie von allein gesendet.",
  sitzung: "Die Sitzung war abgelaufen — die Eingabe geht von allein raus, sobald du wieder angemeldet bist.",
  bestaetigt: "Von dir freigegeben — sie geht beim nächsten Versand raus.",
  netz: "Kein Netz — sie geht von allein raus, sobald du wieder online bist.",
  veraltet: "Diese Eingabe lag zu lange ohne Netz — sie geht erst raus, wenn du sie noch einmal angesehen und freigegeben hast.",   /* QCM O3 (30.10.2026) */
};

/** La cause d'une entrée retenue, dite en une phrase. Une cause inconnue ne
 *  se maquille pas : elle retombe sur celle du tunnel, la seule qui repart
 *  toute seule — c'est déjà ce que fait `ausstehendeSchreibungen`. */
export function haltGrundSatz(grund) {
  const g = String(grund == null ? "" : grund).trim() || "netz";
  return tt(GRUND_SATZ[g] || GRUND_SATZ.netz);
}

// ------------------------------------------------------------
//  ②bis CE QUE *CE GESTE-CI* A FAIT RETENIR — et non ce qui traînait déjà.
//
//  06.09.2026 · S41 (confirmation KONF2 ROUGE, `offen[0]` de la ronde 21 h 37)
//  — LE MÊME DÉFAUT QUE CELUI DU BANDEAU, RESTÉ VIVANT DANS LA VERWALTUNG.
//
//  `VerwaltungBereich` demandait à la file « reste-t-il une entrée retenue sur
//  `state:verwaltung` ou `state:personalakte` ? » et criait, pour toute réponse
//  oui, « Nicht gesendet — die Sitzung war abgelaufen ». Deux mensonges dans
//  une seule ligne :
//
//   · L'ÉCHEC N'AVAIT PAS EU LIEU. `dokumentSpeichern` écrit les DEUX clefs
//     (n°403 : le sensible dans la Personalakte, le planifiable dans
//     Verwaltung). Un refus RLS sur la Personalakte gare une entrée
//     « verweigert » dont ce module dit lui-même qu'elle « ne repartira
//     jamais de allein ». Dès lors CHAQUE enregistrement suivant — même
//     parfaitement passé — affichait ⛔ et, par le `return`, sautait
//     `setForm(null)` : le formulaire restait ouvert, la personne recliquait,
//     et le second clic créait un SECOND document (`uid()` neuf). Le doublon
//     du n°401 (K-0151), refabriqué par l'alarme censée le dire.
//   · LA CAUSE ÉTAIT FAUSSE. `wartetAufBestaetigung` vaut vrai pour les TROIS
//     motifs de `HALTEGRUENDE` (`sitzung`, `kollision`, `verweigert`) et la
//     phrase n'en nommait qu'un — un refus de droits envoyait se reconnecter.
//
//  LA RÈGLE, et elle est petite : une entrée n'appartient à CE geste que si
//  son horodatage a bougé — `ausstandMerken` pose `ts:Date.now()` à chaque
//  mise en file — ou si elle vient d'apparaître. Ce qui était déjà là,
//  inchangé, n'est pas de nous. Pur, comme tout ce module : le banc le joue
//  sans navigateur, l'écran lui passe ce que `ausstehendeSchreibungen` rend.
// ------------------------------------------------------------
/** L'instantané `{clef: ts}` des clefs surveillées, pris AVANT l'écriture. */
export function ausstandStempel(eintraege, keys) {
  const wichtig = new Set(keys || []);
  const m = {};
  for (const e of eintraege || []) if (e && wichtig.has(e.key)) m[e.key] = e.ts;
  return m;
}
/** L'entrée que CE geste vient de faire retenir, ou `null`. `vorher` est
 *  l'instantané pris avant l'écriture ; une entrée dont le `ts` n'a pas bougé
 *  attendait déjà, et ne raconte donc pas ce geste-ci. */
export function neuZurueckgehalten(eintraege, keys, vorher) {
  const wichtig = new Set(keys || []);
  const alt = vorher || {};
  // 14.10.2026 : une session morte ne RETIENT plus (la saisie repart seule),
  // mais ce geste-ci n'est PAS parti — l'écran ne doit pas dire « gespeichert ».
  // Elle compte donc ici, avec sa cause, comme une collision ou un refus.
  return (eintraege || []).find((e) => e && (e.wartetAufBestaetigung || e.grund === "sitzung" || e.grund === "verweigert") && wichtig.has(e.key)
    && !(Object.prototype.hasOwnProperty.call(alt, e.key) && alt[e.key] === e.ts)) || null;
}

// ------------------------------------------------------------
//  ③ QUAND — l'heure de la maison (Europe/Berlin), jamais un horodatage brut.
// ------------------------------------------------------------
export function zeitText(ts) {
  if (ts == null || ts === "") return "";
  const d = typeof ts === "number" ? new Date(ts) : ts;
  const iso = d instanceof Date ? (isNaN(d) ? null : d.toISOString()) : String(ts);
  if (!iso) return "";
  const s = berlinZeit(iso);
  return s === "—" ? "" : s;
}

// ------------------------------------------------------------
//  ④ LA LIGNE DU BANDEAU ET DE LA DIAGNOSE — quoi · pourquoi · quand.
// ------------------------------------------------------------
/** Rendu : `{was, warum, wann, roh}` — quatre morceaux, pour que chaque écran
 *  les dispose à sa façon sans réécrire la règle. */
const KONTO_URSACHE = {
  konto_unbekannt: "Ohne angemeldetes Konto gespeichert — bitte prüfen",
  konto_rueckkehr: "Gespeichert, als ein anderes Konto angemeldet war — bitte prüfen",
  teil_umfang: "Nur ein Teil war sichtbar — bitte prüfen", sensibel: "Derselbe Wert wurde inzwischen von jemand anderem geändert — bitte entscheiden",   // LOT G 1 (11.11.2026) : garée pour un champ sensible (lib/offlineSensibel.js)
};
// l-revue-b (11.11.2026) · P094-01 : les causes de GARAGE de la fusion H2
// (storage.js `h2ParkGrund`). Une saisie garée ne part jamais seule : la phrase
// du grund « kollision » (« … wird automatisch zusammengeführt und gesendet »)
// était fausse pour elle, et « Jemand anderes » aussi pour un dépôt au
// rechargement. Phrases sur le modèle de H2-ter (« … — bitte prüfen »).
const H2_URSACHE = {
  vorab_ohne_ausgangsstand: "Beim Schließen der Seite gesichert, noch nicht gesendet — bitte prüfen",
  ohne_ausgangsstand: "Auf dem Server steht inzwischen etwas anderes — bitte prüfen",
  positionell: "Die Reihenfolge wurde inzwischen geändert — bitte prüfen",
  liste_ohne_id: "Dieselbe Liste wurde inzwischen geändert — bitte prüfen",
};
const GEPARKT_SONST = "Wartet auf deine Entscheidung — bitte prüfen";
/** La phrase d'une saisie GARÉE, par cause (`eintrag.geparkt.ursache`) — la même
 *  pour le tiroir du bureau et pour la Leiste (P094-01 = P091-3). Vide sans cause. */
export function geparktSatz(ursache) {
  const u = String(ursache || "");
  if (!u) return "";
  return tt(Object.hasOwn(KONTO_URSACHE, u) ? KONTO_URSACHE[u] : Object.hasOwn(H2_URSACHE, u) ? H2_URSACHE[u] : GEPARKT_SONST);
}
export function haltZeile(eintrag) {
  const e = eintrag || {};
  const s = schluesselText(e.key);
  const zuGross = haltGesten(e).zuGross;   // H2-bis tour 6 : le motif d'une entrée garée spur_zu_gross (les autres ne changent pas)
  const konto = e.geparkt ? geparktSatz(e.geparkt.ursache) : "";   // H2-ter : la cause d'une entrée garée pour son compte ou sa portée (RAPPORTS/H2-TER/PHRASES.md) · P094-01 : et les causes de fusion H2 — garée = jamais envoyée seule
  return { was: s.text, roh: s.roh, warum: zuGross ? tt("zu groß, um die Kollegen-Version zu sichern") : konto ? konto : haltGrundSatz(e.grund), wann: zeitText(e.ts), zuGross };
}

// ------------------------------------------------------------
//  ⑤ CE QUI EST AU SERVEUR — l'heure et la valeur, nommées.
//
//  `serverStand` arrive de `window.storage.set` (src/supabase.js), qui relit
//  la ligne au moment du refus. Il peut manquer (relecture elle-même refusée
//  par RLS, hors ligne au mauvais instant) : alors on ne dit rien de plus,
//  et la phrase du conflit reste celle qu'elle a toujours été.
// ------------------------------------------------------------
const KURZ = 120;

/** La valeur du serveur, réduite à ce qui tient dans une phrase. On ne coupe
 *  jamais au milieu sans le dire : le « … » est la marque de la coupe. */
export function serverWertKurz(wert) {
  if (wert == null) return "";
  const s = typeof wert === "string" ? wert : (() => { try { return JSON.stringify(wert); } catch { return String(wert); } })();
  const t = s.replace(/\s+/g, " ").trim();
  if (!t) return "";
  return t.length > KURZ ? `${t.slice(0, KURZ).replace(/[\uD800-\uDBFF]$/, "")}…` : t;   // audit 11.11 (mod-lib T8) : jamais une demi-paire (émoji coupé → « � »)
}

/** La phrase qui NOMME l'état du serveur. Vide quand on ne sait rien — un
 *  écran ne doit jamais afficher « seit — » ni « Fassung null ». */
export function serverStandSatz(stand) {
  const s = stand || {};
  const wann = zeitText(s.updated_at || s.updatedAt || null);
  const wert = serverWertKurz(s.value);
  const fassung = s.version == null ? "" : String(s.version);
  if (!wann && !wert && !fassung) return "";
  const teile = [];
  if (wann) teile.push(`${tt("Am Server steht seit")} ${wann}`);
  else teile.push(tt("Am Server steht"));
  if (fassung) teile.push(`${tt("Fassung")} ${fassung}`);
  const kopf = teile.join(" · ");
  return wert ? `${kopf}: ${wert}` : `${kopf}.`;
}

/** Le message COMPLET d'un refus d'écriture : la phrase que la maison dit
 *  déjà (`basis`, venue de `schreibFehlerText` + `tt`), suivie de l'état du
 *  serveur quand on a pu le lire. `schreibFehlerText` n'est PAS touchée —
 *  deux bancs l'épinglent mot pour mot (agenten-nachspiel l.90, agenten-axe
 *  l.404) et cette phrase-là reste la sienne. */
export function schreibFehlerSatz(fehler, basis) {
  const kopf = String(basis == null ? "" : basis);
  const zusatz = fehler && fehler.serverStand ? serverStandSatz(fehler.serverStand) : "";
  if (!zusatz) return kopf;
  return kopf ? `${kopf} — ${zusatz}` : zusatz;
}

// ------------------------------------------------------------
//  ⑥ LE REFUS DU MIROIR, QUI NOMME ENFIN LA DONNÉE.
//
//  28.09.2026 · UPDATE 14 (section 5, sixième point resté à trancher) ·
//  n°461 (c).
//
//  CE QUI EXISTAIT. `spiegelSchreiben` (App.jsx l. 1229) porte vingt cinq
//  clefs et sortait pour toutes la même phrase : « Ein anderes Gerät war
//  schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird
//  aktualisiert. » La personne apprenait qu'elle avait perdu quelque chose,
//  sans jamais apprendre QUOI. Ce module savait déjà traduire une clef en
//  nom (`schluesselText`, ci-dessus) et personne ne l'appelait là.
//
//  LA RÈGLE, la même que partout ici : on ne fabrique pas de nom. Une clef
//  que la table ne connaît pas rend sa propre valeur brute — `schluesselText`
//  le dit en rendant `text === roh`. Dans ce cas-là le message ne montre PAS
//  « state:xyz », qui n'est pas une phrase : il reste exactement la phrase
//  que la maison dit depuis le 06.08. Même convention que `schreibFehlerSatz`
//  juste au-dessus : la phrase de base arrive déjà traduite, ce module ne la
//  touche pas — deux bancs l'épinglent mot pour mot (n°428 l. 131).
// ------------------------------------------------------------
/** Le refus d'une écriture du miroir, la donnée nommée devant la phrase.
 *
 *  01.10.2026 · F3, update 14 — ET MAINTENANT LA LIGNE. Le livrable de
 *  l'update dit : « le message ne se produit plus qu'entre deux appareils sur
 *  la MÊME LIGNE d'une table, et il NOMME LA LIGNE ». Tant que `app:stammdaten`
 *  était un bloc, nommer la clé était tout ce qu'on pouvait faire — « deux
 *  personnes qui éditent deux salariés différents écrivent la même ligne ».
 *  Depuis que l'écriture passe par la ligne (`lib/stammdatenZeilen.js`), le
 *  refus sait DE QUI il parle, et le taire serait un manque.
 *
 *  `ziel` est facultatif : les vingt-quatre autres clés n'ont pas de ligne et
 *  gardent exactement le message d'hier. */
export function kollisionsMeldung(key, basis, ziel) {
  const satz = String(basis == null ? "" : basis);
  const s = schluesselText(key);
  const benannt = !!s.roh && s.text !== s.roh;
  //  LA LIGNE REMPLACE LA CLEF, elle ne s'y ajoute pas. « Stammdaten ·
  //  Mitarbeiter Max Muster » dirait deux fois le même domaine ; la ligne est
  //  plus précise que la clef, et c'est elle qui doit se lire. Sans ligne
  //  connue, la phrase est mot pour mot celle du 28.09.
  const z = zeilenText(ziel);
  const kopf = z.text || (benannt ? s.text : "");
  if (!kopf) return satz;
  return satz ? `„${kopf}“: ${satz}` : `„${kopf}“`;
}

// ------------------------------------------------------------
//  ⑦ LA LIGNE, NOMMÉE — et jamais inventée.
//
//  01.10.2026 · F3 (update 14, clauses 218 à 220 ; Wortlaut 277 et 281).
//
//  `ziel` arrive de `lib/stammdatenZeilen.js` sous la forme
//  `{tabelle, id, name}`. La règle est celle du haut de ce fichier, sans
//  exception : on ne mappe QUE ce dont on est sûr. Une table hors de la liste
//  ci-dessous ne reçoit pas de nom de table ; une ligne sans `name` se dit par
//  sa CLEF, qui est vraie, et jamais par un « Unbekannt » qui aurait l'air
//  d'un fait. `name: null` et `name: ""` sont deux choses différentes en
//  amont — ici les deux se lisent pareil, parce qu'une chaîne vide ne nomme
//  personne non plus.
// ------------------------------------------------------------
const FESTE_TABELLEN = {
  mitarbeiter: "Mitarbeiter",
  lohn_stundensaetze: "Stundenlöhne",
  lohn_funktionszusaetze: "Funktionszuschläge",
};

/** Rendu : `{text, roh}`, même contrat que `schluesselText` — `roh` reste
 *  disponible pour l'infobulle, on n'efface jamais la clef de la ligne. */
export function zeilenText(ziel) {
  const z = ziel || null;
  if (!z || typeof z !== "object") return { text: "", roh: "" };
  const tabelle = String(z.tabelle == null ? "" : z.tabelle).trim();
  const id = String(z.id == null ? "" : z.id).trim();
  const name = typeof z.name === "string" && z.name.trim() ? z.name.trim() : "";
  const roh = tabelle && id ? `${tabelle}|${id}` : (tabelle || id);
  const wer = name || id;
  if (!wer) return { text: "", roh };
  const tab = Object.prototype.hasOwnProperty.call(FESTE_TABELLEN, tabelle)
    ? tt(FESTE_TABELLEN[tabelle]) : "";
  return { text: tab ? `${tab} ${wer}` : wer, roh };
}

// ------------------------------------------------------------
//  ⑥ LES GESTES D'UNE ENTRÉE RETENUE — H2-bis tour 5 (06.11.2026, décision du coordinateur).
//  Une entrée garée se décide UNE PAR UNE (« Prüfen & senden » sur sa ligne). Une entrée garée
//  `spur_zu_gross` n'a PAS d'envoi : les valeurs du collègue n'ont aucun lieu sûr au-delà de 64 Kio.
//  Elle offre « Meine Version als Datei sichern » (puis le Papierkorb) et « Version des Kollegen
//  behalten » (le Papierkorb). Pur ; banc : src/__tests__/h2bis/h2bis-tour5.test.js
// ------------------------------------------------------------
export function haltGesten(eintrag) {
  const e = eintrag || {};
  const zuGross = !!(e.wartetAufBestaetigung && e.geparkt && e.geparkt.ursache === "spur_zu_gross");
  return { senden: !!e.wartetAufBestaetigung && !zuGross, datei: zuGross, verwerfen: true, zuGross };
}
