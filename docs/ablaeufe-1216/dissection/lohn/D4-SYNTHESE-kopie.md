# D4bis — synthèse transversale : autonomie, niveaux, enchaînement (16.12.2026)

Le détail est dans `D4.json`, généré, et dans `D4.md`. La présente page tranche ce qui traverse les 15 lots.
Tout ce qui est dit ici est relu dans le code cité. Aucun fichier de paie n'a été ouvert.

## 1. Chiffres

| | |
|---|---|
| fichiers lus ligne par ligne | 707 (124 128 lignes) ; paie exclue : 7 fichiers jamais ouverts |
| preuve | `node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture-d4.json $(cat docs/ablaeufe-1216/dissection/perimetre-d4.txt)` → « LECTURE INTÉGRALE PROUVÉE » |
| banc | `node docs/ablaeufe-1216/dissection/d4-rassembler.mjs --check` → exit 0. Il vérifie : 15 lots à 0 faute, chacune des 903 lignes d'écriture du grep citée, un profil par Ablauf, des verdicts d'ancien catalogue valides, et des fichiers générés à jour. |

Les gestes, Abläufe, pas et « Regler ohne Wirkung » sont comptés dans `D4.json › zaehlung`.

## 2. Qui lit vraiment un niveau d'autonomie dans le périmètre D4

Il y a trois lecteurs, et un seul agit vraiment.

1. **`src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js:27`.** Il appelle `autopilotDarf("verw", 4)`.
   - C'est la seule exécution autonome réelle de D4 : la demande d'une pièce qui arrive à échéance.
   - Elle ne tourne que dans un navigateur ouvert sur l'écran Dokumente, une fois par session.
2. **`src/lib/assistent/wissen/vollHandeln.js:143-153`.** Josan lit le niveau de la ligne du catalogue jumeau.
   - Au niveau 4 et plus, il pose quand même `wartetAufJa: true` (l.152).
   - Les niveaux 4 et 5 sont donc « Regler ohne Wirkung, gelesen ohne Wirkung ».
3. **`src/modules/autopilotPlanung/tauschAuto.js:23`.** `TAUSCH_AUTO_FREIGEGEBEN = false` est écrit en dur.
   - Le niveau « plan » est lu, mais l'inscription automatique d'un Tausch ne se fait jamais.
   - C'est encore « gelesen ohne Wirkung ».

Partout ailleurs (notifications, chat, todo, verlauf, smart, audit, statistik, zeitbefund, stammdaten, dateien, datencenter, phasec, antraege), **aucun code ne lit `autopilotDarf`, `autopilotStufe`, `zwilling_autonomie_stufe` ni `netz_motor_stufe`**.
Le réglage existe (`zwilling_selbststaendigkeit_setzen`, `supabase/migrations/20261214120200_autopilot_autonomie.sql:286` ; `zwilling_autonomie_setzen`, l.139), mais rien ne le lit.
Chaque niveau de ces pas est donc noté « Regler ohne Wirkung — nicht gelesen ».

Les pas « automatisch » tournent seuls **quel que soit** le niveau réglé. Exemples : `dokumentAblaufMelden`, l'archivage des Monatsbücher, les cloches des Wirtschafts-Alarme.
Leurs niveaux 1 à 3 sont donc « gelesen ohne Wirkung » ou « nicht gelesen » : un réglage plus bas ne les retient pas.

## 3. Où se règle un niveau, et à quelle maille

| réglage | maille | lu par du code D4 ? |
|---|---|---|
| `zwilling_selbststaendigkeit_setzen` → `autopilot_stufen_lesen` (`…120400_autopilot_lecteur.sql:28`) → `autopilotStufe/Darf` (`src/lib/autopilot/autopilot.js:55-66`) | **domaine** (verw, komm, geld, plan, terrain, ln, res, netz) | verw : 1 pas ; plan : 1 pas (coupé en dur) ; les autres : non |
| `zwilling_autonomie_setzen` (l.139) | **ligne du catalogue jumeau** (≈ geste) | Josan seulement (`vollHandeln.js:142`), et le niveau 4 attend un Ja |
| `netz_steuerung_anwenden` (échelle 0–3, `…20261201003100_netz_steuerung.sql`) / `netz_schritt_steuerung_*` | **geste du Netz / pas d'un Ablauf Netz** | non : aucun Ablauf D4 n'est un Ablauf du Netz |

Aucun réglage n'existe **par Ablauf D4**. Aucun curseur ne règle **une chaîne** d'Abläufe.

