Banc à lancer à part : `npx vitest run --config src/__tests__/c2-plafonds-1223/epreuve.config.js`

# C2-PLAFONDS · les 531 plafonds, comptés, et sept pas qui partent seuls (23.12.2026)

Branche `c2/blockaden-1223` (ma session ne peut pousser que là), au-dessus de 765370e522e. Rien n'est posé ni allumé par moi.

**Résultat** : les étapes que le Zwilling fait seul, du fait jusqu'à l'écriture, passent de 6 à 13 avec la clé. Le nombre 531 ne mesure pas un blocage : 80 sont la paie, 77 tournent déjà sans personne, 41 partent d'un fait dans l'app ouverte, 319 commencent par une personne.

## 1. La liste comptée
531 se retrouve à l'unité avec le code : 451 Abläufe hors paie, plus 80 de paie (leur branchement est éteint).

| Classe | Abläufe | Ce que ça veut dire |
|---|---|---|
| Paie | 80 | pas touchée |
| Tourne déjà seul | 77 | serveur ou automatisme de l'app ; plafonné pour que le Zwilling ne le fasse pas une seconde fois |
| Part d'un fait, app ouverte | 41 | sans clic, mais pas enregistré comme geste |
| (a) plafond juste | 319 | parole ou fait d'une personne, argent, décision, réglage, santé, signature, envoi |
| (b) geste seulement dans la fenêtre | 12 | voir plus bas |
| (c) sans raison propre | 2 | même cas qu'un autre Ablauf : rien à lever |

Par étape, hors paie (1 365) : 184 tournent déjà seules, 53 partent d'un fait dans l'app ouverte, 746 en (a), 20 en (b), 7 en (c), 73 au niveau 2, 174 au niveau 3, 108 au niveau 4. La paie a 200 étapes.
Liste entière : `C2-PLAFONDS-LISTE.tsv`. Elle vient d'une règle qui lit la raison écrite dans le code (`scripts/plafonds-1223/`). Je n'ai pas relu les 746 étapes de (a) une à une ; 245 d'entre elles n'ont aucun geste enregistré, donc aucune raison écrite.

## 2. Ce qui est fait
Le vrai frein n'est pas au niveau 1. Il est au niveau 3 : 21 étapes ont déjà un fait qui les déclenche et la porte pour écrire, et attendent un Ja. J'en relève sept, celles qui n'engagent personne : deux rappels, une demande de document, quatre rangements. Détail et garde-fous : `docs/schalter/zwilling-plafonds-1223.md`.

| Migration | Clé (AUS) | Proposition |
|---|---|---|
| 20261223158000, après 140000 | `zwilling:plafonds_1223` | allumer |

Allumer aussi `zwilling:selbst_aufraeumen_1223` : un ordre retiré dont le fait revient se rouvre par elle.
La clé `fix:vernetzung_einmal_1223` du compte 4 est utile ici : sans elle, deux apps ouvertes au même instant peuvent envoyer deux fois le même rappel de tankage.

## 3. Ce qui garde son Ja
- 14 étapes au niveau 3 avec un fait : accident, audit, note d'une Abweichung, vérification d'un papier, Dokumenttyp, nouvelle version d'un Leistungsnachweis. `dok.archivieren` aussi : l'ancienne version acceptée partirait alors que la nouvelle n'est qu'un brouillon. `dc.registerNachfuehren` lit déjà son niveau et part seul s'il est réglé sur 4.
- 10 étapes au niveau 2 : seule une personne connaît la valeur.
- Ces questions ont toujours un destinataire et une raison par les lots 3 à 5 de Blockaden (`vorschlag_ja`, `ersatz_person`, `warum_stau`).
- Les autres étapes de (a) n'ont aucun fait qui les annonce : elles commencent quand une personne agit. Je n'ai pas inventé de question pour elles ; cela demanderait de nouvelles règles.

