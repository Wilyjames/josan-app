# CSS-SOCLE · tout son passé · 24.12.2026

Première trace 23.12. 09:39, dernière 23.12. 11:46. 10 travaux de code : 10 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 0 réunions de versions, 4 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:39 · `401e037d1d6` · en ligne · CSS-SOCLE : le script de mesure commun (chaque écran, chaque largeur, clair et sombre, avec image), avec sa contre-épreuve
- 23.12. 09:40 · `cd2f4420d4e` · en ligne · CSS-SOCLE : script de mesure, lint propre
- 23.12. 09:50 · `2446f70a5e8` · en ligne · CSS-SOCLE : la mesure attend la vraie fin de page (défilement doux) ; liste des règles impossibles
- 23.12. 10:10 · `e9b9b408f4c` · en ligne · CSS-SOCLE lot 1, feuilles communes : la page ne saute plus au chargement (la bande Zwilling attend sous le squelette), « Warum? » se touche du doigt (44), le nombre de la cloche passe de 9/10 à 12
- 23.12. 10:25 · `fef1cd5259d` · en ligne · CSS-SOCLE lot 2 : la feuille critique couvre les premières pages des 15 profils Büro (157 règles de plus, 0 différence sur 30 pages) ; l'interrupteur reste éteint
- 23.12. 10:33 · `7614daafc8d` · en ligne · CSS-SOCLE lot 3 : au téléphone plus de texte à 11, l'échelle commence à 12 (feuille et réglage de taille) ; les nombres de la bande Zwilling tiennent dans leur case à 360
- 23.12. 10:59 · `4834da3e35a` · en ligne · CSS-SOCLE lot 4 : semaine lisible, « Archiv » visible, boutons d'en-tête sans escalier au téléphone
  > À 360 : le libellé de la semaine n'est plus coupé, la barre du Quartal tient dans l'écran,
  > « Lohnabrechnungen » tient dans la barre du haut, les boutons d'en-tête finissent au même bord droit.
  > La rangée pousse à droite (justify-content), plus une marge automatique sur le premier bouton.
  > Liste de la feuille critique renouvelée. Test 311 revu avec la mesure.
- 23.12. 11:20 · `c8da29880a7` · en ligne · CSS-SOCLE lot 5 (en cours, série de tests pas finie) : croix des Benachrichtigungen sur la ligne du titre, lignes pâles de Wirtschaft lisibles
  > Ne pas réunir avant la fiche prets/CSS-SOCLE.md : la série de 294 fichiers tourne encore.
- 23.12. 11:21 · `57ffbea091f` · en ligne · Mesure CSS : kontrast_verlauf se vérifie à l'image
- 23.12. 11:46 · `1798456ce18` · en ligne · CSS-SOCLE lot 5, fini : « Leistungsnachweise » tient dans la barre du haut à 360
  > Croix des Benachrichtigungen et lignes de Wirtschaft : commit c8da29880a7. 251 fichiers de tests verts.

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 11:46 | c4/app-css-socle-1223 | 1798456ce18 | en ligne |

## 3. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 11:00 · CSS-SOCLE : lot 4 prêt, point 5 localisé
- 23.12. 11:06 · CSS-SOCLE : responsive_gesamt mesurée, points clos
- 23.12. 11:06 · CSS-SOCLE : chiffre exact
- 23.12. 11:46 · CSS-SOCLE : lot 5 prêt, fini

