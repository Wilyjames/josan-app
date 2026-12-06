# REVUE K1 — mission 21, lot B2 Lexoffice/Rechnungen (m10/b-transmis-lexoffice-1206)

- **SHA relu : `41eaefe9d9`** (= 87eed81b0f + merge de la prod f593f8841a, automatique ; message de M10 06:54Z ; inbox/M3/20261206T065446Z).
  - Prod du journal : front **f593f8841a** (branchement D1), contenue.
  - b1c6b3558d (le renforcement de banc de D1, pas encore posé) n'est pas dans la tête. Rien ne se recouvre : ce sera une fusion simple.
- Relectrice indépendante K1 : je n'ai écrit aucun des 4 défauts. Rien n'a été corrigé ni poussé sur la branche relue.
- Commits :
  - 757ef76ec9 et 87eed81b0f : pt 4 (T1) ;
  - 90d61788ed : pt 5 (T2) ;
  - a4f7f0d95d : pt 6 (T3, 100500) ;
  - f59223a7e5 et 75adef43c9 : pt 7 (T4, T5 / 100700) ;
  - a0490f7689 : vertretung.

## Verdict : **GO**
Les 3 hunks d'App.jsx restent soumis au oui final de M3, hunk par hunk, à la pose. Mon GO porte sur leur contenu : clé AUS, ils sont neutres.

## Constats
**K1-L-1 (OK) : migrations 20261206100500 et 20261206100700.** Je les ai rejouées dans une sonde PGlite K1 (temporaire, jamais commitée), en **UTC et en Berlin**.
- Chacune redéfinit **une seule** fonction : `kraftstoff_lexoffice_eintragen` (dernier corps : 20261201005140) et `kraftstoff_lexoffice_ticken` (20261201005100).
- md5 de base mesurés : c459bcb5… et d3e094d5… = ceux de la garde. Après la pose : 9eab1062… et 68411115… = ceux annoncés. Les migrations sont rejouables (même md5).
- Le seul changement de corps clé AUS est neutre :
  - `ticken` : **ajouts seuls**, un `v_an` lu une fois et un saut d'appel qui ne joue que sous `v_an` ;
  - `eintragen` : une ligne remplacée. `zurueckgezogen_am = null` devient `case when v_an and … then b.zurueckgezogen_am end`, c'est-à-dire **null** clé AUS, comme hier. Le reste est ajouté.
- Inverses :
  - **55000 tant que la clé est AN** (vérifié pour les deux) ;
  - clé AUS : retour au **md5 de base, à l'octet** ;
  - sur un corps inconnu ou modifié par un autre lot, l'inverse **et** la migration refusent en 55000 (vérifié) ;
  - fonction absente : rien n'est fait.
- **Aucun DELETE, DROP ni TRUNCATE**, et aucune écriture dans `read_from`.
- Ce sont des fonctions Lexoffice du carburant (comptabilité des tickets). Elles ne touchent ni la paie, ni lohn.js, ni un calcul de salaire.

**K1-L-2 (OK) : App.jsx, 3 hunks (couche RECHNUNGNR, l.17071, 17347, 17353).**
- l.17071 : `aufheben({…, ...(schalterAn("ln:rechnung_aufheben_nr_1206") && clean(z.altNr||"") ? {nr} : {})})`. Clé AUS, c'est **l'objet d'hier, clé par clé**.
- l.17347 et 17353 : `setKasten` lit `altNr`, la Nr. du Kasten avant changement, et la joint à l'entrée passée à `auditZuordnung`. Ce calcul est fait sans clé. J'ai vérifié `auditZuordnung` (l.17058) : de chaque entrée, elle ne lit que `wtag`, `bi`, `title`, et `altNr` **seulement dans la branche AN** du hunk 1. Clé AUS, aucune écriture ne change.
- Remarque mineure : l.17071 appelle `schalterAn` sans `try`, alors que d'autres appels d'App.jsx l'entourent. `schalterAn` ne lève pas (la lecture asynchrone est déjà dans un `try`, backendFlag.js l.53-63). Sans effet.
- `_patchStand.js` : la couche RECHNUNGNR est ajoutée à `SCHICHTEN` et `GENANNT` (l.17071, 17347, 17353), sans autre changement. app-kopplung (base + couches = fichier vivant) est vert.

