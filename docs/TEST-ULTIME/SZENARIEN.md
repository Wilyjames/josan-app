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
