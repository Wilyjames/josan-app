# MA-TELEFON

**PRÊT, lot 1 : `ae38097d9ff`** (branche `c4/app-ma-1223`, base h96 `3ad4ba9ac80`). Il remplace 5c601213adc, b115844bd9d, f37676075ce et 80fd2c74d67 : ne poser aucun de ceux-là.
**PRÊT, lot 2 : `35d546617b4`** (même branche, contient le lot 1).
**PRÊT, lot 3 : `0f9794ffafb`** (même branche, contient les lots 1 et 2). C'est le seul sha à prendre.

**Migration à poser avec l'app** : `20261223560000_ma_status_nachmelden_1223.sql` (retour : `_inverse.sql`). Elle ajoute une fonction qui reçoit « vor Ort / Feierabend » faits sans réseau, avec l'heure du geste, et une colonne. Sans elle, rien ne se perd : ces gestes attendent dans le téléphone.

| Clé (éteinte) | Allumée | Empfehlung |
|---|---|---|
| `ma:netz_stumm_1223` | Réseau annoncé mais mort : l'écran le dit après 5 s | an |
| `netz:wieder_lesen_1223` | Au retour du réseau, l'app relit ce qui a changé pendant la coupure | an |

**Lot 2**, aucune migration :
- « Keine Verbindung zum Server » restait affiché plus de 60 s au bureau, réseau revenu ; maintenant 2 s. Sans clé.
- « App installieren » dans le menu, bureau et Mitarbeiter. Clé `app:installieren_menue_1223` éteinte, Empfehlung: an.
- Fil Disposition : un message tapé pendant que le précédent part encore n'est plus effacé. Sans clé.
- Antrag déjà décidé par un autre poste : la liste se relit seule. Sans clé.
- Tests : 430, 131 puis 416 fichiers ; le dernier passage, sur 35d546617b4, 3 085 verts et 1 dépassement de temps (`tutorial-moteur-monde-chapitres`, vert avec plus de temps). Pas joué : la suite entière, l'installation sur un vrai iPhone et un vrai Android.

**Lot 3**, aucune migration :
- Deux postes changent la même chose : le second lit que c'est déjà fait, et son écran se relit seul en 3 à 4 s. Avant, il restait ancien et demandait de « neu laden », sans bouton. Clé `fix:ueberholt_neu_lesen_1223` éteinte, Empfehlung: an.
- Joué à deux postes : Wochenplan, Antrag, Leistungsnachweis, Fahrzeug. Aucune saisie perdue, aucune décision écrasée.
- Tests : 827 fichiers demandés, 756 joués, sur 79637f60b28 : 9 764 verts, 1 rouge (`k713-1215` : `modell.js` a 54 lignes au lieu de 53, déjà ainsi sur la base). Le dernier commit change seulement une phrase ; rejoués ensuite : son test (4 verts) et l'écran.

**Ce qui change sans réseau** (lot 1)
- Une saisie n'est plus refusée au retour, même sur un écran jamais ouvert avant. Trois étaient perdues : photo du LN, « Schaden melden », message à « Alle Mitarbeiter ».
- Une demande encore dans le téléphone dit « ⏳ wartet auf Netz », plus « Eingereicht ».
- R11 : l'arrivée en retard, sa note et sa cloche arrivent, avec l'heure du geste. Aucun droit changé.
- Notfall : le message rouge ne couvre plus le bouton 112.
- « Keine Verbindung » au lieu de « Admin informieren » sur un écran pas encore chargé.

| Tests | Résultat |
|---|---|
| Série 1 : 10 morceaux, sur 7525cca0952 | 3 rouges : 1 corrigé, 2 dus à la charge du banc (l'un vert seul, l'autre rouge aussi sur l'ancien code) |
| Série 2 : 970 fichiers, sur f37676075ce | 10 864 verts ; 12 rouges : 9 corrigés, 1 rouge aussi sur la base (`ueberwachung-r8`), 2 par manque de temps ou de réglage, verts rejoués |
| Série 3 : 818 fichiers demandés, 782 joués, sur ae38097d9ff | 7 523 verts, aucun rouge |
| App montée, 360 et 1440, coupures de 8 s, 2 et 5 min, ancien et nouveau côte à côte | vu |
| **Pas joué** | la suite entière sur le sha exact ; `verw-c-sondes` (demande un `dist` construit avant) ; les fichiers que la configuration écarte ; un vrai téléphone |

**À savoir avant de poser**
- `src/data/queryClient.js` change la lecture sans réseau pour toute l'app, bureau compris : chaque écran essaie la copie de l'appareil au lieu de rester vide. Au retour, ce qui vient de cette copie est relu.
- La saisie du Wochenplan pendant une coupure est chez K11 (`fix:plan_funkloch_1223`), pas ici.
- Le faux « Ein anderes Gerät war schneller », vu une fois, ne revient pas : ni avec une réponse perdue, ni avec un autre poste qui écrit pendant la coupure.
- Conflits connus avec h97 : `titel-normal-ma-1222.test.js` (garder les deux listes) et `fichenIndex.json` (lancer `node scripts/zwilling-fichen-index.mjs`).
- `App.jsx` : les morceaux ajoutés sont nommés dans `src/__tests__/ma-telefon-1223/_komplementeApp.js`. Trois sont nouveaux depuis la liste `MA_APP` de COORD4 : l'import de `netzWiederLesen`, `const abNetz=…` et `abNetz();`.

**Tests existants modifiés** : `g2-app-quelle.test.js`, `audit-schirm-rendu.test.js`, `_komplementeLesejournal.js`, `_komplemente.js`, `komplemente-1222.test.js`, `sw-ma-vorrat.test.js`, `m8-nuit-monat-zu.test.js`, `e1-maplan-gleicher-text.test.js`, `n339-die-tote-sitzung-log-weiter.test.js`, `titel-normal-ma-1222.test.js`, `ma-checkin-status-pglite.test.js`, `praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js`, `dossier-audit-1219-lot2.test.jsx`, `audit-1011-m4-beleg-nicht-in-team.test.js`, `ba10-ma-vorrat-vollstaendig.test.js`.

**Images** : `docs/plan-1217/compte4/captures/ma-telefon-1223/` (à gauche avant, à droite après). **Défauts** : `inventaire/MA-TELEFON.md`.
