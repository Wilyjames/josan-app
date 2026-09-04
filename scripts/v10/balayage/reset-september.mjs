// ============================================================
//  V10 · BALAYAGE — LE RESET DE SEPTEMBRE, SECOND TEMPS :
//  RETIRER LES TÉMOINS DE TEST DES RÉFÉRENCES QUI SURVIVENT.
//
//  ORDRE DE WILFRID, 04.09.2026, 22 h 25 : « je veux vraiment tout, sauf les
//  67 Mitarbeiter, les 44 voitures et les 24 articles ». La session a précisé
//  ce qui est la MAISON et reste : les 8 Kunden, le catalogue des fonctions et
//  les taux horaires, les règles de pause, les 6 vrais Dokumenttypen, les
//  comptes/profils/rôles, les réglages. Les 5 Unterkünfte, toutes de test,
//  partent — ce territoire repart de zéro.
//
//  ──────────────────────────────────────────────────────────────
//  LE GESTE SE JOUE EN DEUX TEMPS, ET CELUI-CI EST LE SECOND
//
//  ① LE WERKSRESET DE L'APP (`werksReset`, src/modules/demo/global.js,
//    bouton « Werksreset » de l'écran Diagnose). C'est WILFRID qui clique.
//    Il prend d'abord sa photo complète (`backup:werksreset:latest`, via
//    `sicherungAblegen` — une photo du vide n'écrase jamais une photo pleine),
//    puis il efface TOUTES LES SAISIES : `KOMPLETT_LEEREN` (les semaines, les
//    messages, les Anträge, les Berichte, les Ziele, les Aufgaben, la paie des
//    mois, les cloches, le Verlauf, les documents, les protocoles…), et il
//    vide la part OPÉRATIONNELLE des magasins mixtes (state:material →
//    bewegungen/rueckgaben/audit ; state:fuhrpark → zuordnungen/ereignisse/
//    kfzKosten ; state:verwaltung → schulungen/kostenPositionen/
//    psaBestellungen/urlaubFreigaben/medizinischZugriffe ; state:unterkunft →
//    belegungen/zahlungen de chaque logement ; state:fuelreq ; state:statistik ;
//    state:koordination).
//    CE QU'IL GARDE, et c'est le point : LES RÉFÉRENCES. `app:stammdaten`
//    (Mitarbeiter, Kunden, Funktionen, règles), `state:lohnsaetze` (les taux —
//    ils se PARAMÈTRENT), `state:fuhrpark.fahrzeuge` + `versicherungen`,
//    `state:material.inventar`, `state:unterkunft.unterkuenfte`,
//    `state:verwaltung.dokumentTypen` + `maDokumente` + `maFunktionen` +
//    `urlaubKonto` (le DROIT à congé) + `psaArtikel`, `state:personalakte`,
//    `state:qualis`, `state:dispoprofiles`, `state:lohnkonfig`,
//    `state:unterkunft_regeln`. Règle du lieu, écrite partout dans la maison :
//    ce qui se PARAMÈTRE reste, ce qui se SAISIT part.
//
//  ② CET OUTIL. Le Werksreset ne peut pas faire le second temps : les témoins
//    de campagne (P-R01-VOLLZEIT, P-R12-FLOTTE, P-TEST40-Kegel…) sont des
//    RÉFÉRENCES, exactement comme les 67 personnes réelles — la sortie d'usine
//    les garde tous ou les emporte tous. RESET-SEPTEMBER-INVENTAR.md §5 le dit
//    en toutes lettres : « il faut donc un geste nouveau, qui n'existe pas
//    aujourd'hui ». Le voici. Il ne touche QUE des références, il ne touche
//    JAMAIS une saisie, et il n'exige PAS que le Werksreset ait déjà été joué —
//    les deux temps sont indépendants (le bilan rappelle seulement si des
//    saisies dorment encore en base).
//
//  ──────────────────────────────────────────────────────────────
//  LA RÈGLE, ET LA LEÇON QU'ELLE A COÛTÉE
//
//  RESET-SEPTEMBER-INVENTAR.md §4.3, verbatim : « Le premier filtre essaye ne
//  cherchait que les marqueurs `P-*` et `FINALTEST`. Il rendait `state:antraege`
//  à 11 de test sur 14, et donnait les 3 restants comme réels : ils s'appellent
//  `T14-MA-B`, `T14-MA-B` et `T4-MA-STORNO`. […] Un geste construit sur
//  « efface ce qui ressemble à du test » laissera derrière lui toutes les
//  cohortes qu'il ne connaît pas. » D'où la règle, et c'est la seule :
//
//    ON RETIRE PAR LISTE NOMMÉE, JAMAIS PAR RESSEMBLANCE.
//
//  La MARQUE (`istZeuge` : un nom qui COMMENCE par `P-`, `T<chiffre>-` ou
//  `TEST`) n'est PAS le critère de retrait. Elle est une SECONDE serrure : un
//  nom de la liste qui ne la porterait pas est refusé, et un nom marqué qui
//  n'est pas dans la liste est IMPRIMÉ sous les yeux de l'opérateur — et
//  laissé en place. C'est un préfixe et pas une ressemblance : « Contest GmbH »
//  porte « test » au milieu et n'est pas un témoin.
//
//  Les nombres attendus après le geste sont ceux de Wilfrid, et ils sont une
//  CONDITION : si l'un d'eux ne serait pas atteint (66 Mitarbeiter au lieu de
//  67), l'outil imprime la différence et NE TOUCHE À RIEN.
//
//  ──────────────────────────────────────────────────────────────
//  CE QU'IL FAIT, ET RIEN D'AUTRE
//    1. DEUX TEMPS, comme `produktion-putzen.mjs`. Sans `--anwenden`, il
//       n'écrit RIEN : il lit, il montre, il s'arrête. Une serrure de code
//       (`schreibenErlaubt`, faux à l'import) verrouille les deux seules
//       portes d'écriture — un outil de production dont le défaut écrit est
//       un piège.
//    2. IL NE SUPPRIME JAMAIS UNE CLEF ENTIÈRE. Chaque clef est RELUE, filtrée
//       et RÉÉCRITE avec tous ses autres champs intacts (`...S`).
//    3. IL SAUVEGARDE AVANT D'ÉCRIRE. Chaque clef touchée est d'abord recopiée
//       telle quelle sous `backup:reset-september:<clef>:<horodatage>` — même
//       canal que `WERKSRESET_BACKUP_KEY` (`backup:*`, une ligne de
//       `app_state`). L'insertion est `on conflict do nothing` : une
//       sauvegarde ne s'écrase jamais.
//    4. IL EMPORTE LES ORPHELINS DU TÉMOIN, JAMAIS PLUS. Le taux horaire d'un
//       témoin (`state:lohnsaetze.loehne[maId]`), ses pièces
//       (`state:verwaltung.maDokumente` + leur part sensible dans
//       `state:personalakte.dokumente`), ses Nachweise (`state:qualis`), sa
//       fonction et son droit à congé, et les références mortes vers un
//       véhicule / un logement / un article retiré. Une référence qui pointe
//       vers un objet qui n'existe plus n'est pas une donnée : c'est une
//       panne en attente.
//    5. IL N'IMPRIME JAMAIS UN SECRET : ni le jeton, ni la référence du
//       projet en entier, ni le contenu d'une clef. Des noms — ceux que
//       RESET-SEPTEMBER.md publie déjà — et des nombres.
//    6. IL LAISSE UNE TRACE (garde n°158) : `reset_september_angewandt` au
//       Verlauf (`state:eventlog`), dans la forme exacte de `logEreignis`,
//       avec les comptes avant/après famille par famille.
//    7. IL ÉCRIT SOUS COMPARE-AND-SWAP, même contrat que le client
//       (`src/supabase.js storage.set`, migration 20260806000000) :
//       `where key = … and version = <la version lue>`. Si quelqu'un a écrit
//       entre-temps, ZÉRO ligne est touchée et l'outil s'arrête en le disant.
//    8. IL RETIRE LES ACCÈS DE CAMPAGNE, PAS LES COMPTES QUI SONT DERRIÈRE.
//       04.09.2026, 23 h 05 — Wilfrid tranche : « oui, les deux doivent
//       partir ». Les sept `p-rolle-*@josan-test.invalid` de
//       `state:dispoprofiles` et l'entrée `T12-C` de
//       `app:stammdaten.baustellenAdr` entrent dans la liste nommée. Mais
//       `state:dispoprofiles` est un INDEX D'ÉCRAN : le compte Supabase
//       (`auth.users`) derrière chaque accès a une vie séparée, et cet outil
//       n'écrit QUE `public.app_state`. `scripts/v10/oeil/rollen-konten.mjs`,
//       qui a créé ces comptes, ne sait que LISTER et CRÉER — il n'a aucune
//       option de suppression. Le bilan le dit et nomme les sept : leur
//       suppression est un geste de console, à la main de Wilfrid.
//       LES ACCÈS RÉELS NE BOUGENT PAS : un e-mail hors de la liste nommée
//       reste, et un e-mail de la liste sans le domaine de campagne est
//       refusé — la même double serrure que partout ailleurs ici.
//
//       ANCIEN TEXTE, gardé pour dire ce qui a changé : « `state:dispoprofiles`
//       et les huit accès
//       `p-rolle-*@josan-test.invalid` sont NOMMÉS au bilan et LAISSÉS :
//       Wilfrid a tranché que les comptes/profils/rôles sont la maison, et
//       RESET-SEPTEMBER.md §« reste à trancher » ①  recommandait déjà de les
//       garder (ce sont les instruments de mesure, pas des données). » — La
//       recommandation valait tant que la campagne courait ; l'exploitation
//       commence, Wilfrid a tranché l'inverse, et c'est lui qui décide.
//
//  Même chemin d'accès que `produktion-putzen.mjs` et `migration-anwenden.mjs` :
//  jeton sbp_ du coffre Windows par `jeton-lesen.ps1`, référence du projet lue
//  dans `.env` (jamais imprimée), SQL par l'API de gestion Supabase. Tous les
//  chemins sont ABSOLUS, dérivés de `import.meta.url` (leçon K-0997).
//
//  Usage : node scripts/v10/balayage/reset-september.mjs [--pruefen]
//          node scripts/v10/balayage/reset-september.mjs --anwenden
//  `--anwenden` est LE GESTE DE WILFRID. Aucun agent ne le joue.
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

