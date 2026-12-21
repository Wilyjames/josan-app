// ============================================================
//  V2-RECETTE (18.12.2026) — OÙ LE BANC TROUVE LA PREUVE DE CHAQUE CAS. PUR, données seulement.
//  Règle par défaut : un test (titre complet « describe > it ») prouve le cas X s'il porte l'identifiant X comme mot
//  (ex. « R04 : … », « R13 · … », « (R12) »), dans un des fichiers de test de src/modules/v2 ou de ZUSATZ_DATEIEN.
//  EXTRA : les cas dont les tests ne portent pas l'identifiant (les six essais du §3.3 : describe « a · » … « f · »).
//  VERWEIS : un essai du §3.3 n'est vert que si les cas R qu'il ouvre (concept §0, « Limite reproduite ») le sont aussi.
//  VORBEHALT : ce qu'un test en mémoire ne peut pas prouver ; recopié tel quel dans RECETTE.md.
// ============================================================
const SV = "src/modules/v2/l0/__tests__/sechs-versuche.test.js";
const RCT = "src/modules/v2/recette/__tests__/recette.test.js";

/** Fichiers hors src/modules/v2 dont des tests prouvent un cas. */
export const ZUSATZ_DATEIEN = Object.freeze(["src/modules/zwillingZustand/__tests__/hf1-zeile11-echtzeit-1213.test.js"]);

/** id → [{ datei, muster }] (muster : début d'un des titres de la chaîne « describe > it »). */
export const EXTRA = Object.freeze({
  E1: [{ datei: SV, muster: "a · " }],
  E2: [{ datei: SV, muster: "b · " }],
  E3: [{ datei: SV, muster: "c · " }, { datei: RCT, muster: "E3 · " }],
  E4: [{ datei: SV, muster: "d · " }],
  E5: [{ datei: SV, muster: "e · " }],
  E6: [{ datei: SV, muster: "f · " }, { datei: RCT, muster: "E6 · " }],
  R35: [{ datei: ZUSATZ_DATEIEN[0], muster: "le client" }],
});

/** Concept §0 « Limite reproduite » n → cas R de la recette. */
export const VERWEIS = Object.freeze({
  E1: ["R01", "R37", "R38", "R39"], E2: ["R40", "R41"], E3: ["R42", "R43"], E4: ["R44", "R45"], E5: ["R46", "R47"], E6: ["R48", "R49"],
  H1: ["R04"], H2: ["R07"],
});

/** Titres qui citent des identifiants sans les prouver (inventaire du catalogue). */
export const AUSGESCHLOSSEN = Object.freeze([/le catalogue est complet/]);

export const VORBEHALT = Object.freeze({
  R34: "Prouvé sur les écrans V2 réels (src/modules/v2/ansicht, clés concept:v2_ecran_*_1217 AN dans le banc : Lage, Wochenplan, Dossier, Vergleich, Krise, Selbst) et sur la maquette L3. Seule langue active de l'app : allemand (i18n.js, LANGS = de). Bande premium V1 du Leitstand (E1-140) vérifiée à 390/768/1280/1440/1920 avec la clé V1 hotfix:chiffres_lage_1215 AN ; valeur de prod (vérifiée par la coordination le 18.12, 16:06 UTC) ; AUS, la boucle du Regelkreis dirait « 180 h » (RegelSchleife.jsx:32) : défaut de fiche, non vu en prod.",
  R35: "Prouvé en mémoire (échéance non observable signalée, aucun doublon à la reconnexion) et côté client (signal vide, relecture) ; rejoué en PGlite sans client (#288 : les 4 jobs pg_cron, idempotence, relecture) ; reste non prouvé : le vrai pg_cron de la plateforme.",
  R25: "Moteur ajouté le 18.12 (gedaechtnis/wirtschaft.js, clé concept:v2_gedaechtnis_1216 AUS) : aucune lecture des factures réelles n'est branchée.",
  R33: "Environnement de recette = PGlite, arbre entier des migrations, read_from simulé ; deux domaines serveur rejoués (verw : alarme Sicherheitsrisiko, komm : tic). Les autres domaines (plan, terrain, ln, geld, res) gardent leurs propres bancs pglite de clés, non rejoués ici.",
  R59: "Environnement isolé simulé en mémoire ; aucune transmission réelle tentée.",
  R28: "Moteur (zeit/antwortGilt) ET écran : Wochenplan V2 sur données réelles dans Chromium (recette/…/terrain-recette-1218-chromium.test.js), chaque état du DOM relevé pendant les changements de semaine. Les calculs V2 de l'écran sont synchrones (useMemo) : la réponse tardive d'un calcul asynchrone n'existe qu'au moteur.",
  R30: "Moteur sur tous les canaux (écran, ancien lien, assistant, export) et porte réelle de Josan (wissenStellen, clé concept:v2_assistent_1218 AN) : la réponse V2 vient du Wochenplan, jamais d'un dossier délégué. Les droits serveur (RLS) d'une Vertretung ne sont pas rejoués (aucune base).",
});
