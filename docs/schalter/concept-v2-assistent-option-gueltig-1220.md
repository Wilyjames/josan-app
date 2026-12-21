# concept:v2_assistent_option_gueltig_1220 — V2 · Assistent : coût connu et validité de l'option (compte 3, 20.12.2026, concept 15.3 l. 1163, 15-21)

**Clé** : `read_from["concept:v2_assistent_option_gueltig_1220"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/anschluss/assistentOption1220.js` (`optionGueltigAn`). Aucune migration, aucune écriture, aucun appel réseau.

**Retour** : clé absente, illisible ou ≠ "an" → `mitOption` rend la réponse reçue, le MÊME objet : l'Assistent est identique à l'octet.

**Profil** : jedes Profil, das die Ansicht „plan“ hat (das Recht der Domäne « v2_verdikte »).

## Pourquoi
Le tableau 15.3 demande, pour « Puis-je prendre ce chantier lundi ? », « coût connu et validité de l'option ». La réponse du type `baustelle_annehmen` ne disait ni l'un ni l'autre.

## Ce que fait la clé
- Sous la réponse du type « baustelle_annehmen », deux lignes en lecture : « Kosten der Option : … » et « Gültigkeit der Option : … ».
- Source : `welt.option` ({ preis, gueltigBis }) si l'hôte de l'Assistent la fournit. Aujourd'hui il ne la fournit pas : **« Preis nicht festgelegt »** et **« nicht gelesen »** — jamais un prix ni une date inventés ; les deux manques sont ajoutés aux données manquantes du cadre.
- Date au format TT.MM.JJJJ ; un prix présent est écrit par le formateur commun (`preisText`). Aucun montant de paie, aucun id, aucune ville, rien exécuté.

## Empfehlung
**Empfehlung: an** (Lesen ohne Schreiben), avec `concept:v2_assistent_1218`.

## Rückweg
Clé retirée → l'Assistent redevient exactement celui d'avant.

## À allumer avec
`concept:v2_assistent_1218` (sans elle, le domaine V2 n'est pas dans la liste), `concept:v2_echte_daten_1217`.

## Fichiers
`src/modules/v2/anschluss/assistentOption1220.js` (neuf), `src/modules/v2/anschluss/assistent.js` (1 import, 1 appel), `src/modules/v2/anschluss/__tests__/c3-assistent-option-gueltig-1220.test.js`.

## Bancs
`c3-assistent-option-gueltig-1220.test.js` : AUS = JSON identique à la prod 437ee538df (référence calculée à l'exécution) ; AN = deux lignes, « nicht gelesen ».

## Standardwerte
Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