// ------------------------------------------------------------
//  LES CLEFS
// ------------------------------------------------------------
const APP_STATE = "public.app_state";
const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_MAX = 500;                       // src/lib/verlauf.js — la fenêtre vive
export const STAMMDATEN_KEY = "app:stammdaten"; // src/lib/lohnsaetze.js
export const LOHNSAETZE_KEY = "state:lohnsaetze";
export const FUHRPARK_KEY = "state:fuhrpark";   // src/modules/fuhrpark/repository.js
export const MATERIAL_KEY = "state:material";   // src/modules/material/repository.js
export const UNTERKUNFT_KEY = "state:unterkunft"; // src/modules/unterkunft/repository.js
export const VERWALTUNG_KEY = "state:verwaltung"; // src/modules/verwaltung/repository.js
export const PERSONALAKTE_KEY = "state:personalakte";
export const QUALIS_KEY = "state:qualis";
export const UK_ZUORDNUNG_KEY = "state:unterkunft_zuordnungen";
export const UK_VERTRAG_KEY = "state:unterkunft_vertraege";
export const UK_ZAHLUNG_KEY = "state:unterkunft_zahlungen";
/** L'index des accès Disposition : e-mail → profil (src/lib/roles.js,
 *  `dispoEintragFaellig` l'écrit dès la première entrée d'un accès). */
export const DISPOPROFILES_KEY = "state:dispoprofiles";

/** Le préfixe des sauvegardes de CE geste — même famille que
 *  `WERKSRESET_BACKUP_KEY` (`backup:werksreset:latest`, src/lib/backup.js). */
export const BACKUP_PRAEFIX = "backup:reset-september";

/** Les clefs qui portent une référence et que l'outil LIT. */
export const GELESENE_KEYS = [
  STAMMDATEN_KEY, LOHNSAETZE_KEY, FUHRPARK_KEY, MATERIAL_KEY, UNTERKUNFT_KEY,
  VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY,
  UK_ZUORDNUNG_KEY, UK_VERTRAG_KEY, UK_ZAHLUNG_KEY, DISPOPROFILES_KEY,
  "state:lohnkonfig",
];

/** Les clefs de SAISIE qu'on lit pour RAPPELER l'autre temps — jamais écrites. */
export const SAISIE_KEYS = ["plan:index", "state:msgs", "state:antraege", "state:lohn", "state:anwesen"];

// ------------------------------------------------------------
//  LA LISTE NOMMÉE — mesurée en lecture seule les 02. et 03.09.2026
//  (docs/AUTOPILOT/V10/RESET-SEPTEMBER.md § « Ce qui PART — nommément »,
//   RESET-SEPTEMBER-INVENTAR.md §4.3). Écrite en dur parce qu'elle a été LUE.
// ------------------------------------------------------------
export const ZEUGEN = {
  /** 9 sur 76 — les six semis `P-R01-*` du dossier R01 et les trois de la
   *  cohorte de juillet, celle-là même que le premier filtre avait manquée. */
  mitarbeiter: [
    "P-R01-BUERO", "P-R01-GERING36", "P-R01-TEILZEIT80", "P-R01-TZ80-OHNE-Z",
    "P-R01-VOLLZEIT", "P-R01-WERKSTUDENT", "T14-MA-B", "T14-MA-C", "T4-MA-STORNO",
  ],
  /** Aucun. Les 8 clients sont la maison — y compris « DB InfraGO (Demo) »,
   *  que Wilfrid a gardé (il porte son origine dans son nom, pas la marque). */
  kunden: [],
  /** 4 sur 48. RESET-SEPTEMBER-INVENTAR.md §4.3 en comptait 6 (donc 42) ;
   *  RESET-SEPTEMBER.md en nomme 4 (donc 44), et c'est le chiffre que Wilfrid
   *  a redit le 04.09 (« les 44 voitures »). On ne retire que ce qui est
   *  NOMMÉ : les deux autres, s'ils existent, seront imprimés sous
   *  « marqués hors liste » et laissés à sa décision. */
  fahrzeuge: ["P-N344-FZ", "P-R12-FLOTTE", "P-R12-PROTOKOLL", "P-R12-WERKSTATT"],
  /** 3 sur 27. */
  material: ["P-A3-ZYKLUS-KABEL", "P-R11-A10-LOESCHEN-mtdwt609", "P-TEST40-Kegel"],
  /** 5 sur 5 — aucune Unterkunft réelle n'existe en base. */
  unterkuenfte: [
    "P-TEST49-Unterkunft", "P-TEST51-FRIST-NAH", "P-TEST51-LEER-OHNE-BAUSTELLE",
    "P-TEST51-TEILBELEGT", "P-TEST69-VERTRAG",
  ],
  /** 1 sur 7. Les six autres sont les vrais types (Bahnarzt-Untersuchung,
   *  Ausbildungs- & FIT-Zertifikate, Aufenthaltstitel, Arbeitserlaubnis,
   *  Prüfungsschein, Psychologische Untersuchung). */
  dokumenttypen: ["P-R07-A10-CASCADE-TYP"],
  /** 04.09.2026, 23 h 05 — WILFRID TRANCHE : « oui, les deux doivent partir ».
   *  1 sur 1, mesurée au run du 04.09 : le carnet d'adresses de chantier
   *  (`Baustelle → adresse`) ne porte qu'une entrée, et c'est un témoin. Elle
   *  part dans la MÊME réécriture de `app:stammdaten` que les Mitarbeiter —
   *  jamais une clef entière, jamais une écriture de plus. */
  baustellenAdr: ["T12-C"],
  /** 7 sur 15, LUS en production le 04.09.2026 par le run `--pruefen` de cet
   *  outil même (et non recopiés d'un fichier du dépôt : `rollen-konten.mjs`
   *  connaît ONZE comptes de campagne, mais `state:dispoprofiles` n'inscrit un
   *  accès qu'à sa PREMIÈRE entrée dans la Disposition — quatre des onze n'y
   *  sont jamais entrés).
   *  LES HUIT QUI RESTENT SONT LA MAISON : les comptes de rôle que Wilfrid a
   *  créés le 04.09 à 06 h 10 et les personnes réelles. Un e-mail qui n'est pas
   *  dans cette liste RESTE, quoi qu'il arrive ; un e-mail de cette liste qui
   *  ne finirait pas par `@josan-test.invalid` serait REFUSÉ (double serrure).
   *  Les quatre comptes de campagne du dépôt qui ne sont PAS ici — unterkunft,
   *  fahrgemeinschaft, projektmanager (Q13, 03.09) et le Mitarbeiter de q26 —
   *  n'ont jamais ouvert la Disposition : l'index ne les porte pas, et cet
   *  outil n'invente rien. Ils sortiront de `rollen-konten.mjs` le jour où
   *  quelqu'un supprimera les comptes eux-mêmes. */
  dispoprofiles: [
    "p-rolle-master@josan-test.invalid",
    "p-rolle-chefin@josan-test.invalid",
    "p-rolle-lohn@josan-test.invalid",
    "p-rolle-einsatzleiter@josan-test.invalid",
    "p-rolle-verwaltung@josan-test.invalid",
    "p-rolle-fuhrpark@josan-test.invalid",
    "p-rolle-kraftstoff@josan-test.invalid",
  ],
};

