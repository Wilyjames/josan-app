// ============================================================
//  V10 · BALAYAGE — LE RESET DE SEPTEMBRE, SECOND TEMPS :
//  RETIRER LES TÉMOINS DE TEST DES RÉFÉRENCES QUI SURVIVENT.
//
//  ORDRE DE LE PROPRIÉTAIRE, 04.09.2026, 22 h 25 : « je veux vraiment tout, sauf les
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
//    bouton « Werksreset » de l'écran Diagnose). C'est LE PROPRIÉTAIRE qui clique.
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
//  Les nombres attendus après le geste sont ceux de le propriétaire, et ils sont une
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
//       04.09.2026, 23 h 05 — le propriétaire tranche : « oui, les deux doivent
//       partir ». Les sept `p-rolle-*@josan-test.invalid` de
//       `state:dispoprofiles` et l'entrée `T12-C` de
//       `app:stammdaten.baustellenAdr` entrent dans la liste nommée. Mais
//       `state:dispoprofiles` est un INDEX D'ÉCRAN : le compte Supabase
//       (`auth.users`) derrière chaque accès a une vie séparée, et cet outil
//       n'écrit QUE `public.app_state`. `scripts/v10/oeil/rollen-konten.mjs`,
//       qui a créé ces comptes, ne sait que LISTER et CRÉER — il n'a aucune
//       option de suppression. Le bilan le dit et nomme les sept : leur
//       suppression est un geste de console, à la main de le propriétaire.
//       LES ACCÈS RÉELS NE BOUGENT PAS : un e-mail hors de la liste nommée
//       reste, et un e-mail de la liste sans le domaine de campagne est
//       refusé — la même double serrure que partout ailleurs ici.
//
//       ANCIEN TEXTE, gardé pour dire ce qui a changé : « `state:dispoprofiles`
//       et les huit accès
//       `p-rolle-*@josan-test.invalid` sont NOMMÉS au bilan et LAISSÉS :
//       le propriétaire a tranché que les comptes/profils/rôles sont la maison, et
//       RESET-SEPTEMBER.md §« reste à trancher » ①  recommandait déjà de les
//       garder (ce sont les instruments de mesure, pas des données). » — La
//       recommandation valait tant que la campagne courait ; l'exploitation
//       commence, le propriétaire a tranché l'inverse, et c'est lui qui décide.
//
//  Même chemin d'accès que `produktion-putzen.mjs` et `migration-anwenden.mjs` :
//  jeton sbp_ du coffre Windows par `jeton-lesen.ps1`, référence du projet lue
//  dans `.env` (jamais imprimée), SQL par l'API de gestion Supabase. Tous les
//  chemins sont ABSOLUS, dérivés de `import.meta.url` (leçon K-0997).
//
//  Usage : node scripts/v10/balayage/reset-september.mjs [--pruefen]
//          node scripts/v10/balayage/reset-september.mjs --anwenden
//  `--anwenden` est LE GESTE DE LE PROPRIÉTAIRE. Aucun agent ne le joue.
// ============================================================
import { historischGesperrt } from "../../lib/historisch.mjs";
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
/** LES TÉMOINS DE MESURE — 05.09.2026, décision de le propriétaire (« restaurer les 9
 *  témoins, définitivement »). Le 04.09 à 22 h 24 le geste les a emportés
 *  (ils étaient les 9 de `ZEUGEN.mitarbeiter`) ; à 03 h 28 le ticket de la
 *  Porte rendait 27 sondes rouges sur 61, 25 pour cette seule cause — toutes
 *  les sondes Lohn de la V10 lisent ces neuf fiches, leurs taux, leur mois
 *  d'août (sol canonique `schirm/semis-soll.mjs`). Ce sont des INSTRUMENTS DE
 *  MESURE, préfixés `P-`/`T<n>-`, jamais des données : ils sont GARDÉS — par
 *  le tri par liste (ils ne sont plus nommés ci-dessous) ET par le balayage
 *  complet (`allesPlan` garde, dans chaque clef vidée, la tranche qui les
 *  nomme — `tiefeScheibe`). `zeugen-wiederherstellen.mjs` les a remis. */
export const MESSZEUGEN = [
  "P-R01-BUERO", "P-R01-GERING36", "P-R01-TEILZEIT80", "P-R01-TZ80-OHNE-Z",
  "P-R01-VOLLZEIT", "P-R01-WERKSTUDENT", "T14-MA-B", "T14-MA-C", "T4-MA-STORNO",
];

