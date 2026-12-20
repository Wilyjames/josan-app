# fix:planspiel_quartiere_text_1220

**Clé** : `read_from["fix:planspiel_quartiere_text_1220"]` = "an". AUS par défaut. Clé **client seulement** (aucune migration, aucune lecture, aucune écriture).
Retour : clé absente, illisible ou différente de "an" → les textes d'avant, à l'octet (lecteur et entrée de l'hôte identiques).
N'agit que là où `planspiel:quartiere_echt_1218` (ET `concept:v2_echte_daten_1217`) sont « an » : sans elles, les quartiers réels ne sont pas montés.

**Profil** : Büro-Profile mit Planspiel (Schaltfläche „Quartiere“ ; der Katalog nur für die Leitung). Der Mitarbeiter hat kein Planspiel.

**Pourquoi** : relecture K-REVUE-7 (ordres n°68, n°71 et n°73). Tant qu'aucun Wochenplan n'a été ouvert dans la session (le cas courant), les 6 tuiles disaient « Daten fehlen: Wochenrechnung (lauf) » : « lauf » est un nom de fonction, et le manque n'était pas écrit « nicht gelesen » (règle du Chef : « nicht gelesen », jamais un code). Le titre de repli du quartier Katalog pouvait montrer un id. Verdict K-REVUE-7 : `planspiel:quartiere_echt_1218` ne s'allume qu'après cette correction.

**Ce que fait la clé** (`lesen/quartiere.js`, `lesenQuartiere`) :
- aucun calcul de semaine reçu : la ligne de chaque tuile est « Wochenrechnung: nicht gelesen » (plus de nom de fonction) ;
- sources lues en partie : « nicht gelesen: <Quellen> » au lieu de « Daten fehlen: <Quellen> » (tuile, texte « nicht gelesen » de l'intérieur) ; repli sans détail : « nicht gelesen » ;
- quartier Katalog : une ligne sans titre s'appelle « Katalogeintrag », jamais son id ; un titre lu reste tel quel.
- `host/montagen.js#quartiereLesen` ne transmet la carte `read_from` au lecteur que si la clé est « an » (AUS : exactement la même entrée qu'avant).

**Empfehlung: an**
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** (Aucune donnée de paie n'est lue ; Projekte n'est pas touché.)
**À allumer avec** : AVANT `planspiel:quartiere_echt_1218` (puis `concept:v2_echte_daten_1217`, `concept:planspiel_1215` et `planspiel:innen_ansicht_1218` « an »).
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_quartiere_text_1220' where key = 'read_from';` (rien ne reste en base).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun hôte changé hors le passage de la carte décrit ci-dessus, aucun fichier épinglé touché ; la vue `QuartiereAnsicht.jsx` n'est pas touchée (elle montre `fehlt` tel quel).

**Fichiers** : `src/modules/planspiel1215/lesen/quartiere.js` (`QUARTIERE_TEXT_SCHALTER`, `quartiereTextAn`, `fehltText`, repli Katalog), `src/modules/planspiel1215/host/montagen.js` (carte transmise seulement si la clé est « an »).

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/quartiere-text-1220.test.js` (① la clé : seulement « an » ; ② AUS = JSON du modèle identique, avec et sans calcul de semaine, contre-épreuve : « Daten fehlen: Wochenrechnung (lauf) » y est ; ③ AN sans calcul : 6 tuiles « Wochenrechnung: nicht gelesen », ni « (lauf) » ni « Daten fehlen » ; ④ AN avec calcul partiel : « nicht gelesen: <Quellen> » ; ⑤ AN Katalog : « Katalogeintrag », aucun texte ne porte l'id ; ⑥ l'hôte ne passe la carte que si « an »). Plus les bancs existants des fichiers touchés, assertions inchangées. `TZ=UTC` et `TZ=Europe/Berlin`.

## Standardwerte
- Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