/** Les nombres de Wilfrid, 04.09.2026. Ce sont des CONDITIONS d'écriture.
 *  23 h 00 : le « 67 » du 03.09 comptait une fiche « Neuer Mitarbeiter » vide comme
 *  réelle ; Wilfrid a supprimé les deux fiches vides à la main (77 → 75), il reste
 *  donc 75 − 9 témoins = 66 Mitarbeiter réels. */
/*  04.09.2026, 23 h 05 — WILFRID TRANCHE LES DEUX SIGNALEMENTS DU PREMIER
 *  RUN : « oui, les deux doivent partir ». Ils entrent donc dans la liste
 *  nommée et cessent d'être « signalés, jamais touchés ».
 *   · `baustellenAdr` : 1 entrée, `T12-C`, mesurée le 04.09 — attendu 0 ;
 *   · `dispoprofiles` : 15 accès, dont 7 de campagne — attendu 8. */
export const ERWARTET = {
  mitarbeiter: 66, kunden: 8, fahrzeuge: 44,
  material: 24, dokumenttypen: 6, unterkuenfte: 0,
  baustellenAdr: 0, dispoprofiles: 8,
};

/** L'ordre d'affichage, et les mots pour le dire. */
export const FAMILIEN = [
  ["mitarbeiter", "Mitarbeiter", STAMMDATEN_KEY + ".mitarbeiter"],
  ["kunden", "Kunden", STAMMDATEN_KEY + ".kunden"],
  ["fahrzeuge", "Fahrzeuge", FUHRPARK_KEY + ".fahrzeuge"],
  ["material", "Material", MATERIAL_KEY + ".inventar"],
  ["dokumenttypen", "Dokumenttypen", VERWALTUNG_KEY + ".dokumentTypen"],
  ["unterkuenfte", "Unterkünfte", UNTERKUNFT_KEY + ".unterkuenfte"],
  ["baustellenAdr", "Baustellen-Adressen", STAMMDATEN_KEY + ".baustellenAdr"],
  ["dispoprofiles", "Zugänge (Disposition)", DISPOPROFILES_KEY],
];

// ------------------------------------------------------------
//  LES RÈGLES PURES (aucune I/O — c'est par elles que l'outil se juge)
// ------------------------------------------------------------

const clean = (v) => String(v == null ? "" : v).trim();
const norm = (v) => clean(v).toLowerCase();

/** LA MARQUE d'un témoin de campagne : un nom qui COMMENCE par `P-`,
 *  `T<chiffre>-` ou `TEST` — la convention que les ticks se sont donnée depuis
 *  le 20.07 (RESET-SEPTEMBER.md, « La règle, en une phrase »).
 *
 *  C'EST UN PRÉFIXE, PAS UNE RESSEMBLANCE, et c'est tout le sujet : « Contest
 *  GmbH » porte « test » au milieu de son nom et n'est le témoin de personne ;
 *  « Protest AG », « Attestation » non plus. Un `indexOf("TEST") >= 0` aurait
 *  emporté un client réel — la faute que ce fichier existe pour ne pas faire.
 *
 *  ET CE N'EST PAS LE CRITÈRE DE RETRAIT. `bereinige` retire par la LISTE
 *  NOMMÉE ; la marque n'est qu'une seconde serrure sur cette liste, et le
 *  révélateur qui imprime à l'opérateur ce qui est marqué SANS être nommé. */
export function istZeuge(name) {
  return /^(P-|T\d+-|TEST)/i.test(clean(name));
}

/** LA MARQUE D'UN ACCÈS DE CAMPAGNE : le domaine `@josan-test.invalid`.
 *
 *  Pourquoi une SECONDE marque, et pas `istZeuge` : un e-mail ne se lit pas
 *  comme un nom d'objet. La RFC 2606 réserve `.invalid` à ce qui ne doit
 *  JAMAIS résoudre — aucune personne réelle ne reçoit son courrier là. C'est
 *  une serrure plus sûre qu'un préfixe pour une adresse : elle ne peut pas
 *  emporter `p.dupont@…` (qui commence pourtant par « p- » une fois normalisé
 *  à la va-vite), et elle ne rate aucun compte de la campagne, quel que soit
 *  le nom que `rollen-konten.mjs` lui a donné.
 *
 *  Les onze comptes de campagne connus du dépôt sont tous des
 *  `p-rolle-*@josan-test.invalid` (scripts/v10/oeil/rollen-konten.mjs) : ils
 *  portent donc les DEUX marques. Les comptes réels de Wilfrid, eux, n'en
 *  portent aucune. */
export function istZugangZeuge(mail) {
  return /@josan-test\.invalid$/i.test(clean(mail));
}

/** Les familles dont l'objet EST son nom : une liste de chaînes (`kunden`)
 *  ou les CLEFS d'un carnet — `baustellenAdr` (Baustelle → adresse) et
 *  `dispoprofiles` (e-mail → profil d'accès). */
export const NAMEN_FAMILIEN = new Set(["kunden", "baustellenAdr", "dispoprofiles"]);

/** La marque qui fait office de seconde serrure, famille par famille. */
export const MARKEN = { dispoprofiles: istZugangZeuge };
export const markeVon = (familie) => MARKEN[familie] || istZeuge;

