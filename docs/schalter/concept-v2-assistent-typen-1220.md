# concept:v2_assistent_typen_1220 — V2 · Assistent : l'assistant prépare un exercice pour les cinq types calculés (compte 3, 20.12.2026, concept 15.3 l. 1170, 15-24)

**Clé** : `read_from["concept:v2_assistent_typen_1220"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/anschluss/assistentUebung1220.js` (`typenAn`). Aucune migration, aucune écriture, aucun appel réseau.

**Retour** : clé absente, illisible ou ≠ "an" → `mitUebung` rend la réponse reçue, le MÊME objet : l'Assistent est identique à l'octet.

**Profil** : jedes Profil, das die Ansicht „plan“ hat (der V2-Bereich des Assistenten, dieselben Rechte wie bisher). Ein Mitarbeiter hat die Ansicht „plan“ nicht: er sieht nichts Neues, kein Planspiel.

## Pourquoi
15.3 : « Le moteur métier produit les chiffres. L'assistant interprète la demande, restitue les écarts, explique les arbitrages et prépare un exercice. » (15-24). Avant : seule la question-exemple « Personal einstellen? » proposait un exercice sur copie ; les types du tableau 15.3 n'en avaient pas. Les chiffres « motor » seuls gardés (`antwortRahmen`) : inchangé, c'est déjà la règle.

## Ce que fait la clé
- Pour les cinq types CALCULÉS du tableau 15.3 (`baustelle_annehmen`, `bestaetigungen_sinken`, `entscheidungen_vor`, `fahrer_faellt_aus`, `investition`), la réponse V2 reçoit une ligne « Übung vorbereitet (…): <calcul du type> » et un champ `uebung` { typ, rechnung, ziel, ausgefuehrt: false }. Le calcul est celui du moteur (`FRAGETYPEN.rechnung`) ; aucun chiffre n'est ajouté, le cadre (`rahmen`) est celui d'avant.
- Le type 6 (« Was ist nach meiner Entscheidung passiert? ») relit le dossier : pas d'exercice, réponse inchangée.
- Même règle que l'einstellen (R2 R-5, HOTFIX7) : sous `concept:v2_echte_daten_1217` AN, pas de mot « Kopie » (« angenommen, nichts gespeichert ») et le lien vers l'exercice (vue Vergleich) n'est donné que si `concept:v2_ecran_vergleich_1217` est AN ; sinon la ligne dit « Übungsansicht hier nicht verfügbar », sans lien.
- Intention « üben » : l'exercice devient le but de la réponse quand le lien existe ; sinon le but reste celui d'avant.
- Rien n'est exécuté (`ausgefuehrt: false`) ; une demande d'application garde « Ausführen kann ich das nicht ». Aucun nom, aucun montant, aucune paie, aucune ville, aucun motif d'absence, aucun id.

## Limite dite
En prod, la vue Vergleich est AUS par décision : l'exercice est préparé et nommé, mais il ne s'ouvre pas depuis l'Assistent tant que cette vue reste éteinte (décision du Chef).

## Empfehlung
**Empfehlung: an** (Lesen ohne Schreiben), avec `concept:v2_assistent_1218`.

## Rückweg
Clé retirée → même réponse qu'avant.

## À allumer avec
`concept:v2_assistent_1218`, `concept:v2_echte_daten_1217`.

## Fichiers
`src/modules/v2/anschluss/assistentUebung1220.js` (neuf), `src/modules/v2/anschluss/assistent.js` (1 import, 1 appel enveloppant dans `v2Antworten`), `src/modules/v2/pilot/plan.js` (1 ligne), `src/modules/v2/anschluss/__tests__/c3-assistent-typen-1220.test.js`.

## Bancs
`c3-assistent-typen-1220.test.js` : AUS = JSON identique à la référence clé absente calculée à l'exécution (10 questions × 3 cartes, « aus », « AN » en majuscules, lecteur illisible, lecteur du domaine) et IDENTITÉ (`toBe`) de `mitUebung` ; AN = une ligne d'exercice par type calculé, cadre et chiffres inchangés, type 6 inchangé, sans lien sous Vergleich AUS, « üben » → but = exercice, rien exécuté.

## Standardwerte
Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
