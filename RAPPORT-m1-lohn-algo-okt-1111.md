# RAPPORT — M1.lohn-algo-okt (agent « synthese ») — branche `m1/lohn-algo-okt-1111`

Poste : « Avec l'algorithme Lohn de l'app, a-t-on le même résultat que les Stundenzettel Excel ? » — rejeu de tous les
Stundenzettel (octobre d'abord, puis tous les mois) contre l'app ; poser l'algorithme « excellent » ; l'implanter.
Base : `origin/coord/train-ecrans-5` @59df7dbdb8. Périmètre d'écriture : `src/modules/lohn` seulement.
Aucune migration. Aucun geste staging/prod. Aucun calcul de paie de la prod changé hors les trois bogues ci-dessous.

**Données réelles : aucune dans ce dépôt.** Les taux, comptes et listes (personnes anonymisées) sont dans le rapport
LOCAL `lohn-okt-analyse/` (SYNTHESE.md, ALGO-EXCELLENT.md, VALIDATION.md) de la machine du rejeu ; ils n'en sortent pas.
Les bancs ne contiennent que des cas inventés qui rejouent les motifs.

## Réponse (qualitative)
Non : l'app en prod ne reproduit pas les feuilles. Trois sources : (1) cinq règles de l'app diffèrent de ce que les feuilles
paient — toutes existent déjà dans l'app, éteintes par décision (③ pause, ④ NZ 6 h, 09.11) ou datées au 01.12.2026 ;
(2) les feuilles ne calculent presque rien (seule Std. est une formule) : une grande part des écarts sont des saisies
contradictoires prouvées ; (3) des paramètres par personne que les feuilles portent implicitement.

## Fait
### Règle de référence RÉGLABLE — `src/modules/lohn/stundenzettelRegel.js` (neuf, pur)
- `REGELN_STANDARD = APP_REGELN` : **par défaut le comportement actuel de la prod** (aucune décision renversée).
  `regelnAusStammdaten(sd)` lit les MÊMES interrupteurs et Stichtage que la paie (`lib/lnOptimierung.js`, `lnOptAb`) ;
  banc : `regelnAusStammdaten({})` ≡ `APP_REGELN`.
- `STUNDENZETTEL_REGELN` : la règle des feuilles, en OPTION. Chaque règle qui touche une décision est un interrupteur avec
  Stichtag (`…Ab`) : pause écrite, pause vide = 0, plafond NZ 6 h (daté), pause après minuit, FZ sur la Schicht entière,
  AZK « vortragen », VMA Außendienst (taux), Werkstudent sans Zulagen, reste Minijob (payé / AZK / perdu), heure d'horloge
  ou temps vécu (changement d'heure), liste des fériés (Fronleichnam).
- Par personne (`vertrag`) : `mitZulagen` (Werkstudent), `extern` (ni Zulagen ni AZK), `lohngruppeAbrechnung`
  (Lohngruppe de la paie ≠ Funktion des lignes), `azkSoll` (compte propre), `aussendienst` (999).
- `stundenzettelPruefen` : chaque saisie Excel contraire à la règle des feuilles, avec sa preuve (formule de la ligne,
  somme des lignes, même Schicht saisie ailleurs à la valeur de la règle). Jamais copiée.

### Bogues réels corrigés (module lohn, sans décision contraire)
1. `buero.js:236` et `:427` — `netMinutes` appelé SANS date → la pause de l'ancien régime ; passe la date de la ligne.
2. `bueroPlausi.js` — `bueroNetto` idem (paramètre `datum`, transmis par `bueroRueckfragen`).
3. `nachweis.js#kategorienAusDaten` — une Schulung d'UN samedi/dimanche était perdue (le filtre jours ouvrés valait
   aussi pour la saisie d'un seul jour) ; un Feiertag était compté avant l'Eintritt / après l'Austritt.
   AUCUNE ligne insérée (invariant `sim5-stundenprotag-null-ist-eine-angabe` ⑩ : 1374 lignes, UP l.1183).

### Bancs
- Neufs : `lohn-algo-okt-stundenzettel-regel.test.js` (24, règle des feuilles, motif par motif),
  `lohn-algo-okt-optionen.test.js` (14, défaut = prod, chaque option et son Stichtag, réglages par personne),
  `lohn-algo-okt-app-korrekturen.test.js` (6, les trois bogues).
- `npx vitest run src/modules/lohn` : 329 fichiers, 3140 tests, 1 rouge = `agenten-r02-schirm-panne-und-tastenschlag`
  « SAIN — les cinq sources… » — rouge AVANT ma branche (même résultat sur la base), sans lien.
- `npm run build` : vert.

## FAUTES (hors `src/modules/lohn` — non écrites, à leur propriétaire `src/lib`)
1. **`src/lib/lohn.js:1078` `netMinutes`** : `von === bis` (ex. 07:00–07:00, Schicht de 24 h) donne 0 h. Les feuilles le
   saisissent comme 24 h moins pause. Décider : 24 h, ou refus à la saisie (aujourd'hui : 0 h payée en silence).
2. **`src/lib/funktionen.js:109` `FUNKTIONS_KATALOG`** : les codes `999` (Büro / Außendienst) et `450` manquent ; une ligne
   avec ces codes n'a pas de Lohngruppe.
3. **`src/lib/lohn.js:150` fériés 2026** : Fronleichnam (04.06.2026) absent ; les feuilles le paient (F 8 h et FZ).
   Rendu réglable ici (liste `feiertage`) ; la liste de la paie est en lib.
4. **Interrupteurs code-level `PAUSE_AUS_SCHICHTMODELL` / `NZ_MAX_6H` (`lib/lnOptimierung.js:49–50`)** : ce sont des
   constantes ; les Stichtage Stammdaten (`pauseSchichtmodellAb`, `nachtDeckelAb`) n'y peuvent rien. Si le propriétaire
   rouvre ③/④, il faut un interrupteur Stammdaten (défaut = éteint = prod). Et la règle des feuilles pour ③ n'est pas la
   table de 4 modèles (`SCHICHTMODELL_PAUSEN`) mais la **pause écrite** (0 compris).
5. **`lib/lohn.js` changement d'heure** : temps vécu (+1 h en octobre) ; les feuilles comptent l'horloge. Décision.

## Trouvé, NON corrigé (risque paie)
- **Nachweis absent pour un mois sans ligne** (`nachweis.js#nachweisReihe` : `if (n.zeilen.length) out.push`) : la chaîne AZK
  de l'app SAUTE ce mois (solde reporté inchangé). Émettre le document tel quel afficherait un Abbau (Soll − 0 plafonné au
  solde) que la chaîne ne compte pas → contradiction et risque de versement. Il faut d'abord décider ce qu'un mois sans
  ligne fait au compte (rien / Abbau) ; banc à écrire alors.

## DÉCISIONS DU PROPRIÉTAIRE (chiffrées dans le rapport local, SYNTHESE.md §4)
Pause écrite ou table ; plafond NZ 6 h (et depuis quand) ; AZK vortragen ou payé le mois suivant ; Stichtage 01.09 / 01.12 ;
FZ sur la Schicht entière ; changement d'heure ; Minijob forfait contre heures réelles (et les heures au-delà du forfait que
les feuilles ne paient pas) ; Minijob payé sans aucune ligne ; VMA 999 / Außendienst 25 € ; Fronleichnam ; SZ de la nuit
samedi→dimanche. Aucune n'est tranchée par cette branche : toutes sont des options, défaut = prod.

## POINT D'ARRÊT
Branche poussée, rien fusionné. Suite possible : intégrer `regelnAusStammdaten` à la paie (lib) si le propriétaire allume
une option ; brancher `stundenzettelPruefen` sur l'import des Stundenzettel (écran) pour montrer les saisies contradictoires.