## 4. Enchaînement (g)

Quand un Ablauf D4 finit, l'Ablauf suivant **n'hérite d'aucun niveau**.
- Quand une suite existe, elle relève du niveau de son propre domaine.
- En pratique, ce domaine n'est lu par personne.
- Dans la plupart des cas, la suite n'est démarrée par rien : un humain ouvre l'écran suivant.

Le décompte des champs `kette` est dans `D4.json`. « rien ne le démarre » est de loin la réponse la plus fréquente.

Branchement proposé, sans code applicatif dans cette dissection :
- un **curseur de chaîne** porté par l'Ablauf de tête, que chaque `weiter` reprend, sauf plafond « Schutz » plus bas ;
- un lecteur unique côté serveur, `autopilot_darf(domaine, noetig)` (déjà posé, `…120400_autopilot_lecteur.sql:17`), appelé par un **cron** pour chaque événement de la table des `ereignis` de D4.json ;
- ce cron remplace les détections faites « à l'ouverture d'écran ». Les relevés les plus fréquents sont `erkennung.heute = null` ou un écran.

## 5. Plafonds « Schutz » vus dans le code

La liste complète est dans `D4.json › schutz`. Ceux que la Chefin veut transformer en réglage :
- `supabase/migrations/20261214120200_autopilot_autonomie.sql:107-123` (`zwilling_autonomie_grenze`) :
  - module lohn → 1 ;
  - ancres de paie → 2 ;
  - geld → 3 hors clé ;
  - sinon 4, et 5 seulement avec seuil stufe5.
- `…autopilot_autonomie.sql:301` : `Lohn bleibt immer Stufe 1` (22023) dans `zwilling_selbststaendigkeit_setzen`.
- `src/lib/autopilot/autopilot.js:25-31` : un domaine « lohn » ou « paie » est toujours faux.
- `src/modules/autopilotPlanung/tauschAuto.js:23` : Tausch automatique 0, en dur.
- `src/modules/datencenter/planAusfuehrung.js:45` : un Ja par étape (garde-fou 3).
- `src/modules/datencenter/domaenen.js:75` : le domaine lohn n'est jamais nachgeführt.

Proposition : une table `zwilling_schutz_plafond(art, wert, default)`.
- `zwilling_autonomie_grenze` et `selbststaendigkeit_setzen` lisent `wert` au lieu des constantes.
- Le défaut reste aujourd'hui, à l'octet : paie 1, ancres 2, geld 3.
- La Chefin seule le monte, avec Verlauf (`zwilling_regler_verlauf`).

## 6. Ancien catalogue

Les verdicts sont dans `d4-alt.json` et repris dans `D4.json › alt_katalog` et `D4.md`.
- Ids touchés par D4 : 33 ; 21 sont « ersetzt » et 11 « ausserhalb_D4 ». Pour ces 11, le code est d'abord ailleurs ; la dissection concernée tranche. D4 cite sa part.
- Un seul périmé : **`auslagen`**. Aucun code de l'app ne porte une Auslage ou une Erstattung de Mitarbeiter (`git grep -i "auslage|erstatt|spesen"` sur `src/`, paie exclue).
- Les autres ids de l'ancien catalogue ne sont touchés par aucun fichier D4 : fahrzeug*, unterkunft*, material*, kraftstoff, tagesbericht, projekte… Ils reviennent à D1, D2, D3 et D5.

## 7. Doutes tranchés par le coordinateur

- **Lots A et B.** verwaltungA/B et statistikA/B voient les mêmes gestes, l'un depuis l'écran, l'autre depuis le repository.
  L'assembleur fusionne un même id en une entrée : lieux réunis, premier lot gardé, écart en doutes.
- **Deux fichiers au nom « Lohn ».** `src/modules/stammdaten/austrittLohnGlocke.js` et `src/modules/zeitbefund/maLohnSicht.js` ne relèvent d'aucun motif exclu (lohn*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js).
  Ce sont une cloche de départ et une vue du MA, sans calcul de paie. Ils ont été lus, et leurs pas sont notés « Lohn — à disséquer après décision de la Chefin ».
- **« Entscheidung ».** Aucun pas n'est « Entscheidung » nu : chaque décision reçoit une règle automatique (acteur, données, seuil, visible, retour).
  Lexoffice n'apparaît dans D4 que comme suite hors lot (kraftstoff) : `tankbeleg` est « ausserhalb_D4 ».
