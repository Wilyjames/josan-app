# RAPPORT — M1.c-material (material + Mietmaterial) — branche `m1/c-material-1111`

Base : `origin/coord/train-ecrans-5` @ac82d59cc (train 29). Chef : M1.chef-modules.

## 1. MIETMATERIAL — proposition sur les trois questions ouvertes (pour M1, qui tranche)

### 1.0 Ce que j'ai lu avant d'écrire (rien d'inventé)
- **Le Wortlaut (`docs/ANFORDERUNGEN-WORTLAUT.md`) ne contient AUCUNE clause Mietmaterial** : zéro occurrence de « Miet », « Kaution », « loué ». La seule parole de Wilfrid sur le sujet est le verbatim du 10.11 recopié en tête de `src/modules/material/miete.js:4-10` : « Le matériel qu'on prend parfois ne nous appartient pas. […] un matériel qu'on a loué, on doit s'assurer qu'à la fin du chantier ou à la fin de l'utilisation […] ce matériel-là doit être remis là où on a loué. […] on doit mettre le prix, on doit même suivre aussi même les costings du matériel. On doit mettre le temps d'utilisation. […] une partie réellement qui s'occupe de la Buchhaltung du matériel et du suivi du retour. » Ce verbatim n'est pas dans le fichier Wortlaut (manque à signaler à A : c'est son fichier).
- Les questions, mot pour mot (`coord/uebergabe:UEBERGABE-A-1111.md:57`) : « Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung ? remboursement de la Kaution ? date de fin de Baustelle = clôture du projet ? » ; et `PASSATION-COORDINATEUR-1111.md:68` : « ouvrir la vue Buchhaltung à la Lohnbuchhaltung ? Qui lit les montants au Personalbuch ? ».
- Décision acquise n° 34 (`DECISIONS-1111.md:41`) : « Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung / montants au Personalbuch | NON aux deux (aucun montant montré à un profil de plus). »
- **M1 a déjà publié une DECISION Mietmaterial sur le bus à 03:40:38Z** (`inbox/A/20261111T034038Z-M1-A-sisj.md`, copie M2), avant ma proposition. Ce qui suit la confronte au code : accord sur 1 et 2, une réserve sur 3, et trois contraintes de fichiers que la DECISION ne connaissait pas.
- État du code : Mietmaterial est dans le train 29 (tiroir `state:material.miete`, 5 portes `_mieteTor` dans `repository.js:3196-3328`, juges purs `miete.js`, écran `MaterialMiete.jsx`). Lot A (lignes, interrupteur `material:miete_zeilen`, migration 20261111101000) n'est PAS dans `coord/train-ecrans-5` (candidate train 30). Lot J remplace la liste `MIETE_GELD_ROLLEN` par le droit `material.miete_geld` (même semence).

### 1.1 Vue Buchhaltung
- **Clause** : Wortlaut muet ; verbatim du 10.11 : « une partie réellement qui s'occupe de la Buchhaltung du matériel et du suivi du retour » (= la Materialwirtschaft, pas la paie). Décision n° 34 : NON.
- **Proposition** : INCHANGÉE. Aucun profil de plus. Fait étonnant relevé : la Lohnbuchhaltung est DÉJÀ dans la liste qui lit les montants (`miete.js:327` `MIETE_GELD_ROLLEN = master, chefin, lohn, material, einsatzleiter`), mais elle n'ouvre pas le module material → la question « ouvrir à la Lohnbuchhaltung » portait sur l'ACCÈS à l'écran, et la n° 34 dit non. Je ne retire pas `lohn` de la liste (ce serait réduire un droit ; et le Lot J en fait un droit réglable).
- **Raison** : n° 34 acquise ; le Lot J donne déjà à A le levier (droit `material.miete_geld`).
- **Effet** : écrans 0, base 0, droits 0. **Interrupteur : aucun.**
- **Note pour après le VERDICT du Lot J** : `MaterialMiete.jsx:36` `GELD_HINWEIS` nomme en dur les cinq profils ; dès que le droit est réglable, cette phrase peut mentir. À corriger chez moi quand J est fondu (phrase sans liste de profils).

### 1.2 Kaution
- **Clause** : verbatim « on doit mettre le prix, on doit même suivre aussi même les costings du matériel » + « suivi du retour ». Le code dit déjà (`miete.js:44-45`, écran l. 232) : « Die Kaution wird hinterlegt und zurückgefordert — sie zählt nicht zu den Kosten » — mais rien ne suit le « zurückgefordert ».
- **Proposition** (= point 2 de la DECISION, précisé) :
  - Par location qui porte une Kaution > 0 : un état **« Kaution offen » / « Kaution erstattet »** avec le jour (Berlin), l'auteur, une note ; réversible avec motif (« Erstattung zurücknehmen », Grund Pflicht) ; trace dans `verlauf`, `audit` et l'Eventlog (sans montant, comme la relecture C6).
  - Geste offert sur la carte et dans la table **dès que le retour est confirmé** (avant le retour : rien à réclamer) ; possible aussi dans le même geste que « Rückgabe bestätigen » (case à cocher).
  - Vue Buchhaltung : un chiffre « Kaution offen » (somme + nombre) et un filtre « nur offene Kaution » ; CSV : deux colonnes ajoutées EN FIN (« Kaution erstattet am », « Kaution erstattet von »).
  - Une location rendue dont la Kaution est ouverte **ne s'archive pas en silence** : la question d'archivage le dit (« Kaution noch offen ») — avertissement, pas refus.
  - La Kaution reste HORS coûts : `mietKosten`, `kostenImMonat`, Statistik inchangés ; donc **pas de contrôle de mois clos** sur ce geste (aucun coût d'aucun mois ne bouge).
- **Raison** : une Kaution non rendue est de l'argent dehors que personne ne voit ; c'est le « suivi du retour » appliqué à l'argent déposé.
- **Effet** — écrans : `MaterialMiete.jsx` (carte, table, chiffre). Base : aucun schéma, deux champs de plus dans l'objet location (`kautionErstattetAm`, `kautionErstattetVon`, + note) ; **aucune migration** ; avec le Lot A allumé, la location part en ligne par la même porte (rien à ajouter au serveur : la ligne est l'objet entier). Droits : écrit par qui écrit déjà Mietmaterial (`materialRechtFehler`) ; montré seulement à `mieteGeldSicht` (les autres profils ne voient ni le montant ni l'état — sinon « Kaution offen » révélerait qu'un montant existe… en fait l'état seul ne révèle aucun euro : je propose de montrer l'ÉTAT à tous ceux qui ouvrent l'onglet et le MONTANT aux seuls profils d'argent ; à trancher).
- **Interrupteur : aucun** (rien n'est retiré à personne, aucun calcul ne change).
- **Contrainte de fichiers (inconnue de la DECISION)** : `miete.js` est dans les lots J et C, `repository.js` dans le lot C. Tant qu'ils n'ont pas leur VERDICT je n'y écris pas. Le code Kaution tient donc dans des fichiers NEUFS : `mieteKaution.js` (juges purs) et `mieteKautionTor.js` (porte `seriellesRepository(MATERIAL_KEY, …)` — même file `sSeriell` par clé que `_mieteTor`, donc sérialisée avec les 5 autres) ; seul `MaterialMiete.jsx` (libre) est modifié. Les colonnes CSV (`mieteCsv` est dans `miete.js`) attendent le VERDICT de J et C.

### 1.3 Fin de Baustelle
- **Clause** : verbatim « à la fin du chantier **ou à la fin de l'utilisation** […] ce matériel-là doit être remis là où on a loué ».
- **Aujourd'hui** : la fin = dernier jour PLANIFIÉ de la Baustelle dans le Wochenplan (`logic.js:1894 baustelleEnden`, lu par `miete.js:206 mieteEndeVon`) ; l'alerte « Baustelle beendet — Mietmaterial noch nicht zurückgegeben » s'allume le lendemain. L'écran ne reçoit que `weeks` (`App.jsx:15640`), pas les projets.
- **Ce que « clôture du projet » veut dire dans le code** : il n'existe PAS de clôture ; il existe « Archivieren » (`projekt.archiviert / archiviertAm`, audit 10.11 m1) qui « CACHE sans jamais supprimer, et qu'on peut défaire » — un geste de rangement, pas un fait de chantier — et la suppression d'un Kasten (`baustelleEntfallenAm`, S77), que le radar du matériel PROPRE lit déjà (`logic.js:2099-2125`).
- **Proposition** :
  1. Le dernier jour planifié reste LA fin (inchangé).
  2. L'archivage du projet vaut fin **quand le plan ne dit rien de plus tard** : sans aucun jour planifié → la date d'archivage ; avec un dernier jour planifié déjà passé → inchangé (le plan a déjà sonné). **Réserve sur la DECISION** (« la plus ancienne des deux dates ») : si le projet est archivé alors que le plan porte encore des jours À VENIR, la plus ancienne ferait sonner « Baustelle beendet » sur un chantier qui tourne ; le verbatim dit « à la fin de l'utilisation » → je propose que le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui. Seul ce cas diffère de la DECISION.
  3. **Trou réel trouvé** (par analogie S77, à ajouter) : une Baustelle retirée ENTIÈREMENT du plan (Kasten supprimé) n'a plus de dernier jour → une location dessus ne reçoit JAMAIS « Baustelle beendet » ; seule la date de retour prévue sonne. Proposition : une location ouverte dont la Baustelle n'a aucun jour planifié et dont le Beginn est passé reçoit le signal « Baustelle nicht (mehr) im Plan ».
- **Raison** : le plan prévient à temps ; l'archive est le seul autre fait daté ; le Kasten supprimé est le cas où plus rien ne sonne.
- **Effet** — écrans : textes d'alerte de l'onglet Mietmaterial et compteur de l'en-tête (`MaterialModulKopf.jsx`) ; base : aucune écriture ; une LECTURE de plus (`state:projekte`, déjà chargée par l'app) ; droits : aucun. Jointure projet ↔ Baustelle par `gehoertZuProjekt` (`projekte/logic.js:75`), le juge existant, pas un second.
- **Interrupteur : aucun** (une alerte de plus ne réduit rien ; aucun calcul de coût : `mietTage` compte jusqu'au retour réel, pas jusqu'à la fin de Baustelle).
- **Contraintes** : (a) passer les projets à l'écran = une prop dans `App.jsx:15640` (compte A) OU une lecture par le hook du module projekte depuis `MaterialMiete.jsx` (pas de fichier partagé) → je prends le hook ; (b) `mieteHinweise` / `mieteEndeVon` sont dans `miete.js` (lots J, C) → la fabrique « fin » neuve vit dans un fichier neuf `mieteEnde.js` et l'écran l'appelle à la place de `mieteEndeVon` ; aucun changement de `miete.js` avant VERDICT.

### 1.4 Ce que j'attends de M1
Confirmer ou corriger : (i) 1.2 « état visible à tous, montant aux profils d'argent » ; (ii) 1.3 point 2 (le plan l'emporte s'il porte un jour à venir) contre « la plus ancienne des deux » ; (iii) 1.3 point 3 (Baustelle sortie du plan). Je n'écris pas ce code avant la réponse ; la revue continue.

## 2. REVUE COMPLÈTE material
(en cours — bancs d'avant lancés : `npx vitest run src/modules/material`, `npx eslint src/modules/material`)

## 3. Fichiers gelés par un lot (pas touchés avant VERDICT)
- Lot J : `miete.js`, `schreibZeile.js`.
- Lot C : `baustelleArtikelweise.js`, `logic.js`, `miete.js`, `repository.js`, `components/MaterialAktionSheet.jsx`, `MaterialMaBereich.jsx`, `MaterialVerfolgung.jsx`, `MaterialVorschlaege.jsx`, `__tests__/agenten-material-stille-entscheidungen.test.js`, `__tests__/r3638-matux-p2-kpi-klickbar.test.js`.
- Lots K, H, L : rien dans `src/modules/material/**`.

## 4. Migrations
Aucune (plage 20261111412600–412999 intacte).

## 5. Bancs
(à remplir)

## POINT D'ARRÊT
Proposition Mietmaterial écrite et envoyée au chef ; bancs d'avant en cours ; revue des fichiers libres à commencer.