**K1-L-3 (OK) : client, clé AUS = hier.**
- `postfachRechnungAufheben.js` : clé AUS, l'objet d'hier (key, akteur, baustelle, grund). La Nr. n'est ajoutée que sous AN, et seulement si elle existe.
- `LexofficeStatus.jsx` : les deux effets neufs sortent tout de suite quand `lexofficeFrischAn()` est faux. La signature est vide, et ni intervalle ni abonnement ne démarre. La prop `beleg` est passée par LeitstandBelege mais n'est pas lue clé AUS. Le composant n'est de toute façon monté que sous `lexofficeStatusAn()`, comme hier.
- Les bancs neufs (frisch, testlauf-rueckzug, rechnung-aufheben-nr) prouvent AUS = hier, puis le correctif sous AN.

**K1-L-4 (OK) : bancs existants modifiés, sans rien affaiblir.** Je les ai relus mot à mot (word-diff).
- app-kopplung, erfassungs-stand et tb-ersatz-bericht-tag ne font **qu'ajouter la couche `rechnungnr`** à la chaîne (`|| []` comme les couches précédentes), ainsi qu'un texte d'assertion qui la nomme.
- vertretung-pglite ajoute 100500 et 100700 à la fin de NACH, triés.
- Aucun `expect` n'est retiré ni changé.

**K1-L-5 (OK) : rouges hérités annoncés par M10.**
- design.klassen-existieren fait partie de ma sélection : **vert** en UTC et en Berlin.
- lauf4 K6 ①② et banc-spielen : je ne les ai pas rejoués. banc-spielen est une garde « TZ Berlin exigé », rouge en UTC par construction. kontrollen --pruefen donne rc 0 dans les deux fuseaux. Pour le reste, je reprends le constat de M10.

**K1-L-6 (remarque) : durée.** `kraftstoff/mehrere-belege-pglite` prend **455 s seul** sur la tête, et **462 s seul sur la prod pure f593f8841a**. La durée est préexistante et ne vient pas du lot. Ce fichier ne passe pas dans une tranche de 5 minutes ; je l'ai joué seul dans les deux fuseaux.

## Bancs K1 sur 41eaefe9d9 (`--maxWorkers=1`, UTC PUIS Europe/Berlin ; variables factices, `BANK_TMP` dans le scratchpad ; morceaux de moins de 10 minutes)
- Tous les bancs non navigateur de kraftstoff, dateien et ln, plus les bancs du delta, design.klassen-existieren et t12 : **428 fichiers**.
  - **UTC : 4545/4545** (735 + 618 + 456 + 208 + 344 + 937 + 999, plus mehrere-belege 19/19).
  - **Berlin : identique, 4545/4545.**
- **Navigateur** (demandé par M10) : kraftstoff b2-porte-visuelle, dateien dokument-ansicht-ln, ln hotfix-1113-register-v5-browser : **12/12 UTC ; 12/12 Berlin**. Le dist du banc ne contient aucun domaine réel.
  - Non joué : `ln/hotfix-1113-register-v5-rendu-browser`. Seul, il dépasse ma tranche de 10 minutes (constat du 05.12, revue de B). Ni reproduit ni infirmé.
- Sondes PGlite K1-L-1 : UTC et Berlin identiques.
- kontrollen --pruefen : rc 0 en UTC et en Berlin.
- db-manifest vergleich : **0 écart** (3249 acceptés).
- Build D70 : **140 assets**, 0 sous-domaine de projet dans dist/ ; dist/ supprimé, jamais commité.

## Pose et clés (je n'allume rien)
- Migrations 100500 et 100700 (front + migrations).
- Sous le verrou, preuve C :
  - eintragen = c459bcb5d0dadea1d4c275386d11a237 ;
  - ticken = d3e094d5b1351b070bb1b54fba127416 ;
  - en staging, puis en prod.
- Les 5 clés neuves (`ln:rechnung_aufheben_nr_1206`, `kraftstoff:lexoffice_status_frisch_1206`, `kraftstoff:lexoffice_ersetzt_pruefen_1206`, `kraftstoff:lexoffice_testlauf_rueckzug_1206`, `kraftstoff:lexoffice_tick_trocken_1206`) restent AUS à la pose.
- App.jsx : oui final de M3 hunk par hunk.