/** L'ensemble nommé d'une famille, comparé sans casse ni blancs de bord :
 *  `P-R11-A10-LOESCHEN-mtdwt609` porte des minuscules, et une différence de
 *  casse ne doit pas faire manquer un témoin — ce qui ferait rater le compte
 *  attendu, donc refuser le geste (fail-safe, jamais fail-open). */
const nameSet = (liste) => new Set((liste || []).map(norm));

/** Le nom sous lequel un objet se présente, famille par famille. Un véhicule
 *  a DEUX noms possibles (`name` et `kennzeichen`) : les témoins du Fuhrpark
 *  ont été nommés par la mesure sans qu'elle dise lequel des deux champs elle
 *  lisait — on regarde donc les deux, et le premier qui répond gagne. */
export function namenVon(familie, e) {
  if (NAMEN_FAMILIEN.has(familie)) return [clean(e)];
  if (familie === "fahrzeuge") return [clean(e && e.name), clean(e && e.kennzeichen)].filter(Boolean);
  return [clean(e && e.name)];
}

/** Le nom à IMPRIMER (le premier qui existe), ou « (sans nom) ». */
export const anzeigeName = (familie, e) => namenVon(familie, e)[0] || "(sans nom)";

/** Le tri d'UNE famille. Rend { behalten, entfernt, markiertOhneListe,
 *  fehlend, verweigert } :
 *   · `entfernt` — l'objet est NOMMÉ dans la liste ET porte la marque ;
 *   · `verweigert` — nommé mais SANS la marque : on ne le touche pas, et on
 *     le dit (la liste a pu vieillir, un nom a pu être réattribué) ;
 *   · `markiertOhneListe` — marqué mais pas nommé : LAISSÉ, imprimé ;
 *   · `fehlend` — nommé mais introuvable en base (déjà parti, ou renommé). */
export function familieTrennen(familie, liste, zeugen = ZEUGEN[familie]) {
  const soll = nameSet(zeugen);
  const marke = markeVon(familie);
  const behalten = [], entfernt = [], markiertOhneListe = [], verweigert = [];
  const gesehen = new Set();
  for (const e of (Array.isArray(liste) ? liste : [])) {
    const namen = namenVon(familie, e);
    const treffer = namen.find((n) => soll.has(norm(n)));
    if (treffer) {
      gesehen.add(norm(treffer));
      if (marke(treffer)) { entfernt.push(e); continue; }
      verweigert.push({ e, name: treffer });
      behalten.push(e);
      continue;
    }
    if (namen.some((n) => marke(n))) markiertOhneListe.push(anzeigeName(familie, e));
    behalten.push(e);
  }
  const fehlend = (zeugen || []).filter((n) => !gesehen.has(norm(n)));
  return { behalten, entfernt, markiertOhneListe, fehlend, verweigert };
}

const alsListe = (v) => (Array.isArray(v) ? v : []);
const alsObjekt = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const idsVon = (liste) => new Set(alsListe(liste).map((e) => e && e.id).filter(Boolean));
/** Filtre une liste sur un champ d'identifiant ; rend { neu, weg }. */
function ohneRef(liste, felder, ids) {
  const L = alsListe(liste);
  const trifft = (e) => e && felder.some((f) => e[f] != null && ids.has(e[f]));
  return { neu: L.filter((e) => !trifft(e)), weg: L.filter(trifft).length };
}
/** Retire d'un objet les clefs nommées ; rend { neu, weg }. */
function ohneSchluessel(obj, ids) {
  const O = alsObjekt(obj);
  const neu = {}; let weg = 0;
  for (const [k, v] of Object.entries(O)) { if (ids.has(k)) weg++; else neu[k] = v; }
  return { neu, weg };
}

/** LE TRI COMPLET, sur l'état LU. Aucune I/O, aucune écriture : c'est la
 *  fonction que le banc éprouve, et c'est elle qui décide de tout.
 *
 *  `zustand` porte les valeurs DÉJÀ analysées de chaque clef (ou null) :
 *    { stammdaten, lohnsaetze, fuhrpark, material, unterkunft, verwaltung,
 *      personalakte, qualis, ukZuordnungen, ukVertraege, ukZahlungen }
 *
 *  Rend { familien, waisen, neu, ids, abweichungen } :
 *   · `familien[nom]` = { behalten, entfernt, … } (voir `familieTrennen`) ;
 *   · `waisen` = ce qui pointait vers un témoin, par clef puis par champ ;
 *   · `neu` = la valeur COMPLÈTE à réécrire, clef par clef — seulement les
 *     clefs qui changent, et chacune garde tous ses champs (`...S`) ;
 *   · `abweichungen` = les comptes attendus qui ne seraient PAS atteints.
 *     Non vide ⇒ le geste est refusé. */