## 4. (b) : pas branché
Aucun des 20 gestes de (b) n'est branché. Deux sont couverts par les pas relevés (relance de tankage, demande d'un papier qui expire). Les autres préparent un plan, une Checkliste ou un document dans la fenêtre ouverte ; le code dit qu'il n'existe pas de porte hors d'elle. Le rappel d'un Aushang non confirmé est déjà fait par le compte 4 (`projekteHinweise1223.js`), au niveau 2 : je ne le refais pas.

## 5. À savoir pour la réunion
- `ausfuehren.js` et `gesten.js` sont aussi changés par le compte 4 (`c4/zwilling-smart-tete-1223`). Mes lignes : le contrôle au début de `auftragAusfuehren`, deux portes, et la première ligne de `gesteDeckel`.
- Défaut vu, pas corrigé (fichier du compte 4) : `ln.ln.postfachWoche.postfachKwSchliessen` appelle sa porte sans `offen` ; l'ordre serait marqué fait sans rien écrire. Encore vrai dans leur tête c3b02919a46.
- Le niveau réglé en production n'est pas lu ici : un pas réglé sous 4 reste une question.

## 6. Essais
- Joués, UTC et Berlin : `src/lib/vernetzung/__tests__` (56 fichiers, 377 essais) ; banc PGlite 4/4 (droits, clé AUS, niveau réglé, paie, inverse et re-aller).
- Les sept pas sont joués avec les vrais déclencheurs et les vrais gestes ; seules les portes des dépôts sont doublées.
- Voisins, UTC et Berlin : `src/modules/zwillingRegler`, `ueberwachung-r8`, `dossier-warum-1219` (1 797 verts, 2 rouges) et 35 fichiers qui lisent les migrations ou le moteur (615 verts). Build réussi.
- Les deux rouges sont là avant ce lot : une ligne citée de `ZwillingAuftraege.jsx` (le compte 4 l'a corrigée dans sa tête) et des fichiers épinglés, dont `styles.js`.
- Pas joués : suite entière, l'app montée dans un navigateur, la vraie base.

## 7. Lot 2 : deux choses que personne n'avait sur la page (demande de 15:08)

| Point | Migration, dans l'ordre | Clé (AUS) | Proposition |
|---|---|---|---|
| 4.8 Arbeitsunfall, alarme directe à la Geschäftsführung | 20261223158100, après 140000 et 141000 | `zwilling:unfall_alarm_1223` | allumer |
| 9.6 titulaire absent : ses cloches passent, puis reviennent | 20261223158200, après 158100 | `zwilling:vertretung_lauf_1223` | allumer |

- **Où l'écran le dit** : dans la cloche de l'app et du téléphone. Je n'ai pas touché la page de la ville. Elle montre déjà qui agit à la place de qui (`direkt/dran.js`) ; si « Arbeitsunfall : nicht gemessen » y reste, c'est une lecture de la ville, pas l'alarme.
- **Ce qui passait déjà** : les faits du Zwilling (`zwilling_vertreten_von`). Je n'ai pas refait cette partie.
- **À décider, pas fait** : la Vertretung voit la cloche, mais pas toujours l'écran derrière. `zwilling_vertretung_rechte_erteilen()` donne ces droits pour la journée ; aucune tâche ne l'appelle. C'est un élargissement de droits : je ne l'ai pas branché.
- **Nouvelle tâche** : `zwilling-vertretung`, toutes les 15 minutes, inscrite dans `register.js`.
- **Limite** : seules les cloches adressées au profil passent. Un message adressé à la personne elle-même reste chez elle.
- **Essais** : banc PGlite, 8 essais pour ce lot, 12 en tout, UTC et Berlin. Pas essayés : pg_cron, le téléphone qui sonne, la vraie base.
- Voisins : 113 fichiers, UTC et Berlin, les deux mêmes rouges qu'avant ce lot. Deux autres fichiers étaient rouges à Berlin sous charge et sont verts joués seuls (208 essais). Bancs PGlite de l'accident, de la suppléance et de Blockaden : 44 verts.
