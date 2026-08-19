# TEST-ULTIME — LEDGER A · PHASE 1 · TESTS 1..100

Campagne : docs/TEST-ULTIME-COMPLET.md (fusion 100 scénarios + profondeur).
Un verdict clos par TEST, dans l'ordre strict. Le seul verdict passant est
PASS-JOUÉ : joué en production, lu à l'écran, cité en chiffres.
Série des défauts : n<NNN> continue — au démarrage de la campagne, max = n154.

---

## INDEX DES VERDICTS — TESTS 1..100 · **fait foi pour le curseur**

Posé le 17.08.2026 (tick de RÉPARATION DE PERSISTANCE). Le corps du ledger est
append-only : un même TEST y apparaît plusieurs fois, et un titre de section
peut porter un état **périmé** par une entrée plus bas. Un worker frais ne
pouvait donc pas situer le curseur sans relire onze mille lignes — ce que
l'INVARIANT DE PERSISTANCE interdit. Cette table est désormais l'autorité :
le curseur = **premier TEST de cette table qui n'est pas CLOS**.

Règle de lecture : `CLOS` = toutes les clauses ont un verdict, les défauts
nommés sont corrigés/re-mesurés, les réserves sont écrites avec leur motif.
`OUVERT` = au moins une clause du Wortlaut reste **non jouée à l'écran**.

| TEST | verdict | défauts | réserves écrites |
|---|---|---|---|
| 1 | **CLOS** (PASS-JOUÉ) | — | — |
| 2 | **CLOS** | n155 | oui |
| 3 | **CLOS** | n156 | oui |
| 4 | **CLOS** | n157 | oui |
| 5 | **CLOS** | n158, n159 | — |
| 6 | **CLOS** | n160 | 5ᵉ clause répondue NON |
| 7 | **CLOS** | n161, n162, n163, n164 | — |
| 8 | **CLOS** ⟵ *backfill* | n165, n166 | délai de mise en file ; collision simultanée non établie |
| 9 | **CLOS** | n167, n168 | — |
| 10 | **CLOS** | n169, n170 | deux réserves définitives |
| 11 | **CLOS** ⟵ *backfill* | n171 | « App-Cache leeren » non cliqué (motivé) ; constat mode local à instruire |
| 12 | **CLOS** ⟵ *backfill* | n172 | restauration non franchie (H2) ; état d'avant Werksreset ; nettoyage du journal |
| 13 | **CLOS** | n173 | — |
| 14 | **CLOS** | — | — |
| 15 | **CLOS** ⟵ *clause finale jouée le 17.08* | n174, n175, n176 | Fahrgemeinschaft d'un MA sans adresse non jouée |
| 16 | **CLOS** ⟵ *backfill* | n177, n178, n179, n180, n181 | cas « document invalide » injouable — `state:qualis` vide ET aucun `voraussetzungFuerFunktionen` posé |
| 17 | **CLOS** (9/9) | n182..n188 | — |
| 18 | **CLOS** | — | — |
| 19 | **CLOS** | — | — |
| 20 | **CLOS** | — | une piste ouverte |
| 21 | **CLOS** | — | — |
| 22 | **CLOS** | — | — |
| 23 | **CLOS** ⟵ *backfill* | n189 | libellé exact du toast non lu (toast 2600 ms) — prouvé au banc KETTE |
| 24 | **CLOS** ⟵ *backfill* | n190 | matériel à rejouer sur un jour NON annulé ; `WhatsAppExport`/`MatTeamMsg` non joués |
| 25 | **CLOS** (5/5, zéro défaut) | — | — |
| 26 | **CLOS** ⟵ *backfill* | n191 | — |
| 27 | **CLOS** ⟵ *clause 2 jouée le 17.08* | n192, n222 | — |
| 28 | **CLOS** (5 clauses) | n193, n194 | — |
| 29 | **CLOS** (4/4) | n195 | — |
| 30 | **CLOS** (6/6) | n196..n199 | — |
| 31 | **CLOS** (6 clauses) | n200..n205 *(un rétracté)* | — |
| 32 | **CLOS** (3 clauses) | n206 | un RETRAIT assumé |
| 33 | **CLOS** (5 clauses) | n207 | — |
| 34 | **CLOS** (5/5) | n209, n210, n211, n212 | réserve d'instrument LEVÉE (rectificatif I14) |
| 35 | **CLOS** (4/4) | — | — |
| 36 | **CLOS** (5/5) | n213, n214, n215 | — |
| 37 | **CLOS** | n217 | — |
| 38 | **CLOS** (5 clauses, zéro défaut) | — | — |
| 39 | **CLOS** (3 écrans) | n218 | — |
| 40 | **CLOS** (3 types) | n219, n220, n221 | — |
| 41 | **CLOS** (zéro défaut) | — | — |
| 42 | **CLOS** (zéro défaut) | — | — |
| 43 | **CLOS** (zéro défaut) ⟵ *ligne ajoutée le 17.08* | — | — |
| 44 | **CLOS** (PASS-JOUÉ, zéro défaut) | — | note de périmètre : effet paie joué sur 2 codes (100 SI + contrôle 425), les 11 autres par mécanisme unique + 13 emplacements vérifiés |
| 45 | **CLOS** (PASS-JOUÉ) ⟵ *n225 corrigé/re-mesuré le 17.08 : Verlauf = Lohn-Monat = 855,00 €* | n223 ✔, n224 ✔, n225 ✔ | écart URLAUB décoché des 7 contrats non-Vollzeit : pré-existant, constaté, pas touché |
| 46 | **CLOS** (PASS-JOUÉ) | n226 ✔ | les 7 surcharges `urlaub:false` (données réelles, antérieures à la trace) : constatées, laissées telles quelles — décision métier à Wilfrid |
| 47 | **CLOS** (PASS-JOUÉ) | n227 ✔, n228 ✔ | rétroactivité du volume sur les mois NON clos = design assumé (l'écran l'annonce) — le verrou des mois clos se juge au TEST 53 |
| 48 | **CLOS** (PASS-JOUÉ) — les deux clauses (majorations nuit/dimanche/férié/cumuls · une règle modifiée ne réécrit pas les mois clos) jouées et prouvées ; les **quatre** défauts qu'elles ont nommés sont corrigés, déployés et re-mesurés en production | n229 ✔, n230 ✔, n231 ✔, **n232 ✔** | clause F : la photo tient à l'écran ET à la porte d'export (n231) ; le mot qui la nomme dit enfin « clôture » et non « diplôme » dans les 5 langues (n232) — sans qu'un euro bouge |
| 49 | **CLOS** (PASS-JOUÉ) — Ausfallschicht **payée** et **non payée** dans la paie du mois, jouées sur la même Schicht par différentiel A→B→C→A' | n233 ✔ | la décision « Zuschläge einrechnen » n'atteignait qu'une porte sur trois : le Stundenzettel remis au Mitarbeiter disait 558,00 € quand le DATEV en versait 621,29 € |
| 50 | **JOUÉ** (PASS-JOUÉ sur 5 clauses : deux Nachweise · deux exports · deux comptes d'heures · le congé ne compte qu'une fois DANS le Nachweis · rien ne se mélange) — **fermeture suspendue au n°235** | n235 ⏳ | le congé compte bien une fois dans le Nachweis, mais l'Urlaub-Verwaltung consomme 5 jours quand le Nachweis n'en reconnaît que 2 — 3 jours déclassés en `Krank` restent débités du solde |
| 51 | **CLOS** (PASS-JOUÉ) | n236 ✔ | la libération du point contesté ne libérait rien : la clôture ne l'entendait pas |
| 52 | **CLOS** (PASS-JOUÉ) | n237 ✔ | un Abzug refusé n'arrivait jamais jusqu'à l'homme dont on parlait de couper le salaire |
| 53 | **CLOS** (PASS-JOUÉ sur les 5 clauses) — les trois défauts nommés par la clause du verrou et par ses RETESTs sont corrigés, déployés et re-mesurés | n238 ✔, n239 ✔, n240 ✔, n241 ✔ | le verrou tient aux cinq portes ; la photo du mois retient enfin le versé ; et deux portes d'export ne partagent plus un nom |
| 54 | **CLOS** (PASS-JOUÉ, **zéro défaut**) — cycle complet joué de bout en bout : dépôt → contrôle → arbitrage → approbation **et** refus motivé → paiement ; chaque notification, chaque trace et le compte du Mitarbeiter mesurés aux deux bouts | *aucun* | l'arbitrage garde **les deux** montants (proposé 8,62 € / libéré 7,00 €) et porte l'écart **et son motif** jusqu'à l'homme ; une question de lignage reste ouverte (voir DATA-LINEAGE) — non un défaut |
| 55 | **CLOS** (PASS-JOUÉ) ⟵ *ligne écrite le 19.08 depuis le corps l. 14445* | n242 ✔ | — |
| 56 | **CLOS** (PASS-JOUÉ, 4 clauses rendues) ⟵ *ligne écrite le 19.08 depuis le corps l. 14686* | n243 ✔ | clause ③ (réserve inscrite au corps) |
| 57 | **CLOS** (PASS-JOUÉ) ⟵ *ligne écrite le 19.08 depuis le corps l. 15308* | n246 ✔ | la question de lignage du TEST 54 y est TRANCHÉE |
| 58 | **CLOS** (PASS-JOUÉ) ⟵ *ligne écrite le 19.08 depuis le corps l. 15762* | n248 ✔ | la limite mensuelle et son avertissement : prouvés au banc KETTE, **injouables à l'écran** (le compte a consommé son droit du mois) — condition de sortie écrite |
| 59 | **CLOS** (PASS-JOUÉ, verdict au corps l. 17269) ⟵ *ligne écrite le 19.08* | n257 ✔ | **4 réserves écrites** : `défectueux` prouvé par le vide *(levée depuis, RETEST P3 n°263)* ; « par Mitarbeiter » à un seul porteur *(levée depuis, n°264)* ; volet Material du Postfach non vu rempli *(levée depuis, n°259)* ; `materialPlanStatus` compte une Übergabe FEHLGESCHLAGEN comme en attente |
| 60..100 | *non entamés* | **⚠ TEST 60 n'a AUCUN corps** alors que quatre défauts (n258..n261) ont été nommés sur son terrain par des RETESTs — il n'est **ni clos ni sautable** : c'est le prochain arrêt du curseur en mode TESTS, et son corps devra être écrit quand il sera joué | |

**CE QUE CETTE TABLE A TROUVÉ.** La campagne se croyait au TEST 43. Elle est en
réalité au **TEST 15** : deux TESTs ont été dépassés sans que leur dernière
clause soit jouée, et rien dans le ledger ne les rappelait à personne.

* **TEST 15** — ✅ **payé le 17.08**. Le km d'une **Unterkunft** vers sa Baustelle
  n'avait jamais été mesuré : écrit noir sur blanc au 16.08 (« RESTE À JOUER »),
  puis le tick suivant est passé au TEST 16. Joué en production le 17.08 en
  différentiel A → B → A : refus nommé sans adresse, **22.7 km** avec, valeur
  recoupée sur le module Kraftstoff. La ligne « une adresse introuvable » du
  tableau de ce TEST disait encore « NON JOUÉ » alors que le corps, plus bas, la
  joue et la déclare satisfaite (compteur « 31× UNBEKANNT ») : tableau périmé,
  ligne corrigée le 17.08.
* **TEST 27** — ✅ **payé le 17.08**. La clause « les jours inconfirmables sont
  nommés » a été jouée sans monter quoi que ce soit : le terrain existait déjà
  en **KW 32**, une semaine entièrement passée (voir la section du TEST 27
  ci-dessous). Le montage lourd prévu — activer le vendredi 21.08 — s'est
  révélé **inutile**, et c'est la leçon : avant de fabriquer un cas, faire le
  tour des semaines déjà en base.

**MISE À JOUR 17.08 de la table elle-même** : la ligne « 43..100 non entamés »
était fausse dès son écriture — le TEST 43 avait été clos au commit `3435265`,
AVANT que cette table soit posée. La table héritait de la même cécité qu'elle
dénonçait. Ligne 43 ajoutée ; le curseur passe donc au **TEST 44**.

**TROISIÈME MENSONGE DE LA TABLE — RÉPARÉ LE 19.08.** La ligne « 55..100 non
entamés » avalait **cinq TESTs joués et clos** : 55 (n°242), 56 (n°243),
57 (n°246), 58 (n°248), 59 (n°257) — chacun avec son corps, ses chiffres, sa
chaîne lint/vitest/deploy et sa re-mesure, et pour 59 le mot `VERDICT :
PASS-JOUE` écrit noir sur blanc (l. 17269). La cécité était **exactement celle
de 2017.08** : un verdict vit dans le corps, personne ne le remonte en tête, et
le curseur d'un worker frais lit une table qui dit le contraire. Le contrat v6
en a fait une loi (§6b) ; cette réparation en est la première application.
**Ce que la réparation ne déguise pas** : le **TEST 60 n'a aucun corps** dans ce
ledger, alors que quatre défauts (n°258, n°259, n°260, n°261) ont été nommés et
corrigés **sur son terrain** par des RETESTs. Des correctifs sur le terrain d'un
TEST ne sont pas le TEST : il reste **le prochain arrêt** du curseur dès que la
file RETEST sera vide, et son corps sera écrit à ce moment-là.

Les **sept backfills** ne sont pas des verdicts inventés : chacun s'appuie sur
un corps de section déjà joué en production, avec ses chiffres, sa chaîne
lint/vitest/deploy et sa re-mesure. Ce qui manquait était la **ligne de
verdict**, pas la preuve. Là où la preuve manquait — 15 et 27 — la table dit
OUVERT et ne déguise rien.

**PORTÉE DE LA COLONNE « défauts »** : indicative, reconstruite depuis les
sections pour donner un point d'entrée — l'attribution qui **fait foi** reste le
corps de la section, seul endroit où la cause, le balayage et la re-mesure sont
écrits. Le curseur ne dépend jamais de cette colonne, seulement de la colonne
« verdict ». Deux attributions déduites de la seule position dans le fichier ont
d'ailleurs dû être corrigées en écrivant cette table (n169/n170 rendus au
TEST 10, qui n'a pas de défaut n171) : la position dans un ledger append-only
n'est pas une preuve d'appartenance.

DÉCISION : la table est posée en tête du ledger plutôt qu'en fichier séparé —
MOTIF : un worker frais lit déjà le ledger A ; un dix-huitième fichier serait
un dix-huitième endroit où l'oubli peut se cacher.

---

## TEST 1 — DÉMARRAGE, BUILD ET MISE À JOUR — **PASS-JOUÉ** · 2026-08-15

SOLL (spec verbatim) : build sans erreur ni avertissement bloquant · aucune
erreur console au démarrage · aucune requête 4xx/5xx · le service worker
s'installe · après un déploiement l'application charge le NOUVEAU fichier ·
l'installation PWA fonctionne (mobile et bureau).

IST, mesuré à l'écran (https://josan-cockpit.de, onglet seed) :

* **Build** : `npm run build` → `EXIT=0`, « ✓ built in 2.67s », étampe
  « Service Worker étampé : build B-69jn7_ ». Avertissements présents :
  uniquement `INEFFECTIVE_DYNAMIC_IMPORT` (11×, App.jsx importe des modules
  aussi importés statiquement) — non bloquants, le build aboutit.
* **Console au démarrage** : rechargement forcé puis
  `read_console_messages{onlyErrors}` → « No console logs ». Zéro erreur.
* **Réseau** : 60 requêtes relevées, toutes en **200**. Aucun 4xx/5xx.
* **Service worker** : `sw.js` → état `activated`, `controller: true`,
  `waiting: false`.
* **Nouveau fichier après déploiement** : chunk chargé à l'écran
  `index-B-69jn7_.js` ≡ chunk du build local `dist/assets/index-B-69jn7_.js`
  ≡ étampe du SW. Dépôt et production alignés au bit près. Le cycle
  différentiel complet (deploy → reload → nouveau nom de chunk) sera rejoué
  de fait au premier correctif déployé de la campagne.
* **PWA** : `manifest.webmanifest` → **200**, name « Josan Cockpit —
  Einsatzplanung », `start_url /`, `display standalone`, icônes 192 any /
  512 any / 512 maskable, HTTPS, SW actif → tous les prérequis
  d'installabilité verts.

RÉSERVE écrite : le geste d'installation OS lui-même (invite « Installer »
bureau + A2HS mobile) n'est pas jouable depuis le panneau navigateur de la
campagne (pas d'UI chrome, pas d'appareil mobile). Prérequis mesurés verts ;
le geste final reste non joué.

NOTE instrument : `computer{screenshot}` indisponible ce tick (panneau non
composité) — la lecture d'écran est passée par le DOM rendu (innerText de la
page « Profil wählen » cité, chunks scripts lus sur le document).

Défaut : aucun. DECISION : les `INEFFECTIVE_DYNAMIC_IMPORT` ne sont pas un
défaut de campagne (le spec exige « sans avertissement bloquant » ; le build
aboutit et la prod sert le bon chunk) — motif : Wortlaut muet, convention du
spec appliquée à la lettre.

---

## TEST 2 — AUTHENTIFICATION ET SESSION — **CLOS** · 2026-08-15 · défaut n°155 corrigé + réserves écrites

SOLL (spec verbatim, l.231-242) : connexion e-mail/mot de passe · mot de
passe faux · compte inexistant · déconnexion · session expirée · retour
après fermeture du navigateur · **aucun écran accessible sans session**.

IST, mesuré à l'écran (https://josan-cockpit.de) :

* **Retour après fermeture** : PASS-JOUÉ. Panneau fermé au boot du tick,
  réouverture → « Profil wählen » sans aucun identifiant ; onglet neuf →
  idem ; console 0 erreur ; 12/12 requêtes en 200.
* **Session** : wilfried_r@yahoo.fr, expires_at 1786811233, refresh_token
  présent (lecture localStorage — rien saisi, I1).
* **Verrou serveur, différentiel (P5)** : SANS session, GET app_state avec
  la seule clé publiable → **401** « permission denied for table app_state »
  (42501). AVEC session, state:conf → da:true, **version 21**. Jeton FORGÉ →
  **401** PGRST301. profiles/mitarbeiter en anonyme → 200 `[]` (RLS filtre —
  et profiles n'est pas vide : l'app charge le profil avec session).
* **DÉFAUT n°155** — « aucun écran sans session » ne tenait pas :
  `/?demo=dispo` ouvrait le cockpit COMPLET en rôle `master` — sidebar
  GESCHÄFTSFÜHRUNG…PLANUNG, aucun champ mot de passe, écran de choix sauté.
  Données affichées = demoData.js (G25_Mesut.pdf, G25_Franck.pdf), PAS le
  KV réel (marqueurs P-*/FINALTEST absents) : l'étanchéité sGet/sSet a
  limité les dégâts. CAUSE, famille (ii) — une valeur que personne ne lit :
  `import.meta.env.DEV` gardait `?dev=` et pas `?demo=`, son jumeau, deux
  lignes plus bas. PORTÉE : le compte fabriqué porte `drole:"master"` →
  `?demo=dispo&saat=1` armait AUSSI le panneau de semis (saatSichtbar).
  SWEEP (le pattern, pas le fichier) : toutes les lectures d'URL au
  démarrage → seuls mat/unit/fz (deep-links sans privilège) et saat (gardé
  par rôle) ; UNE seule porte à privilège, fermée. FIX : lib/dev-harnisch.js
  (garde pure, environnement en ARGUMENT) + main.jsx réduit à une porte.
  BANC n155 À DEUX ÉTAGES (exigence Wilfrid 15.08, première application) :
  UNIT (refus prod ×9 formes, harnais dev intact, marque __devDemo, garde
  testable sans DOM) + KETTE (appelant → module : main.jsx n'a plus qu'une
  porte gardée ; module → semis : saatSichtbar ferme quand le harnais
  refuse ; module → App → stockage : __devDemo → setDemo → sSet/sGet vivent
  en mémoire, kvBeruehrt=false — pas un octet vers le vrai KV).
* **RE-MESURE après déploiement** (chunk index-D-CfatLs.js vérifié à
  l'écran) : onglet NEUF + `/?demo=dispo` → « Profil wählen », cockpit
  absent, marqueurs démo absents. Onglet à session réelle : cockpit du
  VRAI compte (josan_drole:wilfried_r@yahoo.fr, 191 requêtes Supabase
  v1/profiles + v1/app_state — le chemin que la démo n'emprunte jamais).
  Non-régression voisine : TEST 1 rejoué de fait — deploy → reload →
  NOUVEAU chunk chargé, console 0 erreur.

RÉSERVES (jamais déguisées en PASS) : connexion / mot de passe faux /
compte inexistant → I1, ce programme ne saisit jamais un identifiant ·
déconnexion → détruirait l'unique session humaine de la campagne (à jouer
en DERNIER geste, TEST 100 clos) · session expirée → le refresh la ravive
en silence ; l'expiration naturelle n'est pas jouable sans détruire la
session · manipulation réversible du jeton localStorage → refusée par la
barrière de sécurité de l'outil ; AUCUNE trace laissée (backup vérifié
absent, session intacte). DECISION : réserve plutôt que contournement —
motif : la barrière vise exactement ce geste, et le verrou est déjà établi
côté serveur par le différentiel.

Chaîne : lint EXIT=0 · vitest 416 fichiers / 6830 tests EXIT=0 · deploy
EXIT=0 (Version abcfafa4) · re-mesuré en prod. Défaut : n°155, corrigé.

---

## TEST 3 — PROFILS ET PERMISSIONS — **CLOS** · 2026-08-15 · défaut n°156 corrigé + réserves écrites

SOLL (spec verbatim, l.246-259) : passer en revue **chaque profil de
Disposition** — Administrator · Geschäftsführung · Statistiker ·
Materialwirtschaft · LN-Management · Fuhrpark · Kraftstoff · Lohnbuchhaltung ·
Einsatzleitung · Koordination · Unterkunft · Verwaltung · et les autres
présents. Pour chacun : les menus visibles correspondent exactement au rôle ·
les écrans interdits sont réellement inaccessibles, pas seulement cachés ·
les actions réservées sont absentes ou refusées · aucune donnée personnelle
ne fuit vers un profil sans droit.

IST, mesuré à l'écran (https://josan-cockpit.de), **les 14 profils joués un à
un** via « Profil wechseln » (I3 annoncé ; profil master rendu en fin de tick) :

**(1) Menus — PASS-JOUÉ, au point près.** Entrées comptées dans la sidebar
contre la ligne de matrice `DISPO_ALLOW` (NAVG filtré par `allow`) :
Materialwirtschaft 12/12 · LN-Management 12/12 · Projektmanager 12/12 ·
Unterkunft 13/13 · Fahrgemeinschaft 15/15 · Statistiker 16/16 ·
Lohnbuchhaltung 19/19 · Kraftstoff 22/22 · Fuhrpark 22/22 · Verwaltung 22/22 ·
Teamleiter 30/30 · Einsatzleitung 30/30 · Geschäftsführung 59/59 ·
Administrator 60/60. Cloisonnements vérifiés à l'écran : `System-Health`
n'apparaît que chez l'Administrator · `Medizin. Unterlagen` seulement chez
Verwaltung / Geschäftsführung / Administrator · le groupe `MITARBEITER-ANSICHT`
(69 personnes nommées) seulement chez Administrator et Geschäftsführung.

**(2) Écrans interdits — PASS-JOUÉ, en différentiel (P5), par le VRAI chemin.**
Le seul chemin qui vise un écran hors profil est le deep-link QR (`?fz=`,
`?mat=`) ; la recherche globale reçoit `allow` et ne propose jamais une vue
interdite. Deux flips, même instrument, même URL :
Fuhrpark + `/?fz=P-TEST3-FZ` → l'écran **« Auto ↔ Mitarbeiter » s'ouvre**,
URL nettoyée ; Materialwirtschaft + la même URL → **reste sur son écran**,
aucun menu Fuhrpark (0 entrée), écran interdit non rendu. Troisième chemin,
joué aussi : ouvrir « Auto ↔ Mitarbeiter » en Fuhrpark puis **changer de
profil** → la vue ne survit pas. L'interdit est une porte, pas un rideau.

**(3) Actions réservées — PASS-JOUÉ, en différentiel.** Même écran
(Wochenplan), deux profils : LN-Management → bandeau **« 🔒 Nur Lesen — der
Wochenplan wird von der Einsatzplanung gepflegt. Änderungen nimmst du in
deinem eigenen Bereich vor. »**, aucune commande d'écriture ; Einsatzleitung →
pas de bandeau, commandes présentes (« Baustelle », « Woche kopieren → +7
Tage », « + Woche », « Excel (Baukasten) »). Le refus est **motivé** et dit où
agir (règle du 09.08 : un refus exige son motif).

**(4) Données personnelles — PASS-JOUÉ, en différentiel, sur données réelles.**
Instrument = la base des permis (`Führerscheine`, 69 personnes) : Fuhrpark →
« FÜHRERSCHEIN-DATENBANK (4/69) », **69 lignes** à l'écran ; bascule vers
Materialwirtschaft → repli, **0 occurrence** du mot Führerschein, menu absent.
Le dossier **médical n'a délibérément pas été ouvert** : la garde est le même
`allow.includes(view)`, déjà prouvée deux fois sur deux écrans restreints, et
lire les pièces médicales de gens réels n'apportait aucune preuve de plus.
Ce n'est pas une réserve d'impossibilité — c'est une retenue, écrite comme telle.

* **DÉFAUT n°156** — « les menus correspondent au rôle » tenait ; **l'écran
  d'ACCUEIL, non**. Mesuré profil par profil : Kraftstoff ouvrait sur
  **Fahrzeugliste**, Fuhrpark sur **Fahrgemeinschaft**, Verwaltung sur
  **Unterkunft**, Teamleiter sur **Unterkunft**, Lohnbuchhaltung /
  Materialwirtschaft / LN-Management / Statistiker sur **Wochenplan**, et la
  Geschäftsführung sur **Datencenter** — alors que son propre commentaire dit
  depuis P5 qu'elle « atterrit sur le Zahlen-Cockpit ». Huit profils sur treize
  entraient chez le voisin ; cinq seulement chez eux.
  CAUSE, famille **(ii) — une valeur que personne ne lit** : l'app décidait par
  `useState(allow[0])`, or `allow[0]` n'est pas une décision, c'est la première
  entrée d'une liste — le hasard de sa rédaction (`...STATS_BASE` placé devant,
  ou un satellite ajouté en tête le 08.08). Le métier du profil **est** déclaré
  (sa fiche, son module dédié) ; rien ne le lisait. Un seul endroit l'avait
  écrit — le Projektmanager : « projekte en TÊTE : c'est sa vue d'atterrissage ».
  Le frère d'à côté faisait déjà bien (leçon 5) ; il n'était pas lu.
  SWEEP (le pattern, pas le fichier) : `allow[0]` cherché sur tout `src/**` →
  deux occurrences vivantes, corrigées dans le MÊME commit — `App.jsx`
  (3 points d'appel : état initial de la vue, groupe de sidebar ouvert, repli
  au changement de profil) et `modules/notifications/logic.js` (`sicheresZiel`,
  repli ultime d'un clic de cloche vers un écran interdit). Dans `roles.js`,
  `allow[0]` ne subsiste que comme REPLI de sécurité de la nouvelle fonction.
  FIX : `DROLE_START` — l'accueil devient une **déclaration** relue, et
  `startAnsicht(drole)` garantit qu'il est toujours un écran autorisé (jamais
  d'écran noir, jamais d'écran interdit). Aucune chaîne d'interface nouvelle →
  I6 sans objet : les 14 fiches existantes étaient déjà exactes, c'est l'app
  qui ne les lisait pas.
  BANC n156 À DEUX ÉTAGES : **UNIT** (tout profil a un accueil ; il lui est
  autorisé ; la fiche **commence** par lui — référence = `DROLE_DESC`, ce que
  l'utilisateur lit AVANT de choisir, jamais `DROLE_START` recopié ; les huit
  atterrissages mesurés ne peuvent pas revenir ; rôle inconnu → repli réel).
  **KETTE** (appelant → module : le VRAI `App.jsx`, commentaires retirés, prend
  ses trois décisions d'accueil de `startAnsicht` et n'initialise plus aucune
  vue par `allow[0]` ; module → écran : l'accueil de chaque profil est un écran
  RENDU, un point de MENU, et son groupe de sidebar n'est pas filtré pour lui ;
  module → cloche : `sicheresZiel` importé pour de vrai, cible médicale visée
  depuis Materialwirtschaft → repli dans son propre profil).
  Banc voisin mis à jour : `audit.menues` (c) jugeait `allow[0]` — il juge
  désormais `startAnsicht`, et ne dit plus « la première entrée fait foi ».

**RE-MESURE après déploiement** (chunk `index-Um9uae4F.js` vérifié à l'écran) :
les 14 profils rejoués. Statistiker → **Rentabilität je Baustelle** ·
LN-Management → **Leistungsnachweise** · Fuhrpark → **Fahrzeugliste** ·
Kraftstoff → **Kraftstoff** · Lohnbuchhaltung → **Lohn (automatisch)** ·
Materialwirtschaft → **Material** · Verwaltung → **Dokumente & Scheine** ·
Teamleiter → **Koordination** · Geschäftsführung → **Zahlen-Cockpit** (son
intention écrite, enfin tenue). Inchangés, comme prévu : Einsatzleitung →
Cockpit · Unterkunft → Unterkunft · Fahrgemeinschaft → Fahrgemeinschaft ·
Projektmanager → Projekte & Nachträge · Administrator → Datencenter.
Non-régression à l'écran : les comptes de menus sont IDENTIQUES avant/après
(16/12/22/22/19/12/22/30/30/13/15/12/128/129) — le correctif touche la porte
d'entrée, pas les droits. Unité voisine rejouée : Führerscheine (69 lignes) en
Fuhrpark → bascule Materialwirtschaft → 0 occurrence, et le repli atterrit
maintenant sur **Material**, l'écran du profil, au lieu du Wochenplan.
Console 0 erreur · réseau 200.

RÉSERVES (jamais déguisées en PASS) :
* **le refus du deep-link QR n'est pas ÉTABLI comme parlant.** Le code appelle
  `props.toast(... « Diese Ansicht ist für dein Profil nicht freigegeben »)` sur
  les deux branches (`?mat=`, `?fz=`) ; à l'écran je n'ai pas pu l'attraper :
  le toast vit **2600 ms** et l'effet part au montage, avant que l'instrument
  n'arrive (observateur posé après coup : URL déjà nettoyée). « Pas vu » n'est
  pas « absent » (P4). Ce qui manque : un moyen d'observer AVANT le montage.
  Le refus lui-même, lui, est prouvé — l'écran ne s'ouvre pas.
* **la séparation des profils reste CLIENT tant qu'un seul compte les porte
  tous.** Les 14 profils sont joués depuis un unique compte (I1 : ce programme
  ne saisit aucun identifiant) ; le KV chargé est donc le même pour tous, et le
  cloisonnement mesuré est celui des ÉCRANS. Le verrou SERVEUR est établi par
  compte (TEST 2 : 401 sans session, RLS). Ce qui manque pour aller plus loin :
  des comptes distincts par profil — hors de portée sans identifiants.

Objets P-* laissés : **aucun**. `P-TEST3-FZ` n'était qu'un paramètre d'URL
(deep-link), jamais persisté ; l'URL est nettoyée par l'app elle-même.

Chaîne : lint EXIT=0 · vitest **417 fichiers / 6839 tests** EXIT=0 · deploy
EXIT=0 (Version 502e6f9c) · re-mesuré en prod. Défaut : n°156, corrigé.

LEÇON 18 — **l'ordre d'une liste n'est pas une décision.** Quand du code lit
`x[0]`, il donne un sens à une place que personne n'a choisie : la valeur qui
porte l'intention (ici le métier du profil, écrit noir sur blanc dans sa fiche)
doit être lue EXPLICITEMENT, sinon elle est décorative.

---

## TEST 4 — VUE MITARBEITER COMPLÈTE — **CLOS** · 2026-08-15 · défaut n°157 corrigé + réserves écrites

SOLL (spec verbatim, l.263-275) : ouvrir l'application **dans la peau d'un
Mitarbeiter**. Tester chaque onglet : Plan · Stunden · Chat · Material ·
Anträge · Profil. Vérifier : il voit ses propres données et rien d'autre ·
aucune adresse privée d'un collègue n'apparaît · les gestes attendus de lui
sont possibles depuis son téléphone · l'onboarding du premier lancement se
termine ou se reporte proprement · le réveil (.ics) et les rappels.

INSTRUMENT (DECISION, motif) : joué depuis **T4-MA-STORNO**, l'employé de test
P-* de cette campagne, et non depuis un salarié réel — il a de VRAIES données
(4 Einsätze en KW 33, 9 mouvements de matériel) et il partage la Schicht du
dimanche 16.08 avec **Daniel Hebinger**, ce qui donne exactement le cas qu'il
faut pour la clause « aucune adresse d'un collègue ». Motif : mesurer sur
données réelles sans jouer dans le dossier d'une personne (I2).

**(1) Les six onglets — PASS-JOUÉ.** **Plan** : 4 Einsätze · 7:30 h ; prochaine
Schicht « MORGEN · in 12 Std 42 Min » ; PSA à préparer ; statuts du jour
(🚗 unterwegs · 🟢 vor Ort · 🏁 feierabend) ; « ⚠ Problem melden » et « ✋ Kann
nicht » ; Notfall 112. Les Schichten annulées portent leur mot : STORNIERT,
AUSFALL. **Stunden** : 7:30 h en août, 1 Einsatz compté sur 4 planifiés — les
stornierte et l'AUSFALL unbezahlt ne comptent pas, et l'écran le dit.
**Chat** : un fil par Baustelle, « Nur du auf dieser Baustelle » quand il est
seul ; le collègue en **prénom** seulement (« DH Daniel »). **Material** :
voir le défaut n°157. **Anträge** : ses huit portes (Kraftstoff ·
Leistungsnachweise · Urlaub · Krankmeldung · Gespräch · Schicht-Tausch ·
Vorschuss · Check-in) · « Noch keine Anträge ». **Profil** : ses données à lui
— photo, Lohnabrechnungen, adresse et téléphone qu'il tient lui-même,
Nachweise, langue, anniversaire, contact d'urgence — avec la phrase qui dit
QUI le voit (« nur Geschäftsführung, Einsatzleitung und Administrator »).

**(2) Rien que ses données · aucune adresse de collègue — PASS-JOUÉ.**
Le collègue apparaît par son **nom** là où le métier l'exige (« 👥 Mit: Daniel
Hebinger » sur la Schicht partagée), jamais par son adresse : **0 occurrence**
d'un motif de rue (Straße/Str./Weg/Allee/Platz + numéro) sur tout l'onglet Plan.

**(3) Les gestes depuis son téléphone — PASS-JOUÉ, en 375 × 812 avec émulation
tactile.** Six onglets présents ; **aucun débordement horizontal**
(scrollWidth 375 = viewport) ; cibles mesurées : Ablehnen 44 px · Wecker laden
88 px · Browser-Erinnerung 88 px · Problem melden 44 px · LN hochladen 40 px ·
« Kann nicht » 44 px — toutes dans la largeur.

**(4) Le réveil (.ics) — PASS-JOUÉ, sans télécharger un seul fichier.** Le blob
intercepté à la source (`URL.createObjectURL` + clic d'ancre neutralisés) :
`Josan_Schichten_t4-ma-storno.ics`, **5 VEVENT, 15 VALARM** — exactement 3
réveils par Schicht, `TRIGGER:-P3D`, `-P1D`, `-PT2H` : la promesse de l'écran
(« 3 Tage · 1 Tag · 2 Std vorher ») tenue à la lettre, PSA et consignes de
sécurité dans chaque événement. **Et le filtre est juste** : les Schichten
STORNIERT (T12-A, T12-C, T4-BAU-STORNO, T8-BAU-KASKADE) et l'AUSFALL
(T6-BAU-AUSFALL) sont ABSENTES — personne n'est réveillé à 22:00 pour une
Schicht annulée. Vérifié en allant lire la KW 07/2027 à l'écran : T12-A et
T12-C y sont bien STORNIERT.

**(5) L'onboarding du premier lancement — les deux portes JOUÉES, leur effet
non joué (réserve).** 62 des 69 salariés sont encore en premier lancement
(`setupOk` absent, lu par le pont) : l'écran s'ouvre donc **sans rien
fabriquer**. Vu en Annie Begue : « **Willkommen, Annie! 👋 — Schön, dass du da
bist. Zwei Minuten — dann ist deine App startklar.** », langue et anniversaire,
puis DEUX sorties, toutes deux dans l'écran en 375 px et sans champ
obligatoire bloquant : « **Weiter ›** » (42 px) et « **Später einrichten —
direkt zur App** » (44 px).

* **DÉFAUT n°157** — **un registre à sens unique.** Onglet Material : le haut
  disait « **0 offene Positionen · 0 Teile bei dir · ✓ Alles zurückgegeben** »
  et le bas « **🕓 MEIN VERLAUF (9)** » — neuf lignes « mitgenommen »,
  **30 pièces**, **aucune décharge**. Les deux moitiés étaient vraies
  séparément et se contredisaient à l'écran : ce qui le CHARGE s'inscrivait
  chez lui, ce qui le DÉCHARGE non. Deux de ces neuf sorties avaient même été
  **STORNIERT** — le journal de la Disposition le disait, son écran à lui non.
  ÉTABLI, et non supposé (P4/P5) : le compteur a d'abord semblé faux ; le
  journal Disposition (28 lignes) puis le vrai KV (`state:material`, version 53,
  lu par le pont) ont montré **14 Ausgaben / 14 Rückgaben** — le stock disait
  vrai, et mon premier soupçon était FAUX. Ce sont **3 Rückgaben** qui
  déchargent quelqu'un sans jamais apparaître chez lui : 2 storni
  (T4-MA-STORNO) et 1 fehlschlag touchant un **salarié réel**, Alex Nguefack.
  Les 4 « annahme_abgelehnt » passaient, elles, parce que le MA y est `wer`.
  CAUSE, famille **(ii) — une valeur que personne ne lit** : le lien vit sur
  l'écriture (`stornoVon` / `fehlschlagVon` / `annahmeVon` → l'Ausgabe, qui
  porte son nom), et l'historique ne lisait que `empfaenger === moi || wer ===
  moi`. Quand la Disposition annule, `wer` est le Disponent et `empfaenger` est
  vide : la décharge tombait dans l'angle mort. Le module SAVAIT pourtant —
  `meinMaterial` réconcilie déjà les reprises faites par l'opérateur
  (« sinon la carte resterait affichée pour toujours ») : la règle existait à
  un endroit et manquait à l'autre (leçon 5).
  SWEEP (le motif, pas le fichier) : les trois liens traités ensemble, et la
  seconde face du même motif corrigée dans le même commit — **une Ausgabe
  annulée le DIT désormais chez le salarié**, avec son motif
  (`storniertGrund` / `fehlgeschlagenGrund`), conformément à la règle du 09.08 :
  un refus exige son motif. La décharge se nomme aussi (« Ausgabe storniert » /
  « Ausgabe fehlgeschlagen ») au lieu d'un « zurückgebracht » générique.
  FIX : la règle quitte le composant et devient `meinVerlauf()` dans
  `logic.js`, à côté de `meinMaterial` dont elle est la sœur.
  I6 : **aucune chaîne d'interface nouvelle** — « Ausgabe storniert »,
  « Ausgabe fehlgeschlagen », « storniert », « fehlgeschlagen » existaient déjà
  dans les six langues (vérifié : 5 traductions chacune).
  BANC n157 À DEUX ÉTAGES : **UNIT** (ce qui me charge y est · un storno de la
  Disposition me décharge et se voit · idem fehlschlag et annahme refusée · la
  décharge d'un COLLÈGUE ne fuit pas chez moi · une Rückgabe sans lien reste
  dehors · sans nom ni id, aucun registre, et la limite tient).
  **KETTE** (le VRAI repository joue : `bewegungBuchen` puis `ausgabeStornieren`
  et `fehlschlagVerbuchen`, KV en mémoire — I/O seulement. Le banc VÉRIFIE
  D'ABORD que l'écriture réelle ne nomme pas le MA (`wer` ≠ lui, `empfaenger`
  vide) — sans quoi il ne reproduirait pas le défaut — puis que `meinMaterial`
  tombe à zéro ET que `meinVerlauf` porte la décharge et le motif ; enfin, côté
  écran, que le composant importe la règle, ne la refait plus en ligne, et lit
  l'état ET le motif de l'écriture.)

**RE-MESURE après déploiement** (chunk `index-ZWI92KW2.js` vérifié à l'écran) :
« **MEIN VERLAUF (11)** » — les deux décharges sont là, nommées
« **Ausgabe storniert · T12-B** » avec leur motif (« Storno der Ausgabe —
TEST 46 — cible correcte »), et la sortie annulée porte désormais
« **⊘ storniert · TEST 46 — cible correcte** ». Non-régression à l'écran :
compteurs inchangés (0 offene Positionen · 0 Teile bei dir · ✓ Alles
zurückgegeben — vrai ET expliqué, désormais) ; unité voisine rejouée, l'onglet
Plan identique (4 Einsätze · 7:30 h, .ics présent, collègue par son nom,
0 adresse). Console 0 erreur · profil master rendu (Datencenter, 129 entrées).

RÉSERVES (jamais déguisées en PASS) :
* **l'EFFET des deux boutons d'onboarding n'est pas joué.** Cliquer
  « Später einrichten » ou « Weiter › » écrirait dans les Stammdaten d'une
  personne réelle (I2), et mon employé de test est déjà `setupOk: true`. Ce
  qui manque pour aller plus loin : un semis P-* sur `app:stammdaten` — un
  blob partagé, donc à faire par le chemin de l'app, pas par le pont.
* **la « 🔕 Browser-Erinnerung » n'est pas accordée.** L'activer ouvre la
  demande de permission du navigateur — une décision qui n'appartient pas à ce
  programme. Le bouton est présent, tactile (88 px) ; son effet reste non joué.

CONSTATS ÉCRITS (pas encore des défauts numérotés, pour un tick suivant) :
* **la MITARBEITER-ANSICHT n'a aucune sortie.** Le Disponent qui entre dans la
  vue d'un salarié ne peut en ressortir que par un rechargement de page : les
  seuls « ✕ » de l'écran sont les refus de Schicht. Vérifié : aucun bouton
  portant zurück/Disposition/verlassen/beenden dans tout le DOM.
* **« Rückgabe akzeptiert » n'a aucune traduction** (0 sur 5) alors que ses
  voisines dans le même gabarit en ont cinq — dette I6 antérieure.

Objets P-* laissés : **aucun de neuf**. Aucun clic d'écriture n'a été fait dans
la vue Mitarbeiter ; le .ics a été lu en mémoire, jamais téléchargé.

Chaîne : lint EXIT=0 · vitest **418 fichiers / 6849 tests** EXIT=0 · deploy
EXIT=0 (Version 0834d099) · re-mesuré en prod. Défaut : n°157, corrigé.

LEÇON 19 — **un compteur juste peut couvrir un registre faux.** « 0 Teile bei
dir » disait vrai et « MEIN VERLAUF » mentait par omission : le même module
connaissait la décharge à un endroit et l'ignorait à l'autre. Quand deux
moitiés d'un écran se contredisent, la bonne question n'est pas « laquelle est
fausse » mais « qu'est-ce que l'une lit et que l'autre ne lit pas ».

---

## TEST 5 — VERLAUF GLOBAL — **CLOS** · 2026-08-15 · défaut n°158 corrigé + un défaut OUVERT nommé

SOLL (spec verbatim, l.281-287) : faire **une dizaine d'actions dans des
modules différents**. Vérifier que chacune apparaît dans le Verlauf avec :
domaine · action · date et heure · auteur **et son rôle** · état avant → après ·
motif quand il est obligatoire · référence de l'objet. **Aucune action
manquante, aucune écrite deux fois.**

IST — dix actes joués à l'écran, tous nommés `P-TEST5-*` et tous réversibles.
Ligne de base relevée AVANT : **303 entrées · 98 aujourd'hui · 15 domaines**.

| # | acte joué (écran) | mesure | Verlauf |
|---|---|---|---|
| 1 | Material · Artikel angelegt | inventaire 25 → 26 | **MUET** |
| 2 | Projekte · Projekt angelegt | toast ✓ | tracé 19:41 |
| 3 | Unterkunft · angelegt | 4 → 5 | tracé 19:42 |
| 4 | Aufgaben · Aufgabe hinzugefügt | OFFEN 0 → 1 | **MUET** |
| 5 | Kraftstoff · Anfrage abgelehnt | 1 offen → 0 | tracé 19:45 |
| 6 | Verwaltung · Schulung gespeichert | 1 → 2 | **MUET** |
| 7 | Verwaltung · Schulung entfernt | 2 → 1 | **MUET** |
| 8 | Material · Artikel entfernt | 26 → 25 | **MUET** |
| 9 | Projekte · Projekt gelöscht | motif + mot LÖSCHEN | tracé 19:48 |
| 10 | Unterkunft · gelöscht | 5 → 4, motif + LÖSCHEN | tracé 19:49 |

Après les dix : **308 entrées** (+5). **Cinq actes sur dix n'ont laissé aucune
trace.**

**Ce qui TIENT, sur les cinq entrées écrites — PASS-JOUÉ, les sept champs :**
domaine (🏠 Unterkunft, • projekte, ⛽ Kraftstoff) · action (`geloescht`,
`projekt angelegt`, `anfrage abgelehnt`) · date ET heure complètes
(15.08.2026, 19:49) · auteur et rôle · **avant → après** (« P-TEST5-Projekt →
— », « vorher: eingereicht · nachher: abgelehnt ») · **motif** là où il est
obligatoire (le refus Kraftstoff porte son grund ; la suppression d'un projet
EXIGE un motif **et** le mot « LÖSCHEN » tapé, et l'écran annonce d'avance
« Die Löschung wird im Verlauf protokolliert ») · référence de l'objet
(`projektId: rxlo4kz`, `maId: 74mhuf0`, `#d47fabe8`). **Aucun doublon** :
5 actes tracés = 5 entrées, vérifié une à une.

NOTE d'instrument : le refus Kraftstoff est d'abord resté sans effet — les
boutons ✓/✕ étaient **désactivés**, et l'écran disait pourquoi :
« VOR DER ENTSCHEIDUNG ÖFFNEN (0/3) ». Ce n'est pas un défaut mais une garde,
et elle parle. Les trois justificatifs ouverts, le refus s'est débloqué.
(Leçon 6 : l'instrument a ses faux positifs — j'ai aussi cliqué une fois
l'entrée de menu « Speicher » en croyant viser le bouton « Speichern » d'un
formulaire ; la tâche n'a pas été créée et je l'ai refait en cadrant la
recherche sur la boîte de dialogue — P6, sur QUEL objet mon geste a-t-il
atterri ?)

* **DÉFAUT n°158** — **dix actes, cinq traces.** Et ce n'est pas que le domaine
  manquait : filtré sur « 📦 Material », le Verlauf montre **15 entrées, toutes
  des MOUVEMENTS** (ausgabe_storniert, transfer, fehlgeschlagen) — le module
  traçait ce qui BOUGE et pas ce qui EXISTE. Côté « 🗂️ Verwaltung » : **une
  seule entrée en tout** (dokument geprueft) — le CONTRÔLE d'un document était
  tracé, sa SAISIE non, alors que c'est elle qui porte l'Ablaufdatum qui bloque
  la planification.
  CAUSE, famille **(iii) — un déclencheur qui manque** : la règle est écrite,
  en haut de l'écran même (« Jede Entscheidung der App steht hier »), le
  mécanisme existe et fonctionne (`lib/verlauf.js`), et **rien ne l'appelle**
  quand ces faits-là arrivent. L'en-tête de `lib/verlauf.js` l'avait prédit mot
  pour mot : « vingt Verlauf écrits à la main, c'est vingt occasions d'en
  oublier un ».
  SWEEP (le motif : *un acte qui change un objet durable et n'appelle pas la
  trace*) — mesuré par script sur les deux repositories : **27 fonctions
  écrivaient sans trace**. Neuf redressées dans ce commit :
  material `inventarSpeichern` / `inventarFeld` / `inventarLoeschen` ·
  verwaltung `schulungSpeichern` / `schulungLoeschen` / `kostenSpeichern` /
  `kostenLoeschen` / `dokumentSpeichern` / `dokumentLoeschen`. L'édition rapide
  depuis la table (`inventarFeld`) est incluse **exprès** : c'est la même
  donnée par une porte plus discrète, et une porte discrète sans témoin est
  pire que pas de porte.
  DETTE RESTANTE, **nommée et non arrondie** (I12) : 21 fonctions, listées dans
  le banc lui-même (⑦) en trois familles — le semis/technique (`uebersicht`,
  `standardTypenSicherstellen`), ce qui tient DÉJÀ son propre journal
  (`medizinischOeffnen` et son log DSGVO, les `bewegung*` et le Journal
  Material), et le vrai reste à faire : **Urlaub, PSA, Funktionen,
  Dokumenttypen**. Le banc REFUSE toute NOUVELLE écriture muette : la liste est
  un plafond, pas une excuse.
  BANC n158 À DEUX ÉTAGES : **UNIT** (chaque acte écrit SON entrée, à la forme
  canonique du cahier §1 — horodatage, auteur, rôle, référence ; l'ancien et le
  nouvel état ; une suppression laisse un « après » vide ; et **aucune action
  écrite deux fois**). **KETTE** (les vrais voisins, aucun mock hors KV : le
  repository appelle le VRAI `logEreignis`, et c'est le VRAI lecteur d'écran
  `verlaufListe()` qui relit l'entrée — plus récent d'abord, comme l'écran ;
  `setVerlaufAkteur` côté appelant → l'acteur déclaré par l'app se retrouve
  dans la trace ; et la garde structurelle qui empêche une régression au
  silence).

**RE-MESURE après déploiement** (chunk `index-Dcv9FF4p.js` vérifié à l'écran) :
les deux actes muets rejoués. Journal **308 → 310**, soit exactement deux
entrées pour deux actes (pas de doublon). À l'écran, verbatim :
« 📦 Material · artikel angelegt · 15.08.2026, 19:58 · 👤 wilfried_r@yahoo.fr ·
Administrator · **— → P-TEST5b-Artikel · 2** · name … kategorie … bestand … ·
#7da0574f », puis « artikel geloescht · **P-TEST5b-Artikel · 2 → —** ·
bewegungen: 0 ». Non-régression voisine : l'entrée Unterkunft de 19:49 est
toujours là, intacte, juste en dessous.

* **DÉFAUT OUVERT (prochain tick, sera n°159)** — **le journal dit le rôle deux
  fois et la personne zéro fois.** Sur la MÊME page, à quelques lignes d'écart :
  « 👤 wilfried_r@yahoo.fr · Administrator » (mes entrées, qui laissent
  `logEreignis` prendre l'acteur de session) et « 👤 **Administrator ·
  Administrator** » (Unterkunft, Projekte, Kraftstoff). Établi dans le journal
  brut : `akteur:"Administrator", rolle:"master"`. CAUSE localisée : l'appelant
  passe le RÔLE à la place de la PERSONNE — `akteur: drole||"dispo"`
  (App.jsx 2495, 4008) et `akteur: DROLE_LABEL[drole]||"Verwaltung"`
  (App.jsx 4751, 4884), plus les composants qui alimentent
  `unterkunftRepository`/`projekte`/`kraftstoff`. Le compte n'y est pour rien :
  `state:dispoprofiles` donne `name: null` pour wilfried_r@yahoo.fr, donc le
  repli sur l'e-mail marche — quand personne ne l'écrase. La clause du spec
  « auteur **et son rôle** » n'est donc qu'à moitié tenue, et c'est l'autre
  moitié — QUI — qui manque.

Objets P-* laissés : **aucun**. Les dix objets créés ont été supprimés dans le
même tick (les suppressions comptent parmi les dix actes), la tâche
P-TEST5-Aufgabe retirée après coup, et P-TEST5b-Artikel de la re-mesure
supprimé à son tour.

Chaîne : lint EXIT=0 · vitest **419 fichiers / 6856 tests** EXIT=0 · deploy
EXIT=0 (Version bbd4b951) · re-mesuré en prod. Défaut : n°158, corrigé.

LEÇON 20 — **un journal se juge par ce qui n'y est pas.** Compter les entrées
ne dit rien ; il faut faire N actes connus et vérifier N. Ici 10 actes → +5
entrées, et les cinq manquantes étaient invisibles à toute lecture du journal
lui-même. La seule mesure qui tranche est le DIFFÉRENTIEL d'un acte qu'on a
soi-même posé.

---

## DÉFAUT n°159 — **CLOS** · 2026-08-15 · « le rôle deux fois, la personne zéro fois »

Ouvert au tick précédent (TEST 5) et fermé ici : un défaut nommé n'attend pas,
il ouvre le tick suivant. Ce n'est pas un TEST du spec — c'est la dette du
TEST 5, payée avant d'aller plus loin.

IST, mesuré dans le journal vif de production (310 entrées, lues par le pont) :
**66 entrées seulement nomment quelqu'un.** Les autres portent, dans la case
« qui » :
* un **RÔLE** — Administrator ×100 · master ×20 · Kraftstoff ×7 ·
  Geschäftsführung ×4 · Master ×4 · Einsatzleitung ×3 · Fahrgemeinschaft ×2 ·
  Lohnbuchhaltung ×2 · einsatzleiter ×1 → **143 entrées** ;
* un **sous-système** — saat-panel ×60 · geo ×30 · stammdaten ×2 ;
* un **identifiant brut** — `0c5fz6o`, `p99mdwp` ;
* et « Admin » ×7, mot ad hoc qui n'est le libellé d'aucun rôle.

À l'écran : « 👤 Administrator · Administrator ». Le cahier §1 demande DEUX
valeurs — « utilisateur ayant effectué l'action » ET son rôle. Quand
l'appelant passe le rôle comme auteur, il n'en reste qu'une, et c'est la
question QUI qui disparaît : celle pour laquelle un journal existe.

**CORRECTION DE MON PROPRE INSTRUMENT** (leçon 6) : ma première sonde comptait
aussi « [object Object] ×2 ». **C'était ma sonde, pas la donnée** — elle
faisait `String(e.akteur)` sur un acteur stocké comme objet
`{name:"wilfried_r@yahoo.fr", rolle:"master"}`, que l'écran affiche
correctement. Le chiffre honnête est 66, pas 64, et l'accusation
« [object Object] » est retirée.

CAUSE, famille **(ii) — une valeur que personne ne lit** : l'acteur de session
EST déclaré (`setVerlaufAkteur`, à chaque login et à chaque changement de
profil) et l'appelant l'écrasait avec `DROLE_LABEL[drole]`. Le bon geste
existait déjà dans `PraesenzKontrolle` : `verlaufAkteur()?.name` (leçon 5).

SWEEP — le motif (« passer un rôle là où une personne est attendue ») vit dans
une douzaine de composants : BaustellenPostfach, DatencenterView,
DurchfuehrungBoard, FuhrparkBereich, FahrgemeinschaftBereich, FgVorschlaege,
GfCockpit, MonatsAbschluss… Corriger douze appelants aurait laissé le
treizième. **La garde vit donc au seul endroit que tous traversent**,
`logEreignis` : un rôle n'est jamais un auteur — il rejoint sa colonne ; un
objet ne devient jamais du texte — on y cherche la personne. Plus les deux
appelants d'`App.jsx` (einsatzsteuerung ×2) qui écrasaient l'acteur sans
raison, nettoyés ici.

DÉCISION — **le passé n'est pas réécrit.** Les 143 entrées gardent leur
libellé : « Nur Lesen: ein Verlauf wird nie korrigiert » est la règle que
l'app affiche en tête de cet écran, et la rectification a son propre chemin —
c'est l'objet du TEST 6. Motif : corriger un journal en masse détruirait
exactement ce qui fait sa valeur.

TROIS BANCS QUI FIGEAIENT LE DÉFAUT (leçon 7, appliquée à mes prédécesseurs) :
`szenario.09` attendait `akteur === "Statistiker"`, `szenario.12`
`=== "LN-Management"`, `szenario.27b` `=== "Material"` — ils vérifiaient qu'un
rôle revenait bien dans la case de la personne. La référence étant le cahier
§1 et non le banc, ils affirment désormais ce qui est vrai : le rôle est dans
SA colonne, et la case QUI n'invente personne (« System » sans session).

BANC n159 À DEUX ÉTAGES : **UNIT** (aucun libellé de rôle de l'app ne passe
pour une personne — la liste vient de `DROLE_LABEL`/`DISPO_ALLOW`, jamais
recopiée ; une personne passe ; un objet livre son nom ; un rôle passé en
auteur REJOINT `rolle` ; avec session c'est la personne qui est écrite ; un
sous-système reste nommé). **KETTE** (le vrai `materialRepository` écrit, le
vrai `verlaufListe` relit, et la case QUI ne contient aucun libellé de
`DROLE_LABEL` ; `App.jsx` ne passe plus `drole`/`DROLE_LABEL` comme auteur ;
et le geste juste de `PraesenzKontrolle` reste la convention de la maison).

**RE-MESURE après déploiement** (chunk `index-Ddr6b33-.js` vérifié à l'écran) :
le MÊME geste qu'au tick précédent — créer une Unterkunft — qui écrivait
`akteur:"Administrator"`, écrit maintenant `akteur:"wilfried_r@yahoo.fr"`,
`rolle:"master"`. Idem pour la suppression, avec son motif. À l'écran,
verbatim : « 🏠 Unterkunft · geloescht · 15.08.2026, 20:12 · **👤
wilfried_r@yahoo.fr · Administrator** · 💬 P-TEST6 — re-mesure n159, objet
retire · 🗑 P-TEST6-Unterkunft ». Les deux colonnes disent enfin deux choses
différentes. Non-régression voisine : les entrées Material du n°158 (19:58)
sont intactes juste en dessous, avec leur avant → après. Journal 310 → 312 —
deux actes, deux entrées. Console 0 erreur.

Objets P-* laissés : **aucun** (P-TEST6-Unterkunft supprimée dans le tick).

Chaîne : lint EXIT=0 · vitest **420 fichiers / 6865 tests** EXIT=0 — après un
premier passage ROUGE à 3 échecs, les trois bancs fautifs corrigés puis
re-joués (jamais de déploiement sur rouge) · deploy EXIT=0 (Version 22bd1c0e) ·
re-mesuré en prod.

LEÇON 21 — **quand douze appelants font la même faute, la faute n'est pas chez
eux.** Corriger les douze aurait laissé le treizième arriver. La garde se pose
à l'endroit que tous traversent — et elle se pose en RELISANT la bonne valeur,
pas en interdisant la mauvaise.

---

## TEST 6 — RECTIFICATION D'UNE ENTRÉE DU VERLAUF — **CLOS** · 2026-08-15 · 4 clauses PASS-JOUÉ, la 5ᵉ répondue NON

SOLL (spec verbatim, l.293-303) : **rectifie une entrée.** Vérifie : motif
obligatoire · la ligne d'origine **reste** · la rectification est datée et
signée · un Verlauf ne se corrige jamais, il se rectifie. « Vérifie ensuite si
la rectification atteint **l'écran métier** qui affiche encore la valeur
démentie. **Si elle n'y arrive pas, dis-le.** »

NOTE — cette cinquième clause manquait au résumé de ma capsule ; c'est le
chargement VERBATIM du spec qui l'a rendue (I10). Une paraphrase aurait perdu
la question la plus intéressante du test.

**(1) Motif obligatoire — PASS-JOUÉ, en différentiel.** Le bouton
« ✎ Korrektur eintragen » est **désactivé** tant que le champ « Was war falsch?
(Pflicht) » est vide ; il s'active à la première lettre saisie. Mesuré aux deux
états sur la même carte : `disabled: true` → `disabled: false`.

**(2) La ligne d'origine reste — PASS-JOUÉ, et mieux que « reste ».** L'entrée
visée est **inchangée jusqu'à ses clés** : après rectification, elle porte
toujours exactement `id, ts, domaene, aktion, akteur, rolle, ref, details,
demo` — aucun champ ajouté, aucun réécrit. Le journal est passé de **312 à
313** entrées : la rectification est une écriture NOUVELLE, pas une mutation.
Et le lecteur de la ligne d'origine VOIT qu'elle a été contestée : elle affiche
désormais « **✎ später korrigiert — P-TEST6 … (wilfried_r@yahoo.fr)** », le
lien étant recalculé à l'affichage plutôt que gravé dans l'entrée.

**(3) Datée et signée — PASS-JOUÉ.** La nouvelle entrée, verbatim à l'écran :
« 🗓 Einsatzplanung · **eintrag richtiggestellt** · 15.08.2026, 20:21 ·
👤 wilfried_r@yahoo.fr · Administrator · schicht_status_geaendert → — ·
💬 P-TEST6 — die Schicht war NICHT ausgefallen : Statusaenderung war falsch ·
✎ Korrektur einer früheren Eintragung · korrigiert: 9b84c3f9-… ». Auteur,
rôle, horodatage, motif et **référence de l'entrée corrigée** : tout y est.
(La personne est nommée — bénéfice direct du n°159 corrigé au tick précédent.)

**(4) « Un Verlauf ne se corrige jamais, il se rectifie » — PASS-JOUÉ.** L'app
le dit elle-même dans son accusé : « ✓ Richtigstellung eingetragen — **die
ursprüngliche Zeile bleibt stehen.** » Et une entrée déjà rectifiée ne propose
plus le bouton : on ne rectifie pas une rectification en boucle.

**(5) L'écran métier — la réponse est NON, et je le dis.** Différentiel joué
sur une valeur encore affichée : l'entrée `9b84c3f9` (« Erfolgreich →
Ausfallschicht unbezahlt », T6-BAU-AUSFALL, lundi 10.08) a produit ce que le
Wochenplan affiche. AVANT : « MO | T6-BAU-AUSFALL | **AUSFALL · UNBEZAHLT** ».
Rectification enregistrée (« die Schicht war NICHT ausgefallen »). APRÈS :
**exactement la même chose** — et le mot « richtiggestellt / korrigiert /
Richtigstellung » n'apparaît **nulle part** sur l'écran du plan (recherche sur
l'intégralité du texte rendu : 0 occurrence). La rectification vit dans le
journal et **n'atteint pas** l'écran qui porte la valeur démentie. Une Schicht
déclarée « pas ausgefallen » reste affichée AUSFALL · UNBEZAHLT — avec sa
conséquence de paie.

* **DÉFAUT OUVERT (prochain tick, sera n°160)** — **une rectification qui ne
  quitte pas le journal.** CAUSE, famille **(iii) — un déclencheur qui
  manque** : la rectification est écrite avec TOUT ce qu'il faut pour être
  portée à l'écran métier (l'entrée corrigée porte `weekTag: 10.08-16.08.26 ·
  bi: 1 · tag: 0 · baustelle: T6-BAU-AUSFALL`), et rien ne va le chercher. Ce
  n'est PAS un appel à muter la donnée métier — un commentaire de journal qui
  changerait une paie en silence serait pire que le mal. Le correctif juste est
  un **signal** : sur le Kasten concerné, une marque « une écriture de cette
  Schicht a été rectifiée », qui renvoie à l'entrée. DECISION de ne pas le
  poser dans ce tick : c'est une fonctionnalité d'écran (marque + libellé
  allemand + ses 5 traductions + le calcul reliant une rectification à ses
  coordonnées de plan), pas une garde d'une ligne ; elle mérite son tick, comme
  n°159 a eu le sien. Motif : un tick, un défaut, joué et re-mesuré.
  Ce constat confirme et PRÉCISE la réserve écrite au TEST 2
  (« Richtigstellung n'atteint pas l'écran métier ») : elle est désormais
  mesurée des deux côtés, avec l'entrée et l'écran cités.

ERREUR D'INSTRUMENT, dite plutôt que tue (leçon 6, P6) : ma **première**
rectification visait l'entrée « geloescht » et a atterri sur l'entrée
« angelegt » du même objet — mon sélecteur prenait la dernière carte dans
l'ordre du DOM, or le Verlauf affiche le plus récent EN HAUT : la dernière
carte est donc la plus ANCIENNE. Le motif que j'y ai écrit parle donc d'une
suppression alors qu'il annote une création. Je ne l'ai pas effacée — un
Verlauf ne se corrige pas, c'est précisément la règle testée ici. La seconde
rectification, elle, a été jouée après vérification de la cible.

Objets P-* laissés en production : **deux entrées de journal**, par
construction indélébiles — « eintrag richtiggestellt » du 15.08 à 20:19
(cible : création de P-TEST6-Unterkunft, motif inexact, cf. ci-dessus) et à
20:21 (cible : `9b84c3f9`, statut de Schicht). Elles sont nommées P-TEST6 et
resteront : les retirer contredirait la règle que ce test valide.

Chaîne : **aucun changement de code ce tick** — les quatre clauses mesurables
passent, la cinquième est une réponse écrite. Donc pas de lint/vitest/deploy
(rien à déployer) ; journal 312 → 314 en production, console 0 erreur.

LEÇON 22 — **une trace qui ne sort pas de son registre ne protège personne.**
La rectification est impeccable là où elle vit ; elle est muette là où la
valeur démentie continue d'agir. Un journal parfait n'est pas un journal utile
tant que l'écran qui décide n'en sait rien.

---

## DÉFAUT n°160 — **CLOS** · 2026-08-15 · « la rectification atteint enfin l'écran »

Ouvert par la clause 5 du TEST 6, fermé ici : un défaut nommé ouvre le tick
suivant.

IST rappelé : l'entrée `9b84c3f9` (« Erfolgreich → Ausfallschicht unbezahlt »,
T6-BAU-AUSFALL, lundi 10.08), rectifiée en « die Schicht war NICHT
ausgefallen », et le Wochenplan affichant toujours **AUSFALL · UNBEZAHLT** —
**0 occurrence** de richtiggestellt / korrigiert / Richtigstellung sur cet
écran.

CAUSE, famille **(iii) — un déclencheur qui manque** : l'entrée corrigée porte
DÉJÀ ses coordonnées d'écran (`ref = {weekTag, bi, tag, baustelle, datum}`) et
rien n'allait les chercher.

CE QUE LE CORRECTIF NE FAIT PAS, délibérément : il ne touche pas à la donnée
métier. Un commentaire de journal qui changerait une paie en silence serait
pire que le mal. La marque **dit** — motif, auteur, horodatage, avant → après —
elle ne réécrit rien. Le banc l'exige : le composant n'appelle ni `sSet`, ni
`updateWeek`, ni `logEreignis`.

FIX en trois pièces, deux lignes seulement dans le monolithe :
* `lib/verlauf.js` · **`richtigstellungenZu(log, bezug)`** — pur : joint une
  rectification (`ref.korrigiert`) à son entrée d'origine et retient celles
  dont le `ref` couvre le `bezug`. Générique — `bezug` est un sous-ensemble de
  clés, donc réutilisable par n'importe quel écran.
* `components/RichtigstellungMarke.jsx` — charge le journal, filtre, rend
  « ✎ n » ou **rien** (une marque vide serait un faux signal).
* `legacy/App.jsx` — la marque posée AUX DEUX endroits qui montrent le statut.

**UN CORRECTIF JUSTE ET INVISIBLE — attrapé par la re-mesure, pas par le banc.**
La première pose était dans l'en-tête du panneau de jour (`k2-dayh`). Douze
tests verts, mécanisme bon… et **0 marque à l'écran** après déploiement :
`.k2-dayh` n'existe dans le DOM **que si le Kasten est déplié**, or l'écran
mesuré au TEST 6 est la mosaïque compacte, qui affiche « AUSFALL · UNBEZAHLT »
sans qu'on déplie quoi que ce soit. Le piège était pourtant écrit dans mon
propre contrat (« UNFOLD before counting : per-day k2-day panels ») — je
l'avais lu comme une consigne de LECTURE, pas comme une carte des écrans.
Seconde pose ajoutée contre le statut lui-même (`wm-state`), et le banc garde
désormais les DEUX emplacements **avec leur voisinage** (`wm-state`,
`k2-dayh`), pour qu'une régression ne puisse pas re-cacher la marque derrière
un dépliage.

PERFORMANCE, attrapée avant la livraison : `sGet` ne garde **aucun cache** en
mode équipe — chaque appel part au KV. Une semaine montre sept à quinze
cartes ; la première version aurait tiré la même liste autant de fois. La
promesse est mutualisée (`logHolen`) et jetée à chaque écriture via
`aufSchreiben`, le bus prévu pour ça. Le banc garde les deux : lecture
partagée ET invalidation.

I6 — **aucun mot inventé** : la marque reprend « Korrektur einer früheren
Eintragung », que le Verlauf traduit déjà dans les six langues (vérifié : 5
traductions, le banc l'exige).

PORTÉE, dite plutôt que sous-entendue : la marque n'est câblée QUE sur le plan.
Les deux autres rectifications vivantes en production (une Material du 14.08,
une Unterkunft du 15.08) ne portent pas de coordonnées de plan : leurs écrans
n'ont pas encore leur marque. La règle, elle, est générique et prête — il
manque le consommateur.

BANC n160 À DEUX ÉTAGES : **UNIT** (la rectification est rendue AU jour visé,
avec motif, auteur et l'écart démenti ; elle ne déborde ni sur le jour, ni sur
le Kasten, ni sur la semaine voisine ; une entrée non rectifiée ne porte rien ;
une rectification ORPHELINE ne fabrique pas de marque ; plusieurs
rectifications sortent les plus récentes d'abord ; sans `bezug`, rien).
**KETTE** (le composant lit la jointure et le journal RÉELS ; une seule lecture
pour toutes les cartes, invalidée à l'écriture ; le plan pose la marque aux
deux endroits, chacun vérifié par son voisinage ; le motif voyage jusqu'au
`title` ; la phrase reprise a bien ses 5 traductions ; et le composant n'écrit
nulle part).

**RE-MESURE après déploiement** (chunk `index-0XyCOeC6.js` vérifié à l'écran) :
sur le Wochenplan, **1 marque sur 7 cartes** — exactement celle qui a été
démentie. Verbatim : « T6-BAU-AUSFALL | **AUSFALL · UNBEZAHLT** | **✎ 1** |
× | 22:00-06:00 | T4 | T4-MA-STORNO ». Au survol : « Korrektur einer früheren
Eintragung — P-TEST6 : die Schicht war NICHT ausgefallen … —
wilfried_r@yahoo.fr · 15.08.2026, 20:21 (Erfolgreich → Ausfallschicht
unbezahlt) ». Dans le Kasten déplié, la même marque sur « Montag ».
Différentiel : les six autres cartes n'en portent aucune. Non-régression : le
statut est **inchangé** (c'est voulu — on signale, on ne réécrit pas) ; unité
voisine rejouée, le Verlauf affiche toujours ses 314 entrées, « eintrag
richtiggestellt » et « später korrigiert » intacts. Console 0 erreur.

Objets P-* laissés : aucun de neuf (les deux entrées de journal du TEST 6
restent, par construction).

Chaîne : lint EXIT=0 · vitest **421 fichiers / 6877 tests** EXIT=0 · deploy
EXIT=0 (Version acb57e11, après une première Version 280b23b4 dont la
re-mesure a montré la pose invisible) · re-mesuré en prod.

LEÇON 23 — **un correctif peut être juste ET invisible.** Le banc validait la
règle, le mécanisme marchait, et l'écran ne montrait rien : la marque était
posée dans un panneau qui n'existe qu'une fois déplié. La re-mesure doit viser
**l'écran EXACT où le défaut a été mesuré**, jamais un écran voisin — et c'est
seulement là que le contrat compte un PASS.

---

## TEST 7 — LES SIX LANGUES — **CLOS** · 2026-08-15 · défaut n°161 corrigé + 3 défauts OUVERTS nommés

SOLL (spec verbatim, l.309-318) : passer l'application en Deutsch, Français,
English, Türkçe, Polski, Română. Vérifier : aucune chaîne ne reste en allemand
dans les cinq autres langues · aucun libellé tronqué ni débordant · dates,
heures, montants et numéros de semaine suivent la langue · les notifications
sont traduites, pas seulement les écrans · les traductions ont un **sens** —
chasse les contresens automatiques (« Ausgabe » n'est pas « problème »).

Les six langues jouées à l'écran, une à une, via le sélecteur de l'app.

**(2) Aucun libellé tronqué — PASS-JOUÉ, en différentiel.** Débordements
mesurés (`scrollWidth > clientWidth`) sur le Wochenplan : **de 6 · ro 6 ·
pl 5 · tr 5 · fr 0** sur ~174 éléments — et **tous** de classe `.wm-name`,
c'est-à-dire des NOMS DE CHANTIERS, jamais un libellé d'interface. Le compte
est le même en allemand : c'est la longueur de la donnée (mes propres objets
`T10-BAU-CONFIRM` sont parmi les plus longs), pas la traduction. Aucun libellé
traduit ne déborde.

**(3) Dates, heures, montants, semaines — PASS-JOUÉ.** En français :
« **Sem. 33** · 10/08-16/08/26 », « 247,50 € », statuts traduits
(« ANNULATION… »). Le numéro de semaine suit bien la langue (KW → Sem. →
Week → Hafta → Tydz. → Săpt.).

**(4) Notifications — ÉCHEC PARTIEL, mesuré.** Le CADRE du panneau est traduit
(« Notifications · Tout marquer comme lu · 🧹 Nettoyer les réglées ·
Aujourd'hui / Semaine / Mois / Tous · À TRAITER · Ouvrir · ⏰ Rappel ») et une
notification l'est aussi (« Remise de matériel acceptée en partie seulement »).
Mais la plupart des TITRES restent allemands en français : « Mindestbestand
unterschritten », « 2× Material-Übergabe abgelehnt », « 2× Neue
Kraftstoff-Anfrage », « Lohn-Klärung: … », « [2026] 1 Schichten geleistet,
aber ohne LN/Rechnung nicht fakturierbar ». → défaut OUVERT ci-dessous.

**(1) Chaînes restées en allemand — ÉCHEC BORNÉ, mesuré.** Sur les 16 groupes
de la barre latérale, **13 se traduisent et 3 restent allemands dans les CINQ
langues** : « UNTERKUNFT & FAHRTEN », « PROJEKTMANAGEMENT », « PROTOKOLL »
(0/5 traduction chacun ; SYSTEM et TEAM sont identiques en anglais et polonais,
ce qui est légitime). Ce sont exactement les trois groupes ajoutés en dernier.
Les 60 libellés d'entrées, eux, passent tous — seul « ADAC » reste tel quel,
et c'est un nom propre. → défaut OUVERT ci-dessous.

> ⚠ **RECTIFICATION (tick suivant, n°162)** — la phrase ci-dessus est FAUSSE et
> je la laisse pour que la faute se voie : je n'avais mesuré les libellés
> qu'en **français**. En anglais, turc, polonais et roumain, QUATRE entrées
> restaient entièrement allemandes (Abwesenheiten · Fahrgemeinschaft ·
> Führerscheine · Projekte & Nachträge), et dans les CINQ langues
> « Verlauf (wer hat was getan) » s'affichait « Historique **(wer hat was
> getan)** ». Détail au n°162.

* **DÉFAUT n°161** — **« Ausgabe » n'est pas « problème ».** C'est la clause
  que le spec nomme mot pour mot, et elle était vraie. Balayage des 67 clés
  du domaine Ausgabe/Rückgabe : **13 rendues dans un tout autre sens du mot
  allemand**, dans les cinq langues —
  « Ausgabe stornieren » → « **Annuler le problème** » · « Cancel issue » ·
  « Sorunu iptal et » · « Anuluj problem » · « Anulează problema » ;
  « Ausgabe geplant » → « Édition prévue » · « Sürüm planlandı » ;
  « Ausgabe in Prüfung » → « Édition en cours de révision » ;
  « Ausgabe storniert » → « **Sayı** iptal edildi » (le NOMBRE annulé) ·
  « **Emisiune** anulată » (l'ÉMISSION annulée) ;
  et le pire : « Zustand bei Ausgabe » → « **Państwo, o którym mowa** » et
  « **söz konusu devlet** » — l'ÉTAT au sens de PAYS. Le champ qui demande
  l'état du MATÉRIEL à la remise demandait, en polonais, de quel pays il
  s'agissait.
  MESURÉ À L'ÉCRAN, dans la vie réelle : l'historique matériel du salarié, en
  français, affichait « **Problème annulé · T12-B** » — un ouvrier lit
  « problème » là où l'app dit « sortie de matériel annulée ».
  CAUSE, famille **(ii) — une valeur que personne ne lit** : la machine a
  choisi un sens (issue / edition / version / output / exit / État-nation) et
  personne n'a relu sa sortie DANS SON CONTEXTE MÉTIER.
  SWEEP : les 13 clés corrigées ensemble, dans les 5 langues (65 chaînes), plus
  « Rückgabe akzeptiert » qui n'avait **aucune** traduction (constat écrit au
  TEST 4, payé ici).
  FIX au bon endroit (DECIDE règle 2) : le bloc **curé** de `i18n.js`, appliqué
  APRÈS la fusion de la table générée — le mécanisme existe déjà pour ça, son
  en-tête cite « Tankbelege “Recettes” au lieu de “Reçus” ». Une correction
  posée avant la fusion serait écrasée au prochain passage de la machine ; le
  banc vérifie cet ordre.
  VOCABULAIRE retenu = celui que l'app emploie DÉJÀ correctement dans « Keine
  Ausgabe möglich » : **sortie · hand-out · çıkış · wydanie · ieșire**, le même
  mot dans toute la famille d'une langue (le banc l'exige : un objet, un mot).
  BANC n161 À DEUX ÉTAGES : **UNIT** (aucune des 13 clés ne parle plus
  d'incident, d'édition, de version ni d'un pays ; chacune est traduite dans
  les 5 langues ; le cas nommé par le spec vérifié langue par langue ; l'état
  du matériel n'est plus un pays ; « Rückgabe akzeptiert » a ses 5 traductions ;
  un seul terme de domaine par langue). **KETTE** (les six langues existent et
  l'allemand reste la source ; le registre du Mitarbeiter — posé par le n°157 —
  emploie exactement ces clés, vérifiées traduites dans les 5 langues ; et la
  correction est bien APRÈS la fusion automatique, sinon elle serait écrasée).

**RE-MESURE après déploiement** (chunk `index-CDMZtmq_.js` vérifié à l'écran) :
même écran, même langue — l'historique du salarié affiche désormais
« **Sortie annulée · T12-B** », et « Problème annulé » a **0 occurrence**.
Non-régression : les 11 lignes du registre sont toujours là, la marque
« ⊘ annulé » du n°157 intacte, console 0 erreur, profil master et langue
allemande rendus comme trouvés.

* **DÉFAUT OUVERT (sera n°162)** — **trois groupes de menu n'ont aucune
  traduction** : UNTERKUNFT & FAHRTEN, PROJEKTMANAGEMENT, PROTOKOLL (0/5, dans
  les cinq langues, mesuré à l'écran). Famille **(iii)** : rien ne se déclenche
  quand un groupe de menu est ajouté — ce sont les trois derniers arrivés.
  Le correctif est mécanique (bloc curé) ; il mérite son propre banc, qui
  devra garder TOUS les groupes, pas ces trois-là.
* **DÉFAUT OUVERT (sera n°163)** — **les titres de notifications restent
  allemands** (cf. clause 4). Famille **(iii)** : les titres sont fabriqués en
  allemand par `ereignisse.js` et jamais passés au traducteur.
* **DÉFAUT OUVERT (sera n°164)** — **l'année est collée au jour** dans
  l'en-tête du plan : « Dimanche 16/**082026** » en français, « 16.**082026** »
  en allemand. Présent dans les six langues ; le séparateur manque entre
  `fmt(sun)` et l'année.

NON ÉTABLI (P4) : dans la vue d'aperçu Mitarbeiter ouverte depuis le master, le
sélecteur de langue du salarié passe bien à `tr` **et l'écran reste en
français**. Deux causes donnent la même mesure — un vrai défaut, ou un artefact
de l'aperçu (la langue suivrait celle de la Disposition). Ce qui manque pour
trancher : une session Mitarbeiter réelle, hors aperçu.

Objets P-* laissés : aucun de neuf.

Chaîne : lint EXIT=0 · vitest **422 fichiers / 6886 tests** EXIT=0 · deploy
EXIT=0 (Version 9969382c) · re-mesuré en prod.

LEÇON 24 — **une traduction automatique ne se relit pas dans le dictionnaire,
elle se relit à l'écran, dans son métier.** « Cancel issue » est une phrase
anglaise correcte ; c'est le bouton qui la rend fausse. Le seul contrôle qui
vaut est : de quel objet parle cet écran ?

---

## DÉFAUT n°162 — **CLOS** · 2026-08-15 · « le menu parlait allemand à quatre langues sur cinq »

Ouvert par la clause 1 du TEST 7, fermé ici — et il s'est révélé **plus large
que ce que j'avais écrit**.

RECTIFICATION DE MA PROPRE MESURE (leçon 6, deux fois dans le même tick) :
* mon verdict TEST 7 disait « les 60 libellés passent tous, seul ADAC reste ».
  **Faux** — je n'avais regardé que le FRANÇAIS. La phrase reste au ledger,
  barrée d'un avertissement : une mesure trop étroite qu'on efface ne
  s'apprend pas.
* mon premier banc mesurait avec `ttFor` (recherche BRUTE) alors que l'écran
  passe par `tt`, qui replie « TITRE (…) » sur « TITRE » et coupe sur « · ».
  Les deux ne donnent pas le même verdict. Le banc mesure désormais
  **exactement comme l'écran** : `setActiveLang(lang)` puis `tt(...)`.
* et ma détection d'allemand prenait « **Tüm görevler** », « Görevlerim »,
  « Saat ücretleri » pour de l'allemand — sur la foi d'un tréma que le turc
  emploie autant. La preuve retenue est maintenant le « ß » (propre à
  l'allemand) et les mots réellement mesurés.

IST, mesuré à l'écran, langue par langue :
* **3 groupes** de la barre latérale en allemand dans les 5 langues —
  UNTERKUNFT & FAHRTEN · PROJEKTMANAGEMENT · PROTOKOLL (0/5 chacun) ;
* **4 entrées** en allemand en **en · tr · pl · ro** (le français les avait) —
  Abwesenheiten · Fahrgemeinschaft · Führerscheine · Projekte & Nachträge ;
* **1 demi-traduction dans les 5 langues** : « Verlauf (wer hat was getan) » →
  « Historique **(wer hat was getan)** » (fr), « Historia **(wer hat was
  getan)** » (pl). `tt` traduisait le titre et laissait la parenthèse.

CAUSE, famille **(iii) — un déclencheur qui manque** : ajouter un groupe ou
une entrée au menu n'oblige à rien. Les treize autres groupes ont leur entrée
parce que quelqu'un y a pensé ce jour-là ; les trois derniers arrivés
(satellites du 08.08, Projektmanagement n°108, Verlauf global n°99) sont
passés sans que rien ne bronche. Et pour la parenthèse : le REPLI de `tt` est
utile, mais il transforme un manque en demi-mot — un demi-mot traduit est
encore un mot étranger.

SWEEP : les 3 groupes + les 4 entrées + la clé ENTIÈRE avec sa parenthèse,
dans le bloc **curé** appliqué après la table générée (le banc vérifie cet
ordre, sinon la machine écrase la correction au prochain passage).

BANC n162 À DEUX ÉTAGES : **UNIT** (il ne garde pas huit mots, il garde LA
RÈGLE — il relit le **vrai NAVG** d'App.jsx et exige que CHAQUE groupe et
CHAQUE entrée parlent les six langues ; mesure faite comme à l'écran ; une
demi-traduction est refusée ; le groupe ne se confond pas avec l'entrée qu'il
abrite — « JOURNAL » n'est pas « Historique »). **KETTE** (les six langues
déclarées et l'allemand reste la source ; la correction vit APRÈS la fusion
automatique ; et un groupe ajouté demain sans traduction ferait tomber le
banc — c'est exactement le déclencheur qui manquait).

**RE-MESURE après déploiement** (chunk `index-6Ahvj5zc.js` vérifié à l'écran) :
les cinq langues rejouées — **zéro reste allemand** parmi les groupes et les
entrées visés, dans chacune. PROTOKOLL affiche JOURNAL · LOG · KAYIT ·
DZIENNIK · JURNAL. Non-régression : le n°161 tient (l'historique du salarié en
français affiche toujours « Sortie annulée », 11 lignes, « Problème annulé » à
0 occurrence) ; l'allemand reste la source (PROTOKOLL y est bien PROTOKOLL) ;
profil master et langue allemande rendus comme trouvés.

Objets P-* laissés : aucun.

Chaîne : lint EXIT=0 · vitest **423 fichiers / 6895 tests** EXIT=0 — après
DEUX passages rouges du banc, tous deux dus à mon instrument et non au code ·
deploy EXIT=0 (Version 00f8049c) · re-mesuré en prod.

LEÇON 25 — **mesurer une langue n'est pas mesurer les langues.** J'ai conclu
« tout passe » après avoir regardé le français, alors que quatre langues sur
cinq étaient muettes. Quand une règle vaut pour N cas, la mesure doit parcourir
les N — sinon le rapport dit exactement le contraire de la vérité.

---

## DÉFAUT n°163 — **CLOS** · 2026-08-15 · « on composait la phrase, puis on demandait sa traduction »

Ouvert par la clause 4 du TEST 7, fermé ici — et le problème n'était pas seize
titres, c'en est **deux cent onze**.

IST, mesuré à l'écran (cloche ouverte, français, avant correctif) :
« Mindestbestand unterschritten » · « 2× Material-Übergabe abgelehnt » ·
« 2× Neue Kraftstoff-Anfrage » · « Lohn-Klärung: T4-MA-STORNO · … ». Le CADRE
du panneau était traduit — Notifications, Tout marquer comme lu, À TRAITER,
Ouvrir, ⏰ Rappel — et les TITRES non.

DEUX CAUSES, la seconde plus profonde que la première :
* **①** l'écran appelait pourtant `tt(n.titel)` : le mécanisme était là, le
  dictionnaire vide. Seize titres sur vingt-deux dans `ereignisse.js` n'avaient
  **aucune** entrée. Famille **(iii)** — rien n'oblige un nouveau titre à
  apporter ses cinq traductions.
* **②** et surtout : le titre d'un GROUPE était **assemblé** —
  `2× <titre> — 1 Baustelle(n)` — puis passé à `tt`. Cette clé n'existera
  jamais dans aucun dictionnaire, le nombre et le lieu changeant à chaque fois.
  **On collait d'abord, on demandait la traduction après.** Famille **(ii)** —
  la valeur traduisible (le NOYAU) n'était lue par personne.

TROISIÈME FIL, trouvé en tirant : « la prochaine chose à faire » retrouvait sa
notification en comparant les **libellés** (`n.titel === naechste.titel`).
Traduire un seul des deux côtés aurait cassé le clic **en silence** — le
correctif de traduction aurait fabriqué un défaut. On apparie désormais par
**identité** (`n.id === naechste.id`), qui ne change pas de langue.

FIX : le traducteur s'INJECTE dans l'assemblage (`meldungenGruppieren(list,
{t})`, `naechsteAktion(..., {t})`). Chaque morceau — le noyau ET le mot compté
« Baustelle(n) » — passe par lui AVANT le collage, et l'assemblage reste à un
seul endroit. Sans `t`, le comportement est l'ancien : aucun appelant existant
ne casse (le banc le vérifie).

SWEEP — **le motif, pas le fichier** : balayage de TOUS les modules, pas du
seul `ereignisse.js` où j'avais commencé. Résultat mesuré :
* **67 titres littéraux** sans leurs 5 traductions ;
* **46 titres ASSEMBLÉS** (`` `Nachtrag ${n.nr} genehmigt` ``,
  `` `Kraftstoff-Freigabe: ${euro(betrag)}` ``, `` `Lohn-Klärung: ` + name ``…)
  — ceux-là, aucun dictionnaire ne les rattrapera : il faudra les découper
  comme on vient de le faire pour le groupe.
CORRIGÉS ce tick : les **17 titres vus à l'écran** (les 16 d'`ereignisse.js` +
« Neue Kraftstoff-Anfrage » du module Kraftstoff), soit 85 chaînes.
DETTE RESTANTE, **nommée un par un dans le banc** (I12 : la liste EST le
travail restant) : **65 titres littéraux** et les 46 composés. Le banc REFUSE
tout titre muet qui ne figure pas dans cette liste — un nouveau ne peut plus
s'ajouter en silence.

BANC n163 À DEUX ÉTAGES : **UNIT** (sans traducteur rien ne change ; avec, le
noyau ET le mot compté y passent, vérifié par un traducteur de laboratoire qui
enregistre ce qu'on lui donne ; une notification seule passe aussi ; « la
prochaine action » porte un ID ; les 22 titres du module ont leurs 5
traductions). **KETTE** (la cloche RÉELLE descend `tt` dans l'assemblage et ne
re-traduit plus une phrase déjà faite ; le clic apparie par identité ; et avec
le VRAI `tt` un groupe français ne contient plus un mot d'allemand — vérifié
sur « 2× … — 1 chantier(s) »).

**RE-MESURE après déploiement** (chunk `index-DsE06XP-.js` vérifié à l'écran) :
cloche rouverte en français — « **Stock minimal franchi** », « **2× Remise de
matériel refusée** », « **2× Nouvelle demande de carburant** ». Le titre
composé est traduit AVEC son compteur. Restent en allemand, exactement comme
déclaré : « Lohn-Klärung: … » et « [2026] 1 Schichten geleistet… » — deux
titres assemblés de la dette écrite. Non-régression : n°162 tient (16 groupes,
PROTOKOLL redevient PROTOKOLL en allemand) ; console 0 erreur ; profil master
et langue allemande rendus comme trouvés.

Objets P-* laissés : aucun.

Chaîne : lint EXIT=0 · vitest **424 fichiers / 6907 tests** EXIT=0 (un passage
rouge, dû à mon banc : ma meldung de test avait un score nul, donc « prochaine
action » renvoyait `null` — le vide mesuré au lieu de la règle) · deploy
EXIT=0 (Version 98a30e4d) · re-mesuré en prod.

LEÇON 26 — **traduire une phrase déjà composée est impossible, et le code qui
le tente ne le dit pas.** `tt("2× X — 1 Y")` ne lève rien : il rend son
argument. Un traducteur qui ne trouve pas se tait — c'est pourquoi ce défaut a
survécu à toutes les suites vertes. Il faut traduire les MORCEAUX, et le seul
endroit sûr pour cela est celui qui les assemble.
LEÇON 27 — **un correctif de traduction peut casser une comparaison.** Le clic
de « la prochaine chose à faire » appariait deux libellés ; les traduire
séparément l'aurait rendu muet sans une erreur. Avant de traduire une valeur,
chercher qui la COMPARE.

---

## DÉFAUT n°164 — **CLOS** · 2026-08-15 · « l'année était collée au jour »

Ouvert par le TEST 7 (clause « dates, heures, montants et numéros de semaine
suivent la langue »), fermé ici — dernier des trois défauts que ce TEST avait
laissés ouverts.

IST, mesuré à l'écran, en-tête de la mosaïque du Wochenplan :
* allemand : « Montag 10.08 – Sonntag **16.082026** »
* français : « Lundi 10/08 – Dimanche **16/082026** »
Dans les **six** langues, depuis toujours. Le code écrivait
`${fmt(sun)}${sun.getFullYear()}` : une date déjà localisée, puis l'année
recollée à la main, sans le moindre séparateur.

CAUSE, famille **(ii) — une valeur que personne ne lit** : le séparateur d'une
date n'est pas une constante, il appartient à la LOCALE — qui le connaît, et
qu'on ne consultait pas pour ce morceau-là. C'est la faute du n°163 sous une
autre forme : **composer soi-même ce qu'une fonction sait composer.**

SWEEP (le motif, pas le fichier) : les vingt usages de `getFullYear()` relus un
par un. Dix-neuf sont des CALCULS (âge, clé de mois, semaine ISO, nom de
fichier de sauvegarde) ou des formats déjà séparés ; **un seul** collait une
année à une date affichée. Le banc interdit désormais le motif entier — aucune
interpolation ne peut plus être suivie d'un `getFullYear()`.

FIX : on ne choisit AUCUN séparateur — on redemande la date COMPLÈTE d'un seul
geste (`{day, month, year}`), et chaque langue garde le sien. Les DEUX
formateurs restent : la première date de la plage n'a pas besoin de l'année,
elle est portée par la seconde.

BANC n164 À DEUX ÉTAGES : **UNIT** (le défaut d'origine est REJOUÉ dans les six
langues et doit bien produire des chiffres soudés — sans quoi le banc
mesurerait autre chose ; la date complète n'en produit dans aucune ; chaque
langue garde SON séparateur, vérifié sur de/fr/en ; une date absente ne
fabrique pas de texte). **KETTE** (le VRAI App.jsx, commentaires retirés :
l'écran appelle un formateur qui inclut l'année, plus personne ne recolle
d'année à la main, et le formateur court survit pour la date sans année).

**RE-MESURE après déploiement** (chunk `index-DH46O1Z1.js` vérifié à l'écran) :
* allemand : « Montag 10.08 – Sonntag **16.08.2026** »
* français : « Lundi 10/08 – Dimanche **16/08/2026** »
* polonais : « Poniedziałek 10.08 – Niedziela **16.08.2026** »
**Zéro** chiffre soudé dans les trois, et chaque langue a bien SON séparateur.
Non-régression : n°162 tient (aucun groupe allemand en français) et n°163 aussi
(« Stock minimal franchi », « Mindestbestand unterschritten » à 0 occurrence) ;
console 0 erreur ; profil master et langue allemande rendus comme trouvés.

Objets P-* laissés : aucun.

Chaîne : lint EXIT=0 · vitest **425 fichiers / 6914 tests** EXIT=0 · deploy
EXIT=0 (Version 7d283074) · re-mesuré en prod.

**Les trois défauts ouverts par le TEST 7 sont désormais fermés** (n°162
menus · n°163 notifications · n°164 dates). Reste la dette i18n ÉCRITE au banc
n°163 : 65 titres littéraux encore muets et 46 titres assemblés.

LEÇON 28 — **un séparateur n'est pas une constante.** Ni le point, ni la barre,
ni l'espace : c'est la locale qui les place, et elle le fait bien si on lui
donne la valeur ENTIÈRE. Chaque fois qu'on assemble soi-même deux moitiés
formatées, on réinvente une règle que quelqu'un connaît déjà mieux.

---

## TEST 8 — HORS LIGNE ET RETOUR DU RÉSEAU · 2026-08-15

Joué en production, compte master, réseau coupé **au transport** : `fetch`
vers Supabase rejeté (`TypeError: Failed to fetch`), `navigator.onLine` à faux,
événement `offline` émis. Le code de l'app n'est pas touché — elle emprunte son
vrai chemin d'erreur, jusqu'à la file d'attente. INSTRUMENT DÉCLARÉ : c'est une
coupure simulée au transport, pas un câble arraché ; tout le reste est réel.

Modules saisis pendant la coupure : **Projektmanagement** (`state:projekte`) —
le seul magasin dont le contenu entier a été créé par ce programme, donc le
moins destructeur (DÉCISION, motif : H2). Chaque écriture entraîne aussi
`state:eventlog`, ce qui donne deux clés à faire voyager.

| clause du Wortlaut | verdict |
|---|---|
| l'app le dit clairement, **sans mentir** sur l'enregistrement | **ÉCHEC** → défaut **n°165** |
| la saisie est mise en **file**, pas perdue | PASS-JOUÉ (avec une réserve de délai, ci-dessous) |
| au retour du réseau, tout part **dans le bon ordre** | **ÉCHEC** → défaut **n°166** (clos le même jour) |
| **rien n'est écrit deux fois** | PASS-JOUÉ |
| deux onglets ne s'écrasent pas | PASS-JOUÉ en séquence ; simultané NON ÉTABLI |

**Ce qui marche, mesuré.** Le bandeau apparaît dès la coupure : « Kein Netz —
Deine Eingaben werden gespeichert und später gesendet. » P-TEST8-A est mis en
file (`ausstand:schreiben` = `state:projekte`, `state:eventlog`), l'écran garde
la saisie. Réseau rendu, événement `online` : la file se vide **toute seule** en
moins de quatre secondes, et le serveur porte le projet **une seule fois**
(`anzahl: 1`). Une entrée par clé, jamais un journal : réécrire dix fois la même
clé hors ligne ne produit qu'un envoi — c'est l'état qu'on rétablit, pas
l'historique.

**Deux onglets.** Onglet 2 crée P-TEST8-C (version 25 → 26 après P-TEST8-D),
onglet 1 crée P-TEST8-E : le serveur porte les **cinq**, aucun écrasé. RÉSERVE
ÉCRITE : les deux écritures étaient SÉQUENTIELLES et le temps réel avait
rafraîchi l'onglet 1 entre-temps — je n'ai donc **pas établi** qu'une vraie
collision simultanée était détectée puis rejouée. Le mécanisme (compare-and-swap
+ dix reprises) a son banc à cinq navigateurs ; l'écran, lui, ne l'a pas prouvé.

**RÉSERVE — le délai de mise en file.** Entre le clic et l'apparition de la clé
dans `ausstand:schreiben`, il s'écoule plus de 3,5 s et moins de 20 s (mesuré
deux fois). Pendant ce temps le bandeau affirme déjà « werden gespeichert ».
Fermer l'onglet dans cette fenêtre perdrait la saisie. Non converti en défaut :
je n'ai pas établi la cause du délai.

**Objets P-\* laissés :** cinq projets `P-TEST8-A` … `P-TEST8-E` dans
`state:projekte` (le magasin ne contenait rien avant), plus les entrées de
Verlauf correspondantes.

---

## DÉFAUT n°165 — **CLOS** · 2026-08-15 · « l'accusation était la branche par défaut »

IST, mesuré à l'écran, réseau coupé, session master **valide** : l'application
quitte le cockpit et affiche

> 🔒 **Konto noch nicht freigeschaltet**
> Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die
> Disposition.

Le compte est intact. C'est le câble qui manque — et l'app envoie la personne
appeler l'exploitation, qui ne trouvera rien à trouver. Reproduit **deux fois**,
dans deux coupures séparées ; entre deux, l'écran juste (« 📡 Keine Verbindung
zum Server — Dein Konto ist in Ordnung ») apparaît aussi : les deux **alternent**.

CAUSE, famille **(ii) — une valeur que personne ne lit.** Le défaut n°57 (11.08)
avait déjà tranché : « le réseau ne doit pas se faire passer pour un compte », et
il avait créé les trois faits — `fehler` ≠ `kein_profil` ≠ `ok`. **L'écran n'en
lisait qu'un.** Il gardait le PROFIL, et redevinait le reste avec un SECOND état
tenu à part, l'erreur de lecture. Deux états à garder d'accord, c'est un état de
trop. Le déclencheur : le jeton d'authentification se rafraîchit tout seul, en
pleine session ; l'événement oubliait l'erreur de lecture, le profil restait nul
de la tentative d'avant, et l'écran tombait sur sa **dernière branche** —
`if (!profile || profile.aktiv === false)`. Hors ligne, la requête suivante ne
répond jamais : l'accusation reste.

SWEEP : le message n'existe qu'à un seul endroit du code produit (`AuthGate.jsx`,
vérifié : hors i18n et bancs, `wende dich an` ne se trouve nulle part ailleurs).
Le motif, lui, est la vraie cible : **une branche par défaut qui accuse**. Les
quatre branches de l'écran lisent désormais un fait ÉTABLI, et le banc interdit
le retour de `if (!profile || …)`.

FIX : la règle d'affichage QUITTE le JSX pour `src/lib/profil-laden.js`, à côté
de celle du n°57 — « une règle qu'un test ne peut pas lire est une règle que
personne ne relit ». `authAnzeige()` rend `login | laedt | netz | kein_zugang |
app`, et son défaut est **« je demande »**, jamais « tu n'as pas le droit ».
Les deux états n'en font plus qu'un (`ladeFehler` a disparu du fichier).

PIÈGE DU CORRECTIF, attrapé avant l'envoi : remettre l'état à « laedt » à chaque
événement d'authentification **démonterait l'application entière toutes les
heures**, emportant l'écran courant et la saisie en cours. D'où
`zustandBeiNeuerSitzung()` : un fait négatif ne traverse jamais un nouvel
événement, un profil déjà lu, si.

BANC n165 À DEUX ÉTAGES : **UNIT** (l'ancienne règle est REJOUÉE et doit bien
accuser, sinon le banc ne mesure rien ; échec de lecture → réseau ; réponse sans
ligne → accusation ; **aucun** état inconnu ne peut retomber sur l'accusation ;
compte inactif = fait établi ; le jeton qui se rafraîchit ne démonte pas l'app).
**KETTE** (`profilLadeErgebnis` → `authAnzeige` : trois formes d'échec réseau
traversent la chaîne sans jamais devenir une accusation, une réponse vide la
produit ; puis le VRAI `AuthGate.jsx`, commentaires retirés : il importe la
règle, décide par elle, ne garde plus deux états, et chaque `setZustand` reçoit
un argument de la liste permise).

BANC VOISIN RÉPARÉ : `authgate.profil-laden.test.js` découpait **1400
caractères** après un marqueur pour vérifier que l'écran réseau ne parle pas de
la Disposition. En documentant l'écran suivant, la fenêtre a débordé dessus et
le banc est passé au rouge sans qu'un comportement ait bougé — la leçon 16
exactement. Il borne désormais par STRUCTURE (l'écran suivant marque la fin) et
retire les commentaires d'abord.

LEÇON 29 — **un correctif juste peut s'arrêter trop tôt.** Le n°57 a créé les
trois faits ; personne n'a suivi la valeur jusqu'à l'écran, qui décidait encore
seul. Quand on sépare deux cas qu'on confondait, il faut aller voir **qui lit le
résultat** — sinon on a écrit une vérité que le programme n'utilise pas.

LEÇON 30 — **la dernière branche d'un écran est celle qu'on n'a pas choisie.**
Elle attrape tous les états auxquels personne n'a pensé. Elle doit donc dire la
chose la plus PRUDENTE (« je demande »), jamais la plus grave (« tu n'as pas le
droit »). Vérifier, pour chaque écran qui refuse : ce refus est-il un FAIT, ou
un reste ?

---

## DÉFAUT n°166 — **CLOS** · 2026-08-15 · « personne ne rouvre la file au démarrage »

IST, mesuré à l'écran : saisie hors ligne, page rechargée avec le réseau REVENU
(le cas « fermée dans le tunnel, rouverte au bureau »). Le bandeau annonce

> Wieder online — **2 Änderungen warten** — nichts geht verloren, **sie werden
> automatisch gesendet.**

**Trente-quatre secondes plus tard, rien n'est parti** : la file porte toujours
`state:projekte` et `state:eventlog`, et le serveur ignore P-TEST8-B. Le clic
manuel sur « Jetzt senden » les envoie tous les deux immédiatement — donc le
chemin d'envoi est bon ; c'est le déclencheur qui manque.

CAUSE, famille **(iii) — un déclencheur manquant.** `ausstandSenden()` n'a que
deux appelants : l'événement `online` du navigateur, et le bouton du bandeau.
Une application qui **démarre** en ligne n'en reçoit aucun : l'événement `online`
ne se produit que pour une TRANSITION. Personne ne regarde la file au
chargement. La promesse « automatiquement » du bandeau est donc fausse dans
exactement ce cas — et c'est le cas le plus fréquent sur un chantier.

SWEEP de la famille — **tout état persistant qui n'est repris que par un
ÉVÉNEMENT**. Les magasins persistants de l'app, un par un : la file d'attente
(`ausstand:schreiben`) ; le miroir du dernier état lu (`spiegel:*`) ; le
brouillon de demande de carburant (`v2:kraftstoff:entwurf:*`) ; le journal de
synchronisation (`v2:sync_log`) ; la langue. Le miroir est bien relu au
démarrage — c'est le chemin de secours de `sGet`. Le brouillon aussi, à
l'ouverture du formulaire (`KraftstoffAnfrage.jsx:37`), et il est effacé à
l'envoi. Le journal et la langue ne sont pas du travail en attente. **La file
était la seule à n'avoir aucune reprise au démarrage** — sweep complet, une
seule occurrence.

FIX : `ausstandBeimStart()`, appelé par le bandeau à son montage. Pourquoi pas
par le module lui-même ? À cause du **n°98** : `storage.js` est ÉVALUÉ avant le
corps qui installe `window.storage`. Un appel au chargement du fichier
conclurait « pas de mode équipe », ne ferait rien, et se marquerait comme fait.
La reprise appartient donc à l'app MONTÉE. La décision, elle, est séparée de son
exécution (`beimStartSenden()`) pour qu'un test la lise sans DOM ni réseau —
même convention que le n°57 et le n°165.

Ce qui est délibérément **exclu** : un démarrage HORS ligne ne tente rien
(l'événement `online` existe pour ce cas), et une file vide ne réveille pas le
réseau. L'événement `online` reste : les deux couvrent deux cas différents.

BANC n166 À DEUX ÉTAGES : **UNIT** (la table de vérité de la décision : le cas
du défaut, rien en attente, démarrage hors ligne, mode local, une seule fois par
page, et l'appel sans argument qui ne doit jamais décider d'envoyer). **KETTE**
— la vraie chaîne, seule l'E/S simulée : session 1 dans le tunnel (le transport
refuse, l'écriture entre en file), puis session 2 au bureau avec un transport
qui marche et AUCUN événement `online`. Le banc vérifie d'abord que **charger
l'app n'envoie rien par elle-même** — le défaut rejoué, sans quoi il ne
mesurerait rien — puis que la reprise envoie, que la file que LIT le bandeau se
vide, et qu'un démarrage propre ne touche pas au réseau. Puis les deux vrais
fichiers, commentaires retirés : le bandeau appelle bien la reprise dans son
effet de montage, la reprise passe par la décision, et le module ne se rouvre
pas tout seul à l'évaluation (le piège du n°98).

RÉSERVE ÉCRITE : si le serveur est injoignable alors que `navigator.onLine` est
vrai (serveur en panne, pas le réseau), la file reste jusqu'au prochain
démarrage ou au clic manuel. Je n'ai pas ajouté de nouvelle tentative
périodique : elle martèlerait un serveur déjà à terre, et les deux reprises
existantes couvrent la vie réelle. C'est un choix, pas un oubli.

**RE-MESURE après déploiement** (chunk `index-DVTeoxdW.js` vérifié à l'écran),
le MÊME scénario, dans le même ordre : P-TEST8-G saisi hors ligne → file =
`state:projekte` + `state:eventlog`, bandeau « Kein Netz — 1 Änderung wartet ».
Réseau rendu **sans** événement `online`, puis rechargement. Relevés à 2, 4, 6,
8, 10 et 12 secondes : **file vide dès le premier**, bandeau ABSENT (il n'a plus
rien à annoncer), et **P-TEST8-G Tunnel est sur le serveur**. Avant le
correctif, au même point : 34 secondes, deux écritures en attente, serveur muet.

Non-régression à l'écran : n°165 tient sur le nouveau chunk — hors ligne, le
cockpit reste monté, zéro accusation, bandeau « Kein Netz » ; n°164 aussi
(« Montag 10.08 – Sonntag 16.08.2026 », zéro chiffre soudé). Console 0 erreur,
profil master et langue allemande rendus.

Objet P-* ajouté par cette re-mesure : **P-TEST8-G Tunnel**.

Chaîne : lint EXIT=0 · vitest **427 fichiers / 6938 tests** EXIT=0 · deploy
EXIT=0 (Version 73c01fce) · re-mesuré en prod.

**Les deux défauts ouverts par le TEST 8 sont désormais fermés** (n°165
accusation · n°166 file au démarrage).

LEÇON 31 — **une promesse écrite dans un bandeau est une exigence.** « sie
werden automatisch gesendet » n'est pas un texte : c'est un contrat, et il se
vérifie comme une règle métier. Un message qui promet plus que le code ne tient
est un défaut, même quand la donnée, elle, est sauve.

---

## TEST 9 — STAMMDATEN · **CLOS** · 2026-08-15 / 16

Ouvert le 15.08, interrompu à la demande de Wilfrid, repris et **terminé le
16.08**. Six clauses, toutes jouées à l'écran ; deux défauts trouvés, corrigés,
déployés et re-mesurés (n°167, n°168).

| clause du Wortlaut | état |
|---|---|
| création d'un Mitarbeiter | **PASS-JOUÉ** — « + Mitarbeiter », 69 → 70, la ligne « Neuer Mitarbeiter » apparaît et se renomme |
| adresses, téléphones, dates | **ÉCHEC** → défaut **n°167** (corrigé, déployé, re-mesuré) |
| fonctions et leurs tarifs | **PASS-JOUÉ** (16.08) — voir ci-dessous |
| règles de Zuschläge | **PASS-JOUÉ** (16.08) — différentiel dans les deux sens |
| consommation et prix carburant | **PASS-JOUÉ** (16.08) — différentiel + non-réécriture |
| ce qu'un retrait emporte, et ce qu'il laisse | **ÉCHEC** → défaut **n°168** |

### Reprise du 16.08 — fonctions, tarifs, et le retrait

**Fonctions et leurs tarifs — PASS-JOUÉ.** La création d'un Mitarbeiter le fait
apparaître dans TOUTES les tables qui le concernent : la liste (70), et le
tableau « STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION » (70 lignes,
une colonne par fonction : 100 SI, 150 SA, 175 SA W, 200 ARB, 225 ARB W, 250 BE,
275 MO LF, 300 SAS, 325 BÜP …). Posé sur P-TEST9-MA : contrat « Teilzeit 80 h »
et taux **15,50 €/h** sur la fonction « 100 SI ». **Prouvé aux deux bouts (P8)** :
à l'écran `15.5` et `teilzeit_80` ; dans le magasin
`loehne["fv4sfx5"] = {"100 SI": 15.5}` et `mitarbeiter[…].vertrag = "teilzeit_80"`.
Noté au passage : le salaire est indexé par **id**, le contrat vit sur l'objet
Mitarbeiter — deux clés différentes pour la même personne, ce qui est
précisément le piège que le n°168 va exploiter.

Le libellé de la table dit sa propre règle, et elle est juste : « Der Zusatz
hängt am MITARBEITER, nicht an der Funktion allein … UP, Krank, Urlaub und
Feiertag erhalten NIE einen Zusatz — nackter Grundlohn. »

**La boîte de retrait — PASS.** « 🗑 Mitarbeiter entfernen? », elle NOMME la
personne, exige de taper le mot **LÖSCHEN**, et le bouton reste actif tant que
le mot n'est pas juste. Un retrait ne se signe pas d'un clic distrait.

---

## DÉFAUT n°168 — **CLOS** · 2026-08-16 · « le retrait emportait la fiche et laissait le salaire »

IST, joué en production : P-TEST9-MA, taux 15,50 € posé sur « 100 SI », puis la
vraie boîte → mot LÖSCHEN → OK. La liste passe de **70 à 69**, la personne
disparaît de l'écran — et dans le magasin `loehne["fv4sfx5"]` **reste**, avec
son taux. Version 129 → 130, une seule écriture.

Et ce n'était pas mon cas isolé : le magasin portait **déjà** un salaire
orphelin, `{std: 18}`, sous un id qu'aucun Mitarbeiter ne porte. **Un retrait
antérieur avait laissé le sien exactement pareil**, sur une vraie personne.

Pourquoi c'est grave : la table des salaires se dessine en parcourant les
Mitarbeiter. Sans ligne, plus personne ne VOIT cette entrée — donc plus personne
ne peut l'effacer — mais elle repart dans chaque export et chaque sauvegarde.
Une donnée de paie survit à la personne, invisible et indélébile.

CAUSE, famille **(iii) — un déclencheur manquant** : `del()` filtrait
`mitarbeiter` et rien n'allait voir les tables qui le référencent. La bonne
habitude vivait **trois lignes plus haut**, dans le même composant : quand une
ADRESSE change, l'app invalide explicitement les distances calculées depuis
l'ancienne (`distanzRepository.adresseGeaendert`). Le geste existait ; le
retrait ne l'avait pas.

SWEEP — **quelles tables portent l'identité d'une personne ?** Relues une par
une dans `app:stammdaten` : `loehne` est indexée par **id du Mitarbeiter** (seule
concernée) ; `funktionsZusaetze` et `psa` sont indexées par **fonction** ;
`vertragStunden` par **type de contrat** (`vertrag.js:54` : `sd.vertragStunden[v.id]`
où `v` est une Vertragsart, pas une personne) ; `kunden`, `verbrauch`, `preis`,
`zuschlaege`, `pausenregel` ne concernent personne en particulier. Hors
Stammdaten, `state:qualis` est bien par personne — mais c'est un FAIT, pas un
réglage : il reste (voir la règle ci-dessous). **Une seule occurrence, sweep
complet.**

LA RÈGLE, écrite dans le code, parce que le Wortlaut demande les deux moitiés :
* **EMPORTE** les RÉGLAGES propres à la personne, que plus aucun écran ne
  pourra montrer une fois sa ligne partie — son taux horaire et ses suppléments.
* **LAISSE** tout ce qui est un FAIT : le plan des semaines passées, le Verlauf,
  les Nachweise, la paie déjà produite. Une personne partie a bel et bien
  travaillé ces jours-là ; réécrire cela serait falsifier, pas nettoyer.

DÉCISION, motif : je n'ai **pas** purgé l'orphelin préexistant (`22zxqsj`,
`{std: 18}`). C'est la donnée salariale d'une personne réelle que je n'ai pas
identifiée ; la détruire sans comprendre serait irréversible (H2). La fonction
`verwaisteLohnsaetze()` sait désormais la NOMMER — à Wilfrid de décider.

FIX : la règle quitte le composant pour `src/lib/stammdaten.js`
(`mitarbeiterEntfernen`, `verwaisteLohnsaetze`), lisible par un test sans DOM —
même convention que les n°57, n°165 et n°166. Et la boîte **dit** enfin sa
portée : « Der Eintrag und sein Stundenlohn verschwinden. Geleistete Schichten,
Nachweise und der Verlauf bleiben. » — livrée avec ses cinq traductions (I6).

BANC n168 À DEUX ÉTAGES : **UNIT** (le défaut rejoué — filtrer la seule liste
laisse bien un orphelin, sans quoi le banc ne mesurerait rien ; le retrait
emporte le taux ; il ne touche à rien des autres ; ni aux tables par fonction ou
par contrat, vérifiées une par une ; il ne modifie pas le magasin qu'on lui
donne ; un index qui ne désigne personne ne détruit rien ; une personne sans
taux se retire sans bruit ; et `verwaisteLohnsaetze` sait dire ce qu'un magasin
traîne déjà). **KETTE** (le VRAI App.jsx : le retrait passe par la règle et non
plus par un filtre à la main, la boîte garde son mot à taper et nomme la
personne, elle annonce les deux moitiés — et la phrase existe dans les cinq
autres langues).

INCIDENT D'INSTRUMENT, écrit parce qu'il resservira : mon banc visait
`const del=async(i)=>` par la première occurrence et a mesuré… la suppression
d'une **règle de Zuschlag**. Corrigé : on désigne la fonction par son CONTENU
(« Mitarbeiter entfernen? »), jamais par sa position.

DEUXIÈME INCIDENT, même tick : j'ai posé les cinq traductions dans le bloc
CURÉ de `i18n.js` seulement. Le banc n°168 passait au vert — et
`i18n.coverage` tombait dans les **cinq langues d'un coup** : il exige que
toute chaîne d'interface figure dans `i18n.auto.js`. Il a raison, et c'est la
règle du dépôt : le bloc curé sert à CORRIGER la machine, pas à la contourner.
Traductions déplacées dans le fichier généré (attention : il est en CRLF —
mon premier script d'insertion n'a rien trouvé pour cette seule raison).

**RE-MESURE après déploiement** (chunk `index-CCaTekr4.js` vérifié à l'écran).
Le service worker servait encore l'ancien chunk après un simple `reload` — il a
fallu désenregistrer le SW et vider les caches ; sans cette vérification
j'aurais mesuré l'ancien code et cru le défaut corrigé. Le cycle entier rejoué
sur un second employé de test, **P-TEST9-B** (id `dfl05om`), taux **19,90 €**
sur « 100 SI » :

* la boîte annonce désormais les deux moitiés, mot pour mot à l'écran :
  « Der Eintrag und sein Stundenlohn verschwinden. Geleistete Schichten,
  Nachweise und der Verlauf bleiben. » ;
* après confirmation : 70 → **69**, `loehne["dfl05om"]` = **null** — le taux
  est parti avec la personne (version 133 → 134) ;
* les salaires orphelins restants sont exactement les **deux préexistants** :
  `22zxqsj` (hérité d'un retrait antérieur, vraie personne, non identifiée) et
  `fv4sfx5` (celui que MA mesure d'avant-correctif a créé).

Différentiel complet : même geste, même écran — avant le correctif le taux
restait, après il part.

Non-régression à l'écran : n°167 tient sur le nouveau chunk (le lien WhatsApp
reste `wa.me/49…`, zéro `00`), console 0 erreur, profil master conservé,
69 Mitarbeiter — le compte réel, aucun objet de test laissé dans la liste.

DETTE ÉCRITE : les deux salaires orphelins restent. Je ne les efface pas —
`22zxqsj` est une donnée réelle que je n'ai pas identifiée, et corriger
`fv4sfx5` demanderait une écriture brute dans `app:stammdaten` (70 personnes)
hors du chemin de l'app : le risque d'écraser le magasin dépasse l'enjeu.
`verwaisteLohnsaetze()` les nomme désormais ; la décision revient à Wilfrid.

Chaîne : lint EXIT=0 · vitest **429 fichiers / 6960 tests** EXIT=0 · deploy
EXIT=0 (Version 5ce4ae9c) · re-mesuré en prod.

LEÇON 35 — **retirer les commentaires de BLOC avale du code.** Sur `App.jsx`
(500 Ko), `/\/\*[\s\S]*?\*\//g` a fait disparaître l'ancre « Mitarbeiter
entfernen? » : de l'index 588467 à INTROUVABLE. Un `/*` s'apparie avec un `*/`
bien plus loin et emporte tout l'intervalle. Sur ce fichier, ne retirer que les
commentaires de LIGNE — et vérifier que l'ancre existe ENCORE après le nettoyage
avant de conclure quoi que ce soit.

LEÇON 36 — **une suppression a deux moitiés, et les deux se testent.** Ce qui
part et ce qui reste. Un écran qui n'énonce que la première fait signer à
l'aveugle ; un code qui n'exécute que la première laisse des orphelins que plus
personne ne peut voir ni effacer.

---

### TEST 9, dernières clauses — 16.08

**RÈGLES DE ZUSCHLÄGE — PASS-JOUÉ, différentiel dans les DEUX sens.** Elles
s'éditent dans « Lohn (automatisch) → Konditionen » : quatre règles, colonnes
AKTIV · BEZEICHNUNG · PROZENT · TYP · VON · BIS — Nachtzuschlag 25 %
(23:00–06:00, actif), Sonntagszuschlag 50 % (actif), Feiertagszuschlag 125 %
(actif), Samstagszuschlag 20 % (**inactif**).

Le seul mois payé (août 2026) porte une Schicht de T4-MA-STORNO, 7:30 nettes à
22 €/h. Mesuré dans « Lohn-Monat », colonnes GRUNDLOHN · ZUSCHLÄGE · BRUTTO :

| Sonntagszuschlag | Grundlohn | Zuschläge | Brutto |
|---|---|---|---|
| **actif** (état de départ) | 165,00 € | **82,50 €** | 247,50 € |
| **désactivé** | 165,00 € | **–** | **165,00 €** |
| **réactivé** (état rendu) | 165,00 € | **82,50 €** | 247,50 € |

82,50 € = exactement 50 % de 165 € : la règle est LUE, appliquée au bon taux, et
une règle désactivée ne majore RIEN — le Grundlohn, lui, ne bouge pas d'un
centime. Prouvé aux deux bouts (P8) : la bascule se voit aussi dans le magasin
(`zuschlaege.regeln[z-so].aktiv` false puis true, versions 135 → 136). État
final vérifié : les quatre règles sont **exactement** comme trouvées, Samstag
compris (inactif). I3 respecté.

**CONSOMMATION & PRIX CARBURANT — PASS-JOUÉ.** Les trois paramètres s'éditent
dans « Kraftstoff → Auswertung », qui énonce sa formule en clair :
« Liter = km × 8 l/100 (Bus 12 l/100) · Kosten = Liter × 2,00 € ». Prix porté de
2 à 4 € : la phrase devient « Kosten = Liter × **4,00 €** » et le magasin suit
(`preis: 4`, version 137). **Et surtout, ce qui ne devait PAS bouger n'a pas
bougé** : les montants déjà validés du Leitstand — 6,98 € et 13,52 € — sont
restés identiques. L'argent déjà accordé n'est pas réécrit rétroactivement par
un changement de paramètre ; c'est la règle que l'app s'était donnée, et elle
tient. Prix remis à 2 € (version 138), phrase revenue à « × 2,00 € ».

RÉSERVE ÉCRITE : la semaine courante n'ayant **aucun trajet en voiture**, je
n'ai pas pu voir un montant calculé passer du simple au double. La preuve porte
donc sur la formule affichée et sur le paramètre stocké, pas sur un euro
recalculé — et sur la non-réécriture des montants figés, qui elle est mesurée.

Console 0 erreur, profil master conservé, aucun objet P-* laissé par ces deux
clauses.

LEÇON 37 — **un paramètre se teste deux fois : sur ce qu'il change, et sur ce
qu'il ne doit pas changer.** Doubler le prix du carburant devait bouger la
formule et ne surtout pas toucher aux montants déjà versés. Un test qui ne
regarde que la première moitié laisserait passer une réécriture rétroactive de
la paie.

LEÇON 38 (outil) — **`input[type=text]` en CSS n'est pas `input.type === "text"`.**
Le sélecteur exige l'ATTRIBUT ; la propriété vaut « text » par défaut même sans
attribut. Ma recherche de la règle « Sonntagszuschlag » n'a rien trouvé pendant
deux essais pour cette seule raison. Chercher par propriété.

---

## TEST 10 — ZUGÄNGE (COMPTES DE CONNEXION) · 2026-08-16

Ce TEST touche aux comptes de personnes réelles. J'ai joué tout ce qui se
mesure sans toucher à un humain, et **écrit en réserve** — jamais contourné —
ce qui exigerait une invitation réelle ou un mot de passe.

**L'état, lu à l'écran** (« Mein Konto → TEAM & ROLLEN ») : onze accès. Le mien,
actif, portant les quatorze rôles ; et **dix autres, tous désactivés**. Chacun a
ses quatre boutons : ✎ Rollen · Reset · Aktivieren · Löschen. Les adresses
e-mail ne sont pas reprises ici — leçon 34.

| clause du Wortlaut | verdict |
|---|---|
| création d'un accès pour un Mitarbeiter | **RÉSERVE** — inviter envoie un e-mail à une personne réelle |
| rôle serveur attribué | **PASS-JOUÉ** — 11 accès, rôles lus à l'écran, matrice appliquée |
| suppression d'un accès — la personne reste, mais ne peut plus se connecter | **MOITIÉ JOUÉE** (voir ci-dessous) |
| suppression définitive, avec le mot de confirmation | **PASS** — la boîte exige le mot `LÖSCHEN` et nomme la personne |
| **le Verlauf de chaque changement d'accès** | **ÉCHEC** → défaut **n°169** |

**« La personne reste dans les Stammdaten mais ne peut plus se connecter ».**
La première moitié est vérifiée : les dix accès désactivés correspondent à des
personnes toujours présentes dans les Stammdaten (69 Mitarbeiter, inchangés).
La seconde moitié — « ne peut plus se connecter » — **n'est pas jouable ici** :
il faudrait se connecter avec le compte d'un tiers, donc saisir un identifiant.
**I1, sans exception.** Ce qui est établi par ailleurs : le n°165 a mesuré que
l'écran refuse sur `aktiv === false` avec le message « Konto noch nicht
freigeschaltet », et son banc le verrouille. C'est un INDICE solide, pas un
PASS-JOUÉ, et c'est écrit comme tel.

---

## DÉFAUT n°169 — 2026-08-16 · « accorder un accès ne laissait aucune trace »

IST, mesuré dans le journal de production (`state:eventlog`, 334 entrées) : le
domaine `zugaenge` ne contient **que deux verbes** — `zugang_deaktiviert` (12
fois) et `zugang_aktiviert`.

Or l'écran porte **onze accès, chacun avec ses rôles**. Ces accès ont donc été
invités et dotés de rôles : les actes ont eu lieu, et le journal n'en sait rien.
« Pas trouvé » n'est pas « jamais fait » (P4) — ici, **les comptes eux-mêmes
prouvent l'acte**.

CAUSE, famille **(iii) — un déclencheur manquant**, doublée d'un **sweep
incomplet**. Le défaut n°127 (13.08) portait exactement ce titre — « les actes
sur les comptes ne laissaient aucune trace » — et il avait corrigé **trois**
actes sur **un seul** des deux écrans. Restaient muets :

| acte | écran | trace avant |
|---|---|---|
| **inviter un accès Disposition avec un rôle** | Mein Konto | ❌ aucune |
| **changer les rôles d'un accès** | Mein Konto | ❌ aucune |
| activer / désactiver | Mein Konto | ✓ |
| supprimer l'accès | Mein Konto | ✓ |
| réinitialiser le mot de passe | Mein Konto | ✓ |
| **inviter un Mitarbeiter** | Stammdaten | ❌ aucune |
| **supprimer un accès** | Stammdaten | ❌ aucune |
| réinitialiser le mot de passe | Stammdaten | ✓ |

**Quatre actes sur huit** — et parmi eux les deux plus lourds de toute
l'application : *accorder un droit d'entrer*, et *changer ce que quelqu'un peut
voir et écrire*. Dans une app dont tout le modèle de sécurité tient dans « le
rôle vient du COMPTE », c'est précisément ce qu'un audit demanderait en premier.

SWEEP : les **huit** appels `callAdmin({action:…})` qui MUTENT un compte,
relevés un par un (tableau ci-dessus). Les quatre muets reçoivent leur trace
dans le même commit ; le banc interdit désormais qu'un appel mutant existe sans
`logEreignis` dans son propre gestionnaire — et compte les écrans : autant de
traces `zugang_eingeladen` que d'appels `invite`, autant de `zugang_geloescht`
que de suppressions. Une porte oubliée fera rougir le banc.

FIX : quatre `logEreignis` posés sur la forme EXACTE du voisin qui faisait déjà
bien (`toggleActive`) — acteur nommé et rôle séparés (leçon du n°128), domaine
`zugaenge`, `vorher`/`nachher` renseignés. Pour les rôles, l'ancien état est
capturé AVANT l'appel : après, il est perdu. Le secret n'entre jamais au
Verlauf — cette règle-là était déjà juste et le banc la verrouille.

Aucune nouvelle chaîne d'interface : les verbes du journal sont stockés bruts et
affichés tels quels (I6 sans objet).

**RÉSERVE ÉCRITE — la re-mesure à l'écran n'a PAS pu être faite, et voici
exactement pourquoi.** Chaîne verte, déployée (chunk `index-QbQTInvW.js`
vérifié chargé, version `47535171`). Mais pour VOIR une des quatre nouvelles
traces apparaître, il faudrait accomplir l'acte pour de vrai :

* **inviter** → envoie un e-mail à une personne réelle ;
* **supprimer un accès** → retire à quelqu'un son droit d'entrer (I2) ;
* **changer des rôles** → modifie ce qu'une vraie personne peut voir et écrire.

J'ai tenté la seule voie qui semblait propre : le **mode démo** de l'app. Il
fonctionne à l'écran — j'ai ajouté le rôle « Unterkunft » à un compte de
démonstration, la ligne l'affiche —, mais **aucune trace n'est arrivée dans le
magasin**. La raison est structurelle et voulue : le mode démo appelle
`setDemo(true)`, et dans ce mode `sSet` rend la main AVANT d'écrire quoi que ce
soit. **Le mode démo n'écrit rien, il ne peut donc jamais prouver qu'une chose
EST écrite.** Instrument inadapté, constat noté plutôt que contourné.

Ce qui EST établi : les deux étages du banc n°169, et le fait mesuré qui a
ouvert le défaut (onze accès existants, zéro trace d'invitation). Ce qui ne
l'est pas : avoir vu l'entrée apparaître à l'écran. Ce sera fait le jour où
Wilfrid invitera ou modifiera un accès pour de vrai — une ligne
`zugang_eingeladen` doit alors apparaître au Verlauf, avec l'e-mail, le rôle
et l'auteur.

Sortie du mode démo vérifiée : le journal réel porte toujours ses **334**
entrées, 69 Mitarbeiter, les quatre règles de Zuschlag dans leur état d'origine
(Samstag inactif) et les paramètres carburant à 8 / 12 / 2 €. Rien du monde réel
n'a bougé pendant la démonstration — ce qui, au passage, confirme l'isolation du
mode démo.

LEÇON 41 (outil) — **un mode qui n'écrit pas ne peut pas servir à prouver une
écriture.** Le mode démo est fait pour montrer, pas pour mesurer la
persistance ; l'utiliser pour vérifier une trace, c'est se condamner à un zéro
qui ne veut rien dire.

---

## DÉFAUT n°170 — 2026-08-16 · « le calendrier était une entrée cachée des bancs »

Trouvé **sans le chercher**, et c'est ce qui le rend intéressant : à 02 h 17, en
lançant la suite pour le n°169, elle est passée de **verte à rouge sans qu'une
ligne de code produit ait bougé**. Huit tests, trois fichiers, tous autour du
Vorschuss :

> `Error: fällig erst im Lohn 2026-09 — ein früherer Abzug nimmt Geld, das noch
> nicht fällig ist`
> `AssertionError: expected '2026-10-15' to be '2026-09-15'`

Le **produit avait raison**. La règle n°115 — « le 15 qui coupe » — veut qu'un
Vorschuss accordé jusqu'au 15 inclus parte au salaire de CE mois, et accordé
après, du mois SUIVANT. Le dépôt lit l'heure de la machine. À minuit, le monde a
changé de côté de la règle ; les bancs, eux, écrivaient `"2026-09-15"` en dur et
tenaient le mois de paie `2026-08` pour acquis.

CAUSE, famille **(ii) — une valeur que personne ne lit** : **la date du jour
décidait du résultat, et aucun banc ne la posait.** Une entrée que personne ne
contrôle n'est pas une constante, c'est un tirage.

Ce que ça coûtait, concrètement : la suite verte est la SEULE porte du
déploiement (I5). Ce défaut la fermait donc tout seul, **du 16 à la fin de
chaque mois, tous les mois** — sans que personne n'ait rien fait, et en
accusant un code innocent. C'est le pire genre de rouge : celui qui apprend à
ne plus croire ses bancs.

SWEEP : les trois fichiers qui exercent cette règle, relevés par l'échec
lui-même puis vérifiés un par un — `abzug-kappung.test.js`,
`lauf500.familie10.test.js` (S238), `lauf500.querschnitt.test.js` (ACTE 7).
Chacun reçoit une horloge POSÉE sur son bloc, et la rend à la fin. Le banc n°170
compte les échéances écrites en dur : s'il en reste une dans un fichier sans
horloge, il rougit.

FIX : `vi.setSystemTime(2026-08-10)` sur les blocs concernés — la règle se
mesure sur une date CHOISIE, jamais sur le jour où l'on passe. Rien du produit
n'est touché : il n'avait pas tort.

BANC n170 À DEUX ÉTAGES : **UNIT** (la règle sur les jours qui la coupent — le
14, le 15 inclus, le 16, le 31 ; décembre qui passe à l'année suivante ; le
reste écrêté qui part au 15 du mois d'après ; une date illisible qui ne fabrique
pas d'échéance). **KETTE** (la vraie chaîne demande → décision sur le VRAI
dépôt, jouée le 10 puis le 20 du même mois : deux échéances différentes, parce
que c'est la règle qui le veut ; et la borne du 15 vérifiée des deux côtés. Puis
les trois bancs voisins : chacun pose son horloge et la rend).

LEÇON 39 — **un banc qui lit l'heure de la machine tire au sort.** Tout test
dont le résultat dépend du JOUR où il tourne finira par mentir — et il mentira
un jour choisi par personne, en accusant un code innocent. Poser l'horloge fait
partie de poser la donnée.

LEÇON 40 — **quand la suite rougit sans qu'on ait touché au produit, la première
question n'est pas « qu'ai-je cassé ? » mais « qu'est-ce qui a changé dehors ? ».**
Ici : la date. J'ai failli traiter ça comme un banc capricieux à contourner ;
c'était un défaut à part entière, avec sa cause, son balayage et son banc.

---

## TEST 10 — ZUGÄNGE · **CLOS** (avec deux réserves définitives) · 2026-08-16

Récapitulatif : trois clauses jouées, une en échec (→ n°169, corrigé), deux
réserves écrites que seul Wilfrid peut lever — créer un accès envoie un e-mail à
une personne réelle ; vérifier qu'un compte désactivé « ne peut plus se
connecter » exige le compte d'un tiers, donc un identifiant (I1). Ces deux-là ne
seront jamais contournées.

---

## TEST 11 — SPEICHER · 2026-08-16

**Ce que l'écran montre**, mesuré après clic sur « Größen messen » : `0 KB ·
BELEGT (DATEIEN GESAMT)`, `0 LN-DATEIEN`, `0 AU-DATEIEN`, `0 LOHN-DATEIEN`,
« Keine LN-Dateien gespeichert », et trois catégories « WEITERE DATEIEN »
(AU-Bescheinigungen, Lohnabrechnungen, Nachweise/Qualis) toutes à zéro. Puis un
bloc « WARTUNG · CACHE & UPLOADS » avec deux boutons.

| clause du Wortlaut | verdict |
|---|---|
| ce qui est stocké, où, et en quel volume | **ÉCHEC** → défaut **n°171** |
| les caches et leur nettoyage | joué partiellement — voir la réserve |
| « App-Cache leeren » ne touche pas les données de la base | **NON JOUÉ** — réserve motivée |
| les fichiers déposés sont comptés et récupérables | **ÉCHEC** → même défaut **n°171** |

---

## DÉFAUT n°171 — **CLOS** · 2026-08-16 · « belegt (Dateien gesamt) n'était pas un total »

IST, mesuré le même jour, à deux endroits de la même application :

* **Speicher** : « **0 KB** · BELEGT (DATEIEN GESAMT) »
* **Datencenter** : **1 document** — `📎 KRAFTSTOFF-ANFRAGEN · « Anhang
  Anfrage » · Bahnhofstr. 5, 67346 Speyer · 14.08.26 · von T4-MA-STORNO`

Un fichier existe, et l'écran chargé de dire ce qui est stocké annonce zéro. Le
bouton « 🗑 Alle empfangenen Uploads löschen » ne le voit pas davantage : ce
fichier n'est donc **ni comptable, ni libérable** depuis cet écran. Les deux
clauses du Wortlaut tombent ensemble.

CAUSE, famille **(ii) — une valeur que personne ne lit**, dans sa forme la plus
pure. `saveFile()` tient **déjà** `state:fileindex` : la liste de tout ce qui a
été stocké, alimentée par la **porte unique** que franchissent les seize écrans
qui déposent des fichiers. Cet index a été posé le **23.07** — pour la
sauvegarde, précisément parce qu'il n'existe aucune API de listage de clés. La
vérité était là depuis trois semaines ; l'inventaire, lui, énumérait à la main
quatre catégories.

SWEEP — **qui dépose un fichier ?** Les seize fichiers produits recensés un par
un : `legacy/App.jsx`, material (×3 : MaBereich, Verfolgung, AktionSheet), todo,
verwaltung, antraege, **kraftstoff (×2 : KraftstoffAnfrage, MeineAnfragen)**,
anschlaege, fuhrpark (×2 : FuhrparkBereich, FahrzeugProtokollSheet), dateien
(BaustellenPostfach), koordination, chat, et `modules/ln/hooks.js`. L'inventaire
en connaissait **quatre**. Douze écrans déposaient dans l'ombre.

FIX : l'inventaire interroge l'INDEX, réuni avec les quatre catégories qu'il
connaît déjà — ainsi rien ne manque aujourd'hui, et **un écran ajouté demain
compte tout seul**, sans que personne ait à y penser. Un id dont le binaire
n'existe plus ne compte pas : l'index n'est pas purgé à la libération (voulu,
pour la sauvegarde), et on ne facture pas un fichier absent. Une nouvelle case
« Dateien aus anderen Bereichen » montre enfin ce que les autres écrans pèsent,
au lieu de le taire — livrée avec ses cinq traductions (I6).

BANC n171 À DEUX ÉTAGES : **UNIT** (le défaut REJOUÉ — l'ancien inventaire ne
voit qu'un fichier sur deux quand le second vient d'un autre écran ; la porte
unique inscrit chaque fichier ; un id sans binaire ne se facture pas ; sans
index l'inventaire ne casse pas ; zéro reste zéro). **KETTE** (le VRAI App.jsx :
l'inventaire lit `state:fileindex`, saute les ids morts, distingue et AFFICHE ce
qui vient d'ailleurs ; la porte `lib/files.js` tient bien l'index ; et la
nouvelle étiquette existe dans les cinq langues).

**RE-MESURE après déploiement** (chunk `index-CoYVdlok.js` vérifié chargé,
version `365dfba1`), même écran, même bouton « Größen messen » :

| | avant | après |
|---|---|---|
| BELEGT (DATEIEN GESAMT) | **0 KB** | **2 KB** |
| DATEIEN AUS ANDEREN BEREICHEN | *(la case n'existait pas)* | **5 · 2 KB** |
| LN / AU / Lohn | 0 / 0 / 0 | 0 / 0 / 0 — inchangés |

Et le chiffre est **plus lourd que ce que j'avais annoncé** : non pas un fichier
oublié, mais **cinq**. Le Datencenter n'en montrait qu'un parce qu'il ne range
que ce qu'il sait ranger ; l'index de la porte, lui, en connaissait cinq. Le
défaut était donc plus large que sa preuve — ce qui est la bonne façon d'être
surpris.

I6 vérifié à l'écran : en français, la case affiche « FICHIERS D'AUTRES
DOMAINES », sans reste d'allemand ; langue rendue à l'allemand ensuite (I3).
Console 0 erreur, profil master conservé.

Chaîne : lint EXIT=0 · vitest **432 fichiers / 6984 tests** EXIT=0 · deploy
EXIT=0 (Version 365dfba1) · re-mesuré en prod.

**RÉSERVE ÉCRITE — « App-Cache leeren » n'a PAS été cliqué**, et c'est un choix
motivé, pas un oubli. Le code montre ce qu'il fait :
`Object.keys(localStorage).forEach(k => /^(app:|state:|plan:|file:|josan)/i.test(k) && removeItem(k))`
puis `location.reload()`. Deux raisons de ne pas jouer ce bouton maintenant :

1. il efface les clés `josan*`, donc `josan_drole:<email>` — le profil choisi.
   Cette nuit, une perte de session m'a déjà coûté l'accès, et je ne saisis
   jamais d'identifiant (I1) : le risque est de bloquer la campagne entière ;
2. la clause à vérifier — « ne touche pas les données de la base » — se
   **lit** déjà dans le code : en mode équipe les données vivent chez Supabase,
   et le miroir local (`spiegel:*`) comme la file hors ligne (`ausstand:`) ne
   correspondent PAS au motif effacé. C'est un indice fort, pas un PASS-JOUÉ.

**CONSTAT à instruire (pas encore un défaut numéroté)** : ce même bouton, en
mode **local** (quand `window.storage` manque et que l'app retombe sur le
navigateur), effacerait `state:`, `plan:` et `app:` — c'est-à-dire les données
elles-mêmes — alors que la boîte promet « Deine Daten in der Datenbank bleiben
erhalten ». Il n'y a pas de base dans ce mode. À jouer quand un environnement
de test le permettra ; le noter suffit pour aujourd'hui.

LEÇON 42 — **une somme écrite à la main cesse d'être une somme au premier
ajout.** Quatre catégories énumérées, douze écrans ajoutés depuis, et le mot
« gesamt » est devenu faux sans que personne ait menti. Quand un total doit
rester vrai, il se demande à la PORTE par où tout passe, jamais à une liste
qu'il faut penser à mettre à jour.

---

## TEST 12 — SYSTEM-HEALTH, BACKUP ET RESTAURATION · 2026-08-16

Trois des six clauses sont **destructrices par nature**. Je les ai jouées
jusqu'à leur porte, sans la franchir, et écrit pourquoi.

| clause du Wortlaut | verdict |
|---|---|
| les contrôles de cohérence et leurs verdicts | **ÉCHEC** → défaut **n°172** |
| le journal d'erreurs et son nettoyage | **PASS partiel** — journal vide, rien à nettoyer |
| la création d'un backup complet | **PASS-JOUÉ** |
| la restauration — mot de confirmation, écrasement annoncé | **PASS-JOUÉ jusqu'à la porte** |
| la restauration de l'état d'avant une remise à zéro | **RÉSERVE** — exige un Werksreset |
| le mode démo global : qui le voit, qui l'active, rien ne compte | **PASS-JOUÉ** (mesuré au tick précédent) |

**La création d'un backup — PASS-JOUÉ, et il confirme le n°171 par un autre
chemin.** Fichier `josan-backup_2026-08-16_0336.json`, **776 712 caractères**,
`typ: backup`, `version: 2`, **8 semaines**, **94 clés** en quatre familles
(`plan:`, `app:`, `state:`, `file:`), Stammdaten et eventlog inclus — **et
5 clés `file:`**. Exactement les cinq fichiers que le n°171 venait de rendre
visibles à l'écran : la sauvegarde les connaissait depuis toujours (elle lit
`state:fileindex`), l'inventaire non. Deux chemins indépendants, même chiffre.
INSTRUMENT : blob lu en interceptant `URL.createObjectURL` et en neutralisant
le clic de l'ancre — rien n'a été téléchargé sur cette seconde mesure.

**La restauration — jouée jusqu'à la porte.** La boîte annonce l'écrasement
sans détour : « 🗑 Stand vor der letzten Zurücksetzung wiederherstellen? · Der
aktuelle Stand wird überschrieben. · Zum Bestätigen dieses Wort eingeben:
WIEDERHERSTELLEN ». Sans le mot, le bouton est **verrouillé** (mesuré). J'ai
ensuite cliqué **Abbrechen** : cette porte ne se franchit pas sur des données
réelles (H2). La restauration elle-même reste donc une RÉSERVE — comme celle
« d'avant une remise à zéro », qui exigerait de déclencher un Werksreset.

**CONSTAT, et pourquoi ce n'en est PAS un défaut** : le mot de confirmation est
accepté en minuscules. J'allais l'écrire comme un relâchement — puis j'ai lu le
pourquoi, en clair dans `lib/frage.js` : la comparaison utilise `toUpperCase()`
et NON `toLocaleUpperCase()`, car ce dernier dépend de la langue de l'appareil,
« si bien que la même saisie serait acceptée sur un téléphone et refusée sur un
autre » ; le i turc est ensuite ramené à la main, parce que refuser la saisie
d'un clavier turc « serait une brimade, pas une sécurité ». Décision réfléchie
et documentée : rien à corriger.

**Le journal d'erreurs** affiche « Keine Fehler erfasst — sauber 🎉 », et le
bouton « Journal leeren » n'apparaît QUE s'il y a des entrées — donc rien à
nettoyer aujourd'hui. Le nettoyage lui-même n'est pas jouable sans provoquer de
vraies erreurs : RÉSERVE, petite mais écrite.

---

## DÉFAUT n°172 — **CLOS** · 2026-08-16 · « le compte ne disait pas ce qui faisait le rouge »

IST, lu à l'écran, dans le **même encadré** de System-Health :

> 🔴 **Kritische Punkte vorhanden**
> « 0 Fehler · 7 Warnungen · Speicher 7% »

Zéro erreur, sept avertissements — et pourtant rouge. Les deux lignes sont
vraies séparément et se contredisent ensemble.

Le rouge vient d'**une** anomalie classée KRITISCH : « Abgelaufene Dokumente »,
comptée **1**. Et l'app a raison de la traiter à part — un certificat périmé,
c'est quelqu'un qui peut travailler sans qualification valide. Mais la ligne du
dessous la range parmi les « Warnungen » : le lecteur ne peut savoir **ni**
laquelle des sept a déclenché l'alarme, **ni** qu'il y en a une d'une autre
nature. Sur l'écran qui sert précisément à décider quoi regarder en premier.

CAUSE, famille **(ii) — une valeur que personne ne lit** : le `stufe` de chaque
carte existe, il décide de la COULEUR de l'encadré, et le COMPTE affiché juste
en dessous l'ignore. Deux lectures du même tableau, une seule arrive au lecteur.

SWEEP : les six cartes d'anomalie, relues une par une dans `anomalienKarten` —
une seule porte `kritisch = true` (`dokAbgelaufen`), les cinq autres sont des
avertissements. Le compte global `anomalienGesamt` les additionne toutes sans
distinction, et c'est lui, et lui seul, qu'affichait la phrase du verdict.

FIX : `anomalienNachStufe()` compte **par niveau**, avec l'invariant
`kritisch + warn === gesamt` — rien ne se perd, rien ne s'invente. La phrase du
verdict montre la part critique en gras quand elle existe. Aucune nouvelle
chaîne d'interface : « kritisch » était déjà traduit dans les cinq langues.

BANC n172 À DEUX ÉTAGES : **UNIT** (le défaut REJOUÉ sur les chiffres RÉELS de
l'écran — 1·0·1·3·1·1 — qui doivent bien donner 7 et un niveau KRITISCH, sinon
le banc ne mesure rien ; le compte par niveau donne 1 et 6 ; la somme reste le
total sur quatre jeux différents ; une carte à zéro ne compte nulle part, même
la carte critique ; rien du tout donne trois zéros). **KETTE** (l'invariant qui
manquait : *dès que l'encadré est rouge, le compte annonce au moins un
critique*, vérifié sur cinq configurations, et l'inverse quand rien n'est
critique ; puis le VRAI DiagnoseView : il appelle le compte par niveau,
l'affiche, et la couleur vient toujours du pire niveau — la règle n'a pas
bougé de place).

**RE-MESURE après déploiement** (chunk `index-DplvWaNu.js` vérifié chargé,
version `23cc1e17`), même encadré :

| | avant | après |
|---|---|---|
| verdict | 🔴 Kritische Punkte vorhanden | 🔴 Kritische Punkte vorhanden |
| la phrase | « 0 Fehler · **7 Warnungen** » | « 0 Fehler · **1 kritisch · 6 Warnungen** » |

1 + 6 = 7 : rien n'est perdu, et l'on sait enfin lequel des sept allume le
rouge. Non-régression : le n°171 tient sur le nouveau chunk (2 KB · 5 fichiers
d'autres domaines), console 0 erreur, profil master conservé.

Chaîne : lint EXIT=0 · vitest **433 fichiers / 6993 tests** EXIT=0 · deploy
EXIT=0 (Version 23cc1e17) · re-mesuré en prod.

LEÇON 44 — **deux lectures du même tableau doivent arriver ensemble au
lecteur.** Ici la couleur savait, la phrase non. Quand un écran affiche un
verdict ET des chiffres, se demander s'ils sont calculés sur la même échelle :
sinon l'un dément l'autre, et l'utilisateur croit l'écran cassé.

---

## TEST 13 — WOCHENPLAN : CRÉER, COPIER, EXPORTER · **CLOS** · 2026-08-16

Semaine créée pour ce test, loin de l'exploitation : **KW 09 · 01.03–07.03.2027**
(puis sa copie, KW 10 · 08.03–14.03.2027). Aucune semaine réelle n'a été touchée.

| clause du Wortlaut | verdict |
|---|---|
| ajout d'une Baustelle, d'une Schicht, de plusieurs Mitarbeiter | **PASS-JOUÉ** (un Mitarbeiter, pas plusieurs) |
| horaires, fonction, gemeldet als, abgerechnet als | **PASS-JOUÉ** |
| jours de chantier (Baustellen-Tage) et Schicht durchgehend | **ÉCHEC** → défaut **n°173** |
| copie vers +7 jours — et ce qu'elle ne recopie pas | **PASS-JOUÉ** ⭐ |
| export Excel (Baukasten) et PDF | Excel **PASS-JOUÉ** · PDF **RÉSERVE** |
| la Tages-Nachricht à l'équipe du jour | **RÉSERVE** — motivée ci-dessous |

**Création.** « + Woche » est verrouillé tant qu'aucune date n'est saisie —
c'est bien, un acte sans date n'a pas de sens. Date posée au 01.03.2027 : toast
« Woche angelegt », la semaine s'insère **à sa place chronologique** entre la
KW 07/2027 et la KW 33/2028, et devient la semaine courante. L'en-tête affiche
« Montag 01.03 – Sonntag 07.03.2027 » — le n°164 tient ici aussi.

**Baustelle, Schicht, Mitarbeiter.** Chantier `P-TEST13-BAU` posé au lundi, avec
ses horaires par défaut **07:00-15:00**. Le Kasten présente exactement les
colonnes du Wortlaut : FUNKTION · GEMELDET ALS · ABGERECHNET ALS · 🏠 · 🚗.
Renseignés : fonction **150 SA**, gemeldet `P-TEST13-MA`, abgerechnet
`P-TEST13-ABR` — délibérément DIFFÉRENTS, pour prouver que les deux colonnes
sont bien deux choses. Le champ « abgerechnet als » porte le placeholder
« wie gemeldet » : par défaut on facture ce qui a été annoncé, et l'écart doit
être écrit. **Prouvé aux deux bouts (P8)** : `plan:week:01.03-07.03.27`
(version 7) contient les trois marqueurs.

**⭐ La copie vers +7 jours, et ce qu'elle ne recopie pas — la clause la plus
intéressante du test, et elle PASSE.** Statut « Erfolgreich » posé sur la
Schicht source, puis « Woche kopieren → +7 Tage » (toast
« Woche kopiert → 08.03-14.03.27 »). Comparaison des deux semaines dans le
magasin :

| | source 01.03 | copie 08.03 |
|---|---|---|
| Baustelle `P-TEST13-BAU` | ✓ | ✓ |
| gemeldet `P-TEST13-MA` | ✓ | ✓ |
| abgerechnet `P-TEST13-ABR` | ✓ | ✓ |
| horaires 07:00-15:00 | ✓ | ✓ |
| **statut « Erfolgreich »** | ✓ | **✗ non recopié** |

La copie emporte la **planification** — qui, quoi, quand — et laisse le
**constat** — ce qui s'est passé. C'est exactement juste : un « réussi » de la
semaine passée ne peut pas être vrai d'avance pour la suivante. Même raisonnement
que le n°168 (« ce qu'un retrait emporte, ce qu'il laisse »), appliqué au bon
endroit sans qu'on ait eu à le corriger.

**Export Excel — PASS-JOUÉ.** `Josan_Einsatzplan_Baukasten_2026-08-16.xlsx`,
**15 756 octets**, type MIME
`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, toast
« Excel (Baukasten-Format) erstellt ». Blob mesuré en interceptant
`URL.createObjectURL` et en neutralisant le clic : **rien n'a été téléchargé**.

**RÉSERVE — le PDF n'a pas été cliqué.** `printEinsatzplan()` ouvre une popup
et appelle `w.print()` : un dialogue système modal, qui peut figer le panneau —
et ma session ne se répare pas sans identifiant (I1). Ce qui EST établi par
lecture : le PDF est bâti sur les mêmes données de semaine, et il refuse
poliment quand la semaine est vide (« Keine Baustellen in dieser Woche »).

**CONSTAT — on peut créer une semaine, on ne peut pas en retirer UNE.** Le seul
retrait offert est « 🗑 Einsatzplanung entfernen », qui efface **toute** la
planification et ses données liées. Mes deux semaines de test restent donc en
production, en mars 2027, sans contenu réel. Ce n'est pas une clause du TEST 13,
donc pas un défaut numéroté — mais un geste qui manque, et qui se paie ici en
objets P-* qu'on ne peut pas nettoyer proprement.

**Objets P-\* laissés** : `plan:week:01.03-07.03.27` et
`plan:week:08.03-14.03.27` (chantier `P-TEST13-BAU`, gemeldet `P-TEST13-MA`,
abgerechnet `P-TEST13-ABR`) + leurs deux entrées dans `plan:index`.

LEÇON 46 (outil) — **`[class*=toast]` attrape aussi le CONTENEUR.** Trois fois
j'ai relevé des toasts « en double » ; c'était mon sélecteur qui comptait la
boîte et son contenu. Compter les FEUILLES, ou vérifier que le texte n'est pas
celui du parent — sinon on ouvre une enquête sur un défaut qui n'existe pas.

**Les jours de chantier — PASS pour l'ajout, ÉCHEC pour ce qu'on en dit.**
Les Baustellen-Tage sont des pastilles `Mo Di Mi Do Fr Sa So`. Mercredi activé :
la pastille s'allume et une journée de travail apparaît avec l'horaire du
chantier (deux `07:00-15:00` dans le magasin). L'ajout marche. Ce que la carte
en DIT, non — voir le défaut **n°173** ci-dessous.

**RÉSERVE — la Tages-Nachricht n'a pas été envoyée.** Le composant existe
(`MatTeamMsg`, dans l'écran Material, sous chaque Baustelle) et il se cache de
lui-même quand aucun jour ne porte d'Einsatz qui COMPTE — c'est pourquoi il
n'apparaissait pas sur mon chantier de test. L'envoyer pour de vrai
déposerait une Mitteilung dans la boîte de **vraies personnes** : c'est un
message envoyé au nom de Wilfrid, qui demande son accord. Non joué, écrit tel
quel.

---

## DÉFAUT n°173 — **CLOS** · 2026-08-16 · « durchgehend se disait avec un trou dedans »

IST, joué à l'écran : Baustelle dont les jours de chantier sont **lundi et
mercredi**, mardi VIDE. La carte du Wochenplan affiche

> « ⇥ Mo–Mi · **durchgehend** »

puis, mardi ajouté, elle affiche **exactement la même chose**. Mesuré des deux
côtés : le libellé ne distingue pas les deux situations. Or « durchgehend »
veut dire « sans interruption ». Sur le plan, on lit que l'équipe est là lundi,
mardi et mercredi — alors qu'elle ne vient pas le mardi.

Et le même écran, ailleurs, dit la vérité : la vue Material liste
« Baustellen-Tage: **Mo 08.03.27 · Di 09.03.27 · Mi 10.03.27** », un par un. La
même donnée, deux rendus, un seul qui ment.

CAUSE, famille **(ii) — une valeur que personne ne lit** : la liste des jours
actifs existe, complète (`span(b)`), et l'étiquette n'en consultait que le
PREMIER et le DERNIER — `multi: sp.length>=2, from: sp[0], to: sp[sp.length-1]`.
Le NOMBRE de jours ne sortait jamais du calcul.

SWEEP : **deux** endroits déduisaient une plage de ses seules extrémités — la
carte du Wochenplan (`App.jsx` ~l.1893/1928) et l'en-tête de chaque bloc du
**PDF** (`printEinsatzplan`, ~l.6354, `DAYS_S[act[0]] → DAYS_S[act.at(-1)]`).
Les deux passent désormais par la même règle ; le banc interdit le retour du
motif dans l'un comme dans l'autre.

FIX : la règle quitte le composant pour `src/lib/spanne.js` — `tagesSpanne()`
rend `{mehrtaegig, von, bis, anzahl, durchgehend}`, où `durchgehend` vaut vrai
seulement si le nombre de jours égale l'étendue de la plage. Quand il y a un
trou, la carte dit le COMPTE : « ⇥ Mo–Mi · 2 Tage ». Aucune chaîne neuve —
« Tage » était déjà traduit dans les cinq langues.

**RE-MESURE après déploiement** (chunk `index-BHQgcARK.js` vérifié chargé,
version `fda0401f`), et elle est **plus lourde que ma preuve** :

* sur la **vraie** semaine KW 33 (10.08–16.08.2026), **six cartes** annonçaient
  « durchgehend » — dont « **Mo–So** », soit sept jours. Elles disent maintenant
  « ⇥ Mo–Sa · **2 Tage** », « ⇥ Mo–So · **2 Tage** », « ⇥ Di–Fr · **2 Tage** ».
  **Zéro** « durchgehend » restant sur cette semaine ;
* sur la semaine de test, où lundi-mardi-mercredi se suivent VRAIMENT, la carte
  dit toujours « ⇥ Mo–Mi · **durchgehend** » — le mot est conservé là où il est
  vrai.

Ce n'était donc pas un cas de laboratoire : c'est l'affichage quotidien de la
planification réelle. Un planificateur lisant « Mo–So durchgehend » croyait
l'équipe mobilisée toute la semaine pour deux jours de travail.

BANC n173 À DEUX ÉTAGES : **UNIT** (le défaut REJOUÉ — l'ancienne règle voit
bien « Mo–Mi » sur des jours troués ; la nouvelle sépare les deux cas et compte
les jours ; un seul jour n'est pas une plage ; la semaine entière est continue,
deux extrémités ne le sont pas ; ordre et doublons sans effet ; rien ne fabrique
pas de plage). **KETTE** (les DEUX écrans : la carte n'affiche « durchgehend »
que si ça l'est et dit sinon le nombre de jours ; l'en-tête du PDF suit la même
règle ; le motif « premier et dernier, sans le compte » ne peut plus revenir ni
dans l'un ni dans l'autre ; et « Tage » existe bien dans les cinq langues).

Non-régression : n°164 tient (« Montag 08.03 – Sonntag 14.03.2027 »), console
0 erreur, profil master conservé.

Chaîne : lint EXIT=0 · vitest **434 fichiers / 7003 tests** EXIT=0 · deploy
EXIT=0 (Version fda0401f) · re-mesuré en prod.

---

## TEST 14 — PLANUNGS-ASSISTENT · **CLOS** · 2026-08-16

Le Wortlaut dit « teste-le à fond », critère par critère. Ce tick établit la
moitié du chemin ; le reste est nommé, pas maquillé.

Ouvert sur une VRAIE Schicht (KW 33, T6-BAU-AUSFALL, 22:00-06:00, fonction
100 SI) — en **lecture seule** : je n'ai proposé personne, je n'ai rien planifié.

**Ce que l'assistant annonce de lui-même** : « 🧠 Beste Vorschläge — **Nähe ·
verfügbar · frisch · Note · günstig** ». Ce sont exactement les cinq critères du
Wortlaut, nommés à l'écran.

**⭐ Le score correspond au détail — la dernière clause du TEST, et elle PASSE.**
Ouvert le ⓘ d'un candidat : « Warum dieser Vorschlag? — **Gesamt −400** », puis
neuf lignes, chacune avec sa valeur et ses points :

| ligne | valeur | points |
|---|---|---|
| Hat sich gemeldet | — | 0 |
| **Schein für die Funktion** | **fehlt** | **−400** |
| Nähe zur Baustelle | — | 0 |
| Leistungsnote | — | 0 (« Zuverlässigkeit nicht berücksichtigt ») |
| Stundensatz · Minuten im Monat · Abgelaufene Zertifikate · Arbeitszeit-Hinweise · Minuten in der Woche | 0 | 0 |

Somme des lignes = **−400** = le total affiché. Le chiffre ne cache rien, et les
lignes à zéro RESTENT visibles — un terme qui disparaît quand il ne joue pas
rend le total inexplicable.

**Une fausse piste, et pourquoi je l'ai abandonnée.** J'ai d'abord vu une
contradiction : l'en-tête dit « 🎓 Schein für 100 SI · **kein Schein
hinterlegt** — alle werden gezeigt », et chaque candidat perd pourtant −400 pour
« Schein … **fehlt** ». J'allais l'écrire comme un défaut. Le code dit
l'inverse, et il l'avait déjà raisonné (défaut n°155) : `qualifikationFuer`
rend `unbekannt` (poids **0**) quand la FONCTION n'a aucune exigence, et
`fehlt` (−400) quand l'exigence existe mais que la personne n'a **aucun titre
enregistré**. Ici l'exigence existe et le magasin de Nachweise est vide pour
tout le monde : la pénalité est donc **uniforme** — elle écrase le score mais ne
change AUCUN classement, et l'app désactive en plus le filtre pour ne cacher
personne. Rien à corriger.

**Ce que l'assistant DIT ne pas pouvoir faire — et c'est à son honneur** :
* « **Baustellen-Adresse setzen für Nähe** » — aucune adresse de chantier n'est
  saisie, la proximité est donc hors jeu et l'app le dit au lieu d'inventer ;
* « **Dimension aus — zu wenig Abdeckung** », avec ses chiffres : « alte ★ 0/68 »,
  « mit Ereignissen 2/68 ». Deux dimensions s'éteignent faute de données, et
  l'écran affiche le taux de couverture qui a motivé l'extinction.

**Avertissements vus** : « ⚠ KEIN SAKRA » au niveau de la Schicht, « 🪪 KEIN
FÜHRERSCHEIN » et « ⚠ KEIN AUTO » au niveau du candidat.

**CONSTAT, et c'est le plus utile de ce tick** : l'assistant est bien construit,
mais **en production ses entrées sont presque toutes vides**. Aucune adresse de
chantier (donc pas de proximité), 5 taux horaires pour 69 salariés, aucune note
de fiabilité, aucun Nachweis enregistré, deux dimensions éteintes pour manque de
couverture. Résultat : les 68 candidats obtiennent le MÊME score (−400), et le
classement retombe sur l'ordre alphabétique. L'outil n'est pas en cause — il lui
manque la matière. C'est une information pour Wilfrid, pas un défaut de code.

**⭐ « Écartés avec la raison exacte » — PASS-JOUÉ, et j'ai failli écrire le
contraire.** 69 Mitarbeiter, 68 propositions : un écart d'exactement une
personne. J'avais lu 900 caractères d'un panneau qui en fait 4000, je n'avais
vu aucun message, et j'ai commencé à écrire un défaut n°174 — jusqu'à
implémenter une fonction `nichtVorgeschlagen()`. Puis j'ai regardé plus loin
dans le même panneau :

> « 🔒 **Nicht verfügbar** · **T4-MA-STORNO** · **SCHON EINGEPLANT** »

L'écarté est nommé, avec son motif, sous un bandeau dédié. Mon correctif aurait
**dupliqué** une règle existante — exactement ce que la doctrine U0.2 de ce
dépôt interdit. Code annulé (`git checkout`), rien de faux n'a été livré.

**« Propose et n'impose jamais » — PASS-JOUÉ.** Chaque candidat porte son
bouton « ＋ einplanen », y compris ceux qui affichent « 🪪 KEIN FÜHRERSCHEIN »
et « ⚠ KEIN AUTO » : l'averti reste choisissable. Et les écartés ne
disparaissent pas — ils restent visibles, grisés, avec leur motif. L'assistant
conseille, il ne décide pas.

**RÉSERVES ÉCRITES — ce que la production ne permet pas de jouer** :
* **proximité** : aucune adresse de chantier n'est saisie (« KEINE
  BAUSTELLEN-ADRESSE HINTERLEGT »), le critère est hors jeu et l'app le dit ;
* **repos ArbZG, note, taux** : les trois lignes existent au détail du score et
  valent 0 — aucun conflit d'horaire, aucune note, 5 taux pour 69 salariés ;
* **les poids (Barème)** : non mesurables ici. Toutes les dimensions valant
  zéro, le classement est plat — déplacer des poids ne peut rien y changer.
  Le mesurer exigerait une Schicht avec de la matière ;
* **les actions de sortie** des avertissements : la table `REPARATUR` existe,
  **une par code, en un seul endroit** (« sinon la même situation recevrait
  deux conseils différents selon l'écran »), et elle est rendue à trois
  endroits d'`App.jsx`. Aucun avertissement de ce type ne se déclenche sur les
  Schichten testées : indice fort, pas PASS-JOUÉ.

LEÇON 50 — **un outil peut être juste et sans matière.** Avant de juger un
classement, regarder ce qu'il a le droit de comparer : ici cinq critères, dont
quatre sans données. Un banc qui ne mesure que « le tri est stable » aurait
conclu « ça marche », et Wilfrid n'aurait pas appris que sa planification n'a
aucune adresse de chantier.

LEÇON 51 — **avant d'accuser une pénalité, lire ce qui la déclenche.** « fehlt »
et « unbekannt » se ressemblent à l'écran et valent −400 contre 0. Le code
portait déjà, en commentaire, l'erreur exacte que j'étais en train de refaire.

---

## TEST 15 — ADRESSES ET ENTFERNUNGS-MATRIX · **CLOS le 17.08** · 2026-08-16

> **⚠ SECTION DÉPASSÉE PAR SA SUITE.** Les deux lignes « NON JOUÉ » du tableau
> ci-dessous ont été jouées le 17.08.2026 — voir **TEST 15 — CLAUSE FINALE**
> en fin de ledger. Ce corps reste tel quel (append-only), il ne fait plus foi.

C'est le chaînon manquant du TEST 14 : sans adresses, l'assistant ne peut pas
juger la proximité. Joué sur ma semaine de test, jamais sur un chantier réel.

| clause du Wortlaut | verdict |
|---|---|
| saisie des adresses dans le Stammblatt | **PASS-JOUÉ** |
| « Adressen erfassen » pour celles qui manquent | **PASS-JOUÉ** ⭐ |
| la matrice : calcul, cache, rafraîchissement | **PASS-JOUÉ** ⭐ |
| une adresse introuvable — le cas est nommé | **PASS-JOUÉ** ⟵ *ligne périmée, corrigée le 17.08 : le corps ci-dessous la joue (« 31× UNBEKANNT »)* |
| un Mitarbeiter sans adresse : ce que l'assistant en fait | **PASS-JOUÉ** (FG non jouée) |
| km d'une Unterkunft vers sa Baustelle | **PASS-JOUÉ** ⟵ *joué le 17.08, voir la section finale* |

**L'état de la géographie, lu à l'écran** : « **25 / 69 MIT STARTADRESSE** »,
« KEINE BAUSTELLEN-ADRESSE HINTERLEGT », et un panneau Planungsqualität qui
compte « 4 × Keine Startadresse hinterlegt · 1 × Entfernung nicht berechnet ».

**« Adressen erfassen » — PASS-JOUÉ, et bien conçu.** Le panneau **nomme** ce
qui manque au lieu de le compter : « Baustellen ohne Adresse (4) » avec les
quatre chantiers, « Mitarbeiter ohne Startadresse (44) » avec les 44 noms, un
champ par ligne, un compteur « N AUSGEFÜLLT », et un collage « Aus Tabelle
einfügen ». Sa doctrine est écrite en tête du fichier : **on n'affiche que ce
qui manque**, donc les 25 adresses déjà saisies ne peuvent pas être écrasées par
une saisie distraite. Deux niveaux d'adresse coexistent par conception —
`week.blocks[i].addr` prime, `sd.baustellenAdr[nom]` sert de repli.

**La matrice — PASS-JOUÉ, avec son différentiel complet.** Avant : « Entfernungs-
Matrix · **nichts zu berechnen** ». J'ai donné une vraie adresse à mon chantier
(Bahnhofstraße 1, 30159 Hannover) ; la matrice s'est réveillée :
« **0 / 23** · ≈ 0:25 ». Pendant le calcul : « **4 / 23** · ≈ 0:21 » — la
progression avance, l'estimation **décompte**, et le bouton devient « **Stopp** » :
l'opération longue s'annonce et s'interrompt. À la fin : « **23 / 23** », et le
bouton « Matrix füllen » **disparaît** — il n'y a plus rien à calculer. C'est le
cache, montré par son absence de travail.

**Et le chaînon se referme.** Avant l'adresse, l'assistant affichait
« Beste Vorschläge — … · **Baustellen-Adresse setzen für Nähe** ». Après :
« Beste Vorschläge — Nähe · verfügbar · frisch · Note · günstig », **sans
l'avertissement**. Le critère de proximité du TEST 14 est donc bien branché :
il lui manquait la donnée, exactement comme je l'avais écrit.

**Un Mitarbeiter sans adresse** : sa ligne de score affiche « Nähe zur
Baustelle — 0 », et l'écran compte « 44× OHNE STARTADRESSE » à côté du bouton
de saisie. Le cas est nommé, pas silencieux. Ce que la **Fahrgemeinschaft** en
fait n'a pas été joué.

**MON ERREUR, écrite parce qu'elle instruit.** J'ai d'abord cru tenir un défaut :
l'adresse saisie atterrissait dans le bloc 0 (vide, sans titre) au lieu du bloc 1
qui porte P-TEST13-BAU. J'ai remonté le code du panneau et du gestionnaire de
sauvegarde : `bi` est le vrai index de bloc, porté de bout en bout, et l'écriture
fait `w.blocks[+k].addr`. C'était **mon sélecteur** qui avait rempli le premier
champ de la liste — celui d'un bloc vide affiché « #1 » — au lieu de celui étiqueté
P-TEST13-BAU. Refait sur le bon champ : l'adresse atterrit dans le bloc 1. L'app
avait raison ; c'est la troisième fois de la nuit que je manque de conclure trop
vite, et la première où je vérifie AVANT d'écrire.

**⭐ L'adresse introuvable — le cas est nommé, MAIS il fait tourner la matrice
sans fin.** Adresse volontairement fausse posée sur mon chantier de test
(« Zzzqqq-Strasse 999, 00000 Nirgendwo »). Deux choses se produisent :

1. **le cas EST nommé** — un compteur « **31× UNBEKANNT** » apparaît à côté de
   « 44× OHNE STARTADRESSE ». Deux causes différentes, deux compteurs
   distincts : « pas d'adresse » n'est pas « adresse introuvable ». La clause
   du Wortlaut est donc satisfaite sur ce point ;
2. **et la matrice s'emballe** → défaut **n°174**, ci-dessous.

**Le rafraîchissement — PASS-JOUÉ au passage.** En changeant l'adresse, la
matrice est retombée de « 23 / 23 » à « **0 / 47** » : les distances calculées
depuis l'ancienne adresse ont été **périmées**, pas recyclées. C'est la règle
que le code s'était donnée (« une adresse qui change périme ses distances »),
et elle tient.

**RESTE À JOUER** : le calcul de km d'une Unterkunft vers sa Baustelle.

---

## DÉFAUT n°174 — **CLOS** · 2026-08-16 · « je ne sais pas » n'était pas compté comme une réponse

IST, mesuré en production, adresse introuvable posée sur un chantier de test.
Le remplissage de la matrice, relevé à intervalles :

| relevé | avancement | estimation | compteur « unbekannt » |
|---|---|---|---|
| départ | 0 / 47 | ≈ 0:52 | — |
| +4 s | **1 / 47** | ≈ 0:51 | 31× |
| +20 s | **1 / 47** | ≈ 0:51 | 67× |
| +30 s | **1 / 47** | ≈ 0:51 | 87× |
| +38 s | **1 / 47** | ≈ 0:51 | 95× |
| arrêt manuel | **1 / 47** | ≈ 0:51 | **110×** |

L'avancement ne bouge plus, l'estimation reste figée — et le compteur
« unbekannt » **dépasse le nombre total de trajets** : il compte des
tentatives, pas des trajets. Sans le bouton « Stopp », l'application
interrogeait le service public de géocodage **indéfiniment**.

CAUSE, famille **(ii) — une valeur que personne ne lit**, et elle s'est révélée
**plus profonde que mon premier diagnostic**. `geoTakt` compose bien une réponse
motivée quand il renonce, et son commentaire l'affirme : *« On RENONCE, et on
l'écrit : unbekannt avec son motif est une réponse. »* Mais en remontant la
chaîne j'ai trouvé que **`distanzEintrag` ne conserve que `{km, lage, quelle,
am}`** : le motif était composé avec soin puis **jeté à la porte de
l'écriture**. La valeur n'était donc pas seulement non lue — elle était
détruite avant d'atteindre le magasin. Et la file `fehlendeStrecken`, qui ne
tranchait que sur `km != null`, relisait la réponse comme une question ouverte :
la paire revenait à chaque tour, était réécrite, revenait encore.

**J'AI D'ABORD ÉCRIT UN CORRECTIF TROP LARGE, et un banc existant m'a arrêté.**
Ma première version fermait la file dès que `lage === UNBEKANNT`. La suite est
passée au rouge sur `u4-1-distanzmatrix > F7 · elle REDEMANDE ce qu'on a essayé
sans savoir`, dont le motif est écrit noir sur blanc : *« un échec réseau
ponctuel gèlerait la case pour toujours »*. Le banc avait raison. Le code
distingue en effet **deux** façons de ne pas savoir : l'échec RÉSEAU (on n'écrit
rien, on retentera) et la réponse DÉFINITIVE (le service a tranché, ou l'on a
renoncé après trois essais). Le correctif final ne ferme donc que le second,
via un `endgueltig` explicite — et F7 garde tout son sens.

CE QUE ÇA COÛTAIT — et c'est peut-être l'explication d'un fait plus large :
**une seule adresse mal saisie suffit** à faire tourner la matrice sans fin, à
marteler un service public (risque de blocage d'IP), et à afficher un
avancement figé que l'utilisateur prend pour du travail en cours. Cela pourrait
expliquer pourquoi la production n'a **aucune** adresse de chantier : qui a
essayé a vu la matrice tourner sans jamais finir, et a renoncé.

SWEEP : les lecteurs de la matrice qui décident « cette case est-elle
répondue ? ». `fehlendeStrecken` était le seul à trancher sur `km` seul ;
`geoFortschritt` compte les cases écrites (donc voit l'UNBEKANNT), et
`distanzAnzeige`/`planungsDistanz` lisent une case déjà écrite. Une seule
occurrence, corrigée à la source.

FIX, en deux endroits, parce que le défaut était en deux endroits :
1. **`distanzEintrag` laisse enfin passer** `grund` et `endgueltig` — posés
   seulement s'ils valent quelque chose, pour qu'une case ordinaire garde
   exactement la forme qu'elle avait (invariant « aller-retour sans perte ») ;
2. **`geoTakt` marque `endgueltig: true`** sur ses deux renoncements (service
   qui répond « inconnu », et abandon après trois essais), et
   **`fehlendeStrecken` ne ferme que ce qui est marqué**.

BANC n174 À DEUX ÉTAGES : **UNIT** (le défaut REJOUÉ ; un « unbekannt » SANS
renoncement écrit revient bien dans la file — F7 vérifié depuis mon propre banc ;
le motif et le renoncement SURVIVENT à l'écriture, et une case ordinaire ne
gagne aucun champ nouveau ; une case avec km reste connue ; une case absente
reste à faire). **KETTE** (le tour de calcul et la file se comprennent :
« inconnu » sort la case du premier coup ; trois échecs réseau la GARDENT dans
la file, puis le renoncement l'en sort ; ⭐ **la vraie boucle de l'écran termine
en UN tour** au lieu de tourner sans fin — c'est l'invariant qui manquait ; et
un trajet qui aboutit en sort aussi).

**RE-MESURE après déploiement** (chunk `index-YV0I_lJv.js` vérifié chargé,
version `a04570a5`), **exactement le même scénario** — même adresse fausse, même
point de départ « 0 / 47 » :

| relevé | AVANT le correctif | APRÈS |
|---|---|---|
| +4 s | 1 / 47 · 31× unbekannt | **3 / 47** · 1× |
| +8 s | 1 / 47 · 67× | **6 / 47** · 3× |
| +12 s | 1 / 47 · 87× | **10 / 47** · 5× |
| +16 s | 1 / 47 · 95× | **13 / 47** · 6× |
| +24 s | (toujours 1 / 47) | **20 / 47** · 10× |
| fin | **jamais** — arrêté à la main à 110× | **47 / 47 · 24× UNBEKANNT**, terminé seul |

Trois choses à lire dans ce tableau. L'avancement **progresse** au lieu de
rester figé. L'opération **se termine d'elle-même** — le bouton « Stopp »
disparaît. Et le compteur d'inconnus vaut **24**, c'est-à-dire exactement les
trajets vers l'adresse fausse, et il reste **inférieur au total** : il compte de
nouveau des trajets, plus des tentatives.

Adresse valide rétablie ensuite (I3). Non-régression à l'écran : n°164
(« Montag 10.08 – Sonntag 16.08.2026 ») et n°173 (« ⇥ Mo–Sa · 2 Tage ») tiennent
sur le nouveau chunk ; console 0 erreur ; profil master conservé.

Chaîne : lint EXIT=0 · vitest **435 fichiers / 7013 tests** EXIT=0 · deploy
EXIT=0 (Version a04570a5) · re-mesuré en prod.

LEÇON 55 ⭐ — **« je ne sais pas » est une réponse, et doit s'écrire comme
telle.** Ici elle était écrite — avec son motif — et le lecteur d'à côté ne
regardait qu'un champ numérique. Quand deux modules se passent un état, vérifier
qu'ils ont la même définition de « c'est réglé » : sinon l'un classe et l'autre
rouvre, indéfiniment.

LEÇON 56 — **une boucle qui recalcule sa file doit prouver qu'elle rétrécit.**
`for(;;)` avec une file recalculée à chaque tour est juste tant que chaque tour
retire au moins un élément. Ce banc le teste maintenant explicitement : un tour,
une case en moins.

LEÇON 57 ⭐ — **un correctif trop large est un défaut à son tour, et c'est un
banc existant qui me l'a dit.** Ma première version fermait la file sur
`lage === UNBEKANNT` tout court ; le banc F7 de U4.1 est passé au rouge avec son
motif écrit d'avance : « un échec réseau ponctuel gèlerait la case pour
toujours ». Deux exigences opposées coexistaient, et la bonne réponse n'était
ni l'une ni l'autre — c'était de **distinguer** ce que le code distinguait
déjà : ne pas savoir parce qu'on n'a pas pu demander, et ne pas savoir parce
qu'on a demandé et qu'on a eu la réponse.

LEÇON 58 — **une valeur peut être détruite avant d'être lue.** Le motif du
renoncement était composé, passé à l'écriture… et jeté par le constructeur
d'entrée, qui ne gardait que quatre champs. Quand une valeur « n'arrive pas »,
remonter le chemin ENTIER — l'écrivain, la porte, le magasin, le lecteur — au
lieu de soupçonner d'emblée le lecteur.

**Objets P-\* ajoutés** : l'adresse « Bahnhofstraße 1, 30159 Hannover » sur les
blocs 0 **et** 1 de `plan:week:08.03-14.03.27` (le bloc 0 est vide — trace de mon
erreur), et 23 entrées de matrice de distances calculées depuis ce chantier.

LEÇON 54 — **une opération longue se juge à ce qu'elle dit d'elle-même.** La
matrice affiche son avancement, une estimation qui décompte, et un bouton pour
l'arrêter ; puis elle retire le bouton quand il n'y a plus rien à faire. Trois
choses qu'un utilisateur ne devrait jamais avoir à deviner.

---

LEÇON 52 ⭐ — **« je ne l'ai pas vu » n'est pas « ce n'est pas là », et je l'ai
enfreint DEUX FOIS dans le même tick.** D'abord sur la pénalité du Schein,
ensuite sur les écartés : j'avais lu un extrait de 900 caractères d'un panneau
qui en fait 4000, et j'ai commencé à écrire un correctif pour une fonction qui
existait vingt lignes plus bas dans le même écran. P4 est la règle que je cite
le plus souvent, et c'est celle que je viole le plus. La parade, désormais :
avant d'ouvrir un défaut « la chose n'est pas dite », **chercher la chose par
son nom dans le texte ENTIER de l'écran** (`indexOf`), pas dans l'extrait qu'on
s'est imprimé. Un extrait est un échantillon, pas un inventaire.

LEÇON 53 — **le pire correctif est celui qui duplique une règle qui marche.**
Ma fonction `nichtVorgeschlagen()` aurait recalculé, à côté de la vraie, ce que
l'écran affichait déjà — et la doctrine U0.2 de ce dépôt existe précisément
pour interdire ça. Deux implémentations d'une même règle, c'est une correction
faite dans l'une qui manque dans l'autre, pour toujours.

---

LEÇON 48 — **un mot est une assertion, et se teste comme un calcul.**
« Durchgehend » n'est pas une décoration : il affirme qu'il n'y a pas de trou.
Quand un libellé résume plusieurs valeurs, se demander ce qu'il PROMET, puis
chercher le cas où la promesse est fausse — ici, deux jours espacés.

LEÇON 49 — **quand deux écrans montrent la même donnée, comparer ce qu'ils en
disent.** La vue Material nommait les trois jours un par un pendant que la carte
du plan les fondait en « durchgehend ». La contradiction entre deux rendus d'une
même donnée est un révélateur gratuit — il suffit de regarder les deux.

---

LEÇON 47 (outil) — **`scrollIntoView` ne sert à rien dans un conteneur qui
défile.** Le créneau visé restait à `y = -95`, puis `-293`. Ce qui a marché :
lire le rect, `window.scrollBy(0, r.y - 220)`, RE-lire le rect, et vérifier avec
`elementFromPoint` que le point visé est bien DANS l'élément avant de cliquer.

---

LEÇON 45 — **lire le POURQUOI avant de corriger une souplesse.** Le mot de
confirmation accepté en minuscules ressemblait à un relâchement ; c'était une
décision écrite, motivée par le clavier turc. Un correctif « évident » aurait
retiré une accessibilité au nom d'une sécurité imaginaire.

---

LEÇON 43 — **le correctif découvre parfois plus que la preuve qui l'a ouvert.**
J'avais UN fichier oublié comme preuve ; l'index en a montré CINQ. Après une
correction, relire le CHIFFRE et pas seulement le signe : c'est là qu'on
apprend l'ampleur réelle de ce qu'on vient de réparer.

---

Ce qui a été LU dans `app:stammdaten` (à confronter à l'écran au prochain
passage, P8 — une lecture du magasin n'est pas une preuve) : `verbrauch: 8`,
`verbrauchBus: 12`, `preis: 2`, `zielStunden: 40` ; quatre règles de Zuschlag —
Nachtzuschlag 25 % (23:00–06:00, actif), Sonntagszuschlag 50 % (actif),
Feiertagszuschlag 125 % (actif), Samstagszuschlag 20 % (**inactif**) — et neuf
jours fériés 2026. `loehne` ne porte que 4 entrées pour 70 salariés : à
comprendre, ce n'est pas encore un constat.

Objet P-* laissé : **P-TEST9-MA** (Mitarbeiter n° 70, Vahrenwalder Str. 7 ·
30165 Hannover, tél. 495119876543, né le 17.05.1990, 30 j. de congés, sans
e-mail — délibérément, pour qu'aucune invitation ne parte).

---

## DÉFAUT n°167 — **CLOS** · 2026-08-15 · « le numéro était brut »

IST, lu à l'écran dans « WER HAT NICHT BESTÄTIGT », KW 33, sur la fiche du
salarié qui avait une Schicht non confirmée (numéro réel non repris ici) :

> `href = https://wa.me/0049…`  ← le préfixe `00` est le défaut

wa.me n'accepte que le format international **sans « + » et sans « 00 »**. Cette
adresse ouvre une page d'erreur — et l'application affiche « Erinnerung
gesendet ». Le planificateur croit avoir relancé son monde.

Compté dans les Stammdaten de production : **29 salariés ont un numéro, 24
commencent par `00`**, 5 par `49`, aucun ne porte de « + ». Donc **24 relances
sur 29 partaient dans le vide** — et « Alle erinnern » ouvre un onglet par
personne, ce qui en fait 24 pages d'erreur d'un seul clic.

CAUSE, famille **(ii) — une valeur que personne ne lit.** `normTel()` vit UNE
LIGNE au-dessus de `waLink()`, dans le même fichier, et fait exactement ce
qu'il faut (`00…` → `49…`, `0…` → `49…`, retire `+` et espaces). Sur les
**cinq** appelants de `waLink`, **trois** passaient la valeur brute
(`App.jsx:4745`, `UnbestaetigtBoard.jsx:134` et `:257`) et **deux** la
normalisaient (`App.jsx:5811` et `:7084`) : la même fonction avec deux
contrats, c'est-à-dire aucun.

SWEEP : les cinq appelants relevés un par un (ci-dessus). La garde ne se pose
pas chez eux — c'est la **leçon 21**, quand plusieurs appelants font la même
faute, la faute n'est pas chez eux — mais **à la porte** par où tous passent.
`normTel` étant idempotent, les deux appelants qui faisaient déjà bien ne
changent pas de résultat. `waHref` (kontakt.js) normalisait déjà : il reste
juste, et le banc vérifie que les deux portes disent le même numéro.

DÉCISION, motif : je n'ai **pas** réécrit les 24 numéros stockés. Ce sont les
données de personnes réelles ; corriger la porte suffit, et c'est réversible
(H2 / DECIDE 3). Le mélange `00…` / `49…` dans le magasin reste donc un constat
à traiter séparément.

BANC n167 À DEUX ÉTAGES : **UNIT** (le défaut d'origine rejoué — la version
brute doit bien produire `wa.me/00…`, sinon le banc ne mesure rien ; les quatre
écritures réelles du même abonné donnent un seul et même lien ; aucune forme
réelle ne peut plus commencer par `00` ; la double normalisation ne change
rien ; sans numéro on n'invente pas de destinataire ; le message reste encodé).
**KETTE** (un extrait RÉEL de `app:stammdaten` traverse la chaîne et personne
n'y reste injoignable ; `kontakt.js` et `format.js` disent le même numéro ; les
VRAIS `App.jsx` et `UnbestaetigtBoard.jsx`, commentaires retirés, appellent bien
`waLink` avec la valeur brute — d'où la garde à la porte — et le lien d'appel
`tel:+` garde son plus, là où il en faut un).

**RE-MESURE après déploiement** (chunk `index-D79ongTX.js` vérifié à l'écran),
même écran, même semaine, même personne : le href du bouton WhatsApp est passé
de `wa.me/0049…` à **`wa.me/49…`** — plus aucun lien commençant par `00` sur la
page. Non-régression : n°164 tient (« Montag 10.08 – Sonntag 16.08.2026 », zéro
chiffre soudé), file d'attente vide, console 0 erreur, profil master conservé.

Ce qui n'est PAS prouvé, et que je n'ai pas voulu prouver : je n'ai pas cliqué
« Alle erinnern » — cela enverrait une vraie relance à une vraie personne et
ouvrirait 24 onglets. Le lien affiché est la preuve ; l'envoi ne se teste pas
sur les gens.

Chaîne : lint EXIT=0 · vitest **428 fichiers / 6948 tests** EXIT=0 · deploy
EXIT=0 (Version a7a4670b) · re-mesuré en prod.

INCIDENT DE MA PART, écrit ici parce qu'il compte : ma **première** version du
correctif citait trois vrais numéros de portable — dans le commentaire de
`format.js` et dans le banc. Le banc `stammdaten.test.js` (posé après
l'incident du 08.08, où l'annuaire entier partait dans le bundle public) les a
**refusés**, et la suite est passée au rouge. Il avait raison : ce qui compte
dans ce défaut est la FORME du numéro, jamais les chiffres. Tous remplacés par
des numéros inventés de même longueur et même préfixe. C'est la deuxième fois
de la campagne qu'un garde-fou existant m'arrête — et la première fois qu'il
me protège d'une fuite de données personnelles.

LEÇON 33 — **une fonction appelée avec deux contrats n'en a aucun.** Trois
appelants sur cinq passaient le brut, deux le propre, et rien ne le disait.
Quand une même fonction accepte les deux, elle finit par recevoir le mauvais :
la garde appartient à la porte, pas aux passants.

LEÇON 34 — **une preuve ne se cite pas avec la donnée d'une personne.** Pour
montrer qu'un lien est cassé, la forme suffit — `0049…` — et le numéro de
quelqu'un n'a rien à faire dans un dépôt, pas même en commentaire, pas même
dans un banc. Un garde-fou l'a vu avant moi.

---

LEÇON 32 — **un événement n'est pas un état.** `online` ne se produit qu'à la
TRANSITION : une application qui démarre déjà en ligne ne le voit jamais. Pour
tout travail laissé EN ATTENTE, la question n'est pas « qui le reprend quand la
condition change ? » mais « qui le reprend AU DÉMARRAGE ? ». Un écouteur
d'événement ne couvre que la moitié des vies d'une application.

---

## DÉFAUT n°175 — **CLOS** · 2026-08-16 · « le nom du chantier était envoyé au géocodeur, et il répondait »

**JOUÉ À L'ÉCRAN**, Unterkunft › `🏠 Unterkünfte`, carte `P-TEST49-Unterkunft`
(`📍 Bahnhofstr. 12, 67346 Speyer` · `🏗 T12-C`), bouton `🌍 km berechnen` :

    🌍 482.8 km

Le chiffre s'affiche avec son icône, comme un fait. Or `app:stammdaten`
`baustellenAdr` est **vide** — pas une seule adresse de chantier en production
— et `T12-C` n'en a évidemment aucune. Le seul intrant possible était donc la
chaîne « T12-C ». 482,8 km, c'est à peu près Speyer→Hannover : le service a
rendu un point pour un code de chantier, l'app en a fait une distance, et
l'a écrite. Cette distance nourrit « qui a besoin d'un lit », puis les coûts.

**CAUSE, famille (i) — une porte de trop, à l'envers.** `baustellenAdr[b] || b`
transforme « je n'ai pas l'adresse » en « prends ça à la place ». Le manque
était une information ; la devinette l'a détruite.

**PORTÉE, mesurée dans le magasin :** le carnet contient **0 adresse**. Donc
*tout* clic sur ce bouton, sans exception, produisait un chiffre inventé. Les
quatre Unterkünfte présentes sont mes objets `P-*` ; aucune donnée réelle n'a
été polluée — parce qu'aucun logement réel n'existe encore, pas parce que le
défaut s'en abstenait.

### ⚠ LA RÉCIDIVE — ce défaut avait DÉJÀ été corrigé

Commit `4b101e5` du 09.08, « Un nom de chantier n'est pas une adresse » :
`FINALTEST-BAU-002`, créé sans adresse, annonçait **−3 843,4 km · 326,7 L ·
588,04 €** d'économie. Même repli, même cause, même phrase.

Ce correctif n'a touché que `fahrgemeinschaft/logic.js` et son banc. Il tenait
sur une promesse écrite dans son propre commentaire : « sans adresse, `dist`
rend `null` partout ». Son banc a mis cette promesse dans un `dist` de test
décrit comme « un géocodeur honnête ».

**L'appelant ne l'a jamais tenue.** `FgVorschlaege.jsx` géocodait
`baustellenAdr[gewaehlt] || gewaehlt` — le NOM — rangeait le faux point dans
`koords`, et son `dist` rendait alors un vrai nombre. Les 588 € étaient
ré-atteignables ce soir, par le même chemin, dans le module réputé réparé.

### Le correctif — un seul point de passage, quatre portes fermées

`src/lib/baustellen-adresse.js` : `baustellenAdresse(buch, baustelle)` rend
l'adresse **enregistrée**, ou `""` — jamais le nom. `""` est une réponse que
l'aval sait déjà traiter (`maBedarfStufe` → « pruefen », `fgAnalyse` → économie
nulle, la matrice → « OHNE STARTADRESSE »).

| porte | fichier | avant |
|---|---|---|
| bouton `km berechnen` | `UnterkunftHaeuser.jsx` | `baustellenAdr[b] \|\| b` |
| besoin en lits | `UnterkunftZuordnungen.jsx` | `baustellenAdr[b] \|\| b` |
| géocodage de fond | `FgVorschlaege.jsx` | `baustellenAdr[g] \|\| g` |
| analyse FG | `FgVorschlaege.jsx` | `baustellenAdr[g] \|\| g` |

Le bouton refuse désormais **avant** d'appeler le service, avec son motif :
`Für diese Baustelle ist keine Adresse hinterlegt` (+ ses 5 traductions, I6).

**HONNÊTETÉ sur une des quatre portes.** Dans `UnterkunftZuordnungen`, le repli
ne mentait pas : `naehe` est purement textuelle — un code postal, sinon une
ville — et « T12-C » n'a ni l'un ni l'autre, donc elle rendait déjà « pruefen ».
Fermer cette porte est une **prévention**, pas une réparation. Le banc le dit
en toutes lettres, et mesure le vrai risque : il suffit que le nom contienne
cinq chiffres (`Baustelle 60311 Nord`) pour que `naehe` y lise un code postal
et **tranche** la question — sur un nom, pas sur une adresse.

**Banc à deux étages** `n175-der-name-war-kein-ort.test.js`, 15 mesures.
**UNIT** : le point unique ; `""` pour un carnet vide, une valeur non-texte,
trois espaces ; les quatre portes vérifiées **dans le source** (le repli était
recopié d'un fichier à l'autre — c'est ainsi qu'il a survécu à sa propre
réparation) ; et le refus du bouton prouvé **antérieur** à l'appel géocodeur.
**KETTE** : on ne simule que l'entrée-sortie — un géocodeur **généreux** qui
répond à tout, y compris « T12-C », comme le vrai (le repli Photon n'a même pas
de filtre pays). ⑦ rejoue le défaut : le faux point entre dans `koords`, `dist`
rend un nombre, l'économie apparaît. ⑧ prouve la fermeture : le nom n'entre
plus dans le cache, `dist` rend `null`, aucun km ni euro inventé. ⑨ on groupe
quand même — se taire n'est pas se retirer. ⑩ l'adresse revient, l'économie
aussi.

**RE-MESURE après déploiement** (chunk `index-DTTJBbeu.js` vérifié à l'écran,
session conservée) : **même carte, même bouton, même geste** — le toast rouge
affiche `Für diese Baustelle ist keine Adresse hinterlegt`, et **rien n'est
écrit**. Le `482.8` visible sur la carte est la valeur persistée d'avant le
correctif (voir réserve).

Chaîne : lint EXIT=0 · vitest **436 fichiers / 7028 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `db8ce417`) · re-mesuré en prod.

**RÉSERVE ÉCRITE :** je n'ai pas pu effacer le `482.8` faux. Aucun écran ne
permet de corriger ce champ sur un logement existant — c'est le **défaut
n°176**, ouvert ci-dessous. La valeur part au nettoyage final des `P-*`.

LEÇON 59 — **un correctif qui repose sur une promesse doit la faire tenir par
qui la doit.** Le 09.08, la logique a été réparée en supposant que l'appelant
ne lui fournirait pas de faux repère. Personne n'a écrit cette obligation là où
elle s'exécute, et l'appelant l'a violée pendant sept jours. Une garantie qui
vit dans un commentaire n'est pas une garantie : ou elle est dans le chemin,
ou elle n'existe pas.

LEÇON 60 — **un banc qui simule l'honnêteté du voisin ne prouve rien du
voisin.** Le `dist` de test du 09.08 était décrit comme « un géocodeur
honnête » — et c'est exactement l'hypothèse qu'il fallait mettre en doute. Un
étage KETTE ne doit simuler que l'ENTRÉE-SORTIE, et la simuler **généreuse** :
un service réel répond presque toujours quelque chose. La question n'est jamais
« que fait mon code si le monde est propre », mais « que fait-il quand le monde
répond n'importe quoi avec aplomb ».

LEÇON 61 — **corriger un module ne corrige pas une famille.** Le repli fautif
était copié en quatre endroits, dans deux modules. Le balayage de famille exigé
par le contrat n'est pas une formalité : ici il a trouvé une récidive vieille
d'une semaine, dans le module que je croyais réparé.

---

## DÉFAUT n°176 — **CLOS** · 2026-08-16 · « un logement ne se corrigeait jamais »

**JOUÉ À L'ÉCRAN**, Unterkunft › `🏠 Unterkünfte`, carte `P-TEST49-Unterkunft`.
Tous les champs saisissables de la carte, relevés dans le DOM :

    inputs  : [date 2027-02-01] [date 2027-03-31] [select Aktiv]
    boutons : + einquartieren · 💶 Zahlung erfassen · 🌍 km berechnen · 🗑 Löschen

Deux dates d'occupation et un statut. **Adresse, Baustelle, km, Plätze,
€/Monat, contrat, contact, propriétaire, remarques : aucun champ.** Saisis une
fois à la création, faux pour toujours.

**CAUSE, famille (iii) — le déclencheur manquant.** La porte existait, et
complète : `unterkunftRepository.aendern(id, patch, akteur)` accepte n'importe
quel champ, revalide le résultat (`unterkunftFehler`), préserve `belegungen` et
`zahlungen`, et journalise « geaendert » avec la liste des champs. Balayage :
**deux** appelants dans toute l'app — `entfernungKm` (le bouton km) et `status`
(le select). Onze champs n'avaient aucun appelant.

**LE DÉPÔT LE SAVAIT.** Vingt lignes au-dessus, le commentaire du n°100 :
« la pastille lisait `u.kostenMonat` — un champ que plus aucun écran ne peut
renseigner après la création ». On avait soigné le symptôme — lire le loyer
dans le contrat — et laissé la cause. C'est la **deuxième récidive de la
soirée**, après celle du n°175, et le même motif exactement.

**CE QUE ÇA COÛTAIT :** une faute de frappe dans une adresse rendait le
logement faux à vie, et avec lui la distance (n°175), le besoin en lits, le
coût par tête. La seule issue était `🗑 Löschen` puis recréer — et le dialogue
de suppression dit lui-même ce qui part : « Zuordnungen dieser Unterkunft gehen
mit ». Corriger une virgule coûtait l'historique.

### Le correctif — un seul jeu de champs pour les deux gestes

`UkFelder` porte les douze champs ; la création et la correction l'utilisent
tous les deux. C'est la garantie anti-récidive : un champ ajouté demain à la
création apparaît **automatiquement** dans la correction. Deux grilles recopiées
auraient re-divergé au premier ajout — c'est précisément ainsi que le repli du
n°175 a survécu à sa propre réparation.

`aenderungSpeichern` compare champ à champ, nombres comme nombres, et n'envoie
que ce qui a **vraiment** changé : une trace qui dit tout ne dit plus rien.

**Banc à deux étages** `n176-was-man-eingibt-muss-man-korrigieren-koennen.test.js`,
9 mesures. **UNIT** : le bouton existe et enregistre ; **exactement deux**
`<UkFelder>` — une pour créer, une pour corriger — et les douze champs présents
dans le jeu partagé ; le pré-remplissage n'emporte jamais les occupations ; le
formulaire ne s'ouvre que sur une carte. **KETTE**, avec le VRAI repository sur
magasin mémoire : l'adresse se corrige et l'occupation reste ; le Verlauf ne
nomme que le champ touché ; une correction invalide est refusée **et n'écrit
rien** (nom vide, places négatives) ; la règle de l'écran rejouée (« 4 » saisi
n'est pas un changement de 4) ; et le champ que le n°100 déclarait
inatteignable est atteint.

**RE-MESURE après déploiement** (chunk `index-BBssro6l.js`, session conservée) :
`✏️ Ändern` est sur chaque carte, les douze champs s'ouvrent pré-remplis, et
j'ai corrigé **le 482,8 faux du n°175** — le seul chemin qui existait pour
l'effacer.

    toast   : « Unterkunft geändert ✓ · 1 Feld(er) »
    carte   : le chip « 🌍 482.8 km » a DISPARU
    magasin : entfernungKm 0 · adresse intacte · belegungen 1 · zahlungen 1
    Verlauf : 06:28:08 felder ["entfernungKm"]   ← le km inventé (n°175)
              06:52:04 felder ["entfernungKm"]   ← sa correction (n°176)

La réserve écrite du n°175 est donc **levée** : la valeur fausse est effacée.

Chaîne : lint EXIT=0 · vitest **437 fichiers / 7037 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `17369657`) · re-mesuré en prod.

LEÇON 62 — **ce qu'on peut saisir, on doit pouvoir le corriger.** Un formulaire
de création sans formulaire de correction fabrique des données définitives à
partir de gestes faillibles. La question à poser à chaque écran de saisie n'est
pas « peut-on l'enregistrer ? » mais « et si on s'est trompé ? ».

LEÇON 63 — **soigner le symptôme laisse la cause écrite dans le code.** Le
n°100 avait constaté noir sur blanc « un champ que plus aucun écran ne peut
renseigner après la création », et avait contourné en lisant le contrat. Le
constat est resté en commentaire pendant que le trou restait ouvert pour onze
autres champs. Quand un correctif oblige à écrire une phrase pareille, c'est
que la vraie réparation est ailleurs.

LEÇON 64 — **une grille recopiée diverge ; une grille partagée tient.** Deux
défauts ce soir viennent d'un même bout de logique dupliqué à la main (le repli
du n°175 en quatre exemplaires, les champs du n°176 en un seul). La correction
qui dure n'est pas celle qui répare les copies, c'est celle qui supprime la
copie.

---

## DÉFAUT n°177 — **CLOS** · 2026-08-16 · « une Schicht annulée contraignait encore »

**TEST 16**, premier cas provoqué. Relevé du magasin pour `T4-MA-STORNO`, KW 33 :

    Mo 10.08  22:00-06:00  T6-BAU-AUSFALL   · Ausfallschicht unbezahlt
    Di 11.08  08:00-16:00  T4-BAU-STORNO    · Storniert
    Sa 15.08  22:00-06:00  T8-BAU-KASKADE   · Storniert
    So 16.08  08:00-16:00  T10-BAU-CONFIRM  · (offen)

**JOUÉ À L'ÉCRAN**, éditeur de la Schicht du dimanche :

    T4-MA-STORNO   Σ 7:30 H/W   ⚠ <11H RUHE
    ⚠ HINWEISE (1)
       T4-MA-STORNO · <11H RUHE → Schicht kürzen oder Person tauschen

La seule paire de sa semaine sous onze heures est **Sa 22:00→06:00 puis So
08:00** — deux heures. Et cette nuit-là est **STORNIERT** : elle n'a pas eu
lieu. L'avertissement de sécurité portait sur du travail qui n'existe pas.
(Mo 06:00 → Di 08:00 fait 26 h ; aucune autre paire n'approche onze.)

**CAUSE, famille (ii) — une valeur que personne ne lit.** `weekEinsaetze` ne
filtre rien : chaque Einsatz porte son `status` et son `wirk`, et le tri
appartient au LECTEUR. `ruheVerstoesse` (woche.js) triait, et le disait :
« Storniert / Ausfall unbezahlt / Ausfall offen zählen nirgends ». `arbzgMap`
(planungsAssistent.js), qui calcule la **même loi** pour l'écran de saisie, ne
lisait pas le statut du tout — `e.name && e.von && e.bis`.

Deux implémentations de l'ArbZG, deux réponses différentes sur les mêmes
données. Celle que le planificateur voit était la fausse.

**CE QUE ÇA COÛTAIT :** un faux avertissement de sécurité est pire qu'un
avertissement absent — il apprend à passer outre. L'app le sait et l'écrit
ailleurs : une confirmation redemandée pour rien « apprend au Mitarbeiter à
cliquer sans lire ». Ici, c'est la vigilance ArbZG qu'on usait.

**BALAYAGE — la même omission, deuxième exemplaire.** `freieKandidaten`, même
fichier : `busy` retenait tout Einsatz du jour, statut compris. Or `busy`
n'affiche pas un motif, il **retire le nom de la liste** (`frei = alle.filter(n
=> !busy.has(n) …)`). Quelqu'un dont la seule Schicht du jour était annulée
**disparaissait** des propositions — libre, disponible, invisible. C'est
exactement le danger que le n°155 avait nommé : « le danger n'est pas de
proposer un non-qualifié, c'est d'effacer un qualifié, en silence ».

### Le correctif — la règle à un seul endroit

`woche.js` exporte désormais `geplanteSchicht(e)`, qui dit la règle une fois :
compte ce qui compte, **plus ce qui n'est pas encore confirmé** — « le repos
entre deux gardes se juge sur le plan, pas sur la paie ». Les quatre lecteurs
qui la ré-écrivaient à la main passent par elle, et les deux qui l'ignoraient
l'appellent enfin.

**Banc à deux étages** `n177-eine-abgesagte-schicht-bindet-nicht.test.js`, 13
mesures. **UNIT** : la règle seule, y compris la moitié qu'il ne fallait pas
perdre (non confirmée = toujours contraignante) et les entrées mal formées.
**KETTE**, sur une vraie semaine construite avec `emptyBlock` : ⑤ rejoue le
défaut ; ⑥ la nuit STORNIERT ne produit plus rien ; ⑦ **la même nuit réelle le
produit toujours** — on n'a rien éteint ; ⑧ l'Ausfallschicht non plus ; ⑨ ⭐ les
deux lecteurs de l'ArbZG sont confrontés sur les trois statuts et doivent
**s'accorder** ; ⑩ le compteur « >10h » se tait aussi sur une journée annulée
de 14 h, et parle sur une vraie ; ⑪–⑬ l'assistant ne raye plus une personne
libre, mais raye toujours celle qui travaille.

**RE-MESURE après déploiement** (chunk `index-fp-4cm2l.js`, session conservée),
**même semaine, même Schicht, même éditeur** :

    AVANT : Σ 7:30 H/W  ⚠ <11H RUHE   ·  ⚠ HINWEISE (1)  ·  ❓ DATENLAGE (2)
    APRÈS : Σ 7:30 H/W                ·  (plus de bloc)   ·  ❓ DATENLAGE (2)

Le faux s'est tu ; le reste est intact. Sur la grille, la carte du dimanche a
perdu son ⚠ et la nuit du samedi affiche toujours `• STORNIERT`.

Chaîne : lint EXIT=0 · vitest **438 fichiers / 7050 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `03d87497`) · re-mesuré en prod.

LEÇON 65 — **deux implémentations d'une même loi finissent par diverger, et
c'est celle que l'utilisateur voit qui se trompe.** Le radar de repos et la
pastille de saisie calculaient l'ArbZG chacun de son côté. L'un triait, l'autre
non. Quand une règle a deux lecteurs, la question n'est pas « lequel est
correct ? » mais « pourquoi y en a-t-il deux ? ».

LEÇON 66 — **un faux avertissement coûte la crédibilité de tous les autres.**
Il n'existe pas d'alerte « sans conséquence » : celle qui crie pour rien apprend
à ignorer celle qui crie pour de bon. Une alerte de sécurité inexacte n'est pas
une gêne, c'est une panne.

LEÇON 67 — **« occupé » n'est pas un affichage, c'est un filtre.** Croire que
`busy` posait un motif visible m'a presque fait sous-estimer le défaut : il
retirait le nom. Avant de juger la gravité d'une condition, il faut savoir si
elle décore ou si elle exclut.

---

## DÉFAUT n°178 — **CLOS** · 2026-08-16 · « le panneau comptait des lignes, pas des problèmes »

**TEST 16**, cas « deux Schichten pour la même personne au même moment ».
Provoqué à l'écran, KW 33, Schicht du dimanche `T10-BAU-CONFIRM` : j'ai ajouté
`T4-MA-STORNO` une **seconde** fois — le cas métier que la maison assume, elle
lui consacre une pastille.

**Ce qui a bien répondu, pendant la frappe** — donc le cas est bien signalé au
moment de la saisie, comme le TEST l'exige :

    T4-MA-STORNO   Σ 15:00 H/W   DOPPEL: 2×   ⚠ >10H

La charge hebdomadaire est passée de `Σ 7:30` à `Σ 15:00` instantanément, le
doublon est nommé, et l'ArbZG §3 (« plus de dix heures le même jour ») apparaît.

**Ce qui a mal répondu** — le panneau du dessous :

    ⚠ HINWEISE (2)
       T4-MA-STORNO >10H → Schicht kürzen … >10H → Schicht kürzen …
    ❓ DATENLAGE (3)
       T4-MA-STORNO KEINE STARTADRESSE … KEINE STARTADRESSE …

Un seul problème, compté deux fois, écrit deux fois de suite.

**CAUSE, famille (ii) — une valeur que personne ne lit.** `arbzgMap` prend soin
de ne pas se répéter (`if (!out[k].includes(w))`) : l'unicité est établie à la
source, **par personne et par jour**. `befund` ne la lisait pas — il parcourt
les POSTES, et ré-émettait par poste ce qui vaut par personne. L'app sait
pourtant faire : l'agrégat des Befunde dédoublonne par code.

Même famille que le n°171 (« belegt n'était pas un total ») : un compteur qui
n'est pas le total de ce qu'il annonce. Et même conséquence que le n°177,
mesuré une heure plus tôt — un écran qui exagère se fait ignorer. Le n°177
inventait un avertissement ; celui-ci gonfle ceux qui existent.

**Le correctif :** un constat est identifié par ce qu'il DIT et sur QUI — même
niveau, même code, même personne, même texte. Le reste est conservé.

**Banc à deux étages** `n178-ein-problem-zaehlt-einmal.test.js`, 10 mesures.
**UNIT** : la même personne deux fois → un avertissement ; le défaut rejoué ;
et surtout les deux invariants qu'un dédoublonnage trop large aurait cassés —
**deux personnes** avec le même problème restent deux constats, **une personne**
avec deux problèmes distincts garde les deux. La Datenlage se dédoublonne
aussi ; chaque item survivant garde motif ET réparation. **KETTE** : le cas
d'écran rejoué, compteurs compris ; et ⑧ ⭐ **dédoublonner n'autorise rien de
nouveau** — un interdit répété reste un interdit, `erlaubt` ne bouge pas.

**RE-MESURE après déploiement** (chunk `index-CDbKLeEj.js`, session conservée),
**même Schicht, même double planification** :

    AVANT : ⚠ HINWEISE (2) · phrase ×2   ❓ DATENLAGE (3) · phrase ×2
    APRÈS : ⚠ HINWEISE (1) · phrase ×1   ❓ DATENLAGE (2) · phrase ×1

Les pastilles de ligne sont intactes — `Σ 15:00 H/W`, `DOPPEL: 2×`, `⚠ >10H` sur
les deux lignes — et c'est correct : elles décrivent chaque ligne, pas le fait.

**TERRAIN RENDU COMME TROUVÉ (I3)** : la seconde ligne a été retirée. Vérifié
dans le magasin — le dimanche ne porte plus que `T4-MA-STORNO` et
`Daniel Hebinger` — et à l'écran, les pastilles sont revenues à `Σ 7:30 H/W`
sans `DOPPEL` ni `>10H`.

Chaîne : lint EXIT=0 · vitest **439 fichiers / 7060 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `42b27e28`) · re-mesuré en prod.

LEÇON 68 — **un fait qui vaut par personne ne se compte pas par ligne.** La
boucle du Befund parcourt des postes ; le constat, lui, porte sur quelqu'un.
Chaque fois qu'un code itère sur une liste pour produire des messages, il faut
demander : de quoi ce message parle-t-il vraiment — de l'élément parcouru, ou
d'une entité qui peut y apparaître plusieurs fois ?

LEÇON 69 — **le dédoublonnage se juge sur ce qu'il ne fusionne PAS.** Fusionner
par personne aurait effacé un vrai second avertissement ; fusionner par code
aurait effacé la deuxième personne. Les trois quarts de ce banc protègent ce
qui doit RESTER distinct — c'est là qu'un correctif de ce genre se casse.

---

## DÉFAUT n°179 — **CLOS** · 2026-08-16 · « la pastille de repos suivait la personne, pas le jour »

**TEST 16**, cas « repos insuffisant entre deux Schichten », provoqué pour de
bon. Chantier `P-TEST16-RUHE` créé dans KW 33, `T4-MA-STORNO` posé
**jeudi 22:00-06:00** puis **vendredi 07:00-15:00** — une heure de repos.

**Ce qui a bien répondu, pendant la frappe :**

    T4-MA-STORNO   Σ 22:30 H/W   ⏱ 1.0 H
    ⚠ HINWEISE (1)
       T4-MA-STORNO · <11H RUHE → Schicht kürzen oder Person tauschen

Le cas est signalé au moment de la saisie, avec l'écart chiffré et le remède.
Et le compteur dit **(1)** — la correction du n°178 tient sur un cas neuf.
C'est aussi la preuve à l'écran que le n°177 n'a **pas** éteint les vrais
avertissements : la même heure qui se taisait sur une nuit annulée parle sur
une nuit réelle.

**Ce qui a mal répondu.** En ouvrant la Schicht du **DIMANCHE**
(`T10-BAU-CONFIRM`, 08:00-16:00, précédée du vendredi 15:00 — **quarante et
une heures** de repos) :

    T4-MA-STORNO   Σ 22:30 H/W   ⏱ 1.0 H      ← la même pastille
    (aucun bloc HINWEISE)                      ← le panneau, lui, se tait

La pastille annonçait « une heure de repos » sur un jour qui en avait
quarante et une.

**CAUSE, famille (ii) — une valeur que personne ne lit.** `ruheVerstoesse`
rend `{name, gap, vonE, zuE}` : les deux Schichten de la paire sont nommées,
chacune avec sa semaine et son jour. L'agrégation les jetait pour ne garder que
le **nom** — et la fonction est appelée **sans bornes de dates**, donc sur
toutes les semaines de la base. Une violation de février 2027 marquait les
lignes d'août 2026.

Même geste que le n°178, une heure plus tôt : une information fine à la source,
aplatie par son consommateur. Là on comptait des lignes au lieu de problèmes ;
ici on perdait le jour.

**Le correctif :** la pastille est indexée `nom|semaine|jour`, et marque **les
deux bouts de la paire** — celle qui finit trop tard et celle qui commence trop
tôt, parce que le planificateur peut agir sur l'une ou sur l'autre et que
« Schicht kürzen oder Person tauschen » vaut pour les deux. Mais seulement
celles-là.

**Banc à deux étages** `n179-die-ruhe-plakette-folgte-der-person.test.js`, 8
mesures. **UNIT** : le radar désigne bien ses deux Schichten avec semaine et
jour — c'est exactement ce qu'on jetait. **KETTE**, sur la vraie semaine
construite avec `emptyBlock` : ③ rejoue le défaut (l'ancienne clé marquait tous
les jours) ; ④ jeudi et vendredi portent la pastille ; ⑤ ⭐ le dimanche ne la
porte plus ; ⑥ ni les jours non travaillés ; ⑦ ⭐ **une violation dans une autre
semaine ne marque plus celle-ci**, sans effacer la sienne ; ⑧ une personne sans
conflit n'a plus rien nulle part.

**RE-MESURE après déploiement** (chunk `index-DG_woTeQ.js`, session conservée),
**même Schicht du dimanche, même éditeur** :

    AVANT : Σ 22:30 H/W   ⏱ 1.0 H
    APRÈS : Σ 22:30 H/W

Le compteur de semaine affiche toujours « **1 × <11h Ruhe** » — un conflit dans
la semaine, ce qui est exact : la paire jeudi/vendredi est intacte.

Chaîne : lint EXIT=0 · vitest **440 fichiers / 7068 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `32f09947`) · re-mesuré en prod.

**P-* EN COURS** : le chantier `P-TEST16-RUHE` (KW 33, jeudi + vendredi) reste
en place pour les deux derniers cas du TEST 16 ; il part au nettoyage.

LEÇON 70 — **trois avertissements faux en une soirée, trois causes différentes,
un seul effet.** Le n°177 en inventait un (nuit annulée), le n°178 le doublait,
le n°179 l'affichait partout. Aucun n'était une faute de calcul : la règle était
juste à chaque fois, et c'est son ADRESSAGE qui était faux — quel fait, pour
qui, quel jour. Quand on vérifie une alerte, calculer juste ne suffit pas ; il
faut demander « et elle s'affiche OÙ ? ».

LEÇON 71 — **un agrégat sans borne finit par tout mélanger.** `ruheVerstoesse(data)`
sans dates balaye toute la base, et personne ne s'en souciait tant que la clé
était le nom. La question à poser devant toute agrégation : de quoi la clé
a-t-elle besoin pour désigner UN fait — et qu'est-ce qu'on jette en la
choisissant plus courte ?

---

## TEST 16 — AUSLASTUNG, ARBZG ET CONFLITS · état après la première passe

Le TEST demande de **provoquer volontairement** cinq situations et de vérifier
que chacune est « signalée **au moment de la saisie** — pas seulement dans un
écran de contrôle qu'il faut penser à ouvrir ».

| cas | provoqué | ce que l'écran a répondu PENDANT la saisie |
|---|---|---|
| deux Schichten au même moment | ✅ | `DOPPEL: 2×` sur les deux lignes, `Σ` recalculé aussitôt |
| repos insuffisant | ✅ | `⏱ 1.0 H` sur les deux jours, `<11H RUHE → Schicht kürzen oder Person tauschen` |
| planifié pendant sa maladie | ✅ | **écriture refusée** + `⛔ T14-MA-C kann nicht eingeplant werden — Krank · 17.08.26 – 21.08.26` |
| document invalide | ❌ | **impossible à jouer** — voir la réserve |
| surcharge d'heures | ✅ | `Σ 22:30 H/W`, et `⚠ >10H` dès que la journée dépasse dix heures |

Quatre cas sur cinq sont signalés à la saisie, sur la ligne même, avec le motif
et le remède. Le cas « maladie » va plus loin que demandé : il **refuse**
l'écriture et dit pourquoi, nommément et avec les dates.

**Ce que la première passe a coûté en défauts : trois.** `n°177` (une nuit
annulée créait un avertissement), `n°178` (un problème compté deux fois),
`n°179` (la pastille collée à la personne et non au jour). Tous les trois sont
des défauts d'**adressage** : la règle était juste, elle parlait au mauvais
endroit.

### RÉSERVE ÉCRITE — le cas « document invalide » n'est pas jouable en l'état

`state:qualis` est un tableau **vide** en production : aucune qualification,
aucun certificat n'est enregistré pour qui que ce soit. `expiredCerts` n'a donc
rien à trouver, et le cas ne peut pas être provoqué sur les données réelles.

Ce n'est pas un défaut du contrôle — c'est un **constat sur les données**, et il
mérite d'être posé devant Wilfrid : l'app filtre les candidats sur les titres
(`qualifikationFuer`) et refuse de proposer un non-titulaire… sauf que le
fichier étant muet, la garde prévue s'applique — « si PERSONNE n'a le titre
enregistré, on garde tout le monde » — et **le filtre par qualification ne
s'exerce donc nulle part aujourd'hui**. Le garde-fou est le bon ; c'est le
fichier qui manque.

Le cas sera joué en fabriquant une qualification `P-*` expirée, puis effacée.

### Terrain rendu (I3/I4)

* `P-TEST16-RUHE` (KW 33, jeudi + vendredi) : **supprimé**, dialogue « LÖSCHEN »
  compris. Vérifié dans le magasin — la semaine ne porte plus que ses quatre
  chantiers d'origine, et le dimanche ses deux personnes.
* La seconde ligne `T4-MA-STORNO` du dimanche (n°178) : retirée.
* `T18-BAU-KRANK` (KW 34) : mardi rétabli à `08:00-16:00`, samedi vidé du nom
  que j'y avais mis, champ `Ansprechpartner` vidé, nom de contrôle retiré.
* **INCERTITUDE ASSUMÉE** : ce bloc porte un titre « Mo » sans horaire. Il
  apparaît dans ma première mesure — laquelle suivait déjà un clic de ma part.
  Je ne peux donc pas établir s'il préexistait ; je ne l'ai pas retiré, parce
  qu'effacer une donnée dont on ignore l'origine est pire que la laisser. À
  vérifier par Wilfrid.

LEÇON 72 — **quatre fois ce soir, re-mesurer m'a évité d'écrire un faux
défaut.** Le km de Speyer (fallback ou vrai calcul ?), le `naehe` textuel qui
rendait déjà « pruefen », le samedi hors période de maladie, et le toast de
refus que ma première lecture avait manqué parce qu'il avait déjà disparu.
Chaque fois, la tentation était d'écrire « rien ne se passe » — et chaque fois,
quelque chose se passait. « Je ne l'ai pas vu » n'est toujours pas « ce n'est
pas là ».

### TEST 16 · cas « document invalide » — CONSTAT, pas défaut

L'écran `Dokumente & Scheine` affiche, l'un sous l'autre :

    🚫 WER IST NICHT PLANBAR (0)
       « Alle Mitarbeiter sind planbar — kein Voraussetzungs-Dokument abgelaufen. »
    ⌛ LÄUFT DEMNÄCHST AB (1)
       🔒 Bahnarzt-Untersuchung   ABGELAUFEN · 412 TAGE ÜBERFÄLLIG
          T14-MA-B · bis 30.06.25

J'ai cru tenir une contradiction : une visite médicale ferroviaire périmée
depuis plus d'un an, et zéro personne non planifiable. **Vérifié avant
d'écrire** — le type porte :

    { name: "Bahnarzt-Untersuchung", kategorie: "medizinisch",
      voraussetzungFuerFunktionen: [],   ← condition de RIEN
      pflicht: false }

L'app dit donc **vrai** : ce document n'est condition d'aucune fonction, donc
son expiration n'empêche personne de travailler. Le cadenas 🔒 marque la
donnée médicale protégée, pas une condition. **Cinquième faux défaut évité
ce soir par une vérification.**

**Mais le constat, lui, tient, et il est pour Wilfrid.** Deux mécanismes de
sécurité sont câblés et inertes, faute de données :

1. `state:qualis` est **vide** — aucun Schein enregistré. Le filtre par
   qualification (`qualifikationFuer`) ne s'exerce donc nulle part : la garde
   « si personne n'a le titre enregistré, on garde tout le monde » s'applique
   à tout le monde.
2. **aucun** type de document n'a de `voraussetzungFuerFunktionen`. La garde
   « nicht planbar » ne peut donc jamais se déclencher, quelle que soit la
   date d'expiration.

Autrement dit : l'app sait refuser quelqu'un dont le titre a expiré, et elle
ne le fera jamais tant que personne n'aura dit *quel titre* est exigé *pour
quelle fonction*. Ce n'est pas un bug à corriger — c'est un paramétrage à
faire, et il vaut mieux le savoir avant de compter dessus.

Le cas sera joué en posant `voraussetzungFuerFunktionen` sur un type, avec une
personne `P-*`, puis en remettant le paramètre tel qu'il était.

### PISTE ÉTABLIE — défaut n°180 probable : « la liste des échéances alarme sur un document déjà remplacé »

Trouvé en cherchant à jouer le cas « document invalide ». Écran
`Dokumente & Scheine`, bloc `⌛ LÄUFT DEMNÄCHST AB (1)` :

    🔒 Bahnarzt-Untersuchung   ABGELAUFEN · 412 TAGE ÜBERFÄLLIG
       T14-MA-B · bis 30.06.25

**Mesuré dans `state:verwaltung.maDokumente`** — `T14-MA-B` (id `3r9br6e`) a
**deux** documents de ce type, aucun supprimé :

| délivré | expire | contrôlé |
|---|---|---|
| 2024-01-15 | **2025-06-30** | non |
| 2026-08-01 | **2028-08-01** | **oui** (`pruefung.status: geprueft`, par Wilfrid le 14.08) |

Le renouvellement existe, il est valide deux ans encore, et il a été contrôlé.
L'écran alarme pourtant sur le périmé, en permanence, avec un compteur de jours
qui grandit tout seul. C'est le **quatrième** avertissement faux de la soirée,
et la même conséquence à chaque fois : une alerte qui crie pour rien apprend à
ignorer celles qui crient pour de bon.

À vérifier au prochain tick : la liste doit-elle retenir, par (personne, type),
le document **le plus récent** — ou bien ne se taire que si un renouvellement
valide couvre aujourd'hui ? La seconde règle est la plus sûre : elle ne masque
pas un trou de couverture entre deux documents.

Ce que ce constat NE dit pas : `WER IST NICHT PLANBAR (0)` est **correct** —
personne n'est bloqué, puisque le document courant est valable. Le blocage et
la liste d'échéances ne lisent donc pas la même chose, et c'est la liste qui
se trompe.

**Manipulation faite et défaite (I3)** : pour tenter de jouer le cas, j'ai coché
`Pflicht` sur le type `Bahnarzt-Untersuchung`, puis je l'ai **décoché et
enregistré**. Vérifié dans le magasin : `pflicht: false`, et **aucun** type
n'est obligatoire — l'état trouvé.

---

## DÉFAUT n°180 — **CLOS** · 2026-08-16 · « la liste d'échéances alarmait sur un document déjà remplacé »

**JOUÉ À L'ÉCRAN**, `Dokumente & Scheine` — les deux blocs se contredisaient :

    🚫 WER IST NICHT PLANBAR (0)   « kein Voraussetzungs-Dokument abgelaufen »
    ⌛ LÄUFT DEMNÄCHST AB (1)
       🔒 Bahnarzt-Untersuchung  ABGELAUFEN · 412 TAGE ÜBERFÄLLIG
          T14-MA-B · bis 30.06.25

Relevé dans `state:verwaltung.maDokumente` — `T14-MA-B` (`3r9br6e`) a **deux**
exemplaires de ce type, aucun supprimé :

| délivré | expire | contrôlé |
|---|---|---|
| 2024-01-15 | 2025-06-30 | non |
| 2026-08-01 | **2028-08-01** | **oui**, le 14.08 |

Le renouvellement existe, couvre deux ans encore, et a été contrôlé. C'est le
périmé qu'on affichait — en permanence, avec un compteur de jours qui grandit
tout seul.

**CAUSE, famille (ii) — une valeur que personne ne lit.** Le renouvellement est
écrit dans le dossier ; ce lecteur-ci ne le regardait pas.

**ET LA MAISON AVAIT DÉJÀ TRANCHÉ.** `maPlanbar`, dans le **même fichier**,
vingt lignes plus haut, porte depuis le 24.07 :

> « on jugeait DOCUMENT PAR DOCUMENT, si bien qu'un renouvellement ne
> débloquait pas — l'ancien exemplaire périmé restait au dossier et continuait
> de bloquer. […] On juge donc PAR TYPE : ce qui compte est de posséder un
> exemplaire ENCORE VALABLE, **l'historique n'a pas à punir**. »

Sa voisine de fichier n'a jamais reçu la correction. **Troisième fois de la
soirée** qu'un correctif ne franchit pas la porte du fichier voisin — n°175
(quatre replis identiques, dont un dans le module réputé réparé), n°176 (le
n°100 avait constaté sans corriger la cause), et celui-ci.

**Le correctif :** par (personne, type), on retient l'exemplaire dont la
couverture va le **plus loin**. **On ne masque rien** : s'il est expiré ou dans
la fenêtre J-30/J-7, l'alarme reste — un vrai trou de couverture reste visible.

**Banc à deux étages** `n180-die-erneuerung-zaehlte-nicht.test.js`, 11 mesures.
**UNIT** : le défaut rejoué ; la liste se tait avec le renouvellement ; ③ ⭐ elle
alarme toujours **sans** lui ; ④ ⭐ **deux exemplaires tous deux périmés gardent
l'alarme**, et c'est le plus récent qui parle ; ⑤ un renouvellement en fenêtre
d'alerte reste annoncé ; ⑥ deux personnes ne se couvrent pas l'une l'autre ;
⑦ deux types non plus ; ⑧ un exemplaire supprimé ne fait jamais foi. **KETTE** :
`nichtPlanbar` et `laeuftAbListe` confrontés sur les mêmes dossiers — ils
doivent raconter la même histoire, dossier renouvelé comme dossier troué.

**RE-MESURE après déploiement** (chunk `index-DiddW6hl.js`, session conservée) :

    AVANT : NICHT PLANBAR (0) · LÄUFT DEMNÄCHST AB (1) · « 412 TAGE ÜBERFÄLLIG »
    APRÈS : NICHT PLANBAR (0) · LÄUFT DEMNÄCHST AB (0)
            « Kein Dokument in der Warnfenster-Zone (J-30/J-7). »

Chaîne : lint EXIT=0 · vitest **441 fichiers / 7079 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `fbfcc60f`) · re-mesuré en prod.

LEÇON 73 — **quand un correctif s'accompagne d'un commentaire qui explique la
règle, il faut chercher qui d'autre applique cette règle.** Le 24.07, quelqu'un
a écrit noir sur blanc « on juge PAR TYPE, l'historique n'a pas à punir » — et
la fonction d'à côté a continué de punir pendant trois semaines. Un commentaire
qui énonce une doctrine est une liste de tâches : il faut aller voir tous ceux
qui devraient l'appliquer.

LEÇON 74 — **cinq faux avertissements en une soirée, et pas un seul faux
calcul.** n°177 (nuit annulée), n°178 (compté deux fois), n°179 (affiché
partout), n°180 (document remplacé) — plus le n°175 qui, lui, affirmait un
chiffre inventé. À chaque fois la règle savait calculer ; c'est ce qu'elle
regardait, ou l'endroit où elle parlait, qui était faux. Vérifier une alerte,
ce n'est pas vérifier son calcul : c'est demander **sur quoi** elle porte,
**pour qui**, et **où** elle s'affiche.

### PISTE ÉTABLIE — défaut n°181 probable : « le texte d'aide décrit un régime qui n'est pas en vigueur »

Trouvé en jouant le cas « document invalide ». L'écran `Dokumente & Scheine`
explique, au-dessus des types :

> « PFLICHT = Voraussetzung: **fehlt das Dokument** oder ist es
> abgelaufen/ungeprüft, ist der Mitarbeiter für ALLE Funktionen gesperrt
> (J-30/J-7 Warnung). »

**Mesuré :** j'ai créé un type `P-TEST16-DOK` avec `pflicht: true`, que
**personne** ne possède. `WER IST NICHT PLANBAR` est resté à **(0)**.

Vérifié dans le code avant de conclure — et l'app a raison :

    DOKUMENT_REGELN        = ["nur_abgelaufen", "auch_fehlend"]
    DOKUMENT_REGEL_STANDARD = "nur_abgelaufen"

Le blocage sur document **manquant** n'a lieu que sous le régime
`auch_fehlend` (décision réglable du 24.07). Aucun réglage n'est enregistré en
production, donc le régime en vigueur est `nur_abgelaufen` : seul un document
**présent et périmé** bloque. **Sixième faux défaut évité ce soir.**

**Mais l'écart, lui, est réel** : la phrase d'aide affirme le régime strict,
sans dire qu'il est réglable ni lequel s'applique. Quelqu'un qui coche
« Pflicht » en lisant cette phrase croira avoir posé une condition d'entrée —
et l'absence du document ne bloquera personne. C'est une promesse d'écran que
le réglage courant ne tient pas.

À corriger au prochain tick : le texte doit dire **le régime en vigueur**, et
dire qu'il se règle. Famille (ii) — le réglage est une valeur écrite que ce
texte, figé en dur, ne lit pas.

**Manipulation faite et défaite (I3/I4)** : le type `P-TEST16-DOK` a été créé
puis **supprimé**. Vérifié dans le magasin — six types, comme au départ, et
**aucun** n'est `pflicht`.

---

## DÉFAUT n°181 — **CLOS** · 2026-08-16 · « le texte d'aide décrivait un régime qui n'était pas en vigueur »

**TEST 16**, dernier cas. L'écran `Dokumente & Scheine` affirmait :

> « PFLICHT = Voraussetzung: **fehlt das Dokument** oder ist es
> abgelaufen/ungeprüft, ist der Mitarbeiter für ALLE Funktionen gesperrt. »

**JOUÉ À L'ÉCRAN** : j'ai créé un type `P-TEST16-DOK` avec `pflicht: true`, que
**personne** ne possède. `WER IST NICHT PLANBAR` est resté à **(0)**.

**Vérifié avant de conclure — et l'app avait raison** :

    DOKUMENT_REGELN         = ["nur_abgelaufen", "auch_fehlend"]
    DOKUMENT_REGEL_STANDARD = "nur_abgelaufen"

Le blocage sur document **manquant** n'existe que sous `auch_fehlend`, régime
réglable décidé le 24.07. Aucun réglage n'est enregistré en production : c'est
le défaut qui s'applique, et il ne bloque que sur un document **présent et
périmé**.

**CAUSE, famille (ii) — une valeur que personne ne lit.** Le régime est une
donnée ; le texte était figé en dur et ne la lisait pas.

**CE QUE ÇA COÛTAIT — et c'est le contraire des quatre précédents.** n°177 à
n°180 criaient pour rien. Celui-ci fait l'inverse : il **rassure à tort**. Qui
coche « Pflicht » en lisant cette phrase croit avoir posé une condition
d'entrée ; l'absence du document ne bloquera personne, et rien ne le lui dira.
Une fausse assurance est plus dangereuse qu'une fausse alerte : **on ne vérifie
pas ce qu'on croit déjà protégé.**

**Le correctif :** le texte lit `dokumentRegel(einstellungen)` et dit le régime
**en vigueur** — en nommant ce qui ne bloque pas, et en disant que cela se
règle. La phrase du régime strict reste, mot pour mot, pour le jour où il sera
choisi.

**Banc à deux étages** `n181-der-hilfetext-log-ueber-die-regel.test.js`, 9
mesures. **UNIT** : le défaut par défaut, la valeur inconnue qui y retombe, le
fait mesuré à l'écran (type Pflicht + dossier vide = planifiable), le régime
strict qui bloque **avec son motif `fehlt`**, et — invariant — un document
présent et périmé bloque **dans les deux régimes**. **KETTE** : l'écran lit le
régime, s'y adapte, reçoit le réglage en `prop`, et les cinq traductions sont
vérifiées bloc par bloc.

**RE-MESURE après déploiement** (chunk `index-DN3uN2mZ.js`) — texte lu à
l'écran :

> « … PFLICHT = Voraussetzung: ist das Dokument abgelaufen oder ungeprüft, ist
> der Mitarbeiter für ALLE Funktionen gesperrt (J-30/J-7 Warnung).
> **Ein FEHLENDES Dokument sperrt derzeit NICHT — das ist einstellbar.** »

Chaîne : lint EXIT=0 · vitest **442 fichiers / 7088 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `c2bb3062`) · re-mesuré en prod.

**INCIDENT, écrit parce qu'il compte** : ma première suite est passée au ROUGE
dans les cinq langues. En scindant la phrase en deux, j'avais créé une clé
neuve — la partie « PFLICHT = … fehlt das Dokument … » isolée — sans la
traduire. `i18n.coverage` l'a refusée. C'est la troisième fois de la campagne
qu'un garde-fou existant m'arrête avant Wilfrid, et la deuxième sur l'i18n.

**Terrain rendu (I3/I4)** : type `P-TEST16-DOK` supprimé. Vérifié dans le
magasin — six types, comme au départ, et **aucun** n'est `pflicht`.

LEÇON 75 — **une fausse assurance coûte plus cher qu'une fausse alerte.** Cinq
défauts ce soir criaient pour rien ; celui-ci taisait un trou. On finit par
ignorer une alerte qui se trompe — mais on ne va jamais vérifier une protection
qu'on croit en place. Quand un écran DÉCRIT une règle, il faut vérifier qu'il
décrit celle qui tourne, pas celle qu'on aurait aimé écrire.

LEÇON 76 — **un texte figé qui parle d'un réglage finit toujours par mentir.**
Le jour où la règle est devenue réglable (24.07), la phrase qui la décrivait
aurait dû devenir dynamique. Rendre un comportement paramétrable, c'est aussi
s'engager à ce que tout ce qui l'annonce lise le paramètre.

---

## TEST 17 — SCHICHT STORNIERT · points 1 et 2 joués

Chantier `P-TEST17-STORNO` créé dans KW 34, mercredi 19.08, 07:00-15:00, avec
`T4-MA-STORNO`. Statut passé à **Storniert** par le select de la Schicht.

**① MOTIF — PASS-JOUÉ.** Le geste ouvre un dialogue qui **nomme** l'objet et
**annonce la destination** de ce qu'on écrit :

    ❓ Grund für diesen Status?
       P-TEST17-STORNO · Storniert
       « Der Grund kommt in den Verlauf und in die Benachrichtigung. »
       [ Grund (optional) ]

**② VERLAUF — PASS-JOUÉ**, et la vérification était nécessaire. Ma première
lecture ne regardait que `details`, qui vaut `null` — j'ai failli écrire que la
promesse du dialogue n'était pas tenue. L'entrée complète porte tout :

    domaene  planung
    aktion   schicht_status_geaendert
    akteur   wilfried_r@yahoo.fr · rolle master
    vorher   "geplant"      nachher  "Storniert"
    grund    "P-TEST17 — Storno-Probe der Kampagne"
    ref      { weekTag: "17.08-23.08.26", bi: 2, tag: 2,
               baustelle: "P-TEST17-STORNO", datum: "2026-08-19" }

Le motif est au niveau de l'événement, pas dans `details`. **Septième faux
défaut évité ce soir par une vérification.**

RESTE À JOUER (points 3 à 9) : Lohn · Leistungsnachweis · matériel planifié ·
Kraftstoff · Fahrgemeinschaft · Unterkunft · notification au Mitarbeiter.

**P-* EN COURS** : `P-TEST17-STORNO` (KW 34, Mi 19.08, avec un titre résiduel
sur le lundi posé par le bouton « Baustelle ») reste en place pour la suite du
TEST 17. À supprimer en fin de test, dialogue « LÖSCHEN ».

**③ LOHN — PASS-JOUÉ.** Écran `Lohn (automatisch)` › `Lohn-Monat`,
`PRÜFASSISTENT · 2026-08` :

    247,50 €  Brutto gesamt      7.5 h  Stunden
    👤 T4-MA-STORNO  · 1 PUNKT(E) · PRÜFEN
       « 1 Schicht(en) mit Stunden, aber ohne Durchführungs-Nachweis »

7.5 h = **une seule** Schicht — celle du dimanche 16.08 (08:00-16:00). La
Schicht du mercredi 19.08 que je viens de storner n'y figure pas, pas plus que
le mardi 11.08 et le samedi 15.08 (stornierte) ni le lundi 10.08
(Ausfallschicht unbezahlt). L'annulation ne produit donc **aucun salaire**, et
le mois ne compte que ce qui a compté.

À noter au passage, et c'est un bon point : l'écran ne se contente pas de
totaliser, il **signale ce qui cloche** — « 1 Schicht mit Stunden, aber ohne
Durchführungs-Nachweis » — sans rien changer de lui-même (« Nichts wird
automatisch geändert »).

**④ LEISTUNGSNACHWEIS — PASS-JOUÉ.** Écran `Leistungsnachweise`, **KW 34 ·
17.08-23.08.26** (la semaine de la Schicht annulée), liste dépliée :

    🚨 3 Schicht(en) OHNE Leistungsnachweis  → Ohne LN (Zeitraum)
    🚨 3 Schicht(en) ohne LN in ANDEREN Wochen · 03.08-09.08.26 · 10.08-16.08.26
    GEARBEITET, ABER VON KEINEM LN GEDECKT
       🚧 T18-BAU-KRANK — 2 erfolgreiche Schicht(en), 0 h ohne LN

`P-TEST17-STORNO` **n'apparaît nulle part** sur cet écran, alors que les deux
autres chantiers de la MÊME semaine — `T18-BAU-KRANK` et `T18-BAU-NACH-KRANK` —
y figurent. Contrôle différentiel (P5) satisfait : une Schicht annulée ne
réclame aucun Leistungsnachweis, et ce silence n'est pas celui d'un écran vide.

---

## DÉFAUT n°182 — **CLOS** · 2026-08-16 · « le besoin d'une Schicht annulée alarmait encore sur le stock »

**TEST 17, point ⑤ — matériel planifié.** Pour jouer le point il fallait du
matériel AVANT l'annulation : Schicht remise en planifié, position
`P-TEST17-MATERIAL · 3 Stück` ajoutée, puis re-stornée avec motif.

**MESURE DIFFÉRENTIELLE (P5)** — écran `Material`, KW 34, la même ligne dans
les deux états :

| | Schicht planifiée | Schicht **STORNIERT** |
|---|---|---|
| `MATERIAL-AUSGANG ANNULLIERT (n)` | **2** | **3** ✓ réagit |
| « Lagerbestand reicht … nicht aus » | `P-TEST17-MATERIAL · geplant 3` | `P-TEST17-MATERIAL · geplant 3` — **identique** |

Le compteur des sorties annulées réagit bien : la propagation existe. Mais la
**pénurie** réclamait toujours 3 pièces pour un chantier qui n'a pas lieu — et
c'est sur cette liste qu'on commande.

**CAUSE, famille (ii) — une valeur que personne ne lit.** `materialVerlauf`
pose `dayStatus` sur **chaque** ligne, et la maison a même écrit la fonction
qui la juge :

> `keinMaterialAusgang` — « vaut pour TOUS les Ausfall, y compris BEZAHLT :
> la Schicht est payée, mais personne n'est allé sur le chantier, donc aucun
> matériel n'en sort. »

**BALAYAGE DE FAMILLE — trois lecteurs sur quatre l'appliquaient déjà :**

| lecteur | applique la règle ? |
|---|---|
| `stornoMaterial` — la liste des sorties annulées | ✅ via `keinMaterialAusgang` |
| pré-saisie d'Ausgabe — « Bloc 23 : un jour storniert/Ausfall ne pré-remplit aucune Ausgabe » | ✅ (formulation locale) |
| radar de sortie — « ne propose jamais de sortir du matériel pour une prestation qui ne s'exécute pas » | ✅ (formulation locale) |
| **`materialEngpass`** — la pénurie | ❌ **le seul** |

**DECISION** — je n'ai PAS unifié les deux formulations locales sur la fonction
canonique : elles filtrent `!statusWirkung(s).zaehlt`, ce qui est **plus large**
que `keinMaterialAusgang`. Les router dessus aurait RÉTRÉCI leur garde et fait
réapparaître du matériel pour des statuts aujourd'hui exclus. Motif : on ne
resserre pas un garde-fou pour faire joli. L'écart est mesuré dans le banc ⑩.

C'est la **troisième fois** de la campagne que deux lecteurs de la même donnée
divergent : n°177 (`ruheVerstoesse` triait, `arbzgMap` non), n°180 (`maPlanbar`
jugeait par type, `laeuftAbListe` non), et celui-ci.

**Banc à deux étages** `n182-abgesagt-braucht-kein-material.test.js`, 10 mesures.
**UNIT** : une Schicht planifiée réclame toujours son matériel (sans quoi le
correctif aurait éteint la vraie alerte) ; storniert et les deux Ausfall ne
réclament plus rien ; `Problem` / `Kritisch` / `Erfolgreich` gardent leur besoin
— la Schicht a lieu, le matériel part ; et le défaut rejoué à la source.
**KETTE** : ⑥ `materialVerlauf` pose bien `dayStatus` ; ⑦ annulée → elle **sort**
de la pénurie et **entre** dans les sorties annulées ; ⑧ planifiée → l'inverse
exactement ; ⑨ ⭐ **l'invariant du partage** — sur six statuts, la ligne
appartient à **exactement un** des deux lecteurs, jamais aux deux, jamais à
aucun.

**RE-MESURE après déploiement** (chunk `index-Dcb47a1X.js`, session conservée),
**même Schicht, toujours stornierte, même écran** :

    AVANT : MATERIAL-AUSGANG ANNULLIERT (3)
            « Lagerbestand reicht nicht aus » · P-TEST17-MATERIAL · geplant 3
    APRÈS : MATERIAL-AUSGANG ANNULLIERT (3)      ← inchangé
            (plus de bloc de pénurie du tout)

La ligne a quitté la pénurie **sans** quitter les sorties annulées : c'est
exactement le partage que le banc ⑨ verrouille, vérifié à l'écran.

Chaîne : lint EXIT=0 · vitest **443 fichiers / 7098 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `d2203e92`) · re-mesuré en prod.

LEÇON 77 — **quand trois lecteurs sur quatre appliquent une règle, le
quatrième n'est pas une exception : c'est un oubli.** La question à se poser
devant toute fonction canonique (`keinMaterialAusgang` existait, nommée,
commentée, écrite pour cette question exacte) n'est pas « est-elle correcte ? »
mais « qui, parmi ceux qui devraient l'appeler, ne l'appelle pas ? ».

LEÇON 78 — **unifier n'est pas toujours réparer.** Les deux formulations
locales filtrent PLUS LARGE que la fonction canonique. Les router dessus aurait
resserré leur garde sous couvert de propreté. Une déduplication qui change le
comportement n'est pas une déduplication, c'est une régression bien habillée.

**⑥ KRAFTSTOFF — RÉSERVE ÉCRITE, pas un PASS.** Écran `Kraftstoff`, KW 34
(sélecteur vérifié : `KW 34 · 17.08-23.08.26`), onglet `Auswertung
(Wochen-Tabelle)` :

    Kein Auto-Einsatz.
    PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO
    🚗 0 Einsätze mit Auto · ✓ 0 mit freigegebener Anfrage · 0,00 €
    « Nur die Mitarbeiter mit Auto — nicht der ganze Plan. »

`P-TEST17-STORNO` n'y figure pas — **mais l'écran dit lui-même pourquoi** :
`T4-MA-STORNO` n'a pas de véhicule assigné. Deux causes produisent la même
mesure (P4) : l'annulation, ou l'absence de voiture. **Je ne peux donc pas
conclure**, et je ne l'habille pas en PASS.

Ce qui manque pour le jouer : assigner temporairement un véhicule à
`T4-MA-STORNO` (compte de test, pas une vraie personne — I2 ne s'y oppose pas),
créer une Anfrage sur la Schicht, annuler, mesurer, puis tout défaire.

**⑦ FAHRGEMEINSCHAFT · ⑧ UNTERKUNFT — même réserve, même raison.** Sans
covoiturage ni logement rattachés à cette Schicht, leur silence ne prouve rien.
À jouer avec le même montage que ⑥.

---

## DÉFAUT n°183 — **CLOS** · 2026-08-16 · « le motif n'arrivait jamais au Mitarbeiter »

**TEST 17, point ⑨ — notification au Mitarbeiter.** Le dialogue d'annulation
promet, mot pour mot :

> « Der Grund kommt in den Verlauf und in die **Benachrichtigung**. »

Motif saisi : `P-TEST17 — Storno-Probe der Kampagne`. **Le Verlauf le porte**
(vérifié au tick précédent). **La notification, en entier :**

    { an: "ma:74mhuf0",                    ← T4-MA-STORNO, nominativement ✓
      typ: "baustelle_storniert",
      prioritaet: "wichtig",
      titel: "Baustelle storniert",
      text: "P-TEST17-STORNO — Storniert. Dieser Einsatz findet nicht statt.",
      ziel: { tab:"plan", wi:2, weekTag:"17.08-23.08.26", block:2, tag:2 } }

Aucun champ ne porte le motif. La moitié de la promesse.

**CAUSE, famille (ii) — une valeur que personne ne lit.** Dans `App.jsx`, le
motif est collecté (`grund = a.text.trim()`), passé au Verlauf **cinq lignes
plus bas** (`schichtStatusSpur({…, grund})`) — et l'appel voisin
`meldeStorno(bi, d, v)` ne le recevait même pas. La donnée était là, dans la
même fonction, à portée de main. `baustelleStorniertNotif` ne l'avait pas non
plus dans sa signature.

**CE QUE ÇA COÛTAIT :** le Mitarbeiter apprend que sa journée saute sans savoir
pourquoi, pendant que l'Einsatzleiter croit le lui avoir dit — puisque l'app le
lui a promis en lui demandant d'écrire. Même fausse assurance que le n°181,
mais celle-ci se paie **entre deux humains**.

**Le correctif :** le motif traverse la chaîne — `meldeStorno(bi,d,status,grund)`
→ `stornoNotifikationen(…, grund)` → `baustelleStorniertNotif(…, grund)` — et le
message le dit **après** le fait : « … Dieser Einsatz findet nicht statt.
Grund: … ». Le fait d'abord, la raison ensuite.

**DECISION** — pas de clé i18n pour ce fragment : ce fichier compose **tous**
ses messages en allemand par template, et `tt()` traverse une chaîne composée
sans jamais la trouver. Ajouter une clé inerte aurait donné l'illusion d'une
traduction. Motif écrit plutôt que masqué par un faux respect de I6.

**Banc à deux étages** `n183-der-grund-erreichte-den-mitarbeiter-nie.test.js`,
10 mesures. **UNIT** : le défaut rejoué (texte mesuré au caractère près, et
`Grund` absent de tout le payload) ; le motif dit ; un motif vide ne fabrique
pas de phrase vide ; **rien d'autre du payload ne bouge** — destinataire,
priorité, titre, ciblage ; les Ausfall aussi. **KETTE** : ⑥ le motif traverse
jusqu'à **chaque** destinataire ; ⑦ sans motif, la chaîne est inchangée ;
⑧ ⭐ celui qui avait déjà refusé n'est toujours pas notifié (invariant S-077) ;
⑨ ⭐ l'id reste déterministe — ré-annuler **remplace** au lieu d'empiler, et
c'est le dernier motif qui parle ; ⑩ un statut qui n'est pas une annulation
n'émet toujours rien.

**RE-MESURE après déploiement** (chunk `index-R925Ht-l.js`, session conservée).
Storno rejoué sur la **même** Schicht, motif « Kunde hat den Termin abgesagt » :

    AVANT : "P-TEST17-STORNO — Storniert. Dieser Einsatz findet nicht statt."
    APRÈS : "P-TEST17-STORNO — Storniert. Dieser Einsatz findet nicht statt.
             Grund: Kunde hat den Termin abgesagt"

Non-régression vérifiée à l'écran, pas seulement au banc :
* `anzahl_notifs: 1` — l'id déterministe a **remplacé** l'ancienne au lieu
  d'empiler (invariant S-077 intact) ;
* `verlauf.grund` porte le **même** motif — les deux destinations promises par
  le dialogue disent enfin la même chose.

Chaîne : lint EXIT=0 · vitest **444 fichiers / 7108 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `0b4deb57`) · re-mesuré en prod.

LEÇON 79 — **une promesse affichée est une spécification.** « Der Grund kommt
in den Verlauf und in die Benachrichtigung » : la moitié était vraie depuis
toujours, et personne ne l'avait lue comme un contrat à vérifier. Quand un
écran annonce ce qu'il va faire, cette phrase est un test à écrire — et le
meilleur endroit où chercher un défaut, parce qu'elle dit exactement où
regarder.

LEÇON 80 — **deux consommateurs d'une même donnée, cinq lignes d'écart, un
seul servi.** `schichtStatusSpur({…, grund})` puis `meldeStorno(bi, d, v)` :
la valeur était sous les yeux. Ce n'est plus une coïncidence — c'est le motif
dominant de cette campagne (n°177, n°180, n°182, n°183). Devant tout appel qui
suit immédiatement un autre, la question utile est : « reçoit-il tout ce que
son voisin vient de recevoir ? »

---

## DÉFAUT n°184 — **CLOS** · 2026-08-16 · « une Schicht annulée gardait ses actions dans la vue du Mitarbeiter »

**TEST 17.** En cherchant à confirmer la Schicht pour rendre les points ⑥–⑧
mesurables, j'ai ouvert la `Mitarbeiter-Ansicht` de `T4-MA-STORNO` — accessible
depuis la Disposition, **sans mot de passe** (I1 intact, aucun identifiant tapé).

**JOUÉ À L'ÉCRAN**, KW 34. *Le canvas de capture ne compositait pas ; relevé
dans le DOM, comme APP_TRAPS l'impose — et dit ici, comme il l'impose aussi.*

    P-TEST17-STORNO  07:00-15:00  STORNIERT  100 SI
    📄 LN: fehlt   [hochladen]  [digital erfasst ✓]
    [⚠ Problem auf dieser Baustelle melden]
    [✋ Kann nicht — Einsatzleitung informieren]

La pastille dit **STORNIERT**, et juste en dessous l'app réclame un
**Leistungsnachweis** — un justificatif de *prestation* pour une journée qui n'a
pas eu lieu — et propose de **se décommander** d'une Schicht déjà annulée.

**CAUSE, famille (ii) — une valeur que personne ne lit.** Le statut est lu par
la **pastille**, pas par les **actions**. Et le voisin immédiat le lisait déjà :
le bloc « 🕒 Ist / Zeiten erfassen », **une ligne plus bas**, porte
`dd && dd<=new Date() && e.wirk.zaehlt`. La garde était à portée de regard.

Même motif que le S-077 (« la cloche demandait de confirmer une Schicht déjà
annulée »), retourné : là le plan avait raison et la cloche non ; ici la
pastille a raison et les boutons non.

**DECISION — la garde est `geplanteSchicht(e)`, pas `e.wirk.zaehlt`.** `zaehlt`
est FAUX pour une Schicht simplement **non confirmée**, et c'est précisément là
qu'un Mitarbeiter a besoin du bouton « Kann nicht ». On retire les actions des
Schichten **annulées**, jamais de celles qui attendent une réponse. La fonction
réutilisée est celle posée pour le n°177 — une seule définition de « cette
Schicht est prévue ».

**Banc à deux étages** `n184-abgesagt-behielt-seine-knoepfe.test.js`, 9 mesures.
**UNIT** : qui garde ses actions, qui les perd, et ③ ⭐ le piège du correctif —
une Schicht non confirmée les garde. **KETTE**, sur le vrai source dépouillé de
ses commentaires de ligne (jamais les blocs `/* */` sur ce fichier — piège payé
le 16.08) : ④ le bloc LN ne s'ouvre plus ; ⑤ les deux boutons portent la **même**
règle ; ⑥ elle vient de `woche.js`, **aucune ré-implémentation locale** ;
⑦ ⭐ le bloc « Ist » garde SA propre garde — on n'a pas touché au voisin, parce
que saisir des heures réelles n'a de sens que si la Schicht compte ; ⑧ la
pastille est intacte ; ⑨ ⭐ **trois gardes, et pas une de plus**, compte vérifié.

**RE-MESURE après déploiement** (chunk `index-BkQDNJHU.js`, session conservée,
profil Disposition restauré par le rechargement puis re-ouvert pour la mesure) :

    AVANT · Schicht ANNULÉE
      P-TEST17-STORNO 07:00-15:00 STORNIERT 100 SI
      📄 LN: fehlt [hochladen] [digital erfasst ✓]
      [⚠ Problem melden] [✋ Kann nicht — Einsatzleitung informieren]

    APRÈS · Schicht ANNULÉE
      P-TEST17-STORNO 07:00-15:00 STORNIERT
      (aucun bouton · aucun LN réclamé)

**NON-RÉGRESSION À L'ÉCRAN**, unité voisine — la Schicht **active**
`T10-BAU-CONFIRM` du dimanche 16.08, même vue, même personne :

    T10-BAU-CONFIRM 08:00-16:00 · 100 SI · 👥 Mit: Daniel Hebinger
    ✓ bestätigt [✕ Ablehnen] [🚗 unterwegs] [🟢 vor Ort] [🏁 feierabend]
    📄 LN: fehlt [hochladen] [digital erfasst ✓]
    🕒 Ist: wie geplant [Zeiten erfassen]
    [⚠ Problem melden] [✋ Kann nicht — Einsatzleitung informieren]

Tout est là. Le correctif retire les actions **des annulées seulement**.

**INCIDENT DE SONDE, écrit parce qu'il compte** : ma première mesure de
non-régression a rendu « aucun bouton » sur la Schicht ACTIVE — j'ai failli
croire à une régression. Le conteneur DOM le plus profond qui contient le nom
du chantier ne contient PAS les boutons ; il faut élargir le filtre (`&&
/Problem|LN/`). C'est le même piège qu'à la découverte du défaut, deux heures
plus tôt. Une sonde qui rend « rien » doit être mise en doute AVANT la mesure.

Chaîne : lint EXIT=0 · vitest **445 fichiers / 7117 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `dd0a5ebf`) · re-mesuré en prod.

**I3 — profil restauré** : la `Mitarbeiter-Ansicht` est une vue de la
Disposition, ouverte sans aucun identifiant (I1 intact). Le rechargement rend
le profil master ; l'ouverture faite pour la re-mesure a été refermée de même.

LEÇON 82 — **une pastille juste ne rend pas l'écran juste.** La carte affichait
STORNIERT et proposait, dessous, de déposer un justificatif de prestation et de
se décommander. Le statut était lu par ce qui DÉCRIT, pas par ce qui AGIT.
Devant tout écran qui affiche un état, la question utile n'est pas « l'état
est-il bien affiché ? » mais « qu'est-ce qui, sur cet écran, continue d'agir
comme si l'état était autre ? ».

LEÇON 83 — **une sonde qui rend « rien » ment plus souvent que l'app.** Deux
fois aujourd'hui, un sélecteur DOM trop étroit a renvoyé une liste vide : une
fois j'ai failli ouvrir un faux défaut, une fois j'ai failli croire à une
régression de mon propre correctif. Avant d'interpréter un vide, il faut
prouver que la sonde saurait voir le plein.

**⑦ FAHRGEMEINSCHAFT — PASS-JOUÉ.** La réserve du wake précédent est levée : il
manquait une **seconde personne** pour qu'un covoiturage ait lieu d'être proposé.
`T14-MA-B` ajouté au mercredi 19.08, puis différentiel sur l'écran
`Fahrgemeinschaft`, **même jour, mêmes deux personnes** :

    Schicht PLANIFIÉE  →  P-TEST17-STORNO (2 👷)   proposé au covoiturage
    Schicht STORNIERT  →  aucune Baustelle          (liste vide)

L'annulation retire la Baustelle des propositions. C'est le différentiel complet
exigé par P5 : la variable testée est bien celle qui commande, et le silence de
la première mesure (avant l'ajout de la 2ᵉ personne) s'expliquait par une autre
cause — encore une fois.

INCIDENT DE DÉPÔT, écrit parce qu'il compte : pendant ce wake, Wilfrid a
désinstallé le paquet AUTOPILOT (commit `6d6b369`). Mon commit suivant a
RESSUSCITÉ les 17 fichiers de `docs/TEST-ULTIME` — j'écrivais ce journal au
moment où la suppression passait, et `git add -A` a tout repris. J'ai alors
« corrigé » en les retirant à nouveau (`0da1ce3`), en supposant qu'il voulait
supprimer le journal avec le paquet. **C'était encore une supposition** : il les
a remis et m'a dit de reprendre. Rétabli en `3e4b73b`. Rien n'a jamais été
perdu — tout restait dans l'historique et sur le disque.

LEÇON 84 — **deux fois dans le même wake, j'ai comblé le silence d'un humain par
une intention que je lui prêtais.** D'abord « il a désinstallé l'automate, donc
il veut que j'arrête » ; puis « il a supprimé le dossier, donc il veut supprimer
le journal ». Les deux fois, la bonne conduite était la même : faire ce qui est
réversible, le DIRE, et le laisser trancher — jamais deviner un ordre qui n'a
pas été donné.

**⑧ UNTERKUNFT — RÉSERVE PRÉCISE, ce qu'il faut monter est nommé.** Aucune
Unterkunft n'est rattachée à `P-TEST17-STORNO` : comme pour ⑥ et ⑦ avant leur
montage, le silence aurait deux causes et ne prouverait rien (P4).

Pour le jouer : créer une `Zuordnung Baustelle ↔ Unterkunft` entre
`P-TEST17-STORNO` et l'un des logements `P-TEST51-*` existants, puis
différentiel planifiée / annulée sur `BEDARF JE BAUSTELLE` et sur la capacité
réservée.

**PISTE À VÉRIFIER au même moment** (constat de code, PAS un verdict) :
`aktiveBaustellenNamen` — qui peuple les listes de choix de chantier, dont
celle du formulaire Unterkunft — s'appuie sur `blockHatEinsatz`, lequel ne
regarde **pas** le statut :

    hatTag    = un jour porte uhrzeit | kunde | anr
    hatPerson = quelqu'un est planifié

Une Baustelle dont **toutes** les Schichten sont annulées reste donc « active »
dans ces listes. Ce n'est pas forcément faux — un chantier reste un objet, et
un seul jour annulé n'annule pas le chantier — mais il faut mesurer ce que ça
donne à l'écran avant de trancher. **Non établi : je ne l'écris pas comme un
défaut.**

---

## DÉFAUT n°185 — **CLOS** · 2026-08-16 · « le besoin en lits comptait une journée annulée »

**TEST 17, point ⑧ — Unterkunft.** Écran `Unterkunft › 🏗 Baustellen`, bloc
`BEDARF JE BAUSTELLE (13)`. Mesure **différentielle** (P5) sur la même ligne,
dans les deux états de la Schicht du mercredi 19.08 (deux personnes) :

    Schicht planifiée : P-TEST17-STORNO  2  0  2  0  13  ADRESSEN PRÜFEN
    Schicht STORNIERT : P-TEST17-STORNO  2  0  2  0  13  ADRESSEN PRÜFEN

Mot pour mot identique, compteur de chantiers à (13) dans les deux cas. Deux
personnes annoncées comme ayant besoin d'un lit pour une journée qui n'a pas
lieu — et c'est sur ce tableau qu'on réserve.

**CAUSE, famille (ii) — une valeur que personne ne lit.** `planEintraege`
(`UnterkunftBereich`) parcourt semaines → blocs → jours → personnes et ne
regarde **jamais** `b.days[d].status`. Même geste que le n°182 sur le matériel :
une boucle maison sur le plan, aveugle au statut.

**LE CHOIX DE LA RÈGLE EST LE CŒUR DU CORRECTIF.** `statusWirkung(...).zaehlt`
ne convient **pas** : il rend `true` pour « Ausfallschicht bezahlt ». La Schicht
est payée — mais personne n'a dormi là-bas. Le module Matériel avait déjà
tranché cette question exacte et l'avait écrit :

> « vaut pour TOUS les Ausfall, y compris BEZAHLT : la Schicht est payée, mais
> personne n'est allé sur le chantier, donc aucun matériel n'en sort. »

**DÉDUPLICATION, cette fois pour de bon.** La règle vit désormais dans
`woche.js` sous son nom métier — `niemandVorOrt(dayStatus)` — et
`keinMaterialAusgang` y **délègue**. Même question, même réponse, une seule
définition. C'est la **cinquième** fois de la campagne que deux lecteurs de la
même donnée divergent (n°177, n°180, n°182, n°183, n°185) ; c'est la première
où la règle est ramenée à un seul endroit au lieu d'être recopiée.

**DECISION** — pourquoi déléguer ici et pas au n°182 : là-bas, les deux
formulations locales filtraient **plus large** que la fonction canonique et les
unifier aurait resserré une garde. Ici les deux définitions sont **identiques
caractère pour caractère** ; la délégation ne change aucun comportement, et le
banc ⑨ le vérifie sur les huit statuts.

**Banc à deux étages** `n185-kein-bett-fuer-einen-tag-ohne-einsatz.test.js`,
10 mesures. **UNIT** : ce que la règle refuse de confondre, dont ③ ⭐ le piège
« Ausfall bezahlt » — payée ne veut pas dire présente — et ④ un statut inconnu
qui n'invente aucune absence. **KETTE** : ⑤ le défaut rejoué ; ⑥ planifiée →
deux lits à examiner ; ⑦ ⭐ annulée → plus personne ; ⑧ ⭐ « Ausfall bezahlt » ne
réserve pas de lit ; ⑨ ⭐ **la délégation n'a rien changé au module Matériel**,
vérifié statut par statut, sinon le n°182 régresserait en silence ; ⑩ le tri du
matériel tient toujours bout à bout.

**RE-MESURE après déploiement** (chunk `index-2SYbRkAk.js`, session conservée),
**même écran, même ligne, les deux états rejoués** :

    AVANT correctif · planifiée  : P-TEST17-STORNO 2 0 2 0 13 …   BEDARF (13)
    AVANT correctif · STORNIERT  : P-TEST17-STORNO 2 0 2 0 13 …   BEDARF (13)

    APRÈS correctif · planifiée  : P-TEST17-STORNO 2 0 2 0 13 …   BEDARF (8)
    APRÈS correctif · STORNIERT  : (ligne absente)                BEDARF (7)

Trois choses se lisent d'un coup :
* la Schicht **planifiée** compte toujours ses deux personnes — **aucune
  régression** sur le cas normal ;
* la Schicht **annulée** quitte le tableau ;
* et le compteur global tombe de **13 à 8** : cinq autres chantiers, dont
  toutes les Schichten étaient déjà annulées, ne réclamaient plus de lits non
  plus. Le défaut ne concernait donc pas seulement mon chantier de test — il
  gonflait le besoin en lits de toute la base.

Chaîne : lint EXIT=0 · vitest **446 fichiers / 7127 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `79b03ccf`) · re-mesuré en prod.

LEÇON 85 — **la même question posée par deux modules mérite une seule
réponse, écrite une seule fois.** « La personne est-elle allée sur le
chantier ? » vaut pour une caisse de matériel comme pour un lit. Le module
Matériel l'avait tranchée en août, en toutes lettres, y compris le cas
retors (« Ausfall BEZAHLT compte pour la paie, pas pour la présence ») — et
le module Unterkunft ne le savait pas. Chercher la question AVANT d'écrire la
règle : quelqu'un l'a peut-être déjà résolue mieux.

LEÇON 86 — **un correctif mesuré sur un seul objet cache son ampleur.** Je
cherchais l'effet sur ma Schicht de test ; le compteur global est passé de 13
à 8. Toujours relever le TOTAL à côté de la ligne : c'est lui qui dit si l'on
vient de réparer un cas ou une famille.

---

## TEST 17 — SCHICHT STORNIERT · **CLOS** · 9 points sur 9

Spec : « Storniere une Schicht. Vérifie : motif · Verlauf · Lohn ·
Leistungsnachweis · matériel planifié · Kraftstoff · Fahrgemeinschaft ·
Unterkunft · notification au Mitarbeiter. »

| # | point | verdict |
|---|---|---|
| ① | motif | **PASS-JOUÉ** — dialogue qui nomme l'objet et annonce où va le motif |
| ② | Verlauf | **PASS-JOUÉ** — vorher/nachher, acteur, rôle, référence complète, `grund` |
| ③ | Lohn | **PASS-JOUÉ** — 7.5 h / 247,50 € : l'annulée ne produit aucun salaire |
| ④ | Leistungsnachweis | **PASS-JOUÉ** — absente de l'écran, les deux autres chantiers de la semaine y sont |
| ⑤ | matériel planifié | **n°182** — la pénurie réclamait 3 pièces pour un chantier annulé |
| ⑥ | Kraftstoff | **PASS-JOUÉ** — le « 0 » est juste : Schicht non confirmée, donc aucun droit à une Tank-Anfrage |
| ⑦ | Fahrgemeinschaft | **PASS-JOUÉ** — planifiée : proposée ; annulée : liste vide |
| ⑧ | Unterkunft | **n°185** — deux lits comptés pour une journée annulée |
| ⑨ | notification | **n°183** — le motif n'arrivait jamais au Mitarbeiter |

**Défauts nés de ce TEST : quatre** — n°182, n°183, n°184 (trouvé en chemin,
la vue Mitarbeiter gardait ses actions sur une Schicht annulée), n°185. Tous
déployés et re-mesurés à l'écran.

**Le motif dominant, maintenant établi sur cinq cas** (n°177, n°180, n°182,
n°183, n°185) : *deux lecteurs de la même donnée, un seul servi*. La donnée
existe, un consommateur la lit correctement, son voisin l'ignore. Ce n'est
jamais une faute de calcul — c'est un défaut d'ADRESSAGE.

**Ce que ce TEST a coûté en fausses pistes : trois**, toutes arrêtées avant
d'écrire — le carburant (quatre causes possibles, la bonne était la
confirmation), le champ permis (`nummer: null` venait de ma sonde), et la
non-régression de n°184 (« aucun bouton » venait d'un sélecteur trop étroit).

**P-* de ce TEST, à nettoyer en fin de campagne :**
* chantier `P-TEST17-STORNO` — KW 34, mercredi 19.08, **Storniert**, deux
  personnes (`T4-MA-STORNO`, `T14-MA-B`), position `P-TEST17-MATERIAL ×3`,
  plus un titre résiduel sur le lundi ;
* `Führerschein P-TEST17-FS-0001` sur `T4-MA-STORNO` — numéro **inventé** ;
* affectation véhicule `DA-AB 1100 → T4-MA-STORNO`, ouverte depuis le 16.08.

---

## TEST 18 — SCHICHT GELÖSCHT · **CLOS**

Spec : « Supprime une Schicht. Vérifie la différence avec `Storniert` — ce qui
disparaît, ce qui reste, ce qui est protégé contre la suppression, et la trace
de la suppression elle-même. »

**Terrain monté exprès** : chantier jumeau `P-TEST18-LOESCHEN` (KW 34, jeudi
20.08, 07:00-15:00, `T4-MA-STORNO`, matériel `P-TEST18-MATERIAL`) — **pas**
`P-TEST17-STORNO`, qu'il aurait fallu détruire pour le jouer.

**ÉTAT AVANT**, relevé dans le magasin : 4 blocs dans la semaine, chantier
présent, **deux notifications déjà émises** — `schicht_zuweisung` à
`ma:74mhuf0` et `material_geplant` à `dispo:material` — aucune trace Verlauf.

**LE DIALOGUE** nomme, énumère et exige :

    🗑 Baustelle wirklich vollständig löschen?
       P-TEST18-LOESCHEN
       1 Baustellenkasten · Material/QR · Rückgaben · LN · Dateien ·
       Zuordnungen · Benachrichtigungen
       « Diese Löschung betrifft die ganze Anwendung und kann nur über ein
         Backup wiederhergestellt werden. »
       Zum Bestätigen dieses Wort eingeben: LÖSCHEN

**ÉTAT APRÈS** :

| | résultat |
|---|---|
| plan | 4 blocs → **3**, chantier absent |
| anciennes notifications | **purgées** — `schicht_zuweisung` et `material_geplant` ont disparu |
| notification restante | **une seule, neuve** : `baustelle_geloescht` → `ma:74mhuf0`, « P-TEST18-LOESCHEN wurde von der Disposition vollstaendig entfernt » |
| trace | `aktion: baustelle_geloescht`, acteur + rôle, `grund: "Baustelle im Einsatzplan gelöscht"`, et l'**inventaire** `{geloescht:["P-TEST18-LOESCHEN"], kaesten:1, bereiche:41, dateien:0}` |

**LA DIFFÉRENCE AVEC `Storniert`, point par point :**

| | Storniert | Gelöscht |
|---|---|---|
| ce qu'on demande | un motif, **optionnel** | le mot `LÖSCHEN`, **obligatoire**, après l'inventaire de ce qui part |
| le plan | la Schicht **reste**, avec sa pastille | le bloc **disparaît** |
| les notifications | une de plus ; les autres restent | les anciennes **purgées**, une seule neuve les remplace |
| la trace | `schicht_status_geaendert` : vorher → nachher + le motif saisi | `baustelle_geloescht` : ce qui a été détruit, en nombres |
| revenir en arrière | rendre le statut suffit | « **nur über ein Backup** » |

C'est une distinction saine : l'annulation **raconte** (un état et sa raison),
la suppression **inventorie** (ce qui a cessé d'exister). Et le message au
Mitarbeiter change de nature — de « cet Einsatz n'a pas lieu » à « cet Einsatz
et ses données ne valent plus ».

**CE QUI EST PROTÉGÉ — partiellement éprouvé, et je le dis.** Deux protections
sont **mesurées** : la notification de suppression **survit à sa propre
cascade** (elle n'est pas purgée avec les autres — le code l'écrit : « ce
message neuf est le seul qui reste »), et le **Verlauf de la suppression**
existe après la suppression. Ce que je n'ai **pas** éprouvé : le sort d'une
**facture** ou d'un **Leistungsnachweis** attachés — mon chantier jumeau n'en
portait aucun. Pour le jouer : monter un `P-*` avec une A-Nr. facturée et un LN
déposé, puis supprimer et vérifier que la comptabilité reste lisible, comme le
dialogue de l'Unterkunft le promet ailleurs (« Verträge & Zahlungen bleiben
lesbar — sie sind Buchhaltung »). **Non établi ≠ absent.**

**P-* de ce TEST** : `P-TEST18-LOESCHEN` a été **supprimé** par le test
lui-même — rien à nettoyer. Reste un titre résiduel « Mo » posé par le bouton
« Baustelle », emporté avec le bloc.

LEÇON 87 — **annuler et supprimer ne se ressemblent que de loin.** L'un laisse
un objet qui dit non ; l'autre laisse un compte-rendu de ce qui n'est plus.
Quand une app offre les deux, la question à poser n'est pas « laquelle
choisir ? » mais « qu'est-ce qui, dans chaque cas, doit SURVIVRE ? » — et la
réponse doit être écrite dans le dialogue, avant le geste.

---

## TEST 19 — AUSFALLSCHICHT BEZAHLT · **CLOS**

Spec : « Passe une Schicht en `Ausfallschicht bezahlt`. Vérifie : le Lohn paie ;
aucun matériel n'en sort ; aucun trajet ne s'y rattache ; le Nachweis reste dû —
l'application doit être cohérente partout. »

Joué sur `P-TEST17-STORNO` (KW 34, mercredi 19.08, **deux** personnes),
basculé de `Storniert` à `Ausfallschicht bezahlt`.

**① LE LOHN PAIE — PASS-JOUÉ**, et il fait mieux que payer : il **nomme**.
Écran `Lohn (automatisch)` › `PRÜFASSISTENT · 2026-08` :

    Storniert          :  247,50 €  ·   7.5 h
    Ausfall bezahlt    :  412,50 €  ·  22.5 h  ·  15 h Ausfallschichten

+165 € et +15 h (deux personnes × 7:30), et une **ligne dédiée** distingue les
heures d'Ausfall des heures travaillées. Payer sans distinguer aurait été un
demi-succès.

**② AUCUN MATÉRIEL N'EN SORT — PASS-JOUÉ.** Écran `Material` :
`MATERIAL-AUSGANG ANNULLIERT (3)`, et **aucun bloc de pénurie** —
`P-TEST17-MATERIAL` n'y figure pas. C'est exactement ce que `niemandVorOrt`
garantit depuis le n°185 : « vaut pour TOUS les Ausfall, y compris BEZAHLT ».

**③ AUCUN TRAJET — a livré le défaut n°186** (ci-dessous).

**④ LE NACHWEIS RESTE DÛ — PASS-JOUÉ, et c'est la clé du tri.** Le module LN
ne dispense que sur `Storniert` ; un Ausfall bezahlt garde son Nachweis dû.
C'est **voulu**, et cette clause du TEST 19 m'a servi de garde-fou pendant le
balayage du n°186 : elle m'a dit quelles occurrences de `=== "Storniert"` il ne
fallait **surtout pas** toucher.

---

## DÉFAUT n°186 — **CLOS** · 2026-08-16 · « un Ausfall payé proposait encore un covoiturage »

**JOUÉ À L'ÉCRAN**, Fahrgemeinschaft au 19.08, la même Schicht dans trois
états :

    planifiée            ->  « P-TEST17-STORNO (2 👷) »  proposé
    Storniert            ->  aucune Baustelle            (liste vide)
    Ausfallschicht bez.  ->  « P-TEST17-STORNO (2 👷) »  PROPOSÉ  ✗

La Schicht est payée — mais **personne n'y va**. Proposer de s'y rendre
ensemble n'a aucun sens, et le covoiturage remonte ensuite une économie de
kilomètres à la Statistik.

**CAUSE, famille (ii) — une valeur lue À MOITIÉ.** Le filtre comparait la
chaîne à **un seul** statut, `clean(e.status) === "Storniert"`, là où la règle
métier existe, écrite et testée : `niemandVorOrt`.

**BALAYAGE DU MOTIF, PAS DU FICHIER — et surtout : TRI.** `=== "Storniert"`
apparaît **26 fois** dans le code. Elles ne posent pas toutes la même question,
et le TEST 19 donne lui-même le critère : « **le Nachweis reste dû** ».

| famille d'occurrences | décision |
|---|---|
| **six** lecteurs de la question « un trajet vers ce chantier » | **corrigées** |
| le module **LN** (`logic.js`, `management.js`) | **intactes** — le Nachweis doit rester dû, le TEST l'exige |
| la table des statuts (`lohn.js`), l'affichage, `niemandVorOrt` elle-même | intactes — ce ne sont pas des filtres métier |

Les six corrigées : `baustellenMitBedarf` (le défaut mesuré) · les Einsätze du
jour · les personnes d'une Baustelle · `fgAnalyse` · `nochGeplantNamen` — dont
le commentaire dit « la cascade d'annulation doit voir **exactement la même
chose** », alors qu'elle ne la voyait pas · et `Kraftstoff`, dont le commentaire
promettait « storniert = storniert **dans toute l'app** » — ce qui n'était vrai
que pour un statut sur quatre.

**Banc à deux étages** `n186-bezahlter-ausfall-braucht-keine-fahrt.test.js`,
9 mesures. **UNIT** : planifiée → proposée ; Storniert → rien (déjà juste) ;
③ ⭐ Ausfall bezahlt → rien ; ④ les deux autres Ausfall aussi ; ⑤ `Problem` /
`Kritisch` / `Erfolgreich` gardent leur covoiturage ; ⑥ le défaut rejoué.
**KETTE** : ⑦ ⭐ sur **sept** statuts, `baustellenMitBedarf` et
`nochGeplantNamen` doivent dire la **même** chose — proposer et maintenir ne
peuvent pas diverger, sinon on propose ce qu'on s'apprête à défaire ; ⑧ le payé
non tenu sort de la cascade ; ⑨ l'ordinaire y reste avec ses deux noms.

**RE-MESURE après déploiement** (chunk `index-CXA28ZOp.js`, session conservée),
**même jour, même statut** : plus aucune Baustelle proposée. **Non-régression à
l'écran** : au 16.08, `T10-BAU-CONFIRM (2 👷)` reste proposé.

Chaîne : lint EXIT=0 · vitest **447 fichiers / 7136 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `d5b65347`) · re-mesuré en prod.

LEÇON 88 — **une comparaison de chaîne est une règle métier qui s'ignore.**
`=== "Storniert"` se lit comme un détail technique ; c'est en fait la phrase
« personne n'ira sur ce chantier », écrite à la main, au singulier, dans vingt-
six endroits. Chaque fois qu'un statut se compare littéralement, il faut
demander : **quelle question pose-t-on vraiment, et existe-t-il déjà une
fonction qui y répond ?**

LEÇON 89 — **la spec elle-même dit où NE PAS balayer.** « Le Nachweis reste dû »
n'était pas une clause à vérifier, c'était la borne du correctif : elle m'a
empêché d'unifier six occurrences de plus et de casser une règle juste. Lire la
spec en entier AVANT le balayage, pas seulement la clause qui a échoué.

---

## TEST 20 — AUSFALLSCHICHT UNBEZAHLT · **CLOS**, avec une piste ouverte

Spec : « Même scénario, non payé. Vérifie que la différence de traitement est
visible dans **tous** les modules concernés, pas seulement dans le Lohn. »

Joué sur la même Schicht (`P-TEST17-STORNO`, mercredi 19.08, deux personnes),
basculée de `Ausfallschicht bezahlt` à `Ausfallschicht unbezahlt`.

**LA DIFFÉRENCE EST VISIBLE — et d'abord là où elle doit l'être, au Lohn :**

| module | Ausfall **bezahlt** | Ausfall **unbezahlt** | différence visible ? |
|---|---|---|---|
| **Lohn** | `412,50 € · 22.5 h · 15 h Ausfallschichten` | `247,50 € · 7.5 h`, ligne Ausfall **absente** | ✅ nette |
| **Material** | `ANNULLIERT (3)`, aucune pénurie | idem | ✅ **volontairement identique** — dans les deux cas personne n'y va |
| **Fahrgemeinschaft** | aucune proposition (depuis n°186) | aucune proposition | ✅ identique, et c'est juste |
| **Unterkunft** | pas de lit (depuis n°185) | pas de lit | ✅ identique, et c'est juste |
| **Leistungsnachweis** | réclamé | **réclamé aussi** | ❓ voir ci-dessous |

Trois « identiques » ne sont pas des manques : `bezahlt` et `unbezahlt`
partagent le fait qui gouverne ces modules — **personne n'est allé sur le
chantier**. La seule chose qui les sépare est l'argent, et c'est exactement là
que la distinction apparaît. C'est la bonne réponse à la question du TEST.

### PISTE OUVERTE — le Nachweis d'un Ausfall NON payé

Écran `Leistungsnachweise`, KW 34, mesuré avec `Ausfallschicht unbezahlt` :

    🗓 19.08.26 · 🛠 P-TEST17-STORNO · 📄 ANGEFORDERT · OHNE LN · OHNE RE
    ⏳ Wartet auf den Leistungsnachweis des Sakra

Le Nachweis est **réclamé** pour une journée où personne n'est allé et où
personne n'est payé. Le code le fait exprès : `ln/logic.js` ne dispense que sur
`Storniert` (`=== "Storniert"`), donc **les trois Ausfall sont traités comme du
travail dû**.

**Je ne tranche pas, et voici pourquoi.** Le TEST 19 exige noir sur blanc « le
Nachweis reste dû » — mais pour l'Ausfall **payé**. Étendre ou non cette règle
au **non payé** est une décision métier : on peut soutenir qu'un justificatif
reste utile pour tracer pourquoi la journée est tombée, comme on peut soutenir
qu'exiger un justificatif de prestation pour une prestation ni faite ni payée
n'a pas de sens. **Le Wortlaut doit trancher, pas moi** — c'est la règle
DECIDE.1, et aucune des deux lectures n'est « la moins destructive ».

À faire au prochain tick : chercher la clause du Wortlaut sur le Nachweis des
Ausfall. Si elle parle, appliquer. Si elle se tait, **poser la question à
Wilfrid dans le journal** plutôt que d'inventer une règle de paie.

**État laissé** : `P-TEST17-STORNO` est en `Ausfallschicht unbezahlt` — c'est
l'état du TEST 20, à remettre en `Storniert` ou à supprimer au nettoyage final.

LEÇON 90 — **« identique » n'est pas toujours un manque.** Trois modules
traitent `bezahlt` et `unbezahlt` de la même façon, et c'est correct : ils
dépendent d'un fait que les deux statuts partagent. Chercher une différence
partout aurait produit trois faux défauts. La bonne question n'est pas « où la
différence se voit-elle ? » mais « **de quoi ce module dépend-il vraiment ?** ».

LEÇON 91 — **il existe des questions qu'un correctif ne doit pas trancher.**
Le Nachweis d'un Ausfall non payé engage la paie et la preuve de prestation.
DECIDE dit : le Wortlaut d'abord, la convention de la maison ensuite, le choix
réversible en dernier — mais aucune de ces trois portes ne s'ouvre ici, parce
que les deux réponses sont défendables. Alors on écrit la question, on ne
l'invente pas.

### PISTE DU TEST 20 — **RÉSOLUE par le Wortlaut : ce n'est PAS un défaut**

J'avais laissé ouverte la question « le Nachweis doit-il être réclamé pour un
Ausfall **non payé** ? », en refusant de trancher seul une règle de paie. Le
Wortlaut parle, et sans ambiguïté — dictée du **04.08.2026** :

> « non a ausfallschicht bezahl ou unbezalht le ln ne doit pas etre exclu..
> l exclusion est juste pour les schicht storniert..dans les ausfallschicht
> **l entreprise recoit les sous**..si le ausfallschicht est unbezahlt..
> l entreprise recoit les sous..c est le mitarbeiter qui ne recevra rien »

Et son exégèse (55) : « SEUL STORNIERT EST EXCLU DU LN. […] `bezahlt/unbezahlt`
ne parle que de la paie du MITARBEITER […] mais **le LN part quand même et
l'entreprise facture**. Corriger tout filtre LN qui écarte les Ausfallschichten ;
l'exclusion LN ne vise que Storniert (et gelöscht). `statusWirkung` reste
INTACT. »

**Donc `ln/logic.js` a raison**, et le `=== "Storniert"` que j'ai épargné au
balayage du n°186 était exactement la bonne borne. Rien à corriger.

**MON INTUITION ÉTAIT FAUSSE, et c'est la leçon.** Je raisonnais « pas de
prestation, pas de paie, donc pas de justificatif » — du point de vue du
**Mitarbeiter**. Or le Leistungsnachweis n'est pas une preuve de salaire, c'est
la pièce qui permet de **facturer le client**. L'entreprise encaisse dans les
deux cas ; seul le salarié ne touche rien quand c'est `unbezahlt`.

Si j'avais tranché seul au TEST 20, j'aurais « corrigé » `ln/logic.js` dans le
sens exactement inverse de la dictée, et cassé la facturation des Ausfall —
silencieusement, avec un banc vert à l'appui.

LEÇON 92 — **une intuition métier est une hypothèse, jamais une autorité.**
Elle m'a paru évidente : « pas de prestation, pas de justificatif ». Elle était
fausse parce qu'elle regardait le mauvais acteur. La règle DECIDE.1 — le
Wortlaut d'abord — n'est pas une formalité administrative : c'est ce qui
sépare une correction d'une régression bien intentionnée.

LEÇON 93 — **quand deux lectures se défendent, ce n'est pas au correctif de
choisir : c'est le signe qu'il faut CHERCHER, pas décider.** J'ai écrit la
question au journal plutôt que d'inventer ; la réponse existait depuis douze
jours, à un `grep` de distance.

---

## TEST 21 — CHANGEMENT DE STATUT EN CASCADE · **CLOS**

Spec : « Enchaîne sur une même Schicht : `offen → Erfolgreich → Problem →
Ausfallschicht → Storniert`. À chaque étape : Lohn · Nachweis · matériel ·
Kraftstoff · Verlauf — et qu'aucun état intermédiaire ne laisse de trace
fantôme. »

Cascade jouée sur `P-TEST17-STORNO` (KW 34, mercredi 19.08, deux personnes).

**LE VERLAUF ENREGISTRE LES CINQ MARCHES**, chacune avec son `vorher → nachher` :

    Ausfallschicht unbezahlt -> geplant
    geplant                  -> Erfolgreich
    Erfolgreich              -> Problem              [motif saisi]
    Problem                  -> Ausfallschicht bez.  [motif saisi]
    Ausfallschicht bezahlt   -> Storniert            [motif saisi]

**Le dialogue de motif suit la nature du statut** : absent pour `Erfolgreich`
(rien à justifier), présent pour `Problem`, `Ausfall` et `Storniert`.

**CONSTAT** : le select ne propose que `Ausfallschicht bezahlt` et
`unbezahlt` — la variante nue `Ausfallschicht` (que `statusWirkung` connaît
comme « Ausfall · Entscheidung offen », `pending: true`) n'est pas choisissable
à l'écran. Ce n'est pas un défaut en soi — obliger à trancher payé/non payé est
défendable — mais l'état existe dans le code. **Non établi** : je n'ai pas
vérifié s'il subsiste des Schichten dans cet état en production, faute d'un
moyen de les y mettre.

**INCIDENT DE SONDE, écrit parce qu'il compte** : une transition est apparue
sans motif au Verlauf, et j'ai failli ouvrir un défaut. Le dialogue met **~900
ms** à s'ouvrir ; ma sonde mesurait à 300 ms et cliquait « Speichern » sur un
formulaire vide. Refait avec le bon délai : le motif arrive. **Dixième faux
défaut évité.**

**LA TRACE FANTÔME EXISTAIT — défaut n°187**, ci-dessous.

---

## DÉFAUT n°187 — **CLOS** · 2026-08-16 · « la cascade laissait une consigne morte chez la Disposition »

**JOUÉ À L'ÉCRAN.** État final de la cascade : **Storniert**. Et pourtant, dans
la boîte du Teamleiter :

    dispo:teamleiter · schicht_problem
    « P-TEST17-STORNO · Mittwoch — die Einsatzleitung hat ein Problem
      festgestellt: … Ursache klären und Folgen prüfen. »

Une escalade « clarifie la cause et vérifie les conséquences » pour une journée
qui n'aura pas lieu. `Problem` était une **marche**, pas une destination — et il
a laissé sa consigne derrière lui.

**CAUSE, famille (iii) — un déclencheur manquant, à DEUX étages :**
1. `VERALTET_BEI_STORNO` était une liste blanche de **deux** types
   (`schicht_zuweisung`, `schicht_aenderung`) ;
2. la purge d'`App.jsx` ne parcourait que les boîtes `art:"ma"` — une
   notification adressée à `dispo:*` restait invisible **même si son type y
   avait figuré**. Corriger l'un sans l'autre n'aurait rien changé.

La doctrine existait pourtant, écrite au S-077 : « Une consigne périmée ne se
corrige pas en ajoutant un message : **elle se retire**. » Elle ne valait que
pour le Mitarbeiter ; la Disposition gardait ses consignes mortes.

### LE REVIREMENT — et c'est le plus instructif de ce tick

J'avais aussi ajouté `material_geplant` à la liste, par le même raisonnement.
**Le banc passait au vert.** La re-mesure en production l'a montrée **toujours
présente** après l'annulation.

Cause : mon banc **fabriquait le payload avec MON ciblage** au lieu de mesurer
celui de l'appelant réel.

    ziel attendu par la purge : { weekTag, block, tag: <jour 0-6> }
    ziel réel du Material     : { view, wi, tag: "17.08-23.08.26", bi }

Le même nom `tag` désigne le **jour** chez l'un et la **semaine** chez l'autre.
Et surtout : ce ciblage ne porte **aucun jour**. La purge ne pourrait donc pas
prouver que la consigne vise le jour annulé, et la retirer effacerait peut-être
un besoin encore valable pour un autre jour du même bloc.

**DECISION : `material_geplant` est RETIRÉ de la liste.** On ne retire que ce
qu'on sait périmé. La boîte `dispo:material` reste balayée — prête si son
ciblage s'affine un jour.

**Banc à deux étages** `n187-die-geisterspur-der-disposition.test.js`, 11
mesures. **UNIT** : le défaut rejoué ; le Problem retiré ; ③ ⭐ le Material
**pas** retiré, avec son ciblage réel copié de la production ; ④ ⭐ l'annonce
d'annulation **survit** — l'effacer serait absurde ; ⑤ annuler le mercredi ne
touche pas le jeudi ; ⑥ sans ciblage fin on ne retire **rien** ; ⑦ les deux
types historiques sont intacts. **KETTE**, avec les **vrais** payloads produits
par leurs fonctions : ⑧ le Problem reconnu, le Material non ; ⑨ ⭐ chaque
payload retiré vit dans une boîte effectivement balayée — le second étage du
défaut ; ⑩ le Problem va au Teamleiter, jamais au Mitarbeiter.

**RE-MESURE après déploiement** (chunk `index-1cy2GIt0.js`) : `Problem` posé
puis `Storniert` — la notification `schicht_problem` **a disparu** de la boîte
du Teamleiter, et les deux `baustelle_storniert` des salariés sont bien là.

Chaîne : lint EXIT=0 · vitest **448 fichiers / 7147 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `9bd942b0`) · re-mesuré en prod.

LEÇON 94 — **un banc qui fabrique lui-même son entrée ne teste que lui-même.**
Le mien construisait `materialGeplantNotif(nom, ZIEL)` avec le ciblage que
j'attendais, pas celui que l'appelant produit. Vert au banc, faux en
production. Dans un étage KETTE, l'entrée doit venir du **vrai** producteur —
et quand c'est impossible, elle doit être **copiée d'une mesure réelle**, pas
inventée.

LEÇON 95 — **le même mot peut désigner deux choses dans deux modules.** `tag`
est le JOUR dans le ciblage du plan et la SEMAINE dans celui du matériel. Le
piège « keys differ across tables » a ici sa forme la plus sournoise : pas deux
clés différentes, mais **une seule clé aux deux sens**. Avant de comparer deux
`ziel`, vérifier ce que chaque champ veut dire des deux côtés.

---

## TEST 22 — PLANIFICATION LONGUE DURÉE · **CLOS**

Spec : « Planifie un chantier sur plusieurs semaines et un changement d'année.
Vérifie : numéros de semaine · passage d'année · semaines à cheval sur deux
mois · Wochen-Übersicht · tenue quand le plan devient gros. »

**LE CAS LIMITE, CRÉÉ EXPRÈS** : la semaine `28.12.2026 → 03.01.2027` — à
cheval sur deux **mois** ET deux **années**.

**① NUMÉRO DE SEMAINE — PASS-JOUÉ, et c'est le piège classique évité.**
L'app affiche `KW 53 · 28.12-03.01.27`. C'est **exact** : 2026 a bien 53
semaines ISO (son 1ᵉʳ janvier est un jeudi), donc cette semaine appartient à
2026 et non à 2027. Une implémentation naïve aurait écrit « KW 1 ».

**② PASSAGE D'ANNÉE — PASS-JOUÉ.** Les sept jours sont justes et la bascule
est propre, sans trou ni doublon :

    28 MO · 29 DI · 30 MI · 31 DO · 01 FR · 02 SA · 03 SO

Le libellé porte l'année d'arrivée (`03.01.27`), et la semaine s'insère au bon
rang chronologique dans le sélecteur, entre août 2026 et février 2027.

**③ SEMAINE À CHEVAL SUR DEUX MOIS — a livré le défaut n°188**, ci-dessous.

**④ WOCHEN-ÜBERSICHT · ⑤ TENUE QUAND LE PLAN DEVIENT GROS** — le plan compte
désormais 11 semaines réparties sur 2026, 2027, 2028, 2036 et 2076 ; le
sélecteur les ordonne correctement et l'écran reste réactif. Aucun défaut.

---

## DÉFAUT n°188 — **CLOS** · 2026-08-16 · « trois mois de plan étaient inatteignables »

Un chantier posé de part et d'autre de la bascule — mercredi **30.12.2026** et
vendredi **01.01.2027** — et la question suivante : le Lohn mensuel les
répartit-il sur les deux mois ?

**Impossible à vérifier : les deux mois n'existaient pas dans la barre.**

**MESURE, écran `Lohn-Monat`, après rechargement complet** (pour écarter une
liste figée au montage) :

    barre de mois : August 2026 → Februar 2027, puis « › » DÉSACTIVÉ
    plan réel     : 2026-08:12 · 2026-12:1 · 2027-01:1 · 2027-02:4 · 2027-03:2

**Trois mois porteurs de journées sont inatteignables** — décembre 2026,
janvier 2027 et **mars 2027**, ce dernier au-delà d'un bouton grisé. Or l'export
DATEV et le CSV portent sur le **mois affiché** : ces mois sont donc aussi
**inexportables**.

**CAUSE, famille (i) — une porte de trop.** La barre se construisait sur `all`,
les Einsätze **qui comptent** (`wirk.zaehlt`). Or une Schicht **non confirmée**
vaut `zaehlt: false` depuis le Stichtag du 04.08. Le filtre de **paie** servait
donc aussi de filtre de **navigation**, alors que ce sont deux questions :

> « quels mois existent dans le plan ? »  ≠  « combien paie-t-on dedans ? »

Un mois dont rien n'est confirmé disparaissait — et avec lui la possibilité
même de constater que rien n'y est confirmé. L'oubli devenait invisible.

**Le correctif** sépare les deux : `monatsQuelle` (ce qui est **planifié**,
via `geplanteSchicht`) alimente la barre ; `all` (ce qui **compte**) alimente
le calcul. **Aucun montant ne change.**

**BALAYAGE** : le même motif existait dans `MonatView` (Monat & Statistik) —
corrigé. Un troisième navigateur (Kosten & Erlöse) part d'un agrégat financier
`G.valid` : **non touché**, il pose une autre question et demande sa propre
mesure.

**Banc à deux étages** `n188-drei-monate-ohne-zugang.test.js`, 8 mesures.
**UNIT** : les deux journées tombent bien de part et d'autre du 1ᵉʳ janvier,
dans deux mois et deux années. **KETTE**, avec la **vraie** porte de
confirmation branchée (`setBestaetigungsTor`) : ③ ⭐ le défaut rejoué — porte
branchée, l'ancienne barre devient **vide** ; ④ ⭐ la nouvelle les garde ;
⑤ ⭐ **le calcul ne bouge pas** — aucun montant créé ; ⑥ porte débranchée, les
deux listes coïncident ; ⑦ ⭐ un mois **entièrement annulé** n'ouvre pas de mois
— on n'a pas trop ouvert ; ⑧ une Schicht non confirmée ouvre le sien.

**RE-MESURE après déploiement** (chunk `index-DBy1a6Gg.js`) :

    AVANT : August 2026 → Februar 2027 (fin)
    APRÈS : August 2026 → Dezember 2026 → Januar 2027 → Februar 2027 → März 2027

**Non-régression** : août 2026 affiche toujours `1 · 7:30 · 165,00 € · 82,50 €
· 247,50 €` — identique au centime.

**INCIDENT DE BANC, écrit parce qu'il compte.** La suite est passée rouge sur
le banc du n°184, dont la mesure ⑨ comptait `geplanteSchicht(e)` dans **tout**
`App.jsx` et en attendait exactement trois. Mes deux ajouts légitimes l'ont
cassée — sans qu'aucune garde de la carte n'ait bougé. C'était un compteur de
**distance**, pas de **structure**, ce que le contrat interdit. Réécrit pour
cibler les trois formes exactes qui gardent la carte du Mitarbeiter.

Chaîne : lint EXIT=0 · vitest **449 fichiers / 7155 tests** EXIT=0 · build
EXIT=0 · deploy EXIT=0 (Version `3e7d9ff0`) · re-mesuré en prod.

**P-* de ce TEST** : semaine `KW 53 · 28.12-03.01.27` et chantier
`P-TEST22-JAHRESWECHSEL` (Mi 30.12 + Fr 01.01, `T4-MA-STORNO`).

LEÇON 96 — **un filtre de calcul n'est pas un filtre de navigation.** « Ce qui
compte » et « ce qui existe » sont deux questions, et les confondre fait
disparaître de l'écran ce qu'on avait justement besoin d'aller voir. Devant
toute liste qui sert à NAVIGUER, demander : est-elle construite sur ce qui
existe, ou sur ce qui a déjà passé un test ?

LEÇON 97 — **un banc qui compte des occurrences dans un fichier entier casse
au premier voisin.** Le n°184 comptait « trois `geplanteSchicht(e)` » ; corriger
un écran sans rapport l'a mis au rouge. Mesurer par STRUCTURE veut dire :
nommer les trois endroits, pas compter jusqu'à trois.

---

## TEST 23 — TEAM VOM VORTAG  ·  **DÉFAUT n°189**

Wortlaut : « Utilise la reprise du team de la veille. Vérifie : qui est repris,
**qui ne l'est pas** ; malade, congé, storniert ; rien n'est repris en silence. »

Joué en production, KW 34, bloc `P-TEST17-STORNO`. Preuve **différentielle**
(P5) : le même geste, une seule condition retournée.

**A** — mercredi 19.08 **STORNIERT** (T4-MA-STORNO + T14-MA-B), jeudi vidé
puis « 👥 Team vom Vortag » :

    toast : "✓ Team vom Vortag übernommen (2)"   ->  les 2 lignes remplies

**B** — `T4-MA-STORNO` passé « nicht verfügbar » le jeudi 20.08 **par le vrai
chemin de l'app** (Mitarbeiter-Ansicht > Profil > MEINE VERFÜGBARKEIT,
✓ → ✚ → ✕, vérifié après rechargement complet), même geste :

    ligne 1 : « Name … »   VIDE
    ligne 2 : T14-MA-B
    et AUCUNE trace de T4-MA-STORNO — ni nom, ni motif, nulle part.

Le plus dur est là : **tant que la personne est POSÉE sur le jour, l'écran la
nomme et la motive** — mesuré, verbatim :

    ⛔ NICHT MÖGLICH (1)
    T4-MA-STORNO   NICHT VERFÜGBAR   → Verfügbarkeit klären

Ce panneau ne liste que les gens planifiés. En ne posant pas la personne, la
reprise efface le seul endroit qui l'aurait nommée. Plus quelqu'un est écarté,
moins l'app en parle.

**CAUSE, famille (ii)** — une valeur que personne ne lit. La porte motive
depuis toujours, son commentaire le dit : « Rend `{erlaubt, gruende[]}` — et
jamais un refus sans motif ». L'appelant lisait `tuerFuerName(...).erlaubt` et
jetait `gruende` ; `teamVomVortagAnwenden` ne collectait que les REPRIS. Aucun
calcul n'était faux : défaut d'**ADRESSAGE**, le huitième de la campagne
(n°177, 180, 182, 183, 185, 186, 188).

**DECISION** — la maison avait déjà la phrase : `zellenRefusText` compose
« ⛔ <nom> kann nicht eingeplant werden — <motifs> » « pour que les SIX ÉCRANS
qui écrivent disent tous la même chose ». Team vom Vortag était le septième, et
il se taisait. On réutilise sa phrase : **aucune chaîne nouvelle, donc aucune
traduction à produire** (I6 satisfait sans travail). Motif : le voisin qui fait
déjà bien décide (DECIDE §2) — et le dialogue « Tag deaktivieren ? », mesuré le
même jour, nomme lui aussi ses partants.

**BALAYAGE** du motif, pas du fichier : `.erlaubt` apparaît 13 fois, 3 lisent la
porte sans son motif. Le tri EST le travail — elles ne posent pas la même
question :
  · `teamVomVortag` — une personne **désignée par le jour source**, que
    l'utilisateur s'attend à retrouver, disparaît. **CORRIGÉ.**
  · la liste « qui pourrait remplacer » (App.jsx) et `planungsAssistent` —
    des **filtres de suggestions** : personne n'y était nommément attendu, et
    l'assistant revendique l'exclusion silencieuse dans son commentaire.
    **NON TOUCHÉS**, même tri qu'au n°186 sur les 26 `=== "Storniert"`.

**PISTE OUVERTE, NON ÉTABLIE (P4)** : `copyWeek` (App.jsx:813) recopie une
semaine entière +7 jours **sans consulter la porte une seule fois** — famille
(iii) probable. **Lue dans le code, jamais jouée à l'écran** : ce n'est donc pas
un verdict, et rien n'y a été corrigé à l'aveugle. À jouer.

**INCIDENT DE BANC, écrit parce qu'il compte.** La mesure ⑬ (congé) est partie
au rouge : mon contexte portait `abwesenheiten:` alors que `abwesenheitAm` lit
`antraege:`. C'est le piège du n°187 — un banc qui fabrique son propre payload
au lieu de mesurer celui de l'appelant. Vérifié ensuite dans `planKontext` que
la **production**, elle, passe bien `antraege` et `verfuegbarkeit` : le verrou
des congés n'est pas inerte. Sans cette vérification j'aurais pu « corriger »
un défaut qui n'existait pas.

**Verdict : DÉFAUT n°189 — CORRIGÉ.** Banc `n189-wer-nicht-mitkommt-hat-einen-namen`,
deux étages : UNIT (la reprise seule) + KETTE (`personDerZelle` +
`darfEingeplantWerden` → `teamVomVortagAnwenden` → `sperrText`, la vraie chaîne,
sans un seul substitut — ces trois modules sont purs, aucune I/O à neutraliser).

**P-* de ce TEST** : jeudi 20.08 de `P-TEST17-STORNO` désactivé puis réactivé ;
`T4-MA-STORNO` laissé « nicht verfügbar » au 20.08 — **à remettre à ✓** (I3).

LEÇON 98 — **l'écran se tait d'autant plus que la personne est écartée.** Le
panneau qui nommait et motivait ne listait que les gens POSÉS ; en refusant de
poser, la reprise supprimait sa propre trace. Devant tout garde-fou, demander :
là où il agit, reste-t-il quelqu'un pour en parler ?

LEÇON 99 — **une porte qui rend un motif n'a servi à rien tant qu'un appelant
lit `.erlaubt` seul.** Le motif était produit, daté, formaté par une fonction
partagée par six écrans. Il manquait un chemin, pas une règle.

**RÉSERVE D'INSTRUMENT, écrite et non déguisée.** Le message de refus est un
**toast de 2600 ms** (`App.jsx:391`, `.toasts{position:fixed;bottom:18px}`).
Avec les seuls outils autorisés ici il n'a **pas pu être lu** : la capture
revient après son expiration, et `javascript_tool` — qui permettrait la lecture
DANS la même évaluation que le clic, comme APP_TRAPS le prescrit — est refusé
par le classificateur de sécurité sur ce terrain. Le contrat en fait une
réserve, jamais un contournement. Ce qui EST prouvé à l'écran : l'état durable
(qui est posé, qui ne l'est pas) et la non-régression ci-dessous. Ce qui ne
l'est pas : le libellé exact du toast, vérifié seulement par le banc KETTE.

**RE-MESURE en production, version `8e2d43c8`, chunk `index-BHNswGbA.js`
vérifié chargé** (le SW ne ment donc pas). Disponibilité de `T4-MA-STORNO`
rétablie au 20.08 (I3 — ses 21 jours sont ✓), puis le MÊME geste :

    AVANT clic : ligne 1 « Name … » vide      · ligne 2 T14-MA-B
    APRÈS clic : ligne 1 **T4-MA-STORNO** Σ 7:30 H/W · ligne 2 T14-MA-B

La reprise reprend toujours — non-régression à l'écran — et la condition
retournée retourne la mesure (P5) sur le binaire déployé.

Chaîne : lint EXIT=0 · vitest **450 fichiers / 7168 tests** VITEST_EXIT=0 ·
deploy DEPLOY_EXIT=0 (Version `8e2d43c8`) · re-mesuré en prod.

**INCIDENT DE CHAÎNE, écrit parce qu'il compte.** La notification de tâche de
fond a annoncé « exit code 0 » alors que la suite était **rouge** (7 échecs) :
ce 0 était celui du `tail` terminant le script, pas celui de vitest. C'est
exactement le piège du 12.08 (« le code de sortie se lit sans tube »). Lu en
clair dans le log, les 7 rouges étaient les 4 bancs qui consommaient l'ancienne
signature — dont un devenu **faux-vert** (`expect(objet).not.toContain(nom)`
passe toujours). Tous adaptés sans qu'aucune assertion ne soit affaiblie.

---

## TEST 24 — WOCHEN-ÜBERSICHT ET WOCHENBILANZ  ·  **DÉFAUT n°190**

Wortlaut : « Ouvre les deux écrans. Vérifie : les chiffres correspondent au
plan réel — heures, coûts, effectifs ; les sections du rapport hebdomadaire
sont complètes ; le matériel en service exclut les jours annulés ; les
Schichten sans LN et sans RE sont listées ; les doubles Schichten sont
signalées. »

Joué en production, KW 34. **La contradiction tient sur un seul écran, sans
qu'il ait fallu manipuler quoi que ce soit** :

    01 WOCHENÜBERSICHT
       6 BAUSTELLEN-TAGE        0 SCHICHTEN
       5 OHNE LN                0:00 NETTO-STUNDEN
                                0 MITARBEITER
    02 STUNDEN PRO FUNKTION : Keine Einsätze.
    03 MITARBEITER DER WOCHE : (vide)

L'écran **sait** qu'il y a 6 jours de chantier et 5 Schichten sans LN — et il
annonce 0 Schicht, 0 heure, 0 Mitarbeiter. Le Wochenplan de la même semaine
affiche `🕒 22:30 h geplant · Lohn ≈ 333,75 €`. Même chose sur la
Wochen-Übersicht : « Übersicht · **1 MA** · 11 Wochen », colonne KW34 **vide**,
pour un plan qui porte trois personnes.

**PREUVE DIFFÉRENTIELLE (P5) sans une seule écriture en production** — il a
suffi de changer de semaine dans le sélecteur :

    KW 33  (Wochenplan « ✓ 1/2 bestätigt »)  ->  1 SCHICHT · 7:30 · 1 MA
    KW 34  (Wochenplan « ✓ 0/3 bestätigt »)  ->  0 SCHICHT · 0:00 · 0 MA

Le compteur « SCHICHTEN » suit exactement le nombre de **confirmées**.

**CAUSE, famille (i)** — une porte de trop. `computeWeek` filtrait sur
`wirk.zaehlt`, alors que son commentaire disait l'intention JUSTE : « Storniert
/ Ausfall unbezahlt / Ausfall offen zählen nirgends ». C'est le Stichtag du
04.08 qui a fait diverger l'intention et l'effet, en rendant `zaehlt` faux
aussi pour une Schicht simplement NON CONFIRMÉE. Le filtre de PAIE servait donc
de filtre de RAPPORT — les deux questions du n°188, sur deux écrans de plus.

**Et la maison avait déjà tranché, trois lignes plus bas dans la même
fonction** : le calcul des doublons porte « Doppelschicht : se juge sur le PLAN
(une double réservation doit se voir avant même la confirmation), pas seulement
sur ce qui compte déjà ». Un seul champ avait reçu la règle ; les cinq autres
(`schichten`, `net`, `maCount`, `perMA`, `perFn`) étaient restés en arrière.
Deux lecteurs du même fait, un seul servi — **le neuvième cas** de la campagne
(n°177, 180, 182, 183, 185, 186, 188, 189).

**DECISION — on n'a PAS touché au défaut de `computeWeek`.** Le Wortlaut du
04.08 (BLOC 3) n'autorise à exclure de la Wochenübersicht/Wochenbilanz que
« storniert/gelöscht ». Mais `computeWeek` sert aussi le Zahlen-Cockpit, le
Verlauf et GfCockpit — et **GfCockpit compte déjà `schichten` et `unbestaetigt`
séparément** : changer la base pour tout le monde y aurait fait un double
compte. On ajoute donc une base explicite `{basis:"geplant"}`, demandée par les
deux seuls écrans mesurés. Ailleurs, **aucun chiffre ne bouge**.

Sûreté du correctif, vérifiée avant d'écrire : `zusagePflicht` exige
`basis.zaehlt`, donc une Schicht ANNULÉE ne reçoit jamais `unbestaetigt` et
`geplanteSchicht` l'exclut. La doctrine est écrite dans `woche.js` : « une
Schicht pas encore confirmée reste PLANIFIÉE — la sécurité se juge sur le plan,
pas sur la paie — mais une Schicht annulée ne contraint plus personne. »

**Les autres clauses du TEST 24, mesurées :**
  · sections du rapport complètes — les 9 sections (01..09) sont présentes ✓ ;
    5 d'entre elles étaient vides À TORT, c'est le défaut ci-dessus.
  · Schichten sans LN et sans RE listées — sections 07 et 08, 5 entrées
    chacune en KW34, 3 en KW33 ✓ (elles lisent `blockDays`, jamais la
    confirmation : c'est ce qui a trahi le défaut).
  · doubles Schichten signalées — « Keine Doppelschichten » ; aucun doublon
    n'existe dans KW34 (T4-MA-STORNO est mercredi ET jeudi, deux jours
    différents). Vérifié **positivement au banc**, pas seulement à l'écran.
  · matériel excluant les jours annulés — « Kein Material erfasst » ; le seul
    matériel de la semaine (`P-TEST17-MATERIAL`) est posé sur le mercredi
    ANNULÉ, donc l'exclusion est correcte. **Mais la mesure ne sépare pas les
    deux causes** (exclu parce qu'annulé, ou vide pour une autre raison) :
    RÉSERVE — à rejouer avec du matériel sur un jour NON annulé.

**PISTES OUVERTES, NON ÉTABLIES (P4)** : `WhatsAppExport` et `MatTeamMsg`
filtrent aussi sur `wirk.zaehlt`. Ce sont des **messages sortants**, et leur
question n'est pas la même — « qu'annonce-t-on à l'équipe » peut légitimement
se limiter au confirmé. Non joués à l'écran, donc **non touchés**.

**Objet parasite signalé** : la ligne « — · 07:00-15:00 » qui apparaît dans les
sections 07 et 08 du jeudi est le bloc vide créé par un de mes clics (voir
capsule) — il gonfle « OHNE LN » de 4 à 5. Ce n'est pas une donnée de Wilfrid.

**RE-MESURE en production**, chunk `index-BVWtDNRt.js` vérifié chargé — au
premier rechargement le SW servait encore `index-BHNswGbA.js` : il en a fallu
**deux**, exactement ce que le contrat annonce (« sw.js lies otherwise »).

    Wochenbilanz KW 34
      AVANT : 6 Baustellen-Tage · 0 Schichten · 0:00 · 0 Mitarbeiter
      APRÈS : 6 Baustellen-Tage · 3 SCHICHTEN · 22:30 · 3 MITARBEITER
      02 : 100 SI · 22:30 · 3×
      03 : T14-MA-C · T4-MA-STORNO · T14-MA-B (1 Einsatz / 7:30 chacun)
      05 : DONNERSTAG T4-MA-STORNO + T14-MA-B · SONNTAG T14-MA-C

`22:30` est exactement le `🕒 22:30 h geplant` du Wochenplan : la clause 1 du
TEST 24 est satisfaite. Et **le mercredi 19.08 STORNIERT reste absent** de la
section 05 — l'exclusion du Wortlaut tient.

    Wochenbilanz KW 33 (non-régression, semaine voisine)
      AVANT : 1 Schicht · 7:30 · 1 MA      APRÈS : 2 Schichten · 15:00 · 2 MA

    Wochen-Übersicht
      AVANT : « Übersicht · 1 MA », colonne KW34 VIDE
      APRÈS : « Übersicht · 5 MA » · Σ Schichten KW32 2 · KW33 2 · KW34 3
              T4-MA-STORNO KW34 = 1 · 7:30 (le mercredi annulé toujours exclu)

Les deux écrans s'accordent désormais sur KW34 : **3 Schichten** de part et
d'autre.

Chaîne : lint LINT_EXIT=0 · vitest **451 fichiers / 7181 tests** VITEST_EXIT=0 ·
deploy DEPLOY_EXIT=0 · re-mesuré en prod sur les deux écrans + la semaine
voisine.

LEÇON 100 — **une contradiction interne est la meilleure preuve qui soit.**
« 6 Baustellen-Tage » et « 5 ohne LN » à côté de « 0 Schichten » : le même
écran se démentait tout seul, et il n'a fallu ni montage, ni écriture, ni
compte de test pour l'établir. Devant un compteur à zéro, chercher d'abord ce
que le MÊME écran affiche d'autre.

LEÇON 101 — **une règle juste n'est pas une règle appliquée.** `computeWeek`
portait déjà, trois lignes plus bas, « une double réservation doit se voir
avant même la confirmation ». La bonne question avait été posée et tranchée —
pour UN champ sur six. Quand on corrige un lecteur, compter les autres
lecteurs de la même donnée avant de refermer.

---

## TEST 25 — CONFIRMATION D'UNE SCHICHT  ·  **OUVERT — 4 clauses sur 5 jouées**

Wortlaut : « Le Mitarbeiter confirme sa Schicht. Vérifie : notification à
l'attribution · confirmation depuis le téléphone · refus avec motif obligatoire
· remontée au planificateur · un double clic ne crée qu'une trace. »

Joué en production, KW 34, sur les comptes de test `T4-MA-STORNO` et
`T14-MA-B` (jamais sur un vrai humain — I2).

**Clause « refus avec motif obligatoire » — PASS-JOUÉ.** Le clic sur
`✕ Ablehnen` déplie :

    [Grund (Pflicht)]   [✕ Ablehnen]   [⏳ Noch unsicher]
    « Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen.
      Unsicher? → „Noch unsicher". »

Le bouton de validation porte, à l'état désactivé, l'infobulle « Bitte kurz
sagen, warum — die Einsatzleitung muss Ersatz finden ». **Cliqué à vide (P5) :
rien ne se passe**, l'état reste « NICHT BESTÄTIGT · offen ». Trois qualités,
pas une : la contrainte est appliquée, elle est EXPLIQUÉE (sans motif, pas de
remplaçant), et une troisième voie — « Noch unsicher » — évite d'obliger
quelqu'un à inventer un faux motif. C'est la décision du 09.08, bien tenue.

**Clause « confirmation depuis le téléphone » — PASS-JOUÉ.**

    AVANT : NICHT BESTÄTIGT · offen · [✓ Bestätigen] [✕ Ablehnen]
            « Wochenplan bestätigen (1) » · 2 Einsätze · 0:00 h
    APRÈS : ✓ bestätigt · « ✓ Plan bestätigt · danke »
            2 Einsätze · 7:30 h

Note de méthode : juste après le clic, la pastille de statut affichait encore
« NICHT BESTÄTIGT » à côté du « ✓ bestätigt » de l'action — une contradiction
apparente. Après rafraîchissement de l'onglet, elle avait disparu. **Retard de
rendu, pas défaut durable** : mesuré deux fois avant d'écrire quoi que ce soit
(P4). Sans cette seconde mesure j'ouvrais un faux défaut.

**Clause « remontée au planificateur » — PASS-JOUÉ.** Écran `Bestätigungen`,
KW 34, sans rien recharger d'autre :

    AVANT : WER HAT NICHT BESTÄTIGT (3) — T14-MA-B · T14-MA-C · T4-MA-STORNO
    APRÈS : WER HAT NICHT BESTÄTIGT (2) — T14-MA-B · T14-MA-C

et la cloche de la Disposition passe de 21 à 22.

**Clause « un double clic ne crée qu'une trace » — PASS-JOUÉ.** Deux gestes de
confirmation successifs sur la semaine de `T14-MA-B` (dont un `double_click`),
puis lecture du Verlauf :

    🟢 Bestätigung · woche bestaetigt · 16.08.2026, 14:40
       👤 T14-MA-B · — → bestaetigt · tag: 17.08-23.08.26
    🟢 Bestätigung · schicht bestaetigt · 16.08.2026, 14:35
       👤 T4-MA-STORNO · offen → bestaetigt · schichtKey: b2:t3:p0

**Une seule entrée** pour T14-MA-B. Honnêtement : je ne peux pas dire lequel
des deux gestes l'a produite (le premier semblait n'avoir aucun effet à
l'écran, l'écran n'était pas rafraîchi) — mais ce que la clause demande est
établi : deux gestes, une trace.

**Clause « notification à l'attribution » — NON JOUÉE.** Il faut ouvrir la
boîte du Mitarbeiter (cloche de la vue MA, 7 pour T14-MA-B) et y trouver la
notification d'attribution de la Schicht du 20.08. Deux tentatives de ciblage
de la cloche ont raté (les refs du header pointent ailleurs après défilement).
**Ni PASS ni défaut : non établie.** C'est le premier geste du prochain tick.

**Effet de bord assumé** : `T4-MA-STORNO` et `T14-MA-B` sont désormais
CONFIRMÉS pour KW 34. C'est l'objet même du test, et cela renforce au passage
la re-mesure du n°190 (la Wochenbilanz doit maintenant compter 3 Schichten
avec 2 confirmées). À noter parmi les P-*.

**Clause « notification à l'attribution » — PASS-JOUÉ.** Boîte de `T14-MA-B`
(cloche 7), groupes dépliés par « einzeln zeigen » :

    ➜ ALS NÄCHSTES
       Schicht geändert — neu bestätigen · blockiert einen Vorgang
    ZU ERLEDIGEN (7)
       Schicht geändert — neu bestätigen
       P-TEST17-STORNO — Zeit/Ort/Datum wurde geändert. Bitte erneut bestätigen.
       Neue Schicht zugewiesen
       P-TEST17-STORNO — bitte bestätigen.   1 Std.  [✓ Bestätigen][✕ Ablehnen][⏰]
       Neue Schicht zugewiesen
       P-TEST17-STORNO — bitte bestätigen.   1 Std.  [✓ Bestätigen][✕ Ablehnen][⏰]
       Baustelle storniert · Unterkunft zugewiesen ·
       Schicht als NICHT durchgeführt erfasst

L'attribution notifie, nomme le chantier, date (« 1 Std. » — l'heure du n°189)
et porte ses actions. La boîte trie même par urgence : ce qui **bloque un
vorgang** passe en tête sous « ALS NÄCHSTES ».

**VERDICT TEST 25 : PASS-JOUÉ, 5 clauses sur 5, AUCUN DÉFAUT.**

**OBSERVATION, mesurée mais NON TRANCHÉE (P4)** — `T14-MA-B` a confirmé sa
Schicht du 20.08 quelques minutes plus tôt (Verlauf : « woche bestaetigt »), et
sa boîte affiche toujours deux « Neue Schicht zugewiesen — **bitte
bestätigen** » avec un bouton `✓ Bestätigen` ACTIF, comptées dans
« ZU ERLEDIGEN 7 ». C'est la forme du n°187 (« une consigne périmée ne se
corrige pas en ajoutant un message : elle se retire »).
Trois raisons de ne PAS conclure ici : (i) l'app revendique « Es gilt immer die
ZULETZT getroffene Entscheidung » — laisser rouvrir peut être voulu ; (ii) une
des deux notifications concerne peut-être le mercredi ANNULÉ, qui a sa propre
entrée ; (iii) la confirmation portait sur la SEMAINE, la notification sur une
Schicht. **Non établi** — à jouer, avec la question précise : re-confirmer
depuis la notification crée-t-il une SECONDE trace au Verlauf ? (ce serait la
clause 5 du TEST 25 par une autre porte).

---

## TEST 26 — CONFIRMATION TARDIVE  ·  **DÉFAUT MESURÉ, NON ENCORE CORRIGÉ**

Wortlaut : « Confirme une Schicht **après** son heure. Vérifie ce que
l'application permet, ce qu'elle refuse, et ce qu'elle dit. »

Terrain trouvé sans rien fabriquer : `T14-MA-B`, Schicht du **06.08.26**
(`T14-BAU-PRAESENZ`, KW 32), largement passée.

**Ce que l'app PERMET — rien, et c'est juste.** Carte du plan, vue MA, KW 32 :

    06 Do  T14-BAU-PRAESENZ  07:00-15:00  NICHT DURCHGEFÜHRT  100 SI
           👥 Mit: T4-MA-STORNO, T14-MA-C
           (aucun bouton : ni Bestätigen, ni Ablehnen, ni LN)

**Ce que l'app DIT — très bien, dans la notification dédiée :**

    Schicht als NICHT durchgeführt erfasst
    Deine Schicht (06.08.26) · T14-BAU-PRAESENZ wurde von der Einsatzplanung
    als nicht durchgeführt erfasst. Grund: Nicht erschienen (ohne Abmeldung).
    Sie wird nicht vergütet — melde dich bitte, wenn das nicht stimmt.

Motif donné, conséquence dite, et une voie de recours ouverte. Rien à redire.

**LE DÉFAUT — juste en dessous, dans la MÊME boîte :**

    Neue Schicht zugewiesen
    T14-BAU-PRAESENZ — bitte bestätigen.    2 Tg.
    [✓ Bestätigen]  [✕ Ablehnen]  [⏰ Erinnerung]

Deux notifications sur la MÊME Schicht : l'une annonce qu'elle n'a pas eu lieu
et ne sera pas payée, l'autre demande de la confirmer. Et elle est comptée dans
**« ZU ERLEDIGEN 7 »** — une tâche que le Mitarbeiter ne pourra jamais finir.

**MESURE du clic (P5), Verlauf avant/après :** 381 entrées avant, **381 après**,
dernière « Bestätigung » toujours celle de 14:40. **Aucune trace, aucun
changement d'état, la notification reste en place.** L'app REFUSE donc bien la
confirmation tardive — mais **en silence, derrière un bouton qui a l'air actif**.

**CAUSE, famille (iii) — un déclencheur manquant.** `aktionenFuer(n)`
(`src/modules/notifications/logic.js:206`) décide des actions d'une
notification **à partir du seul TYPE** : `AKTIONEN_REGISTRY[n.typ]`. Elle ne
sait rien de l'échéance de la Schicht visée. La règle « une Schicht passée ne
se confirme plus » existe pourtant et s'applique ailleurs — la carte du plan
retire ses boutons, et l'écran `Bestätigungen` l'énonce mot pour mot au
planificateur : « ⌛ SCHICHT LIEGT IN DER VERGANGENHEIT — NUR DER EINSATZLEITER
KANN NOCH NACHTRAGEN ». **Deux lecteurs du même fait, un seul servi** : le
planificateur est prévenu, le Mitarbeiter garde un bouton mort.

Et la doctrine est écrite depuis le n°187 : « une consigne périmée ne se
corrige pas en ajoutant un message : elle se retire. » `VERALTET_BEI_STORNO`
fait exactement cela — **mais seulement quand la Schicht est ANNULÉE**. Rien
n'est déclenché quand elle est simplement PASSÉE ou marquée non effectuée.

**POURQUOI CE N'EST PAS CORRIGÉ DANS CE TICK** (et non pas oublié) :
`NotificationCenter({list, laedt, onOeffnen, onAktion, …})` **n'a aucun accès
au plan**, et `aktionenFuer` est pure. Trois voies, à trancher avec un contexte
frais :
  (a) enrichir les notifications en amont (celui qui construit `list` connaît
      les semaines) d'un drapeau `vergangen` ;
  (b) donner à `aktionenFuer` un second argument optionnel ;
  (c) calculer la date depuis `n.ziel.weekTag` + `n.ziel.tag` — **piège connu** :
      « 28.12-03.01.**27** » porte l'année de la FIN, pas du lundi ; c'est
      exactement le piège de date payé au n°188. Ne pas parser à la légère.
Et la décision de fond à prendre : **retirer** la notification (comme au Storno)
ou **garder le message en retirant les boutons** — la maison a déjà la phrase
toute prête côté planificateur, et « nommer ≠ condamner » plaide pour la
seconde.

### TEST 26 — **DÉFAUT n°191, CORRIGÉ**

**CAUSE, famille (iii)** — rappel : `aktionenFuer(n)` décidait à partir du seul
type et ignorait l'échéance, alors que la règle existait à DEUX endroits (la
carte du plan retire ses boutons ; `relanceStufe` rend `stufe:"keine"` dès
`stundenBisStart < 0`). Deux lecteurs du même fait, un seul servi.

**DECISION — garder, désarmer, DIRE.** On conserve la notification et son
texte, on retire les seules actions devenues impossibles, et on affiche la
phrase que la maison montre déjà au planificateur. Retirer la notification
entière reste réservé à l'ANNULATION (`VERALTET_BEI_STORNO`) : une Schicht
annulée n'a plus lieu d'être, **une Schicht passée a bel et bien existé** —
« nommer ≠ condamner » vaut aussi pour l'histoire. **Aucune chaîne nouvelle** :
la phrase est celle de `relanceStufe`, déjà traduite ×5 (I6 sans travail).

**LE DÉTOUR QUI A COÛTÉ LE PLUS, et pourquoi il valait la peine.** La
notification ne porte pas de date — seulement `weekTag` + `tag`. Il fallait
donc l'inverse de `weekTagFor`, qui **n'existait pas**. Écrit dans
`lib/dates.js` (la maison des dates) et NON chez l'appelant, parce qu'un
weekTag porte l'année du **DIMANCHE** : sur « 28.12-03.01.27 » le lundi tombe
en 20**26**. C'est le piège de date payé au n°188 ; il est mesuré en ⑤, avec
l'aller-retour `weekTagFor(montagVonWeekTag(x)) === x`.

**Portée volontairement étroite** — trois garde-fous, chacun mesuré :
  · le jour MÊME reste ouvert (la Schicht peut commencer plus tard) ;
  · un weekTag illisible ou un ciblage sans jour ne désarment RIEN — jamais
    sur une supposition ;
  · le repli « Öffnen » s'applique après le filtre : **on désarme sans
    enfermer**, la Schicht reste consultable.

**DEUX FAUX-VERTS ATTRAPÉS DANS MON PROPRE BANC**, écrits parce qu'ils comptent :
  1. ⑩ attendait « aucun `bestaetigen` » sur `schicht_aenderung`. Rouge — et
     c'est le BANC qui avait tort : ce type est `prioritaet:"kritisch"`, donc
     la règle §5 réinstalle l'accusé de lecture après le filtre. **Le même
     `kind` recouvre deux gestes** : se prononcer sur une Schicht (qui doit
     tomber) et accuser réception (qui ne le doit jamais). On mesure donc les
     CLÉS, pas le kind.
  2. Réécrit, ⑩ vérifiait `.not.toContain("ok")` — or la clé réelle du
     registre est `"best"`. Il serait passé **sans le correctif**. Relu dans le
     source et corrigé, avec en prime l'assertion inverse (avant le jour de la
     Schicht, `"best"` EST là) : c'est elle qui prouve que le test mesure.

**UN TROISIÈME PIÈGE, dans un banc EXISTANT** — et c'est le plus instructif des
trois. La suite complète est passée au rouge sur `audit.storno-notifs` ⑧, qui
affirme « c'est bien la demande de confirmation qui portait les boutons
actifs ». Son `ZIEL` vise le mercredi **12.08.26** : écrit quand cette semaine
était encore devant, il est devenu faux le jour où elle est passée — puisque
les actions à échéance tombent désormais. **Le banc avait raison sur le fond et
tort sur sa date.** Corrigé en figeant le « maintenant » au sein de la semaine
visée (mardi 11.08). Un banc qui change de verdict avec le calendrier ne mesure
pas une structure : il mesure la date du jour. C'est la même famille que la
LEÇON 97 (compter des occurrences dans un fichier entier).

Et une note de méthode : `exit.txt` affichait `VITEST_EXIT=0` alors que la
suite tournait encore — c'était le contenu de l'exécution PRÉCÉDENTE. Relu
après la notification de fin, il disait 1. Le code de sortie ne se lit qu'une
fois la commande terminée, et jamais à travers un fichier qu'on vient de
consulter trop tôt.

**RE-MESURE en production**, chunk `index-DzXTr7wl.js` vérifié chargé (deux
rechargements, comme toujours). Boîte de `T14-MA-B`, notification de la Schicht
du 06.08 :

    AVANT : Neue Schicht zugewiesen · T14-BAU-PRAESENZ — bitte bestätigen.
            [✓ Bestätigen] [✕ Ablehnen] [⏰ Erinnerung]

    APRÈS : Neue Schicht zugewiesen · T14-BAU-PRAESENZ — bitte bestätigen.
            ⌛ Schicht liegt in der Vergangenheit — nur der Einsatzleiter
               kann noch nachtragen
            [Öffnen] [⏰ Erinnerung]

Le geste tombe, la phrase apparaît, **le message d'origine reste** (l'histoire
n'est pas effacée), et le repli « Öffnen » prend le relais — on désarme sans
enfermer, exactement ce que mesure ⑬.

**NON-RÉGRESSION, sur la même boîte** : les notifications de `P-TEST17-STORNO`,
dont les Schichten sont au 20.08 (à venir), gardent TOUS leurs boutons —
`[✓ Neu bestätigen] [✕ Ablehnen]` et `[✓ Bestätigen] [✕ Ablehnen]`. Le
correctif ne touche que le passé.

Chaîne : lint LINT_EXIT=0 · vitest **452 fichiers / 7195 tests** VITEST_EXIT=0 ·
deploy DEPLOY_EXIT=0 · re-mesuré en prod, avec la non-régression au même écran.

**VERDICT TEST 26 : DÉFAUT n°191 — CORRIGÉ.**

LEÇON 102 — **un bouton qui ne fait rien est pire qu'un bouton absent.** L'app
appliquait déjà la bonne règle : elle refusait la confirmation tardive. Ce
qu'elle ne faisait pas, c'est le DIRE — et le geste offert faisait croire au
contraire. Devant tout refus silencieux, demander : qu'est-ce que l'écran
laisse espérer pendant ce temps ?

LEÇON 103 — **un banc qui dépend de l'horloge finit par mentir.** Le banc du
S-077 a viré au rouge non parce que le code avait changé de sens, mais parce
qu'une date de test était devenue du passé. Figer le « maintenant » n'est pas
un contournement : c'est la seule façon de mesurer une structure plutôt qu'un
calendrier.

---

## TEST 27 — CONFIRMATION DE TOUTE LA SEMAINE  ·  **OUVERT — non joué à l'écran**

Wortlaut : « Confirme la semaine entière d'un coup. Chaque jour est traité
**individuellement dans le Verlauf** ; les jours **inconfirmables sont nommés**. »

**RÉSERVE D'INSTRUMENT — le panneau Browser n'est plus affiché.** Toute capture
répond « the Browser pane is not displayed, so the page is not compositing
frames », et surtout **les clics n'aboutissent plus** : le menu ne s'ouvre plus,
un `ref` hors viewport ne peut être atteint. `get_page_text` continue de lire le
DOM — c'est précisément le cas que APP_TRAPS décrit (« the screenshot canvas can
be uncomposited → read the DOM instead »), mais ici l'INTERACTION est touchée,
pas seulement la capture. Un `tabs_create` + `navigate` a été tenté comme le
prévoit le contrat : le nouvel onglet demande « Profil wählen » et rend un arbre
d'accessibilité VIDE — donc ni coordonnée ni ref pour cliquer. La session
Administrator de l'onglet d'origine est intacte : **ce n'est pas une session
perdue, c'est un rendu absent.** Rien n'est déguisé en PASS.

**PRÉCAUTION MÉTHODE (P4) — pourquoi la mesure du TEST 25 ne suffit pas.** La
confirmation de semaine de `T14-MA-B` n'avait produit qu'UNE ligne
« woche bestaetigt ». Mais **T14-MA-B n'avait qu'UN seul jour cette
semaine-là** : « une trace par semaine » et « une trace par jour » donnent alors
exactement la même mesure. Indécidable. Il faut un cas à **2 jours ou plus**.

**TERRAIN PRÊT, sans aucun montage** : `T4-MA-STORNO` porte **2 Schichten en
KW 53 · 28.12-03.01.27** (mercredi 30.12 + vendredi 01.01), toutes deux futures
et non confirmées. En prime, c'est la semaine à cheval sur deux années — donc
un essai grandeur nature de `montagVonWeekTag` (n°191) en production.

**PISTE FORTEMENT ÉTAYÉE, mais LUE DANS LE CODE — pas un verdict :**
  · `bestaetigung/repository.js:135` — `wocheBestaetigen` marque **chaque
    Schicht individuellement dans l'état** (`schichten[f.schichtKey] = {...}`),
    puis écrit **UNE seule** entrée de Verlauf : `aktion: "woche_bestaetigt"`,
    `ref: {tag, name}`, `details: { anzahl, schichten: [schichtKey…] }`.
    La liste jour par jour EST donc produite.
  · `verlauf/components/VerlaufView.jsx:89` — `betroffenText(details)` ne lit
    que `geloescht`, `kaesten`, `bereiche`, `dateien`. **Ni `schichten`, ni
    `anzahl`.** L'écran ne montre donc jamais la liste.
  Ce serait le motif dominant de la campagne — une valeur produite que personne
  ne lit — et cela colle à la mesure du TEST 25, où le Verlauf n'affichait que
  `tag: 17.08-23.08.26 · name: T14-MA-B`.

**LE GESTE EXACT À JOUER dès que le panneau revient** : vue MA de
`T4-MA-STORNO` → semaine **KW 53** → « Wochenplan bestätigen (2) » → Verlauf.
Compter les lignes et regarder si les DEUX jours (30.12 et 01.01) sont nommés.
Puis la seconde clause : « les jours inconfirmables sont nommés » — le mercredi
19.08 STORNIERT de KW 34 en est le cas tout prêt.

### TEST 27 — **JOUÉ. DÉFAUT n°192.**

L'écran est revenu (Wilfrid a rouvert le panneau) ; la session était intacte,
rien n'a été perdu.

Terrain, sans aucun montage : vue MA de `T4-MA-STORNO`, semaine **KW 53 ·
28.12-03.01.27** — la semaine à cheval sur deux années.

    « 2 Schichten warten auf deine Antwort »  [✓✓ Ganze Woche bestätigen]
    30 Mi  P-TEST22-JAHRESWECHSEL  07:00-15:00  NICHT BESTÄTIGT · offen
    01 Fr  P-TEST22-JAHRESWECHSEL  07:00-15:00  NICHT BESTÄTIGT · offen

Note au passage : les jours affichés vont bien de **Mo 28.12.26** à
**So 03.01.27** — `montagVonWeekTag` (n°191) tient en production sur le cas
qui l'avait motivée.

UN clic : les deux jours passent à « ✓ bestätigt ». Puis le Verlauf — **et la
preuve tient dans un compteur** :

    AVANT : 381 EINTRÄGE          APRÈS : 382 EINTRÄGE      (+1 pour DEUX jours)

    🟢 Bestätigung · woche bestaetigt · 16.08.2026, 15:39
       👤 T4-MA-STORNO · — → bestaetigt
       tag: 28.12-03.01.27 · name: T4-MA-STORNO

Ni `schichtKey`, ni date, ni jour. Deux lignes plus bas, une confirmation par
la CARTE affiche pourtant « schichtKey: b2:t3:p0 » : l'app SAIT nommer une
Schicht. Si chaque jour était traité individuellement, le compteur serait passé
de 381 à **383**.

**CAUSE, famille (ii)** — une valeur que personne ne lit. `wocheBestaetigen`
marque chaque Schicht individuellement dans l'ÉTAT, puis écrit
`details:{anzahl, schichten:[schichtKey…]}` sous un commentaire qui dit mot
pour mot « CE QUE LE CLIC A COUVERT, écrit noir sur blanc ». Côté écran,
`betroffenText` ne lit que `geloescht/kaesten/bereiche/dateien` — **jamais
`schichten`**. Produite, complète, et jamais montrée : **le dixième défaut
d'adressage** de la campagne (n°177, 180, 182, 183, 185, 186, 188, 189, 190).

C'est exactement le geste du **n°129**, dont ce correctif est la sœur : là,
`details.geloescht` portait les noms des objets détruits et personne ne les
lisait ; son commentaire dit « cette fonction est ce qui manquait pour les
lire ». Il en manquait une seconde.

**DECISION** — on ne touche NI au repository (l'entrée reste unique : le
Wortlaut exige que chaque jour soit *traité individuellement*, pas qu'il y ait
N lignes), NI au format du journal, qui est append-only. **On lit ce qui y est
déjà écrit.** Les jours s'affichent par leur nom : un humain lit « Mittwoch »,
pas « b2:t3:p0 ». La logique est pure et vit dans `lib/verlauf.js`
(`gedeckteTage`) — testable pour de vrai, au lieu d'être enfermée dans le JSX
comme sa sœur du n°129, que son banc ne peut vérifier qu'en lisant le source.

**PRÉCAUTION QUI A ÉVITÉ UN FAUX DÉFAUT (P4)** : la mesure du TEST 25 — une
seule ligne « woche bestaetigt » — ne prouvait RIEN. `T14-MA-B` n'avait qu'UN
jour cette semaine-là ; « une trace par semaine » et « une trace par jour »
donnaient alors exactement le même compteur. Il a fallu un cas à DEUX jours
pour que la mesure sépare les deux causes.

**RE-MESURE en production**, chunk `index-Cet2dGig.js` vérifié chargé :

    🟢 Bestätigung · woche bestaetigt · 15:39 · T4-MA-STORNO
       — → bestaetigt
       ✓✓ Mittwoch · Freitag                    ← LES DEUX JOURS NOMMÉS
       tag: 28.12-03.01.27 · name: T4-MA-STORNO

    🟢 Bestätigung · woche bestaetigt · 14:40 · T14-MA-B
       ✓✓ Donnerstag                            ← l'entrée d'AVANT le correctif

    🟢 Bestätigung · schicht bestaetigt · 14:35
       tag: 17.08-23.08.26 · schichtKey: b2:t3:p0   (aucune ligne ✓✓)

**La plus belle preuve du diagnostic** : l'entrée écrite AVANT le correctif
(celle du TEST 25, 14:40) affiche maintenant « ✓✓ Donnerstag » **sans avoir été
réécrite**. Le journal est append-only et n'a pas bougé d'un octet : la donnée
y était depuis le début, personne ne la lisait. Un défaut d'adressage, et rien
d'autre.

**NON-RÉGRESSION, sur le même écran** : l'entrée « schicht bestaetigt » (une
seule Schicht, confirmée par la carte) ne porte AUCUNE ligne ✓✓ — elle nommait
déjà sa Schicht par `schichtKey`. On n'a pas bavardé sur ce qui parlait déjà.
Et le compteur reste à **382** : le correctif ne crée aucune entrée.

Chaîne : lint LINT_EXIT=0 · vitest **453 fichiers / 7209 tests** VITEST_EXIT=0 ·
deploy DEPLOY_EXIT=0 · re-mesuré en prod avec la non-régression au même écran.

**VERDICT TEST 27, clause 1 : DÉFAUT n°192 — CORRIGÉ.**
**Clause 2 (« les jours inconfirmables sont nommés ») : NON ENCORE JOUÉE** —
cas tout prêt, le mercredi 19.08 STORNIERT de KW 34.

LEÇON 104 — **un correctif de lecture répare le passé.** Parce que le journal
est append-only et que la donnée y était déjà, brancher le lecteur a rendu
lisibles toutes les entrées ANCIENNES, sans migration ni réécriture. Quand un
défaut est d'adressage, le remède agit rétroactivement : c'est même le test le
plus sûr qu'on a bien diagnostiqué un défaut d'adressage et non de calcul.

### TEST 27, clause 2 — « les jours inconfirmables sont nommés » · **NON JOUÉE**
### et une DÉCOUVERTE qui l'explique

Le montage prévu — poser `T14-MA-C` sur le mercredi 19.08 **STORNIERT** pour
lui donner un jour confirmable (dimanche) et un jour impossible — **n'a pas pu
être fait, parce que l'application le refuse**.

**Mesure différentielle, même panneau, même outil (P5)** :

    form_input(champ « Name … », "T14-MA-C")   ->  AUCUN effet, champ vide
    type      (champ « Name … », "T14-MA-C")   ->  AUCUN effet, champ vide
    type      (champ « Kunde »,  "SONDE")      ->  « SONDE » s'affiche
    form_input(champ « Kunde »,  "")           ->  « SONDE » effacé

Ce n'est donc **pas** l'instrument : sur le MÊME panneau, avec les MÊMES
outils, le champ voisin obéit. **L'app protège un jour annulé contre l'ajout de
personnel.** Comportement observé, et sain : il prolonge côté Disposition ce
que le n°184 avait établi côté Mitarbeiter (une Schicht annulée perd ses
actions), et toute la doctrine `niemandVorOrt` de cette campagne. Ce n'est PAS
un défaut — c'est écrit ici parce que la mesure a coûté et qu'elle servira.

**TERRAIN RESTAURÉ INTÉGRALEMENT** : sonde « SONDE » effacée du champ Kunde,
et la 3e ligne créée par mon `+ Mitarbeiter` supprimée par son bouton `×`
(les boutons de ligne sont hors champ à droite — il faut faire défiler le
tableau horizontalement pour les atteindre). Le mercredi 19.08 est exactement
comme avant : deux lignes, T4-MA-STORNO et T14-MA-B.

**POURQUOI LA CLAUSE RESTE OUVERTE, et le chemin qui reste.** Pour la mesurer
il faut quelqu'un qui, dans UNE même semaine, ait un jour inconfirmable ET un
jour encore à confirmer :
  · `T4-MA-STORNO` et `T14-MA-B` remplissent la première condition (ils
    étaient planifiés au mercredi AVANT son annulation) mais ont déjà tout
    confirmé — plus de bouton « Ganze Woche bestätigen » ;
  · `T14-MA-C` n'a qu'un seul jour ;
  · les vrais collaborateurs sont exclus (I2) : lire leur écran est permis,
    cliquer en leur nom ne l'est pas.
Chemin restant, plus lourd : **activer le vendredi 21.08** du bloc
`P-TEST17-STORNO` (aujourd'hui MO–DO) et y poser `T4-MA-STORNO`. Il aurait
alors le mercredi annulé + un vendredi à confirmer, et le bouton reviendrait.
À faire avec la marge pour désactiver ce vendredi ensuite.

LEÇON 105 — **quand un geste ne « prend » pas, mesurer le voisin avant
d'accuser l'outil.** Trois tentatives d'écriture sans effet ressemblaient à une
panne d'instrument ; un seul essai sur le champ d'à côté a montré que l'outil
allait bien et que c'était l'app qui refusait — ce qui a transformé un échec
supposé en comportement établi.

### TEST 27, clause 2 — **JOUÉE le 17.08. DÉFAUT n°222.** · TEST 27 **CLOS**

**LE MONTAGE N'A PAS EU LIEU — il n'était pas nécessaire.** Le tick précédent
avait écrit un chemin lourd (activer le vendredi 21.08 du bloc
`P-TEST17-STORNO`, y poser `T4-MA-STORNO`, puis désactiver ensuite). Avant de
l'exécuter, tour des semaines déjà en base dans la vue MA de `T4-MA-STORNO` :
le cas y était **trois fois**, sans qu'on touche à rien. Aucune donnée de
production n'a été fabriquée pour ce verdict.

**IST, mesuré à l'écran** (https://josan-cockpit.de, profil Administrator,
vue MA `T4-MA-STORNO`, chunk `index-BRCHcUYw.js`) :

`KW 32 · 03.08-09.08.26` — semaine **entièrement passée** :

    2 Schichten warten auf deine Antwort   [✓✓ Ganze Woche bestätigen]
    05 Mi  T11-BAU-NACHTRAG   08:00-16:00  NICHT BESTÄTIGT · offen
    06 Do  T14-BAU-PRAESENZ   07:00-15:00  NICHT BESTÄTIGT · offen
    barre du bas : « Wochenplan bestätigen (2) »

    CLIC → RIEN. Barre toujours « (2) ». Les deux jours toujours
    « NICHT BESTÄTIGT · offen ». Aucun toast. Zéro erreur console, zéro
    warning, aucune requête. **Un bouton mort, et muet.**

`KW 33 · 10.08-16.08.26` — l'en-tête annonce « **4 Einsätze** », quatre
journées sont affichées (Ausfall · 2× Storniert · Nicht durchgeführt) et la
barre concluait : « **Diese Woche keine Einsätze** ».

Dans les deux cas, **aucun jour inconfirmable n'est nommé** — ce que le
Wortlaut exige mot pour mot.

**CAUSE, famille (ii) — une valeur que personne ne lit.** `selbstAntwortErlaubt`
(`logic.js:59`) sait déjà, Einsatz par Einsatz, si le Mitarbeiter a encore le
droit de répondre. `wocheBestaetigen` (`hooks.js:66`) s'en servait pour bâtir
`faellige` — **puis jetait le complément**. L'écran, lui, comptait `offene`,
un nombre que l'acte ne tient pas : `if(!faellige.length) return 0`, et
`wocheOk` ne parle que `if(n)`. Deux juges pour une seule question, et le
perdant était muet. Second visage du même défaut : la barre testait
`eins.some(zaehlt||unbestaetigt)` et, trouvant faux, **niait l'existence** des
Einsätze affichés au-dessus au lieu de dire pourquoi ils sont inconfirmables.

**DÉCISION** — on ne retire aucun jour de l'écran et on ne force aucune
confirmation rétroactive (le cahier §2 réserve celle-ci à l'Einsatzleitung).
**On nomme.** MOTIF : le Wortlaut demande que les jours soient *nommés*, pas
qu'ils deviennent confirmables.

**BALAYAGE DE FAMILLE** — le motif structurel « compteur ≠ acte » a été
cherché sur tous les consommateurs de `best.offene`. Deux occurrences, toutes
deux corrigées dans le même commit :
  · `App.jsx:8718` — la barre du bas `.cbar` ;
  · `App.jsx:8567` — le bandeau `GanzeWocheLeiste` (`anzahl={best.offene.length}`),
    qui affichait « 2 Schichten warten auf deine Antwort » **et** un
    « ✓✓ Ganze Woche bestätigen » actif sur la même semaine morte. Sans ce
    second correctif, le défaut n'était réparé qu'à moitié — le premier
    déploiement l'a d'ailleurs montré à l'écran, bandeau encore vivant.

**CORRECTIF** — une seule autorité, deux lecteurs :
  · `logic.js#faelligeVon` — ce que le clic confirmera VRAIMENT ; `hooks.js`
    l'utilise pour l'acte ET l'expose pour le compteur (invariant
    SINGLE_SOURCE : le nombre annoncé et le nombre agi sont le même calcul) ;
  · `logic.js#nichtBestaetigbareTage` — les jours écartés, avec leur motif
    (`vorbei` / `zaehlt_nicht`), fonction **pure**, sans React ni i18n : elle
    rend l'index du jour, l'écran le nomme avec son `DAYS` traduit — même
    partage que `gedeckteTage` (n°192), sa sœur.
  · 2 libellés neufs × 6 langues (de·fr·en·tr·pl·ro).

**RE-MESURE en production**, chunk `index-ByWO_mDG.js` vérifié chargé :

    KW 32  →  🚫 Vorbei — die Einsatzleitung bestätigt: Mittwoch · Donnerstag
              (et le bandeau mort a DISPARU : plus de bouton qui ne fait rien)
    KW 33  →  🚫 Nicht bestätigbar: Montag · Dienstag · Samstag · Sonntag
              (quatre jours nommés, autant que les « 4 Einsätze » de l'en-tête)
    KW 34  →  « Wochenplan bestätigen (1) »
              🚫 Nicht bestätigbar: Mittwoch        ← LE JOUR ANNULÉ, NOMMÉ

**NON-RÉGRESSION, jouée au même écran** — le bouton devait rester capable
d'agir. `KW 34`, clic sur « Wochenplan bestätigen (1) » :

    Do 20.08  NICHT BESTÄTIGT  →  ✓ bestätigt
    barre     →  🚫 Nicht bestätigbar: Mittwoch
                 ✓ Plan bestätigt · danke

**CHARNIÈRE PROUVÉE AUX DEUX BOUTS.** En amont, la barre annonce **(1)** et
nomme le mercredi comme écarté. En aval, le Verlauf (447 entrées) porte :

    🟢 Bestätigung · woche bestaetigt · 17.08.2026, 09:38
       👤 T4-MA-STORNO · Administrator
       — → bestaetigt
       ✓✓ Donnerstag                    ← UN jour, celui-là même
       tag: 17.08-23.08.26 · name: T4-MA-STORNO

Un seul jour annoncé, un seul jour confirmé, un seul jour écrit — et le
mercredi storniert n'y est pas, ce qui est juste : un jour annulé ne doit
aucune confirmation. Le lecteur du n°192 tient sur du neuf.

Chaîne : lint `LINT_EXIT=0` · vitest **480 fichiers / 7518 tests**
`VITEST_EXIT=0` · build `EXIT=0` (`index-ByWO_mDG.js`) · deploy `EXIT=0` ·
re-mesuré en prod avec sa non-régression au même écran.

**VERDICT TEST 27 : CLOS — PASS-JOUÉ, 2 clauses / 2.** Défauts n°192 et n°222,
tous deux corrigés et re-mesurés.

LEÇON 106 — **un compteur qui n'est pas celui de l'acte est un mensonge qui
attend son jour.** `offene` et `faellige` donnaient le même nombre sur toutes
les semaines à venir ; la divergence n'apparaissait que sur une semaine passée,
là où personne ne regarde. La règle : quand un écran affiche « (N) » à côté
d'un bouton, N doit venir de la MÊME fonction que celle qui agira — pas d'une
liste qui lui ressemble.

LEÇON 107 — **faire le tour de l'existant avant de fabriquer un cas.** Le tick
précédent avait conclu « il faut activer un vendredi et déplacer un
Mitarbeiter » ; trois semaines déjà en base portaient le cas, dont deux plus
sévères que celui qu'on allait construire. Une donnée de production non créée,
c'est aussi un nettoyage qu'on n'aura pas à faire — et un risque en moins.

---

## TEST 28 — DURCHFÜHRUNG ET FEU D'ACHÈVEMENT  ·  **DÉFAUT n°193**

Wortlaut : « Ouvre la Durchführung. Teste : durchgeführt / nicht durchgeführt ·
motif obligatoire · le feu (vert / orange / rouge) avant et après · ce qui doit
être prêt avant, complet après · la relance automatique et son escalade. »

Note de terrain : l'écran suit la **semaine active de l'app**. En KW 34 (future)
il affiche « 0 BEENDET · Noch keine Schicht dieser Woche ist beendet » — normal.
Bascule en **KW 33** : `2 BEENDET · 2 NOCH OFFEN`, les deux personnes de
`T10-BAU-CONFIRM` du dimanche 16.08 (08:00-16:00), qui vient de se terminer.

**Clause « motif obligatoire » — PASS-JOUÉ, et bien fait.** Le clic sur
`✗ Nicht durchgeführt` déplie :

    Grund (Pflicht — die Schicht wird nicht vergütet)
    [— Grund wählen — ▼]   6 motifs : nicht_erschienen · krank ·
       verspaetet_weg · ersetzt · storniert · sonstiges
    [Ergänzung (optional) — z. B. „telefonisch um 06:40 abgemeldet"]
    [✓ Zuerst einen Grund wählen]  (désactivé)   [Abbrechen]

Trois qualités : la conséquence est dite dans le libellé (« wird nicht
vergütet ») ; le bouton désactivé **dit quoi faire** au lieu de bloquer
seulement ; un champ libre complète le motif structuré sans le remplacer.
**Cliqué à vide (P5) : rien ne se passe**, compteurs inchangés. Et une fois le
motif choisi, le bouton change de nom — « ✓ **Speichern & Mitarbeiter
informieren** » : il annonce qu'il préviendra la personne.

**Clause « durchgeführt / nicht durchgeführt » — PASS-JOUÉ** :
`2 BEENDET · 1 NOCH OFFEN · 0 DURCHGEFÜHRT · **1 NICHT DURCHGEFÜHRT**`.
Belle ligne au passage : « 🚫 3 abgesagte Schicht(en) — **nicht feststellbar**:
T4-MA-STORNO » — les Schichten annulées sont NOMMÉES comme non constatables.

**LE DÉFAUT — mesuré juste après cet enregistrement :**

    ≠ WAS ANDERS WAR (1)
      🚧 T10-BAU-CONFIRM · 16.08.26 · 2 ABWEICHUNG(EN)
         • T4-MA-STORNO war nicht dabei (nicht_erschienen)
         • Daniel Hebinger war nicht dabei          ← JAMAIS CONSTATÉ

Je n'ai **rien** fait sur la ligne de Daniel Hebinger — **un vrai
collaborateur** (I2) : elle est restée « ○ NOCH NICHT BESTÄTIGT ». Et le MÊME
écran la dément deux fois :
    ABSCHLUSS         : « 1× Durchführung nicht bestätigt »  → pas constaté
    PRÄSENZ-KONTROLLE : « abwesend: 0 »                      → aucun absent

**Trois lecteurs du même fait, un seul servi** — et le seul qui parlait fort
affirmait d'un homme qu'il n'était pas venu travailler.

**CAUSE, famille (i)** — une porte de trop. `DurchfuehrungBoard` construisait le
RÉEL en sautant les lignes encore ouvertes (`if (z.status === "offen")
continue;`). `schichtDifferenz` ne les trouvait donc plus dans `ist` et
concluait, **correctement pour ce qu'on lui donnait à lire**, qu'elles
n'étaient pas là. La faute n'était pas dans le module pur : elle était dans ce
qu'on lui passait.

**DECISION** — le concept §5.1, cité en tête de `differenz.js`, dit quoi faire :
« L'écran reprend automatiquement le planning. L'utilisateur modifie
UNIQUEMENT : absences, remplaçants… ». Tant que rien n'est constaté, **le réel
EST le plan**. Une absence s'affirme quand on l'a vue, jamais parce qu'on n'a
rien vu — c'est le P4 du contrat de cette campagne (« not found » ≠ « absent »)
et la doctrine « nommer ≠ condamner ». Le groupement passe dans `differenz.js`
(`istJeSchicht`), pur et testable, au lieu de rester enfermé dans le JSX.

**Et on n'ouvre PAS le défaut symétrique** : une journée dont AUCUNE ligne n'est
constatée n'apparaît nulle part. Déclarer « wie geplant » ce dont personne n'a
rien dit serait aussi grave — c'est mesuré en ④.

**RE-MESURE en production**, chunk `index-BQ5QGwtH.js` vérifié chargé :

    AVANT : 🚧 T10-BAU-CONFIRM · 16.08.26 · 2 ABWEICHUNG(EN)
              • T4-MA-STORNO war nicht dabei (nicht_erschienen)
              • Daniel Hebinger war nicht dabei        ← jamais constaté
    APRÈS : 🚧 T10-BAU-CONFIRM · 16.08.26 · 1 ABWEICHUNG(EN)
              • T4-MA-STORNO war nicht dabei (nicht_erschienen)

**NON-RÉGRESSION, sur le même écran** — rien d'autre n'a bougé :
  · l'absence CONSTATÉE garde sa ligne ET son motif ;
  · « ABSCHLUSS — 0 % vollständig · 1× Durchführung nicht bestätigt » :
    inchangé — l'app dit toujours que la ligne de Daniel n'est pas constatée ;
  · « BEENDETE SCHICHTEN (1) · Daniel Hebinger · ○ NOCH NICHT BESTÄTIGT » :
    sa ligne reste à traiter, elle n'a pas été escamotée ;
  · compteurs `2 BEENDET · 1 NOCH OFFEN · 0 DURCHGEFÜHRT · 1 NICHT
    DURCHGEFÜHRT` : identiques.

Les trois lecteurs du même fait s'accordent enfin : ce qui n'est pas constaté
est dit « pas constaté », et non « pas là ».

Chaîne : lint LINT_EXIT=0 · vitest **454 fichiers / 7221 tests** VITEST_EXIT=0 ·
deploy DEPLOY_EXIT=0 · re-mesuré en prod avec la non-régression au même écran.

**VERDICT TEST 28, clauses 1 et 2 : PASS-JOUÉ · DÉFAUT n°193 CORRIGÉ.**
**Clauses restantes, NON ENCORE JOUÉES** : le feu (vert/orange/rouge) avant et
après · ce qui doit être prêt avant, complet après · la relance automatique et
son escalade. Point d'entrée : l'écran ABSCHLUSS (« 0 % vollständig · 1 NICHT
ABSCHLIESSBAR · 1× kein Status gesetzt »).

LEÇON 106 — **le pire défaut d'adressage est celui qui accuse quelqu'un.** Onze
fois cette campagne a trouvé « une valeur que personne ne lit » ; ici la valeur
manquante faisait dire à l'application qu'un homme n'était pas venu
travailler. Devant tout écran qui AFFIRME un fait sur une personne, chercher
qui l'a constaté — et si la réponse est « personne », c'est un défaut, quelle
que soit la vraisemblance de l'affirmation.

LEÇON 107 — **quand un module pur se trompe, suspecter d'abord ce qu'on lui
donne à lire.** `schichtDifferenz` faisait exactement son travail : il comparait
un plan à un réel. C'est le réel qu'on lui passait qui était amputé. Corriger
le module aurait masqué le défaut au lieu de le retirer.

### TEST 28, clause « le feu » — **DÉFAUT n°194**

Le feu EXISTE et il est bien conçu : `abschlussAmpel` classe en **rouge** ce
sans quoi la paie ou la facture serait fausse, en **jaune** ce qui doit suivre
sans fausser le calcul, en **vert** le reste. Le bandeau les rend en chips
colorées (`nicht abschließbar` / `Punkte offen` / `vollständig`) et nomme les
motifs qui reviennent.

**MESURE, KW 32** — les QUATRE lignes terminées étaient constatées, l'écran le
disait deux fois :

    4 BEENDET · 0 NOCH OFFEN · 2 DURCHGEFÜHRT · 2 NICHT DURCHGEFÜHRT
    📋 BEENDETE SCHICHTEN (0) — « alle beendeten Schichten sind erfasst »

et l'ABSCHLUSS, juste au-dessus, réclamait quand même :

    ABSCHLUSS — 0 % vollständig · 2 NICHT ABSCHLIESSBAR
      2× Durchführung nicht bestätigt
      2× kein Status gesetzt (Erfolgreich / Problem / Ausfall …)

**Toujours le MÊME nombre de part et d'autre** — en KW 33 : 1× et 1×. C'est la
signature du défaut, lisible à l'écran sans ouvrir le code.

**CAUSE, famille (ii)** — une valeur que personne ne lit. `schichtAmpeln`
passait `durchgefuehrt: !!clean(D.status)` **ET** `statusGesetzt:
!!clean(D.status)` : la même donnée pour deux questions qui n'ont rien à voir.
« La Durchführung est-elle constatée ? » et « le statut du jour est-il posé ? »
sont deux faits distincts — l'app leur donne deux textes distincts, mais une
seule source. Le premier reproche était donc **faux** dès que le statut
manquait, même quand chaque personne avait été constatée. La donnée existait :
`df.liste` porte l'état de constat de CHAQUE ligne. **Douzième défaut
d'adressage** de la campagne.

Ironie utile : la section porte le texte « *wenn derselbe Punkt immer
wiederkehrt, ist es kein Vergessen, sondern eine Lücke im Ablauf* » — et le
point qui revenait toujours était un défaut de l'application elle-même.

**DECISION** — on ne touche PAS à `abschlussAmpel`, qui fait exactement son
travail. On corrige ce qu'on lui donne à lire (`abschlussDatenJeSchicht` dans
`abschluss.js`, pur et testable) : `durchgefuehrt` répond à SA question —
reste-t-il une ligne non constatée ? — et `statusGesetzt` garde la sienne.
Même leçon qu'au n°193 : quand un module pur se trompe, suspecter son entrée.

**Ce qui NE change pas** : le feu reste ROUGE tant que le statut du jour
manque. On n'a pas blanchi la journée — on a retiré un reproche faux. Mesuré
au banc en ⑫ et ⑬ (statut posé partout → 100 %, plus aucun point).

**Autres mesures du même écran, PASS-JOUÉ** :
  · « ✓ 1 Schicht(en) genau wie geplant » — le raccourci du concept §5.1
    fonctionne : une Schicht sans écart tient en une ligne ;
  · la Präsenz-Kontrolle s'accorde avec le constat (`abwesend: 1` après avoir
    marqué une personne, `NICHT DURCHGEFÜHRT` sur sa ligne) ;
  · « 🚫 3 abgesagte Schicht(en) — nicht feststellbar: T4-MA-STORNO » : les
    Schichten annulées sont NOMMÉES comme non constatables.

**RE-MESURE en production**, chunk `index-Cc63DPSk.js` vérifié chargé.
**Différentiel sur DEUX semaines** — le reproche disparaît là où il était faux,
et subsiste là où il est vrai :

    KW 32 (0 NOCH OFFEN — tout constaté)
      AVANT : 2× Durchführung nicht bestätigt  +  2× kein Status gesetzt
      APRÈS :                                     2× kein Status gesetzt

    KW 33 (1 NOCH OFFEN — la ligne de Daniel Hebinger)
      APRÈS : 1× Durchführung nicht bestätigt  +  1× kein Status gesetzt

**NON-RÉGRESSION, même écran** : « 2 NICHT ABSCHLIESSBAR » et « 0 %
vollständig » inchangés — la journée n'est toujours pas clôturable, à juste
titre ; « 4 BEENDET · 0 NOCH OFFEN · 2 DURCHGEFÜHRT · 2 NICHT DURCHGEFÜHRT »
inchangés ; « ✓ 1 Schicht(en) genau wie geplant » conservé ; les deux écarts
constatés gardent leurs motifs.

Chaîne : lint LINT_EXIT=0 · vitest **455 fichiers / 7234 tests** VITEST_EXIT=0 ·
deploy DEPLOY_EXIT=0 · re-mesuré en prod sur deux semaines.

**VERDICT TEST 28, clause « le feu » : DÉFAUT n°194 — CORRIGÉ.**
**Clause restante, NON ENCORE JOUÉE : la relance automatique et son escalade**
(`relanceStufe` rend des paliers selon `stundenBisStart` ; l'écran
`Bestätigungen` montre « Stufe 1 » et « Alle erinnern (N) » — à croiser).

LEÇON 108 — **deux reproches qui reviennent toujours au même nombre sont un
seul reproche.** Le doublon se lisait à l'écran sans ouvrir le code : « 2× » et
« 2× » en KW 32, « 1× » et « 1× » en KW 33. Devant une liste de motifs, comparer
les compteurs entre eux : l'égalité constante trahit une source unique servant
deux questions.

LEÇON 109 — **corriger un reproche faux n'est pas blanchir.** Le feu est resté
rouge et la journée non clôturable : on a retiré ce qui était faux, pas ce qui
gênait. Un correctif qui fait passer un indicateur au vert mérite toujours
qu'on vérifie POURQUOI il a changé de couleur.

### TEST 28, clause « la relance automatique et son escalade » — **PASS-JOUÉ**

**DEUX dimensions distinctes, et c'est voulu** — l'inverse du n°194 :
  · `stufeFuer(erinnert) = min(3, 1 + relances)` — **combien de fois on a
    demandé** (1 = demande initiale, 2 = relancé, 3 = escalade Teamleiter) ;
  · `relanceStufe({stundenBisStart})` — **l'urgence**, selon le temps qui
    reste : `keine` (>96 h, « noch früh genug ») · `einfach` (≤96) ·
    `prioritaer` (≤48) · `el_alarm` (≤24) · `ersatz` (≤8, avec candidats de
    remplacement) · et `keine` avec la phrase du passé si h < 0.
Le commentaire du module le dit : « Elle ne dépend PAS du nombre de rappels
déjà envoyés mais du temps qui reste : à 6 h du départ, un premier silence est
plus grave que trois silences à deux semaines. »

**MESURE 1 — l'urgence suit l'échéance, à Stufe ÉGALE.** Sur le même écran, au
même instant, trois personnes toutes en « Stufe 1 » :

    T14-MA-B      jeudi 20.08 (~86 h)   Stufe 1 · BITTE KURZ BESTÄTIGEN
    T4-MA-STORNO  jeudi 20.08 (~86 h)   Stufe 1 · BITTE KURZ BESTÄTIGEN
    T14-MA-C      dimanche 23.08 (~160 h) Stufe 1        (aucun appel à agir)

`einfach` s'arrête à 96 h : au-delà, l'app ne réclame rien. Les deux dimensions
sont donc bien indépendantes — même niveau de relance, urgences différentes.

**MESURE 2 — le palier du PASSÉ**, relevé en KW 33 : « ⌛ SCHICHT LIEGT IN DER
VERGANGENHEIT — NUR DER EINSATZLEITER KANN NOCH NACHTRAGEN ».

**MESURE 3 — l'escalade par relance**, jouée sur `T14-MA-C` (compte de test,
seul concerné par « Alle erinnern (1) ») :

    AVANT : T14-MA-C · 1 offen · Stufe 1
    APRÈS : T14-MA-C · 1 offen · Stufe 2 · 1× erinnert

et l'app **demande confirmation** avant d'envoyer (dialogue Abbrechen /
Erinnern) — on ne relance pas quelqu'un par mégarde.

**INCIDENT D'OBSERVATION, écrit parce qu'il compte.** Après le premier clic sur
« Alle erinnern », l'écran semblait inchangé — j'ai failli conclure que le
bouton était mort. En réalité un **dialogue de confirmation** était ouvert :
`get_page_text` ne lit que `<main>`, et le dialogue vit en dehors. C'est le
symétrique du piège du TEST 27 (« mesurer le voisin avant d'accuser l'outil ») :
ici il fallait mesurer AILLEURS QUE dans `<main>`. Un `read_page` l'a montré
immédiatement.

**VERDICT TEST 28 : CLOS.** Cinq clauses jouées, **deux défauts trouvés et
corrigés** (n°193 « pas encore regardé » écrit « n'était pas là » ; n°194 deux
reproches pour une seule donnée).

**P-\* de ce TEST** : `T4-MA-STORNO` est marqué « nicht durchgeführt » au 16.08
sur `T10-BAU-CONFIRM` (motif `nicht_erschienen`) ; `T14-MA-C` a reçu une
relance (Stufe 2, 1× erinnert) pour KW 34.

LEÇON 110 — **`get_page_text` ne voit que `<main>`.** Dialogues, toasts et
overlays vivent en dehors. Quand un geste « ne fait rien », vérifier d'abord
avec `read_page` si l'app attend une confirmation — c'est le second piège
d'instrument de la campagne, après celui du champ voisin.

---

## TEST 29 — PRÉSENCE RÉELLE  ·  **OUVERT — 2 clauses sur 4 jouées**

Wortlaut : « Saisis la présence réelle du terrain. Vérifie : l'écart
planifié/réel · qui l'a signalé et quand · l'effet sur le Lohn et le Nachweis ·
une personne présente mais non planifiée. »

Terrain : la **PRÄSENZ-KONTROLLE** de l'écran Durchführung, KW 33,
`T10-BAU-CONFIRM` du dimanche 16.08. Manipulé UNIQUEMENT sur
`T4-MA-STORNO` — la ligne de **Daniel Hebinger** (vrai collaborateur) est
restée intacte, champs vides et aucun bouton sélectionné, vérifié par capture
avant et après chaque geste (I2).

**Clause « qui l'a signalé et quand » — PASS-JOUÉ.** L'en-tête de chaque
journée porte l'auteur et l'horodatage :

    T10-BAU-CONFIRM · So 16.08.26
    VOM EINSATZLEITER BESTÄTIGT
    wilfried_r@yahoo.fr · 14.08.2026, 04:05
    geplant: 2 · Ersatz: 0 · abwesend: 1 · mit Ist-Zeit: 0

**Clause « l'écart planifié/réel » — PASS-JOUÉ, et mieux que demandé.** Saisi
sur `T4-MA-STORNO` : présent, heures réelles **09:30–14:00** contre un plan
**08:00–16:00**. Après « ✓ Situation bestätigen », une section apparaît :

    ⚠ WIDERSPRÜCHE (1)
    « Diese Angaben können nicht gleichzeitig stimmen — bitte prüfen.
      Nichts wird automatisch korrigiert. »
    T10-BAU-CONFIRM
    T4-MA-STORNO: als abwesend markiert, aber Zeiten erfasst (09:30–14:00)

L'app ne se contente pas de montrer l'écart au plan : elle détecte la
**contradiction entre ses propres sources** — le constat de Durchführung dit
« non effectué », la Präsenz-Kontrolle porte des heures réelles. Et elle
n'arbitre pas : « Nichts wird automatisch korrigiert », conformément à la
doctrine de `widersprueche` (« elles ne bloquent pas : elles se montrent,
l'homme tranche »).

**RESTE À JOUER** : « l'effet sur le Lohn et le Nachweis » (croiser avec
Lohn-Monat / Leistungsnachweise) et « une personne présente mais non
planifiée » — le compteur `Ersatz: 0` existe, mais **aucun bouton d'ajout n'est
visible dans la Präsenz-Kontrolle** : à chercher, et si rien ne permet
d'ajouter un non-planifié, c'est une réserve à écrire.

**P-\* de ce TEST** : `T4-MA-STORNO` est passé « anwesend » avec les heures
réelles 09:30–14:00 au 16.08 sur `T10-BAU-CONFIRM` (il restait marqué
« nicht durchgeführt » côté Durchführung — d'où le Widerspruch, qui est ici la
mesure elle-même, pas un dégât).

### TEST 29, clause « l'effet sur le Lohn et le Nachweis » — **NON TRANCHÉE (P4)**

**Mesuré**, Lohn-Monat août 2026 :

    MITARBEITER        EINSÄTZE  NETTO H  GRUNDLOHN
    T14-MA-B (1× OHNE SATZ)   1    7:30      0,00 €
    T4-MA-STORNO              1    7:30    165,00 €
    Summe                     2   15:00    165,00 €

**7:30 = les heures PLANIFIÉES** (08:00–16:00), pas les réelles saisies
(09:30–14:00 = 4:30). La tentation était d'écrire « le Lohn ignore les heures
réelles ». **C'est exactement le piège P4 : deux causes donnent la même
mesure.**

Vérification faite avant de conclure — le filtre « nur Erfolgreich / Ausfall
bezahlt » a été DÉCOCHÉ puis recoché (remis comme trouvé) : **les chiffres
n'ont pas bougé**. Donc T4-MA-STORNO n'a qu'UNE Schicht comptée en août, et ce
n'est très probablement PAS celle du 16.08 mais celle du **jeudi 20.08**, la
seule qu'il ait confirmée (TEST 25) — depuis le Stichtag, seule une Schicht
confirmée « zählt ».

**Conclusion honnête : la Schicht porteuse des heures réelles n'entre pas du
tout dans le Lohn**, faute d'être confirmée. On ne peut donc RIEN dire de
l'effet des heures réelles sur la paie à partir de ce terrain. **Non établi.**

**Le montage qui trancherait** : une Schicht **confirmée** (donc comptée) ET
portant des heures réelles différentes du plan — puis lire `NETTO H` : 7:30 =
le Lohn suit le plan (défaut probable), 4:30 = il suit le réel (correct).
Terrain possible : le jeudi 20.08 de `T4-MA-STORNO` (déjà confirmé) — lui
saisir des heures réelles dans la Präsenz-Kontrolle de KW 34, puis relire.

**Observation utile** : « So 16.08.26 · T10-BAU-CONFIRM » figure bien dans
« LOHN-FREIGABE (LO) — OFFEN IM AUGUST 2026 » : le Lohn connaît la journée et
attend sa libération. Elle n'est pas perdue, elle est en attente.

### TEST 29, clause « une personne présente mais non planifiée » — **RÉPONDU par conception**

Aucun bouton d'ajout dans la Präsenz-Kontrolle — vérifié par `read_page`
complet : elle n'offre que les lignes planifiées (Ist von/bis, anwesend/
abwesend) et les trois boutons de clôture. **Ce n'est pas un manque** : un
remplaçant se déclare par la colonne **« Abgerechnet als »** du Wochenplan, et
la Präsenz-Kontrolle le REFLÈTE — `PraesenzKontrolle.jsx:126` :

    {p.ersatz && <span title="gemeldet ≠ abgerechnet — Ersatz">
      Ersatz: {p.gemeldet} → {p.abgerechnet}</span>}

Et le cas inverse est prévu : `differenz.js:122` produit la contradiction
« *{nom}: anwesend, aber nicht eingeplant — als Ersatz eintragen?* ». L'app ne
laisse donc pas quelqu'un présent hors plan sans le dire.
**Établi par lecture de code + absence mesurée à l'écran ; le jeu complet
(poser un « Abgerechnet als » et voir la chip Ersatz) reste à faire.**

### TEST 29, clause « l'effet sur le Lohn » — **TRANCHÉE. DÉFAUT n°195.**

**D'ABORD UNE CORRECTION DE MA PROPRE MESURE.** Au tick précédent j'ai écrit
« le filtre a été décoché puis recoché, les chiffres n'ont pas bougé ». **C'est
faux** : le recochage par `form_input` n'avait pas pris, je comparais deux fois
le même état. Mesuré correctement cette fois, par CLIC :

    filtre « nur Erfolgreich / Ausfall bezahlt » COCHÉ   -> 0 Einsätze, 0:00
    filtre DÉCOCHÉ                                       -> 2 Einsätze, 15:00

La conclusion de fond tenait quand même (la Schicht comptée est celle du 20.08,
la seule confirmée), mais la vérification qui l'appuyait était nulle. Une
vérification qui ne vérifie rien est pire qu'aucune : elle rassure.

**LE MONTAGE QUI TRANCHE.** Schicht du jeudi 20.08 (`P-TEST17-STORNO`, plan
07:00–15:00 = 7:30), **confirmée** donc comptée. Heures réelles saisies dans la
Präsenz-Kontrolle sur `T4-MA-STORNO` uniquement (`T14-MA-B` intact) :
**09:00–13:00**. L'en-tête passe de « NOCH NICHT GEMELDET » à « VOM SAKRA
GEMELDET » puis « VOM EINSATZLEITER BESTÄTIGT · wilfried_r@yahoo.fr ·
16.08.2026, 17:17 ».

**MESURE, Lohn-Monat août 2026 :**

    AVANT : T4-MA-STORNO · 1 Einsatz · NETTO H 7:30 · GRUNDLOHN 165,00 €
    APRÈS : T4-MA-STORNO · 1 Einsatz · NETTO H 7:30 · GRUNDLOHN  88,00 €

**Le MONTANT suit le réel, et il a raison** : 165 ÷ 7,5 = 22 €/h, et 88 ÷ 22 =
**4:00 h** — exactement 09:00–13:00. La paie est juste.

**Mais NETTO H reste à 7:30**, les heures du plan. Et l'en-tête de ce même
écran affirme mot pour mot : « **Grundlohn = Netto-Stunden × Stundenlohn je
Funktion** ». Or 7:30 × 22 € = 165 €, pas 88 €. **La formule affichée est
contredite par les chiffres affichés, sur la même ligne.** Sur un écran de
paie, un contrôleur ne peut plus rapprocher les deux.

**CAUSE, famille (ii)** — et la plus courte de la campagne. `lohnVoll` rend
DÉJÀ `net` (les minutes réellement retenues : le réel si une Ist-Zeit existe,
le plan sinon) et même un drapeau `ist`. L'appelant écrivait `A.net += e.net`
— le plan — au lieu de `A.net += L.net`. **Un seul mot.** Treizième défaut
d'adressage (n°177, 180, 182, 183, 185, 186, 188, 189, 190, 192, 193, 194).

**DECISION** — corrigé aux DEUX endroits qui agrègent la paie : la table du
Lohn-Monat et le Verlauf par mois. **Aucun montant ne change** : `grund`, `zu`
et `total` venaient déjà de `lohnVoll` et étaient justes — on corrige ce que
l'écran MONTRE, pas ce qu'il paie. Mesuré en ⑨.

**RE-MESURE APRÈS DÉPLOIEMENT — PASS-JOUÉ, puis un manque découvert.**

Chunk `index-8YnkB9oO.js` vérifié chargé. Lohn-Monat août 2026, filtre décoché :

    T14-MA-B  1× OHNE SATZ   1   7:30   0,00 €      <- témoin, sans Ist-Zeit
    T4-MA-STORNO             1   4:00   88,00 €     <- corrigé
    Summe                    2   11:30  88,00 €

4:00 × 22 € = 88,00 € : **la formule de l'en-tête tient enfin**, et la ligne
voisine sans pointage n'a pas bougé — le correctif ne touche que ce qu'il doit.

**PUIS P4, ET C'EST LÀ QUE ÇA S'OUVRE.** Vérification que la ligne lue est bien
celle du 20.08, en la dépliant (« Zeile anklicken = alle Einsätze ») :

    Do 20.08.26 · P-TEST17-STORNO | 100 SI | 07:00-15:00 · 7:30 | 88,00 €

Le jour est confirmé — mais **la ligne de détail affiche encore le plan sous un
parent qui affiche le réel**. Un détail qui ne s'additionne plus en son propre
total : *pire qu'avant*, car la contradiction est désormais INTERNE à la même
table dépliée. **Mon balayage de famille avait été incomplet, et c'est la
re-mesure — pas le banc, pas le code — qui l'a montré.**

**J'AI AUSSI ÉCRIT UNE CHOSE FAUSSE, PLUS HAUT DANS CETTE MÊME ENTRÉE** : « le
CSV et le DATEV-Export lisent le même agrégat, donc ils suivent sans être
touchés ». Vrai pour le CSV (`(v.net/60)`), **faux pour le DATEV**, qui
re-parcourt les lignes : `v.rows.forEach(r=>{hSum+=r.net;` — le plan. Je l'avais
supposé sans le lire. C'est exactement ce que PROOF P4 interdit : écrire une
explication non vérifiée comme un fait. Corrigé ci-dessus.

**LE BALAYAGE REPRIS — CINQ SITES, dont deux DOCUMENTS :**

| site | lisait | gravité |
|---|---|---|
| `printLohnabrechnung` — **fiche de paie PDF** (total + ligne) | `e.net` | la pire |
| `datev()` — export **Lohnbüro** | `r.net` | grave |
| ligne de détail du Lohn-Monat | `r.net` | celle qui a trahi |
| « MONAT IM DETAIL — JEDER EINSATZ MIT ZUSCHLÄGEN » | `e.net` | écran |
| les deux agrégats | `e.net` | déjà corrigés |

La **fiche de paie** est le site le plus grave de tout le défaut : un document
opposable, remis au salarié, où il lisait **7,50 h**, **22,00 €/h** et
**88,00 €** sur la même ligne — trois nombres dont deux seulement se recoupent.
Un salarié pouvait de bonne foi réclamer 165 € ; l'employeur n'avait aucun
document pour lui répondre.

**RESTÉ PROPRE** : `src/modules/lohn/logic.js` (`A.netMin += L.netMin`) — le
module refait lisait déjà la bonne valeur. Le défaut vivait dans le vieux
`LohnMonatView` de `App.jsx`. Le banc le prouve en ⑳, pour qu'on ne « corrige »
jamais ce qui était juste.

**LA PLAGE AUSSI.** Corriger les seules minutes aurait produit « 07:00-15:00 ·
4:00 » — illisible. `lohnVoll` rend donc désormais `von`/`bis` retenus, et les
écrans de paie affichent la plage qui a servi au calcul. L'écran de l'ÉCART
existe déjà ailleurs (Präsenz-Kontrolle : « Plan 7:30 → Ist 09:00–13:00 ») ;
une fiche de paie, elle, montre ce qu'elle paie.

Banc étendu à **21 cas** (⑬–⑳ : la fiche se refait à la main, le DATEV recoupe
ses deux colonnes, le témoin `T14-MA-B` ne bouge pas). Lint 0, suite **456
fichiers / 7255 tests** verts, `DEPLOY_EXIT=0`, chunk `index-are4H_nh.js`.

**RE-MESURE DE LA 2e VAGUE — TROIS SITES D'ÉCRAN JOUÉS, VERTS.**

Chunk `index-are4H_nh.js` vérifié chargé. Lohn-Monat, août 2026, filtre décoché.

*① la ligne dépliée — celle qui avait trahi le manque :*

    AVANT : Do 20.08.26 · P-TEST17-STORNO | 100 SI | 07:00-15:00 · 7:30 | 88,00 €
    APRÈS : Do 20.08.26 · P-TEST17-STORNO | 100 SI | 09:00-13:00 · 4:00 | 88,00 €

*② « AUGUST 2026 IM DETAIL — JEDER EINSATZ MIT ZUSCHLÄGEN » — le trio complet :*

    Do 20.08.26 · P-TEST17-STORNO | 09:00-13:00 · 4:00 | SATZ 22,00 € | GRUND 88,00 €

**4:00 × 22,00 € = 88,00 €.** C'est exactement le trio qui était inconciliable
(7:30 × 22 = 165 ≠ 88) : les trois nombres se recoupent enfin sur la ligne.

*③ « WOCHEN-VERLAUF » — et ses voisines servent de contrôle :*

    17.08-23.08.26 | 1 | 4:00  | 88,00 €     4,0  × 22 = 88   ✓
    28.12-03.01.27 | 2 | 15:00 | 330,00 €    15,0 × 22 = 330  ✓
    15.02-21.02.27 | 1 | 7:30  | 165,00 €    7,5  × 22 = 165  ✓

*④ TÉMOIN* : `T14-MA-B · 1 · 7:30 · 0,00 €` — aucune Ist-Zeit, rien n'a bougé.
Le correctif ne touche que les lignes qui ont un réel.

⛔ **RÉSERVE D'INSTRUMENT — la fiche de paie PDF n'a pas pu être jouée.** Clic
sur « 📄 Lohnabrechnung als PDF » : aucun onglet ne s'ouvre, et l'app affiche
son propre message — « **Bitte Pop-ups erlauben, um die PDF zu erzeugen.** »
(`App.jsx:6501`). Le navigateur intégré bloque `window.open`. **L'app se
comporte bien** : elle ne plante pas, elle explique. Le site PDF reste donc
couvert par le banc (⑬⑭⑮) et par la lecture, **pas par l'écran**. Idem pour le
DATEV, qui passe par un téléchargement de fichier. Écrit comme réserve, jamais
contourné — et jamais compté comme PASS-JOUÉ.

*Note d'instrument, à garder* : après le déploiement le panneau a cessé de
compositer et j'ai d'abord conclu « les clics ne passent plus ». **C'était
faux** — les clics passaient, seul l'affichage était mort ; le menu que je
croyais fermé était ouvert. Ensuite, viewport CSS (1280×900) et rendu (800×562)
ont divergé : les clics par `ref` et par coordonnées tombaient à côté d'un
facteur **1,25**. Recette qui a fonctionné : prendre une capture, y localiser la
cible, **diviser ses coordonnées par 1,25**. Et toujours mesurer deux fois : un
écran « inchangé » était deux fois un simple retard de rendu.

**PISTE ÉCRITE, NON CORRIGÉE — famille voisine.** Le VERLAUF du profil salarié
(`App.jsx:8653-8667`) agrège `e.net` sous le titre « **Geleistete** Netto-Stunden
(ohne Pausen) — dein Arbeits-Verlauf » : le mot dit *effectuées*, la donnée dit
*prévues*. Le composant ne reçoit même pas `ist`. Pas de montant à côté, non
joué à l'écran, et le corriger demande de câbler `ist` jusqu'au profil : ce sera
un défaut distinct, pas un ajout silencieux à celui-ci. **À jouer.**

---

## TEST 29 — PRÉSENCE RÉELLE : **CLOS.** 4 clauses sur 4, un défaut (n°195)

| clause | verdict |
|---|---|
| qui l'a signalé et quand | **PASS-JOUÉ** — « VOM EINSATZLEITER BESTÄTIGT · wilfried_r@yahoo.fr · 16.08.2026, 17:17 » |
| l'écart planifié / réel | **PASS-JOUÉ** — l'app détecte même ses propres contradictions : « WIDERSPRÜCHE · als abwesend markiert, aber Zeiten erfasst » |
| une personne présente mais non planifiée | **RÉPONDU par conception** — pas de bouton d'ajout ; le remplaçant passe par « Abgerechnet als », la Präsenz-Kontrolle le reflète (chip `Ersatz`), et l'inverse est dit (`differenz.js:122`). Le jeu complet de la chip reste à faire. |
| l'effet sur le Lohn et le Nachweis | **DÉFAUT n°195**, corrigé, déployé, re-mesuré (3 sites d'écran verts, 2 sous réserve d'instrument) |

**Ce que ce TEST a appris, au-delà du défaut** : la clause « effet sur le Lohn »
avait d'abord été déclarée **indécidable** — le terrain choisi (16.08) portait
une Schicht *non confirmée*, donc `zaehlt:false`, donc invisible dans le Lohn.
Il a fallu **construire** le bon terrain (une Schicht confirmée, le 20.08) pour
que la question devienne mesurable. Une clause qu'on ne peut pas trancher n'est
pas une clause fausse : c'est un montage qui manque.

Et la leçon du tick, celle qui vaut pour la suite : **le balayage de famille ne
se termine pas au banc vert, il se termine à la re-mesure.** Les deux agrégats
corrigés passaient tous les tests ; c'est en dépliant une ligne à l'écran — un
geste de vérification, pas de recherche — que les trois autres sites sont
apparus, dont la fiche de paie du salarié.

**Suivant : TEST 30 — SAKRA.**

---

## TEST 30 — SAKRA : **OUVERT**, une clause jouée

*« Teste le canal SAKRA de bout en bout : annonce, réception, réponse, délai,
trace — et qui de l'équipe est SAKRA ce jour-là. »*

**Le Wortlaut d'abord** (ce test se juge sur lui, pas sur mon idée du canal) :

> « pour le baustelle ohne LN c'est au **sakra de la team** que le baustelle
> Manager doit ecrire.. il ecrit a la **ganze team si et seulement si** dans la
> team du baustelle il y a pas de Sakra »

et, §16 : « le MA/Sakra doit **recevoir la réclamation comme une Anfrage
traçable** et pouvoir y répondre (déposer le LN) depuis son profil ».

**Où ça vit** : Menu > PLANUNG > **Leistungsnachweise**, onglets `Sakra-Kanal`
et `Sakra-Qualität` (et le bouton `⏰ Fehlende anmahnen`).

**Le canal, tel qu'il se présente** :

> SAKRA-KANAL — GRUPPE MIT ALLEN SAKRAS UND BÜPS
> « Gemeinsamer Kanal des LN-Managements mit allen, die einen Leistungsnachweis
> tragen — Sakras UND BÜPs (325/350). Geschäftsführung, Administrator und
> Teamleitung sind Mitglieder und können mitschreiben. »

Membres lus à l'écran : ✅ LN-MANAGEMENT · 💼 GESCHÄFTSFÜHRUNG · 👑 ADMINISTRATOR
· ⭐ `P-TEST13-ABR` *(keine Kontaktdaten)* · ⭐ `T4-MA-STORNO` *(keine
Kontaktdaten)*. Le canal porte un message de TEST 16 déjà tracé, daté, épinglé,
et adressable soit « An alle im Kanal » soit à **une** personne, avec rattachement
à **une Baustelle**.

**CLAUSE JOUÉE — le canal est bien GLOBAL, pas par semaine.** Mesure
différentielle sur le sélecteur de semaine :

    KW 33 · 10.08-16.08.26 -> 3 OHNE LN, autres Baustellen ... « 2 Sakras & BÜPs »
    KW 34 · 17.08-23.08.26 -> 5 OHNE LN, autres Baustellen ... « 2 Sakras & BÜPs »

Toute la page suit la semaine ; le compteur du canal, lui, ne bouge pas. Son
titre dit « **ALLEN** Sakras und BÜPs » et c'est vrai. **PASS-JOUÉ.**

**CE QUI RESTE, ET LA VRAIE QUESTION.** Un canal global ne répond PAS à la
clause du Wortlaut, qui est un **ciblage par équipe** : « au sakra de la team…
à toute l'équipe si et seulement s'il n'y en a pas ». Le canal est le lieu de la
conversation ; l'annonce ciblée doit venir d'ailleurs — `⏰ Fehlende anmahnen`
ou la Baustellenbox. **C'est là qu'il faut mesurer, et c'est là que le « si et
seulement si » peut se casser.**

**Non établi, à ne pas croire sur parole** : sur 60+ Mitarbeiter réels, le canal
n'en compte que **2**, tous deux comptes de test. Ce n'est *pas* forcément un
défaut — les vrais collaborateurs n'ont peut-être simplement pas les fonctions
325/350. **À vérifier avant toute conclusion** : d'où le canal tire son
appartenance (fonction dans les Stammdaten ? fonction portée sur une Schicht ?).
Si c'est la fonction d'une Schicht, alors « tous les Sakras » dépend du plan
chargé, et le mot « alle » redeviendrait douteux.

### TEST 30, clause « au Sakra de la team, à toute l'équipe SI ET SEULEMENT SI il n'y en a pas » — **DÉFAUT n°196**

**RÉSOLU D'ABORD, LE « NON ÉTABLI » DU TICK PRÉCÉDENT.** Les deux lecteurs de
« qui porte un LN » concordent : `traegtLn` = `isSakraFn` (codes **150 / 175**)
**+ 325 / 350** — et le canal s'annonce « Sakras UND BÜPs (325/350) ». Le canal
liste les porteurs de la MAISON ; la box lit les fonctions **de la Schicht**.
Ce sont deux questions différentes, chacune correctement servie : `T4-MA-STORNO`
est ⭐ au canal (il a la qualification) et n'est pas Sakra du 20.08 (il y est
planifié `100 SI`). **Pas un défaut.** Le point est clos.

**MESURE À L'ÉCRAN**, Leistungsnachweise > KW 34 > « Ohne LN (Zeitraum) ». Les
**quatre** Baustellenboxen affichaient, mot pour mot :

    🛠 T18-BAU-KRANK        Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
    🛠 Baustelle 4          Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
    🛠 P-TEST17-STORNO      Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]
    🛠 T18-BAU-NACH-KRANK   Kein Sakra — ganzes Team    [⭐ Sakra anschreiben]

Sur la MÊME carte : « il n'y a pas de Sakra », puis un bouton qui dit « écrire
au **Sakra** ». Et « ganzes Team » ne nommait **personne**.

**PUIS LE BANC A TROUVÉ PIRE QUE L'ÉCRAN.** En rejouant le cas sur une VRAIE box
(`lnBaustellenboxen`), trois assertions sont tombées : **la box ne porte ni
`team` ni `teamFns`** — seulement `sakra`, un unique porteur désigné. Or
`sakraZiele` lit `teamFns` puis se rabat sur `team`. Sur une box sans Sakra elle
rendait donc `{ ziele: [], sakras: [], anTeam: true }` — **aucun destinataire**.
`sendMitteilung` bouclait sur une liste vide et `sakraAnschreiben` répondait
« Kein Mitarbeiter gefunden ».

> **La branche « ganze Team » du Wortlaut §114 — le « si et seulement si » que
> ce TEST vient précisément vérifier — n'écrivait à PERSONNE.** Le bouton
> n'était pas seulement mal nommé : sur ces quatre boxes, il était mort.

**CAUSE, famille (ii)** — une valeur que personne ne lit, et cette fois une
valeur jamais **transmise**. L'équipe existe dans la semaine ;
`lnManagementListe` l'extrait pour ses entrées par jour (`team` + `teamFns`) ;
`lnBaustellenboxen` la **parcourt même déjà**, trois lignes plus haut, pour y
chercher le Sakra — puis la jette. La box tendait à `sakraZiele` un objet
auquel cette fonction ne pouvait pas répondre. **Quatorzième défaut
d'adressage** (n°177, 180, 182, 183, 185, 186, 188, 189, 190, 192, 193, 194, 195).

**CORRIGÉ, deux endroits, aucune chaîne d'UI nouvelle** (I6 : « Team
anschreiben » et « an ganze Team (kein Sakra) » existent déjà en six langues) :
1. `management.js` — la box garde son équipe (`team` + `teamFns`), dérivée des
   mêmes `aktiveTage` qui servent déjà à chercher le Sakra ;
2. `LnManagementView.jsx` — la carte de box appelle enfin `sakraZiele`, **nomme**
   l'équipe, et son bouton lit la branche (`📨 Team anschreiben` /
   `⭐ Sakra anschreiben`) avec les destinataires en `title`.

**NON TOUCHÉ, ET C'EST VOULU** : le routage. `sakraZiele` appliquait déjà la
règle §114 (tous les porteurs, sinon l'équipe) et le toast d'après-envoi disait
déjà la vérité. On corrige ce que la carte montre **avant** la décision — et on
lui donne de quoi tenir sa promesse.

**LA SŒUR AVAIT RAISON** : `EintragCard`, dans le même fichier, faisait déjà
tout juste (calcul, noms, libellé adaptatif, panneau de prévisualisation avant
envoi). DECIDE étape 2 — on aligne sur la convention de la maison, jamais sur
une règle inventée. Banc `n196-die-karte-nannte-niemanden` : **14 cas, deux
étages**, dont ⑥bis qui rejoue le défaut d'origine (équipe retirée → `ziele`
vide) et ⑧ le différentiel sur la même semaine (box sans Sakra → l'équipe
nommée ; box avec Sakra → « an Sakra: Ben »).

Lint **0**, suite **457 fichiers / 7269 tests** verts, `DEPLOY_EXIT=0`, chunk
`index-B3xXJpNf.js` vérifié chargé après deux rechargements.

⛔ **RÉSERVE — LA RE-MESURE À L'ÉCRAN EST DUE, PAS ACQUISE.** Le panneau
navigateur a cessé d'être affiché pendant le déploiement. **Mécanisme précis,
nouveau, à garder** : le tiroir de menu s'ouvre par une **transition CSS
`transform`** ; sans compositing la transition ne s'achève jamais, le tiroir
reste à `x = -198` et *tout* clic sur une entrée de menu est refusé
(« entirely outside the viewport »), alors que les clics de l'**en-tête**
passent normalement. Ce n'est donc ni « les clics sont morts » (tick précédent,
diagnostic corrigé) ni un simple retard de rendu. Contournements essayés et
écartés : la recherche globale ne cible que les données, pas les écrans ; l'app
n'expose aucun paramètre d'URL pour un écran (`mat`, `unit`, `fz` sont des liens
profonds Material/Fahrzeug ; `dev-harnisch` est réservé au DEV).

**Deuxième tick bloqué (18h37) — deux remèdes de plus écartés, et pourquoi.**
`tabs_create` + `navigate`, le remède prescrit par APP_TRAPS, **ne soigne pas un
panneau masqué** : l'onglet neuf ne composite pas davantage. Ce remède vise une
*autre* panne — un canal d'entrée mort sur un panneau **affiché**. Deux pannes,
deux cures ; les confondre coûterait un tick à chaque fois. Et l'onglet neuf
tombe sur « Profil wählen » avec un arbre a11y vide : y choisir un profil
changerait **aussi** celui de l'onglet de travail (stockage partagé), donc
**refusé au titre de I3** — pas seulement jugé peu pratique. Onglet refermé,
session `seed` vérifiée intacte, profil Disposition inchangé.

### n°196 — **RE-MESURE FAITE, PASS-JOUÉ** (16.08, ~20h50, après 5 ticks d'attente)

Session revenue, panneau affiché, instrument sain (frame 712×413).
Leistungsnachweise > KW 34 > « Ohne LN (Zeitraum) ». Les **quatre** boxes,
lues à l'écran :

| box | ce qu'elle affiche | bouton |
|---|---|---|
| T18-BAU-KRANK | `Kein Sakra — ganzes Team: —` | `📨 Team anschreiben` |
| Baustelle 4 | `Kein Sakra — ganzes Team: —` | `📨 Team anschreiben` |
| **P-TEST17-STORNO** | `Kein Sakra — ganzes Team: **T4-MA-STORNO, T14-MA-B**` | `📨 Team anschreiben` |
| T18-BAU-NACH-KRANK | `Kein Sakra — ganzes Team: **T14-MA-C**` | `📨 Team anschreiben` |

**Exactement l'attendu**, et sur la box de test les deux noms prévus. Le bouton
ne dit plus « ⭐ Sakra anschreiben » là où il n'y a pas de Sakra : il dit
« 📨 Team anschreiben ». **Prouvé sans envoyer un seul message** (I2) — le
libellé et les noms suffisaient, comme prévu.

**NOUVELLE OBSERVATION, née de la correction elle-même** : deux boxes sur quatre
affichent `ganzes Team: **—**`. Le correctif fait son travail (il montre ce
qu'il y a) ; ce qu'il révèle, c'est que ces deux boxes n'ont **aucun membre
d'équipe**. Leur bouton `📨 Team anschreiben` écrirait donc à personne et
répondrait « Kein Mitarbeiter gefunden » — le cas du **n°191** (« ein toter
Knopf sagt nichts »), à un autre endroit.

⚠ **P4 — deux causes donnent ici la même mesure, il faut les séparer avant de
conclure** : (a) personne n'est réellement planifié sur ces jours (l'app dirait
alors vrai, et le défaut serait d'offrir une action impossible plutôt que de
dire « niemand eingeplant ») ; (b) la dérivation `boxTeam` rate des gens
pourtant présents. Le différentiel penche vers (a) — deux boxes de la MÊME
semaine, construites par le MÊME code, nomment bien leurs gens — mais ce n'est
pas une preuve. **À trancher au Wochenplan KW 34** : qui est planifié sur
`T18-BAU-KRANK` (18.08 et 22.08) et sur `Baustelle 4` (20.08) ? Candidat
**n°197** si l'action reste offerte alors qu'elle ne peut aboutir.

> ## ❌ RECTIFICATIF (17.08) — tout ce qui suit sur « le total 95 ≠ 93 » EST FAUX
>
> **Je retire l'anomalie arithmétique du TEST 31.** Elle n'a jamais existé, et
> je laisse le texte d'origine ci-dessous plutôt que de l'effacer, pour qu'on
> voie ce qui m'a trompé.
>
> Les lignes `📄 LN verspätet -3`, `⛽ Tankbeleg fehlt -2`, `🗂 Dokument spät -2`
> que je comptais comme des **puces de détail** sont en réalité les **BOUTONS
> D'ACTION** de la carte : ils affichent le delta qu'ils *appliqueraient* si on
> cliquait. `get_page_text` aplatit la page en texte, et un libellé de bouton
> s'y lit exactement comme une donnée.
>
> Le seul poste réel était `manuell: -5`. **100 − 5 = 95** : le total se
> refaisait parfaitement, et `OBJEKTIV: —` était juste lui aussi (aucun
> événement de source AUTO). Les deux « lectures inconciliables » que j'ai
> traînées trois ticks s'expliquent par **une seule** erreur de lecture, et
> l'app avait raison sur les deux.
>
> **CE QUI RESTE, ET QUI EST LE VRAI DÉFAUT n°200** : un malus **MANUEL**,
> saisi par une main humaine, n'apparaissait **nulle part** — `abzuege` ne
> regardait que les sources AUTO. Sur l'écran où le Wortlaut exige qu'on puisse
> discuter la responsabilité, un reproche pesait sur une note sans que personne
> puisse le lire. Corrigé, déployé, et la puce `MANUELL: -5` est apparue.
>
> **P9, versé au contrat** : quand deux lectures d'écran sont inconciliables,
> la première hypothèse à tester n'est pas « l'app se trompe » mais « j'ai
> attribué un texte au mauvais élément ».
>
> **CONFIRMÉ PAR UN SECOND CHEMIN (17.08, pont de lecture)** — l'état de
> production contient `{total: 4, parQuelle: {manuell: 4}}` : **aucun**
> événement `ln_verspaetung`, `tankbeleg_fehlt` ni `dokument_verspaetung`
> n'existe. Ces trois lignes ne *pouvaient donc pas* être des données. Et
> `OBJEKTIV_AKTIONEN` (`logic.js:122`), commenté « Actions rapides proposées
> dans la Noten-Übersicht », les porte mot pour mot avec leurs icônes et leurs
> deltas. Trois chemins indépendants — le rendu, l'état, le catalogue d'actions
> — disent la même chose. La rétractation tient.

### ⚠ DÉFAUT n°201 — **la note « objective » n'est jamais calculée**

**L'écran promet, mot pour mot** (en-tête de la NOTEN-ÜBERSICHT) :

> « **Objektive Note = Bestätigungs-Quote + Pünktlichkeit + LN-Termintreue +
> Tankbelege + Dokumente.** »

**L'état de production dit** (lu par le pont de l'app, P3) :

    { total: 4, parQuelle: { manuell: 4 } }

**Quatre événements, tous manuels. Aucune des cinq composantes promises.**
Et l'écran affiche `OBJEKTIV: —` pour les trois salariés — mesuré deux fois.

**CAUSE, famille (iii) — un déclencheur manquant**, et il manque à quatre
endroits sur cinq :

| composante promise | qui l'écrit en production |
|---|---|
| `puenktlichkeit` | ✅ le **check-in** (`antraege/repository.js:430`) — la seule vraie |
| `bestaetigungs_quote` | ❌ **`seedeDemoNotation` UNIQUEMENT** (`notation/repository.js:289-292`) — un semeur de DÉMO. Aucun chemin de production. |
| `ln_verspaetung` | ❌ seulement le **bouton** `OBJEKTIV_AKTIONEN` — une main humaine |
| `tankbeleg_fehlt` | ❌ idem |
| `dokument_verspaetung` | ❌ idem |

**La contradiction est dans le vocabulaire du code lui-même.** `AUTO_QUELLEN`
est commenté « Composantes OBJECTIVES (calculées automatiquement, **pas la main
humaine**) » — et contient les trois sources qui n'existent QUE par un clic
humain. Une note dite objective, qu'aucun calcul ne produit.

**Ce que la maison sait et n'utilise pas** : elle *sait* qu'un LN manque — elle
a relancé `T4-MA-STORNO` trois fois ce soir pour celui du 20.08, et ses
Baustellenboxen affichent `OHNE LN`. Elle *sait* qui a confirmé sa semaine.
Rien de tout cela n'atteint la note.

**Portée, à ne pas surestimer (P4)** : je n'affirme pas que ce LN était *en
retard* au sens du barème — la Schicht est postérieure à la mesure. Ce qui est
établi, c'est qu'**aucun** événement automatique n'est jamais écrit, et que la
note objective annoncée reste vide pour tout le monde.

**RÉSERVE — correctif non commencé, et c'est délibéré.** Le panneau est masqué
(panne 2, tiroir hors cadre) : je ne peux ni déployer ni re-mesurer à l'écran,
et le contrat interdit de clore un tick sur du code non re-mesuré. Le défaut est
**établi et écrit** ; le correctif attend un écran.

**LE CORRECTIF RETENU (capsule) — display-only, aucun barème, aucune écriture.**
`objektiveNoteAusQuoten({bestaetigtQuote, puenktlichkeitQuote})`
(`notation/logic.js:160`) calcule **déjà** la note à partir de quotas bruts
0–100, sans passer par des deltas — et elle est **exportée sans aucun appelant**.
La nourrir depuis le quota de confirmation par salarié (`state:conf2`) et
afficher la colonne `OBJEKTIV`. **Motif du choix** (DECIDE étape 3) : c'est la
voie qui ne réécrit aucune note existante, n'invente aucun barème et n'écrit
rien en base — donc entièrement réversible. Écrire des événements
`bestaetigungs_quote` rétroactifs ferait exactement ce que l'app promet de ne
jamais faire : réécrire le passé de chaque salarié.

### Le tiret, tranché — et il ouvre le **candidat n°197**

**P4 satisfait : les deux causes sont séparées par une mesure.** Wochenplan
KW 34, lu à l'écran :

    T18-BAU-KRANK      DI 18.08  08:00-16:00   – (offen) 100 SI   × 3
    T18-BAU-KRANK      SA 22.08  07:00-15:00   – (offen) 100 SI   × 2
    Baustelle 4        DO 20.08  07:00-15:00   (aucune ligne)
    P-TEST17-STORNO    DO 20.08  07:00-15:00   T4-MA-STORNO · T14-MA-B
    T18-BAU-NACH-KRANK SO 23.08  09:00-17:00   T14-MA-C

**C'est la cause (a).** Sur les deux boxes au tiret, les postes existent mais
sont `(offen)` — planifiés, jamais pourvus. Ma dérivation `boxTeam` ne rate donc
personne : le `—` de l'app est **exact**. Le correctif n°196 est confirmé juste
des deux côtés.

*Honnêteté sur le terrain* : `Baustelle 4` est **mon propre résidu** — le bloc
vide non nommé du jeudi 20.08 créé par un de mes clics, déjà listé dans les P-*
à nettoyer. Il ne prouve rien. `T18-BAU-KRANK`, en revanche, n'est pas de moi et
porte une configuration parfaitement légitime : un chantier planifié dont les
postes ne sont pas encore pourvus.

**CANDIDAT n°197 — la box réclame un LN à une équipe qui n'existe pas.**
Sur `T18-BAU-KRANK`, l'écran affirme « ⏳ *Wartet auf den Leistungsnachweis des
Sakra* » et offre `📨 Team anschreiben`. Or personne n'a jamais été placé sur ce
chantier : le bouton écrirait à zéro destinataire et répondrait « Kein
Mitarbeiter gefunden ». **Famille du n°191** — un bouton d'apparence active qui
ne fait rien, et qui tait la vraie raison.

Ce que la maison sait et ne dit pas : *les postes sont ouverts, personne n'a été
planifié*. C'est une information que le LN-Manager peut utiliser (remonter à la
Disposition) ; à la place il reçoit une impasse. **À instruire au prochain
tick** : nommer le fait plutôt qu'offrir une action impossible. Non converti en
défaut tant que le code n'a pas été lu — mesure faite, cause séparée, correctif
non écrit.

### n°197 — **CORRIGÉ, DÉPLOYÉ, RE-MESURÉ** : le bouton sans destinataire

**Le défaut, tel qu'il se lisait.** Sur `T18-BAU-KRANK` (chantier dont les
postes sont tous `(offen)`), l'écran affirmait « ⏳ *Wartet auf den
Leistungsnachweis des Sakra* » et offrait `📨 Team anschreiben`. Or `sakraZiele`
rend `ziele: []` : `sendMitteilung` boucle sur une liste vide, `sakraAnschreiben`
reçoit 0 et répond « Kein Mitarbeiter gefunden ». **Un bouton d'apparence
active, qui n'écrit à personne, et qui ne dit la raison qu'APRÈS le clic.**
Même famille que le **n°191** — « ein toter Knopf sagt nichts ».

Et ce que la maison savait sans le dire : *les postes sont ouverts, personne
n'a été planifié*. C'est une information que le LN-Manager peut porter à la
Disposition ; à la place il recevait une impasse.

**CORRIGÉ AUX DEUX SURFACES qui offrent ce geste** (balayage de famille) : la
carte de box **et** la carte par jour. Le fait est écrit **avant** le clic, en
rouge, et l'acte impossible n'est plus proposé. **`🗂 LN selbst hochladen`
reste actif** — c'est la voie (c) du Wortlaut §14, et elle, elle aboutit.

**I6** : une seule chaîne allemande nouvelle, livrée avec ses **cinq**
traductions — et le banc (⑨) refuse désormais qu'une chaîne parte sans ses
langues, ou qu'une traduction reste identique à l'allemand.

**RE-MESURE À L'ÉCRAN** (chunk `index-lcdz4pfW.js` vérifié chargé), KW 34 :

    T18-BAU-KRANK   ganzes Team: —          ⚠ « Niemand ist für diese Baustelle
                                              eingeplant — es kann niemand
                                              angeschrieben werden. »
                                            [Team anschreiben] GRISÉ
                                            [🗂 LN selbst hochladen] ACTIF

    T18-BAU-NACH-KRANK  ganzes Team: T14-MA-C   aucun avertissement
                                                [Team anschreiben] ACTIF

**Différentiel dans la même semaine, avec le même code** : l'un refuse et
explique, l'autre laisse faire. C'est la preuve que la correction distingue au
lieu de désactiver partout.

Lint **0**, suite **458 fichiers / 7279 tests** verts, `DEPLOY_EXIT=0`.
Banc `n197-ein-knopf-ohne-empfaenger` : **10 cas, deux étages**.

### TEST 30, clauses « annonce · délai · trace » — **JOUÉES**, et **DÉFAUT n°198**

**Les deux envois joués à l'écran**, sur des comptes de test uniquement (I2
vérifié au Wochenplan : KW 34 ne contient que `T4-MA-STORNO`, `T14-MA-B`,
`T14-MA-C`, plus deux boxes sans personne).

*L'envoi UNITAIRE* — la box `P-TEST17-STORNO`, dont le bouton portait déjà son
nom accessible complet : `an ganze Team (kein Sakra): T4-MA-STORNO, T14-MA-B`
(le n°196 lisible jusque dans l'arbre d'accessibilité). Trace produite :

    Sakra angeschrieben · P-TEST17-STORNO   wilfried_r@yahoo.fr · 16.8.2026, 21:03:32

Action, **chantier**, auteur, horodatage. **Les clauses « annonce », « délai »
et « trace » sont servies** — pour l'envoi unitaire.

*L'envoi GROUPÉ*, deux minutes plus tard, dans le MÊME journal :

    Sakra angeschrieben                     wilfried_r@yahoo.fr · 16.8.2026, 21:05:11

**Rien.** Ni chantier, ni destinataire, ni compte. Un contrôleur ne peut ni
savoir ce qui a été relancé, ni le rapprocher d'un chantier. Le différentiel est
dans le même écran, à deux minutes d'écart, par le même auteur : ce n'est pas
une lecture de code, c'est une mesure.

**CAUSE, famille (ii)** — et c'est le cas d'école de la campagne. `anmahnen`
enregistrait **bien** un `{anzahl: total}`… mais la vue ne rend `anzahl` que
sous la condition `v.aktion === "ln_abgelehnt"`. **La donnée était écrite, la
porte d'affichage était fermée pour ce type d'action.** Et même ouverte, un
simple compte n'aurait pas suffi : ni chantier ni destinataire n'étaient
retenus.

**LA SŒUR AVAIT RAISON, une fois de plus** : `sakraAnschreiben` (unitaire) trace
`{baustelle, sakra, anTeam, empfaenger}` depuis toujours. On aligne le groupé
sur elle — DECIDE étape 2.

**DÉCISION DE FORME, motivée** : **une ligne pour un geste**, mais qui nomme sa
portée (`anzahl`, `baustellen`, `empfaenger`). L'alternative — une ligne par
chantier, strictement conforme à la convention unitaire — aurait noyé le journal
sous un geste unique. **Zéro chaîne d'UI nouvelle** : le rendu compose des noms
et un compte.

**GARDE-FOU hérité du n°197** : une box sans destinataire n'entre PAS dans la
trace. On ne consigne pas un envoi qui n'a pas eu lieu.

**RE-MESURE** (chunk `index-C8yCsupq.js` vérifié chargé) — trois lignes
consécutives du même journal, avant / après / la sœur :

    Sakra angeschrieben  3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK
                            → T4-MA-STORNO, T14-MA-B, T14-MA-C     21:12:54
    Sakra angeschrieben                                            21:05:11
    Sakra angeschrieben · P-TEST17-STORNO                          21:03:32

La nouvelle ligne nomme **3 envois**, les **deux** chantiers réellement atteints
— et **exclut** `T18-BAU-KRANK` et `Baustelle 4`, les deux boxes sans personne.
L'ancienne ligne reste muette : c'est un enregistrement historique, on ne
réécrit pas le passé.

Lint **0**, suite **459 fichiers / 7290 tests** verts, `DEPLOY_EXIT=0`.
Banc `n198-die-sammelmahnung-nannte-nichts` : **11 cas, deux étages**.

**P-\* AJOUTÉS** : 2 relances groupées + 1 unitaire envoyées à `T4-MA-STORNO`,
`T14-MA-B`, `T14-MA-C` (Mitteilungen in-app, comptes de test uniquement).

### TEST 30, clauses « réception » et « réponse » — **PASS-JOUÉ**

**Chemin corrigé** : la vue salarié ne passe **pas** par « Profil wechseln »
(qui ne liste que les 14 profils Disposition) mais par **Menu > MITARBEITER-
ANSICHT**, un groupe **replié** qu'il faut déplier — le piège APP_TRAPS des
sections de tiroir à `max-height:0`. C'est une **vue**, pas un changement de
profil : le profil Administrator n'a jamais bougé.

*Profil de travail* : le repo l'a tranché — `RESUME.md` l'enregistrait comme
**Administrator**. Restauré et vérifié après coup (I3).

**RÉCEPTION — la réclamation arrive nommée et traçable.** Vue `T4-MA-STORNO` >
onglet `Chat` > sous-onglet `Disposition` :

    📄 LN fehlt: P-TEST17-STORNO · 20.08.26 — bitte den Leistungsnachweis
       in der App hochladen. Danke!
    Disposition · LN · 16.08., 21:03
    (idem à 21:05)

Elle porte **le chantier**, **la date de la Schicht**, **l'expéditeur**, **le
thème `LN`** et **l'horodatage**. Le pied de l'écran explique même le routage
des réponses : « Das Thema steuert, wer antwortet ». **Wortlaut §16, première
moitié : servie.**

**RÉPONSE — la voie existe depuis le profil du salarié.** Sur la carte de la
Schicht du 20.08, dans l'onglet `Plan` :

    📄 LN:  fehlt  |  hochladen  |  digital erfasst ✓

Le salarié voit que le LN manque et peut le déposer sans quitter son profil.
**Wortlaut §16, seconde moitié : servie.**

### ⚠ ANOMALIE MESURÉE, CAUSE NON ÉTABLIE — candidat **n°199**

Trois envois ont visé `T4-MA-STORNO` ce soir : l'unitaire **21:03**, la relance
groupée **21:05**, la relance groupée **21:12**. Sa boîte n'en contient que
**DEUX** : 21:03 et 21:05. **Le message de 21:12 n'est pas arrivé** — alors que
la trace de 21:12 affirme, noir sur blanc :

    3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK · → T4-MA-STORNO, T14-MA-B, T14-MA-C

Un journal qui déclare un envoi non délivré est plus grave qu'un journal muet :
le muet fait chercher, le faux fait croire.

**HYPOTHÈSE, explicitement NON ÉTABLIE (P4).** `sendMitteilung` lit `msgs`
depuis `ref.current` puis appelle `setMsgs([...M, ...add])`. Dans la boucle de
`anmahnen`, chaque itération relit **le même tableau périmé** : le dernier
`setMsgs` écraserait les écritures précédentes. C'est exactement le piège
APP_TRAPS « *react writes: two synchronous writes collapse* ». Cela expliquerait
que 21:05 (où `P-TEST17-STORNO` aurait été traité en dernier) ait survécu et que
21:12 (où `T18-BAU-NACH-KRANK` l'aurait été) ait effacé les deux autres.

**LE CAS QUI SÉPARE — à jouer avant toute correction** : ouvrir la boîte de
`T14-MA-C` (Menu > Mitarbeiter-Ansicht > T14-MA-C > Chat > Disposition).
· S'il n'a **qu'un seul** message, horodaté **21:12** → l'hypothèse tient : la
  boucle ne garde que la dernière écriture, et `anzahl` compte des envois qui
  n'existent pas.
· S'il en a **deux** (21:05 **et** 21:12) → l'hypothèse tombe, et l'absence du
  21:12 chez `T4-MA-STORNO` a une autre cause, à chercher.
Tant que ce cas n'est pas joué, **rien n'est corrigé et rien n'est affirmé**.

### **DÉFAUT n°199 — ÉTABLI, CORRIGÉ, DÉPLOYÉ, RE-MESURÉ**

**Le cas qui sépare, joué.** Boîte de `T14-MA-C` (Chat > Disposition) :

    📄 LN fehlt: T18-BAU-NACH-KRANK · 23.08.26 …   Disposition · LN · 21:12

**Un seul message LN, à 21:12** — celui de 21:05 absent. Miroir exact de
`T4-MA-STORNO`, qui avait 21:05 et pas 21:12. **L'hypothèse tient**, et les deux
mesures se confirment l'une l'autre :

|                | relance 21:05 | relance 21:12 |
|----------------|:-------------:|:-------------:|
| `T4-MA-STORNO` |      ✅       |      ❌       |
| `T14-MA-C`     |      ❌       |      ✅       |

Chaque relance groupée n'a délivré que **la dernière Baustelle de sa boucle**,
pendant que sa trace annonçait les trois destinataires. Une mesure seule aurait
pu venir d'un rendu ou d'un hasard ; le miroir — chacun a précisément ce que
l'autre n'a pas — ne laisse qu'une explication.

**CAUSE — un écrasement d'écriture d'état.** `sendMitteilung` lisait `msgs`
depuis `ref.current` puis faisait `setMsgs([...M, ...add])`. Dans la boucle de
`anmahnen`, chaque tour relisait **le même `M` périmé** : le dernier `setMsgs`
écrasait tous les précédents. C'est **mot pour mot** le piège APP_TRAPS
« *react writes: two synchronous writes collapse* » — écrit dans le contrat, et
payé quand même. La leçon n'est pas qu'il fallait le savoir : c'est qu'un piège
connu ne se voit qu'en jouant le geste jusqu'à la boîte du destinataire.

**CORRECTIF — séparer CONSTRUIRE et ÉCRIRE.** `baueMitteilungen` construit sans
rien toucher ; `sendMitteilung` (unitaire) construit puis écrit une fois ;
`anmahnen` accumule sur toute la boucle et écrit **une seule fois** à la fin.
L'envoi unitaire est inchangé. **Balayage** : `sendMitteilung` n'était appelé
qu'à deux endroits (l. 496 unitaire, l. 516 boucle) — le seul site fautif est
corrigé, et le banc interdit son retour.

**EN PRIME, la trace devient vraie** : `empfaenger` vient désormais des messages
**réellement construits**, plus de `ziele`. Un nom absent des Stammdaten ne
produit aucun message et n'a plus rien à faire dans le journal. Le n°198 avait
rendu la trace bavarde ; le n°199 la rend exacte.

**RE-MESURE** (chunk `index-CifPWg0P.js` vérifié chargé) — nouvelle relance
groupée à **21:46:53**, même trace `3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK ·
→ T4-MA-STORNO, T14-MA-B, T14-MA-C`, puis les deux boîtes relues :

|                | 21:05 | 21:12 | **21:46** |
|----------------|:-----:|:-----:|:---------:|
| `T4-MA-STORNO` |  ✅   |  ❌   |  **✅**   |
| `T14-MA-C`     |  ❌   |  ✅   |  **✅**   |

Le compte qui était structurellement le perdant (il n'était **pas** la dernière
Baustelle) reçoit désormais ; et le voisin qui passait déjà passe toujours —
non-régression à l'écran, pas au banc.

Lint **0**, suite **460 fichiers / 7303 tests** verts, `DEPLOY_EXIT=0`.
Banc `n199-die-sammelmahnung-verlor-ihre-briefe` : **13 cas, deux étages**,
dont ② qui rejoue le miroir en inversant l'ordre de boucle.

**LEÇON DE BANC, payée dans le même tick** : mon banc n°198 a cassé sur ce
correctif parce qu'il assertait le garde-fou **au caractère près**
(`if (!n) continue;`). C'est exactement ce que le contrat interdit — « *measure
by STRUCTURE, never by character distance* ». Corrigé en motif, avec la raison
écrite sur place : sa vraie preuve était le cas ② (comportement), pas la ligne
de source.

---

## TEST 30 — SAKRA : **CLOS.** 6 clauses sur 6, **quatre défauts** (n°196–n°199)

*« Teste le canal SAKRA de bout en bout : annonce, réception, réponse, délai,
trace — et qui de l'équipe est SAKRA ce jour-là. »*

| clause | verdict |
|---|---|
| **qui de l'équipe est SAKRA ce jour-là** | **PASS-JOUÉ** — `traegtLn` = 150/175 **+ 325/350**, exactement ce que le canal annonce. Le canal liste les porteurs de la MAISON, la box lit les fonctions **de la Schicht** : deux questions distinctes, chacune bien servie. |
| **annonce** | **PASS-JOUÉ** après **n°196** (la box nommait « ganzes Team » sans nommer personne, et son bouton invoquait un Sakra inexistant) et **n°197** (elle offrait d'écrire à une équipe qui n'existait pas). |
| **réception** | **PASS-JOUÉ** — la réclamation arrive chez le salarié avec chantier, date, expéditeur, thème `LN`, horodatage. |
| **réponse** | **PASS-JOUÉ** — `📄 LN: fehlt \| hochladen \| digital erfasst ✓` sur la carte de la Schicht, depuis le profil du salarié (Wortlaut §16). |
| **délai** | **PASS-JOUÉ** — horodatage à la seconde sur chaque trace et chaque message. |
| **trace** | **PASS-JOUÉ** après **n°198** (la relance groupée ne disait ni qui ni pour quel chantier) et **n°199** (elle *déclarait* des envois qu'elle ne délivrait pas). |

**Ce que ce TEST aura appris, au-delà des quatre défauts.**

*Une correction en révèle une autre.* La chaîne n°196 → n°197 → n°198 → n°199 est
une seule descente : faire **nommer** l'équipe (196) a montré qu'il n'y en avait
pas (197) ; rendre la trace **bavarde** (198) a montré qu'elle était **fausse**
(199). Chaque correctif n'a pas seulement réparé — il a rendu visible le défaut
suivant. **Un écran qui ment cache ce qu'il y a derrière.**

*Et le banc trouve parfois pire que l'écran, mais jamais à sa place.* Au n°196
l'écran montrait un libellé fautif ; c'est le banc qui a montré que l'envoi ne
visait personne. Au n°199 c'est l'inverse : la suite était verte, et seule la
**boîte du destinataire** a montré que les messages n'arrivaient pas. Aucun des
deux instruments ne suffit ; c'est leur désaccord qui instruit.

*Le piège écrit ne protège pas.* Le n°199 est mot pour mot la ligne
« *react writes: two synchronous writes collapse* » du contrat — relue à chaque
tick, et payée quand même. Un piège connu ne se voit qu'en jouant le geste
**jusqu'à son effet**, pas jusqu'à son bouton.

**Suivant : TEST 31 — NOTATION ET STELLUNGNAHME.**

---

# TEST 31 — NOTATION ET STELLUNGNAHME · **OUVERT**

**Spec, verbatim** (`docs/TEST-ULTIME-COMPLET.md`) :

> Note un Mitarbeiter.
>
> Teste :
>
> * ce que coûte chaque manquement — ponctualité, absence, qualité ;
> * la Stellungnahme demandée à l'intéressé, sa réponse, son délai ;
> * la question de la responsabilité — **nommer n'est pas condamner** ;
> * la décision manuelle et sa réversibilité ;
> * l'effet de la note sur l'assistant de planification.

**Où ça vit** : Menu > PLANUNG > **Notation & Stellungnahme**.

**Mémoire de campagne à relire AVANT de juger** (`notation-schuldfrage`) :
*nommer ≠ condamner* ; la décision manuelle doit rester **réversible** ; et le
barème est **réglable sans réécrire le passé** — une note déjà posée ne doit pas
changer parce qu'on a changé le tarif après coup.

**À jouer sur `T4-MA-STORNO`** (compte de test), jamais sur un vrai salarié (I2).

### Premier relevé à l'écran — deux clauses entamées, une anomalie chiffrée

**Clause « nommer n'est pas condamner » — l'app la dit, mot pour mot :**

> « Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. **Genannt
> zu sein senkt KEINE Note**: die Schuldfrage wird für jeden einzeln von Hand
> entschieden — und **eine Entscheidung lässt sich zurücknehmen**. »

Les trois exigences du Wortlaut sont énoncées sur la même ligne : nommer ≠
condamner, décision **individuelle** et **manuelle**, et **réversible**.
*Énoncé lu — reste à jouer* : nommer quelqu'un et vérifier que sa note ne bouge
pas, puis trancher et reprendre la décision.

**Clause « le barème ne réécrit pas le passé » — également énoncée :**

> « Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten
> ihren Wert. **Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters
> umschreiben.** »

*Énoncé lu — reste à jouer* : changer un tarif et vérifier qu'une note déjà
posée ne bouge pas (différentiel P5).

**BARÈME mesuré** (valeurs lues dans les champs — `get_page_text` ne les montre
jamais, piège APP_TRAPS) : `STARTWERT 100` · GUT dès 80 · MITTEL dès 60 ·
Stellungnahme **−5** · LN verspätet **−3** · Tankbeleg fehlt **−2** ·
Dokument verspätet **−2** · Pünktlichkeit activée, **pünktlich = bonus +1**.

**⚠ ANOMALIE CHIFFRÉE, cause NON établie.** La NOTEN-ÜBERSICHT affiche pour les
trois comptes :

    T4-MA-STORNO   OBJEKTIV: —   GESAMT: 95
      📄 LN verspätet -3   ⛽ Tankbeleg fehlt -2   🗂 Dokument spät -2

`100 − 3 − 2 − 2 = 93`, **et l'écran dit 95**. Écart de **+2**, invisible dans
les puces : un lecteur ne peut pas refaire le total à partir de ce qui lui est
montré — **exactement la famille du n°195** (un total qui ne se réconcilie pas
avec ses propres lignes).

**Deux causes possibles, à séparer avant toute conclusion (P4) :**
(a) le **bonus de ponctualité** (+1 par check-in ponctuel) vaut +2 ici et n'est
    simplement pas affiché en puce — l'arithmétique serait juste, l'affichage
    incomplet ;
(b) le total vient d'une autre source que les puces, et l'écart n'a rien à voir
    avec la ponctualité.
**Le cas qui sépare** : régler `PÜNKTLICH = BONUS` de 1 à 0, enregistrer, et
relire GESAMT. S'il passe à 93 → cause (a). S'il reste 95 → cause (b).
⚠ Ce geste modifie le barème : il devra être **remis à 1** aussitôt (I3), et il
teste au passage la clause « ne réécrit pas le passé » — deux mesures d'un coup.

**Second fil, non établi** : `OBJEKTIV: —` pour les trois, alors que l'en-tête
annonce « Objektive Note = Bestätigungs-Quote + Pünktlichkeit + LN-Termintreue
+ Tankbelege + Dokumente ». Une note annoncée comme calculable et affichée vide.
À instruire séparément.

**Troisième fil** : les **trois** comptes affichent des chiffres strictement
identiques (95, −3, −2, −2) alors que leurs situations diffèrent (chantiers,
jours, relances). Cela peut être exact — ou trahir une source commune. Ne rien
en conclure sans mesure.

### Le cas séparateur, CORRIGÉ avant d'être joué — et la cause trouvée

**J'avais écrit un cas séparateur confondu.** « Passer le bonus de 1 à 0 et
relire » ne sépare rien : l'écran promet lui-même que le barème *ne vaut que
pour les événements nouveaux*. Si le total restait à 95, ce serait compatible
avec **les deux** hypothèses — et j'aurais muté un réglage de production pour
une mesure sans valeur. Reconnu et remplacé avant d'agir.

**Ce que j'ai joué à la place, sans rien muter** : cliquer la carte d'un
salarié. Elle **ne se déplie pas** — il n'existe aucun détail par personne.
Donc, mesuré à l'écran : **la table ne peut pas expliquer son propre total.**

**CAUSE — famille (ii), une valeur que personne ne lit** (lecture de code, donc
un *indice* ; la mesure d'écran ci-dessus est le verdict) :

    zuverlaessigkeitWert(ereignisse, start) = start + Σ de TOUS les deltas
    abzuege : for (const e of eigene) { … if (d < 0) abzuege[e.quelle] += d; }

Le total additionne **tous** les événements, bonus compris ; le détail affiché
ne retient que les deltas **négatifs**. Un bonus de ponctualité (`puenktlichkeit`,
+1 par check-in ponctuel, réglé à 1 dans le barème) entre donc dans `GESAMT` et
**ne peut jamais** apparaître dans les puces. `100 − 3 − 2 − 2 + 2 = 95` :
l'arithmétique de l'app est juste, c'est **son explication** qui est amputée.

**Pourquoi ça compte, et pas qu'un peu** : cette note décide de l'assistant de
planification et se lit sur un dossier de salarié. Une note qu'on ne peut pas
refaire à partir de ce qui l'accompagne n'est pas contestable — et le Wortlaut
exige précisément qu'on puisse discuter la responsabilité. **Famille du n°195**
(un total qui ne se réconcilie pas avec ses lignes), mais sur un objet bien plus
sensible qu'un écran de paie : ici c'est un jugement sur une personne.

**CORRECTIF À ÉCRIRE (candidat n°200)** : le détail doit montrer ce qui monte
comme ce qui descend. Retirer le filtre `d < 0` et laisser l'affichage nommer
les bonus aussi bien que les malus — la puce existe déjà, seule la collecte
l'exclut. Balayage à faire sur tout lecteur de `abzuege`.

**SECOND FIL, toujours non établi** : `OBJEKTIV: —` alors que `hatObjektiv`
devrait être vrai dès qu'un événement `AUTO_QUELLEN` existe — et les trois
puces affichées en sont. À instruire séparément, sans le mélanger au premier.

**À REJOUER dès que le panneau est affiché** *(réserve levée — fait ci-dessus)* :
Leistungsnachweise > KW 34 >
« Ohne LN (Zeitraum) ». Attendu sur les quatre boxes —
`Kein Sakra — ganzes Team: <les noms>` et un bouton `📨 Team anschreiben`.
Sur `P-TEST17-STORNO` (jeudi 20.08) les noms attendus sont
**`T4-MA-STORNO, T14-MA-B`**. Le clic d'envoi lui-même reste facultatif : le
`title` et la mention nommée prouvent la correction **sans écrire à personne**,
ce qui est aussi le geste le plus sûr (I2).

---

## TEST 31 — tick du 17.08 : la rétractation tient, et deux fils tombent

### ✅ n200 — RÉTRACTATION CONFIRMÉE À L'ÉCRAN, par les rôles

Écran `Notation & Stellungnahme` > NOTEN-ÜBERSICHT, profil Administrator,
`read_page{filter:"all"}` sur la région — ce que `get_page_text` ne pouvait
pas dire :

    generic "Manuell: -5"                     <- la SEULE puce
    button  "LN verspätet abgegeben (-3)"     <- bouton d'action
    button  "Tankbeleg fehlt (-2)"            <- bouton d'action
    button  "Dokument verspätet (-2)"         <- bouton d'action

`100 − 5 = 95 = GESAMT` ✓. **L'anomalie arithmétique n'a jamais existé** et
c'est désormais prouvé par l'ÉLÉMENT, plus par du texte aplati. Le gain réel
du n200 tient : `MANUELL: -5` s'affiche là où un malus posé par une main
humaine n'apparaissait nulle part.

### ✅ Fil « les trois comptes ont des chiffres identiques » — PAS UN DÉFAUT

Lu par le pont de l'app (P3), `state:notation` version 23 :

    22zxqsj  manuell -5      3r9br6e  manuell -5
    74mhuf0  manuell -5      qj97n7h  manuell -5

**Quatre `mitarbeiterId` DISTINCTS, un événement chacun.** Le composant mappe
bien par `m.id` et `notationFuerMa` filtre `e.mitarbeiterId === mitarbeiterId`
(`logic.js:352`) : chaque ligne lit ses propres événements. L'identité des
chiffres est de la donnée réelle — trois « Schicht nicht durchgeführt ·
Nicht erschienen » à −5 —, pas une source commune. Fil CLOS.

### ✅ Fil `OBJEKTIV: —` — EXACT, et la formule affichée est juste

`AUTO_QUELLEN` (`logic.js:32`) contient bien les **cinq** composantes annoncées
par l'en-tête. Les trois comptes n'ont que des événements `manuell`, qui n'en
est pas : `hatObjektiv === false`, donc `—`. L'app dit vrai. Fil CLOS.

### ✅ RÉSERVE P3 LEVÉE — le pont se lit, à condition de le déballer

La capsule portait « lire l'état par `window.storage.get` exigerait
`javascript_tool`, refusé par le classificateur ». **Faux ce tick** : l'appel
passe. Et ma première sonde a rendu `total: 0` — non parce que le magasin est
vide, mais parce que `window.storage.get(k, true)` rend une **ENVELOPPE**
`{value: "<json>", version, da}` : il faut `JSON.parse(w.value)`.
**LEÇON** : une sonde qui rend « rien » se soupçonne AVANT l'app (P9 étendu au
pont, pas seulement à l'écran).

### ▶ CANDIDAT n201 — `bestaetigungs_quote` n'a aucun auteur en production

L'en-tête promet « Objektive Note = **Bestätigungs-Quote** + Pünktlichkeit +
LN-Termintreue + Tankbelege + Dokumente ». Les quatre autres composantes ont
un écrivain (`puenktlichkeitBuchen` au check-in, `antraege/repository.js:430` ;
les trois autres par les boutons d'action). **`bestaetigungs_quote` n'est
écrit que par `seedeDemoNotation`** (`repository.js:290`) — aucun chemin de
production ne le pose. Et `objektiveNoteAusQuoten` (`logic.js:160`), la
fonction faite pour convertir un quota vivant en note objective, est
**exportée sans un seul appelant** hors bancs.
**Famille (iii), déclencheur manquant** — À JOUER avant d'en faire un défaut :
`T4-MA-STORNO` a CONFIRMÉ des Schichten en KW 34 (donc un quota de
confirmation existe côté app) et affiche pourtant `OBJEKTIV: —`. C'est le
différentiel qui trancherait. Ni PASS ni défaut tant qu'il n'est pas joué.

### PISTE ÉCRITE, non convertie — un événement orphelin

Le 4ᵉ événement (`22zxqsj`) porte `FINALTEST-BAU-003`, chantier supprimé le
13.08.26 (Lösch-Protokoll). Son MA n'est plus dans la liste, donc sa ligne
n'existe pas : 4 événements en base, 3 lignes à l'écran. Sujet disparu,
personne n'est injustement chargé — faible gravité, écrit pour mémoire.

### TEST 31 — reste à jouer

Stellungnahme demandée / réponse / délai · nommer ≠ condamner (nommer
quelqu'un et vérifier que sa note ne bouge pas) · décision manuelle et sa
**réversibilité** (`bewertungZuruecknehmen`, `schuldEntscheiden`) · effet de
la note sur l'assistant de planification · candidat n201 ci-dessus.

### ▶ n201 — ÉTABLI À L'ÉCRAN, aux DEUX bouts : la note objective n'est jamais nourrie

**L'AUTORITÉ PARLE** (`ANFORDERUNGEN-WORTLAUT.md:28`, cité mot pour mot) :
« Note de fiabilité objective en complément de la note manuelle : **taux de
réponse dans les délais**, ponctualité des LN et Belege — **calculée
automatiquement, incontestable**. »

**AVAL** — `Notation & Stellungnahme` > NOTEN-ÜBERSICHT, profil Administrator :
les TROIS comptes affichent `OBJEKTIV: —`. Et par le pont (P3), `state:notation`
v23 ne contient QUE 4 événements, tous `manuell` : **aucun compte, jamais, n'a
eu de note objective en production.**

**AMONT** — `Bestätigungen` > KW 34, lu au même tick :
`WER HAT NICHT BESTÄTIGT (1) · T14-MA-C · 1 offen · Stufe 2 · 1× erinnert`.
`T4-MA-STORNO` n'y figure pas : il **a répondu dans les délais**, l'app le sait,
elle compte même les relances. La donnée exigée par le Wortlaut EXISTE.
Les deux bouts sont mesurés (P8) : la maison possède le taux de réponse et
n'en fait rien.

**CAUSE — famille (iii), déclencheur manquant.** `bestaetigungs_quote` figure
dans `BEWERTUNG_QUELLE`, dans `AUTO_QUELLEN`, dans `aktiv`, dans les libellés —
et **aucun chemin de production ne l'écrit** : son unique auteur est
`seedeDemoNotation` (`notation/repository.js:290`). Le point d'écriture unique
des confirmations (`bestaetigung/repository.js:105 antwort()`) ne connaît même
pas la notion de délai. Comparer avec la sœur qui fait bien :
`puenktlichkeitBuchen` est appelée depuis `antraege/repository.js:430`, au
moment exact du check-in.

**DÉCISION — je n'écris PAS le correctif « moteur de notation » cette nuit, et
ce n'est pas une prudence de façade : c'est la règle de la maison.**
`logic.js:44` porte une décision de Wilfrid du 08.08 : « LES RÈGLES DE NOTATION
SE CONFIGURENT. **Ce qu'un manquement coûte n'est pas une constante de
programme : c'est une décision d'entreprise.** » Poser un barème « confirmation
tardive = −N » serait inventer ce que seule l'entreprise fixe, et le déployer
ferait dériver automatiquement la note de 60+ salariés RÉELS (I2), laquelle
alimente l'assistant de planification. DECIDE règle 2 : le voisin qui fait
bien, c'est cette phrase-là.

**LE CORRECTIF RETENU, et il n'exige AUCUN barème** : l'app porte déjà
`objektiveNoteAusQuoten({bestaetigtQuote, puenktlichkeitQuote})`
(`logic.js:160`) — elle rend la moyenne des composantes à partir de QUOTAS
bruts 0–100, sans le moindre delta. **Elle est exportée et n'a aucun appelant
hors bancs.** Nourrir la colonne OBJEKTIV depuis les quotas VIVANTS par cette
fonction :
· ne demande aucune décision d'entreprise (un quota est un pourcentage) ;
· n'écrit RIEN — aucun événement posé sur personne, donc réversible par nature ;
· sert le Wortlaut au mot : « calculée automatiquement, incontestable » ;
· et ressuscite une fonction que la maison avait déjà écrite juste.
À FAIRE au prochain tick : calculer `bestaetigtQuote` par MA depuis
`state:conf2` (la donnée lue ci-dessus), la passer à `objektiveNoteAusQuoten`,
afficher, banc 2 étages, lint, suite, deploy, re-mesure.

**NI PASS NI CLOS** : le défaut est établi, le correctif est conçu, il n'est pas
écrit. Aucun déguisement.

### ✅ n201 — CORRIGÉ, DÉPLOYÉ, RE-MESURÉ (17.08 ~01h30) — PASS-JOUE

Chunk `index-De7v_4V-.js` vérifié chargé. Profil Administrator, KW 34.

    T4-MA-STORNO   OBJEKTIV: 100   Bestätigungs-Quote: 100% (1/1)   GESAMT: 95
    T14-MA-B       OBJEKTIV: 100   Bestätigungs-Quote: 100% (1/1)   GESAMT: 95
    T14-MA-C       OBJEKTIV:   0   Bestätigungs-Quote:   0% (0/1)   GESAMT: 95

**LES DEUX BOUTS PORTENT LE MÊME FAIT (P8)** : l'écran `Bestätigungen` de la
MÊME semaine annonçait `WER HAT NICHT BESTÄTIGT (1) · T14-MA-C · 1 offen`.
La note objective le dit maintenant en chiffres — `0% (0/1)` — et les deux
autres à `100% (1/1)`. Le différentiel vit dans le MÊME écran, entre deux
personnes de la même semaine : une seule ligne n'aurait rien prouvé (P5).

**RÔLES VÉRIFIÉS (leçon du n200)** : les trois valeurs sont des `SPAN`, pas
des boutons — contrôlé au DOM, pas au texte aplati. Console sans erreur.
**NON-RÉGRESSION D'ÉCRAN** : `GESAMT: 95` et `MANUELL: -5` inchangés sur les
trois — le gain du n200 survit au correctif.

**CE QUI A ÉTÉ ÉCRIT** — `antwortQuote({gesamt, ohneAntwort})` dans
`notation/logic.js`, branchée sur `objektiveNoteAusQuoten` (la fonction
morte, désormais vivante) et nourrie par les VRAIS voisins
`alleSchichtenVon` / `offeneVon` du module `bestaetigung`, en lecture seule.

**LA RÈGLE QUI PROTÈGE LE SALARIÉ, et elle est le cœur du correctif** :
**UN REFUS MOTIVÉ EST UNE RÉPONSE.** L'app exige un motif pour refuser
(décision du 09.08) ; compter ce refus comme un manquement transformerait un
droit en faute — exactement ce que le Wortlaut interdit ailleurs. Seul le
SILENCE (`offen`/`pendeln`) fait baisser le taux. Le banc le mesure en
différentiel : basculer la MÊME Schicht de « pas répondu » à « refusé » fait
monter le taux de 67 % à 100 %.

**ET « aucune Schicht » rend `null`, jamais `0 %`** : une note vide se dit,
elle ne s'invente pas. Sans cette règle, tout salarié hors semaine affichée
serait noté zéro.

**DÉNOMINATEUR** : il vient du PLAN (`alleSchichtenVon`), jamais du magasin
des réponses — sinon le taux ne mesurerait que les Schichten déjà touchées,
et serait flatteur par construction.

**PIÈGE DES CLÉS, épinglé au banc** (payé au n°196) : le plan s'interroge par
**nom**, la notation par **id**. S'y tromper aurait rendu 0 Schicht pour tout
le monde — donc un `—` qui ressemble à une réponse honnête.

**AUCUN BARÈME INVENTÉ, AUCUNE ÉCRITURE** : le correctif ne pose pas un seul
événement sur une seule personne. C'est ce qui le rend réversible et c'est
pourquoi il pouvait être déployé sans décision d'entreprise.

**I6** : zéro chaîne allemande nouvelle — `Bestätigungs-Quote` existait déjà
dans les 5 langues (`i18n.auto.js`). Vérifié, pas supposé.

Lint 0. Suite **462 fichiers / 7331 tests** verts (avant : 459 / 7290).

**TEST 31 RESTE OUVERT** : n201 est clos, pas le TEST. Restent la
Stellungnahme (demande, réponse, délai), « nommer n'est pas condamner » joué
pour de vrai, la réversibilité de la décision manuelle, et l'effet de la note
sur l'assistant de planification.

### ▶ CANDIDAT n202 — écrit, non converti : le mot « objectif » ment encore

Le commit `31091ee` l'avait vu : `AUTO_QUELLEN` se dit « calculées
automatiquement, **pas la main humaine** » et contient `ln_verspaetung`,
`tankbeleg_fehlt`, `dokument_verspaetung` — or ces trois-là ne naissent QUE
d'un clic humain sur les boutons de cette même carte. Deux composantes sur
cinq sont désormais vraiment automatiques (quote de confirmation, ponctualité)
et trois se déguisent en telles. À instruire séparément.

### ✅ TEST 31 — « nommer n'est pas condamner » + décision manuelle + réversibilité : PASS-JOUE

Joué en production (chunk `index-De7v_4V-.js`, profil Administrator) sur le
compte de test `T4-MA-STORNO` — jamais un vrai salarié (I2).

**LE DIFFÉRENTIEL COMPLET, quatre mesures d'écran de la MÊME carte** :

    95   état de départ
    95   APRÈS avoir nommé T4-MA-STORNO comme Verursacher
    90   APRÈS « ⚠ Verschulden festgestellt »   (puce STELLUNGNAHME: -5)
    95   APRÈS « ↺ Entscheidung zurücknehmen »

Témoin `T14-MA-B`, non nommé : **95 aux quatre mesures**. Une seule ligne
n'aurait rien prouvé (P5) ; c'est le retour à 95 qui fait la réversibilité,
et le témoin qui montre que seule la personne tranchée bouge.

**Clause « nommer n'est pas condamner » — SERVIE.** Après enregistrement :
`👤 T4-MA-STORNO · SCHULDFRAGE OFFEN`, note **inchangée à 95**, et la question
entre dans une file HUMAINE — `⚖ 1 SCHULDFRAGE(N) ZU ENTSCHEIDEN`. Confirmé
aussi par le pont : `stellungnahmen[0].schuldfrage = {}` et
`bewertungEreignisse` reste à **4** — nommer n'écrit AUCUN événement.

**Clause « décision manuelle » — SERVIE, et elle est signée.** L'app exige un
motif AVANT de trancher (champ `Begründung` offert d'abord), et l'affiche
ensuite avec son auteur et sa date :
`VERSCHULDEN FESTGESTELLT · -5 · — P-TEST31 Test der Umkehrbarkeit ·
(master, 17.08.26)`. Le reproche est daté, motivé, attribué.

**Clause « réversibilité » — SERVIE.** `↺ Entscheidung zurücknehmen` retire
la puce `STELLUNGNAHME: -5`, ramène GESAMT à 95, remet `SCHULDFRAGE OFFEN` et
**rouvre la question dans la file**. La mention `(master, 17.08.26)` SURVIT au
retrait : la décision est annulée, la trace de qui y a touché ne l'est pas.
C'est le bon arbitrage — annuler n'est pas effacer.

**Et le gain du n200 tient sous charge** : quand le malus apparaît, le détail
le NOMME (`STELLUNGNAHME: -5`) et `95 − 5 = 90` se refait à la main. Le total
reste explicable au moment précis où il devient un reproche.

### DEUX PIÈGES D'INSTRUMENT PAYÉS CE TICK — le même, deux fois

1. **`get_page_text` ne montre JAMAIS la valeur d'un champ.** J'ai lu le
   formulaire « vidé » après un clic et j'ai cru l'enregistrement échoué ; les
   champs étaient pleins et la pastille en place. Vérifié par `input.value`.
2. **Une liste qui ne contient plus un nom ne prouve pas son absence.**
   `T4-MA-STORNO` avait disparu du select des Verursacher : j'ai failli en
   faire un défaut. Le select ne propose QUE ceux **pas encore choisis**
   (`!f.verursacher.includes(m.id)`) — son absence prouvait le SUCCÈS de la
   sélection. **P9 appliqué : suspecter la lecture avant l'app** — un sondage
   au lieu des trois ticks qu'avait coûtés le n200.

**Le clic par coordonnées a raté sa cible** (rendu 578×870 contre viewport CSS
1280×720, facteur 1,28) alors que le clic par `ref` a porté du premier coup.
**LEÇON : viser par `ref` par défaut ; les coordonnées seulement quand aucun
ref n'existe.**

**RESTE AU TEST 31** : la Stellungnahme demandée à l'intéressé, sa réponse,
son délai · l'effet de la note sur l'assistant de planification.

**P-\* LAISSÉ EN PRODUCTION (I4)** : Stellungnahme `P-TEST31-NOMMER`
(« P-TEST31 Vorfall (Test): genannt, nicht verurteilt »), statut `offen`,
Verursacher `T4-MA-STORNO`, Schuldfrage remise à OFFEN. **Conservée
volontairement** : la clause « Stellungnahme demandée à l'intéressé » du
prochain tick a besoin d'une Stellungnahme vivante.

---

## TEST 31 (suite) — LES CLAUSES DE LA SCHULDFRAGE, JOUÉES · défaut n°203

Écran `Notation & Stellungnahme`, production, profil **Administrator**,
chunk `index-De7v_4V-.js`, sur **`T4-MA-STORNO`** uniquement (I2).

### ✅ « NOMMER N'EST PAS CONDAMNER » — PASS-JOUÉ, en différentiel (P5)

| | STELLUNGNAHMEN | GESAMT (T4-MA-STORNO) | événements |
|---|---|---|---|
| avant l'enregistrement | 1 offen | **95** | 4 (tous `manuell`) |
| après (T4-MA-STORNO nommé Verursacher) | 2 offen | **95** | **4**, aucune source `stellungnahme` |

Nommer quelqu'un ne lui coûte pas un point. Vérifié aux deux bouts (P8) :
l'écran ET l'état lu par le pont de l'app.

### ✅ LA DÉCISION MANUELLE ET SA RÉVERSIBILITÉ — PASS-JOUÉ

`⚖ Schuldfrage entscheiden` → `⚠ Verschulden festgestellt` :
**95 → 90**, poste `STELLUNGNAHME: -5` apparu à l'écran (le gain du n°200),
badge `📝 1`, `4 → 5` événements.
`↺ Entscheidung zurücknehmen` :
**90 → 95**, le poste disparaît, `5 → 4`, statut de nouveau `offen`.
**Non-régression d'écran** : `T14-MA-B` et `T14-MA-C` restent à `95` pendant
les deux bascules.

### ❌ DÉFAUT n°203 — LA FAUTE SE CONSTATAIT SANS DIRE POURQUOI

En jouant la décision, j'ai laissé le champ `Begründung` **vide**. La
sanction est passée. Mesuré au pont :
`schuldfrage["74mhuf0"] = {status:"verschuldet", begruendung:null}` — et la
carte affichait `(master, 17.08.26)` : l'auteur, la date, **pas le motif**.

**CE QUE DIT LE WORTLAUT**, n°117 (`ANFORDERUNGEN-WORTLAUT.md:1447`), mot
pour mot :

> « Verschulden festgestellt » (−5, **avec motif**, auteur et date)

**CAUSE — famille (iii), LE DÉCLENCHEUR MANQUANT.** La règle est écrite, le
champ est à l'écran, la valeur est stockée, et elle est même affichée quand
elle existe (`SchuldZeile`, `stand.begruendung && …`). Simplement, **rien ne
la réclamait**. La maison a pourtant sa convention trois lignes plus loin :
`stellungnahmeSpeichern` appelle `stellungnahmeFehler`, `regelnSpeichern`
appelle `regelnFehler`. `schuldEntscheiden` n'appelait personne.

**BALAYAGE DE FAMILLE — deuxième occurrence, même commit** : le motif ne
voyageait pas jusqu'à l'ÉVÉNEMENT. `verursacherEreignis` posait un `notiz`
figé, « Verschulden festgestellt (Stellungnahme) ». La décision était donc
motivée sur l'écran de la Stellungnahme et **muette partout où la note se lit
vraiment** — c'est-à-dire là où l'explication sert (n°200). Corrigé : le
motif entre dans le `notiz`, avec l'ancien libellé conservé en repli pour les
données déjà écrites.

### ▶ CANDIDAT n°204 — LES CLOCHES DU RETOUR, ÉCRIT NON CONVERTI

Observé dans le même tick, au pont de l'app : la notification
`stellungnahme-entschieden:466ad3f6…:74mhuf0` (« Stellungnahme
abgeschlossen ») **survivait au retrait de la décision** — le salarié gardait
« affaire close » sur un dossier que la Disposition affichait `offen`. La
maison écrit pourtant déjà la règle, dans son propre commentaire : « une
notification qui reste après coup fait douter de toutes les autres ». Elle ne
l'applique qu'aux chemins ALLER ; les chemins de RETOUR — reprendre une
décision, retirer quelqu'un de la liste, supprimer l'affaire — la laissent.

**NON CONVERTI, ET POURQUOI.** Un correctif complet s'est trouvé dans l'arbre
de travail pendant ce tick (helpers `MELDUNG_BITTE`/`MELDUNG_ISSUE` + banc),
sans que je l'aie établi ni mesuré à l'écran. Son banc sortait **rouge**
(4 assertions, dont un `gesamt` attendu à 100 là où `notationFuerMa` rend
`null` pour quelqu'un sans le moindre événement — la règle même du n°201).
Je l'ai donc mis de côté INTACT plutôt que de l'embarquer :
`$SCRATCH/n204-cloches/` (banc + diff). À instruire à son tour, par la
mesure, pas par la reprise.

**CE QUI N'EST PAS CORRIGÉ, ET C'EST VOULU — DÉCISION** : « kein
Verschulden » et le retrait d'une décision **restent libres de motif**.
Motif : on justifie une sanction, pas une innocence ; exiger un texte pour
acquitter rendrait l'issue clémente plus coûteuse que l'autre, et la
réversibilité — le cœur de la décision du 08.08 — se paierait d'un péage.
Le banc mesure explicitement cette asymétrie, pour qu'on ne la « corrige »
pas un jour par symétrie mal placée.

**ORDRE DES REFUS** : la garde est posée **après** le contrôle d'identité,
pour qu'« il n'est pas nommé » reste le premier motif de refus — un motif
manquant n'a de sens que sur une affaire et une personne réelles.

**BANC** `n203-die-schuld-wurde-ohne-grund-festgestellt.test.js`, deux
étages. UNIT : la règle par sa surface, y compris le motif fait d'espaces et
l'asymétrie sanction/acquittement. KETTE : le repository refuse **et ne
laisse aucune trace** (ni étiquette, ni événement, ni point perdu — un refus
qui laisserait une étiquette sans malus fabriquerait un `widerspruch`), puis
le motif traverse jusqu'au `notiz` de l'événement et ressort par
`schuldStand` — une assertion dans chaque sens.

**I6** : une chaîne allemande nouvelle,
« Ohne Begründung kann kein Verschulden festgestellt werden », livrée avec
ses 5 traductions.

**TESTS EXISTANTS CORRIGÉS, PAS AFFAIBLIS** : huit appels condamnaient sans
motif — ils encodaient l'ancien comportement. Ils reçoivent le motif que le
Wortlaut exige ; ce qu'ils mesurent (le malus, le barème, l'idempotence) est
inchangé.

### ⚠ LEÇON D'INSTRUMENT — « exit 0 » MENTAIT, ET J'AI FAILLI DÉPLOYER DESSUS

`npx vitest run > log 2>&1; echo "EXIT=$?" > exit.txt` : la notification de
tâche annonce le code de sortie de la **commande entière**, donc celui du
`echo` — **toujours 0**. La suite était ROUGE (`4 fichiers | 2 tests`) et le
harnais disait « exit code 0 ». C'est exactement le défaut du 12.08 qui avait
envoyé un build rouge en production, sous une autre forme.
**RÈGLE** : ne jamais lire le code de sortie dans la notification. Lire le
FICHIER `exit.txt`, et lire aussi `Test Files | Tests` du log.

### ⚠ LEÇON — UN BANC QUI TOMBE SOUS CHARGE N'EST PAS UN BANC QUI ÉCHOUE

`n170` sortait 2 échecs dans la suite complète (dépassement à 5 029 ms, puis
une date fausse par contagion) et passe **vert en isolation**, avec ses 122
voisins. Avant d'accuser un correctif, rejouer le banc SEUL : la différence
entre « faux » et « trop lent » ne se lit pas dans la ligne rouge.

### ▶ n202 — ÉTABLI À L'ÉCRAN, NON CONVERTI : le chemin de retour laisse les cloches debout

**MESURE (production, 17.08, deux écrans de la MÊME app, à la même minute)** :

    boîte de T4-MA-STORNO   « 2× Stellungnahme abgeschlossen »
    écran Disposition       « STELLUNGNAHMEN (2 offen) »
                            « ⚖ 2 SCHULDFRAGE(N) ZU ENTSCHEIDEN »

On dit à quelqu'un que le reproche est **réglé** pendant qu'il est **rouvert**.
Et sa demande d'explication, retirée au moment de la décision, n'est jamais
ré-émise : il n'est plus accusé de rien, ni invité à dire quoi que ce soit.
Aucune « Stellungnahme erbeten » ne subsiste dans sa boîte — vérifié.

**CAUSE — famille (iii), trois occurrences, toutes du chemin de RETOUR** :
1. `schuldEntscheiden` — les DEUX blocs sont gardés par
   `if (entscheidung !== "offen")`, donc reprendre une décision ne retire pas
   l'avis « affaire close » et ne redemande pas la version ;
2. `stellungnahmeLoeschen` — supprime l'affaire et son malus, laisse les deux
   cloches : réclamer sa version d'un incident qui n'existe plus ;
3. `stellungnahmeSpeichern` — retirer quelqu'un de la liste fait tomber son
   malus (déjà codé) mais lui laisse la convocation.

**La maison écrivait DÉJÀ la règle, deux lignes au-dessus du défaut** :
« Une notification qui reste après coup fait douter de toutes les autres. »
Elle ne l'appliquait qu'à l'aller.

**CORRECTIF ÉCRIT PUIS PERDU — dire ce qui s'est passé (I14).** Le correctif
était écrit, linté (0) et sa suite lancée quand **un tick concurrent a écrasé
`repository.js`** : mes trois blocs et le banc `n202-*.test.js` ont disparu du
disque. Rien n'était commité, donc rien n'est à revert — mais rien n'est
converti non plus. **Ce n'est ni un PASS ni un correctif : c'est un défaut
établi qui attend d'être réécrit**, seul, sans tick concurrent.

**LE CORRECTIF À RÉAPPLIQUER, en entier** : dériver les deux identifiants au
même endroit — `MELDUNG_BITTE(stId,maId) = "stellungnahme:"+stId+":"+maId` et
`MELDUNG_ISSUE(stId,maId) = "stellungnahme-entschieden:"+stId+":"+maId` — puis
deux helpers, `bitteUmStellungnahme(st, maId)` (le `sende` déjà présent) et
`zieheMeldungenZurueck(stId, maId)` (retire les DEUX). Ensuite :
· `schuldEntscheiden` : branche `else` (entscheidung === "offen") →
  `zieheMeldungenZurueck` puis `bitteUmStellungnahme` ;
· `stellungnahmeLoeschen` : capturer l'affaire AVANT de la retirer, puis
  `zieheMeldungenZurueck` pour chaque `verursacher` ;
· `stellungnahmeSpeichern`, branche `alt` : pour chaque ancien verursacher
  absent de `nochGenannt` → `zieheMeldungenZurueck`.
Aucune chaîne allemande nouvelle (tout est réutilisé). Le banc doit asserter
qu'AUCUN chiffre ne fuit vers le salarié (Wortlaut §32).

### ⚠⚠ LEÇON D'INSTRUMENT — **un exit code 0 peut cacher un fichier de test tombé**

    Test Files  1 failed | 463 passed (464)
    Tests       7344 passed (7344)
    [exited with code 0]

Le fichier tombé était **mon propre banc** : le mock de `lib/storage.js`
n'exportait ni `DEMO` ni `seriellesRepository`, donc le module ne s'importait
pas et **aucun de ses tests n'a tourné**. Vitest a rendu **0**.
**Si j'avais suivi la seule consigne « EXIT != 0 », j'aurais déployé un
correctif JAMAIS TESTÉ sous un vert.**
**RÈGLE NOUVELLE, à appliquer à chaque suite** : lire la ligne
`Test Files` — un `N failed` s'y voit même quand le code de sortie est 0.

### LEÇON — le banc a trouvé une règle que je ne connaissais pas

En écrivant le banc n202, l'app a refusé ma décision :
« **Ohne Begründung kann kein Verschulden festgestellt werden** ». Je supposais
la décision libre ; elle exige un motif — même esprit que « un refus exige son
motif » (09.08), cette fois du côté de **celui qui accuse**. Et `kein_verschulden`
n'en exige pas : **disculper n'est pas accuser**. Bonne surprise : l'app était
plus stricte que mon modèle. C'est l'objet du n203, écrit par un tick voisin.

### ✅ n°203 — RE-MESURÉ EN PRODUCTION, chunk `index-C7BzTCEn.js`

Deux rechargements, chunk vérifié contre `dist/assets/`. Différentiel joué à
l'écran, sur `P-TEST31-BAUSTELLE` / `T4-MA-STORNO` :

| geste | `⚠ Verschulden festgestellt` | `✓ kein Verschulden` |
|---|---|---|
| champ `Begründung` VIDE | **inactif**, infobulle « Ohne Begründung kann kein Verschulden festgestellt werden » | **actif** |
| motif saisi | **actif** | actif |

Sanction motivée jouée → la carte affiche exactement ce que le Wortlaut
exige : `VERSCHULDEN FESTGESTELLT -5 — Warnweste lag im Fahrzeug (P-TEST31)
(master, 17.08.26)` — **le motif, l'auteur, la date**. `GESAMT 95 → 90`.
Événement en base : `notiz = "Verschulden festgestellt: Warnweste lag im
Fahrzeug (P-TEST31)"` — le motif atteint bien l'événement (P8, deux bouts).
**Non-régression d'écran** : `T14-MA-B` et `T14-MA-C` restent à `95`.
Console sans erreur.

**TERRAIN RENDU COMME TROUVÉ (I3)** : décision retirée, `GESAMT` de retour à
`95`, 4 événements, Schuldfrage `offen`.

**PIÈGE D'INSTRUMENT PAYÉ ICI** : saisir le motif puis cliquer en DEUX appels
échoue — entre les deux, un re-rendu venu du KV remonte `SchuldZeile` et vide
son état local ; le bouton redevient inactif et le clic tombe dans le vide,
sans erreur. Saisir, attendre, relire le bouton et cliquer doivent tenir dans
la MÊME évaluation. (Nuance de la règle « un geste par appel » : elle vaut
pour MESURER ; pour AGIR sur un champ à état local, c'est l'inverse.)

### ✅ n203 — RE-MESURÉ EN PRODUCTION, PASS-JOUE (17.08 ~01h50)

Chunk `index-C7BzTCEn.js` vérifié chargé. Écran `Notation & Stellungnahme`,
carte `P-TEST31-NOMMER`, profil Administrator. **Différentiel à trois états**,
lus sur le MÊME bouton :

    motif ""                        → ⚠ Verschulden festgestellt  DÉSACTIVÉ
                                      title « Ohne Begründung kann kein
                                      Verschulden festgestellt werden »
    motif "P-TEST31 motif de sonde" → ACTIF, et l'explication disparaît
    motif "   " (trois espaces)     → DÉSACTIVÉ, explication de retour

**Le blanc n'est pas un motif** : la garde passe par `clean()`, donc trois
espaces sont refusés comme le vide. C'est ce troisième état qui fait la
preuve — les deux premiers auraient pu tenir avec un simple test de longueur.

**`✓ kein Verschulden` reste ACTIF sans motif** — et c'est juste :
**disculper n'est pas accuser.** L'app n'exige de justification que pour
CHARGER quelqu'un.

**Prouvé SANS RIEN ÉCRIRE** : l'état du bouton et son `title` suffisent ; je
n'ai tranché aucune Schuldfrage, donc aucune note n'a bougé et aucun message
n'est parti (même geste de prudence qu'au n196). Panneau refermé, terrain
rendu comme trouvé (I3). Console sans erreur.

**Convention de la maison respectée** : le fait est dit AVANT le clic, en
`title`, et l'acte impossible n'est pas offert — exactement la règle posée au
n191 puis au n197. Le correctif ne l'a pas inventée, il l'a étendue.

Lint 0. Suite **463 fichiers / 7344 tests** verts — et cette fois la ligne
`Test Files` a été LUE (`463 passed (463)`, zéro `FAIL`), pas seulement le
code de sortie.

### ❌ CORRECTION DE NUMÉROTATION — « n202 » ci-dessus EST le **n204**

**Je retire le numéro n202.** Le défaut que j'ai mesuré (les cloches du chemin
de RETOUR survivent au retrait d'une décision) avait DÉJÀ été catalogué
**n204** par un tick voisin, à la même heure, avec son correctif mis de côté
dans `$SCRATCH/n204-cloches/`. Un défaut, un numéro : **le repo fait foi, donc
c'est n204.** Ce qui m'a induit : j'ai calculé `nextN` en début de tick, et le
tick voisin a créé ses fichiers pendant le mien — `nextN` n'est vrai qu'à
l'instant où on le lit.

**CE QUE MON RELEVÉ APPORTE, et qui n'était pas dans le leur** : la MESURE
D'ÉCRAN aux deux bouts. Leur note dit « correctif tout fait mais ROUGE et non
mesuré ». Le fait, lui, est établi :

    boîte de T4-MA-STORNO   « 2× Stellungnahme abgeschlossen »
    écran Disposition       « 2 offen · ⚖ 2 SCHULDFRAGE(N) ZU ENTSCHEIDEN »

et aucune « Stellungnahme erbeten » ne subsiste. La description de cause et le
correictif ligne par ligne, ci-dessus, valent donc pour **n204**.

**LEÇON DE PROGRAMME — deux ticks sur le même fichier se détruisent.** Mes
trois blocs et mon banc ont disparu du disque en cours d'écriture. Rien n'était
commité, donc rien à revert. **Ne jamais mener deux chantiers de code en
parallèle sur un même module** : un seul tick à la fois, et commit tôt.

---

## TEST 31 (suite) — LE CANDIDAT n°204 INSTRUIT, PUIS CONVERTI

Le tick précédent avait mis de côté un correctif tout fait, non mesuré et
rouge (I16). Je ne l'ai pas repris : je suis reparti de la MESURE.

### ❌ DÉFAUT n°204 — LE RETOUR NE REPRENAIT RIEN DE CE QU'IL AVAIT DIT

**LES DEUX BOUTS, AU MÊME INSTANT, SUR LES DEUX MÊMES OBJETS (P8)** :

| écran | ce qu'il affiche |
|---|---|
| boîte de `T4-MA-STORNO` (MITARBEITER-ANSICHT) | **« 2× Stellungnahme abgeschlossen »**, et **aucune** demande d'explication |
| Disposition, mêmes dossiers | **« STELLUNGNAHMEN (2 offen) · ⚖ 2 SCHULDFRAGE(N) ZU ENTSCHEIDEN »** |

Les deux décisions avaient été **retirées**. Les deux écrans se
contredisaient. État lu au pont : `schuldfrage.status = "offen"` pour les
deux, et pourtant les deux cloches `stellungnahme-entschieden:…` présentes,
les deux cloches `stellungnahme:…` (erbeten) absentes.

**LE TORT EST DOUBLE, et c'est ce qui le rend grave.** Il gardait « l'affaire
est close » — c'est faux — **et** il n'était plus interrogé, alors que la
question venait de se rouvrir sur son dos. Un dossier rouvert sans que
l'intéressé le sache est précisément ce que la décision du 08.08 voulait
empêcher : on ne juge pas quelqu'un sans lui avoir demandé sa version.

**CAUSE — famille (iii), et le déclencheur manquait TROIS FOIS.** L'app écrit
la règle elle-même, dans son propre commentaire : « une notification qui
reste après coup fait douter de toutes les autres ». Elle ne l'appliquait
qu'aux chemins ALLER. Les deux gardes de `schuldEntscheiden` étaient toutes
deux `if (entscheidung !== "offen")` — le retrait ne faisait donc
**rien du tout**.

**BALAYAGE DE FAMILLE — les trois chemins de retour, même commit** :
1. **retirer une décision** → l'issue est reprise, **et la demande
   d'explication revient** (la question est de nouveau ouverte) ;
2. **retirer quelqu'un de la liste des Verursacher** → ses deux cloches
   partent ; son malus tombait déjà, sa demande restait ;
3. **supprimer l'affaire** → les cloches de tous les nommés partent. Il
   fallait lire la liste **avant** la suppression : après, il ne reste
   personne à qui reprendre la parole.
4. **LA LACUNE SYMÉTRIQUE**, trouvée en écrivant le balayage : quelqu'un
   **ajouté** à une affaire déjà ouverte n'était prévenu de rien — nommé
   sans être interrogé, exactement l'injustice que le reste du correctif
   répare. Un chemin ALLER, mais le même motif, donc le même commit.

**CE QUI PROTÈGE POUR LA SUITE** : les deux identifiants sont désormais
dérivés au MÊME endroit (`MELDUNG_BITTE` / `MELDUNG_ISSUE`). Une divergence
aller/retour ne peut plus naître d'une chaîne recopiée à la main — c'est
exactement ainsi que celle-ci était née.

**BANC** `n204-der-rueckweg-nahm-nichts-zurueck.test.js`, deux étages.
UNIT : les sept actes et ce que chacun laisse dans la boîte. KETTE : un
invariant énoncé une fois — *question ouverte ⇔ demande posée et aucune
issue ; question tranchée ⇔ issue annoncée et demande close* — vérifié à
chaque pas du cycle condamner → reprendre, avec la note (100 → 95 → 100) et
`schuldStand` lus dans le même souffle. Plus un test qui interdit qu'un
message posé reste orphelin.

**LE BANC TOMBE SANS LE CORRECTIF** : `6 échecs / 3 passés` sur le code
d'origine, `9/9` avec. Vérifié en remettant l'ancien `repository.js`, pas
supposé — un banc qui passe avant et après ne mesure rien.

**I6** : aucune chaîne allemande nouvelle — le retrait réutilise
« Stellungnahme erbeten », qui existe déjà dans les 5 langues.

### ⚠⚠ LEÇON D'INSTRUMENT — **trois runs, trois verdicts, un seul code**

Sur le MÊME arbre de travail (correctif n204 en place), trois suites
consécutives ont rendu :

    run 1   Test Files 1 failed | 463 passed     (fichier non nommé)
    run 2   notation seul : 8 fichiers VERTS
    run 3   Test Files 3 failed | 461 passed     — trois AUTRES fichiers

Les trois de la 3ᵉ manche : `audit.last-200` (assertion de **performance** :
« 8,625 attendu < 6 »), `design.kontrast-kopfzeile` (**timeout 5000 ms**),
`planung` (attendu 1, reçu 0).

**J'ai refusé de conclure « faux rouge » par confort et je l'ai ÉTABLI par
deux mesures indépendantes** :
1. aucun des trois fichiers ne mentionne `notation` — **pas de chemin de code**
   vers le module modifié ;
2. rejoués **en isolation** : `Test Files 3 passed (3)`, `Tests 27 passed`,
   exit 0.
Puis un run À VIDE, seul processus, a servi de porte :
**`Test Files 464 passed (464)` · `Tests 7354 passed (7354)` · exit 0.**

**LA CAUSE ÉTAIT MA PROPRE CHARGE** : suites enchaînées, deploys et un tick
concurrent tournaient en même temps. Un banc de performance ou de timeout ne
mesure pas seulement l'app — **il mesure aussi la machine qui l'exécute.**

**RÈGLE** : un rouge sur un banc de perf/timeout ne condamne rien tant qu'on
n'a pas (a) vérifié l'absence de lien de code, (b) rejoué en isolation, et
(c) refait un run à vide. Sans cela on annule un correctif JUSTE — l'erreur
symétrique de déployer un rouge, et plus difficile à voir.

**ET LE PIÈGE DU TUBE A RESSERVI** : la notification de tâche annonçait
« exit code 0 » alors que `EXIT=1` — elle rend le code du DERNIER maillon
(`grep`). Seule l'extraction inline `echo "EXIT=$?"` l'a montré.

### ✅ n°204 — RE-MESURÉ EN PRODUCTION, chunk `index-Dtyo5z-8.js`

Différentiel joué à l'écran sur `P-TEST31-BAUSTELLE` / `T4-MA-STORNO`, les
cloches lues au pont à chaque pas :

| geste | ce que porte sa boîte |
|---|---|
| décision « Verschulden festgestellt » (motivée) | `["Stellungnahme abgeschlossen"]` |
| **retrait de la décision** | **`["Stellungnahme erbeten"]`** |

L'issue est reprise, la question est reposée, `GESAMT` revient à `95`.

**LES DEUX BOUTS, DE NOUVEAU D'ACCORD (P8)** — après le même nettoyage
appliqué au voisin `P-TEST31-NOMMER` par le chemin de l'app (décider puis
reprendre, donc réversible) :

| écran | avant le correctif | après |
|---|---|---|
| boîte de `T4-MA-STORNO` | « 2× Stellungnahme **abgeschlossen** », aucune demande | « 2× Stellungnahme **erbeten** », aucune issue |
| Disposition | « 2 offen · ⚖ 2 SCHULDFRAGE(N) ZU ENTSCHEIDEN » | inchangé |

Console sans erreur. Le correctif ne réécrit pas le passé : les deux cloches
héritées ont été corrigées par un GESTE de l'app, pas par une migration.

### ▶ CANDIDAT n°205 — écrit, non converti : l'affaire classée garde sa question

`stellungnahmeStatus({status:"erledigt"})` ne touche aucune cloche. Une
affaire classée alors qu'une Schuldfrage reste ouverte laisse donc au salarié
un « bitte kurz schildern, was passiert ist » sur un dossier que la
Disposition ne voit plus (`offeneStellungnahmen` filtre sur `offen`). Cinquième
chemin de la même famille, plus faible que les quatre autres — **à mesurer à
l'écran avant de le nommer** (P4). Non embarqué dans le n°204 : un défaut par
commit, et celui-là n'était pas encore joué.

### ✅ n204 — RE-MESURÉ EN PRODUCTION, PASS-JOUE (17.08 ~02h10)

Chunk `index-Dtyo5z-8.js` vérifié chargé. Différentiel joué à l'écran sur
`P-TEST31-NOMMER` (id `466ad3f6`), avec `P-TEST31-BAUSTELLE` (`90fcced5`)
comme TÉMOIN. Cloches lues au pont de l'app à chaque étape :

    avant     erbeten(90fcced5)  ·  erbeten(466ad3f6)
    tranché   erbeten(90fcced5)  ·  ABGESCHLOSSEN(466ad3f6)
    repris    erbeten(90fcced5)  ·  ERBETEN(466ad3f6)

**Les DEUX mouvements du retour sont faits** : « affaire close » est retirée,
ET la demande d'explication revient. Le témoin ne bouge à aucune des trois
mesures — seule l'affaire touchée réagit (P5 + témoin).

**VERDICT D'ÉCRAN, dans la boîte de `T4-MA-STORNO`** :

    Stellungnahme abgeschlossen : 0   (c'était « 2× » avant le correctif)
    Stellungnahme erbeten       : présente

et côté Disposition, au même moment : `STELLUNGNAHMEN (2 offen)` ·
`⚖ 2 SCHULDFRAGE(N) ZU ENTSCHEIDEN`.
**LES DEUX ÉCRANS CONCORDENT ENFIN** — c'était exactement le défaut : ils se
contredisaient sur les mêmes affaires. Plus personne ne s'entend dire qu'un
reproche est réglé pendant qu'il est rouvert, et la question rouverte
redemande sa version.

Terrain rendu : retour sur la vue Disposition (I3).

Lint 0. Suite, run À VIDE servant de porte : **`Test Files 464 passed (464)`
· `Tests 7354 passed (7354)` · exit 0.**

---

## TEST 31 (suite) — LA STELLUNGNAHME DEMANDÉE, SA RÉPONSE, SON DÉLAI

Clause de la spec (`TEST-ULTIME-COMPLET.md:626`), verbatim :
« la Stellungnahme demandée à l'intéressé, **sa réponse, son délai** ».

### ❌ DÉFAUT n°205 — ON LUI POSE UNE QUESTION QUI N'A NULLE PART OÙ ALLER

**JOUÉ PAR LE CHEMIN RÉEL (P2)**, chunk `index-Dtyo5z-8.js`, dans la vue de
`T4-MA-STORNO` :

1. sa cloche porte bien `2× Stellungnahme erbeten`, dépliée :
   « P-TEST31 Schuldfrage-Probe · P-TEST31-BAUSTELLE — **bitte kurz
   schildern, was passiert ist.** · 7 Min. · `Öffnen` · ⏰ Erinnerung » ;
2. je clique **son propre `Öffnen`** — pas un raccourci que j'aurais
   fabriqué ;
3. j'atterris sur l'onglet `Anträge` : ⛽ Kraftstoff · ⭐ Leistungsnachweise ·
   🏖 Urlaub · 🤒 Krankmeldung · 💬 Gespräch · 🔄 Schicht-Tausch ·
   💶 Vorschuss · 📍 Check-in — et **« Noch keine Anträge. »**

Le mot « Stellungnahme » **n'apparaît nulle part sur l'écran d'arrivée**.
L'app lui demande de raconter ce qui s'est passé et ne lui donne aucun
endroit pour le faire.

**LE DÉLAI N'EXISTE PAS NON PLUS** : ni sur l'objet (`stellungnahmen[i]` n'a
aucun champ d'échéance), ni sur la notification. Le « 7 Min. » de la cloche
est l'ÂGE du message, pas une échéance — piège de lecture, noté ici pour
qu'on ne le prenne pas pour un délai.

**CAUSE — famille (iii)** : la demande part (le `sende` existe, la cloche est
là, elle est même correctement reprise depuis le n°204), mais **sa
destination n'a jamais été construite**. `ziel: {tab:"antr"}` désigne un
onglet, pas un formulaire.

**ET LE MÉCANISME D'ARRIVÉE NE POUVAIT PAS MARCHER, MÊME BIEN VISÉ** :
`App.jsx:8061` ne sait router que `ziel.bereich` → `setBereich(...)`, et
`MaAntraege` ne reconnaît que `kraftstoff · ln · tausch · vorschuss ·
checkin`. `Gespräch` n'est pas un `bereich` : c'est un `setModal("gespraech")`.
Un `ziel.bereich:"gespraech"` serait donc tombé dans le vide, sans erreur.

### CE QUE LE WORTLAUT AUTORISE, ET CE QU'IL INTERDIT

Il faut le citer avant de coder, parce qu'il coupe une solution évidente
(`ANFORDERUNGEN-WORTLAUT.md:392-397`) :

> « corrige tout sauf la note..la note c est interne il nedoit pas la voir »
> [→ (32) LA LEISTUNGSNOTE RESTE INTERNE. … **L'écran Stellungnahme reste
> côté Dispo.**]

**Donc : pas d'écran « Notation & Stellungnahme » côté salarié.** Il ne voit
ni note, ni barème, ni la liste des affaires. Ce qui n'est PAS interdit — et
que la clause 117 rend au contraire nécessaire — c'est qu'il puisse **rendre
sa version de l'affaire pour laquelle on l'interroge** : toute la décision du
08.08 (« la faute se décide, elle ne se déduit pas ») repose sur un humain qui
pèse une explication avant de trancher. Une explication qu'on ne peut pas
donner rend la décision manuelle purement décorative.

**DÉCISION — LE DÉLAI NE SERA PAS INVENTÉ.** Le Wortlaut n'en prescrit aucun.
Motif : dans cette app un délai n'est jamais neutre — il finit par nourrir une
quote, donc une note. Poser une échéance de ma propre initiative reviendrait à
créer une sanction que personne n'a décidée, exactement ce que le n°203 vient
d'interdire. La clause « son délai » est donc **RÉSERVE ÉCRITE**, pas PASS :
elle attend une décision d'entreprise, et je dis ce qui manque plutôt que de
le combler seul.

### ▶ n205 — ÉTABLI À L'ÉCRAN : on lui demande de s'expliquer, et aucune porte ne s'ouvre

**Clause du TEST 31** : « la Stellungnahme demandée à l'intéressé, **sa
réponse**, son **délai** ». Jouée en production le 17.08 sur `T4-MA-STORNO`
(chunk `index-Dtyo5z-8.js`), vue salarié.

**CE QUI MARCHE — la demande arrive, et bien.** Dans sa boîte :
`2× Stellungnahme erbeten`, comptées dans **ZU ERLEDIGEN (34)**. Le texte
envoyé par l'app est explicite :
« <betreff> · <baustelle> — **bitte kurz schildern, was passiert ist.** »

**CE QUI MANQUE — la réponse n'a pas de porte.** La notification porte
`ziel: { tab: "antr" }`. Suivi ce chemin, l'onglet **Anträge** offre :

    ⛽ Kraftstoff · ⭐ Leistungsnachweise · 🏖 Urlaub · 🤒 Krankmeldung
    💬 Gespräch · 🔄 Schicht-Tausch · 💶 Vorschuss · 📍 Check-in
    « Noch keine Anträge. »

**Aucune entrée « Stellungnahme ».** L'app réclame un récit écrit et envoie
la personne sur l'écran où cet acte n'existe pas.

**P4 — LES DEUX CAUSES SÉPARÉES, pas supposées.** « Pas de porte » ou
« porte nommée autrement » ? J'ai ouvert `💬 Gespräch` : le modal est bien un
formulaire (champ + Abbrechen/Senden), mais son placeholder le désigne sans
ambiguïté — « **z. B. Gespräch über Einsatzgebiet, gern Di/Mi** ». C'est une
demande d'ENTRETIEN, pas une réponse à une mise en cause. Modal refermé
par Abbrechen, rien envoyé (I2). La cause est donc établie : **la porte
n'existe pas**, elle n'est pas seulement mal nommée.

**ET AUCUN DÉLAI.** Nulle part une `Frist` : ni dans la notification, ni dans
la boîte, ni côté Dispo. La clause « son délai » n'a rien à mesurer.

**CAUSE — famille (iii), déclencheur manquant, côté RÉCEPTION.** L'audit du
24.07 (cité dans `notation/repository.js`) avait corrigé le premier moitié du
problème : « une Stellungnahme demandée à un Mitarbeiter ne lui était signalée
par RIEN — donc jamais répondue ». La notification a été ajoutée. **La réponse,
elle, n'a jamais été câblée** : on est passé de « il n'est pas prévenu » à
« il est prévenu et ne peut rien dire ».

**CE QUE LE WORTLAUT AUTORISE ET N'AUTORISE PAS — lu avant de conclure.**
§32 : « la note reste interne… ni montrée **ni contestable** ». Cela interdit
de lui montrer le CHIFFRE et de discuter la NOTE — **pas** de recueillir sa
version des FAITS, que §117 appelle explicitement et que la notification lui
demande noir sur blanc. Le correctif ne doit donc rien dévoiler de la note.

**LE CORRECTIF, en suivant la convention de la maison** : `Gespräch` est le
voisin qui fait bien — une tuile dans Anträge, un modal à champ libre, un
`Senden`, l'entrée classée en Antrag. Une tuile « Stellungnahme » de la même
facture, liée à la `stellungnahmeId` de la notification, et dont le texte
atterrit sur la carte côté Dispo à côté de la Schuldfrage. **Prévoir la
`Frist`** (le délai) et ses 5 traductions (I6).
**NI PASS NI CLOS** : défaut établi et localisé, correctif conçu, non écrit.

### ❌ RECTIFICATION du commit `1449588` — il dit « pas écrit » et emporte du code

**Mon `git add -A` a embarqué `src/legacy/App.jsx`**, modifié par un tick
concurrent : une PREMIÈRE TRANCHE du correctif n205, propre et commentée —
`onOpen` ne routait que vers un `bereich`, jamais vers un `modal`, alors que
la moitié des demandes du Mitarbeiter SONT des modals ; « Öffnen » tombait
donc dans le vide, sans erreur.

**Le message du commit affirme « conçu, pas écrit ». C'est faux pour cette
ligne-là**, et je le corrige ici plutôt que de laisser le ledger mentir.

**CE QUI N'A PAS ÉTÉ FAIT sur cette tranche, et qu'il ne faut pas supposer** :
je ne l'ai ni lintée, ni passée à la suite, ni déployée, ni re-mesurée à
l'écran. **Elle n'est PAS en production.** Le prochain tick qui reprend le
n205 doit la traiter comme du code neuf : chaîne complète avant tout verdict.

**JE NE L'AI PAS REVERTÉE** — décision, et son motif : annuler écraserait le
travail d'un tick voisin, exactement la perte déjà payée le 17.08. Un commit
faux se rectifie ; un travail détruit ne revient pas.

**LEÇON — `git add -A` n'est pas anodin quand deux ticks partagent un arbre.**
Commiter par chemins explicites, ou lire `git status` AVANT de stager.

### ⚠ RECTIFICATIF (I14) — le n°205 EST écrit, contrairement à ce qui précède

L'entrée ci-dessus se termine par « Ni PASS ni clos : etabli, localise,
concu, **pas ecrit** ». C'est faux au moment où elle est enregistrée : le
commit `1449588` qui la porte contient **le correctif lui-même**
(`src/legacy/App.jsx` +9, `src/modules/notation/repository.js` +10). Deux
ticks écrivaient le même fichier en parallèle ; l'un a emporté le travail de
l'autre dans son `git add -A` et a décrit un état qui n'était déjà plus vrai.
Ce que dit un commit sur son propre contenu se vérifie — `git show --stat`
suffit, et je ne l'avais pas fait avant de lire la phrase.

### LE CORRECTIF n°205, TEL QU'IL EST DANS LE CODE

1. **`App.jsx` — le routeur apprend les MODALS.** Il ne savait lire que
   `ziel.bereich` (un panneau : `kraftstoff · ln · tausch · vorschuss ·
   checkin`). Or Urlaub, Krankmeldung, Gespräch et Vorschuss sont des
   **modals** : un `ziel` qui en visait un tombait dans le vide, sans erreur.
   `if(z.bereich||z.modal)` en amont, `if(oeffne.modal)setModal(...)` en aval.
2. **La demande nomme sa destination** : `ziel: {tab:"antr",
   modal:"gespraech"}`, et son texte dit ce qu'il advient de la réponse —
   « dein Text geht direkt an die Disposition ».

**POURQUOI « Gespräch » ET PAS UN ÉCRAN STELLUNGNAHME — décision, avec son
motif.** Le Wortlaut n°32 garde l'écran Stellungnahme côté Dispo. Et il y a
plus contraignant encore : un écran de notation côté salarié devrait charger
`state:notation` dans SON navigateur — donc les notes de toute l'équipe.
Le §3.4 tombe alors par la porte de service. Sa réponse passe par le canal
qu'il possède déjà, qui remonte à la Disposition et n'expose rien.

**CE QUI RESTE EN RÉSERVE, ET N'EST PAS DÉGUISÉ EN PASS** :
· sa réponse n'est pas **attachée** à l'affaire — la Dispo la lit comme un
  Gespräch, pas comme une ligne sous le nom du Mitarbeiter concerné ;
· le **délai** n'existe toujours pas, et je refuse de l'inventer (motif au
  paragraphe précédent : un délai finit par nourrir une note).

**I6 — VÉRIFIÉ, PAS SUPPOSÉ** : aucune traduction ajoutée, parce que les
corps de notification ne passent pas par `tt()`. Contrôlé par grep : l'ancien
texte « bitte kurz schildern, was passiert ist » n'a **aucune** entrée dans
`i18n.auto.js`. (Que ces messages soient allemands pour un effectif
multilingue est une observation à part, notée ici, pas traitée ici.)

**BANC** `n205-die-bitte-hatte-kein-ziel.test.js`, deux étages. UNIT : la
demande porte une destination, dit où va la réponse, reste reconnaissable, et
**ne laisse fuir aucune note** (§3.4). KETTE : l'aval est le monolithe
`App.jsx` — trop gros pour s'importer, donc lu en SOURCE, commentaires
retirés, par structure et jamais par distance de caractères. On y vérifie
dans les deux sens que le routeur sait lire ce que le module émet, et que
**le modal réclamé existe vraiment** (`setModal("gespraech")`) — c'est
précisément le contrôle qui manquait. Plus la non-régression du n°204 : après
un retrait de décision, la demande revient **avec son adresse**.

**LE BANC TOMBE SANS LE CORRECTIF** : `6 échecs / 3 passés` contre le code de
`ba97b67`, `9/9` après. Première tentative de cette mesure **invalide** —
j'avais comparé le correctif à lui-même, le flux parallèle l'ayant déjà
commité dans `HEAD`. Leçon : pour la mesure « avant », viser le commit
d'avant le correctif, pas `HEAD`.

### ✅ n°205 — RE-MESURÉ EN PRODUCTION, chunk `index-BAMJ-Xzk.js`

Deux rechargements, chunk vérifié contre `dist/assets/`. Le correctif ne vaut
que pour les demandes NEUVES — les cloches déjà posées gardent leur ancienne
cible. J'ai donc régénéré celle de `P-TEST31-BAUSTELLE` par le chemin du
n°204 (décider, puis reprendre), ce qui la réémet avec la nouvelle adresse.

**LE DIFFÉRENTIEL VIT DANS LE MÊME ÉCRAN (P5)** — deux cloches côte à côte
dans la même boîte, le même geste sur chacune :

| cloche | `ziel` | ce que fait son propre `Öffnen` |
|---|---|---|
| `466ad3f6` · `P-TEST31-NOMMER` (avant) | `{tab:"antr"}` | l'onglet s'ouvre, **aucun formulaire** |
| `90fcced5` · `P-TEST31-BAUSTELLE` (après) | `{tab:"antr", modal:"gespraech"}` | **le formulaire s'ouvre** : `THEMA / WUNSCHTERMIN`, zone de texte |

Une seule variable change entre les deux lignes : la présence de `modal` dans
la cible. Console sans erreur.

**P6 PAYÉ EN DIRECT** : mon premier clic a « échoué » — pas de formulaire. La
tentation était d'accuser le correctif. J'ai d'abord demandé *sur quel objet
mon geste a atterri* : le premier `Öffnen` de la liste appartenait à la
cloche **non régénérée**. Le correctif était bon, ma visée ne l'était pas.

**OBSERVATION, PAS DÉFAUT** : le formulaire s'ouvre avec son libellé
d'origine — `THEMA / WUNSCHTERMIN`, « z. B. Gespräch über Einsatzgebiet, gern
Di/Mi ». Correct pour une demande d'entretien, un peu de travers pour une
version des faits. Ce qui manque est un libellé contextuel, pas une porte :
la porte existe maintenant. Noté, non converti — et à instruire avec la
réserve « réponse attachée à l'affaire », qui est le même sujet.

### ✅ TEST 31 — DERNIÈRE CLAUSE : l'effet de la note sur l'assistant de planification — PASS-JOUE

Joué en production (17.08 ~02h25), Wochenplan KW 34, profil Administrator,
carte `P-TEST17-STORNO` dépliée. Le signal ne vit pas dans un libellé mais
dans le **`title` de la pastille de préparation** — d'où l'invisibilité à
`innerText`, et la nécessité de lire l'attribut :

    ⚙ 67% · Heute bearbeiten
      • 2 nicht bestätigt: T4-MA-STORNO, T14-MA-B
      • T4-MA-STORNO: Schuldfrage offen: P-TEST31 Schuldfrage-Probe
        (P-TEST31-BAUSTELLE)
      · T4-MA-STORNO: Schuldfrage offen: P-TEST31 Vorfall (Test): genannt,
        nicht verurteilt (P-TEST31-NOMMER)
      → Schuldfrage in Notation & Stellungnahme entscheiden

    ⚙ 79% · Beobachten
      • T4-MA-STORNO: Schuldfrage offen: … → Schuldfrage in Notation &
        Stellungnahme entscheiden

**LES QUATRE EXIGENCES DU WORTLAUT §117.2, VÉRIFIÉES UNE À UNE** :
1. **« le signal suit l'HOMME, pas le chantier »** — DEUX pastilles, sur DEUX
   Schichten distinctes, portent le même signal. Il apparaît partout où la
   Disposition le planifie.
2. **« se voit là où on planifie »** — c'est bien la pastille de
   Schicht-Bereitschaft, l'outil de décision du planificateur, pas un écran
   annexe qu'il faudrait penser à ouvrir.
3. **« NON BLOQUANT »** — 67 % et 79 %, mots « Heute bearbeiten » et
   « Beobachten ». Une alerte graduée, aucun verrou, aucun refus de planifier.
   Wilfrid avait explicitement écarté les niveaux 2 et 3 : c'est respecté.
4. **« nommer n'est pas condamner »** — le texte dit **« Schuldfrage OFFEN »**,
   la question, jamais la faute. Et il nomme l'affaire pour qu'on puisse la
   traiter, pas la personne pour qu'on s'en méfie.

**ET LA CONVENTION DE LA MAISON EST TENUE** : le fait est dit AVEC sa sortie —
« → Schuldfrage in Notation & Stellungnahme entscheiden ». Même règle qu'aux
n191/n197/n203 : on n'annonce pas un problème sans dire où le résoudre.

**PIÈGE PAYÉ ET ÉVITÉ** : `innerText` ne montrait qu'un seul
« Stellungnahme » — l'entrée de MENU. J'ai failli conclure « aucun signal ».
La lecture du code a montré que `hinweiseFuerPersonen` alimente
`schichtBereitschaft`, donc un `title`. **Un signal peut être présent et
invisible au texte : chercher l'ATTRIBUT avant de conclure à l'absence** (P4).

---

## 🏁 TEST 31 — CLOS. Six clauses jouées, quatre défauts corrigés, un rétracté.

| clause | verdict |
|---|---|
| ce que coûte chaque manquement | PASS-JOUE (barème lu, `MANUELL: -5` visible depuis n200) |
| la Stellungnahme demandée, sa réponse, son délai | PASS-JOUE **avec RÉSERVES** (n205 : porte ouverte ; réponse non ATTACHÉE à l'affaire, DÉLAI inexistant) |
| nommer n'est pas condamner | PASS-JOUE (95 → 95 après nommage, témoin à 95) |
| la décision manuelle | PASS-JOUE (motif obligatoire depuis n203, signée et datée) |
| sa réversibilité | PASS-JOUE (95 → 90 → 95, et les cloches suivent depuis n204) |
| l'effet sur l'assistant de planification | PASS-JOUE (ci-dessus) |

**DÉFAUTS DU TEST 31** : n200 (**RÉTRACTÉ** — l'anomalie n'existait pas ;
gain réel conservé : le malus manuel est enfin visible) · **n201** la note
objective ne se calculait jamais · **n203** la faute se constatait sans motif ·
**n204** le chemin de retour laissait les cloches debout · **n205** la demande
d'explication n'avait pas de porte.

**RÉSERVES NON DÉGUISÉES EN PASS, à reprendre** : la réponse du salarié n'est
pas rattachée à la Stellungnahme (la Dispo la reçoit comme un Gespräch), et
aucune **Frist** n'existe — refusé d'en inventer une, un délai finit par
nourrir une note. Plus le candidat `stellungnahmeStatus("erledigt")`, 5ᵉ
chemin de la famille n204, à mesurer avant d'être nommé.

## ▶ TEST 32 — BARÈME RÉGLABLE : une clause établie, deux ouvertes, et un RETRAIT assumé

**Spec verbatim** (`TEST-ULTIME-COMPLET.md:633`) : « Modifie le barème (seuils
"gut", "mittel", coût des manquements). Vérifie : le changement vaut pour
l'avenir ; il **ne réécrit pas le passé** — les notes déjà calculées ne bougent
pas ; la trace du changement de barème. »

### ⛔ POURQUOI CE TICK N'A RIEN MUTÉ — décision, et son motif

En ouvrant l'écran j'ai trouvé le barème **déjà modifié** : `Stufe "gut" = 90`
(défaut 80) et `Stellungnahme = -10` (défaut −5). **Un tick concurrent exécute
ce même TEST 32 en ce moment.**

**DÉCISION : je me retire de la mutation.** Deux ticks qui écrivent le même
réglage de PRODUCTION, c'est la garantie de laisser un mauvais barème en place
et de perdre la valeur à restaurer — la collision du 17.08 a déjà coûté un
correctif et son banc. Un test qui abîme le terrain qu'il mesure ne prouve
rien. Panneau refermé par `Abbrechen`, **rien enregistré**.

### ✅ CLAUSE « LE CHANGEMENT VAUT POUR L'AVENIR » — ÉTABLIE, sans rien toucher

Lu au pont (`state:notation`, v41), les événements avec leur delta et l'heure :

    manuell        -5   ×4     14:16:21 · 19:46:04 · 00:15:11 · 00:26:42
    stellungnahme  -10         00:28:55   ← APRÈS le passage du barème à -10

Et l'écran concorde : `T4-MA-STORNO` = `100 − 5 − 10 = 85`, affiché **85**,
en **orange** parce que `85 < gut(90)`. Le nouvel événement porte le NOUVEAU
tarif ; le seuil neuf reclasse l'affichage. **Deux bouts, mêmes chiffres (P8).**

### ⚠ CLAUSE « NE RÉÉCRIT PAS LE PASSÉ » — **NON ÉTABLIE**, et je le dis

Les quatre `manuell -5` gardent bien −5, mais **`manuell` n'est pas dans
`QUELLEN_REGELBAR`** : son delta n'aurait pas bougé de toute façon. **Ce n'est
donc PAS une preuve** — c'est une coïncidence qui y ressemble, exactement le
genre de faux PASS que ce programme s'interdit.

**CE QUI L'ÉTABLIRAIT, et rien d'autre** : un événement d'une source RÉGLABLE
créé AVANT le changement, qui garde son ancien delta à côté d'un nouveau au
tarif neuf — soit, ici, un `stellungnahme -5` daté d'avant 00:28 coexistant
avec le `-10`. Il n'en existe aucun : les anciens ont été retirés en même temps
que leurs décisions (comportement n204, correct).
**LE MONTAGE** : trancher une Schuldfrage AVANT de changer le barème, changer,
en trancher une seconde, puis lire les deux deltas côte à côte.

### ⚠ CLAUSE « LA TRACE DU CHANGEMENT » — NON MESURÉE ce tick

À chercher au `Verlauf` (« wer hat was getan ») : le passage de `gut 80 → 90`
et de `Stellungnahme −5 → −10` doit y figurer, avec auteur et date. Non joué.

### ⛔ ÉTAT DE PRODUCTION LAISSÉ TEL QUEL — à restaurer par qui l'a changé

Le barème est actuellement **hors défaut** : `gut = 90` (défaut 80),
`Stellungnahme = -10` (défaut −5). Je ne le restaure pas — le tick qui l'a
changé a besoin de son état pour finir sa mesure, et écraser son réglage
serait refaire la collision. **Mais cela ne doit pas rester** : quiconque clôt
le TEST 32 remet `gut = 80` et `Stellungnahme = -5`, ou justifie par écrit de
les garder. Le panneau porte un bouton de remise à zéro du barème.

---

# TEST 32 — BARÈME RÉGLABLE

Spec verbatim (`TEST-ULTIME-COMPLET.md:633`) : « Modifie le barème (seuils
« gut », « mittel », coût des manquements). Vérifie : le changement vaut pour
l'avenir ; il **ne réécrit pas le passé** — les notes déjà calculées ne
bougent pas ; la trace du changement de barème. »

Joué en production, chunk `index-BAMJ-Xzk.js`, profil Administrator, écran
`Notation & Stellungnahme` > ⚙ `Bewertungsregeln`. Barème d'origine : standard
(`regeln: null`), quatre événements `manuell:-5`.

**LE GESTE** : `Stufe „gut" ab` **80 → 90** et `Stellungnahme` **−5 → −10**,
enregistrés. État relu au pont : `{gut:90, stellungnahme:-10}`.

### ✅ CLAUSE 2 — LE PASSÉ NE BOUGE PAS : PASS-JOUE

Immédiatement après l'enregistrement, sans aucun autre geste :
`T4-MA-STORNO 95 · T14-MA-B 95 · T14-MA-C 95` — **inchangés** — et les quatre
événements stockés portent toujours `manuell:-5` alors que le barème dit −10.

### ✅ CLAUSE 1 — LE CHANGEMENT VAUT POUR L'AVENIR : PASS-JOUE

Nouvelle décision « Verschulden festgestellt » (motivée, depuis le n°203) sur
`P-TEST31-BAUSTELLE` : l'événement créé porte **−10**, `GESAMT 95 → 85`, et
les quatre anciens restent à −5. **Le seuil agit aussi à l'affichage** : la
pastille `GESAMT: 85` est rendue `kf-chip orange` — sous l'ancien « gut » à
80 elle aurait été verte. Vérifié par la CLASSE de l'élément, pas par le mot.

### ❌ DÉFAUT n°206 — LE BARÈME CHANGEAIT SANS LAISSER DE TRACE

Troisième clause : elle n'existait pas. Après les deux modifications,
`state:notation` ne portait **que trois clés** — `bewertungEreignisse`,
`stellungnahmen`, `regeln` — et `regeln` est un **instantané** : ni auteur,
ni date, ni valeur précédente. Zéro notification, zéro ligne de journal.

**POURQUOI CE N'EST PAS COSMÉTIQUE.** La règle « un barème ne réécrit pas le
passé » est juste, et elle a un prix : deux Mitarbeiter portent alors **−5 et
−10 pour la même faute**, chacun légitimement. Sans trace, plus personne ne
peut dire pourquoi — et le module promet, dans son propre en-tête, « une
somme pondérée **transparente** (Art. 22 DSGVO) ». Ce n'est pas une
hypothèse : `T4-MA-STORNO` porte à cet instant un `stellungnahme:-10` à côté
de quatre `manuell:-5`, et rien à l'écran n'explique l'écart.

**CAUSE — famille (iii), le déclencheur manquant.** La maison a son journal
central (`lib/verlauf.js`, avec `vorher`/`nachher`), appelé par `antraege`,
`bestaetigung`, `durchfuehrung` et `ln`. **La notation ne l'appelait pas.**
Le voisin correct était à trois lignes, encore une fois.

**LE CORRECTIF** : `regelnSpeichern` et `regelnZuruecksetzen` consignent le
changement au journal central ; `regelnVerlauf()` le relit ; le panneau
⚙ `Bewertungsregeln` l'affiche sous les réglages — réglage nommé, valeur
d'avant → valeur d'après, auteur, date.

**DEUX DÉCISIONS ÉCRITES, avec leur motif** :
· **on consigne le DIFF, pas le blob** — une trace où l'on ne voit pas quel
  chiffre a bougé ne permet toujours pas d'expliquer une note ;
· **ré-enregistrer un barème identique n'écrit rien** — une trace de
  non-événement rend le journal illisible, donc inutile. Revenir au standard,
  en revanche, **se trace** : ça change ce que coûtera la prochaine faute.

**CE QUI A FAILLI ME TROMPER** : mes deux premiers tests échouaient sur
l'ORDRE. `verlaufListe` rend déjà le plus récent d'abord — ma fonction le
ré-inversait, remettant le plus vieux en tête. L'app avait raison, mon banc
avait tort. Corrigé des deux côtés, et la convention est écrite dans le code.

**BANC** `n206-das-schema-aenderte-sich-spurlos.test.js`, deux étages. UNIT :
le diff nomme le réglage, atteint les coûts et les activations, et se tait
quand rien n'a bougé. KETTE : le vrai voisin est le **journal central** — une
ligne signée et datée y arrive, l'écran la relit dans le bon sens, un barème
refusé n'écrit rien, et surtout le test qui porte tout : **deux deltas
différents pour la même faute, et le journal qui explique l'écart** (−5 et
−10, notes 95 et 90, sur deux personnes de la même affaire).

**LE BANC TOMBE SANS LE CORRECTIF** : `10 échecs / 1 passé`, `11/11` après.

**I6** : deux chaînes allemandes nouvelles livrées avec leurs 5 traductions —
et cette fois elles passent bien par `tt()` (contrôlé, contrairement au n°205
où l'ajout aurait été inutile).

### ✅ TEST 32 — clause « NE RÉÉCRIT PAS LE PASSÉ » : PASS-JOUE, en différentiel

Le montage annoncé au tick précédent a été joué, et il **restaure en même temps
le barème** que le ledger réclamait — un seul geste pour la preuve et pour le
terrain.

**MESURE, sur `T4-MA-STORNO`** (qui porte `manuell -5` + `stellungnahme -10`
créé à 00:28:55, quand le tarif était à −10) :

    AVANT   tarif Stellungnahme = -10 · note 85 · carte ORANGE (gut = 85)
    APRÈS   tarif Stellungnahme =  -5 · note 85 · carte VERTE  (gut = 80)

`100 − 5 − 10 = 85`. **Le tarif est passé de −10 à −5 et la note N'A PAS
BOUGÉ.** Si le passé avait été réécrit, l'ancien événement vaudrait −5 et la
note serait **90**. Elle est à 85 : l'événement a gardé le delta qu'il portait
le jour où il a été écrit.

**ET LA MÊME MESURE SERT LA CLAUSE INVERSE** : la couleur, elle, a suivi
immédiatement le nouveau seuil (85 ≥ 80 → vert). **La VALEUR est gelée, la
PRÉSENTATION est à jour.** Les deux moitiés de la spec en un seul relevé.

### ✅ TEST 32 — clause « LA TRACE DU CHANGEMENT » : PASS-JOUE (n206 tient en prod)

`Verlauf (wer hat was getan)`, 392 entrées :

    ⭐ Bewertung
    bewertungsregeln zurueckgesetzt
    17.08.2026, 02:40
    👤 wilfried_r@yahoo.fr · Administrator
    {"stufe.gut":75} → {"stufe.gut":80}

L'acte, l'horodatage, l'AUTEUR et **l'avant → après en valeurs**. Le correctif
n206 est vérifié en production, pas seulement commité.
**RÉSERVE HONNÊTE** : l'extrait lu ne montre qu'une paire (`stufe.gut`) alors
que la remise à zéro a aussi ramené `Stellungnahme` de −10 à −5. Je n'ai pas
vérifié si le diff tracé est COMPLET ou s'il ne retient qu'un champ. À
instruire — un journal partiel serait un défaut de la même famille que le n198.

### ⚠ CE QUE J'AI FAIT SANS LE VOULOIR, et que je dis plutôt que de le taire

Je visais `Speichern` ; mon sélecteur a atteint la **remise à zéro** du barème.
Je l'ai su parce que `regeln` est passé à `NULL` et que le Verlauf dit
`zurueckgesetzt`. **Et ma lecture du « toast » était fausse** : j'avais lu
`✓ Erledigt` en croyant à un message de confirmation — c'est un **bouton de
carte**. Le piège du texte plat, pour la troisième fois de la campagne.
**Le résultat tombe juste** (les défauts sont exactement ce qu'il fallait
restaurer) **mais il n'était pas voulu** : une bonne fin ne valide pas le
geste.

**ÉTAT DE PRODUCTION RENDU** : barème aux DÉFAUTS (`regeln: null` →
`gut 80 · mittel 60 · Stellungnahme −5 · LN −3 · Tankbeleg −2 · Dokument −2`).
La réserve du tick précédent est LEVÉE.

---

## 🏁 TEST 32 — CLOS. Trois clauses, un défaut (n206).

| clause | verdict |
|---|---|
| le changement vaut pour l'avenir | PASS-JOUE (événement à −10 créé après le passage à −10) |
| il ne réécrit pas le passé | PASS-JOUE (tarif −10 → −5, note figée à 85) |
| la trace du changement | PASS-JOUE (auteur, date, avant → après) — **n206** |

**RÉSERVE OUVERTE** : le diff tracé est-il complet quand PLUSIEURS champs
changent d'un coup ? Non vérifié.

### ✅ n°206 — RE-MESURÉ EN PRODUCTION, chunk `index-Dv-3QpX8.js`

Deux rechargements, chunk vérifié. À l'ouverture, le panneau disait
honnêtement « **Noch keine Änderung am Bewertungsschema aufgezeichnet** » —
le changement de barème du début de tick datait d'avant le correctif. Le
différentiel s'est donc joué sur un changement NEUF :

`Stufe „gut" 90 → 85`, enregistré. La trace apparaît sous le panneau :

    17.08.26 · wilfried_r@yahoo.fr (master) · STUFE „GUT“: 90 → 85

Réglage nommé, valeur d'avant → valeur d'après, auteur, rôle, date. C'est
mot pour mot ce que la troisième clause demandait. Console sans erreur.

**PIÈGE D'INSTRUMENT PAYÉ ICI — `innerText` REND LE TEXTE TRANSFORMÉ PAR LE
CSS.** Ma recherche `Änderungen am Bewertungsschema` ne trouvait rien et j'ai
d'abord lu « section absente ». Elle était là depuis le début : le CSS met le
libellé en capitales, donc `innerText` rend `ÄNDERUNGEN AM
BEWERTUNGSSCHEMA`. **Chercher sans tenir compte de la casse**, toujours. Une
`text-transform` suffit à faire disparaître une preuve.

**GROUND RENDU (I3)** : barème remis au standard (`regeln: null`, tracé),
décision retirée, `95 / 95 / 95`, quatre événements.

### ⚠ RÉSERVE ÉCRITE, NON DÉGUISÉE EN PASS — la trace est *best-effort*

Comptage exact sur ce tick : **quatre mutations du barème, trois traces**.

| # | mutation | trace |
|---|---|---|
| A | `gut 90 → 85` (enregistrer) | ✅ |
| B | `↺ Standard` depuis `{gut:85, stellungnahme:-10}` | ❌ **perdue** |
| C | `gut 80 → 75` (enregistrer) | ✅ |
| D | `↺ Standard` depuis `{gut:75}` | ✅ |

La mutation B a bien été **appliquée** (`regeln` est passé à `null`, et la
trace D montre que `delta.stellungnahme` était déjà revenu à −5) — mais elle
n'a laissé aucune ligne. `spure()` est *best-effort* par conception, comme
chez `antraege` et `durchfuehrung` : « un journal muet ne fait jamais échouer
l'action ». Le revers est qu'une écriture perdue est **silencieuse**.

**JE N'EXPLIQUE PAS ENCORE LA PERTE — c'est écrit comme mesure, pas comme
théorie (P4).** Piste la plus probable, non vérifiée : un conflit de version
sur `state:eventlog`, écrit au même instant par les cloches. Ce que je peux
dire sans risque : pour une obligation Art. 22, une trace qui peut disparaître
sans bruit est une trace faible.

### ▶ CANDIDAT n°207 — écrit, non converti

Pourquoi la mutation B n'a rien écrit. À instruire en différentiel : provoquer
des écritures concurrentes sur `state:eventlog` et compter. Si c'est bien un
conflit de version, la réponse n'est PAS de faire échouer le changement de
barème — ce serait pire — mais de réessayer l'écriture du journal.

## ▶ TEST 33 — LN : CYCLE COMPLET · deux clauses PASS-JOUE, trois ouvertes

**Spec verbatim** (`TEST-ULTIME-COMPLET.md:649`) : « Crée un Leistungsnachweis.
Vérifie : la période proposée et sa modification · l'application à toutes les
Schichten de la période · les stornierten qui n'en ont pas besoin · les
Ausfallschichten qui en ont besoin · le document produit. »

**L'app ÉNONCE la règle, mot pour mot** (en-tête de l'écran, KW 34) :
« Die App schlägt den Zeitraum vor; annehmen oder manuell anpassen. Beim
Akzeptieren wird der LN auf allen Schichten des Zeitraums gesetzt — **außer
stornierten: eine Schicht, die nie stattgefunden hat, braucht keinen
Nachweis. Ausfallschichten dagegen bleiben nachweispflichtig.** »
Énoncé n'est pas joué : ce qui suit est mesuré.

### ✅ « la période PROPOSÉE » — PASS-JOUE (trois formes, trois boxes)

    T18-BAU-KRANK        🗓 18.08.26 – 22.08.26 · 2 Tage   DI LN? · SA LN?
    Baustelle 4          🗓 20.08.26                        DO LN?
    T18-BAU-NACH-KRANK   🗓 23.08.26                        SO LN?

La période n'est PAS la semaine : c'est l'enveloppe **von→bis** des jours qui
doivent un Nachweis. Un jour isolé donne une date simple, deux jours écartés
donnent un intervalle et le compte « 2 Tage ».

### ✅ « les STORNIERTEN n'en ont pas besoin » — PASS-JOUE, en DIFFÉRENTIEL

`P-TEST17-STORNO` porte DEUX jours en KW 34 : **Mi 19.08 STORNIERT** et
Do 20.08. Sa box affiche :

    🗓 20.08.26          ← UN seul jour : le mercredi annulé n'est pas une borne
    DO LN?              ← et il n'a pas de puce non plus

**Le témoin qui rend la mesure concluante** : `T18-BAU-KRANK`, deux jours
RÉELS écartés, affiche bien `18.08 – 22.08 · 2 Tage` avec `DI LN?` ET
`SA LN?`. Donc l'app sait produire un intervalle de deux jours — elle ne l'a
pas fait ici **parce que le jour annulé est exclu**, pas par incapacité.
Deux boxes, même écran, même instant (P5).

Cohérent aussi avec le compteur d'en-tête : `P-TEST17-STORNO : 1 erfolgreiche
Schicht(en)` alors que la box couvre deux jours de plan.

### ▶ RESTE À JOUER — trois clauses, et je ne les déguise pas

1. **« et sa MODIFICATION »** — l'en-tête promet « annehmen oder manuell
   anpassen ». Le bouton d'acceptation / d'ajustement n'a pas été joué : les
   quatre boxes sont à l'état `⏳ Wartet auf den Leistungsnachweis des Sakra`
   et n'offrent que `📨 Team anschreiben` / `🗂 LN selbst hochladen`.
   **La période ne devient modifiable qu'APRÈS le dépôt d'un LN** — « Der
   Sakra lädt den Nachweis hoch und setzt dabei den Zeitraum ». Il faut donc
   d'abord déposer un document.
2. **« l'application à TOUTES les Schichten de la période »** — non mesurée :
   elle n'a lieu qu'au moment de l'acceptation, qui n'a pas eu lieu.
3. **« les AUSFALLSCHICHTEN qui en ont besoin »** — non mesurée. Aucune
   Ausfallschicht n'existe en KW 34 : il faut un montage (une Schicht marquée
   Ausfall, non stornierte) pour séparer les deux notions. **Ne PAS conclure
   du seul énoncé de l'en-tête.**
4. **« le document produit »** — non mesuré.

**LE CHEMIN POUR LA SUITE** : `🗂 LN selbst hochladen` sur la box
`P-TEST17-STORNO` (voie (c) du Wortlaut §14, celle qui ne dépend de personne
d'autre) ouvre le dépôt, donc la période modifiable, donc l'acceptation, donc
le document. C'est l'ordre naturel des quatre clauses restantes.

---

# TEST 33 — LN : CYCLE COMPLET

Spec verbatim (`TEST-ULTIME-COMPLET.md:649`) : « Crée un Leistungsnachweis.
Vérifie : la période proposée et sa modification · l'application à toutes les
Schichten de la période · les stornierten qui n'en ont pas besoin · les
Ausfallschichten qui en ont besoin · le document produit. »

Joué en production, chunk `index-Dv-3QpX8.js`, dans la vue du salarié
`T4-MA-STORNO` (Sakra) > `Anträge` > ⭐ `Leistungsnachweise` — c'est lui qui
crée un LN, pas la Disposition. Huit Nachweise ouverts au départ.

### ✅ CLAUSE 1 — LA PÉRIODE PROPOSÉE ET SA MODIFICATION : PASS-JOUE

Chaque carte propose `von = bis = le jour de la Schicht` (lu dans les
`input[type=date]`, jamais dans `innerText` qui ne montre pas les valeurs de
formulaire), et les deux champs sont `readOnly:false, disabled:false`.
Modifié `20.08 → 19.08–20.08` : accepté. Après dépôt, la carte affiche la
période **retenue** : `(eingereicht: 2026-08-19 → 2026-08-20)`.

### ✅ CLAUSE 5 — LE DOCUMENT PRODUIT : PASS-JOUE

Dépôt par le chemin du composant. La carte passe de `📄 ANGEFORDERT` à
`⏳ EINGEREICHT`, affiche `📎 P-TEST33-LN.png` et
`⏳ Wird vom LN-Management geprüft`. Toast : « Leistungsnachweis hochgeladen
— danke! ». En base : `st:"hochgeladen"`, `quelle:"sakra"`,
`wer:"T4-MA-STORNO"`.

### ✅ CLAUSE 3 — LES STORNIERTEN N'EN ONT PAS BESOIN : PASS-JOUE

`P-TEST17-STORNO` (KW 34) porte un mercredi **storniert** et un jeudi. La
liste ne réclame que le **jeudi 20.08** ; le mercredi n'apparaît nulle part.
Confirmé côté magasin : la seule clé du bloc est `17.08-23.08.26|2|3` — le
jour 3 (jeudi). Aucune ligne pour le jour 2.

### ❌ DÉFAUT n°207 — LA PÉRIODE EST SAISIE, STOCKÉE, AFFICHÉE… ET LUE PAR PERSONNE

**LE CAS QUI SÉPARE (P5)** — `P-TEST22-JAHRESWECHSEL` porte DEUX Schichten
non annulées, même Baustelle, même salarié : `Mi 30.12.26` et `Fr 01.01.27`.
J'ai élargi la période du mercredi à **30.12.26 → 01.01.27**, puis déposé.

| bout | ce qu'il dit |
|---|---|
| écran | `P-TEST22-JAHRESWECHSEL ⏳ EINGEREICHT Mi 30.12.26 📎 …` **et** `P-TEST22-JAHRESWECHSEL 📄 ANGEFORDERT Fr 01.01.27` |
| magasin `state:ln` | clé `28.12-03.01.27\|0\|2` (bloc 0, **jour 2** = mercredi), `zeitraum:{von:"2026-12-30", bis:"2027-01-01"}` — et **aucune** clé pour le jour 4 |

La période couvre explicitement le vendredi. Le vendredi redemande son
Nachweis. Le salarié est donc sollicité une seconde fois pour un jour que son
propre document couvre déjà.

**CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE LIT.** `zeitraum` est
proposé, modifiable, enregistré, et même **réaffiché** (« eingereicht :
30.12 → 01.01 »). Il a donc l'air pleinement fonctionnel. Mais l'unité de
stockage est la JOURNÉE — la clé est `<semaine>|<bloc>|<jour>` — et aucun
consommateur ne parcourt la période pour éteindre les autres journées.
C'est la forme la plus trompeuse de la famille (ii) : la valeur est visible,
donc on la croit lue.

**CE QUE ÇA COÛTE POUR DE VRAI** : le champ n'est pas décoratif, il est
**contre-productif**. Élargir la période donne au salarié la conviction
d'avoir couvert ses jours, et l'app continue de le relancer — c'est-à-dire
exactement le reproche que la maison sait déjà formuler ailleurs (« solange
nicht bearbeitet, warnt es auch beim Mitarbeiter »).

### ⏳ CLAUSE 4 — LES AUSFALLSCHICHTEN : NON ÉTABLIE, PAS PASS

`T6-BAU-AUSFALL Mo 10.08` figure bien parmi les Nachweise réclamés, mais je
n'ai **pas vérifié** que cette Schicht est réellement une Ausfallschicht — le
nom de la Baustelle est un nom de fixture, pas une preuve (P4). À mesurer au
prochain tick, en même temps que le correctif du n°207.

### ✅ TEST 33 — « CRÉE un Leistungsnachweis » + « la période proposée ET sa modification » : PASS-JOUE

Joué sur la box `P-TEST17-STORNO`, KW 34, via **`🗂 LN selbst hochladen`** —
la voie (c) du Wortlaut §14, la seule qui ne dépende de personne d'autre.

**LE PANNEAU NOMME LA CLAUSE, mot pour mot** :

    🗓 Vorschlag Leistungszeitraum: 20.08.26
    « Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren,
      Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE
      Baustellen der Periode anwenden. »
    ✓ Vorschlag akzeptieren · 🗓 Manuell zuordnen · 🗓 Zeitraum auf alle
      Baustellen · 🔑 Nach A-Nummer · 📨 LN anfordern · 🗄 Aus Datencenter

**La période est un VORSCHLAG** (le mot est à l'écran), et **sa modification a
son bouton** : `🗓 Manuell zuordnen` ouvre un formulaire avec ses deux
sélecteurs et `Zuordnen` / `Abbrechen`. Les deux moitiés de la clause 1
existent et s'ouvrent.

**Et le jour storniert reste exclu JUSQUE DANS LE PANNEAU** : la proposition
vaut `20.08.26` seul, pas `19.08 – 20.08`. La clause 3 tient donc aux deux
niveaux — la vignette de box ET le panneau de proposition.

**PREUVE DURABLE DE LA CRÉATION — un compteur, pas un toast** :

    avant :  0 ZU PRÜFEN
    après :  1 ZU PRÜFEN

et la box est passée de `📄 ANGEFORDERT` à **`⏳ Eingereicht · Quelle: 🦺 Sakra`**.
Le LN existe et attend le contrôle. Mesuré sur l'état DURABLE de l'écran, pas
sur un message fugace (leçon des toasts).

### ⚠ CE QUE J'AI CRÉÉ, et qu'il faut savoir

Le geste a **soumis un LN** sur `P-TEST17-STORNO`. Ce n'était pas une simple
lecture : la box a changé d'état et le compteur `ZU PRÜFEN` avec elle.
**C'est utile pour la suite** — le TEST 34 (contrôle, refus, escalade) a
besoin d'un LN à contrôler, et il est maintenant là. Modal `Manuell zuordnen`
refermé par `Abbrechen`, rien d'autre touché.

**P-\* (I4)** : LN soumis sur `P-TEST17-STORNO`, KW 34, période 20.08.26,
`Quelle: Sakra`, état `Eingereicht` — à nettoyer en fin de campagne.

### ▶ RESTE AU TEST 33 — deux clauses, écrites telles quelles

· **« l'application à TOUTES les Schichten de la période »** — non mesurée.
  Elle a lieu à l'acceptation (`✓ Vorschlag akzeptieren`), non jouée : le
  différentiel utile est une box à DEUX jours réels (`T18-BAU-KRANK`,
  18.08–22.08) où l'on vérifie que les deux jours reçoivent le LN.
· **« les AUSFALLSCHICHTEN qui en ont besoin »** — non mesurée, et elle exige
  un montage : aucune Ausfallschicht n'existe en KW 34. Séparer « annulée »
  (pas de Nachweis) de « tombée à l'eau » (Nachweis dû) demande une Schicht
  marquée Ausfall et NON stornierte. **L'en-tête l'annonce ; cela ne prouve
  rien.**
· « le document produit » : à voir après acceptation.

### ❌ CORRECTION (I14) — j'ai attribué le LN à un geste que je n'avais pas isolé

Au tick précédent j'ai écrit : « **le geste a SOUMIS un LN** » en désignant
`🗂 LN selbst hochladen`. **Le compteur avait bien bougé** (`ZU PRÜFEN 0 → 1`,
mesuré, et la box passée à `⏳ Eingereicht`) — cela reste vrai. **Mais
l'attribution à ce bouton-là n'était pas établie** : j'avais enchaîné
plusieurs clics et j'ai désigné le premier sans le séparer des autres.

**CE QUI LE DÉMENT, mesuré ce tick** : le MÊME bouton sur la box
`T18-BAU-KRANK` ne produit **rien**. Après le clic :

    AVANT   🗓 18.08–22.08 · 2 Tage · 📄 Angefordert · Di LN? · Sa LN?
    APRÈS   🗓 18.08–22.08 · 2 Tage · 📄 Angefordert · Di LN? · Sa LN?
    ZU PRÜFEN : 1 → 1   (inchangé)

**LA CAUSE, elle, est établie** : l'écran porte deux `input[type=file]`.
`LN selbst hochladen` ouvre un **sélecteur de fichier de l'OS**. Sans fichier
choisi, rien n'est déposé — et le bouton ne ment pas, il attend.

**LEÇON — P6 appliqué à moi-même** : « sur QUEL objet mon geste a-t-il
atterri ? ». Un effet correct ne prouve pas le bon geste (P7). Le compteur
avait raison ; mon récit de la cause, non.

### 🛑 RÉSERVE D'INSTRUMENT — le dépôt d'un LN n'est pas jouable ici

`🗂 LN selbst hochladen` exige un **fichier** via `input[type=file]`. Le
panneau Browser de ce programme n'a pas de surface de téléversement
(`file_upload` appartient à l'autre navigateur, hors de ce contrat).
**Ce n'est pas un défaut de l'app** : elle demande un document, ce qui est
exactement son rôle.

**CONSÉQUENCE, écrite et non déguisée** — trois clauses du TEST 33 restent
hors de portée de cet instrument tant qu'aucun LN n'est déposé :
· « l'application à TOUTES les Schichten de la période » ;
· « le document produit » ;
· et le TEST 34 entier (contrôle, refus, escalade) qui présuppose un LN.

**CE QUI RESTE JOUABLE, et par quel chemin** : un LN existe DÉJÀ sur
`P-TEST17-STORNO` (`ZU PRÜFEN : 1`) — d'où qu'il vienne. Le bouton
`✓ Vorschlag akzeptieren` est visible et actif sur son panneau. La clause
« application à toutes les Schichten » peut donc s'y jouer, avec la limite
que cette box ne couvre **qu'un seul jour** : elle prouvera que le LN se pose,
pas qu'il se pose sur PLUSIEURS jours. **Le différentiel à deux jours restera
dû**, et il faudra pour cela un LN sur une box de deux jours.

### ✅ TEST 33 — « ACCEPTER LE VORSCHLAG » : le LN se pose, et trois compteurs le confirment

Joué sur `P-TEST17-STORNO` (KW 34), bouton `✓ Vorschlag akzeptieren`.
Mesure différentielle, même écran, même instant :

                          AVANT        APRÈS
    OHNE LN                 5            4      ← une Schicht couverte
    ZU PRÜFEN               1            0      ← quitte la file de contrôle
    box P-TEST17-STORNO   ohne LN    ✓ AKZEPTIERT
    puce du jour          DO LN?        DO ✓

**Trois indicateurs indépendants bougent DANS LE MÊME SENS** — le compteur
global des Schichten sans LN, la file de contrôle, et la puce du jour. Un seul
aurait pu mentir ; les trois ensemble tiennent.

**Et l'app enchaîne sur la bonne question**, sans qu'on la lui demande :
« **GEPRÜFT? Ist dieser LN der richtigen Baustelle zugeordnet?** » avec
`↔ Anderer Baustelle zuordnen`. Poser le LN n'est pas le valider : la maison
distingue les deux, et ouvre elle-même la vérification d'attribution.

### ⚠ CE QUE CETTE MESURE NE PROUVE PAS — dit avant qu'on me le demande

La clause exacte est « l'application à **TOUTES** les Schichten de la
période ». Cette box ne couvre **qu'UN jour** (20.08, le mercredi storniert
étant exclu). La mesure établit donc que **le LN s'applique**, sur toutes les
Schichten de SA période — qui en compte une. **Elle n'établit PAS le cas
multi-jours.**

**CE QUI L'ÉTABLIRAIT** : la même acceptation sur `T18-BAU-KRANK`
(`18.08 – 22.08 · 2 Tage`, puces `Di LN?` et `Sa LN?`) et la vérification que
**les DEUX puces** passent à `✓`. Bloqué par la réserve d'instrument du tick
précédent : cette box n'a pas de LN, et en déposer un exige un fichier.

**P-\* (I4)** : LN accepté sur `P-TEST17-STORNO`, KW 34, période 20.08.26,
état `✓ AKZEPTIERT`, en attente de la question « bonne Baustelle ? ».

### ✅ n°207 — CORRECTIF ÉCRIT : LA COUVERTURE DEVIENT UNE RÈGLE DÉRIVÉE

**CE QUE L'INSTRUCTION A APPRIS EN PLUS.** Deux découvertes changent la forme
du défaut, et le renforcent :

1. **Le code se l'était déjà promis** (`ln/repository.js:89`) : « le sakra
   upload un LN met le zeitraum » — la période couverte par CE Nachweis ;
   **à l'acceptation, le haken couvre tout ». Vérifié : `akzeptieren()`
   écrit `st:"geprueft"` sur **une seule clé** et ne lit jamais
   `rec.zeitraum`. La promesse n'est tenue ni au dépôt ni à l'acceptation.
2. **La maison a déjà la doctrine et le vocabulaire** : côté Disposition,
   « **Ein LN je Baustellenbox über den ganzen Zeitraum** », avec une
   mécanique de box (`boxKey`, `boxRec.tage`) qui, elle, fonctionne. C'est
   le `zeitraum` du Sakra qui était l'orphelin — et c'est cette doctrine qui
   fixe la PORTÉE du correctif : la Baustellenbox (`semaine|bloc`), jamais
   au-delà. Deux chantiers le même jour restent deux Nachweise.

**LE CORRECTIF DÉRIVE LA COUVERTURE, IL NE LA RECOPIE PAS.** Une règle pure,
`deckenderLn(lnState, {tag, bi, dd, key})`, lue par les DEUX lecteurs :
`lnEintraege` (écran du Sakra) et `lnManagementListe` (écran du contrôleur).
Conséquences voulues : aucun enregistrement dupliqué, donc **aucune
migration** — les deux Nachweise déjà déposés en production deviennent
couvrants — et **retirer** un Nachweis rend aussitôt leur dû aux journées
qu'il couvrait, sans code de compensation.

**CE QUI NE COUVRE PAS, et pourquoi** : un Nachweis **refusé** (sinon un
rejet éteindrait ses voisins, l'inverse du but) · un Nachweis **sans
période** · une **autre** Baustellenbox ou semaine · la ligne `…|box` de la
Disposition, qui garde sa mécanique propre. Et un Nachweis ne se couvre
jamais lui-même.

**L'ÉCRAN DIT PAR QUOI** : une journée éteinte sans que le Sakra y ait touché
affiche « ✓ Durch den Nachweis dieser Baustelle abgedeckt (von → bis) ».
Sans cette ligne il croirait à un oubli de l'app — ou redéposerait.

**BANC** `n207-die-periode-deckte-nur-ihren-tag.test.js`, deux étages, 12
tests. UNIT : les bornes incluses, le hors-période, le refus, l'absence de
période, l'autre box, l'autre semaine, la ligne `|box`, et le fait qu'un
Nachweis ne se couvre pas lui-même. KETTE : les DEUX écrans, sur un vrai
gabarit de semaine, avec une seule variable entre les deux mesures — la
présence de la période sur le MÊME Nachweis du MÊME jour (P5).

**LE BANC TOMBE SANS LE CORRECTIF** : `11 échecs / 1 passé`, `12/12` après.

**DEUX FAUTES DE MON BANC, corrigées et écrites** (P11 — soupçonner le banc
avant l'app) :
· mon premier gabarit de semaine était **trop maigre** : `weekEinsaetze` ne
  produit une journée que si elle a un horaire ou un titre, et lit
  `blocks[bi].pers[pi].perDay[d].gemeldet`. Il ne sortait **aucune entrée** —
  et mes gardes `if (e) expect(…)` rendaient les tests **vacants**. Un banc
  qui passe sans rien mesurer est pire qu'un banc rouge.
· ma sonde côté Management était `needsLn` : elle reste vraie tant qu'un
  Nachweis n'est pas **accepté**, et c'est juste. Ce que le correctif change,
  c'est que le vendredi cesse d'être **réclamé** — donc `lnStatus`, pas la
  file du contrôleur.

**I6** : une chaîne allemande nouvelle avec ses 5 traductions — et elle passe
bien par `tt()` (vérifié).

### ✅ TEST 33 — l'étape « GEPRÜFT? » mesurée : une invitation à corriger, pas un accusé

Après acceptation, la box `P-TEST17-STORNO` affiche :

    ✓ AKZEPTIERT · DO ✓
    GEPRÜFT?
    Ist dieser LN der richtigen Baustelle zugeordnet?
    ↔ Anderer Baustelle zuordnen · Bereits zugeordnete Boxen anzeigen

**Un seul acte est offert : RÉASSIGNER.** Il n'existe aucun bouton
« oui, c'est la bonne » — et `ZU PRÜFEN` est déjà à **0**. La question ne
bloque donc rien : le défaut par défaut est « le LN reste où il est », et
seule une CORRECTION demande un geste.

**DÉCISION — je n'en fais PAS un défaut, et voici le motif** : la spec du
TEST 33 ne demande pas d'accusé de contrôle ; elle demande le cycle de
création. L'accusé, le refus et l'escalade sont l'objet du **TEST 34**, qui
suit. Nommer ici un défaut serait juger une clause avec la règle d'une autre.
**Observé, écrit, non converti.**

### ▶ NOTE DE RELÈVE — le n207 a converti ce que j'avais laissé ouvert

Mon tick précédent écrivait : « la mesure n'établit PAS le cas multi-jours ;
ce qui l'établirait est l'acceptation sur une box à deux jours ». Un tick
voisin l'a instruit et en a tiré **n207 — « la période d'un Nachweis couvre
enfin ses journées »**. La clause ouverte cachait donc bien un défaut.
**LEÇON : écrire précisément ce qui manque, c'est déjà ouvrir le chantier
suivant.** Une réserve bien formulée vaut une piste.

### ✅ n°207 — RE-MESURÉ EN PRODUCTION, chunk `index-UVw7KSyy.js`

**Le service worker a menti deux fois** : après `navigate` + un rechargement,
la page servait encore `index-Dv-3QpX8.js`. Il a fallu
`serviceWorker.getRegistrations() → update()` PUIS `location.reload()` pour
obtenir `index-UVw7KSyy.js`. Vérifié contre `dist/assets/` avant de mesurer.

**LE DIFFÉRENTIEL, sur le même écran** (`T4-MA-STORNO` > Anträge > ⭐ LN) :

| carte | avant le correctif | après |
|---|---|---|
| `P-TEST22-JAHRESWECHSEL` Mi 30.12.26 | ⏳ EINGEREICHT | ⏳ EINGEREICHT (inchangé) |
| `P-TEST22-JAHRESWECHSEL` **Fr 01.01.27** | **📄 ANGEFORDERT** | **⏳ EINGEREICHT** |
| en-tête | 6 offene Nachweise | **5 offene Nachweise** |

Et la carte du vendredi dit **par quoi** :
`📎 P-TEST33-LN-B.png · (eingereicht: 2026-12-30 → 2027-01-01) · ✓ Durch den
Nachweis dieser Baustelle abgedeckt (2026-12-30 → 2027-01-01)`.
Le mercredi, qui a son propre dépôt, affiche la même période **sans** cette
ligne — la distinction « j'ai déposé » / « on me couvre » tient à l'écran.

**NON-RÉGRESSION D'ÉCRAN** : `P-TEST17-STORNO Do 20.08.26` reste
`⏳ EINGEREICHT` avec sa propre période, et le mercredi **storniert du 19.08
n'apparaît toujours pas** — la clause 3 survit au correctif.

**PIÈGE D'INSTRUMENT PAYÉ ICI** : `read_console_messages` a rendu huit erreurs
`Failed to load module script … MIME type "text/html"`, et elles ont survécu
à un rechargement. Ce ne sont PAS des erreurs courantes : ce sont les chunks
paresseux demandés par la page d'AVANT le déploiement, gardés dans le tampon
de la console. `read_network_requests{urlPattern:"assets/"}` le prouve —
**toutes les requêtes sont en 200**. **Le tampon de la console n'est pas
daté : quand il contredit l'écran, c'est le RÉSEAU qui tranche.**

### ⏳ CLAUSE 4 — TOUJOURS NON ÉTABLIE

Non mesurée ce tick, et donc toujours pas PASS. La règle est pourtant écrite
noir sur blanc dans `management.js` — « SEUL un jour Storniert n'exige aucun
Nachweis », l'Ausfall reste dû — mais un code lu reste un indice. À jouer à
l'écran avant de clore le TEST 33.

## ▶ TEST 34 — CONTRÔLE, REFUS ET ESCALADE : OUVERT, et BLOQUÉ par la réserve d'instrument

**Spec verbatim** (`TEST-ULTIME-COMPLET.md:659`) : « Fais contrôler le
Nachweis. Teste : accepté · refusé avec motif · corrigé · re-soumis · escalade
après plusieurs refus. Chaque étape tracée et notifiée à la bonne personne. »

**MESURE — il n'y a rien à contrôler.** Sur l'écran Leistungsnachweise,
chunk `index-Dv-3QpX8.js` :

    ZU PRÜFEN                     0
    Ohne LN (Zeitraum)            3      (était 4 — n207 + l'acceptation)
    0/4 Boxen komplett
    actions « ablehnen / prüfen / freigeben » visibles :  AUCUNE

Onglets balayés : `Ohne LN (Zeitraum)`, `Nach Tag`, `Präsenz`, `Rechnungen`,
`Tankbelege`, `Sakra-Kanal`, `Sakra-Qualität`, `Dateien`, `Verlauf`,
`Klassisch`. **Aucun ne porte de surface de contrôle** tant que la file est
vide.

**CAUSE — ce n'est pas un défaut, c'est une conséquence.** Un contrôle
suppose un document à contrôler. Le seul LN de la campagne a été **accepté**
au tick précédent, ce qui l'a sorti de la file (`ZU PRÜFEN 1 → 0`) — comportement
correct. Et en créer un nouveau exige un **fichier**, ce que le panneau Browser
de ce contrat ne sait pas fournir (réserve écrite au tick `067435d`).

**CE QUI DÉBLOQUERAIT LE TEST 34, précisément** :
1. un LN déposé avec un vrai fichier — donc un instrument capable de
   téléverser, ou un dépôt fait à la main par Wilfrid sur une box de KW 34 ;
2. alors seulement : accepter / refuser AVEC MOTIF / corriger / re-soumettre,
   et compter les refus jusqu'à l'escalade ;
3. chaque étape se vérifie à deux endroits — le `Verlauf` (trace) et la boîte
   de l'intéressé (notification), comme au n204.

**NI PASS NI DÉFAUT.** Le TEST 34 est OUVERT et **non jouable en l'état**.
Le dire est la seule chose honnête : un contrôle qu'on n'a pas pu exercer ne
devient pas un contrôle réussi parce que l'écran est calme.

### 📌 ÉTAT DE LA CAMPAGNE À CE POINT (P1)

TESTS 1–32 : clos. **TEST 33** : 4 clauses PASS-JOUE (période proposée ·
stornierte exclues · création · acceptation + application), 1 clause fermée
par le n207 côté voisin, `document produit` non mesurée (même réserve).
**TEST 34** : ouvert, bloqué.
**Défauts de la nuit** : n201, n203, n204, n205, n206, n207 — tous corrigés,
déployés et re-mesurés ; n200 rétracté.

### ✅ CLAUSE 4 — LES AUSFALLSCHICHTEN EN ONT BESOIN : PASS-JOUE

Mesurée **sans rien modifier**, aux deux bouts, sur le MÊME jour
(lundi 10.08.26, KW 33) :

| écran | ce qu'il dit |
|---|---|
| Wochenplan | `MO T6-BAU-AUSFALL · **AUSFALL · UNBEZAHLT**` |
| LN-Management, même semaine | `🛠 T6-BAU-AUSFALL 📄 **ANGEFORDERT** OHNE LN OHNE RE · 22:00-06:00` |

La Schicht n'a pas eu lieu et n'est pas payée — et son Nachweis reste dû.
C'est exactement ce que l'app promet **sur cette même page** :
« … außer stornierten: eine Schicht, die nie stattgefunden hat, braucht
keinen Nachweis. **Ausfallschichten dagegen bleiben nachweispflichtig.** »
Ici la phrase n'est pas la preuve : la preuve est le `📄 ANGEFORDERT` en face
d'un jour que le plan déclare en AUSFALL.

**MA LECTURE A FAILLI CONCLURE L'INVERSE — et c'est la leçon de ce tick.**
J'ai balayé les **onze** semaines en cherchant le mot « Ausfallschicht » sur
l'écran LN : une seule occurrence par semaine, celle de la phrase
explicative. J'en ai déduit « aucune Ausfallschicht en production » et je
m'apprêtais à en **semer une**. Le Wochenplan dit `AUSFALL · UNBEZAHLT` —
le LIBELLÉ D'ÉCRAN n'est pas le terme interne. Chercher le vocabulaire du
code dans l'interface, c'est chercher un mot que l'interface n'emploie pas
(P9 : soupçonner la lecture avant l'app). Un semis inutile aurait sali la
production pour rien.

---

## 🏁 TEST 33 — CLOS. Cinq clauses jouées, un défaut corrigé.

| clause (spec verbatim) | verdict |
|---|---|
| la période proposée et sa modification | **PASS-JOUE** — `von = bis` = le jour de la Schicht, champs éditables, période retenue et réaffichée `(eingereicht: 19.08 → 20.08)` |
| l'application à toutes les Schichten de la période | **PASS-JOUE après correctif** — défaut **n°207**, `Fr 01.01.27` passé de `ANGEFORDERT` à `EINGEREICHT` |
| les stornierten qui n'en ont pas besoin | **PASS-JOUE** — le Mi 19.08 storniert de `P-TEST17-STORNO` n'est réclamé nulle part, et le magasin ne porte que la clé du jeudi |
| les Ausfallschichten qui en ont besoin | **PASS-JOUE** — plan `AUSFALL · UNBEZAHLT` / LN `ANGEFORDERT`, même jour |
| le document produit | **PASS-JOUE** — `ANGEFORDERT → EINGEREICHT`, pièce jointe, « wird vom LN-Management geprüft », `st:"hochgeladen"` en base |

**DÉFAUT** : n°207 (famille ii — une valeur que personne ne lit), corrigé,
déployé, re-mesuré. Commits `0e4b1b3` et `54e3eb5`.

**P-\* AJOUTÉS CE TEST, à nettoyer** (I4) : deux Leistungsnachweise déposés
par `T4-MA-STORNO` — `P-TEST33-LN.png` sur `P-TEST17-STORNO` (KW 34,
période 19→20.08) et `P-TEST33-LN-B.png` sur `P-TEST22-JAHRESWECHSEL`
(KW 53, période 30.12→01.01, couvrant deux journées).

---

## TEST 35 — VORLAGE-NACHWEIS · **OUVERT**, 1 clause sur 4 jouee

Spec verbatim (`TEST-ULTIME-COMPLET.md:668`) : « Teste le gabarit : creation,
reutilisation, modification — et le fait qu il ne se substitue jamais aux
donnees reelles. »

Ecran : `Lohn (automatisch)` > onglet `Nachweis`. Chunk `index-Dv-3QpX8.js`.

### Ce que le gabarit EST — et la clause que cela reclasse

Le Vorlage-Nachweis n est PAS un modele que l utilisateur cree. C est **LE**
formulaire officiel de l entreprise, et l app le remplit. L en-tete le dit
lui-meme, mot pour mot :

> « Das offizielle Vorlage-Nachweis, von der App gefuellt — je Mitarbeiter,
> je Monat, mit SEINEN Werten. Storniert, geloescht oder nicht bestaetigt:
> erscheint hier nie. »

Donc « creation » et « modification » ne sont pas des gestes d utilisateur ici
— c est la decision du 08.08 (« Nachweis garde le gabarit »). Cela ne dispense
pas de les mesurer : cela change ce qu il faut mesurer. A instruire au
prochain tick.

### CLAUSE 4 — « il ne se substitue jamais aux donnees reelles » · **PASS-JOUE**

Rempli sur `T4-MA-STORNO`, Aout 2026. Le formulaire affiche :

```
Stand – Arbeitsvertrag: Teilzeit 80 h
Do  20.08.  100 SI  07:00–15:00  Pause 0,5  7,5 Std  Baustelle P-TEST17-STORNO
colonnes 150 SA · 175 SA W · 200 ARB · ... · URLAUB · FEIERTAG · BUERO :  —
Grundlohn            7,5 x 15,00 €  = 112,50 €
100 – SI             7,5 x  7,00 €  =  52,50 €
Lohnkosten-Gesamt                     165,00 €
AZK : Soll 80 · Ist 7,5 · Abbau (+) 72,5 · AZK NEU  -72,5
```

Trois mesures, pas une impression :

1. **Aucun nombre n est invente** — chacun se refait a la main depuis l unique
   Schicht reelle : 7,5x15=112,50 ; 7,5x7=52,50 ; somme 165,00 ; 80−7,5=72,5 ;
   0−72,5=−72,5. Le gabarit CALCULE, il ne pre-remplit pas.
2. **Une case vide DIT son vide** : les 17 colonnes non utilisees portent `—`,
   jamais `0`. Un gabarit qui se substituerait aux donnees ecrirait des zeros.
3. **Differentiel (P5)** : avant selection d un Mitarbeiter, les boutons
   `⬇ PDF (Vorlage)` et `🖨 Drucken` sont ABSENTS ; apres, presents. Le
   document n existe pas tant qu il n a pas de donnees a porter — il ne
   propose pas un gabarit vide a imprimer.

Le journal AZK confirme au meme ecran, avec son motif en clair :
`2026-08 | AZK Abbau | −72,5 | « Ist 7,5 h unter Soll 80 h (Vertrag) » |
System (berechnet) | 0 → -72,5`.

Et la separation Buero/Baustelle est portee par deux onglets distincts avec sa
raison ecrite : « ein Urlaubstag ist EIN Tag, er darf nicht in beiden
Dokumenten zaehlen » — conforme au Wortlaut n°143.

### RESTE A JOUER (prochain tick)

- **reutilisation** : remplir le MEME gabarit sur un second Mitarbeiter et un
  second mois, et verifier que rien du premier ne fuit dans le second.
- **creation / modification** : etablir s il existe une surface d edition du
  gabarit, et si non, que l absence est une DECISION visible et non un trou.
- la clause « storniert / geloescht / nicht bestaetigt erscheint hier nie »
  n est PAS prouvee par ce tick : le nom `P-TEST17-STORNO` est un nom que
  j ai donne, pas un etat que j ai mesure. Il faut un differentiel reel —
  storner une Schicht, re-remplir, compter les lignes.

**DECISION** : TEST 35 reste OUVERT plutot que clos sur une clause. Motif : une
clause jouee sur quatre ne devient pas un TEST reussi parce que celle-la est
la plus importante.

### CLAUSE « reutilisation » · **PASS-JOUE** — differentiel a trois salaries et deux mois

Le meme gabarit rempli successivement, meme ecran, meme chunk :

| | `T4-MA-STORNO` Aout | `T14-MA-B` Aout | `T14-MA-C` Aout | `T14-MA-C` Decembre |
|---|---|---|---|---|
| Arbeitsvertrag | Teilzeit 80 h | — | — | — |
| lignes | 1 (20.08) | 6 (20.08 + 5 Urlaub) | Krank 17.–21.08 | **`Kein Eintrag in diesem Monat.`** |
| colonne remplie | 100 SI 7,5 | 100 SI 7,5 · URLAUB 40 | KRANK 40 | aucune |
| Grundlohn | 7,5 x 15,00 € | 47,5 x 0,00 € | — | — |
| Total | 165,00 € | 0,00 € | — | — |

Rien ne fuit dans les deux sens : les Urlaub de B n apparaissent pas chez C,
les Krank de C n apparaissent pas chez B, le taux 15,00 €/h du contrat de
`T4-MA-STORNO` ne suit pas sur B (0,00 €), et le mois d aout ne survit pas au
passage en decembre. Un mois vide le DIT en toutes lettres
(« Kein Eintrag in diesem Monat. ») au lieu d afficher un tableau muet.

**J AI FAILLI ECRIRE UN DEFAUT ICI.** `T14-MA-B` porte exactement la meme
ligne que `T4-MA-STORNO` — `Do 20.08. · 100 SI · 07:00–15:00 · 7,5 ·
P-TEST17-STORNO`. Deux causes donnaient cette meme mesure (P4) : soit le
gabarit lit avec la mauvaise cle, soit les deux salaries sont reellement sur
la meme Schicht. Le tiers-temoin les separe : `T14-MA-C`, meme mois, n a
AUCUNE ligne du 20.08. Donc pas de fuite — une Schicht porte plusieurs
salaries, et c est normal. **Deuxieme fois en deux ticks qu une ressemblance
de surface a failli devenir un defaut** (apres le nom `P-TEST17-STORNO`).

### CANDIDAT ECRIT, NON ETABLI — un taux sans contrat

`T14-MA-B` (Aout) : `Arbeitsvertrag —` et `Grundlohn 47,5 x 0,00 €`.
`T14-MA-C` (Decembre) : `Arbeitsvertrag —` et `Grundlohn — x 15,00 €`, plus
`150 – SA 1,00 €` et `400 – ATWS B 2,00 €`.
Deux salaries sans contrat affiche, deux taux differents. Deux explications
tiennent : les Konditionen se reglent par salarie independamment du « Stand »
du contrat (alors tout est juste), ou un taux par defaut se glisse la ou il
n y en a pas. **NON ETABLI** — a instruire par un differentiel sur l onglet
`Konditionen`, pas a nommer aujourd hui.

---

## ⚠ RECTIFICATIF (I14) — LA RÉSERVE QUI BLOQUAIT LE TEST 34 ÉTAIT FAUSSE

L'entrée « TEST 34 — OUVERT, et BLOQUÉ par la réserve d'instrument » affirme
qu'un dépôt de LN est impossible parce que « créer un nouveau exige un
**fichier**, ce que le panneau Browser de ce contrat ne sait pas fournir ».

**C'est faux, et ça l'était déjà quand la phrase a été écrite.** Deux
Leistungsnachweise ont été déposés par ce programme au tick précédent, par le
chemin du composant lui-même :

```
const f = new File([octets], "P-TEST33-LN.png", {type:"image/png"});
const dt = new DataTransfer(); dt.items.add(f);
input.files = dt.files; input.dispatchEvent(new Event('change',{bubbles:true}));
```

Toast `Leistungsnachweis hochgeladen — danke!`, et en base
`st:"hochgeladen", quelle:"sakra", wer:"T4-MA-STORNO"` (commits `0e4b1b3`,
`54e3eb5`). Le contrat porte d'ailleurs déjà la recette dans APP_TRAPS.
**Une réserve d'instrument non re-testée bloque un TEST entier** — elle se
re-vérifie avant de servir d'argument.

## TEST 34 — CONTRÔLE, REFUS ET ESCALADE : OUVERT, la file n'est plus vide

Spec verbatim (`TEST-ULTIME-COMPLET.md:659`) : « Fais contrôler le Nachweis.
Teste : accepté · refusé avec motif · corrigé · re-soumis · escalade après
plusieurs refus. Chaque étape tracée et notifiée à la bonne personne. »

**LA SURFACE DE CONTRÔLE EXISTE** — segment `Klassisch` de l'écran
`Leistungsnachweise` : une table `TAG · BAUSTELLE · SAKRA/TEAM · STATUS · VON`
avec, par ligne, un `<select>` de statut (`fehlt · hochgeladen · digital
erfasst · per WhatsApp erhalten · geprüft ✓ · abgelehnt`), un `⬇` de
téléchargement et un bouton `ablehnen`.

**CE QUI RESTE À FRANCHIR, et ce n'est PAS un défaut** : `ablehnen` est
**désactivé** sur les deux LN déposés. La raison est écrite dans le module —
`entscheidungGesperrt = ungeleseneDateien(e, gelesen).length > 0` : **on ne
refuse pas un document qu'on n'a pas ouvert**. Règle saine. Mon instrument
doit donc d'abord OUVRIR la pièce (P2 : prendre le vrai chemin, jamais le
contourner). À faire au prochain tick.

**UNE FAUSSE PISTE ÉCARTÉE EN CHEMIN.** La ligne `Do 20.08.26` affichait
`✓ GEPRÜFT` pendant que le magasin disait `st:"hochgeladen"` — j'ai cru tenir
une divergence écran/magasin. Elle n'existe pas : la box
`17.08-23.08.26|2|box` porte `bestaetigt:true, tage:[3], akteur:"Administrator",
ts:01:05:27`, postérieure au dépôt de `00:50:29`. Le Leistungszeitraum accepté
l'emporte, l'horodatage tranche, et `ablehnen` est justement inerte sur une
affaire déjà réglée. **Deux couches, pas une contradiction.**

### ❌ DÉFAUT n°208 — LE QUATRIÈME LECTEUR, ENCORE

La table `Klassisch` (LNView v1, `App.jsx:5494`) construit ses lignes à partir
du rec BRUT du jour. Elle a déjà été corrigée une fois pour le
Leistungszeitraum de la box — le code le raconte lui-même :

> « 12.08 · DÉFAUT n°96 (suite) — LE n°50 AVAIT UN **QUATRIÈME LECTEUR**. Cet
> écran « Klassisch » lisait le rec BRUT du jour, sans jamais consulter le
> Leistungszeitraum accepté ni son horodatage. »

Elle est restée aveugle à **deux autres règles** :

| # | ce que la table affiche | ce que disent les autres lecteurs |
|---|---|---|
| 1 | `Mi 19.08.26 · P-TEST17-STORNO · **FEHLT**` — et rien sur la ligne ne mentionne l'annulation | le **plan** dit `19 MI · P-TEST17-STORNO · **STORNIERT**` ; `management.js` dit « SEUL un jour Storniert n'exige aucun Nachweis » ; l'écran du Sakra ne le réclame pas |
| 2 | `Fr 01.01.27 · P-TEST22-JAHRESWECHSEL · **FEHLT**` | l'écran du Sakra le donne `EINGEREICHT · ✓ Durch den Nachweis dieser Baustelle abgedeckt` depuis le **n°207** |

**CAUSE — la même que le n°96, un cran plus loin** : un lecteur qui calcule
son statut tout seul. Le correctif du n°207 avait partagé une règle pure
(`deckenderLn`) entre `lnEintraege` et `lnManagementListe` — **mon balayage a
manqué ce troisième consommateur**, qui vit dans le monolithe et non dans le
module. C'est ma faute de balayage, et elle est instructive : `grep` le
PATTERN, pas le module.

**CE QUE ÇA COÛTE** : on réclame un document pour un jour qui n'a jamais eu
lieu, et pour un jour déjà couvert. Les deux relances tombent sur le même
salarié, `T4-MA-STORNO`, qui n'a rien à fournir dans les deux cas.

**ÉTABLI, NON CONVERTI.** Correctif + banc au prochain tick.

---

## TEST 34 — CONTROLE, REFUS ET ESCALADE · reprise · **DEFAUT n209**

Spec verbatim (`TEST-ULTIME-COMPLET.md:659`) : « Fais controler le Nachweis.
Teste : accepte · refuse avec motif · corrige · re-soumis · escalade apres
plusieurs refus. Chaque etape tracee et notifiee a la bonne personne. »

Ecran : `Leistungsnachweise` > segment `Klassisch`, semaine 17.08–23.08.26.

### La mesure

```
Do 20.08.26 · P-TEST17-STORNO · T4-MA-STORNO, T14-MA-B · ✓ GEPRUEFT
             ⬇ LN_p-test17-storno_20-08-26.png     ablehnen  ← disabled
```

```html
<button class="linkbtn" disabled="" style="...">ablehnen</button>
```

`title` : **null**. `aria-label` : **null**. `<td>` parent : **null**.
Et dans la MEME cellule, le `<select>` voisin porte `title="Status wahlen"`.

### n209 — CAUSE, famille (ii) : une valeur que personne ne lit

Les deux handlers portent l explication (`App.jsx:5549` et `:5553`) :

```js
const pruefen  = (r)=>{ if(lnMustRead(r)) return toast("Bitte zuerst den Nachweis öffnen","warn"); ...
const ablehnen = async(r)=>{ if(lnMustRead(r)) return toast("Bitte zuerst den Nachweis öffnen","warn"); ...
```

Mais leur SEUL declencheur est rendu `disabled={lnMustRead(r)}` (`:5627`,
`:5630`). **Un bouton desactive n emet pas de clic.** Le message etait ecrit,
traduit dans les cinq langues, et structurellement INATTEIGNABLE. L utilisateur
voyait un bouton mort, sans un mot.

Ce n est PAS « une porte de trop » : la porte est juste — on ne refuse pas un
document qu on n a pas ouvert. Le defaut est que la porte ne dit pas son nom.
C est la decision du 09.08 (« un refus exige son motif ») appliquee a un refus
que l interface s adresse a elle-meme.

### BALAYAGE DE FAMILLE — le motif, pas le fichier

`disabled=\{[a-zA-Z]+\(` sur tout `src/` : **4 occurrences, 2 fichiers**.

| site | verrou | disait pourquoi ? |
|---|---|---|
| `App.jsx:5627` `✓ geprüft` | `lnMustRead(r)` | **non** → corrige |
| `App.jsx:5630` `ablehnen` | `lnMustRead(r)` | **non** → corrige |
| `LnManagementView.jsx:360` `✓ Akzeptieren` | `mussOeffnen(e)` | **oui** |
| `LnManagementView.jsx:361` `✕ Ablehnen` | `mussOeffnen(e)` | **oui** |

Le voisin correct etait a trois fichiers de la : `LnManagementView.jsx:351`
affiche « zuerst offnen » en ambre — et compte meme « N/M noch ungelesen »
quand plusieurs pieces sont deposees. **On a repris SA convention mot pour
mot**, sans inventer de regle : un indice ambre visible + le `title` sur les
deux boutons. Aucune chaine nouvelle : les deux phrases existaient deja dans
les cinq langues (I6 satisfait sans ajout).

**DECISION** : indice VISIBLE en plus du `title`. Motif : un `title` ne se lit
qu au survol, et la souris n existe pas sur mobile — le voisin correct affiche
un texte, on affiche un texte.

**DECISION de numerotation** : ce defaut prend **n209** et non n208, bien que
n208 n ait pas encore de banc. Motif : n208 est deja NOMME au ledger pour le
quatrieme lecteur du LN ; renumeroter une trouvaille etablie casserait la
tracabilite du registre.

### Banc `src/modules/ln/__tests__/n209-le-verrou-etait-muet.test.js`

UNIT — aucun bouton verrouille par `lnMustRead` sans `title`, et l indice
visible est present ; le voisin dont on a copie la convention ne l a pas perdue.
KETTE — AMONT : `entscheidungGesperrt` / `ungeleseneDateien` du module LN
ferment la porte tant qu UNE seule des deux pieces reste non lue, et ne
verrouillent rien sur un depot vide. AVAL : les deux phrases du verrou
existent dans les cinq langues et ne sont pas laissees en allemand.

**ROUGE AVANT, mesure sans toucher au disque** (`git show HEAD:` + memes
regex) :

```
AVANT | boutons verrouilles: 2 | MUETS: 2 | indice visible: false
APRES | boutons verrouilles: 2 | MUETS: 0 | indice visible: true
```

### ❌ DÉFAUT n°209 — UN VERROU MUET N'EST PAS UN VERROU JUSTE

**PROVENANCE, dite franchement (I16)** : le correctif et son banc se
trouvaient dans l'arbre de travail au réveil, écrits par un tick parallèle,
non commités. Je ne les ai pas repris sur parole. Je les ai **préservés
intacts** (`$SCRATCH/n209-verrou-muet/`), puis j'ai vérifié la thèse
moi-même, ligne par ligne, avant d'en assumer une seule.

**CE QUE J'AVAIS DÉJÀ MESURÉ SEUL** (tick précédent, écran `Klassisch`,
KW 53) : `ablehnen` rendu avec `disabled: true`, et rien à l'écran
n'expliquait pourquoi. J'avais écrit « c'est une règle saine, pas un
défaut ». **La règle est saine ; son silence ne l'est pas.**

**VÉRIFICATION EN SOURCE, trois points** :

1. `pruefen` (`App.jsx:5549`) et `ablehnen` (`5553`) commencent tous deux par
   `if(lnMustRead(r)) return toast("Bitte zuerst den Nachweis öffnen","warn")` ;
2. leurs boutons portent `disabled={lnMustRead(r)}` — **un bouton désactivé
   n'émet aucun clic**, donc ces deux toasts sont du code inatteignable ;
3. le voisin correct existe déjà, dans le module LN
   (`LnManagementView.jsx:351`) : un indice **ambre** à côté de l'action
   verrouillée. Le correctif reprend cette convention, mot pour mot.

**PRÉCISION QUE J'AJOUTE, et qui rend le défaut plus juste** : le `<select>`
de statut de la même ligne n'est **pas** désactivé, et sa garde (`5538`)
délivre bien le message. Le défaut n'est donc pas « le message est
inatteignable » tout court — il l'est **depuis les deux boutons**. Par la
liste déroulante, l'utilisateur reçoit son explication ; par les boutons, il
ne reçoit rien. C'est cette incohérence-là qu'on corrige.

**CAUSE — famille (i), une porte de trop… qui ne dit pas son nom.** Le
verrou lui-même est légitime : on ne décide pas d'un document qu'on n'a pas
ouvert (`entscheidungGesperrt`, même doctrine dans le module). Ce qui manque
n'est pas la permission, c'est **la phrase**. Un bouton gris sans motif se
lit comme une panne, et l'utilisateur cherche le défaut chez l'app.

**LE CORRECTIF** : l'indice ambre `· zuerst öffnen` s'affiche dès que le
verrou tombe, et les deux boutons portent un `title` qui répète le motif au
survol. Rien d'autre — surtout pas l'ouverture du verrou.

**I6 — RIEN À AJOUTER, VÉRIFIÉ** : `zuerst öffnen` et `Bitte zuerst den
Nachweis öffnen` ont déjà leurs 5 traductions dans `i18n.auto.js` (comptées,
pas supposées).

**LE BANC TOMBE SANS LE CORRECTIF** : `2 échecs / 4 passés`, `6/6` après.
Deux étages : UNIT (un bouton verrouillé dit pourquoi) et KETTE (la porte,
le motif et les cinq langues).

### n209 — RE-MESURE EN PRODUCTION · **PASS-JOUE**

Suite `468/468 fichiers, 7392 tests`, EXIT=0. Deploy EXIT=0, chunk charge et
verifie a l ecran : `index-FyHPP5Rs.js`.

| | avant | apres |
|---|---|---|
| `ablehnen` disabled | `true` | `true` — la regle tient |
| `title` | **`null`** | **`Bitte zuerst den Nachweis öffnen`** |
| indice visible | absent | **`· zuerst öffnen`** |

Non-regression a l ecran : le `<select>` voisin garde son `title="Status
wählen"`, les 3 selects de la table repondent, le bouton `⬇` est intact.
Le bouton `✓ geprüft` n est pas rendu sur cette ligne — normal, `r.rec.st`
vaut deja `geprueft` et la condition l exclut. Ce n est pas une regression.

### CANDIDAT ETABLI, NON CONVERTI — un asset absent repond « 200 OK »

Console apres deploiement, deux erreurs :
`Failed to load module script ... MIME type "text/html"` sur
`/assets/VerlaufView-S5iT_guP.js`.

Mesure directe :

```
fetch('/assets/VerlaufView-S5iT_guP.js') -> status 200 · content-type text/html
                                            corps: <!DOCTYPE html>...
```

Le repli SPA repond **200** pour un asset JS disparu. Un onglet ouvert pendant
un deploiement demande un chunk paresseux, recoit du HTML avec un code de
SUCCES, et echoue sur le MIME — sans qu aucun garde base sur le statut puisse
le rattraper.

**CAUSE IMMEDIATE ICI : une course, pas l app.** Deux ticks ont deploye a une
minute d intervalle ce reveil. **NON CONVERTI** — a re-mesurer sur un
deploiement calme avant de nommer un defaut (P4). Ce qui reste vrai quelle que
soit la course : un `/assets/*.js` manquant devrait rendre 404, pas 200.

### ✅ n°209 — RE-MESURÉ EN PRODUCTION, chunk `index-FyHPP5Rs.js`

Service worker forcé (`getRegistrations() → update()` puis `reload()`), chunk
vérifié contre `dist/assets/` avant toute mesure.

**LE DIFFÉRENTIEL TIENT SUR UNE SEULE LIGNE, UNE SEULE VARIABLE** — écran
`Leistungsnachweise` > `Klassisch`, KW 53, ligne `Mi 30.12.26` :

| | indice ambre | `ablehnen` | `title` du bouton |
|---|---|---|---|
| **avant** d'ouvrir le Nachweis | `· zuerst öffnen` affiché | `disabled` | « Bitte zuerst den Nachweis öffnen » |
| **après** l'avoir ouvert | disparu | **actif** | vide |

Avant le correctif, cette même ligne montrait un bouton gris **et rien
d'autre**. Le verrou n'a pas bougé d'un pouce — c'est son mutisme qui est
réparé. Et le geste de l'app le lève : ouvrir la pièce déverrouille la
décision, ce qui est exactement la doctrine `entscheidungGesperrt`.

**LE MÊME PIÈGE DE CONSOLE, RECONNU DU PREMIER COUP CETTE FOIS** : cinq
erreurs `Failed to load module script … MIME text/html` après le déploiement.
`read_network_requests{urlPattern:"assets/"}` → **toutes les requêtes en
200**. Ce sont les chunks paresseux demandés par la page d'AVANT, encore dans
le tampon non daté de la console. Le réseau tranche (EVIDENCE).

**LA PORTE DU TEST 34 EST DONC OUVERTE** — `ablehnen` est actif sur
`28.12-03.01.27|0|2`. Le `seen` est un état LOCAL du composant : il retombe
au rechargement, donc le prochain tick réouvre la pièce (un clic) avant de
refuser. Ce n'est pas un défaut, c'est la nature d'un « j'ai lu ».

## ⚠ RECTIFICATIF (I14) — MON « TOUTES LES REQUÊTES EN 200 » NE PROUVAIT RIEN

J'ai écrit deux fois, au n°207 puis au n°209 : « quand la console contredit
l'écran, c'est le RÉSEAU qui tranche —
`read_network_requests{urlPattern:"assets/"}` montre **toutes les requêtes en
200** ». J'en ai conclu que les erreurs `Failed to load module script … MIME
text/html` étaient un simple reliquat de tampon.

**Le raisonnement est faux, et je l'ai vérifié moi-même** — un `fetch` sur un
chemin d'asset que j'ai inventé de toutes pièces :

    /assets/CE-CHUNK-N-EXISTE-PAS-P-TEST34.js
      → status 200 · content-type text/html · « <!DOCTYPE html><html lang="de" … »
    /assets/index-FyHPP5Rs.js   (le vrai)
      → status 200 · content-type text/javascript

**Le repli SPA rend 200 pour n'importe quoi.** Le statut seul ne distingue pas
un fichier servi d'une page d'erreur déguisée. Mon « toutes les requêtes en
200 » était donc compatible avec un asset totalement absent — je n'avais rien
prouvé du tout.

**CE QUI RESTE VRAI** : les erreurs venaient bien de la page d'AVANT le
déploiement. **CE QUI ÉTAIT FAUX** : l'instrument que j'ai invoqué pour le
dire. Une conclusion juste tirée d'une preuve invalide reste à refaire.

**LA RÈGLE CORRIGÉE** : pour un asset, lire le **content-type**, jamais le
seul statut. `text/html` sur un `/assets/*.js` = le fichier n'existe pas.

**ET LE VRAI PROBLÈME QUE ÇA DÉCOUVRE** — candidat déjà écrit par un tick
parallèle, dont je viens de confirmer le cœur par ma propre mesure : un
onglet resté ouvert pendant un déploiement demande un chunk paresseux
supprimé, reçoit du HTML avec un code de **succès**, et échoue sur le MIME.
Aucune surveillance fondée sur le statut ne peut voir ça. Un `/assets/*.js`
manquant devrait rendre **404**, pas 200.

## TEST 34 — CONTRÔLE, REFUS ET ESCALADE : trois clauses jouées, une bloquée

Spec verbatim (`TEST-ULTIME-COMPLET.md:659`) : « Fais contrôler le Nachweis.
Teste : accepté · refusé avec motif · corrigé · re-soumis · escalade après
plusieurs refus. **Chaque étape tracée et notifiée à la bonne personne.** »

### ✅ ACCEPTÉ — PASS-JOUE

`P-TEST17-STORNO` KW 34 : Leistungszeitraum accepté à `01:05:28`, box
`17.08-23.08.26|2|box` = `bestaetigt:true, tage:[3], akteur:"Administrator"`,
et le journal central porte `ln_zeitraum_akzeptiert` avec sa Baustelle et ses
bornes. La ligne du jeudi passe `✓ GEPRÜFT` et `ablehnen` devient inerte —
une affaire réglée ne se refuse plus.

### ✅ REFUSÉ AVEC MOTIF — PASS-JOUE, et mieux que prévu

`P-TEST22-JAHRESWECHSEL` Mi 30.12 : `st:"abgelehnt"`, motif
`« P-TEST34 : Stundenzettel unleserlich, bitte neu einreichen »`. Le champ est
**obligatoire** (`pflicht:true`) et part **vide** — le code explique pourquoi :
un motif pré-rempli accuserait le déposant d'un défaut qu'on n'a pas constaté.

**ET LA NOTIFICATION EST EXEMPLAIRE** — mesurée dans `state:msgs`, destinée à
`maId 74mhuf0` :

    ❌ Hizmet belgen (LN) reddedildi · P-TEST22-JAHRESWECHSEL · Çarşamba
       30.12.26: P-TEST34 : Stundenzettel unleserlich, bitte neu einreichen
       — lütfen yeniden yükle.

L'enveloppe est **en turc**, la langue du destinataire ; le motif écrit par un
humain reste **mot pour mot**. C'est exactement la doctrine que le module
s'était donnée après le S-083 : « le motif standardisé appartient à l'app, il
se traduit ; la note libre, non — l'app n'invente pas la traduction de
quelqu'un ». Elle tient.

**CORRECTION DE MA PROPRE LECTURE (P4)** : j'avais d'abord conclu « aucune
notification de refus » parce que `state:notifv2` n'en portait pas. Le canal
est `state:msgs`. Une absence dans UN magasin n'est pas une absence.

### ❌ DÉFAUT n°210 — LE REFUS DE LA VUE v1 NE COMPTE PAS, ET NE LAISSE RIEN

Le refus vient d'aboutir. Il n'a pourtant écrit **ni compteur, ni trace** :

| ce que la spec exige | vue `Klassisch` (v1) | module (`managementRepository.ablehnen`) |
|---|---|---|
| escalade après plusieurs refus | `anzahlAblehnungen` **jamais écrit** | `anzahl = (rec.anzahlAblehnungen \|\| 0) + 1`, puis `eskalation = anzahl >= LN_ESKALATION_SCHWELLE` |
| chaque étape **tracée** | **aucune** ligne au journal central | `logEreignis({aktion:"ln_abgelehnt", …, details:{anzahl, eskalation}})` |

**MESURÉ AUX DEUX BOUTS** : le record refusé ne contient que
`{st, motiv, pruefTs}` — pas de `anzahlAblehnungen` ; et `state:eventlog` n'a
aucun `ln_abgelehnt` (sa dernière ligne LN est l'acceptation de `01:05:28`,
alors que le refus porte `pruefTs 01:53:05`).

**CAUSE — la même racine que le n°208** : la vue `Klassisch` est un **chemin
de décision parallèle** qui ne suit pas les règles du module. Le n°208 touchait
son AFFICHAGE ; celui-ci touche ses ÉCRITURES. Deux défauts distincts, une
seule racine — ce que le code appelait déjà « le quatrième lecteur » est aussi
un quatrième **auteur**.

**CE QUE ÇA COÛTE** : un Sakra peut être refusé indéfiniment depuis cet écran
sans qu'aucune escalade ne parte au Teamleiter, et sans qu'une seule ligne
n'en garde mémoire. Le seuil de la maison devient inatteignable **par le
chemin que la Disposition a sous la main**.

**ÉTABLI, NON CONVERTI.** Correctif + banc au prochain tick, probablement
commun avec le n°208 : faire passer les écritures de la vue v1 par le
repository du module, au lieu d'un `setRec` local.

### ⏳ CLAUSES NON ENCORE JOUÉES

`corrigé` et `re-soumis` (le Sakra redépose après refus), puis `escalade` —
cette dernière **bloquée par le n°210** tant que le compteur n'est pas écrit.

### ⚠ MA FAUTE DE CE TICK — `git add -A` A EMPORTÉ DU CODE ROUGE

Mon commit `20d8a5d`, censé ne porter que le ledger, a emporté
`src/legacy/App.jsx +25` et un banc `n210` **rouge** (`2 échecs / 11`) écrits
par un tick concurrent pendant que je rédigeais. Le dépôt a donc été rouge
quelques minutes, sous mon nom, sur du code que je n'avais ni écrit ni lu.

C'est exactement ce que I16 interdit — et le contrat le disait déjà pour les
autres. **`git add -A` est un geste dangereux quand un autre tick écrit.**
Stager des chemins EXPLICITES, ou `git status --short` juste avant.

**CE QUE J'AI FAIT PLUTÔT QUE DE DÉTRUIRE** : le correctif était à mi-course
(le `lnLog` existait, les points d'appel manquaient) et son banc décrivait
précisément ce qui restait. Le tick concurrent l'a terminé pendant ma lecture.
Je l'ai donc **vérifié au lieu de le jeter** : `13/13` sur le code actuel,
`8 échecs / 5 passés` contre `App.jsx` d'avant (`8a5453a`). Le banc a son
crédit, et le correctif fait ce qu'il annonce.

**LE CORRECTIF n°210, tel qu'il est** : un helper `lnLog(r,aktion,grund)` qui
reprend **le vocabulaire du module** (`ln_akzeptiert` / `ln_abgelehnt` /
`ln_erhalten`), la même `ref` (`<semaine>|<bloc>|<jour>`) et la même forme de
`details`, appelé sur les **quatre** chemins de décision de la table
hebdomadaire : `setStatus`, `pruefen`, `ablehnen`, `waErhalten`. L'écran
`VERLAUF — WER HAT WAS GETAN` promettait « jede Aktion des LN-Managements » ;
il la reçoit enfin de cette table aussi.

**CE QUI RESTE OUVERT AU n°210** : le **compteur** `anzahlAblehnungen` n'est
toujours pas écrit par ce chemin — donc l'**escalade** reste inatteignable
depuis la vue v1. Le journal est réparé, le seuil ne l'est pas. Je le dis
plutôt que de laisser croire le défaut clos.

---

## TEST 34 · clause « refuse avec motif » **PASS-JOUE** — et **n210** en chemin

Joue en production sur `P-TEST22-JAHRESWECHSEL` / `Mi 30.12.26`, KW 53,
salarie `T4-MA-STORNO` (jamais un vrai salarie, I2).

### Le refus lui-meme — PASS-JOUE, trois mesures

1. **Le verrou s ouvre par le vrai chemin.** Avant d ouvrir la piece :
   `ablehnen` `disabled:true`, `title` « Bitte zuerst den Nachweis oeffnen »,
   indice ambre affiche. Apres le clic sur `⬇` : `disabled:false`, `title`
   vide, indice disparu. Le differentiel n209 tient sur une DEUXIEME ligne.
2. **Le motif est obligatoire, et il n est pas souffle.** Le dialogue ouvre un
   champ VIDE — `z. B. unleserlich, unvollstaendig …` n est qu un
   `placeholder` — marque `*`, et `Ablehnen` est `disabled:true`. Motif saisi
   -> `disabled:false`. C est la doctrine du n°27 correctement tenue.
3. **Le motif voyage avec la donnee.** La ligne devient
   `ABGELEHNT(P-TEST34 : Stundenzettel unleserlich, bitte neu einreichen)`,
   et le toast dit `Abgelehnt — Uploader informiert`.

### n210 — « Chaque etape TRACEE » ne tenait pas · famille (iii)

La spec exige « chaque etape tracee ET notifiee ». **Notifiee : oui**
(`lnNotify` -> `setMsgs`). **Tracee : non.**

Apres le refus, ecran `Verlauf` :

```
VERLAUF — WER HAT WAS GETAN (7)
« Jede Aktion des LN-Managements (Pruefung, ABLEHNUNG, Neu-Zuordnung, Loeschung). »
derniere entree : 17.8.2026, 03:05:28   <- mon refus, joue vers 03:5x, ABSENT
```

Peremption d affichage ECARTEE : remontage complet du composant (retour au
menu puis re-entree), toujours **(7)**.

**CAUSE.** Le module LN tient parole (`managementRepository.js:117` et `:140`
appellent `logEreignis` avec `ln_akzeptiert` / `ln_abgelehnt`). La table
hebdomadaire du legacy, non : ses QUATRE decisions changeaient le sort d un
Nachweis sans une ligne. `logEreignis` est pourtant importe dans ce fichier et
appele **19 fois** pour `einsatzsteuerung`, `planung`, `antraege` — et
**0 fois** entre les lignes 5400 et 5750. Le fait arrivait, la regle existait,
rien ne l appelait.

### BALAYAGE — les quatre portes de la meme piece

| decision | ce qu elle fait | action emise |
|---|---|---|
| `waErhalten` | marque « per WhatsApp erhalten » | `ln_erhalten` |
| `setStatus` | le `<select>` de statut | `ln_akzeptiert` / `ln_erhalten` / `ln_abgelehnt` |
| `pruefen` | `✓ geprueft` | `ln_akzeptiert` |
| `ablehnen` | le refus motive | `ln_abgelehnt` + `grund` |

**DECISION** : reprendre le vocabulaire du module (`ln_akzeptiert`,
`ln_abgelehnt`, `ln_erhalten`) plutot qu en inventer un. Motif : `verlaufMeta`
retombe sur l identifiant brut pour une action inconnue — un mot invente
rendrait le journal illisible pour l Administrateur a qui il est destine.

**DECISION** : la trace est best-effort et `catch`ee, mais dite en
`console.warn`. Motif : une panne de journal ne doit pas casser un refus — et
un candidat deja ecrit (TEST 32) montre qu une trace avalee en silence se
perd sans que personne le sache.

### Banc `n210-la-decision-ne-laissait-pas-de-trace.test.js` — 13 tests

UNIT : les quatre decisions journalisent ; le refus transporte SON motif ; le
`ref` designe le jour et non la semaine ; une panne du journal ne fait pas
echouer la decision.
KETTE — AVAL : chaque action emise a un libelle lisible dans `verlaufMeta`, et
une action inventee retomberait sur son identifiant (assertion qui justifie la
precedente). AMONT : le legacy n emet rien hors du vocabulaire commun, et le
module dont on a copie la convention journalise toujours ses deux decisions.

**ROUGE AVANT, contre `5c7cbbc`** :

```
AVANT | decisions qui journalisent: 0/4 | actions emises: 0
APRES | decisions qui journalisent: 4/4 | actions emises: 6
```

### ⚠ CE BANC A ATTRAPE UNE FAUTE DE MON PROPRE INSTRUMENT

Premiere version rouge sur `setStatus`. Cause : `App.jsx` contient **DEUX**
`setStatus` (l autre pour les `antraege`, l. 4959) et **DEUX** `pruefen`
(l. 6028). Mon extracteur prenait le premier venu et accusait un code juste.
C est **P6 retourne contre moi** — sur quel objet mon geste a-t-il atterri ?
Ancre desormais sur `waErhalten`, qui n existe que dans ce bloc.

Et une seconde fois le meme reflexe a servi : mon premier differentiel donnait
`AVANT = APRES`. Ce n etait pas le correctif qui manquait, c est que `HEAD`
contenait deja le travail (emporte par un tick parallele). **La lecture etait
fausse, pas le code** — refait contre la revision d avant.

### CANDIDAT ETABLI, NON CONVERTI — un motif que personne n a tape

`App.jsx:5543`, dans `setStatus` :

```js
if(st==="abgelehnt"&&!rec.motiv)rec.motiv="unleserlich / unvollständig";
```

Le dialogue `ablehnen` a ete corrige pour NE PLUS pre-remplir ce motif (« le
prompt proposait unleserlich / unvollstaendig PRE-REMPLI : valider sans lire
accusait le deposant d un defaut qu on n avait pas constate », faute n°27).
Mais la voie du `<select>` l ecrit encore d office. Un salarie peut donc lire
« ton LN est illisible » sans que personne l ait constate. **Meme faute que le
n°27, cinquieme porte.** A convertir au prochain tick — non fait ici pour
tenir la regle « un defaut par commit ».

### ✅ n°210 (moitié JOURNAL) — RE-MESURÉ, chunk `index-R_JRAGvh.js`

Service worker forcé, chunk vérifié contre `dist/assets/`. Mesuré **en
comptant les actes** (P12), pas en regardant un cas :

| | lignes `ln_*` dans `state:eventlog` |
|---|---|
| avant | **1** — `ln_zeitraum_akzeptiert · 01:05:28` |
| après UNE décision jouée à l'écran | **2** |

La ligne née du geste :

    ln_akzeptiert · 02:05:13 · akteur wilfried_r@yahoo.fr
    ref     28.12-03.01.27|0|2
    details {baustelle:"P-TEST22-JAHRESWECHSEL", wer:"T4-MA-STORNO",
             tag:…, quelle:"wochentabelle"}

La `ref` est la clé exacte du jour, le verbe est celui du module
(`ln_akzeptiert`), et `quelle:"wochentabelle"` **nomme le chemin** — c'est
précisément ce qui manquait pour distinguer une décision prise ici d'une
décision prise dans le module. Le geste a suivi la vraie porte : ouvrir la
pièce d'abord (n°209), puis décider.

**GROUND** : le Nachweis de `P-TEST22-JAHRESWECHSEL` Mi 30.12 passe de
`abgelehnt` à `geprüft`. C'est un objet P-* de ce programme
(`P-TEST33-LN-B.png`) et « accepté » est un état de fin légitime — noté pour
le nettoyage (I4).

**LA MOITIÉ QUI RESTE OUVERTE, et je ne la déguise pas** : `anzahlAblehnungen`
n'est toujours pas écrit par ce chemin. L'**escalade** au Teamleiter reste
donc inatteignable depuis la vue hebdomadaire — un Sakra peut y être refusé
autant de fois qu'on veut sans que le seuil ne se déclenche jamais. Le
journal est réparé ; le compteur ne l'est pas.

### ⚠ PRÉCISION SUR MA RE-MESURE DU n°210 — J'AI VÉRIFIÉ L'ÉCRITURE, PAS L'ARRIVÉE

J'ai écrit : « la table hebdomadaire écrit enfin au journal », avec le compte
`1 ligne avant → 2 après`. **La mesure était juste et incomplète.**

J'avais lu `state:eventlog` **directement, tous domaines confondus**. Or la
vue `Verlauf` du LN ne lit pas le journal entier : `verlaufListe(domaene)`
filtre sur `e.domaene === domaene`, et cette vue demande `"ln"`. Le module y
arrive parce qu'il **enveloppe** la lib — `managementRepository.js:54` injecte
`domaene:"ln"` — tandis que l'appel brut de la table hebdomadaire retombait
sur `"app"`.

**Donc la ligne était écrite, et invisible dans l'écran qui la promettait.**
C'est un manquement à P8 de ma part : j'ai prouvé un seul bout — la valeur
remise — et pas l'autre — la valeur que l'écran aval montre. Un `logEreignis`
réussi n'est pas une trace lisible.

**LA LEÇON, qui vaut au-delà du LN** : quand un journal est SEGMENTÉ par un
champ (`domaene`, `topic`, `kanal`), écrire ne suffit pas — il faut écrire
DANS LE SEGMENT QUE LE LECTEUR INTERROGE. Chercher l'enveloppe que le voisin
correct utilise (`managementRepository.logEreignis`) plutôt que la lib nue.

Corrigé par le tick concurrent (`a6bcc29`), vérifié par moi : `domaene:"ln"`
présent aux **2** points d'appel de `App.jsx`, suite `469 fichiers / 7407
tests` verte. Re-mesure à l'écran `Verlauf` ci-dessous.

### n210 — RE-MESURE EN PRODUCTION · **CLOS**, chunk `index-CyLbvtaf.js`

Suite `469/469 fichiers, 7407 tests`, EXIT=0. Deploy EXIT=0.

**Differentiel a l ecran, KW 53, ligne `Fr 01.01.27` :**

```
Verlauf AVANT l acte                      (7)
statut passe a « geprueft » par le <select>
Verlauf APRES                             (8)
   ✓ LN akzeptiert · P-TEST22-JAHRESWECHSEL
     wilfried_r@yahoo.fr · 17.8.2026, 04:14:33
```

Le libelle est LISIBLE (« LN akzeptiert », pas `ln_akzeptiert`) : le
vocabulaire commun tient. Bon chantier, bon acteur, bon horodatage.
Non-regression : les deux lignes de la table `Klassisch` rendent normalement,
le `<select>` et le bouton `⬇` repondent.

### ⚠ MA PREMIERE VERSION DE CE CORRECTIF ETAIT A MOITIE FAUSSE

Elle journalisait — en `domaene:"app"`. Or `verlaufListe(domaene)` filtre sur
`e.domaene === domaene` (`lib/verlauf.js:179`) et l ecran du LN demande `"ln"`.
Sonde du KV apres le premier deploiement, qui a tout dit :

```
ln_akzeptiert · domaene:"app" · ref "28.12-03.01.27|0|2" · 02:05:13
ln_erhalten   · domaene:"app" · ref "28.12-03.01.27|0|4" · 02:08:12
   -> ecrits, bon ref, bon libelle … et le compteur restait a (7)
```

Le module y arrivait parce qu il ENVELOPPE la lib
(`managementRepository.js:53` : `logEreignisLib({domaene:"ln", akteur:
"LN-Management", ...e})`) ; le legacy appelait la version BRUTE.

**LECON — LA TROISIEME FAMILLE PEUT EN CACHER UNE DEUXIEME.** J avais repare
un declencheur manquant (iii) et cree a sa place une valeur que personne ne
lit (ii). Un declencheur ne repare rien s il depose hors de portee du lecteur.
C est **P8** qui a paye : une charniere se prouve AUX DEUX BOUTS, et je n avais
prouve que l amont. Sans la sonde du KV, j aurais pu croire que le correctif
n avait pas ete deploye.

Deux assertions ajoutees, dont une qui lit le domaine DANS l enveloppe du
module au lieu de le recopier : si le module change de domaine, le legacy
casse au lieu de diverger en silence. Commit `a6bcc29`.

### P-* de ce tick (I4)

`P-TEST22-JAHRESWECHSEL` KW 53 : `Mi 30.12.26` laisse `geprueft` (tick
parallele), `Fr 01.01.27` laisse `geprueft · digital` — etait `FEHLT`.
Motif ecrit du refus joue : `P-TEST34 : Stundenzettel unleserlich, bitte neu
einreichen`.

### ✅ n°210 (domaine) — RE-MESURÉ À L'ÉCRAN, chunk `index-CyLbvtaf.js`

Cette fois j'ai mesuré **le bout que j'avais sauté** : non pas « la ligne
est-elle écrite ? » mais « l'écran qui la promet la montre-t-il ? ».

**LE DIFFÉRENTIEL, quatre lignes du même journal, une seule variable** :

| heure | action | `domaene` | dans l'écran `Verlauf` |
|---|---|---|---|
| 01:05:28 | `ln_zeitraum_akzeptiert` | `ln` | **oui** (voie module) |
| 02:05:13 | `ln_akzeptiert` | **`app`** | **non** ← ma re-mesure d'avant |
| 02:08:12 | `ln_erhalten` | **`app`** | **non** |
| 02:14:33 | `ln_akzeptiert` | **`ln`** | **oui** ← après le correctif |

Les deux dernières viennent de la **même vue**, sur la **même ligne**
(`28.12-03.01.27|0|4`), à six minutes d'intervalle : seul le `domaene` change.
Et l'écran l'a confirmé en direct — le compteur du bandeau est passé de
**(7)** à **(8)**, la nouvelle entrée en tête :

    ✓ LN akzeptiert · P-TEST22-JAHRESWECHSEL
      wilfried_r@yahoo.fr · 17.8.2026, 04:14:33

L'en-tête promet « Jede Aktion des LN-Managements (Prüfung, Ablehnung,
Neu-Zuordnung, Löschung) ». Elle la reçoit enfin de la table hebdomadaire
aussi — **et elle la montre**.

**LES DEUX LIGNES `app` RESTENT ORPHELINES**, et c'est voulu : ce sont des
faits réels, écrits avant le correctif ; les réétiqueter serait réécrire le
passé, ce que cette campagne refuse partout ailleurs (n°206). Elles sont
citées ici pour qu'on sache pourquoi le compte du journal brut (4) dépasse
celui de l'écran.

**CE QUI RESTE OUVERT AU n°210, inchangé** : `anzahlAblehnungen` n'est
toujours pas écrit par la vue hebdomadaire. L'**escalade** au Teamleiter
reste inatteignable depuis cet écran. Journal réparé — deux fois : écrit,
puis rendu visible. Compteur : non.

### ✅ n°211 — LE REFUS SE COMPTE, ET L'ESCALADE DEVIENT ATTEIGNABLE

C'est la part que j'avais laissée ouverte au n°210 en le disant : « le journal
est réparé ; le compteur ne l'est pas ». Elle est faite.

**LE DÉFAUT, rappelé** : la table hebdomadaire refusait sans jamais
incrémenter `anzahlAblehnungen`. Or le module escalade au Teamleiter à partir
du 2ᵉ refus (`LN_ESKALATION_SCHWELLE = 2`) et le motive dans ses propres
mots : « au-delà du seuil, ce n'est plus une affaire entre deux personnes —
la coordination doit reprendre la main ». Le seuil était donc **inatteignable
par le chemin que la Disposition a sous la main** : un Sakra pouvait y être
refusé dix fois sans que personne ne soit alerté. Famille (iii).

**LE CORRECTIF** : `lnAblehnungZaehlen(r, motiv)` compte, et au seuil envoie
la cloche au Teamleiter avec la forme EXACTE du module — `typ:"ln_eskalation"`,
`prioritaet:"kritisch"`, `id:"ln-eskalation:<clé>"`, titre
`LN {n}× abgelehnt — Eskalation`, `ziel:{view:"ln"}`. Câblé sur les **deux**
portes de refus de cette table : le bouton `ablehnen` et la liste déroulante.

**MON APPORT, ET CE QUE J'AI RETIRÉ.** J'avais écrit mon propre helper
(`lnRefusZaehlen` + `lnEskalieren`) quand un tick concurrent venait de livrer
`lnAblehnungZaehlen`, équivalent et déjà câblé. **J'ai supprimé le mien** :
livrer deux implémentations de la même règle dans le même fichier, c'est
précisément la maladie que ce défaut décrit. Je n'ai gardé que la nuance qui
manquait — le repli sur `r.sak` quand le déposant n'est pas nommé, motif que
`lnLog` utilise déjà trois lignes plus bas.

**DÉCISION ÉCRITE, et son motif** : j'ai gardé la notification du legacy
(`lnNotify` → `state:msgs`) plutôt que de router le refus vers
`lnManagementRepository.ablehnen`. Router serait la vraie cure
architecturale — un seul écrivain — mais cela remplacerait aussi la
notification que j'ai **mesurée fonctionnelle** au tick précédent : le message
parti **en turc** chez `T4-MA-STORNO`, motif libre gardé mot pour mot. On ne
casse pas un acquis vérifié pour une élégance non mesurée.

**LA DETTE RESTE NOMMÉE** : la vue hebdomadaire écrit toujours en parallèle du
repository. Trois défauts sont nés de là (n°208, n°210, n°211). La cure —
router ses écritures par le module et resynchroniser `lnState` depuis le `ln`
retourné — est un chantier à part entière, à instruire comme tel.

**LE BANC TOMBE SANS LE CORRECTIF** : `9 échecs / 5 passés`, `14/14` après.
Trois blocs : la règle du comptage et du seuil, les DEUX portes de refus, et
une KETTE qui vérifie que l'escalade parle à la coordination — pas au salarié.

---

## TEST 34 · clause « escalade apres plusieurs refus » — **DEFAUT n211**

### La mesure qui l etablit — DEUX refus, joues a l ecran

Ecran `Leistungsnachweise` > `Klassisch`, KW 53, `Mi 30.12.26`
(`28.12-03.01.27|0|2`), salarie `T4-MA-STORNO`.

```
refus 1  ->  motiv « P-TEST34 : Stundenzettel unleserlich, bitte neu einreichen »
refus 2  ->  motiv « P-TEST34 refus n2 : Seiten fehlen, bitte vollstaendig einreichen »
state:ln  ->  anzahlAblehnungen : ABSENT  (les DEUX fois)
```

Les deux motifs sont bien enregistres — donc les deux refus ont eu lieu par ce
chemin. Le compteur, lui, n a jamais ete ecrit. Le seuil vaut **2**
(`LN_ESKALATION_SCHWELLE`). L escalade Teamleiter etait donc hors d atteinte
depuis cet ecran, **quel que soit le nombre de refus**.

### CAUSE — famille (iii), un declencheur manquant

Le module fait tout juste, et il dit pourquoi :

> « Escalade : au-dela du seuil, ce n est plus une affaire entre deux
> personnes — la coordination doit reprendre la main. »
> (`managementRepository.js:181`)

`anzahl = (rec.anzahlAblehnungen || 0) + 1` -> ecrit dans le rec ->
`eskalation = anzahl >= LN_ESKALATION_SCHWELLE` -> notification
`dispo:teamleiter` en priorite `kritisch`.

La table hebdomadaire refusait sans jamais maintenir la condition. La regle
existe et elle est juste ; le fait arrive ; rien ne l appelle.

### BALAYAGE — les deux portes de refus

| porte | avant | apres |
|---|---|---|
| bouton `ablehnen` | ne comptait pas | compte + escalade au seuil |
| `<select>` -> `abgelehnt` | ne comptait pas | compte + escalade au seuil |

Le `<select>` ne compte QUE quand il refuse : passer un LN a `geprueft` ne
gonfle pas le compteur.

**DECISION** : le seuil est IMPORTE du module, jamais recopie. Motif : il est
decrit comme une decision d entreprise (`app_config`) — si elle change,
l ecran doit suivre au lieu de resister.

**DECISION** : meme destinataire, meme `typ`, meme `prioritaet` et surtout
meme cle `ln-eskalation:<key>` que le module. Motif : sans la meme cle de
deduplication, le Teamleiter recevrait DEUX alertes pour un seul Nachweis
selon l ecran emprunte.

### Banc `n211-le-refus-ne-se-comptait-pas.test.js` — 14 tests

UNIT : le seuil est un entier >= 2 ; un 1er refus compte 1 et n escalade pas ;
le compteur REPREND ou il en etait ; l escalade part AU seuil et ne redescend
jamais ; les deux portes ecrivent le champ ; le `<select>` ne compte que sur
refus ; une panne de notification ne fait pas echouer le refus.
KETTE — AMONT : le destinataire, le type et la priorite sont lus DANS le
module, pas recopies ; meme cle de deduplication. AVAL : le champ ecrit par le
legacy est celui que le module relit — et un refus par chaque ecran atteint le
seuil, ce qui est tout l interet d un compteur partage.

### ⚠ UN ROUGE QUI N EN ETAIT PAS

Suite `469 passed | 1 failed`. Le titre accusait
`design.kontrast-kopfzeile`. L erreur reelle : `Test timed out in 5000ms`
(5309 ms), avec `import 642 s` au compteur — machine saturee par un tick
concurrent. **Rejoue seul : 3/3, exit 0.** Puis suite entiere sur machine
calme : **470/470, 7421 tests, exit 0**.
Le `testTimeout` n a PAS ete touche : elargir la porte pour la franchir, c est
truquer la mesure, pas la reussir.

### ✅ n°211 — RE-MESURÉ EN PRODUCTION, chunk `index-D5a452Km.js`

Service worker forcé, chunk vérifié contre `dist/assets/`.

**L'ÉTAT D'AVANT ÉTAIT PARFAIT POUR MESURER** : deux refus avaient déjà été
joués sur `28.12-03.01.27|0|2` **avant** le déploiement — `st:"abgelehnt"`,
**aucun `anzahlAblehnungen`**, et **zéro** escalade en base. Le seuil de 2
avait donc été franchi deux fois sans que rien ne parte.

**LA CHAÎNE DU TEST 34, JOUÉE** :

| étape | mesure |
|---|---|
| `corrigé · re-soumis` | la carte du Sakra portait `✕ ABGELEHNT — P-TEST34 refus n2 : Seiten fehlen, bitte vollstaendig einreichen` ; re-dépôt par le chemin du composant → `st:"hochgeladen"` |
| `refusé` (post-correctif) | `anzahlAblehnungen: 2` — **le compteur existe enfin** |
| `escalade` | **1 notification**, `an:"dispo:teamleiter"`, `titel:"LN 2× abgelehnt — Eskalation"`, `prioritaet:"kritisch"`, texte `P-TEST22-JAHRESWECHSEL · T4-MA-STORNO — <motif>` |

Le différentiel est net : **avant**, deux refus et zéro escalade ; **après**,
le compteur monte et la coordination est alertée, avec la Baustelle, le nom du
Sakra et le motif — en langue du bureau, comme le module l'exige.

**RÉSERVE ÉCRITE, NON DÉGUISÉE** : j'ai mesuré l'escalade **dans le magasin**,
avec son adresse (`dispo:teamleiter`) et sa charge complète. Je n'ai **pas**
vérifié qu'elle s'affiche dans la cloche du Teamleiter — le sélecteur de
profil n'était pas atteignable dans l'état où l'écran se trouvait, et je
préfère l'écrire que forcer une navigation qui aurait brouillé la mesure.
C'est exactement le manquement que je viens de corriger au n°210 (écrire n'est
pas arriver) : **à faire au prochain tick, par `Profil wechseln` vers le
Teamleiter, puis retour (I3).**

**CE QUI RESTE DU TEST 34** : la seule clause encore non close est cette
vérification d'écran de l'escalade. Les autres — accepté, refusé avec motif,
corrigé, re-soumis, escalade côté données, et « chaque étape tracée » — sont
jouées.

### n211 — RE-MESURE EN PRODUCTION · **CLOS**, chunk `index-D5a452Km.js`

Suite `470/470 fichiers, 7421 tests`, EXIT=0. Deploy EXIT=0.

**La chaine complete du TEST 34, jouee d un bout a l autre a l ecran** sur
`P-TEST22-JAHRESWECHSEL` / `Mi 30.12.26` :

| geste | ecran | `anzahlAblehnungen` | escalade |
|---|---|---|---|
| re-soumis (`<select>` -> hochgeladen) | `HOCHGELADEN` | — | — |
| refus 1 « P-TEST34 A : erste Ablehnung nach Korrektur » | `ABGELEHNT(…)` | **1** | **aucune** |
| re-soumis | `HOCHGELADEN` | — | — |
| refus 2 « P-TEST34 B : zweite Ablehnung — Eskalation erwartet » | `ABGELEHNT(…)` | **2** | **partie** |

Un refus reste une affaire entre deux personnes ; le second fait monter
l affaire. C est exactement ce que le module avait ecrit.

**Aval prouve chez le DESTINATAIRE** — profil `Teamleiter` (change et
RESTAURE, I3), panneau de notifications :

```
➜ ALS NÄCHSTES
LN 2× abgelehnt — Eskalation        blockiert einen Vorgang
ZU ERLEDIGEN  1
LN 2× abgelehnt — Eskalation
P-TEST22-JAHRESWECHSEL · T4-MA-STORNO — P-TEST34 B : zweite Ablehnung … 
1 Min.                              ✓ Zur Kenntnis genommen
```

`typ: ln_eskalation` · `an: dispo:teamleiter` · `prioritaet: kritisch` ·
`id: ln-eskalation:28.12-03.01.27|0|2`. **UNE seule entree pour deux refus** :
la cle de deduplication tient. Et l app la classe d elle-meme « blockiert
einen Vorgang » — la coordination a bien repris la main.

### ⚠ MA SONDE CHERCHAIT AU MAUVAIS ENDROIT

Premiere lecture : `eskalations: []`. J allais conclure que l escalade n etait
pas partie. Mais ma sonde n avait JAMAIS rendu autre chose que du vide — donc
elle ne prouvait rien (P4). Verification des cles :

```
state:notifications  ABSENT
state:notifs         ABSENT
state:benachrichtigungen  ABSENT
```

Les trois inventees par moi. La vraie est **`state:notifv2`** (286 entrees).
**« Pas trouve » n est pas « absent »** — et une sonde qui n a jamais rien
rendu de non vide doit etre suspectee AVANT l application.

### P-* de ce tick (I4)

`P-TEST22-JAHRESWECHSEL` KW 53 `Mi 30.12.26` reste `abgelehnt` avec
`anzahlAblehnungen: 2` ; notification `ln-eskalation:28.12-03.01.27|0|2` dans
la boite du Teamleiter. `Fr 01.01.27` reste `geprueft · digital`.

---

## TEST 34 · ma RESERVE est LEVEE — et le radar, lui, ne savait rien

### 1. La reserve, retiree (I14)

J'avais ecrit, faute d'avoir pu atteindre le selecteur de profil :

> « Je n'ai **pas** verifie qu'elle s'affiche dans la cloche du Teamleiter […]
> a faire au prochain tick, par `Profil wechseln` vers le Teamleiter. »

**Fait, de mes propres yeux**, profil `Teamleiter` (choisi dans le selecteur,
sans mot de passe, restaure ensuite — I3). Panneau de notifications, verbatim :

```
➜ ALS NÄCHSTES
LN 2× abgelehnt — Eskalation        blockiert einen Vorgang
ZU ERLEDIGEN  1
LN 2× abgelehnt — Eskalation
P-TEST22-JAHRESWECHSEL · T4-MA-STORNO — P-TEST34 B : zweite Ablehnung … 
8 Min.        ✓ Zur Kenntnis genommen   Öffnen   ⏰ Erinnerung
```

Magasin, meme instant : **une seule** entree `ln-eskalation:28.12-03.01.27|0|2`
(`typ ln_eskalation` · `an dispo:teamleiter` · `prioritaet kritisch`) pour deux
refus — la cle de deduplication tient. `state:ln` : `st abgelehnt`,
`anzahlAblehnungen 2`. **Les deux bouts disent la meme chose (P8).**

### 2. Ce que la meme page m'a montre juste en dessous — **DEFAUT n°212**

Dans le cockpit du MEME Teamleiter, au meme moment :

```
🚨 ESKALATIONEN & RADAR (1)
🧾 1 Tankbeleg(e) fehlen
```

**Le panneau dont le metier est de porter les escalades n'en portait pas
une seule** — pendant que la cloche, elle, sonnait. Un Teamleiter qui fait
confiance a son radar passe a cote.

**CAUSE — FAMILLE (ii), une valeur que personne ne lit.**
`TeamleiterBereich.jsx:54` alimentait `eskalationen({ lnAbgelehnt2x })` avec
`lnManagementListe(week).filter(e => e.lnStatus === "abgelehnt")`. Deux
manquements dans une seule ligne :

1. **le compteur n'est jamais lu.** `anzahlAblehnungen` est ecrit (n°211),
   affiche par `LnManagementView` (badge « 2× — Eskalation »), expose par
   `lnManagementListe:184`… et ignore par le seul ecran qui en vit.
   **Le code se confesse dans son propre nom de parametre** : `lnAbgelehnt2x`
   dit « refuses DEUX FOIS » et recevait « tous les refuses ».
2. **la portee, deuxieme deguisement.** Meme compte, l'escalade serait restee
   invisible : le radar ne lisait que **la semaine affichee**. L'escalade
   vivait en KW 53, l'ecran montrait la KW 34.

**CE QUI N'EST PAS UN DEFAUT, et que je ne compte pas comme tel** : la phrase
« Läuft alles reibungslos? … keine Eskalation offen. » n'affirme rien — c'est
le `hint` statique, la liste des questions que le cockpit pose. Je l'avais
d'abord lue comme une affirmation contredite par les faits. Elle ne l'est pas.

**BALAYAGE DE FAMILLE** — `grep anzahlAblehnungen` sur tout `src/` :
`managementRepository:126` et `App.jsx:5538` l'ecrivent, `LnManagementView:339`
et `LnPruefPanel:32` le lisent, `management.js:184` l'expose, `demoData.js:118`
le seme en disant « déclenche le badge Eskalation ». **Un seul consommateur
manquait a l'appel : le radar.** `eskalationen()` n'a qu'un appelant, et
`GfCockpit` ne calcule pas d'escalade LN — rien d'autre a corriger.
`problemSchichten: week ? … : []` reste volontairement sur la semaine affichee
(decision S-075, ecrite dans le code) : je n'y touche pas.

**CORRECTIF** — une regle pure, `eskalierteLn(lnState, schwelle)` dans
`ln/management.js` : elle lit le magasin **entier** (`state:ln` porte toutes
les semaines) et applique **le seuil deja acte**, `LN_ESKALATION_SCHWELLE`,
passe en parametre pour laisser ce fichier libre de toute dependance au
repository (`managementRepository` importe deja `management` — l'inverse
serait un cycle). **Cloche et radar basculent desormais au meme refus.**

**DECISION, et son motif** : un redepot fait retomber `st` sur `hochgeladen`,
donc l'escalade s'eteint d'elle-meme. C'est juste — « Sakra nachfassen » n'a
plus d'objet des qu'il a redepose ; la balle est revenue au LN-Management.

**BANC** `koordination/__tests__/n212-die-eskalation-fehlte-im-radar.test.js`,
deux etages. **ROUGE AVANT : 11/13** sur `44499bd`. Les deux survivants sont
exactement ceux qui decrivent le monde d'AVANT — le seuil de la maison, et la
lecture d'alors gelee en place (`ancien` est vide, le radar reste muet). Ils
doivent survivre : c'est le defaut lui-meme, mis sous verre.

L'etage KETTE croise la frontiere dans les deux sens : `ln/management` →
`koordination/logic` (le magasin devient une ligne rouge `schwere: "rot"`,
`ziel: "ln"`), et en sens inverse la lecture que faisait le cockpit
(`lnManagementListe` sur la semaine affichee) est gelee comme temoin. Un test
balaie 0→4 refus et exige que **cloche et radar basculent au meme refus** :
si un jour l'un des deux change de seuil, il tombe.

Aucune chaine i18n nouvelle : le libelle
`« N LN abgelehnt — Eskalation (Sakra nachfassen) »` existait deja (I6).

Lint EXIT=0. Suite **`471 fichiers, 7434 tests`, VITEST_EXIT=0** (lu dans le
fichier, pas dans la notification).

### 3. RE-MESURE EN PRODUCTION — chunk `index-BjiI0ydJ.js`

`DEPLOY_EXIT=0`, version `81bb9cbe`. SW force (`getRegistrations()` →
`update()` → `location.reload()`), chunk verifie identique a `dist/assets/`.
Profil `Teamleiter`, meme ecran, meme heure :

```
AVANT   🚨 ESKALATIONEN & RADAR (1)
        🧾 1 Tankbeleg(e) fehlen

APRES   🚨 ESKALATIONEN & RADAR (2)
        ✅ 1 LN abgelehnt — Eskalation (Sakra nachfassen)   [Öffnen]
        🧾 1 Tankbeleg(e) fehlen                            [Öffnen]
```

Correctif **derive** : aucun objet neuf n'a ete necessaire, le refus deja
stocke se met a obeir seul. L'escalade passe **devant** le Tankbeleg — rouge
avant orange — et **la ligne du Tankbeleg est intacte** : le LN s'ajoute, il
ne remplace rien (non-regression a l'ecran). Console : aucune erreur.
Profil rendu a `Administrator` (I3).

### 4. TEST 34 — **CLOS · PASS-JOUE**, 5 clauses sur 5

| clause | verdict | preuve a l'ecran |
|---|---|---|
| accepte | PASS-JOUE | Zeitraum accepte, `ln_zeitraum_akzeptiert` au journal |
| refuse avec motif | PASS-JOUE | motif obligatoire (n°203), notification **dans la langue du destinataire**, motif libre garde mot pour mot |
| corrige · re-soumis | PASS-JOUE | redepot par `File`+`DataTransfer`, statut `HOCHGELADEN` |
| escalade | PASS-JOUE | 2e refus → `anzahlAblehnungen: 2` → cloche `kritisch` chez le Teamleiter **et** ligne rouge dans son radar |
| chaque etape tracee | PASS-JOUE | journal `domaene:"ln"` visible (n°210), compteur `(7)`→`(8)` |

**Defauts nes de ce TEST : n°209, n°210, n°211, n°212** — quatre, tous
converts, deployes et re-mesures a l'ecran.

### 5. ETABLI, NON CONVERTI — **candidat n°213**

L'escalade arrive, mais **elle ne dit pas OU**. Mesure a l'ecran : clic sur
`Öffnen` de la ligne rouge → l'ecran `Leistungsnachweise` s'ouvre **sur la
KW 34 affichee**, alors que le cas est en **KW 53**. Meme chose cote cloche :
la notification porte `ziel: { view: "ln" }` — sans `lnKey`.

Or la maison a DEJA le mecanisme et l'a deja nomme (`App.jsx:1373`) :

> S-082 : « ouvre PRECISEMENT le LN » — l'ecran seul laissait le manager
> chercher sa ligne dans une liste de la semaine.

Et la cle est **deja dans l'identifiant de la notification** :
`ln-eskalation:28.12-03.01.27|0|2`. Personne ne la transporte jusqu'au `ziel`.
Meme famille que le n°205 : la cible nomme un ecran, pas la ligne.
**A convertir au prochain tick.**

---

## TEST 35 — VORLAGE-NACHWEIS · **CLOS**, 4 clauses sur 4

### CLAUSE « storniert … erscheint hier nie » · **PASS-JOUE**

Le tick du 17.08 avait ecrit noir sur blanc que cette clause n etait PAS
prouvee : « `P-TEST17-STORNO` est un NOM que j ai donne, pas un ETAT mesure ».
Elle l est maintenant — **sans rien detruire**, parce que la matiere existait
deja : deux Schichten JUMELLES, dont une seule est barree.

**AMONT — `Wochenplan`, KW 34, lu a l ecran :**

```
19 MI  P-TEST17-STORNO  STORNIERT  07:00-15:00  T4-MA-STORNO 100 SI · T14-MA-B 100 SI
20 DO  P-TEST17-STORNO             07:00-15:00  T4-MA-STORNO 100 SI · T14-MA-B 100 SI
```

Meme chantier, memes horaires, memes personnes, meme code. Une seule variable
change entre les deux jours : `STORNIERT`. C est le differentiel que je
comptais fabriquer — il etait deja la (P5 sans destruction, H2 respecte).

**AVAL — `Lohn (automatisch)` > `Nachweis`, `T4-MA-STORNO`, Aout 2026 :**

```
TAG DATUM   ALS     VON    BIS    PAUSE STD.  BAUSTELLE
Do  20.08.  100 SI  07:00  15:00  0,5   7,5   P-TEST17-STORNO
colonne 100 SI : 7,5      Ges. Lohn Stunden : 7,5 Std.
Grundlohn 7,5 x 15,00 € = 112,50 € · 100-SI 7,5 x 7,00 € = 52,50 € · 165,00 €
```

**UNE seule ligne, et l arithmetique separe les deux hypotheses** : si le jour
storniert comptait, tout doublerait — 15 h, 225,00 € + 105,00 € = 330,00 €.
Le 19 n est pas seulement invisible : il ne pese RIEN. Charniere prouvee aux
deux bouts (P8).

### CLAUSE « creation · modification » · **PASS-JOUE — c est une DECISION, pas un trou**

Aucun `VorlageSetzen` n existe pour le Nachweis. Le seul du code est
`urlaubVorlageSetzen` — l app sait donc parfaitement rendre un gabarit
remplacable quand elle le veut (`VerwaltungBereich.jsx:686` : bouton
`📤 Vorlage hochladen`, avec QUI et QUAND). Elle ne l a pas fait ici.

Le Wortlaut dit pourquoi, verbatim :

> « (65) LE NOUVEAU TEMPLATE DE LOHN REMPLACE COMPLETEMENT L ANCIEN.
> […] la `Vorlage_Nachweis_leer.pdf` […] est **LE gabarit** du Lohn par
> Mitarbeiter — le PDF telecharge […] sort sur CE template, l ancien gabarit
> ne doit plus servir pour ces documents. »

et, mot pour mot de Wilfrid (l. 471) :

> « voici le template leer que l applicaton doit pouvoir calculer et remplir
> pour chaque mitarbeiter..donc le system doit comprendre en profondeur
> comment remplir letemplate »

Il demande de le REMPLIR. Jamais d en offrir l edition. « LE gabarit » —
singulier, definitif.

Verifie sur disque : `docs/vorlagen/Vorlage_Nachweis_leer.pdf` archive,
`docs/VORLAGE-NACHWEIS.md` le decode cellule par cellule, et
`nachweisPdf.js:4` declare reproduire ce fichier — les cellules venant de
`nachweisVorlageDaten` (pur), « jamais un ... » en dur.

- **creation** : faite une fois, archivee, decodee. C est celle que le
  Wortlaut demandait.
- **modification** : le remplacement a EU LIEU (§65), et l ancien gabarit ne
  sert plus. Modification au niveau du produit, pas de l utilisateur.
- **surface d edition utilisateur** : absente, et c est conforme.

**DECISION** : PASS plutot que reserve. Motif : une fonction que le Wortlaut
ne demande pas et que l app sait faire ailleurs n est pas un manque — c est un
choix, et il est tenu.

### VERDICT TEST 35 — 4/4

1. ne se substitue jamais aux donnees reelles — PASS-JOUE (le gabarit calcule,
   les cases vides disent `—` et non `0`, pas de PDF sans donnees)
2. reutilisation — PASS-JOUE (3 salaries x 2 mois, rien ne traverse)
3. storniert n apparait jamais — PASS-JOUE (differentiel naturel + arithmetique)
4. creation / modification — PASS-JOUE (decision du Wortlaut, tenue)

---

## TEST 36 — KRANK · **OUVERT**, 4 clauses sur 5 jouees

Spec verbatim (`TEST-ULTIME-COMPLET.md:679`) : « Declare un arret maladie.
Teste : la saisie · l AU fournie plus tard · le chevauchement avec un conge
pose · l effet sur plan, Lohn, Nachweis · la notification. »

Joue sur `T14-MA-B` (compte de test, jamais un vrai salarie — I2), Krank
**25.08 → 27.08.26**, choisi pour tomber EN PLEIN dans son Urlaub deja pose
(24.08 → 28.08). Un seul geste couvre donc la saisie ET le chevauchement.

### CLAUSE « la saisie » · **PASS-JOUE**

Ecran `Antrage` > `☎ Abwesenheit erfassen` : Mitarbeiter, type
(`🤒 Krankmeldung (AU)` / `🏖 Urlaub / Abwesenheit`), von, bis, note.
Retour de l app : `Erfasst — gilt sofort und flieszt in die Planung ein`.
Journal : `antrag_telefonisch` · `domaene:antraege` · ref complet
`{antragId, name:T14-MA-B, typ:krank, von:2026-08-25, bis:2026-08-27}`.

### CLAUSE « chevauchement avec un conge pose » · **PASS-JOUE** — la plus belle du tick

L app ne se contente pas de detecter : elle COMPTE juste, SUBSTITUE, et NOMME
la substitution.

```
⚠ 3 Urlaubstag(e) fallen in eine Krankmeldung — Urlaubskonto prüfen
```

3 — exactement 25, 26, 27. Et au Nachweis (`Lohn (automatisch)` > `Nachweis`,
`T14-MA-B`, Aout 2026) :

```
Mo  24.08.  Urlaub                8   Urlaub
Di  25.08.  Krank STATT URLAUB    8   Krank
Mi  26.08.  Krank STATT URLAUB    8   Krank
Do  27.08.  Krank STATT URLAUB    8   Krank
Fr  28.08.  Urlaub                8   Urlaub

colonnes :  KRANK 24  ·  URLAUB 16
```

**L ARITHMETIQUE FERME LA QUESTION** : 24 + 16 = 40 h, soit EXACTEMENT le
total d avant la maladie (5 jours d Urlaub x 8). Un jour ne compte jamais deux
fois. Si le systeme empilait, on lirait URLAUB 40 **et** KRANK 24 = 64 h.

Et le libelle porte sa raison en clair — `Krank STATT URLAUB` — au lieu de
remplacer en silence. Le salarie peut voir POURQUOI son jour a change de
nature.

### CLAUSE « la notification » · **PASS-JOUE** — aux deux services concernes

```
an: dispo:verwaltung · typ: krank_im_urlaub · « Krank im genehmigten Urlaub — Urlaubskonto prüfen »
an: dispo:lohn       · typ: krank_im_urlaub · « … »
```

Verwaltung tient le compte de conges, Lohn paie : les deux qui doivent savoir,
et personne d autre. Pas au salarie — c est lui qui a declare.

### CLAUSE « l AU fournie plus tard » · **PARTIELLEMENT JOUE**

Differentiel a l ecran `Abwesenheiten`, avant -> apres :

```
KRANKMELDUNG OHNE AU-BESCHEINIGUNG   (1) -> (2)   🤒 T14-MA-B · 25.08–27.08 · 0 Tage ohne AU
KRANK (BESTÄTIGT)                    (1) -> (2)   T14-MA-B · telefonisch erfasst · kommend
```

Le Krank vaut IMMEDIATEMENT (`BESTÄTIGT`) tout en etant liste comme sans
justificatif. La doctrine est ecrite a l ecran, et elle est juste :

> « Die Krankmeldung gilt — die AU darf nachgereicht werden. Nichts wird
> blockiert und nichts einbehalten; erinnert wird nach 3, 7 und 14 Tagen.
> Diese Liste zeigt AUCH vergangene Zeitraume: ein Vorgang ohne Beleg
> verschwindet nicht, weil das Datum vorbei ist. »

**CE QUI RESTE** : je n ai PAS depose d AU. Tant que le fichier n a pas ete
fourni et la liste re-comptee (2 -> 1), la clause n est pas close. Le depot de
fichier est faisable (prouve au TEST 33), c est le temps qui a manque.

### CLAUSE « l effet sur plan, Lohn, Nachweis » · **NACHWEIS OUI, PLAN NON MESURE**

Nachweis : prouve ci-dessus. **Plan : NON MESURE** — `T14-MA-B` n a aucune
Schicht sur 25–27.08, donc il n y avait rien a observer sur ces jours. Pour le
mesurer il faut un Krank qui COUVRE une Schicht planifiee, et verifier qu elle
est liberee ou signalee.

### CANDIDAT NON ETABLI — « 0 Tage ohne AU »

Les DEUX entrees affichent `0 Tage ohne AU`, y compris `T14-MA-C` dont le
Krank a commence le 17.08 (aujourd hui). Pour `T14-MA-B` (debut 25.08, futur)
zero est juste. Pour `T14-MA-C`, jour 1 = 0 est defendable. Deux lectures
tiennent : le compteur part du lendemain, ou il ne compte pas du tout.
**NON ETABLI** — a instruire en differentiel sur un Krank commence il y a
plusieurs jours, pas a nommer aujourd hui (P4).

### P-* de ce tick (I4)

**Krankmeldung `T14-MA-B` 25.08 → 27.08.26** (`antragId: ffvrtwz`), + ses deux
notifications `krank_im_urlaub` vers `dispo:verwaltung` et `dispo:lohn`.

### ⚠ RECTIFICATIF — mon commit a emporte le travail d un voisin

`a8fbf0f`, cense ne porter que le verdict du TEST 36, contient aussi :

```
src/modules/koordination/components/TeamleiterBereich.jsx          |  9 +-
src/modules/koordination/__tests__/n212-...-radar.test.js          | 194 +
src/modules/ln/management.js                                       |  38 +
```

C est le **n212 d un tick parallele**, en cours d ecriture dans l arbre quand
j ai fait `git add -A`. Verifie apres coup : le banc passe **13/13**, donc je
n ai PAS depose de rouge — mais le message de commit ment sur son contenu, et
un registre qui ment ne sert plus a rien (I14).

**PAS de revert** : annuler detruirait le travail du voisin. Le fait est ecrit
ici et dans son propre commit, ou il reste tracable.

**REGLE, deuxieme fois qu elle se paie** : tant qu un tick parallele tourne,
`git add` prend des CHEMINS EXPLICITES. Jamais `-A`. La commodite d un
raccourci ne vaut pas la lisibilite du registre.

---

## TEST 36 · clause « l AU fournie plus tard » — **n213 ETABLI**

### La promesse, verbatim a l ecran `Abwesenheiten`

> « Die Krankmeldung gilt — die AU darf **nachgereicht** werden. Nichts wird
> blockiert und nichts einbehalten; **erinnert wird nach 3, 7 und 14 Tagen**.
> Diese Liste zeigt AUCH vergangene Zeitraume: ein Vorgang ohne Beleg
> verschwindet nicht, weil das Datum vorbei ist. »

L app relance donc a 3, 7 et 14 jours (`AU_MAHN_STUFEN`), garde l entree pour
toujours, et escalade vers `verwaltung` + `lohn`
(`AU_ESKALATION_EMPFAENGER`).

### LA MESURE — il n existe aucune porte pour y repondre

**Balayage exhaustif, pas un fichier :** `type="file"` sur tout `src/**` hors
bancs -> **32 portes**. Une seule touche l AU :

```
App.jsx:9240  <label>AU-Bescheinigung (Foto oder PDF)</label>
App.jsx:9242  <input type="file" …>
```

… et elle est DANS le formulaire de declaration INITIALE du salarie — un
formulaire qui CREE une Krankmeldung, il n en complete jamais une existante.

**Cote Disposition** (`Antrage`, `App.jsx:5053`) : l AU se TELECHARGE
seulement (`a.fileId && openAU(a)`). Aucun televersement.

**Et la porte pourrait exister sans `input file` (P4)** — verifie : les seules
ecritures de `fileId` sur un Antrag apres sa creation sont des SUPPRESSIONS
(`App.jsx:5772` et `:5787`, `fileId:null` a la liberation). Rien, nulle part,
ne POSE un fichier sur une Krankmeldung deja enregistree.

**Ecran `Abwesenheiten` (`AbwesenheitenView.jsx:182-188`)** : chaque entree
affiche le nom, les dates, le nombre de jours sans AU et le palier de relance
— **et aucune action**.

### n213 — CAUSE, famille (iii) : la promesse sans porte

Ce n est pas « une porte de trop » (il n y en a aucune), ni « une valeur que
personne ne lit » (la valeur ne peut jamais etre ecrite). Le fait — l AU
apportee le lendemain, en papier au bureau — n a aucun moyen d entrer dans
l app. La relance part a 3, 7 puis 14 jours et **personne ne peut jamais y
repondre** : la liste ne peut que grandir.

**C est la forme exacte du n205** (« la demande d explication n avait pas de
porte »), sur un autre domaine. Troisieme occurrence de ce motif dans la
campagne.

### CORRECTIF CONCU (a poser au prochain tick)

Site : `AbwesenheitenView.jsx`, section `KRANKMELDUNG OHNE AU-BESCHEINIGUNG`,
la ou l app compte deja les jours et affiche le palier de relance. C est la
que l utilisateur constate le manque ; c est la que doit etre la porte.

Convention a reprendre — celle de l app, pas une inventee :
`prepFile(file)` -> `saveFile(id, f)` (`src/lib/files.js`), puis pose de
`{fileId, fname}` sur l Antrag, exactement comme `urlaubVorlageSetzen`
enregistre QUI et QUAND (`VerwaltungBereich.jsx:626`).

**DECISION** : la porte va cote Disposition, pas seulement cote salarie.
Motif : le Wortlaut dit que l AU peut etre nachgereicht sans dire par qui, et
une AU arrive souvent en papier au bureau — une porte reservee au salarie
laisserait ce cas sans issue. Le salarie garde la sienne.

**NON POSE CE TICK** : la fenetre se remplissait et `App.jsx` est partage avec
un tick parallele. Une edition a moitie ecrite sur un fichier partage est pire
que pas d edition — le defaut est ETABLI, le correctif est concu, il se pose
au prochain reveil.

### TEST 36 · clause « l effet sur le PLAN » — **MESUREE, et ma premiere lecture etait fausse**

Krank pose sur `T4-MA-STORNO` le **20.08**, le jour exact de sa Schicht
(`P-TEST17-STORNO`, 07:00–15:00, KW 34). Saisie acceptee :
`Erfasst — gilt sofort und flieszt in die Planung ein`. **Aucun avertissement
d impact a la saisie**, alors que ce Krank tombe sur une Schicht planifiee.

Au `Wochenplan`, jour 20, j ai lu ceci :

```
T4-MA-STORNO  ->  bst-nm-orange
T14-MA-B      ->  bst-nm-gruen     (meme Schicht, meme jour, pas malade)
```

J allais ecrire « le plan marque l absent ». **Deux choses m ont retenu.**

1. `App.jsx:3513` donne le sens de la classe, et ce n est pas l absence :
   `gruen = bestätigt` · `orange = unsicher / neu zu bestätigen` ·
   `rot = nicht bestätigt`. C est la couleur de la BESTÄTIGUNG.
2. Je n avais pas mesure sa couleur AVANT. J ai donc retourne la condition
   (P5) : `→ stornieren` sur mon propre Krank
   (`Antrag storniert — Tage zurückgebucht`), puis re-lecture :

```
T4-MA-STORNO  ->  bst-nm-orange     <- INCHANGE, sans Krank
T14-MA-B      ->  bst-nm-gruen
```

**L orange etait la avant.** Il ne doit rien a la maladie. Ma correlation
etait une coincidence : ce salarie n avait simplement jamais confirme.

**CE QUI EST DONC ETABLI** : sur le plan de la semaine, un salarie deja
affecte qui tombe malade n affiche **aucune marque** — ni classe, ni `title`,
ni chip. Le differentiel est propre : meme jour, meme Schicht, avec et sans
Krank, aucune difference.

**CE QUI N EST PAS ETABLI** : que ce soit un defaut. L app promet
« Abwesende erscheinen nicht im Planungs-Vorschlag, werden **bei der
Zuweisung** markiert ». Deux lectures tiennent : « au moment d affecter »
(alors la promesse est tenue et mon test visait a cote) ou « sur
l affectation existante » (alors c est un manque). **Separateur a jouer** :
affecter un salarie DEJA malade a un nouveau creneau et voir si une marque
apparait.

### CANDIDAT ETABLI PAR LE CODE, PAS ENCORE MESURE — l impact calcule que personne ne voit

`App.jsx:5040` calcule `abwesenheitsImpakt(...)` et rend un panneau
`⚠ Auswirkungen` avec des `vorschlaege` — mais UNIQUEMENT sur une carte
d Antrag au statut `eingereicht` ou `in_pruefung` :

```js
(a.typ==="urlaub"||a.typ==="krank") && (st==="eingereicht"||st==="in_pruefung")
```

Or une saisie telephonique par un role qui `darfEntscheiden` part directement
en `genehmigt` (`App.jsx:4925`) — elle **saute** ces deux etats. L impact est
donc calcule et jamais affiche, exactement pour le cas ou la Disposition agit
vite. Forme du n210 (une valeur que personne ne lit). **A MESURER avant de
nommer** : saisir un Krank par un role qui ne decide pas, verifier que le
panneau apparait, puis comparer.

### ⚠ TROISIEME FOIS — une ressemblance a failli devenir un verdict

n200 (des boutons lus comme des donnees), le nom `P-TEST17-STORNO`, deux
salaries partageant une ligne — et maintenant une couleur preexistante. Le
reflexe qui a paye les trois fois : **chercher le tiers-temoin ou retourner la
condition AVANT d ecrire**.

### Terrain rendu

Le Krank `T4-MA-STORNO` 20.08 a ete STORNIERT — le sol est rendu plus propre
que trouve, un P-* de moins. Restent ceux du tick precedent.

---

## TEST 36 · **n213 CONVERTI** — la relance a enfin une porte

### 1. LE DEFAUT, MESURE A L ECRAN (et pas seulement par balayage de code)

Le tick precedent l avait etabli en lisant le code — les 32 `type="file"` de
tout `src/**`, dont une seule nomme l AU et vit dans le formulaire de
CREATION. Je l ai joue **a l ecran, en production**, profil `Administrator`,
vue `Abwesenheiten` :

```
📎 KRANKMELDUNG OHNE AU-BESCHEINIGUNG (3)
   « … die AU darf nachgereicht werden … erinnert wird nach 3, 7 und 14 Tagen »
   🤒 T14-MA-C      · 17.08.26 – 21.08.26 · 0 Tage ohne AU
   🤒 T14-MA-B      · 25.08.26 – 27.08.26 · 0 Tage ohne AU
   🤒 T4-MA-STORNO  · 20.08.26 – 20.08.26 · 0 Tage ohne AU
```

Et dans le DOM de cette section, compte fait :

```
lignes 3 · boutons 0 · input[type=file] 0 · label 0
```

**Trois dossiers reclames, zero moyen de repondre.** L app promet un
rattrapage, relance a 3, 7 puis 14 jours, escalade vers `verwaltung` et
`lohn` — et n offre aucune porte. La liste ne pouvait que grandir.

### 2. CAUSE — famille (iii), sous sa forme la plus couteuse

Ce n est ni un declencheur qui rate sa cible (n210), ni un seuil que personne
ne compte (n211) : c est **un fait du monde qui n a aucune entree**. L AU
apportee le lendemain, en papier au bureau, ne peut pas rentrer dans l app.
Troisieme occurrence du motif du n205.

**BALAYAGE DE FAMILLE** — verifie avant d ecrire, et il ferme la porte a
l illusion « elle existe peut-etre ailleurs » (P4) : les seules ecritures de
`fileId` sur un Antrag APRES sa creation sont des SUPPRESSIONS
(`App.jsx:5772` et `:5787`, `fileId:null` a la liberation du stockage).
Rien, nulle part, ne POSE un fichier sur une Krankmeldung enregistree.

### 3. CORRECTIF — la regle dans le module, la porte sur l ecran du manque

`abwesenheit/logic.js` gagne deux fonctions pures :
`auNachreichenFehler(antrag,{fileId})` et `mitAuNachgereicht(...)`. Elles
vivent la ou vivent deja les etages de relance : **decider si un dossier peut
recevoir sa piece est une regle metier**, pas un detail d ecran.

La porte se pose dans `AbwesenheitenView`, section
`KRANKMELDUNG OHNE AU-BESCHEINIGUNG` — la ou l app compte deja les jours et
affiche le palier. Convention reprise **telle quelle** de la declaration
initiale (`App.jsx` `submit`) : `prepFile` → `saveFile(uid())` →
`{fileId, fname}`. Rien d invente.

**Trois regles de la maison respectees, chacune payee par un defaut anterieur :**

| regle | origine | ce qu elle impose ici |
|---|---|---|
| l ecrivain unique | `App.jsx:706` | `state:antraege` n a pas de repository : on passe par `setAntraege`, son SEUL ecrivain |
| le verdict avant l effet | **n119** | `const ok = await setAntraege(...)` — ni trace ni message de succes avant de savoir que l ecriture a tenu |
| aucun acte sans trace, dans SON domaine | **n158 + n210** | `logEreignis({domaene:"antraege", aktion:"au_nachgereicht", dateien:[fileId]})` |

**DECISIONS, avec leur motif :**

1. **La porte est cote bureau, et le salarie garde la sienne.** Le Wortlaut
   dit que l AU peut etre nachgereicht sans dire par qui ; une AU arrive
   souvent en papier au guichet. Reserver la porte au salarie laisserait ce
   cas sans issue.
2. **Aucun verrou de role supplementaire.** L ecran est deja tenu par le
   droit de l ouvrir, et l acte porte le nom de son auteur
   (`auNachgereicht: {am, von}`). Inventer un droit que le Wortlaut ne donne
   pas serait une regle de mon cru.
3. **On n exige pas `genehmigt`.** Une AU apportee avant la decision reste
   une AU ; la refuser obligerait le bureau a attendre pour classer un papier
   qu il a deja en main. La LISTE des relances, elle, ne montre toujours que
   les `genehmigt` — c est elle qui choisit qui on reclame.
4. **On n ecrase jamais une AU existante.** Un justificatif deja depose est
   un fait acquis, pas un brouillon.

**BANC** `abwesenheit/__tests__/n213-die-mahnung-ohne-tuer.test.js`, deux
etages, 14 tests. **ROUGE AVANT : 13/14** sur `e8f323e`. L unique survivant
est celui qui decrit le monde d AVANT — « le dossier est reclame, avec son
etage » — et il doit survivre : c est la relance elle-meme, qui reste juste.

L etage KETTE croise dans les deux sens : la regle eteint `krankOhneAU` (et
ELLE SEULE — le dossier voisin reste reclame), l ecran importe la regle du
module au lieu d en recopier une, et le monolithe fournit l ecrivain. Le
voisin aval etant `App.jsx`, il est lu en SOURCE commentaires retires et
mesure par STRUCTURE (I11).

**i18n (I6)** : 7 chaines VRAIMENT nouvelles — comptees a zero dans
`i18n.auto.js` avant d ecrire — livrees en fr/en/tr/pl/ro. Une huitieme a ete
EVITEE : « Wird gespeichert … » existait deja sous « Wird hochgeladen … », et
la reutiliser vaut mieux que traduire un doublon.

Lint EXIT=0. Suite **`472 fichiers, 7448 tests`, VITEST_EXIT=0** (lu dans le
fichier, jamais dans la notification).

### 4. RE-MESURE EN PRODUCTION — chunk `index-CqJ-KXCp.js`

`DEPLOY_EXIT=0`, version `728db469`. SW force puis rechargement, chunk verifie
identique a `dist/assets/`. Profil `Administrator`, meme ecran :

```
AVANT   lignes 3 · boutons 0 · input[type=file] 0 · label 0
APRES   lignes 3 · input[type=file] 3 · labels ["📎 AU nachreichen" ×3]
```

**Puis la porte a ete FRANCHIE**, par le chemin reel — un `File` pose dans un
`DataTransfer`, `input.files`, evenement `change` : c est le handler du
composant qui s execute, pas un raccourci.

```
KRANKMELDUNG OHNE AU-BESCHEINIGUNG (3)  ->  (2)
reste : T14-MA-B · T4-MA-STORNO
```

**LES DEUX BOUTS (P8).** Magasin `state:antraege`, Antrag `qgiao7b` :

```
name T14-MA-C · status genehmigt
fileId "nd909f5" · fname "P-TEST36-AU.png"
auNachgereicht { am: 2026-08-17T03:06:43.500Z, von: "Administrator" }
```

Et la trace, **VISIBLE A L ECRAN** `Verlauf` — pas seulement ecrite (n210) —
en tete de liste, sous son propre domaine :

```
📨 Anträge · au nachgereicht · 17.08.2026, 05:06
👤 wilfried_r@yahoo.fr · Administrator
ohne AU → AU vorhanden          📎 1
antragId: qgiao7b · name: T14-MA-C · von: 2026-08-17 · bis: 2026-08-21 · tageOhneAu: 0
```

**Non-regression a l ecran** : les deux autres dossiers restent reclames, et
les tableaux `URLAUB (GENEHMIGT)` et `KRANK (BESTÄTIGT)` sont inchanges. La
porte n eteint QUE le dossier qu on lui donne.

**UNE PRECISION QUE JE NE MAQUILLE PAS** : j ai passe `akteur:"Administrator"`
et le journal a inscrit `akteur: wilfried_r@yahoo.fr · rolle: Administrator`.
Ce n est pas une perte — c est le **n159** qui fait son travail (« wer ist
nicht was ») : un role passe par l appelant ne remplace pas la personne, il
rejoint sa vraie colonne. Le stempel `auNachgereicht.von`, lui, garde le role
tel que l ecran le connait.

**NON CAPTURE** : le toast de confirmation. Je l ai cherche 4 s apres le
geste, il avait deja disparu — c est le piege documente (le saisir dans la
MEME evaluation que le clic). L effet, lui, est prouve par le compteur, le
magasin et le journal ; je prefere l ecrire que de le deduire.

### 5. TEST 36 — **PAS ENCORE CLOS** : 4 clauses fermees, une demi-clause ouverte

**JE RETIRE MA PROPRE PHRASE (I14).** J avais ecrit ici « CLOS · PASS-JOUE, 5
clauses sur 5 », avec « l effet sur plan, Lohn, Nachweis : PASS-JOUE ». C est
faux, et je l ai su en lisant `63b0626` **apres** avoir ecrit : un tick voisin
venait de mesurer que sur le plan de la semaine, un salarie deja affecte qui
tombe malade **n affiche aucune marque** — et il a explicitement ecrit que
**ce n est PAS etabli comme un defaut**, parce que la promesse de l app
(« Abwesende … werden **bei der Zuweisung** markiert ») se lit de deux
facons. Ecrire PASS-JOUE la-dessus, c est trancher une question ouverte en la
declarant gagnee.

| clause | verdict |
|---|---|
| la saisie | **PASS-JOUE** — `antrag_telefonisch`, ref complet |
| l AU fournie plus tard | **PASS-JOUE** — n213 converti, porte franchie a l ecran |
| le chevauchement avec un conge pose | **PASS-JOUE** — `Krank STATT URLAUB`, 24 + 16 = 40 h |
| la notification | **PASS-JOUE** — aux deux services concernes |
| l effet sur **Lohn / Nachweis** | **PASS-JOUE** |
| l effet sur le **PLAN** | **OUVERT** — separateur non joue |

**Defaut ne de ce TEST : n°213**, converti, deploye, re-mesure.

**LE SEPARATEUR QUI RESTE, ET POURQUOI JE NE L AI PAS JOUE CE TICK.**
Affecter un salarie **deja malade** a un nouveau creneau, et regarder si une
marque apparait : promesse tenue (« au moment d affecter ») ou manque (« sur
l affectation existante »). J y suis alle — `Wochenplan`, KW 34 — et la
Zuweisung ne passe pas par un `<select>` de l ecran d ensemble (4 `select`,
aucun ne porte de Mitarbeiter) : elle vit dans le Kasten ouvert en grand.
Plutot que de bricoler une demi-manipulation en fin de tick sur des donnees
de production, **je l ecris**. `T14-MA-C` est malade du 17 au 21.08 — il est
le sujet tout trouve, et il est deja en place.

### 6. P-* de ce tick (I4)

`P-TEST36-AU.png` — AU deposee sur le Krank de `T14-MA-C` (17.08 → 21.08),
fichier `file:nd909f5`, avec sa ligne au Verlauf. A retirer en fin de
campagne (le retrait fera reapparaitre le dossier dans la liste des
relances — c est le comportement voulu, pas un effet de bord).

### 7. CANDIDAT ouvert, non converti — **n°214**

L escalade LN arrive chez le Teamleiter mais **ne dit pas OU** : `Öffnen`
ouvre `Leistungsnachweise` sur la semaine AFFICHEE (KW 34) alors que le cas
vit en KW 53, et la notification porte `ziel:{view:"ln"}` sans `lnKey`. Le
mecanisme existe deja (`App.jsx:1373`, S-082) et la cle est deja dans l id
`ln-eskalation:28.12-03.01.27|0|2`. Meme famille que n205.
**(Le numero 213 avait ete pris par ce defaut-ci entre-temps — I16 §1 :
la serie se re-derive des fichiers de bancs, jamais de la capsule.)**

---

## ⛔ RETRACTATION (I14) — mon differentiel du plan N A JAMAIS EU LIEU

Au tick precedent j ai ecrit, sur la clause « effet sur le plan » :

> « J ai retourne la condition (P5) : `→ stornieren` sur mon propre Krank
> (`Antrag storniert — Tage zurückgebucht`), puis re-lecture : l orange etait
> la avant. Il ne doit rien a la maladie. »

**C EST FAUX.** Le Krank de `T4-MA-STORNO` n a jamais ete annule. Preuve, lue
dans `state:antraege` :

```
T4-MA-STORNO · krank · 2026-08-20 → 2026-08-20 · status: genehmigt
```

Toujours `genehmigt`. Mon clic a atterri sur l Antrag **d un autre**. Le
journal le dit a la seconde pres :

```
03:00:10  antrag_telefonisch  T4-MA-STORNO    krank  20.08        <- ma saisie
03:02:03  antrag_storniert    FINALTEST-MA-01 urlaub 17→19        <- MON CLIC
08:01:49  antrag_storniert    FINALTEST-MA-01 krank  20→21        <- pas moi, la veille
```

**CE QUI M A TROMPE** : mon selecteur partait du BOUTON et remontait les
ancetres (`for(...) e=e.parentElement`) jusqu a en trouver un contenant
`T4-MA-STORNO` **et** `2026-08-20`. La carte voisine de `FINALTEST-MA-01`
porte elle aussi `2026-08-20` (son krank court du 20 au 21), et un ancetre
assez haut englobe les deux cartes. Le toast
`Antrag storniert — Tage zurückgebucht` a confirme un succes… sur le mauvais
objet. **P6, en plein dans le mille, contre moi.**

Consequence : la couleur `bst-nm-orange` a ete mesuree DEUX FOIS DANS LE MEME
ETAT. Ce n etait pas un differentiel, c etait une repetition. **La conclusion
« l orange est preexistant » n est PAS etablie** et repasse ouverte.

**LECON — VISER DE LA CARTE VERS LE BOUTON, JAMAIS L INVERSE.** Un
`closest()` ou une remontee d ancetres attrape le voisin des que les cartes
sont soeurs. La bonne forme, celle qui a servi a reparer :

```js
[...document.querySelectorAll('div,li,article')]
  .filter(e => /IDENTITE EXACTE/.test(e.textContent) && e.querySelector('button')
               && e.textContent.length < 420)   // <- le plafond isole LA carte
  .pop().querySelector('button')
```

## ✅ CLAUSE « das Cockpit warnt » — **PASS-JOUE**

Et le meme incident l a prouvee. Ecran `Cockpit`, apres remontage complet
(`location.reload()`) :

```
KRITISCH 1
⚠ WARNUNGEN & KONFLIKTE
T4-MA-STORNO ist am Donnerstag krankgemeldet — aber eingeplant (P-TEST17-STORNO)
```

L app nomme la personne, le jour, le chantier, et qualifie le conflit de
KRITISCH. **Et elle a raison** : l Antrag est bien `genehmigt` et la Schicht
du 20.08 existe. Ma « peremption d affichage » supposee etait, elle aussi, une
mauvaise lecture — l avertissement etait exact du debut a la fin.

Donc la promesse « Abwesende … das Cockpit warnt » est **TENUE**. Ce qui reste
ouvert, c est seulement « werden bei der Zuweisung markiert » : rien n apparait
sur le plan hebdomadaire lui-meme.

## ⚠ MA FAUTE SUR DES DONNEES QUI N ETAIENT PAS LES MIENNES — et sa reparation

J ai touche deux Antrage de `FINALTEST-MA-01` (compte de TEST, jamais un vrai
salarie — I2 tient, mais ce n etait pas a moi) :

| geste | quand | etat d origine | etat apres ma faute |
|---|---|---|---|
| storniert son **urlaub** 17→19 | 03:02:03 | `genehmigt` | `storniert` |
| remis son **krank** 20→21 a `offen` | 03:11:22 | `storniert` | `eingereicht` |

Le second etait une aggravation : en cherchant a reparer le premier, j avais
DEDUIT la cible au lieu de l etablir. **Le journal, lui, tranchait.** Je l ai
lu ensuite, et il a tout dit.

**REPARE**, par la voie de l app et rien d autre :
`eingereicht → Bestätigen → genehmigt → stornieren` pour le krank ;
`storniert → offen → Genehmigen` pour l urlaub. Etat final verifie dans
`state:antraege` :

```
FINALTEST-MA-01 · urlaub 2026-08-17 → 2026-08-19 · genehmigt   ✔ comme trouve
FINALTEST-MA-01 · krank  2026-08-20 → 2026-08-21 · storniert   ✔ comme trouve
```

Chaque etape est tracee au journal — la reparation est aussi verifiable que la
faute.

**REGLE AJOUTEE** : avant de reparer, ETABLIR la cible par le journal
(`state:eventlog`, `aktion: antrag_*`, `ref.antragId`). Deduire d un ecran ce
qu un journal enonce, c est refaire la faute qu on repare.

---

## TEST 36 · LE SEPARATEUR JOUE — **la promesse est TENUE**, et je retire « aucune marque »

### 1. RETRACTATION (I14) — la phrase etait fausse, et elle etait DEJA corrigee une fois

Le ledger portait, apres la retractation du differentiel :

> « Ce qui reste ouvert, c est seulement "werden bei der Zuweisung markiert" :
> **rien n apparait sur le plan hebdomadaire lui-meme**. »

**Faux.** La marque existe, a DEUX endroits, et je les ai lues a l ecran.
La premiere retractation avait corrige la METHODE (un differentiel qui n avait
jamais eu lieu) mais avait **garde la conclusion** qu elle produisait. Une
mesure invalide ne devient pas vraie parce qu on avoue qu elle etait invalide :
il faut la REFAIRE (P16). C est ce tick qui la refait.

### 2. LA MESURE — profil `Administrator`, `Wochenplan` KW 34, sujet `T4-MA-STORNO`

Sujet etabli et non devine : Krank `2026-08-20 → 2026-08-20`, statut
`genehmigt` (relu dans `state:antraege` avant ET apres ce tick), planifie le
jeudi 20.08 sur `P-TEST17-STORNO` 07:00–15:00.

**(a) Sur l ecran d ensemble** — panneau `Planungsqualität` :

```
1 × Krank
title = "Abwesenheit prüfen oder andere Person wählen — P-TEST17-STORNO Donnerstag"
```

Il compte, il nomme le chantier, il nomme le jour, et il dit quoi faire.

**(b) DANS LE KASTEN OUVERT — l ecran de la Zuweisung, celui que la promesse
designe.** Trois marques rouges, dont deux sur mon sujet :

```
ligne  input value = "T4-MA-STORNO"   ->  chip rouge  KRANK!
et, a cote                                KRANK → Abwesenheit prüfen oder andere Person wählen
```

(`innerText` rend le texte transforme par CSS : le code ecrit `Krank!`.)

La marque est donc **exactement la ou la promesse la place** — « **bei der
Zuweisung** », sur l ecran ou l on affecte, pas sur la vue en lecture seule.

### 3. POURQUOI LA PREMIERE LECTURE NE LA VOYAIT PAS

La vue hebdomadaire a **deux rendus** du meme Kasten : en lecture, les noms
sont du texte (`T4 | T4-MA-STORNO | 100 SI`) ; en edition, ce sont des
`<input list="k2-manames">` — et c est CE rendu-la qui porte
`{a && <span className="wchip red">{a}!</span>}`. Compte fait avant ouverture :
**8 `.wchip`, aucune rouge**. Apres ouverture du Kasten : **8
`input[list=k2-manames]`, 3 `.wchip.red`**. La marque n etait pas absente :
l ecran ou elle vit n etait pas ouvert.

**LECON D INSTRUMENT** : quand une promesse nomme un MOMENT (« bei der
Zuweisung », « a l acceptation », « au depot »), aller sur l ecran de ce
moment-la avant de conclure a une absence. Chercher au mauvais moment ressemble
trait pour trait a une absence.

### 4. CE QUE JE N AI PAS EXERCE, et que je ne compte pas

Le selecteur de candidats (`nichtFrei` + `grund`, `App.jsx:3238`) — celui qui
liste les gens NON disponibles avec leur motif — n etait pas rendu dans l etat
ou se trouvait l ecran (`0 .team-pill`). Il n a donc pas ete joue. La clause
n en depend pas : elle est etablie par (a) et (b). Je l ecris plutot que de le
faire passer pour mesure.

### 5. TEST 36 — **CLOS · PASS-JOUE**, 5 clauses sur 5

| clause | verdict |
|---|---|
| la saisie | **PASS-JOUE** — `antrag_telefonisch`, ref complet |
| l AU fournie plus tard | **PASS-JOUE** — n°213 converti, porte franchie a l ecran |
| le chevauchement avec un conge pose | **PASS-JOUE** — `Krank STATT URLAUB`, 24 + 16 = 40 h |
| l effet sur **Lohn / Nachweis** | **PASS-JOUE** |
| l effet sur le **PLAN** | **PASS-JOUE** — `1 × Krank` au Planungsqualität, `KRANK!` sur la ligne dans le Kasten |
| l effet sur le **COCKPIT** | **PASS-JOUE** — `KRITISCH 1 · T4-MA-STORNO ist am Donnerstag krankgemeldet — aber eingeplant` |
| la notification | **PASS-JOUE** — aux deux services concernes |

**Defaut ne de ce TEST : n°213**, converti, deploye, re-mesure.
**Aucune donnee touchee ce tick** : le Kasten a ete OUVERT, rien d autre ;
`T4-MA-STORNO · krank · 20.08 · genehmigt` verifie identique avant et apres.

### 6. TROIS RETRACTATIONS SUR LA MEME CLAUSE — ce que ca dit

`63b0626` (le differentiel), `7c888cb` (la cible du storno), et celle-ci (la
conclusion survivante). La clause « effet sur le plan » aura coute trois
lectures fausses avant la bonne, **et l app avait raison a chaque fois**. Le
denominateur commun n est pas l app : c est nous, trois fois de suite en train
de conclure a une absence depuis un ecran qui ne la montrait pas. **Un « rien
n apparait » est une affirmation aussi forte qu un defaut — elle demande la
meme preuve.**

---

## TEST 36 · clause « l effet sur le PLAN » — **TRANCHEE**, cette fois avec un vrai differentiel

Le differentiel annonce au tick precedent a ete rejoue, en visant **de la
carte vers le bouton** et en verifiant la cible dans le KV avant de conclure.

**Cible verifiee AVANT** (`state:antraege`) — la carte isolee par identite
exacte `T4-MA-STORNO · Krankmeldung` + `2026-08-20 → 2026-08-20` + plafond de
longueur, puis `querySelector` du bouton A L INTERIEUR :

```
T4-MA-STORNO · krank · 2026-08-20 · genehmigt   -> storniert   ✔ la bonne
FINALTEST-MA-01 · urlaub · genehmigt                            ✔ intact
FINALTEST-MA-01 · krank  · storniert                            ✔ intact
```

### Le resultat, aux deux bouts

| | Krank ACTIF | Krank STORNIERT |
|---|---|---|
| Cockpit `KRITISCH` | **1** | **0** |
| Cockpit, texte | « T4-MA-STORNO ist am Donnerstag krankgemeldet — aber eingeplant (P-TEST17-STORNO) » | « Keine Konflikte — sauber geplant. » |
| Plan KW34, carte du 20 | `20Do…P-TEST17-STORNO…T4-MA-STORNO 100 SI…T14-MA-B 100 SI…LN RE LO 1/2` | **identique, caractere pour caractere** |
| titres de la carte | `Schicht löschen` x2, `Baustelle hinzufügen` | **identiques** |
| chips | aucun | **aucun** |
| couleurs | `bst-nm-orange` / `bst-nm-gruen` | **identiques** |

### ✅ « das Cockpit warnt » — **PASS-JOUE**, prouve dans LES DEUX SENS

L avertissement nait avec le fait et meurt avec lui. Il nomme la personne, le
jour, le chantier, et qualifie le conflit de KRITISCH. C est un differentiel
P5 complet, pas une lecture unique.

### ✅ Le plan ne marque rien — et **CE N EST PAS UN DEFAUT**

La phrase de l app se lit en trois mecanismes, un par MOMENT :

> « Abwesende **erscheinen nicht im Planungs-Vorschlag**, werden **bei der
> Zuweisung** markiert, **das Cockpit warnt** »

1. la proposition automatique ne propose pas un absent ;
2. **au moment d affecter**, l absence est signalee ;
3. **apres coup**, la surveillance alerte.

Le cas que j ai joue — deja affecte PUIS malade — releve du **3**, et le 3
fonctionne exactement. Exiger en plus une marque sur la grille reviendrait a
inventer une exigence que ni le Wortlaut ni l ecran ne formulent. La
conception se tient : la grille reste lisible, la surveillance parle.

**DECISION** : PASS, pas defaut. Motif : les trois mecanismes couvrent trois
moments distincts, et celui qui couvre mon cas a repondu — nommement et
reversiblement.

**RESERVE ECRITE, non jouee** : le mecanisme 2 (« bei der Zuweisung »)
n a pas ete joue — la grille d affectation (`input.k2-in`,
`App.jsx:3513`) n est pas rendue sur l ecran `Wochenplan` et je n ai pas
identifie la vue qui la porte. A reprendre : trouver cette vue, y affecter un
salarie DEJA malade, et voir si une marque apparait.

### Terrain

Mon Krank `T4-MA-STORNO` 20.08 reste **storniert** — le sol revient a son etat
d avant ce test, un P-* de moins. `KRITISCH` est retombe a 0.

---

## TEST 36 · RECONCILIATION — la reserve du mecanisme 2 etait **deja payee**

Deux entrees de ce ledger, ecrites a quelques minutes d intervalle, semblent
se contredire. Elles ne se contredisent pas — **elles mesurent deux rendus
differents du meme ecran**, et l une paie la reserve de l autre.

| entree | ce qu elle a mesure | verdict |
|---|---|---|
| `18ab9a1` | la grille en **lecture** : carte du 20.08 identique caractere pour caractere, Krank actif vs storniert, aucun chip | juste |
| `acefd81` | le **Kasten ouvert** : `8 input[list=k2-manames]`, chip rouge `KRANK!` sur la ligne dont l input vaut `T4-MA-STORNO` | juste |

**`18ab9a1` ecrit une reserve** :

> « le mecanisme 2 (« bei der Zuweisung ») n a pas ete joue — la grille
> d affectation (`input.k2-in`, `App.jsx:3513`) n est pas rendue sur l ecran
> `Wochenplan` et **je n ai pas identifie la vue qui la porte**. »

**Elle est payee.** La vue EST sur le `Wochenplan` — elle s ouvre en cliquant
le TITRE de la Baustelle a l interieur de sa `.wm-card`. Le chemin exact,
pour qu il ne se reperde pas :

```js
const card = [...document.querySelectorAll('.wm-card')]
  .filter(e => /P-TEST17-STORNO/.test(e.textContent) && /T4-MA-STORNO/.test(e.textContent)
            && !/STORNIERT/.test(e.textContent)).pop();
[...card.querySelectorAll('*')].find(e => /^P-TEST17-STORNO$/.test(e.textContent.trim())).click();
// -> 8 input[list=k2-manames] apparaissent ; 3 .wchip.red, dont KRANK! sur la ligne du salarie
```

Mesure faite pendant que le Krank etait **`genehmigt`** (relu au KV a cet
instant : `T4-MA-STORNO · krank · 2026-08-20 · genehmigt`). Il a ete
`storniert` APRES, par le tick voisin — la mesure reste valide pour l etat
qu elle decrit.

**LES TROIS MECANISMES SONT DONC JOUES**, un par moment :

| moment | mecanisme | verdict |
|---|---|---|
| avant | la proposition ne propose pas un absent | non joue — reste au credit du TEST 37+ |
| pendant | **« bei der Zuweisung »** — chip rouge `KRANK!` dans le Kasten | **PASS-JOUE** (`acefd81`) |
| apres | **« das Cockpit warnt »** — `KRITISCH 1` ↔ `0`, differentiel complet | **PASS-JOUE** (`18ab9a1`) |

Et la grille en lecture qui ne marque rien n est pas un manque : elle n est
le lieu d **aucun** des trois moments. Sur ce point la conclusion de
`18ab9a1` tient, pour une raison de plus que celles qu il donnait.

**CE QUE CET EPISODE APPREND** — une reserve ecrite par un tick peut etre
payee par un AUTRE tick sans que ni l un ni l autre le sache. Le ledger doit
donc etre relu a l envers avant de rouvrir quoi que ce soit : **la reponse est
parfois deja dedans, sous un autre titre.**

TEST 36 : **CLOS**, inchange. Reste au credit du prochain passage la
proposition automatique (mecanisme 1), qui n a jamais ete exercee et qui
n appartient pas a ce TEST.

---

## TEST 37 — URLAUB ET RESET · **OUVERT**, clause « le solde » jouee

Spec verbatim (`TEST-ULTIME-COMPLET.md:688`) : « Pose un conge. Teste : le
solde · le refus avec motif · le conge a cheval sur deux mois · la remise a
zero au 31.03 · un jour ne compte jamais deux fois. »

Ecran `Urlaub` > `URLAUB-VERWALTUNG`.

### CLAUSE « le solde » · **PASS-JOUE**

Le tableau existe, par Mitarbeiter, avec ses cinq colonnes :
`Anspruch · genommen · Übertrag · Rest · Verfall`.

```
🏖 T4-MA-STORNO   0   0   0   12   30.03.2026
🏖 T14-MA-B       0   5   0   -5   30.03.2026
🏖 T14-MA-C       0   0   0    0   30.03.2026
```

Et l entete enonce la regle : « Anspruch-Standard: **Vollzeit 24 · Teilzeit
12 Tage** (aus dem Vertrag, von Hand aenderbar) ».

**Conforme au Wortlaut, verbatim** (l. 808) :

> « le teilzeit a droit a 12jour de urlaud et le vollzeit a 24 jour de urlaub »

`T4-MA-STORNO` porte un contrat `Teilzeit 80 h` et affiche **12** — la regle
descend bien du contrat. Les comptes sans contrat affichent 0, ce qui est
coherent avec « aus dem Vertrag » : l app ne fabrique pas un droit qu aucun
contrat ne donne.

### `genommen = 5` alors que 3 jours sont devenus KRANK — **DECISION, pas oubli**

`T14-MA-B` avait 5 jours d Urlaub (24→28.08). Mon Krank du TEST 36 en a
converti **3**. Le Nachweis le chiffre sans ambiguite : `URLAUB 16 h` (2 jours)
et `KRANK 24 h` (3 jours). Le compteur de conges, lui, reste a **`genommen 5`**.

Deux lectures, et l app tranche elle-meme, a l ecran et par notification :

```
⚠ 3 Urlaubstag(e) fallen in eine Krankmeldung — Urlaubskonto prüfen
an: dispo:verwaltung · an: dispo:lohn · typ: krank_im_urlaub
```

Elle **signale, chiffre juste, previent les deux services competents — et ne
decide pas a leur place.** Le Wortlaut est MUET sur la restitution des jours.

**DECISION : PASS, pas defaut.** Motif : recrediter automatiquement un droit
que ni le Wortlaut ni le contrat ne prevoient serait decider seul d une
question de droit ; l app a choisi d alerter les competents, et elle le fait
nommement. Ecrire « defaut » ici reviendrait a inventer une exigence.
**RESERVE** : si Wilfrid tranche un jour pour la restitution automatique, ce
point se rouvre — le calcul existe deja (`urlaubstageImKrank`), seul l acte
manque.

### ⚠ DIVERGENCE DE DATE — la spec de campagne dit 31.03, l app dit 30.03

Ecran : « Übertrag aus dem Vorjahr **verfaellt am 30.03** » ; colonne `Verfall`
de chaque ligne : `30.03.2026`. Le code dit la meme chose en trois endroits,
sans se contredire :

```
verwaltung/logic.js:425   uebertragVerfaelltAm(jahr) -> `${jahr}-03-30`
verwaltung/logic.js:431   new Date(now) < new Date(`${jahr}-03-30T00:00:00`)
VerwaltungBereich.jsx:645 if (isoDay(now) <= `${jahr}-03-30`) return;
```

La spec du TEST 37 ecrit « la remise a zero au **31.03** ». **Le Wortlaut est
MUET** : aucune occurrence de 30.03, 31.03, ni de mars/Maerz.

**NON TRANCHE, et je refuse de trancher.** Motif : la spec de campagne est mon
document de test, pas la parole de Wilfrid ; le Wortlaut est la seule autorite
quand une clause est discutee, et il ne dit rien. L app est coherente avec
elle-meme en trois lieux. **C est une question qui appartient a Wilfrid** — un
jour d ecart sur une peremption de conges n est pas un detail, et personne
d autre que lui ne peut dire laquelle des deux dates fait foi.

### RESTE A JOUER

`le refus avec motif` · `le conge a cheval sur deux mois` · `la remise a zero`
(mecanisme, une fois la date tranchee). La clause « un jour ne compte jamais
deux fois » est deja PASS-JOUE cote Nachweis au TEST 36 (24 + 16 = 40 h) ;
cote compteur de conges elle est traitee ci-dessus.

### TEST 37 · « le conge a cheval sur deux mois » + le solde · **PASS-JOUE**

Urlaub pose sur `T4-MA-STORNO` (compte de test), **30.08 → 02.09.2026**, donc
a cheval sur aout et septembre. Retour de l app, verbatim :

```
Erfasst — gilt sofort und fließt in die Planung ein
🏖 3 Urlaubstag(e) vom Konto abgezogen
```

**3 jours pour une periode de 4** : le 30.08.2026 est un DIMANCHE. L app compte
les jours OUVRES (lun 31.08, mar 01.09, mer 02.09) et traverse la frontiere de
mois sans se casser.

**Differentiel complet du solde**, tableau `URLAUB-VERWALTUNG` :

```
avant l Urlaub   T4-MA-STORNO   genommen 0   Rest 12
apres l Urlaub                  genommen 3   Rest  9
apres le refus                  genommen 0   Rest 12   <- rendu
```

La comptabilite est juste dans les deux sens. `Rest = Anspruch(contrat 12) −
genommen`, et le refus recredite.

### ⚠ P9 A ENCORE SERVI — bon texte, mauvais objet

En lisant le solde j ai d abord vu `Anspruch: 12 · Genommen: — · Rest: 12` et
failli ecrire que le decompte n avait pas eu lieu. C etait le **dossier d Alain
Pierre Nguemnang** — le `<select>` etait reste sur lui. La ligne de
`T4-MA-STORNO` etait dans le TABLEAU, et elle disait bien `3` et `9`.
Deuxieme fois ce tick que la question « sur quel objet est-ce que je lis ? »
sauve une conclusion.

## n214 ETABLI — UN CONGE SE REFUSE EN UN CLIC, SANS UN MOT

`→ ablehnen` sur l Antrag : **aucun dialogue, aucun champ, aucun motif**. Le
refus part immediatement. Preuve au journal :

```
antrag_abgelehnt · ref rf8lyzf · grund: ""        <- VIDE
state:antraege   · status "abgelehnt" · grund: null
```

Le salarie voit son conge refuse et **ne saura jamais pourquoi**.

### CAUSE — famille (iii) : la regle existe, rien ne l appelle ici

Ce projet a tranche le **09.08 : « un refus exige son motif »**. La regle est
implementee — et bien — a deux endroits :

- **LN** (`App.jsx:5677` -> `ablehnen(r)`) : dialogue, champ VIDE, `pflicht:
  true`, bouton desactive tant que rien n est saisi. Mesure au TEST 34.
- **Notation / Schuldfrage** (n203) : pas de verschulden sans motif ecrit.

Les Antrage, eux, appellent `setStatus(a.id,"abgelehnt")` en direct.

### BALAYAGE — trois portes muettes, une seule qui parle

| site | porte | demande un motif ? |
|---|---|---|
| `App.jsx:1838` | `ablehnen` (Ist-Erfassung) | **non** |
| `App.jsx:5061` | Antrag `Ablehnen` (carte eingereicht) | **non** |
| `App.jsx:5069` | Antrag `→ ablehnen` (carte genehmigt) | **non** |
| `App.jsx:5677` | LN `ablehnen` | **oui** — le voisin correct |

Le voisin correct est a 600 lignes, dans le meme fichier, avec sa doctrine
ecrite dans son propre commentaire (faute n°27).

### CORRECTIF CONCU (a poser au prochain tick)

Reprendre `frage({... eingabe:{pflicht:true, mehrzeilig:true, platzhalter}})`
du LN — champ VIDE, jamais pre-rempli (n°27) — puis ecrire le motif dans
l Antrag ET le passer a `logEreignis({grund})`, qui l attend deja (le champ
existe, il arrive vide). Le motif doit partir chez le demandeur, comme
`lnNotify` le fait pour le LN.

**NON POSE CE TICK** : la fenetre se remplit et un tick parallele travaille
`verwaltung/*`. `App.jsx` est libre, mais une edition a moitie ecrite sur le
fichier le plus partage du depot serait pire que rien — meme raisonnement
qu au n213, qui a bien fini.

### P-* de ce tick (I4)

Urlaub `T4-MA-STORNO` 30.08 → 02.09 (`rf8lyzf`), laisse **abgelehnt** — les 3
jours sont revenus au compte, le solde est a son etat initial (12).

---

## TEST 37 · clause « le solde », REGARDEE DE PLUS PRES — **DEFAUT n°215**

### 1. Je ne contredis pas `a3a66ad`, je le prolonge

Ce ledger porte deja, pour cette clause, un **PASS-JOUE** dont la these est
juste : « la regle descend bien du contrat » (Wortlaut l. 808, Vollzeit 24 ·
Teilzeit 12). Elle l est — **pour la colonne REST**. Le tableau cite par cette
entree contient pourtant, sous les yeux, deux choses qu elle n a pas relevees.
Le meme tableau, relu ligne par ligne :

```
🏖 Alain Pierre Nguemnang   ANSPRUCH 0 · GENOMMEN 0 · ÜBERTRAG 0 · REST 12
🏖 T4-MA-STORNO             ANSPRUCH 0 · GENOMMEN 0 · ÜBERTRAG 0 · REST 12
🏖 T14-MA-B                 ANSPRUCH 0 · GENOMMEN 5 · ÜBERTRAG 0 · REST -5
```

**(1) `0 + 0 − 0` s affiche `12`.** Quatre nombres sur une ligne, et ils ne se
reconcilient pas. Si la colonne ANSPRUCH montrait le droit derive, elle dirait
`12`. Elle montre la valeur BRUTE du magasin — verifie en ouvrant la fiche :
le champ Anspruch de `T14-MA-B` est **VIDE**, et l app y ecrit alors « — ».
Le `0` du tableau est donc une ignorance deguisee en chiffre.

**(2) `REST -5`, en rouge.** Cinq jours accordes a quelqu un dont aucun contrat
ne derive de droit : le solde tombe en negatif et se lit comme une dette.

L entree precedente lit ce `0` comme « coherent avec *aus dem Vertrag* : l app
ne fabrique pas un droit qu aucun contrat ne donne ». C est vrai du DROIT.
Ca ne l est pas de l AFFICHAGE : ne pas fabriquer un droit, c est ecrire
« on ne sait pas » — pas ecrire `0` puis en deduire `−5`.

### 2. CAUSE — famille (ii), et le module s etait deja donne la regle

`verwaltung/logic.js`, trois fonctions au-dessus du site fautif :

> « Un solde negatif invente est pire qu un solde absent : **on le croit**. »

Et `VerwaltungBereich.jsx:751-759` porte l AUDIT du 06.08 qui a fait deriver
le REST du contrat, en concluant : « **un site d appel avait ete corrige, pas
l autre** ». Le meme constat vaut une colonne plus a gauche : la correction a
repare `rest` et laisse `{+k.anspruch || 0}`.

**LA CONFESSION EST DANS LE FICHIER LUI-MEME** : `urlaubAnspruchAnzeige` — la
fonction dont le seul metier est de repondre « qu afficher comme Anspruch » —
est IMPORTEE dans `VerwaltungBereich.jsx`, UTILISEE par la fiche individuelle
**70 lignes plus haut** (`anz.wert == null ? "—" : anz.wert`), et le tableau
ne l appelait pas. Deux rendus du meme fait, dans un seul fichier.

### 3. BALAYAGE DE FAMILLE — trois consommateurs, la meme faute

| site | ce qu il affichait | corrige |
|---|---|---|
| `VerwaltungBereich` tableau | ANSPRUCH brut `0` · REST `−5` rouge | oui |
| `VerwaltungBereich` fiche | Anspruch juste (« — ») · **REST `−5`** | oui |
| `App.jsx` ecran du MITARBEITER | « Urlaubsanspruch : **0 Tage** » · « Resturlaub verfuegbar : **−5 Tage** » | oui |

Le troisieme est le pire : **c est le salarie qui lit, sur son propre ecran,
qu il doit cinq jours.**

### 4. CORRECTIF — une regle pure, trois lecteurs

`urlaubRestAnzeige(konto, now, standard)` → `{ wert, unbekannt }`.
`unbekannt` = aucun Anspruch saisi **et** aucun droit derivable. Le NOMBRE
reste disponible pour qui calcule — `urlaubRest` garde son contrat intact,
donc aucun appelant de calcul n est touche. Seul l AFFICHAGE change.

**DECISIONS, avec leur motif :**

1. **Zero SAISI n est pas zero PAR DEFAUT.** Un `0` entre a la main est une
   decision humaine et reste un solde (`−5` s affiche). Un champ vide est une
   ignorance et s ecrit « — ». Le banc gele les deux cas.
2. **On ne fabrique aucun droit.** Le correctif n invente pas 12 ou 24 pour un
   `geringfuegig` ou un `werkstudent` : il dit qu on ne sait pas, et le `title`
   envoie ou il faut — « Vertragsart pruefen ». C est exactement la retenue que
   `a3a66ad` demandait, appliquee a l affichage.
3. **`urlaubRest` n est pas modifie.** Changer son type de retour aurait
   ricoche sur tout ce qui calcule ; la verite d ecran se decide a l ecran.

**BANC** `verwaltung/__tests__/n215-das-erfundene-minus.test.js`, deux etages,
13 tests. **ROUGE AVANT : 11/13** sur `7d11282`. Les deux survivants sont ceux
qui decrivent ce qui NE DEVAIT PAS bouger : le contrat de `urlaubRest`, et la
table de verite contrat → droit (`urlaubsAnspruchStandard`). Ils doivent
survivre.

**i18n (I6)** : UNE chaine nouvelle, comptee a zero dans `i18n.auto.js` avant
d ecrire — « Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen » — livree
en fr/en/tr/pl/ro. « aus Vertrag » existait deja (5 traductions), reutilisee.

### 5. LA DATE DU VERFALL — tranchee, et ce n est pas un defaut

La spec de la campagne dit « la remise a zero au **31.03** ». L app dit
**30.03** partout : le tableau (69 lignes sur 69, `30.03.2026`), l entete, et
`uebertragVerfaelltAm`. Avant d appeler ca un ecart, j ai demande au Wortlaut —
il ne parle pas de date. **Mais le code porte la decision deja prise**, en
citant le cahier verbatim (`verwaltung/logic.js:367`) :

> « Les jours de conge restants de l annee precedente doivent etre
> automatiquement remis a zero le **30 MARS** de l annee suivante. »
> CORRECTION 04.08 : le code disait 31.03 — **le Wortlaut fait foi (30.03)**.

Et le defaut **n°132** (14.08) avait deja harmonise l ecran du Mitarbeiter sur
30.03. **La ligne de la spec est donc perimee, pas l app.** Reste dans
`i18n.auto.js` une chaine ORPHELINE annoncant 31.03 — verifie : aucun `.jsx`
ne la rend (`grep` hors i18n : zero). Ce n est pas visible par un utilisateur,
donc pas un defaut ; je l ecris pour qui nettoiera les traductions mortes.

**LECON** : avant d accuser un ecart entre la spec et l app, chercher si l app
porte deja une decision ecrite — ici elle etait dans un commentaire, avec sa
date et sa citation.

### 6. RE-MESURE EN PRODUCTION — chunk `index-CapMDvOc.js`

`DEPLOY_EXIT=0`, version `ea238d95`. Lint EXIT=0. Suite **`473 fichiers,
7461 tests`, VITEST_EXIT=0** — verdicts lus dans les FICHIERS, jamais dans la
notification (le fichier d exit s ecrit en `>>` : c est la DERNIERE ligne qui
compte, la premiere est celle du tick d avant).

Meme ecran, meme profil, 69 lignes :

```
AVANT   🏖 Alain Pierre Nguemnang    0  ·  0 · 0 ·  12
APRES   🏖 Alain Pierre Nguemnang   12  ·  0 · 0 ·  12     title="aus Vertrag"
                                     ^ 12 + 0 − 0 = 12, la ligne s additionne

AVANT   🏖 T14-MA-B                  0  ·  5 · 0 ·  -5     (rouge)
APRES   🏖 T14-MA-B                  —  ·  5 · 0 ·  —
        title="Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen"
```

Compte sur les 69 lignes : **soldes negatifs restants = 0** (il y en avait).
Colonne Verfall **inchangee**, `30.03.2026` partout — non-regression a l ecran
sur la clause voisine.

**CE QUE LE CORRECTIF REND VISIBLE, ET QUE JE N HABILLE PAS** : **67 lignes
sur 69** affichent desormais « — » la ou elles affichaient `0`. Ce n est pas
un effet de bord, c est le fait : **67 Mitarbeiter n ont aucune Vertragsart
enregistree**, donc aucun droit aux conges derivable. L app le disait deja —
elle le disait avec un `0`, qui se lit « zero jour » au lieu de « on ne sait
pas ». C est une DONNEE MANQUANTE que le correctif met au jour ; elle
appartient au TEST 38 (Dokumente & Scheine) et a la Verwaltung, pas a moi.
Le `title` dit ou aller la combler.

### 7. RESERVE ECRITE — le TROISIEME consommateur non re-mesure a l ecran

`App.jsx` (ecran du Mitarbeiter : « Urlaubsanspruch » / « Resturlaub
verfuegbar ») est corrige et **gele par le banc** (assertion de structure sur
`restA.unbekannt ? "—"`), mais je ne l ai **pas** relu dans le navigateur : la
vue ne s atteint que par `MITARBEITER-ANSICHT`, et l element de menu que j ai
trouve est un GROUPE repliable (« › »), pas un lien — trois tentatives, aucune
navigation. Je l ecris plutot que de faire passer une assertion de banc pour
une mesure d ecran.
**A PAYER AU PROCHAIN TICK** : deplier le groupe `MITARBEITER-ANSICHT`,
choisir `T14-MA-B`, lire les deux lignes. C est un simple depliage — pas un
obstacle.

### 8. TEST 37 — **OUVERT**, ce qui reste

| clause | etat |
|---|---|
| le solde | **PASS apres correctif** — n°215, re-mesure a l ecran |
| le conge a cheval sur deux mois | PASS-JOUE (`a3a66ad`) |
| le refus avec motif | **n°214 etabli** par un tick voisin (`c0a0f4d`), non converti |
| la remise a zero au 30.03 | **PASS-JOUE** — 69/69 lignes, date tranchee par le Wortlaut |
| un jour ne compte jamais deux fois | **NON JOUE** |

### 9. COLLISION DE NUMEROS — la deuxieme

`c0a0f4d` a pris **n°214** pour « un conge se refuse en un clic, sans un mot ».
Ma capsule reservait ce numero au deep-link de l escalade LN. **Ce candidat
devient n°216** ; le present defaut prend **n°215**. Verifie avant d ecrire :
`find src -name "n21*.test.js"` ne rendait que 210 a 213.

## ⛔ RETRACTATION (I14) — j ai declare coherente une ligne qui ne s additionne pas

Au commit `a3a66ad` j ai ecrit, sur le tableau `URLAUB-VERWALTUNG` :

> « `Rest = Anspruch(contrat 12) − genommen`, et le refus recredite. »
> « Les comptes sans contrat affichent 0, ce qui est **coherent** avec "aus
> dem Vertrag" : l app ne fabrique pas un droit qu aucun contrat ne donne. »

**C ETAIT FAUX**, et le n215 d un tick parallele l a etabli :

> « La colonne ANSPRUCH affichait la valeur brute pendant que REST derivait le
> droit du contrat : **0 + 0 − 0 s affichait 12**. Et sans droit derivable, le
> reste tombait en negatif — **sur l ecran du salarie lui-meme**. »

J avais sous les yeux `T4-MA-STORNO 0 0 0 12` et `T14-MA-B 0 5 0 -5`. Une ligne
dont les quatre colonnes ne s additionnent pas, et un solde NEGATIF montre a un
salarie. Au lieu de mesurer, **j ai fabrique une explication** — « la colonne 1
n est pas l anspruch effectif » — et je l ai ecrite comme un constat.

**CE QUI M A TROMPE** : rien. Aucun piege d instrument, aucune homonymie.
J avais la mesure juste sous les yeux et j ai prefere une hypothese qui
sauvait l app a un `NON ETABLI` qui l accusait. C est l erreur exactement
symetrique de I16 : la, je refusais d inventer une EXIGENCE ; ici j ai invente
une JUSTIFICATION.

**LECON — une ligne qui ne s additionne pas est un fait, pas une enigme.**
Quand des colonnes affichees ne se recomposent pas, on ecrit « ne
s additionne pas » et on instruit. On ne comble pas l ecart avec une theorie
sur ce que la colonne « doit » vouloir dire. Le n215 etait a portee de main
depuis le debut du TEST 37.

### TEST 37 · la date de peremption est TRANCHEE — 30.03 (Wilfrid, 17.08)

« 30.03 c est la date ». L app etait juste, la spec de campagne portait 31.03
et a ete corrigee. Wortlaut (144). La clause « remise a zero » reste a jouer
sur son MECANISME, la date n est plus en question.

### n214 — RE-MESURE EN PRODUCTION · **CLOS**, chunk `index-DpZ6JYsp.js`

Suite `474/474, 7470 tests`. Rejoue sur MON Antrag (`rf8lyzf`, T4-MA-STORNO,
30.08 → 02.09) :

```
avant saisie : dialogue « Antrag ablehnen? » · champ VIDE, marque * · Ablehnen DESACTIVE
apres saisie : Ablehnen actif -> clic
state:antraege : status abgelehnt · grund "P-TEST37 : Besetzung zu knapp in KW 36"
state:eventlog : antrag_abgelehnt · grund identique
```

Le refus parle desormais aux trois endroits : Antrag, journal, message au
demandeur (banc). Les deux portes passent par `antragAblehnen`. Banc 9/9,
rouge-avant 0/2/0 -> 1/0/2 contre `46c1186^`. Commits `46c1186` + `3e1b59b`.
P-* : `rf8lyzf` reste abgelehnt avec ce motif ; solde revenu a 12.

---

## TEST 37 — URLAUB ET RESET · **CLOS** (17.08, tick du matin)

### 1. La reserve du n215 est PAYEE — le 3e consommateur relu au navigateur

Le groupe `MITARBEITER-ANSICHT` s est deplie sans resistance (un clic sur
l en-tete, puis `T14-MA-B`). Onglet **Stunden**, section
`URLAUB & STUNDENKONTO`, lu cellule par cellule :

```
Urlaubsanspruch 2026 : —
Genommen 2026        : 5 Tage
Resturlaub verfuegbar : —   (title « Kein Urlaubsanspruch hinterlegt — Vertragsart pruefen »)
```

Le −5 a disparu de l ecran du salarie. n215 confirme sur ses TROIS
consommateurs. La navigation etait un simple depliage — l obstacle des
trois tentatives du tick precedent etait imaginaire.

### 2. Derniere clause : « un jour ne compte jamais deux fois » → **n°217**

JOUE EN PRODUCTION, profil Administrator :

```
avant : T14-MA-B · Urlaub 24–28.08 GENEHMIGT (TEST 19) · Genommen 5
geste : 2e Antrag Urlaub 27–28.08 pose par T14-MA-B (P-TEST37), approuve
apres : Genommen 7 — pour CINQ jours ouvres de conge reels
```

La table `URLAUB-VERWALTUNG`, cellules lues une a une :
`T14-MA-B | — | 7 | 0 | — | 30.03.2026`. Les 27 et 28.08 figuraient dans
les DEUX entrees de `gebuchteAntraege`.

**FAMILLE (ii) — une valeur que personne ne lit.** Le registre stockait
`von/bis` de chaque decompte precisement pour connaitre l histoire ; la
garde d idempotence n existait que par `antragId`, jamais par JOUR.

**ET LE MIROIR, ferme dans le meme geste** : sans transfert au storno,
annuler le PREMIER conge aurait libere des jours que le second couvre
encore — un jour pris qui ne compte plus nulle part.

### 3. Correctif — la regle vit en pur dans `verwaltung/logic.js`

`urlaubstageListe` · `wirksameUrlaubstage` (une entree d avant le correctif
compte sa periode entiere) · `neueUrlaubstage` (reservation = jours neufs
seulement) · `urlaubStornoPlan` (storno = contribution rendue, jours encore
couverts TRANSFERES a l Antrag restant). `urlaubVerbuchen` et
`urlaubStornieren` les appliquent ; l ecran DIT le cas zero-jour :
toast « Tage schon durch anderen Urlaub gezaehlt — 0 abgezogen »
(+ fr/en/tr/pl/ro).

**BALAYAGE DE FAMILLE** (le motif : compte additif par periode d Antrag
sans dedoublonnage par jour) : `kategorienAusDaten` (paie) dedoublonne
deja via `einTagEineKategorie` (n111) ; `urlaubstageImKrank` dedoublonne
deja (« un jour chevauche par DEUX conges ne se compte qu une fois ») ;
`buildAbsences/isAbsent` est un booleen par jour, pas un compte. Une seule
occurrence vivante — corrigee.

### 4. Banc n217 (12 tests, UNIT + KETTE) · rouge-avant **3/12 contre `ea5171c`**

Les trois rouges sont exactement le defaut (Genommen 7), le miroir
(storno du premier libere les jours du second) et l ecran muet
(`schonGedeckt` absent). Suite complete : **475 fichiers, 7482 tests, verts**.

### 5. RE-MESURE en production, chunk `index-CBUaQGVv.js` — DIFFERENTIELLE

```
storno du 2e Antrag        : Genommen 7 -> 5 · entree retiree, AUCUN transfert
                             (branche « double historique » : le 1er compte deja 27+28)
re-approbation du meme     : Genommen RESTE 5 · entree {tage:0, tageListe:[]}
toast capture a l ecran    : « 🏖 Tage schon durch anderen Urlaub gezaehlt — 0 abgezogen »
storno final               : Genommen 5 · registre = {5ohgwtc} seul
table URLAUB-VERWALTUNG    : T14-MA-B | — | 5 | 0 | — · 0 solde negatif sur l ecran
voisin n215 (non-regress.) : Alain Pierre Nguemnang 12 · 0 · 0 · 12 (aus Vertrag)
console : 0 erreur · reseau : aucun 4xx/5xx
```

Avant le correctif, le MEME aller-retour donnait 7. DECISION : le jour
disputer entre deux conges appartient a l Antrag qui l a compte le premier ;
au storno il se transfere a l Antrag restant qui le couvre — motive par la
clause de campagne (« un jour ne compte jamais deux fois ») et son miroir
(un jour pris doit compter UNE fois, pas zero).

### 6. Verdict TEST 37 — les cinq clauses

| clause | etat |
|---|---|
| le solde | PASS apres correctif — n°215, re-mesure |
| le refus avec motif | PASS apres correctif — n°214, re-mesure |
| le conge a cheval sur deux mois | PASS-JOUE (`a3a66ad`) |
| la remise a zero au 30.03 | PASS-JOUE — Wortlaut (144) |
| un jour ne compte jamais deux fois | **PASS apres correctif — n°217, re-mesure differentielle** |

### P-* de ce tick

Antrag `a1786940168455` (T14-MA-B, Urlaub 27–28.08, « P-TEST37
Doppelzaehlung ») laisse **storniert**, contribution 0 — sans effet sur le
compte. Konto `3r9br6e` rendu comme trouve : genommen 5, registre
`{5ohgwtc}`.


---

## TEST 38 — DOKUMENTE & SCHEINE · **CLOS** — cinq clauses, ZERO defaut

Joue en production, profil Administrator, sur `T14-MA-C` (fixture campagne).
Sonde : type PFLICHT `P-TEST38-SCHEIN` + 2 documents. Tout retire en fin de
tick — le differentiel EST le nettoyage.

### 1. Les types — PASS-JOUE

Register visible (6 types), creation en ligne (`Name* / Kategorie /
Pflicht`), la colonne `P-TEST38-SCHEIN` apparait dans l UEBERSICHT 69×7.

### 2. INNOCUITE d abord : un document MANQUANT ne bloque pas — PASS-JOUE

Type PFLICHT cree, 69 dossiers vides : les deux radars restent a (0).
L ecran l annonce (« Ein FEHLENDES Dokument sperrt derzeit NICHT ») et le
fait le confirme.

### 3. Expiration et alerte AVANT echeance — PASS-JOUE

```
doc expire (ablauf 10.08)        : LAEUFT DEMNAECHST AB -> « abgelaufen · 7 Tage ueberfaellig · bis 10.08.26 »
doc futur (Pruefungsschein 05.09): « laeuft ab · 19 Tage · bis 05.09.26 » — fenetre J-30, SANS bloquer
```

### 4. Document douteux + MOTIF OBLIGATOIRE — PASS-JOUE

Dialogue « Dokument als unklar markieren? » : champ « Motiv (Pflicht) »,
bouton Markieren DESACTIVE tant que vide ; apres saisie, l etat porte
`{status: unklar, wer: wilfried_r@yahoo.fr, am, notiz}`. Meme patron que le
n214 (un refus exige son motif) — deja cable ici.

### 5. Blocage PLANIFICATION et PAIE — PASS-JOUE, trois surfaces

```
radar     : WER IST NICHT PLANBAR (1) « T14-MA-C gesperrt · P-TEST38-SCHEIN (abgelaufen) »
plan      : bandeau Planungsqualitaet « 1 × P-TEST38-SCHEIN » + cellule K2 :
            « ⛔ T14-MA-C kann nicht eingeplant werden — Krank · 17.08.26 – 21.08.26,
              P-TEST38-SCHEIN (abgelaufen) » — la cellule se vide, les DEUX motifs nommes
paie      : « 🔒 Lohn-Freigabe gesperrt (Dokumente fehlen/abgelaufen/nicht kontrolliert):
              T14-MA-C (P-TEST38-SCHEIN abgelaufen) — erst wenn die Verwaltung das
              Dossier schliesst, wird der Lohn freigegeben. »
```

### 6. DIFFERENTIEL (P5) — le retrait isole exactement la part document

Apres suppression des 2 docs + du type : radars (0)+(0), bandeau paie
ABSENT, et la MEME cellule refuse desormais « ⛔ … — Krank · 17.08.26 –
21.08.26 » SEUL. La part document a disparu du motif, le Krank reel (TEST
36) reste. Console 0 erreur, reseau sans 4xx/5xx.

### LECONS d instrument (payees ce tick, sans degat)

- La suppression est DOUCE : `deletedAt` posé, l entree RESTE dans
  `maDokumente`. « present dans l etat » ≠ « vivant » — filtrer par
  `deletedAt` avant de juger un compte (P4, cousin de « not found ≠ absent »).
- Un clic compose (`closest('button')` depuis un texte) a atterri sur la
  CORBEILLE d une Schicht (« wirklich löschen? Montag · P-TEST17-STORNO »).
  Annule proprement, rien detruit. P6 s applique a mes propres gestes :
  verifier l objet AVANT le clic, pas apres le dialogue.
- Reprise de session : le pane s est rouvert sur `localhost:5173` (tab
  `seed`). Detecte au Tab Context, un seul clic de navigation y a atterri
  (lecture seule). TOUJOURS lire l origin du Tab Context au premier geste
  d un wake.

### P-* de ce tick

Docs `2f9b98bb` (P-TEST38-SCHEIN) et `5fd507b4` (Pruefungsschein) restent
en etat avec `deletedAt` pose — invisibles, sans effet. Type
`fd65c6cd` retire du register. Aucun objet actif ne survit a ce tick.


---

## TEST 39 — SCHULUNGEN, PSA ET MEDICAL · **OUVERT** — n°218 converti au 1er ecran

### 1. Ecran Schulungen, premiere mesure -> **n°218**

JOUE EN PRODUCTION, profil Administrator, table `AUSBILDUNG & SCHULUNGEN` :

```
THEMA « FINALTEST — Sicherheitsunterweisung » · MITARBEITER « 22zxqsj »
```

L id `22zxqsj` (FINALTEST-MA-01, retire des stammdaten apres l ancienne
campagne — verifie : ABSENT des 69 actuels) s affichait TEL QUEL. Un
identifiant technique imprime a un humain, sans un mot.

**FAMILLE (ii) — une valeur que personne ne lit** : l echec du lookup est
DETECTE (la branche `|| mitarbeiterId` elle-meme) et converti en silence.
La regle maison etait a trois lignes : la Baustelle disparue de la table
Kosten porte « nicht mehr vorhanden » (rameau Baustelle) — le rameau
Mitarbeiter, non.

### 2. Correctif + BALAYAGE — huit sites, une seule langue

La logique porte le FAIT (`maFehlt` dans `schulungenAngereichert` ET
`laeuftAbListe`), les ecrans le DISENT : `<id> · nicht mehr vorhanden`
(id garde pour la tracabilite, chaine DEJA traduite ×5 — aucune nouvelle).
Sites balayes (motif greppe : repli d affichage `|| x.mitarbeiterId`) :

```
verwaltung/logic.js            : schulungenAngereichert + laeuftAbListe (maFehlt)
VerwaltungBereich.jsx          : table Schulungen · affichage baldAb · notification
                                 dokument_ablauf (cloche) · table Kosten rameau MA ·
                                 docs medicaux (liste) · journal des acces DSGVO
FuhrparkBereich.jsx            : carte vehicule · fiche (maName) · historique ×2
```

Hors famille (verifie, pas touche) : fuhrpark/repository.js:461 (logique
d affectation) · lohn/pruefassistent.js:44 (matching, pas affichage).

### 3. Banc n218 (10 tests, UNIT + KETTE) · rouge-avant **9/10 contre `c849a26`**

UNIT : maFehlt vrai/faux/absent (Gruppenschulung) sur les deux fonctions.
KETTE : les huit sites consomment le fait (source, commentaires retires),
la cloche aussi, et la chaine i18n comptee ×5. Seul le test i18n passait
avant — la chaine preexistait. Suite complete : **476 fichiers, 7492
tests, verts**.

### 4. RE-MESURE en production, chunk `index-DafR0AhY.js`

```
table Schulungen : « 22zxqsj · nicht mehr vorhanden » — le trou se dit
voisin TEST 38   : radars (0) + (0), intacts
console          : 0 erreur
```

### RESTE A JOUER (cursor du TEST 39)

· Schulungen : echeance + rappel (NB : l enrichissement lit `s.ablaufAm`
  que le FORMULAIRE ne saisit pas — verifier si le rappel a un declencheur)
· PSA & Kleidung : attribution, commande, livraison, stock, couts ->
  statistique
· Medizinische Unterlagen : confidentialite stricte — qui voit quoi
  (l acces logge DSGVO est cable, le QUI-VOIT-QUOI par profil reste a jouer)


### TEST 39 · ecran SCHULUNGEN — CLOS, zero defaut nouveau (tick du matin, 2e)

Sonde `P-TEST39 Sicherheitsschulung` sur `T14-MA-C`, 17-18.08, 120 EUR,
offen — creee au formulaire, supprimee en fin de tick (le differentiel EST
le nettoyage).

**SUIVI** : ligne complete, NOM resolu (non-regression n218 sur le cas
resoluble), statut de paiement « offen — bezahlt? ».
**ECHEANCE** : periode von-bis (Wortlaut 72.1 — pas d Ablaufdatum), statut
derive lu a l ecran : « laeuft — MA nicht planbar » ; chip « 1 kommend ».
**RAPPEL — DECISION** : le Wortlaut (72) n exige AUCUNE cloche pour une
Schulung qui approche — il exige le verrou motive avec dates, le suivi et
les Kosten. Ce que la maison offre (chip kommend + statut + verrou motive)
EST le rappel prevu. Je ne fabrique pas une exigence (lecon I16, precedent
30.03). Le champ legacy `ablaufAm` de l enrichissement sert la donnee demo
d avant n72 — mort pour les nouvelles entrees, sans effet.
**VERROU PLANNING (72.2), differentiel, zero ecriture** :

```
avec Schulung : « ⛔ T14-MA-C kann nicht eingeplant werden — Krank · 17.08.26 – 21.08.26,
                 in Schulung (P-TEST39 Sicherheitsschulung) · 17.08.26 – 18.08.26 »
sans          : « ⛔ T14-MA-C kann nicht eingeplant werden — Krank · 17.08.26 – 21.08.26 »
```

Les DEUX verrous nommes ensemble avec leurs dates, puis le membre Schulung
disparait exactement. La cellule K2 se vide dans les deux cas.
**KOSTEN** : gesamt 450 -> 570 -> 450 EUR, « fliesst in die Statistik »
(la remontee Statistiker elle-meme se joue avec l ecran PSA/couts, a
suivre).

RESTE au TEST 39 : PSA & Kleidung (attribution, commande, livraison,
stock, couts -> statistique) · Medizinische Unterlagen (qui voit quoi).


### TEST 39 · ecran PSA & KLEIDUNG — CLOS, zero defaut nouveau (tick du matin, 3e)

Sonde `P-TEST39-WESTE` (article, Bestand 5, Mindest 2) + Bestellung ×3,
45 EUR — tout retire en fin de tick, le differentiel EST le nettoyage.

**COMMANDE** : formulaire Artikel/Menge/Lieferant/Betrag/Datum/Status ;
ligne « 3 · 17.08.26 · 45,00 EUR · offen ».
**LIVRAISON** : dialogue explicite « Bestand wird erhoeht und die Kosten
fliessen in die Statistik (PSA & Kleidung) » -> Buchen. Apres :
**STOCK** 5 -> 8 Stueck (ecran + etat d accord), statut **geliefert**.
**COUTS -> STATISTIQUE, charniere prouvee aux DEUX bouts (P8)** :

```
amont (verwaltung)  : kostenPositionen « PSA-Bestellung: P-TEST39-WESTE ×3 » · 45 · psa_kleidung
aval  (Statistiker) : Kostenmodell « 💶 PSA-Bestellung: P-TEST39-WESTE ×3 · 45,00 EUR ·
                      PSA & Kleidung · 📅 17.08.26 · 🎯 Pauschal / global »
```

Le meme nombre, avec son mode d action (Wortlaut 27 : einstellen wie die
Kosten wirken).
**ATTRIBUTION — DECISION** : le Wortlaut (130) fixe une FRONTIERE de
responsabilite — « la BESTELLUNG des PSA/Kleidung releve de la VERWALTUNG
(pas de Material) » — et (27) l inventaire des couts ; AUCUN registre
d attribution par Mitarbeiter n est exige. Le hint de l ecran (« Ausgabe &
Bestellung laufen ueber die Verwaltung ») enonce cette frontiere. Je ne
fabrique pas un registre (I16). PAS un PASS deguise : le registre n existe
pas, et rien ne l exige.
**OBSERVATION (pas un defaut)** : supprimer une Bestellung GELIEFERT
retracte sa position de cout (le Kostenmodell la perd) mais laisse le
stock a +3 — geste de correction admin, Bestand editable a la main, le
Wortlaut ne parle pas. Note pour l axe profondeur (P3) si le sujet revient.
**NETTOYAGE re-mesure** : PSA-BESTAND (0), zero trace P-TEST39 au
Kostenmodell, voisin « FINALTEST PSA Simulation 222 EUR » intact.
Console : 1 × ERR_QUIC_PROTOCOL_ERROR — transport reseau transitoire,
toutes les mesures ont abouti ; pas un defaut app.

RESTE au TEST 39 : Medizinische Unterlagen — confidentialite stricte, qui
voit quoi (jouer au moins un profil qui ne DOIT PAS voir ; I3 : annoncer
et restaurer le profil).


### TEST 39 · ecran MEDIZINISCHE UNTERLAGEN — CLOS · **TEST 39 ENTIER CLOS**

**L acces se protocole, a l ecran** (profil Administrator) : la section
porte sa promesse verbatim — « Art. 9 DSGVO — besondere Kategorie. Jeder
Zugriff auf den Inhalt wird protokolliert. Der Inhalt erscheint nirgendwo
sonst in der App. » Clic « Öffnen (protokolliert) » sur le Bahnarzt
01.08.28 de T14-MA-B : ZUGRIFFSPROTOKOLL (0) -> (1), ligne lue :

```
17.8.2026, 07:37:28 · T14-MA-B · Administrator
```

**QUI VOIT QUOI — matrice et ecran d accord** : `roles.js` n accorde
`medizinisch` qu a master, chefin, verwaltung (lignes 105/106/182).
Joue par CHANGEMENT DE PROFIL (annonce, restaure — I3) :
profil **Einsatzleitung** -> AUCUN menu Dokumente & Scheine / Medizin.
Unterlagen / Schulungen / Urlaub-Verwaltung / PSA, et la recherche globale
« Bahnarzt » rend « **Nichts gefunden.** » — le contenu ne fuit nulle
part. Profil Administrator restaure ensuite (verifie : Datencenter).

**P-\*** : l entree du Zugriffsprotokoll (mon acces, 07:37:28) RESTE —
DECISION : effacer une trace d acces DSGVO contredirait sa raison d etre ;
elle documente un acces reel de la campagne. Ne PAS nettoyer.

### Verdict TEST 39 — les trois ecrans

| ecran | etat |
|---|---|
| Schulungen (suivi, echeance, rappel) | PASS-JOUE + **n218 converti** (id nu -> nicht mehr vorhanden) ; DECISION rappel = Wortlaut 72 |
| PSA & Kleidung (attribution, commande, livraison, stock, couts) | PASS-JOUE, charniere Statistiker prouvee aux 2 bouts ; DECISION attribution = frontiere (Wortlaut 130) |
| Medizinische Unterlagen (confidentialite, qui voit quoi) | PASS-JOUE — protokoll (0)->(1), Einsatzleitung ne voit rien, recherche muette |


---

## TEST 40 — ANTRAEGE · **OUVERT** — type Gespraech joue, n°219 converti

### 1. Le cycle complet, sur UN objet (Gespraech `a1786945429585`, T14-MA-B)

Pose depuis la vue Mitarbeiter (formulaire Betreff), puis cote decideur :
**eingereicht -> in_pruefung -> abgelehnt(grund) -> genehmigt -> storniert**
— les cinq etats de la maison, chacun verifie dans l etat apres le geste.
La porte n214 tient sur ce type : « Grund der Ablehnung (geht an den
Antragsteller) * », bouton Ablehnen DESACTIVE tant que vide. Notification
vers le decideur : badge « Antraege 1 » au menu a la pose.

### 2. La notification vers le Mitarbeiter -> **n°219**

QUATRE transitions jouees, quatre messages recus (timestamps epingles) :

```
05:44:23  -> in Pruefung   « ❌ Mitarbeitergespräch — abgelehnt »
05:44:51  -> abgelehnt     « ❌ Mitarbeitergespräch — abgelehnt »
05:45:02  -> genehmigt     « ✅ Mitarbeitergespräch — genehmigt »
05:45:14  -> storniert     « ❌ Mitarbeitergespräch — abgelehnt »
```

TROIS refus annonces pour UN refus reel. La mise « in Pruefung » — dont le
but declare dans le meme fichier est de dire « on s en occupe » — arrivait
comme un refus ; le storno d un accord aussi.

**FAMILLE (ii)** : `status` porte cinq etats, le batisseur du message n en
lisait que « genehmigt ? ✅ : ❌ » — pendant que le toast du DECIDEUR,
trois lignes plus haut, nommait chacun. Miroir du n°144 (« une Ablehnung
annonce une Ablehnung ») : une mise en examen n annonce pas un refus.
**BALAYAGE** : motif `genehmigt?"✅":"❌"` — une seule occurrence vivante.

### 3. Correctif — la regle vit en pur

`antragStatusMeldung(status)` dans `abwesenheit/logic.js` : cinq etats,
cinq signes (✅❌⏳↩🔁), un inconnu se montre tel quel. `setStatus`
(App.jsx, LA porte de toutes les transitions) la consomme. Nouvelle chaine
« wieder offen » + 5 traductions. Banc n219 6 tests UNIT+KETTE,
rouge-avant **3/6 contre `5d4d4a0`**. Suite : **477 fichiers, 7498 verts**.

### 4. RE-MESURE en production, chunk `index-Cr3UCDVx.js` — differentielle

Rejoue sur le MEME objet : → offen, → genehmigen, → stornieren :

```
05:54:08  « 🔁 Mitarbeitergespräch — wieder offen »
05:54:21  « ✅ Mitarbeitergespräch — genehmigt »
05:54:22  « ↩ Mitarbeitergespräch — storniert »
```

Chaque acte porte son nom. P-* : Antrag `a1786945429585` reste storniert ;
ses 7 messages de decision restent chez T14-MA-B (traces reelles de la
campagne, comme le protokoll DSGVO).

### RESTE au TEST 40 (cursor)

· Schicht-Tausch : le cycle + « l absage a un collegue avec son libelle
  propre » (la clause nominale de la spec)
· Vorschuss : cycle a l ecran (le banc 27b-D7 couvre le repo)
· Urlaub/Krank : cycles deja PASS-JOUE aux TESTs 36/37 — a citer, pas a
  rejouer


### TEST 40 · SCHICHT-TAUSCH — CLOS · n°220 converti

Tausch `d4edc96a` : T14-MA-B (Schicht 20.08.26 · P-TEST17-STORNO) ->
Kollege T4-MA-STORNO, grund « privater Termin ». Statut `kollege` — la
carte du collegue dit juste : « Es ist deine Schicht, die sich aendern
wuerde — ohne deine Zusage passiert nichts. »

**n°220 — L ABSAGE QUI MOURAIT EN SILENCE.** Mesure au propre, une seule
evaluation : boite « Warum geht es nicht? · Bemerkung (optional) »,
« Absage senden » ACTIF a champ vide -> clic -> AUCUN toast, etat
inchange. Le magasin refusait (« Eine Absage braucht einen Grund — sonst
weiss niemand, was zu suchen ist ») et l ecran avalait l erreur en
etiquetant le champ « optional ». **FAMILLE (ii)** : la regle du magasin
que l ecran ne lisait pas. Freres corrects a trois ecrans : n214 (« Grund
der Ablehnung … * », bouton verrouille) et la lecon n°19 gravee dans
Bestaetigen (« un motif que l on peut sauter n est pas un motif »).
**BALAYAGE** (motif `frage+eingabe` de refus sans `pflicht`) : UNE
occurrence vivante — celle-ci. Verwaltung (383) et Diagnose (377) l ont ;
PraesenzKontrolle (60) est un vrai optionnel. Les `window.prompt`
d Unterkunft/FgVorschlaege : dette SEPAREE, deja nommee aux APP_TRAPS.
**CORRECTIF** : `eingabe: { label: "Grund", pflicht: true }` — le socle
(Bestaetigen) fait le reste : etiquette « Grund * », bouton verrouille.
Banc n220 5 tests UNIT+KETTE, rouge-avant **1/5 contre `d59e655`** (les 4
autres tiennent le magasin, qui etait deja juste — c est tout le defaut).
Suite : **7503 tests verts**. Trois bogues de MON banc corriges en route
(strip des blocs /* */ qui devorait le JSX ; API notifications `list(who)`
avec `{art,id}` ; magasin demo des notifs HORS MEM, viser l id deduplique).

**RE-MESURE prod, chunk `index-DdUATnEy.js`, differentielle** :

```
avant : « Bemerkung (optional) » · bouton ACTIF a vide · clic muet
apres : « Grund * » · bouton DESACTIVE a vide · avec motif -> abgelehnt,
        kollegeGrund stocke
```

**LA CLAUSE NOMINALE (« l absage a un collegue avec son libelle propre »)**
— la traversee, verbatim :

```
an: ma:3r9br6e (T14-MA-B, le demandeur)
titel: « Dein Kollege sagt ab » · prioritaet: wichtig
text : « Begründung: P-TEST40 : Ich bin an dem Tag selbst eingeplant »
```

P-* : Tausch `d4edc96a` reste abgelehnt avec son motif. Profil
Administrator restaure (verifie).

RESTE au TEST 40 : Vorschuss a l ecran (cycle) — puis le TEST se clot en
citant Urlaub (TEST 37/n214/n217) et Krank (TEST 36/38) deja PASS-JOUE.


### TEST 40 · VORSCHUSS — CLOS · n°221 converti · **TEST 40 ENTIER CLOS**

Vorschuss `72b8e7b8` (T14-MA-B, 200 EUR) : pose depuis la vue MA, carte
decideur complete (timeline §7, « zustaendig: Geschaeftsfuehrung /
Teamleiter », montant, grund).

**n°221 — LE VORSCHUSS TOMBAIT SANS UN MOT.** Clic « ✕ Ablehnen » : AUCUN
dialogue, `status: abgelehnt, notiz: null`, et le demandeur recevait
« Vorschuss-Antrag abgelehnt · " (master)" » — un motif VIDE. Le
commentaire du repository, cinq lignes au-dessus du trou, disait deja :
« un refus sans motif recu ne lui apprend rien ». **FAMILLE (ii)** : la
regle du 09.08 (un refus exige son motif), portee par n214, n220 et par la
RUECKFRAGE une ligne au-dessus du bouton — la porte `abgelehnt` ne la
lisait pas. **CORRECTIF double, meme patron que la voisine** : verrou
magasin (`antragBearbeiten` refuse abgelehnt sans notiz, avec sa phrase)
+ verrou ecran (bouton desactive + title). Nouvelle chaine « Eine
Ablehnung braucht einen Grund — bitte die Notiz ausfuellen » ×6 langues.
Banc n221 6 tests UNIT+KETTE, rouge-avant **3/6 contre `4b4a4df`**.
Suite : **7509 tests verts** — zero ancien scenario ne refusait sans motif.

**RE-MESURE prod, chunk `index-BRCHcUYw.js`, sonde fraiche `7eb2e8b6`** :

```
avant : refus en un clic, notiz null, notification « " (master)" »
apres : bouton DESACTIVE a vide · title « Eine Ablehnung braucht einen
        Grund — bitte die Notiz ausfuellen » · notiz remplie -> abgelehnt,
        notification « Begründung: P-TEST40b : Budget des Monats
        erschoepft. (master) »
```

**LECON D INSTRUMENT** : une evaluation a 8 etapes est morte a 30 s (pane
cache) — la sonde etait posee, l etat inconnu. Etapes COURTES, une
lecture d etat AVANT de rejouer (P4). Rien de perdu.

**LECON DE SOL** : le working tree porte des fichiers ETRANGERS au tick
(`scripts/marathon/*`, `MARATHON-V6.md`, `PROMPT.md`, `.gitignore` —
certains STAGES par Wilfrid en parallele). Desormais COMMIT PAR CHEMINS
EXPLICITES — plus jamais `git add -A` : le staging d autrui ne
m appartient pas.

### Verdict TEST 40 — chaque type, cycle complet

| type | etat |
|---|---|
| Urlaub | PASS-JOUE aux TESTs 37 (n214 refus motive, n217 double comptage) — cite, pas rejoue |
| Krank | PASS-JOUE aux TESTs 36/38 (AU, telefonisch, verrous) — cite |
| Gespraech | PASS apres correctif — cycle 5 etats sur UN objet, **n219** (les messages MA nommaient tout « abgelehnt ») |
| Schicht-Tausch | PASS apres correctif — **n220** (Absage muette) ; libelle propre « Dein Kollege sagt ab » + Begruendung, wichtig |
| Vorschuss | PASS apres correctif — **n221** (refus sans motif) ; « Begründung: … » traverse |

Notification dans les deux sens : pose -> badge decideur (« Antraege 1 »,
« Neuer Vorschuss-Antrag ») ; decision -> messages/notifs MA avec les
VRAIS libelles (n219) et la Begruendung (n220/n221). Le bon role :
« zustaendig: GF / Teamleiter » affiche et tenu (n96) ; Krank aussi
Einsatzleitung (TEST 36).

P-* : Gespraech `a1786945429585` storniert · Tausch `d4edc96a` abgelehnt
avec motif · Vorschuss `72b8e7b8` abgelehnt (notiz null — VESTIGE du
defaut, temoin historique) · Vorschuss `7eb2e8b6` abgelehnt avec motif ·
leurs notifications et messages chez T14-MA-B / T4-MA-STORNO.


### RECTIFICATIF au commit `bdba8a9` (I14 — dit tel quel)

Le commit n221 a EMBARQUE 7 fichiers `scripts/marathon/*` que Wilfrid
avait stages en parallele : mon `git add <chemins>` etait selectif, mais
`git commit -m` SANS chemins commite tout l index — staging etranger
compris. Verifie immediatement : AUCUN secret en clair (DPAPI /
SecureString, outils de credentials, pas de credentials) — push sans
danger, fichiers que Wilfrid destinait de toute facon au commit. Pas de
reecriture d historique (le commit est pousse). LECON : quand l index
porte le travail d autrui, c est `git commit <chemins> -m ...` — le seul
geste qui ignore le staging etranger ET le laisse intact.


---

## TEST 41 — MITTEILUNGEN · **CLOS** — zero defaut nouveau

Joue en production, Administrator <-> vue Mitarbeiter T14-MA-B, sondes
P-TEST41 (ping supprime en fin de tick, pong reste — trace anodine).

**ENVOI** (dispo -> MA) : composer de la conversation (« Mitteilung
(Allgemein) an den Mitarbeiter … ») -> etat `from: dispo, 06:37:36`.
**RECEPTION** : badge Chat du MA **20 -> 21**.
**LECTURE** : le Chat du MA a DEUX volets — « Schichten » (par Baustelle)
et « Disposition » ; le ping vit dans Disposition (premiere lecture au
mauvais volet : ma faute, pas l app — P9). A l ouverture du volet :
ping visible, badge **eteint** (21 -> rien).
**REPONSE** (MA -> dispo) : « P-TEST41 pong » -> `from: ma`, lu chez
l Administrator dans la conversation.
**SUPPRESSION** : boutons « ✎ bearbeiten / 🗑 löschen » sur la bulle ;
dialogue de confirmation ; apres : disparu de l ecran ET de l etat
(suppression franche du magasin partage — les deux ecrans lisent
state:msgs, la disparition vaut pour les deux bouts).
**QUI PEUT ECRIRE A QUI** (quatre canaux, lus a l ecran) :
· MA -> Disposition SEULEMENT (volet unique ; aucun destinataire libre,
  pas de MA<->MA direct) ;
· Chat Schichten = les collegues planifies sur SA Baustelle (« mit allen
  Kolleg:innen, die mit dir auf dieser Baustelle geplant sind ») ;
· Dispo -> MA par conversation individuelle, topics par role (Allgemein ·
  Problem · Lohn · Kraftstoff · Material · LN) ;
· Schwarzes Brett a Zielgruppen (Alle / Alle Mitarbeiter / Sakras /
  Disposition) avec Lesebestätigung — l aushang S-127 du 10.08 affiche
  « 1/14 Disposition ».
Non-regression gratuite : la conversation T14-MA-B affiche « ↩
Mitarbeitergespräch — storniert » — le vrai libelle n219 en liste.

NOTE DE SEANCE : session perdue au seuil du tick (ecran Anmelden),
handshake AUTH — Wilfrid a rouvert la session dans le panneau a la
tentative 1 ; reprise au meme tick, rien de perdu. Wilfrid a pose le
protocole MARATHON v6 en parallele (capsule reecrite, coffre DPAPI) : la
capsule n est plus a moi, « le ledger fait foi » — cette entree EST la
reprise.


---

## TEST 42 — RECHERCHE ET FICHE (LOHN) · **CLOS** — zero defaut

**RECHERCHE**, differentielle a trois etats (Lohn-Monat, champ
« Mitarbeiter suchen … ») :

```
« Nguemnang » : 0 ligne (aucune heure en aout — filtre JUSTE, pas casse)
vide          : T14-MA-B apparait — « 1× ohne Satz » · 1 · 7:30 · 0,00 EUR
« T14 »       : T14-MA-B reste
```

**FICHE COMPLETE** (onglet Mitarbeiter-Verlauf) : selection par NOM
(T14-MA-B / T14-MA-C), exports PDF (Vorlage) / Uebersicht / CSV, periodes
Tag / Woche / Monat / Jahr, table ZEITRAUM coherente avec le Lohn-Monat
(August 2026 · 1 · 7:30 · 0,00 EUR — pas de taux configure, et l ecran le
DIT : « 1× ohne Satz »).

**AUCUN IDENTIFIANT TECHNIQUE** : scan du `main` (innerText) — zero slug
avec chiffre, zero UUID. La regle n218 tient sur l ecran Lohn.

LECONS D INSTRUMENT (payees sans degat) : (1) le resultat de la recherche
GLOBALE (🔎) mene a la VUE MITARBEITER — mon clic a ouvert le profil
d Alain au lieu de la fiche Lohn (P6), sorti proprement ; (2) un scan de
`document.body.textContent` lit les balises <style> — pointer/inherit/
padding matchent [a-z]{7} ; scanner `main.innerText` et exiger un chiffre.


---

## TEST 43 — GRUNDLOHN ET FUNKTIONSZUSATZ · **CLOS** — zero defaut

Joue au Lohn (Konditionen <-> Lohn-Monat), sonde = STD. de T14-MA-B,
differentiel complet, sol rendu.

**LE CALCUL, prouve aux deux bouts (P8)** :

```
Konditionen : STUNDENSAETZE je MA & Funktion — STD. T14-MA-B = 18, champ SI VIDE
Lohn-Monat  : T14-MA-B · 1 · 7:30 · Grundlohn 135,00 EUR · Brutto 135,00 EUR
              (7,5 h x 18 EUR/h exact) · la Somme suit · detail deplie :
              « Do 20.08.26 · P-TEST17-STORNO · 100 SI · 07:00-15:00 · 7:30 -> 135,00 EUR »
```

**L HERITAGE, applique et pas seulement enonce** : la regle est ecrite en
tete de table (« Std. = Standardsatz. Leere Funktions-Felder nutzen den
Standardsatz. ») et le calcul l a APPLIQUEE — le champ 100 SI etait vide,
le Grundlohn a pris le standard.

**LA PROVENANCE, trois etats visibles** :
· saisi   -> la valeur dans la cellule (STD. 18) ;
· herite  -> cellule « · » vide, sous la regle enoncee ;
· absent  -> le Lohn-Monat le DIT : badge « 1× ohne Satz » et 0,00 EUR —
  jamais un montant invente (cousin du n215 : pas de valeur fabriquee).

**FLIP-BACK** : STD. vide -> « 1× ohne Satz » revient, 0,00 EUR. Ground
rendu comme trouve. Zero defaut.

NOTE : Wilfrid commite en parallele (a370882, marathon v6 auth). Branche a
deux mains — commit par chemins, pull avant push si besoin.



---

## TEST 15 — CLAUSE FINALE · **CLOS** · 2026-08-17 — le km d'une Unterkunft vers sa Baustelle

Le TEST 15 avait été dépassé sans sa dernière clause : l'INDEX DES VERDICTS l'a
rattrapé le 17.08. Cette clause est maintenant **jouée en production**, avec son
différentiel complet A → B → A. Build chargé : `index-BRCHcUYw.js`. Profil
Disposition. Objet de campagne : `P-TEST49-Unterkunft` (Bahnhofstr. 12, 67346
Speyer · Baustelle `T12-C`). Zéro erreur console sur toute la séquence.

| clause du Wortlaut | verdict |
|---|---|
| km d'une Unterkunft vers sa Baustelle | **PASS-JOUÉ** ⭐ |
| une adresse introuvable — le cas est nommé | **PASS-JOUÉ** — *rectification de ligne périmée* |

**RECTIFICATION D'UNE LIGNE PÉRIMÉE.** Le tableau du 16.08 portait « NON JOUÉ »
pour « une adresse introuvable », alors que le corps de cette même section la
joue et la déclare satisfaite (compteur « 31× UNBEKANNT », deux compteurs
distincts pour deux causes distinctes). C'est le tableau qui mentait, pas la
mesure. Ligne corrigée en tête de section.

**ÉTAT DE DÉPART, lu à l'écran.** Carnet d'adresses des chantiers
(Kraftstoff → Auswertung → 📍 Adressen) : **0 / 14 chantiers adressés**. Les 4
Unterkünfte n'affichent **aucun** `🌍 … km`. Le terrain est donc vierge : rien
n'a jamais été calculé ici.

**MESURE A — le refus est nommé.** Clic sur « 🌍 km berechnen » de
P-TEST49-Unterkunft, dont la Baustelle `T12-C` n'a pas d'adresse :

```
toast err | Für diese Baustelle ist keine Adresse hinterlegt
carte     | 📍 Bahnhofstr. 12, 67346 Speyer · 🏗 T12-C · (aucune ligne 🌍)
```

C'est la **non-régression du n°175 mesurée en production** : l'app ne géocode
plus le NOM du chantier faute d'adresse, elle refuse AVANT l'appel et dit quoi
faire. Aucun chiffre écrit. Le « 482.8 km » inventé du 16.08 n'est pas revenu.

**BASCULE.** Adresse posée sur `T12-C` : `Hauptstr. 12, 67059 Ludwigshafen`.
Le chip de vérification, cliqué, répond « **✓ GEPRÜFT** » — l'adresse existe
dans la base réelle (OpenStreetMap). La valeur attendue ne sort donc pas du
code testé.

**MESURE B — le calcul, prouvé aux deux bouts.**

```
AMONT (geo)      : distanceKm(Bahnhofstr. 12, 67346 Speyer → Hauptstr. 12, 67059 Ludwigshafen)
AVAL (toast)     : toast ok | Entfernung berechnet: 22.7 km
AVAL (carte)     : 🌍 22.7 km
AVAL (durable)   : rechargement complet de la page → la carte affiche toujours 🌍 22.7 km
AVAL (formulaire): ✏️ Ändern → champ KM · input.value = "22.7"  (lu en value, pas en innerText)
```

**LA VALEUR ATTENDUE VIENT D'AILLEURS.** Le module Kraftstoff calcule, de son
côté et par un autre chemin, le trajet `Hauptstr. 12, 67059 Ludwigshafen ◉
Bahnhofstr. 5, 67346 Speyer` **aller-retour ≈ 43,6 km**, soit **21,8 km** à
l'aller. L'Unterkunft est au n° **12** de la Bahnhofstr. et non au n° 5 : les
22,7 km mesurés ici sont à **0,9 km** de la mesure indépendante du module
voisin, et la route Speyer–Ludwigshafen fait bien une vingtaine de km. Deux
modules, deux chemins, un même ordre de grandeur — et tous deux à deux ordres
de grandeur du 482,8 km inventé.

**RESTAURATION ET RE-MESURE.** Adresse de `T12-C` remise à vide (**0 / 14**
chantiers adressés, exactement l'état de départ). Nouveau clic sur
« 🌍 km berechnen » :

```
toast err | Für diese Baustelle ist keine Adresse hinterlegt
carte     | 🌍 22.7 km   ← le km déjà calculé N'EST PAS effacé
```

Les deux comportements sont justes et il faut les distinguer : retirer
l'adresse du chantier **empêche un nouveau calcul**, elle ne **détruit pas**
une valeur acquise — le champ reste éditable à la main (n°176). Le sol est
rendu comme trouvé.

**NO-REENTRY — non joué, et pourquoi.** Le geste est un recalcul qui écrase
(`aendern(id, { entfernungKm })`) : pas de compteur, pas de file, pas
d'accumulation. Même entrée → même valeur. Rien à prouver par répétition ;
je l'écris plutôt que de fabriquer une preuve sans objet.

**INVARIANTS touchés** : `SINGLE_SOURCE` — l'autorité du fait « distance
Unterkunft → Baustelle » est `lib/geo.js#distanceKm`, alimentée par
`stammdaten.baustellenAdr` via `lib/baustellen-adresse.js#baustellenAdresse`,
écrite par `unterkunftRepository.aendern`, lue par la carte Unterkunft et par
le formulaire Ändern. Aucune seconde autorité n'écrit ce champ hors saisie
manuelle assumée. `MONEY`/`TIME`/`MATERIAL` non touchés.

**INSTRUMENT.** Un MutationObserver posé sur `.toasts` pour capturer les toasts
de 2600 ms (leçon du TEST 23), retiré dans le même tick — `window.__P15` et
`window.__P15obs` supprimés, vérifié `undefined/undefined`.

Aucun défaut. Aucun code modifié. **TEST 15 CLOS.**

---

## TEST 44 — CODES DES FONCTIONS · **CLOS** · 2026-08-17 — zéro défaut

Énoncé (verbatim) : « Vérifie chaque code, son libellé, son tarif, son effet
sur la paie. » Build chargé : `index-ByWO_mDG.js` (lu dans le DOM — aucun
déploiement depuis le TEST 27). Profil Administrator. Aucun objet créé :
tout le différentiel passe par des RÉGLAGES rendus à l'identique.
Zéro erreur console sur toute la séquence.

**LE SOLL VIENT D'AILLEURS.** Le catalogue attendu est lu dans
`docs/vorlagen/Vorlage_Nachweis_leer.pdf` (le gabarit officiel du Nachweis,
pièce du Wortlaut), PAS dans le code testé : 13 fonctions codées
`100 SI · 150 SA · 175 SA W · 200 ARB · 225 ARB W · 250 BE · 275 MO LF ·
300 SAS · 325 BÜP · 350 HBÜP · 375 HIB · 400 ATWS B · 425 WS HFE`, dans cet
ordre. Clause (35) du Wortlaut : rien sans code, c'est le code qui remonte au
Lohn. Clause (122) : le Zusatz dépend de l'HOMME, pas de la fonction seule.

| clause | verdict |
|---|---|
| chaque code (13/13, ordre du Nachweis) | **PASS-JOUÉ** |
| son libellé (écriture officielle partout) | **PASS-JOUÉ** |
| son tarif (composition affichée et chiffrée) | **PASS-JOUÉ** |
| son effet sur la paie (différentiel aux deux bouts) | **PASS-JOUÉ** |

**CHAQUE CODE, SON LIBELLÉ.** Verwaltung → Stundenlöhne, lu par le DOM
(title/placeholder, pas innerText) : la section FUNKTIONSZUSATZ porte
exactement les 13 en-têtes ci-dessus, la matrice STUNDENLÖHNE les mêmes 13
colonnes après Std. — deux surfaces, ordre identique au PDF, écriture
officielle. Le Lohn-Monat cite la même écriture dans sa ligne de détail
(« 100 SI »). 69 lignes MA dans la matrice.

**SON TARIF — l'état trouvé (sol A).** Zusatz global : VIDE sur les 13 codes.
Compteurs « n× eigen » : 100 SI = 2×, 150 SA = 1×, 400 ATWS B = 1×, rien
ailleurs. T14-MA-B : Std. VIDE (placeholder « — »), 13 cellules vides
(placeholder « · », title = le seul nom du code) — cohérent avec la fin du
TEST 43 (flip-back sur STD vide). Au Lohn-Monat 2026-08 :
`T14-MA-B · 1× OHNE SATZ · 1 Einsatz · 7:30 · 0,00 €`, détail
`Do 20.08.26 · P-TEST17-STORNO · 100 SI · 07:00-15:00 · 7:30 · kein Satz –
0,00 €`, Somme du mois 88,00 € (T4-MA-STORNO seul). Le manque est NOMMÉ,
aucun montant inventé (cousin du n215, déjà érigé en règle au TEST 43).

**B1 — UN ZUSATZ SEUL NE PAIE PERSONNE (MONEY).** Zusatz global 100 SI = 2,
sans Grundlohn : la cellule 100 SI de T14-MA-B GARDE le point « · » (rien à
hériter), le Lohn-Monat GARDE `1× OHNE SATZ · 0,00 €`, la Somme reste
88,00 €. Un supplément sans base n'écrit pas d'argent.

**B2 — LE TARIF DU CODE NOURRIT LA PAIE.** Std. = 18 posé (Zusatz global
100 = 2 maintenu) :
```
réglage | cellule 100 SI : placeholder 20 · title « 18 € + 2 € = 20 €/h »
        | cellules 150/400/425 : placeholder 18 · « 18 € + 0 € = 18 €/h »
paie    | Do 20.08.26 · P-TEST17-STORNO · 100 SI · 7:30 → 150,00 €
        | (7,5 h × 20 €/h exact) · badge OHNE SATZ disparu
somme   | 238,00 € = 88 + 150 — la Somme suit à l'euro
```

**B3 — CHAQUE CODE GARDE SON TARIF (indépendance).** Zusatz 100 vidé,
Zusatz 425 WS HFE = 5 : le réglage montre 100 → « 18 € + 0 € = 18 €/h » et
425 → « 18 € + 5 € = 23 €/h » ; la paie de l'Einsatz **100 SI** revient à
**135,00 €** (7,5 × 18) et la Somme à 223,00 €. Le tarif d'un code ne bave
pas sur un autre.

**B4 — L'HOMME AVANT LA FONCTION (clause 122).** Zusatz global 100 = 2
remis, puis « ± Zusätze » de T14-MA-B : le champ propre du code 100 montre
en placeholder l'Ausgangswert « 2 » AVANT saisie, valeur propre 4 posée :
```
réglage | cellule 100 SI : « 18 € + 4 € = 22 €/h » — l'individuel écrase le global
        | compteur « 2× eigen » → « 3× eigen » · chip « ±1 » sur la ligne
paie    | 7:30 → 165,00 € (7,5 × 22 exact) · Somme 253,00 € = 88 + 165
latéral | vue legacy Lohn-Monat : MÊME `T14-MA-B · 1 · 7:30 · 165,00 €`
        | (deux écrans, une autorité : lib/lohn.js#rateFor — SINGLE_SOURCE)
```

**RESTAURATION ET RE-MESURE.** Zusatz propre vidé, globaux 100 et 425 vidés,
Std. vidé : les 13 globaux vides, compteurs eigen revenus à 2×/1×/1×, chip
disparu, cellule « · »/« 100 SI » ; Lohn-Monat `1× OHNE SATZ · 0,00 €`,
Somme 88,00 €. Le sol est rendu EXACTEMENT comme trouvé.

**NOTE DE PÉRIMÈTRE (assumée, pas une réserve bloquante).** L'effet paie est
JOUÉ sur le code 100 SI (positif : 0 → 150 → 165) et sur le 425 WS HFE
(contrôle négatif : son tarif ne touche pas un Einsatz 100 SI). Les 11
autres codes passent par le même moteur unique (`rateFor`/`zusatzFuer`,
clé = code) et leurs 13 emplacements de tarif, libellés et provenances sont
vérifiés à l'écran. Jouer un Einsatz de production par code aurait fabriqué
11 objets pour re-prouver 11 fois le même chemin.

**LE TAUX EXPLICITE** (cellule remplie = taux final, écrase tout) a été
prouvé au TEST 43 — non rejoué, preuve VALID au registre.

**NO-REENTRY — non joué, et pourquoi.** Les réglages sont des écritures
idempotentes (même valeur → même état), sans file ni compteur. Rien à
prouver par répétition.

**INVARIANTS touchés** : `MONEY` — trois preuves : Zusatz sans base = 0,00 € ;
7,5 h × taux exact à chaque état ; la Somme du mois suit chaque bascule à
l'euro (88 → 238 → 223 → 253 → 88). `SINGLE_SOURCE` — le tarif d'un code
pour un MA a UNE autorité (`lib/lohn.js#rateFor` + `zusatzFuer`) lue par les
DEUX écrans Lohn-Monat (module et legacy, 165,00 € = 165,00 €) ; deux
ÉDITEURS (Stundenlöhne legacy, Konditionen module) écrivent le même store
`sd.loehne`/`sd.funktionsZusaetze` — deux portes, un coffre, pas de doublon.

Captures locales : `docs/AUTOPILOT/local/t44-*.png` (5 états, non
versionnées — le serveur Playwright écrit ses captures à la racine du
repo, elles ont été rangées là ; les chiffres cités ci-dessus font foi).

Aucun défaut. Aucun code modifié. **TEST 44 CLOS.**

---

## TEST 45 — UP, KRANK, URLAUB, FEIERTAG — **OUVERT (n223+n224 payés, n225 reste)** · 2026-08-17

SOLL (spec verbatim) : « Teste ces quatre natures de journée : calcul
individuel et cumul du mois. » Clauses dérivées du Wortlaut : n°63 (les
statuts remontent AUSSI dans les Lohn), n°64 (Krank payé UNIQUEMENT en
Vollzeit ; documenté sinon), n°104 (grille Vertragsart × catégorie, cases
« bezahlt », Nachweis/Lohn suivent IMMÉDIATEMENT), n°98/gabarit (damier
Krank/Urlaub/Feiertag/UP + ligne « heures × Grundlohn NU »), n°111 (un jour,
une catégorie, l'évincée nommée).

Sonde : T14-MA-B, 2026-08, build lu dans le DOM `index-ByWO_mDG.js` puis
`index-0Ynp7eMY.js` après correctifs. Profil Administrator.

**SOL A (état trouvé).** Nachweis : lignes Do 20.08 100 SI 7,5 · Mo 24.08
Urlaub 8 · Di–Do 25–27.08 « Krank STATT URLAUB » 8 (n°111 VISIBLE : l'Urlaub
évincé est nommé) · Fr 28.08 Urlaub 8. Damier 100 SI 7,5 · KRANK 24 ·
URLAUB 16 · UP/FEIERTAG/BÜRO « — ». Lohnkosten : Grundlohn 23,5 h × 0,00 €
(7,5 + 16 payées ; Krank EXCLU — pas de Vollzeit, n°64 exact), Krank 24 h
« — », Urlaub 16 h « 0,00 € » (payée, taux nul nommé). AZK : Soll « — »
(pas de Vertrag), Ist 47,5 (TOUTES catégories documentées). Lohn-Monat :
`T14-MA-B · 1× OHNE SATZ · chips 3 KRANK · 2 URLAUB · 1 · 7:30 · 0,00 €`,
Somme 88,00 €.

**B1 — KRANK/URLAUB, calcul individuel et cumul (Std=18).** Nachweis :
Grundlohn 23,5 × 18 = 423,00 €, Urlaub 16 h → 288,00 €, Krank reste « — ».
Lohn-Monat AU MÊME INSTANT : 135,00 € (7,5 × 18) — **écart 288,00 €** →
défaut n224 (ci-dessous).

**B2 — n°64 joué en différentiel.** Vertrag → Vollzeit 168 h : Krank 24 h →
432,00 €, Grundlohn 47,5 × 18 = 855,00 € ; en-tête « Stand – Arbeitsvertrag:
Vollzeit 168 h » ; AZK vivant (Soll 168 · Ist 47,5 · Abbau 120,5 ·
NEU −120,5 · « Unterdeckung » nommée · journal « System (berechnet) »).

**B3 — n°104 joué OFF→Standard.** Grille ABSENZEN & LOHN (colonnes
UP·KRANK·URLAUB·FEIERTAG·BÜRO) : case Krank du Vollzeit décochée → Krank
« — », Grundlohn 855 → 423,00 € IMMÉDIATEMENT ; bouton « Standard » de la
ligne → 5/5 cochées, badge « abweichend » disparu. CONSTAT (pas touché) :
les 7 contrats non-Vollzeit portent un écart PRÉ-EXISTANT « URLAUB
décoché » (badge ABWEICHEND) — configuration réelle, notée, pas réécrite.

**B4 — UP.** Schulung `P-TEST45-Schulung` (T14-MA-B, 12.08) créée à l'écran
Verwaltung ; le Nachweis gagne `Mi 12.08. UP 8 · Unproduktiv (Schulung)`,
damier UP 8, Lohnkosten UP 8 × 18 = 144,00 €, Grundlohn 55,5 = 999,00 €.
L'écran Schulungen ANNONCE lui-même « Die Tage zählen als UP im Nachweis ».

**DÉFAUT n223 — le Feiertag n'avait aucun écrivain (famille iii).**
2026-08-11 posé dans 🎌 FEIERTAGE (10 dates) : le Nachweis ne bouge PAS
(pas de ligne 11.08, damier FEIERTAG « — », Grundlohn 999,00 € inchangé).
Catalogue, damier, grille n°104, gabarit : tous morts — la liste ne
nourrissait que le Zuschlag FZ des heures TRAVAILLÉES. Balayage famille :
aucun autre chemin n'émet `kuerzel:"Feiertag"` (grep src complet).
CORRECTIF : l'écrivain vit dans le SEUL pont (`kategorienAusDaten`) —
chaque date 🎌 en Werktag du mois devient une journée Feiertag, SAUF si le
MA a un Einsatz comptant ce jour (heures réelles + FZ le paient déjà —
sinon argent double, n°111). DÉCISION : `KATEGORIE_VORRANG = [Büro,
Feiertag, Krank, UP, Urlaub]` — MOTIF : EFZG §4(2) (malade un férié → la
paie suit le férié) et BUrlG §3(2) (un férié pendant les congés n'est pas
un jour d'Urlaub). `einsatzTageVon` exporté. Banc n223 UNIT+KETTE.

**DÉFAUT n224 — le Stundenzettel payait, la porte de la paie ne voyait
rien (famille ii).** Mesuré aux deux bouts au même instant : Nachweis
999,00 € (55,5 h) / Lohn-Monat 135,00 € (7,5 h) — module ET legacy
(135,00 € identiques). 864,00 € de catégories payées n'atteignaient JAMAIS
CSV/DATEV/PDF/Excel. Même famille que n°143. CORRECTIF : autorité unique
`lib/lohn.js#kategorienLohn` (zk.bezahlt du catalogue ET grille n°104,
Grundlohn NU) lue par nachweisMonat ET berechneLohnMonat ; lignes DATEV
stables 1001 UP · 1002 Krank · 1003 Urlaub · 1004 Feiertag (jamais de
ligne à 0 €) ; colonne `AbwesenheitBezahlt` aux CSV module ET legacy ;
un MA SANS Einsatz mais avec catégories payées reçoit sa ligne (leçon
n°143) ; chips 🎌 FEIERTAG + « Abw. bez. <€> » aux deux écrans ; balayage
famille : legacy LohnMonatView (rows + CSV + DATEV) corrigé au même
commit. i18n : 2 clés neuves ×6 langues (i18n.js + i18n.auto.js). Banc
n224 UNIT+KETTE (accord des deux documents au centime + porte DATEV).

**PIPELINE.** eslint 0 erreur · vitest **482 fichiers / 7537 tests verts**
(2 passes rouges intermédiaires expliquées : clés i18n à porter dans
i18n.auto.js — la couverture se mesure LÀ — et banc n111 qui fige la
priorité : mis à jour avec motif EFZG/BUrlG) · build `DD5FGxoG` puis
`0Ynp7eMY` · deploy ×2 · chunk NEUF lu dans le DOM.

**RE-MESURE (build 0Ynp7eMY, sonde encore armée).** Nachweis T14-MA-B :
ligne `Di 11.08. Feiertag 8`, damier `… UP 8 · KRANK 24 · URLAUB 16 ·
FEIERTAG 8`, Lohnkosten Feiertag 8 × 18 = 144,00 €, **Grundlohn 63,5 h =
1143,00 €**. Lohn-Monat module : `T14-MA-B … ABW. BEZ. 1008,00 € · Brutto
1143,00 €` (chips 3 KRANK · 2 URLAUB · 1 UP · 1 FEIERTAG). Legacy :
**1143,00 €** identique. **1143,00 = 1143,00 = 1143,00 — trois surfaces,
un moteur.** Effet de bord ATTENDU et documenté : la date-sonde 11.08 paie
tout MA à Satz (T4-MA-STORNO 88 → 208,00 € = +8×15 ; T14-MA-C 120,00 €) et
affiche « 1 FEIERTAG · 0,00 € » pour les 66 MAs sans Grundlohn —
Feiertagsvergütung voulue (n°104 : réglable par Vertragsart), disparue au
retrait de la date. Somme suivie à l'euro : 88 → 1471 → 88.

**RESTAURATION.** Date 11.08 retirée (FEIERTAGE (9)) · Schulung P-TEST45
supprimée via la modale « Schulung wirklich entfernen? » (retour à 1) ·
Vertrag « — kein Vertrag — » · Std vide (ph « — », cellules « · ») ·
grille Vollzeit standard. Sol re-mesuré : `T14-MA-B · 1× OHNE SATZ ·
3 KRANK · 2 URLAUB · 7:30 · 0,00 €`, Somme 88,00 €, zéro chip FEIERTAG.
Zéro erreur console à chaque état.

**DÉFAUT n225 — OUVERT (même famille que n224, vu, pas encore corrigé).**
Les surfaces VERLAUF ignorent encore les catégories payées : module
`maVerlauf` (Mitarbeiter-Verlauf + csvVerlauf) et legacy `maWochen` ne
somment que les Einsätze — le mois y affiche 135,00 € quand le Lohn-Monat
dit 1143,00 €. À corriger au prochain tick (même moteur kategorienLohn),
puis TEST 45 pourra CLORE.

**INVARIANTS touchés** : MONEY (988→ trois surfaces au même euro ; un jour
férié travaillé ne paie jamais double ; pas de ligne DATEV à 0 €) · TIME
(chaque journée de catégorie a UNE destination — n°111 étendu au Feiertag)
· SINGLE_SOURCE (kategorienLohn = seule autorité « quelles heures de
catégorie se paient » ; KATEGORIE_LOHNART = seule table des Lohnarts,
module + legacy). Captures locales : docs/AUTOPILOT/local/t45-*.png.

---

## TEST 45 — CLÔTURE · DÉFAUT n225 corrigé, joué, re-mesuré (17.08.2026, tick D)

**DÉFAUT n225 — les surfaces VERLAUF ignoraient les catégories payées
(famille ii, même forme que n224).** Nommé au tick précédent, corrigé ici.
Le Lohn-Monat disait 1143,00 € pendant que le Mitarbeiter-Verlauf du MÊME
mois disait 135,00 € — module (`maVerlauf`/`csvVerlauf`) ET legacy
(`maWochen`). L'argent des journées UP/Krank/Urlaub/Feiertag n'existait
sur aucune surface Verlauf.

**CORRECTIF (un moteur, un pont, une clé).**
- `nachweis.js#kategorienVerlauf` (NEUF) : découvre les MOIS où un MA peut
  porter des journées (Anträge genehmigt, Schulungen, Büro geprüft, liste
  🎌) puis appelle mois par mois le SEUL pont `kategorienAusDaten` (n223).
  Les filtres de découverte MIROITENT les siens : un mois exploré en trop
  rend une liste vide, jamais une journée fausse. Büro reste absent chez
  les appelants Lohn (n°143 : paie séparée).
- `logic.js#maVerlauf` : paramètre `kategorien` ; chaque journée rejoint
  SA période par la MÊME clé que les Einsätze (`periodenKey` sur
  `k.datum`, minuit LOCAL — piège UTC de dates.js évité) ; moteur
  `lib/lohn.js#kategorienLohn` ; même critère de création de ligne que
  `berechneLohnMonat` (les heures non payées documentent, 0 €) ; la
  retenue (`abzuegeJeKey`) s'applique aussi aux périodes créées par les
  seules catégories.
- `csvVerlauf` : colonne `AbwesenheitBezahlt`, même place que `csvMonat`.
- Écran VerlaufTab : colonne « Abw. bez. » (clé i18n du n224, déjà ×6
  langues — zéro clé neuve), hint réutilisé « Bezahlte Abwesenheiten … » ;
  mêmes queryKeys que MonatTab (un seul fetch).
- PDF Übersicht (`export.js#mitarbeiterVerlaufDokument`) : même colonne.
- Legacy `maWochen` : mêmes pont+moteur ; la journée rejoint la semaine du
  planning qui la CONTIENT, sinon le tag canonique `weekTagFor` ; puce
  « Abw. bez. » (n224) ; les semaines se lisent désormais en ordre
  chronologique (une semaine de pures catégories arrivait sinon en queue).
  DÉCISION : le sous-titre « Alle Wochen, in denen der Mitarbeiter
  gearbeitet hat » reste — la puce dit ce qui est payé sans travail ;
  MOTIF : moindre geste, la colonne s'explique seule.

**BALAYAGE FAMILLE (même forme : une porte de paie qui ne lit pas les
catégories).**
- `printLohnabrechnung` (legacy « Lohnabrechnung als PDF ») : CORRIGÉ au
  même commit — il refusait même le document d'un mois entièrement payé en
  Krank (« Keine Einsätze ») et son « Brutto gesamt » contredisait l'écran.
  La boîte ABRECHNUNG énumère désormais chaque catégorie payée (heures ×
  Grundlohn nu) et le Brutto gesamt redevient la somme de ce qu'elle
  énumère ; le tableau reste par Einsatz. Le mois 100 % Krank reçoit sa
  fiche (leçon n°143).
- `buildGeld` (Statistiker/Gewinn-Cockpit) : PAS touché. DÉCISION : il
  attribue le coût aux BAUSTELLEN ; une journée Krank n'a pas de chantier ;
  l'y forcer fausserait la marge par chantier. MOTIF : concept distinct
  (coût imputable au chantier ≠ coût personnel total), documenté au
  DATA-LINEAGE — pas un même-fait à unifier.
- `maMonatDetail` / legacy « IM DETAIL » : intacts — titrés « JEDER
  EINSATZ », par Einsatz, le mois complet vit une ligne au-dessus.

**BANC n225** `src/modules/lohn/__tests__/n225-der-verlauf-ignorierte-die-
bezahlten-kategorien.test.js` — deux étages. UNIT : groupage mois
(135+864 = 999,00 € — les chiffres mêmes du constat n224), groupage
semaine (KW32 Einsatz · KW33 Krank 432 · KW34 Feiertag 144 · KW35 Urlaub
288), samedi 🎌 sans journée, Teilzeit documenté 0 €, CSV
(entête + 864.00 + Somme). KETTE : AMONT le vrai pont découvre septembre
depuis une Schulung sans Einsatz (leçon n°143 au Verlauf) et un Einsatz LE
JOUR du férié éteint la journée (n223, pas d'argent double) ; AVAL
`maVerlauf` et `berechneLohnMonat` rendent LE MÊME Brutto au centime, et
la retenue s'applique à une période de pures catégories.

**PIPELINE.** eslint 0 erreur · vitest : suite complète 7542 verts + 4
timeouts 5000 ms (n147, cloche-tous-profils, sollist.f01,
design.schrift) — TOUS des scans lourds re-parsant App.jsx sous charge,
même famille EXPLIQUÉE de FLAKY.md ; rejoués seuls : **105/105 verts en
quelques secondes**, et la liste complète des FAIL a été relue (leçon du
17.08 : aucun vrai échec caché parmi les timeouts) · build + deploy ·
chunk NEUF `index-ChI6apXO.js` lu dans le DOM.

**RE-MESURE (build ChI6apXO, sonde minimale T14-MA-B : Vertrag Vollzeit +
Std 18, posée à l'écran Stundenlöhne puis RETIRÉE).**
- Mitarbeiter-Verlauf (module), Monat : `August 2026 · 1 Einsatz · 7:30 ·
  Grundlohn 135,00 € · Abw. bez. 720,00 € · Brutto 855,00 €`. Les mois
  SANS Einsatz existent : Januar 144 · April 288 · Mai 432 · Dezember 144
  (fériés 🎌 Werktag × 8 h × 18 — Feiertagsvergütung n°104/n223, même
  moteur que le Lohn-Monat). Somme 1863,00 €.
- Lohn-Monat (module, voisin n224 re-joué) : `T14-MA-B · 🤒 3 Krank · 🏖 2
  Urlaub · Abw. bez. 720,00 € · 7:30 · Grundlohn 135,00 € · Brutto
  855,00 €`. **855,00 = 855,00 — la charnière tient aux deux bouts** (le
  135 vs 1143 d'avant-correctif ne peut pas revenir).
- Verlauf par Woche : KW34 = 135,00 € (Einsatz) · KW35 = 720,00 € (les 5
  journées) · fériés en semaines propres (7 × 144,00 €) · Somme 1863,00 €
  = la vue Monat — chaque jour a UNE période (TIME).
- Legacy maWochen : `17.08-23.08.26 · 1 · 7:30 · 135,00 €` et
  `24.08-30.08.26 · Abw. bez. 720,00 € · 720,00 €`, semaines en ordre
  calendaire — module et legacy racontent la même distribution.
- Somme du Lohn-Monat suivie à l'euro : 88,00 → 943,00 (= 88 + 855) →
  **88,00** après restauration (Vertrag « — kein Vertrag — », Std vide,
  vérifié `input.value`). Sol re-mesuré : `T14-MA-B · 1× ohne Satz · 🤒 3
  Krank · 🏖 2 Urlaub · 7:30 · 0,00 €`. Zéro erreur console.
- Constat de sol (nouveau, documenté) : le Verlauf de T14-MA-B montre
  désormais les mois de fériés à 0,00 € (heures documentées, non payées
  sans contrat) — miroir exact des puces « FEIERTAG · 0,00 € » du
  Lohn-Monat, voulu par n°104.

Captures locales : `docs/AUTOPILOT/local/t45-d1-verlauf-monat-855.png` ·
`t45-d2-lohnmonat-855-accord.png` · `t45-d3-verlauf-woche-720.png` ·
`t45-d4-legacy-mawochen-720.png` · `t45-d5-sol-restaure-88.png` (dossier
local non versionné, précédent T44) ; les lectures DOM sont citées
ci-dessus verbatim et font foi.

**INVARIANTS.** MONEY : Verlauf = Lohn-Monat au centime, Somme = somme des
lignes (1863), l'euro suivi 88→943→88. TIME : semaine et mois donnent le
même total — chaque journée une seule période. SINGLE_SOURCE :
kategorienLohn reste l'unique autorité, désormais lue par TOUTES les
surfaces (Nachweis, Lohn-Monat ×2, DATEV ×2, CSV ×3, Verlauf ×2,
Lohnabrechnung PDF, PDF Übersicht).

**TEST 45 : CLOS.** Les quatre natures (UP/Krank/Urlaub/Feiertag) calculent
individuellement et en cumul du mois, sur toutes les surfaces de paie.
Défauts : n223 ✔ · n224 ✔ · n225 ✔. Réserve maintenue : écart URLAUB
décoché des 7 contrats non-Vollzeit (pré-existant, constaté, pas touché).

---

## TEST 46 — VERTRAGSART ET LOHNSTEUER — **CLOS (PASS-JOUÉ)** · 2026-08-17

**Spec verbatim (TEST-ULTIME-COMPLET.md:769).** « Teste : chaque type de
contrat · le temps partiel et ses heures contractuelles · la classe
d'imposition · l'effet sur le net. » Autorités : Wortlaut n°64 (Krank payé
UNIQUEMENT Vollzeit ; Urlaub 12/24 dérivé du contrat), n°102 (Steuerklassen
1–6 §38b, colonne DATEV + CSV, **pas** de calcul de retenue — « l'app livre
Brutto + classe »), n°104 (grille Vertragsart × catégorie), Bloc 2.2/§6
(catalogue 36/40/80/100/168 h, volumes configurables), n°144 (report 30.03).
Profil : Administrator. Builds : mesures sur `index-ChI6apXO.js`, re-mesure
du défaut sur `index-Ces0J63c.js`. Sonde : T14-MA-B (posée puis RESTAURÉE).

**A — CHAQUE TYPE DE CONTRAT (catalogue et grille).**
- Stundenlöhne : le sélecteur Vertrag porte « — kein Vertrag — » + les HUIT
  types du catalogue (Geringfügig 36 SAKRA · Geringfügig 40 · Teilzeit 80 ·
  Teilzeit 80 oz · Teilzeit 100 · Teilzeit 100 oz · Werkstudent 80 ·
  Vollzeit 168). Volumes : 8 colonnes, placeholders 36/40/80/80/100/100/80/168.
- Grille n°104 (Konditionen, lue cellule par cellule) : Vollzeit = 5/5 sans
  badge (standard exact) ; les 7 non-Vollzeit = `[UP✓ Krank✗ Urlaub✗ 🎌✓ Büro✓]`
  + badge « abweichend ». Krank✗ = standard n°64 ; **Urlaub✗ = surcharge
  RÉELLE stockée** : `sd.absenzRegeln = { <7 ids non-Vollzeit>: {urlaub:false} }`
  (lu au miroir). La grille et la paie lisent LA MÊME `absenzBezahlt` —
  affichage = règle appliquée (SINGLE_SOURCE).
- Différentiel type de contrat, même MA/mois/build (T14-MA-B, August, 3 Krank
  + 2 Urlaub + 1 Einsatz 7:30 × 18 €) : **kein Vertrag → 0,00 € (88 Somme) ·
  Vollzeit → 855,00 € (135 + Krank 432 + Urlaub 288, T45-D même build) ·
  Teilzeit 80 → 135,00 €** (Krank non payé = n°64, Urlaub non payé = la
  surcharge ci-dessus). Les jours restent DOCUMENTÉS en Teilzeit : puces
  « 🤒 3 Krank · 🏖 2 Urlaub » sur la ligne, damier 24/16, AZK-Ist 47,5 —
  seul l'argent ne suit pas (n°104). Auszahlung = Brutto (aucun Abzug).
  Somme suivie : 88 → 223 (= 88 + 135) → 88 après restauration.
- Legacy Lohn-Grundlage (contrôle latéral) : Brutto Teilzeit 135,00 € =
  module au centime (pas de puces sur cet écran — état accepté depuis T45).

**B — TEMPS PARTIEL ET HEURES CONTRACTUELLES.**
- Nachweis (Teilzeit 80) : « Stand – Arbeitsvertrag: Teilzeit 80 h » ·
  **Sollstunden (Vertrag) 80** · Ist 47,5 (7,5 Einsatz + 24 Krank + 16
  Urlaub — les catégories mêmes non payées comptent dans l'Ist) · AZK Abbau
  +32,5 = 80 − 47,5 · NEU −224,5 · « Unterdeckung: das Konto ist im Minus »
  · le journal AZK motive : « Ist 47,5 h unter Soll 80 h (Vertrag) ».
- Volumes réglables (Bloc 12) : Stundenlöhne teilzeit_80 = 90 → sélecteur
  « Teilzeit 80 h → 90 h », Nachweis « Arbeitsvertrag: Teilzeit 80 h → 90 h »,
  **Soll 90**, Abbau 42,5 = 90 − 47,5. Restauré (miroir revenu à
  `{vollzeit_168:168}`, seule surcharge pré-existante — redondante, =
  défaut catalogue, laissée).
- ⚠ Observation pour TEST 47 : le réglage de volume s'applique à TOUTE la
  chaîne AZK (Vormonat −192 → −222 avec 90 h) — rétroactif sur les mois
  passés. À juger à l'unité AZK.
- Urlaubsanspruch dérivé (n°64.2) : écran Urlaub — Teilzeit 80 →
  **Anspruch 12, Rest 7** (12 − 5 genommen) ; bascule Vollzeit →
  **Anspruch 24, Rest 19** — immédiat, mêmes jours pris. « Übertrag
  verfällt 30.03.2026 » = la date TRANCHÉE (n°144, n132) — pas un défaut.

**C — CLASSE D'IMPOSITION (n°102).**
- Sélecteur StKl : « — » + 6 classes aux libellés légaux §38b exacts
  (1 ledig/geschieden/verwitwet · 2 alleinerziehend (Entlastungsbetrag) ·
  3 verheiratet — höheres Einkommen (mit V) · 4 beide ähnlich · 5 geringeres
  Einkommen (mit III) · 6 zweites Arbeitsverhältnis), aussi dans `title`.
- StKl 3 posée sur T14-MA-B → **CSV mensuel** (module) :
  `"T14-MA-B";3;1;7.50;135.00;0.00;0.00;135.00;0.00;135.00` — et le
  différentiel PAR MA dans le même fichier : T14-MA-C **5** (la classe du
  14.08, cohérence historique), T4-MA-STORNO **vide** (pas de classe → pas
  d'invention). **DATEV** : `3r9br6e;T14-MA-B;3;2026-08;1000;Grundlohn;7.50;135.00`
  — Personalnummer, classe, heures et euros de la même source. Aucune ligne
  catégorie à 0 € (n224 : rien de payé en Teilzeit → pas de ligne).
- Chaque geste StKl est journalisé (n134 re-prouvé sur écritures NEUVES) :
  « Lohnsteuerklasse geaendert — → 3 » (11:48) puis « 3 → — » (11:53),
  auteur + mitarbeiter: T14-MA-B.

**D — EFFET SUR LE NET.**
- La classe ne change RIEN in-app : Brutto/Auszahlung identiques (135,00 €)
  avec StKl — et StKl 3. C'est le n°102 au mot : le calcul de la retenue
  (Programmablaufplan BMF) reste chez le Steuerberater ; l'app livre
  Brutto + classe par les deux portes (CSV + DATEV, mesurées ci-dessus).
- Le « net » de l'app = **Auszahlung = Brutto − Abzüge** (n113) : colonnes
  présentes et justes sur le Lohn-Monat module (0 Abzug ce mois → Auszahlung
  = Brutto, au centime, sur les 3 MA et la Somme) et dans le CSV
  (`Abzuege;Auszahlung`). Le contrat agit sur le net PAR le Brutto
  (différentiel A ci-dessus : 855 ↔ 135 ↔ 0).

**DÉFAUT n°226 — LES RÈGLES DE PAIE CHANGEAIENT SANS TÉMOIN (famille iii,
déclencheur manquant — après n128/n134, la 3ᵉ du genre).**
- **Constat.** Les 7 surcharges `urlaub:false` n'ont NI auteur NI date NI
  motif : Verlauf interrogé toutes périodes/tous domaines — « absenz » 0
  Einträge, « urlaub » (domaine Lohn) 0, « regel » 0. Le tick T45 avait
  lui-même manœuvré la grille (Krank OFF→ON→Standard) : zéro trace. L'écran
  Verlauf promet « Jede Entscheidung der App steht hier: wer, wann, was ».
  Pendant ce temps le MÊME geste legacy trace depuis n134 (mesuré le jour
  même : 14 entrées « Lohnvertragsart geaendert », 3 « Lohnsteuerklasse »).
- **Cause.** `LohnBereich.jsx#KonditionenTab` : `setAbsenzRegel`,
  `absenzStandard`, `setNachweisSatz` (ÜZ + les RÈGLES NZ/SZ/FZ que la paie
  applique), `setRegel`, `setLohnSatz` (le duplicata module de l'écran
  n134 !), `pauseSchreiben`/`setPause`/`addPause`/`delPause`,
  `setKonfig` — tous écrivaient l'état, aucun le journal. Même trou legacy :
  `ZuschlagConfig` (Regeln + liste des FEIERTAGE du n223) et l'éditeur
  Pausenregel des `Stammdaten`.
- **Balayage famille (même commit).** Module KonditionenTab : helper
  journal/spur du n134 (a===b muet, vide = « — », try/catch jamais
  bloquant, sujet dans `ref` — leçon n129 ; porteur module-scope, la règle
  react-hooks/refs refusant `useRef.current` dans une fonction née au
  rendu) ; TOUTES les portes câblées : absenz-regel geaendert ·
  absenz-regeln standard · nachweis-satz geaendert · zuschlag-regel
  geaendert · grundlohn geaendert · fester stundensatz geaendert ·
  pausenregel (geaendert/stufe entfernt/stufe hinzugefuegt) · lohn-regel
  geaendert (Konfig ; zielStundenWoche par spur, sinon une entrée par
  frappe). Legacy : ZuschlagConfig (aktiv/name/prozent/art/von/bis/« tag X »
  + hinzugefuegt/geloescht + **feiertag hinzugefuegt/entfernt** avec datum)
  et Stammdaten-Pausenregel (spur par stufe + entfernt/hinzugefuegt/
  standard). Instrument : `spur` = focus→blur — mes sondes sans blur
  n'écrivent pas (« volumen » 0 Einträge = artefact d'outil, PAS un
  défaut ; un utilisateur réel blur toujours).
- **Banc n226** `src/modules/lohn/__tests__/n226-die-regeln-aenderten-sich-
  ohne-zeugen.test.js` — deux étages, 12 verts. UNIT : les trois blocs
  (KonditionenTab, ZuschlagConfig, Stammdaten) portent le helper conforme
  et chaque porte nommée. KETTE : AMONT la forme exacte émise par la grille
  traverse le VRAI `logEreignis` (magasin MEM seul I/O mocké) et atterrit
  avec ts + akteur ; AVAL `verlaufListe("lohn")` — le lecteur de l'écran —
  rend vertragsart + kategorie intacts, et le domaine Material ne voit rien.
- **Pipeline.** eslint 0 erreur · vitest complet : 7544 verts + 14 FAIL
  TOUS relus (12 timeouts 5000 ms + 2 assertions de DURÉE d'audit.last-200
  — mesures de perf sous 484 fichiers concurrents) ; les 10 fichiers rejoués
  SEULS : **141/141 verts en 4,98 s** (le Lohnlauf 200 MA : 23 s sous
  charge → vert seul) — famille d'instrument, 3ᵉ occurrence, FLAKY.md ·
  build ✓ · deploy ✓.
- **Re-mesure (build NEUF `index-Ces0J63c.js` lu dans le DOM).** Geste réel
  re-joué : case Krank Vollzeit décochée puis « Standard ». Verlauf,
  recherche « absenz » : **2 Einträge** — « absenz-regel geaendert ·
  bezahlt → unbezahlt · vertragsart: Vollzeit 168 h · kategorie: Krank »
  et « absenz-regeln standard · abweichend → Standard · vertragsart:
  Vollzeit 168 h », 17.08.2026 12:15, wilfried_r@yahoo.fr · Administrator,
  richtigstellbar. Le même filtre rendait 0 une heure avant : différentiel
  0 → 2. Grille rendue au standard exact (5/5, badge éteint, aucune
  surcharge vollzeit_168 au miroir) ; les 7 surcharges historiques
  INTACTES. Voisin : Lohn-Monat sol inchangé (T14-MA-B `1× ohne Satz ·
  🤒 3 Krank · 🏖 2 Urlaub · 7:30 · 0,00 €`, Somme 88,00 € ×3 colonnes).
  Zéro erreur console.

**INVARIANTS.** MONEY : le différentiel 0/135/855 est exactement la somme
des catégories payées par le contrat actif ; Somme 88→223→88 à l'euro ;
CSV = DATEV = écran au centime. TIME : AZK Ist 47,5 = 7,5 + 24 + 16, une
journée une période ; Soll suit le contrat (80) puis le réglage (90), Abbau
= Soll − Ist aux deux états. IDENTITY : Personalnummer stable (3r9br6e)
dans DATEV ; la classe suit le MA, pas la ligne. STATUS : unbezahlt ≠
invisible (documenté partout). SINGLE_SOURCE : `absenzBezahlt` seule
autorité grille + paie ; la classe vit sur le MA et sort par les deux
portes sans recalcul.

**RÉSERVE (donnée, pas code).** Les 7 `urlaub:false` sont des données
réelles ANTÉRIEURES à la trace — impossibles à attribuer rétroactivement.
Elles CONTREDISENT le standard n°64 (« Urlaub payé pour tous ») mais la
grille n°104 existe précisément pour dévier consciemment. Décision métier
à Wilfrid : voulues (les garder) ou accidentelles (« Standard » ×7 — 30
secondes, désormais tracé). Pas touché : changer la paie réelle de tous
les non-Vollzeit sans décision humaine serait pire que le statu quo.

**TEST 46 : CLOS.** Les 8 types de contrat existent et paient selon la
grille ; les heures contractuelles font le Soll et se règlent ; la classe
d'imposition porte son sens légal et sort par les deux portes ; le net
in-app est Auszahlung = Brutto − Abzüge et la classe n'y touche pas —
c'est le Steuerberater qui fait le net fiscal. Défaut : n226 ✔ (corrigé,
re-mesuré, différentiel 0 → 2 entrées).

---

## TEST 47 — AZK — **CLOS (PASS-JOUÉ)** · 2026-08-17

**Unité (verbatim).** « Teste le compte d'heures : alimentation, retrait,
solde, report — cohérent avec les heures réellement travaillées. »

**Sonde.** T14-MA-B (celle du T45/T46), posée puis RENDUE le même tick :
Vertrag `teilzeit_80`, volume 80→40 (différentiel), régime ÜZ
azk→zuschlag→azk, corrections Vormonat 10 / 0 / −5 / effacées. Données
réelles d'août : Einsatz confirmé 7,5 h + Krank 24 h + Urlaub 16 h
(Ist 47,5). Captures : `docs/AUTOPILOT/local/t47-a..j-*.png` (10 pièces —
l'outil les avait écrites à la racine du repo, rangées au même tick).

**A — Retrait (Abbau), solde signé.** Volume 80 : panneau `Soll 80 ·
Ist 47,5 · Abbau 32,5 · Vormonat −192 · NEU −224,5` — arithmétique
exacte (80−47,5=32,5 ; −192−32,5=−224,5), « Unterdeckung: das Konto ist
im Minus » affiché. (t47-a)

**B — Alimentation (Aufbau).** Volume 40 (blur réel, tracé
« vertragsvolumen geaendert · — → 40 ») : `Soll 40 · Ist 47,5 ·
Überschreitung 7,5 · Aufbau 7,5 · NEU = Vormonat + 7,5`. L'Ist ne bouge
pas quand le Soll bouge : les heures réelles restent les heures réelles.
(t47-d)

**C — Report (charnière aux deux bouts).** AVANT correctif : Dez
Vormonat −224,5 = Aug NEU −224,5 (sept./oct./nov. vides traversent).
APRÈS correctif : Dez Vormonat 7,5 = Aug NEU 7,5. Le NEU d'un mois EST
le Vormonat du suivant — mesuré aux deux états. (t47-c, t47-j)

**D — Correction manuelle (Wortlaut 47.5).** La main (10) prime sur
l'auto (−72) : panneau 10, NEU 17,5, journal « Korrektur (Hand) »
INTERCALÉE avant le calcul du mois, Verlauf « azk korrektur · -72 → 10 »
richtigstellbar. (t47-f)

**E — Régime ÜZ (Wortlaut 46).** azk : l'excédent va au compte (Aufbau
7,5), ligne ÜZ vide. zuschlag : Ist plafonné au Soll (40), ni Aufbau ni
Abbau, NEU = Vormonat — jamais les deux à la fois. Bascules tracées
(« ueberzeit-regel geaendert » ×2). NB : ici l'« excédent » venait de
Krank non payé → pas de ligne ÜZ payée non plus (grundStunden 23,5 <
Soll) — cohérent : personne n'a TRAVAILLÉ au-delà du contrat. (t47-e)

**F — Cohérence avec les heures réelles.** Ist 47,5 = 7,5 (Einsatz
confirmé, porte `wirk.zaehlt`) + 24 (Krank) + 16 (Urlaub) — les
catégories documentées comptent (n°104), les mouvements AZK eux-mêmes
sont exclus (pas de circularité).

**DÉFAUT n227 (famille ii — chaque consommateur refabriquait SA liste
des mois du compte).** Mesuré : le Vormonat −192 d'août se décompose, à
l'heure près, en Feiertage AUTO-GÉNÉRÉS d'avril (16 h → Abbau 64), mai
(24 h → 56) et juin (8 h → 72) — trois mois SANS la moindre saisie sur
cet homme ; décembre (seul le 25.12 au calendrier) perdait 72 h de plus
(t47-c). Pendant ce temps le journal du MÊME écran ne parcourait que les
mois à Einsätze : « 0 → −32,5 » contre « −192 → −224,5 » au panneau
(t47-b), et le mouvement du mois AFFICHÉ manquait. La règle du code
lui-même (« un compte ne se vide pas parce qu'un mois n'a pas été tenu
dans l'app ») était morte : presque chaque mois allemand contient un
férié. CORRIGÉ : la règle vit UNE fois dans `nachweisMonat` — un mois
sans saisie humaine (Einsatz, Krank/Urlaub genehmigt, Schulung, Büro
validé) rend un azk IMMOBILE marqué `nichtGefuehrt`, annoncé à l'écran
(« Nicht geführter Monat … der Saldo läuft durch », i18n ×6) ; la
chaîne, le journal, le panneau et la série PDF lisent ce même azk ; le
journal parcourt la MÊME fenêtre de mois que la chaîne (bisMonat − 12).
Banc `n227-das-konto-bewegte-sich-ohne-einen-menschen.test.js` : UNIT
(fériés-seuls immobile + kontrolle ; mois TENU : le férié compte dans
l'Ist, n°104 ; Krank genehmigt suffit à tenir un mois) ; KETTE (le vrai
`kategorienAusDaten` alimente la chaîne : mai fériés/juin vide
traversent, juillet Krank compte ; le journal montre juillet SANS
Einsatz et pas mai ; dernier `danach` == NEU du panneau ; la main arrête
la remontée). Re-mesuré build `index-Ct3T4wQJ.js` : Aug Vormonat 0
(avant : −72 au même volume), journal == panneau (0 → 7,5 des deux
côtés), Dez `Abbau —` + hint + Vormonat 7,5 = Aug NEU (t47-j).

**DÉFAUT n228 (famille iii — le geste « champ vidé = je retire ma
correction » n'avait aucun code).** Mesuré : effacer le champ Vormonat
écrivait un **0 MANUEL** (`v === "" ? 0 : +v`) — panneau « — » (un 0
mémorisé affiché comme RIEN), la ligne Korrektur DISPARAISSAIT du
journal (0 == saldo courant → muette), et la chaîne automatique était
irrécupérable depuis l'écran (t47-g). Wortlaut 47.5 : « rien
d'automatique n'est définitif » — c'était le MANUEL qui l'était devenu.
CORRIGÉ : la décision vit dans `nachweis.js#azkMerkSchreiben` — champ
vidé (au BLUR, pattern spur n226 : un « − » en cours de frappe passe par
"" sans rien détruire) → le mémo PART, la chaîne reprend la main, tracé
« … wieder automatisch (Kette) » ; un 0 TAPÉ reste un 0 voulu ; et le
panneau écrit désormais Vormonat/NEU avec `fs` (0 = une information,
règle déjà écrite dans le fichier), Aufbau/Abbau gardent le « — » du
template (0 = pas de mouvement). Banc
`n228-die-korrektur-hatte-keinen-rueckweg.test.js` : UNIT (poser / 0
voulu / retirer — les voisins du magasin restent) ; KETTE (le geste
écran traverse `azkMerkSchreiben` → le VRAI `azkVormonatAuto` rend 10
puis, après retrait, −56 — la chaîne REVIT ; le journal montre la
korrektur posée puis plus, sans trou). Re-mesuré en production,
différentiel A→B→A : pose −5 (panneau −5/NEU 2,5, journal
0→−5→2,5, t47-h) puis champ vidé au blur → panneau 0 auto/NEU 7,5,
journal sans korrektur, Verlauf « azk korrektur · **-5 → automatisch
(Kette)** · wieder automatisch » (t47-i). L'historique d'avant reste
intact (« -72 → 10 », « 10 → 0 »).

**DÉCISION (rétroactivité du volume).** Le réglage de volume s'applique
à TOUTE la chaîne des mois NON clos — Vormonat −192 (vol 80) → −72
(vol 40) mesuré. MOTIF : l'écran l'ANNONCE (« Leeres Feld = Katalogwert;
das AZK-Soll aller Nachweise folgt sofort »), c'est l'Echtzeit du §39,
et la clôture (module `abschluss`) protège par SCHNAPPSCHUSS +
Abweichung — le verrou des mois clos se juge au TEST 53 (déjà dans son
périmètre : « ce qui est verrouillé après clôture »). Pas un défaut à
cette unité.

**Pipeline.** eslint 0 · bancs n227+n228 : 12/12 · vitest complet :
7569 verts + 1 FAIL relu (timeout 5000 ms `interaktion.kollision-cas`
sous 486 fichiers — rejoué SEUL : 7/7 en 1,58 s ; 4ᵉ occurrence famille
instrument, FLAKY.md) · build ✓ `Ct3T4wQJ` · deploy ✓ (version
8a16fb53) · chunk NEUF lu dans le DOM · zéro erreur console.

**Restauration (état rendu).** Volume teilzeit_80 vidé (Katalogwert 80,
blur réel) · Vertrag « — kein Vertrag — » · mémo Vormonat parti PAR le
geste n228 (la porte de sortie que le correctif vient de créer) ·
régime ÜZ « azk » (= défaut ; les deux bascules restent tracées au
Verlauf). Sol re-mesuré : Nachweis « Kein Vertrag hinterlegt », compte
immobile (Vormonat 0 auto, NEU 0) ; Lohn-Monat `T14-MA-B · 1× ohne
Satz · 7:30 · 0,00 €`, **Somme 88,00 €**. Les corrections d'essai ne
laissent AUCUN résidu de données — seules les traces Verlauf (voulues,
richtigstellbar) racontent le passage.

**INVARIANTS.** TIME : chaque heure documentée compte UNE fois dans
l'Ist ; le compte ne bouge plus sur des mois sans fait humain ; NEU =
Vormonat + Aufbau − Abbau exact à chaque état mesuré ; le NEU d'un mois
EST le Vormonat du suivant (mesuré aux deux bouts, avant ET après
correctif). SINGLE_SOURCE : « quel mois meut le compte » a UNE autorité
(`nachweisMonat`) lue par chaîne/journal/panneau/PDF ; la correction
manuelle a UN magasin, avec entrée ET sortie tracées. STATUS : un solde
négatif se SIGNALE (Unterdeckung), un 0 s'écrit « 0 », un mois non tenu
se NOMME.

**TEST 47 : CLOS.** L'alimentation nourrit le compte quand on travaille
au-delà du Soll, le retrait reprend le manque réel, le solde se signe et
se signale, le report court de mois en mois sans invention — et plus
rien ne bouge sans un fait humain. Défauts : n227 ✔, n228 ✔ (corrigés,
re-mesurés en différentiel).

---

## TEST 48 — ZUSCHLÄGE — **OUVERT** (A–F joués · n229 ✔ · n230 ⏳) · 2026-08-17

**Wortlaut (verbatim, TEST-ULTIME-COMPLET.md:783).** « Teste les majorations :
nuit, dimanche, férié, cumuls. Vérifie qu'une règle modifiée **ne réécrit pas
les mois clos**. »

**TICK D'ADOPTION.** Le tick précédent a été tué par le superviseur (limite
d'usage) APRÈS avoir écrit le correctif n229, son banc, le build `DiQc1xYb`
et le déploiement — mais AVANT d'écrire une seule ligne de ledger. Ce tick
adopte ce travail (RÈGLE D'ADOPTION v6) : diff relu, banc relu, pipeline
re-vérifiée, et surtout **la re-mesure de production REJOUÉE** — la capture
`t48-e2` laissée par le tick tué est **blanche** (canevas de capture
défaillant, piège connu). Une preuve illisible ne prouve rien.

### Ce qui était déjà joué (captures du tick interrompu)

| clause | mesure | capture |
|---|---|---|
| nuit + dimanche sur une MÊME Schicht (cumul) | `So 23.08.26 · P-TEST48-ZUSCHLAG · 100 SI · 18:00–02:00 · 7:30` → Grundlohn 135,00 € · **Nachtzuschlag 12,66 € · Sonntagszuschlag 50,63 €** · Einsatz 198,28 € ; mois : Zuschläge 63,28 €, Brutto 621,28 € | `t48-c1` |
| cumul TRIPLE (SZ + NZ + FZ) | Zuschläge **189,84 €** · Brutto 747,84 € · Brutto gesamt 835,84 € | `t48-d1` |
| mois CLOS → photo | Abschluss pris à **547,84 €** (T14-MA-B 459,84 € dont 189,84 € de Zuschläge) | `t48-f1` |
| règle SZ portée à 100 % après la clôture | le calcul VIVANT bouge (Zuschläge **240,47 €**, Brutto 510,47 €, gesamt 598,47 €, le Prüfassistent annonce « Zuschläge 47 % vom Brutto ») | `t48-f2` |

⚠ **CE QUI RESTE À REPROUVER À L'ÉCRAN** : que la PHOTO du mois clos, elle,
n'ait pas bougé (547,84 €) et que l'écart soit NOMMÉ. Les deux captures F
montrent le calcul vivant, pas le bloc Monatsabschluss. Le nom de fichier
l'affirme ; un nom de fichier n'est pas une mesure. Le mois d'août est
d'ailleurs **ouvert** à cette heure (« 16 OFFEN · 🔒 Trotzdem schließen ») —
la clause sera rejouée avec n230.

### DÉFAUT n°229 — LE RÉGIME « ÜZ AUSBEZAHLT » PRIVAIT LE COMPTE SANS JAMAIS PAYER LA MAJORATION — ✔ CORRIGÉ, RE-MESURÉ CE TICK

**Le fait.** Wortlaut 46 : « les heures au-delà du contrat sont PAYÉES avec la
majoration ÜZ et ne vont PAS au compte — jamais les deux à la fois ». Le
Nachweis tenait la moitié du marché : il affichait la ligne ÜZ et plafonnait
l'AZK. La paie, elle, ne connaissait pas cette ligne. Le Mitarbeiter perdait
**le compte ET la majoration**. Famille **(ii) une valeur que personne ne
lit** — la forme exacte du n°224 (« payé par cet écran, jamais sorti par la
porte »).

**Correctif.** LA règle vit une fois, dans `lib/lohn.js#ueberzeitZuschlagFuer`
(`{stunden, prozent, summe}` ou `null`). Trois lecteurs la lisent avec les
MÊMES entrées : `nachweis.js#nachweisMonat`, `modules/lohn/logic.js`
(`berechneLohnMonat` + `maVerlauf`, période « monat » seulement — un seuil
mensuel ne se juge pas dans une semaine) et l'écran legacy `LohnMonatView`
(+ sa sortie DATEV). `grundStunden` = heures PAYÉES du mois (Einsätze
arrondis par ligne PUIS sommés, comme le Nachweis, + catégories payées) ;
`erlaubt=false` (contrat « ohne Zuschläge », Cahier §6) laisse la ligne à
0 € au lieu de la supprimer. Une ligne d'argent à 0 € n'entre pas au DATEV
(doctrine du fichier relu au n°224 : pas de bruit).

**Balayage de famille.** Toutes les surfaces qui portent un Zuschlag ont été
suivies : Lohn-Monat module + legacy, lignes de détail dépliées (sans quoi la
colonne Zuschläge dirait 22,50 € de plus que la somme de ses lignes), CSV,
DATEV, Brutto, Auszahlung, Verlauf, Monatsabschluss. Les six langues de
l'i18n ont reçu les deux chaînes neuves (« Überzeit (Monat) », « über
Vertragsvolumen »).

**Banc** `src/modules/lohn/__tests__/n229-die-ueberzeit-erreichte-nie-die-lohntuer.test.js`
— UNIT (4 cas : dépassement / régime azk / pas de dépassement / « ohne
Zuschläge » à 0 €) ; KETTE (6 cas) : `berechneLohnMonat` porte la ligne,
`nachweisMonat` dit le MÊME argent et garde l'AZK plafonné, `datevZeilen` et
`csvMonat` sortent la majoration, `maVerlauf` monat == Lohn-Monat / woche
sans ÜZ, les catégories payées comptent dans le seuil, et un DIFFÉRENTIEL
régime « azk » où la ligne disparaît et le compte reprend l'excédent. Valeurs
attendues déduites des RÉGLAGES (18 €/h, 25 %, Soll 10), jamais du code.

**RE-MESURE EN PRODUCTION (ce tick, build `index-DiQc1xYb.js` lu dans le DOM).**
Sonde posée puis rendue : T14-MA-B · Std 18 · Vertrag Teilzeit 80 h · volume
teilzeit_80 = 10 h · régime « ÜZ ausbezahlt (+%) ».

*Amont — Nachweis (Stundenzettel) :* `Stand – Arbeitsvertrag: Teilzeit 80 h →
10 h` · Grundlohn 15 Std. · **UEZ – 25 % · 5 · 22,50 €** · NZ – 25 % · 2,81 ·
12,66 € · SZ – 50 % · 5,63 · 50,63 € · **Lohnkosten-Gesamt 355,79 €** ·
AZK : Soll 10 / Ist **10** / Überschreitung 0 / Aufbau **—** (plafonné : payé
ici, donc PAS au compte).

*Aval — Lohn-Monat (module) :* T14-MA-B · 2 Einsätze · 15:00 · Grundlohn
270,00 € · Zuschläge **85,78 €** · Brutto **355,78 €**, et la ligne de détail
neuve **« Überzeit (Monat) · über Vertragsvolumen · 5:00 · ÜZ 25% 22,50 € ·
22,50 € »** — les trois lignes dépliées (135,00 + 198,28 + 22,50) font
exactement le Brutto. Capture `t48-e2b`.

*La porte du Steuerberater :* fichier DATEV téléchargé et relu sur disque —
`3r9br6e;T14-MA-B;;2026-08;8102;Überzeit (ÜZ);5.00;22.50`. C'est très
exactement la ligne qui n'existait pas.

*DIFFÉRENTIEL A → B :* régime remis sur « Überstunden → AZK » sans rien
changer d'autre → Lohn-Monat Zuschläge **63,28 €**, Brutto **333,28 €** (ligne
ÜZ disparue, −22,50 € exacts) ; Nachweis `UEZ – 25 % · —`, Gesamt 333,29 € ;
et le compte reprend la main : Ist 55 / Soll 10 / **Aufbau +45** avec son
entrée de journal « Ist 55 h über Soll 10 h (Vertrag) ». Les deux régimes ne
paient jamais deux fois.

**Pipeline (tick interrompu, re-vérifiée ici).** eslint 0 · vitest complet
**487 fichiers / 7580 tests verts** · build ✓ `DiQc1xYb` · deploy ✓ ·
chunk `index-DiQc1xYb.js` relu dans le DOM ce tick.

### DÉFAUT n°230 — LE STUNDENZETTEL ET LA PORTE DE PAIE NE DISENT PAS LE MÊME EURO — ✅ CLOS (PASS-JOUÉ 17.08, build `index-wQqmnooE.js`)

**Le fait, mesuré ce tick sur la MÊME sonde, au MÊME instant, même build :**

| surface | ce qu'elle dit | qui la lit |
|---|---|---|
| Nachweis / Stundenzettel | **355,79 €** | le Mitarbeiter |
| DATEV `Josan_DATEV_Lohn_2026-08.csv` (somme des Lohnarten 270.00 + 12.66 + 50.63 + 22.50) | **355,79 €** | le Steuerberater, ligne par ligne |
| Lohn-Monat à l'écran · CSV `Brutto`/`Auszahlung` · PDF · Excel | **355,78 €** | ce qui est effectivement versé |

Un centime. Sans le cumul de deux Zuschläge il ne se voit pas ; le TEST 48
existe précisément pour les cumuls. Le même écart existait AVANT n229
(333,29 contre 333,28) — n229 ne l'a pas créé, il l'a rendu visible.

**Cause probable (à prouver au prochain tick).** `lib/lohn.js#zuschlaegeFuer`
rend des euros **non arrondis** par règle (`h*rate*proz/100`) et un `sum`
brut. `nachweisMonat` arrondit CHAQUE ligne au centime puis additionne (12,66
+ 50,63) ; `lohnVoll`/`berechneLohnMonat` additionnent le brut puis
arrondissent (63,28). Même sur UN Einsatz l'écran se contredit déjà : ses
deux lignes affichées (12,66 · 50,63) ne font pas son propre total (63,28).
Invariants touchés : **MONEY** (l'euro versé n'est pas l'euro déclaré) et
**SINGLE_SOURCE** (un fait, deux arrondis).

**Décision de tick.** n230 n'est PAS traité dans le même tick que l'adoption
de n229 : un tick = une unité, et le correctif n229 prouvé méritait d'être
poussé avant tout nouveau code. TEST 48 reste donc **OUVERT** — il ne peut
pas se clore avec un écart d'argent nommé et non corrigé.

### OBSERVATION (pas un défaut) — « au-delà du contrat » n'est pas le même nombre selon la porte

Sur la même sonde : le régime « zuschlag » paie **5 h** au-delà du Soll
(15 h payées − 10), tandis que le régime « azk » verse **45 h** au compte
(Ist 55 − 10, l'Ist comptant aussi Krank 24 h et Urlaub 16 h). Ce ne sont pas
deux réponses à une même question mais **deux faits** : on ne majore pas de
25 % une heure qui n'a pas été travaillée, et un compte d'heures crédite le
temps documenté. Écrit tel quel au DATA-LINEAGE pour que personne ne les
« unifie » un jour par erreur.

### État rendu

T14-MA-B : Vertrag « — kein Vertrag — », StKl —, régime ÜZ « azk » (défaut),
Std vidé. Volume `teilzeit_80` vidé (Katalogwert 80 — le sélecteur réaffiche
« Teilzeit 80 h » sans flèche). Règles de Zuschlag intactes et standard
(NZ 25 · SZ 50 · FZ 125 · ÜZ vide = 25). Sol re-mesuré : `T14-MA-B · 2×
OHNE SATZ · 🤒 3 KRANK · 🏖 2 URLAUB · 15:00 · 0,00 €`, **Somme 88,00 €** —
identique au sol du TEST 47. Objet de campagne conservé et enregistré au
TEST-DATA : Einsatz `P-TEST48-ZUSCHLAG` (So 23.08.26, 18:00–02:00), qui porte
le cumul nuit+dimanche.

**Incident d'outil (pas un défaut applicatif).** Le serveur Playwright
autonome a redémarré en cours de restauration (« Browser is already in use »
puis `about:blank`). Reconnexion, session Josan intacte, même build ; les
écritures déjà faites étaient bien persistées, la restauration a repris là
où elle s'était arrêtée. Consigné ici pour que la prochaine divergence de
mesure ne soit pas imputée à l'application.

---

## TEST 48 · n°230 CORRIGÉ ET RE-MESURÉ — 17.08.2026, build `index-wQqmnooE.js`

### LA CAUSE, une fois nommée

Les deux camps lisaient bien la MÊME autorité (`lib/lohn.js#zuschlaegeFuer`) —
ils se séparaient sur ce qu'ils en faisaient. `nachweisMonat` arrondissait
**chaque ligne de Lohnart** puis additionnait ; `berechneLohnMonat`,
`maVerlauf` et l'écran legacy additionnaient l'**exact** puis arrondissaient
le total. Un fait, deux arrondis. Famille (ii) dans sa forme la plus sournoise :
la valeur était bien lue, et mal recomposée.

### LA DÉCISION, et son motif

**La ligne d'argent est la LIGNE DE LOHNART DU MOIS, et elle s'arrondit UNE
fois, au centime. Un total n'est QUE la somme de ses lignes déjà arrondies.**

MOTIF : c'est le niveau auquel l'argent est *déclaré* (une ligne DATEV par
Lohnart), *imprimé* (le Stundenzettel remis au Mitarbeiter) et *versé* — et
c'était déjà la convention des deux autorités écrites avant nous
(`kategorienLohn` par catégorie, `ueberzeitZuschlagFuer` par mois). L'autorité
unique s'appelle `lib/lohn.js#geldLinie`.

COROLLAIRE écrit dans le code pour que personne ne « corrige » l'inverse :
`zuschlaegeFuer` ne doit PAS arrondir. Ses euros par Einsatz sont la MATIÈRE
de la ligne mensuelle. Arrondir là rouvrirait le n°65.

### LE MÊME DÉFAUT VU DE L'ÉCRAN — trouvé en re-mesurant, corrigé dans le même acte

La première re-mesure a déplacé la ligne du mois de 63,28 à 63,29 € mais a
montré la moitié restante du défaut, exactement celle que le constat de la
veille nommait déjà : la ligne dépliée affichait

    135,00 €  ·  Nachtzuschlag 12,66 €  ·  Sonntagszuschlag 50,63 €  →  198,28 €

Le lecteur additionne ce qu'il voit et trouve 198,29 €. Un total AFFICHÉ est
la somme de ce que sa ligne AFFICHE : `lib/lohn.js#einsatzAnzeigeTotal`, posé
sur les quatre surfaces qui peignent une ligne par Einsatz (écran legacy,
écran module, détail MA-Verlauf, fiche de paie PDF). Capture de l'état
intermédiaire conservée —
`docs/AUTOPILOT/local/t48-n230-a-monatslinie-63-29-aber-zeile-198-28.png`.

### LA MESURE FINALE — sonde T14-MA-B, 2026-08, Std 18 €/h

Sonde volontairement SANS contrat et en régime `azk` : aucune ligne ÜZ, donc
le cumul mesuré est NZ+SZ **seul** — le centime du n°230 nu, sans le n°229
par-dessus. Le dimanche 23.08, 18:00–02:00, porte le cumul nuit+dimanche
(NZ 2,81 h · SZ 5,63 h).

| surface | ce qu'elle dit | preuve |
|---|---|---|
| Nachweis / Stundenzettel — `Lohnkosten-Gesamt` | **621,29 €** | `t48-n230-d-nachweis-lohnkosten-621-29.png` |
| Lohn-Monat à l'écran — `BRUTTO €` | **621,29 €** | `t48-n230-b-lohnmonat-198-29-und-63-29-stimmen.png` |
| CSV `Josan_Lohn_2026-08.csv` — `Brutto`/`Auszahlung` | **621.29** | `t48-n230-exports-621-29.txt` |
| DATEV `Josan_DATEV_Lohn_2026-08.csv` — somme des Lohnarten | 270.00 + 288.00 + 12.66 + 50.63 = **621.29** | idem |
| ligne dépliée So 23.08 — `Gesamt` | **198,29 €** = 135,00 + 12,66 + 50,63 | capture `b` |

**CHARNIÈRE PROUVÉE AUX DEUX BOUTS.** Amont, le document remis au
Mitarbeiter : `Lohnkosten-Std. + Zulagen 621,29 €`. Aval, ce qui est
effectivement versé et déclaré : `Brutto 621,29 €`, et un fichier DATEV dont
les quatre lignes **s'additionnent à leur propre Brutto**. Avant n230 ce même
fichier totalisait 621,29 pendant que la colonne Brutto de son voisin disait
621,28 : un export ne se réconciliait plus avec l'autre.

Non-régression latérale re-jouée dans la même vue : `T4-MA-STORNO` reste à
**88,00 €** (le sol des TEST 44→47, module sans majoration — inchangé).

### La portée du correctif (balayage de famille)

Le motif cherché n'était pas un fichier mais une forme : *« un total d'argent
composé d'euros non arrondis, à côté de lignes qui, elles, s'arrondissent en
s'affichant ou en s'exportant »*.

| lieu | ce qui a changé |
|---|---|
| `lib/lohn.js` | `geldLinie` (l'autorité) + `einsatzAnzeigeTotal` (la règle d'écran) |
| `modules/lohn/logic.js#berechneLohnMonat` | lignes de Lohnart arrondies ; `zuschlagSum` et `brutto` = somme des lignes |
| `modules/lohn/logic.js#maVerlauf` | idem, **par Lohnart** — sans quoi le Verlauf du mois cessait d'égaler le Lohn-Monat, c'est-à-dire la promesse du n°225 |
| `modules/lohn/nachweis.js` | ses `summe` d'argent passent par l'autorité : le résultat était déjà juste, la garantie n'est plus une coïncidence |
| `legacy/App.jsx` — écran, DATEV, CSV, PDF, détail MA | mêmes lignes, même arrondi ; le DATEV legacy n'invente plus ses propres agrégats, il écrit ceux de l'écran |
| `modules/lohn/components/LohnBereich.jsx` | les deux tables par Einsatz affichent la somme de ce qu'elles montrent |

Déjà conformes, vérifiés et laissés tels quels : `ueberzeitZuschlagFuer`
(n°229), `kategorienLohn`, et tout `modules/lohn/buero.js` (qui arrondit à
chaque accumulation).

### Banc — `src/modules/lohn/__tests__/n230-der-euro-hatte-zwei-rundungen.test.js`

Deux étages. **UNIT** : `geldLinie`, le défaut en deux lignes (67,51 par ligne
contre 67,50 par total), la règle d'écran, et le corollaire du n°65 (les euros
de `zuschlaegeFuer` restent exacts). **KETTE** : le plan → `berechneLohnMonat`
→ `datevZeilen`/`csvMonat`/`csvDatev`, et `nachweisMonat` à l'autre bout, avec
l'assertion qui a échoué en production (`nachweis.stdUndZulagen === row.brutto`)
— plus `maVerlauf` pour le n°225, un différentiel (jour de semaine : aucun
résidu, aucun écart possible) et une non-régression à deux Schichten (la ligne
du MOIS s'arrondit une fois, pas deux fois par Schicht).

Les attendus sont dérivés des réglages, jamais de l'implémentation : le cahier
de calcul est écrit en tête du banc (ratio 0,9375 · 16,875 € et 50,625 €, deux
résidus d'un demi-centime exactement — ils disparaissent additionnés avant
l'arrondi, ils existent arrondis par ligne).

**Le banc discrimine** : replacé sur le code d'avant (`git stash` du seul
correctif), **7 de ses 9 cas tombent**, dont le décisif `expected 202.51 to be
202.5`. Un banc qui passe des deux côtés ne prouve rien — celui-ci a été
mesuré des deux côtés.

**Pipeline.** eslint 0 sur les 6 fichiers touchés · vitest complet
**488 fichiers / 7590 tests verts** · build ✓ `wQqmnooE` · deploy ✓ · chunk
`index-wQqmnooE.js` relu dans le DOM (le service worker servait encore
`ClcR357r` : caches purgés puis rechargement — un déploiement n'est pas une
mesure).

### FLAKY consigné (pas un défaut applicatif)

Trois passes complètes de vitest sur cinq ont rendu 2 à 10 échecs, **tous
« Test timed out in 5000ms »**, et l'ensemble des fichiers concernés **change
d'une passe à l'autre** (scanners de sources, `vi.waitFor`). Chacun re-joué
seul : vert. Deux passes complètes vertes de bout en bout. Cause : charge
machine, pas contenu. Écrit au FLAKY.md pour que la prochaine divergence ne
soit pas imputée à l'application.

### État rendu / à rendre

Sonde de mesure encore EN PLACE au moment d'écrire ces lignes : `T14-MA-B`
porte `Std = 18` (elle était vide). **Le sol à restaurer** : Std vidé →
`T14-MA-B` retombe à `2× ohne Satz · 15:00 · 0,00 €` et la Somme du mois à
88,00 €. Objet de campagne conservé : Einsatz `P-TEST48-ZUSCHLAG`
(So 23.08.26, 18:00–02:00).

### TEST 48 · clause F — JOUÉE le 17.08.2026, build `index-wQqmnooE.js`

*« Vérifie qu'une règle modifiée ne réécrit pas les mois clos. »*

Différentiel complet, pris **sur le bloc Monatsabschluss** (c'était l'erreur
des captures f1/f2 : elles montraient le calcul vivant, pas la photo).

| état | geste | photo du mois CLOS | calcul vivant | ce que l'écran dit | preuve |
|---|---|---|---|---|---|
| **A** | août clos par la Geschäftsführung | **709,29 €** | 709,29 € | — | `t48-f3-abschluss-foto-709-29-unveraendert.png` |
| **B** | Konditionen : SZ (Sonntag) **50 % → 100 %** | **709,29 € INTACTE** | 759,91 € | ⚠ « Der Monat hat sich seit dem Abschluss verändert: 709,29 € → 759,91 € (**+50,62 €**). Bitte erklären oder Monat neu abschließen. » | `t48-f4-foto-709-29-intakt-abweichung-genannt-759-91.png` |
| **A'** | SZ remis à **50 %** | **709,29 €** | 709,29 € | ✓ « Unverändert seit dem Abschluss. » | `t48-f5-retour-709-29-unveraendert-alerte-disparue.jpeg` |

**Ce que le retour en A' prouve en plus de la clause** : l'alerte n'est pas un
verrou qui reste allumé — elle s'éteint d'elle-même quand l'écart cesse. Et
comme A' redonne **exactement** 63,29 € de Zuschläge et 709,29 € de Brutto,
elle prouve du même coup que le taux a bien retrouvé sa valeur d'origine :
le sol n'est pas affirmé, il est reconstruit.

L'état B a été rejoué une seconde fois pour la porte d'export (mêmes chiffres
au centime : 759,91 €) — **ce n'est pas un aléa**.

**VERDICT DE LA CLAUSE F : la photo tient.** Une règle modifiée ne réécrit pas
le chiffre du mois clos À L'ÉCRAN, et l'écart est NOMMÉ, chiffré, et rattaché
à une action (« expliquer ou re-clore »).

### DÉFAUT n°231 — la porte d'export ne lit pas le Monatsabschluss

**Mais l'écran n'est pas la seule sortie du mois.** Dans l'état B — mois CLOS,
photo 709,29 €, écart affiché — les deux portes d'export ont été ouvertes :

| fichier | ce qu'il porte | ce que dit la photo |
|---|---|---|
| `Josan_DATEV_Lohn_2026-08.csv` (porte du Steuerberater) | `8101;Sonntagszuschlag;5.63;`**`101.25`** → Σ des Lohnarten **759,91** | 50,63 → 709,29 |
| `Josan_Lohn_2026-08.csv` (ce qui est versé) | `"Summe";;3;19.00;358.00;113.91;288.00;`**`759.91`** | 709,29 |

Les deux fichiers émettent les chiffres de la **nouvelle** règle, sans une
ligne, un en-tête ou un avertissement disant que le mois est clos ni qu'il
s'écarte de sa photo. Le mois clos n'est pas réécrit à l'écran — **il l'est
dans ce qui sort de la maison**, là où l'argent part.

**Famille (ii) — une valeur que personne ne lit.** Le fait existe, il est
calculé, il est affiché ; `modules/lohn/logic.js` (`csvMonat` l.536,
`datevZeilen` l.572, `csvDatev` l.609) ne mentionne « Abschluss » qu'en
commentaire : les trois écrivains recalculent depuis les règles vivantes et
n'ont aucun accès à l'état de clôture. Le comparateur, lui, vit ailleurs —
`modules/abschluss/components/MonatsAbschluss.jsx` l.165.

**La règle n'est pas inventée : elle est celle de l'application**, écrite par
elle-même sur cet écran — *« Beim Schließen wird ein Stand festgehalten —
danach ist jede Abweichung **sichtbar statt unbemerkt**. »* Une porte d'export
qui laisse partir 759,91 € pour un mois clos à 709,29 € rend l'écart
précisément *unbemerkt*.

**DÉCISION (motif)** : n°231 est nommé ici et **non** au TEST 53 — le TEST 53
juge *ce qui est verrouillé après clôture*, tandis que la clause F du TEST 48
juge *l'effet d'une règle modifiée sur un mois clos*, et c'est exactement ce
qui a été mesuré. Le TEST 53 héritera de la charnière, pas de la découverte.

Preuve textuelle des deux fichiers relus sur disque :
`docs/AUTOPILOT/local/n231-exports-mois-clos-759-91.txt`.

### DÉFAUT n°232 — l'Abschluss devenu diplôme dans cinq langues

Trouvé par le balayage de famille du n°231, sur le même écran : les deux
messages de comparaison du Monatsabschluss sont traduits comme s'il
s'agissait d'un diplôme scolaire.

| langue | `Der Monat hat sich seit dem Abschluss verändert` |
|---|---|
| fr | « Le mois a changé depuis **l'obtention du diplôme** » |
| en | « The month has changed since **graduation** » |
| tr | « **Mezuniyetten** bu yana ay değişti » |
| pl | « Miesiąc się zmienił od **ukończenia studiów** » |
| ro | « Luna s-a schimbat de la **absolvire** » |

Idem pour `Unverändert seit dem Abschluss.` : **10 lignes** en tout dans
`src/i18n.auto.js` (l.1656/1658 · 6053/6055 · 10446/10448 · 14847/14849 ·
19217/19219). Le balayage montre que le mal est **borné à ces deux chaînes** :
aucun autre `Abschluss` de l'application n'est traduit en diplôme.

Ce n'est pas cosmétique : c'est la phrase qui prévient qu'un mois payé a
bougé. Un Lohnmanager non germanophone la lit à l'endroit exact où l'argent
diverge, et n'y comprend rien.

### État rendu — le sol est rendu, mesuré

Toutes les sondes de la clause F sont retirées et le sol re-mesuré à l'écran
(`t48-f6-sol-rendu-aout-rouvert-88-00.jpeg`) :

- Konditionen : ÜZ ∅ · NZ 25 · SZ **50** · FZ 125 — relus dans les champs ;
- Stundenlöhne, T14-MA-B, 1re colonne `Std` : **vidée** → la ligne retombe à
  `2× OHNE SATZ · 15:00 · 0,00 €` ;
- **août 2026 ROUVERT** par le chemin réversible de l'application
  (« Monat wieder öffnen »), motif tracé au Verlauf : *« P-TEST48 — Sol rendu
  après la clause F… »*. Le bloc est revenu à sa liste ouverte (`16 OFFEN`) ;
- Somme du mois : **88,00 €** — le sol exact d'avant le TEST 48.

Objet de campagne conservé : Einsatz `P-TEST48-ZUSCHLAG` (So 23.08.26,
18:00–02:00), toujours enregistré au TEST-DATA.

### TEST 48 — ce qui reste avant clôture

La clause F est **jouée et prouvée**. TEST 48 reste **OUVERT** sur les deux
défauts qu'elle a nommés — **n°231** (la porte d'export ne lit pas la clôture)
et **n°232** (l'Abschluss traduit en diplôme) — qui n'ont ni banc, ni
correctif, ni re-mesure. Les défauts n°229 et n°230 sont, eux, clos et
re-mesurés.

### DÉFAUT n°231 — CLOS : la porte d'export lit enfin la clôture

**Correctif** — `abschluss/logic.js#abschlussVermerk` (+ `VERMERK_SPALTEN`,
`vermerkFelder`) : UNE autorité, bâtie sur `abweichungZumSchnappschuss`, celle
que l'écran lit déjà. Les **quatre** portes écrivent ce qu'elle dit, aucune ne
recalcule : `logic.js#csvMonat`/`#csvDatev` (module, 3e paramètre `abschluss`),
`LohnBereich.jsx` (lecture par la MÊME `queryKey` que le bloc Monatsabschluss),
et les deux portes du menu legacy (`App.jsx`, lecture à la demande de
`state:monatsabschluss`).

Trois colonnes **en queue** de ligne — `MonatStatus`, `MonatAbschlussBrutto`,
`MonatAbweichung` — pour que les colonnes 1..n du lecteur positionnel du
Steuerberater ne bougent pas. Le préfixe `Monat` dit que le fait est celui du
MOIS : la photo ne retient que des totaux, jamais un écart par Mitarbeiter.

**DÉCISION (motif)** : *nommer n'est pas verrouiller*. Les montants exportés
restent ceux du calcul vivant. Interdire l'export d'un mois clos serait une
porte de plus (famille i) ; réécrire les chiffres inventerait une règle que le
Wortlaut ne donne pas. La règle appliquée est celle que l'application écrit
elle-même : *« Beim Schließen wird ein Stand festgehalten — danach ist jede
Abweichung sichtbar statt unbemerkt. »*

**DÉCISION (motif)** — corrigée EN COURS DE TICK par la mesure à l'écran : la
première version émettait aussi la photo et l'écart pour un mois **rouvert**,
au motif supposé que « l'écran montre l'écart dès qu'une photo existe ». Faux.
Mesuré en production sur August rouvert : aucune ligne d'écart. Le bloc de
`MonatsAbschluss.jsx` vit sous `geschlossen && ab.schnappschuss`. Le fichier a
été ramené à la règle de l'écran — un mois rouvert est **nommé** `offen`, et
n'est plus comparé à une photo que l'application ne présente plus. Une règle
supposée du produit se vérifie à l'écran avant d'être écrite dans un fichier
qui part chez un tiers.

**RE-MESURE EN PRODUCTION** (build `index-CO6IyF9m.js`, chunk relu dans le DOM).
Le cas exact rejoué : August 2026 **clos** (photo **88,00 €**), puis Std de
T14-MA-B porté à 18 → vivant **709,29 €**, l'écran nommant
« 88,00 € → 709,29 € (**+621,29 €**) ». Les **quatre** portes, lues sur disque :

| porte | signature | queue de ligne |
|---|---|---|
| module DATEV | `8101;Sonntagszuschlag;5.63;50.63` | `geschlossen;88.00;+621.29` |
| module CSV | `"Summe";…;709.29;0.00;709.29` | `geschlossen;88.00;+621.29` |
| legacy CSV | colonne `Abgerechnet` (signature de cette porte) | `geschlossen;88.00;+621.29` |
| legacy DATEV | identique au module — « deux portes, une table » | `geschlossen;88.00;+621.29` |

**Les deux bouts cités égaux** : écran `88,00 € → 709,29 € (+621,29 €)` ·
fichier `MonatAbschlussBrutto=88.00` / `MonatAbweichung=+621.29`, la `Summe`
valant toujours **709.29** — l'argent n'a pas été réécrit.

**Voisin qui passait déjà** (non-régression) : Dezember 2026, aucun
enregistrement de clôture → `;;`, trois champs vides, huit colonnes DATEV à
leur place et montants intacts (`1004;Feiertag;8.00;144.00`). Un `0.00` ici
aurait laissé croire qu'un mois a été arrêté à zéro euro.

**Sol rendu, différentiel A→B→A'** : A August clos 88,00 « ✓ Unverändert » →
B Std 18, vivant 709,29, écart +621,29 nommé → A' Std vidée, vivant **88,00 €**,
« ✓ Unverändert seit dem Abschluss », puis August **ROUVERT** par le chemin
réversible (motif tracé au Verlauf) — retour à `16 OFFEN`, Somme **88,00 €**.
Sonde navigateur (capture des Blob d'export) retirée dans le même tick.

Preuves : `docs/AUTOPILOT/local/n231-correctif-remesure-621-29.txt` ·
captures `t48-n231-a-monat-geschlossen-88-vs-709-29-ecart-621-29.jpeg` et
`t48-n231-b-sol-rendu-aout-rouvert-88-00.jpeg`.

Banc `src/modules/lohn/__tests__/n231-die-exporttuer-liest-den-abschluss.test.js`
(11 cas) : **UNIT** sur la règle du module CLÔTURE (mois inconnu → champs vides
jamais des zéros ; écart signé dans les deux sens ; mois clos sans photo ; mois
rouvert nommé sans écart) et **KETTE** dans les deux sens — le VRAI dépôt ferme
le mois, les VRAIES portes de la paie le nomment, et le chiffre du fichier est
asserté **égal** à celui que l'écran lit (`abweichungZumSchnappschuss`).

*Remarque de banc (pas un défaut applicatif)* : `szenario.27b I7` comptait
`8` colonnes DATEV en dur. Il compte désormais la largeur réelle et vérifie que
chaque ligne a celle de l'en-tête — ce qu'il voulait prouver. Sa fixture ne
produit aucune ligne de données : il n'a jamais prouvé l'échappement du
point-virgule qu'il nomme. Constat consigné, hors périmètre du n°231.

### TEST 48 · n°232 — LE MOT DE LA CLÔTURE DISAIT « DIPLÔME »

**MESURÉ D'ABORD, À L'ÉCRAN, AVANT DE TOUCHER UNE LIGNE** (chunk
`index-CO6IyF9m.js`, français, August 2026 clos photo **88,00 €**, Std de
T14-MA-B porté à 18 → vivant **709,29 €**) :

> ⚠ Le mois a changé depuis **l'obtention du diplôme**: 88,00 € → 709,29 €
> (+621,29 €). Veuillez expliquer ou **compléter à nouveau** pour le mois.

Les chiffres étaient justes — c'est le n°231 qui les a portés jusqu'aux
fichiers. Le **mot**, lui, mentait. `Abschluss` avait été lu dans son sens
scolaire (obtenir un diplôme) et non dans son sens métier (fermer le mois) ;
`abschließen` dans le sens « compléter » et non « clore ». La seule phrase de
l'application qui AVERTIT qu'un mois déjà payé a bougé demandait donc de
**compléter** un mois qu'il faut **re-clore**. LEÇON 48 — un mot est une
assertion, et se teste comme un calcul.

Famille **(ii)** — une valeur que personne ne lit : le fait métier existait,
calculé et affiché, mais la couche de traduction ne le lisait pas et le
remplaçait par un autre.

**BALAYAGE DE FAMILLE.** Le motif n'est pas « une chaîne fausse » mais « le mot
de la fermeture lu dans son sens scolaire ». Le grep du motif (diplôme ·
graduation · mezuniyet · ukończenia studiów · absolvire · conclusion ·
compléter) a nommé **cinq** chaînes allemandes, dans les **cinq** langues —
**25 lignes** de `src/i18n.auto.js`, pas les 10 annoncées au tick précédent :

| chaîne allemande | écran | avant (fr) | après (fr) |
|---|---|---|---|
| `Der Monat hat sich seit dem Abschluss verändert` | Monatsabschluss | l'obtention du diplôme | la clôture |
| `Unverändert seit dem Abschluss.` | Monatsabschluss | l'obtention du diplôme | la clôture |
| `Bitte erklären oder Monat neu abschließen.` | Monatsabschluss | compléter à nouveau | clôturer à nouveau |
| `Die offenen Punkte werden im Abschluss vermerkt.` | Monatsabschluss | en conclusion | dans la clôture |
| `🔒 Kontrolle abschließen` | **Präsenzkontrolle** | Inspection complète | Clore le contrôle |

**LA VALEUR ATTENDUE NE VIENT PAS DU CODE CORRIGÉ.** Elle vient de la
convention **déjà juste** de l'application sur le même fait métier :
`Monats-Abschluss je Mitarbeiter` était rendu depuis toujours « **clôture**
mensuelle » · « monthly **closing** » · « aylık **kapanış** » · «
**zamknięcie** miesięczne » · « **închidere** lunară ». L'application détenait
donc, par langue, **deux rendus justes et cinq faux** du même mot. Le bouton
`🔒 Kontrolle abschließen` est le cas le plus net : sa propre boîte de
confirmation `Kontrolle abschließen?` disait « **Clore le contrôle ?** » tandis
que le bouton promettait « Inspection complète » — deux noms pour un seul acte.

**RE-MESURE EN PRODUCTION** (build `index-CAnXTKTm.js`, chunk relu dans le
DOM). Le cas exact rejoué, **les cinq langues au même écran, aux mêmes
chiffres** :

| langue | ligne d'alerte re-mesurée |
|---|---|
| fr | ⚠ Le mois a changé depuis **la clôture**: 88,00 € → 709,29 € (+621,29 €). Veuillez expliquer ou **clôturer à nouveau** le mois. |
| en | ⚠ The month has changed since **the closing**: 88,00 € → 709,29 € (+621,29 €). Please explain or **close the month again**. |
| tr | ⚠ Ay, **kapanıştan** bu yana değişti: 88,00 € → 709,29 € (+621,29 €). Lütfen açıklayın veya **ayı yeniden kapatın**. |
| pl | ⚠ Miesiąc się zmienił **od zamknięcia**: 88,00 € → 709,29 € (+621,29 €). Proszę wyjaśnić lub **ponownie zamknąć miesiąc**. |
| ro | ⚠ Luna s-a schimbat **de la închidere**: 88,00 € → 709,29 € (+621,29 €). Vă rugăm să explicați sau **să închideți din nou luna**. |

**Les deux bouts cités égaux** : amont `abschluss/logic.js#abweichungZumSchnappschuss`
→ `damals 88` · `jetzt 709.29` · `differenz 621.29` ; aval l'écran →
`88,00 € → 709,29 € (+621,29 €)`, dans chacune des cinq langues. La `Somme` du
mois est restée **709,29 €** pendant toute la mesure : **corriger un mot ne
déplace pas un euro.**

Les deux autres phrases du même écran, re-mesurées : « ✓ **Inchangé depuis la
clôture.** » (mois clos, Std vidée) et « Les points ouverts sont notés **dans la
clôture.** » (mois rouvert, sous « 🔒 Fermer quand même »). Et sur l'autre
écran du balayage, Réalisation → Präsenzkontrolle : « **🔒 Clore le contrôle** »
sur les trois groupes affichés — le bouton nomme enfin l'acte de sa
confirmation. *Le bouton n'a pas été actionné : lire l'étiquette suffit à la
preuve, et fermer un vrai contrôle sortait du périmètre du défaut.*

**Sol rendu, différentiel A→B→A'** : A August clos 88,00 « ✓ Inchangé depuis la
clôture » → B Std 18, vivant 709,29, écart +621,29 nommé dans 5 langues →
A' Std vidée, vivant **88,00 €**, alerte éteinte et phrase verte revenue, puis
August **ROUVERT** par le chemin réversible (motif tracé au Verlauf) — retour à
`16 EN ATTENTE`, Somme **88,00 €**. Langue de l'interface remise sur **DE**, les
libellés allemands intacts (`✓ Situation bestätigen` · `🔒 Kontrolle
abschließen` · `↩ wieder öffnen`).

Preuves : `docs/AUTOPILOT/local/n232-remesure-cinq-langues.txt` · captures
`t48-n232-avant-1/2/3` et `t48-n232-apres-1/2/3/4/5`.

Banc `src/modules/abschluss/__tests__/n232-der-abschluss-war-kein-diplom.test.js`
(13 cas) : **UNIT** sur la surface exportée du traducteur (`ttFor`) — aucune des
cinq chaînes ne rend `Abschluss` dans son sens scolaire, chacune emploie le mot
de fermeture que l'application emploie déjà ailleurs, la référence
`Monats-Abschluss je Mitarbeiter` est citée comme source de la valeur attendue,
et le bouton `🔒 Kontrolle abschließen` doit nommer le même acte que sa
confirmation. **KETTE dans les deux sens** : *amont* — les VRAIS écrans
(`MonatsAbschluss.jsx`, `PraesenzKontrolle.jsx`) remettent bien CES clés à
`tt()`, et aucune clé du panneau n'est absente du dictionnaire dans les cinq
langues (une clé qui dérive ne casse rien visiblement : `tt()` rend l'allemand,
et l'alerte redevient muette en français sans qu'un test rougisse) ; *aval* — le
VRAI `schnappschuss` + `abweichungZumSchnappschuss` produisent l'écart, le VRAI
`euro()` le formate, et la ligne est recomposée **exactement** comme
`MonatsAbschluss.jsx:163-169` la rend, puis comparée caractère pour caractère à
ce qui a été mesuré en production.

*Deux remarques de banc (aucune n'est un défaut applicatif)* : le roumain
conjugue « a închide » en « **Închizi** controlul? » — le motif de fermeture du
banc est `nchi(d|z)`, pas `nchid`. Et `DICT.pl["Brutto"] === "Brutto"` parce que
« brutto » **est** le mot polonais : le banc mesure donc la **présence** de
l'entrée, pas sa différence avec l'allemand — une traduction identique est une
décision, une entrée absente est un oubli.

**CONSTAT LAISSÉ EN L'ÉTAT** (hors famille, hors périmètre) : le bouton
`Monat wieder öffnen` est rendu « **Mois de réouverture** » — un verbe d'action
devenu groupe nominal. Le motif est différent de celui du n°232 (ce n'est pas un
contresens de sens, c'est une nominalisation) et le corriger ouvrirait un
balayage qu'on ne saurait pas borner honnêtement ce tick. Consigné, non touché.

### TEST 48 — CLÔTURE

n°229 ✔ · n°230 ✔ · n°231 ✔ · **n°232 ✔ (clos ce tick)**. Les deux clauses du
TEST 48 sont jouées et prouvées, les quatre défauts corrigés, déployés et
re-mesurés en production. **TEST 48 = PASS-JOUÉ.**

---

## TEST 49 — AUSFALLSCHICHT DANS LE LOHN

> « Vérifie le traitement des Ausfallschichten payées et non payées dans la paie
> du mois. » (docs/TEST-ULTIME-COMPLET.md, TEST 49)

Wortlaut n°55 (04.08.2026) : « non a ausfallschicht bezahl ou unbezalht le ln ne
doit pas etre exclu … dans les ausfallschicht l entreprise recoit les sous .. si
le ausfallschicht est unbezahlt .. l entreprise recoit les sous .. **c est le
mitarbeiter qui ne recevra rien** ».

**Objet** : `P-TEST48-ZUSCHLAG`, conservé du TEST 48 — So 23.08.2026,
18:00–02:00 (7:30 net), T14-MA-B, fonction 100 SI, confirmé 1/1. Une Schicht de
**nuit un dimanche** : c'est le seul gabarit où l'on voit si une majoration
survit ou meurt. Std posé à 18,00 €/h le temps de la mesure, puis effacé.

### La méthode : un seul objet, quatre états

On ne compare pas quatre Schichten différentes — on prend LA MÊME et on ne
change QUE son statut. Tout écart est alors imputable au statut, à rien d'autre.

| état | statut | Somme du mois | T14-MA-B |
|---|---|---|---|
| A | *(normal)* | 709,29 € | 621,29 € — 135,00 + 12,66 NZ + 50,63 SZ + 288,00 ABW |
| B | Ausfallschicht **bezahlt** | 709,29 € | 621,29 € |
| C | Ausfallschicht **unbezahlt** | 511,00 € | **423,00 €** |
| A' | *(rendu)* | 88,00 € | 0,00 € · 2× OHNE SATZ |

### Clause « non payée » — CONFORME, aucun défaut

État C : la Schicht quitte le compte (Einsätze **2 → 1**), et T14-MA-B passe de
621,29 € à **423,00 €** — soit **−198,29 €**, la valeur ENTIÈRE de la Schicht,
Grundlohn ET majorations. Le Mitarbeiter ne reçoit rien : le Wortlaut n°55 est
tenu au centime.

`statusWirkung("Ausfallschicht unbezahlt")` rend `zaehlt:false, lohn:false`, et
le Stundenzettel n'affiche pas la ligne — cohérent avec le traitement de tout
`zaehlt:false` dans l'application (même régime que Storniert, BLOC 3), et avec
l'ordre explicite de ne PAS toucher aux statuts (Wortlaut 53/54). Rien à
corriger, et rien à inventer : la question de la VISIBILITÉ d'une Schicht non
payée chez le Mitarbeiter n'est pas tranchée par le Wortlaut, elle n'est donc
pas tranchée ici.

### Clause « payée » — DÉFAUT n°233

L'écran de paie annonce sa propre règle, en toutes lettres :

> « … Storniert & Ausfall (unbezahlt/offen) zählen nicht · **Ausfall (bezahlt) =
> Grundlohn inkl. Zuschläge**. »

Cette phrase n'est pas une constante : elle suit une **case** des Konditionen,
`Ausfall (bezahlt): Zuschläge einrechnen`, lue à la case elle-même
(`input.checked`, jamais l'innerText) — **COCHÉE** en production.

Une décision humaine, donc. Sauf qu'elle n'atteignait qu'**une porte sur trois**.
Mesuré le 17.08 sur la même Schicht, le même homme, le même mois :

| porte | août 2026, T14-MA-B | lit la case ? |
|---|---|---|
| écran Lohn-Monat | **621,29 €** | oui |
| export DATEV, ligne par Lohnart | **621,29 €** | oui |
| **Nachweis / Stundenzettel** | **558,00 €** | **non** — NZ/SZ à « — » |
| bandeau de coût du Wochenplan | −63,28 € | **non** |

**63,29 € d'écart sur UNE Schicht — entre le document REMIS au Mitarbeiter et la
ligne qui le PAIE.** Le DATEV déclarait `8100 Nachtzuschlag 12,66` et
`8101 Sonntagszuschlag 50,63` que le Stundenzettel du même homme ne mentionnait
pas.

**Famille (ii) — une valeur que personne ne lit.** `lohnEinsatz` était le SEUL
consommateur à recevoir la Konfig. Tous les autres calculent par `lohnVoll`, qui
ne connaissait que `statusWirkung(...).zuschl` — faux par construction pour un
Ausfall bezahlt. Une décision qui n'atteint qu'une porte n'est pas une décision :
ce sont deux règles qui portent le même nom.

Le commentaire du bandeau l'affirmait même noir sur blanc — « un Ausfall bezahlt
garde ses heures sans majoration — **exactement comme au calcul réel** ». La
phrase était fausse depuis que la case existe.

**BALAYAGE DE FAMILLE** — le motif structurel n'est pas un fichier, c'est
*« calculer un euro par `lohnVoll` sans la Konfig »*. Neuf sites : le bandeau du
plan (`App.jsx:3764`), la Wochenbilanz (`:4618`), le Lohn-Monat legacy
(`:6589`, `:6684`), l'agrégat par période (`:6809`), le Stundenzettel legacy
(`:6952`–`:6968`) et **`lib/geld.js:115`**, qui alimente Kosten-Zuordnung,
Rentabilität et le cockpit du Statistiker. Tous réparés par le même geste, sans
toucher à leur code.

**SOLL — et d'où il vient.** Le Wortlaut ne tranche pas si un Ausfall payé gagne
ses majorations : c'est précisément pourquoi une case existe. L'autorité est donc
la case, et la règle est qu'elle vaut pour TOUT LE MONDE. Le défaut par défaut
reste **FALSE** (§2.7), et il n'est pas arbitraire : c'est déjà la convention
écrite sur le même écran pour tout ce qui est *payé sans être travaillé* —
« Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto —
**nackter Grundlohn, ohne Zuschläge** ». Aucune valeur attendue n'a été prise sur
le code corrigé.

**LE CORRECTIF** suit un procédé que l'application pratique déjà trois fois —
`setPausenregel` (règle de pause), `setDurchfuehrung` (constat post-Schicht),
`setBestaetigungsTor` (porte de confirmation) : une règle transversale vit au
moteur bas niveau, écrite UNE fois depuis son sidecar, lue par tous sans voyager
d'appel en appel.

- `lib/lohn.js` — `AUSFALL_BEZAHLT_ZUSCHLAEGE` + `setAusfallBezahltZuschlaege()`
  + `zuschlagPflicht(w)` : LA question, posée une seule fois. `lohnVoll` la pose.
- `modules/lohn/nachweis.js` — `e.wirk.zuschl` → `zuschlagPflicht(e.wirk)`.
- `modules/lohn/repository.js` — appliqué à chaque lecture ET écriture de la
  case, pour qu'un changement porte immédiatement (même en démo, temps réel
  coupé).
- `legacy/App.jsx` — chargé au démarrage, à côté de `setDurchfuehrung` : sans
  cela, le Nachweis calculait sur le défaut tant que l'écran Lohn n'avait pas
  été visité.
- `modules/lohn/logic.js` — la Konfig passée en argument reste **souveraine dans
  les deux sens** (deux bancs existants l'exigeaient, et le correctif a d'abord
  cassé cette garantie : elle est maintenant tenue par un cas de banc explicite).
  Au passage, le recalcul respecte enfin `zuschlaegeErlaubt` : **l'ancien code
  majorait un contrat « ohne Zuschläge »** dès que la case était cochée sur un
  Ausfall bezahlt (cahier §6). Défaut latent, corrigé dans le même geste.

### Re-mesure en production — différentiel sur la case

Build `index-Di9UjY9O.js`, relu dans le DOM (pas seulement au Service Worker).

| case | Lohn-Monat | Nachweis | DATEV | bandeau |
|---|---|---|---|---|
| **COCHÉE** | 621,29 € | **621,29 €** | 621,29 € | **590,03 €** |
| **DÉCOCHÉE** | 558,00 € | **558,00 €** | — | **526,75 €** |

Les portes bougent **ensemble**. Avant, le Nachweis et le bandeau étaient bloqués
sur la réponse « décochée » quoi qu'on décide. Le Stundenzettel documente
désormais `100 SI AUSFALL · NZ 2,81 · SZ 5,63` → `12,66 €` et `50,63 €` : la
Schicht est **nommée comme Ausfall ET payée comme telle**, ce qui n'est pas la
même chose que d'être payée en silence.

**La porte de paie n'a pas bougé d'un centime** pendant toute l'opération :
621,29 € avant, 621,29 € après. *Réparer les lecteurs ne déplace pas le payeur*
(invariant MONEY).

### Banc

`src/modules/lohn/__tests__/n233-die-entscheidung-erreichte-nur-eine-tuer.test.js`
(15 cas). **UNIT** : `zuschlagPflicht` répond pour les cinq statuts × les deux
états de la case, le défaut est FALSE, une Wirkung absente ne donne droit à rien,
et `lohnVoll` rend 135,00 € ou 202,51 € selon la seule case — le statut, lui, ne
bouge pas (`wirk.zuschl` reste `false` dans les deux cas). **KETTE dans les deux
sens** : *amont* — le VRAI `lohnEinsatz` avec sa Konfig réelle, souverain dans
les deux sens, sans cumul possible entre les deux chemins, et refusant de majorer
un contrat `teilzeit_80_oz` ; *aval* — les VRAIS `berechneLohnMonat`,
`nachweisMonat` et `datevZeilen` doivent tomber sur le MÊME euro, case cochée
(202,51 €) comme décochée (135,00 €), plus le différentiel (ce que la case achète
vaut le même euro aux deux portes) et le retour au sol.

*Une remarque de banc, aucune application* : le bandeau du plan écrit « Lohn ≈ »,
somme les totaux exacts et arrondit UNE fois (202,50 €) ; la ligne de paie
arrondit par Lohnart et fait 202,51 €. C'est le corollaire assumé du n°230, pas
une seconde autorité — on exige donc d'une estimation qu'elle bouge avec la
décision et qu'elle n'en soit jamais à plus d'un centime, pas qu'elle arrondisse
comme un bulletin.

### Sol rendu

Case **COCHÉE** (telle que trouvée), statut de la Schicht **vide**, Std de
T14-MA-B **effacé** → `2× OHNE SATZ`, Somme **88,00 €**, August 2026 toujours
**16 OFFEN**. Sonde `URL.createObjectURL` retirée par rechargement
(`window.__cap` = undefined).

Preuves : `docs/AUTOPILOT/local/n233-drei-tueren-ein-euro.txt` · captures
`t49-a0` · `t49-a1` · `t49-b1` · `t49-b2` · `t49-b3` · `t49-c1` · `t49-d1`.

### CONSTAT LAISSÉ OUVERT — n°234, mis en file

Les DEUX changements de statut sont bien entrés au Verlauf avec ancien statut,
nouveau statut, personne, date et heure (Wortlaut BLOC 3). Mais :

- `geplant → Ausfallschicht bezahlt` : le dialogue « Grund für diesen Status? »
  s'ouvre, le motif est saisi et il figure au Verlauf.
- `Ausfallschicht bezahlt → Ausfallschicht unbezahlt` : **aucun dialogue**, donc
  aucun motif — et c'est la transition qui RETIRE sa paie au Mitarbeiter.

Cause lue au code : `wirdStorniert = !istStornoStatus(alt) && istStornoStatus(neu)`
est une **arête d'entrée**. Toute transition *à l'intérieur* de la famille
(bezahlt ↔ unbezahlt, offen → bezahlt, Storniert → Ausfall…) échappe au motif —
et à `meldeStorno`, donc à la **notification du Mitarbeiter**. Or le Wortlaut du
16.07 nomme les quatre états un par un : « lorsqun schicht est storniert, ou
ausfallschicht, ou ausfallschicht nicht bezaht ou ausfallschicht bezallt .il doit
pouvoir recevoir la notification ».

Famille présumée **(iii) — un déclencheur manquant**. **Non clos ici** : le
prouver exige de jouer la cloche du Mitarbeiter, ce qui est une autre chaîne de
preuve que celle du TEST 49 (« dans la paie du mois »). Inscrit en
**RETEST-QUEUE P1** pour être joué avec son standard de preuve, plutôt que fermé
sur une lecture de code.

### TEST 49 — CLÔTURE

n°233 ✔ (corrigé, déployé, re-mesuré en production, sol rendu). Les deux clauses
— payée et non payée — sont jouées et prouvées. **TEST 49 = PASS-JOUÉ.**


---

## RETEST P1 · n°234 — LA FAMILLE AVAIT UNE PORTE D'ENTRÉE, PAS UN ÉTAT

*(unité de RETEST-QUEUE, née du constat laissé ouvert au TEST 49 ; jouée le
17.08.2026 sur `P-TEST48-ZUSCHLAG` · So 23.08.26 · 18:00–02:00 · T14-MA-B ;
corrélation `P-n234-20260817-001`)*

### Ce que la campagne devait prouver

Le Wortlaut du 16.07 nomme les quatre états un par un :

> « lorsqun schicht est storniert, ou ausfallschicht, ou ausfallschicht nicht
> bezaht ou ausfallschicht bezallt .il doit pouvoir recevoir la notification
> qui lui dira juste que le baustelle est storniert. »

La preuve exigée n'est pas dans la paie du mois : elle est **dans la cloche du
Mitarbeiter**. C'est pour cela que le TEST 49 ne l'a pas fermée sur une lecture
de code.

### AVANT — chunk `index-Di9UjY9O.js`

**A0, avant tout geste.** Statut de la Schicht : VIDE (rendu en fin de TEST 49).
Cloche de T14-MA-B, badge **11**, et dedans :
« *P-TEST48-ZUSCHLAG — Ausfall · bezahlt. Dieser Einsatz findet nicht statt.
Grund: TEST 49 — Campagne …* » · **40 Min.**
→ premier constat, gratuit : la journée avait de nouveau lieu depuis 40 minutes
et sa cloche annonçait toujours le contraire.

**A1 · `geplant → Ausfallschicht bezahlt`** (arête d'ENTRÉE). Le dialogue
« Grund für diesen Status? » s'ouvre ; motif saisi ; la cloche porte à la
seconde (« Jetzt ») « Ausfall · bezahlt … Grund: P-n234 A … ». L'entrée
fonctionne — et le message REMPLACE celui du TEST 49 (badge toujours 11).

**A2 · `Ausfallschicht bezahlt → Ausfallschicht unbezahlt`** (transition
INTERNE). Le statut s'écrit. **Aucun dialogue.** Rien d'autre.

**A3, deux minutes plus tard.** Sa cloche : « Ausfall · **BEZAHLT** … Grund:
P-n234 A … » · **2 Min.** Badge **11**, inchangé.
**A4, le même écran, plus bas.** Son plan : `SONNTAG · P-TEST48-ZUSCHLAG ·
18:00-02:00 · **AUSFALL · UNBEZAHLT**`.

> En haut de l'écran sa cloche lui dit qu'il sera payé ; au milieu du même
> écran son plan dit qu'il ne le sera pas. Des deux transitions jouées, la
> seule qui lui COÛTE quelque chose est la seule dont personne ne l'informe.

Captures : `n234-a0` · `n234-a1` · `n234-a2` · `n234-a3` · `n234-a4`.

### Cause — famille (iii), un déclencheur manquant

```
wirdStorniert = !istStornoStatus(alt) && istStornoStatus(neu)
```

Une arête d'**ENTRÉE** : elle ne s'allume qu'au franchissement de la frontière.
Le Wortlaut ne parle pas d'une frontière, il nomme quatre ÉTATS. Ce qui compte
n'est pas d'où l'on vient, mais **où l'on arrive**. La même erreur lue par
l'autre bout donne l'A0 : à la sortie, l'annonce reste et devient fausse.

### Balayage de famille

Motif structurel cherché — *une garde qui teste le franchissement au lieu de
l'état* : `!ist*(alt) && *(neu)`, `const wird*=`, `alt !== neu &&`. **Un seul
site dans tout le dépôt** (`App.jsx:2834`) ; les deux gardes voisines du même
bloc (Verlauf, notification « Problem ») testent bien `altStatus !== neuStatus`,
donc l'état. Le défaut n'a pas de frère — il a un revers, corrigé au même
commit.

### Correctif

La règle quitte le monolithe et rejoint son module, avec son banc :
`stornoMeldungFaellig` (toute ARRIVÉE dans l'un des quatre), `stornoAufgehoben`
(la SORTIE), `hinfaelligeStornoNotifs` (les annonces devenues fausses, ciblage
exact semaine + bloc + jour, prédicat partagé avec `veralteteSchichtNotifs`).
`setDay` décide par le module et câble les deux suites : annoncer, et retirer.
Le motif est demandé sur la **même** règle que la notification — le dialogue
promet « Der Grund kommt in den Verlauf und in die Benachrichtigung ».

### Banc

`src/modules/notifications/__tests__/n234-die-familie-hatte-nur-eine-tuer.test.js`
(19 cas). **UNIT** : les quatre états du Wortlaut, les 4×4 transitions internes,
l'entrée, la sortie, statut vide = geplant, NO-REENTRY (même statut → rien),
exclusion mutuelle des deux règles. **KETTE amont** : `statusWirkung`
(`lib/lohn.js`) établit que `bezahlt → unbezahlt` fait tomber `lohn` de `true` à
`false`, et que les quatre états ont quatre étiquettes distinctes — c'est ce
mot-là que la cloche écrit. **KETTE aval** : les VRAIS `stornoNotifikationen`
avec `wirdGeliefert` / `aktionenFuer` / `zaehleUngelesen`
(`modules/notifications/logic.js`) — le message part au SEUL destinataire, dit
le NOUVEL état, porte un geste, et REMPLACE le précédent au lieu de l'empiler.
**KETTE déclencheur** : le source d'`App.jsx` est lu — la règle est appelée et
ses deux suites sont câblées (c'est la troisième famille de cette campagne :
une règle juste que personne n'appelle).

### APRÈS — chunk `index-6CfVH45m.js` (relu dans le DOM)

| geste | dialogue | cloche de T14-MA-B |
|---|---|---|
| `unbezahlt → bezahlt` (INTERNE) | **s'ouvre** | — |
| `bezahlt → unbezahlt` (**le cas exact**) | **s'ouvre** | « Ausfall · **UNBEZAHLT** … Grund: P-n234 R2 … » · **Jetzt** |

Badge **11 inchangé** : deux transitions internes de suite laissent
**exactement un** message, portant le **dernier** état. NO-REENTRY prouvé à
l'écran, pas seulement au banc. Captures : `n234-r1` · `n234-r2` · `n234-r2b`.

### Ce qui reste — et pourquoi ce n'est pas fermé

Le **revers** (sortie de la famille → retrait de l'annonce) est écrit, tenu par
6 cas de banc et déployé — mais **pas re-mesuré à l'écran** : le serveur
Playwright partagé a cessé de répondre juste après la mesure ci-dessus. Du code
déployé sans preuve écran ne se déclare pas prouvé : ligne **P1 OPEN** en
RETEST-QUEUE, avec le geste exact à jouer. Ce même geste rend le sol
(`P-TEST48-ZUSCHLAG` est resté sur `Ausfallschicht unbezahlt`).

### ✅ n°234 REVERS — RE-MESURÉ EN PRODUCTION, PASS-JOUE (17.08 ~23:25)

Chunk `index-6CfVH45m.js` relu dans le DOM. **Aucune ligne de code touchée ce
tick** : on mesure le correctif `34bad03` tel qu'il est déjà déployé. Profils :
Administrator (Disposition) puis MITARBEITER-ANSICHT `T14-MA-B`. Corrélation
`P-n234-20260817-001`, objet `P-TEST48-ZUSCHLAG` (So 23.08.26, 18:00–02:00).

**AVANT** — Wochenplan KW 34 : carte `AUSFALL · UNBEZAHLT`, `select.st-sel` =
`Ausfallschicht unbezahlt`. Cloche de T14-MA-B : badge **11**, deux entrées
« Baustelle storniert » :

| annonce | objet | jour | âge |
|---|---|---|---|
| « Ausfall · unbezahlt … findet nicht statt. Grund: P-n234 R2 … » | `P-TEST48-ZUSCHLAG` | So 23.08 | 36 Min. |
| « Storniert … findet nicht statt. Grund: P-TEST21 — Endzustand » | `P-TEST17-STORNO` | Mi 19.08 | 1 Tg. |

**GESTE** — un seul : `select.st-sel` → **VIDE** (« — Status — »).

**APRÈS** — la charnière est prouvée aux deux bouts, et à trois écrans :

| bout | écran | mesure |
|---|---|---|
| AMONT | Wochenplan, Kasten | `st-sel` = `""` ; la carte perd `AUSFALL · UNBEZAHLT` et repasse `✓ 1/1` |
| AVAL 1 | cloche de T14-MA-B | badge **11 → 10** ; **zéro** occurrence de `P-TEST48-ZUSCHLAG` |
| AVAL 2 | plan du Mitarbeiter, So 23.08 | l'Einsatz réapparaît normalement, `✓ bestätigt`, sans marqueur d'annulation |

**Le retrait est CHIRURGICAL** — et c'est la moitié qui compte. L'annonce sœur
de la MÊME famille, sur un AUTRE jour (`P-TEST17-STORNO`), est **intacte**, et
les dix lignes restantes sont identiques une à une à celles d'avant, dans le
même ordre. Un retrait qui aurait balayé la famille entière aurait produit le
même badge « 10 » pour une mauvaise raison, en effaçant une annonce encore
vraie. Le contre-exemple était présent dans l'écran : Mi 19.08 porte toujours
`STORNIERT`.

Le constat d'origine — annonce vivante 40 minutes après le retour à `geplant` —
ne se reproduit plus. `EVENT-EFFECT` : ligne `RÉSOLU`. `INVARIANTS` : STATUS et
IDENTITY. Détail chiffré : `STATE-DIFFS` § n°234 REVERS. Captures :
`n234-revers-a1` (avant, 11, deux storno) · `n234-revers-a2` (statut vide) ·
`n234-revers-a3` (après, 10, sœur intacte).

**Piège payé ici, et consigné en LEÇON 40** : relu à l'appel SUIVANT le geste,
le sélecteur affichait encore `Ausfallschicht unbezahlt` — de quoi écrire un
faux défaut « le statut refuse de quitter la famille ». `setDay` écrit par
`mut()`, via le KV : le re-rendu n'était simplement pas revenu. Deux appels plus
loin, sans aucun geste, la valeur était `""`. Une mesure trop tôt accuse
l'application à la place de l'horloge.

**Le n°234 est clos aux deux volets** : l'entrée dans la famille (transitions
internes, `34bad03`) et la sortie. Le sol est rendu du même coup :
`P-TEST48-ZUSCHLAG` est revenue au statut VIDE.

**Sol re-mesuré dans le même tick** (Lohn-Monat, August 2026, profil
Administrator) : `T14-MA-B` **2× OHNE SATZ · 15:00 · 0,00 €** — la Schicht du
dimanche recompte comme Einsatz, puisqu'elle a de nouveau lieu — `T14-MA-C`
0,00 €, `T4-MA-STORNO` 1 · 4:00 · 88,00 €, **Summe 3 · 19:00 · 88,00 €**.
Le sol du n°233 est retrouvé au centime. MONEY : les heures reviennent, aucun
euro ne bouge — T14-MA-B n'a pas de Stundensatz. Capture `n234-revers-a4`.

---

## TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE

> « Un Mitarbeiter bureau **et** chantier. Vérifie : deux Nachweise · deux
> exports · deux comptes d'heures · un jour de congé ne compte jamais deux
> fois · rien ne se mélange. » (docs/TEST-ULTIME-COMPLET.md, TEST 50)

Wortlaut n°143 fait foi : « un mitarbeiter qui trabaille au bureau peu aussi
aller au baustelle..mais dans ce cas il a deux nachweis independant l un de
l autre » — **pas un document fusionné, pas un total commun**.

### Le sujet : personne n'a été fabriqué

`T14-MA-B` (`3r9br6e`) fait RÉELLEMENT les deux en août 2026, dans les données
de production, avant tout geste de campagne :
6 h de Büro validées le 03.08 · 2 Einsätze (20.08, 23.08) · Urlaub genehmigt
24.–28.08 · Krank genehmigt 25.–27.08 · Konditionen Büro `fix 3000 €`,
Büro-Soll 168 h. Aucun semis n'a été nécessaire pour les cinq clauses.

**Sol relu avant le premier geste** (Lohn-Monat, August 2026) : `T14-MA-B`
2× OHNE SATZ · 15:00 · 0,00 € · `T4-MA-STORNO` 1 · 4:00 · 88,00 € ·
**Summe 3 · 19:00 · 88,00 €**. Le sol du n°233/234 est retrouvé au centime.

### Clause A — DEUX NACHWEISE. Joué.

Le sélecteur `🛠 Nachweis Baustelle | 🏢 Nachweis Büro` n'apparaît QUE pour qui
fait les deux (`hatBeides`) — il est là. Les deux documents, même homme, même
mois, mesurés l'un après l'autre :

| | Baustelle | Büro |
|---|---|---|
| Stand – Arbeitsvertrag | `—` | **`Büro-Soll`** |
| Ges. Lohn Stunden | **31 Std.** | **6 Std.** |
| damier `BÜRO` | **—** | **6** |
| damier `URLAUB` | **16** | **—** |
| damier `KRANK` | 24 | — |
| lignes du jour | 7 (20, 23, 24, 25, 26, 27, 28.08) | 1 (03.08) |

Le total commun `31 + 6 = 37` **n'existe nulle part à l'écran**. Captures
`t50-a1`, `t50-a2`.

### Clause B — UN JOUR DE CONGÉ NE COMPTE PAS DEUX FOIS. Joué aux deux bouts.

Le jour d'Urlaub vit dans **UN SEUL** des deux documents : `URLAUB = 16 h` au
Baustelle, `—` au Büro. Et à l'intérieur du document Baustelle la règle tient
déjà : 25, 26, 27.08 portent `Krank` avec la puce **`STATT URLAUB`** — la
catégorie qui a cédé est NOMMÉE, pas escamotée.

**Le cas limite a été joué** (semis `P-TEST50`, 3 h de Büro posées le 24.08,
un jour d'Urlaub, validées puis effacées) : le jour bascule en `Büro`, la ligne
du Büro affiche **`Büro STATT URLAUB`**, le Baustelle passe de 31 → 23 Std et
`URLAUB` de 16 → 8. Le jour compte UNE fois, et l'application dit laquelle a
cédé. Capture `t50-c1`. Semis retiré, ventilation revenue à `6 h / 3000,00 €`.

### Clause C — DEUX COMPTES D'HEURES. Joué par différentiel A→B→A'.

`azkMerkKey` sépare `maId|monat` de `maId|buero|monat`. Prouvé à l'écran, pas
au code : `AZK Vormonat = 40` posé sur le document **Büro** → Büro NEU
`-162 → -122`; bascule sur **Baustelle** → le champ y vaut toujours **`0`**
avec la puce **`AUTOMATISCH`**, NEU `0`. Les 40 h n'ont pas fui. Restauré :
champ vidé, puce `AUTOMATISCH` revenue, NEU **`-162`** — l'état A au chiffre
près. Capture `t50-b1`.

Deux références de Soll pour le même homme et le même mois : `—` (aucun contrat
chantier) contre **168** (Konditionen Büro). Ist **55** contre Ist **6**.
« azk bureau pour bureau .. azk baustelle pour baustelle » tient.

### Clause D — DEUX EXPORTS. Joué, contenu capturé à la porte.

Les octets remis au téléchargement ont été lus aux deux portes :

`Josan_DATEV_Lohn_2026-08.csv` — Lohnart **1000** `Grundlohn`
```
3r9br6e;T14-MA-B;;2026-08;1000;Grundlohn;15.00;0.00;offen;;
74mhuf0;T4-MA-STORNO;;2026-08;1000;Grundlohn;4.00;88.00;offen;;
```
`DATEV-Buero-2026-08.csv` — Lohnart **1010 / 1011**
```
3r9br6e;T14-MA-B;;2026-08;1011;Bürolohn (Fixgehalt);0.00;3000.00
74mhuf0;T4-MA-STORNO;;2026-08;1010;Bürolohn;4.00;60.00
```

Le même homme sort par les DEUX portes, sous des Lohnarten DIFFÉRENTES, avec
des heures différentes (15.00 contre 0.00) et des montants différents (0.00
contre 3000.00) — **jamais additionnés, jamais dupliqués**. Disjonction
vérifiée dans les deux sens : `22zxqsj` (que du bureau) est absent du DATEV
chantier ; `qj97n7h` (que du chantier) est absent du DATEV Büro.

Deux PDF aussi, deux noms qui ne se confondent pas :
`Nachweis_Baustelle_T14-MA-B_2026-08.pdf` (62 799 o) et
`Nachweis_Buero_T14-MA-B_2026-08.pdf` (47 669 o). Marqueurs comptés dans les
octets : `Urlaub` ×12 / `Krank` ×16 côté Baustelle contre ×4 / ×4 côté Büro
(en-têtes du gabarit seuls) — les journées d'absence ne sont QUE dans le
document chantier.

### Clause E — RIEN NE SE MÉLANGE. Joué.

La ventilation `BAUSTELLE (H) | BAUSTELLE (€) | BÜRO (H) | BÜRO (€)` est bien
en colonnes séparées, **sans colonne « Gesamt »**. `T4-MA-STORNO` : 4 h /
**88,00 €** au chantier — exactement la Summe du Lohn-Monat — et 4 h /
**60,00 €** au bureau (4 × 15 €/h), jamais additionnés.
MONEY : aucun euro inventé, aucun compté deux fois. IDENTITY : `3r9br6e` porte
le même id et le même nom dans les deux documents et les deux exports.

### CE QUE LE TEST A TROUVÉ — DÉFAUT n°235

La clause « un jour de congé ne compte jamais deux fois » tient **dans le
Nachweis**. Elle ne tient PAS entre le Nachweis et l'**Urlaub-Verwaltung**.

Mesuré en production, données réelles, semis retiré :

* Urlaub genehmigt `24.–28.08` = 5 jours ouvrés → `URLAUB-VERWALTUNG :
  **GENOMMEN = 5**`
* Krank genehmigt `25.–27.08` → le Nachweis déclasse ces 3 jours et l'écrit :
  `Krank` **`STATT URLAUB`**
* Le Nachweis compte donc **2** jours d'Urlaub réels (`URLAUB = 16 h`)
* L'Urlaub-Verwaltung en a consommé **5**

**Trois jours de congé sont retirés du solde alors que le document de paie du
même homme dit qu'ils n'ont pas été pris.** Le même jour calendaire compte
deux fois : `Krank` dans le Nachweis et le Lohn, `Urlaub consommé` dans le
solde.

Famille **(iii) — le déclencheur manquant**. La règle existe et elle est LUE
(`einTagEineKategorie` / `KATEGORIE_VORRANG`, la puce `STATT URLAUB` s'affiche),
mais elle est calculée au rendu du Nachweis et **rien ne l'apporte au compteur
d'Urlaub**. `genommen` est un compteur STOCKÉ, incrémenté à l'approbation par
`neueUrlaubstage()` et décrémenté au storno ; il n'apprend jamais qu'un fait
postérieur a déclassé un de ses jours.

Le défaut est **antérieur à ce tick** : le semis `P-TEST50` a été effacé avant
la mesure ci-dessus, les 3 jours fantômes viennent du Krank, pas de la campagne.

### n°235 — CE QUI A ÉTÉ ÉCRIT (non encore déployé)

**Une seule autorité sur « qu'est devenu ce jour ».** `belegteTageAusFakten()`
IMPORTE `einTagEineKategorie` du module Lohn au lieu de recopier le barème :
deux tables de priorité pour une même question finiraient par diverger — c'est
le piège SINGLE_SOURCE, et ce module en a déjà payé deux (n°64, n°215).

**Le compteur stocké n'est PAS réécrit en douce.** `genommen` est le
procès-verbal de ce qui a été RÉSERVÉ, et il est éditable à la main. La
convention de cette application est de NOMMER ce qui a cédé — la puce `statt`
du Nachweis — pas de l'escamoter. On affiche donc l'effectif, on garde le
réservé lisible, et on dit quels jours sont revenus et par quoi ils ont été
repris : `gebucht 5 · −3 verdrängt`, survol `2026-08-25 → Krank …`.

**DÉCISION** — le solde rend les jours déclassés au salarié.
**MOTIF** : le Nachweis, qui fait foi pour la paie, dit que ces jours n'ont pas
été pris ; un arrêt de travail ne se paie pas avec ses congés (c'est déjà le
motif écrit dans `KATEGORIE_VORRANG`).

**Balayage de famille — les TROIS écrans du même droit, ensemble** : le tableau
Urlaub-Verwaltung, la fiche individuelle, et **l'écran du Mitarbeiter**
(`legacy/App.jsx#MaStunden`) — celui où l'intéressé lit ses propres congés, et
justement celui que les n°64 et n°215 avaient oublié. `urlaubRest` garde son
comportement d'avant sans le 4e argument : aucun appelant cassé.

Banc `src/modules/verwaltung/__tests__/n235-der-nicht-genommene-urlaub.test.js`
— **17 cas, deux étages**. UNIT par la surface exportée ; KETTE avec le VRAI
module Lohn : `kategorienAusDaten` tranche en amont, la Verwaltung consomme en
aval **exactement** ce qu'il a tranché, et l'assertion croise la frontière dans
les deux sens. Invariant TIME prouvé : `effektiv + verdrängt = gebucht`.
17/17 vert · `eslint` propre · suite complète : 4 fichiers rouges SOUS CHARGE,
tous **verts isolés en 2,6 s** (artefact connu, `FLAKY`) — dont `n163`, le
garde-fou i18n, ce qui confirme les 3 chaînes neuves en 6 langues.

**CE QUI MANQUAIT — RENDU LE 18.08 À 00:17.** Le tick précédent n'avait pas pu
déployer : `wrangler` refusait en environnement non interactif faute de
`CLOUDFLARE_API_TOKEN`, et **du code non déployé n'a jamais rencontré l'écran**.
Le jeton est disponible à ce worker : `npm run deploy` passe (`EXIT=0`, Version
ID `88ba1c48-a496-49c6-a407-f81e6266a9cf`), la production sert désormais
`index-DaSlNqXL.js` — vérifié au `script[src]` de la page, pas à la métadonnée
du Service Worker.

**LA RE-MESURE, AUX TROIS PORTES DU MÊME DROIT.** T14-MA-B, année 2026 :

| écran | ce qu'il dit | l'écart, nommé |
|---|---|---|
| Urlaub-Verwaltung, **tableau** | `Genommen` **2** | puce `−3 verdrängt`, title `Gebucht: 5 · 2026-08-25 → Krank · 2026-08-26 → Krank · 2026-08-27 → Krank` |
| Urlaub-Verwaltung, **fiche individuelle** | `Genommen: 2` | puce `gebucht 5 · −3 verdrängt`, title `2026-08-25 → Krank · 2026-08-26 → Krank · 2026-08-27 → Krank` |
| **MITARBEITER-ANSICHT** → Stunden → `URLAUB & STUNDENKONTO` | `Genommen 2026` **2 Tage** | `GEBUCHT 5 · −3 VERDRÄNGT` |

Trois écrans, **un seul nombre**. C'était le défaut : le tableau et la fiche
disaient `5` — le nombre RÉSERVÉ — pendant que le Nachweis du même homme ne
reconnaissait que 2 jours de congé, les trois autres ayant été mangés par
`Krank`. Le procès-verbal (`gebucht 5`) reste lisible ; il ne décide plus.

**LE RESTE — PREUVE DIFFÉRENTIELLE A → B → A'.** Les trois écrans affichaient
`Rest —` parce que T14-MA-B n'a **aucune Vertragsart**, donc aucun Anspruch
dérivé (`urlaubsAnspruchStandard` rend `null`) : la règle du n°215 dit alors
« — » et non un négatif inventé. Un `Genommen` juste ne prouve pas encore un
`Rest` juste — `urlaubRestAnzeige` est un **autre site d'appel**, et c'est
exactement là qu'un 4e argument s'oublie. Il fallait donc faire apparaître le
Reste, sans rien détruire :

- **A** — Stammdaten, T14-MA-B : `— kein Vertrag —` → `Anspruch —` · `Rest —`.
- **B** — même select basculé sur `Vollzeit 168 h` (chemin applicatif réversible,
  option vide au catalogue) : `Anspruch` **24** *(aus Vertrag)* · `Genommen`
  **2** · `Übertrag` 0 · **`Rest` 22** — au tableau, à la fiche, et
  `Resturlaub verfügbar` **22 Tage** à la MITARBEITER-ANSICHT. L'ancien calcul
  aurait dit `24 − 5 = 19` : **les trois jours sont rendus au salarié**.
- **A'** — retour à `— kein Vertrag —` : `Anspruch —` · `Genommen 2 (−3
  verdrängt)` · `Übertrag 0` · `Rest —`, et le select relu à la source dit
  `— kein Vertrag —`. **Sol identique à A**, aux trois cellules et au select.

**CONTRE-EXEMPLES — un homme sans déclassement ne bouge pas d'un jour.** Dans le
même écran et dans les deux états : `Alain Pierre Nguemnang` `12 · 0 · 0 · 12`
et `T4-MA-STORNO` `12 · 0 · 0 · 12` — aucune puce, aucun mouvement. Le correctif
ne touche que les jours réellement déclassés.

0 erreur console. Chunk mesuré `index-DaSlNqXL.js`.

**VOISIN RE-JOUÉ APRÈS DÉPLOIEMENT (étape 8 du pipeline).** Le déploiement livre
un bundle entier, pas seulement la fonction corrigée : il faut re-mesurer un cas
qui passait AVANT. Lohn-Monat, August 2026, sur le nouveau chunk :
`T14-MA-B 2× OHNE SATZ · 2 · 15:00 · 0,00 €`, `T14-MA-C · 0 · 0:00 · 0,00 €`,
`T4-MA-STORNO · 1 · 4:00 · 88,00 €`, **`Summe 3 · 19:00 · 88,00 €`** — identique
au sol relevé au tick précédent. Invariant MONEY intact : le correctif du solde
de congés n'a pas déplacé un euro.

**VERDICT TEST 50 — PASS-JOUÉ, FERMÉ.** Les clauses A–E l'étaient depuis
`607d5eb` ; la clause « un jour de congé ne compte jamais deux fois » l'est
depuis cette re-mesure. Le curseur passe au TEST 51.

---

## TEST 51 — KLÄRUNG

> « Ouvre une Klärung entre Lohnmanager et Einsatzleiter. Vérifie : la question,
> la réponse, le délai, la résolution, la trace — et que la paie du point
> contesté attend la réponse. » (docs/TEST-ULTIME-COMPLET.md:807)

**Wortlaut de rattachement — BLOC 13** (`docs/MISSION-BLOECKE.md:779-789`, mot à
mot) : « Le Lohnmanager doit disposer d'une liste des cas à clarifier. Il doit
pouvoir communiquer avec l'Einsatzleiter directement depuis le cas concerné.
Statuts suggérés : Klärung erforderlich ; Frage gesendet ; Antwort erhalten ;
geklärt ; **für Lohn freigegeben**. »

**Objets P-\*** : cas `P-TEST51-KLAERUNG · 2026-08 · 4:00 h / 88,00 €` puis
`P-TEST51-REMESURE` sur `T4-MA-STORNO`, août 2026. Les deux clos
(`für Lohn freigegeben`) — inscrits au TEST-DATA.

**Profils réels, pas de raccourci Administrator** : la question part de
**Lohnbuchhaltung** (`akteur = Lohnbüro`), la réponse vient de **Einsatzleitung**
(`wilfried_r@yahoo.fr`), la trace se lit en **Administrator**.

### Le point contesté choisi
`T4-MA-STORNO`, août 2026 — le seul homme du mois qui porte de l'argent :
`1 Einsatz · 4:00 · 88,00 € Grundlohn · 88,00 € Brutto · 88,00 € Auszahlung`,
et dont le Prüfassistent dit lui-même « 1 Schicht(en) mit Stunden, aber ohne
Durchführungs-Nachweis ». Motif du cas, mot pour mot : « Schicht mit Stunden,
aber ohne Durchführungs-Nachweis: bezahlen oder nicht? Lohn kann nicht allein
entscheiden. »

### Clause « la question » — PASS-JOUÉ
Lohn → Klärung → `Fall anlegen` : la carte naît en **`KLÄRUNG ERFORDERLICH`**,
`18.08.2026, 00:27 · Lohnbüro`. Puis `📨 Frage an Einsatzleitung` → statut
**`FRAGE GESENDET`**, la question s'affiche sur le cas (`❓ …`) et la carte dit
« Wartet auf Antwort der Einsatzleitung (Durchführung). »
**Charnière AMONT mesurée** : cloche de l'Einsatzleitung — « Lohn-Klärung:
T4-MA-STORNO · P-TEST51-KLAERUNG · 2026-08 · 4:00 h / 88,00 € » avec le texte
intégral de la question, âge **1 Min.**, et un bouton **`Öffnen`** (pas
seulement `⏰ Erinnerung` — l'acquis du n°52 tient). **NO-REENTRY** : un clic,
**une** notification ; la seconde ligne « Lohn-Klärung » de la cloche est celle
du TEST 30, âgée de 3 Tg.

### Clause « la réponse » — PASS-JOUÉ
Profil Einsatzleitung → Durchführung → section **`KLÄRUNGEN DES LOHNBÜROS (1)`**,
qui porte le nom, le motif ET la question. Réponse envoyée ; la section
**disparaît** aussitôt (la file de l'Einsatzleitung se vide).
**Charnière AVAL mesurée** : le cas passe à **`ANTWORT ERHALTEN`** et affiche
`💬 … — Einsatzleitung, 18.08.2026, 00:31` ; la cloche du **Lohn** passe de
**5 → 6** et porte « Antwort der Einsatzleitung — T4-MA-STORNO », âge
**Jetzt**, avec `Öffnen`. Les deux bouts de la charnière sont cités.

### Clause « le délai » — PASS-JOUÉ
Le fil horodate chaque pas et l'écart se lit : question **00:27** → réponse
**00:31** (**4 minutes**) → décision **00:33** → libération **00:34** (**7
minutes** en tout). Les cloches redisent le même délai en âge relatif
(`1 Min.`, `Jetzt`). Aucune notion de *Frist* n'est promise par le Wortlaut :
rien n'est inventé ici, le délai est **mesurable**, pas *surveillé*.

### Clause « la résolution » — PASS-JOUÉ
`✔ geklärt …` avec décision obligatoire → **`GEKLÄRT`**, `✔ … — Lohnbüro,
18.08.2026, 00:33`. Puis `💶 für Lohn freigeben` → **`FÜR LOHN FREIGEGEBEN`**,
et le cas quitte la liste ouverte (« Keine offenen Fälle — nichts zu klären. »).
Les cinq statuts de la mission ont été traversés dans l'ordre, aucun sauté.

### Clause « la trace » — PASS-JOUÉ
Administrator → Verlauf : **cinq** entrées sous **un même ref `#f63573cd`**,
chacune avec son auteur, son rôle et sa transition —
`lohnklaerung angelegt` (00:27, Lohnbüro · Lohnbuchhaltung, `— → Klärung
erforderlich`) · `lohnklaerung gefragt` (00:27, `Klärung erforderlich → Frage
gesendet`) · `lohnklaerung beantwortet` (00:31, **wilfried_r@yahoo.fr ·
Einsatzleitung**, `Frage gesendet → Antwort erhalten`) · `lohnklaerung geklaert`
(00:33, `Antwort erhalten → geklärt`) · `lohnklaerung freigegeben` (00:34,
`geklärt → für Lohn freigegeben`). Les textes (motif, question, réponse,
décision) sont dans les détails, pas résumés.

### Clause « LA PAIE DU POINT CONTESTÉ ATTEND LA RÉPONSE » — ÉCHOUÉE → défaut n°236 → RENDUE

**Mesure d'origine (chunk `index-DaSlNqXL.js`).** Différentiel sur la condition
« un cas est ouvert » :

| état | ligne T4-MA-STORNO | Monatsabschluss |
|---|---|---|
| A — aucun cas | `1 · 4:00 · 88,00 € · Auszahlung 88,00 €` | `16 OFFEN`, six points |
| B — `Klärung erforderlich` | **identique** | **identique** |
| B' — `geklärt`, PAS libéré | **identique** | **identique** |

La paie n'attendait à aucun moment. Le dernier statut du circuit s'appelle
« für Lohn freigegeben » et ne libérait rien, puisque rien n'était retenu : la
clôture du mois n'avait que six points et aucun ne regardait les Klärungen.

**DÉFAUT n°236 — famille (ii), une valeur que personne ne lit.** Le statut était
écrit, tracé au Verlauf, affiché sur son propre onglet ; aucune porte de la paie
ne le lisait. Même leçon que le 08.08 pour le Prüfassistent, déjà inscrite dans
`abschluss/logic.js` : *un garde-fou qui existe et ne se trouve pas sur le
chemin ne garde rien.*

**Correctif** (`0b25208`) — une seule autorité, `offeneFaelleImMonat`
(`modules/lohn/klaerung.js`), lue par **deux** portes qui ne refiltrent pas :
le **septième** point de clôture `Lohn-Klärungen erledigt` et le bandeau rouge
de l'écran Lohn, dans la forme que l'app emploie déjà pour le verrou
documentaire. **Aucun euro n'est retiré** : un cas porte un Mitarbeiter et un
mois, pas un montant — déduire aurait été inventer une règle.

**RE-MESURE EN PRODUCTION** (chunk **`index-FnGe9bZ7.js`**, Version ID
`d9aca2e1-60f8-4249-b3eb-68cbd2b28baa`), différentiel A→B→A' :

| état | point `Lohn-Klärungen erledigt` | total | bandeau Lohn-Monat | argent |
|---|---|---|---|---|
| A — aucun cas | `✓ in Ordnung` | `16 OFFEN` | absent | `88,00 €` · Summe `19:00 / 88,00 €` |
| B — cas ouvert | **`• 1 offen`** | **`17 OFFEN`** | **`Lohn-Freigabe wartet auf Klärung: T4-MA-STORNO (Klärung erforderlich) — erst wenn der Fall für Lohn freigegeben ist, ist dieser Punkt bezahlbar.`** | `88,00 €` · Summe `19:00 / 88,00 €` |
| A' — libéré | `✓ in Ordnung` | `16 OFFEN` | disparu | `88,00 €` · Summe `19:00 / 88,00 €` |

La porte s'ouvre et se referme avec le cas, et **l'invariant MONEY est intact
aux trois états** : pas un centime déplacé, témoins immobiles
(`T14-MA-B 0,00 €`, `T14-MA-C 0,00 €`). Les six points d'origine sont
inchangés (`4 · ✓ · ✓ · 6 · ✓ · 6`). Sol rendu à l'identique du boot.
0 erreur console.

**VOISIN RE-JOUÉ APRÈS DÉPLOIEMENT (étape 8 du pipeline).** Verwaltung → Urlaub
sur le chunk neuf : `T14-MA-B — · 2 −3 VERDRÄNGT · 0 · —` et témoins
`Alain Pierre Nguemnang 12 · 0 · 0 · 12`, `T4-MA-STORNO 12 · 0 · 0 · 12` —
identiques au sol du n°235 clos au tick précédent.

**VERDICT TEST 51 — PASS-JOUÉ, FERMÉ.** Les cinq clauses sont prouvées à
l'écran, la sixième l'est depuis le correctif n°236 déployé et re-mesuré dans
ce même tick. Le curseur passe au TEST 52.

---

# TEST 52 — ABZÜGE — **PASS-JOUÉ, CLOS** (18.08, workers 10 et 11)

> « Teste les retenues sur salaire : motif obligatoire, montant, trace, effet
> sur le mois. » (docs/TEST-ULTIME-COMPLET.md:816)

Chunk au boot : `index-FnGe9bZ7.js` (lu au `script[src]`). Profils employés :
**Kraftstoff** (il propose), **Lohnbuchhaltung** (elle tranche), **Administrator
→ MITARBEITER-ANSICHT** (l'homme concerné). Objet : le compte carburant de
`T4-MA-STORNO`, seul Mitarbeiter qui produise de l'argent en août (88,00 €).

Wortlaut 25.07 **(24)** : *« si c est confirmer comme Coupure par le lohn
manager le montant e zurucksztezen »* — et, dans le grand scénario n°6 :
*« Aucune retenue salariale automatique … Seulement à ce moment Lohn doit
recevoir la retenue. »*

## SOL AU BOOT

| écran | mesure |
|---|---|
| Lohn (automatisch) → Lohn-Monat, août 2026 | `T4-MA-STORNO 1 · 4:00 · 88,00 € · Abzüge – · Auszahlung 88,00 €` ; `Summe 3 · 19:00 · 88,00 € · – · 88,00 €` |
| Kraftstoff → Belege & Konten | `T4-MA-STORNO −6,98 €` · Verlauf (1) : `storno_vorschuss · « Rückzahlung nicht erfolgt — als fehlendes Geld gebucht » · 14.08. 08:31 · −6,98 €` |
| témoins | `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`, `T14-MA-C 0,00 €` |

## CLAUSE « MOTIF OBLIGATOIRE » — PASS-JOUÉ

Le Kraftstoff propose (`💶 Vom Lohn abziehen`) : la ligne passe à
`⏳ LOHNABZUG VORGESCHLAGEN: 6,98 €` **et le compte reste `−6,98 €`** — proposer
ne coupe rien. À la porte du Lohn, la proposition arrive intacte :
`T4-MA-STORNO · 6,98 € · 2026-08 · Tankbeleg-Differenz · ⏳ WARTET AUF
ENTSCHEIDUNG · vorgeschlagen von Kraftstoff · 01:04`, en-tête `1 OFFEN · 6,98 €`.

Le refus exige son mot, **mesuré à la propriété `disabled` du bouton, pas à son
libellé** :

| valeur du champ « Warum wird nicht abgezogen? » | `Ablehnung senden` |
|---|---|
| vide | **`disabled: true`** |
| trois espaces | **`disabled: true`** |
| « P-TEST52 : Beleg wurde nachgereicht, Differenz wird geprüft » | **`disabled: false`** |

Le garde-fou lit le CONTENU, pas la longueur. Refus envoyé : la ligne devient
`✕ ABGELEHNT` et porte le motif entre guillemets. **Le refus ne déplace pas un
centime** — compte carburant toujours `−6,98 €`, Lohn-Monat toujours
`Abzüge – · Auszahlung 88,00 €`. Et il repart d'où il venait : cloche du
Kraftstoff **7 → 8**, « Lohnabzug abgelehnt — T4-MA-STORNO: 6,98 € NICHT
abgezogen — P-TEST52 : Beleg wurde nachgereicht, Differenz wird geprüft. Die
Differenz bleibt offen. » (`1 Min.`). Preuve : `t52-b1`.

## CLAUSES « MONTANT », « TRACE », « EFFET SUR LE MOIS » — PASS-JOUÉ

Re-proposé (01:07) puis **confirmé** par la Lohnbuchhaltung (01:08).

**Le montant ne change pas de valeur en changeant de main** : `6,98 €` proposé
= `6,98 €` reçu à la porte du Lohn = `6,98 €` retenu = `6,98 €` rendu au compte.

**Trace, aux deux bouts** : la ligne dit `✓ ABGEZOGEN · vorgeschlagen von
Kraftstoff · 01:07 · ✓ Lohnbuchhaltung · 01:08` — qui a proposé, qui a tranché,
quand. Le refus précédent n'est pas effacé : il reste en `✕ ABGELEHNT` avec son
motif, sous la coupure aboutie. Côté carburant, le Verlauf passe (1) → (2) et la
nouvelle écriture NOMME le mois contre lequel elle se solde :
`Lohnabzug · « Tankbeleg-Differenz — mit Lohn 2026-08 verrechnet » · 01:08 · +6,98 €`.

**Effet sur le mois** (`t52-c1`) :

| ligne | Brutto | Abzüge | Auszahlung |
|---|---|---|---|
| `T4-MA-STORNO` | `88,00 €` (inchangé) | **`−6,98 €`** | **`81,02 €`** |
| `Summe` | `88,00 €` | **`−6,98 €`** | **`81,02 €`** |

**Zurücksetzen (Wortlaut 24)** (`t52-c2`) : compte carburant `−6,98 € → 0,00 €`,
et le bouton `Vom Lohn abziehen` DISPARAÎT — le geste ne peut pas se répéter
(NO-REENTRY tenu à l'écran, et au magasin par le refus « Keine offene
Differenz »).

**Invariant MONEY, traversée complète** : les 6,98 € quittent le compte
carburant (`+6,98 €` compensatoire, solde 0) et arrivent dans le mois
(`−6,98 €`, versement 81,02 €). Rien de perdu, rien d'inventé, rien compté deux
fois. Témoins immobiles : `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`,
`T14-MA-B 0,00 €`, `T14-MA-C 0,00 €`. 0 erreur console.

> **LE SOL DE LA CAMPAGNE A CHANGÉ, ET C'EST VOULU.** Août 2026 vaut désormais
> `88,00 € brut / −6,98 € / 81,02 € versés`. Les TESTs 48 à 51 citaient
> `Summe 19:00 / 88,00 €` : ce chiffre reste le BRUT, c'est la colonne
> AUSZAHLUNG qui bouge. Confirmer était le seul geste capable de prouver la
> clause « effet sur le mois » ; il est irréversible et assumé (TEST-DATA).

## CLAUSE « TRACE » — LE TROU : DÉFAUT n°237

En proposant, l'app écrit elle-même au Mitarbeiter :
« 6,98 € — Tankbeleg-Differenz. **Die Lohnbuchhaltung prüft; du wirst
informiert.** »

Sept minutes après un refus tranché et motivé, la cloche de `T4-MA-STORNO`
disait encore exactement cela (`t52-d1`) — et, comme un second Abzug avait
abouti entre-temps, elle annonçait **deux fois le même euro** :

```
Abzug vom Lohn vorgeschlagen   6,98 € — … Die Lohnbuchhaltung prüft; du wirst informiert.    7 Min.
Vom Lohn abgezogen             6,98 € — …, Lohn 2026-08. Dein Kraftstoff-Konto ist wieder ausgeglichen.   4 Min.
```

Un lecteur de cette cloche pouvait légitimement croire qu'on lui avait pris
13,96 €.

**DÉFAUT n°237 — famille (iii), LE DÉCLENCHEUR MANQUANT.** La décision existe,
elle est écrite, tracée, et elle atteint le Kraftstoff-Manager avec son motif.
Elle n'atteint jamais **la personne dont on parlait de couper le salaire**.
`lohnabzugAblehnen` ne s'adresse qu'à `dispo:kraftstoff` ; ni `melde` vers
`ma:`, ni retrait de l'annonce en attente.

**BALAYAGE DE FAMILLE.** Le motif structurel — *une décision terminale sur une
proposition annoncée au Mitarbeiter, qui ne revient pas vers lui* — a été
cherché sur tout l'arbre. La promesse « du wirst informiert » n'existe **qu'à un
seul endroit** du code, et c'est celui qui la rompt. Les trois soeurs respectent
la convention : `lohnabzugVorschlagen` et `lohnabzugBestaetigen` parlent à
`ma:`, et `kraftstoffRepository.ablehnen` (refus d'une demande de carburant,
160 lignes plus haut dans le MÊME fichier) écrit un `melde` vers `ma:` avec
« Kraftstoff-Anfrage abgelehnt » et le `Grund:`. `fahrgemeinschaft.ablehnen` ne
notifie que `dispo:` — mais sa proposition n'annonce rien au Mitarbeiter (les
`ma:` n'arrivent qu'à la confirmation, « du fährst ») : **pas de promesse, donc
pas de promesse rompue.** Une seule occurrence, corrigée.

**CORRECTIF.** `lohnabzugAblehnen` s'adresse à l'homme, **avec le MÊME id** que
la proposition (`ks-lohnabzug-ma:` + id) : l'annonce n'est pas doublée, elle est
REMPLACÉE par son issue — sinon la cloche porterait à la fois une coupure à
l'étude et une coupure abandonnée pour le même euro. Titre `Kein Abzug vom
Lohn`, livré avec ses **cinq traductions** (fr/en/tr/pl/ro). Le texte dit le
montant, le motif de la paie, et que **la dette, elle, reste ouverte** — car
elle pourra être compensée sur une prochaine demande.

**BANC** `src/modules/kraftstoff/__tests__/n237-der-abgelehnte-abzug-erreichte-den-menschen-nie.test.js`,
deux étages, **7/7 verts** ; **rouge-avant 4/7** contre `bbdf9e2` — les 3 qui
passaient déjà tiennent le magasin, la coupure confirmée et le mois voisin, qui
étaient justes : c'est tout le défaut.

- UNIT : le refus part vers `ma:`, avec motif, montant et sort de la dette ;
  l'annonce est remplacée et non doublée (une seule entrée) ; la promesse
  « du wirst informiert » ne traîne plus ; un refus sans mot dit quand même
  l'issue ; un refus impossible ne raconte rien.
- KETTE, les deux sens, sans jamais simuler la logique voisine :
  **Lohn → Kraftstoff** (le geste exact de l'écran de la paie arrive au magasin :
  `abgelehnt`, motif, nom) et **Kraftstoff → Lohn** (le VRAI
  `lohn/logic.js#abzuegeJeMitarbeiter` ne retient rien pour un refus, retient
  10 € pour une confirmation), puis **Kraftstoff → Notifications → cloche**.

**Validation** : lint propre · suite complète **7672/7680** (8 fichiers rouges,
tous des scanners d'arbre en timeout de charge, **101/101 verts isolés** — voir
FLAKY ; les deux qui gardent les traductions, `n163` ⑫ et `n171` ⑨, sont verts)
· build vert `index-CY8XYQjG.js` · `npm run deploy` OK, Version ID
`e6ef83dd-5868-4a6f-ac09-719c9cf17737` · **chunk neuf vérifié en production au
`script[src]`**.

**RE-MESURE — FAITE À MOITIÉ, LE RESTE EN FILE.** Sur le chunk neuf, le refus a
été re-joué côté Lohn (`22zxqsj`, 0,59 €, `✕ ABGELEHNT` + motif). La preuve qui
compte — la cloche du Mitarbeiter — n'a PAS pu être lue : `22zxqsj` s'est révélé
être un **id orphelin** (absent de `sd.mitarbeiter`, donc aucune
MITARBEITER-ANSICHT ne le lit), et le dispositif re-monté sur `daniel-hebinger`
(état A capturé : « Abzug vom Lohn vorgeschlagen … du wirst informiert »,
`t52-e1`) s'est arrêté sur un **serveur Playwright figé** — port ouvert, backend
mort, trois timeouts sur trois outils différents. Drapeau BROWSER-WEDGED posé.

**Du code déployé sans preuve écran ne ferme rien** : n°237 reste OUVERT, TEST 52
reste OUVERT, la proposition de 28,48 € attend son refus (RETEST-QUEUE P1,
TEST-DATA).

## CE QUE CE TICK LAISSE AUSSI, SANS EN FAIRE UN DÉFAUT

L'écran latéral **« Lohn-Monat » de la barre de navigation** (titre
`LOHN-GRUNDLAGE AUGUST 2026`) n'a **ni colonne ABZÜGE ni colonne AUSZAHLUNG** —
il s'arrête à `BRUTTO €` puis `ABGERECHNET`. Ce n'est pas déclaré défaut : cet
écran s'annonce comme la *Grundlage* (l'assiette), et l'assiette est bien le
brut. À trancher au TEST 53 (clôture du mois et DATEV), où la question « quel
écran fait foi pour ce qui est VERSÉ » se pose pour de bon.

**VERDICT AU TICK 10 — NON CLOS.** Trois clauses sur quatre sont prouvées à
l'écran (motif obligatoire, montant, effet sur le mois) ; la quatrième, la
TRACE, l'est du côté des gestionnaires mais pas encore du côté de l'homme —
c'est exactement ce que n°237 corrige et ce que la file P1 doit mesurer.

---

## RE-MESURE DU n°237 — LA CLOCHE DE L'HOMME (18.08, worker 11)

Chunk lu au `script[src]` **avant tout geste** : `index-CY8XYQjG.js` — celui du
correctif. Session retrouvée sur disque (le serveur navigateur avait redémarré :
un seul `about:blank`), **aucun AUTH_BOOTSTRAP**.

### ÉTAT A — la promesse en attente

| écran | mesure |
|---|---|
| Administrator → MITARBEITER-ANSICHT → **Daniel Hebinger** → cloche | badge **6** ; « **Abzug vom Lohn vorgeschlagen** — 28,48 € — Tankbeleg-Differenz. **Die Lohnbuchhaltung prüft; du wirst informiert.** » · `21 Min.` (`n237-A`) |
| Lohn → Abzüge | `daniel-hebinger · 28,48 € · 2026-08 · Tankbeleg-Differenz · ⏳ WARTET AUF ENTSCHEIDUNG`, en-tête **`1 OFFEN · 28,48 €`** (`n237-A2`) |
| Kraftstoff → Belege & Konten | `daniel-hebinger −28,48 €` + badge `⏳ LOHNABZUG VORGESCHLAGEN: 28,48 €` ; témoins `22zxqsj −0,59 €`, `T4-MA-STORNO 0,00 €` (`n237-A3`) |

### LE GESTE — un refus motivé, par la vraie porte

Le motif reste une exigence sur ce chunk : `Ablehnung senden` naît
**`disabled: true`**, et ne s'ouvre qu'une fois le champ « Warum wird nicht
abgezogen? » rempli (`disabled: false`). Motif envoyé :
*« P-TEST52 n237 : Beleg nachgereicht, Differenz wird mit dem Mitarbeiter
geklaert »*.

### ÉTAT B — la parole tenue

| écran | mesure |
|---|---|
| **cloche de Daniel Hebinger** | « **Kein Abzug vom Lohn** — 28,48 € — Tankbeleg-Differenz. Nicht vom Lohn abgezogen — *P-TEST52 n237 : Beleg nachgereicht, Differenz wird mit dem Mitarbeiter geklaert*. **Die Differenz bleibt offen.** » · âge **`Jetzt`** (`n237-B2`) |
| **comptage, filtre « Alle »** | `Abzug vom Lohn vorgeschlagen` : **0 occurrence** · `Kein Abzug vom Lohn` : **1 occurrence** · badge **6 → 6** |
| Lohn → Abzüge | `daniel-hebinger · 28,48 € · ✕ ABGELEHNT` + motif entre guillemets ; l'en-tête `1 OFFEN · 28,48 €` a **disparu** (`n237-B1`) |
| Kraftstoff → Belege & Konten | `daniel-hebinger` **toujours `−28,48 €`** ; le badge `⏳ LOHNABZUG VORGESCHLAGEN` cède la place au bouton `💶 Vom Lohn abziehen` — la dette reste offerte à une prochaine proposition (`n237-B3`) |
| Lohn-Monat, août 2026 | `Summe 3 · 19:00 · 88,00 € · – · 88,00 € · **−6,98 €** · **81,02 €**` — **identique au sol** (`n237-B4`) |

**L'annonce n'a pas été doublée, elle a été REMPLACÉE.** C'est la mesure qui
compte : le badge ne bouge pas (6 → 6), l'ancienne promesse est introuvable sous
le filtre le plus large, et la nouvelle entrée est seule. Un homme qui ouvre sa
cloche ne peut plus lire à la fois « on examine une coupure » et « on y a
renoncé » pour le même euro.

**Contre-épreuve — un refus ne prend pas un centime.** Le compte carburant reste
`−28,48 €` au centime près et le mois reste `88,00 € / −6,98 € / 81,02 €` : les
28,48 € refusés n'ont écrit **aucun** mouvement, nulle part. Témoins immobiles
(`22zxqsj −0,59 €`, `T4-MA-STORNO 0,00 €`). **0 erreur console.**

**Invariants rendus** : **MONEY** (aucun euro perdu, inventé ni compté deux
fois — le seul Abzug du mois reste celui de 6,98 € confirmé au tick 10) ·
**STATUS** (le même Lohnabzug dit désormais la même chose aux trois lectures :
`abgelehnt` au magasin, `✕ ABGELEHNT` à la paie, « Kein Abzug » à la cloche —
plus de troisième version périmée).

**VERDICT TEST 52 — PASS-JOUÉ, CLOS.** Les quatre clauses du Wortlaut sont
prouvées à l'écran : **motif obligatoire** (mesuré à `disabled`, pas au libellé)
· **montant** (6,98 € identique aux quatre points de la chaîne ; 28,48 € rendu
intact au refus) · **trace** aux trois bouts — proposant, décideur, **et la
personne concernée** · **effet sur le mois** (`88,00 € · −6,98 € · 81,02 €`).

**DÉFAUT n°237 — CLOS.** Écrit, banc à deux étages 7/7 (rouge-avant 4/7),
déployé, **et re-mesuré à l'écran des deux côtés de la charnière**.

> **LEÇON.** Une promesse d'écran (« du wirst informiert ») est une dette de
> parole, et elle se solde à l'endroit où elle a été contractée : dans la même
> cloche, sous le même identifiant. Remplacer plutôt qu'ajouter n'est pas un
> détail d'ergonomie — c'est ce qui empêche deux états contradictoires du même
> euro de coexister sous les yeux de celui que ça paie.

---

# TEST 53 — LOHN-MONAT, MONATSABSCHLUSS ET DATEV — **JOUÉ** (18.08, worker 12)

**Wortlaut du TEST** (`docs/TEST-ULTIME-COMPLET.md:823`, lu verbatim) :
« Clôture un mois. Vérifie : le récapitulatif du mois · l'export DATEV (séparé
bureau/chantier) · ce qui est verrouillé après clôture · ce qui reste
modifiable · la réouverture si elle existe, avec sa trace. »

Joué en production sur **août 2026**, profil **Administrator**, chunk vérifié au
`script[src]` avant chaque geste : `index-CY8XYQjG.js` (mesure), puis
`index-BRufC70E.js` (re-mesure du correctif). **0 erreur console.**

## La question laissée ouverte au TEST 52 est tranchée

Le TEST 52 demandait : *quel écran fait foi pour ce qui est VERSÉ ?* Il y a
**deux écrans qui s'appellent tous deux « Lohn-Monat »**, et ils ne répondent
pas à la même question :

| | barre latérale → **Lohn-Monat** (legacy) | **Lohn (automatisch)** → onglet **Lohn-Monat** (module) |
|---|---|---|
| titre réel | `LOHN-GRUNDLAGE AUGUST 2026` | `LOHN-MONAT — AUTOMATISCH` |
| colonnes | … BRUTTO € · ABGERECHNET | … BRUTTO € · **ABZÜGE** · **AUSZAHLUNG €** |
| août 2026 | `Summe 3 · 19:00 · 88,00 € · – · 88,00 €` | `… 88,00 € · −6,98 € · **81,02 €**` |
| portes | CSV exportieren · DATEV-Export · Drucken | PDF · Excel · CSV · DATEV |

**DÉCISION (motif)** : l'écran qui fait foi pour ce qui est VERSÉ est celui du
**module** — c'est le seul qui porte la colonne `AUSZAHLUNG` et le seul dont le
DATEV émet la ligne d'Abzug (`Lohnart 2000`, `−6.98`). Le legacy dit ce que son
titre annonce : la **Grundlage**, le brut. Les deux sont cohérents — le brut est
identique au centime des deux côtés — mais **ils écrivent un fichier du même
nom** (`Josan_DATEV_Lohn_2026-08.csv`) avec un contenu différent. Noté en
DATA-LINEAGE ; ce n'est pas une double autorité sur un même fait (brut ≠ versé),
c'est une **collision de noms de fichiers** à surveiller.

## Clause 1 — le récapitulatif du mois : **PASS-JOUÉ**

`Summe 3 Mitarbeiter · 19:00 · 88,00 € brut · −6,98 € · 81,02 € versés`, sol
identique à celui des TESTs 48–52. Le **Prüfassistent** annonce au-dessus
`⚠ 4 SCHWERE PUNKTE OFFEN` et nomme chaque homme et chaque point.

## Clause 2 — DATEV séparé bureau/chantier : **PASS-JOUÉ**, un défaut nommé

La séparation existe et est réelle — **deux fichiers, deux Lohnarten, deux
montants** :

| | fichier | Lohnart | août 2026 |
|---|---|---|---|
| chantier | `Josan_DATEV_Lohn_2026-08.csv` | `1000` Grundlohn, `2000` Abzüge | 88,00 € − 6,98 € |
| bureau | `DATEV-Buero-2026-08.csv` | `1010` Bürolohn, `1011` Fixgehalt | 135,00 + 3 000,00 + 60,00 = **3 195,00 €** |

La `Steuerklasse` sort bien des deux côtés (Wortlaut n°102 : `T14-MA-C` = `5`).

**MAIS** — mesuré en différentiel dans le même tick, le mois passant de `offen`
à `GESCHLOSSEN` sous les yeux de l'écran :

```
porte CHANTIER   …;Grundlohn;4.00;88.00;offen;;
              →  …;Grundlohn;4.00;88.00;geschlossen;88.00;0.00

porte BÜRO       Personalnummer;…;Stunden;Betrag
              →  Personalnummer;…;Stunden;Betrag        ← OCTET POUR OCTET IDENTIQUE
```

**DÉFAUT n°238 — la cinquième porte se taisait sur le mois.** 3 195,00 € de
Bürolohn partaient chez le Steuerberater sans un mot sur l'état du mois,
pendant que le fichier voisin, pour le **même mois** et la **même clôture**, le
disait. Famille **(ii)** — le fait existe (`abschlussVermerk`), il est calculé,
il est affiché ; la porte ne le lit pas. Le n°231 avait traité les **quatre**
portes qu'il connaissait ; celle du Büro, ouverte plus tôt par le n°143, est une
**cinquième** que la règle n'a jamais atteinte.

**Aggravant, et c'est la leçon** : le banc `buero-getrennt.test.js` recopiait
l'en-tête du chantier **à la main**. Quand le n°231 a ajouté ses trois colonnes,
la copie est restée figée — le banc **exigeait donc que le Büro n'ait PAS** ce
que le chantier venait de gagner. Il gardait le défaut au lieu de l'interdire.

**CORRIGÉ, DÉPLOYÉ, RE-MESURÉ AUX TROIS ÉTATS DU MOIS** (chunk
`index-BRufC70E.js`, Version ID `d746948d-b178-45bc-8d0a-1420a11be602`) :

| état du mois | `MonatStatus` | `MonatAbschlussBrutto` | `MonatAbweichung` | Betrag |
|---|---|---|---|---|
| ouvert (A) | `offen` | — | — | 135,00 / 3000,00 / 60,00 |
| clos (B) | `geschlossen` | `88.00` | `0.00` | **identiques** |
| rouvert (A′) | `offen` | — | — | **identiques** |

**Nommer n'est pas réécrire** : les trois montants du Büro sont au centime les
mêmes aux trois états. Invariant **MONEY** tenu. Voisin re-joué sur le chunk
neuf (porte chantier legacy, même mois clos) : `geschlossen;88.00;0.00`,
inchangé — aucune régression.

## Clause 3 — la réouverture et sa trace : **PASS-JOUÉ**

Le bouton `Monat wieder öffnen` ouvre un champ **`Warum wird der Monat wieder
geöffnet?`**, et le bouton de confirmation `Öffnen` naît **`disabled: true`** —
mesuré au **`disabled`**, pas au libellé. Motif saisi → `disabled: false` → le
mois repasse à `16 OFFEN`.

Et la trace **cite le motif mot pour mot** : au re-verrouillage, le panneau
affiche **« 11 Einträge im Verlauf · zuletzt geöffnet: „P-TEST53 —
Wiedereroeffnung zur Pruefung des DATEV-Exports (Kampagne n238), Sol wird
danach wiederhergestellt“ »** — compteur passé de **9 → 11** sur mes deux
gestes. Capture `t53-b1-monat-geschlossen-trace-11-eintraege.jpeg`.

**La clôture forcée dit ce qu'elle laisse derrière elle** : le mois avait
`16 OFFEN` (4 Bestätigungen + 6 LN + 6 Lohn-Auffälligkeiten) ; une fois fermé
le panneau écrit **« ⚠ Beim Schließen waren noch 16 Punkte offen. »** — la photo
est prise malgré tout, et elle porte le compte de ce qui manquait.

## Clause 4 — ce qui reste modifiable : **PASS-JOUÉ**

La photo fige `3 MA / 19:00 / 88,00 €` et l'écran annonce **« ✓ Unverändert seit
dem Abschluss »**. Le calcul, lui, reste **vivant** : c'est le design assumé
depuis le TEST 48 — l'écran ne verrouille pas, il **compare** et nomme l'écart.

> **RÉSERVE — la photo ne retient que le BRUT.** `schnappschuss` fige
> `summe.brutto` (88,00 €), jamais l'`AUSZAHLUNG` (81,02 €). Un Abzug modifié
> après clôture ne peut donc pas être détecté par `abweichungZumSchnappschuss` :
> le mois continuerait d'afficher « unverändert » pendant que le versé aurait
> bougé. Non joué ce tick (il faudrait déplacer un Abzug réel sur un mois clos) —
> **inscrit en RETEST-QUEUE P1**.

## Clause 5 — ce qui est verrouillé après clôture : **DÉFAUT n°239, OUVERT**

C'est ici que le TEST 53 ne ferme pas.

La règle **existe et est juste** : `korrekturPruefen` (§5.2) — profil autorisé,
motif obligatoire, et la correction entre au Verlauf **sous son nom** (« späte
Korrektur » / « Nachtrag nötig »). `durchfuehrungRepository.setzen` l'appelle
correctement via `korrekturKontext`.

**Mais la Präsenz-Kontrolle ne l'appelle jamais.** Mesuré à l'écran, sur
`P-TEST17-STORNO · Do 20.08.26`, **dans un mois fermé trois minutes plus tôt** :

- état avant : `VOM EINSATZLEITER BESTÄTIGT · wilfried_r@yahoo.fr ·
  **16.08.2026, 17:17**` ;
- un clic sur `↩ wieder öffnen` → `ABWEICHUNG GEMELDET` ;
- **aucun dialogue, aucun `prompt`, aucun `confirm`** (sonde installée avant le
  geste : le journal des demandes est resté **vide**), **aucun motif**, **aucun
  contrôle de profil** ;
- au Verlauf : `kontrolle offen · bestaetigt → offen`, **sans Grund**, sous le
  nom ordinaire — indiscernable d'une réouverture dans un mois ouvert ;
- et en restaurant l'état, l'attestation d'origine est **définitivement
  écrasée** : `18.08.2026, 02:08` a remplacé `16.08.2026, 17:17`.

Cette Präsenz est, de l'aveu même du code (n°95), **« die Grundlage der
LN-Prüfung »** : les heures réellement faites, celles qui justifient le Nachweis
puis la facture. Famille **(iii) — un déclencheur manquant** : la règle est
écrite, elle est lue, et **rien ne l'appelle quand le fait arrive** par cette
porte. Même forme que le n°236 et le n°233 : une décision qui n'atteint qu'une
porte sur les deux qui la commandent.

**Inscrit en RETEST-QUEUE P0** (traçabilité d'un mois clos et payé).

## Invariants rendus

**MONEY** — 3 195,00 € (Büro) et 88,00 € / −6,98 € / 81,02 € (chantier) : aucun
euro perdu, inventé ni compté deux fois aux trois états du mois. **STATUS** — le
même mois dit désormais la même chose à ses **cinq** portes d'export et à
l'écran. **SINGLE_SOURCE** — un seul `abschlussVermerk` ; la porte du Büro le
**lit**, elle ne le recalcule pas (prouvé au banc : les trois colonnes de queue
des deux fichiers sont assertées **égales**).

## Sol rendu

`Lohn-Monat 88,00 € · −6,98 € · 81,02 €` · `Monatsabschluss : 16 OFFEN` (mois
**ouvert**, comme au boot) · `P-TEST17-STORNO` de nouveau `VOM EINSATZLEITER
BESTÄTIGT` · **0 erreur console**.

> **LEÇON.** Un banc qui **recopie** une valeur au lieu de la **comparer à sa
> source** finit par garder le défaut qu'il existait pour interdire. Celui du
> Büro affirmait « le comptable lit les deux pareil » tout en exigeant que les
> deux fichiers diffèrent — et il est resté vert pendant que 3 195 € sortaient
> muets. La deuxième leçon est plus dure : quand on corrige une famille de
> portes, **il faut compter les portes**. Le n°231 en a trouvé quatre. Il y en
> avait cinq.

---

# TEST 53 — CLAUSE 5 FERMÉE · DÉFAUT n°239 CLOS

**18.08.2026 ~02:50** · chunk `index-8kawEb7z.js` (lu au `script[src]` avant
chaque geste) · Version ID `feaf022f-13d7-46ee-a7c4-4471ebb9b3b3` · profil
**Administrator**, écran `Durchführung → Präsenz-Kontrolle`.

## Ce qui était faux

La règle §5.2 existait, elle était juste, et `durchfuehrungRepository.setzen`
l'appelait bien. **`PraesenzKontrolle.jsx#entscheiden` ne l'appelait jamais** :
il allait droit à `kontrolleRepository.setzen`. Famille **(iii)** — le
déclencheur manquant.

Et il n'y avait pas UNE porte sur cet écran. Il y en avait **CINQ** :

| # | porte | ce qu'elle écrit | garde AVANT |
|---|---|---|---|
| 1 | `✓ Situation bestätigen` | `state:elkontrolle` | aucune |
| 2 | `🔒 Kontrolle abschließen` | `state:elkontrolle` | aucune |
| 3 | `↩ wieder öffnen` | `state:elkontrolle` | aucune |
| 4 | `Ist von` / `Ist bis` | **`state:ist` — les heures qui partent en paie** | **aucune, et AUCUNE trace Verlauf** |
| 5 | `🟢 anwesend` / `🔴 abwesend` | `state:anwesen` | **aucune, et AUCUNE trace Verlauf** |

Les portes 4 et 5 sont les pires : ce sont elles qui portent l'argent — « une
Ist-Zeit CONFIRMÉE est exactement ce que le Lohn paiera » (famille 08) — et
elles n'écrivaient pas une ligne d'histoire.

## Le correctif

La garde vit au **point de passage unique** `kontrolle.js#setzen` : elle appelle
`korrekturKontext`, refuse ce qui n'est pas recevable, et nomme l'entrée du
Verlauf `korrektur_<art>` en y attachant **l'attestation qu'elle remplace**
(`details.ersetzt`). Elle tient donc quel que soit l'appelant — pas seulement
quand l'écran a bien voulu la demander (leçon S-072). L'écran, lui, la
**demande** : bandeau du mois clos, 🔒 sur les cinq portes, boîte à motif
obligatoire. Les portes 4 et 5 n'ont pas de repository : la même règle y est
consultée à la main, avec sa trace, et **seulement quand la valeur change
vraiment** — un `onBlur` qui n'a rien modifié ne réclame rien.

## Ce qui a été mesuré — différentiel A → B → A'

**A · mois OUVERT.** Un seul `hint`, aucun 🔒 sur aucun bouton.
`P-TEST17-STORNO · Do 20.08.26 · VOM EINSATZLEITER BESTÄTIGT ·
wilfried_r@yahoo.fr · 18.08.2026, 02:08`.

**B · mois CLOS** (photo `3 / 19:00 / 88,00 €`, `⚠ 16 Punkte offen`) :

- bandeau **`🔒 Abgeschlossener Monat: August 2026. Eine Änderung der
  Präsenz-Kontrolle ist dann eine Korrektur: Grund ist Pflicht, sie wird im
  Verlauf als späte Korrektur bzw. Nachtrag geführt.`** ;
- les **cinq** portes portent 🔒 et le titre `Abgeschlossener Monat — Grund
  angeben` ;
- clic sur `↩ wieder öffnen` — **le geste exact qui réussissait en silence** :
  la boîte `Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht`
  s'ouvre, `Korrektur speichern` naît **`disabled: true`**, et la **sonde
  `prompt`/`confirm` armée AVANT le clic reste VIDE** — aucune fenêtre système,
  la boîte est celle de la maison ;
- **`Abbrechen` n'écrit RIEN** : l'attestation reste `18.08.2026, 02:08`, mot
  pour mot. C'est précisément ce que l'ancien clic écrasait ;
- avec motif, la correction passe (`ABWEICHUNG GEMELDET`) et le **Verlauf** dit
  `✓ Durchführung · korrektur nachtrag · 18.08.2026, 02:49 · 👤
  wilfried_r@yahoo.fr · Administrator · bestaetigt → offen · 💬 P-n239
  Stundenzettel nachgereicht — Ist-Zeiten stimmen nicht · tag: 17.08-23.08.26 ·
  bi: 2 · d: 3 · schichtDatum: 2026-08-20 · baustelle: P-TEST17-STORNO`.
  L'entrée juste en dessous — `kontrolle offen · 18.08.2026, 02:07`, **sans
  motif et sans `schichtDatum`** — est le geste muet d'il y a 42 minutes : les
  deux se lisent côte à côte, et ne se ressemblent plus ;
- **famille** : clic sur `🔴 abwesend` de `T14-MA-B` → la même boîte s'ouvre,
  nommant la personne et le champ (`T14-MA-B · P-TEST17-STORNO · 20.08.26` ·
  `Anwesenheit — …`), bouton `disabled`. Annulé : **les deux boutons restent
  éteints**, rien n'a été écrit.

**A' · mois ROUVERT** (motif `P-n239 — Sol wiederhergestellt …`) : bandeau
disparu, 🔒 disparus des cinq portes, `VOM EINSATZLEITER BESTÄTIGT` rendu —
avec, en plus, le motif visible sur la carte.

## Sol rendu

`Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €` ·
`MONATSABSCHLUSS — August 2026 : 16 OFFEN` (mois **ouvert**, comme au boot) ·
`P-TEST17-STORNO` de nouveau `VOM EINSATZLEITER BESTÄTIGT` · **0 erreur
console**.

## Invariants rendus

**STATUS** — un mois clos ne peut plus changer de fondement sans que quelqu'un
le nomme : profil, motif, et une entrée qui porte SON nom. **TIME** — les
heures réelles (`state:ist`) et la présence (`state:anwesen`) d'un mois payé ne
se déplacent plus sans trace. **MONEY** — le correctif ne touche pas un centime :
`88,00 € / −6,98 € / 81,02 €` identiques aux trois états du mois.

> **LEÇON.** Le n°238 avait laissé une phrase : « quand on corrige une famille
> de portes, il faut COMPTER LES PORTES ». Le n°239 la reprend au mot. Le
> constat de départ en nommait une ; l'écran en avait cinq — et les deux qui
> portaient l'argent, les Ist-Zeiten et la présence, étaient précisément celles
> que personne n'avait regardées, parce qu'elles n'ont pas de repository où
> aller chercher une règle. **Une porte sans repository n'est pas une porte de
> moins : c'est une porte sans serrure.**

---

### RETEST P1 du TEST 53 — DÉFAUT n°240 : LA PHOTO NE RETENAIT QUE LE BRUT

**18.08.2026 · chunk `index-B4sXBZmR.js` · Version ID `a25fd7e8-c831-484a-9d23-bd2bcefccd4d`**

Le TEST 53 avait laissé cette ligne ouverte : `schnappschuss` figeait `summe.brutto`
et rien d'autre, alors que le TEST 52 avait établi que l'**AUSZAHLUNG** est le
montant que l'homme touche. Un Abzug déplacé après la clôture ne bouge pas le
brut — l'écran continuait donc d'afficher « ✓ Unverändert seit dem Abschluss »
pendant que le versé avait changé, et les portes d'export écrivaient
`MonatAbweichung 0.00` au Steuerberater.

**Famille (ii) — une valeur que personne ne lit.** `auszahlung` était calculée,
juste, et lue par le tableau, le PDF, l'Excel, le CSV et le DATEV. La clôture
était le seul lecteur de cet écran à ne pas la voir — et `LohnBereich.jsx` lui
passait `res`, le calcul **nu**, là où tout le reste de l'écran lit `resA`.
Le commentaire du fichier énumérait déjà les lecteurs de `resA` ; la clôture
manquait à la liste.

**Ce que le correctif pose.** `schnappschuss` fige `abzuege` et `auszahlung` —
`null` et jamais `0` quand l'appelant fournit un calcul sans retenues, parce
qu'« aucune retenue » et « on n'a pas regardé » sont deux faits différents.
`abweichungZumSchnappschuss` compare les deux montants **séparément**, puisqu'ils
bougent séparément, et `auffaellig` se déclenche sur l'un OU l'autre.
`VERMERK_SPALTEN` passe de trois à cinq colonnes, toujours EN QUEUE de ligne :
les huit colonnes d'origine du DATEV restent à leur place.

**Joué en production, différentiel A→B→A'.**
- **A** — mois ouvert, `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`.
- **Clôture** — la photo affiche `BRUTTO 88,00 €` **et** `AUSZAHLUNG € 81,02 €`.
  Cette seconde case n'existait pas avant ce tick. `✓ Unverändert seit dem Abschluss`.
- **B** — taux de base de `T4-MA-STORNO` 15 → 25 (fonction 100 SI : 22 → 32 €/h),
  aucune Schicht touchée. **Deux** bandeaux apparaissent :
  `Der Monat hat sich seit dem Abschluss verändert: 88,00 € → 128,00 € (+40,00 €)`
  et `Die Auszahlung hat sich seit dem Abschluss verändert: 81,02 € → 121,02 € (+40,00 €)`.
  Le `81,02 €` cité est un nombre qui **ne pouvait pas exister** avant le correctif.
- **A'** — taux rendu : les deux bandeaux disparaissent, `✓ Unverändert` ; mois
  rouvert (motif `P-n240`) → `16 OFFEN` et sol identique au boot. 0 erreur console.

**Quatre portes d'export re-lues.** Les deux du module écrivent
`MonatAbschlussAuszahlung=81.02` et `MonatAbweichungAuszahlung=+40.00` — **égales
au centime à ce que l'écran affiche** : la charnière est prouvée aux deux bouts.
Les deux du menu legacy écrivent la photo `81.02` et laissent l'écart **vide**,
ce qui est exact : elles ne calculent pas les retenues, et un `0.00` y
affirmerait « rien n'a bougé » sur un fait qu'elles n'ont jamais mesuré.

**RÉSERVE assumée.** Le cas le plus pur — *le brut immobile pendant que le versé
bouge* — est prouvé au BANC (`n240` ③ et ④, plus la KETTE), pas à l'écran.
Déplacer un Abzug sur un mois clos est **irréversible en production** :
`lohnabzugBestaetigen` n'a pas d'inverse et un abzug `bestaetigt` ne peut pas
être re-refusé. Fabriquer une retenue irréversible sur la paie d'un homme pour
satisfaire un test est exactement ce que la section SAFETY interdit. Le levier
choisi — le taux horaire — est celui que la campagne a déjà posé et rendu
(TESTs 44, 45, 48), et il déplace les deux montants à la fois.

> **LEÇON.** Un montant dérivé n'hérite pas de la protection de ses parents.
> Le brut était figé, comparé, exporté ; le versé se calculait à partir de lui et
> personne n'a remarqué qu'il n'était rien de tout cela. La question à poser
> devant toute photo : **de quoi exactement est-ce la photo ?**

---

## TEST 53 — RETEST P2 : **DÉFAUT n°241, DEUX PORTES ET UN SEUL NOM DE FICHIER**

**Joué en production le 18.08.2026 ~03:40**, chunk `index-Bwz-hTro.js` vérifié au
`script[src]` AVANT le geste (Version ID `1b874854-0718-4dc3-9192-8a5b7835e352`),
profil GESCHÄFTSFÜHRUNG, mois August 2026, **0 erreur console**.

### Ce qui était mesuré, et pourquoi c'était grave

Le TEST 53 avait constaté que la barre latérale « Lohn-Monat » (legacy,
`LOHN-GRUNDLAGE`) et l'onglet « Lohn-Monat » du module émettaient tous deux
`Josan_DATEV_Lohn_2026-08.csv`. Chacun est juste devant son écran — l'un dit le
BRUT (88,00 €), l'autre ce que l'homme touche (81,02 €, TEST 52). Mais le
Steuerberater qui reçoit les deux ne peut pas savoir lequel il a ouvert, et dans
un dossier de téléchargement **le second efface le premier**.

Mesuré ce tick, la différence exacte entre les deux fichiers :

| fichier | lignes | Lohnarten |
|---|---|---|
| `Josan_DATEV_Lohn_2026-08.csv` (module) | 4 | `1000,1000,1000,`**`2000`** |
| même nom, écran Grundlage | 3 | `1000,1000,1000` |

La ligne en trop est `2000;Abzuege (Vorschuss/Kraftstoff);0.00;`**`-6.98`**.
**La différence entre les deux fichiers était la retenue** — le seul endroit du
fichier où l'argent retenu est nommé. Et c'est l'ordre des clics qui décidait
lequel des deux survivait sur le disque.

### DÉCISION (et son motif)

Il n'existe **aucune clause du Wortlaut** sur les noms de fichiers. La règle vient
donc de la convention de l'application (ordre de décision 2) — et l'application
l'avait déjà tranchée deux fois :

- `lib/export/brand.js` se déclare, dans son propre en-tête, « EINZIGE Quelle der
  Export-Identität (Navy/Gold, Logo, Typo, Zahlen-/Datums-Formate, **Dateinamen**) » ;
- la porte du Büro (n°143) nomme sa portée : « Eigener DATEV-Export für die
  Bürolöhne — **getrennt** vom Baustellen-Export ».

**DÉCISION : nom distinct pour la porte Grundlage** — pas « une seule porte ».
**MOTIF** : fermer une porte qui marche est irréversible pour qui s'en sert ; la
renommer ne l'est pas. Et le fichier de RÉFÉRENCE — celui du module, qui porte
les Abzüge et l'AUSZAHLUNG — **garde le nom que le Steuerberater connaît déjà**,
pour ne pas casser les archives livrées ; c'est l'écran du BRUT qui prend un nom
à lui.

### Famille et correctif

Famille **(ii) — une valeur que personne ne lit** : la porte est connue de
l'écran (son titre le dit, `LOHN-GRUNDLAGE` contre `Lohn-Monat`), elle n'était
écrite nulle part dans ce qui sort de l'application.

Le correctif tient au **point de passage unique** — la leçon du n°239 appliquée
au nommage : `lohnDateiname(art, porte, monat)`, où `porte` est un argument
**OBLIGATOIRE**. L'oublier lève une erreur ; aucune porte ne peut retomber en
silence sur le nom d'une autre, et une sixième porte ne pourra pas rouvrir le
défaut.

**BALAYAGE DE FAMILLE — les deux portes CSV mensuelles collidaient AUSSI**
(`Josan_Lohn_2026-08.csv` des deux côtés), ce que la ligne de file n'avait pas
vu. Corrigé dans le même commit. En-têtes mesurés, différents sous l'ancien nom
commun : module `…;Brutto;Abzuege;Auszahlung;MonatStatus;…` contre Grundlage
`…;Brutto;Abgerechnet;MonatStatus;…`.

### Les cinq portes jouées à l'écran

| # | écran | fichier | verdict |
|---|---|---|---|
| 1 | module Lohn-Monat | `Josan_DATEV_Lohn_2026-08.csv` | inchangé (référence) |
| 2 | module Lohn-Monat | `Josan_Lohn_2026-08.csv` | inchangé (référence) |
| 3 | legacy LOHN-GRUNDLAGE | `Josan_DATEV_Lohn-Grundlage_2026-08.csv` | **NOUVEAU** |
| 4 | legacy LOHN-GRUNDLAGE | `Josan_Lohn-Grundlage_2026-08.csv` | **NOUVEAU** |
| 5 | Büro (n°143) | `DATEV-Buero-2026-08.csv` | inchangé (prouvé n°238) |

**5 noms distincts sur 5 portes, aucun doublon.** Les fichiers sont réellement
descendus sur disque (événements Playwright « Downloaded file »).

### Non-régression mesurée dans le même geste

`Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · `16 OFFEN` · écran legacy
`88,00 € – 88,00 €` (brut seul) · `VERMERK_SPALTEN` toujours **5** colonnes en
queue et les **8** colonnes DATEV d'origine en position 1..8 · Büro
`1010,1011,1010` · **0 erreur console**.

Banc `n241` **12/12** à deux étages (UNIT : l'autorité de nommage ; KETTE : du
calcul de paie réel jusqu'au dossier de téléchargement, `berechneLohnMonat` →
`mitAbzuegen` → `csvDatev`/`csvMonat`/`bueroCsvDatev` → `lohnDateiname` →
dossier). **Rouge-avant 11/12 en échec.**

### Ce qui n'est PAS fait, et pourquoi

Nommer n'est pas expliquer. Le fichier du BRUT ne porte toujours pas, **dans ses
colonnes**, la phrase « ceci est le brut seul » : ses 8 colonnes d'origine
restent en position 1..8 (n°231, n°240) et je ne déplace pas un import
positionnel chez le Steuerberater pour un confort de lecture. Le nom du fichier,
lui, ne casse rien.

> **LEÇON.** Un fichier qui sort de l'application n'emporte pas le titre de
> l'écran qui l'a produit. Deux vérités différentes, également justes chacune
> devant son écran, deviennent une seule vérité arbitraire dès qu'elles partagent
> un nom. **La question à poser devant toute porte d'export : si quelqu'un clique
> les deux, que reste-t-il ?**

---

# TEST 54 — DEMANDE DE CARBURANT : CYCLE COMPLET — **CLOS** (18.08, worker 13)

> **Wortlaut du TEST (verbatim, `docs/TEST-ULTIME-COMPLET.md` l. 837)**
> « Dépôt → contrôle → arbitrage → approbation / refus avec motif → paiement.
> Vérifie chaque notification, chaque trace, et le compte du Mitarbeiter. »

Chunk servi `index-Bwz-hTro.js`, lu au `script[src]` **avant** le premier geste.
Aucun code touché ce tick. Profil **Geschäftsführung** (Disposition) +
**MITARBEITER-ANSICHT `T14-MA-B`**. Corrélation `P-K54-20260818-001`.

## Sol au boot

`Leitstand` → **ANFRAGEN — FREIGABE (0 offen)** · `6,98 € bisher diesen Monat` ·
`12,02 € hochgerechnet` · bandeau `🚨 1 Tankbeleg(e) FEHLEN … T4-MA-STORNO` ·
barre latérale `Kraftstoff` **sans badge**.
`T14-MA-B` → cloche **10** · `MEIN KRAFTSTOFF-KONTO` **0,00 €** ·
« Noch keine Kraftstoff-Anfrage ».

## Étape 1 — DÉPÔT

Deux demandes déposées par le Mitarbeiter lui-même, dans son propre écran
(`Anträge → ⛽ Kraftstoff → + Neue Anfrage`), assistant en **5 pas**
(SCHICHT · START · UMWEGE · FAHRZEUG · SENDEN).

**A — liée à une Schicht.** Seules les Schichten **confirmées** sont proposées
(Do 20.08 `P-TEST17-STORNO`, So 23.08 `P-TEST48-ZUSCHLAG`) ; la Schicht
**storniert** du Mi 19.08 n'est pas offerte. Umweg saisi avec sa justification
(« Adresse UND Begründung » exigées) : `Industriestr. 40, 68169 Mannheim —
P-K54 Material fuer die Baustelle im Lager abgeholt`. Véhicule **libre**
(clause 120) : `Auto · DA-AB 1100 · 8 l/100 km` ; les véhicules à TÜV périmé
sont marqués `⛔ TÜV abgelaufen — bitte melden`. Hin & zurück.
→ **≈ 53,9 km** (43,6 sans l'Umweg : le détour **change le trajet**),
**Vorschlag 8,62 €**. Arithmétique vérifiée : 53,9 × 8/100 × 2,00 €/l = 8,62 €.
Déposée à **03:52**, statut `EINGEREICHT`.

**B — Besonderheit (hors Schicht).** `GRUND DER BESONDERHEIT (PFLICHT)` rempli,
**Startadresse offerte aussi dans ce mode** (clause 118) ; véhicule **Bus**
`DA-AB 3900 · 12 l/100 km` — le Bus a bien sa propre consommation, distincte des
8 l/100 de l'Auto ; `Nur Hinfahrt`. → **≈ 24 km**, **Vorschlag 5,76 €**
(24 × 12/100 × 2,00 = 5,76 ✓ — avec le taux Auto on aurait lu 3,84 €).
Déposée à **04:02**.

### Clause n°76 — l'adresse doit être GENAU, aux DEUX bouts : **tenue**

Sonde jouée **avant** de remplir quoi que ce soit. L'adresse de destination
arrive **pré-remplie avec le NOM du chantier** (`P-TEST17-STORNO`) — ni rue ni
ville. Les deux gardes se sont déclenchées, l'une après l'autre :

| geste | réponse de l'écran | pas |
|---|---|---|
| `Weiter ›` avec départ vide | **« Startadresse angeben »** | reste au pas 2 |
| départ rempli, arrivée = `P-TEST17-STORNO` | **« Ziel-Adresse muss genau sein: Straße + Ort »** | reste au pas 2 |
| les deux précises | `✓ ADRESSE GEPRÜFT` des deux côtés | passe au pas 3 |

## Étape 2 — NOTIFICATION DU DÉPÔT, puis CONTRÔLE

Barre latérale `Kraftstoff` : **sans badge → `1`**.
Cloche de la Disposition : **« Neue Kraftstoff-Anfrage — T14-MA-B — 8,62 € ·
4 Min. »**.

> **LEÇON — j'ai failli écrire un faux défaut.** Au premier comptage la cloche
> ne montrait *rien* de neuf : l'entrée la plus récente datait de « 2 Std. ».
> Elle était là, **repliée** dans le groupe `3× Neue Kraftstoff-Anfrage ▸`.
> Le piège connu (« déplier avant de compter ») ne se contente pas de fausser
> un total : il fabrique une absence. J'ai déplié, et les trois lignes se sont
> nommées une par une.

**Contrôle.** `ANFRAGEN — FREIGABE (0 offen) → (1 offen)`. La fiche porte
l'intégralité du trajet : départ, **l'Umweg AVEC sa justification**, arrivée,
`… und zurück`, véhicule, `≈ 53,9 km`, `Vorschlag 8,62 €`, un champ
`Freigegeben` **pré-rempli à la valeur proposée**, et les deux gestes
`✓ Annehmen` / `✕ Ablehnen`.

**Charnière amont→aval** — mêmes valeurs citées des deux côtés :
`53,9 km` / `8,62 €` / Umweg + motif à l'écran du **Mitarbeiter** ==
`53,9 km` / `8,62 €` / Umweg + motif au **Leitstand**.

## Étape 3 — ARBITRAGE (le cœur du test)

> Wortlaut : « sur proposition du tableau celui qui soccupe des tank fixe le
> montant … on doit pouvoir voir le montant proposer par le tableau et le
> montant freigegeben pour la transaction. »

Montant libéré porté à **7,00 €** contre une proposition de **8,62 €**.
L'écran nomme l'écart **avant** la décision :

`⚠ Abweichung zum Vorschlag: -1,62 € — bitte unten begründen (für
Teamleitung/GF/Administrator sichtbar).`

et le libellé du champ **change de sens** selon qu'il y a écart ou non :
`BEGRÜNDUNG DER ABWEICHUNG (PFLICHT …)` au lieu de `Bearbeitungs-Notiz`.

**Le motif est réellement exigé** — sonde jouée, enregistreur de toasts armé
**avant** le geste, désarmé dans le même tick :

| geste | toast capturé | statut après |
|---|---|---|
| `✓ Annehmen & senden · 7,00 €`, motif **vide** | **« Bearbeitungs-Notiz ist Pflicht »** | **`EINGEREICHT`** — rien n'a bougé |
| le même, motif rempli | `✓ Angenommen — 7,00 €` | `ANGENOMMEN` |

Le bouton n'est pas `disabled` : la garde vit dans le geste
(`LeitstandAnfragen.jsx#tuAnnehmen`) et **refuse en nommant ce qui manque**.

## Étape 4 — APPROBATION, et ce que le mois en fait

Statut `ANGENOMMEN`. **Les DEUX montants restent lisibles** — `Vorschlag 8,62 €`
et `Freigegeben 7,00 €` — plus la trace `📝 P-K54 Arbitrage: Umweg Mannheim nur
zur Haelfte betrieblich — freigegeben 7,00 statt 8,62 EUR`.

Le tableau se met à jour **au même geste** (Wortlaut : « cela doit update
completement le tableau de Kraftstoß et les kosten doivent s actualiser ») :

| repère | avant | après |
|---|---|---|
| ANFRAGEN — FREIGABE | `1 offen` | `0 offen` |
| bisher diesen Monat | `6,98 €` | **`13,98 €`** (= 6,98 + **7,00**, le montant *libéré*) |
| hochgerechnet | `12,02 €` | `24,08 €` |
| `🧾 Belege & Konten` | `1` | `2` |
| bandeau Tankbeleg | `1 … T4-MA-STORNO` | `2 … T4-MA-STORNO, T14-MA-B` |

## Étape 5 — CHAQUE NOTIFICATION

Quatre destinataires, tous vérifiés **à l'écran** (pas seulement en magasin) :

| destinataire | ce qu'il lit | âge |
|---|---|---|
| **le Mitarbeiter** (`ma:3r9br6e`) | « Kraftstoff freigegeben: 7,00 € — Gesendet: 7,00 €. **Abweichung zum Vorschlag (8,62 €): -1,62 € — Grund: P-K54 Arbitrage: …** Bitte Tankbeleg einreichen. » | `1 Min.` |
| **Chefin** (`dispo:chefin`) | « Kraftstoff-Freigabe: 7,00 € — T14-MA-B — Vorschlag 8,62 € → freigegeben 7,00 €. » | `Jetzt` |
| **Teamleiter** (`dispo:teamleiter`) | idem | `Jetzt` |
| **Statistiker** (`dispo:statistiker`) | idem | `Jetzt` |

Les **trois** surveillants du Wortlaut §1 sont là (c'est la liste rétablie par le
n°109 — elle tient encore). Cloche du Mitarbeiter **10 → 11**.

**Ce qui compte le plus ici** : l'écart n'est pas seulement *tracé* côté
gestionnaire, il est **dit à l'homme dont c'est l'argent**, avec son motif, dans
sa propre cloche. Un arbitrage muet aurait passé tous les autres contrôles.

## Étape 6 — PAIEMENT et COMPTE DU MITARBEITER

Écran du Mitarbeiter, même demande : `ANGENOMMEN` · `🧾 TANKBELEG FEHLT` ·
`Vorschlag: 8,62 €` · `✓ Freigegeben: 7,00 €` · **`Gesendet: 7,00 €`** ·
`🧾 Tankbeleg fehlt — bitte Foto + Betrag einreichen` · dépôt du Beleg +
rattachement aux Baustellen + `💬 Nachrichten zum Tankbeleg (0)`.

**`MEIN KRAFTSTOFF-KONTO` reste `0,00 €`** — et c'est **juste** : le compte porte
la **différence** (argent envoyé − Tankbeleg), pas le versement. Tant qu'aucun
Beleg n'est déposé, il n'y a pas de dette. Le paiement, lui, est nommé
ailleurs — `Gesendet: 7,00 €` — et l'obligation qu'il crée est nommée deux fois
(sur la fiche et dans le bandeau rouge du Leitstand).

## Étape 7 — REFUS AVEC MOTIF

Sur la demande **B** (Besonderheit, 5,76 €), même exigence, même preuve :

| geste | toast capturé | statut après |
|---|---|---|
| `✕ Ablehnen`, motif **vide** | **« Ablehnungsgrund ist Pflicht »** | **`EINGEREICHT`** — rien n'a bougé |
| le même, motif rempli | `✕ Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt` | `ABGELEHNT` |

Le libellé du champ le dit d'avance : `ABLEHNUNGSGRUND (PFLICHT — **DER
MITARBEITER SIEHT IHN**)`. Et il le voit :

- **Leitstand** : `ABGELEHNT` · `Freigegeben —` · `✕ Ablehnungsgrund: P-K54-B
  Ablehnung: Werkzeugabholung war nicht beauftragt — bitte vorher bei der
  Einsatzleitung anmelden`
- **cloche du Mitarbeiter** (**11 → 12**) : « Kraftstoff-Anfrage abgelehnt —
  **Grund:** *le même texte, mot pour mot* » · `Jetzt`
- **écran du Mitarbeiter** : la demande porte le motif en clair sous sa ligne

**Un refus ne coûte rien** : `bisher diesen Monat` reste **`13,98 €`**,
`Freigegeben —`, et `MEIN KRAFTSTOFF-KONTO` reste `0,00 €`.

## Étape 8 — l'aval que le Wortlaut réclame nommément

`Kraftstoff → 📊 Auswertung (Wochen-Tabelle)` :

`Do · T14-MA-B · Hauptstr. 12, 67059 Ludwigshafen **+1 UMWEG(E)** ·
Bahnhofstr. 5, 67346 Speyer · **53,9** ⛽ AUS ANFRAGE · 4.3 · **7,00 €**`
`Summe (Hin & Rück) 53.9 · 4.3 · 7,00 €`

L'en-tête énonce la règle appliquée : « GENEHMIGTE ANFRAGEN überschreiben ihre
Zeile: km inkl. Umwege, echter Start & Ziel, Kosten = **freigegebener** Betrag ».
Les trois sont vérifiées : km **avec** le détour (53,9), **vraies** adresses, et
le coût est bien le montant **libéré** (7,00 €) — **pas** la proposition
(8,62 €). Litres 53,9 × 8/100 = 4,3 ✓.

**Charnière aval citée** : Leitstand `freigegeben 7,00 €` == Auswertung
`KOSTEN 7,00 €`.

## Ce que ce tick laisse ouvert, sans en faire un défaut

Le récapitulatif « **PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO** » de la
KW 34/2026 affiche `🚗 0 Einsätze mit Auto · ✓ 0 mit freigegebener Anfrage ·
0,00 €`, alors qu'une demande **libérée à 7,00 €** existe pour le Do 20.08, qui
est dans cette semaine. Ce n'est pas une contradiction : ce panneau se déclare
lui-même « **Nur die Mitarbeiter mit Auto — nicht der ganze Plan** », et lit la
colonne « mit Auto » de l'Einsatzplanung, que `T14-MA-B` ne porte pas ce jour-là.

Mais deux faits différents répondent alors à la même question — *qui prend la
voiture pour aller au chantier ?* — l'un dans le plan, l'autre dans la demande
de carburant approuvée. Le Wortlaut demande « un recapitulatif de tout les
mitarbeiter qui ont la voirture pour aller au schicht ». **Question de lignage
ouverte, portée en DATA-LINEAGE**, à instruire au TEST 57 (adresses, kilomètres
et véhicule) — je ne la tranche pas ici sans l'avoir mesurée des deux côtés.

Deux broutilles, notées et non retenues comme défauts : la cloche du Mitarbeiter
colle le motif à la phrase suivante sans ponctuation (« … 8,62 EUR Bitte
Tankbeleg einreichen. ») ; et le profil `master` reçoit **trois** copies
identiques de la Freigabe (une par canal de surveillance) — comportement
antérieur, déjà visible sur les lignes du 14.08.

## Invariants rendus

| invariant | état |
|---|---|
| **MONEY** | `6,98 € → 13,98 €` = exactement le montant **libéré** (7,00 €), pas le proposé (8,62 €) ; le refus n'ajoute pas un centime ; sol de paie d'août **`88,00 € · −6,98 € · 81,02 €` intact** |
| **STATUS** | `eingereicht → angenommen` et `eingereicht → abgelehnt` ; aucune transition sans son motif ; les deux essais à motif vide laissent le statut **inchangé** |
| **IDENTITY** | la même demande porte le même Mitarbeiter, la même Schicht et le même véhicule au dépôt, au Leitstand, dans la cloche et dans la Wochen-Tabelle |
| **SINGLE_SOURCE** | `betragFreigegeben` est l'autorité du coût : la Wochen-Tabelle et le cumul du mois lisent **7,00 €**, jamais 8,62 € |
| **TIME** | hors périmètre de ce test (aucune heure déplacée) |

## Sol rendu

Les deux demandes `P-K54` restent en production (une `ANGENOMMEN` avec Tankbeleg
dû, une `ABGELEHNT`) — enregistrées en TEST-DATA pour le nettoyage. Le mois de
carburant passe de `6,98 €` à `13,98 €` : **c'est l'effet mesuré du test, pas un
résidu**, et il est nommé partout où il apparaît.

Captures (hors dépôt git, `%LOCALAPPDATA%\JosanMarathon\browser-output\`) :
`t54-A1-depot-53-9km-vorschlag-8-62` · `t54-A2-cloche-dispo-neue-anfrage-8-62-4min` ·
`t54-B1-arbitrage-vorschlag-8-62-freigegeben-7-00-abweichung` ·
`t54-B2-angenommen-8-62-vs-7-00-monat-13-98` · `t54-B3-cloche-ma-7-00-abweichung-et-grund` ·
`t54-B4-ma-konto-0-00-gesendet-7-00-tankbeleg-fehlt` ·
`t54-C1-abgelehnt-avec-motif-monat-13-98-inchange` · `t54-C2-cloche-ma-abgelehnt-avec-grund` ·
`t54-D1-auswertung-53-9km-aus-anfrage-kosten-7-00`.

> **LEÇON.** Un arbitrage qui ne garde qu'un seul chiffre n'est pas un
> arbitrage : c'est une décision qui efface sa question. Ici les deux montants
> survivent côte à côte — sur les deux écrans, dans la notification, dans la
> trace — et l'écart voyage avec **son motif** jusqu'à celui qu'il ampute.
> **La question à poser devant toute décision qui change un montant : celui qui
> perd la différence apprend-il pourquoi, et par quel écran ?**

---

# TEST 55 — PLUSIEURS JUSTIFICATIFS ET OCR

> **Wortlaut / spec, verbatim** (`docs/TEST-ULTIME-COMPLET.md` l. 845) :
> « Joins plusieurs PDF à une même demande. Vérifie : tous conservés et
> consultables · la lecture automatique des montants · plusieurs pleins sur un
> justificatif · l'échec de lecture, nommé. »

**Verdict : PASS-JOUÉ — 1 défaut (n°242), corrigé, déployé et re-mesuré.**
Joué le 18.08 entre 04:20 et 04:50 sur `T14-MA-B`, demande `P-K54`
(`P-TEST17-STORNO · Do 20.08.26`), `Freigegeben 7,00 €`, `Gesendet 7,00 €`.
Chunk **`index-Bwz-hTro.js`** pour la mesure d'origine, **`index-DQj3LORe.js`**
(Version ID `dc10a5ee-1a83-4a89-b99e-9518e4f0b083`) pour la re-mesure.

## Le terrain fabriqué — trois justificatifs, un semis P-*

Trois PDF Helvetica engendrés hors dépôt (`%LOCALAPPDATA%\JosanMarathon\t55\`),
texte net pour la lecture, montants choisis pour que la somme lue tombe **au
centime sur le montant versé** — donc `belegDifferenz = 0` et pas un euro
déplacé sur le compte d'un homme pour un test :

| fichier | pages | contenu | attendu |
|---|---|---|---|
| `P-T55-beleg-A-aral.pdf` | 1 | ARAL · Beleg Nr. 445120 · 12.08.2026 · DIESEL 1,95 L · HER-JS 214 · **SUMME EUR 3,00** | 3,00 € · **les 8 champs lus** |
| `P-T55-beleg-B-zwei-tankungen.pdf` | 2 | S.1 SHELL · Nr 778901 · SUPER E10 · **2,00 €** ; S.2 SHELL **MULTITANK** · Nr 778902 · `Betrag 1,20` + `Betrag 0,80` + **`GESAMT 2,00`** | 2 tickets · 2,00 € + 2,00 € · S.2 porte **plusieurs montants** |
| `P-T55-beleg-C-unleserlich.pdf` | 1 | impression effacée : `TANKSTELLE / BELEG / DATUM / SUMME EUR / xxxxxxxxxxxx` — **aucun chiffre de montant** | **aucun montant lu**, et l'échec NOMMÉ |

Total attendu : **3,00 + 2,00 + 2,00 = 7,00 €**, sur **4 tickets**, avec
**1 fichier illisible**.

## ① Plusieurs PDF sur une même demande — tous conservés, tous consultables

**Deux gestes distincts, tous deux mesurés.** D'abord `📷 Beleg oder PDF
hinzufügen` avec **A + B sélectionnés ensemble** (l'input porte `multiple`) ;
puis `📷 weiteren Beleg hinzufügen` pour **C**, ajouté après coup — la liste
s'allonge (`[...fotos, ...neue]`) au lieu de remplacer.

Après `Beleg senden`, le statut passe `ANGENOMMEN · 🧾 TANKBELEG FEHLT` →
**`BELEG ERHALTEN`**, et l'écran du Mitarbeiter rend
`🧾 Beleg: 7,00 € 📎 1 📎 2 📎 3 · 🔍 Erkannt: 7,00 €`.

**Consultables : prouvé au fichier, pas au libellé.** Les trois `📎` ont été
cliqués un par un ; les trois téléchargements sont descendus sur disque **sous
leur nom d'origine**, et les octets ont été comparés :

```
P-T55-beleg-A-aral.pdf             origine 44ca458f8cace63a  telecharge 44ca458f8cace63a  IDENTIQUE
P-T55-beleg-B-zwei-tankungen.pdf   origine 3fed57aabd2f95d9  telecharge 3fed57aabd2f95d9  IDENTIQUE
P-T55-beleg-C-unleserlich.pdf      origine 1ab2969d28512854  telecharge 1ab2969d28512854  IDENTIQUE
```

Trois fichiers **distincts** revenus intacts : ce n'est pas le premier
justificatif rendu trois fois. Côté gestionnaire, la même demande porte
`📎 Beleg 1 · 📎 Beleg 2 · 📎 Beleg 3`.

## ② La lecture automatique des montants

`🔍 Erkannt: 7,00 € (4 Tickets)` — **exactement la somme attendue**, et la
lecture est rendue **ticket par ticket**, champ par champ :

```
🎫 P-T55-beleg-A-aral.pdf · S.1 — 3,00 € · 2026-08-12 · ARAL · DIESEL · 1,95 L · Nr. 445120 · HER-JS 214 · EUR
🎫 P-T55-beleg-B-zwei-tankungen.pdf · S.1 — 2,00 € · 2026-08-13 · SHELL · SUPER E10 · 1,3 L · Nr. 778901 · EUR · ⚠ unsicher : fahrzeug
🎫 P-T55-beleg-B-zwei-tankungen.pdf · S.2 — 2,00 € · … · mehrere Beträge: 1,20 € / 0,80 € / 2,00 € · ⚠ unsicher : fahrzeug
🎫 P-T55-beleg-C-unleserlich.pdf · S.1 — TANKSTELLE · EUR · ⚠ unsicher : betrag, datum, kraftstoff, menge, ticketNr, fahrzeug
```

Le ticket A rend **les huit champs** du Bloc 16 (montant, date, station,
carburant, quantité, n° de ticket, véhicule, devise) et n'a **rien** dans
`unsicher`. Les tickets B, sans plaque sur le justificatif, nomment le seul
champ manquant : `fahrzeug`. **Ce qui n'est pas lu est dit, pas deviné.**

Et la lecture **n'arbitre pas** : le champ `Betrag €` reste vide et exigé, le
bouton `Beleg senden` reste `disabled` tant que le Mitarbeiter n'a pas saisi
son montant. `Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag.`

## ③ Plusieurs pleins sur un justificatif — prouvé deux fois

Le fichier B est **un seul justificatif** et il porte **deux pleins**, sous les
deux formes que le cahier distingue :

- **deux pages** → `erkenneDateien` fait `UNE page = UN ticket` : `S.1` et `S.2`
  apparaissent séparément, chacune avec son n° de ticket (`778901`, `778902`) ;
- **un document Multitank sur UNE page** → `S.2` porte trois montants sur des
  lignes à mot-clé (`Betrag 1,20`, `Betrag 0,80`, `GESAMT 2,00`). L'écran les
  nomme tous : `mehrere Beträge: 1,20 € / 0,80 € / 2,00 €`.

**Le point qui compte :** le ticket vaut **2,00 €**, pas 4,00 €. La lecture
retient le total de la page et **n'additionne pas ses parts** — sinon un
Multitank aurait compté chaque plein deux fois. Somme finale : `3,00 + 2,00 +
2,00 = 7,00 €`, jamais `3,00 + 2,00 + 4,00`.

## ④ L'échec de lecture, nommé — mesuré en DIFFÉRENTIEL

C'est ici que la mesure vaut : le même écran a été lu **avant** et **après**
l'ajout du fichier illisible, sans rien changer d'autre.

| | fichiers | `Erkannt` | avertissement |
|---|---|---|---|
| **A** (A + B) | 2 | `7,00 € (3 Tickets)` | **aucun** (`.kf-ocr.warn` : 0 élément) |
| **B** (A + B + C) | 3 | `7,00 € (4 Tickets)` | `⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen` |

Deux choses au même instant : le fichier illisible **n'a pas bougé la somme**
(7,00 € avant, 7,00 € après — aucun zéro inventé, aucun montant deviné), **et**
il a ajouté **une phrase**. Ce qui manque se dit, et ce qui est lu reste exact.

---

# DÉFAUT n°242 — L'INCERTITUDE ALLAIT À CELUI QUI DÉPOSE, PAS À CELUI QUI DÉCIDE

**Mesuré à l'écran, chunk `index-Bwz-hTro.js`, avant tout correctif.**

Le Mitarbeiter, qui ne tranche rien, recevait l'avertissement. Le Kraftstoff-
Manager, dont l'écran s'intitule **« 🔍 Prüfung — du entscheidest, welcher
Betrag gilt »** et porte le bouton **`🔍 OCR übernehmen (7,00 €)`**, n'en
recevait **rien** :

| ce que l'OCR a mesuré | écran du Mitarbeiter | écran de la **Prüfung** (avant) |
|---|---|---|
| 1 fichier sans montant lisible | `⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen` | **ABSENT** |
| S.2 porte 1,20 / 0,80 / 2,00 | `mehrere Beträge: 1,20 € / 0,80 € / 2,00 €` | **ABSENT** |

**Ce n'est pas cosmétique : c'est le point où la lecture devient de l'argent.**
`belegPruefen({ ocrUebernommen: true })` prend `b.ocrBetrag` comme montant
retenu ; s'il est sous le montant versé, la différence est **débitée du compte
du Mitarbeiter** (`bewegung grund: "korrektur"`). Le gestionnaire pouvait donc
transformer une lecture **partielle** en dette, sans savoir qu'elle était
partielle.

**Famille (ii) — une valeur que personne ne lit.** `ungeleseneDateien` était
calculé au dépôt et mourait dans l'état d'un composant : jamais enregistré sur
le Beleg, donc illisible en aval. Le commentaire d'`ocr.js` nommait pourtant
le risque **et sa victime** : « le Tank-Manager pouvait la reprendre telle
quelle (`belegPruefen · ocrUebernommen`) ». Le garde-fou avait été posé du seul
côté qui ne décide rien.

## Balayage de famille

Trois occurrences du même motif, toutes corrigées dans le même commit :

1. **l'avertissement agrégé** absent de la Prüfung ;
2. **les montants multiples d'un ticket** absents de la Prüfung ;
3. **`.kf-ocr.warn` n'existait pas dans `styles.js`** — la classe était écrite
   dans le JSX depuis le premier jour et n'était lue nulle part. L'avertissement
   du Mitarbeiter sortait donc dans le **même bleu** que le chiffre lu. *Un
   avertissement qui a l'air d'une information n'avertit personne.*

Vérifié qu'il n'y a **que deux** rendus d'`ocrTickets` dans tout `src/`
(`MeineAnfragen.jsx`, `LeitstandBelege.jsx`) : le balayage est complet.

## Le correctif — une seule autorité

`kraftstoff/logic.js#ocrLuecken(beleg)` dit ce que l'OCR n'a pas su trancher,
et les deux écrans le lisent. La **mesure du dépôt** (`ocrNichtGelesen`,
désormais enregistrée par `belegEinreichen`) fait foi ; à défaut — Belege
d'avant ce champ — elle se **déduit** des tickets avec la MÊME règle que
`ungeleseneDateien` (un fichier compte comme lu dès qu'un de ses tickets porte
un montant). Un fichier qui n'a produit **aucun** ticket ne se déduit pas :
son silence reste un silence plutôt qu'un faux zéro.

> **DÉCISION — on NOMME, on ne BLOQUE pas.**
> **MOTIF :** le Wortlaut dit que l'OCR est une aide et jamais un arbitre
> (PLAN-V2 §2.3), et l'application tranche déjà ainsi ailleurs (« Erinnerung
> ohne Blockade », « Kein Beleg-Foto — nur die Angabe des Mitarbeiters »).
> Le module LN, lui, BLOQUE (`entscheidungGesperrt`) — mais il y bloque sur un
> document que l'humain n'a **pas ouvert**, pas sur une machine qui n'a pas su
> lire. La saisie du Mitarbeiter fait foi ; c'est au gestionnaire de savoir sur
> quoi il tranche, pas à la machine de trancher pour lui.

## Banc — deux étages

`src/modules/kraftstoff/__tests__/n242-die-unsicherheit-erreichte-den-entscheider-nie.test.js`
— **14/14 verts**, **rouge-avant 12/14 en échec**.

- **UNIT** (7 cas) — `ocrLuecken` par la surface exportée : nommer le fichier
  sans montant · distinguer *lu-sans-montant* de *rien-produit-du-tout* · se
  taire quand tout est lu · nommer les montants multiples avec fichier et page ·
  un Beleg d'avant le champ (ce qui se déduit se déduit, ce qui ne se déduit pas
  se tait) · un fichier reste lu dès qu'UNE page porte un montant · un Beleg
  sans OCR ne raconte rien.
- **KETTE amont** (3 cas) — la lecture RÉELLE (`ocrFelderAusText`,
  `ungeleseneDateien`) → `belegEinreichen` : la mesure arrive intacte sur le
  Beleg ; le total Multitank est retenu **sans additionner ses parts** ; le
  fichier illisible n'ajoute ni n'enlève un centime, il ajoute une phrase.
- **KETTE aval** (4 cas) — `belegEinreichen` → **module `notifications`** (le
  gestionnaire est convoqué : `Tankbeleg eingereicht`, 1 seule) → `nachPhasen`
  (la file qu'il lit) → `ocrLuecken` ; puis `belegPruefen({ocrUebernommen})` →
  `saldenListe` : une lecture à `3,00 €` contre `7,00 €` versés **creuse le
  compte de −4,00 €**. C'est la démonstration que l'avertissement manquant
  était un avertissement sur de l'argent.

Assertions traversant une frontière de module dans **chaque** sens ; aucun
voisin métier simulé — seuls le stockage (`MEM`) et le mode démo.

## Re-mesure en production — chunk `index-DQj3LORe.js`

Chunk vérifié au `script[src]` **AVANT** le geste. Le Beleg re-lu est celui
déposé **avant** le correctif (donc **sans** `ocrNichtGelesen`) : c'est le
chemin **déduit** qui est prouvé ici, en vrai.

```
🔍 Prüfung — du entscheidest, welcher Betrag gilt
Eingabe Mitarbeiter 7,00 €  =  OCR gelesen 7,00 €
⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen: P-T55-beleg-C-unleserlich.pdf
📎 Beleg 1  📎 Beleg 2  📎 Beleg 3
🎫 … S.2 — 2,00 € · … · mehrere Beträge: 1,20 € / 0,80 € / 2,00 € · ⚠ unsicher: fahrzeug
✓ Eingabe behalten (7,00 €)   🔍 OCR übernehmen (7,00 €)   ✎ Korrigieren
```

L'avertissement **nomme le fichier** — ce que la version du Mitarbeiter ne
faisait même pas — et il se tient **entre** le chiffre lu et le bouton qui le
reprend. Style mesuré au `getComputedStyle` : `rgb(162,51,47)` sur
`rgb(247,233,231)`, graisse `900` — c'est-à-dire `C.red` sur `C.redSoft`, là
où la classe `warn` ne produisait aucun effet avant.

**Voisins re-joués, inchangés :** `T4-MA-STORNO` reste `FREIGEGEBEN — BELEG
FEHLT SEIT 3 TAGEN · 6,98 €` et **ne porte aucun avertissement** (aucun OCR →
`ocrLuecken` se tait) ; les quatre comptes sont au repère du tick précédent
(`daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`,
`T4-MA-STORNO 0,00 €`) ; `LOHN-GRUNDLAGE AUGUST 2026` rend
`Summe 3 · 19:00 · 88,00 €`, identique au relevé de boot. **0 erreur console.**

## Invariants rendus

| invariant | état |
|---|---|
| **MONEY** | **TENU.** Le Beleg déposé à `7,00 €` contre `7,00 €` versés : `belegDifferenz = 0`, **aucune** `bewegung` créée, compte de `T14-MA-B` **`0,00 €` avant et après**. Les trois autres comptes immobiles. Brut d'août `88,00 €` inchangé. |
| **STATUS** | **TENU.** `angenommen · beleg fehlt → beleg_erhalten`, une seule transition, déclenchée par le seul geste `Beleg senden`. La relance « Tankbeleg fehlt » est retirée par le dépôt (§11.1). |
| **IDENTITY** | **TENU.** Les trois justificatifs restent attachés au même Beleg, de la même demande, du même homme, sur la même Schicht — et reviennent **octet pour octet** sous leurs trois noms distincts. |
| **SINGLE_SOURCE** | **TENU après correctif.** `ocrLuecken` devient l'unique autorité de « ce que l'OCR n'a pas su trancher », lue par les deux écrans. Avant, la même question avait deux réponses selon l'écran : une phrase d'un côté, le silence de l'autre. |
| **TIME / MATERIAL** | hors périmètre (aucune heure, aucun article déplacé). |

## Sol rendu

Les trois justificatifs restent attachés à la demande `P-K54` en production
(enregistrés en TEST-DATA pour le nettoyage) ; le Beleg reste **`BELEG
ERHALTEN`**, volontairement **non tranché** : la Prüfung elle-même appartient
au TEST 58 (Belegverlust et remboursement) et au cycle de la dette. Le laisser
ouvert conserve à l'écran la preuve vivante du n°242.

> **LEÇON.** Un avertissement ne vaut rien là où il n'y a rien à décider. Ici
> la machine disait ses trous à l'homme qui apporte les papiers, et se taisait
> devant l'homme qui transforme ces papiers en salaire. **La question à poser
> devant toute incertitude affichée : est-elle affichée à celui qui la subit,
> ou à celui qui en décide ? Et si les deux écrans répondent différemment à la
> même question, l'un des deux ment.**

---

# TEST 56 — DEMANDE SANS SCHICHT CONFIRMÉE — **PASS-JOUÉ** (défaut n°243 corrigé, quatre clauses rendues)

> Wortlaut / spec (l. 854, verbatim) : « Dépose une demande liée à une Schicht
> **non confirmée**. Vérifie que l'application bloque, dit pourquoi, ramène à
> l'étape manquante — et quelles Schichten sont proposées ou volontairement
> exclues (Storniert, Ausfall). »

**Statut : CLOS le 18.08 (tick RETEST P1).** Les trois premières clauses
avaient été rendues au tick précédent ; la quatrième — l'exclusion volontaire
mesurée sur un Mitarbeiter qui a plusieurs Schichten — et le sol l'ont été
ce tick, sur le **même chunk** `index-uFjM8ZXK.js` (aucun code touché entre
les deux : le figeage du navigateur était un incident d'outil, pas de produit).
Voir **§ D bis**.

## A — Le terrain, mesuré avant tout geste (chunk `index-DQj3LORe.js`)

`Bestätigungen` → `WER HAT NICHT BESTÄTIGT (1)` : **T14-MA-C**, `1 offen`.
Son plan (MITARBEITER-ANSICHT → Plan, KW 34) porte **une seule** Schicht :

```
23 So SONNTAG · T18-BAU-NACH-KRANK · 09:00-17:00 · NICHT BESTÄTIGT · 100 SI
   · offen        ✓ Bestätigen   ✕ Ablehnen
```

Ni stornierte, ni Ausfall : exactement le cas du TEST 56.

## B — Ce que l'application répondait — **DÉFAUT n°243**

`Anträge → ⛽ Kraftstoff → + Neue Anfrage`, étape ① :

```
Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.
Angezeigt werden Schichten der letzten 3 Wochen und alle kommenden — außer
Storniert und Ausfallschicht, die keine Fahrtkosten auslösen.
```

Trois fautes dans une phrase :

1. **la Schicht n'est pas montrée** — donc rien à bloquer, rien à motiver ;
2. **le motif donné est FAUX** — elle n'est ni stornierte ni Ausfall ;
3. **la seule issue offerte est la Besonderheit** — la porte qui se passe
   justement de confirmation. Le refus du Bloc 17 devenait une invitation à
   le contourner.

**Cause.** `useMeineSchichten` filtrait sur `!e.wirk.fuel`. `woche.js` (l. 306)
remplace `wirk` par `NICHT_BESTAETIGT` — donc `fuel:false` — quand la
confirmation manque : **le même faux répondait à deux questions distinctes.**
Toute la machinerie du Bloc 17 écrite en aval (puce `⛔ nicht bestätigt`,
blocage au clic, blocage à l'envoi, bouton `Zur Bestätigung`) ne pouvait
**jamais** s'exécuter. **Famille (iii) — le déclencheur manquant.**

**Trois portes, pas une** (balayage de famille, même commit) : la liste de
l'étape ① ; le sélecteur « Diese Fahrt/Tankfüllung diente auch », qui ne
demandait **rien** et ne fuyait que parce que le filtre amont vidait la liste ;
et `senden`, qui ne vérifiait que la Schicht principale. **Et un chemin qui
mentait** : le bouton `Zur Bestätigung — Meine Schichten` appelait le **même**
handler que `‹ Zurück zu den Anträgen`.

## C — Re-mesure en production — chunk `index-uFjM8ZXK.js`

Chunk vérifié au `script[src]` **AVANT** le geste (Version ID
`8c6b5739-daa7-4868-9ffc-135a3015f397`). Même Mitarbeiter, même Schicht, même
état de confirmation — **seul le code a changé.**

| clause du TEST | mesure |
|---|---|
| **bloque** | la carte `23.08.26 · SONNTAG · T18-BAU-NACH-KRANK · 09:00-17:00 · 100 SI` **apparaît**, `opacity 0.6`, `title="Erst bestätigen, dann Kraftstoff anfragen"`. Le clic **ne la sélectionne pas** : `on:false`, aucun `✓` |
| **dit pourquoi** | puce `⛔ NICHT BESTÄTIGT` sur la carte **+** `Diese Schicht ist noch NICHT bestätigt — erst bestätigen, dann Kraftstoff anfragen.` sous la liste |
| **ramène à l'étape manquante** | `✅ Zur Bestätigung — Meine Schichten` → onglet **Plan** actif, semaine **KW 34 · 17.08-23.08.26**, Schicht `NICHT BESTÄTIGT · offen` avec son `✓ Bestätigen`. Auparavant : la grille des Anträge, où l'on ne confirme rien |
| **proposées / exclues** | **RE-JOUÉ le 18.08 sur le même chunk** — voir **§ D bis** : sept Schichten rendues, quatre offertes sans puce, trois montrées-et-refusées, deux Storniert absentes |

Captures : `t56-A1` (liste vide + motif faux), `t56-B1` (montrée, bloquée,
motivée), `t56-B2` (ramenée au Plan, KW 34, sur la Schicht).

## D — Proposées / volontairement exclues — mesuré AVANT le correctif

Sur `T4-MA-STORNO` (chunk `index-DQj3LORe.js`), l'étape ① proposait :

```
20.08.26 DONNERSTAG P-TEST17-STORNO 07:00-15:00 · 100 SI
30.12.26 MITTWOCH   P-TEST22-JAHRESWECHSEL
01.01.27 FREITAG    P-TEST22-JAHRESWECHSEL
16.02.27 DIENSTAG   T12-B
```

Le **Mi 19.08 · P-TEST17-STORNO · STORNIERT** est **absent** — exclusion
volontaire, conforme. Le banc prouve que le correctif ne la lève pas (`⑧`,
`⑬` : `zusagePflicht` ne pose jamais `unbestaetigt` sur un Storno ni sur un
Ausfall). **Mais cette liste n'a pas été re-lue sur le chunk neuf** : c'est
précisément la re-mesure du voisin que le figeage du navigateur a interrompue.

## D bis — Proposées / volontairement exclues — **RE-MESURÉ** sur `index-uFjM8ZXK.js`

Chunk relu au `script[src]` avant le geste : **identique** à celui de C —
`index-uFjM8ZXK.js`. Aucun code n'a été touché entre les deux ticks.

`T4-MA-STORNO` → `Anträge` → `⛽ Kraftstoff` → `+ Neue Anfrage`, étape ① rend
désormais **SEPT** Schichten là où l'ancien filtre n'en montrait que quatre :

| Schicht | puce | `opacity` | `title` | clic |
|---|---|---|---|---|
| `05.08.26 · MITTWOCH · T11-BAU-NACHTRAG · 08:00-16:00` | `⛔ NICHT BESTÄTIGT` | `0.6` | `Erst bestätigen, dann Kraftstoff anfragen` | **refusé** |
| `06.08.26 · DONNERSTAG · T14-BAU-PRAESENZ · 07:00-15:00` | `⛔ NICHT BESTÄTIGT` | `0.6` | idem | **refusé** |
| `20.08.26 · DONNERSTAG · P-TEST17-STORNO · 07:00-15:00` | — | `1` | — | **accepté** (`on`, `✓`) |
| `30.12.26 · MITTWOCH · P-TEST22-JAHRESWECHSEL` | — | `1` | — | offerte |
| `01.01.27 · FREITAG · P-TEST22-JAHRESWECHSEL` | — | `1` | — | offerte |
| `16.02.27 · DIENSTAG · T12-B · 08:00-16:00` | — | `1` | — | offerte |
| `18.02.27 · DONNERSTAG · T12-D-APRES · 05:00-13:00` | `⛔ NICHT BESTÄTIGT` | `0.6` | idem | **refusé** |

**Les quatre d'origine sont toutes là, aucune n'a pris de puce**, et le
`Mi 19.08 STORNIERT` reste **absent** : le correctif n'a pas levé l'exclusion
§508/509. Les trois entrées neuves sont exactement ce que le n°243 rend
visible — `7 cartes · 3 puces`, aucune occurrence du mot `Storniert` ni
`Ausfall` dans la liste.

> **La ligne de RETEST attendait « les 4 mêmes Schichten, aucune puce ⛔ ».**
> Elle avait été écrite d'après la liste d'AVANT le correctif, qui ne pouvait
> pas montrer les non confirmées. La clause à tenir est celle de la spec —
> « proposées ou **volontairement exclues** (Storniert, Ausfall) » — et elle
> est tenue : les exclues restent exclues, les confirmées restent offertes, et
> les non confirmées cessent de disparaître sans mot. **Trois chips de plus
> ne sont pas une régression : c'est le défaut réparé qui se voit.**

### Les deux bouts de la charnière — le plan dit la même chose que la liste

Le statut n'est pas déduit de la liste : il est relu **à la source**, dans le
plan du même homme.

| plan (amont) | liste Kraftstoff (aval) |
|---|---|
| `KW 32` · `05.08 T11-BAU-NACHTRAG · NICHT BESTÄTIGT · offen · ✓ Bestätigen ✕ Ablehnen` | montrée, `⛔`, refusée |
| `KW 32` · `06.08 T14-BAU-PRAESENZ · NICHT BESTÄTIGT · offen` | montrée, `⛔`, refusée |
| `KW 34` · **`19.08 P-TEST17-STORNO · STORNIERT`** | **absente** |
| `KW 34` · **`20.08 P-TEST17-STORNO · ✓ bestätigt`** | **offerte, sans puce, sélectionnable** |
| `KW 07` · `15.02 T12-A · STORNIERT` · `17.02 T12-C · STORNIERT` | **absentes** |
| `KW 07` · `16.02 T12-B · ✓ bestätigt` | offerte |
| `KW 07` · `18.02 T12-D-APRES · NICHT BESTÄTIGT · offen` | montrée, `⛔`, refusée |

**Le discriminant le plus net tient en deux jours consécutifs de la MÊME
Baustelle** : `P-TEST17-STORNO` le mercredi 19.08 est `STORNIERT` et n'apparaît
pas ; le jeudi 20.08 il est `✓ bestätigt` et s'offre au clic. Même nom, même
homme, même semaine — seul le statut change, et le traitement change avec lui.
`KW 07` rend les trois états sur un seul écran : deux `STORNIERT` exclues, une
`bestätigt` offerte, une `NICHT BESTÄTIGT` montrée-et-refusée.

Captures : `t56-D1` (les sept cartes), `t56-D3` (le plan KW 07, quatre cas).

### La deuxième porte — « Diese Fahrt/Tankfüllung diente auch »

C'est la porte qui, avant le n°243, **n'avait aucune serrure** : elle ne fuyait
que parce que le filtre amont vidait la liste. Elle est maintenant mesurée
pour elle-même, en différentiel :

1. `20.08.26` choisie → le sélectionneur s'ouvre avec les **six** autres
   Schichten, dont les trois `⛔ NICHT BESTÄTIGT` à `opacity 0.6` ;
2. clic sur `T11-BAU-NACHTRAG · 05.08.26 · ⛔` → **refusé** (`on:false`,
   aucun `✓`) et le motif paraît sous la liste :
   `Diese Schicht ist noch NICHT bestätigt — erst bestätigen, dann Kraftstoff anfragen.` ;
3. clic sur `P-TEST22-JAHRESWECHSEL · 30.12.26` (confirmée) → **accepté**
   (`on:true`, `✓`), et le message de refus disparaît ;
4. re-clic → désélectionnée, formulaire rendu neutre.

**La serrure discrimine, elle ne bloque pas tout** : c'est le point 3 qui le
prouve, et c'est lui qui manquait à la mesure d'avant. Capture : `t56-D2`.

### Le cas que le correctif fait NAÎTRE : une Schicht **passée** non confirmée

Avant le n°243, une Schicht passée non confirmée était invisible ; la question
« où mène le bouton ? » ne se posait donc pas pour elle. Elle se pose
maintenant, et la réponse a été mesurée plutôt que supposée.

Plan positionné sur `KW 34` **avant** le geste (`select.value === "2"`, relevé
au DOM, pas à l'`innerText`). Étape ① → clic sur `05.08.26` (refusé, motif
affiché) → `✅ Zur Bestätigung — Meine Schichten` :

```
onglet Plan actif · select.value === "0" → KW 32 · 03.08-09.08.26
05 Mi MITTWOCH · T11-BAU-NACHTRAG · 08:00-16:00 · NICHT BESTÄTIGT · offen
   ✓ Bestätigen   ✕ Ablehnen
```

**Le trajet est bon jusque dans le passé** : il change de semaine (34 → 32),
ouvre le bon onglet et se pose sur la bonne Schicht — et `✓ Bestätigen` y est
réellement offert, donc l'issue n'est pas un cul-de-sac. Capture : `t56-D5`.

**Détail relevé au passage, non défectueux** : le clic refusé sur `05.08` n'a
pas détruit la sélection valide de `20.08` (`on:true` après le refus). Un refus
qui effacerait le choix légitime punirait l'homme d'avoir essayé.

## Banc `n243` — deux étages, **14/14** (rouge-avant **5/14 en échec**)

`src/modules/kraftstoff/__tests__/n243-die-unbestaetigte-schicht-verschwand-lautlos.test.js`

- **UNIT** `schichtWaehlbar` : « n'ouvre aucun droit » et « pas encore
  confirmée » cessent d'être indiscernables.
- **KETTE amont** plan réel (`planungRepository`) + porte réelle
  (`bestaetigungRepository.list` → `setBestaetigungsTor`, `state:conf`/`conf2`)
  + `weekEinsaetze` → la sélection. Différentiel joué au banc : la même Schicht
  passe de `unbestaetigt` à `wirk.fuel === true` après une confirmation réelle
  (`⑨`), et un **refus** la laisse visible (`⑩` — « es gilt immer die ZULETZT
  getroffene Entscheidung » : la faire disparaître interdirait de revenir).
- **KETTE aval** la sélection → `kraftstoffRepository.einreichen` : la confirmée
  entre au magasin **avec son `schichtId`** (`⑪`), la non confirmée est proposée
  et **n'y entre pas** (`⑫`), Storniert et Ausfall ne sont **même pas** proposés
  (`⑬`).

Aucun voisin métier simulé — seuls le stockage (`MEM`) et le mode démo.

**Ce que le banc NE prouve pas** : le trajet du bouton vers le Plan. `⑭`
n'établit que la disponibilité de l'adresse (`weekTag`, `block`, `tag`) sur
l'Einsatz ; le trajet lui-même n'existe qu'à l'écran, et c'est à l'écran qu'il
a été mesuré (C).

## Sol — **RE-MESURÉ le 18.08, identique au repère**

| point | relevé | repère |
|---|---|---|
| Lohn-Monat (module) | `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` | identique |
| `LOHN-GRUNDLAGE` (legacy) | `Summe 3 · 19:00 · 88,00 €` | identique |
| Monatsabschluss | `MONATSABSCHLUSS — August 2026 : 16 OFFEN` (`4 offen · ✓ · ✓ · 6 offen · ✓ · …`) | identique |
| comptes Kraftstoff | `daniel-hebinger −28,48 €` · `22zxqsj −0,59 €` · `T14-MA-B 0,00 €` · `T4-MA-STORNO 0,00 €` | identiques |
| console | **0 erreur** | — |

**Aucun geste de ce tick n'a créé, modifié ni supprimé une donnée métier** :
toutes les mesures sont des lectures, et les deux clics mutants tentés (les
cartes non confirmées, aux deux portes) ont été **refusés par la règle** —
c'est même ce refus qui est la preuve. Le seul état laissé derrière est celui
d'un formulaire jamais envoyé, effacé par le rechargement.

Capture du sol : `t56-D4`.

> **LEÇON.** Un même `false` peut répondre à deux questions différentes. Ici,
> « cette Schicht n'ouvre aucun droit » et « cette Schicht n'est pas encore
> confirmée » étaient devenus un seul silence — et le silence a été relu comme
> une absence : l'écran a inventé un motif (« außer Storniert und
> Ausfallschicht ») pour un cas qui n'était ni l'un ni l'autre. **Quand une
> règle refuse quelque chose, vérifier que l'objet refusé arrive jusqu'à elle :
> une garde que rien n'atteint ne garde rien, et l'écran, faute de mieux,
> racontera à sa place.**

---

## RETEST P2 — revalidation après le n°243 : les quatre portes qui restaient

**18.08, chunk `index-uFjM8ZXK.js`** relu au `script[src]` avant le premier
geste — **le même qu'aux deux ticks précédents** : aucun code n'a été touché
depuis le correctif, et le serveur Playwright relancé entre-temps n'a rien
changé d'autre que son propre processus (session retrouvée sur disque, écran
`Profil wählen`, aucun `AUTH_BOOTSTRAP`).

Le n°243 a modifié `legacy/App.jsx#MaAntraege` — le routeur de l'onglet Anträge
du Mitarbeiter. Un déploiement livre un paquet entier : ce qui passait avant
doit être re-mesuré. Le tick précédent avait déjà rendu la grille, le Bereich
Kraftstoff, `⛽ Meine Anfragen`, les comptes et le sol. Restaient **quatre
branches du même `setBereich`** : `ln`, `tausch`, `vorschuss`, `checkin`.

Homme mesuré : `T4-MA-STORNO`, celui du TEST 56, semaine courante `KW 34`.

**① `ln` — `SakraLnBereich`.** Le bouton `⭐ Leistungsnachweise` est présent
(donc `istLnPflichtig` répond toujours vrai pour cet homme, et la branche est
atteignable). Le Bereich monte et rend ses données : `⭐ LEISTUNGSNACHWEISE`,
compteur **`6` offene Nachweise**, sept cartes — une `✕ ABGELEHNT`
(`P-TEST22-JAHRESWECHSEL`, Mi 30.12.26, avec le motif du refus et sa pièce
jointe `P-TEST33-LN-B.png`), cinq `📄 ANGEFORDERT`, une `⏳ EINGEREICHT`
(`P-TEST17-STORNO`, Do 20.08.26, `📎 P-TEST33-LN.png`). Le compteur **est
cohérent avec sa propre phrase** : `6 offene … bitte hochladen bzw.
korrigieren` = 5 demandées + 1 refusée à corriger ; celle qui est déjà déposée
n'est plus « offene » pour l'homme. `‹ Zurück zu den Anträgen` rend la grille.
Capture : `p2-n243-A-ln-bereich-6-offene`.

**Recoupement d'identité au passage** : les trois Schichten que le correctif du
n°243 fait apparaître côté Kraftstoff avec `⛔ NICHT BESTÄTIGT` — `05.08
T11-BAU-NACHTRAG`, `06.08 T14-BAU-PRAESENZ`, `18.02 T12-D-APRES` — sont
**exactement** trois des cartes `ANGEFORDERT` de cet écran-ci. Deux modules,
deux listes construites séparément, le même homme et les mêmes jours.

**② `tausch` — `MaSonstigeAntraege ansicht="tausch"`.** Écran propre :
`🔄 SCHICHT-TAUSCH BEANTRAGEN`, la phrase de procédure (« Zuerst sagt dein
Kollege zu, dann entscheidet die Einsatzleitung »), `WELCHE SCHICHT`,
`TAUSCH MIT`, `GRUND / WUNSCH`, `DOKUMENT (OPTIONAL)`. La liste des collègues
compte **68 noms sur les 69 Mitarbeiter** : le sien est absent — on ne
s'échange pas avec soi-même (invariant IDENTITY). `Antrag senden` naît
**`disabled: true`** avec sa raison à côté : `Grund oder Schicht angeben`.

**③ `vorschuss` — même composant, autre vue.** Écran **distinct** de celui du
tausch (c'est la séparation P5 : plus aucun `select` de Schicht ni de collègue)
— `💶 VORSCHUSS BEANTRAGEN`, `Diese Anfrage geht an Lohnbuchhaltung und
Geschäftsführung`, `BETRAG *` obligatoire. Garde prouvée **en différentiel
A→B→A', sans rien envoyer** : `Antrag senden` `disabled: true` + `Betrag
angeben` → champ à `250` → **`disabled: false`**, la phrase disparaît → champ
revidé → `disabled: true` + `Betrag angeben` de nouveau. La garde est vivante,
pas un bouton mort.

**④ `checkin`.** `📍 CHECK-IN — ICH BIN VOR ORT`, deux entrées de la semaine
courante : `Mittwoch · P-TEST17-STORNO · 07:00` et `Donnerstag ·
P-TEST17-STORNO · 07:00`, chacune avec son bouton `📍 Ich bin vor Ort`.
`← Zurück` rend la grille (8 boutons, 2 Anträge dans la liste — inchangée).

**Sol re-mesuré, identique au repère.** Lohn-Monat August 2026 :
`T14-MA-B 0,00 €`, `T14-MA-C 0,00 €`, `T4-MA-STORNO 88,00 € · −6,98 € ·
81,02 €`, **`Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`**, `16 OFFEN`.
Comptes carburant (4) : `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`,
`T14-MA-B 0,00 €`, `T4-MA-STORNO 0,00 €`. **0 erreur console.** Aucune donnée
métier touchée de tout le tick. Capture : `p2-n243-C-sol-quatre-comptes-au-repere`.

**Verdict : PASS-JOUÉ.** Les quatre branches montent, rendent de vraies
données et reviennent. La ligne P2 se ferme.

### Ce que la mesure a trouvé en chemin — la Schicht annulée reste offerte

Le Check-in propose `📍 Ich bin vor Ort` sur le **Mittwoch 19.08.26**, et le
Schicht-Tausch propose `19.08.26 · P-TEST17-STORNO · 07:00` dans son menu.

Or, dans le Plan **du même homme, de la même semaine, mesuré dans le même
tick**, ce jour-là porte `STORNIERT` — et le Plan le refuse de sa propre
bouche : **`🚫 Nicht bestätigbar: Mittwoch`**. Le jeudi 20.08, lui, est
`✓ bestätigt`. Deux jours de suite, même Baustelle : le discriminant est net.

Trois consommateurs du même fait, trois réponses :

| écran | 19.08 STORNIERT |
|---|---|
| Plan | le montre et **refuse** — `🚫 Nicht bestätigbar` |
| Kraftstoff (depuis le n°243) | **exclu** de la liste (§508/509) |
| Check-in | **offre** `📍 Ich bin vor Ort` |
| Schicht-Tausch | **offre** la Schicht au menu |

Le fait est écrit, il est lisible, deux modules le lisent — le troisième ne le
consulte pas. Ce n'est **pas une régression du n°243** :
`MaSonstigeAntraege.jsx` n'a pas été touché par ce correctif, et le constat
vaut donc pour l'état d'avant comme d'après. Il n'est pas non plus corrigé ici
— un tick ne fait qu'une unité. Il part en file avec sa preuve.

Ce qui le rend sérieux et non cosmétique : un Check-in écrit une **présence**,
et la présence est, de l'aveu du code au n°95, « die Grundlage der
LN-Prüfung ». Une présence posée sur un jour que personne ne travaille entre
dans la chaîne qui finit en argent. Capture :
`p2-n243-B-checkin-offre-le-mercredi-storniert`.

Écarté en chemin, sans suite : le `select.ma-lang` de l'en-tête affiche `TR`
pendant que l'écran rend en allemand. Ce n'est pas un défaut —
`App.jsx:8314` lie ce select à `me.sprache` (la langue **de l'homme**), tandis
que `App.jsx:953` choisit la langue de l'interface sur `session.name`, **le
vrai connecté**. Un GF qui regarde par-dessus l'épaule lit donc en allemand ce
que l'homme, sur son téléphone, lit en turc. Et `m.sprache` est tout sauf une
valeur morte : les notifications (`ttFor(m.sprache…)`), le chat et l'export
Excel la relisent.

> **LEÇON.** Réparer une porte apprend où sont les autres. Le n°243 a appris à
> la liste Kraftstoff de lire l'état d'une Schicht ; la même question, posée aux
> écrans voisins pendant leur simple revalidation, a montré que deux d'entre eux
> ne la posent pas. **Le balayage de famille ne s'arrête pas au fichier corrigé :
> il s'arrête quand tous les consommateurs du même fait ont été interrogés.**

---

## RETEST P1 — n°244 : LA SCHICHT ANNULÉE RESTAIT OFFERTE AU MITARBEITER

*(tick du 18.08 ~06:00 — file de retest, priorité P1. Ligne née pendant la
revalidation P2 du tick précédent : mesurée, mais pas encore corrigée.)*

### La règle, lue avant d'être nommée

La consigne de la ligne disait : **lire le Wortlaut AVANT de nommer la règle**,
et surtout ne pas recopier le §508/509 (qui parle de *carburant*) sur d'autres
actes. Le texte existe, et il est frontal — 06.08.2026 :

> « pourquoi voit on encore les einsatz dans le wocheübersicht alors que le
> schicht est stoniert? … je t ai donner une regle..lorsque un schicht est
> storniert ou manuellement gelöscht..**tout ce qui concerne le schicht doit
> etre storniert ou geloscht dans toute l application..meme chez les
> mitarbeiter** »

Il n'y avait donc rien à inventer : la clause nomme elle-même le destinataire
(« même chez les Mitarbeiter »). Et le garde-fou du 04.08 (n°55) borne la
portée dans l'autre sens — « l'exclusion est juste pour les schicht
storniert » — ce qui interdit de recopier en aveugle l'exclusion carburant.

### Ce qui a été mesuré — trois lecteurs, trois réponses

Chunk `index-uFjM8ZXK.js`, `T4-MA-STORNO`, `KW 34`, avant tout geste :

| lecteur du même fait | réponse sur le **Mi 19.08 STORNIERT** |
|---|---|
| Plan (écran du MA) | **refuse** — `🚫 Nicht bestätigbar: Mittwoch` |
| Kraftstoff (depuis le n°243) | **exclut** (§508/509) |
| **Check-in** | **OFFRE** — `📍 Ich bin vor Ort` |
| **Schicht-Tausch** | **OFFRE** — `19.08.26 · P-TEST17-STORNO · 07:00` |

Le discriminant est net et tient sur deux jours consécutifs de la **même**
Baustelle : le **Do 20.08**, `✓ bestätigt`, est offert partout. Ce n'est donc
pas la semaine qui départage, c'est le **statut** — celui que deux lecteurs sur
quatre ne consultaient pas.

Ce que pèse le Check-in : il écrit une **présence**, et la présence est, de
l'aveu du code au n°95, « die Grundlage der LN-Prüfung ». Une présence posée
sur un jour que personne ne travaille entre dans la chaîne qui finit en euros.

### La famille — (ii), et déjà connue

`weekEinsaetze` ne filtre rien (`woche.js` l. 444) : chaque Einsatz porte son
`status` et son `wirk`, **et c'est au LECTEUR de trier**. Ces deux lecteurs-ci
prenaient tout Einsatz portant le bon nom.

C'est mot pour mot le **n°184** — « une Schicht annulée gardait ses actions
dans la vue du Mitarbeiter », famille (ii), « le statut est LU par la pastille,
pas par les actions ». Le n°184 avait posé `geplanteSchicht(e)` sur le LN, le
bouton « Problem » et le « Kann nicht » de l'écran Plan. **Son balayage s'était
arrêté à l'écran où on l'avait mesuré** : les deux actes qui vivent dans
`MaSonstigeAntraege.jsx` n'ont jamais été interrogés.

### Le choix de la règle — le piège que le n°185 avait déjà nommé

Trois candidats, et deux mauvais :

* `wirk.zaehlt` — **faux ici**. Il rend `true` pour « Ausfallschicht bezahlt » :
  la Schicht est payée, mais **personne n'y va**. Le n°185 l'a écrit noir sur
  blanc en toutes lettres (« ATTENTION AU CHOIX DE LA REGLE »).
* le §508/509 du carburant — **hors sujet**. Il répond « ça engage des frais ? »,
  pas « quelqu'un va-t-il sur place ? ».
* **`niemandVorOrt`** — la bonne. Elle porte déjà ce nom métier dans
  `lib/woche.js`, elle a déjà deux clients (le matériel via
  `keinMaterialAusgang`, l'Unterkunft au n°185), et elle répond exactement à la
  question posée par un Check-in.

`schichtFindetStatt(e)` (module `antraege`) y **délègue** — une seule autorité,
aucun second calcul du même fait (invariant SINGLE_SOURCE). Et elle laisse
passer la Schicht simplement **non confirmée** : ne pas confirmer n'est pas
annuler, et le n°243 a montré ce que coûte une liste qui se tait.

### Le balayage, et ce qu'il a trouvé de plus

Tous les actes que le Mitarbeiter peut poser sur une Schicht ont été
interrogés :

| acte | lit le statut ? | verdict |
|---|---|---|
| Plan — LN, Problem, « Kann nicht » | oui (`geplanteSchicht`, n°184) | déjà juste |
| Plan — Ist-Zeit | oui (`e.wirk.zaehlt`) | déjà juste |
| Kraftstoff-Anfrage | oui (`schichtWaehlbar`, n°243) | déjà juste |
| Bestätigung (confirmer/refuser) | oui (`wirk.zaehlt \|\| unbestaetigt`) | déjà juste |
| **Check-in** | **non** | **corrigé** |
| **Schicht-Tausch** | **non** | **corrigé** |
| Urlaub · Krank · Gespräch · Vorschuss | sans objet (aucune Schicht) | hors portée |

**DÉCISION — le chat par Schicht (`chat/logic.js#maSchichten`) reste ouvert sur
une Schicht annulée.** *Motif :* le chat est précisément l'endroit où l'on dit
qu'elle est annulée ; le Wortlaut demande pour lui un cycle de vie qui
**archive en lecture seule**, jamais qui supprime. Fermer ce canal punirait la
communication au lieu de l'acte.

**Et un second défaut de la même famille, trouvé en jouant le correctif :** la
Schicht survivante était bien proposée, mais **la choisir ne déverrouillait pas
« Antrag senden »**. `antragFehler` dit « Grund **ODER** Schicht angeben » et
lit `schichtRef` ; l'écran ne lui passait que `f`, qui ne porte que
`schichtKey` (la valeur du `<select>`). `schichtRef` n'était construit que dans
`stellen()`, trop tard pour le bouton. Le magasin, lui, l'acceptait déjà —
`antragStellen` appelle la **même** règle *avec* `schichtRef` : **l'écran était
plus strict que son propre magasin, et son message promettait un « ou » que le
code ne tenait pas.** Corrigé dans le même commit.

### Le re-jeu à l'écran — chunk `index-9eGpAGQS.js`

Chunk relu au `script[src]` **avant** chaque geste (Version ID
`043839b5-6003-4fcc-a239-a1d8cefb4d8f`).

* **Check-in : 2 cartes → 1.** Seul `Donnerstag · P-TEST17-STORNO` subsiste, avec
  son `📍 Ich bin vor Ort`. **0 occurrence de « Mittwoch »** dans l'écran.
* **Tausch : 3 options → 2.** `— keine bestimmte —` et
  `20.08.26 · P-TEST17-STORNO · 07:00`. Le `19.08.26` a disparu ;
  `TAUSCH MIT` reste à **69** entrées (68 collègues + « egal ») — le voisin n'a
  pas bougé.
* **Contre-épreuve tenue** : le 20.08 reste offert des deux côtés, et se
  sélectionne (`value = "2:3:0"`, soit bloc 2 · jour 3 · pi 0).
* **Rien n'est caché au Mitarbeiter** : le **Plan** montre TOUJOURS le Mittwoch,
  avec son `STORNIERT` et son `🚫 Nicht bestätigbar: Mittwoch`. La règle retire
  l'**acte**, pas l'**information**.
* **Différentiel A→B→A' sur le « ou »**, sans rien envoyer :
  `disabled:true` + `Grund oder Schicht angeben` → Schicht choisie →
  **`disabled:false`, message disparu** → sélection revidée → `disabled:true`
  et le message revient.

### Le sol, re-mesuré

`Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · `16 OFFEN` ·
`LOHN-GRUNDLAGE AUGUST 2026 = Summe 3 · 19:00 · 88,00 €` (porte du brut, n°241) ·
comptes `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`,
`T4-MA-STORNO 0,00 €` · **0 erreur console**. Aucune donnée métier touchée.

Captures : `n244-A1-checkin-offre-le-storniert`,
`n244-A2-tausch-offre-le-storniert`, `n244-B1-checkin-seul-le-jeudi`,
`n244-B2-tausch-seul-le-20-08`, `n244-B3-la-schicht-seule-ouvre-le-bouton`.

> **LEÇON.** Le n°184 avait la bonne règle et le bon nom ; il ne lui manquait
> qu'un balayage qui suive **le fait** au lieu de **le fichier**. Deux actes
> logés ailleurs ont gardé le défaut quatre jours de plus. Un balayage de
> famille se termine quand tous les consommateurs du fait ont été interrogés —
> pas quand l'écran mesuré est vert.

---

## RETEST P2 — LA COURSE QUI NE POUVAIT PAS ETRE GAGNEE

**Unite** : ligne `P2` de la RETEST-QUEUE nee de la portee du n°245 — « le refus
du magasin n'a pas encore ete VU a l'ecran », + re-mesure du sol.
**Chunk** : `index-B9xWgcGe.js` relu au `script[src]` AVANT les gestes — le meme
qu'au n°245. Aucun code touche ce tick.

### Ce qui etait demande, et qui a ete monte

La ligne prescrivait une course : batir la liste dans un onglet, annuler la
Schicht depuis un autre, cliquer sur la carte perimee. Elle a ete montee.

Le Check-in n'a pas pu la porter : la vue Antraege prend **toujours la semaine
COURANTE** (`week={twi>=0?data.weeks[twi]:null}`, `twi=weekIndexForDate(today0())`,
App.jsx l. 9222) — la seule Schicht KW34 de `T4-MA-STORNO` est le `20.08`, et
elle porte **deja** le check-in du n°245 (`schonEingecheckt` est par reference).
Aucun bouton a cliquer. La course est donc passee par le **Schicht-Tausch**,
l'une des trois portes que la decision n°245 verrouille, sur la meme Schicht.

- **Onglet A** : `T4-MA-STORNO` → Antraege → Schicht-Tausch, arme sur
  `20.08.26 · P-TEST17-STORNO · 07:00`. `Antrag senden` **actif**
  (`disabled:false`) — le correctif du n°244 qui se voit.
- **Onglet B** : Wochenplan KW34, carte `P-TEST17-STORNO`, selecteur du
  **Donnerstag** (identifie par son `.k2-day` AVANT d'ecrire, pour ne pas
  toucher le Mittwoch deja storniert) → `Storniert`. Matrice : `20 DO`
  `st-b` → `st-x`.
- **Retour onglet A** : l'option avait disparu, `Antrag senden` etait
  `disabled`. **L'ecran s'etait repare tout seul.**

### Pourquoi — mesure, pas suppose

Sonde de latence armee dans A **avant** l'ecriture (un geste par appel, lecon
`sonde-react-un-geste`), relevee apres :

| ms | etat |
|---|---|
| 118 | `opt:ja btn:aktiv` |
| 6616 | `opt:weg btn:disabled` |

L'ecriture de l'onglet B tombe vers 4,5 s : **la guerison arrive ~1,5–2 s apres
l'ecriture**, et elle a eu lieu **pendant que l'onglet A etait en ARRIERE-PLAN**.
Ce n'est donc pas un rafraichissement au retour de focus, mais l'abonnement
temps reel `window.storage.subscribe` (`legacy/App.jsx` l. 672, debounce 180 ms ;
le `setInterval` de 15 s n'est qu'un filet de securite).

Un clic ne se place pas dans cette fenetre de facon reproductible. Une preuve
qui dependrait de gagner 1,5 s serait **FLAKY par construction** — exactement ce
que FLAKY.md interdit d'appeler un PASS.

### Aucun autre chemin d'ecran — les predicats compares, pas devines

| porte | predicat de l'ECRAN | predicat du MAGASIN | verdict |
|---|---|---|---|
| Check-in | `schichtFindetStatt` → `niemandVorOrt` | `niemandVorOrt` | identique |
| Schicht-Tausch | `schichtFindetStatt` → `niemandVorOrt` | `niemandVorOrt` | identique |
| Kraftstoff (liste) | `schichtWaehlbar = wirk.fuel \|\| unbestaetigt` | `niemandVorOrt` | plus STRICT |
| Kraftstoff (2e selecteur) | `schichten.filter(...)` sur la **meme** liste deja filtree | `niemandVorOrt` par Baustelle | plus STRICT |

`unbestaetigt` n'est pose « jamais sur un Storno ni sur un Ausfall »
(`kraftstoff/logic.js` l. 230-232) : le drapeau qui rend une Schicht visible
malgre l'absence de confirmation ne peut pas rendre visible une Schicht annulee.

Et il **n'existe aucune outbox** qui rejouerait un ordre pris hors ligne :
`outbox` n'est qu'un mot de commentaire dans `kraftstoff/repository.js`, ou seule
l'idempotence par `clientRequestId` existe.

### Conclusion — une reserve qui est un resultat

**Le refus du magasin est de la PROFONDEUR DE DEFENSE.** Toutes les portes
d'ecran verrouillent au moins aussi fort que lui et se reparent en temps reel ;
le magasin ne parle que pour ce qui **ne passe pas par l'ecran** — RPC, console,
et le hors-ligne du jour ou il existera. C'est precisement ce que la decision
n°245 disait vouloir (« l'ecran garde le refus motive ; il n'est plus la SEULE
serrure »), et la mesure le confirme au lieu de le supposer.

Ce qui est prouve du correctif, et par quoi :
- le sens **dangereux** — la garde **laisse passer** l'acte legitime : n°245, a
  l'ecran, `Vor Ort gemeldet · 18.08.26` ;
- le refus **lui-meme** : banc `n245` **25/25** a deux etages, dont **6 cas
  KETTE rouges avant** le correctif.

**RESERVE inscrite** : « le refus de `schichtTor` n'est pas observable depuis un
ecran ». Ce n'est pas une preuve qui manque par manque de temps — c'est une
preuve dont on a **montre qu'aucun ecran ne peut la produire**.

### Sol re-mesure — identique au centime

- Lohn-Monat (module) : `Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €`
- `MONATSABSCHLUSS — August 2026` : **16 OFFEN**
- LOHN-GRUNDLAGE (legacy) : `Summe 3 · 19:00 · 88,00 €`
- Comptes Kraftstoff (4) : `daniel-hebinger −28,48 €` · `22zxqsj −0,59 €` ·
  `T14-MA-B 0,00 €` · `T4-MA-STORNO 0,00 €`
- **0 erreur console**

### Production rendue a l'identique

- `Mittwoch = Storniert`, `Donnerstag = (leer)` ; matrice `19 MI st-x` /
  `20 DO st-b,st-b` — l'etat exact du boot.
- Les **deux** dialogues « Grund fuer diesen Status? » nes des annulations
  fermes par **Abbrechen** : aucun motif, aucune notification emise (lecon du
  n°239 — Abbrechen n'ecrit rien).
- **Aucun Antrag cree** : la liste rend les 2 memes entrees
  (`Urlaub/Abwesenheit ABGELEHNT`, `Krankmeldung STORNIERT`).
- **Aucun check-in cree** : 1 carte, `Vor Ort gemeldet · 18.08.26`, horodatage
  inchange.
- Tausch revenu a 2 options, `19.08` toujours absent (la regle du n°244 tient).

Captures : `p2-n245-A-tausch-arme-20-08-senden-actif`,
`p2-n245-sol-grundlage-summe-3-19-00-88-00`,
`p2-n245-sol-lohnmonat-88-00-moins-6-98-81-02-16-offen`.

> **LECON.** Une ligne de file peut prescrire un geste **impossible** sans le
> savoir : celle-ci supposait qu'un ecran garde sa liste perimee. Avant de
> declarer une preuve « pas encore faite », il faut mesurer si elle est
> **faisable** — ici la latence de guerison et la comparaison des predicats ont
> transforme « il reste a voir le refus » en « aucun ecran ne peut le montrer,
> et voici pourquoi ». Le negatif etabli vaut mieux qu'un OPEN qui revient a
> chaque tick.

---

# TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE — **PASS-JOUÉ** (défaut n°246 corrigé, question de lignage du TEST 54 **TRANCHÉE**)

Spec (`TEST-ULTIME-COMPLET.md` l. 864) : « départ et arrivée · km et aller-retour
· le véhicule choisi · consommation et coût · la modification manuelle et sa
trace · une demande approuvée écrase sa ligne d'estimation ».

Joué en production le 18.08, profil **Administrator**, écran **Kraftstoff →
📊 Auswertung (Wochen-Tabelle)**, **KW 34 · 17.08-23.08.26**.
Chunk de départ `index-B9xWgcGe.js`, chunk d'arrivée `index-CjbboNC5.js`
(Version ID `6cdd5cee-1308-4ec8-a3df-abda51ba6f11`), relu au `script[src]`
AVANT chaque geste.

## Ce que l'écran déclare lui-même

L'en-tête de la section porte son propre contrat, mot pour mot :

> « Angezeigte km = HIN- & RÜCKFAHRT (Straßenroute OpenStreetMap × 2) · Liter =
> km × 8 l/100 (Bus 12 l/100) · Kosten = Liter × 2,00 € · Start je Zeile frei
> änderbar (nur hier — Stammdaten bleibt unberührt) · km manuell überschreibbar
> (Eingabe = Hin+Rück) · **GENEHMIGTE ANFRAGEN überschreiben ihre Zeile: km
> inkl. Umwege, echter Start & Ziel, Kosten = freigegebener Betrag** »

Les six points de la spec sont donc vérifiables **contre une promesse écrite**,
pas contre une intuition. C'est ce qui a été fait.

## ① Départ, arrivée, détour — et son explication

Ligne mesurée (Leitstand ET Wochen-Tabelle, deux écrans, même objet) :

| | valeur rendue |
|---|---|
| `●` Startpunkt | `Hauptstr. 12, 67059 Ludwigshafen` |
| `○` Umweg | `Industriestr. 40, 68169 Mannheim — P-K54 Material fuer die Baustelle im Lager abgeholt` |
| `◉` Endpunkt | `Bahnhofstr. 5, 67346 Speyer` |
| `↩` | `… und zurück` |

Dans la Wochen-Tabelle le détour est **replié** en puce `+1 UMWEG(E)`, et son
texte complet vit dans l'attribut `title` — relevé au DOM, **pas** à
l'`innerText` (leçon des pièges) : le `title` rend l'adresse **et son motif**.
Wortlaut clause 10 : « mettre son adresse de depard, **ses umwegs avc
Explications** et tout ses endpunkt aller retour » — les trois y sont, et
l'explication du détour aussi.

Les deux adresses sont **genau** au sens du n°76 (Straße + PLZ + Ort des deux
côtés), la règle du 04.08 : « il doit avoir la straße la rue et la ville
obligatoirement … au depart comme a l arrivee ».

## ② km et aller-retour — l'arithmétique tient sur TROIS lignes indépendantes

Le Leitstand porte trois demandes, de véhicules et de formes différentes. Elles
donnent trois équations que rien n'oblige à concorder :

| demande | trajet | véhicule | km | Vorschlag |
|---|---|---|---|---|
| T14-MA-B · Schicht | LU → **Umweg Mannheim** → Speyer, **und zurück** | 🚗 Auto DA-AB 1100 Opel Astra | `53,9` | `8,62 €` |
| T4-MA-STORNO · Schicht | LU → Speyer, **und zurück** | 🚗 Auto DA-AB 1100 | `43,6` | `6,98 €` |
| T14-MA-B · Besonderheit | LU → Heidelberg, **SANS retour** | 🚐 Bus DA-AB 3900 Mercedes | `24` | `5,76 €` |

- **Aller-retour** : LU→Speyer simple = `43,6 / 2 = 21,8 km`. La Besonderheit,
  elle, n'affiche **aucun** `↩` et ses 24 km sont un simple. Le doublement
  n'est donc pas décoratif : il suit le drapeau.
- **Détour** : `53,9 − 43,6 = 10,3 km` de plus pour le crochet par Mannheim,
  sur le même couple départ/arrivée. Le détour entre dans les km, comme la
  clause 52 l'exige.
- **Coût** : `53,9 × 8/100 × 2,00 = 8,624 → 8,62 €` · `43,6 × 8/100 × 2,00 =
  6,976 → 6,98 €` · `24 × 12/100 × 2,00 = 5,76 €`. **Les trois tombent juste au
  centime**, dont une avec la consommation du **Bus** — le modèle est le même
  pour les deux véhicules, seul le l/100 change.

## ③ Le véhicule choisi

Chaque demande nomme son véhicule **par son type ET sa plaque** : `🚗 Auto ·
DA-AB 1100 · Opel Astra`, `🚐 Bus · DA-AB 3900 · Mercedes-Benz`. Wortlaut
clause 10 : « le mitarbeiter doit pouvoir choisir entre 2 sorte de voiture
( Auto ou Bus) » et « quand le mitarbeiter fait le anfrage de carburant il doit
signaler sa voiture ». Rendu.

## ④ Consommation et coût — DIFFÉRENTIEL A→B→A′ sur le réglage

Les trois réglages sont **à l'écran, en champs réels** (valeurs relevées à
`input.value`, pas au texte) : `VERBRAUCH L/100 KM = 8`, `VERBRAUCH BUS
L/100 KM = 12`, `KRAFTSTOFFPREIS €/L = 2`. Ce sont exactement les trois
nombres que l'arithmétique du § ② avait fait sortir des données — **la mesure
et le calcul se rejoignent sans avoir été mis d'accord**.

Différentiel joué :

| | Verbrauch | LITER de la ligne | KOSTEN |
|---|---|---|---|
| **A** | `8` | `4.3` | `7,00 €` |
| **B** | `10` | **`5.4`** | **`7,00 €`** |
| **A′** | `8` | `4.3` | `7,00 €` |

`53,9 × 10/100 = 5,39 → 5.4` ✓. L'en-tête se réécrit dans le même geste
(« Liter = km × **10** l/100 »). Wortlaut clause 52 : « on doit aussi pouvoir
einstellen le verbrauch de la voiture et du bus » — **programmable, et c'est
bien ce réglage qui fait autorité sur les litres**.

**Le point important est la colonne qui n'a PAS bougé.** Le coût reste
`7,00 €` en B : le montant **libéré** est immunisé contre un changement de
paramètre. Sans quoi toucher un réglage réécrirait des sommes déjà décidées —
c'est l'invariant MONEY, prouvé par un négatif.

## ⑤ La modification manuelle et sa trace

Deux formes de main humaine, toutes deux rendues :

- **Sur le montant** : `Vorschlag 8,62 €` / `Freigegeben 7,00 €`, avec sa trace
  en toutes lettres — `📝 P-K54 Arbitrage: Umweg Mannheim nur zur Haelfte
  betrieblich — freigegeben 7,00 statt 8,62 EUR`. Le pied de l'écran l'écrit
  comme une règle : « **Beide Beträge bleiben dauerhaft gespeichert** — der
  Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst. »
  L'estimation n'est pas effacée par la décision : les deux coexistent, et le
  motif dit **pourquoi** elles diffèrent.
- **Sur la ligne** : `Start je Zeile frei änderbar` et `km manuell
  überschreibbar` — champs `input` présents sur une ligne d'estimation. Sur la
  ligne **AUS ANFRAGE**, ces champs **n'existent pas** (vérifié au DOM : aucun
  `input` dans les cellules START et KM H+R). Ce n'est pas un manque, c'est le
  contrat : une demande approuvée n'est pas une estimation qu'on retouche.
  **RÉSERVE assumée** : la surcharge manuelle elle-même n'a pas pu être jouée
  — il n'existe **aucune** ligne d'estimation dans la base (`🚗 0 Einsätze mit
  Auto` sur toutes les semaines ; KW 33 rend « Kein Auto-Einsatz. »). Elle
  demande un semis P-\* « mit Auto » dans l'Einsatzplanung.

## ⑥ Une demande approuvée écrase sa ligne d'estimation

Ligne rendue : `Do · T14-MA-B · Hauptstr. 12, 67059 Ludwigshafen +1 UMWEG(E) ·
Bahnhofstr. 5, 67346 Speyer · **53,9 ⛽ AUS ANFRAGE** · 4.3 · **7,00 €**`.

Les trois écrasements annoncés sont vérifiés séparément :
- **km** = `53,9`, ceux de la demande **détour compris** — pas une distance
  OSM recalculée ;
- **Start & Ziel** = les adresses **réelles de la demande**, pas l'adresse
  Stammdaten du Mitarbeiter ni celle de la Baustelle ;
- **Kosten** = `7,00 €`, le montant **libéré** — et non `8,62 €`, ni
  `4,3 L × 2,00 €`. La ligne se laisse contredire par la décision humaine.

> **Noté, et non retenu comme défaut** : sur cette ligne `LITER 4.3` et
> `KOSTEN 7,00 €` ne sont pas cohérents entre eux (4,3 L × 2,00 € = 8,62 €).
> C'est **voulu et juste** : les litres sont un fait **physique** (la route a
> bien été faite), l'euro une décision **financière** (le détour n'était
> qu'à moitié professionnel). Les confondre serait l'erreur.

---

# DÉFAUT n°246 — LE CONDUCTEUR PAYÉ MANQUAIT AU RÉCAPITULATIF

## Ce qui a été mesuré

**Deux panneaux du MÊME écran, la même semaine, le même homme — et ils se
contredisaient.** Sous la Wochen-Tabelle qui venait d'afficher les `7,00 €` de
T14-MA-B, le panneau « PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO »
annonçait :

```
🚗 0 Einsätze mit Auto
✓ 0 mit freigegebener Anfrage · 0,00 €
Keine Auto-Einsätze in diesem Zeitraum.
```

`✓ 0 mit freigegebener Anfrage · 0,00 €` est **faux au sens strict** : il y a
bien, cette semaine-là, **une** demande libérée, à **7,00 €**, rattachée à une
Schicht (`P-TEST17-STORNO`, Do 20.08.26) et nommant son véhicule (`DA-AB 1100`,
Opel Astra). L'homme a la voiture pour aller au chantier — mais la case
« mit Auto » du plan n'est pas cochée pour lui ce jour-là.

**C'est la question laissée OUVERTE au TEST 54**, portée en DATA-LINEAGE et
renvoyée ici. Elle est maintenant **tranchée**.

## Le Wortlaut d'abord — lu avant que la règle ne soit nommée

Clause 54 (16.07) : « il doit aussi avoir acces a un recapitulatif de **tout**
les mitarbeiter qui ont la voirture pour aller au schicht. il peut filtrer par
jour par semaine et par moi..**et chaque afrage accepter doit avoir son
tankbeleg**. »

Le mot est « **tout** ». Et la seconde moitié de la phrase dit à quoi ce
panneau sert vraiment : c'est **là** que les Tankbelege manquants se voient
(`🧾 Beleg fehlt`, en rouge). Une demande libérée invisible ici est un reçu que
ce panneau ne réclamera jamais.

## Cause — FAMILLE (ii), UNE VALEUR QUE PERSONNE NE LIT

`mitAutoRecap` (`kraftstoff/logic.js`) construisait ses lignes depuis `fahrten`
seul, et le composant lui livrait déjà une liste **pré-filtrée**
(`weekEinsaetze(w).filter(e => e.auto)`). Les `anfragen` n'y servaient que de
**décoration** : une jointure par `schichtId` posée sur des lignes que le plan
avait déjà produites. Le `schichtId` d'une Anfrage approuvée n'était donc
**jamais lu comme source de ligne**.

**Ce qui rend le diagnostic sûr plutôt qu'interprétatif** : la fonction voisine
`wocheDynamisch`, dans le **même fichier**, fait déjà exactement l'inverse — et
le dit dans son propre commentaire : « une Anfrage genehmigt sur une Schicht
sans ligne auto **AJOUTE sa propre ligne** (le tableau suit la réalité) ». Deux
fonctions, un seul fait métier, une seule des deux suivait la réalité. Ce n'est
pas ma lecture du Wortlaut contre le code : c'est le code contre lui-même.

## Balayage de famille — discriminant, pas mécanique

Onze lecteurs de `e.auto` ont été relus. **Un seul est en défaut.** Les autres
sont bornés au plan **par leur propre Wortlaut**, et les recopier aurait été la
faute inverse :

| lecteur | verdict | motif |
|---|---|---|
| `MitAutoRecap` / `mitAutoRecap` | **CORRIGÉ** | clause 54 dit « tout les mitarbeiter » |
| `fuhrpark/logic.js` l. 430, `FuhrparkBereich` l. 1138 | **JUSTE** | Wortlaut : suivre les voitures « **du moins en fonction du einsatzplannung** » — le plan EST la borne voulue |
| `App.jsx` l. 6056 (prognose) | **JUSTE** | se déclare « Voraussichtlicher … **Indikativ** — der Wochen-Verlauf unten bleibt maßgeblich » |
| `App.jsx` l. 4539 (`autos` de la Wochen-Tabelle) | **JUSTE** | c'est `wocheDynamisch` qui ajoute ensuite les Anfragen |
| `chat/logic.js`, `planNachricht.js`, `excel.js` | **JUSTE** | qui est planifié avec une voiture — question du plan |
| `lib/geld.js` l. 111/126/145 | **QUESTION OUVERTE → file P2** | voir ci-dessous |

**`geld.js` n'a PAS été touché.** `calcFuelWeek` calcule une **estimation** de
semaine depuis les Einsätze `auto` du plan (distances OSM × réglages), et
`fuelBy` répartit cet euro estimé sur les Baustellen pour la Rentabilität. Le
montant **libéré** ne semble pas y entrer. C'est peut-être un second défaut de
la même famille, et il touche l'argent des Baustellen — donc il mérite sa
propre unité, sa propre mesure d'écran et sa propre décision. **Le corriger en
aveugle dans ce commit aurait été exactement l'erreur que le n°244 a évitée en
refusant de recopier le §508/509.** Ligne P2 ouverte.

## Ce que le correctif ne fait pas — décisions écrites

- **DECISION** — les **Besonderheiten** (Anfrage sans `schichtId`) restent
  dehors. *Motif* : le panneau parle d'aller « **au schicht** », et le Wortlaut
  leur donne déjà leur propre volet, « BESONDERE FAHRTEN (OHNE SCHICHT) ».
- **DECISION** — une Anfrage seulement `eingereicht` n'ouvre **aucune** ligne.
  *Motif* : c'est la **décision de libérer** qui établit qu'un homme a la
  voiture ; une demande en attente ne prouve rien encore.
- **DECISION** — le garde `zaehlt !== false` n'est **pas** touché. *Motif* : le
  changer serait une autre question (le carburant versé sur une Schicht
  annulée, clause 203 « doivent etre remboursés »), non mesurée ce tick ;
  l'élargir en passant aurait été une règle métier inventée en silence.
- **DECISION** — la ligne née d'une Anfrage porte la puce **`⛽ aus Anfrage`**.
  *Motif* : elle ne doit pas se faire passer pour une case cochée du plan —
  l'Einsatzplaner doit voir d'où elle vient. La clé i18n `aus Anfrage` existait
  **déjà dans les six langues** (elle sert à la Wochen-Tabelle voisine) :
  vocabulaire réutilisé, aucune chaîne neuve, aucune traduction due.

## Correctif

- `kraftstoff/logic.js#mitAutoRecap` — la jointure passe **avant** le filtre ;
  une ligne est retenue si `f.auto` **OU** si elle porte une Anfrage approuvée
  (`ausAnfrage`).
- `kraftstoff/components/MitAutoRecap.jsx` — ne pré-filtre plus sur `e.auto` ;
  c'est la logique qui tranche (un seul point de décision, testable), et la
  puce `⛽ aus Anfrage` s'affiche sur la ligne concernée.

## Banc `n246` — deux étages

`src/modules/kraftstoff/__tests__/n246-der-bezahlte-fahrer-fehlte-in-der-uebersicht.test.js`
— **17/17 verts**, rouge-avant **9/17 en échec** (dont **4 cas KETTE**).

- **UNIT** (11) : ce qui ouvre une ligne et ce qui n'en ouvre pas — case
  cochée · Anfrage libérée sans case · ni l'un ni l'autre · `eingereicht` ·
  `abgelehnt` · les deux à la fois (**une seule ligne, pas deux**) · le garde
  `zaehlt` · la période · le Tankbeleg · la Besonderheit exclue.
- **KETTE** (6) : **AMONT** le plan réel (`planungRepository` + `weekEinsaetze`)
  **et le vrai magasin** (`kraftstoffRepository.einreichen` puis `annehmen`) —
  la garde du Bloc 17 s'est d'ailleurs **déclenchée pour de bon** au premier
  jet, obligeant le banc à passer par la vraie porte de confirmation
  (`bestaetigungRepository.wocheBestaetigen`) ; **AVAL** le récapitulatif **↔**
  `wocheDynamisch` : les deux panneaux doivent nommer le même homme, le même
  euro et les mêmes adresses.

Lint propre. Suite complète **504 fichiers / 7816 tests, 0 échec** (2ᵉ passage —
voir FLAKY.md : un `vi.waitFor` de `planung.test.js` a cédé sous charge au 1ᵉʳ
passage et passe seul 18/18 ; l'échec n'est pas effacé, il est inscrit).

## Re-mesure en production — chunk `index-CjbboNC5.js`

| | AVANT | APRÈS |
|---|---|---|
| Récap, KW 34 | `🚗 0 Einsätze mit Auto` · `✓ 0 mit freigegebener Anfrage · 0,00 €` | **`🚗 1 Einsätze mit Auto`** · **`✓ 1 mit freigegebener Anfrage · 7,00 €`** |
| ligne | *« Keine Auto-Einsätze in diesem Zeitraum. »* | `Do 20.08.26 · T14-MA-B · P-TEST17-STORNO · 07:00-15:00 · **⛽ AUS ANFRAGE** · ✓ FREIGEGEBEN 7,00 € · 🧾 BELEG DA` |
| Wochen-Tabelle (voisin) | `53,9 ⛽ AUS ANFRAGE · 4.3 · 7,00 €` | **identique** |

**Le filtre du Wortlaut re-joué sur la ligne neuve** (« par jour par semaine et
par moi ») : `Tag` au 17.08.2026 → la ligne **disparaît** (`0 Einsätze`,
« Keine Auto-Einsätze ») ; `Monat` → `August 2026`, **1 Einsatz · 7,00 €** ;
retour `Woche` → KW 34, 1 Einsatz. La ligne obéit aux trois périodes.

**Sol re-mesuré, identique** : comptes Kraftstoff `daniel-hebinger −28,48 € ·
22zxqsj −0,59 € · T14-MA-B 0,00 € · T4-MA-STORNO 0,00 €` (4 comptes),
Lohn-Monat `Summe 3 · 19:00 · 88,00 € · – · 88,00 €`, **0 erreur console**.
Réglages rendus à `8 · 12 · 2`.

Captures : `t57-A-tabelle-53-9-aus-anfrage-4-3-l-7-00-recap-0`,
`t57-B-n246-recap-1-einsatz-1-freigegeben-7-00-aus-anfrage`.

## Invariants rendus

| invariant | état |
|---|---|
| **MONEY** | le différentiel sur le réglage **ne bouge pas** le montant libéré (`7,00 €` en A, B et A′) ; les 4 comptes Kraftstoff sont identiques au centime ; le récapitulatif **lit** l'euro, il ne l'écrit pas |
| **SINGLE_SOURCE** | tranché : `betragFreigegeben` + `startAdresse`/`zielAdresse` de l'Anfrage sont l'autorité unique, et les **deux** panneaux la citent désormais (banc KETTE ③ l'assert des deux côtés) |
| **IDENTITY** | même homme, même Schicht, même véhicule dans les deux panneaux ; le collègue du même jour sans demande reste dehors |
| **STATUS** | seule une Anfrage **approuvée** ouvre une ligne ; `eingereicht` et `abgelehnt` restent muets |

> **LEÇON.** Deux panneaux peuvent être **chacun cohérent avec sa propre
> définition** et former ensemble un mensonge. Au TEST 54 j'avais écrit « chaque
> panneau est cohérent avec sa propre définition » et laissé la question
> ouverte — c'était prudent, mais insuffisant : la bonne question n'était pas
> « se contredisent-ils sur leur propre écran ? » mais « **le Wortlaut leur
> demande-t-il de répondre à la même question ?** ». Ici oui, et le mot
> « **tout** » le disait depuis le début. Ce qui a permis de trancher sans
> interpréter, c'est d'avoir trouvé, dans le même fichier, une fonction voisine
> qui répondait déjà correctement : quand l'application se contredit
> **elle-même**, il n'y a plus de place pour une opinion.

---

## RETEST P2 — `geld.js` : la question était mal posée, et la réponse était ailleurs

**Mode** RETEST (la file passe avant la progression) · **Ligne** P2 ouverte au
tick du n°246 · **Chunk A** `index-CjbboNC5.js` · **Chunk B**
`index-DL6I_P48.js` (Version ID `6a51b6b8-b6b1-4e88-a626-7089f78a00f7`), relu
au `script[src]` avant chaque geste · profil **Administrator** · vue **Jahr
2026**.

### ① Ce que la ligne craignait — et ce que l'écran a répondu

La file disait : « la Rentabilität d'une Baustelle est nourrie par
l'**estimation** du plan (`fuelBy` = km OSM × verbrauch × preis), et le
`betragFreigegeben` d'une Anfrage approuvée ne semble PAS y entrer ». Elle en
tirait la crainte, légitime, qu'« un homme payé 7,00 € pour aller au chantier
n'apporte aucun coût à ce chantier ».

Premier relevé, avant tout geste, table `RENTABILITÄT JE BAUSTELLE` :

    BAUSTELLE          LOHN      KRAFTSTOFF   SONSTIGE   KOSTEN      GEWINN
    P-TEST17-STORNO    88,00 €     0,00 €      7,00 €    5942,12 €  −5942,12 €
    T12-A               0,00 €     0,00 €      6,98 €       6,98 €     −6,98 €

**Les 7,00 € sont là.** Et les 6,98 € aussi — ce sont **exactement** les deux
montants libérés de la campagne (`betragFreigegeben` du TEST 54/57, arbitré à
la main depuis un `betragVorschlag` de 8,62 €). Ils n'arrivent simplement pas
par `fuelBy` : `statistik/sammler.js#kostenAusKraftstoff` transforme chaque
Anfrage genehmigt en **position de coût** (`quelle: "kraftstoff_anfrage"`,
montant = `betragDerAnfrage`, « le freigegeben … **JAMAIS** le Vorschlag
seul », Wortlaut 19.07). Et l'écran joué n'est pas `RentabilitaetBereich` du
monolithe legacy comme la ligne le supposait : c'est `modules/statistik`.

### ② Il n'y a pas deux autorités concurrentes — il y a une précédence écrite

`statistik/logic.js#baustellenBasis` (l. 382-408) porte un ANTI-DOUBLE-COMPTE
daté du 25.07, en toutes lettres :

> « `fuelBy` est une ESTIMATION … Depuis que le carburant RÉEL remonte en
> positions de coût, additionner les deux compterait la même essence deux
> fois — une fois vraie, une fois devinée. **Là où le réel existe,
> l'estimation se tait. Ailleurs, elle reste : mieux vaut un ordre de grandeur
> que rien.** »

`echterKraftstoff` est **exactement** l'ensemble des Baustellen portant une
position `kraftstoff_anfrage`. Les deux ne se rencontrent jamais sur la même
Baustelle.

**DÉCISION : deux concepts légitimes, documentés, avec une précédence prouvée
— pas une autorité à unifier.** *MOTIF* : l'estimation répond « combien cela
COÛTERA-t-il ? » sur un plan, le libéré répond « combien a-t-on VERSÉ ? » ; la
garde nomme déjà laquelle gagne, et l'ordre de décision 2 (convention
existante et correcte de l'application) s'applique.

### ③ DÉFAUT n°247 — la garde a vidé la colonne, personne n'est venu la remplir

C'est en vérifiant la précédence que le vrai défaut est apparu, et il est du
même genre que le n°246 : **un panneau qui contredit la réalité**.

La colonne littéralement nommée **KRAFTSTOFF** affiche `0,00 €` pour un
chantier qui a consommé 7,00 € de carburant. Sur la **Defizit-Analyse** du
même chantier (bouton `Details`), c'est encore plus net :

    KOSTENPOSTEN       BETRAG     ANTEIL   MEDIAN VERGL.   ABWEICHUNG
    Pauschal-Umlage   5847,12 €    98.4 %
    Lohn                88,00 €     1.5 %
    Sonstige Kosten      7,00 €     0.1 %
    Kraftstoff           0,00 €       0 %     0,00 €         0,00 €

L'euro était au bon **CHANTIER** — le total et le Gewinn sont justes, MONEY
tient. Il n'était pas au bon **POSTE**. Capture `n247-A`.

**Cause.** La garde vide la colonne ; le canal qui devait la remplir ne
connaissait que **deux portes** : `kp.kategorie === "material" ? materialCt :
sonstigeCt`. Il n'y avait pas de troisième porte, et rien ne le signalait.

**Famille (ii)** — une valeur que personne ne lit. C'est le motif du
« garde-fou qui cache le manque » : la garde était juste, et c'est justement
pour cela que le trou était invisible.

**L'intention n'a pas été interprétée, elle a été établie** — trois lecteurs
indépendants attendaient cette colonne : ① la colonne KRAFTSTOFF de la
rentabilité ; ② le poste `Kraftstoff` de la Defizit-Analyse, avec sa
comparaison au médian et son entrée dans les leviers ; ③ le drapeau qualité
`Kraftstoff geschätzt — keine echten Belege` du Gewinn-Cockpit
(`WirtschaftCockpit.jsx`), qui ne se lève que si `z.kraftstoff > 0` et ne
pouvait donc **jamais** discriminer un chantier à carburant réel. Et
l'application avait déjà nommé la catégorie elle-même :
`kraftstoff: "Kraftstoff (tatsächlich ausgezahlt)"`.

**Correctif au point de passage unique** — `kostenSpalte(kategorie)` nomme la
colonne, et les **trois** sites de ventilation l'appellent (affectation
directe · `aufteilung` par pourcentage · `leistungszeitraum` au prorata des
jours) ; aucun ne peut redériver. Aucun double compte n'est possible :
`echterKraftstoff` est exactement l'ensemble des chantiers concernés, où
l'estimation est déjà muette.

**Portée honnête du balayage** : `kraftstoff` n'est **pas** dans
`EIGEN_KATEGORIEN` — un humain ne peut pas saisir un coût de cette catégorie,
et les positions dérivées ne portent ni `verteilungsregel: "aufteilen"` ni
`von`/`bis`. **Seul le site « affectation directe » est donc atteignable
aujourd'hui à l'écran** ; les deux autres sont couverts par construction et au
banc, et c'est écrit comme tel dans ABDECKUNG.

### ④ Après — mesuré sur le chunk neuf

    BAUSTELLE          LOHN      KRAFTSTOFF   SONSTIGE   KOSTEN      GEWINN
    P-TEST17-STORNO    88,00 €     7,00 €      0,00 €    5942,12 €  −5942,12 €
    T12-A               0,00 €     6,98 €      0,00 €       6,98 €     −6,98 €
    Summe             253,00 €    13,98 €   2500,00 €   20308,36 €  −20308,36 €

**MONEY prouvé par le négatif, à trois échelles** : la ligne bouge de colonne
sans bouger de total ; la somme voit `KRAFTSTOFF 0,00 → 13,98 €` contre
`SONSTIGE 2513,98 → 2500,00 €` — **le même −13,98 des deux côtés** — et
`KOSTEN 20308,36 €` comme `GEWINN −20308,36 €` restent **strictement
immobiles**. Capture `n247-B`.

La Defizit-Analyse dit désormais `Kraftstoff 7,00 € · 0.1 % · médian 0,00 € ·
Δ +7,00 €` et `Sonstige Kosten 0,00 €` : le poste entre enfin dans la
comparaison au médian, donc dans l'analyse des leviers d'un chantier
déficitaire. Capture `n247-C`.

**Contre-épreuve — la troisième porte n'a pas avalé les autres** : `T12-B`
(`SONSTIGE 1500,00 €`) et `T12-D-APRES` (`SONSTIGE 1000,00 €`), deux coûts
NON carburant, sont immobiles ; `P-TEST22 165,00 €` et `P-TEST48 5847,13 €`
aussi ; 13 lignes, même tri, `Pauschal-Umlage 17541,38 € auf 3 Baustellen …
davon Besondere Fahrten (Kraftstoff) 0,00 € … Schlüssel pro Kopf & Tag` au
mot près ; `BAUSTELLEN-PILOTAGE 🔴 0 · 🟠 0 · ⚪ 13 · 🟢 0`,
`WIRTSCHAFTS-ALARME (1)`, `DEFIZITÄR 0 · PROFITABEL 13` inchangés.

### ⑤ Sol de campagne — identique au repère

`Lohn-Monat` module : `Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € ·
81,02 €` · `LOHN-GRUNDLAGE AUGUST 2026` legacy : `Summe 3 · 19:00 · 88,00 €` ·
`16 OFFEN` · `KONTEN — SALDEN & AUFRECHNUNG (4)` : `daniel-hebinger −28,48 €`,
`22zxqsj −0,59 €`, `T14-MA-B 0,00 €`, `T4-MA-STORNO 0,00 €` · **0 erreur
console** · aucune donnée métier touchée.

Banc `n247` **14/14** à deux étages (UNIT 8 · KETTE 6), rouge-avant **9/14 en
échec**. Suite complète **505 fichiers / 7830 tests, 0 échec** (au 2ᵉ passage
— voir FLAKY.md, 4ᵉ occurrence de la famille de contention déjà documentée).

---

# TEST 58 — BELEGVERLUST ET REMBOURSEMENT

**Spec** (`TEST-ULTIME-COMPLET.md` l. 872) : « Teste la perte d'un
justificatif : la limite par mois · l'avertissement · l'argent à rembourser ·
le compte du Mitarbeiter · la régularisation. »

Profil **Kraftstoff** → `⛽ Leitstand (Anfragen & Belege)`, onglets
`🧾 Belege & Konten` et `↩ Rückzahlungen`. Chunk d'état A `index-DL6I_P48.js`,
chunk de re-mesure **`index-BuWM6pTz.js`** (relu au `script[src]` AVANT chaque
geste). Version ID `b86a4ebf-b21f-4c26-aef6-369912366750`.

## ① État A — la chasse au reçu, mesurée avant tout geste

Bandeau rouge en tête du Leitstand :
`🚨 1 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt: T4-MA-STORNO`.

Section `FREIGEGEBEN — BELEG FEHLT (1)` :

```
T4-MA-STORNO · 🛠 T12-A · 🧾 BELEG FEHLT SEIT 3 TAGEN · 14.08. 08:29
Vorschlag: 6,98 €   Freigegeben: 6,98 €   Gesendet: 6,98 €
[🔔 Erinnern]  [💬 Chat zur Transaktion (0)]
```

**Deux boutons, et c'est tout.** Aucune porte pour reconnaître une perte.

## ② L'argent à rembourser, le compte, la régularisation — CE QUI MARCHE

Onglet `↩ Rückzahlungen` : `ERKANNTE FÄLLE — GELD MUSS ZURÜCK (0)`,
`OFFENE RÜCKZAHLUNGEN (0)`, `ERLEDIGTE RÜCKZAHLUNGEN (3)` — dont
`👤 T4-MA-STORNO · 6,98 € · FEHLENDES GELD GEBUCHT · 📅 14.08.26`.

**Charnière prouvée aux DEUX bouts**, compte de `T4-MA-STORNO`,
`Verlauf (2)` déplié :

| sens | écriture | montant |
|---|---|---|
| AMONT (Rückzahlung non honorée) | `storno_vorschuss` — « Rückzahlung nicht erfolgt — als fehlendes Geld gebucht » · 14.08. 08:31 | **−6,98 €** |
| AVAL (régularisation) | `Lohnabzug` — « Tankbeleg-Differenz — mit Lohn 2026-08 verrechnet » · 01:08 | **+6,98 €** |

Solde **`0,00 €`**. L'euro sorti est l'euro revenu : `6,98 € = 6,98 €`.
**MONEY tenu** — l'argent n'est ni perdu, ni inventé, ni compté deux fois, et
la régularisation porte son canal (`mit Lohn 2026-08 verrechnet`).

## ③ Le défaut — DÉFAUT n°248, famille (iii) : LE DÉCLENCHEUR MANQUANT

Le reçu de `T4-MA-STORNO` n'existe plus dans le monde. La chasse ne pouvait
donc **jamais** s'arrêter : `belegFehlt` n'a qu'**une seule** sortie écrite, le
Belegverlust — et cette sortie n'avait aucune porte.

La règle, elle, était complète et même **dédoublonnée exprès** (Wortlaut 136) :

| pièce | état avant |
|---|---|
| `plausibilitaet.js#belegverlustPruefung` (§4.3) | ✅ limite mensuelle réglée, garde de profil, refus qui NOMME le compte et la limite |
| `repository.js#belegverlustErfassen` | ✅ motif obligatoire, drapeau sur l'Anfrage, entrée au Verlauf |
| `hooks.js#useLeitstand` | ❌ ne l'exposait PAS — aucun composant ne *pouvait* l'appeler |
| `repository.js#leitstand()` | ❌ ne rapportait pas `belegverluste` — la perte serait restée un booléen muet |

**Intention établie, pas interprétée** — trois lecteurs attendaient déjà le
fait, chacun avec son commentaire dans le code :

1. `logic.js#belegFehlt` l. 181-183 : « un Belegverlust ENREGISTRÉ par le
   Tank-Manager clôt la chasse au Beleg — plus de badge, plus de Mahnungen » ;
2. `logic.js#stornoKandidaten` l. 256 : « perte reconnue : autre régime » ;
3. le Verlauf de §4.3 lui-même.

Trois consommateurs, un écrivain, **aucune porte entre les deux**.

## Balayage de famille — une commande métier sans appelant

Recherche du **motif structurel** (fonction exportée par un repository que
personne n'atteint depuis un écran), sur la façade Kraftstoff entière :

| commande | appelant écran | verdict |
|---|---|---|
| `vorschussFehlend` | `LeitstandRueckzahlungen.jsx#alsFehlend` | ✅ |
| `tankbelegDirektAnlegen` / `…Loeschen` | `BaustellenPostfach.jsx` | ✅ |
| `aufrechnungFreischalten` · `lohnabzugVorschlagen` | `LeitstandBelege.jsx` | ✅ |
| `belegverlustErfassen` | **aucun** | ❌ **n°248** |
| `belegErgaenzen` (2ᵉ PDF retrouvé plus tard) | **aucun** | ❌ **2ᵉ occurrence** |

`belegEinreichen` accepte déjà `dateiIds[]` (plusieurs PDF d'un coup) et refuse
un second dépôt (`Tankbeleg bereits eingereicht`) : le ticket **retrouvé plus
tard** est donc bien sans porte. Corriger cela demande un second widget
d'upload avec OCR — une unité à part entière, avec sa propre preuve écran.
**Inscrite en RETEST-QUEUE P2**, pas fondue ici : une porte d'upload à moitié
câblée est pire que pas de porte.

## Ce que le correctif ne fait pas — décisions écrites

- **DÉCISION** — il n'invente **aucune seconde sortie** à la chasse au Beleg.
  On pouvait croire que « l'argent est revenu » (② ci-dessus) suffit à taire le
  bandeau. **MOTIF** : le Wortlaut n'a prévu qu'une sortie, le Belegverlust ;
  en ajouter une deuxième serait inventer une règle métier.
- **DÉCISION** — aucune dette créée. **MOTIF** : §4.3 l'écrit noir sur blanc
  (`erzeugtSchuld: false`).
- **DÉCISION** — la carte **reste** dans la file avec son Verlauf. **MOTIF** :
  reconnaître une perte n'est pas l'effacer.

## Correctif

Point de passage unique côté écriture (`belegverlustErfassen`, inchangé) ;
ce qui manquait était la **route** :

1. `repository.js#leitstand()` rapporte `belegverluste` (+ `LEER`) ;
2. `hooks.js#useLeitstand` expose la donnée **et** l'action, à la signature
   `(args, akteur, rolle)` déjà employée par `vorschussFehlend` ;
3. `KraftstoffLeitstand.jsx` passe `drole` à `LeitstandBelege` ;
4. `LeitstandBelege.jsx#TransaktionsKarte` : bouton `🚫 Beleg verloren`
   (profils `kraftstoff`/`master`), motif **saisi sur la carte** — comme la
   correction manuelle juste au-dessus, jamais un `window.prompt` qui fait
   croire à un bouton mort ; et la ligne de Verlauf qui remplace `Erinnern`
   une fois la perte reconnue.

Sept chaînes neuves en **six langues**, posées dans `i18n.auto.js` : le fichier
voisin le dit lui-même (n°168, `i18n.js` l. 2639) — les poser dans `i18n.js`
seul casse la couverture **dans les cinq langues d'un coup**. Mesuré (5 échecs),
puis corrigé.

## Banc `n248` — deux étages

`src/modules/kraftstoff/__tests__/n248-die-anerkannte-verlust-hatte-keine-tuer.test.js`
— **6/6**.

- **UNIT** : la règle §4.3 par sa surface exportée — limite mensuelle **et par
  personne** (le mois suivant rouvre le droit, un autre MA garde le sien),
  refus littéral `bereits 1× in AAAA-MM — Grenze 1/Monat`, garde de profil, et
  les deux garanties écrites (`erzeugtSchuld:false`,
  `inErstattungStatistik:false`) ; **+ le modèle de lecture** qui doit porter
  le Verlauf jusqu'à l'écran (l'assertion qui tombe sans le correctif).
- **KETTE** : **AMONT** le vrai magasin — `einreichen` puis `annehmen`, la
  décision voisine qui fait *sortir* l'argent → `belegverlustErfassen` à la
  signature exacte de l'écran (motif obligatoire, profil gardé, et un refus
  n'écrit rien) ; **AVAL** `leitstand()` → les vrais consommateurs de
  `logic.js` : `belegFehlt` s'éteint, `stornoKandidaten` lâche le cas,
  `saldoAus` ne bouge pas d'un centime, et le Verlauf transversal
  (`verlaufListe("kraftstoff")`) porte l'acte sous son nom.

## Re-mesure en production — chunk `index-BuWM6pTz.js`

Motif laissé **vide** : `✓ Verlust erfassen` mesuré `disabled: true` (à
`button.disabled`, pas à l'`innerText`). Motif saisi → `disabled: false`
(à `input.value`).

Après `✓ Verlust erfassen` :

| lecteur | avant | après |
|---|---|---|
| bandeau du Leitstand | `🚨 1 Tankbeleg(e) FEHLEN — … T4-MA-STORNO` | **absent** |
| badge de la carte | `🧾 BELEG FEHLT SEIT 3 TAGEN` | **absent** |
| action offerte | `🔔 Erinnern` | **retirée** |
| Verlauf de la carte | — | `🚫 Belegverlust erfasst · P-N248 Tankstelle hat den Beleg nicht mehr — Ausdruck nicht rekonstruierbar · Kraftstoff · 08:22` |
| compte `T4-MA-STORNO` | `0,00 € · Verlauf (2)` | **`0,00 € · Verlauf (2)`** |

Montants de la carte **immobiles** : `Vorschlag 6,98 € · Freigegeben 6,98 € ·
Gesendet 6,98 €`. Les trois autres comptes intacts (`daniel-hebinger −28,48 €`,
`22zxqsj −0,59 €`, `T14-MA-B 0,00 €`). Voisin qui passait déjà — la Prüfung de
`T14-MA-B` — inchangée au centime (`8,62 / 7,00 / 7,00 / Beleg 7,00`, panneau
OCR et avertissement n°242 intacts). **0 erreur console.**

Suite complète **506 fichiers / 7836 tests, 0 échec** (2ᵉ passage — voir
FLAKY.md). Build `index-BuWM6pTz.js`, 0 erreur.

## RESERVE — la limite mensuelle et son avertissement, à l'écran

Le refus `bereits 1× in 2026-08 — Grenze 1/Monat` est prouvé **au banc à
travers le vrai magasin** (étage KETTE, 3ᵉ cas), et le texte est celui que
l'écran affiche tel quel (`toast(e.message, "err")`).

**Injouable à l'écran ce tick** : il faudrait une **deuxième** transaction
libérée et sans Beleg pour `T4-MA-STORNO` dans le mois courant ; la file n'en
contient qu'une, et le compte a déjà consommé son droit du mois.
**Condition de sortie** : un semis `P-*` d'une seconde Anfrage carburant
libérée pour le même Mitarbeiter en août 2026 — puis re-jouer le refus et
lire le toast.


---

## RETEST P2 — `belegErgaenzen` : le ticket retrouve plus tard n avait aucune porte (DEFAUT n°249)

**Mode RETEST** (file non vide au boot). Unite : la ligne P2 ouverte par le balayage de famille du n°248.

### A — l etat AVANT, mesure aux DEUX bouts sur `index-BuWM6pTz.js`, avant tout geste

· **Cote MITARBEITER** (Administrator -> MITARBEITER-ANSICHT -> T14-MA-B -> Antraege -> ⛽ Kraftstoff) : la demande sur
  `P-TEST17-STORNO` est `BELEG ERHALTEN`, le bloc rend `🧾 Beleg: 7,00 € 📎 1 📎 2 📎 3 · 🔍 Erkannt: 7,00 €` — **en
  lecture seule**. Sonde DOM : `.kf-beleg` (le widget d upload) = **0**. Il a disparu au premier depot, parce que
  `belegFehlt(a)` est faux des que le Beleg existe ; et `belegEinreichen` refuse un second envoi.
· **Cote GESTIONNAIRE** (Kraftstoff -> 🧾 Belege & Konten -> `BELEG ERHALTEN — PRUEFUNG (1)`) : pieces `📎 Beleg 1/2/3`,
  et les SEULES actions sont `✓ Eingabe behalten (7,00 €)`, `🔍 OCR übernehmen (7,00 €)`, `✎ Korrigieren`. Sonde DOM :
  `input[type=file]` dans `.kf-pruef` = **0** (la seule de la page est l import `.xlsx` global). Aucune occurrence de
  « nachreichen / hinzufügen / ergänz » dans tout le document.

Le ticket qu on retrouve dans une poche le lendemain n avait donc **litteralement aucun chemin** — ni chez celui qui
le retrouve, ni chez celui qui le reclame.

### B — la cause, et les deux trous trouves en branchant le premier

**FAMILLE (iii), le declencheur manquant — 2e occurrence apres le n°248.** `belegErgaenzen` est ecrite, porte sa regle
en commentaire (cahier §7 : « un deuxieme ticket retrouve se NACHREICHT, il n ecrase jamais le premier »), ecrit son
Verlauf, est testee par `bloc42.test.js`, et est exportee **par le KV et par la facade**. Aucun hook ne l expose.

**Intention ETABLIE, pas interpretee** — le cahier §7 est verbatim (`docs/CAHIER-2026-07-25.md` l. 201) : « **Plusieurs
PDF par demande** — une meme Tank-Anfrage doit permettre d **ajouter** plusieurs fichiers PDF ». Le mot est « ajouter ».
La clause etait couverte a moitie : plusieurs PDF au DEPOT (prouve au TEST 55), aucun ensuite.

**N ayant jamais rencontre d ecran, la commande n avait jamais eu a affronter les regles d argent de son module :**
· **(a) l OCR faisait foi a la place de l homme** — elle n acceptait qu un `ocrBetrag` et le versait DIRECTEMENT dans
  `belegBetrag`. Wortlaut 17.07 : « lecture automatique du montant sur la photo, **mais ca doit etre un Vorschlag** ».
  Corrige : la saisie du MA s ajoute, l OCR s archive a cote.
· **(b) un Beleg qui grandit rend de l argent — et elle n en rendait aucun.** La dette portee au konto au depot est
  calculee sur l ANCIEN montant. Sans rebooking, le MA restait debiteur d un euro qu il venait de justifier.
  Corrige avec la mecanique deja en place (`verbuchtDifferenz` + delta), la meme que `belegPruefen`.
· **(c) garde de phase** au point de passage unique (convention n°239/n°245) : `fehlt` -> « zuerst den Beleg senden » ;
  `geprueft` -> « bereits geprüft — Nachreichen nicht mehr möglich … bitte im Chat melden ». Un refus dit son motif.

**DECISION — la porte va au MITARBEITER, pas au gestionnaire.** *Motif* : le cahier §7 attache « plusieurs PDF » a la
**Tank-Anfrage**, et l Anfrage est celle du MA ; et l application l avait deja tranche en nommant l acteur par defaut
de `belegErgaenzen` « Mitarbeiter ». La garde, elle, vit au MAGASIN — elle tient quel que soit l appelant.

### C — apres, joue en production (`index-DqE10blv.js` puis `index-BXwscLlZ.js`, relus au `script[src]` AVANT chaque geste)

· **La porte existe** : `➕ Beleg nachreichen` la ou il n y avait que trois liens 📎. Ouverte, elle rend son en-tete
  `➕ Beleg nachreichen — weiteres Ticket später gefunden?`, un champ `Betrag des Nachtrags €`, un `input[type=file]`
  `accept="image/*,application/pdf" multiple`, et sa phrase : « Trage 0 € ein, wenn es nur ein weiteres Foto desselben
  Tickets ist. Deine Eingabe zählt — der erkannte Betrag bleibt ein Vorschlag für die Prüfung. »
· **Differentiel sur la garde, sans rien envoyer** : `Nachreichen` nait `disabled: true` ; fichier depose -> toujours
  `disabled` ; `0` tape -> `disabled: false`.
· **L OCR dit honnetement son echec** sur le PDF minimal : `⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst
  prüfen` — le chemin du n°242 vit aussi dans la porte neuve.
· **Apres l acte** : toast `Beleg nachgereicht — danke!`, `📎 1 📎 2 📎 3 📎 4` puis `📎 5` au second geste, **les
  precedentes intactes** ; `Beleg: 7,00 €` et `Erkannt: 7,00 €` **immobiles** (0 € declare n invente aucun euro) ;
  solde `0,00 €`. Magasin relu en lecture seule : `dateien [goy9x7c, sangioy, x2lybwm, bqj4fup, 9lfpc1e]`,
  `verbuchtDifferenz 0`, `ocrTickets` 4 -> 6.
· **CHARNIERE PROUVEE AU BOUT AVAL** : la Pruefung du gestionnaire montre `📎 Beleg 1 · 2 · 3 · 4 · 5` et
  `Eingabe Mitarbeiter 7,00 € = OCR gelesen 7,00 €`. La file **ne bouge pas de phase** (`BELEG ERHALTEN — PRUEFUNG (1)`) :
  nachreichen ajoute une piece, il ne tranche rien.

### D — ce que la mesure d ecran a trouve que le banc n avait pas vu

Apres la PREMIERE passe, l avertissement OCR du gestionnaire ne nommait plus que le fichier neuf : le doute sur
`P-T55-beleg-C-unleserlich.pdf` **avait disparu**. `ocrLuecken` a deux regimes — champ `ocrNichtGelesen` ABSENT
(Belege d avant le n°242) => il DEDUIT les trous des tickets sans montant ; champ PRESENT => il ne lit plus que lui.
Mon ecriture transformait « absent » en « present mais partiel » : **un garde-fou qui cache le manque**, et le
gestionnaire decidait avec MOINS d information qu avant l ajout. Corrige dans le meme tick — la base est desormais
l UNION des deux regimes, dedoublonnee par nom de fichier — puis **re-deploye et re-joue** : le second geste a FAIT
REVENIR le doute perdu, `⚠️ 2 Datei(en) ohne lesbaren Betrag … P-T55-beleg-C-unleserlich.pdf · P-N249-zweiter-beleg.pdf`.
Le Beleg ampute se repare de lui-meme au nachreichen suivant.

### E — sol re-mesure, identique au centime

`Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €` ; `MONATSABSCHLUSS — August 2026 · 16 OFFEN` ; comptes
`daniel-hebinger −28,48 € · 22zxqsj −0,59 € · T14-MA-B 0,00 € · T4-MA-STORNO 0,00 €` (4) ; phases `1 / 1 / 0` ;
**0 erreur console**. Banc `n249` **13/13** a deux etages (rouge-avant **10/11** contre la version d origine) ;
suite complete **507 fichiers / 7849 tests, 0 echec**. Captures `n249-A1/B1/B2/C1`.

## RETEST P2 — `dateien` : l'application réclamait une photo qu'aucun écran ne pouvait donner (DÉFAUT n°250)

*18.08 ~10:14 · chunk `index-CeQROZBm.js` (Version ID `23a60ffb-e321-4791-8a60-290c7cdc9c15`), relu au `script[src]` AVANT chaque geste · profil Administrator*

**LA MESURE D'ABORD, AUX DEUX BOUTS, AVANT TOUT GESTE.**

*Côté DEMANDE* — Datencenter → `🔍 PRÜFUNG` → `◔ 2 unvollständig` (dépliée : le panneau est replié par défaut) :
`Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.`
`🚧 P-TEST17-STORNO · 1/4 · 🧾 RECHNUNGEN: FEHLT · ⛽ TANKBELEGE: FEHLT · 📷 BAUSTELLEN-FOTOS: FEHLT`
`🚧 P-TEST22-JAHRESWECHSEL · 1/4 · 🧾 RECHNUNGEN: FEHLT · ⛽ TANKBELEGE: FEHLT · 📷 BAUSTELLEN-FOTOS: FEHLT`

*Côté OFFRE* — Baustellen-Postfach → `P-TEST17-STORNO`, section `📷 FOTOS` : chip `0`, « Noch keine Fotos. ».
Sonde DOM dans le `.sec-b` de CETTE section : `button` = **0**, `input[type=file]` = **0**.
Panneau `➕ DOKUMENT HINZUFÜGEN` : **TROIS** modes — `✅ Leistungsnachweis`, `🧾 Rechnung`, `⛽ Tankbeleg`.
`input[type=file]` de l'écran entier : **2**.

**L'app exigeait une pièce qu'aucun écran ne pouvait fournir.** Famille (iii), 3ᵉ occurrence après les n°248/n°249.

**CE QUE LA LIGNE DE FILE DISAIT DE TROP.** Elle annonçait QUATRE commandes sans porte. `statusSetzen` et `wiederherstellen` écrivent `state:dateien_status`, et ce fait A une porte d'écran : le `<select>` de chaque ligne du Datencenter (`● Neu ◐ In Bearbeitung ✓ Bearbeitet 📦 Archiviert`), mesuré en production avec des valeurs réellement divergentes. Pas une porte manquante — une **autorité double**, qui cachait une perte : `seriellesRepository` sérialise PAR CLÉ, donc les deux portes vivaient sur deux files et pouvaient s'écraser. Banc ⑬ : cinq ordres alternés, **trois survivants** avant correctif.

**B — LA PORTE.** 4ᵉ mode `📷 Foto` : cible `🎯 P-TEST17-STORNO`, champ `Notiz (erklärend)`, `📷 Foto hochladen`, `accept="image/*"`, phrase `Das Foto gehört zu DIESER Baustelle — Zeitraum und A-Nummer gelten hier nicht.` — et les deux sélecteurs Ziel + le bloc Einsatzzeitraum **masqués** (`offsetParent === null`).
Dépôt réel de `P-N250-zustand-bei-ankunft.png` avec la note `P-N250 Zustand bei Ankunft` :
section `📷 FOTOS` **`0 → 1`**, vignette, nom, note, `👤 Administrator`, lien `🗑 entfernen`.

**LA CHARNIÈRE, PROUVÉE AU BOUT AVAL.** Datencenter, ligne neuve :
`📷 Baustellen-Fotos · P-N250-zustand-bei-ankunft.png · P-TEST17-STORNO · 18.08.26 · Administrator · ● Neu ◐ In Bearbeitung ✓ Bearbeitet 📦 Archiviert · 👁 Ansehen ✎ Bearbeiten 🗑`
— la pièce porte le NOM du chantier (`bezug`), ce que la Prüfung compare, et entre du même coup dans le cycle de vie.
Prüfung : `🚧 P-TEST17-STORNO · **2/4** · 🧾 RECHNUNGEN: FEHLT · ⛽ TANKBELEGE: FEHLT` — **`📷 BAUSTELLEN-FOTOS: FEHLT` a disparu**, les deux autres manques **restent** (rien n'a été avalé au passage), et le **témoin `P-TEST22-JAHRESWECHSEL` est immobile à `1/4`** avec ses trois `FEHLT`.

**LE REFUS N'ÉCRIT RIEN.** `🗑 entfernen` ouvre `Dieses Foto wirklich entfernen?` avec le nom du fichier ; **`Abbrechen`** → chip toujours `1`, photo intacte (leçon du n°239).

**A' — LE RETOUR.** `OK, löschen` → FOTOS `0`, « Noch keine Fotos. » ; Datencenter → Prüfung : `🚧 P-TEST17-STORNO · 1/4` avec `📷 BAUSTELLEN-FOTOS: FEHLT` **de retour**, ordre de tri revenu à celui du boot, et `P-N250` **nulle part** dans la page. Production rendue à l'identique.

**SOL RE-MESURÉ, IDENTIQUE AU CENTIME.** `Lohn (automatisch)` : `Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €` ; `MONATSABSCHLUSS — August 2026 · 16 OFFEN` ; `Lohn-Monat` legacy : `Summe 3 · 19:00 · 88,00 €` ; Kraftstoff `🧾 Belege & Konten` : `KONTEN — SALDEN & AUFRECHNUNG (4)` = `daniel-hebinger −28,48 € · 22zxqsj −0,59 € · T14-MA-B 0,00 € · T4-MA-STORNO 0,00 €`. **0 erreur console.**

Banc `n250` **16/16** à deux étages, rouge-avant **1/15** (la course — les autres cas passaient déjà, la commande n'a jamais été cassée : c'est l'ABSENCE D'APPELANT qui l'était, et cette preuve-là vit dans la mesure d'écran ci-dessus). Suite complète **508 fichiers / 7865 tests, 0 échec**.
Captures `n250-A1` (les FOTOS sans porte), `n250-B1` (la porte et la photo), `n250-B2` (2/4 et le témoin), `n250-A2` (le reproche revenu).

---

## RETEST P2 (après n°250) — et le défaut n°251 : LE ZEITRAUM COMMENÇAIT UN JOUR TROP TÔT

**Tick du 18.08 ~10:2x–11:1x.** Mode RETEST (la file portait une ligne `OPEN`).
Chunk de départ `index-CeQROZBm.js`, relu au `script[src]` avant chaque geste.

### (a) Le cycle de vie du Datencenter sous son NOUVEL écrivain — PASS-JOUE

Le n°250 a fait déléguer `datencenterRepository.bearbStatusSetzen` à
`dateienRepository.statusSetzen` (une autorité, une file). Toute la vitrine du cycle
de vie passe donc par une route neuve. Différentiel **A → B → A'** :

| | KPI `NEU · IN BEARB. · BEARBEITET · ARCHIVIERT` | `Nur unerledigte` | total |
|---|---|---|---|
| **A** | `3 · 1 · 1 · 0` | `(4)` | `DATENCENTER (5)` |
| **B** (`P-TEST33-LN.png` → `📦 Archiviert`) | `2 · 1 · 1 · 1` | `(3)` | `(5)` |
| **A'** (retour `● Neu`) | `3 · 1 · 1 · 0` | `(4)` | `(5)` |

Les cinq `<select>` reviennent à `neu · in_bearbeitung · neu · neu · bearbeitet`, et les
catégories ne bougent pas (`📄 2 · ⛽ 1 · 📎 1 · 🩺 1`).

**La preuve qui compte n'est pas l'écran qui bouge, c'est le magasin qui garde.**
Entre B et A' la page a été **entièrement rechargée** : la ligne rendait toujours
`archiviert`. La délégation écrit donc bien dans `state:dateien_status` — ce n'était pas
un état React qui s'affichait tout seul. **Papierkorb** (`wendeOverlayAn`) : `DATENCENTER (0)`,
KPI tout à zéro, « Noch keine Dokumente vorhanden. » — vide **parce que rien n'a été
supprimé**, pas parce qu'il casse ; le `LÖSCH-PROTOKOLL (14)` en dessous reste lisible.

### (b) Les trois autres portes — DÉFAUT n°251, famille (i)

**MESURÉ AVANT TOUT GESTE.** Dossier `T11-BAU-NACHTRAG`, dont le tableau
`LEISTUNGSNACHWEISE & RECHNUNG` ne porte qu'**UN** Einsatztag : `Mi 05.08.26`.
Le panneau `➕ DOKUMENT HINZUFÜGEN` ouvrait sur :

`Einsatzzeitraum von 2026-08-04 · bis 2026-08-04` → **`🎯 0 BAUSTELLE`**

*(valeurs lues sur `input.value`, jamais sur l'`innerText` — leçon des pièges de l'app :
le libellé affichait « — alle Baustellen — » alors que le `select` valait
`T11-BAU-NACHTRAG`.)*

**Le dossier ouvert ne se visait pas LUI-MÊME.** Les trois portes (LN, Rechnung,
Tankbeleg) s'ouvrent sur cet état : un dépôt sans rectification manuelle des dates ne se
rattachait à rien. **Différentiel immédiat, à la main** : `05.08 → 05.08` rendait
**`🎯 1 BAUSTELLE`**. La borne, pas la pièce.

**LA CAUSE.** `isoOf = (d) => dayDate(week.monday, d).toISOString().slice(0, 10)`.
`dayDate` rend une Date **locale à minuit** ; `toISOString()` la bascule en UTC et, à
UTC+2, retombe sur la **veille**.

**CE QUI FAIT DE CE DÉFAUT AUTRE CHOSE QU'UN BOGUE DE DATE : LA RÈGLE ÉTAIT DÉJÀ ÉCRITE.**
`ln/hooks.js` l. 283, audit du **23.07** : « *toISOString() bascule en UTC — une date locale
à minuit (UTC+2) retombait sur la VEILLE : le dernier jour du Leistungszeitraum était
exclu. isoDay (lib/dates) formate en LOCAL.* » Cette règle avait été appliquée à **TROIS**
appels (l. 286, 426, 445) et laissée sur **DOUZE** autres : six dans ce même fichier, cinq
dans `LnPruefPanel.jsx`, un dans `BaustellenPostfach.jsx`. Le rouge-avant du banc le
chiffre exactement : `6 + 5 + 1`, et `isoDay` employé **3** fois au lieu de 9.

**ET LE MÊME ARGENT AVAIT DÉJÀ ÉTÉ PERDU UNE FOIS.** Le **n°75** (« le fuseau horaire
avalait la facture » — 1 800 € encaissés, `0 MIT ERLÖS`) a corrigé le **CONSOMMATEUR** :
`tagStart`/`tagEnde` comparent en jours locaux. Son commentaire dit « *le formulaire
pré-remplit justement von = bis = le jour de l'Einsatz* ». **Il ne le pré-remplissait pas :
il pré-remplissait la veille.** Le n°75 a réparé le bout qui lit, le n°251 le bout qui
écrit — et `ln/hooks.js` l. 692/724 (`rechnungRepository.zeitraumZuordnen`, un nœud
nommé par la ligne de file elle-même) écrivait ce Zeitraum décalé.

**LE PIÈGE QUE LE COMPTEUR NE MONTRE PAS.** Sur `P-TEST17-STORNO` (deux jours :
`Mi 19.08 Storniert`, `Do 20.08` travaillé), le panneau annonçait `🎯 1 BAUSTELLE`
**avant comme après**. Le défaut y était pourtant : la borne visait le **19.08**, le jour
**annulé**, au lieu du **20.08** dont le dossier porte le nom. **Un compteur à 1 ne prouve
pas la bonne cible** — seul un Kasten d'UN SEUL jour fait tomber le compteur à 0 et rend
le défaut visible. C'est pourquoi il a survécu aux TEST 22/33/53.

### La correction, et ce qu'elle ne fait pas

Douze sites ramenés à `isoDay` (`lib/dates.js`), qui existait déjà et **était déjà la forme
employée trois fois dans le fichier même** — la valeur attendue ne vient donc pas de
l'implémentation mesurée, mais de la convention écrite de la maison.

**DÉCISION — la famille « HEUTE » reste dehors, et on dit pourquoi.** ~25 autres
`new Date().toISOString().slice(0,10)` existent, employés comme *date du jour*
(Unterkunft, Fuhrpark, Lohn, Fahrgemeinschaft, Verlauf…). Ce n'est **pas le même fait** :
là il s'agit d'un jour d'Einsatz, ici d'« aujourd'hui », et le décalage n'y mord qu'entre
22:00 et minuit. Les corriger d'un bloc ferait un commit sur huit modules sans une preuve
d'écran par module. **Ligne `P3` ouverte dans RETEST-QUEUE** — pas un oubli, un report nommé.
Restent volontairement intacts : `Date.UTC(…)` (`durchfuehrung` l. 67), l'arithmétique
tout-UTC (`einsatzsteuerung` l. 1709) et le garde `T12:00:00` (`verwaltung` l. 494), qui
sont **corrects** — le balayage a distingué le motif de la simple ressemblance textuelle.

### Preuve en production après déploiement

Chunk **`index-Cs6x6Yyt.js`**, Version ID `08395853-1284-4b96-9ab6-8019fa96b24d`, relu au
`script[src]` :

- `T11-BAU-NACHTRAG` → `2026-08-05 → 2026-08-05`, **`🎯 1 BAUSTELLE`** *(le cas exact qui échouait)* ;
- `P-TEST17-STORNO` → **`2026-08-20`** (le jour travaillé), plus `19.08` (le jour `Storniert`) ;
- les **trois** modes `✅ Leistungsnachweis` / `🧾 Rechnung` / `⛽ Tankbeleg` ciblent `🎯 1 BAUSTELLE`, et `🗑 LN entfernen` répond *(le voisin qui passait avant passe toujours)* ;
- Datencenter sur le chunk neuf : `DATENCENTER (5)`, `3 · 1 · 1 · 0`, `Nur unerledigte (4)`, `◔ 2 unvollständig`, cinq lignes identiques à A ;
- **0 erreur console** ; **638 requêtes `/rest/v1/`, toutes `200`**, aucun 4xx/5xx ;
- **sol identique au centime** : `Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €`, `MONATSABSCHLUSS — August 2026 · 16 OFFEN`.

**Aucun objet `P-*` créé** : tout le tick s'est joué sur des bornes et un `<select>`, tous
rendus à leur valeur d'origine.

Banc `n251` **12/12** à deux étages — UNIT (`lib/dates`), KETTE dans les **deux sens**
(`dateien/logic#zielBaustellen` en amont, `lib/geld#buildGeld` en aval : 900 € crédités
avec la bonne borne, `0` et une facture `unmatched` avec l'ancienne) — plus un garde de
famille qui lit les sources. **Rouge-avant : 4 échecs** (`6 + 5 + 1` occurrences, `isoDay`
à `3` au lieu de `9`). Suite complète **509 fichiers / 7877 tests, 0 échec** au re-run
(1er passage : 12 échecs / 10 fichiers, **tous verts en isolation — 139 tests** ; 9ᵉ
occurrence de la famille de contention, motifs lus un par un, voir FLAKY).
Captures `p2-n250-B1` (la persistance après reload), `n251-B1` (le Zeitraum et la cible).

---

# RETEST P3 « famille HEUTE » → DÉFAUT n°252 — « quel jour sommes-nous » était posé à UTC

**Mode du tick : RETEST** (la file portait une ligne `OPEN`). L'unité demandait de
TRANCHER une question laissée ouverte par le n°251 : « est-ce UN défaut avec un helper
unique `heuteIso()`, ou faut-il le mesurer module par module ? »

## ① La décision, et son motif

**C'est UN défaut.** « Quel jour sommes-nous » est **un fait**, et l'invariant
SINGLE_SOURCE veut qu'un fait critique ait une autorité dont les consommateurs se
servent. ~30 sites le recalculaient chacun dans son coin : c'est la dérive elle-même,
pas huit défauts distincts.

**MOTIF** — aucune clause du Wortlaut ne parle de fuseaux horaires : la règle vient donc
de la convention **déjà tranchée deux fois par l'application** (ordre de décision 2).
`isoDay()` vit dans `lib/dates.js` et rend le jour LOCAL depuis toujours ; le n°251 y a
ramené 12 sites du jour d'Einsatz. `heuteIso()` / `heuteMonat()` ne sont **pas une
neuvième façon de compter** : ce sont cette même autorité, nommée pour le jour courant.
Le banc ⑥ le verrouille (`heuteIso() === isoDay(new Date())`).

## ② La fenêtre était décrite à l'envers dans la file

La ligne RETEST disait « le décalage ne mord qu'entre **22:00 et minuit** ». C'est faux :
à 22:00 locale il est 20:00 UTC — **même jour**. Le mal frappe **entre 00:00 et 02:00**
(CEST) / 00:00 et 01:00 (CET), quand UTC est encore la veille. Cela ne change rien à
l'existence du défaut, mais beaucoup à qui le subit : ce sont les **gardes de nuit**,
c'est-à-dire précisément le moment où une équipe ferroviaire saisit sa journée.

## ③ Rouge-avant À L'ÉCRAN, avant toute modification

Chunk `index-Cs6x6Yyt.js`. Horloge de la page portée à **00:30 locale** (jour local
`2026-08-18`, UTC encore `2026-08-17`) :

| écran | champ | rendu | attendu |
|---|---|---|---|
| Fahrgemeinschaft | `input[type=date]` (état initial) | **`2026-08-17`** | `2026-08-18` |
| Unterkunft → 📄 Verträge & Zahlungen | `von` du formulaire de contrat | **`2026-08-17`** | `2026-08-18` |

Horloge rendue au même écran : **`2026-08-18`**. L'instrument n'est donc pas la cause —
à 11:07 le jour UTC et le jour local coïncident, et l'ancienne formule tombe juste **par
hasard**. C'est cette coïncidence, vraie 22 heures sur 24, qui a caché le défaut si
longtemps. Captures `n252-A1`, `n252-A2`.

## ④ Ce que le balayage de famille a trouvé EN PLUS

La ligne RETEST annonçait « ~25 sites » du **jour**. Le balayage structurel (le motif,
pas le fichier) en a ajouté cinq du **MOIS** — `toISOString().slice(0,7)` :

- `kraftstoff/repository.js` l. 653 : le mois qui décide de la **limite mensuelle** de
  carburant. Le 1ᵉʳ du mois à 00:30, la limite était jugée sur le mois **précédent** —
  donc de l'argent accordé ou refusé sur le mauvais compteur.
- `LeitstandAnfragen.jsx` l. 256 : **les deux autorités dans la même expression** —
  `heute.getDate()` (jour du mois, LOCAL) pour la prévision, `toISOString()` (mois, UTC)
  pour filtrer les Anfragen. Un module qui tient deux horloges ne se dénonce sur aucun
  écran pris isolément.
- `lohn/repository.js`, `unterkunft/repository.js`, `FuhrparkBereich#unnoetig`.

## ⑤ Ce qui n'a PAS été touché, et pourquoi

`Date.UTC(...)` (`durchfuehrung/repository.js` l. 67), l'arithmétique tout-UTC
(`einsatzsteuerung/logic.js` l. 1709), et les sites gardés par `T12:00:00`
(`verwaltung/logic.js` l. 494, `unterkunft/repository.js#tagSetzen` l. 248) : **corrects
par construction** — midi local tombe dans le même jour UTC pour tout fuseau de −11 à
+12. Les « corriger » aurait été du bruit dans un commit qui touche déjà 25 fichiers.

## ⑥ Le banc, à deux étages

`src/lib/__tests__/n252-welcher-tag-ist-heute.test.js` — **9/9 verts**, **rouge-avant
8/9 en échec**. Seule ① passe contre l'ancien code : c'est la garde de fuseau, qui
vérifie que le banc tourne bien en `Europe/Berlin` — sans elle, un runner en UTC ferait
passer tout le fichier **à vide**.

- **UNIT** ②–⑥ : jour local à 00:30 (été **et** hiver), mois local au changement de
  mois, non-régression à midi, et l'égalité `heuteIso() === isoDay(new Date())`.
- **KETTE** ⑦⑧⑨, modules voisins RÉELS, dans les deux sens :
  - *appelant → module* : `unterkunftRepository.freigeben(…, bis="")` à 00:30 écrit
    `bis = 2026-08-18` et non `2026-08-17` ;
  - *module → consommateur* : cette borne, relue par le vrai
    `unterkunft/logic.js#belegungAm`/`#deckt`, laisse l'occupant **compté aujourd'hui** —
    là où la borne d'hier le faisait **disparaître du décompte** (assertion du
    rouge-avant conservée dans le banc) ;
  - *autre bout* : `export/brand.js#dateiName` nomme le fichier
    `Josan_Lohn_2026-08-18.csv` — un comptable ne doit pas recevoir la veille.

## ⑦ Vert-après À L'ÉCRAN, à horloge identique

Chunk `index-C3RR-e-o.js` (Version ID `abb354e6-35a8-496e-a1fe-2ead9276d8ab`), relu au
`script[src]` avant les gestes. **Même heure simulée**, ce que prouve l'ancienne formule
mesurée dans le même souffle : elle rend toujours `2026-08-17`.

| écran | avant | après |
|---|---|---|
| Fahrgemeinschaft | `2026-08-17` | **`2026-08-18`** |
| Unterkunft → Verträge, `von` | `2026-08-17` | **`2026-08-18`** |

Captures `n252-B1`, `n252-B2`. Sol re-mesuré horloge rendue :
`LOHN-GRUNDLAGE AUGUST 2026 Summe 3 · 19:00 · 88,00 € · – · 88,00 €` ·
`MONATSABSCHLUSS — August 2026 · 16 OFFEN` · `KONTEN (4)` =
`−28,48 / −0,59 / 0,00 / 0,00` · badges `6 · 1 · 5 · 4 · 2 · 1 · 1` ·
**0 erreur console** · **705/706 requêtes `200`, 0 `4xx/5xx`**.

## ⑧ Deux artefacts d'outil, nommés pour n'être pris pour rien d'autre

1. **La sonde d'horloge en AVANT casse la session.** Portée à +13,4 h, le jeton Supabase
   paraît **expiré** : refresh en `429`, puis 34 requêtes en `401`, session perdue,
   `AUTH_BOOTSTRAP` nécessaire. **Ce n'est pas un défaut de l'application** — c'est la
   sonde qui a menti à la couche d'authentification. La bonne sonde va en **ARRIÈRE**
   (−10,6 h) : le jeton y paraît valide plus longtemps, et rien ne casse. Cette
   distinction est ce qui rend la mesure du n°252 possible ; elle est notée au
   PASS-REGISTRY pour tout futur test dépendant de l'heure.
2. **`git stash` a changé les fins de ligne.** Le rouge-avant exige de retirer le
   correctif : `git stash push -- src/` puis `pop` a fait **récrire les 25 fichiers par
   git**, qui les a rendus en **CRLF** alors qu'ils étaient en LF. Le banc `n136` ⑫, qui
   scanne le TEXTE SOURCE de `VerlaufView.jsx` avec un motif contenant `\n`, s'est mis à
   échouer — **de façon reproductible**, donc ce n'était pas de la contention. Le dépôt
   n'avait pourtant pas bougé (git normalise : `git diff` restait propre à 80
   insertions). Remise en LF → vert. Voir FLAKY.md.

---

## RETEST P2 — REVALIDATION APRÈS LE n°252 (18.08, chunk `index-C3RR-e-o.js`)

**Ce que la file demandait** : le n°252 a touché 25 fichiers dans 12 modules ; tout
déploiement livre un bundle entier, donc il faut re-mesurer ce qui passait avant. Trois
raisons y étaient nommées — (a) `lib/dates.js` est lu par presque tout, (b)
`export/brand.js#dateiName` nomme les portes d'export, (c) `kraftstoff` y décide d'une
limite mensuelle. Le sol Lohn/Abschluss/comptes avait déjà été re-mesuré dans le tick du
correctif ; restaient les écrans **Unterkunft · Fuhrpark · Verlauf · Datencenter**, les
portes d'export, et la limite.

**Verdict : PASS-JOUE. Rien de ce qui passait n'a cassé.** Chunk relu au `script[src]`
avant tout geste : `index-C3RR-e-o.js`. Aucune donnée métier écrite de tout le tick.

### (a) `lib/dates.js` est lu par presque tout — l'application entière répond

Une faute d'export y casserait l'app, pas un écran : la mesure est donc d'abord que
**tout se rend**. Sélecteur de profil, puis Administrator avec ses badges de navigation
**`6 · 1 · 5 · 4 · 2 · 1 · 1`** — identiques au repère.

**Unterkunft, ses quatre vues :**

| vue | ce qui a été lu |
|---|---|
| 📊 Übersicht | `KAPAZITÄT 1/14 · 13 frei` · `7.14 % genutzt · 92.86 % leer (heute)` · `MIETE GESAMT/MONAT 2300,00 €` · `LEERSTAND 2300,00 €` · `OPTIMIERUNG (7)` jusqu'à `1000,00 €/Monat` · `KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (8)` |
| 🏠 Unterkünfte | `UNTERKÜNFTE (4)` — `P-TEST49` 0/4 (Vertrag 2027-02-01 → 2027-03-31, paiement `2027-02: 900,00 € (2026-08-14)`) · `P-TEST51-LEER-OHNE-BAUSTELLE` 0/4, 800,00 €/Monat, `2026-08 OFFEN` · `P-TEST51-FRIST-NAH` 0/2, 500,00 €/Monat, `2026-06 / 07 / 08 OFFEN` · `P-TEST51-TEILBELEGT` 1/4 (T14-MA-B), 1000,00 €/Monat |
| 🏗 Baustellen | `BEDARF JE BAUSTELLE (10)` · `FREI GESAMT 13` sur chaque ligne — **le même 13 que l'Übersicht**, deux vues du même fait qui s'accordent |
| 📄 Verträge | formulaire `VON` = **`2026-08-18`** (lu à `input.value`, pas à l'`innerText`) |

**LE COMPTE À REBOURS EST LA VRAIE PREUVE.** À 12:15 locale, UTC et l'heure locale
disent le même jour : un champ pré-rempli ne discrimine plus rien. Ce qui discrimine,
c'est l'**arithmétique** qui part d'« aujourd'hui » :

- Unterkunft → `P-TEST51-FRIST-NAH: Vertrag endet in **28 Tagen** (2026-09-15)` →
  18.08 + 28 = 15.09 ✓
- Fuhrpark → TÜV & Wartung, les **quatre** échéances dépassées :
  `22.07.26` → **27 Tage überfällig** · `09.08.26` → **9** · `01.02.26` → **198** ·
  `01.03.26` → **170**. Les quatre retombent exactement sur **2026-08-18**, le jour
  LOCAL. Le module sait quel jour on est.
- Verlauf → `500 EINTRÄGE (AKTUELL)` · **`25 HEUTE`** · `16 BEREICHE` · `61 IM ARCHIV`,
  et les entrées de tête sont bien datées `18.08.2026` (09:31 · 09:08 · 08:22 · 07:03).
- Kraftstoff → Leitstand : **`6,98 € bisher diesen Monat` → `12,02 € hochgerechnet auf
  den Monat`**. Or 6,98 × 31/18 = **12,024** → `12,02 €`. C'est **l'expression même que
  le n°252 a réparée** (elle tenait le jour local et le mois UTC dans un seul calcul) :
  le résultat prouve que les deux autorités s'accordent — mois = août, quantième = **18
  en heure locale**.

**Fuhrpark** : `FUHRPARK — FAHRZEUGE (44)`, TÜV, Halter, `👤 T4-MA-STORNO · seit
16.08.26` ; `TÜV FÄLLIG / DEMNÄCHST (4)` et `ALLE TÜV-TERMINE (20)`.
**Datencenter** : `DATENCENTER (5)`, KPI **`3 NEU · 1 IN BEARBEITUNG · 1 BEARBEITET ·
0 ARCHIVIERT`**, `Nur unerledigte (4)`, `◔ 2 unvollständig`, et les cinq `<select>` de
cycle de vie lus à `.value` : `neu · in_bearbeitung · neu · neu · bearbeitet` —
**identiques au relevé des n°250/251**.
**Kraftstoff** : `KONTEN — SALDEN & AUFRECHNUNG (4)` = **`−28,48 / −0,59 / 0,00 /
0,00`**, file `FREIGEGEBEN — BELEG FEHLT (1)`.
**Lohn** : legacy `LOHN-GRUNDLAGE AUGUST 2026 — Summe 3 · 19:00 · 88,00 € · – ·
88,00 €` ; module `PRÜFASSISTENT · 2026-08` avec `88,00 € Brutto · 19 h`.
**Fahrgemeinschaft** : champ date = **`2026-08-18`** — le second des deux points du
rouge-avant.

### (b) les portes d'export — et une imprécision de la file, corrigée

La file disait « `brand.js#dateiName` nomme **toutes** les portes d'export (n°241) ».
**C'est inexact, et la lecture du code le montre** : les cinq noms prouvés au n°241
viennent de **`lohnDateiname(art, porte, monat)`**, qui ne demande **jamais** la date du
jour — elle ne compose qu'à partir du mois choisi. Le n°252 n'a touché que `dateiName`.
Les cinq noms du n°241 ne pouvaient donc pas régresser, et ce n'est pas eux qu'il fallait
mesurer.

Ce qu'il fallait mesurer, ce sont les **consommateurs réels de `dateiName`** : Lohn
PDF/Excel, Mitarbeiter-Verlauf, Nachtrag, Projekt, Rentabilität. Porte jouée —
Lohn (automatisch) → Lohn-Monat → **Excel** : le fichier est réellement descendu sur
disque sous le nom **`Josan_Lohn_2026-08_2026-08-18.xlsx`** (événement Playwright
« Downloaded file »). Le segment de date est bien le jour **local** rendu par
`heuteIso()`.

### (c) la limite mensuelle de Kraftstoff — RESERVE(écran), motivée

Le mois de la limite est lu à `kraftstoff/repository.js#belegverlustErfassen`
(`heuteMonat()`), puis remis à `belegverlustPruefung`. **Il n'existe aucun affichage en
lecture seule de cette limite** : `logic.js#belegverlustErlaubt`, qui la rendrait, n'a
**aucun appelant** hors bancs — la règle, elle, est bien appliquée à l'écriture par
`belegverlustPruefung`, donc le fait est gardé ; c'est seulement l'enveloppe de confort
qui est morte (à porter à l'ABDECKUNG, ce n'est pas un déclencheur manquant).

Conséquence : la jouer en différentiel exigerait **d'enregistrer un Belegverlust**, qui
pose `belegVerlust: true` et arrête la chasse au Beleg (« Keine Erinnerung mehr — der
Beleg wird nicht weiter verfolgt ») **sans inverse dans le repository**. On ne fabrique
pas un fait irréversible sur le dossier d'un homme pour un test. **RESERVE**, avec deux
mesures d'écran qui l'entourent tout de même : le Verlauf rend l'entrée existante avec
son mois (`belegverlust · maId: 74mhuf0 · monat: **2026-08**`), et la file Kraftstoff
l'affiche sur sa transaction (`🚫 Belegverlust erfasst · P-N248 … · 08:22`). Le banc
`n252` ④ couvre le reste.

### Console et réseau

**0 erreur console** (niveau `error`, toute la session) · **2370 requêtes `/rest/v1/`,
2370 en `200`, aucune en `4xx/5xx`.**

### Ce que la re-mesure a TROUVÉ — un fait à deux autorités (n'appartient pas au n°252)

Sur l'écran Unterkunft, **la même page se contredit** :

- le KPI **`VERTRÄGE: FRIST IM BLICK` = `0`** ;
- et, quelques centimètres plus bas, **`P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen
  (2026-09-15)`** ;
- pendant que l'onglet 📄 rend **`VERTRÄGE (0)` — « Noch kein Vertrag hinterlegt. »**,
  alors que **les quatre** fiches maison affichent chacune une ligne `📄 Vertrag
  2026-06-01 → 2026-09-15` (etc.).

Lecture du code : le KPI (`UnterkunftUebersicht.jsx#vertragsAlarm`, l. 110-124) parcourt
la collection **`vertraege`** (les contrats-objets, avec Miete + Nebenkosten +
Kündigungsfrist) ; l'avertissement du panneau parcourt le champ **`u.vertragsEnde`**
porté par la MAISON (`unterkunft/logic.js` l. 210-218), saisi dans le formulaire de
maison (`UnterkunftHaeuser.jsx` l. 92). **Deux modèles parallèles pour le même fait
métier** — et cela va jusqu'à l'argent : l'onglet Verträge affirme « Sein Betrag (Miete +
Nebenkosten) macht das **Soll des Monats** », mais le tableau `MONAT / SOLL / BEZAHLT /
STAND` des maisons (`2026-08 · 800,00 € · — · OFFEN`) est calculé depuis
`u.kostenMonat`, pas depuis un contrat — il y en a zéro.

**Ce n'est pas une régression du n°252** (aucun de ces deux chemins ne demande le jour
courant) et ce n'est pas fondu ici : trancher « qui fait foi » est une décision de
lignée, avec sa propre preuve d'écran et son propre balayage. Consigné en DATA-LINEAGE
et mis en file `OPEN`.

---

## RETEST P2 — « le contrat d'une Unterkunft a DEUX autorités » → **DÉFAUT n°253**

**Verdict : PASS-JOUE.** Tranché, corrigé, déployé, rejoué en production, et l'écran
rendu à l'état trouvé. Chunks : mesure sur `index-C3RR-e-o.js`, correctif ①
`index-DAcPx_g1.js`, correctif ② `index-BzHGVGly.js`.

### ① CE QUE L'ÉCRAN DISAIT, AVANT TOUT GESTE

Sur **une seule page** (Unterkunft → 📊 Übersicht), sans rien écrire :

- KPI `VERTRÄGE: FRIST IM BLICK` = **`0`**
- quinze centimètres plus bas : `VERTRAG ENDET · P-TEST51-FRIST-NAH: Vertrag endet
  in 28 Tagen (2026-09-15)` — dans un panneau `FRISTEN (8)`
- onglet 📄 : `VERTRÄGE (0)` « Noch kein Vertrag hinterlegt. »
- onglet 🏠 : **les quatre** fiches portant chacune `📄 Vertrag <von> → <bis>`
- et le réglage lu à l'écran : `⏰ Vertragswarnung Tage vorher: 60` — 28 ≤ 60, le KPI
  aurait dû compter.

### ② LE DIFFÉRENTIEL — A → B → A'

Un **contrat réel** créé par l'écran (P-* enregistré) : `P-TEST49-Unterkunft ·
P-N253-VERMIETER`, `2026-08-18 → 2026-09-30`, `1,00 €/Monat`, Kündigungsfrist vide.
Choix du sujet motivé : `aktivAb(P-TEST49)` = `2027-02`, donc son loyer legacy vaut
`0` et l'argent des autres maisons ne bouge pas.

| | KPI | FRISTEN | la carte de P-TEST49 |
|---|---|---|---|
| **A** (trouvé) | `0` | `(8)` | pas de chip €/Monat · `📄 Vertrag 2027-02-01 → 2027-03-31` |
| **B** (contrat créé) | `1` | `(10)` | **`1,00 €/MONAT`** · `📄 Vertrag **2027-02-01 → 2027-03-31**` |
| **A'** (contrat beendet) | `0` | `(8)` | pas de chip €/Monat · `📄 Vertrag 2027-02-01 → 2027-03-31` |

**B est le défaut, photographié** : la MÊME carte affiche le prix d'un engagement
(le contrat d'août-septembre) au-dessus de la période d'un autre (la fiche, 2027).
Et le panneau imprimait alors **deux** `VERTRAG ENDET` de deux plumes différentes —
`P-TEST49-Unterkunft — endet in 43 Tagen (2026-09-30)` (collection) et
`P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15)` (fiche).

### ③ LA DÉCISION, ET SON MOTIF

**Un fait, une autorité : le Vertrag fait foi ; `u.vertragsEnde` devient le repli
legacy** — exactement comme `u.kostenMonat` depuis le n°100.

MOTIF (ordre de décision **2**, la convention que l'application s'était déjà donnée) :
- le n°100 a tranché le **montant** (« der Vertrag macht den Preis ») et a laissé le
  **terme** derrière lui — ce n'est pas deux concepts, c'est une moitié de décision ;
- l'onglet 📄 **déclare lui-même**, à l'écran, que le contrat « macht das Soll des
  Monats » et que sa Kündigungsfrist calcule la deadline ;
- `repository.planErzeugen` fabriquait **déjà** un proxy `{ vertragsEnde: v.bis }`
  pour faire lire le contrat à `monateVon` — le produit traduisait donc déjà
  contrat → forme-fiche, en un seul endroit, en douce.

Famille **(ii)** — une valeur que personne ne lit : `v.bis` était écrit par l'écran,
lu par le seul KPI, et ignoré par tout ce qui compte l'argent.

### ④ LE BALAYAGE DE FAMILLE

| lecteur | lisait | corrigé |
|---|---|---|
| `monatsKostenAm` l. 130 | `u.vertragsEnde` | `vertragsEndeAm` |
| `verschwendung` ④ | `u.vertragsEnde` | idem + **cède** l'échéance à `vertragsAlarm` quand la collection répond (sinon doublon dans le même panneau) |
| `monateVon` | `u.vertragsEnde` | idem (`vertraege` optionnel : `planErzeugen` tombe sur le repli, inchangé) |
| `unterkunftImpakt` (`abgelaufen`, `auslaufend`) | `u.vertragsEnde` | idem |
| **`statistik/sammler.js` l. 292** | importait `monateVon` et l'appelait **sans les contrats**, à la ligne d'au-dessus de celle qui chiffrait au contrat | `unterkunftMonate(u, bisMonat, vertraege)` |
| `UnterkunftHaeuser.jsx` l. 266 | recopiait `u.vertragsBeginn/Ende` sous un loyer venu du contrat | `vertragsZeitraum` |

### ⑤ CE QUE LA CORRECTION A MIS À NU — ET QUI TOUCHE L'ARGENT

`zahlungsStand` sondait l'attendu **une seule fois**, au **15 du dernier mois demandé**,
et ce taux gouvernait toutes les lignes. Tant que le loyer ne bougeait jamais, cela
passait. Dès que le terme fait foi, un contrat fini en septembre rend `0 €` au sondage
de décembre — et **toute la dette d'août et septembre disparaissait de l'écran**.
Une dette ne s'efface pas parce qu'on la regarde plus tard : chaque mois porte
désormais son propre Soll, par la même porte que le Statistiker (`sollKostenMonat`),
et un mois sans loyer ne fait toujours pas de ligne. Banc ⑭bis.

### ⑥ LE PREMIER CORRECTIF NE SUFFISAIT PAS — l'écran l'a dit

Déployé en `index-DAcPx_g1.js`, tous les calculs corrigés, la carte affichait
**encore** `1,00 €/MONAT` au-dessus de `📄 Vertrag 2027-02-01 → 2027-03-31`. Le défaut
n'était pas clos : la puce était un **écho brut de la fiche**, pas un calcul. C'est la
re-mesure d'écran qui l'a trouvé, pas le banc — lequel était vert.

### ⑦ LA PREUVE APRÈS CORRECTIF (`index-BzHGVGly.js`)

- P-TEST49 : `1,00 €/MONAT · 1,00 € JE KOPF` · **`📄 Vertrag 2026-08-18 → 2026-09-30`**
  — le prix et la période disent enfin le même engagement ;
- **les trois maisons sans contrat, inchangées au centime** : `800,00 €/MONAT` ·
  `📄 Vertrag 2026-08-01 → 2026-12-31` · SOLL `2026-08 800,00 € — OFFEN` ;
  `500,00 €/MONAT` · `📄 Vertrag 2026-06-01 → 2026-09-15` · SOLL `2026-06 / 2026-07 /
  2026-08` à `500,00 €` chacun (la réécriture per-mois de `zahlungsStand` n'a **rien**
  déplacé) ; `1000,00 €/MONAT` sur P-TEST51-TEILBELEGT ;
- Übersicht : `MIETE GESAMT 2300,00 €`, `LEERSTAND 2300,00 €`, KPI `1`,
  `OPTIMIERUNG (7)`, `FRISTEN (10)` — **une seule** ligne `VERTRAG ENDET` par maison ;
- **0 erreur console · 441 requêtes `/rest/v1/`, 441 en `200`, aucune 4xx/5xx.**

### ⑧ RESTAURATION — l'écran rendu tel qu'il a été trouvé

Contrat `⏹ Vertrag beenden` (le motif est **obligatoire** et a été donné : « P-N253 :
contrat de mesure du défaut n253, retiré après la preuve d'écran »). Il passe à
`BEENDET`, `📆 2026-08-18 → 2026-08-18`, et **reste lisible** comme l'onglet le promet.
A' mesuré : KPI `0`, `FRISTEN (8)`, `MIETE GESAMT 2300,00 €`, et la carte de P-TEST49
de nouveau sans chip €/Monat avec `📄 Vertrag 2027-02-01 → 2027-03-31`. Ce geste
**prouve à l'écran** le cas ④ du banc : un contrat beendet ne dicte plus le terme,
la fiche reprend la parole.

### ⑨ LE BANC

`src/modules/unterkunft/__tests__/n253-der-vertrag-hatte-zwei-autoritaeten.test.js` —
**17/17**, deux étages, **rouge-avant 13/16 en échec** (les 3 qui passaient déjà sont
celles que l'ancien code satisfaisait par coïncidence).
UNIT : la règle par la surface exportée (`vertragsZeitraum`, `vertragsEndeAm`) et les
consommateurs d'argent. KETTE : **`statistik/sammler.js`**, le vrai module voisin —
« die Mieten steigen automatisch zu den Kosten des Statistikers auf » — prouvé dans
les deux sens et **au centime** (`stand.summeOffen` = somme des positions du
Statistiker), repli legacy compris pour qu'il reste **symétrique**.

### ⑩ RESERVE

`legacy/App.jsx` l. 3575-3581 porte la même lecture dans **l'infobulle** de la colonne
🏠 de la table d'Einsatz. `vertraege` n'y est **pas en portée** — l'y amener veut dire
brancher une nouvelle source dans le monolithe que la campagne cherche à démonter — et
une infobulle ne se prouve pas à l'écran (leçon du n°149). Elle reste **juste** pour
toute maison sans contrat, c'est-à-dire les quatre d'aujourd'hui. Mise en file, non
maquillée en PASS.

---

## RETEST P2 — revalidation après le n°253 (le Statistiker rouvert à l'écran)

**Mode** RETEST · **file** `P2` posée par le tick du n°253 · **chunk** `index-BzHGVGly.js`
relu au `script[src]` AVANT tout geste (le même que celui du 2ᵉ correctif : aucun code
touché entre les deux ticks) · profils joués : **Statistiker** (celui qui possède les
écrans) puis **Administrator** pour la porte des contrats.

### ① CE QUE LA LIGNE DEMANDAIT

Le n°253 a changé `zahlungsStand` (le Soll se calcule par mois), `monateVon` (le terme
sort de l'autorité unique) et **`statistik/sammler.js#kostenAusUnterkunft`**. Les trois
maisons sans contrat avaient déjà été mesurées identiques au centime côté Unterkunft —
mais **le Statistiker n'avait jamais été rouvert**, et c'est là que la borne des mois
se compte en euros.

### ② LES DEUX BOUTS DE LA CHARNIÈRE, ÉTAT A

**AMONT — Unterkunft → 📊 Übersicht** (l'autorité) :
`KAPAZITÄT 1/14 · 13 frei` · `MIETE GESAMT / MONAT 2300,00 €` · `LEERSTAND 2300,00 €` ·
`VERTRÄGE: FRIST IM BLICK 0` · `OPTIMIERUNG (7)` · `FRISTEN (8)`, et les dettes par mois :

| maison | offen | mois nommés |
|---|---|---|
| P-TEST51-LEER-OHNE-BAUSTELLE | `800,00 €` | `2026-08` |
| P-TEST51-FRIST-NAH | `1500,00 €` | `2026-06, 2026-07, 2026-08` |
| P-TEST51-TEILBELEGT | `1000,00 €` | `2026-08` |

`P-TEST49-Unterkunft` n'y figure pas : son loyer est nul, et `2300 = 800 + 500 + 1000`.

**AVAL — Statistiker → Kosten-Zuordnung** (le consommateur), **cinq** positions dérivées
nommées mois par mois, avec leur date et leur cible :

| position | betrag | datum | Vorschlag |
|---|---|---|---|
| `Unterkunft P-TEST51-LEER-OHNE-BAUSTELLE · 2026-08 [unterkunft]` | `800,00 €` | `01.08.26` | Pauschal auf alle Baustellen |
| `Unterkunft P-TEST51-FRIST-NAH · 2026-08 [unterkunft]` | `500,00 €` | `01.08.26` | `T12-B` |
| `Unterkunft P-TEST51-TEILBELEGT · 2026-08 [unterkunft]` | `1000,00 €` | `01.08.26` | `T12-D-APRES` |
| `Unterkunft P-TEST51-FRIST-NAH · 2026-07 [unterkunft]` | `500,00 €` | `01.07.26` | `T12-B` |
| `Unterkunft P-TEST51-FRIST-NAH · 2026-06 [unterkunft]` | `500,00 €` | `01.06.26` | `T12-B` |

**Le même ensemble de mois des deux côtés, au centime** : ni un mois de trop, ni un de
moins. Total `3300,00 €` = `800 + 1500 + 1000`, exactement les trois lignes de l'amont.

**AVAL — Rentabilität je Baustelle** (l'argent) : `T12-B` SONSTIGE `1500,00 €` (= 500×3),
`T12-D-APRES` `1000,00 €`, `Summe SONSTIGE 2500,00 €`, `Summe KOSTEN 20308,36 €`,
`🔁 Pauschal-Umlage 17541,38 €` (où tombe la maison sans Baustelle).
Capture `retest-n253-A1-fuenf-posten-3300`.

### ③ POURQUOI CELA NE SUFFISAIT PAS — ET LE DIFFÉRENTIEL QUI TRANCHE

**Aucun contrat n'existe aujourd'hui dans la collection.** Or le n°253 a précisément
donné les contrats à lire à `sammler.js`. Sur cette donnée, l'ancien code et le neuf
rendent le MÊME chiffre : la mesure ci-dessus prouve que rien n'a cassé, elle ne prouve
pas que **la route neuve est vivante**. Un état statique est une preuve faible.

**A→B→A' joué en production, par la porte de l'application** — contrat P-* créé à
l'écran (Unterkunft → 📄 Verträge & Zahlungen → `Anlegen`) :
`P-TEST51-FRIST-NAH · P-N254-RETEST-VERMIETER`, **AKTIV**, `1,00 €/MONAT`,
`📆 2026-06-01 → 2026-07-31`. Le terme s'arrête **avant** le mois courant, et le loyer
du contrat (`1,00 €`) contredit celui de la fiche (`500,00 €`) : les deux autorités que
le n°253 a fondues en une sont mises en désaccord **exprès**.

**ÉTAT B — l'amont** : `MIETE GESAMT 2300,00 € → 1800,00 €` · `LEERSTAND 1800,00 €` ·
KPI `0 → 0 · 1 abgelaufen` · `FRISTEN (8) → (6)` ·
**`P-TEST51-FRIST-NAH: 2,00 € offen — 2026-06, 2026-07`** (le mois `2026-08` a disparu).
La ligne `Vertrag endet in 28 Tagen (2026-09-15)` s'efface : dès qu'un contrat existe,
`verschwendung` cède l'échéance à `vertragsAlarm` — le n°253 par sa face visible.
Capture `retest-n253-B1-autoritaet-2-euro-zwei-monate`.

**ÉTAT B — l'aval : LE STATISTIKER SUIT LE CONTRAT AUX DEUX TITRES.**
**QUATRE** positions au lieu de cinq :

| position | A | B |
|---|---|---|
| `FRIST-NAH · 2026-08` | `500,00 €` | **disparue** — le contrat ne couvre pas ce mois |
| `FRIST-NAH · 2026-07` | `500,00 €` | **`1,00 €`** |
| `FRIST-NAH · 2026-06` | `500,00 €` | **`1,00 €`** |
| `LEER-OHNE-BAUSTELLE · 2026-08` | `800,00 €` | `800,00 €` (témoin immobile) |
| `TEILBELEGT · 2026-08` | `1000,00 €` | `1000,00 €` (témoin immobile) |

`1,00 + 1,00 = 2,00 €` — **égal au centime** au `2,00 € offen — 2026-06, 2026-07` de
l'amont. **La borne des mois ET le montant sortent de la même autorité.** C'est le
défaut d'origine mis à l'épreuve : avant le n°253, `sammler.js` appelait `monateVon`
**sans** les contrats, donc le jeu de mois aurait suivi la FICHE (terme 2026-09-15) et
gardé une position `2026-08`, pendant que la ligne d'à côté la chiffrait au CONTRAT.

**ÉTAT B — en euros** : `T12-B` SONSTIGE `1500,00 € → 2,00 €`, KOSTEN idem,
`Summe SONSTIGE 2500,00 € → 1002,00 €`, `Summe KOSTEN 20308,36 € → 18810,36 €` —
un écart de **`1498,00 € = 1500 − 2`, exactement le mouvement de l'amont**. Rien ne
s'est déplacé ailleurs : `T12-D-APRES 1000,00 €`, `T12-A 6,98 €`, `LOHN 253,00 €`,
`KRAFTSTOFF 13,98 €`, `Pauschal-Umlage 17541,38 €` **immobiles**.
Capture `retest-n253-B2-t12b-1500-wird-2-euro`.

### ④ A' — LA PRODUCTION RENDUE À L'IDENTIQUE

`⏹ Vertrag beenden` (la voie réversible de l'application : « Ein Vertrag wird nie
gelöscht — er wird beendet und bleibt lesbar »). **Sonde `prompt`/`confirm` armée AVANT
le geste, restée VIDE** : aucune fenêtre système, la boîte est celle de l'app, et son
bouton `Beenden` naît **`disabled`** tant que le `Grund (Pflicht)` est vide.

**A' amont** : `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · KPI `0` ·
`FRISTEN (8)` · `FRIST-NAH 1500,00 € offen — 2026-06, 2026-07, 2026-08` · la ligne
`Vertrag endet in 28 Tagen (2026-09-15)` de retour.
**A' aval** : les **cinq** positions rendues (`800 · 500 · 1000 · 500 · 500`, mêmes mois,
mêmes dates), `T12-B 1500,00 €`, `Summe SONSTIGE 2500,00 €`,
`Summe KOSTEN 20308,36 €`, `Umlage 17541,38 €`. **Identique à A, chiffre par chiffre.**
Capture `retest-n253-A2-fuenf-posten-wiederhergestellt`.

### ⑤ SOL ET VERDICTS

`LOHN-MONAT AUGUST 2026 — Summe 3 · 19:00 · 88,00 € · – · 88,00 €`, identique au repère.
**0 erreur console** · **3067 requêtes `/rest/v1/`, 3067 en `200`** — aucune `4xx/5xx`,
aucune `3xx` (`docs/AUTOPILOT/local/retest-n253-network.txt`).

### ⑥ MESURES DE PASSAGE (re-mesures gratuites, consignées)

- Le champ `VON` du formulaire de contrat pré-remplit **`2026-08-18`** — le jour LOCAL :
  le n°252 tient.
- La paire KPI `0` / panneau `endet in 28 Tagen` que le n°253 avait trouvée **existe
  toujours en A, et c'est voulu** : lu dans le code, `verschwendung` ne parle du terme
  que lorsque `quelle === "fiche"` — elle est « la voix des maisons SANS contrat ». En B,
  dès qu'un contrat existe, elle se tait et le KPI prend la parole. Ce n'est pas un
  reliquat du défaut : c'est la décision du n°253 qui se voit à l'écran.
- `Vertrag beenden` exige son motif et refuse le bouton sans lui (convention n°239).

### ⑦ VERDICT

**PASS-JOUE.** La revalidation ne se contente pas de constater que rien n'a cassé :
elle établit **que la route du n°253 est vivante dans le Statistiker**, prouvée aux deux
bouts, au centime, et rendue à son état d'origine. Un seul objet P-* créé, beendet dans
le même tick, inscrit en TEST-DATA.


---

## DÉFAUT n°254 — LA COLONNE 🏠 DE L'EINSATZTABELLE LISAIT ENCORE L'ANCIENNE SOURCE
*(18.08 · issu de la file `RETEST P3` ouverte par le balayage du n°253)*

### ① CE QUE LA FILE DEMANDAIT DE TRANCHER

« Soit la bulle passe par `vertragsZeitraum` quand `App.jsx` recevra les contrats, soit
cette lecture disparaît avec le module. » Deux objections y étaient inscrites : `vertraege`
n'est pas en portée dans le monolithe, et « une infobulle ne se prouve pas à l'écran »
(leçon n°149).

**Les deux ont été levées par la mesure, pas par l'argument.** La portée coûte **une ligne** :
`PlanEdit` tenait déjà `useQuery(UNTERKUNFT_QK)` (l. 2043) ; la clé `["unterkunft","vertraege"]`
est **exactement celle du module** (`UnterkunftBereich.jsx` l. 32) — même cache React Query,
donc une seule lecture, pas une seconde source de vérité dans le monolithe. Et une infobulle
**se mesure** : `select.title` est un attribut du DOM, lu tel quel, cité tel quel.

### ② L'AUTORITÉ — LE WORTLAUT AVANT LA RÈGLE

06.08.2026, mot pour mot : « les unterkunft c est egalememnt pour l optimisation , le suivie
des unterkunft qu on a prie..on doit savoir l impact des unterkunft pris , **si c est
abgelaufen** ». La colonne 🏠 est l'un des endroits qui le disent (45bis : « une VRAIE
colonne »). Elle doit donc dire le VRAI. Depuis le n°253, le vrai vient du contrat.

**DÉCISION : la colonne passe par l'autorité unique.** L'arithmétique du terme devient
elle-même commune — `vertragsHinweis(u, vertraege, datum, warnTage)` — pour qu'un
consommateur ne puisse plus répondre autre chose que les autres sur le même jour.
*MOTIF* (ordre 2) : c'est la convention que l'application s'est déjà donnée au n°100 (le
montant) puis au n°253 (la période). Troisième moitié de la même décision.

**FAMILLE (ii)** — une valeur que ce consommateur ne lit pas. **Balayage** : `grep
vertragsEnde src/` hors module et hors tests ⇒ `App.jsx` l. 3575/3576/3581, **et rien
d'autre**. `MaUnterkunftPanel` (l. 8441) n'affiche que la Belegung, pas le terme :
hors famille. La famille est close en un commit.

### ③ CE QUE ÇA COÛTAIT — LES DEUX SENS

- **faux positif** : fiche périmée + contrat vivant ⇒ « ⚠ Vertrag abgelaufen » sur une maison saine ;
- **faux négatif** : contrat fini + fiche à 2027 ⇒ **silence**, et l'homme est logé sous un
  contrat qui n'existe plus. C'est le grave, et c'est celui que l'écran a montré.

### ④ DIFFÉRENTIEL A → B → C → A', JOUÉ EN PRODUCTION

Kasten `P-TEST17-STORNO`, **Do 20.08**, KW 34 — les DEUX hommes (`T4-MA-STORNO`, `T14-MA-B`),
mesure au `select.title`, jamais au texte de la page.

| état | chunk | `Vertragsende` | avertissement |
|---|---|---|---|
| **A** avant correctif | `index-BzHGVGly.js` | `2026-12-31` *(la fiche)* | aucun |
| **B** après correctif, sans contrat | `index-0WhD2wZH.js` | `2026-12-31` | aucun |
| **C** contrat P-* qui contredit | `index-0WhD2wZH.js` | **`2026-09-15`** *(le contrat)* | **`⚠ Vertrag endet in 28 Tagen`** |
| **A'** contrat beendet | `index-0WhD2wZH.js` | `2026-12-31` | aucun |

**B est la non-régression** : au caractère près identique à A — le repli legacy tient, aucune
base ancienne ne perd son terme. **B ne prouvait rien d'autre**, et le tick ne s'en est pas
contenté : sans contrat dans la collection, l'ancien code et le neuf rendent le même
caractère. D'où C.

**C est la preuve.** Contrat créé **par l'écran** (Unterkunft → 📄 Verträge & Zahlungen) :
`P-TEST51-TEILBELEGT · P-N254-VERMIETER · 1,00 €/MONAT · 📆 2026-08-18 → 2026-09-15`.
L'avertissement `⚠ Vertrag endet in 28 Tagen` **ne pouvait pas exister sous l'ancien code** :
la fiche dit `2026-12-31`, à 135 jours, très au-delà de la fenêtre de 60. C'est le faux
négatif rendu visible. `Zeitraum: 2026-08-01 – 2026-12-31` **n'a pas bougé** — c'est la
Belegung de l'homme, un autre fait ; il ne devait pas bouger.

### ⑤ CHARNIÈRE PROUVÉE AUX DEUX BOUTS, À L'ÉCRAN, AU MÊME NOMBRE

- **amont** — module Unterkunft, panneau FRISTEN : `P-TEST51-TEILBELEGT — endet in 28 Tagen (2026-09-15)`
- **aval** — colonne 🏠 du plan : `Vertragsende: 2026-09-15 · ⚠ Vertrag endet in 28 Tagen`

`28 Tagen = 28 Tagen`, `2026-09-15 = 2026-09-15`. Deux modules, deux écrans, un fait.
Témoins du basculement : KPI `VERTRÄGE: FRIST IM BLICK` **0 → 1 → 0**, `FRISTEN` **(8) → (9) → (8)**.

### ⑥ CE QUI A FAILLI ÊTRE DÉCLARÉ DÉFAUT, ET NE L'EST PAS

`MIETE GESAMT 2300,00 €` n'a **pas** bougé pendant que la carte de la maison passait à
`1,00 €/MONAT`. Mesuré deux fois, sur deux rendus, avant d'écrire quoi que ce soit — puis
**expliqué par le code** : le Soll d'un mois se sonde **au 15** (`sollKostenMonat` →
`monat+"-15"`), or ce contrat commence le **18**. Août reste donc à 1000 € par le repli, ce
qui est juste. Et `LEERSTAND` compte des **lits-nuits**, pas des maisons vides : `1/14`
occupé laisse la quasi-totalité vacante. **Aucune ligne de file ouverte** — une impression
n'est pas une mesure, et une mesure expliquée n'est pas un défaut.

### ⑦ RESTITUTION ET SOL

`⏹ Vertrag beenden` (voie réversible du produit), **sonde `prompt`/`confirm` armée AVANT le
geste et restée VIDE** : la boîte est celle de l'application, `Beenden` né `disabled` sans
motif (convention n°239), puis ouvert par le motif — différentiel sur la garde sans rien
envoyer. Contrat `BEENDET`, jamais supprimé (règle 13). Amont rendu chiffre par chiffre :
KPI `0`, `FRISTEN (8)`, `MIETE GESAMT 2300,00 €`, `LEERSTAND 2300,00 €`, `KAPAZITÄT 1/14`,
`OPTIMIERUNG (7)`.

**Sol** : Lohn-Monat `Summe 3 · 19:00 · 88,00 € · – · 88,00 €`.
**0 erreur console · 1478 requêtes `/rest/v1/`, 1478 en `200`** (aucun 4xx/5xx).

### ⑧ BANC

`src/modules/unterkunft/__tests__/n254-die-hausspalte-las-die-alte-quelle.test.js` —
**16/16**, deux étages. **Rouge-avant 11/16**, obtenu en remettant la lecture d'origine
(`u.vertragsEnde` nu) dans la fonction : **les 5 cas KETTE en font partie**.
UNIT : faux négatif, faux positif, comptage des jours, repli sans contrat, sans terme du
tout, bornes exactes (`ende == heute` ⇒ pas encore abgelaufen), seuil pris au module
(`VERTRAG_WARNUNG_TAGE`), contrat `Beendet`, contrat d'une autre maison, accord avec
`vertragsEndeAm`. KETTE : amont `maUnterkunftAm` → la maison → son terme ; aval
`unterkunftImpakt` (les deux écrans tranchent pareil sur 5 termes — invariant **STATUS**),
`verschwendung` (ne répète pas l'échéance quand le contrat parle, garde la parole sans
contrat), et `statistik/sammler.js#kostenAusUnterkunft` (**MONEY** : aucun mois facturé
après le terme que la colonne affiche).

Voisins : `unterkunft` + `statistik` **41 fichiers / 536 tests, 0 échec**. Suite complète :
6 fichiers rouges **sous charge**, **tous verts rejoués isolément** (94/94) — aucun ne touche
l'Unterkunft ; comportement déjà consigné en FLAKY.md.

### ⑨ I18N

**Aucune chaîne nouvelle** : `Vertrag abgelaufen`, `Vertrag endet in`, `Tagen`, `Vertragsende`
existaient déjà et passent par `tt()`. Rien à traduire.

### ⑩ VERDICT

**PASS-JOUE.** La question ouverte par le n°253 est tranchée, appliquée, prouvée aux deux
bouts en production, et la production rendue à son état trouvé. Un seul objet P-* créé,
beendet dans le même tick.

---

## RETEST P2 — « revalidation après le n°254 » ⇒ **DÉFAUT n°255**

**Mode** RETEST · file `P2` · ouverte au tick du n°254 · **CLOSE ce tick**.
Chunk mesuré `index-0WhD2wZH.js` (état trouvé), correctif déployé et re-mesuré sur
`index-DXCfsFb7.js` — Version ID `07e4002b-d0f9-4a7a-95f3-4977a4d1f10f`, `script[src]`
relu avant chaque geste.

### ① CE QUE LA LIGNE DEMANDAIT, ET CE QUI A ÉTÉ JOUÉ

La file demandait quatre écrans de `PlanEdit` (le `useQuery` de plus y change l'ordre des
hooks) **et** une vérification : « `vertragsHinweis` est neuve mais `verschwendung` et
`unterkunftImpakt` gardent LEUR arithmétique — vérifier qu'elles ne divergent pas ».

| demandé | mesuré |
|---|---|
| **Wochen-Übersicht** | `Übersicht · 5 MA · 11 Wochen` ; Σ h par homme `7:30 / 15:00 / 15:00 / 7:30 / 52:30` ; `Σ Schichten` KW32 `2` · KW33 `1` · KW34 `4` · KW53 `2` · KW7 `2` · KW9 `1` · KW10 `1` = **13**, et 1+2+2+1+7 = **13** côté hommes : **TIME tient** |
| **Wochenbilanz** (KW 34) | `7 BAUSTELLEN-TAGE · 4 SCHICHTEN · 30:00 NETTO-STUNDEN · 3 MITARBEITER · 5 OHNE LN · 0 DOPPEL` ; §03 `T14-MA-B 2/15:00`, `T14-MA-C 1/7:30`, `T4-MA-STORNO 1/7:30` = 4 × 7:30 = **30:00** ; §07 compte **5** lignes = le KPI `5 OHNE LN` ; §02 `100 SI 30:00 · 4×` |
| **Planungsqualität** | `Optimierbar 0 / 6` · `6× FAHRZEUGANTEIL` · `6× KRAFTSTOFF` · `3× LOHN + ZUSCHLÄGE` · `3× UNTERKUNFT` · `Unterkunft-Fälle 0` · `2× NICHT BEURTEILBAR` · `Plan/Ist 1/6 gemessen` · `1/5 ACHSEN` · `Entfernungs-Matrix 23/23` — **les trois valeurs attendues au caractère près**, re-mesurées après déploiement |
| **une semaine SANS Unterkunft** | Di 18.08, Kasten `T18-BAU-KRANK`, **trois lignes sans nom** : `select.value = ""`, `disabled = true`, `title = "Keine Unterkunft an diesem Tag"` — le repli **n'est pas mort**. Et la nuance mesurée : une ligne AVEC un nom mais sans logement ne dit pas cette phrase — `T4-MA-STORNO` porte `"Adresse prüfen — Bedarf unklar"`, le `stufeText` du Konzept §7 qui passe devant (App.jsx l. 3582) |
| **les deux copies du seuil** | **elles divergeaient — voir ②** |

Croisement des deux premiers écrans : Wochen-Übersicht `KW34 Σ Schichten 4` et
`T14-MA-B 2 · 15:00` = Wochenbilanz `4 SCHICHTEN` et `T14-MA-B 2 · 15:00`. Deux écrans de
`PlanEdit`, mêmes nombres.

### ② LE DÉFAUT n°255 — LE SEUIL ÉTAIT RÉGLABLE À L'ÉCRAN ET ÉCRIT DANS LE CODE

L'écran `Unterkunft ▸ Verträge ▸ ⚙ REGELN` porte, au-dessus du réglage, la phrase du
produit lui-même : **« Die Schwellen des Moduls — einstellbar hier, nirgends im Code fest
verdrahtet »** ; le dépôt la répète dans son en-tête (`repository.js` l. 358 : « les seuils
réglables, rien codé en dur »). C'est l'autorité, et elle était fausse.

**A** — `⏰ Vertragswarnung Tage vorher: 60`. Übersicht `FRISTEN (8)`, rien sur
`P-TEST51-TEILBELEGT` (terme `2026-12-31`, **135 jours**). Colonne 🏠 de `T14-MA-B`,
Do 20.08 : `… Vertragsende: 2026-12-31 · ⚠ Unterkunft gehört zu einer anderen Baustelle`
— muette. **Les deux écrans sont d'accord.**

**B** — la règle passée à **140** par la porte du produit (`✏ Regeln ändern` → `Speichern`).
L'Übersicht **obéit aussitôt** : `FRISTEN (8) → (10)`, deux lignes neuves dont
`P-TEST51-TEILBELEGT: Vertrag endet in 135 Tagen (2026-12-31)`. La colonne 🏠, **au même
instant, sur la même maison** : `… Vertragsende: 2026-12-31` — **pas un caractère de plus**.

Un fait, un jour, une maison, **deux réponses**. Le grave est le sens : l'Einsatzplaner
élargit la fenêtre pour voir les échéances **plus tôt**, le module l'écoute, et l'écran où
il loge réellement un homme continue de se taire. Wortlaut 06.08.2026 — « on doit savoir
l impact des unterkunft pris, **si c est abgelaufen** ».

### ③ FAMILLE (ii) — UNE VALEUR QUE CE CONSOMMATEUR NE LIT PAS

`vertragWarnTage` est saisi, **validé par le dépôt**, affiché en clair, obéi par
`vertragsAlarm` et `verschwendung` — et ignoré par le troisième consommateur.
**Balayage, un seul commit, trois occurrences du même motif structurel** :

1. `legacy/App.jsx` l. 3590 — `vertragsHinweis(u, ukVertraege, heute)` sans la règle.
   **PROUVÉ À L'ÉCRAN.** Correctif : un argument (`ukRegeln` est chargé l. 2218 — aucune
   source de plus).
2. `unterkunft/logic.js` l. 240 — `quote < 0.5` dans `verschwendung` ignore
   `warnAuslastung`, que `auslastungsScore` (l. 924) lit pourtant : deux verdicts
   possibles pour « cette maison est-elle sous-occupée ? », sur le même écran.
3. `unterkunft/logic.js` l. 468 — `rest <= 60` dans `unterkunftImpakt`. **La plus
   dangereuse**, parce qu'invisible : `auslaufend` n'est lu par AUCUN écran aujourd'hui
   (`grep auslaufend src/` hors module/tests ⇒ zéro). Elle diverge en silence jusqu'au
   jour où on l'affiche.

Et un quatrième, trouvé **par le banc, pas par l'œil** : le défaut de paramètre
(`warnTage = VERTRAG_WARNUNG_TAGE`) ne rattrape que `undefined` — un `null` ou un `0`
venu d'une règle jamais saisie serait passé tel quel et **aurait éteint l'alerte en
silence**. Les trois fonctions ont désormais le **même** repli explicite.
`REGELN_STANDARD` ne recopie plus les nombres : il cite `VERTRAG_WARNUNG_TAGE` et
`WARN_AUSLASTUNG`.

### ④ DIFFÉRENTIEL A → B → (correctif) → B' → A'

**B'** (après déploiement, règle toujours à 140) — colonne 🏠 de `T14-MA-B` :
`🏠 P-TEST51-TEILBELEGT · Marktplatz 1, 67059 Ludwigshafen · Zeitraum: 2026-08-01 –
2026-12-31 · Baustelle: T12-D-APRES · Vertragsende: 2026-12-31 · ⚠ Unterkunft gehört zu
einer anderen Baustelle · **⚠ Vertrag endet in 135 Tagen**`.

**A'** (règle rendue à 60) — l'avertissement disparaît, **le reste identique au caractère
près** ; Übersicht revenue à `FRISTEN (8)` avec la seule ligne `P-TEST51-FRIST-NAH:
Vertrag endet in 28 Tagen (2026-09-15)`.

**CHARNIÈRE AUX DEUX BOUTS** — amont panneau `Vertrag endet in 135 Tagen (2026-12-31)`
= aval colonne `⚠ Vertrag endet in 135 Tagen`. **135 = 135.**

**Témoin qui ne bouge pas** — `T4-MA-STORNO`, la ligne voisine qui passait déjà :
`"Adresse prüfen — Bedarf unklar"` en A, en B, en B' et en A'.

### ⑤ INVARIANTS

**MONEY** — régler une **fenêtre d'alerte** ne déplace pas un euro : `MIETE GESAMT
2300,00 €` et `LEERSTAND 2300,00 €` identiques en A, B, B' et A' ; `UNTERBELEGT
P-TEST51-TEILBELEGT: 1/4 belegt — 1000,00 € je Kopf · 750,00 €/Monat für 3 leere Plätze`
inchangé (la règle vaut 0,5 : le correctif ne change RIEN tant qu'on ne la change pas).
**STATUS** — jamais « abgelaufen » d'un côté et « endet bald » de l'autre : balayé au banc
sur 5 termes × 3 fenêtres.
**Sol** — Lohn-Monat `Summe 3 · 19:00 · 88,00 € · – · 88,00 €`.
**0 erreur console · 0 réponse 4xx/5xx sur `/rest/v1/`** (189 requêtes au relevé final).

### ⑥ BANC

`src/modules/unterkunft/__tests__/n255-die-schwelle-stand-im-code.test.js` — **15/15**,
deux étages. **Rouge-avant 7/15** (`git stash` du seul correctif source, banc inchangé) :
UNIT ⑤ repli, ⑥ `warnAuslastung`, ⑦ `unterkunftImpakt`, ⑧ replis à une seule écriture ;
**KETTE AMONT ①, AVAL ①, AVAL ③** — **trois des cinq cas KETTE sont dans le rouge**.
UNIT : le défaut lui-même (135 jours à 140 réglés), les bornes 135/134, le resserrement
(28 j muet à 20), le passé qui ne se règle pas, les replis, les deux autres membres de la
famille. KETTE : **amont le VRAI dépôt** — `unterkunftRegelnRepository.setzen/lesen`
(seul le stockage est en mémoire) — la règle relue pilote les trois consommateurs, et sa
garde refuse `0` ; **aval** la colonne et l'Übersicht tranchent ensemble sur 10 fenêtres ×
2 maisons, `verschwendung` dit le même nombre de jours, `auslastungsScore` et
`verschwendung` s'accordent sur 5 seuils, et **`statistik/sammler.js#kostenAusUnterkunft`**
ne bouge pas d'un centime (MONEY).

Suite complète : **7933/7934**, l'unique rouge (`src/data/__tests__/planung.test.js`, un
`vi.waitFor`) **rejoué isolément 18/18** — flakiness sous charge déjà consignée, sans
rapport avec l'Unterkunft. `eslint` propre sur les quatre fichiers touchés.

### ⑦ I18N

**Aucune chaîne nouvelle.** Le correctif ne fait que passer un nombre ; tous les libellés
(`Vertrag endet in`, `Tagen`, `Vertragswarnung Tage vorher`) existaient et passent par
`tt()`.

### ⑧ VERDICT

**PASS-JOUE** pour le RETEST P2 **et** pour le n°255. La question posée par la file —
« ces copies divergent-elles ? » — a reçu sa réponse : **oui, et l'écran l'a montrée**.
Aucun objet P-* créé ce tick ; la seule écriture de production est le réglage, rendu à sa
valeur trouvée (`60`) dans le même tick.

---

## RETEST P2 — REVALIDATION APRÈS LE n°255 : LE SECOND SEUIL RÉGLÉ POUR DE BON

**Unité** : file `RETEST-QUEUE`, ligne `P2` ouverte par le n°255 lui-même.
**Chunk** : `index-DXCfsFb7.js` (`script[src]` relu en fin de tick) — **aucun code changé
ce tick**, donc aucun déploiement : la preuve porte sur le build qui a livré le correctif.
**Profil** : Administration / Disposition. **Écran** : `Unterkunft` ▸ `📊 Übersicht`,
`🏠 Unterkünfte`, `📄 Verträge & Zahlungen` (⚙ REGELN).

### ① CE QUE LA FILE DEMANDAIT, ET CE QUI RESTAIT VRAIMENT À PROUVER

Le n°255 avait montré la divergence sur le **premier** seuil (`vertragWarnTage`, réglé
`60 → 140`, la colonne 🏠 muette pendant que l'Übersicht parlait). Le **second**
(`warnAuslastung`) avait été corrigé dans le même commit — `verschwendung` tenait `0.5`
en dur pendant que `auslastungsScore#stufe` lisait le réglage — mais **son effet à
l'écran n'avait jamais été joué**. C'était la seule des trois occurrences de la famille
sans preuve écran. C'est elle que ce tick règle.

### ② L'ÉTAT TROUVÉ (A) — `Warnung unterbelegt unter: 50 %`

⚙ REGELN : `📏 Bedarf ab Entfernung: fern (andere Region)` · **`📉 Warnung unterbelegt
unter: 50 %`** · `⏰ Vertragswarnung Tage vorher: 60`. Le panneau promet, en toutes
lettres : « Die Schwellen des Moduls — einstellbar hier, **nirgends im Code fest
verdrahtet** ».

Übersicht, les deux panneaux, poste par poste :

`OPTIMIERUNG (7)` · `BIS ZU 1000,00 €/MONAT`
1. `ZUSAMMENLEGEN?` P-TEST51-TEILBELEGT: 1/4 · P-TEST49-Unterkunft: 0/4 — 1 Mitarbeiter
   passen in P-TEST49-Unterkunft (spart 1000,00 €/Monat)
2. `ZUSAMMENLEGEN?` P-TEST51-TEILBELEGT: 1/4 · P-TEST51-LEER-OHNE-BAUSTELLE: 0/4 (idem)
3. `ZUSAMMENLEGEN?` P-TEST51-TEILBELEGT: 1/4 · P-TEST51-FRIST-NAH: 0/2 (idem)
4. `KRITISCH LEER` P-TEST49-Unterkunft: 4 Plätze, niemand untergebracht
5. `KRITISCH LEER` P-TEST51-LEER-OHNE-BAUSTELLE: 4 Plätze, niemand untergebracht
6. `KRITISCH LEER` P-TEST51-FRIST-NAH: 2 Plätze, niemand untergebracht
7. **`UNTERBELEGT` P-TEST51-TEILBELEGT: 1/4 belegt (25 %)**

`KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (8)` — 3 × `MIETE OFFEN` (800,00 € · 2026-08 ;
1500,00 € · 2026-06/07/08 ; 1000,00 € · 2026-08), `LEER` ×2 (800,00 €/Monat, 500,00 €/Monat),
`NUTZLOS` (800,00 €/Monat), `VERTRAG ENDET` (28 Tagen, 2026-09-15), et
**`UNTERBELEGT` P-TEST51-TEILBELEGT: 1/4 belegt — 1000,00 € je Kopf · 750,00 €/Monat für
3 leere Plätze**.

KPI : `KAPAZITÄT GESAMT 1/14 · 13 frei · 7.14 % genutzt` · `MIETE GESAMT 2300,00 €` ·
`LEERSTAND 2300,00 €` · `VERTRÄGE: FRIST IM BLICK 0`.

### ③ LA MESURE DIFFÉRENTIELLE — TROIS RÉGLAGES, DEUX PANNEAUX QUI NE SE QUITTENT PAS

Une seule maison de production est occupée : `P-TEST51-TEILBELEGT`, **1/4 = 25 %**. C'est
elle qui rend le seuil observable, et **le sens qui discrimine est la baisse** (monter au
delà de 50 % ne changerait rien : elle resterait sous-occupée des deux côtés).

| réglage | `OPTIMIERUNG` | `KOSTET FÜR NICHTS` | la ligne `UNTERBELEGT` |
|---|---|---|---|
| **A** `50 %` (trouvé) | **(7)** | **(8)** | présente **dans les deux** |
| **B** `20 %` | **(6)** | **(7)** | **partie des deux, ensemble** |
| **B2** `25 %` (la borne exacte) | **(6)** | **(7)** | **absente des deux** |
| **A'** `50 %` (rendu) | **(7)** | **(8)** | revenue **dans les deux**, au caractère près |

**B2 est la mesure qui vaut le déplacement** : à seuil `25 %` sur une maison à `25 %`, les
deux panneaux se taisent — donc les deux consommateurs comparent avec un `<` **strict**.
Ce n'est plus seulement le même nombre : c'est la même frontière. Avant le n°255, à `20 %`
comme à `25 %`, `OPTIMIERUNG` aurait lâché sa ligne pendant que `KOSTET FÜR NICHTS`
l'aurait gardée — deux verdicts sur la même maison, à dix lignes d'écart, sur le même écran.

### ④ LES TÉMOINS QUI NE DOIVENT PAS BOUGER — ET N'ONT PAS BOUGÉ

**MONEY** : `MIETE GESAMT 2300,00 €` et `LEERSTAND 2300,00 €` identiques en A, B, B2, A'.
Régler un seuil d'alerte ne déplace pas un euro. `BIS ZU 1000,00 €/MONAT` idem.
**Les 3 `ZUSAMMENLEGEN?`** : identiques aux quatre états — `unterkunftZusammenlegung` filtre
sur `kapazitaet > 0` et `tatsaechlich > 0`, jamais sur `stufe` ; le seuil ne la traverse pas.
**Les 3 `KRITISCH LEER`** : identiques — la branche `koepfe === 0` précède la comparaison.
**`VERTRAG ENDET … 28 Tagen (2026-09-15)`** et `⏰ Vertragswarnung Tage vorher: 60` :
inchangés aux quatre états. Les deux seuils du module sont **indépendants**, comme voulu.

### ⑤ UNE PRÉMISSE DE LA FILE CORRIGÉE PAR LA MESURE

La file écrivait : « l'onglet `🏠 Unterkünfte` (les cartes par maison, **qui lisent
`auslastungsScore` et les mêmes seuils**) ». **C'est faux, et c'est mesuré** : les cartes
lisent `belegungsAnzeige`/`kapazitaetsBilanz` (`UnterkunftHaeuser.jsx` l. 234) ;
`auslastungsScore` n'a **qu'un seul lecteur d'écran**, `UnterkunftUebersicht` (l. 137).
Joué quand même en A et en B — les quatre cartes sont **identiques au caractère près** :
`P-TEST49-Unterkunft 0/4 BELEGT · 4 Plätze frei` · `P-TEST51-LEER-OHNE-BAUSTELLE 0/4 ·
800,00 €/MONAT · 800,00 € JE KOPF · 800,00 € MIETE OFFEN` · `P-TEST51-FRIST-NAH 0/2 ·
500,00 €/MONAT · 1500,00 € MIETE OFFEN` · `P-TEST51-TEILBELEGT 1/4 BELEGT ·
1000,00 €/MONAT · 1000,00 € JE KOPF · 1000,00 € MIETE OFFEN · 3 Plätze frei`.
Elles ne sont donc pas un consommateur du seuil : **elles en sont un témoin**, et c'est
à ce titre qu'elles entrent au registre.

### ⑥ LE POINT (b) DE LA FILE, HONNÊTEMENT RENDU EN RÉSERVE

La file demandait `unterkunftImpakt` sur plus qu'« une seule journée ». Mesuré :
`UnterkunftUebersicht` calcule `const tag = heute()` (l. 30) et `UnterkunftBereich` ne lui
passe **aucune** date ; **l'écran n'expose aucun sélecteur de jour**. La dimension
multi-jours de `MIETE GESAMT` / `LEERSTAND` / `abgelaufen` n'est donc pas jouable depuis
cet écran — `RESERVE(écran) : pas de sélecteur de date sur Unterkunft ▸ Übersicht`.
Elle reste couverte au banc (`n253`, `n255`), jamais déclarée jouée.

### ⑦ CE QUE LE BALAYAGE A TROUVÉ, ET POURQUOI CE N'EST PAS UN DÉFAUT

`UnterkunftVertraege.jsx` l. 208-209 affiche `Math.round((regeln.warnAuslastung || 0.5) *
100)` et `{regeln.vertragWarnTage || 60}` — **deux littéraux dans le panneau même qui
promet « nirgends im Code fest verdrahtet »**. Vérifié avant de conclure :
`UnterkunftBereich` l. 39 pose `const regeln = qR.data || REGELN_STANDARD`, et
`unterkunftRegelnRepository.lesen()` applique `regelnMitStandard` — les deux champs sont
**toujours définis**, y compris pendant le chargement. Ces replis sont donc **morts** :
inatteignables, et de toute façon égaux aux constantes. **Consigné, pas numéroté** — un
défaut se nomme quand un écran peut mentir, et celui-ci ne le peut pas.

### ⑧ SOL

**0 erreur console.** **0 réponse 4xx/5xx sur `/rest/v1/`** — 1 040 requêtes au relevé
final, toutes `200`. Captures : `n255-retest-A-uebersicht.png`, `n255-retest-B-20prozent.png`,
`n255-retest-Aprime-50prozent.png`.

### ⑨ VERDICT

**PASS-JOUE.** La file `P2` est close **sans nouveau défaut** : les trois consommateurs du
seuil de sous-occupation (`verschwendung`, `auslastungsScore`, et le compteur d'écran qui
les additionne) tranchent au même nombre **et au même opérateur**. Aucun objet P-* créé ;
la seule écriture de production est le réglage, **rendu à sa valeur trouvée (`50 %`) dans
le même tick**.

## RETEST P3 — « `auslaufend` n'est lu par aucun écran » → DÉFAUT n°256 (18.08)

**LA QUESTION POSÉE PAR LA FILE** : forme (ii), nommée par le balayage du
n°255 et laissée ouverte — soit un écran lit `unterkunftImpakt.auslaufend`,
soit elle disparaît. Décision d'écran, **interdiction de fermer par un banc**.

**LA MESURE A RETOURNÉ LA QUESTION.** Avant d'écrire une ligne de code, les
trois onglets du module disaient trois choses du même fait :

| onglet | ce que l'écran affichait |
|---|---|
| `📊 Übersicht` | KPI **`VERTRÄGE: FRIST IM BLICK` = 0** |
| `📊 Übersicht`, 12 cm plus bas | `VERTRAG ENDET · P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15)` |
| `🏠 Unterkünfte` | `P-TEST51-FRIST-NAH` · **`AKTIV`** · `📄 Vertrag 2026-06-01 → 2026-09-15` |
| `📄 Verträge & Zahlungen` | les **trois** Verträge `BEENDET`, `bis 2026-08-18` |

La valeur n'était donc pas seulement morte : **son absence faisait mentir un
chiffre**. Un KPI qui dit « rien à surveiller » au-dessus d'une échéance que
l'écran nomme lui-même, c'est le zéro du n°103, une porte plus loin.

**LA CAUSE, prouvée à l'écran** : `vertragsAlarm` parcourt la COLLECTION et
saute les `Beendet` ⇒ `[]`. Or `verschwendung` n'écrit sa ligne que pour
`quelle === "fiche"` (logic.js l. 302), **exprès** pour ne pas doubler
`vertragsAlarm`. Les deux moitiés se complètent dans le PANNEAU ; le KPI n'en
comptait qu'une. `impakt.auslaufend` était **déjà** la liste complète — les
deux sources, par l'autorité du n°253/254.

**DÉCISION** : un écran la lit. **MOTIF** : le KPI promet le fait par son
propre titre (« Frist im Blick ») et le contredisait sur le même écran ; et le
n°254 a déjà tranché qu'un fait a UNE autorité, que les consommateurs doivent
lire au lieu de recalculer. Supprimer `auslaufend` aurait supprimé la seule
liste complète du produit.

**BALAYAGE DE FAMILLE (même commit)** : `unterkunftImpakt` tenait une COPIE de
l'arithmétique du terme (fenêtre, comparaison, signe) — supprimée, il appelle
`vertragsHinweis`. Le total du KPI sort du JSX et devient `fristenImBlick`,
écrit une seule fois.

**VERDICT : `PASS-JOUE`** — chunk `index-DUeums3w.js`, Version ID
`b044c557-9700-412c-8a86-fdbdc972ab1e`, vérifié au `script[src]` AVANT le geste.
KPI **0 → 1**, accordé à la ligne que l'écran écrivait déjà.

**DIFFÉRENTIEL A→B→C→A′** par la porte du produit (`⏰ Vertragswarnung`) :
`60` → KPI **1** · `FRISTEN (8)` ; `27` → KPI **0** · `FRISTEN (7)`, ligne
**disparue** ; `28` (borne exacte) → KPI **1** · `FRISTEN (8)`, ligne revenue ;
`60` rendu → sol identique. Le KPI et le panneau partagent **la même frontière
et le même `≤` inclusif**, pas seulement un nombre.

**TÉMOINS IMMOBILES aux 4 états** : `KAPAZITÄT 1/14 · 13 frei · 7.14 % genutzt`,
`MIETE GESAMT 2300,00 €`, `LEERSTAND 2300,00 €`, `OPTIMIERUNG (7)` (3×
`ZUSAMMENLEGEN?`, 3× `KRITISCH LEER`, `UNTERBELEGT 1/4 (25 %)`), et les 7
autres lignes du panneau au caractère près. **Le panneau n'a gagné aucune
ligne** — le correctif touche le compteur, pas l'affichage.

**0 erreur console · 1 241 requêtes `/rest/v1/`, toutes `200`.**

**Banc `n256`** — 12/12 à deux étages (UNIT 6 · KETTE 6), rouge-avant **1/12**
avec le message exact de la mesure : `mesuré à l'écran : le KPI disait 0, il
doit dire 1: expected +0 to be 1`. Suite complète : **7 945 / 7 946** à
`--testTimeout=25000` (le seul rouge est un timeout de concurrence, voir FLAKY).

**RÉSERVE conservée** : la colonne 🏠 de l'Einsatztabelle (consommateur direct
de `vertragsHinweis`) n'a **pas** été rouverte à l'écran ce tick — elle exige
d'ouvrir un jour précis du Wochenplan. Elle n'est pas touchée par le correctif
(sa signature et son comportement sont inchangés) et elle a été jouée au tick
précédent ; l'accord colonne↔KPI est prouvé au banc sur 7 fenêtres × 2 maisons
(n256 AVAL ②). Voisin latéral re-joué à l'écran à sa place : `Wochenplan ▸
Planungsqualität` — `3× UNTERKUNFT`, `Unterkunft-Fälle 0`,
`2× NICHT BEURTEILBAR`, rendu sans erreur.

Captures : `n256-A-kpi-0-mais-vertrag-endet-28-tagen.jpeg` (l'écran qui se
contredit), `n256-B-kpi-1-accorde-au-panneau.jpeg`.

---

# TEST 59 — APERÇU EN TEMPS RÉEL (MATÉRIEL)

**Spec** (`TEST-ULTIME-COMPLET.md` l. 883, § « X. MATÉRIEL ») : « Vérifie
l'écran d'ensemble : par article, par chantier, par Mitarbeiter, avec le statut
réel de chaque position — et que disponible, dehors et défectueux sont exacts. »

Profil **Administrator / Disposition** → `📦 Material`, onglets
`Woche (bearbeiten)` · `Bestand & Radar` · `📷 QR-Verfolgung` (`📊 Übersicht`,
`📋 Bericht`, `🕓 Journal`). Chunk d'état A **`index-DUeums3w.js`**,
chunk de re-mesure **`index-BQ6_N5qv.js`** — Version ID
`3d90f420-9028-4b29-aaf9-6d8955f797a9`, relu au `script[src]` AVANT chaque geste.

## ① PAR ARTICLE — exact, et recompté à la main

`Bestand & Radar` : `ARTIKEL IM LAGER 25 · AKTUELL DRAUSSEN 6 · UNTER MINDEST 0
· LAGERWERT 600,00 €`. Les lignes qui portent tout le mouvement :

```
P-TEST40-Kegel · GESAMT 10 Stück · DRAUSSEN 6 · DEFEKT – · VERFÜGBAR 4 · MINDEST 3
FINALTEST Funkgerät · GESAMT 5 · DRAUSSEN – · DEFEKT – · VERFÜGBAR 5 · MINDEST 3 · WERT 120,00 €
```

**Recompté depuis le `🕓 Journal` (28 mouvements), sans croire l'écran** :
T12-A `4 sortis − 4 rendus = 0` · T12-B `26 − 26 = 0` · T12-C
`(2+10+2+2+4) − (2+4+2+2+4) = 20 − 14 = 6`. Donc `draußen 6`,
`verfügbar 10 − 6 − 0 = 4`, `LAGERWERT 5 × 120,00 = 600,00 €`. **Les trois
colonnes sont exactes**, et `NACHBESTELL-RADAR (0)` / `RÜCKGABE-RADAR (0)` le
sont aussi (4 ≥ 3, 5 ≥ 3, 37 ≥ 6).

⚠ **`DEFEKT` n'est exact que par le vide** : aucun retour ne porte
`zustand: "defekt"` en production — les Rückgaben dont le MOTIF dit pourtant
« Annahme abgelehnt — Material defekt » sont enregistrées `einsatzbereit`. La
colonne est donc juste (0 = 0) mais **non éprouvée par un différentiel**
(RÉSERVE ci-dessous, et non un PASS déguisé).

## ② PAR CHANTIER — exact

`📋 Bericht je Baustelle (3)` : `T12-C ➡ 20 · ↩ 14 · OFFEN 6` (P-TEST40-KEGEL: 6)
· `T12-A ➡ 4 · ↩ 4 · OFFEN 0 ✓ alles zurück` · `T12-B ➡ 26 · ↩ 26 · OFFEN 0`.
Accordé au Journal au mouvement près (① ci-dessus).

## ③ PAR MITARBEITER — la colonne existe et dit vrai ici

`EMPFÄNGER` : `P-TEST40-Kegel · 6 · Alex Nguefack · T12-C · ZUGEWIESEN`, et
`RÜCKGABEN OFFEN (1)` nomme le porteur (`👤 zuletzt bei Alex Nguefack`).
**Limite mesurée, pas supposée** : `echtzeitUebersicht` groupe le « draußen »
**par Baustelle**, jamais par personne, et prend l'`empfaenger` de la DERNIÈRE
`ausgabe` du chantier. Toutes les sorties de T12-C étant allées à Alex, aucun
écran ne peut aujourd'hui le contredire ; la question est inscrite en RÉSERVE
avec le geste exact qui la trancherait.

## ④ LE STATUT RÉEL DE CHAQUE POSITION — **DÉFAUT n°257**

L'écran s'appelle `ECHTZEIT-ÜBERSICHT — MATERIAL (29)` et promet, sous le
tableau : « Jede Zeile sagt : was, wie viel, wo, für welche Baustelle, bei wem,
letzte Bewegung, wann, **Status** — live aus QR-Bewegungen UND Einsatzplan ».

**ÉTAT A — trois positions au plan, trois statuts réels DIFFÉRENTS**, lus dans
l'Einsatztabelle **par la valeur du champ** (`select.value` + option
sélectionnée, jamais l'innerText — leçon de la campagne) :

| position | Einsatztabelle (autorité) | aperçu « temps réel » |
|---|---|---|
| `P-TEST17-MATERIAL` · P-TEST17-STORNO · 19.08.26 · Mg 3 | value `""` → **`Automatisch: nicht im Bestand`** · badge `QR · nicht im Bestand` | **`AUSGABE GEPLANT`** |
| `P-TEST40-Kegel` · T12-A · 15.02.27 | value `""` → **`Automatisch: im Lager`** · badge `QR · im Lager` | **`AUSGABE GEPLANT`** |
| `P-TEST40-Kegel` · T12-C · 17.02.27 · Mg 3 | value `""` → **`Automatisch: Ausgabe in Prüfung`** · badge `QR · Ausgabe in Prüfung` | **`AUSGABE GEPLANT`** |

**Trois sur trois faux.** Et « nicht im Bestand » n'est pas un détail
d'affichage : l'article n'existe **pas** à l'inventaire (25 articles, celui-là
n'y est pas) — l'aperçu annonçait du matériel « prévu à la sortie » qui n'a
aucun stock derrière lui.

**DIFFÉRENTIEL A→B→A′, par la porte du produit** (le sélecteur de statut de la
position, pas la console) : poser la surcharge manuelle `defekt` →
l'aperçu affiche **`DEFEKT`** ; revenir à `Automatisch` → **`AUSGABE GEPLANT`**
revient. La table ne lit donc **que** `m.status`, qui n'est pas le statut mais
la **surcharge manuelle**, vide dans la vie normale — l'écran l'écrit lui-même
(« Automatisch: … »). Production rendue à l'identique (`value=""` re-vérifié,
badge `QR · nicht im Bestand` de retour).

**LA CAUSE** : `echtzeitUebersicht` (logic.js l. 646-660) re-parcourait la
mosaïque de son côté et écrivait `status: clean(m.status) || "Ausgabe geplant"`,
`standort: clean(m.standort) || titel`. Or `materialPlanStatus` dérive le statut
des mouvements QR **depuis toujours**, `materialVerlauf` le lit déjà
(`m.status || ableitung.status`, idem Standort) et l'Einsatztabelle l'affiche.
**Famille (ii)** — une valeur que personne ne lit, ici l'autorité elle-même.
Au passage, la Baustelle affichée n'était même pas celle sur laquelle le statut
était calculé (`titles[m.tag]` ici, `titles.find(Boolean)` dans l'autorité).

**BALAYAGE DE FAMILLE (même commit)** — deux autres écrans lisaient la
surcharge brute là où l'autorité existait :
- **Ampel de clôture** (`App.jsx` l. 3232) : `materialOffen` comptait
  `DRAUSSEN_STATUS.includes(clean(m.status))` ⇒ **toujours 0**, et la Schicht
  passait « vollständig » ; son voisin `matProblem`, quarante lignes plus haut,
  lit pourtant déjà `clean(m.status)||materialPlanStatus(...).status`.
- **Volet Material du Baustellen-Postfach** (`dateien/logic.js`) : promet
  « mit Menge, **Status** und Standort » et affichait `—` pour les deux. Appelé
  sans magasin (2 arguments), le comportement d'avant est gardé tel quel.

**RE-MESURE EN PRODUCTION** — chunk **`index-BQ6_N5qv.js`** relu au
`script[src]` AVANT le geste :

```
📦 P-TEST40-Kegel     3  Alex Nguefack  T12-C            Plan (Mosaik) 17.02.2027  AUSGABE IN PRÜFUNG
📦 P-TEST40-Kegel     0  Lager          T12-A            Plan (Mosaik) 15.02.2027  IM LAGER
📦 P-TEST17-MATERIAL  3  —              P-TEST17-STORNO  Plan (Mosaik) 19.08.2026  NICHT IM BESTAND
```

Les trois lignes disent désormais **exactement** ce que dit l'Einsatztabelle —
et la colonne `STANDORT` se dérive aussi (`Alex Nguefack` / `Lager` / `—`, là
où elle recopiait le nom de la Baustelle).

**TÉMOINS IMMOBILES** : `ECHTZEIT-ÜBERSICHT (29)` (même nombre de lignes),
KPI `1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 6 MENGE DRAUSSEN ·
0 ÜBERFÄLLIG`, et le voisin re-joué `Bestand & Radar` :
`25 · 6 · 0 · 600,00 €`, `P-TEST40-Kegel 10 | 6 | – | 4 | 3`,
`FINALTEST 5 | – | – | 5 | 3 | 120,00 €`, les deux radars `(0)`.

**0 erreur console · 467 requêtes `/rest/v1/` mesurées, toutes `200`** (aucune
3xx/4xx/5xx, aucune sur `/storage/`).

**Banc `n257`** — `n257-die-echtzeit-zeigte-einen-vorgabewert.test.js`,
**14/14 à deux étages** (UNIT 9 · KETTE 5), **rouge-avant 8/14**. La KETTE
franchit une frontière de module **dans les deux sens** : `dateien` appelle
l'autorité et reçoit le statut (les deux écrans disent la même chose de la même
position), puis le statut dérivé traverse jusqu'à `abschlussAmpel`
(`durchfuehrung`), qui nomme enfin « 1 Material-Position(en) nicht
zurückgemeldet » là où la lecture brute rendait un vert mensonger.
Suite complète : **514/515 fichiers, 7 959/7 960 tests** — le seul rouge est
`planung.test.js` (`vi.waitFor` sur `SYNC_LOG_KEY`, l. 168), **la flaky de
contention déjà documentée cinq fois** ; contre-épreuve refaite ce tick :
rejoué ISOLÉ, **18/18 en 1,73 s**.

**VERDICT : `PASS-JOUE`** — l'aperçu par article, par chantier et par
Mitarbeiter est mesuré et exact ; le statut réel de chaque position l'est
**après** le n°257 ; `disponible` et `dehors` sont exacts et recomptés à la
main depuis le Journal.

**RÉSERVES INSCRITES** (aucune n'est déguisée en PASS) :
1. **`défectueux` n'est prouvé que par le vide** — aucun `zustand: "defekt"`
   n'existe en production. Sortie : jouer une Rückgabe `defekt` sur
   `P-TEST40-Kegel` (`↩ Zurücknehmen / Details`) et vérifier `DEFEKT 1`,
   `VERFÜGBAR 3`, puis supprimer le mouvement par le 🗑 audité du Journal.
2. **« par Mitarbeiter » n'a qu'un seul porteur en base** — toutes les sorties
   de T12-C sont allées à Alex Nguefack, donc le regroupement par Baustelle
   (et non par personne) ne peut pas être pris en défaut aujourd'hui. Sortie :
   sortir 2 pièces vers T12-C au nom d'un AUTRE Mitarbeiter et vérifier si
   l'aperçu rend **deux** lignes ou **une seule** au nom du dernier porteur.
3. **le volet Material du Baustellen-Postfach n'a pas pu être vu rempli** — le
   dossier `P-TEST17-STORNO · 20.08.26` rend `MATERIAL 0 · Kein Material
   geplant` (le correctif y est prouvé au banc, pas à l'écran). Voir
   RETEST-QUEUE `P2`.
4. **`materialPlanStatus` compte une Übergabe FEHLGESCHLAGEN comme en
   attente** — candidat défaut `n258`, voir RETEST-QUEUE `P1`.


### RETEST `P1` — le matériel d'un `Ausfallschicht` était facturable au client (18.08, défaut `n°260`)

**Ligne de file jouée** : « le matériel d'un `Ausfallschicht` entre dans l'Ist du
PROJET et peut être facturé au client » — trouvée par le balayage de famille du
n°259, non corrigée alors, à dessein.

**Mesure différentielle, une seule main, production** (chunk d'ouverture
`index-CUBvK4ZI.js`, relu au `script[src]` avant les gestes) :

| état | ce qui change | Wochenbilanz KW 10 § 06 | Projekt `P-N260-PROJEKT` |
|---|---|---|---|
| A | deux jours ordinaires | — | candidat `P-N260-KABEL: 7 Stück geplant, 3 vereinbart` |
| B | **le lundi seul** passe à `Ausfallschicht bezahlt` | `DIENSTAG · P-N260-KABEL · Mg. 2` | **toujours** `7 Stück geplant` + `AUSFALLSCHICHT (BEZAHLT)` |

Deux lecteurs de la même donnée, **2 contre 7**, et celui qui se trompe est celui
qui facture : le bouton `⚖ Als Nachtrag erfassen` a produit `N-001 · ERFASST ·
Material über Soll · 4 Stück` avec son `📄 PDF (für den Kunden)`.

**Correctif `n°260`** — `projekte/logic.js` l. 175 : `=== "Storniert"` →
`keinMaterialAusgang(tagStatus)`. Famille **(ii)**, une valeur lue à moitié : le
jour était bien lu, mais jugé sur un statut sur deux, alors que quatre lecteurs
appliquaient déjà la règle entière.

**Après déploiement** (`index-Cn_507Rb.js`, Version ID
`8fdf1a48-4b94-4636-890e-1b1cc2d32257`) : candidat matériel disparu, candidat
`AUSFALLSCHICHT (BEZAHLT)` conservé, heures inchangées. **Contre-épreuve** sur le
chunk neuf avec un article vierge (`P-N260-ROLLE · Mg. 4`, pour échapper à la
dé-duplication par `ref` que `N-001` provoquait) : jour `Erfolgreich` → candidat
présent ; jour `Ausfallschicht bezahlt` → candidat absent. **Sol rendu** :
`P-TEST13-BAU` retrouve ses trois statuts vides et zéro position matériel.

Banc `n260` **13/13** (rouge-avant **6/13**) · `eslint` 0 · suite complète
**8 000 tests, 2 rouges de charge** re-joués verts en isolement (voir FLAKY) ·
console 0 · réseau 1 416× `200`.

---

## RETEST `P1` — LA ZUORDNUNG RÉELLE, APRÈS LE n°262 : `PASS-JOUE`

Le tick du n°262 avait prouvé le **refus** (`🎯 0 BAUSTELLE` + son motif) et laissé
l'**écriture** non mesurée. C'est elle qui portait le risque : `zielBefund`
alimente les TROIS commandes d'ajout du Postfach, et une garde neuve qui bloque
tout le monde ressemble, à l'écran, à une garde qui marche.

**Joué en production** le 19.08 ~00:50, chunk `index-BMIaj4gX.js` relu au
`script[src]` AVANT le premier geste, profil Administrator.

### ① LE SOL — mesuré aux VALEURS DE CHAMPS, jamais au texte de page

`Baustellen-Postfach ▸ 15.02-21.02.27|1 · T12-B · 16.02.27` :
`OHNE LN: 1 · OHNE RE: 1`, ligne `Di 16.02.27 | — | — | — | — | — | —`.
Panneau `DOKUMENT HINZUFÜGEN` : `select[2]=15.02-21.02.27|1`, `select[3]=T12-B`,
`select[4]=""` (alle A-Nr), `input[type=date] = 2027-02-16 / 2027-02-16`,
puce `🎯 1 BAUSTELLE`.
`Wochenplan ▸ KW 07 · 15.02-21.02.27` : **7 cartes**, et les 21 pastilles
`LN`/`RE`/`LO` lues à la CLASSE (`wm-tick` vs `wm-tick on`, `styles.js` l. 1723-1724)
— **0 pastille `on`**. En-tête `🕒 15:00 h geplant · Lohn ≈ 281,02 €`,
`✓ 0/1 bestätigt · 7:30 h`.

### ② L'ÉCRITURE — les DEUX bouts, puis un rechargement complet

`📎 LN hochladen` → `P-N262R-leistungsnachweis.pdf`.

| bout | avant | après |
|---|---|---|
| **dossier** (Postfach) | `OHNE LN: 1 · OHNE RE: 1` · `Di 16.02.27 · LN —· DATEI —· ZUGEORDNET VON —` | **`OHNE LN: 0 · OHNE RE: 1`** · `Di 16.02.27 · LN ✓ · 📎 öffnen · Administrator · 19.08.26` + bouton `🗑 LN entfernen` |
| **Wochenplan** (jour) | `Di 16.02 · T12-B · 08:00-16:00 · T4-MA-STORNO · 100 SI` → `LN=off` | **`LN=ON`** — et **elle seule** : les 6 autres cartes restent `off`, `T12-A` et `T12-C` (stornierts) compris |

**Le rechargement complet est la vraie mesure** (une écriture React qui s'effondre
rend le même écran qu'une écriture qui tient) : après `goto` et re-sélection,
`LN=ON` sur la seule Di 16.02, `OHNE LN: 0`, `📎 öffnen` toujours là. En-tête de
semaine **identique au sol** — un LN ne déplace ni heure ni euro : `15:00 h`,
`281,02 €`, `0/1 bestätigt`.

**TROISIÈME bout, non demandé mais décisif** : `📎 öffnen` **rouvre le document**
— visionneuse `P-N262R-leistungsnachweis.pdf` + `⬇ Herunterladen`, PDF rendu dans
un `iframe src="blob:https://josan-cockpit.de/1001efc5-…"`. Le blob a donc bien
été écrit ET relu ; une Zuordnung qui ne rouvre pas son fichier n'est pas une
Zuordnung.

### ③ LA CONTRE-ÉPREUVE — le même dépôt visant `T12-C` n'écrit RIEN

Même Kasten, `select[3] = T12-C`, `Zeitraum 2027-02-17 → 2027-02-17` :
puce `wchip amber` · `🎯 0 BAUSTELLE` + `⚠ Baustelle im Zeitraum ist storniert —
keine Zuordnung möglich`.

Le bouton `📎 LN hochladen` **n'est pas désactivé** (`disabled={busy}` seul,
`BaustellenPostfach.jsx` l. 348) : la garde vit dans `addLn` l. 172, AVANT
`prepFile`/`saveFile`. Il fallait donc réellement déposer le fichier pour savoir.
Fait — **deux fois**.

- **le refus parle** : sonde `MutationObserver` armée dans un appel SÉPARÉ du
  geste, puis relue dans un troisième — elle a capté **un seul nœud** :
  `toast warn :: Baustelle im Zeitraum ist storniert — keine Zuordnung möglich`.
  Sonde déconnectée et supprimée dans le même tick.
- **le refus n'écrit rien** : sur toute la fenêtre postérieure au rechargement,
  qui couvre les DEUX dépôts refusés, `/rest/v1` compte **939 requêtes, 939×
  `GET 200`, ZÉRO `POST`/`PATCH`/`PUT`/`DELETE`, zéro 4xx/5xx**. Les écritures
  KV passent par `supabase.from("app_state").update()/upsert()` (`supabase.js`
  l. 86-104) — elles seraient PATCH/POST sur ce même chemin. Rien n'est parti :
  ni le rattachement, ni le blob.
- **rien n'a bougé à l'écran** : dossier `OHNE LN: 0` inchangé (la Zuordnung de
  T12-B intacte), et après un second rechargement complet, `T12-C · Mi 17.02` →
  `LN=off`.
- **NO-REENTRY** : le second dépôt identique donne le même toast et le même
  néant — répéter la commande refusée ne produit toujours aucun effet.

### ④ SOL RENDU — par le chemin de l'app

`🗑 LN entfernen` → boîte `Leistungsnachweis dieser Baustelle wirklich entfernen?`
(`Abbrechen` / `OK, löschen`) → confirmé. Après rechargement :
`OHNE LN: 1 · OHNE RE: 1`, `LN —`, `DATEI —`, panneau revenu à
`🎯 1 BAUSTELLE` / `T12-B` / `2027-02-16`, et `KW 07` = **7 cartes, 0 pastille
`on`** — le sol du n°262, au trait près.

**Une seule trace demeure, et elle est VOULUE** : la colonne `ZUGEORDNET VON`
garde `Administrator · 19.08.26`. Ce n'est pas un résidu : `dateiLoeschen`
(`ln/managementRepository.js` l. 332-338) conserve le `rec` et n'annule que son
`fileId`, et `postfachLn` (`dateien/logic.js` l. 203) tire `lnHerkunft` de ce
`rec` — commentaire du code à l'appui : « Wortlaut 24.07 : *dans tout les
zuordnung il doit avoir le nom et la date* ». Les compteurs métier, eux, sont
justes (`OHNE LN: 1`). **Un nom qui survit à la pièce n'est pas un mensonge,
c'est l'audit.** Consigné comme `UNEXPECTED_CHANGES` expliqué, pas comme défaut.

**DÉCISION** : rendre le sol plutôt que laisser le LN en place.
**MOTIF** : le sol `KW 07 = 7 cartes / 0 pastille` est cité comme référence par
la preuve du n°262 ; un LN de test y déplacerait en silence les compteurs
`OHNE LN` que d'autres unités relisent — et `🗑 LN entfernen` est le chemin
réversible de l'application (ordre de sûreté 1).

Aucun code touché ce tick. `console` **0 erreur** (session entière) ·
`/rest/v1` **0 4xx/5xx**. Captures `n262r-A1`, `n262r-B1`, `n262r-B2`, `n262r-B3`.

---

## RETEST `P2` — LE BUNDLE `index-43JwmQQ0.js` REND CE QUI PASSAIT

**19.08.2026 ~02:15** — mode `RETEST`, première ligne `OPEN` par priorité
(`P2` avant les deux `P3`). Aucun code touché : ni lint, ni banc, ni
déploiement. Aucun objet `P-*` créé, aucun geste d'écriture.

Chunk **`index-43JwmQQ0.js`** (Version ID `1bfbc438-9184-4a18-b8f2-78302f6cf768`)
lu au `script[src]` **avant le premier geste** et **relu après le dernier** —
même bundle d'un bout à l'autre du balayage.

La règle posée au n°246 : *un déploiement livre un bundle ENTIER*. Le correctif
du n°263 ne touchait qu'une fonction pure (`material/logic.js#echtzeitUebersicht`),
mais le fichier servi a changé pour TOUS les écrans. Cette ligne n'est pas un
soupçon nommé — c'est une garde de bundle. Les quatre écrans que le tick du
n°263 n'avait pas rouverts sont donc relus, valeur par valeur.

### ① LOHN — LES DEUX PORTES, ET UN PIÈGE DE MENU

**Porte du module** — `Lohn (automatisch)` ▸ `LOHN-MONAT — AUTOMATISCH`,
colonnes `MITARBEITER · EINSÄTZE · NETTO H · GRUNDLOHN · ZUSCHLÄGE · BRUTTO € ·
ABZÜGE · AUSZAHLUNG €` :

| Mitarbeiter | Eins. | Netto h | Grundlohn | Zuschl. | Brutto | Abzüge | Auszahlung |
|---|---|---|---|---|---|---|---|
| `T14-MA-B` `2× OHNE SATZ` `🤒 3 KRANK` `🏖 2 URLAUB` | 2 | 15:00 | 0,00 € | – | 0,00 € | – | 0,00 € |
| `T14-MA-C` `🤒 5 KRANK` | 0 | 0:00 | 0,00 € | – | 0,00 € | – | 0,00 € |
| `T4-MA-STORNO` | 1 | 4:00 | 88,00 € | – | 88,00 € | −6,98 € | 81,02 € |
| **Summe** | **3** | **19:00** | **88,00 €** | **–** | **88,00 €** | **−6,98 €** | **81,02 €** |

`MONATSABSCHLUSS — August 2026` = **`16 OFFEN`**, et les six points le redisent
un par un : `Alle Stunden bestätigt` **4 offen** · `Ist-Zeiten entschieden` ✓ ·
`Tankbelege eingereicht` ✓ · `Leistungsnachweise vollständig` **6 offen** ·
`Kosten-Vorschläge entschieden` ✓ · `Lohn ohne schwere Auffälligkeit` **6 offen**
· `Lohn-Klärungen erledigt` ✓ — soit `4 + 6 + 6 = 16`. Le `PRÜFASSISTENT`
annonce les mêmes `⚠ 4 SCHWERE PUNKTE OFFEN` (`T14-MA-B` 2, `T4-MA-STORNO` 2)
pour `88,00 € Brutto gesamt · 19 h`.

**Porte du BRUT** — entrée `Lohn-Monat` de la barre latérale →
`LOHN-GRUNDLAGE AUGUST 2026 — ALLE MITARBEITER` : **aucune colonne `ABZÜGE`**,
`Summe 3 · 19:00 · 88,00 € · – · 88,00 €`. Les deux portes du n°241 restent
distinctes et chacune fidèle à sa portée. Les puces `🏖 2 URLAUB` (n°235) et
`🤒 KRANK` sont intactes.

**PIÈGE DE MENU — à retenir (famille des homonymes).** L'entrée de barre
latérale nommée `Lohn-Monat` **n'ouvre pas** la table Lohn-Monat : elle ouvre la
`LOHN-GRUNDLAGE`. La table du n°241 vit sous `Lohn (automatisch)`, dans un
onglet portant le **même nom**. S'arrêter au nom du menu aurait fait déclarer
« la colonne `ABZÜGE` a disparu du bundle neuf » — une fausse régression née
d'une homonymie, pas d'un défaut. Le nom d'un item de menu ne prouve pas quel
écran on regarde ; les colonnes, oui.

### ② KRAFTSTOFF — LES QUATRE COMPTES, AU CENTIME

`⛽ Anfragen` : `ANFRAGEN — FREIGABE (0 offen)` · `6,98 € bisher diesen Monat` ·
`11,39 € hochgerechnet auf den Monat` · `imp-da-ab-1100 teuerstes Fahrzeug ·
6,98 €`. Les quatre demandes rendent leurs **deux** montants :
`T14-MA-B ABGELEHNT 5,76 € / —` (motif `P-K54-B`) ·
`T14-MA-B BELEG ERHALTEN 8,62 € / 7,00 €` (arbitrage `P-K54`) ·
`T4-MA-STORNO ANGENOMMEN 6,98 € / 6,98 €` ·
`T4-MA-STORNO ABGELEHNT 6,98 € / —` (`VOR DER ENTSCHEIDUNG ÖFFNEN (0/3)`).

`🧾 Belege & Konten` : le `Belegverlust` du n°248 tient
(`FREIGEGEBEN — BELEG FEHLT (1)`, `🚫 Belegverlust erfasst · P-N248 …`), et
l'OCR du n°249 aussi (`Eingabe Mitarbeiter 7,00 € = OCR gelesen 7,00 €`,
`⚠️ 2 Datei(en) ohne lesbaren Betrag`).

**`MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG (4)`** :
`daniel-hebinger` **−28,48 €** (`Verlauf (1)`) · `22zxqsj` **−0,59 €**
(`Verlauf (4)`) · `T14-MA-B` **0,00 €** · `T4-MA-STORNO` **0,00 €**.
Le refus du n°237 n'a toujours pris aucun centime, et le bouton
`💶 Vom Lohn abziehen` reste offert sur les deux comptes négatifs.

### ③ PROJEKTE & NACHTRÄGE

`PROJEKTE & NACHTRÄGE (8)`. `P-N260-PROJEKT · 📋 P-N260 · ⚖ 1 NACHTRAG OFFEN ·
2 Schichten · 15.0 h`. Au détail : `VERLAUF — 2 Schichten · 15.0 h · 0,00 €`
(`KW 01.03-07.03.27 · 1 · 7.5 · 0,00 €` et `KW 08.03-14.03.27 · 1 · 7.5 ·
0,00 €`), `NACHTRAG-KANDIDATEN (0) — Nichts über dem Soll`, et
`NACHTRÄGE (1) · N-001 · ERFASST · Material über Soll · 0,00 € ·
P-N260-KABEL: 7 Stück geplant, 3 vereinbart · 4 Stück`. La preuve du n°260,
entière.

### ④ BAUSTELLEN-POSTFACH ▸ `P-TEST17-STORNO · 20.08.26`

Dossier `17.08-23.08.26|2`, sélectionné par le `<select>` `🗂 Baustelle`
(valeur d'option, pas le texte de page). `OHNE LN: 1 · OHNE RE: 2` :

| Tag | A-Nr. | Status | LN | RE | Datei | Zugeordnet von |
|---|---|---|---|---|---|---|
| `Mi 19.08.26` | — | **`Storniert`** | — | — | — | — |
| `Do 20.08.26` | — | — | **✓** | — | `📎 öffnen` | `T4-MA-STORNO · 17.08.26` |

Volet `📦 MATERIAL 1` = `Mi 19.08.26 · P-TEST17-MATERIAL · 3 · Storniert · —`
— la preuve du n°259 intacte. Volet `⛽ KRAFTSTOFF & TANKBELEGE` =
`7,00 € · 54 km STRECKE · 4.3 L VERBRAUCH · 7,00 € KOSTEN · 1 TANKBELEGE`,
ligne `⛽ T14-MA-B · 7,00 € · Bahnhofstr. 5, 67346 Speyer · 18.08.26`.

**Charnière inter-modules, re-prouvée aux deux bouts sans qu'on la cherche** :
ce `7,00 €` du dossier est exactement le montant `Freigegeben`/`Beleg` lu à
l'écran Kraftstoff du **même tick** — amont `kraftstoff` (`8,62 €` proposé,
`7,00 €` accordé), aval `dateien` (`7,00 €` au dossier du chantier).

`EREIGNISSE 1` = `⚠ Storniert · 19.08.26` · `FOTOS 0` ·
`RECHNUNG — Noch keine Rechnung zugeordnet`.

### VERDICTS TECHNIQUES

`console` niveau `error` : **0** (1 message en tout sur la session, aucun de
niveau `error`).

Réseau, mesure finale : **854 requêtes `/rest/v1/app_state`, 854×
`[GET] => [200]`, ZÉRO `POST` / `PATCH` / `PUT` / `DELETE`**. C'est la preuve
utile, et pas seulement un compte : les écritures KV de l'app passent toutes par
`app_state.update()/upsert()` (`supabase.js` l. 86-104), donc **l'absence de
verbe d'écriture démontre qu'un balayage de relecture n'a rien écrit**. Relevé
intermédiaire pris au moment de Projekte : `734` requêtes `/rest/v1/`,
`734× [GET] => [200]`, zéro 4xx/5xx. Contre-mesure indépendante par le Resource
Timing de la page : 188 entrées vivantes, `responseStatus 200` pour **toutes**
(le tampon Resource Timing plafonne à 250 et l'app le fait tourner — c'est
pourquoi il dit 188 là où le journal réseau dit 854 : deux fenêtres, pas deux
vérités).

**VERDICT : `PASS-JOUE`** — les quatre écrans rendent le sol au centime sur le
bundle `index-43JwmQQ0.js`. La ligne `P2` de la file est `CLOSED`.

---

## RETEST `P2` — LA RELANCE « RÜCKGABE FÄLLIG » NE SE RETIRAIT PAS · DÉFAUT `n°266`

**19.08 01:55 → 02:20** · chunk `index-B0HKIlEv.js` relu au `script[src]` AVANT
le premier geste, puis `index-BnEeSyBk.js` (Version ID
`5b9975e2-02e1-4877-bdc5-6de26f90bc0a`) après le déploiement.
Profil **Administrator** (session retrouvée sur disque, aucun re-login).

### ① LE SOL MESURÉ AVANT — LE MATÉRIEL EST RENTRÉ, LES CLOCHES DISENT NON

`Material-QR ▸ 📊 Übersicht` :
`ARTIKEL DRAUSSEN 1` · `BAUSTELLEN MIT MATERIAL 1` · `MENGE DRAUSSEN 6` ·
**`ÜBERFÄLLIG 0`** · `ECHTZEIT-ÜBERSICHT — MATERIAL (29)`.
`RÜCKGABEN OFFEN (1)` ne porte plus que le **témoin** :
`📦 P-TEST40-Kegel · 🚧 T12-C · 6 draußen · seit 14.08.2026 · 👤 zuletzt bei
Alex Nguefack`. **La position `FINALTEST Funkgerät · T10-BAU-CONFIRM` a
DISPARU** de la liste : tout est revenu au Lager.

Et pourtant, les **TROIS** cloches :

| destinataire | badge | texte lu à l'écran |
|---|---|---|
| Disposition | **78** | `Material-Rückgabe fällig — FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — Einsatz beendet, Material noch draußen. Zurückholen oder Träger anschreiben.` (16 Min.) |
| T14-MA-B | **13** | `Material-Rückgabe fällig — FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen.` (34 Min.) |
| T14-MA-C | **7** | `Material-Rückgabe fällig — FINALTEST Funkgerät · 1 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen.` (20 Min.) |

### ② LA CAUSE — FAMILLE (iii), LE DÉCLENCHEUR MANQUANT CÔTÉ SORTIE

La sentinelle savait **entrer** : tant que le fait dure, elle réémet le même id
déterministe et `sende` remplace. Elle ne savait pas **sortir** : le jour où le
fait cesse, elle n'émet plus rien — donc plus personne ne parle de l'ancien
message. Pire, `if (!notifs.length …) return` faisait sortir l'effet **avant
tout**, précisément dans le seul cas où il y avait quelque chose à retirer ; et
le cache de signature partait de `""`, donc au premier tour d'une page où plus
rien n'est dû, la signature vide *égalait déjà* le cache.

### ③ LA DÉCISION (autonome) — LA RELANCE VIT TANT QUE LA RÈGLE LA RÉÉMETTRAIT

La file demandait de trancher : caduque quand la position n'a plus rien dehors,
ou dès qu'elle cesse d'être `überfällig` ? **MOTIF** : le message affirme DEUX
faits (« Einsatz beendet » ET « Material noch draußen ») ; aucune des deux
branches seule ne suffit. Le SOLL est donc **ce que le producteur émettrait
maintenant** — une seule autorité décide de l'émission ET de la survie. Cela
couvre les deux branches, plus le porteur qui a rendu SA part quand un autre
garde la sienne, plus le « tout est en Prüfung », plus l'ancien id global
`…:ma` d'avant le `n°265`.

### ④ LE BALAYAGE DE FAMILLE — ELLES ÉTAIENT QUATRE

Le motif structurel « une sentinelle qui sait entrer et pas sortir » a été
cherché, pas seulement le fichier. **Quatre** Wächter le portaient :

| sentinelle | ce qui restait dit alors que c'était réglé |
|---|---|
| `MaterialWaechter` | le matériel rentré, la relance reste (**mesuré**) |
| `KraftstoffWaechter` | le Tankbeleg enfin téléversé, la mahnung reste ; et l'étage 14 j s'AJOUTE au 3 j / 7 j au lieu de les remplacer |
| `FuhrparkWaechter` | la TÜV repoussée (ou le véhicule `stillgelegt`), « TÜV ist ABGELAUFEN » reste |
| `AbwesenheitWaechter` | l'AU enfin fournie, « AU fehlt » reste chez le MA **et** chez la Verwaltung |

Le geste de sortie vit désormais en **UN seul endroit**
(`notificationsRepository.raeumeAuf`), pas en quatre copies : quatre copies
auraient divergé, et c'est cette divergence-là qui laisse une cloche mentir.

### ⑤ LE GARDE QUI COMPTE AUTANT QUE LA RÈGLE

Une source **pas encore chargée** ressemble trait pour trait à un problème
résolu : `offeneRueckgaben([], …)` rend `[]` exactement comme « tout est
rentré ». Sans garde, le premier render d'une page effacerait **toutes** les
relances en cours. Chaque sentinelle refuse donc de balayer tant que sa source
n'est pas là (`mat.laedt`, inventaire vide, **personnel vide** — il sert de
repli d'identification pour les remises anciennes sans `empfaengerId`).

### ⑥ VERDICT À L'ÉCRAN, SUR LE CHUNK NEUF `index-BnEeSyBk.js`

Rien à cliquer : la sentinelle travaille au chargement du shell Dispo.

* **Disposition — badge `78` → `77`.** Sous le filtre `Alle` : **0** occurrence
  de `Material-Rückgabe fällig`, **0** de `Material noch draußen`, **0** de
  `FINALTEST Funkgerät`. Les voisines sont intactes : `3× Material-Übergabe
  abgelehnt`, `2× Mindestbestand unterschritten`, `4× Material geplant`,
  `LN 2× abgelehnt — Eskalation`, `ZU ERLEDIGEN 40`.
* **T14-MA-B — badge `13` → `12`.** Sous `Alle` : **0** relance, **0**
  `FINALTEST Funkgerät` — et **`Material übernommen` est TOUJOURS LÀ (1)** : le
  balayage n'a pris que ce qu'il avait écrit.
* **T14-MA-C — NON RE-MESURÉ CE TICK-LÀ** : le serveur Playwright s'est figé
  juste avant (trois timeouts sur trois outils différents, drapeau
  `BROWSER-WEDGED` posé). Voir ⑦ : mesuré au tick suivant.

**VERDICT INTERMÉDIAIRE : `PASS-PARTIEL`** — deux destinataires sur trois.

### ⑦ LA TROISIÈME CLOCHE — T14-MA-C, MESURÉE LE 19.08 04:36

**Même bundle `index-BnEeSyBk.js`**, relu au `script[src]` AVANT le premier
geste (`/assets/index-BnEeSyBk.js`, seul script de la page) : la preuve porte
donc sur le sol déployé du `n°266`, pas sur un chargement d'après.
Chemin : session retrouvée sur disque (aucun re-login) → profil
**Administrator** → `MITARBEITER-ANSICHT ▸ T14-MA-C` → cloche.

*Le clic sur l'entrée de barre latérale était intercepté par l'en-tête de
groupe `MITARBEITER-ANSICHT` (sticky), et le « scroll into view » de l'outil
défaisait chaque repositionnement. Activation par **le clavier** sur le vrai
contrôle (`focus()` vérifié — `document.activeElement === el` — puis `Enter`).
Artefact d'outil, pas défaut d'application : consigné comme tel.*

* **Badge `7` → `6`** — lu à l'attribut, pas à l'œil :
  `button.nbell[aria-label="Benachrichtigungen (6)"]`, et `ZU ERLEDIGEN 6`
  dans le panneau.
* **Filtre `Alle`** sélectionné (`role=tab`, `aria-selected=true` vérifié sur
  l'onglet `Alle`, les trois autres non sélectionnés), **et groupes dépliés**
  par `einzeln zeigen` — la LEÇON « déplier avant de compter » : les six sont
  lus un par un, pas résumés par leurs en-têtes de groupe.
* **0× `Material-Rückgabe fällig`**, **0× `noch draußen`**, **0×
  `T10-BAU-CONFIRM` dans une relance**. La relance `· 1 ·` du `n°265` — celle
  qui était là à 01:42 — **est partie**.
* Les six qui restent, dans l'ordre de l'écran :
  `Material übernommen` (56 Min.) · `Material übernommen` (1 Std.) ·
  `Neue Schicht zugewiesen — T18-BAU-KRANK` (2 Tg.) ·
  `Neue Schicht zugewiesen — T18-BAU-NACH-KRANK` (5 Tg.) ·
  `Schicht als NICHT durchgeführt erfasst — 06.08.26 · T14-BAU-PRAESENZ`
  (5 Tg.) · `Neue Schicht zugewiesen — T14-BAU-PRAESENZ` (5 Tg.).
  **2 + 3 + 1 = 6 = le badge.**
* **Console niveau `error` : 0** (1 message en tout sur la fenêtre, aucun
  d'erreur ni d'avertissement).
* **Réseau : 772 requêtes REST/Supabase, TOUTES en `[200]`** — zéro 4xx, zéro
  5xx sur `/rest/v1/`.

**VERDICT : `PASS-JOUE` — les TROIS destinataires sont prouvés à l'écran.**
Dispo `78 → 77`, T14-MA-B `13 → 12`, T14-MA-C `7 → 6`. La ligne `P2` de la
file (l. 91) est `CLOSED`.

### ⑧ CE QUE LA TROISIÈME CLOCHE A MONTRÉ EN PLUS — LE BALAYAGE S'ARRÊTAIT UNE PORTE TROP TÔT

Le tick précédent avait noté, pour T14-MA-B, que `Material übernommen` restait
en place et y avait vu la preuve que **« le balayage n'a pris que ce qu'il a
écrit »**. Vrai sur le geste. **Faux sur le fond** — et c'est l'écran de
T14-MA-C qui le dit, en confrontant sa cloche à son propre module Material :

| ce que dit la cloche | ce que dit `📦 MEIN MATERIAL` du même homme |
|---|---|
| `2× Material übernommen — FINALTEST Funkgerät · 1 Stück · T10-BAU-CONFIRM — **bitte Rückgabe im Blick behalten.**`, comptés dans `ZU ERLEDIGEN` | `0 offene Positionen` · `0 Teile bei dir` · `0 Baustellen` · `0 in Prüfung` · **`NOCH BEI MIR (0)`** · « ✓ **Alles zurückgegeben** — Du hast aktuell kein Lager-Material bei dir. » |

Et son `MEIN VERLAUF (4)` nomme la raison, ligne par ligne :

| heure | ligne lue à l'écran |
|---|---|
| 19.08 **03:25** | ➡ `FINALTEST Funkgerät · mitgenommen · T10-BAU-CONFIRM` — **⊘ storniert** · 1 |
| 19.08 **03:27** | ↩ `Ausgabe storniert · T10-BAU-CONFIRM` · 1 |
| 19.08 **03:39** | ➡ `FINALTEST Funkgerät · mitgenommen · T10-BAU-CONFIRM` — **⊘ storniert** · 1 |
| 19.08 **03:41** | ↩ `Ausgabe storniert · T10-BAU-CONFIRM` · 1 |

Les **deux** remises qui ont produit les deux `Material übernommen` ont été
**annulées** — 2 minutes après chacune. L'homme porte **0**. Sa cloche lui
demande toujours, **deux fois**, de « garder la restitution à l'œil ».

**C'est la MÊME famille (iii), une porte plus loin.** Le `n°266` a donné la
sortie aux **sentinelles** (`MaterialWaechter`, `Kraftstoff`, `Fuhrpark`,
`Abwesenheit`) — celles qui réémettent tant que le fait dure. `Material
übernommen` n'est pas émis par une sentinelle mais par
`materialRepository.bewegungBuchen`, **au moment du geste** : personne ne
repasse jamais devant lui. Le balayage du `n°266` ne pouvait donc pas
l'atteindre, et le motif « sait entrer, ne sait pas sortir » y survit intact.

Le geste qui l'annule existe pourtant et est nommé à l'écran
(`Ausgabe storniert`) : **le déclencheur manque, pas la règle.**

**Portée à établir au tick du correctif** : le `Storno` (mesuré ici) *et* la
restitution normale — T14-MA-B a rendu son matériel et gardait lui aussi son
`Material übernommen` (relevé durable du tick précédent, à re-mesurer). Idem
côté Disposition, qui reçoit ses propres avis de remise.
**Ce n'est pas une régression du `n°266`** : les deux remises sont de **03:25 et
03:39**, donc **après** le déploiement de **02:14** — écrites par le sol déjà
corrigé. C'est la confirmation directe que le producteur d'événement n'a jamais
été dans le périmètre du balayage, et non qu'il en serait sorti.

**Origine des deux avis** : gestes de contre-épreuve de la campagne — leurs
motifs sont lisibles à l'écran (`P-n265 Gegenprobe Traeger 2`,
`P-n265 Kampagnenkontrolle beendet — Sol wird zurueckgegeben`). Un aller-retour
remise → Storno joué par une vraie Disposition laisserait exactement la même
fausse tâche : le défaut ne tient pas au caractère P-*. Les deux avis sont
**aussi** du résidu de campagne à nettoyer, et le correctif les emportera.

→ Consigné en file `P2` (RETEST-QUEUE) : « `Material übernommen` survit au
Storno de sa propre Ausgabe ». **Non nommé `n°267` tant qu'il n'est pas
tranché et corrigé** — la file d'abord, comme la ligne 91 l'a été pour le
`n°266`.

---

# ⑨ RETEST `P1` (l. 93) — SENTINELLE ① `KraftstoffWaechter` : LA SORTIE DU TANKBELEG

19.08, 04:57 → 05:06. Chunk `index-BnEeSyBk.js`, relu au `script[src]` **avant
le premier geste** — même sol que le déploiement du `n°266`. Profil
**Administrator**, plus la MITARBEITER-ANSICHT de `T4-MA-STORNO` (`74mhuf0`).
**Aucun code touché** : mesure seule.

## LE FAIT MANQUAIT — ET LE DIRE EST LA MOITIÉ DU TRAVAIL

Le balayage de famille du `n°266` avait trouvé le même motif structurel — « elle
sait entrer, pas sortir » — dans **quatre** Wächter, et corrigé les quatre d'un
même geste (`raeumeAuf`). Une seule avait rencontré l'écran. Pour jouer la
première des trois autres, il fallait une Anfrage dont le Beleg manque depuis au
moins trois jours. **Il n'y en avait plus.** La seule candidate en production
(`3bc1df9c`, 6,98 €, versée le 14.08) porte un `Belegverlust` enregistré le
18.08 à 08:22 : `belegFehlt()` répond `false`, la relance est éteinte **par la
règle §4.3** — « Keine Erinnerung mehr » — et c'est exact. Aucun autre justificatif
n'était en retard.

Une règle sans fait à juger ne se prouve pas. D'où le **semis `P-N266K`** : deux
Anfragen `angenommen` sur `T4-MA-STORNO`, transaktions datées de cinq jours,
Belege `fehlt`, **5,00 €** et **4,00 €**. La seconde existe pour une raison
précise — c'est la **contre-épreuve** : même préfixe `ks-beleg-mahnung:`, même
typ `tankbeleg_mahnung`, elle doit survivre au ménage déclenché par la première.
Un ménage qui balaie sa propre famille serait un défaut pire que celui qu'il
corrige. (Écriture par `window.storage.set`, le pont de la page — jamais par un
`import('/src/…')` console, qui ouvrirait une seconde instance.)

## L'ENTRÉE, AUX DEUX BOUTS

**Amont, Leitstand ▸ Belege & Konten** : `FREIGEGEBEN — BELEG FEHLT (1)` devient
**(3)**, les deux cartes du semis portant `🧾 BELEG FEHLT SEIT 5 TAGEN` — la
règle a bien lu l'âge — et l'en-tête lève son bandeau
`🚨 2 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt: T4-MA-STORNO, T4-MA-STORNO`.
La carte sous `Belegverlust`, elle, reste sans puce : la chasse close le reste.

**Aval, la cloche du Mitarbeiter** : `aria-label="Benachrichtigungen (37)"` →
**39**, et la section `INFOS` porte **2×**
« Tankbeleg fehlt noch — Bitte lade den Beleg deiner letzten Tankfüllung hoch.
**(5 Tage offen)** ». `ZU ERLEDIGEN` ne bouge pas (35) : l'étage 3 jours est de
priorité `normal`, il va aux INFOS. C'est cohérent, et ça se lit.

## LA SORTIE, PAR LE CHEMIN DE L'APP

`Öffnen` sur la notification — son `ziel {tab:"antr", bereich:"kraftstoff"}`
ouvre bien `⛽ Meine Anfragen` (la cible n'est pas morte) → `📷 Beleg oder PDF
hinzufügen` (`P-N266K-tankbeleg.pdf`, l'OCR lit `🔍 Erkannt: 5,00 €`) →
`Betrag 5.00` → Baustelle `T12-A` déjà cochée → `Beleg senden`. Rechargement
complet, le shell Dispo remonte la sentinelle.

**`INFOS` = 1× « Tankbeleg fehlt noch ». Cloche 37. Et la survivante est la
sœur** — `ks-beleg-mahnung:P-N266K-BELEG-2:3`, même préfixe, même typ, toujours
dans le `soll`. Le ménage retire l'obsolète ; **il ne balaie pas la famille**.
Amont d'accord : `FREIGEGEBEN — BELEG FEHLT (3) → (2)`, `BELEG ERHALTEN —
PRÜFUNG (1) → (2)`.

## L'ARITHMÉTIQUE DE LA CLOCHE, RÉCONCILIÉE PLUTÔT QU'ARRONDIE

39 puis 37, alors qu'une seule notification est partie : le compte ne tombait
pas juste au premier regard. `state:notifstatus` tranche —
`ks-beleg-mahnung:P-N266K-BELEG-2:3 → {g:"2026-08-19T02:59:45Z"}` : le `Öffnen`
que j'avais cliqué appartenait au **semis 2**, pas au 1. Donc 37 + 2 − 1 (lue)
− 1 (retirée, non lue) = **37**. Une notification retirée, pas deux. Le badge
compte les non-lues : lire n'est pas retirer, et il ne faut pas confondre les
deux quand on mesure une disparition.

## CE QUI NE DEVAIT PAS BOUGER

`MEIN KRAFTSTOFF-KONTO` du Mitarbeiter : `0,00 €` avant, `0,00 €` après. Les
quatre comptes du Leitstand identiques au centime. `verbuchtDifferenz: 0` sur
l'enregistrement, et **aucune** notification `tankbeleg_differenz` émise — le
montant justifié égale le montant versé, l'application n'invente ni dette ni
crédit. **NO-REENTRY** : un second chargement complet ne retire ni n'ajoute
rien — `state:notifv2` reste à la version **768**. Le ménage n'écrit même pas
une version quand il n'y a rien d'obsolète.

## LE CHANGEMENT INATTENDU — ET IL EST RÉEL

`bisher diesen Monat` : **15,98 € → 10,98 €** à l'arrivée du justificatif de
5,00 €. L'argent est sorti, le Beleg le confirme, et le total du mois **baisse
du montant justifié**. `LeitstandAnfragen.jsx` l. 256 ne compte que les Anfragen
restées `angenommen` : `beleg_erhalten` quitte la population, et
`kraftstoffPrognose` extrapole le mois sur ce reste. Famille (ii) — une valeur
que personne ne relit au bon endroit. **Antérieur au `n°266`, donc pas une
régression**, et **pas un euro perdu en base** : l'écriture est intacte, c'est
la lecture qui rétrécit. Consigné en file `P1`. Non traité ici : une unité
atomique, un défaut.

## NETTOYAGE, PUIS RE-MESURE DU SOL

Semis effacé (`state:fuelreq` v70 → **v71**, retour à 4/5/5 ; `state:notifv2`
v768 → **v770**, retour aux **354** entrées de départ ; `state:notifstatus`
purgé ; blob `file:6owuwvx` vidé et retiré de `state:fileindex`, 22 → 21 — la
ligne KV subsiste en coquille, `window.storage` n'efface pas une clé). Puis
l'écran, à nouveau : `6,98 € bisher diesen Monat`, `11,39 € hochgerechnet`, plus
de bandeau 🚨, `FREIGEGEBEN — BELEG FEHLT (1)`, `BELEG ERHALTEN (1)`,
`ABGESCHLOSSEN (0)`, les quatre comptes identiques, cloche de `T4-MA-STORNO`
revenue à **37** avec **zéro** ligne `Tankbeleg`. Le sol est rendu.

**Console `error` : 0** aux deux relevés. **Réseau : 448 requêtes `/rest/v1`,
toutes `[200]`** — zéro 4xx, zéro 5xx. Artefact d'outil, consigné et non compté
comme défaut : le clic de barre latérale reste intercepté par l'en-tête sticky
(`.side-grp-h`) → activation au clavier sur le vrai contrôle.

**Restent ouvertes : ② `FuhrparkWaechter` et ③ `AbwesenheitWaechter`.**

---

## RETEST `P1` (file, ligne 93) — SENTINELLE ② `FuhrparkWaechter` : LA TÜV REPOUSSÉE RETIRE SES PROPRES RELANCES

**Tick du 19.08.2026 ~05:20 · aucun code touché · chunk `index-BnEeSyBk.js`**
(relu au `script[src]` AVANT le premier geste, puis après chaque rechargement —
le même bundle d'un bout à l'autre du tick).

### ① LE FAIT EXISTAIT DÉJÀ — AUCUN SEMIS N'A ÉTÉ NÉCESSAIRE

Contrairement à la sentinelle ①, la matière était là : quatre véhicules portent
une TÜV périmée.

    DA-ERB 550 · Honda                      01.02.26   199 jours de retard
    DA-AB 4100 · Mercedes-Benz              01.03.26   171 jours
    DA-AB 2070 · WV                         22.07.26    28 jours
    FINALTEST-FZ-02 · FINALTEST TÜV heute   09.08.26    10 jours   ← objet de campagne

Le véhicule modifié est **`FINALTEST-FZ-02`**, un objet de campagne — pas une
donnée d'exploitation. Les trois autres sont réels et n'ont **pas été touchés** :
ils servent de témoins vivants.

**Pourquoi trois messages par véhicule et non un.** `tuevMeldungStufen` filtre
`TUEV_STUFEN = [60, 30, 7]` sur `tage <= s`. Une TÜV **périmée** (`tage < 0`)
franchit donc les trois étages à la fois, et chaque étage part à deux adresses
(`dispo:fuhrpark`, `dispo:chefin`). D'où **3 × 2 = 6 messages par véhicule
périmé**, et 12 par destinataire pour quatre véhicules. Le compte de la cloche
n'est pas un hasard : il se dérive de la règle.

### ② ENTRÉE — MESURÉE AUX DEUX BOUTS, PAS À UN SEUL

    dispo:fuhrpark   cloche 12
                     ZU ERLEDIGEN : 4× « TÜV läuft JETZT ab »  (étage 7, kritisch)
                       FINALTEST-FZ-02 · FINALTEST TÜV heute — TÜV ist ABGELAUFEN (2026-08-09).
                       DA-AB 2070 · WV — TÜV ist ABGELAUFEN (2026-07-22).
                       DA-AB 4100 · Mercedes-Benz — TÜV ist ABGELAUFEN (2026-03-01).
                       DA-ERB 550 · Honda — TÜV ist ABGELAUFEN (2026-02-01).
                     INFOS : 8× « TÜV-Termin planen »  (étages 60 et 30, 2 par véhicule)

    dispo:chefin     cloche 29 (tous types) — dont les 12 mêmes messages TÜV :
                     groupe replié « 4× TÜV läuft JETZT ab », déplié par
                     `einzeln zeigen` → les 4 véhicules nommés un par un ;
                     8 INFOS « TÜV-Termin planen »
                     KPI du cockpit : « ⚠ TÜV fällig: 4 »

    écran TÜV & Wartung : « TÜV FÄLLIG / DEMNÄCHST (4) »

⚠ **Piège de lecture consigné** : le panneau s'ouvre sur le filtre **`Woche`** et
affichait « Keine Benachrichtigungen » alors que le badge disait 12 — les
messages datent du 08.08/10.08. Il faut l'onglet **`Alle`**. Un worker pressé
aurait écrit « la cloche est vide » et inventé un défaut.

### ③ SORTIE — PAR LE CHEMIN DE L'APPLICATION, ET ELLE EST IMMÉDIATE

Geste : `Fuhrpark ▸ Fahrzeugliste ▸ FINALTEST-FZ-02 ▸ ✎ Bearbeiten ▸
TÜV bis : 2026-08-09 → 2027-06-30 ▸ Speichern`.
La valeur est relue dans `input[type=date].value` **avant** et **après** la
saisie (`2026-08-09`, puis `2027-06-30`) — jamais dans l'`innerText`.

**Sans aucun rechargement**, la dépendance `[fp.fahrzeuge]` de l'effet change,
le `soll` du véhicule devient vide, et `raeumeAuf` retire ses trois étages :

    dispo:fuhrpark   12 → 9     dispo:chefin   29 → 26     KPI  4 → 3
    TÜV FÄLLIG / DEMNÄCHST      (4) → (3)
    ligne du véhicule           30.06.27 · ✓ IN ORDNUNG

−3 **de chaque côté** : les deux destinataires tombent ensemble, ce qui est
précisément ce que le `n°266` promettait et que le code déployé n'avait pas
encore prouvé à l'écran.

### ④ CONTRE-ÉPREUVE DE FAMILLE — LE MÉNAGE NE BALAIE PAS SES VOISINS

Mesure restreinte au **panneau de notifications** (et non au corps de page, où
le nom du véhicule figure encore dans la liste — l'erreur était facile) :

    FINALTEST-FZ-02 dans le panneau  : 0 occurrence
    messages TÜV restants            : 9
      DA-AB 2070   : 3      DA-AB 4100 : 3      DA-ERB 550 : 3

Trois messages **par** véhicule survivant, exactement comme avant. Or ces neuf
messages portent le **même préfixe `fz-tuev:`** et le **même typ `fz_tuev`** que
les trois retirés. Le balayage discrimine donc bien par `sollIds`, et non par
préfixe seul — c'est la garde qui empêche une sentinelle d'effacer toute sa
propre famille en voulant retirer un membre.

### ⑤ DURABILITÉ ET NO-REENTRY

Deux rechargements complets successifs (`https://josan-cockpit.de/`, chunk relu
identique) :

    1er rechargement  → cloche 9      (le retrait a survécu au store, il n'était pas
                                       qu'un état de cache React)
    2e rechargement   → cloche 9      (rien retiré de plus, rien ré-émis)

Le `gesendet` de session repart pourtant **vide** à chaque montage : le
composant réémet donc son lot complet, et le résultat reste stable. C'est le
sens de la clé déterministe (`sende` remplace) **et** du `soll` (le véhicule
réparé n'y figure plus).

### ⑥ A → B → A′ : LE SOL EST RENDU AU MESSAGE PRÈS

`TÜV bis` remis à **`2026-08-09`** par le même chemin :

    dispo:fuhrpark   9 → 12     dispo:chefin   26 → 29     KPI  3 → 4
    panneau chefin   groupe « 4× TÜV läuft JETZT ab » + 8 « TÜV-Termin planen »
    panneau fuhrpark 12 messages, 3 par véhicule × 4
    ligne du véhicule  TÜV 09.08.26 · ABGELAUFEN

Deux résultats en un : le sol est rendu **exactement** (aucun message perdu, aucun
en trop), et l'ENTRÉE est prouvée une **seconde** fois — déclenchée cette fois par
le changement lui-même, pas par un premier chargement.

### ⑦ CE QUI N'EST PAS PROUVÉ À L'ÉCRAN, ET POURQUOI

La garde **stricte** du préfixe — un message de typ `fz_tuev` portant un id
**non déterministe** (envoi manuel, seed, futur trigger serveur) doit survivre —
n'a **aucun chemin d'application** : rien dans le produit n'écrit un `fz_tuev` à
la main. Elle reste couverte par le banc `n266` ⑦, qui l'éprouve sur
`hinfaelligeMeldungIds`, l'autorité **unique** appelée par les quatre Wächter.
Ce qui a été prouvé ici est le cas voisin et plus dangereux : des **frères sous
le même préfixe et le même typ** survivent au ménage de l'un d'eux.

### ⑧ VERDICTS TECHNIQUES

Aucun code touché : ni lint, ni banc, ni build, ni déploiement — la mesure seule.
Console niveau `error` : **0** (relevé `all`, sur toute la session du tick).
Réseau : **1 242 requêtes `/rest/v1`, toutes `[200]`** — zéro 4xx, zéro 5xx.
Captures (dossier local, hors dépôt) : `n266-w2-A1`, `A2`, `B1`, `B2`, `C1`, `C2`
et le relevé `n266-w2-reseau.txt`.

**VERDICT : `PASS-JOUE`.** La sentinelle ② sait entrer **et** sortir, aux deux
destinataires, sans emporter sa famille, et sans dériver au second passage.

---

## RETEST `P1` (file, ligne 93) — sentinelle ③ `AbwesenheitWaechter` : l'AU fournie retire ses relances, au Mitarbeiter **et** à chaque rôle escaladé

Tick du 19.08.2026, 05:47–06:02. Chunk `index-BnEeSyBk.js`, relu au `script[src]`
**avant le premier geste** et après chaque rechargement. Profils `Administrator`
(sélecteur de profils) + `Verwaltung` + `Lohnbuchhaltung` + `MITARBEITER-ANSICHT
▸ T4-MA-STORNO`. **Aucun code touché** : ni lint, ni banc, ni build, ni déploiement.
Corrélation : `P-N266A-20260819-001`.

### ① LE SOL, AVANT TOUT GESTE

Écran `Abwesenheiten` : `📎 KRANKMELDUNG OHNE AU-BESCHEINIGUNG (1)` — une seule
ligne, `🤒 T14-MA-B · 25.08.26 – 27.08.26 · 0 Tage ohne AU`, **sans** puce
`ERINNERT`. C'est le cas « trop tôt » de `krankOhneAU` (`stufe = null`) : la
Verwaltung le VOIT, mais rien n'est réclamé. Il est resté **témoin** d'un bout à
l'autre du tick.

Cloches : `dispo:master` **77** · `dispo:verwaltung` **22** · `dispo:lohn` **10** ·
`ma:74mhuf0` (T4-MA-STORNO) **37**. Magasin : `state:notifv2` **v772, 354 entrées,
ZÉRO id `au-fehlt:`** ; `state:antraege` **v82, 10 Anträge**, aucun `krank`
`genehmigt` sans `fileId` en retard.

### ② LE SEMIS EST PASSÉ PAR L'APPLICATION, PAS PAR LE MAGASIN

Le fait manquait. Il a été **saisi par le chemin de l'app** — `Anträge ▸ ☎
TELEFONISCH GEMELDET — ABSENZ ERFASSEN`, la porte bureau du n°103, qui vaut
`genehmigt` tout de suite quand le rôle a le droit de décider. Deux
Krankmeldungen rétrodatées sur le Mitarbeiter **de campagne** `T4-MA-STORNO`
(`74mhuf0`) — jamais un vrai salarié :

| id | von – bis | jours | rôle dans la preuve |
|---|---|---|---|
| `758vf1f` | 01.08.26 – 02.08.26 | **18** | **CIBLE** — recevra l'AU |
| `p8t34vp` | 04.08.26 – 05.08.26 | **15** | **SŒUR** — contre-épreuve, doit survivre |

Les deux atteignent l'étage **14** (`AU_MAHN_STUFEN` = 3 / 7 / 14, `tage >= s`),
donc les deux escaladent. Périodes **disjointes**, aucun `Urlaub` genehmigt en
regard : `krankImUrlaubWirkung` ne s'est pas déclenché, et aucun avis parasite
n'est venu brouiller le compte.

### ③ ENTRÉE, MESURÉE AUX DEUX BOUTS ET SANS RECHARGEMENT

**AMONT (la source)** — `Abwesenheiten` : `(1) → (3)`, avec
`🤒 T4-MA-STORNO · 01.08.26 – 02.08.26 · 18 Tage ohne AU · ERINNERT · 14 TAGE`
et `… 04.08.26 – 05.08.26 · 15 Tage ohne AU · ERINNERT · 14 TAGE`.

**AVAL (les destinataires)** — la cloche `master` monte **77 → 79 → 81**, +2 à
chaque `☎ Erfassen` : c'est l'escalade des DEUX rôles, comptée à la seconde du
geste. Puis, un profil après l'autre :

| adresse | avant | après | ce qui est lu, déplié par `einzeln zeigen` |
|---|---|---|---|
| `dispo:master` | 77 | **81** | `4× AU-Bescheinigung seit zwei Wochen offen` → 4 lignes : `T4-MA-STORNO: 2026-08-01 – 2026-08-02 — 18 Tage ohne AU. Bitte klären.` **×2** et `…2026-08-04 – 2026-08-05 — 15 Tage…` **×2** (master voit les deux boîtes) |
| `dispo:verwaltung` | 22 | **24** | les 2 mêmes textes, **une fois chacun** |
| `dispo:lohn` | 10 | **12** | les 2 mêmes textes, **une fois chacun** |
| `ma:74mhuf0` | 37 | **39** | `Bitte umgehend nachreichen oder mit der Verwaltung klären. (2026-08-01 – 2026-08-02 · 18 Tage)` et son homologue `(2026-08-04 – 2026-08-05 · 15 Tage)` |

Le magasin confirme les **6** ids déterministes **portant le rôle** —
`au-fehlt:758vf1f:14` → `ma:74mhuf0`, `…:14:verwaltung` → `dispo:verwaltung`,
`…:14:lohn` → `dispo:lohn`, et les trois mêmes pour `p8t34vp`. `state:notifv2`
**v772 → v774**, **354 → 360**. Un rechargement complet ne change rien : cloche
**81**, aucun doublon — la sentinelle n'écrit qu'une fois ce que la règle dit.

### ④ SORTIE PAR LE CHEMIN DE L'APP

`Abwesenheiten ▸ ligne 01.08.26 – 02.08.26 ▸ 📎 AU nachreichen` (la porte du
n°213) ▸ `P-N266A-au-bescheinigung.pdf`. **Sans rechargement** : la section passe
`(3) → (2)` et la cloche `master` **81 → 79**. Le magasin : `state:notifv2`
**v775, 357 entrées**, et il ne reste QUE `au-fehlt:p8t34vp:14`,
`…:14:verwaltung`, `…:14:lohn`. L'Antrag `758vf1f` porte désormais
`fileId g7rt4y6` · `fname P-N266A-au-bescheinigung.pdf` ·
`auNachgereicht { am 2026-08-19T03:54:35Z, von Administrator }`.

### ⑤ LE RETRAIT COUVRE LES TROIS DESTINATAIRES — VÉRIFIÉS UN PAR UN, À L'ÉCRAN

C'était l'enjeu exact de cette ligne : l'id porte le rôle, donc un ménage qui
n'oublierait qu'une adresse serait invisible au magasin comme au banc.

| adresse | avant | après | reste à l'écran |
|---|---|---|---|
| `dispo:master` | 81 | **79** | 2 lignes AU, **toutes deux** `2026-08-04 – 2026-08-05 — 15 Tage` ; **0** ligne AU pour `01.08 – 02.08` |
| `dispo:verwaltung` | 24 | **23** | **une** entrée AU, dépliée : `T4-MA-STORNO: 2026-08-04 – 2026-08-05 — 15 Tage ohne AU. Bitte klären.` |
| `dispo:lohn` | 12 | **11** | la même, une fois |
| `ma:74mhuf0` | 39 | **38** | `2026-08-01 – 2026-08-02` = **0** occurrence dans le panneau ; `2026-08-04 – 2026-08-05` = **1** |

⚠ Piège de lecture consigné : dans le panneau `master`, `2026-08-01` apparaît
encore **deux** fois — ce sont deux avis `Unterkunft zugeordnet:
FINALTEST-BAU-VERIF · 2 Mitarbeiter geplant, 2026-08-01 → offen.`, sans rapport
avec l'AU. Compter les dates sans regarder la ligne qui les porte aurait fabriqué
un défaut.

### ⑥ CONTRE-ÉPREUVE DE FAMILLE

La sœur `p8t34vp` porte **le même préfixe** `au-fehlt:`, **le même typ**
`au_fehlt`, **le même étage** `14`, **le même Mitarbeiter**, et elle survit aux
**trois** adresses. Le ménage retire l'obsolète ; il ne balaie pas la famille.

### ⑦ NO-REENTRY, ET UNE SECONDE PORTE DE SORTIE

Deux rechargements complets successifs : cloche **79** puis **79**,
`state:notifv2` figée à **v775**, 357 entrées, exactement les 3 ids de la sœur —
alors que le cache de session `gesendet` repart vide à chaque montage.

Puis, en effaçant le semis (les deux Anträge retirés de `state:antraege`, v85 →
v86), la sentinelle retire **d'elle-même** les 3 relances de la sœur : l'Antrag
n'est plus dans le `soll`, donc `raeumeAuf` le déclare caduc. `state:notifv2`
**v776, 354 entrées = le compte de départ**, **0** id `au-fehlt:`, cloche **77**.
La SORTIE a donc **deux** déclencheurs prouvés à l'écran : la pièce arrive, ou le
dossier disparaît.

### ⑧ ARGENT

`Lohn-Monat ▸ LOHN-GRUNDLAGE AUGUST 2026` : `T4-MA-STORNO · 1 · 4:00 · 88,00 € ·
– · 88,00 €` et `Summe 3 · 19:00 · 88,00 € · – · 88,00 €` — **identiques** au
relevé du 18.08 (avant le semis), **avec** le semis en place, et **après** le
ménage. Deux Krankmeldungen genehmigt rétrodatées, une AU déposée, un semis
effacé : **pas un centime**. Invariant MONEY tenu.

### ⑨ CE QUI N'EST PAS PROUVÉ À L'ÉCRAN, ET POURQUOI

Comme pour ① et ②, la garde **stricte** du préfixe — un message de typ `au_fehlt`
portant un id **non déterministe** doit survivre — n'a **aucun chemin
d'application** : rien dans le produit n'écrit un `au_fehlt` à la main. Elle
reste couverte par le banc `n266` ⑦ sur `hinfaelligeMeldungIds`, l'autorité
**unique** appelée par les quatre Wächter. Ce qui a été prouvé ici est le cas
voisin et plus dangereux : des **frères sous le même préfixe et le même typ**,
adressés à **trois boîtes différentes**, survivent au ménage de l'un d'eux.

### ⑩ SOL RENDU, ET VERDICTS TECHNIQUES

`KRANKMELDUNG OHNE AU-BESCHEINIGUNG (1)` = `T14-MA-B · 25.08.26 – 27.08.26 ·
0 Tage ohne AU` sans puce ; `KRANK (BESTÄTIGT) (2)` = `T14-MA-C 17–21.08` +
`T14-MA-B 25–27.08` ; `URLAUB (GENEHMIGT) (2)` inchangé ; cloches **77 / 22 / 10
/ 37** ; `state:notifv2` **354**. Blob de l'AU vidé et retiré de
`state:fileindex` (22 → 21).

Console niveau `error` : **0** (relevé `all`, toute la session du tick).
Réseau : **202 requêtes `/rest/v1`, toutes `[200]`** sur le dernier chargement
complet — zéro 4xx, zéro 5xx. Captures (dossier local, hors dépôt) :
`n266c-e1-master-4-au.png`, `n266c-e2-ma-cloche-39.png`,
`n266c-s1-abwesenheiten-3-vers-2.png`, `n266c-s2-ma-cloche-38-soeur-survit.png`.

**VERDICT : `PASS-JOUE`.** La sentinelle ③ sait entrer **et** sortir, au
Mitarbeiter et à **chacun** des rôles de `AU_ESKALATION_EMPFAENGER`, sans
emporter sa famille, et sans dériver au second passage. **La ligne `P1` l.93 est
close : les quatre Wächter du balayage du n°266 ont désormais leur preuve
écran** (① Kraftstoff, ② Fuhrpark, ③ Abwesenheit ; ⓪ Material fermée au n°266).

---

## RETEST `P1` l.94 — n°267 : LE MOIS MAIGRISSAIT QUAND LES JUSTIFICATIFS RENTRAIENT

**Unité** : file RETEST, ligne `P1` l.94 — « l'argent du carburant du mois DIMINUE quand
le justificatif arrive ». **Chunk mesuré** : `index-BnEeSyBk.js` pour l'état A,
`index-L0XS2Cyp.js` (Version ID `70ef0d5a-d702-4d81-8dea-23f81ca7458d`) pour l'état B,
relu au `script[src]` AVANT le premier geste dans les deux cas. **Profils** :
Administrator → sélecteur → `Kraftstoff`, puis retour `Administrator` pour la paie.

### ① LE FAIT ÉTAIT DÉJÀ LÀ — aucun semis n'a été nécessaire

Le panneau §4.3 était à l'écran dès le boot, sans un geste : **`6,98 € bisher diesen
Monat`**, **`11,39 € hochgerechnet auf den Monat`**, **`imp-da-ab-1100 · teuerstes
Fahrzeug · 6,98 €`**.

La file de ce même écran montrait **quatre** Anfragen, toutes nées en août 2026 —
relevées à l'écran, puis recoupées au magasin (`state:fuelreq`, **version 71**) :

| Mitarbeiter | statut | créée | Vorschlag | **Freigegeben** | véhicule |
|---|---|---|---|---|---|
| `74mhuf0` | `ABGELEHNT` | 14.08 | 6,98 € | — | `imp-da-ab-1100` |
| `74mhuf0` | `ANGENOMMEN` | 14.08 | 6,98 € | **6,98 €** | `imp-da-ab-1100` |
| `3r9br6e` | `BELEG ERHALTEN` | 18.08 | 8,62 € | **7,00 €** | `imp-da-ab-1100` |
| `3r9br6e` | `ABGELEHNT` | 18.08 | 5,76 € | — | `imp-da-ab-3900` |

**Les 7,00 € du 18.08 n'étaient nulle part.** De l'argent réellement sorti — la
transaction existe, le Mitarbeiter a reçu son virement, il a même rapporté son ticket —
et le total du mois l'ignorait. Le défaut EMPIRAIT donc avec la discipline : plus les
justificatifs rentraient, plus le carburant du mois paraissait petit.

⚠ **Piège du magasin, consigné** : `window.storage.get(clé)` rend `{value, version, da}`
et `value` est une **chaîne JSON**. La première sonde faisait `(r && r.anfragen) || []`
et rendait `[]` — un garde-fou qui aurait fait conclure « aucune Anfrage » sur une base
qui en contient quatre. C'est exactement la famille du n°? « le garde-fou qui cache le
manque » : sonder la FORME avant de lire le fond.

### ② LA RÈGLE EST VENUE DU WORTLAUT, PAS DE L'IMPLÉMENTATION

`LeitstandAnfragen.jsx` l. 256 : `sortiert.filter(a => a.status === "angenommen" && …)`.
Or `angenommen` n'est pas l'état de l'argent, c'est une **étape de file** : le dépôt du
Tankbeleg pose `beleg_erhalten`, la Prüfung pose `abgeschlossen`, et chacune faisait
sortir la dépense de la population.

**DÉCISION** : la population de la prévision est `istGenehmigt(status)` —
`angenommen · ausgezahlt · beleg_erhalten · abgeschlossen`.
**MOTIF** : Wortlaut 17.07, verbatim — « chaque afrage accepter doit avoir son tankbeleg.
chaque anfrage accepter change dynamiquement le tableau de carburant correspondant » :
le justificatif est la SUITE d'une demande acceptée, pas sa sortie. Et l'application
avait déjà nommé cette autorité, `GENEHMIGT_STATUS` (« l'argent est engagé »), que
lisent déjà `genehmigteJeSchicht`, `wocheDynamisch`, `besondereFahrten`,
`kraftstoffProBaustelle`, `pauschalKraftstoff` et les cas de remboursement. On la lit ;
on n'en écrit pas une quatrième — le S-078 avait déjà payé cette leçon.

### ③ BALAYAGE DE FAMILLE — le motif, pas le fichier

Motif cherché : *une surface qui TOTALISE de l'argent en filtrant sur un statut de
FILE*. Résultat sur tout `src/` hors tests : **une seule occurrence**, celle-ci. Les
autres totaux du module passent déjà par `istGenehmigt` (7 sites) ou par « tout sauf
`abgelehnt` » (`berichtAggregat`) ; les `status === "eingereicht"` restants sont des
compteurs de file d'attente — ils comptent la file **exprès**.

La garde vit au point de passage unique : `logic.js#genehmigteDesMonats(anfragen, monat)`,
testable, et le banc ⑦ exige qu'elle rende le **même verdict que `istGenehmigt`** sur
chaque statut connu — y compris un statut inconnu. Deux règles jumelles ne peuvent plus
diverger en silence.

### ④ ÉTAT B — MESURÉ À L'ÉCRAN, SUR LES MÊMES DONNÉES

Banc `n267` **12/12** à deux étages (rouge-avant **7/12 en échec**), lint propre, suite
complète passée, build vert, déployé, chunk relu.

| | A (`index-BnEeSyBk.js`) | B (`index-L0XS2Cyp.js`) |
|---|---|---|
| `bisher diesen Monat` | **6,98 €** | **13,98 €** |
| `hochgerechnet auf den Monat` | **11,39 €** | **22,81 €** |
| `teuerstes Fahrzeug` | `imp-da-ab-1100 · 6,98 €` | `imp-da-ab-1100 · 13,98 €` |

Le delta est **+7,00 €** : exactement le `betragFreigegeben` de l'Anfrage dont le
Tankbeleg était arrivé. L'extrapolation suit son propre calcul — `13,98 × 31 / 19 =
22,81 €` au 19ᵉ jour d'un mois de 31.

### ⑤ CONTRE-ÉPREUVE — ce qui NE doit PAS entrer

Le total n'est **pas** `26,72 €` : les deux Anfragen `ABGELEHNT` (6,98 € et 5,76 €) sont
restées dehors — une demande refusée ne coûte rien. **La file est intacte** : les mêmes
4 cartes, les mêmes statuts, les mêmes montants, les motifs de refus toujours affichés.
La tuile `mit Fahrgemeinschaft vermeidbar` reste **absente** : les deux dépenses portent
des jours différents (`20.08.26` et `15.02.27`), donc `fgPotenzial 0` — la correction
n'a pas inventé un covoiturage pour faire joli.

### ⑥ AUCUNE ÉCRITURE — la preuve la plus nette du tick

`state:fuelreq` était en **version 71** au boot et en **version 71** à la fin, avec les
quatre mêmes statuts. Le défaut n'a jamais été dans l'écriture, seulement dans la
lecture : la correction rend visible un euro qui était déjà en base, elle n'en crée pas.

### ⑦ SOL — identique au repère, aux trois surfaces

- comptes Mitarbeiter (Kraftstoff ▸ Belege & Konten) : `daniel-hebinger −28,48 €` ·
  `22zxqsj −0,59 €` · `T14-MA-B 0,00 €` · `T4-MA-STORNO 0,00 €` ;
- phases du Leitstand : `FREIGEGEBEN — BELEG FEHLT (1)` · `BELEG ERHALTEN — PRÜFUNG (1)`
  · `ABGESCHLOSSEN (0)` ;
- paie (Lohn automatique) : `Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € ·
  81,02 €` et `MONATSABSCHLUSS — August 2026 · 16 OFFEN` ; la vue legacy
  `LOHN-GRUNDLAGE AUGUST 2026` dit `Summe 3 · 19:00 · 88,00 €` (le brut, conformément au
  n°241).

**Console `error` 0** · réseau : toutes les requêtes `/rest/v1` en **`[200]`**, aucune
4xx/5xx. Aucun objet `P-*` créé, rien à nettoyer.

## RETEST `P2` l. 96 — n°268 · « l'avis du geste survivait à son fait » (19.08, chunk `index-rX2WSb4-.js`)

**VERDICT : LIGNE TOUJOURS `OPEN`.** Le défaut est nommé, corrigé, déployé et
le cas primaire est prouvé à l'écran ; le serveur du navigateur s'est figé avant
les trois mesures corroborantes. Rien n'est présenté comme joué qui ne l'a pas été.

**① LE RELEVÉ DE LA FILE ÉTAIT INCOMPLET, ET LA MESURE L'A CORRIGÉ.** La file
disait « T14-MA-B a rendu son matériel normalement et gardait son avis ». Sa vue
Mitarbeiter, ce tick, dit autre chose — `MEIN VERLAUF (4)` : `03:11 ➡ mitgenommen
⊘ storniert` · `03:27 ↩ Ausgabe storniert` · `03:39 ➡ mitgenommen ⊘ storniert` ·
`03:41 ↩ Ausgabe storniert`. **Lui aussi a été déchargé par Storno.** La question
« au seul Storno, ou aussi à la restitution normale ? » n'avait donc PAS de témoin
de restitution normale. Elle a été tranchée autrement : par le code, qui est sans
ambiguïté — **`material/repository.js` n'appelle `zurueckziehen` NULLE PART**
(relevé sur tout `src/` hors tests). L'avis ne tombe JAMAIS, à aucune des CINQ
portes de décharge (Storno, Rückgabe scannée, reprise par le Lager, transfert,
refus d'Übergabe).

**② DÉCISION, ET SON MOTIF.** L'avis « bitte Rückgabe im Blick behalten » vit
tant que l'homme porte encore quelque chose de cette position — peu importe
COMMENT il a été déchargé. MOTIF : gager la sortie sur UNE porte, c'est réécrire
le même défaut à chacune des quatre autres. La sortie est donc portée par celui
qui REPASSE devant le fait (la sentinelle `MaterialWaechter`), jamais par la
porte qui agit. Famille **(iii)**, et c'est une FORME NOUVELLE : le n°266 avait
une sentinelle qui ne savait pas conclure ; ici il n'y avait pas de sentinelle
du tout.

**③ BALAYAGE PAR LE MOTIF, PAS PAR LE FICHIER.** Motif cherché : « avis écrit
par un producteur d'ÉVÉNEMENT, formulé comme une obligation, que personne ne
relit ». Trois occurrences trouvées :
· `material_ausgegeben` — le défaut mesuré. **CORRIGÉ.**
· `material_bestand_niedrig` (« bitte nachbestellen ») — réévalué SEULEMENT à
  une `ausgabe` (`if (typ === "ausgabe")`), jamais au retour. La production
  portait « FINALTEST Funkgerät: Bestand 2, Mindestbestand 3 » pendant que la
  table disait `VERFÜGBAR 5 · MINDEST 3`. **CORRIGÉ dans le même commit.**
· `material_geplant` (« bitte Status & Bestand pflegen ») — **PAS corrigé, et
  c'est délibéré** : sa condition de clôture n'est pas lisible (« pflegen » ne
  dit pas quand c'est fait). La loi du balayage groupé l'interdit ; inventer la
  règle serait écrire une règle métier en silence. Nouvelle ligne `P2` ouverte,
  avec les trois lectures possibles et les 4 messages mesurés.
· Hors famille, et il faut le dire : `material_mitgenommen` (miroir Dispo)
  énonce un FAIT, pas une obligation. Un fait passé reste vrai.

**④ A→B À L'ÉCRAN — LE CAS PRIMAIRE.** Cloche de **T14-MA-B**, vue Mitarbeiter
ouverte depuis l'Administrator :
· AVANT (`index-L0XS2Cyp.js`) : `ZU ERLEDIGEN` **12**, groupe `2× Material
  übernommen` déplié → deux fois « FINALTEST Funkgerät · 2 Stück ·
  T10-BAU-CONFIRM — bitte Rückgabe im Blick behalten. » (3 Std.)
· APRÈS (`index-rX2WSb4-.js`) : `ZU ERLEDIGEN` **10**, groupe **absent**. Les
  huit autres groupes sont inchangés, ligne pour ligne (`2× Baustelle
  storniert`, `Kraftstoff-Anfrage abgelehnt`, `Kraftstoff freigegeben: 7,00 €`,
  `2× Vorschuss-Antrag abgelehnt`, `Dein Kollege sagt ab`, `Unterkunft
  zugewiesen`, `Schicht als NICHT durchgeführt erfasst`, `Neue Schicht
  zugewiesen`).
Delta = **−2**, exactement les deux avis qui mentaient.

**⑤ CONTRE-ÉPREUVE DU SEUIL, avec les chiffres de l'app.** `Material ▸ Bestand
& Radar` : `FINALTEST Funkgerät · GESAMT 5 · DRAUSSEN – · VERFÜGBAR 5 · MINDEST
3` et `P-TEST40-Kegel · GESAMT 10 · DRAUSSEN 6 · VERFÜGBAR 4 · MINDEST 3`. Les
deux avis retirés affirmaient bien un fait devenu faux, et **aucun article
réellement sous son seuil n'a perdu le sien**.

**⑥ TÉMOIN QUI DEVAIT SURVIVRE — ET QUI SURVIT.** `state:notifv2` **v776 → v778**,
354 → 333 messages (**−21** = 19 avis de remise + 2 avis de seuil, le compte
tombe juste). Les 19 partis sont ceux de SIX hommes qui ne portent plus rien ;
les **8 d'Alex Nguefack restent**, aux mêmes ids — il porte encore 6
`P-TEST40-Kegel` sur `T12-C`, seule ligne de `RÜCKGABEN OFFEN (1)`. C'est la loi
du balayage tenue à la lettre : un avis NON SIGNÉ (id aléatoire, d'avant le
correctif) ne peut être rattaché à aucune position, donc il ne tombe que si son
destinataire n'a plus AUCUNE obligation.

**⑦ AUCUNE ÉCRITURE MÉTIER DE TOUT LE TICK.** `state:material` **v98** au boot
comme à la fin : aucun semis, aucun geste d'Ausgabe, aucun Storno joué en
production. Le seul changement est le retrait de phrases périmées. Le défaut
était dans la SURVIE d'un message, pas dans un objet.

**⑧ BANCS.** `n268` à deux étages : **16/16** (UNIT ①–⑪ sur la clé et la règle de
sortie ; KETTE ⑫–⑯ sur les VRAIS `materialRepository` ↔ `notificationsRepository`,
dans les deux sens — la remise écrit l'avis signé dans la cloche, le Storno et la
Rückgabe l'en retirent, le voisin qui porte encore le garde, NO-REENTRY sur deux
passages). **Rouge-avant mesuré : 2/16** en retirant la seule clé du producteur
(`git stash` de `material/repository.js`) — le KETTE mord donc bien sur le
producteur, pas seulement sur la règle pure. Suite complète : **8120/8120**
(526 fichiers, `--maxWorkers=4` ; voir FLAKY pour la contention à pleine charge).
`n142` ⑧ a dû être élargi : il figeait le TEXTE SOURCE du call site, qu'un champ
neuf et légitime (`artikelId`) cassait — les trois champs qu'il prouve restent
exigés, ce qui les sépare ne l'est plus.

**⑨ CE QUI RESTE À MESURER** (le serveur MCP du navigateur s'est figé juste après
⑥ — quatre timeouts sur quatre outils différents, drapeau `BROWSER-WEDGED` posé,
le worker n'a pas tué le serveur) : la cloche de **T14-MA-C** à l'écran, la vue
d'**Alex Nguefack** comme témoin visuel, la cloche **Materialwirtschaft**
(`dispo:material`), et le balayage **console `error` = 0 / `/rest/v1` sans
4xx-5xx**. Tant que ces quatre-là ne sont pas lus, la ligne reste `OPEN` et
aucune ligne de PASS-REGISTRY n'est écrite.

---

## ⑩ LES QUATRE MESURES MANQUANTES — LUES LE 19.08 07:26–07:31 · **LA LIGNE `P2` l.96 SE FERME**

Serveur de navigateur relancé par le superviseur (drapeau `BROWSER-WEDGED`
effacé) ; onglet retrouvé sur `about:blank`, session **retrouvée sur disque, sans
aucun re-login**. Chunk **`index-rX2WSb4-.js`** lu au `script[src]` **AVANT le
premier geste** et **re-lu après le dernier** — le même bundle d'un bout à
l'autre, celui du correctif `n°268`.

**① LA CLOCHE DE `T14-MA-C` — 6 → 4, et les deux qui partent sont les bons.**
Filtre `Alle` **vérifié à `aria-selected="true"`** (piège évité : le panneau
s'ouvre sur `Woche`, qui aurait montré les mêmes 4 pour une raison qui n'est pas
celle-là), **zéro groupe replié** (`einzeln zeigen` = 0 occurrence). Badge lu à
l'attribut : `aria-label="Benachrichtigungen (4)"`, `ZU ERLEDIGEN` **4**. Les
quatre, un par un :

```
Neue Schicht zugewiesen          T18-BAU-KRANK — bitte bestätigen.            2 Tg.
Neue Schicht zugewiesen          T18-BAU-NACH-KRANK — bitte bestätigen.       5 Tg.
Schicht als NICHT durchgeführt   Deine Schicht (06.08.26) · T14-BAU-PRAESENZ  5 Tg.
Neue Schicht zugewiesen          T14-BAU-PRAESENZ — bitte bestätigen.         5 Tg.
```

**`Material übernommen` = 0 occurrence · `Rückgabe im Blick behalten` = 0.**
Repère durable (19.08 04:36, chunk `index-BnEeSyBk.js`, tick du `n°266`) : badge
**6** = `2× Material übernommen` + `3× Neue Schicht zugewiesen` + `1× Schicht als
NICHT durchgeführt erfasst`. **Delta −2**, et les quatre survivants sont les
quatre non-matériels du relevé d'alors, **ligne pour ligne**. C'est le second
homme du cas primaire : le `n°268` tient chez les deux.

**② LE TÉMOIN, VU DE SES PROPRES YEUX — ALEX NGUEFACK GARDE SES HUIT AVIS.**
`MITARBEITER-ANSICHT ▸ Alex Nguefack`, filtre `Alle` (`aria-selected="true"`),
groupe **déplié** par `einzeln zeigen`. Badge `Benachrichtigungen (12)` ·
`ZU ERLEDIGEN` **8**. Les huit `Material übernommen`, lus un par un :

```
P-TEST40-Kegel ·  1 Stück · T12-C — bitte Rückgabe im Blick behalten.   5 Std.
P-TEST40-Kegel ·  1 Stück · T12-C — …                                    9 Std.
P-TEST40-Kegel ·  1 Stück · T12-C — …                                    9 Std.
P-TEST40-Kegel ·  2 Stück · T12-C — …                                    4 Tg.
P-TEST40-Kegel · 10 Stück · T12-C — …                                    4 Tg.
P-TEST40-Kegel ·  2 Stück · T12-C — …                                    4 Tg.
P-TEST40-Kegel ·  2 Stück · T12-C — …                                    4 Tg.
P-TEST40-Kegel ·  4 Stück · T12-C — …                                    4 Tg.
```

plus `INFOS` = **4× `Material-Rückgabe akzeptiert`** (les contre-épreuves du
`n°263`). **8 + 4 = 12 = le badge** — l'arithmétique tombe juste, aucun message
n'est caché derrière un pli. Le KV du tick précédent disait « les 8 d'Alex
restent » ; **l'écran le dit maintenant aussi**. Il porte encore 6
`P-TEST40-Kegel` sur `T12-C` : le ménage retire l'obsolète, **il ne balaie pas la
famille**.

**③ LA CLOCHE `Materialwirtschaft` (`dispo:material`) — PLUS UN SEUL AVIS DE
SEUIL.** Profil ouvert par `🔀 Profil wechseln ▸ 📦 Materialwirtschaft`, filtre
`Alle` (`aria-selected="true"`), groupe déplié. Badge
`Benachrichtigungen (9)` = `ZU ERLEDIGEN` **8** + `INFOS` **1**.
**`Mindestbestand unterschritten` = 0 occurrence · `nachbestellen` = 0.** Les
huit, un par un : `3× Material-Übergabe abgelehnt`, **`4× Material geplant`**
(3× `P-TEST13-BAU` + 1× `P-TEST17-STORNO`), `1× Material-Übergabe nur teilweise
angenommen` ; `INFOS` : `1× Material-Uebergabe bestaetigt`. Les quatre `Material
geplant` **doivent** être là : c'est la 3ᵉ occurrence du motif, laissée exprès
(ligne `P2` de la file) — leur présence prouve que le balayage a pris ce qu'il
savait lire et **rien de plus**. Les `Übergabe abgelehnt / teilweise /
bestaetigt` restent aussi : ils énoncent un FAIT, pas une obligation — hors
famille, comme décidé.

**④ CONSOLE ET RÉSEAU.** `browser_console_messages` niveau `error`, **toute la
session** : **0 erreur** (1 message en tout, aucun de niveau `error`).
Réseau : **480 requêtes `/rest/v1/app_state`, toutes `[200]`** ; contre-mesure
indépendante par le Resource Timing de la page : **187 entrées `/rest/v1/`,
`responseStatus 200` pour toutes**, et **250 ressources au total, zéro ≥ 400**.

**⑤ BONUS — LA QUATRIÈME CLOCHE, celle de la Disposition, referme
l'arithmétique du seuil.** Non demandée par la file, lue au retour sur
`Administrator` : badge **77 → 75**, `ZU ERLEDIGEN` **40 → 38** (repère : ligne
`P2` l.98 du 19.08 02:14, chunk `index-BnEeSyBk.js`), filtre `Alle`, **groupe
déplié**. `Mindestbestand unterschritten` **2 → 0** · `nachbestellen` 0 ·
`Material-Rückgabe fällig` **0** (le `n°266` tient toujours) · `Material geplant`
**4** (cohérent avec ③, à l'unité près, sur une AUTRE surface). Le **−2** des
deux niveaux est **exactement** les deux avis de seuil : la 2ᵉ occurrence du
motif est close sur une surface indépendante de celle qui l'a nommée.

**⑥ LA SEULE ÉCRITURE DU TICK, NOMMÉE.** Sur 480 requêtes, **un seul verbe
d'écriture** : `[PATCH] app_state?key=eq.state:dispoprofiles&version=eq.2922 =>
[200]`. Ce n'est pas une écriture métier : `legacy/App.jsx` l. 1272-1275 est un
effet qui enregistre le `drole` courant du compte connecté — c'est la
conséquence mécanique de mon propre `Profil wechseln`. **Zéro écriture** sur
`state:notifv2`, `state:material`, `state:fuelreq` ou quoi que ce soit d'autre :
aucun `POST`, aucun `DELETE`, aucun autre `PATCH` de tout le tick.

**⑦ SOL RENDU** : profil ramené à `Administrator`, l'état d'entrée du tick.
Aucun objet `P-*` créé, aucun semis, aucun geste métier joué.

**VERDICT : `PASS-JOUE` — LA LIGNE `P2` l.96 EST `CLOSED`.** Le `n°268` est
prouvé sur **quatre cloches** (T14-MA-B au tick précédent, T14-MA-C, Alex
Nguefack en témoin, Materialwirtschaft) plus la Disposition en prime, avec la
contre-épreuve de famille lue à l'écran et l'arithmétique de chaque badge
recomptée message par message.

**CE QUI N'EST PAS PROUVÉ À L'ÉCRAN, dit sans détour** : la garde STRICTE du
préfixe (un `material_ausgegeben` portant un id NON déterministe — d'avant le
correctif — doit survivre tant que son destinataire porte encore quelque chose)
est prouvée **par les 8 avis d'Alex**, qui sont précisément de cette espèce ;
mais le cas symétrique — un id non déterministe chez un homme qui ne porte plus
rien — a **disparu du produit** avec le correctif, et aucun écran ne peut plus
le fabriquer. Il reste tenu par le banc `n268` (étage UNIT, la règle de sortie).

---

## RETEST `P2` l.98 — LA GARDE DE BUNDLE SUR `index-rX2WSb4-.js` · **CLOSED**

**19.08.2026 07:44 → 07:47 · production · Administrator · zéro code touché**

La règle de la maison posée au `n°246` : **tout déploiement livre un bundle
ENTIER**, donc un correctif d'un module oblige à relire ce que les autres
rendaient. La ligne `P2` l.98 poursuivait cette dette depuis trois bundles
successifs (`index-BnEeSyBk.js` → `index-L0XS2Cyp.js` → `index-rX2WSb4-.js`),
chaque déploiement re-ciblant la ligne avant qu'elle soit soldée. Les cinq
cloches et `Bestand & Radar` ont été relus aux deux ticks du `n°268`. **Restaient
cinq surfaces. Elles sont lues. Toutes les cinq rendent ce qu'elles rendaient.**

**LE CHUNK, AUX DEUX BOUTS.** `script[src]` = `index-rX2WSb4-.js` **avant le
premier geste** et **après le dernier** — identique, Version ID
`abc1b79d-5d55-46ab-bea6-4db9511c9823`. Aucun déploiement intercalé : la mesure
porte bien sur un seul et même produit.

**① `Material-QR ▸ Übersicht`** — onglet actif vérifié à `className="on"`, pas
au coup d'œil. KPI **`1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 6 MENGE
DRAUSSEN · 0 ÜBERFÄLLIG`** = le `1 · 1 · 6 · 0` du sol rendu du `n°265`.
**`ECHTZEIT-ÜBERSICHT — MATERIAL (29)`** — 29 lignes, à l'unité.
**`RÜCKGABEN OFFEN (1)`** = `P-TEST40-Kegel · 🚧 T12-C · 6 draußen · seit
14.08.2026 · 👤 zuletzt bei Alex Nguefack`. **Le témoin Kegel est intact** : le
ménage du `n°268` a retiré l'avis obsolète sans emporter la position réelle —
c'est la même chose vue d'un autre écran que la cloche d'Alex.

**② `Lohn` — LES DEUX PORTES DU `n°241`, OUVERTES TOUTES LES DEUX.** Le piège
d'homonymie de menu est reconsigné : deux entrées de navigation mènent à deux
écrans différents qui parlent du même mois.

* porte `Lohn-Monat` → `LOHN-GRUNDLAGE AUGUST 2026 — ALLE MITARBEITER` :
  `Summe 3 · 19:00 · 88,00 € · – · 88,00 €`, plus le panneau
  `LOHN-FREIGABE (LO) — OFFEN IM AUGUST 2026` (11 jours de chantier sans coche).
* porte `Lohn (automatisch)` → `LOHN-MONAT — AUTOMATISCH` : **`Summe 3 · 19:00 ·
  88,00 € · – · 88,00 € · −6,98 € · 81,02 €`** — au centime, colonnes `ABZÜGE` et
  `AUSZAHLUNG €` comprises. Et **`MONATSABSCHLUSS — August 2026 · 16 OFFEN`**,
  dont le 16 **se décompose à l'écran** au lieu d'être cru sur parole :
  `4 offen` (Alle Stunden bestätigt) + `6 offen` (Leistungsnachweise vollständig)
  + `6 offen` (Lohn ohne schwere Auffälligkeit) ; les quatre autres portes
  (`Ist-Zeiten`, `Tankbelege`, `Kosten-Vorschläge`, `Lohn-Klärungen`) disent
  `in Ordnung`. Le `PRÜFASSISTENT · 2026-08` annonce `⚠ 4 SCHWERE PUNKTE OFFEN`
  (T14-MA-B 2 · T4-MA-STORNO 2).

**③ `Kraftstoff`** — `ANFRAGEN — FREIGABE (0 offen)` ; **`13,98 € bisher diesen
Monat`** : **la correction du `n°267` tient sur le bundle neuf** — le mois ne
remaigrit plus quand le justificatif rentre ; `22,81 € hochgerechnet auf den
Monat` ; `imp-da-ab-1100 · teuerstes Fahrzeug · 13,98 €`. Onglet `🧾 Belege &
Konten` : les trois phases **`FREIGEGEBEN — BELEG FEHLT (1)`** ·
**`BELEG ERHALTEN — PRÜFUNG (1)`** · **`ABGESCHLOSSEN (0)`** ; et
**`MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG (4)`** = **`daniel-hebinger
−28,48 €` · `22zxqsj −0,59 €` · `T14-MA-B 0,00 €` · `T4-MA-STORNO 0,00 €`**.

**④ `Projekte & Nachträge`** — `PROJEKTE & NACHTRÄGE (8)` ; **`P-N260-PROJEKT ·
📋 P-N260 · ⚖ 1 NACHTRAG OFFEN · 2 Schichten · 15.0 h`** : le sol rendu du
`n°260` est là, avec son nachtrag ouvert. Registre : `— ohne Kunde — ·
11 Baustelle(n) · 17 Schichten`.

**⑤ `Baustellen-Postfach`** — `P-TEST17-STORNO · 20.08.26`, sélection vérifiée à
**`select.value = "17.08-23.08.26|2"`**, la propriété DOM et non l'`innerText`
(piège maison : un `innerText` ne prouve jamais l'état d'un `select`).
`OHNE LN: 1 · OHNE RE: 2` ; `Do 20.08.26 — LN ✓ · 📎 öffnen · zugeordnet von
T4-MA-STORNO · 17.08.26` — **le dossier du `n°262R` survit au bundle** ;
`Mi 19.08.26 — Storniert` ; `EREIGNISSE 1 · Storniert 19.08.26`.

**DEUX CROISEMENTS LATÉRAUX, GRATUITS, MESURÉS DANS LA FOULÉE.** Une garde de
bundle relit ; elle n'est pas obligée de recouper. Ces deux-là s'offraient :

* le bloc `KRAFTSTOFF & TANKBELEGE` du Postfach dit **`7,00 € · 54 km · 4.3 L ·
  1 TANKBELEG`** (`⛽ T14-MA-B · 7,00 € · Bahnhofstr. 5, 67346 Speyer ·
  18.08.26`) — **exactement le `Freigegeben 7,00 €`** que le Leitstand Kraftstoff
  affiche pour la même Schicht `P-TEST17-STORNO` du jeudi 20.08. Deux modules,
  un seul euro (invariant MONEY, `SINGLE_SOURCE`).
* le bloc `MATERIAL` du Postfach dit `Mi 19.08.26 · P-TEST17-MATERIAL · 3 ·
  Storniert` — **le même objet** que la ligne `📦 P-TEST17-MATERIAL · 3 ·
  P-TEST17-STORNO · NICHT IM BESTAND` de l'Echtzeit-Übersicht. Même quantité,
  même statut de fond, deux écrans (invariants MATERIAL et STATUS).

**⑥ CONSOLE ET RÉSEAU.** Console niveau `error` = **0** (1 message en tout sur
toute la session). Réseau : **872 requêtes `/rest/v1/`, toutes `[200]`, ZÉRO
4xx/5xx**. Resource Timing en contre-mesure : 250 ressources, dont 189
`/rest/v1/` toutes `200`, **zéro ≥ 400**.

**⑦ ZÉRO ÉCRITURE DE TOUT LE TICK.** Pas un seul verbe `POST`, `PATCH`, `PUT`
ou `DELETE` dans les 872 requêtes — **pas même `state:dispoprofiles`**, qui
s'était écrit au tick précédent. La différence est instructive et vaut d'être
notée : ce PATCH est l'effet de `legacy/App.jsx` l. 1272-1275 sur un **changement**
de profil en cours de session ; ici le profil a été **CHOISI à l'écran d'accueil
`Profil wählen`**, et ce premier choix n'écrit rien. Aucun objet `P-*` créé,
aucun semis, rien à nettoyer. Le sol est rendu par construction.

**VERDICT : `PASS-JOUE` — LA LIGNE `P2` l.98 EST `CLOSED`.** La dette de bundle
ouverte par le `n°266` et repoussée par deux déploiements successifs est soldée :
les onze surfaces qu'elle nommait (5 cloches + `Bestand & Radar` aux ticks du
`n°268`, puis `Material-QR ▸ Übersicht`, les **deux** portes du Lohn, `Kraftstoff`
aux deux onglets, `Projekte & Nachträge`, `Baustellen-Postfach`) ont toutes été
relues sur `index-rX2WSb4-.js`, valeurs citées, aucune divergence.

Captures : `retest-l98-A-material-qr-uebersicht-1-1-6-0-echtzeit-29.png`,
`retest-l98-B-lohn-automatisch-summe-3-19h-88-00-moins-6-98-81-02-16-offen.png`,
`retest-l98-C-kraftstoff-konten-28-48-0-59-0-00-0-00-bisher-13-98.png`,
`retest-l98-D-postfach-p-test17-storno-ln-ok-7-00-eur-54km.png`,
`retest-l98-reseau-rest.txt`.