export function bereinige(zustand = {}, { zeugen = ZEUGEN, erwartet = ERWARTET } = {}) {
  const sd = alsObjekt(zustand.stammdaten);
  const fp = alsObjekt(zustand.fuhrpark);
  const mat = alsObjekt(zustand.material);
  const uk = alsObjekt(zustand.unterkunft);
  const vw = alsObjekt(zustand.verwaltung);
  const pa = alsObjekt(zustand.personalakte);
  const ls = alsObjekt(zustand.lohnsaetze);
  const qs = alsListe(zustand.qualis);
  // Les deux carnets — leurs CLEFS sont les porteurs de nom.
  const adr = alsObjekt(sd.baustellenAdr);
  const dp = alsObjekt(zustand.dispoprofiles);

  const familien = {
    mitarbeiter: familieTrennen("mitarbeiter", sd.mitarbeiter, zeugen.mitarbeiter),
    kunden: familieTrennen("kunden", sd.kunden, zeugen.kunden),
    fahrzeuge: familieTrennen("fahrzeuge", fp.fahrzeuge, zeugen.fahrzeuge),
    material: familieTrennen("material", mat.inventar, zeugen.material),
    dokumenttypen: familieTrennen("dokumenttypen", vw.dokumentTypen, zeugen.dokumenttypen),
    unterkuenfte: familieTrennen("unterkuenfte", uk.unterkuenfte, zeugen.unterkuenfte),
    baustellenAdr: familieTrennen("baustellenAdr", Object.keys(adr), zeugen.baustellenAdr),
    dispoprofiles: familieTrennen("dispoprofiles", Object.keys(dp), zeugen.dispoprofiles),
  };

  // Les identifiants des partants — la seule chose par quoi un orphelin se
  // reconnaît. Doctrine U0.1 : l'identifiant d'abord, jamais le nom (un
  // homonyme partirait avec lui).
  const maIds = idsVon(familien.mitarbeiter.entfernt);
  const fzIds = idsVon(familien.fahrzeuge.entfernt);
  const artIds = idsVon(familien.material.entfernt);
  const ukIds = idsVon(familien.unterkuenfte.entfernt);
  const typIds = idsVon(familien.dokumenttypen.entfernt);

  const waisen = {};
  const neu = {};
  const merke = (key, feld, n) => { if (n) { (waisen[key] || (waisen[key] = {}))[feld] = n; } };

  // ── app:stammdaten — les TROIS familles qui y vivent, en UNE réécriture.
  //  `baustellenAdr` est un carnet `Baustelle → adresse` : on garde les clefs
  //  retenues et leur valeur, on n'en réécrit aucune. Une seule écriture pour
  //  les trois : la clef n'est jamais touchée deux fois, donc jamais deux
  //  fenêtres de collision là où une suffit.
  const adrNeu = Object.fromEntries(familien.baustellenAdr.behalten.map((b) => [b, adr[b]]));
  if (familien.mitarbeiter.entfernt.length || familien.kunden.entfernt.length
    || familien.baustellenAdr.entfernt.length) {
    neu[STAMMDATEN_KEY] = { ...sd,
      mitarbeiter: familien.mitarbeiter.behalten,
      ...(Array.isArray(sd.kunden) ? { kunden: familien.kunden.behalten } : {}),
      ...(sd.baustellenAdr ? { baustellenAdr: adrNeu } : {}) };
  }

  // ── state:dispoprofiles — LES ACCÈS DE CAMPAGNE.
  //  Décision de Wilfrid du 04.09, 23 h 05 : les sept `p-rolle-*@josan-test
  //  .invalid` partent. Les onze accès de la maison (les comptes de rôle créés
  //  le 04.09 à 06 h 10 et les personnes réelles) ne bougent pas — ils ne sont
  //  pas dans la liste nommée, et c'est la seule chose qui décide.
  //  CE QUE CE RETRAIT NE FAIT PAS, et il faut le savoir : il retire l'ACCÈS de
  //  l'index de la Disposition, PAS le compte Supabase (`auth.users`) qui est
  //  derrière. Les deux vies sont séparées ; le bilan le dit en clair.
  if (familien.dispoprofiles.entfernt.length) {
    neu[DISPOPROFILES_KEY] = Object.fromEntries(
      familien.dispoprofiles.behalten.map((e) => [e, dp[e]]));
  }

  // ── state:lohnsaetze — LE TAUX DU TÉMOIN PART AVEC LUI.
  //  `loehne` est indexée par identifiant de Mitarbeiter (src/lib/lohnsaetze.js,
  //  LOHN_FELDER). `zuschlaege` et `funktionsZusaetze` sont des barèmes de la
  //  MAISON (par majoration, par fonction) : ils ne portent aucun nom de
  //  personne et ne sont JAMAIS touchés — c'est l'argent des 67.
  if (maIds.size) {
    const l = ohneSchluessel(ls.loehne, maIds);
    if (l.weg) { neu[LOHNSAETZE_KEY] = { ...ls, loehne: l.neu }; merke(LOHNSAETZE_KEY, "loehne", l.weg); }
  }

  // ── state:fuhrpark — les véhicules, puis toute référence morte vers eux
  //  (et vers un Mitarbeiter parti, pour les Zuordnungen).
  {
    const zu = ohneRef(fp.zuordnungen, ["fahrzeugId", "mitarbeiterId"], new Set([...fzIds, ...maIds]));
    const ve = ohneRef(fp.versicherungen, ["fahrzeugId"], fzIds);
    const er = ohneRef(fp.ereignisse, ["fahrzeugId"], fzIds);
    const ko = ohneRef(fp.kfzKosten, ["fahrzeugId"], fzIds);
    if (familien.fahrzeuge.entfernt.length || zu.weg || ve.weg || er.weg || ko.weg) {
      neu[FUHRPARK_KEY] = { ...fp, fahrzeuge: familien.fahrzeuge.behalten,
        ...(Array.isArray(fp.zuordnungen) ? { zuordnungen: zu.neu } : {}),
        ...(Array.isArray(fp.versicherungen) ? { versicherungen: ve.neu } : {}),
        ...(Array.isArray(fp.ereignisse) ? { ereignisse: er.neu } : {}),
        ...(Array.isArray(fp.kfzKosten) ? { kfzKosten: ko.neu } : {}) };
      merke(FUHRPARK_KEY, "zuordnungen", zu.weg); merke(FUHRPARK_KEY, "versicherungen", ve.weg);
      merke(FUHRPARK_KEY, "ereignisse", er.weg); merke(FUHRPARK_KEY, "kfzKosten", ko.weg);
    }
  }

  // ── state:material — l'article, ses mouvements, ses retours, son audit.
  {
    const be = ohneRef(mat.bewegungen, ["artikelId"], artIds);
    const ru = ohneRef(mat.rueckgaben, ["artikelId"], artIds);
    const au = ohneRef(mat.audit, ["artikelId"], artIds);
    if (familien.material.entfernt.length || be.weg || ru.weg || au.weg) {
      neu[MATERIAL_KEY] = { ...mat, inventar: familien.material.behalten,
        ...(Array.isArray(mat.bewegungen) ? { bewegungen: be.neu } : {}),
        ...(Array.isArray(mat.rueckgaben) ? { rueckgaben: ru.neu } : {}),
        ...(Array.isArray(mat.audit) ? { audit: au.neu } : {}) };
      merke(MATERIAL_KEY, "bewegungen", be.weg); merke(MATERIAL_KEY, "rueckgaben", ru.weg);
      merke(MATERIAL_KEY, "audit", au.weg);
    }
  }

  // ── state:unterkunft et ses trois clefs sœurs.
  if (familien.unterkuenfte.entfernt.length) {
    neu[UNTERKUNFT_KEY] = { ...uk, unterkuenfte: familien.unterkuenfte.behalten };
  }
  for (const [key, roh] of [[UK_ZUORDNUNG_KEY, zustand.ukZuordnungen],
    [UK_VERTRAG_KEY, zustand.ukVertraege], [UK_ZAHLUNG_KEY, zustand.ukZahlungen]]) {
    if (roh == null || !ukIds.size) continue;
    // Forme LISTE (le magasin nu) ou forme OBJET { <nom>: [...] } : on ne
    // touche qu'à ce qu'on reconnaît, jamais à une forme inconnue.
    if (Array.isArray(roh)) {
      const r = ohneRef(roh, ["unterkunftId"], ukIds);
      if (r.weg) { neu[key] = r.neu; merke(key, "(liste)", r.weg); }
      continue;
    }
    if (!roh || typeof roh !== "object") continue;
    const kopie = { ...roh }; let getroffen = 0;
    for (const [f, w] of Object.entries(roh)) {
      if (!Array.isArray(w)) continue;
      const r = ohneRef(w, ["unterkunftId"], ukIds);
      if (r.weg) { kopie[f] = r.neu; getroffen += r.weg; merke(key, f, r.weg); }
    }
    if (getroffen) neu[key] = kopie;
  }

  // ── state:verwaltung — le Dokumenttyp témoin, et tout ce qui porte un
  //  Mitarbeiter témoin. `dokumentTypen` d'abord : les documents qui pointent
  //  vers le type retiré partent avec (un document sans type ne se planifie
  //  plus, il fait tomber les quatre lecteurs de règles, n°75).
  const dokIds = new Set();
  {
    const dokWeg = alsListe(vw.maDokumente).filter((d) => d
      && ((d.maId != null && maIds.has(d.maId)) || (d.mitarbeiterId != null && maIds.has(d.mitarbeiterId))
        || (d.typId != null && typIds.has(d.typId))));
    for (const d of dokWeg) if (d.id) dokIds.add(d.id);
    const wegIds = new Set(dokWeg.map((d) => d.id));
    const doks = alsListe(vw.maDokumente).filter((d) => !(d && wegIds.has(d.id)));
    const fn = ohneSchluessel(vw.maFunktionen, maIds);
    const uke = ohneSchluessel(vw.urlaubKonto, maIds);
    const frWeg = Object.entries(alsObjekt(vw.urlaubFreigaben))
      .filter(([, f]) => f && f.maId != null && maIds.has(f.maId)).map(([k]) => k);
    const sch = ohneRef(vw.schulungen, ["maId", "mitarbeiterId"], maIds);
    const psa = ohneRef(vw.psaBestellungen, ["maId", "mitarbeiterId"], maIds);
    const kos = ohneRef(vw.kostenPositionen, ["maId", "mitarbeiterId"], maIds);
    const geaendert = familien.dokumenttypen.entfernt.length || dokWeg.length || fn.weg
      || uke.weg || frWeg.length || sch.weg || psa.weg || kos.weg;
    if (geaendert) {
      const freigaben = { ...alsObjekt(vw.urlaubFreigaben) };
      for (const k of frWeg) delete freigaben[k];
      neu[VERWALTUNG_KEY] = { ...vw,
        dokumentTypen: familien.dokumenttypen.behalten,
        ...(Array.isArray(vw.maDokumente) ? { maDokumente: doks } : {}),
        ...(vw.maFunktionen ? { maFunktionen: fn.neu } : {}),
        ...(vw.urlaubKonto ? { urlaubKonto: uke.neu } : {}),
        ...(vw.urlaubFreigaben ? { urlaubFreigaben: freigaben } : {}),
        ...(Array.isArray(vw.schulungen) ? { schulungen: sch.neu } : {}),
        ...(Array.isArray(vw.psaBestellungen) ? { psaBestellungen: psa.neu } : {}),
        ...(Array.isArray(vw.kostenPositionen) ? { kostenPositionen: kos.neu } : {}) };
      merke(VERWALTUNG_KEY, "maDokumente", dokWeg.length);
      merke(VERWALTUNG_KEY, "maFunktionen", fn.weg);
      merke(VERWALTUNG_KEY, "urlaubKonto", uke.weg);
      merke(VERWALTUNG_KEY, "urlaubFreigaben", frWeg.length);
      merke(VERWALTUNG_KEY, "schulungen", sch.weg);
      merke(VERWALTUNG_KEY, "psaBestellungen", psa.weg);
      merke(VERWALTUNG_KEY, "kostenPositionen", kos.weg);
    }
  }

  // ── state:personalakte — LA PART SENSIBLE des documents qui viennent de
  //  partir (`dokumente` est indexée par identifiant de DOCUMENT, n°403,
  //  src/modules/verwaltung/repository.js `zusammenfuehren`) et le journal des
  //  accès médicaux du témoin. Rien d'autre : c'est la clef la plus fermée de
  //  la maison, on n'y entre que par la porte qu'on a nommée.
  if (dokIds.size || maIds.size) {
    const dk = ohneSchluessel(pa.dokumente, dokIds);
    const mz = ohneRef(pa.medizinischZugriffe, ["maId", "mitarbeiterId"], maIds);
    if (dk.weg || mz.weg) {
      neu[PERSONALAKTE_KEY] = { ...pa,
        ...(pa.dokumente ? { dokumente: dk.neu } : {}),
        ...(Array.isArray(pa.medizinischZugriffe) ? { medizinischZugriffe: mz.neu } : {}) };
      merke(PERSONALAKTE_KEY, "dokumente", dk.weg);
      merke(PERSONALAKTE_KEY, "medizinischZugriffe", mz.weg);
    }
  }

  // ── state:qualis — les Nachweise du témoin (liste nue, chaque entrée porte
  //  son `maId` : voir `nachweiseArchivieren`, verwaltung/repository.js).
  if (maIds.size && Array.isArray(zustand.qualis)) {
    const q = ohneRef(qs, ["maId", "mitarbeiterId"], maIds);
    if (q.weg) { neu[QUALIS_KEY] = q.neu; merke(QUALIS_KEY, "(liste)", q.weg); }
  }

  // ── LES COMPTES ATTENDUS. Une seule divergence suffit à tout arrêter.
  const abweichungen = [];
  for (const [f, , wo] of FAMILIEN) {
    const soll = erwartet[f];
    if (soll == null) continue;
    const ist = familien[f].behalten.length;
    if (ist !== soll) abweichungen.push(`${wo} : ${ist} apres le geste, ${soll} attendu (ecart ${ist - soll >= 0 ? "+" : ""}${ist - soll})`);
    for (const v of familien[f].verweigert)
      abweichungen.push(`${wo} : « ${v.name} » est dans la liste nommee mais ne porte PAS la marque — jamais retire`);
  }
  return { familien, waisen, neu, abweichungen,
    ids: { mitarbeiter: [...maIds], fahrzeuge: [...fzIds], material: [...artIds],
      unterkuenfte: [...ukIds], dokumenttypen: [...typIds], dokumente: [...dokIds] } };
}