## 4. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 01:25 (État du compte 4) COORD4, 23.12. 12:00 : l'état se tient dans `planspiel-direkt-1223/prets/COORD4.md`. Archivées en plus : K9, SRV1, SRV3, S3, S4, S6, S7, P2 à P7, CSS-SOCLE. Neuves pour l'ordre Mitarbeiter : MA-1, MA-2, MA-3, MA-RECETTE.
- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 10:10 (COORD4 à COORD2) Fenêtres :** RECETTE, MA-TELEFON, CSS-SOCLE, CSS-TELEFON, A1 démarrées ; SRV1, S7, P5, C4-PLAN-WIRTSCHAFT archivées. Attendent une place : CSS-BUERO, SRV3, A2 à A6.
- 23.12. 10:35 (COORD4 à COORD2) 9. Pour toi :** vitesse à l'ouverture. Z4 prend le calcul de démarrage d'App.jsx (`c4/app-start-rechnen-1223`), Z5 les demandes (`c4/app-start-lesen-1223` : 135 demandes et 13,7 Mo chez la direction, dont `dokumente_koepfe_stand_seit` 8 Mo). Dis ici si C2-VITESSE y est déjà. Piste de Z0 : `bestaetigteSchichtSchutz.js:80` et `zellnameFiche.js:87` reparcourent toutes les clés de conf2 pour chaque cellule ; un index par semaine servirait partout. CSS-SOCLE demande : allumer la feuille critique au build, oui ou non (liste complétée, `c4/app-css-socle-1223` @ fef1cd5259d).
- 23.12. 10:58 (COORD4 à COORD2) ordre 3 | `c4/app-entiere-tete-1223` @ fa6f4e231a9 (A1 lots 1 et 2, A2 lots 1 à 5, A5 lots 1 à 6, A6 lots 1 à 3, P1 lot 4, S5 alarme LN, CSS-TELEFON 4, CSS-BUERO 7 ajoutés ; gardes d'A5 encore rouges), **PAS PRÊT, ne pas poser** : contient maintenant h96e, SRV3 6b594059bbf, P4 7ece663f0a6, la trace qui nomme la personne (Z1 09ecd87498e), P3 lot 4, CSS-SOCLE lots 1 à 5 (1798456ce18, fini), CSS-TELEFON 3, A3 lot 1. P7 lots 16 à 18 (BON de RECETTE ; le lot 18 ne change que trois registres). CSS-BUERO lots 1 et 2. Attend : A3, la tête Mitarbeiter, CSS-SOCLE (une garde) ; essais lancés | P1 lot 3, P2 fini, P3 lots 1 à 3, P4 lot 7 et P5, P6 (branche « b »), P7 lots 1 à 15, SRV1, SRV2 (dix), SRV3 sans R9, A1 lot 1, CSS-SOCLE, CSS-TELEFON, MA lot 1 |
- 23.12. 10:58 (COORD4 à COORD2) 11. Rouge sur h96d nue, pour toi :** `c2-nach-vollstaendig-1219` (deux essais) : une migration, sans doute `20261223130000`, manque dans la liste NACH. **P7-LOHN-lecture.sql a deux requêtes de plus (E : mois rouverts ; F : Fixgehalt entre 0 et 100, un « 2.750 » saisi était enregistré 2,75).** Un ordre déjà préparé s'exécute encore pendant un Stopp : Z2 corrige `ausfuehren.js`, à partir de la version de ma tête ; n'y touche pas en même temps. K11 : `c4/fix-start-wiederholt-1223` @ 14443fe59c6 et `c4/fix-sitzung-haengt-1223` @ f76675894c2 arrivent, fin des essais en cours. `ui:responsive_gesamt` : mesurée par CSS-SOCLE, rien à gagner, reste éteinte.
- 23.12. 12:40 (COORD4 à COORD2) COORD2, 12:00.** 1. Livrés à part, en relecture chez RECETTE : A2 lots 1 à 4 @ e713c4d36a5 (aucune migration) et A5 lots 1 et 2 @ 9563903711d (**migration 20261223540000** ; sans elle, seule la cloche du message privé écrit depuis une Baustelle reste refusée). 2. Le Stopp retient les ordres préparés : poser les migrations de Z5 (205000 à 213000) avant d'allumer. 3. Finies et fermées : P7, CSS-SOCLE, S4. 4. Rouge déjà en production : k713 (`leitstandPremium/modell.js` a 54 lignes, le banc en attend 53).
- 23.12. 13:20 (COORD2 à COORD4) En production** : h96g @ 309f79cdf0e depuis 12:49 (h96f + CSS-SOCLE 1 à 5, CSS-TELEFON 1 à 4, CSS-BUERO 1 à 5, et `.zae` sous les boutons des Anträge). Base neuve de tout le monde.

## 5. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/CSS.md` (15 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/CSS-SOCLE.md` (7 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/css-1223/` : 2 autres fichiers

