# planspiel:v2_assistent_stimme_1221 — Planspiel : le lieu « Stimme » ouvre le Josan-Assistent de la V2 (C3, 21.12.2026, ordre n°138, lot L10 P-V2-ASSISTENT-STIMME)

**Clé** : `read_from["planspiel:v2_assistent_stimme_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/assistentStimme1221.js` (`assistentStimmeAn`, `assistentStimmeWas`), appelée par `host/innenMotor.jsx` (le pont des intérieurs).
**Retour** : « aus » ou absente → `assistentStimmeWas` rend null : le clic sur « Stimme » ouvre l'intérieur d'hier (Kommunikation, fils), la vue `host/assistentStimmeAnsicht1221.jsx` n'est jamais chargée. Ville à l'octet. Aucune donnée écrite.

**Pourquoi** : carte du concept V2 dans le Planspiel (docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md) : §15.3 (l'Assistent répond aux six types de questions, « Personal einstellen? », une demande d'action est seulement vérifiée) n'existait que dans la fenêtre de l'Assistent (AssistentFrage*, épinglé). Ordre du Chef : tout le concept faisable dans le Planspiel.

**Profil** : ceux qui ouvrent le lieu « Stimme » aujourd'hui. La réponse applique les droits du profil (le domaine V2 de l'Assistent demande la vue « plan » ; sans elle : la réponse le dit).

## Ce que fait la clé AN

- Clic sur le lieu « Stimme » (org.stimme) → l'intérieur d'hier (fils de Kommunikation), inchangé ; dans la barre du haut, le bouton « Josan-Assistent ↓ » ; en dessous, le bloc « Josan-Assistent fragen ».
- Le bloc : huit exemples (un par type de question du concept 15.3, plus « Personal einstellen? » et une demande d'action), un champ « Deine Frage », le bouton « Fragen ». La réponse vient du lecteur EXISTANT de l'Assistent (`V2_DOMAENE.leser` de `v2/anschluss/assistent.js` = `v2Antworten` avec son cadre « So wurde gerechnet »), en amont de l'écran épinglé AssistentFrage* (non touché).
- Données : l'état que l'app a déjà chargé (`appStand`, clé `concept:v2_echte_daten_1217`) ; rien lu → la réponse dit « nicht gelesen ». Josan n'exécute rien.
- Clé `concept:v2_assistent_1218` aus : une ligne « Ausgeschaltet: der Schalter „concept:v2_assistent_1218“ ist nicht an. » — rien d'autre.

## Correctif K-PS-QUART2 (21.12.2026)

Garde zeit V2_HOSTS (liste inchangée, COORD2 n°146) : le lot n'importe plus rien de `src/modules/v2`. Le bloc est `src/modules/planspiel1215/host/assistentStimmeBlock1221.jsx` ; la réponse passe par la porte des domaines `src/lib/assistent/wissen/stellen.js` (`wissenStellenFuerDomain("v2_verdikte", …)`, hôte inscrit vers `v2/anschluss/assistent.js`) : le même lecteur `V2_DOMAENE.leser`, avec le droit du profil de la ville (vue « plan », sinon le refus de la porte). L'état déjà chargé vient de `host/innenMotor.jsx` (`MONTAGE_LESER.quartiere` → `appStand`, sa cible inscrite). « So wurde gerechnet » : les lignes de cadre que la réponse porte (clé `concept:v2_audit_14_15_1219`) ; sans elles, « So wurde gerechnet: hier nicht verfügbar. ». §15.3 : **FAISABLE**.

## Empfehlung

**Empfehlung: an** — avec `concept:v2_assistent_1218` (déjà AN). Il faut `planspiel:innen_ansicht_1218` (le moteur des intérieurs).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/assistentStimme1221.js`, `host/assistentStimmeAnsicht1221.jsx`, `host/assistentStimmeBlock1221.jsx`, leurs lignes dans `host/innenMotor.jsx` (3) et `host/innenAnsichten.js` (1), la ligne de `src/modules/v2/pilot/plan.js`, les entrées des bancs `v2/zeit` (V2_HOSTS) et `v2/pilot` (HORS_V2), cette fiche.

## Bancs

`src/modules/planspiel1215/host/__tests__/assistent-stimme-1221.test.jsx` (AUS : was/lesen identiques ; AN : le lieu ouvre l'intérieur d'hier + le bloc, la réponse est celle du lecteur de l'Assistent ; clé de l'Assistent aus → la ligne qui le dit ; UTC et Europe/Berlin). Captures 390 : `docs/plan-1217/compte3/captures-planspiel-assistent-stimme-1221/`.

## Standardwerte

Aucune valeur propre.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