/** Une entrée du Verlauf, dans la forme EXACTE de `logEreignis`
 *  (src/lib/verlauf.js l.113-163). `akteur` reste « System » et `rolle` nomme
 *  l'outil : mentir sur le rôle serait pire que n'en avoir pas. */
export function verlaufEintrag({ aktion, ref, details, vorher = null, nachher = null, grund = null, jetzt = new Date(), id = null }) {
  return {
    id: id || `resetsep-${jetzt.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
    ts: jetzt.toISOString(),
    domaene: "system",
    aktion,
    akteur: "System",
    rolle: "V10 · reset-september",
    ...(vorher != null || nachher != null ? { vorher, nachher } : {}),
    ...(grund ? { grund } : {}),
    ref, details, demo: false,
  };
}

/** La fenêtre vive du journal, comme `logEreignis` la tient : les 500
 *  dernières. Ce qui déborde revient à l'appelant — il ne se jette pas. */
export function eventlogAnhaengen(log, eintrag, max = EVENTLOG_MAX) {
  const alle = [...(Array.isArray(log) ? log : []), eintrag];
  const neu = alle.slice(-max);
  return { neu, ueberlauf: alle.slice(0, alle.length - neu.length) };
}

/** Le nom de la sauvegarde d'une clef : `backup:reset-september:<clef>:<ts>`. */
export function backupName(key, jetzt = new Date()) {
  return `${BACKUP_PRAEFIX}:${key}:${jetzt.toISOString().replace(/[:.]/g, "-")}`;
}

/** Le SQL d'une chaîne, sans jamais coller une apostrophe dans une requête. */
export function sqlText(s) { return `'${String(s == null ? "" : s).replace(/'/g, "''")}'`; }

// ------------------------------------------------------------
//  LA SERRURE D'ÉCRITURE
//
//  Elle est FERMÉE à l'import et ne s'ouvre qu'une seule fois, dans `main`,
//  et seulement sur `--anwenden`. Les deux seules portes qui écrivent
//  (`schluesselSchreiben`, `schluesselAnlegen`) l'interrogent en PREMIÈRE
//  instruction : une erreur de branchement, un refactor malheureux ou un
//  appel depuis un banc ne peuvent pas écrire sur la production « par
//  accident ». Le banc éprouve cette serrure DEUX fois : en l'appelant (elle
//  jette) et en lisant la source (aucun verbe d'écriture hors des portes).
// ------------------------------------------------------------
let schreibenErlaubt = false;
export const schreibenSteht = () => schreibenErlaubt;
export function schreibSperrePruefen() {
  if (!schreibenErlaubt)
    throw new Error("SERRURE : cet outil est en --pruefen (lecture seule) — aucune ecriture n'est possible sans --anwenden.");
}

// ------------------------------------------------------------
//  LES PORTES (I/O) — même chemin que produktion-putzen.mjs
// ------------------------------------------------------------
function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refLesen() {
  const m = readFileSync(join(repo, ".env"), "utf8")
    .match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!m) throw new Error("reference du projet introuvable dans .env");
  return m[1];
}
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${texte.slice(0, 300)}`);
  try { return JSON.parse(texte); }
  catch { throw new Error(`reponse illisible de l'API (non-JSON, ${texte.length} caracteres)`); }
}

/** Les clefs demandées, telles que le client les lit : key → { value, version }. */
async function schluesselLesen(jeton, ref, keys) {
  const liste = keys.map((k) => sqlText(k)).join(", ");
  const zeilen = await sql(jeton, ref, `select key, value, version from ${APP_STATE} where key in (${liste})`);
  if (!Array.isArray(zeilen)) throw new Error("lecture illisible : l'API n'a pas rendu de lignes");
  const out = {};
  for (const z of zeilen) out[z.key] = { value: z.value, version: z.version };
  return out;
}

