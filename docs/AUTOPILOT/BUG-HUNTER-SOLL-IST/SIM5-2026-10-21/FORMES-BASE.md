# S5 · les formes — relevé de base, six langues et 375 px

Ligne S5, branche `sim5/mesure-s5`, comptes `p-rolle-unterkunft` et
`p-rolle-fahrgemeinschaft` **et aucun autre**. Première tâche demandée :
relever, sur les écrans de bureau déjà accessibles avec ces deux profils, les
six langues de la maison et la largeur 375 px — ce qui se lit, ce qui déborde,
ce qui se coupe, ce qui n'est pas traduit.

## Statut : BLOCKED_ENV — aucune mesure d'écran n'a pu avoir lieu

Aucun des deux comptes n'a pu être ouvert dans cette session cloud. Vérifié
par le code même de la maison, en lecture seule, sans rien tenter de
contourner (CONSIGNES-SIM5.md §4 : « S'il est absent : arrête-toi et dis-le,
ne contourne pas ») :

- `scripts/v10/oeil/vt2609-anmeldung.mjs#kampagneCoffreVorhanden()` rend :
  `{ da: false, grund: "coffre des comptes de campagne absent
  (/root/JosanV10/rollen-konten.credential.xml, et
  JOSAN_V10_KAMPAGNE_PASSWORT non posee)" }`. Le coffre DPAPI est un objet
  Windows ; ce conteneur est Linux. La variable d'environnement
  `JOSAN_V10_KAMPAGNE_PASSWORT` (CONSIGNES-SIM5.md §4) est absente ici.
- `scripts/v10/lauf4/ecran/konten.mjs#statePfad` : aucun état de session
  Playwright préexistant pour `p-rolle-unterkunft` ni pour
  `p-rolle-fahrgemeinschaft`, quel que soit le dossier d'état résolu dans ce
  conteneur.

Ce n'est pas un défaut de Josan : c'est un blocage d'environnement de cette
session cloud (le mot de passe de campagne vit dans un coffre Windows ou une
variable d'environnement posée poste par poste, et ni l'un ni l'autre n'a été
transmis à ce conteneur). Remède : poser `JOSAN_V10_KAMPAGNE_PASSWORT` dans
les réglages de cet environnement cloud (jamais collé en clair dans une
conversation), ou déposer — hors dépôt — un état de session Playwright valide
pour ces deux comptes à l'emplacement que `stateDir()` résout dans ce
conteneur.

Aucune capture, aucun relevé de langue, aucune mesure de largeur n'a donc été
faite : rien ci-dessous n'est une observation d'écran, seulement l'inventaire
de ce qui reste à mesurer dès que le blocage est levé.

## Inventaire à mesurer (présumé depuis le code source, pas encore visité)

Composants de bureau des deux modules (source : `src/modules/<module>/components/`).
Statut d'inventaire : **présumé** — nom de fichier seulement, aucun lu comme
preuve d'écran, aucun routage confirmé.

### `p-rolle-unterkunft` — module `unterkunft`

| Écran présumé | Fichier |
|---|---|
| Bureau (coque/nav du module) | `UnterkunftBereich.jsx` |
| Vue d'ensemble | `UnterkunftUebersicht.jsx` |
| Maisons | `UnterkunftHaeuser.jsx` |
| Contrats | `UnterkunftVertraege.jsx` |
| Affectations | `UnterkunftZuordnungen.jsx` |
| Décision (signalement d'un salarié) | `UnterkunftEntscheidung.jsx` |
| Paramètres | `UnterkunftParameterEditor.jsx` |
| Garde-fou / alertes | `UnterkunftWaechter.jsx` |

### `p-rolle-fahrgemeinschaft` — module `fahrgemeinschaft`

| Écran présumé | Fichier |
|---|---|
| Bureau (coque/nav du module) | `FahrgemeinschaftBereich.jsx` |
| Propositions | `FgVorschlaege.jsx` |
| Scénarios | `FgSzenarien.jsx` |
| Problèmes | `FgProbleme.jsx` |
| Statistique | `FgStatistik.jsx` |
| Non optimisé | `FgNichtOptimiert.jsx` |
| Indicateur de Schicht (probablement un composant encastré, pas un écran autonome — à confirmer) | `FgSchichtIndikator.jsx` |

## Les six langues de la maison

Relevées dans `src/i18n.js` (`LANGS`) : `de` (Deutsch), `fr` (Français),
`en` (English), `tr` (Türkçe), `pl` (Polski), `ro` (Română). Ce sont les six
codes à essayer sur chaque écran ci-dessus une fois la mesure possible —
sélecteur de langue du profil de bureau s'il existe, sinon paramètre de
compte.

## Méthode prévue dès que débloqué

1. Pour chaque écran de la liste : charger en largeur bureau (≥ 1280 px),
   relever le texte réellement rendu (`innerText` sur l'élément utile,
   jamais un `<details>` fermé) dans les six langues, puis **remesurer après
   un changement de largeur à 375 px** (ne pas se fier à `matchMedia` qui ne
   suit pas un redimensionnement déjà en cours).
2. Noter pour chacun : ce qui se lit, ce qui déborde (texte qui sort de son
   conteneur), ce qui se coupe (ellipse, troncature), ce qui reste en
   allemand ou en clé brute (ex. `unterkunft.xxx`) faute de traduction.
   Distinguer une phrase qui porte un nombre (jamais une clé de traduction)
   d'une vraie clé manquante.
3. Capture d'écran de l'élément seul (jamais une liste qui montrerait
   quelqu'un d'autre que les cinq salariés du jeu) sous
   `RUN/evidence/<id>/`.
4. Résultats dans `RUN/ist/formes-X16.json`, au format du point 8 des
   consignes.

## Journal

- 2026-10-21 (1) : tentative de connexion aux deux comptes, blocage confirmé
  (ci-dessus), inventaire des écrans préparé depuis le code, aucune mesure
  d'écran faite.
- 2026-10-21 (2) : le mot de passe de campagne a été posé dans
  l'environnement. `p-rolle-unterkunft` s'est connecté réellement ; 60
  captures d'écran réelles (5 onglets × 6 langues × 2 largeurs) sont sous
  `RUN/evidence/unterkunft-*`. `p-rolle-fahrgemeinschaft` reste bloqué
  (compte Q13 `neu: true`, précondition de création non confirmée — voir
  `RUN/etat/S5.json`). **Session arrêtée en cours de route sur ordre de
  Wilfrid et relayée à une session jumelle** : l'analyse détaillée des 60
  captures (lisibilité, débordement, traduction par langue/largeur) et le
  remplissage réel de `RUN/ist/formes-X16.json` restent à faire. Le détail
  complet de la reprise, y compris une alerte de sécurité trouvée en cours
  de route (jeton de session écrit par défaut dans le dépôt sous Linux —
  concerne les douze sessions, pas seulement S5), est dans
  `RUN/etat/S5.json`.