export const ZEUGEN = {
  /** 0 sur 75 depuis le 05.09 — les six semis `P-R01-*` du dossier R01 et les
   *  trois de la cohorte de juillet sont devenus `MESSZEUGEN` : ils RESTENT. */
  mitarbeiter: [],
  /** Aucun. Les 8 clients sont la maison — y compris « DB InfraGO (Demo) »,
   *  que le propriétaire a gardé (il porte son origine dans son nom, pas la marque). */
  kunden: [],
  /** 4 sur 48. RESET-SEPTEMBER-INVENTAR.md §4.3 en comptait 6 (donc 42) ;
   *  RESET-SEPTEMBER.md en nomme 4 (donc 44), et c'est le chiffre que le propriétaire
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
  /** 04.09.2026, 23 h 05 — LE PROPRIÉTAIRE TRANCHE : « oui, les deux doivent partir ».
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
   *  LES HUIT QUI RESTENT SONT LA MAISON : les comptes de rôle que le propriétaire a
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

/** Les nombres de le propriétaire, 04.09.2026. Ce sont des CONDITIONS d'écriture.
 *  23 h 00 : le « 67 » du 03.09 comptait une fiche « Neuer Mitarbeiter » vide comme
 *  réelle ; le propriétaire a supprimé les deux fiches vides à la main (77 → 75), il reste
 *  donc 75 − 9 témoins = 66 Mitarbeiter réels. */
/*  04.09.2026, 23 h 05 — LE PROPRIÉTAIRE TRANCHE LES DEUX SIGNALEMENTS DU PREMIER
 *  RUN : « oui, les deux doivent partir ». Ils entrent donc dans la liste
 *  nommée et cessent d'être « signalés, jamais touchés ».
 *   · `baustellenAdr` : 1 entrée, `T12-C`, mesurée le 04.09 — attendu 0 ;
 *   · `dispoprofiles` : 15 accès, dont 7 de campagne — attendu 8. */
export const ERWARTET = {
  // 05.09 : 66 réels + les 9 témoins de mesure (MESSZEUGEN) = 75.
  mitarbeiter: 75, kunden: 8, fahrzeuge: 44,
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
 *  portent donc les DEUX marques. Les comptes réels de le propriétaire, eux, n'en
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
  //  Décision de le propriétaire du 04.09, 23 h 05 : les sept `p-rolle-*@josan-test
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

// ============================================================
//  LE BALAYAGE COMPLET — `--alles`
//
//  ORDRE DE LE PROPRIÉTAIRE, 04.09.2026, 23 h 25, répété deux fois : « je t'ai dit
//  que TOUT doit être effacé sauf ce dont je t'ai parlé » — c'est-à-dire les
//  66 Mitarbeiter, les 44 véhicules, les 24 articles, et ce qui se PARAMÈTRE.
//
//  CE QUE CE MODE CHANGE. Les deux temps précédents raisonnaient par TÉMOIN :
//  « qu'est-ce qui porte la marque d'une campagne ? ». Celui-ci raisonne par
//  MAISON : « qu'est-ce qui a le droit de rester ? ». Tout ce que la table
//  ci-dessous ne nomme pas explicitement comme GARDÉ est VIDÉ — et une clef
//  que la table ne connaît pas du tout n'est ni gardée ni vidée : elle est
//  imprimée « À TRANCHER » et elle ARRÊTE le geste. C'est le même
//  renversement que RESET-SEPTEMBER-INVENTAR.md §4.3 exigeait déjà des
//  témoins (« garder par liste nommée, jamais effacer par ressemblance »),
//  appliqué cette fois à la base entière : ce qu'un balayage ne reconnaît pas
//  ne disparaît PAS en silence, il réveille l'opérateur.
//
//  CE QU'IL NE FAIT JAMAIS : supprimer une clef. Une clef vidée reçoit sa
//  FORME VIDE (`[]`, `{}`, ou la forme nommée que ses lecteurs attendent —
//  même règle que `RESET_DEFAULTS` de src/lib/backup.js et `LEER_FORM` de
//  src/modules/demo/global.js : « ne jamais enregistrer `null`, plusieurs
//  vues font `.filter`/`.map` au démarrage »). Et chaque clef touchée est
//  sauvegardée d'abord, comme partout ici.
// ============================================================

/** Les quatre verdicts. `OFFEN` est le seul qui refuse le geste. */
export const GARDEN = "GARDE", LEEREN = "VIDE", HAUS = "MAISON", OFFEN = "A TRANCHER";

/** Les clefs MIXTES : la maison et la saisie y dorment ensemble, et le tri se
 *  fait CHAMP PAR CHAMP (table `FELD_VERDIKT`). Ce sont exactement les clefs
 *  que les deux premiers temps travaillaient déjà. */
export const HAUS_KEYS = [STAMMDATEN_KEY, LOHNSAETZE_KEY, FUHRPARK_KEY, MATERIAL_KEY,
  VERWALTUNG_KEY, DISPOPROFILES_KEY];

// ------------------------------------------------------------
//  LE VERDICT PAR CHAMP, POUR LES SIX CLEFS MIXTES.
//
//  La question posée à chaque champ est celle de le propriétaire, mot pour mot :
//  « est-ce une SAISIE d'exploitation, ou une PROPRIÉTÉ des 66 / 44 / 24 ? »
//  La réponse est écrite à côté de chacun — c'est le seul endroit du fichier
//  où une opinion est engagée, et elle doit donc se lire.
// ------------------------------------------------------------
export const FELD_VERDIKT = {
  [STAMMDATEN_KEY]: {
    mitarbeiter: HAUS,      // LES 66 — la raison d'être du geste
    funktionen: HAUS,       // le catalogue des fonctions : un réglage
    pausenregel: HAUS,      // la règle de pause : un réglage
    absenzRegeln: HAUS,     // les 7 modèles d'absence : un réglage
    dokumentRegel: HAUS,    // la règle des papiers obligatoires : un réglage
    rollen: HAUS,           // les 13 profils de droits : un réglage
    zielStunden: HAUS, istToleranz: HAUS, urlaubTage: HAUS, vertragStunden: HAUS,
    verbrauch: HAUS, verbrauchBus: HAUS, preis: HAUS, fuelBudget: HAUS,
    dispoPin: HAUS,         // le code d'entrée de la Disposition : un réglage
    chefTel: HAUS,          // le téléphone de la direction : un réglage
    // `psa` est le catalogue des EPI PAR FONCTION (`psaFor`/`safeFor`,
    // src/lib/psa.js : « quel casque, quelles chaussures pour un Bahnerder »).
    // Ce n'est pas une saisie d'exploitation — c'est une propriété du
    // catalogue des fonctions, qui reste. Il reste avec lui.
    psa: HAUS,
    // Vidés sur ordre du 23 h 25. Les 8 Kunden étaient la maison au premier
    // temps ; le propriétaire a tranché l'inverse au troisième (« TOUT sauf les
    // 66/44/24 »), et c'est lui qui décide. `baustellenAdr` est un carnet
    // d'adresses de CHANTIERS — des chantiers de test, tous partis.
    kunden: LEEREN, baustellenAdr: LEEREN,
    // `imports` est le JOURNAL des imports déjà joués : une saisie, pas un
    // réglage — il ne règle rien, il raconte ce qui a été fait.
    imports: LEEREN,
  },
  [LOHNSAETZE_KEY]: {
    loehne: HAUS,           // le taux de chacun des 66 : une PROPRIÉTÉ d'eux
    zuschlaege: HAUS,       // le barème des majorations : un réglage
    funktionsZusaetze: HAUS, // le barème par fonction : un réglage
  },
  [FUHRPARK_KEY]: {
    fahrzeuge: HAUS,        // LES 44
    einstellungen: HAUS,    // consommation, seuils : un réglage
    // Tout le reste est de l'EXPLOITATION : qui conduisait quoi, quand, avec
    // quels km, quelles pannes, quelles factures, quels papiers scannés.
    zuordnungen: LEEREN, ereignisse: LEEREN, kfzKosten: LEEREN,
    versicherungen: LEEREN, protokolle: LEEREN, dokumente: LEEREN,
    fuehrerscheine: LEEREN, fahrzeugAnfragen: LEEREN, fahrten: LEEREN,
  },
  [MATERIAL_KEY]: {
    inventar: HAUS,             // LES 24
    qrEinzelKategorien: HAUS,   // quelles catégories portent un QR : un réglage
    // `geloeschteStammdaten` est la pierre tombale qui empêche un article
    // supprimé de revenir au prochain re-seed (repository.js, audit 23.07) :
    // ce n'est pas une saisie, c'est une décision de CATALOGUE. Elle reste.
    geloeschteStammdaten: HAUS,
    bewegungen: LEEREN, rueckgaben: LEEREN, audit: LEEREN,
    vorschlagEntscheidungen: LEEREN, bestellungen: LEEREN,
  },
  [VERWALTUNG_KEY]: {
    dokumentTypen: HAUS,    // LES 6 vrais types
    maFunktionen: HAUS,     // la fonction de chacun des 66 : une PROPRIÉTÉ d'eux
    psaArtikel: HAUS,       // le catalogue PSA : un réglage
    // Vidés. `urlaubKonto` mérite son mot : les DEUX resets de la maison le
    // gardent (le droit à congé se paramètre, Q46), et le propriétaire a tranché
    // l'inverse ici — « TOUT doit être effacé sauf ce dont je t'ai parlé ».
    // La divergence est NOMMÉE au bilan pour qu'il la voie avant de cliquer.
    urlaubKonto: LEEREN, urlaubFreigaben: LEEREN,
    // La marque « le report de l'an dernier a été soldé pour l'année N »
    // (`uebertragVerfallBuchen`, verwaltung/repository.js l.1292). Elle ne
    // vaut QUE par le compte de congés qu'elle solde : le garder pendant que
    // `urlaubKonto` repart à vide empêcherait de rejouer le solde d'une année
    // dont plus aucun chiffre n'existe. Elle part avec lui.
    uebertragVerfallGebucht: LEEREN,
    maDokumente: LEEREN, schulungen: LEEREN, kostenPositionen: LEEREN,
    medizinischZugriffe: LEEREN, psaBestellungen: LEEREN,
    dokumentTypenPapierkorb: LEEREN, psaArtikelPapierkorb: LEEREN,
    psaBestellungenPapierkorb: LEEREN, schulungenPapierkorb: LEEREN,
    kostenPapierkorb: LEEREN,
  },
  // `state:dispoprofiles` n'a pas de champs : ses CLEFS sont les accès, et la
  // famille `dispoprofiles` les trie déjà (les 8 réels restent).
  [DISPOPROFILES_KEY]: null,
};

/** Les formes vides que la maison attend — copiées de `RESET_DEFAULTS`
 *  (src/lib/backup.js) et `LEER_FORM` (src/modules/demo/global.js). Pour tout
 *  le reste, la forme vide suit la forme LUE : une liste redevient `[]`, un
 *  objet `{}`. On ne devine jamais une forme qu'on n'a pas sous les yeux. */
export const LEER_FORM = {
  "state:anschlaege": { items: [] },
  "state:sonstige_antraege": { antraege: [], checkins: [] },
  "state:rechnreg": { stand: "", rows: [] },
  "state:notation": { bewertungEreignisse: [], stellungnahmen: [] },
  "state:koordination": { todos: [], ziele: [], berichte: [] },
  "state:personalakte": { dokumente: {}, medizinischZugriffe: [] },
  "state:statistik": { zuordnungen: {}, eigeneKosten: [] },
  "state:sakrakanal": { messages: [] },
  "state:unterkunft": { unterkuenfte: [] },
  "state:fuelreq": { anfragen: [], transaktionen: [], belege: [], bewegungen: [],
    konten: {}, chats: [] },
};

/** La forme vide d'une clef : la forme nommée si la maison en a écrit une,
 *  sinon la forme LUE ramenée à vide. */
export function leerWert(key, gelesenerWert) {
  if (Object.prototype.hasOwnProperty.call(LEER_FORM, key))
    return JSON.parse(JSON.stringify(LEER_FORM[key]));
  if (Array.isArray(gelesenerWert)) return [];
  if (gelesenerWert && typeof gelesenerWert === "object") return {};
  // Un blob (chaîne, `file:*`) ou une valeur scalaire : `null`, exactement le
  // geste de `werksReset` §2bis (`await sSet("file:" + fileId, null)`).
  return null;
}

/** Les clefs de RÉGLAGE PUR, gardées telles quelles. Chacune se paramètre et
 *  ne se saisit pas — c'est la même règle du lieu que partout dans la maison
 *  (`KOMPLETT_LEEREN` de demo/global.js les laisse déjà toutes dehors). */
export const GARDEN_KEYS = new Set([
  "app:ui",                       // les préférences d'affichage
  "app:demoglobal",               // le drapeau de la démo globale
  "state:lohnkonfig",             // la configuration de la paie
  "state:conf", "state:conf2",    // les réglages du plan
  "state:verf",                   // les disponibilités-types
  "state:bareme",                 // le barème de notation
  "state:buerokonfig",            // la configuration du bureau
  "state:kundenkataloge",         // les catalogues clients
  "state:unterkunft_regeln",      // les règles de logement
  "state:fahrgemeinschaft_regeln", // les règles de covoiturage
  "state:statistik_wirtschaftregeln", // les seuils de rentabilité
  "state:distanzmatrix",          // un CACHE de distances : ni saisie ni réglage,
]);                               //   l'effacer ne libère rien et coûte des appels

/** Les préfixes techniques gardés : les filets de sauvetage et les caches
 *  d'adresses (INVENTAR §4.1 : « ils ne portent aucune donnée métier, ils
 *  évitent de repayer un géocodage »). */
export const GARDEN_PRAEFIXE = ["backup:", "geo:", "route:", "sw:", "version:"];

/** Les préfixes vidés en bloc : les blobs, le bac à sable, le plan. */
export const LEEREN_PRAEFIXE = ["demo:", "file:", "chat:konv:", "plan:week:"];

/** Les clefs vidées, nommément. Tout `KOMPLETT_LEEREN` (demo/global.js) —
 *  c'est-à-dire ce que le Werksreset emporte déjà — PLUS les six magasins que
 *  la sortie d'usine gardait et que le 23 h 25 emporte : la Personalakte, les
 *  Qualis, les Unterkünfte et leurs trois clefs sœurs. */
export const LEEREN_KEYS = new Set([
  // ce que le Werksreset vide déjà
  "state:warueck", "state:erinner", "state:wa", "state:ln", "state:ist",
  "state:anwesen", "state:psaq", "state:hinweise", "state:msgs", "state:dispomsgs",
  "state:antraege", "state:lohn", "state:lohnabschluss", "state:abschluss",
  "state:finanzen", "state:fuelwk", "state:rechnreg", "state:brett", "state:brettack",
  "state:showroom", "state:anschlaege", "state:anschlag_lesungen", "state:notifv2",
  "state:notifstatus", "state:eventlog", "state:eventlog_archiv", "state:planungsfaelle",
  "state:durchfuehrung", "state:elkontrolle", "state:sakrakanal", "state:chatindex",
  "state:baustellenfotos", "state:rechnungzuordnung", "state:tankbelegzuordnung",
  "state:dateien_status", "state:datencenter", "state:notation", "state:lnklaerung",
  "state:buero", "state:nachweis", "state:fahrgemeinschaft", "state:baustelle_delete_audit",
  "state:projekte", "state:nachtraege", "state:sonstige_antraege", "state:lohnklaerung",
  "state:lnanfragen", "state:monatsabschluss", "state:bueroabschluss",
  "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen",
  "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften",
  "state:fahrgemeinschaft_probleme", "state:statistik_entscheidungen", "state:fileindex",
  "state:fuelreq", "state:koordination", "state:statistik", "state:admin_reset_audit",
  "plan:index",
  // ce que le 23 h 25 ajoute — la sortie d'usine les gardait
  "state:personalakte", "state:qualis", "state:unterkunft",
  "state:baustellenfotos_papierkorb", "state:fahrgemeinschaft_papierkorb",
  "state:lohnfreigabe", "state:sentinelle", "state:steuerfaelle",
  // Les deux clefs de SONDE, nommées telles quelles par
  // RESET-SEPTEMBER-INVENTAR.md §4.2 : « les clefs de sonde nées d'un test et
  // qui n'ont pas d'autre vie ». Elles ne sont lues par aucun écran.
  "state:ft_s144_sonde", "state:ft_s144_sonde2",
]);

/** LE VERDICT D'UNE CLEF. L'ordre compte : le plus précis d'abord.
 *  `fotoIds` porte les identifiants dont la vignette `foto:<id>` est une
 *  PROPRIÉTÉ de la maison — les 66 Mitarbeiter. Toute autre vignette (un
 *  témoin retiré, un accès de campagne `foto:d:<e-mail>`) est vidée. */
export function keyVerdikt(key, { fotoIds = new Set() } = {}) {
  const k = String(key || "");
  if (HAUS_KEYS.includes(k)) return { verdikt: HAUS, grund: "clef mixte — tri champ par champ" };
  if (GARDEN_KEYS.has(k)) return { verdikt: GARDEN, grund: "reglage pur" };
  if (k.startsWith("foto:")) {
    const id = k.slice("foto:".length);
    return fotoIds.has(id)
      ? { verdikt: GARDEN, grund: "vignette d'un des 66 — une propriete d'eux" }
      : { verdikt: LEEREN, grund: "vignette sans porteur (temoin retire ou acces de campagne)" };
  }
  for (const p of GARDEN_PRAEFIXE) if (k.startsWith(p)) return { verdikt: GARDEN, grund: `prefixe technique « ${p} »` };
  for (const p of LEEREN_PRAEFIXE) if (k.startsWith(p)) return { verdikt: LEEREN, grund: `prefixe « ${p} »` };
  if (LEEREN_KEYS.has(k)) return { verdikt: LEEREN, grund: "saisie d'exploitation" };
  return { verdikt: OFFEN, grund: "INCONNUE de la table — personne ne l'a tranchee" };
}

/** LE PLAN DU BALAYAGE COMPLET. Pure, comme `bereinige`, et bâtie SUR elle :
 *  les six clefs mixtes gardent le tri par liste nommée (les 66, les 44, les
 *  24, les 6, les 8) et perdent en plus tous leurs champs de saisie.
 *
 *  `schluessel` : [{ key, wert }] — toutes les clefs de la base, déjà lues.
 *  Rend { zeilen, neu, offen, abweichungen } :
 *   · `zeilen`  = une ligne par clef : { key, laenge, verdikt, grund, felder }
 *   · `neu`     = la valeur à réécrire, clef par clef (celles qui changent)
 *   · `offen`   = les clefs « À TRANCHER » — non vide ⇒ le geste est refusé. */
export function allesPlan({ schluessel = [], plan, zustand = {} }) {
  // Les 66 qui restent : leurs vignettes `foto:<id>` sont une PROPRIÉTÉ d'eux
  // (werksReset le dit déjà : « les foto: des Mitarbeiter sont de la donnée de
  // référence, ils suivent leur fiche et RESTENT »). Toute autre vignette n'a
  // plus de porteur.
  const fotoIds = new Set(((plan && plan.familien.mitarbeiter.behalten) || [])
    .map((m) => m && m.id).filter(Boolean));
  // 05.09 — LES TÉMOINS DE MESURE RESTENT, jusque dans les clefs vidées : la
  // tranche qui les nomme (leurs Ist-Zeiten, mois de paie, Nachweise, cas de
  // Klärung…) est gardée par-dessus la forme vide. Les blobs (`file:`) ne se
  // découpent pas : un témoin y est nommé par la clef, pas par le contenu.
  const marker = messzeugenMarker((plan && plan.familien.mitarbeiter.behalten) || []);
  const zeilen = [], offen = [];
  const neu = { ...(plan ? plan.neu : {}) };

  for (const { key, wert, laenge } of schluessel) {
    const { verdikt, grund } = keyVerdikt(key, { fotoIds });
    const zeile = { key, laenge, verdikt, grund, felder: null };
    if (verdikt === OFFEN) { offen.push(key); zeilen.push(zeile); continue; }
    if (verdikt === GARDEN) { zeilen.push(zeile); continue; }
    if (verdikt === LEEREN) {
      const leer = leerWert(key, wert);
      const scheibe = marker && !key.startsWith("file:") ? tiefeScheibe(wert, marker) : undefined;
      const ziel = scheibe === undefined ? leer : fusion(leer, scheibe);
      if (scheibe !== undefined) zeile.grund += " — tranche des temoins de mesure gardee";
      // On ne réécrit pas ce qui est DÉJÀ vide : une écriture inutile est une
      // fenêtre de collision pour rien, et le bilan mentirait sur son travail.
      if (JSON.stringify(wert) !== JSON.stringify(ziel)) neu[key] = ziel;
      zeilen.push(zeile);
      continue;
    }
    // ── HAUS : le tri champ par champ, par-dessus le tri par liste nommée.
    const tabelle = FELD_VERDIKT[key];
    const basis = Object.prototype.hasOwnProperty.call(neu, key) ? neu[key] : wert;
    if (tabelle == null) { zeilen.push(zeile); continue; }   // dispoprofiles : rien à trier
    const felder = {};
    const kopie = { ...alsObjekt(basis) };
    for (const [f, v] of Object.entries(alsObjekt(basis))) {
      const fv = tabelle[f];
      if (fv === HAUS) { felder[f] = HAUS; continue; }
      if (fv === LEEREN) {
        felder[f] = LEEREN;
        const leer = Array.isArray(v) ? [] : (v && typeof v === "object" ? {} : null);
        const scheibe = marker && v && typeof v === "object" ? tiefeScheibe(v, marker) : undefined;
        kopie[f] = scheibe === undefined ? leer : fusion(leer, scheibe);   // 05.09 : la tranche des témoins reste
        continue;
      }
      felder[f] = OFFEN; offen.push(`${key}.${f}`);
    }
    zeile.felder = felder;
    if (JSON.stringify(kopie) !== JSON.stringify(wert)) neu[key] = kopie;
    zeilen.push(zeile);
  }

  const abweichungen = offen.length
    ? [`${offen.length} clef(s)/champ(s) sans verdict — le balayage refuse d'ecrire : ${offen.join(", ")}`]
    : [];
  return { zeilen, neu, offen, abweichungen };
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

// ------------------------------------------------------------
//  LA TRANCHE DES TÉMOINS DE MESURE (05.09) — ce que le balayage GARDE dans
//  une clef qu'il vide, et ce que `zeugen-wiederherstellen.mjs` remet.
//   · `tiefeScheibe` : une liste garde les éléments qui nomment un témoin,
//     chacun recoupé ; un objet est gardé s'il nomme un témoin — ses scalaires
//     tels quels, ses enfants recoupés (un enfant vide après coupe est retiré).
//   · `fusion` : ce que la base porte reste ; la tranche s'y AJOUTE (listes
//     dédoublonnées par `id`, objets récursifs, deux scalaires → l'actuel gagne).
//   · `messzeugenMarker` : « ce texte nomme-t-il un témoin ? » — par
//     identifiant (sûr) ou par nom (`P-R01-*`, `T<n>-MA-*` sont uniques).
// ------------------------------------------------------------
export function tiefeScheibe(wert, marker) {
  if (Array.isArray(wert)) {
    const out = [];
    for (const e of wert) {
      if (e && typeof e === "object") { const s = tiefeScheibe(e, marker); if (s !== undefined) out.push(s); }
      else if (marker(e)) out.push(e);
    }
    return out.length ? out : undefined;
  }
  if (wert && typeof wert === "object") {
    if (!marker(wert)) return undefined;
    const out = {};
    // Un objet INDEXÉ par identifiant (`loehne[id]`, `ist[jour][id]`) : seules
    // les entrées du témoin restent, entières. Un ENREGISTREMENT (aucune clef
    // ne nomme un témoin) : ses scalaires tels quels, ses enfants recoupés.
    if (Object.keys(wert).some(marker)) {
      for (const [k, v] of Object.entries(wert)) {
        if (!marker(k)) continue;
        const s = v && typeof v === "object" ? tiefeScheibe(v, marker) : v;
        out[k] = s === undefined ? v : s;
      }
      return out;
    }
    for (const [k, v] of Object.entries(wert)) {
      if (v && typeof v === "object") { const s = tiefeScheibe(v, marker); if (s !== undefined) out[k] = s; }
      else out[k] = v;
    }
    return out;
  }
  return marker(wert) ? wert : undefined;
}
export function fusion(aktuell, scheibe) {
  if (scheibe === undefined) return aktuell;
  if (Array.isArray(aktuell) || Array.isArray(scheibe)) {
    const A = alsListe(aktuell), S = alsListe(scheibe);
    const marke = (e) => (e && typeof e === "object" && e.id != null ? "id:" + e.id : "j:" + JSON.stringify(e));
    const da = new Set(A.map(marke));
    const out = [...A];
    for (const e of S) { const m = marke(e); if (!da.has(m)) { da.add(m); out.push(e); } }
    return out;
  }
  if (aktuell && typeof aktuell === "object" && scheibe && typeof scheibe === "object") {
    const out = { ...aktuell };
    for (const [k, v] of Object.entries(scheibe)) {
      if (!(k in out) || out[k] == null) out[k] = v;
      else if (Array.isArray(out[k]) || Array.isArray(v) || (typeof out[k] === "object" && typeof v === "object")) out[k] = fusion(out[k], v);
    }
    return out;
  }
  return aktuell == null ? scheibe : aktuell;
}
/** Le marqueur des témoins de mesure présents dans une liste de fiches ;
 *  `null` s'il n'y en a aucun (le balayage vide alors comme avant). */
export function messzeugenMarker(mitarbeiter, namen = MESSZEUGEN) {
  const soll = nameSet(namen);
  const fiches = alsListe(mitarbeiter).filter((m) => m && soll.has(norm(m.name)));
  // Sans casse : `state:wa` indexe par `<semaine>_<nom en minuscules>`.
  const tokens = [...new Set(fiches.flatMap((m) => [m.id, m.name]).filter((s) => s && String(s).length >= 4).map((t) => String(t).toLowerCase()))];
  if (!tokens.length) return null;
  return (v) => { const s = typeof v === "string" ? v : JSON.stringify(v); return s != null && tokens.some((t) => s.toLowerCase().includes(t)); };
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
  const inconnu = a.find((x) => !["--anwenden", "--pruefen", "--alles"].includes(x));
  if (inconnu) throw new Error(`drapeau inconnu « ${inconnu} » — cet outil n'accepte que --pruefen (defaut), --alles ou --anwenden`);
  return { anwenden: a.includes("--anwenden"), alles: a.includes("--alles") };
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

/** TOUTES les clefs de la base, avec leur poids — la seule lecture qui
 *  n'obéit à aucune liste, parce que le balayage complet doit voir ce que
 *  personne n'a nommé. `value` est relue telle quelle : c'est d'elle que se
 *  déduit la FORME vide de chaque clef. */
async function alleSchluesselLesen(jeton, ref) {
  const zeilen = await sql(jeton, ref,
    `select key, value, version, coalesce(length(value), 0) as laenge from ${APP_STATE} order by key`);
  if (!Array.isArray(zeilen)) throw new Error("listage des clefs illisible : l'API n'a pas rendu de lignes");
  return zeilen.map((z) => ({ key: z.key, roh: z.value, version: z.version,
    laenge: Number(z.laenge) || 0, wert: jsonOderNull(z.value) }));
}

/** Le tableau du balayage : une ligne par clef, son poids, son verdict. */
function sweepDrucken(sweep) {
  const par = { [GARDEN]: [], [LEEREN]: [], [HAUS]: [], [OFFEN]: [] };
  for (const z of sweep.zeilen) par[z.verdikt].push(z);
  console.log(`\n══ BALAYAGE COMPLET DE public.app_state — ${sweep.zeilen.length} clefs`);
  const oktett = (n) => (n >= 1000 ? `${Math.round(n / 1000)} ko` : `${n} o`);
  const bloc = (titel, liste, detail) => {
    const poids = liste.reduce((s, z) => s + z.laenge, 0);
    console.log(`\n── ${titel} : ${liste.length} clef(s), ${oktett(poids)}`);
    for (const z of liste) {
      console.log(`   ${z.verdikt === OFFEN ? "?" : z.verdikt === GARDEN ? "=" : z.verdikt === HAUS ? "±" : "−"} ${z.key}  (${oktett(z.laenge)})${detail ? ` — ${z.grund}` : ""}`);
      if (!z.felder) continue;
      for (const [f, v] of Object.entries(z.felder))
        console.log(`       ${v === HAUS ? "GARDE " : v === LEEREN ? "VIDE  " : "??????"} ${f}`);
    }
  };
  bloc("MAISON — les clefs mixtes, triees champ par champ", par[HAUS], false);
  bloc("GARDE — reglages, filets et caches, jamais touches", par[GARDEN], true);
  bloc("VIDE — saisies d'exploitation, forme vide ecrite", par[LEEREN], false);
  if (par[OFFEN].length) {
    bloc("A TRANCHER — AUCUN VERDICT, LE GESTE EST REFUSE", par[OFFEN], true);
    console.log("   Ces clefs ne sont ni dans la table des gardees ni dans celle des videes.");
    console.log("   Le balayage NE DEVINE PAS : il faut les nommer avant de rejouer.");
  }
  // Les divergences d'avec la doctrine de la maison, dites tout haut.
  console.log("\n── DEUX ECARTS AVEC LA DOCTRINE DE LA MAISON, ASSUMES SUR ORDRE :");
  console.log("   · state:verwaltung.urlaubKonto — les DEUX resets de l'app le GARDENT (le droit");
  console.log("     a conge se parametre, Q46). Le 23 h 25 dit « TOUT sauf ce dont je t'ai parle » :");
  console.log("     il est VIDE ici. Chaque salarie repartira donc a zero jour acquis.");
  console.log("   · app:stammdaten.kunden — les 8 clients etaient « la maison » au premier temps ;");
  console.log("     le troisieme les VIDE. Ils se resaisissent a l'ecran Stammdaten.");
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
    if (t.markiertOhneListe.length) console.log(`   MARQUES HORS LISTE (laisses en place, a l'oeil de le propriétaire) : ${t.markiertOhneListe.join(", ")}`);
  }

  console.log("\n── ORPHELINS (ce qui pointe vers un temoin et n'aurait plus d'objet)");
  const cles = Object.keys(plan.waisen);
  if (!cles.length) console.log("   aucun.");
  for (const k of cles)
    console.log(`   ${k} : ${Object.entries(plan.waisen[k]).map(([f, n]) => `${f} −${n}`).join(" · ")}`);

  // ── CE QUE LE RETRAIT D'UN ACCÈS NE FAIT PAS, et qui doit être dit.
  //  Décision de le propriétaire du 04.09, 23 h 05 : les sept accès de campagne
  //  partent. Mais `state:dispoprofiles` est un INDEX d'écran — le compte
  //  Supabase (`auth.users`) qui est derrière a une vie séparée, et cet outil
  //  ne touche jamais à `auth.*` (il n'écrit que `public.app_state`).
  //  `scripts/v10/oeil/rollen-konten.mjs` — l'outil qui a CRÉÉ ces comptes —
  //  ne sait que LISTER (`GET /auth/v1/admin/users`) et CRÉER
  //  (`POST /auth/v1/admin/users`) : il n'a AUCUNE option de suppression, ni
  //  `--entfernen`, ni `--loeschen`, ni un seul `DELETE`. La suppression des
  //  comptes est donc un geste de la console Supabase, à la main de le propriétaire.
  const sd = alsObjekt(zustand.stammdaten);
  const weg = plan.familien.dispoprofiles.entfernt;
  console.log("\n── LES COMPTES DERRIERE LES ACCES RETIRES (cet outil n'y touche pas)");
  if (!weg.length) console.log("   aucun acces de campagne a retirer.");
  else {
    console.log(`   ${weg.length} acces quittent ${DISPOPROFILES_KEY}. Leur COMPTE Supabase (auth.users) RESTE :`);
    console.log("   cet outil n'ecrit que public.app_state, et rollen-konten.mjs (qui les a crees)");
    console.log("   ne sait que lister et creer — aucune option de suppression. La console Supabase");
    console.log("   est le seul chemin, et c'est le geste de le propriétaire :");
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
  const { anwenden, alles } = drapeauLesen(process.argv);
  const jeton = jetonLesen();
  const ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · mode ${anwenden ? "--ANWENDEN (la base sera ECRITE)" : "--pruefen (aucune ecriture)"}${alles ? " · --ALLES (balayage complet)" : ""}`);
  console.log(alles
    ? "RESET DE SEPTEMBRE · BALAYAGE COMPLET — « TOUT doit etre efface sauf ce dont je t'ai parle » (le propriétaire, 23 h 25)."
    : "RESET DE SEPTEMBRE · SECOND TEMPS — les temoins de test des REFERENCES qui survivent au Werksreset.");

  const gelesen = await schluesselLesen(jeton, ref, [...GELESENE_KEYS, ...SAISIE_KEYS]);
  const manquantes = GELESENE_KEYS.filter((k) => !gelesen[k]);
  if (manquantes.length) console.log(`\nclefs ABSENTES de la base (traitees comme vides) : ${manquantes.join(", ")}`);
  const illisibles = GELESENE_KEYS.filter((k) => gelesen[k] && jsonOderNull(gelesen[k].value) == null);
  if (illisibles.length) console.log(`clefs ILLISIBLES (jamais touchees) : ${illisibles.join(", ")}`);

  const zustand = zustandBauen(gelesen);
  const plan = bereinige(zustand);
  berichtDrucken(plan, zustand, gelesen);
  saisienDrucken(gelesen);

  // ── LE BALAYAGE COMPLET, quand `--alles` est demandé. Il vient APRÈS le
  //  tri par liste nommée et se construit dessus : les six clefs mixtes ont
  //  déjà perdu leurs témoins quand la table des champs passe dessus.
  let sweep = null;
  if (alles) {
    const alleSchluessel = await alleSchluesselLesen(jeton, ref);
    sweep = allesPlan({ schluessel: alleSchluessel, plan, zustand });
    sweepDrucken(sweep);
    Object.assign(plan.neu, sweep.neu);
    for (const k of alleSchluessel) if (!gelesen[k.key]) gelesen[k.key] = { value: k.roh, version: k.version };
    plan.abweichungen.push(...sweep.abweichungen);
  }

  const zuSchreiben = Object.keys(plan.neu).filter((k) => gelesen[k]);
  const ohneZeile = Object.keys(plan.neu).filter((k) => !gelesen[k]);
  console.log(`\n── BILAN`);
  console.log(`   clefs a reecrire : ${zuSchreiben.length ? zuSchreiben.join(", ") : "aucune"}`);
  if (ohneZeile.length) console.log(`   clefs a changer mais ABSENTES de la base — ignorees : ${ohneZeile.join(", ")}`);

  if (plan.abweichungen.length) {
    console.log("\n   ✗ LES COMPTES ATTENDUS NE SERAIENT PAS ATTEINTS :");
    for (const a of plan.abweichungen) console.log(`     · ${a}`);
    console.log("   RIEN n'est ecrit. La liste nommee ou la base a change depuis la mesure du 03.09 :");
    console.log("   il faut relire RESET-SEPTEMBER.md avec le propriétaire AVANT de toucher quoi que ce soit.");
    // ── ET ON MONTRE CE QU'ON A, plutôt que de laisser l'opérateur deviner.
    //  INVENTAR §6.2 le demande en toutes lettres : « ce sont les 67 noms, les
    //  42 vehicules et les 24 articles qui comptent : il faut qu'il les
    //  regarde ». Un refus qui ne montre rien oblige à rouvrir la base à la
    //  main — exactement le geste clef-par-clef que la doctrine interdit.
    for (const [f, titel] of FAMILIEN) {
      const t = plan.familien[f];
      if (t.behalten.length === ERWARTET[f]) continue;
      console.log(`\n   LES ${t.behalten.length} ${titel} QUI RESTERAIENT (${ERWARTET[f]} attendus) — a lire par le propriétaire :`);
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

  if (!anwenden) { console.log("\nFINI — --pruefen : RIEN n'a ete ecrit. Le geste --anwenden est celui de le propriétaire."); return; }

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
  historischGesperrt("reset-september");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