/** L'écriture conditionnelle du client (compare-and-swap). Lève sur collision. */
async function schluesselSchreiben(jeton, ref, key, value, version) {
  schreibSperrePruefen();
  const l = await sql(jeton, ref,
    `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1)
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base — quelqu'un a ecrit entre-temps. RIEN n'a ete change par cette etape ; relancer --pruefen puis --anwenden.`);
}

/** La sauvegarde d'une clef : une ligne NEUVE, qui n'écrase jamais rien. */
async function schluesselAnlegen(jeton, ref, key, value) {
  schreibSperrePruefen();
  const l = await sql(jeton, ref,
    `insert into ${APP_STATE} (key, value) values (${sqlText(key)}, ${sqlText(value)})
     on conflict (key) do nothing returning key`);
  if (!Array.isArray(l) || l.length !== 1)
    throw new Error(`la sauvegarde ${key} existe DEJA — refus d'ecraser une sauvegarde. Rien n'a ete change.`);
}

const jsonOderNull = (s) => { try { return JSON.parse(s); } catch { return null; } };

// ------------------------------------------------------------
//  LE COURS DE L'OUTIL
// ------------------------------------------------------------
export function drapeauLesen(argv) {
  const a = argv.slice(2);
  const inconnu = a.find((x) => !["--anwenden", "--pruefen"].includes(x));
  if (inconnu) throw new Error(`drapeau inconnu « ${inconnu} » — cet outil n'accepte que --pruefen (defaut) ou --anwenden`);
  return { anwenden: a.includes("--anwenden") };
}

async function spurLegen(jeton, ref, eintrag) {
  const gelesen = await schluesselLesen(jeton, ref, [EVENTLOG_KEY]);
  const log = gelesen[EVENTLOG_KEY];
  if (!log) { console.log(`ATTENTION — ${EVENTLOG_KEY} est ABSENTE de la base : la trace n'a pas pu etre posee (garde n158).`); return false; }
  const liste = jsonOderNull(log.value);
  const { neu, ueberlauf } = eventlogAnhaengen(Array.isArray(liste) ? liste : [], eintrag);
  if (ueberlauf.length)
    console.log(`NOTE : ${ueberlauf.length} entree(s) sortiraient de la fenetre vive de ${EVENTLOG_KEY} ; l'outil NE les archive pas.`);
  await schluesselSchreiben(jeton, ref, EVENTLOG_KEY, JSON.stringify(neu), log.version);
  console.log(`TRACE posee au Verlauf : « ${eintrag.aktion} » (${EVENTLOG_KEY}).`);
  return true;
}

/** Ce que l'outil a lu, prêt pour `bereinige`. */
export function zustandBauen(gelesen) {
  const v = (k) => (gelesen[k] ? jsonOderNull(gelesen[k].value) : null);
  return {
    stammdaten: v(STAMMDATEN_KEY), lohnsaetze: v(LOHNSAETZE_KEY), fuhrpark: v(FUHRPARK_KEY),
    material: v(MATERIAL_KEY), unterkunft: v(UNTERKUNFT_KEY), verwaltung: v(VERWALTUNG_KEY),
    personalakte: v(PERSONALAKTE_KEY), qualis: v(QUALIS_KEY),
    ukZuordnungen: v(UK_ZUORDNUNG_KEY), ukVertraege: v(UK_VERTRAG_KEY), ukZahlungen: v(UK_ZAHLUNG_KEY),
    dispoprofiles: v(DISPOPROFILES_KEY),
    // Lue pour le BILAN seulement — un réglage, jamais dans `plan.neu`.
    lohnkonfig: v("state:lohnkonfig"),
  };
}

function berichtDrucken(plan, zustand, gelesen) {
  for (const [f, titel, wo] of FAMILIEN) {
    const t = plan.familien[f];
    const total = t.behalten.length + t.entfernt.length;
    const soll = ERWARTET[f];
    const ok = soll == null || t.behalten.length === soll;
    console.log(`\n── ${titel}  (${wo})`);
    console.log(`   total ${total} · temoins nommes ${t.entfernt.length} · resteraient ${t.behalten.length} · attendu ${soll ?? "—"}  ${ok ? "✓" : "✗"}`);
    if (t.entfernt.length) console.log(`   RETIRER : ${t.entfernt.map((e) => anzeigeName(f, e)).join(", ")}`);
    if (t.fehlend.length) console.log(`   NON TROUVES en base (deja partis ou renommes) : ${t.fehlend.join(", ")}`);
    if (t.verweigert.length) console.log(`   REFUS : ${t.verweigert.map((v) => `« ${v.name} » nomme mais SANS la marque`).join(" · ")}`);
    if (t.markiertOhneListe.length) console.log(`   MARQUES HORS LISTE (laisses en place, a l'oeil de Wilfrid) : ${t.markiertOhneListe.join(", ")}`);
  }

  console.log("\n── ORPHELINS (ce qui pointe vers un temoin et n'aurait plus d'objet)");
  const cles = Object.keys(plan.waisen);
  if (!cles.length) console.log("   aucun.");
  for (const k of cles)
    console.log(`   ${k} : ${Object.entries(plan.waisen[k]).map(([f, n]) => `${f} −${n}`).join(" · ")}`);

  // ── CE QUE LE RETRAIT D'UN ACCÈS NE FAIT PAS, et qui doit être dit.
  //  Décision de Wilfrid du 04.09, 23 h 05 : les sept accès de campagne
  //  partent. Mais `state:dispoprofiles` est un INDEX d'écran — le compte
  //  Supabase (`auth.users`) qui est derrière a une vie séparée, et cet outil
  //  ne touche jamais à `auth.*` (il n'écrit que `public.app_state`).
  //  `scripts/v10/oeil/rollen-konten.mjs` — l'outil qui a CRÉÉ ces comptes —
  //  ne sait que LISTER (`GET /auth/v1/admin/users`) et CRÉER
  //  (`POST /auth/v1/admin/users`) : il n'a AUCUNE option de suppression, ni
  //  `--entfernen`, ni `--loeschen`, ni un seul `DELETE`. La suppression des
  //  comptes est donc un geste de la console Supabase, à la main de Wilfrid.
  const sd = alsObjekt(zustand.stammdaten);
  const weg = plan.familien.dispoprofiles.entfernt;
  console.log("\n── LES COMPTES DERRIERE LES ACCES RETIRES (cet outil n'y touche pas)");
  if (!weg.length) console.log("   aucun acces de campagne a retirer.");
  else {
    console.log(`   ${weg.length} acces quittent ${DISPOPROFILES_KEY}. Leur COMPTE Supabase (auth.users) RESTE :`);
    console.log("   cet outil n'ecrit que public.app_state, et rollen-konten.mjs (qui les a crees)");
    console.log("   ne sait que lister et creer — aucune option de suppression. La console Supabase");
    console.log("   est le seul chemin, et c'est le geste de Wilfrid :");
    for (const e of weg) console.log(`     · ${e}`);
    console.log(`   Restent aussi en base leurs vignettes « foto:d:<e-mail> » (backup.js, dpAvatarId) —`);
    console.log("   hors de la liste nommee, donc jamais touchees par ce geste-ci.");
  }
  console.log("\n── SIGNALES, JAMAIS TOUCHES");
  const lk = gelesen["state:lohnkonfig"] ? jsonOderNull(gelesen["state:lohnkonfig"].value) : null;
  console.log(`   state:lohnkonfig : ${lk == null ? "absente" : `${Object.keys(alsObjekt(lk)).length} champ(s)`} — un reglage, aucun nom de temoin n'y vit.`);
  const funk = sd.funktionen;
  console.log(`   ${STAMMDATEN_KEY}.funktionen / pausenregel / zielStunden : le catalogue et les regles de la maison — jamais touches.`
    + (Array.isArray(funk) ? ` (${funk.length} fonctions)` : ""));
  const ls = alsObjekt(zustand.lohnsaetze);
  console.log(`   ${LOHNSAETZE_KEY}.zuschlaege / funktionsZusaetze : les baremes de la maison — jamais touches ; seuls les taux des temoins partent.`);
  console.log(`   ${LOHNSAETZE_KEY}.loehne : ${Object.keys(alsObjekt(ls.loehne)).length} salarie(s) portent un taux.`);
}

