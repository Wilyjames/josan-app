# fix:planspiel_signale_familie_1220

**Clé** : `read_from["fix:planspiel_signale_familie_1220"]` = "an". AUS par défaut. Clé **client seulement** (aucune migration, aucune lecture, aucune écriture).
Retour : clé absente, illisible ou différente de "an" → la ligne « Familie » d'avant (le code brut), à l'octet (modèle et HTML identiques).
N'agit que là où `planspiel:innen_signale_1218` est « an » : le module n'est chargé qu'avec cette clé.

**Profil** : Büro-Profile mit Planspiel (Reiter „Planspiel“, Inneres „Signale“ : Lage, Cockpit, Koordination, Entscheidungen, Überwachung). Der Mitarbeiter hat kein Planspiel.

**Pourquoi** : relecture K-REVUE-7 (ordres n°68, n°71 et n°73). Dans l'intérieur Signale, chaque type de signal montrait sa « Familie » en CODE brut : `kraftstoff_beleg`, `ln_woche`, `lv`… (15 types). Règle du Chef : aucun code technique en texte. Verdict K-REVUE-7 : `planspiel:innen_signale_1218` ne s'allume qu'après cette correction.

**Ce que fait la clé** (`lesen/innen/signale.js`, lue dans la carte `read_from`) :
- la valeur « Familie » d'un type est le libellé allemand de `FAMILIEN` (exporté par `src/modules/signale1216/signalPlan.js`), par exemple « Kraftstoff und Beleg », « LN der Woche », « Leistungsverzeichnis » ;
- un type sans famille, ou dont la famille n'est pas dans `FAMILIEN` : « keine ». Aucun libellé inventé.
- tout le reste de l'intérieur est identique.

**Empfehlung: an**
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** (Les types de paie restent exclus de l'intérieur ; Projekte n'est pas touché.)
**À allumer avec** : AVANT `planspiel:innen_signale_1218` (puis `concept:planspiel_1215` et `planspiel:innen_ansicht_1218` « an »). Sans `innen_signale_1218`, la clé n'a aucun effet.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_signale_familie_1220' where key = 'read_from';` (rien ne reste en base).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun hôte changé, aucun fichier épinglé touché ; la vue `InnenAnsicht.jsx` n'est pas touchée (elle montre la chaîne telle quelle). Les autres valeurs techniques de l'intérieur (par exemple le `typ` d'une Meldung) ne sont pas touchées.

**Fichiers** : `src/modules/planspiel1215/lesen/innen/signale.js` (`SIGNALE_FAMILIE_SCHALTER`, `signaleFamilieAn`, `familieText`).

**Bancs** : `src/modules/planspiel1215/lesen/innen/__tests__/signale-familie-1220.test.jsx` (① la clé : seulement « an » ; ② les 15 types à famille sont tous dans FAMILIEN ; ③ AUS = même modèle et même HTML sur 5 profils, avec contre-épreuve : le code brut y est ; ④ AN = chaque « Familie » est un libellé de FAMILIEN ou « keine », jamais une forme de code, seule cette valeur change). Plus les bancs existants du fichier touché, assertions inchangées. `TZ=UTC` et `TZ=Europe/Berlin`.

## Standardwerte
- Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
