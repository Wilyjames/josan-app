# TEST-ULTIME — LEDGER A · PHASE 1 · TESTS 1..100

Campagne : docs/TEST-ULTIME-COMPLET.md (fusion 100 scénarios + profondeur).
Un verdict clos par TEST, dans l'ordre strict. Le seul verdict passant est
PASS-JOUÉ : joué en production, lu à l'écran, cité en chiffres.
Série des défauts : n<NNN> continue — au démarrage de la campagne, max = n154.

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
