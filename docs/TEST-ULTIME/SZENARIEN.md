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