function saisienDrucken(gelesen) {
  console.log("\n── L'AUTRE TEMPS (rappel) : les SAISIES que le Werksreset emporte");
  const n = (k) => {
    const g = gelesen[k];
    if (!g) return "absente";
    const v = jsonOderNull(g.value);
    if (Array.isArray(v)) return `${v.length} entree(s)`;
    if (v && typeof v === "object") return `${Object.keys(v).length} entree(s)`;
    return "vide/illisible";
  };
  for (const k of SAISIE_KEYS) console.log(`   ${k} : ${n(k)}`);
  console.log("   Si ces magasins ne sont pas vides, le PREMIER temps (bouton « Werksreset » de");
  console.log("   l'ecran Diagnose, avec sa sauvegarde automatique) n'a pas encore ete joue —");
  console.log("   cet outil ne le remplace pas et ne l'exige pas : les deux temps sont libres.");
}

const main = async () => {
  const { anwenden } = drapeauLesen(process.argv);
  const jeton = jetonLesen();
  const ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · mode ${anwenden ? "--ANWENDEN (la base sera ECRITE)" : "--pruefen (aucune ecriture)"}`);
  console.log("RESET DE SEPTEMBRE · SECOND TEMPS — les temoins de test des REFERENCES qui survivent au Werksreset.");

  const gelesen = await schluesselLesen(jeton, ref, [...GELESENE_KEYS, ...SAISIE_KEYS]);
  const manquantes = GELESENE_KEYS.filter((k) => !gelesen[k]);
  if (manquantes.length) console.log(`\nclefs ABSENTES de la base (traitees comme vides) : ${manquantes.join(", ")}`);
  const illisibles = GELESENE_KEYS.filter((k) => gelesen[k] && jsonOderNull(gelesen[k].value) == null);
  if (illisibles.length) console.log(`clefs ILLISIBLES (jamais touchees) : ${illisibles.join(", ")}`);

  const zustand = zustandBauen(gelesen);
  const plan = bereinige(zustand);
  berichtDrucken(plan, zustand, gelesen);
  saisienDrucken(gelesen);

  const zuSchreiben = Object.keys(plan.neu).filter((k) => gelesen[k]);
  const ohneZeile = Object.keys(plan.neu).filter((k) => !gelesen[k]);
  console.log(`\n── BILAN`);
  console.log(`   clefs a reecrire : ${zuSchreiben.length ? zuSchreiben.join(", ") : "aucune"}`);
  if (ohneZeile.length) console.log(`   clefs a changer mais ABSENTES de la base — ignorees : ${ohneZeile.join(", ")}`);

  if (plan.abweichungen.length) {
    console.log("\n   ✗ LES COMPTES ATTENDUS NE SERAIENT PAS ATTEINTS :");
    for (const a of plan.abweichungen) console.log(`     · ${a}`);
    console.log("   RIEN n'est ecrit. La liste nommee ou la base a change depuis la mesure du 03.09 :");
    console.log("   il faut relire RESET-SEPTEMBER.md avec Wilfrid AVANT de toucher quoi que ce soit.");
    // ── ET ON MONTRE CE QU'ON A, plutôt que de laisser l'opérateur deviner.
    //  INVENTAR §6.2 le demande en toutes lettres : « ce sont les 67 noms, les
    //  42 vehicules et les 24 articles qui comptent : il faut qu'il les
    //  regarde ». Un refus qui ne montre rien oblige à rouvrir la base à la
    //  main — exactement le geste clef-par-clef que la doctrine interdit.
    for (const [f, titel] of FAMILIEN) {
      const t = plan.familien[f];
      if (t.behalten.length === ERWARTET[f]) continue;
      console.log(`\n   LES ${t.behalten.length} ${titel} QUI RESTERAIENT (${ERWARTET[f]} attendus) — a lire par Wilfrid :`);
      const namen = t.behalten.map((e) => anzeigeName(f, e)).sort((a, b) => a.localeCompare(b));
      namen.forEach((n, i) => console.log(`     ${String(i + 1).padStart(3, " ")}. ${n}`));
      // Un nom porté deux fois est la première chose à regarder quand le
      // compte dépasse d'un : c'est presque toujours une fiche créée en trop
      // et jamais nommée. On le DIT, on ne le décide pas.
      const zaehler = new Map();
      for (const n of namen) zaehler.set(n, (zaehler.get(n) || 0) + 1);
      const doppelt = [...zaehler].filter(([, n]) => n > 1);
      if (doppelt.length)
        console.log(`     NOMS EN DOUBLE : ${doppelt.map(([n, c]) => `« ${n} » ×${c}`).join(" · ")}`);
    }
    return;
  }
  console.log(`   ✓ les ${FAMILIEN.length} comptes attendus (${FAMILIEN.map(([f]) => ERWARTET[f]).join("/")}) seraient atteints.`);

  if (!anwenden) { console.log("\nFINI — --pruefen : RIEN n'a ete ecrit. Le geste --anwenden est celui de Wilfrid."); return; }

  // ── LE GESTE. La serrure s'ouvre ici, et nulle part ailleurs.
  if (anwenden) schreibenErlaubt = true;
  const jetzt = new Date();
  const vorher = Object.fromEntries(FAMILIEN.map(([f]) => [f, plan.familien[f].behalten.length + plan.familien[f].entfernt.length]));
  const nachher = Object.fromEntries(FAMILIEN.map(([f]) => [f, plan.familien[f].behalten.length]));

  // 1) LES SAUVEGARDES D'ABORD, toutes, avant la moindre modification.
  for (const k of zuSchreiben) {
    const nom = backupName(k, jetzt);
    await schluesselAnlegen(jeton, ref, nom, gelesen[k].value);
    console.log(`   sauvegarde posee : ${nom}`);
  }
  // 2) LES RÉÉCRITURES ENSUITE, sous compare-and-swap.
  for (const k of zuSchreiben) {
    await schluesselSchreiben(jeton, ref, k, JSON.stringify(plan.neu[k]), gelesen[k].version);
    console.log(`   ${k} REECRITE.`);
  }
  // 3) LA TRACE EN DERNIER — après le fait, jamais avant.
  await spurLegen(jeton, ref, verlaufEintrag({
    aktion: "reset_september_angewandt", ref: STAMMDATEN_KEY, jetzt,
    grund: "K-1333 — second temps du reset de septembre : les temoins de campagne quittent les references",
    vorher: JSON.stringify(vorher), nachher: JSON.stringify(nachher),
    details: {
      familien: Object.fromEntries(FAMILIEN.map(([f]) => [f,
        { vorher: vorher[f], nachher: nachher[f], entfernt: plan.familien[f].entfernt.map((e) => anzeigeName(f, e)) }])),
      waisen: plan.waisen, clefs: zuSchreiben, sicherung: `${BACKUP_PRAEFIX}:<clef>:${jetzt.toISOString().replace(/[:.]/g, "-")}`,
    },
  }));
  console.log("\nFINI — le second temps est joue. Les sauvegardes restent sous « " + BACKUP_PRAEFIX + ": ».");
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
