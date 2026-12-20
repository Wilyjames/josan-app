# concept:v2_assistent_kontext_1220 — V2 · Assistent : le contexte ne garde que les objets encore autorisés (compte 3, 20.12.2026, concept 15.3 l. 1172, 15-28)

**Clé** : `read_from["concept:v2_assistent_kontext_1220"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/gedaechtnis/kontext1220.js` (`kontextAn`). Aucune migration, aucune écriture en base, aucun appel réseau.

**Retour** : clé absente, illisible ou ≠ "an" → `kontextMit` rend la réponse reçue, le MÊME objet, et ne lit ni n'écrit la mémoire : l'Assistent est identique à l'octet.

**Profil** : jedes Profil, das die Ansicht „plan“ hat. Un profil ne retrouve jamais la mémoire d'un autre ; un MA ne voit que ce que ses droits lui montrent.

## Pourquoi
« Une nouvelle question conserve le contexte uniquement pour les objets encore autorisés » (15.3). `kontextBehalten` existait sans appelant ; AssistentFrage (épinglé, 0 ligne) ne pouvait pas l'appeler : l'appelant est le lecteur du domaine V2 (`anschluss/assistent.js`, 1 import + 1 enveloppe).

## Ce que fait la clé
- La mémoire (en mémoire du navigateur seulement) suit la dernière réponse V2 : les chantiers qu'elle nommait.
- À la question suivante, elle passe par `kontextBehalten` contre les chantiers que le profil COURANT peut encore voir (verdicts déjà filtrés par ses droits). La réponse ajoute « Aus deiner letzten Frage bleiben im Blick : … » et, s'il y en a, « n Objekte … nicht mehr freigegeben und … aus dem Kontext entfernt » (retirés, jamais nommés).
- Rien n'est inventé : sans réponse précédente ou sans chantier nommé, aucune ligne. Aucun nom de personne, aucun id, aucun montant, aucune paie, aucun motif d'absence.
- Limite dite : les réponses « Personal einstellen? » et les refus de droit ne mettent pas la mémoire à jour (elle reste celle de la dernière réponse de verdicts, toujours filtrée par les droits du moment).

## Empfehlung
**Empfehlung: an** (Lesen ohne Schreiben), avec `concept:v2_assistent_1218`.

## Rückweg
Clé retirée → même réponse qu'avant, mémoire jamais lue.

## À allumer avec
`concept:v2_assistent_1218`, `concept:v2_echte_daten_1217`.

## Fichiers
`src/modules/v2/gedaechtnis/kontext1220.js` (neuf), `src/modules/v2/anschluss/assistent.js` (1 import, 1 enveloppe), `src/modules/v2/anschluss/__tests__/c3-assistent-kontext-1220.test.js`. `AssistentFrage` : 0 ligne.

## Bancs
`c3-assistent-kontext-1220.test.js` : AUS = JSON identique à la prod 437ee538df (suite de 3 questions, référence calculée à l'exécution), mémoire vide ; AN = objets gardés, objets retirés comptés sans être nommés, autre profil = rien.

## Standardwerte
Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
